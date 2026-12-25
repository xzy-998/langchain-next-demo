import assert from 'node:assert/strict';
import {
  DEFAULT_THEME_ID,
  PRESET_THEMES,
  THEME_CORE_KEYS,
  applyThemeToDocument,
  buildThemeTokens,
  createCustomThemeCopy,
  createCustomThemeDraft,
  isHexColor,
  mixHex,
  normalizeCustomThemes,
  normalizeHex,
  normalizeThemeDraft,
  readableForeground,
  resolveInitialThemeMode,
  resolveThemeId,
  resolveThemeScheme,
  themeCssVariables,
  uniqueThemeName,
} from '../src/lib/theme.ts';

assert.equal(normalizeHex('#ABC'), '#aabbcc');
assert.equal(normalizeHex('  #2563eb  ', '#000000'), '#2563eb');
assert.equal(normalizeHex('2563eb', '#123456'), '#123456');
assert.equal(isHexColor('#fff'), true);
assert.equal(isHexColor('#12345'), false);

assert.equal(mixHex('#000000', '#ffffff', 0), '#000000');
assert.equal(mixHex('#000000', '#ffffff', 1), '#ffffff');
assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
assert.equal(readableForeground('#0d0d0d'), '#ffffff');
assert.equal(readableForeground('#ececec'), '#111111');
assert.equal(readableForeground('#facc15'), '#111111');

assert.equal(PRESET_THEMES.length >= 6, true);
assert.equal(new Set(PRESET_THEMES.map((theme) => theme.id)).size, PRESET_THEMES.length);
for (const theme of PRESET_THEMES) {
  assert.equal(theme.builtin, true);
  for (const scheme of ['light', 'dark'] as const) {
    for (const key of THEME_CORE_KEYS) assert.equal(isHexColor(theme[scheme][key]), true, `${theme.id}.${scheme}.${key}`);
  }
}

const ocean = PRESET_THEMES.find((theme) => theme.id === 'ocean');
assert.ok(ocean);
const darkTokens = buildThemeTokens(ocean, 'dark');
assert.equal(darkTokens.bg, '#0d1623');
assert.equal(darkTokens.accent, '#60a5fa');
assert.notEqual(darkTokens.bg2, darkTokens.bg);
assert.equal(isHexColor(darkTokens.line), true);
assert.equal(darkTokens.accentContrast, '#111111');

const lightVars = themeCssVariables(ocean, 'light');
assert.equal(lightVars['--accent'], '#2563eb');
assert.equal(lightVars['--el-color-primary'], '#2563eb');
assert.equal(lightVars['--accent-contrast'], '#ffffff');
assert.equal(lightVars['--bg'], '#f4f9ff');

const applied: Record<string, string> = {};
const root = {
  style: {
    colorScheme: '',
    setProperty(name: string, value: string) {
      applied[name] = value;
    },
  },
  dataset: {} as Record<string, string>,
} as unknown as HTMLElement;
applyThemeToDocument(ocean, 'dark', 'system', root);
assert.equal(applied['--bg'], '#0d1623');
assert.equal(applied['--accent'], '#60a5fa');
assert.equal(root.dataset.theme, 'dark');
assert.equal(root.dataset.themeMode, 'system');
assert.equal(root.dataset.colorTheme, 'ocean');
assert.equal(root.style.colorScheme, 'dark');

assert.equal(resolveInitialThemeMode({}, false), 'system');
assert.equal(resolveInitialThemeMode({ theme: 'dark' }, true), 'dark');
assert.equal(resolveInitialThemeMode({ theme: 'light' }, true), 'light');
assert.equal(resolveInitialThemeMode({ colorMode: 'system', theme: 'dark' }, true), 'system');
assert.equal(resolveInitialThemeMode({ colorMode: 'invalid', theme: 'dark' }, true), 'dark');

assert.equal(resolveThemeScheme('system', true), 'dark');
assert.equal(resolveThemeScheme('system', false), 'light');
assert.equal(resolveThemeScheme('light', true), 'light');
assert.equal(resolveThemeScheme('dark', false), 'dark');

const normalizedCustom = normalizeCustomThemes([
  { id: 'graphite', name: '冲突内置', light: ocean.light, dark: ocean.dark },
  { id: 'custom-a', name: '我的主题', light: { bg: '#FFF', surface: '#fff', ink: '#111', accent: '#f00', accent2: '#0f0' }, dark: { bg: 'bad', surface: '#000', ink: '#eee', accent: '#f66', accent2: '#6f6' } },
  { id: 'custom-a', name: '重复编号', light: ocean.light, dark: ocean.dark },
  { id: 'custom-b', name: '   ', light: ocean.light, dark: ocean.dark },
  null,
  { id: 'custom-c', name: '合法主题', light: ocean.light, dark: ocean.dark },
]);
assert.deepEqual(normalizedCustom.map((theme) => theme.id), ['custom-a', 'custom-c']);
assert.equal(normalizedCustom[0].light.bg, '#ffffff');
assert.equal(normalizedCustom[0].dark.bg, PRESET_THEMES[0].dark.bg);
assert.equal(normalizedCustom[0].builtin, false);

assert.equal(resolveThemeId('custom-c', normalizedCustom), 'custom-c');
assert.equal(resolveThemeId('missing', normalizedCustom), DEFAULT_THEME_ID);
assert.equal(resolveThemeId(undefined, normalizedCustom), DEFAULT_THEME_ID);

assert.equal(uniqueThemeName('海洋副本', ['海洋副本']), '海洋副本 2');
assert.equal(uniqueThemeName('海洋副本', ['海洋副本', '海洋副本 2']), '海洋副本 3');

const copy = createCustomThemeCopy(ocean, normalizedCustom);
assert.equal(copy.builtin, false);
assert.equal(copy.name, '海洋 副本');
assert.notEqual(copy.id, ocean.id);
assert.notEqual(copy.light, ocean.light);
assert.deepEqual(copy.light, ocean.light);
copy.light.accent = '#000000';
assert.equal(ocean.light.accent, '#2563eb');

const draft = createCustomThemeDraft(ocean, [...normalizedCustom, copy]);
assert.equal(draft.name, '自定义主题');
assert.equal(draft.id.startsWith('custom-'), true);
assert.notEqual(draft.id, copy.id);

const renamed = normalizeThemeDraft({ ...draft, name: '合法主题', light: { ...ocean.light, bg: '#FFF' }, dark: ocean.dark }, normalizedCustom);
assert.equal(renamed.name, '合法主题 2');
assert.equal(renamed.light.bg, '#ffffff');
assert.equal(renamed.builtin, false);

console.log('theme tests passed');
