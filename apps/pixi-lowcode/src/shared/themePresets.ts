/**
 * 主题预设表：5 个内置主题令牌（课堂 / 活泼 / 舒缓 / 高对比 / 科技）与对比度计算。
 * custom 组合不进表，由 game.theme 的显式覆盖字段生成；HUD、结算、引导与编辑器共用。
 */

import type { ThemePresetId, ThemeSettings, ThemeTokens } from './types';

/** 把十六进制颜色解析为 [r, g, b]（0..255）；非法时回退为黑色 */
function parseHex(color: string): [number, number, number] {
  const raw = color.trim().replace(/^#/, '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [0, 0, 0];
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

/** 计算 WCAG 相对亮度 0..1 */
function luminance(color: string): number {
  const [r, g, b] = parseHex(color).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 计算两色对比度（1..21），用于校验正文 ≥4.5、强调色 ≥3、高对比主题 ≥7 */
export function contrastRatio(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** 生成带对比度标注的主题令牌 */
function tokens(
  accent: string,
  accent2: string,
  surface: string,
  text: string,
  radius: number,
  hudStyle: ThemeTokens['hudStyle'],
): ThemeTokens {
  return {
    accent,
    accent2,
    surface,
    text,
    radius,
    hudStyle,
    contrast: {
      textOnSurface: round2(contrastRatio(text, surface)),
      accentOnSurface: round2(contrastRatio(accent, surface)),
    },
  };
}

export type BuiltInThemePreset = Exclude<ThemePresetId, 'custom'>;

/**
 * 内置主题预设令牌（custom 由 ThemeSettings 显式覆盖生成，不进表）。
 * 各预设实测对比度（正文 text/surface ≥4.5，强调色 accent/surface ≥3）：
 * - classroom 课堂：#16211F / #FFFFFF = 16.52，强调 #1D5C54 / #FFFFFF = 7.75
 * - playful 活泼：#1E1B4B / #FFFDF7 = 15.72，强调 #2F6FEB / #FFFDF7 = 4.49
 * - calm 舒缓：#1F2D2B / #F7FAF8 = 13.61，强调 #4A7C74 / #F7FAF8 = 4.51
 * - contrast 高对比（投影 / 低视力）：#000000 / #FFFFFF = 21.00，强调 #0B3D91 / #FFFFFF = 10.04
 * - tech 科技：#E6F1FF / #0B1220 = 16.40，强调 #38BDF8 / #0B1220 = 8.74
 * 强调色上的文字颜色由 HUD 按对比度动态选择纯白或深色（--plc-on-accent），避免浅色强调色上白字对比不足。
 */
export const THEME_PRESETS: Record<BuiltInThemePreset, ThemeTokens> = {
  classroom: tokens('#1D5C54', '#F4B740', '#FFFFFF', '#16211F', 14, 'pill'),
  playful: tokens('#2F6FEB', '#FF8A3D', '#FFFDF7', '#1E1B4B', 22, 'card'),
  calm: tokens('#4A7C74', '#E8C48A', '#F7FAF8', '#1F2D2B', 16, 'minimal'),
  contrast: tokens('#0B3D91', '#FFD400', '#FFFFFF', '#000000', 8, 'pill'),
  tech: tokens('#38BDF8', '#A78BFA', '#0B1220', '#E6F1FF', 12, 'card'),
};

/** 主题下拉选项（编辑器与设置面板共用，含 custom 自定义） */
export const THEME_PRESET_OPTIONS: { value: ThemePresetId; label: string }[] = [
  { value: 'classroom', label: '课堂' },
  { value: 'playful', label: '活泼' },
  { value: 'calm', label: '舒缓' },
  { value: 'contrast', label: '高对比' },
  { value: 'tech', label: '科技' },
  { value: 'custom', label: '自定义' },
];

/** 内置主题对应的合成音效主题名 */
export function sfxThemeForPreset(preset: ThemePresetId): 'standard' | 'soft' | 'playful' | 'calm' {
  switch (preset) {
    case 'playful':
      return 'playful';
    case 'calm':
      return 'calm';
    case 'contrast':
    case 'tech':
      return 'standard';
    case 'classroom':
    case 'custom':
    default:
      return 'soft';
  }
}

/** 由 game.theme 设置解析最终主题令牌：显式字段优先，并实时计算正文与强调色对比度 */
export function resolveThemeTokens(settings: ThemeSettings): ThemeTokens {
  return tokens(
    settings.accent,
    settings.accent2,
    settings.surface,
    settings.text,
    settings.radius,
    settings.hudStyle,
  );
}

/** 深色外壳（控制条 / 章节卡 / 引导）的底色调，用于校验强调色在暗底上的可读性 */
const CHROME_DARK_BG = '#0C1C1E';
/** 深色外壳强调色底上的候选文字色 */
const CHROME_ON_ACCENT_LIGHT = '#FFFFFF';
const CHROME_ON_ACCENT_DARK = '#14201F';
/** 结算主按钮默认配色（自定义主题对比度不足时回退） */
const DEFAULT_CTA_BG = '#1D5C54';
const DEFAULT_CTA_FG = '#FFFFFF';

/**
 * 生成写入 .plc-root 的主题 CSS 变量：供 HUD、控制条、章节卡、引导与结算统一取用。
 * 深色外壳使用 accent2（亮色强调）并自动挑选对比文字；浅色面板使用 accent 与 surface/text；
 * 结算主按钮在 accent 配白字 / 深字中取对比度更高且 ≥4.5 的组合，都不满足时回退默认深绿白字。
 */
export function themeRootVars(settings: ThemeSettings): Record<string, string> {
  const t = resolveThemeTokens(settings);
  const onAccent = contrastRatio(CHROME_ON_ACCENT_LIGHT, t.accent) >= 3 ? CHROME_ON_ACCENT_LIGHT : '#16211F';
  const chromeAccent = contrastRatio(t.accent2, CHROME_DARK_BG) >= 3 ? t.accent2 : '#F4B740';
  const chromeOnAccent =
    contrastRatio(CHROME_ON_ACCENT_LIGHT, chromeAccent) >= contrastRatio(CHROME_ON_ACCENT_DARK, chromeAccent)
      ? CHROME_ON_ACCENT_LIGHT
      : CHROME_ON_ACCENT_DARK;
  const whiteRatio = contrastRatio('#FFFFFF', t.accent);
  const darkRatio = contrastRatio('#16211F', t.accent);
  const ctaFg = whiteRatio >= darkRatio ? '#FFFFFF' : '#16211F';
  const ctaPass = Math.max(whiteRatio, darkRatio) >= 4.5;
  return {
    '--plc-accent': t.accent,
    '--plc-accent2': t.accent2,
    '--plc-surface': t.surface,
    '--plc-text': t.text,
    '--plc-on-accent': onAccent,
    '--plc-hud-radius': `${t.radius}px`,
    '--plc-chrome-accent': chromeAccent,
    '--plc-chrome-on-accent': chromeOnAccent,
    '--plc-cta-bg': ctaPass ? t.accent : DEFAULT_CTA_BG,
    '--plc-cta-fg': ctaPass ? ctaFg : DEFAULT_CTA_FG,
  };
}
