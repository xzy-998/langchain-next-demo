/**
 * 设计系统与内容配色常量：字体栈、取色板、颜色换算工具。
 * 导出的独立 HTML 不依赖外部字体文件，所有字体栈均回退到系统自带字体。
 */

export interface FontOption {
  id: string;
  label: string;
  value: string;
}

/** 编辑器与导出内容通用的字体选项 */
export const FONT_OPTIONS: FontOption[] = [
  { id: 'sans', label: '现代黑体', value: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif' },
  { id: 'pingfang', label: '苹方 / 系统黑体', value: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Segoe UI", sans-serif' },
  { id: 'serif', label: '思源宋体 / 宋体', value: '"Source Han Serif SC", "Songti SC", "SimSun", Georgia, serif' },
  { id: 'kai', label: '楷体', value: '"KaiTi", "STKaiti", "Kaiti SC", "Songti SC", serif' },
  { id: 'round', label: '圆体', value: '"YouYuan", "Yuanti SC", "Microsoft YaHei", sans-serif' },
  { id: 'latin', label: '西文无衬线', value: '"Segoe UI", "Helvetica Neue", Arial, sans-serif' },
  { id: 'latin-serif', label: '西文衬线', value: 'Georgia, "Times New Roman", serif' },
  { id: 'mono', label: '等宽字体', value: '"Cascadia Code", Consolas, "Courier New", monospace' },
];

export const DEFAULT_FONT = FONT_OPTIONS[0].value;
export const SERIF_FONT = FONT_OPTIONS[2].value;

/** 颜色输入控件中展示的常用色板 */
export const COLOR_SWATCHES: string[] = [
  '#0E1B1C',
  '#172423',
  '#334155',
  '#64748B',
  '#94A3B8',
  '#E2E8F0',
  '#FFFFFF',
  '#0F3B2E',
  '#1D5C54',
  '#2F9E7A',
  '#5FD3C4',
  '#B7F0E4',
  '#7C2D12',
  '#C2410C',
  '#FF7A59',
  '#F4B740',
  '#FDE68A',
  '#FFE4D6',
  '#1E3A8A',
  '#2457F5',
  '#6D8BFF',
  '#DBEAFE',
  '#4C1D95',
  '#7C3AED',
  '#C4B5FD',
  '#9F1239',
  '#E11D48',
  '#FBCFE8',
];

/** 数据图表默认分类色板（浅色背景，顺序经过色觉障碍区分度校验，按系列顺序固定取色） */
export const CHART_PALETTE: string[] = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
  '#008a17',
  '#6a4ce2',
  '#ec4647',
];

/** 数据图表深色背景分类色板（与浅色色板同色相序列，按深色表面重新取阶） */
export const CHART_PALETTE_DARK: string[] = [
  '#338ced',
  '#e76624',
  '#00a888',
  '#d28e05',
  '#e24d8b',
  '#0aac23',
  '#9887ef',
  '#eb6263',
];

/** 尝试把 #rgb / #rrggbb 等颜色写法规范化为 6 位小写十六进制，无法解析时返回 null */
function tryNormalizeHex(input: string): string | null {
  const value = String(input ?? '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(value)) return value.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(value)) {
    const r = value[1];
    const g = value[2];
    const b = value[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) return `#${value.toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    const r = value[0];
    const g = value[1];
    const b = value[2];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

/** 把 #rgb / #rrggbb 规范化为 6 位小写十六进制；无法解析时使用同样规范化的兜底色 */
export function normalizeHex(input: string, fallback = '#000000'): string {
  const parsed = tryNormalizeHex(input);
  if (parsed) return parsed;
  return tryNormalizeHex(fallback) ?? fallback;
}

/** 将颜色转换为 PixiJS 可用的数值色值，无法解析时返回指定兜底数值 */
export function hexToNumber(input: string, fallback = 0x000000): number {
  const hex = tryNormalizeHex(input);
  if (!hex) return fallback;
  return Number.parseInt(hex.slice(1), 16);
}

/** 解析颜色为 RGB 三个通道 */
export function hexToRgb(input: string): { r: number; g: number; b: number } {
  const hex = normalizeHex(input);
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  };
}

/** 将 RGB 通道转回十六进制颜色 */
export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** 两色线性混合，t=0 返回 a，t=1 返回 b */
export function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const ratio = Math.max(0, Math.min(1, t));
  return rgbToHex(
    ca.r + (cb.r - ca.r) * ratio,
    ca.g + (cb.g - ca.g) * ratio,
    ca.b + (cb.b - ca.b) * ratio,
  );
}

/** 返回颜色的 CSS rgba 字符串，用于运行时 DOM 控件与提示层 */
export function hexToRgba(input: string, alpha: number): string {
  const { r, g, b } = hexToRgb(input);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

/** 根据背景色相对亮度判断是否偏暗，用于自动选择前景文字对比色 */
export function isDarkColor(input: string): boolean {
  const { r, g, b } = hexToRgb(input);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.56;
}

/** 计算与给定背景对比清晰的前景色（深色背景返回浅色文字，反之返回深色文字） */
export function contrastText(input: string, dark = '#0E1B1C', light = '#F7FAF8'): string {
  return isDarkColor(input) ? light : dark;
}

/** 根据背景色计算柔和的面板填充色，用于扁平卡片、标签底色 */
export function tintForBackground(background: string, amount = 0.08): string {
  return isDarkColor(background) ? mixHex(background, '#FFFFFF', amount) : mixHex(background, '#0F172A', amount);
}
