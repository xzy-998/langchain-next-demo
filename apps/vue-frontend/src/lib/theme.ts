export type ThemeMode = "system" | "light" | "dark";
export type ThemeScheme = "light" | "dark";
export type ThemeCoreKey = "bg" | "surface" | "ink" | "accent" | "accent2";
export type ThemeCore = Record<ThemeCoreKey, string>;

export type ColorTheme = {
  id: string;
  name: string;
  builtin?: boolean;
  description?: string;
  light: ThemeCore;
  dark: ThemeCore;
};

export type ThemeTokens = ThemeCore & {
  bg2: string;
  surface2: string;
  muted: string;
  line: string;
  title: string;
  titleInk: string;
  ok: string;
  warn: string;
  danger: string;
  shadow: string;
  accentDark: string;
  accentContrast: string;
};

export const DEFAULT_THEME_ID = "graphite";
export const THEME_CORE_KEYS: ThemeCoreKey[] = ["bg", "surface", "ink", "accent", "accent2"];

export const THEME_MODE_OPTIONS: Array<{ value: ThemeMode; label: string; hint: string }> = [
  { value: "system", label: "跟随系统", hint: "随系统深浅色自动切换" },
  { value: "light", label: "浅色", hint: "始终使用浅色配色" },
  { value: "dark", label: "深色", hint: "始终使用深色配色" },
];

export const PRESET_THEMES: ColorTheme[] = [
  {
    id: "graphite",
    name: "石墨",
    builtin: true,
    description: "中性黑白灰，专注阅读",
    light: { bg: "#ffffff", surface: "#ffffff", ink: "#0d0d0d", accent: "#0d0d0d", accent2: "#5d5d5d" },
    dark: { bg: "#212121", surface: "#2f2f2f", ink: "#ececec", accent: "#ececec", accent2: "#b4b4b4" },
  },
  {
    id: "rose",
    name: "玫瑰",
    builtin: true,
    description: "柔粉底色配莓红强调",
    light: { bg: "#fff7fb", surface: "#ffffff", ink: "#2b1622", accent: "#c2256a", accent2: "#f472b6" },
    dark: { bg: "#1f1118", surface: "#2c1a23", ink: "#f7e9f0", accent: "#f472b6", accent2: "#fb9bc7" },
  },
  {
    id: "grove",
    name: "苔原",
    builtin: true,
    description: "清透绿意，长时间阅读更舒缓",
    light: { bg: "#f6fbf4", surface: "#ffffff", ink: "#17231a", accent: "#2f855a", accent2: "#68b684" },
    dark: { bg: "#111a15", surface: "#1c2a21", ink: "#e8f3eb", accent: "#6fc28e", accent2: "#9bdcb0" },
  },
  {
    id: "ocean",
    name: "海洋",
    builtin: true,
    description: "清爽蓝调，适合编程与长对话",
    light: { bg: "#f4f9ff", surface: "#ffffff", ink: "#0f1f33", accent: "#2563eb", accent2: "#38bdf8" },
    dark: { bg: "#0d1623", surface: "#162234", ink: "#e6f0fb", accent: "#60a5fa", accent2: "#7dd3fc" },
  },
  {
    id: "amber",
    name: "琥珀",
    builtin: true,
    description: "暖橙微光，夜间更柔和",
    light: { bg: "#fff9f2", surface: "#ffffff", ink: "#2c1c12", accent: "#c2410c", accent2: "#fb923c" },
    dark: { bg: "#1e1510", surface: "#2a1f18", ink: "#f6ece4", accent: "#fb923c", accent2: "#fdba74" },
  },
  {
    id: "lavender",
    name: "薰衣草",
    builtin: true,
    description: "轻盈紫调，低饱和更耐看",
    light: { bg: "#faf8ff", surface: "#ffffff", ink: "#1e1730", accent: "#7c3aed", accent2: "#a78bfa" },
    dark: { bg: "#14101f", surface: "#201a31", ink: "#ece7fa", accent: "#a78bfa", accent2: "#c4b5fd" },
  },
];

const HEX_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

// 校验颜色块是否为完整十六进制色值；不合法的输入保留默认色，避免污染主题变量。
export function normalizeHex(value: unknown, fallback = "#000000"): string {
  const safeFallback = typeof fallback === "string" && HEX_PATTERN.test(fallback.trim()) ? fallback.trim().toLowerCase() : "#000000";
  const fallbackValue = safeFallback.length === 4 ? `#${safeFallback[1]}${safeFallback[1]}${safeFallback[2]}${safeFallback[2]}${safeFallback[3]}${safeFallback[3]}` : safeFallback;
  if (typeof value !== "string" || !HEX_PATTERN.test(value.trim())) return fallbackValue;
  const raw = value.trim().toLowerCase();
  if (raw.length === 4) return `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}`;
  return raw;
}

// 检查输入是否为合法十六进制色值，供自定义主题编辑时即时校验。
export function isHexColor(value: unknown): boolean {
  return typeof value === "string" && HEX_PATTERN.test(value.trim());
}

function hexToRgb(color: string): [number, number, number] {
  const hex = normalizeHex(color, "#000000");
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

function rgbToHex(red: number, green: number, blue: number): string {
  const channel = (value: number) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0");
  return `#${channel(red)}${channel(green)}${channel(blue)}`;
}

// 按比例混合两种颜色：ratio 为覆盖色占比，用于从核心色派生背景层次、边框和次要文字色。
// 根据相对亮度为强调色选择深色或白色前景，保证自定义主色下的按钮文字可读。
export function readableForeground(background: string): "#ffffff" | "#111111" {
  const channels = hexToRgb(background).map((value) => {
    const normalized = value / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  const whiteContrast = 1.05 / (luminance + 0.05);
  const blackContrast = (luminance + 0.05) / 0.05;
  return whiteContrast >= blackContrast ? "#ffffff" : "#111111";
}

export function mixHex(base: string, overlay: string, ratio: number): string {
  const weight = Math.min(1, Math.max(0, ratio));
  const [baseRed, baseGreen, baseBlue] = hexToRgb(base);
  const [overlayRed, overlayGreen, overlayBlue] = hexToRgb(overlay);
  return rgbToHex(
    baseRed + (overlayRed - baseRed) * weight,
    baseGreen + (overlayGreen - baseGreen) * weight,
    baseBlue + (overlayBlue - baseBlue) * weight,
  );
}

export function normalizeThemeMode(value: unknown): ThemeMode | null {
  return value === "system" || value === "light" || value === "dark" ? value : null;
}

// 旧版本只保存 light/dark：缺失新配色模式时沿用原偏好，新用户则默认跟随系统。
export function resolveInitialThemeMode(saved: { colorMode?: unknown; theme?: unknown }, hasSavedPrefs = true): ThemeMode {
  const explicit = normalizeThemeMode(saved.colorMode);
  if (explicit) return explicit;
  if (!hasSavedPrefs) return "system";
  return saved.theme === "dark" ? "dark" : "light";
}

export function resolveThemeScheme(mode: ThemeMode, systemDark: boolean): ThemeScheme {
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode;
}

// 读取系统深浅色倾向；非浏览器环境返回 false。
export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// 将持久化的核心色规范为完整五色，缺失或损坏字段回退到指定默认方案。
export function normalizeThemeCore(value: unknown, fallback: ThemeCore): ThemeCore {
  const source = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const result = {} as ThemeCore;
  for (const key of THEME_CORE_KEYS) result[key] = normalizeHex(source[key], fallback[key]);
  return result;
}

// 过滤持久化的自定义主题：丢弃重复 id、与内置冲突或缺少名称的坏条目。
export function normalizeCustomThemes(value: unknown): ColorTheme[] {
  if (!Array.isArray(value)) return [];
  const presetIds = new Set(PRESET_THEMES.map((theme) => theme.id));
  const seen = new Set<string>();
  const themes: ColorTheme[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const raw = entry as Record<string, unknown>;
    const id = typeof raw.id === "string" ? raw.id.trim() : "";
    const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 32) : "";
    if (!id || !name || presetIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    themes.push({
      id,
      name,
      builtin: false,
      description: typeof raw.description === "string" ? raw.description.slice(0, 80) : undefined,
      light: normalizeThemeCore(raw.light, PRESET_THEMES[0].light),
      dark: normalizeThemeCore(raw.dark, PRESET_THEMES[0].dark),
    });
  }
  return themes;
}

// 选中主题不存在时回退默认内置主题，保证任何异常数据都能正常渲染。
export function resolveThemeId(value: unknown, customThemes: ColorTheme[]): string {
  const id = typeof value === "string" ? value : "";
  const exists = PRESET_THEMES.some((theme) => theme.id === id) || customThemes.some((theme) => theme.id === id);
  return exists ? id : DEFAULT_THEME_ID;
}

// 根据已有主题名称生成不重复副本名称，避免主题列表出现同名难以分辨。
export function uniqueThemeName(base: string, existingNames: string[]): string {
  const trimmed = base.trim().slice(0, 28) || "自定义主题";
  const used = new Set(existingNames.map((name) => name.trim().toLowerCase()));
  if (!used.has(trimmed.toLowerCase())) return trimmed;
  let index = 2;
  while (used.has(`${trimmed} ${index}`.toLowerCase())) index += 1;
  return `${trimmed} ${index}`.slice(0, 32);
}

function createCustomThemeId(existingIds: Set<string>): string {
  let id = "";
  do {
    id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  } while (existingIds.has(id));
  return id;
}

// 复制任意主题为可编辑的自定义主题，保留两套配色并生成唯一 id 与名称。
export function createCustomThemeCopy(source: ColorTheme, existing: ColorTheme[]): ColorTheme {
  const ids = new Set([...PRESET_THEMES, ...existing].map((theme) => theme.id));
  return {
    id: createCustomThemeId(ids),
    name: uniqueThemeName(`${source.name} 副本`, existing.map((theme) => theme.name)),
    builtin: false,
    description: `基于「${source.name}」复制`,
    light: { ...source.light },
    dark: { ...source.dark },
  };
}

// 新建一份自定义主题草稿：从当前主题取色，名称自动避开已有主题。
export function createCustomThemeDraft(source: ColorTheme, existing: ColorTheme[]): ColorTheme {
  const ids = new Set([...PRESET_THEMES, ...existing].map((theme) => theme.id));
  return {
    id: createCustomThemeId(ids),
    name: uniqueThemeName("自定义主题", existing.map((theme) => theme.name)),
    builtin: false,
    description: "自定义配色",
    light: { ...source.light },
    dark: { ...source.dark },
  };
}

// 重命名自定义主题时同步更新描述中的基础主题名不保留旧名，避免卡片信息过期。
export function normalizeThemeDraft(theme: ColorTheme, existing: ColorTheme[]): ColorTheme {
  const fallback = PRESET_THEMES[0];
  const name = uniqueThemeName(theme.name, existing.filter((item) => item.id !== theme.id).map((item) => item.name));
  return {
    id: theme.id,
    name,
    builtin: false,
    description: theme.description,
    light: normalizeThemeCore(theme.light, fallback.light),
    dark: normalizeThemeCore(theme.dark, fallback.dark),
  };
}

function deriveTokens(core: ThemeCore, scheme: ThemeScheme): ThemeTokens {
  const light = scheme === "light";
  const bg = normalizeHex(core.bg, light ? "#ffffff" : "#212121");
  const surface = normalizeHex(core.surface, light ? "#ffffff" : "#2f2f2f");
  const ink = normalizeHex(core.ink, light ? "#0d0d0d" : "#ececec");
  const accent = normalizeHex(core.accent, ink);
  const accent2 = normalizeHex(core.accent2, accent);
  const bg2 = light ? mixHex(bg, ink, 0.025) : mixHex(bg, "#000000", 0.3);
  const surface2 = mixHex(surface, ink, light ? 0.075 : 0.06);
  const muted = mixHex(ink, bg, light ? 0.55 : 0.36);
  const line = mixHex(ink, bg, 0.88);
  return {
    bg,
    bg2,
    surface,
    surface2,
    ink,
    muted,
    line,
    accent,
    accent2,
    title: bg2,
    titleInk: ink,
    ok: light ? "#1a8a5c" : "#34d399",
    warn: light ? "#c2410c" : "#fbbf24",
    danger: light ? "#cf3f4d" : "#f87171",
    shadow: light ? "0 1px 6px rgba(0, 0, 0, 0.06)" : "0 2px 10px rgba(0, 0, 0, 0.32)",
    accentDark: mixHex(accent, light ? "#000000" : "#ffffff", 0.18),
    accentContrast: readableForeground(accent),
  };
}

// 将主题核心色扩展为界面完整色板，派生色与内置样式保持同一层级关系。
export function buildThemeTokens(theme: ColorTheme, scheme: ThemeScheme): ThemeTokens {
  return deriveTokens(theme[scheme], scheme);
}

// 主题色板映射到全局 CSS 变量，覆盖背景、强调色、状态色和 Element Plus 派生色。
export function themeCssVariables(theme: ColorTheme, scheme: ThemeScheme): Record<string, string> {
  const tokens = buildThemeTokens(theme, scheme);
  const primaryMix = (percent: number) => `color-mix(in srgb, ${tokens.accent} ${percent}%, ${tokens.bg})`;
  return {
    "--bg": tokens.bg,
    "--bg-2": tokens.bg2,
    "--surface": tokens.surface,
    "--surface-2": tokens.surface2,
    "--ink": tokens.ink,
    "--muted": tokens.muted,
    "--line": tokens.line,
    "--accent": tokens.accent,
    "--accent-2": tokens.accent2,
    "--ok": tokens.ok,
    "--warn": tokens.warn,
    "--danger": tokens.danger,
    "--title": tokens.title,
    "--title-ink": tokens.titleInk,
    "--shadow": tokens.shadow,
    "--accent-dark": tokens.accentDark,
    "--accent-contrast": tokens.accentContrast,
    "--el-color-primary": tokens.accent,
    "--el-color-primary-dark-2": primaryMix(80),
    "--el-color-primary-light-3": primaryMix(70),
    "--el-color-primary-light-5": primaryMix(50),
    "--el-color-primary-light-7": primaryMix(30),
    "--el-color-primary-light-8": primaryMix(20),
    "--el-color-primary-light-9": primaryMix(10),
    "--el-color-success": tokens.ok,
    "--el-color-warning": tokens.warn,
    "--el-color-danger": tokens.danger,
    "--el-color-error": tokens.danger,
  };
}

// 将选中主题应用到根元素：设置变量、data-theme 与原生控件配色方案，供全局样式即时生效。
export function applyThemeToDocument(
  theme: ColorTheme,
  scheme: ThemeScheme,
  mode: ThemeMode,
  root: HTMLElement | null = typeof document !== "undefined" ? document.documentElement : null,
) {
  if (!root) return;
  for (const [name, value] of Object.entries(themeCssVariables(theme, scheme))) root.style.setProperty(name, value);
  root.dataset.theme = scheme;
  root.dataset.themeMode = mode;
  root.dataset.colorTheme = theme.id;
  root.style.colorScheme = scheme;
}
