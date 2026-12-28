/**
 * 主题预设（src/shared/themePresets.ts）单元测试：
 * 覆盖 5 个内置预设完整性、正文与强调色对比度下限（高对比 ≥7）、
 * contrastRatio 计算、自定义主题解析与音效主题映射。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_PRESETS,
  THEME_PRESET_OPTIONS,
  contrastRatio,
  resolveThemeTokens,
  sfxThemeForPreset,
} from '../src/shared/themePresets';
import { createDefaultGameSettings } from '../src/shared/defaults';

test('内置主题预设恰好 5 个，custom 不在预设表中', () => {
  assert.deepEqual(Object.keys(THEME_PRESETS).sort(), ['calm', 'classroom', 'contrast', 'playful', 'tech']);
  assert.equal('custom' in THEME_PRESETS, false);
  assert.equal(THEME_PRESET_OPTIONS.length, 6);
  assert.ok(THEME_PRESET_OPTIONS.some((item) => item.value === 'custom'));
});

test('contrastRatio 计算黑白与同色的对比度', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  assert.equal(contrastRatio('#FFFFFF', '#FFFFFF'), 1);
  assert.ok(Math.abs(contrastRatio('#1D5C54', '#FFFFFF') - contrastRatio('#FFFFFF', '#1D5C54')) < 1e-9);
  assert.equal(contrastRatio('bad-color', '#000000'), 1);
});

test('每个内置预设满足正文 ≥4.5、强调色 ≥3 的对比度要求', () => {
  for (const [name, tokens] of Object.entries(THEME_PRESETS)) {
    const textRatio = contrastRatio(tokens.text, tokens.surface);
    const accentRatio = contrastRatio(tokens.accent, tokens.surface);
    assert.ok(textRatio >= 4.5, `${name} 正文对比度 ${textRatio.toFixed(2)} 低于 4.5`);
    assert.ok(accentRatio >= 3, `${name} 强调色对比度 ${accentRatio.toFixed(2)} 低于 3`);
    assert.ok(Math.abs((tokens.contrast?.textOnSurface ?? 0) - textRatio) < 0.02);
    assert.ok(Math.abs((tokens.contrast?.accentOnSurface ?? 0) - accentRatio) < 0.02);
  }
  const contrast = THEME_PRESETS.contrast;
  assert.ok(contrastRatio(contrast.text, contrast.surface) >= 7);
  assert.ok(contrastRatio(contrast.accent, contrast.surface) >= 7);
  assert.equal(contrast.hudStyle, 'pill');
  assert.equal(THEME_PRESETS.tech.hudStyle, 'card');
  assert.equal(THEME_PRESETS.calm.hudStyle, 'minimal');
});

test('resolveThemeTokens 优先使用显式覆盖字段并重新计算对比度', () => {
  const defaults = createDefaultGameSettings().theme;
  const classroom = resolveThemeTokens(defaults);
  assert.equal(classroom.accent, '#1D5C54');
  assert.equal(classroom.radius, 14);
  assert.equal(classroom.hudStyle, 'pill');

  const custom = resolveThemeTokens({
    preset: 'custom',
    accent: '#AA3355',
    accent2: '#FFCC00',
    surface: '#101418',
    text: '#F5F7FA',
    radius: 20,
    hudStyle: 'card',
    motionIntensity: 1,
  });
  assert.equal(custom.accent, '#AA3355');
  assert.equal(custom.surface, '#101418');
  assert.equal(custom.radius, 20);
  assert.equal(custom.hudStyle, 'card');
  assert.ok(Math.abs((custom.contrast?.accentOnSurface ?? 0) - contrastRatio('#AA3355', '#101418')) < 0.02);
});

test('sfxThemeForPreset 把主题预设映射到音效主题', () => {
  assert.equal(sfxThemeForPreset('classroom'), 'soft');
  assert.equal(sfxThemeForPreset('custom'), 'soft');
  assert.equal(sfxThemeForPreset('playful'), 'playful');
  assert.equal(sfxThemeForPreset('calm'), 'calm');
  assert.equal(sfxThemeForPreset('contrast'), 'standard');
  assert.equal(sfxThemeForPreset('tech'), 'standard');
});

test('强调色底色上的文字按对比度选择白色或深色，5 套预设均达到 ≥3:1', () => {
  for (const [name, tokens] of Object.entries(THEME_PRESETS)) {
    const onAccent = contrastRatio('#FFFFFF', tokens.accent) >= 3 ? '#FFFFFF' : '#16211F';
    const ratio = contrastRatio(onAccent, tokens.accent);
    assert.ok(ratio >= 3, `${name} 强调色上的文字对比度 ${ratio.toFixed(2)} 低于 3`);
  }
  // 浅色强调色（科技）用深色文字，深色强调色（课堂 / 高对比）用白字
  assert.equal(contrastRatio('#FFFFFF', THEME_PRESETS.tech.accent) >= 3 ? '#FFFFFF' : '#16211F', '#16211F');
  assert.equal(contrastRatio('#FFFFFF', THEME_PRESETS.classroom.accent) >= 3 ? '#FFFFFF' : '#16211F', '#FFFFFF');
  // HUD 组合 / 得分徽标：深色文字压在 accent2 上仍 ≥4.5
  for (const [name, tokens] of Object.entries(THEME_PRESETS)) {
    const ratio = contrastRatio('#1B1B1B', tokens.accent2);
    assert.ok(ratio >= 4.5, `${name} accent2 上的深色文字对比度 ${ratio.toFixed(2)} 低于 4.5`);
  }
});
