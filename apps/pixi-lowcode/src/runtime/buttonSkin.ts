/**
 * 按钮写实皮肤（纯逻辑模块，不依赖 Pixi）：
 * 为带 skin 标记的按钮生成象牙珐琅牌、黄铜按键与深色铜边按键三种材质外观，
 * 输出装饰底图 SVG 与文字 / 图标排版参数，供运行时 createButtonView 绘制。
 */

import { hexToRgb } from '@/shared/palette';
import type { ButtonSkin } from '@/shared/types';

export type ButtonSkinKind = ButtonSkin;

export function isButtonSkin(value: unknown): value is ButtonSkinKind {
  return value === 'enamel' || value === 'brass' || value === 'brass-outline';
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface ButtonSkinInput {
  kind: ButtonSkinKind;
  width: number;
  height: number;
  radius: number;
  hasIcon: boolean;
  iconPosition: 'left' | 'right';
  baseFontSize: number;
  baseFontWeight: number;
}

export interface ButtonSkinLayout {
  kind: ButtonSkinKind;
  svg: string;
  textColor: string;
  fontWeight: number;
  fontSize: number;
  /** 左对齐排布时文字起点（珐琅牌） */
  textLeft: number;
  /** 文字可用最大宽度（超出时运行时自动缩字号） */
  textMaxWidth: number;
  /** 是否把图标 + 文字作为整体水平居中（黄铜系列） */
  centered: boolean;
  /** 内容垂直居中基准线（扣除底部厚度与投影后的牌面中心） */
  centerY: number;
  iconSize: number;
  iconColor: string;
  medallion: { cx: number; cy: number; r: number } | null;
  fallbackFill: string;
  fallbackBorder: string;
  fallbackStrokeWidth: number;
  fallbackRadius: number;
  hoverAlpha: number;
  pressAlpha: number;
}

/** 珐琅牌与黄铜件的通用渐变定义 */
function enamelDefs(): string {
  return [
    '<linearGradient id="en" x1="0" y1="0" x2="0.22" y2="1">',
    '<stop offset="0" stop-color="#f7f4ec"/><stop offset=".42" stop-color="#efe7d8"/>',
    '<stop offset=".8" stop-color="#e3d6be"/><stop offset="1" stop-color="#d2c2a4"/>',
    '</linearGradient>',
    '<linearGradient id="enGloss" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".46"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>',
    '</linearGradient>',
    '<linearGradient id="enRim" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#a3875d"/><stop offset=".5" stop-color="#88704c"/><stop offset="1" stop-color="#6b573b"/>',
    '</linearGradient>',
    '<radialGradient id="med" cx=".36" cy=".28" r=".82">',
    '<stop offset="0" stop-color="#ecdfc2"/><stop offset=".36" stop-color="#c9ab74"/>',
    '<stop offset=".72" stop-color="#9c7f50"/><stop offset="1" stop-color="#6e5732"/>',
    '</radialGradient>',
    '<linearGradient id="br" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#d9c49a"/><stop offset=".34" stop-color="#c4a978"/>',
    '<stop offset=".68" stop-color="#a68c60"/><stop offset="1" stop-color="#876f48"/>',
    '</linearGradient>',
    '<linearGradient id="brSheen" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#ffffff" stop-opacity=".2"/><stop offset=".35" stop-color="#ffffff" stop-opacity=".03"/>',
    '<stop offset=".7" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/>',
    '</linearGradient>',
    '<linearGradient id="dusk" x1="0" y1="0" x2="0.3" y2="1">',
    '<stop offset="0" stop-color="#352c52"/><stop offset=".55" stop-color="#272042"/><stop offset="1" stop-color="#1c1734"/>',
    '</linearGradient>',
  ].join('');
}

/** 生成按钮皮肤底图 SVG（象牙珐琅牌 / 黄铜按键 / 深色铜边按键） */
export function buildButtonSkinSvg(input: {
  kind: ButtonSkinKind;
  width: number;
  height: number;
  radius: number;
  medallion: { cx: number; cy: number; r: number } | null;
}): string {
  const { kind, medallion } = input;
  const w = Math.max(20, Math.round(input.width));
  const h = Math.max(20, Math.round(input.height));
  const r = clamp(input.radius, 6, 30);
  if (kind === 'enamel') {
    const bx = 2;
    const by = 2;
    const bw = Math.max(10, w - 4);
    const bh = Math.max(10, h - 10);
    const blur = clamp(w * 0.012, 2.5, 5);
    const parts: string[] = [];
    parts.push(`<rect x="${bx + 2}" y="${by + 6}" width="${bw - 4}" height="${bh}" rx="${r}" fill="#2a2018" opacity=".34" filter="url(#soft)"/>`);
    parts.push(`<rect x="${bx}" y="${by + 4}" width="${bw}" height="${bh}" rx="${r}" fill="#9c8763"/>`);
    parts.push(`<clipPath id="enClip"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}"/></clipPath>`);
    parts.push(`<g clip-path="url(#enClip)">`);
    parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#en)"/>`);
    parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${Math.round(bh * 0.44)}" fill="url(#enGloss)"/>`);
    parts.push(`<rect x="${bx}" y="${by + bh - Math.round(bh * 0.16)}" width="${bw}" height="${Math.round(bh * 0.16)}" fill="#7a6644" opacity=".08"/>`);
    parts.push(`</g>`);
    parts.push(`<rect x="${bx + 1.5}" y="${by + 1.5}" width="${bw - 3}" height="${bh - 3}" rx="${Math.max(4, r - 1)}" fill="none" stroke="url(#enRim)" stroke-width="2.4"/>`);
    parts.push(`<rect x="${bx + 6.5}" y="${by + 6.5}" width="${bw - 13}" height="${bh - 13}" rx="${Math.max(2, r - 6)}" fill="none" stroke="#efe6d2" stroke-opacity=".36" stroke-width="1.2"/>`);
    parts.push(`<rect x="${bx + 1}" y="${by + 1}" width="${bw - 2}" height="${bh - 2}" rx="${Math.max(4, r - 1)}" fill="none" stroke="#6b583a" stroke-opacity=".4" stroke-width="1"/>`);
    if (medallion) {
      const { cx, cy, r: mr } = medallion;
      parts.push(`<circle cx="${cx + 1}" cy="${cy + 2}" r="${mr + 1.5}" fill="#2f2418" opacity=".26"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${mr}" fill="url(#med)" stroke="#6b5535" stroke-width="1.4"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${Math.max(4, mr - 4.2)}" fill="none" stroke="#6b5535" stroke-opacity=".32" stroke-width="1.6"/>`);
      parts.push(`<path d="M ${cx - mr * 0.62} ${cy - mr * 0.18} A ${mr * 0.68} ${mr * 0.68} 0 0 1 ${cx - mr * 0.06} ${cy - mr * 0.68}" fill="none" stroke="#efe6d2" stroke-opacity=".4" stroke-width="${Math.max(1.2, mr * 0.09)}" stroke-linecap="round"/>`);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${enamelDefs()}<filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>${parts.join('')}</svg>`;
  }
  if (kind === 'brass') {
    const bx = 2;
    const by = 1.5;
    const bw = Math.max(10, w - 4);
    const bh = Math.max(10, h - 8);
    const blur = clamp(w * 0.01, 2, 4);
    const parts: string[] = [];
    parts.push(`<rect x="${bx + 1}" y="${by + 4}" width="${bw - 2}" height="${bh}" rx="${r}" fill="#1c1710" opacity=".38" filter="url(#soft)"/>`);
    parts.push(`<rect x="${bx}" y="${by + 3.5}" width="${bw}" height="${bh}" rx="${r}" fill="#7f6743"/>`);
    parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}" fill="url(#br)"/>`);
    parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}" fill="url(#brSheen)"/>`);
    parts.push(`<rect x="${bx + 2}" y="${by + 2}" width="${bw - 4}" height="${Math.round(bh * 0.42)}" rx="${Math.max(3, r - 2)}" fill="none" stroke="#efe6d2" stroke-opacity=".34" stroke-width="1.3"/>`);
    parts.push(`<rect x="${bx + 0.75}" y="${by + 0.75}" width="${bw - 1.5}" height="${bh - 1.5}" rx="${Math.max(4, r - 0.75)}" fill="none" stroke="#6b583a" stroke-opacity=".8" stroke-width="1.4"/>`);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${enamelDefs()}<filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>${parts.join('')}</svg>`;
  }
  // brass-outline：深色底板 + 细黄铜描边
  const bx = 2;
  const by = 2;
  const bw = Math.max(10, w - 4);
  const bh = Math.max(10, h - 8);
  const blur = clamp(w * 0.01, 2, 4);
  const parts: string[] = [];
  parts.push(`<rect x="${bx + 1}" y="${by + 4}" width="${bw - 2}" height="${bh}" rx="${r}" fill="#0d0718" opacity=".42" filter="url(#soft)"/>`);
  parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}" fill="url(#dusk)"/>`);
  parts.push(`<rect x="${bx + 1.4}" y="${by + 1.4}" width="${bw -2.8}" height="${bh - 2.8}" rx="${Math.max(4, r - 1)}" fill="none" stroke="url(#enRim)" stroke-width="1.8"/>`);
  parts.push(`<rect x="${bx + 5}" y="${by + 5}" width="${bw - 10}" height="${bh - 10}" rx="${Math.max(2, r - 4)}" fill="none" stroke="#e6dcc6" stroke-opacity=".1" stroke-width="1"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${enamelDefs()}<filter id="soft" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>${parts.join('')}</svg>`;
}

/** 计算按钮皮肤排版：字号、文字颜色、图标位置与徽章圆心 */
export function buildButtonSkinLayout(input: ButtonSkinInput): ButtonSkinLayout {
  const w = Math.max(20, Math.round(input.width));
  const h = Math.max(20, Math.round(input.height));
  if (input.kind === 'enamel') {
    const r = clamp(input.radius || 16, 8, 26);
    const centerY = h / 2 - 3;
    const padL = Math.round(h * 0.12);
    const padR = Math.round(h * 0.1);
    const d = clamp(Math.round(h * 0.54), 28, 104);
    const medallion = input.hasIcon ? { cx: padL + d / 2, cy: centerY, r: d / 2 } : null;
    const gap = Math.max(8, Math.round(h * 0.14));
    const textLeft = medallion ? padL + d + gap : Math.round(h * 0.16);
    const textMaxWidth = Math.max(20, w - textLeft - (medallion ? padR : Math.round(h * 0.16)));
    const fontSize = clamp(Math.max(Math.round(h * 0.2), Math.round(input.baseFontSize || 0)), 14, 44);
    const iconSize = medallion ? Math.round(d * 0.5) : 0;
    return {
      kind: 'enamel',
      svg: buildButtonSkinSvg({ kind: 'enamel', width: w, height: h, radius: r, medallion }),
      textColor: '#2f261c',
      fontWeight: 800,
      fontSize,
      textLeft,
      textMaxWidth,
      centered: !medallion,
      centerY,
      iconSize,
      iconColor: '#3a2f20',
      medallion,
      fallbackFill: '#eee5d2',
      fallbackBorder: '#9a8258',
      fallbackStrokeWidth: 3,
      fallbackRadius: r,
      hoverAlpha: 0.14,
      pressAlpha: 0.08,
    };
  }
  const r = clamp(input.radius || 12, 8, 16);
  const base = input.baseFontSize > 0 ? input.baseFontSize : 18;
  const fontSize = clamp(Math.min(Math.round(h * 0.34), Math.round(base) + 2), 13, 22);
  const iconSize = input.hasIcon ? Math.round(fontSize * 1.15) : 0;
  if (input.kind === 'brass') {
    return {
      kind: 'brass',
      svg: buildButtonSkinSvg({ kind: 'brass', width: w, height: h, radius: r, medallion: null }),
      textColor: '#2c2418',
      fontWeight: 700,
      fontSize,
      textLeft: 0,
      textMaxWidth: Math.max(20, w - 24 - (iconSize ? iconSize + 8 : 0)),
      centered: true,
      centerY: h / 2 - 2.5,
      iconSize,
      iconColor: '#4e3f2a',
      medallion: null,
      fallbackFill: '#c2a878',
      fallbackBorder: '#7a6242',
      fallbackStrokeWidth: 1.6,
      fallbackRadius: r,
      hoverAlpha: 0.16,
      pressAlpha: 0.1,
    };
  }
  return {
    kind: 'brass-outline',
    svg: buildButtonSkinSvg({ kind: 'brass-outline', width: w, height: h, radius: r, medallion: null }),
    textColor: '#efe6d2',
    fontWeight: 600,
    fontSize,
    textLeft: 0,
    textMaxWidth: Math.max(20, w - 28 - (iconSize ? iconSize + 8 : 0)),
    centered: true,
    centerY: h / 2 - 2,
    iconSize,
    iconColor: '#d3bf98',
    medallion: null,
    fallbackFill: '#282144',
    fallbackBorder: '#9c8763',
    fallbackStrokeWidth: 2.2,
    fallbackRadius: r,
    hoverAlpha: 0.1,
    pressAlpha: 0.12,
  };
}
