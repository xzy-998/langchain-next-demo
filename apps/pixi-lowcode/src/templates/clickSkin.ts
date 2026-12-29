/**
 * 顺序连点写实皮肤（模板后处理）：
 * 扫描内置模板中的「顺序连点」玩法页，按三种结构模式统一替换为同一套写实材质语言：
 *  - 步骤牌覆盖模式（如急救 CPR）：胡桃木控制台底板 + 象牙珐琅步骤牌（黄铜圆徽图标）；
 *    点对后隐藏按钮、弹出带金章对勾的翡翠绿珐琅完成牌（标题 + 「第 N 步 · 已锁定」）。
 *  - 卡片链模式（如组件奇境）：黑胡桃木控制台 + 五张黑胡桃木步骤卡（珐琅编号徽章）+ 黄铜按键；
 *    点亮后按钮处显示翡翠绿「已点亮」珐琅牌，卡片右上角弹出金章对勾；底部进度面板换成胡桃木铜边面板。
 *  - 徽章点亮模式（如 JavaScript DOM）：胡桃木控制台 + 象牙珐琅步骤牌，点对后在卡片右上角弹出金章对勾。
 * 全部替换保留原节点 ID、交互动作、动画片段与初始显隐；重复执行幂等。
 */

import { createNode } from '@/shared/defaults';
import { ICONS } from '@/shared/icons';
import { DEFAULT_FONT, hexToRgb, mixHex, normalizeHex } from '@/shared/palette';
import type {
  Action,
  ButtonNode,
  GroupNode,
  ImageNode,
  Page,
  Project,
  SceneNode,
  ShapeNode,
  TextNode,
} from '@/shared/types';
import { svgAsset } from './assets';

/** 金章对勾素材（尺寸 64×64，各页共用） */
export const CLICK_SKIN_GOLD_CHECK_ASSET = 'click-skin-gold-check';

const KAI_FONT = '"KaiTi", "STKaiti", "Kaiti SC", "Songti SC", serif';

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

/** 珐琅编号徽章的数字墨色：亮色底用深墨，深色底用米白 */
export function badgeInkFor(accent: string): string {
  const safe = /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : '#c2a878';
  if (luminance(safe) < 0.42 && luminance(safe) > 0.1) {
    // 中等偏暗的蓝 / 紫珐琅：米白数字更清晰
    return '#f5f0e4';
  }
  if (luminance(safe) >= 0.42) return '#2c241a';
  return '#f5f0e4';
}

/** 估算文本宽度（不依赖 Canvas）：CJK 按 1em，其它按 0.58em */
function estimateTextWidth(text: string, fontSize: number): number {
  let width = 0;
  for (const ch of text) {
    width += /[\u2e80-\u9fff\uff00-\uffef]/.test(ch) ? fontSize : fontSize * 0.58;
  }
  return width;
}

// ---------------------------------------------------------------- SVG 画稿

function woodDefs(seed: number): string {
  return [
    '<filter id="grainD" x="0" y="0" width="100%" height="100%">',
    `<feTurbulence type="fractalNoise" baseFrequency="0.012 0.46" numOctaves="3" seed="${seed}" stitchTiles="stitch"/>`,
    '<feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 0.36 -0.14"/>',
    '</filter>',
    '<filter id="grainL" x="0" y="0" width="100%" height="100%">',
    `<feTurbulence type="fractalNoise" baseFrequency="0.02 0.62" numOctaves="2" seed="${seed + 11}" stitchTiles="stitch"/>`,
    '<feColorMatrix type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.76  0 0 0 0 0.56  0 0 0 0.24 -0.11"/>',
    '</filter>',
  ].join('');
}

function brassLineDefs(): string {
  return [
    '<linearGradient id="brassLine" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#8a6b40"/><stop offset=".28" stop-color="#b69d72"/>',
    '<stop offset=".55" stop-color="#9c8158"/><stop offset=".8" stop-color="#bca47a"/>',
    '<stop offset="1" stop-color="#8a6b40"/></linearGradient>',
    '<radialGradient id="rivet" cx=".35" cy=".3" r=".82">',
    '<stop offset="0" stop-color="#e8dfcb"/><stop offset=".45" stop-color="#b0936a"/>',
    '<stop offset=".85" stop-color="#7a6446"/><stop offset="1" stop-color="#54432e"/></radialGradient>',
    '<radialGradient id="goldBadge" cx=".35" cy=".28" r=".82">',
    '<stop offset="0" stop-color="#efe3c6"/><stop offset=".4" stop-color="#cfb382"/>',
    '<stop offset=".78" stop-color="#a5885c"/><stop offset="1" stop-color="#755d3b"/></radialGradient>',
  ].join('');
}

/** 生成胡桃木控制台 / 面板 / 铭牌底图 SVG：木纹渐变 + 噪声纹理 + 黄铜双线边框 + 四角铆钉 */
export function buildWalnutSvg(input: {
  width: number;
  height: number;
  radius: number;
  seed?: number;
  chevrons?: { x: number; y: number }[];
  rivets?: boolean;
}): string {
  const w = Math.max(24, round(input.width));
  const h = Math.max(24, round(input.height));
  const r = clamp(round(input.radius), 4, Math.floor(Math.min(w, h) / 2));
  const seed = input.seed ?? ((round(w * 7 + h * 13) % 97) + 1);
  const frameInset = clamp(round(Math.min(w, h) * 0.03), 6, 12);
  const rivetInset = clamp(round(Math.min(w, h) * 0.11), frameInset + 4, 24);
  const rr = clamp(Math.min(w, h) * 0.018, 2.4, 5);
  const parts: string[] = [];
  parts.push('<defs>');
  parts.push('<linearGradient id="wood" x1="0" y1="0" x2="0.16" y2="1"><stop offset="0" stop-color="#5c4735"/><stop offset=".42" stop-color="#4b3a2b"/><stop offset="1" stop-color="#34281e"/></linearGradient>');
  parts.push('<radialGradient id="woodLight" cx=".5" cy=".08" r=".9"><stop offset="0" stop-color="#e8d5b4" stop-opacity=".13"/><stop offset=".5" stop-color="#e8d5b4" stop-opacity=".02"/><stop offset="1" stop-color="#0c0906" stop-opacity=".24"/></radialGradient>');
  parts.push(`<clipPath id="boardClip"><rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${r}"/></clipPath>`);
  parts.push(woodDefs(seed));
  parts.push(brassLineDefs());
  parts.push('</defs>');
  parts.push(`<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${r}" fill="url(#wood)"/>`);
  parts.push('<g clip-path="url(#boardClip)">');
  parts.push(`<rect x="2" y="2" width="${w - 4}" height="${h - 4}" fill="url(#woodLight)"/>`);
  parts.push(`<rect x="2" y="2" width="${w - 4}" height="${h - 4}" filter="url(#grainD)"/>`);
  parts.push(`<rect x="2" y="2" width="${w - 4}" height="${h - 4}" filter="url(#grainL)"/>`);
  // 几条走向自然的木纹线
  parts.push(`<path d="M 12 ${round(h * 0.3)} C ${round(w * 0.3)} ${round(h * 0.26)}, ${round(w * 0.62)} ${round(h * 0.33)}, ${w - 12} ${round(h * 0.28)}" fill="none" stroke="#1f1812" stroke-opacity=".26" stroke-width="2.2" stroke-linecap="round"/>`);
  parts.push(`<path d="M 12 ${round(h * 0.72)} C ${round(w * 0.34)} ${round(h * 0.76)}, ${round(w * 0.64)} ${round(h * 0.67)}, ${w - 12} ${round(h * 0.73)}" fill="none" stroke="#1f1812" stroke-opacity=".18" stroke-width="1.7" stroke-linecap="round"/>`);
  parts.push(`<path d="M 12 ${round(h * 0.54)} C ${round(w * 0.3)} ${round(h * 0.5)}, ${round(w * 0.7)} ${round(h * 0.57)}, ${w - 12} ${round(h * 0.51)}" fill="none" stroke="#e6d4b4" stroke-opacity=".08" stroke-width="1.6" stroke-linecap="round"/>`);
  parts.push('</g>');
  // 深色外沿 + 黄铜双线框
  parts.push(`<rect x="3.2" y="3.2" width="${w - 6.4}" height="${h - 6.4}" rx="${Math.max(3, r - 1)}" fill="none" stroke="#221a13" stroke-opacity=".8" stroke-width="2.2"/>`);
  parts.push(`<rect x="${frameInset + 2}" y="${frameInset + 2}" width="${w - (frameInset + 2) * 2}" height="${h - (frameInset + 2) * 2}" rx="${Math.max(2, r - frameInset)}" fill="none" stroke="url(#brassLine)" stroke-width="1.8" stroke-opacity=".68"/>`);
  parts.push(`<rect x="${frameInset + 5.5}" y="${frameInset + 5.5}" width="${w - (frameInset + 5.5) * 2}" height="${h - (frameInset + 5.5) * 2}" rx="${Math.max(2, r - frameInset - 4)}" fill="none" stroke="#e6d8bd" stroke-width="1" stroke-opacity=".16"/>`);
  parts.push(`<path d="M ${r + 10} ${frameInset + 5.5} H ${w - r - 10}" stroke="#e6d4b0" stroke-opacity=".14" stroke-width="1.4" stroke-linecap="round"/>`);
  if (input.rivets !== false) {
    const points: [number, number][] = [
      [rivetInset, rivetInset],
      [w - rivetInset, rivetInset],
      [rivetInset, h - rivetInset],
      [w - rivetInset, h - rivetInset],
    ];
    for (const [x, y] of points) {
      parts.push(`<circle cx="${x + 0.6}" cy="${y + 1.2}" r="${rr + 1}" fill="#0b0805" opacity=".4"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="${rr}" fill="url(#rivet)"/>`);
      parts.push(`<circle cx="${x}" cy="${y}" r="${Math.max(0.8, rr * 0.34)}" fill="#3f3224" opacity=".5"/>`);
      parts.push(`<path d="M ${x - rr * 0.6} ${y - rr * 0.05} A ${rr * 0.64} ${rr * 0.64} 0 0 1 ${x - rr * 0.05} ${y - rr * 0.64}" fill="none" stroke="#efe7d6" stroke-opacity=".45" stroke-width="${Math.max(0.7, rr * 0.24)}" stroke-linecap="round"/>`);
    }
  }
  if (input.chevrons) {
    for (const c of input.chevrons) {
      parts.push(`<path d="M ${c.x - 3.5} ${c.y - 9} L ${c.x + 4.5} ${c.y} L ${c.x - 3.5} ${c.y + 9}" fill="none" stroke="#1a130d" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
      parts.push(`<path d="M ${c.x - 3.5} ${c.y - 9} L ${c.x + 4.5} ${c.y} L ${c.x - 3.5} ${c.y + 9}" fill="none" stroke="#b29a70" stroke-opacity=".82" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

/** 黑胡桃木步骤卡的珐琅编号徽章几何：圆心与半径（卡片局部坐标） */
export function galBadgeGeometry(width: number, height: number): { cx: number; cy: number; r: number } {
  const base = Math.min(width, height);
  const r = clamp(round(base * 0.082), 16, 32);
  return { cx: round(r * 1.82), cy: round(r * 1.74), r };
}

/** 生成黑胡桃木步骤卡底图 SVG：深色木纹卡面 + 黄铜细框 + 珐琅编号徽章底环（数字由文本节点绘制） */
export function buildGalCardSvg(input: {
  width: number;
  height: number;
  radius: number;
  accent: string;
  badge?: { cx: number; cy: number; r: number };
}): string {
  const w = Math.max(60, round(input.width));
  const h = Math.max(60, round(input.height));
  const r = clamp(round(input.radius), 4, Math.floor(Math.min(w, h) / 2));
  const rawAccent = /^#[0-9a-fA-F]{6}$/.test(input.accent) ? input.accent : '#c2a878';
  // 徽章底色向灰调收一点，避免高饱和强调色在黑胡桃木卡面上过于跳眼
  const accent = mixHex(rawAccent, '#8a7660', 0.22);
  const badge = input.badge ?? galBadgeGeometry(w, h);
  const seed = ((round(w * 5 + h * 11) % 89) + 3);
  const light = mixHex(accent, '#ffffff', 0.32);
  const deep = mixHex(accent, '#000000', 0.42);
  const parts: string[] = [];
  parts.push('<defs>');
  parts.push('<linearGradient id="cardWood" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#4f3d2d"/><stop offset=".45" stop-color="#402f23"/><stop offset="1" stop-color="#2d2219"/></linearGradient>');
  parts.push('<radialGradient id="cardLight" cx=".5" cy=".06" r=".9"><stop offset="0" stop-color="#e8d5b4" stop-opacity=".1"/><stop offset=".45" stop-color="#e8d5b4" stop-opacity=".015"/><stop offset="1" stop-color="#000000" stop-opacity=".22"/></radialGradient>');
  parts.push(`<clipPath id="cardClip"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}"/></clipPath>`);
  parts.push(woodDefs(seed));
  parts.push(brassLineDefs());
  parts.push(`<radialGradient id="badgeFill" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${accent}"/><stop offset="1" stop-color="${deep}"/></radialGradient>`);
  parts.push('</defs>');
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#cardWood)"/>`);
  parts.push('<g clip-path="url(#cardClip)">');
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="url(#cardLight)"/>`);
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" filter="url(#grainD)"/>`);
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" filter="url(#grainL)"/>`);
  parts.push(`<path d="M 10 ${round(h * 0.42)} C ${round(w * 0.32)} ${round(h * 0.39)}, ${round(w * 0.64)} ${round(h * 0.45)}, ${w - 10} ${round(h * 0.4)}" fill="none" stroke="#1f1812" stroke-opacity=".24" stroke-width="2" stroke-linecap="round"/>`);
  parts.push(`<path d="M 10 ${round(h * 0.82)} C ${round(w * 0.34)} ${round(h * 0.85)}, ${round(w * 0.66)} ${round(h * 0.8)}, ${w - 10} ${round(h * 0.83)}" fill="none" stroke="#e6d4b4" stroke-opacity=".06" stroke-width="1.4" stroke-linecap="round"/>`);
  parts.push('</g>');
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="none" stroke="#211913" stroke-width="1.6"/>`);
  parts.push(`<rect x="4.5" y="4.5" width="${w - 9}" height="${h - 9}" rx="${Math.max(2, r - 3)}" fill="none" stroke="url(#brassLine)" stroke-width="1.2" stroke-opacity=".5"/>`);
  parts.push(`<path d="M ${r + 6} 5.5 H ${w - r - 6}" stroke="#e6d4b0" stroke-opacity=".12" stroke-width="1.2" stroke-linecap="round"/>`);
  parts.push(`<circle cx="${badge.cx + 0.8}" cy="${badge.cy + 2.6}" r="${badge.r + 1.4}" fill="#0c0906" opacity=".4"/>`);
  parts.push(`<circle cx="${badge.cx}" cy="${badge.cy}" r="${badge.r}" fill="url(#rivet)"/>`);
  parts.push(`<circle cx="${badge.cx}" cy="${badge.cy}" r="${badge.r - 3.2}" fill="url(#badgeFill)" stroke="#33271a" stroke-opacity=".5" stroke-width="1.1"/>`);
  parts.push(`<circle cx="${badge.cx}" cy="${badge.cy}" r="${badge.r - 3.2}" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="1"/>`);
  parts.push(`<path d="M ${badge.cx - badge.r * 0.52} ${badge.cy - badge.r * 0.16} A ${badge.r * 0.58} ${badge.r * 0.58} 0 0 1 ${badge.cx - badge.r * 0.06} ${badge.cy - badge.r * 0.58}" fill="none" stroke="#ffffff" stroke-opacity=".32" stroke-width="${Math.max(1, badge.r * 0.08)}" stroke-linecap="round"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

/** 金章对勾矢量图形片段（圆心 cx,cy 半径 r，内部路径按 32 基准缩放） */
function goldCheckMarkup(cx: number, cy: number, r: number): string {
  const k = r / 27;
  if (k <= 0) return '';
  return [
    `<circle cx="${cx + 0.6}" cy="${cy + r * 0.1}" r="${r * 0.98}" fill="#120e09" opacity=".32"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#goldBadge)" stroke="#6b573a" stroke-width="${Math.max(1.1, r * 0.07)}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.85}" fill="none" stroke="#efe4cb" stroke-opacity=".34" stroke-width="${Math.max(0.8, r * 0.05)}"/>`,
    `<path d="M ${cx - r * 0.41} ${cy + r * 0.03} L ${cx - r * 0.11} ${cy + r * 0.34} L ${cx + r * 0.46} ${cy - r * 0.3}" fill="none" stroke="#3a2c1a" stroke-width="${Math.max(1.6, r * 0.2)}" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M ${cx - r * 0.68} ${cy - r * 0.3} A ${r * 0.78} ${r * 0.78} 0 0 1 ${cx - r * 0.2} ${cy - r * 0.74}" fill="none" stroke="#f2e8d2" stroke-opacity=".36" stroke-width="${Math.max(1, r * 0.1)}" stroke-linecap="round"/>`,
  ].join('');
}

/** 金章对勾素材 SVG（64×64） */
export function buildGoldCheckSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs>${brassLineDefs()}</defs>${goldCheckMarkup(32, 32, 27)}</svg>`;
}

/** 翡翠绿「已点亮」珐琅牌 SVG（不含文字，文字由文本节点绘制） */
export function buildLitPlaqueSvg(width: number, height: number, radius = 13): string {
  const w = Math.max(40, round(width));
  const h = Math.max(24, round(height));
  const r = clamp(round(radius), 6, Math.floor(h / 2) - 4);
  const bx = 2;
  const by = 2;
  const bw = w - 4;
  const bh = h - 10;
  const parts: string[] = [];
  parts.push('<defs>');
  parts.push('<linearGradient id="litG" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#4a8a70"/><stop offset=".45" stop-color="#2f6f59"/><stop offset="1" stop-color="#1d5140"/></linearGradient>');
  parts.push('<linearGradient id="litGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".24"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>');
  parts.push('<linearGradient id="litRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c39a"/><stop offset=".5" stop-color="#b0955f"/><stop offset="1" stop-color="#7f6740"/></linearGradient>');
  parts.push(`<clipPath id="litClip"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}"/></clipPath>`);
  parts.push('</defs>');
  parts.push(`<rect x="${bx + 2}" y="${by + 6}" width="${bw - 4}" height="${bh}" rx="${r}" fill="#06150d" opacity=".34"/>`);
  parts.push(`<rect x="${bx}" y="${by + 4}" width="${bw}" height="${bh}" rx="${r}" fill="#1a4636"/>`);
  parts.push(`<g clip-path="url(#litClip)">`);
  parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#litG)"/>`);
  parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${Math.round(bh * 0.46)}" fill="url(#litGloss)"/>`);
  parts.push('</g>');
  parts.push(`<rect x="${bx + 1.6}" y="${by + 1.6}" width="${bw - 3.2}" height="${bh - 3.2}" rx="${Math.max(4, r - 1)}" fill="none" stroke="url(#litRim)" stroke-width="2"/>`);
  parts.push(`<rect x="${bx + 5.4}" y="${by + 5.4}" width="${bw - 10.8}" height="${bh - 10.8}" rx="${Math.max(2, r - 4)}" fill="none" stroke="#ead9b8" stroke-opacity=".2" stroke-width="1"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

/** 翡翠绿完成牌的排版参数（与 buildEnamelDoneSvg 共用同一套比例） */
export function enamelDoneLayout(width: number, height: number): {
  textLeft: number;
  maxTextWidth: number;
  titleFontSize: number;
  titleLineHeight: number;
  titleY: number;
  subFontSize: number;
  subLineHeight: number;
  subY: number;
  medallion: { cx: number; cy: number; r: number } | null;
  iconSize: number;
  badge: { cx: number; cy: number; r: number };
} {
  const w = Math.max(80, round(width));
  const h = Math.max(60, round(height));
  const centerY = h / 2 - 3;
  const padL = round(h * 0.12);
  const padR = round(h * 0.09);
  const d = clamp(round(h * 0.54), 28, 104);
  const gap = Math.max(8, round(h * 0.14));
  const textLeft = padL + d + gap;
  const titleFontSize = clamp(round(h * 0.19), 16, 36);
  const titleLineHeight = round(titleFontSize * 1.24);
  const subFontSize = clamp(round(h * 0.1), 12, 20);
  const subLineHeight = round(subFontSize * 1.3);
  const titleCenterY = centerY - round(h * 0.055);
  const subCenterY = centerY + round(h * 0.13);
  const badgeR = clamp(round(Math.min(w, h) * 0.13), 14, 26);
  return {
    textLeft,
    maxTextWidth: Math.max(40, w - textLeft - padR),
    titleFontSize,
    titleLineHeight,
    titleY: round(titleCenterY - titleLineHeight / 2),
    subFontSize,
    subLineHeight,
    subY: round(subCenterY - subLineHeight / 2),
    medallion: { cx: padL + d / 2, cy: centerY, r: d / 2 },
    iconSize: round(d * 0.5),
    badge: { cx: w - badgeR - 10, cy: badgeR + 6, r: badgeR },
  };
}

/** 翡翠绿珐琅完成牌 SVG（含黄铜圆徽内的图标与右上角金章对勾；标题 / 副标题由文本节点绘制） */
export function buildEnamelDoneSvg(input: {
  width: number;
  height: number;
  radius: number;
  iconName?: string;
}): string {
  const w = Math.max(80, round(input.width));
  const h = Math.max(60, round(input.height));
  const r = clamp(round(input.radius || 24), 10, 30);
  const layout = enamelDoneLayout(w, h);
  const iconBody = input.iconName && ICONS[input.iconName] ? ICONS[input.iconName].body : '';
  const bx = 2;
  const by = 2;
  const bw = w - 4;
  const bh = h - 10;
  const parts: string[] = [];
  parts.push('<defs>');
  parts.push('<linearGradient id="doneG" x1="0" y1="0" x2="0.2" y2="1"><stop offset="0" stop-color="#478a70"/><stop offset=".42" stop-color="#2e6e58"/><stop offset="1" stop-color="#1d503f"/></linearGradient>');
  parts.push('<linearGradient id="doneGloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>');
  parts.push('<linearGradient id="doneRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9c39a"/><stop offset=".5" stop-color="#b0955f"/><stop offset="1" stop-color="#7f6740"/></linearGradient>');
  parts.push('<radialGradient id="med" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="#ecdfc2"/><stop offset=".36" stop-color="#c9ab74"/><stop offset=".72" stop-color="#9c7f50"/><stop offset="1" stop-color="#6e5732"/></radialGradient>');
  parts.push(brassLineDefs());
  parts.push(`<clipPath id="doneClip"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${r}"/></clipPath>`);
  parts.push('</defs>');
  parts.push(`<rect x="${bx + 3}" y="${by + 7}" width="${bw - 6}" height="${bh}" rx="${r}" fill="#05130d" opacity=".36"/>`);
  parts.push(`<rect x="${bx}" y="${by + 4}" width="${bw}" height="${bh}" rx="${r}" fill="#1a4535"/>`);
  parts.push('<g clip-path="url(#doneClip)">');
  parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="url(#doneG)"/>`);
  parts.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${Math.round(bh * 0.46)}" fill="url(#doneGloss)"/>`);
  parts.push(`<rect x="${bx}" y="${by + bh - Math.round(bh * 0.18)}" width="${bw}" height="${Math.round(bh * 0.18)}" fill="#0a2a1e" opacity=".22"/>`);
  parts.push('</g>');
  parts.push(`<rect x="${bx + 1.6}" y="${by + 1.6}" width="${bw - 3.2}" height="${bh - 3.2}" rx="${Math.max(4, r - 1)}" fill="none" stroke="url(#doneRim)" stroke-width="2.4"/>`);
  parts.push(`<rect x="${bx + 6.6}" y="${by + 6.6}" width="${bw - 13.2}" height="${bh - 13.2}" rx="${Math.max(2, r - 5)}" fill="none" stroke="#ead9b8" stroke-opacity=".2" stroke-width="1.2"/>`);
  parts.push(`<rect x="${bx + 0.8}" y="${by + 0.8}" width="${bw - 1.6}" height="${bh - 1.6}" rx="${Math.max(4, r - 1)}" fill="none" stroke="#1c3d30" stroke-opacity=".5" stroke-width="1"/>`);
  if (layout.medallion) {
    const { cx, cy, r: mr } = layout.medallion;
    parts.push(`<circle cx="${cx + 1}" cy="${cy + 2.4}" r="${mr + 1.6}" fill="#0c2018" opacity=".34"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${mr}" fill="url(#med)" stroke="#6b5535" stroke-width="1.6"/>`);
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${Math.max(4, mr - 4.4)}" fill="none" stroke="#6b5535" stroke-opacity=".32" stroke-width="1.6"/>`);
    parts.push(`<path d="M ${cx - mr * 0.62} ${cy - mr * 0.18} A ${mr * 0.68} ${mr * 0.68} 0 0 1 ${cx - mr * 0.06} ${cy - mr * 0.68}" fill="none" stroke="#efe6d2" stroke-opacity=".4" stroke-width="${Math.max(1.2, mr * 0.09)}" stroke-linecap="round"/>`);
    if (iconBody) {
      const scale = layout.iconSize / 24;
      const ix = cx - layout.iconSize / 2;
      const iy = cy - layout.iconSize / 2;
      parts.push(`<g transform="translate(${ix} ${iy}) scale(${scale})" fill="none" stroke="#2f2418" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${iconBody}</g>`);
    }
  }
  parts.push(goldCheckMarkup(layout.badge.cx, layout.badge.cy, layout.badge.r));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

// ---------------------------------------------------------------- 资产登记

function registerAsset(project: Project, asset: ReturnType<typeof svgAsset>): void {
  if (project.assets.some((item) => item.id === asset.id)) return;
  project.assets.push(asset);
}

function walnutAsset(project: Project, input: { width: number; height: number; radius: number; seed?: number; chevrons?: { x: number; y: number }[]; rivets?: boolean }): string {
  const w = round(input.width);
  const h = round(input.height);
  const id = `click-skin-walnut-${w}x${h}`;
  registerAsset(project, svgAsset({ id, name: `写实胡桃木底板-${w}x${h}.svg`, svg: buildWalnutSvg(input) }));
  return id;
}

function goldCheckAsset(project: Project): string {
  registerAsset(project, svgAsset({ id: CLICK_SKIN_GOLD_CHECK_ASSET, name: '金章对勾.svg', svg: buildGoldCheckSvg() }));
  return CLICK_SKIN_GOLD_CHECK_ASSET;
}

function litPlaqueAsset(project: Project, width: number, height: number): string {
  const w = round(width);
  const h = round(height);
  const id = `click-skin-lit-${w}x${h}`;
  registerAsset(project, svgAsset({ id, name: `已点亮珐琅牌-${w}x${h}.svg`, svg: buildLitPlaqueSvg(w, h, clamp(round(h * 0.24), 9, 15)) }));
  return id;
}

function galCardAsset(project: Project, width: number, height: number, radius: number, accent: string): string {
  const w = round(width);
  const h = round(height);
  const safe = /^#[0-9a-fA-F]{6}$/.test(accent) ? normalizeHex(accent) : '#c2a878';
  const key = safe.replace('#', '').toLowerCase();
  const id = `click-skin-card-${w}x${h}-${key}`;
  registerAsset(project, svgAsset({
    id,
    name: `黑胡桃木步骤卡-${key}.svg`,
    svg: buildGalCardSvg({ width: w, height: h, radius, accent: safe }),
  }));
  return id;
}

function enamelDoneAsset(project: Project, width: number, height: number, radius: number, iconName: string): string {
  const w = round(width);
  const h = round(height);
  const iconKey = iconName && ICONS[iconName] ? iconName : 'plain';
  const id = `click-skin-done-${w}x${h}-${iconKey}`;
  registerAsset(project, svgAsset({
    id,
    name: `写实完成牌-${w}x${h}-${iconKey}.svg`,
    svg: buildEnamelDoneSvg({ width: w, height: h, radius, iconName: iconKey === 'plain' ? undefined : iconKey }),
  }));
  return id;
}

// ---------------------------------------------------------------- 节点与检测工具

interface FlatNode {
  node: SceneNode;
  parent: GroupNode | null;
  siblings: SceneNode[];
  index: number;
  worldX: number;
  worldY: number;
}

function flattenWithWorld(
  nodes: SceneNode[],
  parent: GroupNode | null = null,
  ox = 0,
  oy = 0,
  out: FlatNode[] = [],
): FlatNode[] {
  nodes.forEach((node, index) => {
    out.push({ node, parent, siblings: nodes, index, worldX: ox + node.x, worldY: oy + node.y });
    if (node.type === 'group') {
      flattenWithWorld(node.children, node, ox + node.x, oy + node.y, out);
    }
  });
  return out;
}

function collectNodeIds(nodes: SceneNode[], out: Set<string> = new Set()): Set<string> {
  for (const node of nodes) {
    out.add(node.id);
    if (node.type === 'group') collectNodeIds(node.children, out);
  }
  return out;
}

function walkActionTree(actions: Action[], visit: (action: Action) => void): void {
  for (const action of actions) {
    visit(action);
    if (action.type === 'branch') {
      walkActionTree(action.then, visit);
      walkActionTree(action.else, visit);
    }
  }
}

interface GuardInfo {
  variable: string;
  value: number;
  shows: string[];
}

/** 从按钮的点击交互里找出「按变量 eq 数值进入成功分支」的守卫条件 */
function findOrderGuard(node: ButtonNode): GuardInfo | null {
  for (const interaction of node.interactions) {
    if (!interaction.enabled || interaction.event !== 'click') continue;
    let found: GuardInfo | null = null;
    const visit = (actions: Action[]): void => {
      for (const action of actions) {
        if (found) return;
        if (action.type !== 'branch') continue;
        const cond = action.condition;
        if (cond && cond.variable && cond.operator === 'eq' && /^\d+$/.test(String(cond.value))) {
          let setsSame = false;
          const shows: string[] = [];
          walkActionTree(action.then, (inner) => {
            if (inner.type === 'setVariable' && inner.name === cond.variable) setsSame = true;
            if (inner.type === 'show') shows.push(inner.nodeId);
          });
          if (setsSame) {
            found = { variable: cond.variable, value: Number(cond.value), shows };
            return;
          }
        }
        visit(action.then);
        if (found) return;
        visit(action.else);
        if (found) return;
      }
    };
    visit(interaction.actions);
    if (found) return found;
  }
  return null;
}

interface SeqButton {
  entry: FlatNode;
  node: ButtonNode;
  value: number;
  shows: string[];
}

export interface OrderedButtonGroup {
  variable: string;
  buttons: SeqButton[];
}

/** 收集页面上同一变量守卫、取值恰好为 0..n-1 的顺序连点按钮组（取数量最多的一组） */
export function collectOrderedButtons(page: Page, flat = flattenWithWorld(page.nodes)): OrderedButtonGroup | null {
  const buckets = new Map<string, SeqButton[]>();
  for (const entry of flat) {
    if (entry.node.type !== 'button') continue;
    const node = entry.node;
    const guard = findOrderGuard(node);
    if (!guard) continue;
    const list = buckets.get(guard.variable) ?? [];
    list.push({ entry, node, value: guard.value, shows: guard.shows });
    buckets.set(guard.variable, list);
  }
  let best: OrderedButtonGroup | null = null;
  for (const [variable, list] of buckets) {
    const n = list.length;
    if (n < 3) continue;
    const values = new Set(list.map((item) => item.value));
    if (values.size !== n) continue;
    let sequential = true;
    for (const value of values) if (value < 0 || value >= n) sequential = false;
    if (!sequential) continue;
    if (!best || n > best.buttons.length) {
      best = { variable, buttons: [...list].sort((a, b) => a.value - b.value) };
    }
  }
  return best;
}

function sameRect(a: FlatNode, b: FlatNode, tolerance: number): boolean {
  return Math.abs(a.worldX - b.worldX) <= tolerance
    && Math.abs(a.worldY - b.worldY) <= tolerance
    && Math.abs(a.node.width - b.node.width) <= tolerance
    && Math.abs(a.node.height - b.node.height) <= tolerance;
}

function centerInside(inner: { x: number; y: number; width: number; height: number }, outer: { x: number; y: number; width: number; height: number }, pad: number): boolean {
  const cx = inner.x + inner.width / 2;
  const cy = inner.y + inner.height / 2;
  return cx >= outer.x - pad && cx <= outer.x + outer.width + pad && cy >= outer.y - pad && cy <= outer.y + outer.height + pad;
}

/** 把源形状节点转为同 ID、同几何与动效的图片节点 */
function shapeToImage(shape: ShapeNode, assetId: string, alt: string): ImageNode {
  return createNode('image', {
    id: shape.id,
    name: shape.name,
    x: shape.x,
    y: shape.y,
    width: shape.width,
    height: shape.height,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    skewX: shape.skewX,
    skewY: shape.skewY,
    opacity: shape.opacity,
    visible: shape.visible,
    locked: shape.locked,
    blendMode: shape.blendMode,
    shadow: shape.shadow,
    filters: shape.filters,
    animations: shape.animations,
    interactions: shape.interactions,
    assetId,
    fit: 'fill',
    radius: 0,
    alt,
  });
}

/** 把源图标节点转为同 ID、同几何与动效的图片节点（金章对勾） */
function iconToImage(icon: SceneNode & { type: 'icon' }, assetId: string, alt: string): ImageNode {
  return createNode('image', {
    id: icon.id,
    name: icon.name,
    x: icon.x,
    y: icon.y,
    width: icon.width,
    height: icon.height,
    rotation: icon.rotation,
    scaleX: icon.scaleX,
    scaleY: icon.scaleY,
    skewX: icon.skewX,
    skewY: icon.skewY,
    opacity: icon.opacity,
    visible: icon.visible,
    locked: icon.locked,
    blendMode: icon.blendMode,
    shadow: icon.shadow,
    filters: icon.filters,
    animations: icon.animations,
    interactions: icon.interactions,
    assetId,
    fit: 'fill',
    radius: 0,
    alt,
  });
}

/** 由源节点复制基础字段，构造新的图片节点 */
function makeImageNode(
  id: string,
  name: string,
  assetId: string,
  alt: string,
  rect: { x: number; y: number; width: number; height: number },
  extra?: { shadow?: ImageNode['shadow']; visible?: boolean },
): ImageNode {
  return createNode('image', {
    id,
    name,
    assetId,
    fit: 'fill',
    radius: 0,
    alt,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    visible: extra?.visible ?? true,
    ...(extra?.shadow ? { shadow: extra.shadow } : {}),
  });
}

function makeTextNode(
  id: string,
  name: string,
  rect: { x: number; y: number; width: number; height: number },
  text: string,
  style: Partial<TextNode['style']>,
): TextNode {
  return createNode('text', {
    id,
    name,
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    text,
    padding: 0,
    style,
  });
}

/** 按字宽估算结果收缩字号 */
function fitFontSize(text: string, baseSize: number, maxWidth: number, minSize: number): number {
  let size = baseSize;
  while (size > minSize && estimateTextWidth(text, size) > maxWidth) size -= 1;
  return size;
}

interface PageContext {
  project: Project;
  page: Page;
  flat: FlatNode[];
  byId: Map<string, FlatNode>;
  nextId: (base: string) => string;
}

function createNextId(page: Page): (base: string) => string {
  const used = collectNodeIds(page.nodes);
  return (base: string): string => {
    let candidate = base;
    let suffix = 2;
    while (used.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    used.add(candidate);
    return candidate;
  };
}

// ---------------------------------------------------------------- 模式 A：步骤牌覆盖（fa-cprorder）

interface DoneOverlayHit {
  button: SeqButton;
  done: TextNode;
  doneEntry: FlatNode;
}

function detectDoneOverlay(byId: Map<string, FlatNode>, seq: OrderedButtonGroup): DoneOverlayHit[] | null {
  const hits: DoneOverlayHit[] = [];
  for (const button of seq.buttons) {
    const target = button.shows
      .map((id) => byId.get(id))
      .find((entry): entry is FlatNode => !!entry
        && entry.node.type === 'text'
        && !entry.node.visible
        && entry.parent === button.entry.parent
        && sameRect(entry, button.entry, 3));
    if (!target) return null;
    hits.push({ button, done: target.node as TextNode, doneEntry: target });
  }
  return hits;
}

function findBoardBehind(flat: FlatNode[], seq: OrderedButtonGroup): FlatNode | null {
  const xs = seq.buttons.map((b) => b.entry.worldX);
  const ys = seq.buttons.map((b) => b.entry.worldY);
  const x2 = Math.max(...seq.buttons.map((b) => b.entry.worldX + b.entry.node.width));
  const y2 = Math.max(...seq.buttons.map((b) => b.entry.worldY + b.entry.node.height));
  const union = { x1: Math.min(...xs), y1: Math.min(...ys), x2, y2 };
  const unionArea = (union.x2 - union.x1) * (union.y2 - union.y1);
  const firstIndex = Math.min(...seq.buttons.map((b) => b.entry.index));
  const parent = seq.buttons[0].entry.parent;
  let best: FlatNode | null = null;
  let bestArea = Infinity;
  for (const entry of flat) {
    if (entry.node.type !== 'shape') continue;
    if (entry.parent !== parent || entry.index >= firstIndex) continue;
    const node = entry.node;
    if (!node.visible) continue;
    if (entry.worldX > union.x1 - 6 || entry.worldY > union.y1 - 6) continue;
    if (entry.worldX + node.width < union.x2 + 6 || entry.worldY + node.height < union.y2 + 6) continue;
    const area = node.width * node.height;
    if (area < unionArea * 1.04 || area > unionArea * 3.2) continue;
    if (area < bestArea) {
      best = entry;
      bestArea = area;
    }
  }
  return best;
}

function skinDoneOverlayPage(ctx: PageContext, seq: OrderedButtonGroup, hits: DoneOverlayHit[], boardEntry: FlatNode): void {
  const { project, nextId } = ctx;
  const board = boardEntry.node as ShapeNode;
  const boardAsset = walnutAsset(project, {
    width: board.width,
    height: board.height,
    radius: board.radius || 28,
    seed: 7,
  });
  boardEntry.siblings[boardEntry.index] = shapeToImage(board, boardAsset, '胡桃木控制台底板');

  // 盘面上下说明文字：改为居中的烫金 / 浅金铭文
  const bx = boardEntry.worldX;
  const by = boardEntry.worldY;
  const bw = board.width;
  const bh = board.height;
  const unionTop = Math.min(...seq.buttons.map((b) => b.entry.worldY));
  const unionBottom = Math.max(...seq.buttons.map((b) => b.entry.worldY + b.entry.node.height));
  for (const entry of ctx.flat) {
    if (entry.node.type !== 'text') continue;
    if (entry.parent !== boardEntry.parent) continue;
    const node = entry.node;
    if (!node.visible) continue;
    if (entry.worldX < bx || entry.worldY < by || entry.worldX + node.width > bx + bw || entry.worldY + node.height > by + bh) continue;
    const centerY = entry.worldY + node.height / 2;
    const isTop = centerY < unionTop + 2;
    const isBottom = centerY > unionBottom - 2;
    if (!isTop && !isBottom) continue;
    node.x = round(bx + 30);
    node.width = round(bw - 60);
    node.style.align = 'center';
    node.style.wrap = false;
    if (isTop) {
      node.style.color = '#e3d2b0';
      node.style.fontFamily = KAI_FONT;
      node.style.fontSize = clamp(round(node.height * 0.62), 17, 22);
      node.style.fontWeight = 600;
      node.style.letterSpacing = 1;
    } else {
      node.style.color = '#cfc0a4';
      node.style.fontSize = clamp(round(node.height * 0.5), 15, 18);
      node.style.fontWeight = 500;
    }
  }

  // 步骤按钮：套用珐琅牌皮肤（保留按钮节点与全部交互、动画）
  for (const item of seq.buttons) item.node.skin = 'enamel';

  // 完成牌：文本节点升级为分组（翡翠绿珐琅底图 + 标题 + 副标题），保留 ID 与初始隐藏态
  for (const hit of hits) {
    const { done, button } = hit;
    const w = done.width;
    const h = done.height;
    const layout = enamelDoneLayout(w, h);
    const iconName = button.node.icon;
    const plateAsset = enamelDoneAsset(project, w, h, 24, iconName);
    const plate = makeImageNode(nextId(`${done.id}-plate`), '完成牌珐琅底板', plateAsset, '已完成步骤牌', { x: 0, y: 0, width: w, height: h });
    const titleTextValue = button.node.label || done.text.replace(/^✓\s*/, '');
    const titleFont = fitFontSize(titleTextValue, layout.titleFontSize, layout.maxTextWidth, 14);
    const titleLineHeight = round(titleFont * 1.24);
    const titleNode = makeTextNode(
      nextId(`${done.id}-title`),
      '完成牌标题',
      { x: layout.textLeft, y: layout.titleY, width: layout.maxTextWidth, height: titleLineHeight },
      titleTextValue,
      {
        fontFamily: DEFAULT_FONT,
        fontSize: titleFont,
        fontWeight: 800,
        color: '#f7f1e2',
        align: 'left',
        valign: 'middle',
        lineHeight: 1.24,
        letterSpacing: 0.5,
        wrap: false,
      },
    );
    const subText = `第 ${button.value + 1} 步 · 已锁定`;
    const subWidth = Math.max(60, round(w - layout.textLeft - 20));
    const subFont = fitFontSize(subText, layout.subFontSize, subWidth, 11);
    const subNode = makeTextNode(
      nextId(`${done.id}-sub`),
      '完成牌副标题',
      { x: layout.textLeft, y: layout.subY, width: subWidth, height: round(subFont * 1.3) },
      subText,
      {
        fontFamily: DEFAULT_FONT,
        fontSize: subFont,
        fontWeight: 600,
        color: '#e2d5b4',
        align: 'left',
        valign: 'middle',
        lineHeight: 1.3,
        letterSpacing: 1,
        wrap: false,
      },
    );
    const group = createNode('group', {
      id: done.id,
      name: done.name,
      x: done.x,
      y: done.y,
      width: done.width,
      height: done.height,
      rotation: done.rotation,
      scaleX: done.scaleX,
      scaleY: done.scaleY,
      skewX: done.skewX,
      skewY: done.skewY,
      opacity: done.opacity,
      visible: done.visible,
      locked: done.locked,
      blendMode: done.blendMode,
      shadow: done.shadow,
      filters: done.filters,
      animations: done.animations,
      interactions: done.interactions,
      children: [plate, titleNode, subNode],
    });
    hit.doneEntry.siblings[hit.doneEntry.index] = group;
  }
}

// ---------------------------------------------------------------- 模式 B：卡片链（gal-chain）

interface CardGroupHit {
  button: SeqButton;
  groupEntry: FlatNode;
  group: GroupNode;
  check: TextNode;
  checkEntry: FlatNode;
  bgEntry: FlatNode;
  barEntry: FlatNode | null;
}

function detectCardGroupPattern(byId: Map<string, FlatNode>, seq: OrderedButtonGroup): CardGroupHit[] | null {
  const hits: CardGroupHit[] = [];
  const usedGroups = new Set<GroupNode>();
  for (const button of seq.buttons) {
    const parentEntry = button.entry.parent;
    const groupEntry = button.entry.parent ? byId.get(button.entry.parent.id) : undefined;
    if (!groupEntry || !parentEntry || groupEntry.node.type !== 'group') return null;
    if (groupEntry.parent !== null) return null;
    if (usedGroups.has(parentEntry)) return null;
    usedGroups.add(parentEntry);
    const checkEntry = button.shows
      .map((id) => byId.get(id))
      .find((entry): entry is FlatNode => !!entry
        && entry.node.type === 'text'
        && !entry.node.visible
        && entry.parent === parentEntry);
    if (!checkEntry) return null;
    const children = parentEntry.children;
    const bgIndex = children.findIndex((child) => child.type === 'shape'
      && Math.abs(child.width - parentEntry.width) <= 2
      && Math.abs(child.height - parentEntry.height) <= 2
      && Math.abs(child.x) <= 2
      && Math.abs(child.y) <= 2);
    const barIndex = children.findIndex((child) => child.type === 'shape'
      && child.width <= 14
      && child.height >= parentEntry.height * 0.6);
    if (bgIndex < 0) return null;
    const visibleTexts = children.filter((child) => child.type === 'text' && child.visible && child.id !== checkEntry.node.id);
    if (visibleTexts.length < 2) return null;
    const bgEntry = byId.get(children[bgIndex].id);
    const barEntry = barIndex >= 0 ? byId.get(children[barIndex].id) ?? null : null;
    if (!bgEntry) return null;
    hits.push({
      button,
      groupEntry,
      group: parentEntry,
      check: checkEntry.node as TextNode,
      checkEntry,
      bgEntry,
      barEntry,
    });
  }
  // 同行排布：所有卡片组纵向位置一致（容差 4）
  const baseY = hits[0].groupEntry.worldY;
  if (!hits.every((hit) => Math.abs(hit.groupEntry.worldY - baseY) <= 4)) return null;
  return hits;
}

function accentOfCard(hit: CardGroupHit): string {
  const bar = hit.barEntry?.node;
  if (bar && bar.type === 'shape') {
    const solid = bar.fill.type === 'solid' || bar.fill.type === 'linear' ? bar.fill.color : '';
    if (/^#[0-9a-fA-F]{6}$/.test(solid)) return solid;
  }
  const bg = hit.button.node.style.background;
  return /^#[0-9a-fA-F]{6}$/.test(bg) ? bg : '#c2a878';
}

function findTextByRole(children: SceneNode[], role: 'no' | 'title' | 'desc', checkId: string, badge: { cx: number; cy: number; r: number }): TextNode | null {
  const visibleTexts = children.filter((child): child is TextNode => child.type === 'text' && child.visible && child.id !== checkId);
  if (visibleTexts.length === 0) return null;
  const patterns: Record<typeof role, RegExp> = {
    no: /(^|[-_])(no|num|number|index)([-_]|$)|编号|序号/i,
    title: /标题|title/i,
    desc: /说明|描述|正文|desc/i,
  };
  const byName = visibleTexts.find((node) => patterns[role].test(`${node.id} ${node.name}`));
  if (byName) return byName;
  if (role === 'no') {
    return visibleTexts.find((node) => /^\d{1,2}$/.test(node.text.trim()))
      ?? [...visibleTexts].sort((a, b) => {
        const da = Math.hypot(a.x + a.width / 2 - badge.cx, a.y + a.height / 2 - badge.cy);
        const db = Math.hypot(b.x + b.width / 2 - badge.cx, b.y + b.height / 2 - badge.cy);
        return da - db;
      })[0];
  }
  const rest = visibleTexts;
  if (role === 'title') return [...rest].sort((a, b) => a.y - b.y)[0];
  return [...rest].sort((a, b) => b.width * b.height - a.width * a.height)[0];
}

function skinCardGroupPage(ctx: PageContext, hits: CardGroupHit[]): void {
  const { project, page, nextId } = ctx;
  const checkAsset = goldCheckAsset(project);
  const groups = hits.map((hit) => hit.group).sort((a, b) => a.x - b.x);
  const gx1 = Math.min(...hits.map((hit) => hit.groupEntry.worldX));
  const gy1 = Math.min(...hits.map((hit) => hit.groupEntry.worldY));
  const gx2 = Math.max(...hits.map((hit) => hit.groupEntry.worldX + hit.group.width));
  const gy2 = Math.max(...hits.map((hit) => hit.groupEntry.worldY + hit.group.height));

  for (const hit of hits) {
    const { group } = hit;
    const accent = accentOfCard(hit);
    const badge = galBadgeGeometry(group.width, group.height);
    const bgShape = hit.bgEntry.node as ShapeNode;
    const bgAsset = galCardAsset(project, group.width, group.height, bgShape.radius || 20, accent);
    const bgImage = shapeToImage(bgShape, bgAsset, '黑胡桃木步骤卡底板');
    const children = group.children;
    children[hit.bgEntry.index] = bgImage;
    // 移除左侧强调色条（材质改用珐琅编号徽章承载颜色识别）
    if (hit.barEntry) {
      const barIndex = children.indexOf(hit.barEntry.node);
      if (barIndex >= 0) children.splice(barIndex, 1);
    }
    const check = hit.check;
    const noText = findTextByRole(children, 'no', check.id, badge);
    const titleText = findTextByRole(children, 'title', check.id, badge);
    const descText = findTextByRole(children, 'desc', check.id, badge);
    if (noText) {
      noText.x = badge.cx - 28;
      noText.y = badge.cy - 26;
      noText.width = 56;
      noText.height = 52;
      noText.padding = 0;
      noText.style.align = 'center';
      noText.style.valign = 'middle';
      noText.style.wrap = false;
      noText.style.fontSize = clamp(round(badge.r * 0.92), 15, 26);
      noText.style.fontWeight = 800;
      noText.style.color = badgeInkFor(accent);
    }
    if (titleText) {
      const titleX = badge.cx + badge.r + Math.max(12, round(group.width * 0.045));
      const titleW = Math.max(60, group.width - titleX - 14);
      const baseTitleSize = clamp(round(group.width * 0.072), 16, 26);
      const titleFont = fitFontSize(titleText.text, baseTitleSize, titleW, 14);
      titleText.x = titleX;
      titleText.y = badge.cy - 26;
      titleText.width = titleW;
      titleText.height = 52;
      titleText.style.align = 'left';
      titleText.style.valign = 'middle';
      titleText.style.fontSize = titleFont;
      titleText.style.fontWeight = 800;
      titleText.style.color = '#efe6d4';
      titleText.style.wrap = false;
      titleText.style.letterSpacing = 0.5;
    }
    if (descText) {
      const side = clamp(round(group.width * 0.07), 14, 26);
      descText.x = side;
      descText.y = round(group.height * 0.3);
      descText.width = group.width - side * 2;
      descText.height = round(group.height * 0.33);
      descText.style.align = 'left';
      descText.style.valign = 'top';
      descText.style.fontSize = clamp(round(group.height * 0.047), 12, 16);
      descText.style.lineHeight = 1.6;
      descText.style.fontWeight = 400;
      descText.style.color = '#d6cbb4';
      descText.style.wrap = true;
    }

    // 点亮态：文本节点升级为分组（翡翠绿珐琅牌 + 文案 + 卡片右上角金章对勾）
    const btn = hit.button.node;
    const litAsset = litPlaqueAsset(project, btn.width, btn.height);
    const plaque = makeImageNode(nextId(`${check.id}-plate`), '已点亮珐琅牌', litAsset, '已点亮', { x: 0, y: 0, width: btn.width, height: btn.height });
    const label = makeTextNode(
      nextId(`${check.id}-label`),
      '点亮文案',
      { x: 0, y: 0, width: btn.width, height: btn.height },
      '✓ 已点亮',
      {
        fontFamily: DEFAULT_FONT,
        fontSize: clamp(round(btn.height * 0.3), 12, 18),
        fontWeight: 700,
        color: '#f4efe2',
        align: 'center',
        valign: 'middle',
        lineHeight: 1.3,
        letterSpacing: 1,
        wrap: false,
      },
    );
    const badgeSize = clamp(round(Math.min(group.width, group.height) * 0.16), 34, 54);
    const badgeImage = makeImageNode(
      nextId(`${check.id}-badge`),
      '金章对勾',
      checkAsset,
      '已点亮金章',
      {
        x: round(group.width - 22 - badgeSize / 2 - btn.x),
        y: round(22 - badgeSize / 2 - btn.y),
        width: badgeSize,
        height: badgeSize,
      },
    );
    const litGroup = createNode('group', {
      id: check.id,
      name: check.name,
      x: btn.x,
      y: btn.y,
      width: btn.width,
      height: btn.height,
      rotation: check.rotation,
      scaleX: check.scaleX,
      scaleY: check.scaleY,
      skewX: check.skewX,
      skewY: check.skewY,
      opacity: check.opacity,
      visible: check.visible,
      locked: check.locked,
      blendMode: check.blendMode,
      shadow: check.shadow,
      filters: check.filters,
      animations: check.animations,
      interactions: check.interactions,
      children: [plaque, label, badgeImage],
    });
    // 点亮牌覆盖在被锁定的按钮上方：先把原隐藏标记移到按钮之后，再原地替换为分组
    const checkIndex = children.indexOf(check);
    if (checkIndex >= 0) children.splice(checkIndex, 1);
    const btnIndex = children.indexOf(btn);
    if (btnIndex >= 0) children.splice(btnIndex + 1, 0, litGroup);
    else children.push(litGroup);

    btn.skin = 'brass';
  }

  // 黑胡桃木控制台：覆盖整排卡片并在卡片间隙放置黄铜尖角
  const padX = 32;
  const padTop = 28;
  const padBottom = 30;
  const boardRect = { x: gx1 - padX, y: gy1 - padTop, width: gx2 - gx1 + padX * 2, height: gy2 - gy1 + padTop + padBottom };
  const chevrons: { x: number; y: number }[] = [];
  for (let i = 0; i < groups.length - 1; i += 1) {
    const gap = groups[i + 1].x - (groups[i].x + groups[i].width);
    if (gap >= 12 && gap <= 64) {
      chevrons.push({
        x: round(groups[i].x + groups[i].width + gap / 2 - boardRect.x),
        y: round((gy1 + gy2) / 2 - boardRect.y),
      });
    }
  }
  const consoleAsset = walnutAsset(project, {
    width: boardRect.width,
    height: boardRect.height,
    radius: 26,
    seed: 5,
    chevrons: chevrons.length > 0 ? chevrons : undefined,
  });
  const firstGroupEntry = [...hits].sort((a, b) => a.groupEntry.index - b.groupEntry.index)[0].groupEntry;
  const consoleNode = makeImageNode(nextId('click-console-board'), '黑胡桃木控制台', consoleAsset, '胡桃木控制台底板', boardRect, {
    shadow: { enabled: true, color: '#04020e', blur: 28, offsetX: 0, offsetY: 12, opacity: 0.45 },
  });
  firstGroupEntry.siblings.splice(firstGroupEntry.index, 0, consoleNode);

  // 底部进度面板：替换底板为胡桃木铜边面板，移除左侧色条，文字改为金色 / 米白，按钮改为深色铜边按键
  const cardGroups = new Set(hits.map((hit) => hit.group));
  const panel = page.nodes.find((node): node is GroupNode => node.type === 'group'
    && !cardGroups.has(node)
    && node.width >= (gx2 - gx1) * 0.6
    && node.height >= 90
    && node.height <= 280
    && node.children.some((child) => child.type === 'shape'
      && Math.abs(child.width - node.width) <= 2
      && Math.abs(child.height - node.height) <= 2));
  if (panel) {
    const panelChildren = panel.children;
    const bgNode = panelChildren.find((child): child is ShapeNode => child.type === 'shape'
      && Math.abs(child.width - panel.width) <= 2
      && Math.abs(child.height - panel.height) <= 2);
    if (bgNode) {
      const panelAsset = walnutAsset(project, { width: panel.width, height: panel.height, radius: bgNode.radius || 22, seed: 9 });
      panelChildren[panelChildren.indexOf(bgNode)] = shapeToImage(bgNode, panelAsset, '胡桃木进度面板');
    }
    const barNode = panelChildren.find((child) => child.type === 'shape' && child.width <= 12 && child.height >= panel.height * 0.6);
    if (barNode) panelChildren.splice(panelChildren.indexOf(barNode), 1);
    for (const child of panelChildren) {
      if (child.type === 'text' && child.visible) {
        if (child.y <= 38) {
          child.style.color = '#cdb483';
          child.style.fontWeight = 700;
        } else if (child.style.fontSize >= 26) {
          child.style.color = '#efe6d4';
          child.style.fontWeight = 800;
        } else if (child.style.fontSize >= 16) {
          child.style.color = '#d6c7a8';
        } else {
          child.style.color = '#c6b89c';
        }
      }
      if (child.type === 'button') child.skin = 'brass-outline';
    }
  }
}

// ---------------------------------------------------------------- 模式 C：徽章点亮（js30-sequence）

interface BadgeHit {
  button: SeqButton;
  badge: SceneNode & { type: 'icon' };
  badgeEntry: FlatNode;
}

function detectBadgePattern(byId: Map<string, FlatNode>, seq: OrderedButtonGroup): BadgeHit[] | null {
  const hits: BadgeHit[] = [];
  const seen = new Set<string>();
  for (const button of seq.buttons) {
    const entry = button.entry;
    if (entry.parent !== null) return null;
    const rect = { x: entry.worldX, y: entry.worldY, width: entry.node.width, height: entry.node.height };
    const badgeEntry = button.shows
      .map((id) => byId.get(id))
      .find((candidate): candidate is FlatNode => !!candidate
        && candidate.node.type === 'icon'
        && !candidate.node.visible
        && candidate.node.width <= 96
        && candidate.node.height <= 96
        && centerInside({ x: candidate.worldX, y: candidate.worldY, width: candidate.node.width, height: candidate.node.height }, rect, 28));
    if (!badgeEntry || seen.has(badgeEntry.node.id)) return null;
    seen.add(badgeEntry.node.id);
    hits.push({ button, badge: badgeEntry.node as SceneNode & { type: 'icon' }, badgeEntry });
  }
  return hits;
}

function skinBadgePage(ctx: PageContext, seq: OrderedButtonGroup, hits: BadgeHit[]): void {
  const { project, page, nextId } = ctx;
  const xs = seq.buttons.map((b) => b.entry.worldX);
  const ys = seq.buttons.map((b) => b.entry.worldY);
  const x1 = Math.min(...xs);
  const y1 = Math.min(...ys);
  const x2 = Math.max(...seq.buttons.map((b) => b.entry.worldX + b.entry.node.width));
  const y2 = Math.max(...seq.buttons.map((b) => b.entry.worldY + b.entry.node.height));
  const padSide = 32;
  const padTop = 20;
  const padBottom = 16;
  const boardRect = { x: x1 - padSide, y: y1 - padTop, width: x2 - x1 + padSide * 2, height: y2 - y1 + padTop + padBottom };
  const boardAsset = walnutAsset(project, {
    width: boardRect.width,
    height: boardRect.height,
    radius: 26,
    seed: 13,
  });
  const boardNode = makeImageNode(nextId('click-console-board'), '胡桃木控制台', boardAsset, '胡桃木控制台底板', boardRect, {
    shadow: { enabled: true, color: '#1c0f06', blur: 24, offsetX: 0, offsetY: 10, opacity: 0.32 },
  });

  for (const item of seq.buttons) item.node.skin = 'enamel';
  const checkAsset = goldCheckAsset(project);
  for (const hit of hits) {
    // 原地按实时索引替换，避免前序节点的增删导致索引错位
    const freshIndex = hit.badgeEntry.siblings.indexOf(hit.badge);
    if (freshIndex >= 0) hit.badgeEntry.siblings[freshIndex] = iconToImage(hit.badge, checkAsset, '点亮金章');
  }

  const firstEntry = [...seq.buttons].sort((a, b) => page.nodes.indexOf(a.node) - page.nodes.indexOf(b.node))[0].entry;
  const boardIndex = firstEntry.siblings.indexOf(firstEntry.node);
  if (boardIndex >= 0) firstEntry.siblings.splice(boardIndex, 0, boardNode);

  // 右侧进度动态文本：垫一块胡桃木铜边铭牌，文字改为米金色
  const statusEntry = page.nodes
    .map((node, index) => ({ node, index }))
    .find(({ node }) => node.type === 'text'
      && node.visible
      && node.background.type === 'solid'
      && node.x >= boardRect.x + boardRect.width + 12
      && Math.abs(node.y - boardRect.y) <= 80);
  if (statusEntry && statusEntry.node.type === 'text') {
    const status = statusEntry.node;
    const plaqueAsset = walnutAsset(project, { width: status.width, height: status.height, radius: 16, seed: 11 });
    const plaque = makeImageNode(nextId('click-status-plaque'), '进度铭牌', plaqueAsset, '胡桃木进度铭牌', {
      x: status.x,
      y: status.y,
      width: status.width,
      height: status.height,
    }, { shadow: { enabled: true, color: '#1c0f06', blur: 20, offsetX: 0, offsetY: 8, opacity: 0.3 } });
    page.nodes.splice(statusEntry.index, 0, plaque);
    status.background = { ...status.background, type: 'none' };
    status.style.color = '#efe5cf';
    status.style.fontWeight = 800;
  }
}

// ---------------------------------------------------------------- 入口

function skinPage(project: Project, page: Page): boolean {
  const flat = flattenWithWorld(page.nodes);
  const seq = collectOrderedButtons(page, flat);
  if (!seq) return false;
  const byId = new Map(flat.map((entry) => [entry.node.id, entry]));
  const ctx: PageContext = { project, page, flat, byId, nextId: createNextId(page) };

  // 模式 A：点对后隐藏按钮，原位置弹出隐藏文本（完成牌）
  const overlay = detectDoneOverlay(byId, seq);
  if (overlay) {
    const boardEntry = findBoardBehind(flat, seq);
    if (boardEntry) {
      skinDoneOverlayPage(ctx, seq, overlay, boardEntry);
      return true;
    }
    return false;
  }

  // 模式 B：步骤按钮位于卡片分组内，点对后显示组内隐藏文本（点亮标记）
  const cards = detectCardGroupPattern(byId, seq);
  if (cards) {
    skinCardGroupPage(ctx, cards);
    return true;
  }

  // 模式 C：按钮保持可见，点对后在按钮旁弹出隐藏图标徽章（金章对勾）
  const badges = detectBadgePattern(byId, seq);
  if (badges) {
    skinBadgePage(ctx, seq, badges);
    return true;
  }
  return false;
}

/**
 * 模板顺序连点写实皮肤统一后处理（就地修改项目）：
 * 扫描全部页面，对符合三种顺序连点结构模式之一的页面套用胡桃木 + 珐琅 + 黄铜材质皮肤，
 * 并将所需 SVG 素材写入 project.assets。返回处理的页面数量。
 */
export function applyRealisticClickSkin(project: Project): number {
  let skinnedPages = 0;
  for (const page of project.pages) {
    const before = project.assets.length;
    try {
      if (skinPage(project, page)) skinnedPages += 1;
    } catch {
      // 单个页面结构异常时回退为原样，不影响其它页面
      if (project.assets.length !== before) project.assets.splice(before);
    }
  }
  return skinnedPages;
}
