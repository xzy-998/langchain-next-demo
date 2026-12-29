/**
 * 翻牌写实皮肤（纯逻辑模块，不依赖 Pixi）：
 * 按页面主题明暗选择「羊皮纸」或「深色皮革」材质，统一计算文字排版、火漆印 / 黄铜徽章、
 * 丝带书签、核对印章与提示标签的几何位置，并输出对应的 SVG 装饰底图字符串。
 * 文字不进入 SVG，由运行时 basicViews 用 Pixi Text 绘制，保证可读、可缩放与读屏文本不变。
 */

import { hexToRgb, isDarkColor, mixHex } from '@/shared/palette';
import type { FlipCardNode, FlipFace, Page } from '@/shared/types';

export type FlipSkinKind = 'parchment' | 'leather';
export type FlipSkinSide = 'front' | 'back';

/** 皮肤字体栈：标题沿用项目已有楷体 / 宋体栈，正文与提示沿用默认黑体 */
export const FLIP_SKIN_FONT = {
  kai: '"KaiTi", "STKaiti", "Kaiti SC", "Songti SC", serif',
  song: '"Source Han Serif SC", "Songti SC", "STZhongsong", "SimSun", Georgia, serif',
  sans: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif',
  latin: 'Georgia, "Times New Roman", serif',
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round(value: number): number {
  return Math.round(value);
}

function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 把颜色转成带透明度的 rgba 字符串（用于 SVG 填充 / 描边） */
function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1)})`;
}

/** 判断页面背景整体明暗：浅色页面用羊皮纸，深色页面用皮革；图片背景回退到翻牌背面底色 */
export function isDarkFlipPage(page: Page, face: FlipFace): boolean {
  const bg = page.background;
  if (bg.type === 'image') return isDarkColor(face.background);
  const base = bg.type === 'gradient' ? mixHex(bg.color, bg.color2 || bg.color, 0.5) : bg.color;
  return isDarkColor(base);
}

export function resolveFlipSkinKind(page: Page, face: FlipFace): FlipSkinKind {
  return isDarkFlipPage(page, face) ? 'leather' : 'parchment';
}

/** 文字测量函数：由调用方提供（运行时用 Pixi Text 实测，测试可用估算桩） */
export interface FlipSkinMeasure {
  (input: {
    text: string;
    fontSize: number;
    fontFamily: string;
    fontWeight: number;
    wrapWidth: number;
    lineHeight: number;
    wrap: boolean;
  }): { width: number; height: number };
}

export interface FlipSkinBoxes {
  /** 卡片主体在节点矩形内缩进：顶部 / 左侧 / 宽度 / 高度（底部留出厚度与投影） */
  bodyX: number;
  bodyY: number;
  bodyW: number;
  bodyH: number;
  radius: number;
  seal: { size: number; x: number; y: number };
  titleLeft: number;
  rightPad: number;
  bodyLeft: number;
  bodyWrapWidth: number;
  titleWrapWidth: number;
  titleTop: number;
  /** 竖版卡片（高明显大于宽）时火漆印在标题上方，标题通栏排布 */
  stacked: boolean;
}

/** 计算与文字无关的皮肤几何（火漆印、文字区域、内缩） */
export function flipSkinBoxes(kind: FlipSkinKind, side: FlipSkinSide, width: number, height: number, radius: number): FlipSkinBoxes {
  const w = Math.max(40, width);
  const h = Math.max(40, height);
  const base = Math.min(w, h);
  const bodyX = 3;
  const bodyY = 2;
  const bodyW = Math.max(20, w - 6);
  const bodyH = Math.max(20, h - 10);
  const safeRadius = clamp(radius || 16, 8, 24);
  const stacked = h > w * 1.08;
  const sealSize = clamp(round(base * (kind === 'parchment' ? 0.21 : 0.2)), 22, kind === 'parchment' ? 56 : 52);
  const sealX = clamp(round(w * (kind === 'parchment' ? 0.05 : 0.048)), 8, 28);
  const sealY = clamp(round(h * 0.085), 8, 24);
  const rightPad = clamp(round(w * 0.05), 10, 28);
  const bodyPad = kind === 'parchment'
    ? clamp(round(w * 0.065), 12, 34)
    : clamp(round(w * 0.062), 12, 32);

  if (stacked) {
    const titleLeft = bodyPad;
    const titleTop = sealY + sealSize + clamp(round(sealSize * 0.22), 6, 14);
    return {
      bodyX,
      bodyY,
      bodyW,
      bodyH,
      radius: safeRadius,
      seal: { size: sealSize, x: sealX, y: sealY },
      titleLeft,
      rightPad: bodyPad,
      bodyLeft: bodyPad,
      bodyWrapWidth: Math.max(40, w - bodyPad * 2),
      titleWrapWidth: Math.max(40, w - bodyPad * 2),
      titleTop,
      stacked,
    };
  }

  const textLeft = sealX + sealSize + clamp(round(sealSize * 0.22), 6, 14);
  const titleTop = sealY + Math.max(0, (sealSize - 0) / 2);
  return {
    bodyX,
    bodyY,
    bodyW,
    bodyH,
    radius: safeRadius,
    seal: { size: sealSize, x: sealX, y: sealY },
    titleLeft: textLeft,
    rightPad,
    bodyLeft: side === 'front' ? textLeft : bodyPad,
    bodyWrapWidth: Math.max(40, side === 'front' ? w - textLeft - rightPad : w - bodyPad * 2),
    titleWrapWidth: Math.max(40, w - textLeft - rightPad),
    titleTop,
    stacked,
  };
}

export interface FlipSkinTextStyle {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  wrap: boolean;
  wrapWidth: number;
  lineHeight: number;
}

export interface FlipSkinLayout {
  kind: FlipSkinKind;
  boxes: FlipSkinBoxes;
  title: FlipSkinTextStyle;
  body: FlipSkinTextStyle;
  hint: { text: string; x: number; y: number; fontSize: number; color: string } | null;
  rule: { x1: number; x2: number; y: number; width: number; mode: 'gold' | 'accent'; color: string };
  svg: string;
  /** 纹理加载完成前的兜底底色（与皮肤主色一致） */
  fallbackColor: string;
  fallbackBorder: string;
  fallbackRadius: number;
}

interface SkinPalette {
  titleColor: string;
  bodyColor: string;
  hintColor: string;
  sealInk: string;
  ruleGold: string;
  stampColor: string;
  fallbackColor: string;
  fallbackBorder: string;
}

function paletteFor(kind: FlipSkinKind, side: FlipSkinSide): SkinPalette {
  if (kind === 'parchment') {
    return side === 'front'
      ? {
          titleColor: '#20301f',
          bodyColor: '#6a5434',
          hintColor: '#7d5a2c',
          sealInk: '#ecd9ab',
          ruleGold: '#a0865c',
          stampColor: 'rgba(48,96,78,.62)',
          fallbackColor: '#f6ebd3',
          fallbackBorder: '#c2b08e',
        }
      : {
          titleColor: '#1c3a2a',
          bodyColor: '#3b3528',
          hintColor: '#7d5a2c',
          sealInk: '#ead6a8',
          ruleGold: '#a0865c',
          stampColor: 'rgba(48,96,78,.62)',
          fallbackColor: '#f1e4c4',
          fallbackBorder: '#b3a285',
        };
  }
  return side === 'front'
    ? {
        titleColor: '#f2ecd9',
        bodyColor: '#ccc5dd',
        hintColor: '#d6c39c',
        sealInk: '#2c241a',
        ruleGold: '#bda67c',
        stampColor: 'rgba(214,194,150,.7)',
        fallbackColor: '#2b2650',
        fallbackBorder: '#bda67c',
      }
    : {
        titleColor: '#f2ecda',
        bodyColor: '#e4dcc8',
        hintColor: '#d6c39c',
        sealInk: '#2c241a',
        ruleGold: '#bda67c',
        stampColor: 'rgba(214,194,150,.7)',
        fallbackColor: '#1b4036',
        fallbackBorder: '#bda67c',
      };
}

/** 丝带与烫金线的强调色：在极端明暗下做轻微校正，避免与纸面或皮革融为一体 */
function accentFor(kind: FlipSkinKind, accent: string): string {
  const safe = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : kind === 'parchment' ? '#a0865c' : '#bda67c';
  const l = luminance(safe);
  if (kind === 'parchment' && l > 0.74) return mixHex(safe, '#8a5a1a', 0.35);
  if (kind === 'leather' && l < 0.2) return mixHex(safe, '#ffffff', 0.32);
  return safe;
}

/** SVG 角花路径（36×36 视图） */
const ORNAMENT_PATHS = `<path d="M4 32C4 16 16 4 32 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10 32C10 20 20 10 32 10" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" opacity=".7"/><circle cx="6" cy="6" r="2" fill="currentColor" stroke="none"/>`;

/** 叶脉水印路径（160×70 视图） */
const LEAF_PATHS = `<path d="M4 62 C 40 56, 80 44, 150 14"/><path d="M34 55 C 30 42, 38 32, 52 30 C 52 42, 46 52, 34 55 Z"/><path d="M62 47 C 60 34, 70 25, 84 24 C 83 36, 76 45, 62 47 Z"/><path d="M92 38 C 92 26, 102 17, 116 17 C 114 29, 106 37, 92 38 Z"/><path d="M40 54 C 52 54, 62 60, 66 70 C 54 69, 44 63, 40 54 Z"/><path d="M70 45 C 82 44, 93 49, 98 60 C 86 59, 75 53, 70 45 Z"/><path d="M100 35 C 112 33, 123 37, 129 47 C 117 47, 105 42, 100 35 Z"/>`;

interface SvgSpec {
  kind: FlipSkinKind;
  side: FlipSkinSide;
  width: number;
  height: number;
  radius: number;
  accent: string;
  seal: { size: number; x: number; y: number };
  frameInset: number;
  cornerSize: number;
  hintPlate: { x: number; y: number; width: number; height: number } | null;
  stamp: { x: number; y: number; size: number } | null;
  leaf: { x: number; y: number; width: number; height: number } | null;
  ribbon: { x: number; width: number; height: number } | null;
}

function cornerSvg(x: number, y: number, size: number, color: string, opacity: number, transform: string): string {
  const k = size / 36;
  return `<g transform="translate(${x} ${y}) ${transform}" color="${color}" opacity="${opacity}"><g transform="scale(${k})">${ORNAMENT_PATHS}</g></g>`;
}

function sealSvg(kind: FlipSkinKind, side: FlipSkinSide, size: number, x: number, y: number): string {
  const cx = x + size / 2;
  const cy = y + size / 2;
  const R = size / 2;
  const letter = side === 'front' ? 'Q' : '答';
  if (kind === 'parchment') {
    const stops = side === 'front'
      ? ['#b5524a', '#8c3630', '#622221']
      : ['#427f66', '#2a6250', '#183b30'];
    const letterFont = side === 'front' ? FLIP_SKIN_FONT.latin : FLIP_SKIN_FONT.kai;
    const letterSize = side === 'front' ? R * 1.0 : R * 0.86;
    const letterY = side === 'front' ? R * 0.34 : R * 0.3;
    const shadowY = letterY + Math.max(1, R * 0.05);
    return [
      `<g transform="translate(${cx} ${cy})">`,
      `<g fill="url(#wax)">`,
      `<circle cx="${-R * 0.72}" cy="${-R * 0.2}" r="${R * 0.24}"/>`,
      `<circle cx="${R * 0.16}" cy="${-R * 0.76}" r="${R * 0.22}"/>`,
      `<circle cx="${R * 0.78}" cy="${R * 0.2}" r="${R * 0.23}"/>`,
      `<circle cx="${-R * 0.18}" cy="${R * 0.78}" r="${R * 0.22}"/>`,
      `<circle r="${R * 0.9}"/>`,
      `</g>`,
      `<circle r="${R * 0.66}" fill="none" stroke="#ecd9ab" stroke-opacity=".26" stroke-width="${Math.max(1, R * 0.05)}"/>`,
      `<path d="M ${-R * 0.6} ${-R * 0.4} A ${R * 0.72} ${R * 0.72} 0 0 1 ${-R * 0.08} ${-R * 0.76}" fill="none" stroke="#e6c0ae" stroke-opacity=".28" stroke-width="${Math.max(1, R * 0.075)}" stroke-linecap="round"/>`,
      `<text x="0" y="${shadowY}" text-anchor="middle" font-family='${letterFont}' font-weight="700" font-size="${letterSize}" fill="rgba(34,12,9,.66)">${letter}</text>`,
      `<text x="0" y="${letterY}" text-anchor="middle" font-family='${letterFont}' font-weight="700" font-size="${letterSize}" fill="#ecd9ab">${letter}</text>`,
      `</g>`,
    ].join('');
  }
  const letterFont = side === 'front' ? FLIP_SKIN_FONT.latin : FLIP_SKIN_FONT.kai;
  const letterSize = side === 'front' ? R * 0.95 : R * 0.82;
  const letterY = side === 'front' ? R * 0.31 : R * 0.28;
  return [
    `<g transform="translate(${cx} ${cy})">`,
    `<circle r="${R * 1.02}" fill="rgba(10,8,28,.45)"/>`,
    `<circle r="${R}" fill="url(#brass)"/>`,
    `<circle r="${R * 0.84}" fill="none" stroke="rgba(74,56,28,.42)" stroke-width="${Math.max(1, R * 0.06)}"/>`,
    `<circle r="${R * 0.68}" fill="none" stroke="#ece2cd" stroke-opacity=".22" stroke-width="${Math.max(0.8, R * 0.045)}"/>`,
    `<path d="M ${-R * 0.58} ${-R * 0.46} A ${R * 0.74} ${R * 0.74} 0 0 1 ${-R * 0.06} ${-R * 0.78}" fill="none" stroke="#efe8d8" stroke-opacity=".38" stroke-width="${Math.max(1, R * 0.08)}" stroke-linecap="round"/>`,
    `<text x="0" y="${letterY + Math.max(0.8, R * 0.04)}" text-anchor="middle" font-family='${letterFont}' font-weight="700" font-size="${letterSize}" fill="rgba(246,236,214,.34)">${letter}</text>`,
    `<text x="0" y="${letterY}" text-anchor="middle" font-family='${letterFont}' font-weight="700" font-size="${letterSize}" fill="#2c241a">${letter}</text>`,
    `</g>`,
  ].join('');
}

function stampSvg(color: string, x: number, y: number, size: number): string {
  const r = size / 2;
  const check = `M ${-r * 0.36} ${-r * 0.06} l ${r * 0.23} ${r * 0.23} l ${r * 0.5} -${r * 0.48}`;
  return `<g transform="translate(${x + r} ${y + r}) rotate(-12)" color="${color}">`
    + `<circle r="${r * 0.9}" fill="none" stroke="currentColor" stroke-width="${Math.max(1.2, size * 0.034)}"/>`
    + `<circle r="${r * 0.71}" fill="none" stroke="currentColor" stroke-width="${Math.max(0.8, size * 0.013)}" stroke-dasharray="${size * 0.034} ${size * 0.04}"/>`
    + `<path d="${check}" fill="none" stroke="currentColor" stroke-width="${Math.max(1.6, size * 0.064)}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<text x="0" y="${r * 0.56}" text-anchor="middle" font-size="${size * 0.142}" letter-spacing="${size * 0.02}" fill="currentColor" font-family='${FLIP_SKIN_FONT.sans}'>已核对</text>`
    + `</g>`;
}

function hintPlateSvg(kind: FlipSkinKind, plate: { x: number; y: number; width: number; height: number }): string {
  const { x, y, width: pw, height: ph } = plate;
  if (kind === 'parchment') {
    return `<g transform="translate(${x} ${y})">`
      + `<rect x="0" y="1.5" width="${pw}" height="${ph}" rx="4" fill="rgba(80,50,15,.22)"/>`
      + `<rect x="0" y="0" width="${pw}" height="${ph}" rx="4" fill="url(#tagbg)" stroke="#bfae8e" stroke-width="1"/>`
      + `<circle cx="${12}" cy="${ph / 2}" r="${Math.min(4.6, ph * 0.19)}" fill="url(#eyelet)" stroke="#6d5a3e" stroke-width="1.6"/>`
      + `</g>`;
  }
  return `<g transform="translate(${x} ${y})">`
    + `<rect x="0" y="0" width="${pw}" height="${ph}" rx="4" fill="rgba(12,9,30,.6)" stroke="rgba(189,166,124,.5)" stroke-width="1"/>`
    + `<rect x="1.5" y="1.5" width="${pw - 3}" height="${ph - 3}" rx="3" fill="none" stroke="rgba(236,226,200,.08)" stroke-width="1"/>`
    + `</g>`;
}

function frameSvg(kind: FlipSkinKind, side: FlipSkinSide, w: number, h: number, r: number, frameInset: number, cornerSize: number): string {
  const bx = 3;
  const by = 2;
  const bw = w - 6;
  const bh = h - 10;
  const fx = bx + frameInset;
  const fy = by + frameInset;
  const fw = bw - frameInset * 2;
  const fh = bh - frameInset * 2;
  const fr = Math.max(4, r - frameInset + 2);
  const frameColor = kind === 'parchment'
    ? (side === 'front' ? '#a0865c' : '#4a7664')
    : '#bda67c';
  const frameOpacity = kind === 'parchment' ? (side === 'front' ? 0.72 : 0.56) : 0.68;
  const innerOpacity = kind === 'parchment' ? (side === 'front' ? 0.34 : 0.26) : 0.3;
  const ornColor = kind === 'parchment'
    ? (side === 'front' ? '#9a7c50' : '#3f6b59')
    : '#bda67c';
  const ornOpacity = kind === 'parchment' ? (side === 'front' ? 0.72 : 0.52) : 0.62;
  const ornInset = frameInset + 3;
  const ornOffsetX = bx + ornInset;
  const ornOffsetY = by + ornInset;
  const ornRightX = bx + bw - ornInset - cornerSize;
  const ornBottomY = by + bh - ornInset - cornerSize;
  return [
    `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${fr}" fill="none" stroke="${frameColor}" stroke-opacity="${frameOpacity}" stroke-width="2"/>`,
    `<rect x="${fx + 4}" y="${fy + 4}" width="${fw - 8}" height="${fh - 8}" rx="${Math.max(2, fr - 4)}" fill="none" stroke="${frameColor}" stroke-opacity="${innerOpacity}" stroke-width="1"/>`,
    cornerSvg(ornOffsetX, ornOffsetY, cornerSize, ornColor, ornOpacity, ''),
    cornerSvg(ornRightX, ornOffsetY, cornerSize, ornColor, ornOpacity, 'scale(-1 1) translate(-' + cornerSize + ' 0)'),
    cornerSvg(ornRightX, ornBottomY, cornerSize, ornColor, ornOpacity, 'translate(' + cornerSize + ' ' + cornerSize + ') rotate(180)'),
    cornerSvg(ornOffsetX, ornBottomY, cornerSize, ornColor, ornOpacity, 'translate(0 ' + cornerSize + ') scale(1 -1)'),
  ].join('');
}

function ribbonSvg(accent: string, ribbon: { x: number; width: number; height: number }): string {
  const { x, width: rw, height: rh } = ribbon;
  const bottomY = rh;
  const notchY = rh * 0.8;
  return `<defs><linearGradient id="rib" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mixHex(accent, '#ffffff', 0.28)}"/><stop offset=".5" stop-color="${accent}"/><stop offset="1" stop-color="${mixHex(accent, '#000000', 0.22)}"/></linearGradient></defs>`
    + `<path d="M ${x} 0 H ${x + rw} V ${bottomY} L ${x + rw / 2} ${notchY} L ${x} ${bottomY} Z" fill="rgba(0,0,0,.3)" transform="translate(0 1.5)"/>`
    + `<path d="M ${x} 0 H ${x + rw} V ${bottomY} L ${x + rw / 2} ${notchY} L ${x} ${bottomY} Z" fill="url(#rib)"/>`
    + `<path d="M ${x + 2} 0 V ${bottomY - 2}" stroke="rgba(255,255,255,.3)" stroke-width="1.4" stroke-linecap="round"/>`
    + `<path d="M ${x + rw - 2} 0 V ${bottomY - 2}" stroke="rgba(0,0,0,.25)" stroke-width="1.4" stroke-linecap="round"/>`;
}

function leafSvg(leaf: { x: number; y: number; width: number; height: number }): string {
  const sx = leaf.width / 160;
  const sy = leaf.height / 70;
  return `<g transform="translate(${leaf.x} ${leaf.y}) scale(${sx} ${sy})" fill="none" stroke="#2f6e4a" stroke-opacity=".2" stroke-width="1.6" stroke-linecap="round">${LEAF_PATHS}</g>`;
}

/** 生成翻牌皮肤底图 SVG（含圆角裁切、材质渐变、纸纹 / 皮革纹、装饰边框、火漆印、丝带、提示牌与印章） */
export function buildFlipSkinSvg(spec: SvgSpec): string {
  const { kind, side, width: w, height: h, radius: r, seal, frameInset, cornerSize, hintPlate, stamp, leaf, ribbon, accent } = spec;
  const bx = 3;
  const by = 2;
  const bw = w - 6;
  const bh = h - 10;
  const clip = `flipclip`;
  const defs: string[] = [];
  const layers: string[] = [];

  // 投影与厚度层（先画在主体外）
  layers.push(`<rect x="${bx + 5}" y="${by + 7}" width="${bw - 10}" height="${bh - 1}" rx="${r}" fill="${kind === 'parchment' ? '#0a1a10' : '#000000'}" opacity="${kind === 'parchment' ? 0.42 : 0.55}" filter="url(#soft)"/>`);
  const edge = kind === 'parchment' ? (side === 'front' ? '#c8b285' : '#b9a173') : side === 'front' ? '#0d0a24' : '#071d15';
  layers.push(`<rect x="${bx}" y="${by + 4}" width="${bw}" height="${bh}" rx="${r}" fill="${edge}"/>`);

  defs.push(`<clipPath id="${clip}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}"/></clipPath>`);
  defs.push(`<filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="${clamp(w * 0.012, 3, 6)}"/></filter>`);

  if (kind === 'parchment') {
    const bg = side === 'front'
      ? ['#fffdf6', '#f9efd9', '#f0e2c4']
      : ['#fdf7e6', '#f5ead0', '#ecd9b6'];
    defs.push(`<linearGradient id="bg" x1="0" y1="0" x2="0.38" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".55" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></linearGradient>`);
    defs.push(`<radialGradient id="vig" cx=".5" cy=".45" r=".74"><stop offset=".6" stop-color="#7a5220" stop-opacity="0"/><stop offset="1" stop-color="#7a5220" stop-opacity=".14"/></radialGradient>`);
    // 纸纹：用噪声 alpha 的低幅偏移做细腻纸纤维，避免整体压暗纸面
    defs.push(`<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.34  0 0 0 0 0.22  0 0 0 0.3 -0.11"/></filter>`);
    layers.push(`<g clip-path="url(#${clip})">`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#bg)"/>`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#vig)"/>`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" filter="url(#grain)"/>`
      + `<rect x="${bx + 1}" y="${by + 1}" width="${bw - 2}" height="${bh - 2}" rx="${Math.max(2, r - 1)}" fill="none" stroke="#8a7458" stroke-opacity=".18" stroke-width="2"/>`
      + `</g>`);
  } else {
    const bg = side === 'front'
      ? ['#3f3a68', '#2c2852', '#1d1a3c']
      : ['#2e5a4e', '#1c4238', '#112b25'];
    defs.push(`<linearGradient id="bg" x1="0" y1="0" x2="0.42" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".52" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></linearGradient>`);
    // 皮革光泽：左上一道柔和斜向受光 + 四角暗角，避免径向渐变在宽卡上出现明暗分界
    defs.push(`<linearGradient id="sheen" x1="0" y1="0" x2="0.55" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".12"/><stop offset=".32" stop-color="#ffffff" stop-opacity=".03"/><stop offset=".58" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".2"/></linearGradient>`);
    defs.push(`<radialGradient id="vig" cx=".5" cy=".46" r=".76"><stop offset=".62" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".2"/></radialGradient>`);
    defs.push(`<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="5" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.42 -0.1"/></filter>`);
    layers.push(`<g clip-path="url(#${clip})">`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#bg)"/>`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#sheen)"/>`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#vig)"/>`
      + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" filter="url(#grain)"/>`
      + `<rect x="${bx + 1.5}" y="${by + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="${Math.max(2, r - 1.5)}" fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="1.8"/>`
      + `</g>`);
  }

  if (leaf) layers.push(leafSvg(leaf));
  layers.push(frameSvg(kind, side, w, h, r, frameInset, cornerSize));

  // 火漆印 / 黄铜徽章渐变
  if (kind === 'parchment') {
    const wax = side === 'front' ? ['#b5524a', '#8c3630', '#622221'] : ['#427f66', '#2a6250', '#183b30'];
    defs.push(`<radialGradient id="wax" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="${wax[0]}"/><stop offset=".46" stop-color="${wax[1]}"/><stop offset="1" stop-color="${wax[2]}"/></radialGradient>`);
  } else {
    defs.push(`<radialGradient id="brass" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#eadcb8"/><stop offset=".42" stop-color="#bfa679"/><stop offset=".78" stop-color="#8a7450"/><stop offset="1" stop-color="#5f4e33"/></radialGradient>`);
  }
  layers.push(sealSvg(kind, side, seal.size, seal.x, seal.y));

  if (ribbon) layers.push(ribbonSvg(accent, ribbon));
  if (hintPlate) {
    if (kind === 'parchment') {
      defs.push(`<linearGradient id="tagbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcf5e3"/><stop offset="1" stop-color="#efe1c1"/></linearGradient>`);
      defs.push(`<radialGradient id="eyelet" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ead9b0"/><stop offset="1" stop-color="#8a7048"/></radialGradient>`);
    }
    layers.push(hintPlateSvg(kind, hintPlate));
  }
  if (stamp) layers.push(stampSvg(paletteFor(kind, side).stampColor, stamp.x, stamp.y, stamp.size));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs.join('')}</defs>${layers.join('')}</svg>`;
}

/** 构建翻牌皮肤完整排版：标题 / 正文自适应缩放、装饰线、提示牌、印章与 SVG 底图 */
export function buildFlipSkinLayout(input: {
  node: FlipCardNode;
  face: FlipFace;
  side: FlipSkinSide;
  hintText: string;
  kind: FlipSkinKind;
  measure: FlipSkinMeasure;
}): FlipSkinLayout {
  const { node, face, side, hintText, kind, measure } = input;
  const w = Math.max(40, node.width);
  const h = Math.max(40, node.height);
  const base = Math.min(w, h);
  const boxes = flipSkinBoxes(kind, side, w, h, node.radius);
  const pal = paletteFor(kind, side);
  const accent = accentFor(kind, face.accent);
  const titleFont = kind === 'parchment' ? FLIP_SKIN_FONT.kai : FLIP_SKIN_FONT.song;
  const bodyFont = FLIP_SKIN_FONT.sans;

  // 丝带书签（正面）：只在正面绘制，标题折行时避开丝带所在列
  const ribbon = side === 'front'
    ? {
        x: w - clamp(Math.round(w * 0.06), 18, 34) - clamp(Math.round(w * 0.038), 10, 18),
        width: clamp(Math.round(w * 0.038), 10, 18),
        height: clamp(Math.round(h * 0.18), 24, 46),
      }
    : null;
  const titleWrapWidth = ribbon && !boxes.stacked
    ? Math.max(40, Math.min(boxes.titleWrapWidth, ribbon.x - 6 - boxes.titleLeft))
    : boxes.titleWrapWidth;

  // 标题：首行与火漆印垂直居中对齐（横版），竖版则排在火漆印下方
  const titleText = face.title || ' ';
  let titleSize = Math.max(14, Math.round(node.titleSize || 22));
  const titleLineHeight = Math.round(titleSize * 1.26);
  let titleTop: number;
  if (boxes.stacked) {
    titleTop = boxes.titleTop;
  } else {
    titleTop = boxes.seal.y + boxes.seal.size / 2 - titleLineHeight / 2;
    titleTop = Math.max(clamp(Math.round(h * 0.06), 6, 18), titleTop);
  }
  const maxTitleH = Math.max(titleLineHeight * 1.2, boxes.stacked ? h * 0.34 : h * 0.42);
  let titleMeasured = measure({
    text: titleText,
    fontSize: titleSize,
    fontFamily: titleFont,
    fontWeight: 700,
    wrapWidth: titleWrapWidth,
    lineHeight: titleLineHeight,
    wrap: true,
  });
  while (titleMeasured.height > maxTitleH && titleSize > 14) {
    titleSize -= 1;
    titleMeasured = measure({
      text: titleText,
      fontSize: titleSize,
      fontFamily: titleFont,
      fontWeight: 700,
      wrapWidth: titleWrapWidth,
      lineHeight: Math.round(titleSize * 1.26),
      wrap: true,
    });
  }
  const finalTitleLineH = Math.round(titleSize * 1.26);
  const titleHeight = titleMeasured.height;

  // 装饰线：正面在标题下方（羊皮纸为金色细线，皮革为强调色短烫金线）；背面为通栏金线
  const frontRuleGap = clamp(Math.round(titleSize * 0.3), 4, 9);
  const frontBodyGap = clamp(Math.round((node.bodySize || 17) * 0.55), 6, 11);
  let rule: FlipSkinLayout['rule'];
  let bodyTop: number;
  if (side === 'front') {
    const ruleY = titleTop + titleHeight + frontRuleGap;
    if (kind === 'parchment') {
      rule = { x1: boxes.titleLeft, x2: w - boxes.rightPad, y: ruleY, width: 1.5, mode: 'gold', color: pal.ruleGold };
    } else {
      rule = { x1: boxes.titleLeft, x2: Math.min(w - boxes.rightPad, boxes.titleLeft + clamp(Math.round(w * 0.1), 34, 52)), y: ruleY, width: 2.5, mode: 'accent', color: accent };
    }
    bodyTop = ruleY + frontBodyGap;
  } else {
    const headerBottom = boxes.stacked
      ? titleTop + titleHeight
      : Math.max(boxes.seal.y + boxes.seal.size, titleTop + titleHeight);
    const ruleY = headerBottom + clamp(Math.round(h * 0.028), 5, 9);
    rule = { x1: boxes.bodyLeft + 2, x2: w - boxes.bodyLeft - 2, y: ruleY, width: 1.5, mode: 'gold', color: pal.ruleGold };
    bodyTop = ruleY + clamp(Math.round(h * 0.036), 7, 11);
  }

  // 提示标签（正面 node.hint，背面「点击翻回」）：按实测文字宽度生成牌面
  // 正面牌面靠右；背面靠左，给右下角的核对印章让位，二者互不遮挡
  const hintSize = clamp(Math.round((node.bodySize || 16) * 0.76), 11, 15);
  const hintHeightPill = kind === 'parchment' ? hintSize + 13 : hintSize + 11;
  let hint: FlipSkinLayout['hint'] = null;
  let hintPlate: SvgSpec['hintPlate'] = null;
  if (hintText) {
    const measured = measure({
      text: hintText,
      fontSize: hintSize,
      fontFamily: bodyFont,
      fontWeight: 600,
      wrapWidth: 4000,
      lineHeight: Math.round(hintSize * 1.3),
      wrap: false,
    });
    const plateW = Math.ceil(measured.width) + (kind === 'parchment' ? 35 : 26);
    const plateH = hintHeightPill;
    const plateX = side === 'front'
      ? Math.max(6, w - boxes.rightPad - plateW)
      : boxes.bodyLeft;
    const plateY = h - clamp(Math.round(h * 0.065), 8, 18) - plateH;
    hintPlate = { x: plateX, y: plateY, width: plateW, height: plateH };
    const textX = kind === 'parchment' ? plateX + 23 : plateX + (plateW - measured.width) / 2;
    hint = {
      text: hintText,
      x: textX,
      y: plateY + (plateH - measured.height) / 2 - 1,
      fontSize: hintSize,
      color: pal.hintColor,
    };
  }

  // 印章（背面）：右下角；窄卡上与背面左侧提示牌重叠时上移到提示牌上方
  const stampSize = clamp(Math.round(base * 0.34), 42, 82);
  let stamp: SvgSpec['stamp'] = null;
  if (side === 'back') {
    const stampX = w - clamp(Math.round(w * 0.045), 12, 26) - stampSize;
    let stampY = h - clamp(Math.round(h * 0.065), 10, 18) - stampSize;
    if (hintPlate && stampX < hintPlate.x + hintPlate.width + 4) {
      stampY = hintPlate.y - clamp(Math.round(h * 0.03), 5, 10) - stampSize;
    }
    stamp = { size: stampSize, x: stampX, y: stampY };
  }

  // 正文：按可用高度自动缩字号，保证长文案不溢出卡片，也不压住底部提示牌与印章
  let bodyLimitBottom = h - clamp(Math.round(h * 0.055), 8, 16);
  if (hintPlate) bodyLimitBottom = Math.min(bodyLimitBottom, hintPlate.y - 6);
  if (stamp) bodyLimitBottom = Math.min(bodyLimitBottom, stamp.y - 4);
  const bodyText = face.body || ' ';
  const baseBodySize = Math.max(12, Math.round(node.bodySize || 16));
  const maxBodyH = Math.max(16, bodyLimitBottom - bodyTop);
  const minBodySize = Math.max(10, baseBodySize - 4);
  let bodySize = baseBodySize;
  let bodyLineHeight = Math.round(bodySize * 1.62);
  let bodyMeasured = measure({
    text: bodyText,
    fontSize: bodySize,
    fontFamily: bodyFont,
    fontWeight: 400,
    wrapWidth: boxes.bodyWrapWidth,
    lineHeight: bodyLineHeight,
    wrap: true,
  });
  while (bodyMeasured.height > maxBodyH && bodySize > minBodySize) {
    bodySize -= 1;
    bodyLineHeight = Math.round(bodySize * 1.62);
    bodyMeasured = measure({
      text: bodyText,
      fontSize: bodySize,
      fontFamily: bodyFont,
      fontWeight: 400,
      wrapWidth: boxes.bodyWrapWidth,
      lineHeight: bodyLineHeight,
      wrap: true,
    });
  }

  // 叶脉水印（羊皮纸正面左下角）
  const leafW = clamp(Math.round(w * 0.28), 70, 150);
  const leafH = Math.round(leafW * 0.434);
  const leaf: SvgSpec['leaf'] = kind === 'parchment' && side === 'front'
    ? {
        x: clamp(Math.round(w * 0.065), 14, 34),
        y: h - clamp(Math.round(h * 0.05), 8, 14) - leafH,
        width: leafW,
        height: leafH,
      }
    : null;

  const frameInset = clamp(Math.round(w * 0.016), 6, 9);
  const cornerSize = clamp(Math.round(base * 0.135), 16, 32);

  const svg = buildFlipSkinSvg({
    kind,
    side,
    width: w,
    height: h,
    radius: boxes.radius,
    accent,
    seal: boxes.seal,
    frameInset,
    cornerSize,
    hintPlate,
    stamp,
    leaf,
    ribbon,
  });

  return {
    kind,
    boxes,
    title: {
      text: titleText,
      x: boxes.titleLeft,
      y: titleTop,
      fontSize: titleSize,
      fontFamily: titleFont,
      fontWeight: 700,
      color: pal.titleColor,
      wrap: true,
      wrapWidth: titleWrapWidth,
      lineHeight: finalTitleLineH,
    },
    body: {
      text: bodyText,
      x: boxes.bodyLeft,
      y: bodyTop,
      fontSize: bodySize,
      fontFamily: bodyFont,
      fontWeight: 400,
      color: pal.bodyColor,
      wrap: true,
      wrapWidth: boxes.bodyWrapWidth,
      lineHeight: bodyLineHeight,
    },
    hint,
    rule,
    svg,
    fallbackColor: pal.fallbackColor,
    fallbackBorder: pal.fallbackBorder,
    fallbackRadius: boxes.radius,
  };
}
