import { Container, FillGradient, Graphics, Rectangle, Text, TextStyle } from 'pixi.js';
import type { TextStyleFontWeight } from 'pixi.js';
import { COLORS, FONT } from './config.ts';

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
      ? { dropShadow: { color: 0x000000, alpha: 0.7, blur: 5, distance: 2, angle: Math.PI / 2 } }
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

// 绘制带切角的暗色面板，并可附带顶部高亮线。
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
  const points = [cut, 0, w - cut, 0, w, cut, w, h - cut, w - cut, h, cut, h, 0, h - cut, 0, cut];
  g.poly(points).fill({ color: fill, alpha: fillAlpha });
  g.poly(points).stroke({ width: 1.5, color: line, alpha: lineAlpha, join: 'miter' });
  if (opts.accent !== undefined) {
    g.moveTo(cut + 4, 1).lineTo(w - cut - 4, 1).stroke({
      width: 2,
      color: opts.accent,
      alpha: opts.accentAlpha ?? 0.85,
    });
  }
  if (opts.innerLine) {
    const inset = 4;
    const c2 = Math.max(2, cut - 3);
    g.poly([
      inset + c2, inset, w - inset - c2, inset, w - inset, inset + c2, w - inset, h - inset - c2,
      w - inset - c2, h - inset, inset + c2, h - inset, inset, h - inset - c2, inset, inset + c2,
    ]).stroke({ width: 1, color: line, alpha: 0.12 });
  }
}

// 在面板四角绘制短折线装饰。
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
  for (const [cx, cy, sx, sy] of corners) {
    g.moveTo(cx + sx * size, cy).lineTo(cx, cy).lineTo(cx, cy + sy * size).stroke({
      width: 2,
      color,
      alpha,
      cap: 'square',
    });
  }
}

// 绘制水平分隔线，中心可带菱形装饰。
export function drawDivider(g: Graphics, cx: number, y: number, width: number, color: number, alpha = 0.55): void {
  g.moveTo(cx - width / 2, y).lineTo(cx - 12, y).stroke({ width: 1, color, alpha });
  g.moveTo(cx + 12, y).lineTo(cx + width / 2, y).stroke({ width: 1, color, alpha });
  g.poly([cx, y - 4, cx + 5, y, cx, y + 4, cx - 5, y]).fill({ color, alpha: alpha + 0.2 });
}

// 创建带稀有度或主题色的菱形印章图标。
export function makeGlyphSeal(
  glyph: string,
  color: number,
  size: number,
  options: { filled?: boolean; textColor?: number; dim?: boolean } = {},
): Container {
  const root = new Container();
  const g = new Graphics();
  const r = size / 2;
  g.poly([0, -r, r, 0, 0, r, -r, 0]).fill({
    color: options.filled ? color : COLORS.ink,
    alpha: options.filled ? 0.9 : 0.92,
  });
  g.poly([0, -r + 2, r - 2, 0, 0, r - 2, -r + 2, 0]).stroke({
    width: 1.5,
    color,
    alpha: options.dim ? 0.45 : 0.95,
  });
  g.poly([0, -r + 7, r - 7, 0, 0, r - 7, -r + 7, 0]).stroke({ width: 1, color, alpha: 0.28 });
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

// 创建键帽样式的小标签，用于展示快捷键。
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
  const g = new Graphics();
  g.roundRect(-width / 2, -height / 2, width, height, 5).fill({ color: 0x111827, alpha: 0.92 });
  g.roundRect(-width / 2, -height / 2, width, height, 5).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.45 });
  g.moveTo(-width / 2 + 5, height / 2 - 4).lineTo(width / 2 - 5, height / 2 - 4).stroke({
    width: 1.5,
    color: COLORS.gold,
    alpha: 0.18,
  });
  root.addChild(g, text);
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

// 创建可点击按钮，支持主按钮、次按钮、悬停高亮与禁用状态。
export function makeButton(opts: ButtonOptions): UiButton {
  const root = new Container();
  root.eventMode = 'static';
  // 显式命中区域，避免周围装饰元素的包围盒覆盖按钮时拦截点击。
  root.hitArea = new Rectangle(0, 0, opts.width, opts.height);
  root.cursor = 'pointer';
  const { width, height } = opts;
  const cut = Math.min(14, height * 0.28);
  const points = [cut, 0, width - cut, 0, width, cut, width, height - cut, width - cut, height, cut, height, 0, height - cut, 0, cut];
  const bg = new Graphics();
  const glow = new Graphics();
  const label = makeText(opts.label, {
    size: opts.fontSize ?? 20,
    font: 'body',
    weight: 'bold',
    color: opts.primary ? '#1b1207' : hex(opts.danger ? 0xffb4aa : COLORS.goldBright),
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

  // 根据悬停与禁用状态重绘按钮底板。
  const redraw = (): void => {
    bg.clear();
    glow.clear();
    const primary = Boolean(opts.primary);
    const baseColor = primary ? (opts.danger ? 0xff6b5e : COLORS.gold) : opts.danger ? 0x3a1719 : COLORS.panelLight;
    const topColor = primary ? (opts.danger ? 0xffb0a2 : 0xffe3ab) : hovered ? 0x243252 : COLORS.panelLight;
    const gradient = new FillGradient({
      type: 'linear',
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
      colorStops: [
        { offset: 0, color: hovered ? 0xfff1cf : topColor },
        { offset: 0.55, color: baseColor },
        { offset: 1, color: primary ? (opts.danger ? 0xc83c33 : 0xc78334) : hovered ? 0x1a2540 : 0x101728 },
      ],
      textureSpace: 'local',
    });
    bg.poly(points).fill(enabled ? gradient : { color: 0x2a3245, alpha: 0.9 });
    bg.poly(points).stroke({
      width: hovered && enabled ? 2.2 : 1.4,
      color: primary ? (opts.danger ? 0xffc1b8 : 0xffe9bd) : opts.danger ? 0xff7a6e : COLORS.gold,
      alpha: enabled ? (hovered ? 1 : 0.62) : 0.25,
    });
    if (hovered && enabled) {
      glow.poly(points).stroke({ width: 5, color: primary ? COLORS.emberBright : COLORS.gold, alpha: 0.28 });
    }
    root.alpha = enabled ? 1 : 0.5;
    if (sub) sub.alpha = primary ? 0.85 : 0.7;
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
