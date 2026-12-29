/**
 * 延展玩法写实材质皮肤（纯逻辑模块，不依赖 Pixi）：
 * 为拖拽排序条目、连线配对卡片、选择题选项与步骤条步骤卡生成克制的材质底图 SVG。
 * 材质明暗、描边与包边均由节点样式色派生（不改变原有配色与文字对比度），
 * 只叠加低幅纸纹 / 珐琅光泽、内沿高光、底部厚度与连线配对卡片的黄铜穿线孔。
 */

import { hexToRgb, isDarkColor, mixHex, normalizeHex } from '@/shared/palette';

export type PlaySkinMaterial = 'paper' | 'enamel';

export interface PlayCardSkinInput {
  /** paper：纸签 / 卡片材质；enamel：珐琅选项牌材质 */
  material: PlaySkinMaterial;
  width: number;
  height: number;
  radius: number;
  /** 卡片底色（取节点样式的 itemBg / cardBg / optionBg） */
  base: string;
  /** 边框色（取节点样式的 itemBorder / cardBorder / borderColor） */
  border?: string;
  /** 强调色（取节点样式的 accent，用于珐琅包边与穿线孔） */
  accent?: string;
  /** 连线配对卡片内缘的穿线孔位置；不设置时不绘制 */
  eyelet?: 'left' | 'right' | null;
  /** 材质纹理随机种子（同一节点应保持稳定，避免每次重建纹理不同） */
  seed?: number;
}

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

/** 皮肤几何规范化：宽高至少 4px 的整数，圆角不超过短边一半 */
function normalizeGeometry(input: PlayCardSkinInput): { w: number; h: number; r: number } {
  const w = Math.max(4, round(Number.isFinite(input.width) ? input.width : 4));
  const h = Math.max(4, round(Number.isFinite(input.height) ? input.height : 4));
  const rawR = Number.isFinite(input.radius) ? input.radius : 0;
  const r = clamp(round(rawR), 0, Math.floor(Math.min(w, h) / 2));
  return { w, h, r };
}

/** 规范化后的配色集合：底色、边框、强调色与明暗派生色 */
interface DerivedPalette {
  base: string;
  border: string;
  accent: string;
  dark: boolean;
  hi: string;
  lo: string;
  rim: string;
  bevel: string;
  gloss: number;
  shade: number;
  grainAmp: number;
  grainOffset: number;
  grainColor: [number, number, number];
}

function derivePalette(input: PlayCardSkinInput): DerivedPalette {
  const base = normalizeHex(input.base, '#FFFFFF');
  const dark = isDarkColor(base);
  const border = normalizeHex(
    input.border ?? mixHex(base, dark ? '#FFFFFF' : '#000000', 0.22),
    mixHex(base, dark ? '#FFFFFF' : '#000000', 0.22),
  );
  const accent = normalizeHex(input.accent ?? base, base);
  const enamel = input.material === 'enamel';
  // 纸签高光带一点暖象牙色，阴影带暖褐；珐琅牌高光更白、对比更利落
  const hi = enamel
    ? mixHex(base, '#FFFFFF', dark ? 0.14 : 0.58)
    : mixHex(base, dark ? '#FFF6E4' : '#FFF8EC', dark ? 0.07 : 0.55);
  const lo = enamel
    ? mixHex(base, '#000000', dark ? 0.28 : 0.12)
    : mixHex(base, dark ? '#1E1710' : '#2A2118', dark ? 0.36 : 0.1);
  const rim = enamel ? mixHex(border, accent, 0.35) : mixHex(border, base, 0.25);
  const bevel = '#FFFFFF';
  const gloss = enamel ? (dark ? 0.1 : 0.32) : dark ? 0.06 : 0.2;
  const shade = enamel ? (dark ? 0.2 : 0.1) : dark ? 0.18 : 0.06;
  const grainAmp = enamel ? 0.16 : 0.2;
  const grainOffset = -grainAmp * 0.46;
  const grainColor: [number, number, number] = dark ? [0.94, 0.9, 0.82] : [0.3, 0.24, 0.17];
  return { base, border, accent, dark, hi, lo, rim, bevel, gloss, shade, grainAmp, grainOffset, grainColor };
}

/**
 * 生成玩法材质底图 SVG：
 * 圆角渐变底面 + 上半部光泽带 + 低幅纤维噪点 + 底部厚度暗带 + 内沿高光 + 细描边。
 */
export function buildPlayCardSkinSvg(input: PlayCardSkinInput): string {
  const { w, h, r } = normalizeGeometry(input);
  const pal = derivePalette(input);
  const seed = Number.isFinite(input.seed) ? Math.abs(Math.round(input.seed as number)) % 97 + 1 : ((w * 7 + h * 13) % 89) + 1;
  const ink = pal.bevel;
  const bevelAlpha = pal.dark ? 0.14 : 0.72;
  const rimAlpha = input.material === 'enamel' ? 0.72 : 0.6;
  const rimWidth = input.material === 'enamel' ? 1.3 : 1;
  const grainMatrix = `0 0 0 0 ${pal.grainColor[0]}  0 0 0 0 ${pal.grainColor[1]}  0 0 0 0 ${pal.grainColor[2]}  0 0 0 ${pal.grainAmp.toFixed(3)} ${pal.grainOffset.toFixed(3)}`;
  const parts: string[] = [];
  parts.push('<defs>');
  parts.push(
    `<linearGradient id="pg" x1="0" y1="0" x2="0.14" y2="1">` +
      `<stop offset="0" stop-color="${pal.hi}"/><stop offset=".5" stop-color="${pal.base}"/><stop offset="1" stop-color="${pal.lo}"/>` +
      '</linearGradient>',
  );
  parts.push(
    `<linearGradient id="pgloss" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#FFFFFF" stop-opacity="${pal.gloss}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>` +
      '</linearGradient>',
  );
  parts.push(
    `<linearGradient id="pshade" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="${pal.shade}"/>` +
      '</linearGradient>',
  );
  parts.push(
    `<filter id="pgrain" x="0" y="0" width="100%" height="100%">` +
      `<feTurbulence type="fractalNoise" baseFrequency="0.82 0.58" numOctaves="2" seed="${seed}" stitchTiles="stitch"/>` +
      `<feColorMatrix type="matrix" values="${grainMatrix}"/>` +
      '</filter>',
  );
  parts.push(`<clipPath id="pclip"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${Math.max(0, r - 1)}"/></clipPath>`);
  parts.push('</defs>');

  // 底面
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${Math.max(0, r - 1)}" fill="url(#pg)"/>`);
  // 裁切内的光泽、纹理与底部暗带
  parts.push('<g clip-path="url(#pclip)">');
  const glossH = Math.max(2, round(h * (input.material === 'enamel' ? 0.46 : 0.38)));
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${glossH}" fill="url(#pgloss)"/>`);
  parts.push(`<rect x="1" y="1" width="${w - 2}" height="${h - 2}" filter="url(#pgrain)"/>`);
  const shadeH = Math.max(2, round(h * 0.16));
  parts.push(`<rect x="1" y="${h - 1 - shadeH}" width="${w - 2}" height="${shadeH}" fill="url(#pshade)"/>`);
  parts.push('</g>');

  // 内沿高光（上缘更亮，下缘更弱）
  if (r >= 3) {
    parts.push(
      `<rect x="2.4" y="2.4" width="${w - 4.8}" height="${h - 4.8}" rx="${Math.max(1, r - 2.2)}" fill="none" ` +
        `stroke="${ink}" stroke-opacity="${bevelAlpha.toFixed(2)}" stroke-width="1"/>`,
    );
  }
  // 细描边沿（节点自身的状态描边会再叠在它上面）
  parts.push(
    `<rect x="1.1" y="1.1" width="${w - 2.2}" height="${h - 2.2}" rx="${Math.max(0, r - 1)}" fill="none" ` +
      `stroke="${pal.rim}" stroke-opacity="${rimAlpha}" stroke-width="${rimWidth}"/>`,
  );

  // 连线配对卡片内缘的黄铜穿线孔
  if (input.eyelet === 'left' || input.eyelet === 'right') {
    const er = clamp(round(Math.min(h * 0.17, 6)), 3, 6);
    const cx = input.eyelet === 'right' ? w - er - 0.6 : er + 0.6;
    const cy = h / 2;
    parts.push(
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${er}" fill="#2A2117" fill-opacity=".82" ` +
        `stroke="${mixHex(pal.accent, pal.base, 0.35)}" stroke-opacity=".55" stroke-width="1.2"/>`,
    );
    parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(er + 2.2).toFixed(2)}" fill="none" stroke="${mixHex(pal.accent, '#2A2117', 0.45)}" stroke-opacity=".34" stroke-width="1"/>`);
    parts.push(
      `<path d="M ${(cx - er * 0.55).toFixed(1)} ${(cy - er * 0.55).toFixed(1)} A ${er.toFixed(1)} ${er.toFixed(1)} 0 0 1 ${(cx + er * 0.1).toFixed(1)} ${(cy - er * 0.95).toFixed(1)}" ` +
        `fill="none" stroke="#F2E8D4" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`;
}

/** 玩法材质纹理缓存键：按材质、尺寸、圆角、配色与穿线孔去重 */
export function playCardSkinKey(input: PlayCardSkinInput): string {
  const { w, h, r } = normalizeGeometry(input);
  const pal = derivePalette(input);
  const eyelet = input.eyelet ?? '-';
  const seed = Number.isFinite(input.seed) ? Math.abs(Math.round(input.seed as number)) % 97 + 1 : 0;
  return `play:${input.material}:${w}x${h}:r${r}:${pal.base}:${pal.border}:${pal.accent}:${eyelet}:${seed}`;
}

/** 连线配对连接线的黄铜端子圆点颜色（由线条颜色派生，供视图统一取用） */
export function cordEndpointColors(color: string): { fill: string; rim: string; gloss: string } {
  const safe = normalizeHex(color, '#1D5C54');
  const dark = luminance(safe) < 0.42;
  return {
    fill: mixHex(safe, '#FFFFFF', 0.16),
    rim: mixHex(safe, '#2A2117', 0.42),
    gloss: dark ? '#F5EFE2' : '#FFFFFF',
  };
}
