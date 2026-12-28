/**
 * 反馈配方表（src/shared/feedbackPresets.ts）单元测试：
 * 覆盖 18 类事件配方完整性、默认数值、禁用时返回 null、降档 / 升档、
 * 投影模式削减粒子与禁用屏震、连击音效映射与返回副本隔离。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FEEDBACK_RECIPES,
  comboFeedbackCue,
  comboRecipeFor,
  resolveFeedbackRecipe,
  type FeedbackEventType,
} from '../src/shared/feedbackPresets';
import { SFX_CUE_IDS } from '../src/shared/sfxPresets';

const EVENTS: FeedbackEventType[] = [
  'correct',
  'wrong',
  'hint',
  'reveal',
  'combo',
  'levelUp',
  'star',
  'badge',
  'pathComplete',
  'complete',
  'buttonPress',
  'pageEnter',
  'chapter',
  'timerTick',
  'timerEnd',
  'guide',
  'resultsOpen',
  'skip',
];

const autoLight = { intensity: 'auto' as const, projectionMode: false, enabled: true };

test('FEEDBACK_RECIPES 覆盖全部 18 类事件且字段自洽', () => {
  assert.deepEqual(Object.keys(FEEDBACK_RECIPES).sort(), [...EVENTS].sort());
  for (const event of EVENTS) {
    const recipe = FEEDBACK_RECIPES[event];
    assert.equal(recipe.event, event);
    assert.ok(['light', 'medium', 'heavy'].includes(recipe.intensity));
    if (recipe.sound.cue !== null) assert.ok(SFX_CUE_IDS.includes(recipe.sound.cue), `${event} 音效 ${recipe.sound.cue} 不存在`);
    assert.ok(recipe.a11y.throttleMs >= 400);
    assert.ok(recipe.calm.particles === 0, `${event} 的 calm 档不应产生粒子`);
    assert.equal(recipe.calm.shake, 0);
    assert.equal(recipe.calm.elastic, 0);
    if (recipe.visual.particles) {
      assert.ok(recipe.visual.particles.count > 0);
      assert.ok(recipe.visual.particles.durationMs > 0);
    }
  }
});

test('默认配方关键数值与设计口径一致', () => {
  const correct = FEEDBACK_RECIPES.correct;
  assert.equal(correct.intensity, 'medium');
  assert.deepEqual(correct.visual.particles, { kind: 'spark', count: 16, spreadDeg: 360, durationMs: 600 });
  assert.equal(correct.visual.floatText?.risePx, 44);
  assert.equal(correct.visual.elastic?.scale, 1.14);
  assert.equal(correct.sound.cue, 'correct');
  assert.equal(correct.visual.flash?.durationMs, 100);

  const wrong = FEEDBACK_RECIPES.wrong;
  assert.equal(wrong.intensity, 'light');
  assert.equal(wrong.visual.particles, undefined);
  assert.equal(wrong.visual.floatText?.icon, 'cross');
  assert.equal(wrong.visual.elastic?.scale, 0.94);
  assert.equal(wrong.a11y.announce, 'result');

  assert.equal(FEEDBACK_RECIPES.levelUp.intensity, 'heavy');
  assert.equal(FEEDBACK_RECIPES.levelUp.visual.particles?.kind, 'confetti');
  assert.equal(FEEDBACK_RECIPES.levelUp.visual.particles?.count, 32);
  assert.equal(FEEDBACK_RECIPES.levelUp.hud.toast, 'levelUp');
  assert.equal(FEEDBACK_RECIPES.badge.visual.particles?.count, 32);
  assert.equal(FEEDBACK_RECIPES.badge.hud.toast, 'badge');
  assert.equal(FEEDBACK_RECIPES.resultsOpen.visual.particles?.kind, 'confetti');
  assert.ok(FEEDBACK_RECIPES.resultsOpen.visual.particles!.count >= 40);
  assert.equal(FEEDBACK_RECIPES.pathComplete.sound.cue, 'unlock');
  assert.equal(FEEDBACK_RECIPES.buttonPress.sound.cue, 'click');
  assert.equal(FEEDBACK_RECIPES.timerTick.sound.cue, 'timerTick');
  assert.equal(FEEDBACK_RECIPES.guide.sound.cue, 'guide');
});

test('resolveFeedbackRecipe 在反馈关闭时返回 null', () => {
  assert.equal(resolveFeedbackRecipe('correct', { ...autoLight, enabled: false }), null);
});

test('resolveFeedbackRecipe 按强度档位降档 / 升档', () => {
  const light = resolveFeedbackRecipe('correct', { ...autoLight, intensity: 'light' });
  assert.ok(light);
  assert.equal(light!.intensity, 'light');
  assert.ok((light!.visual.particles?.count ?? 0) <= 8);
  assert.equal(light!.visual.shake, undefined);

  const heavy = resolveFeedbackRecipe('correct', { ...autoLight, intensity: 'heavy' });
  assert.ok(heavy);
  assert.equal(heavy!.intensity, 'heavy');
  assert.ok((heavy!.visual.particles?.count ?? 0) >= 32);

  const downgradedWrong = resolveFeedbackRecipe('wrong', { ...autoLight, intensity: 'light' });
  assert.equal(downgradedWrong?.intensity, 'light');
  const upgradedBadge = resolveFeedbackRecipe('badge', { ...autoLight, intensity: 'heavy' });
  assert.equal(upgradedBadge?.intensity, 'heavy');
});

test('resolveFeedbackRecipe 在投影模式下削减粒子并禁用屏震', () => {
  const normal = resolveFeedbackRecipe('correct', autoLight)!;
  const projected = resolveFeedbackRecipe('correct', { ...autoLight, projectionMode: true })!;
  assert.equal(normal.visual.particles?.count, 16);
  assert.equal(projected.visual.particles?.count, 10);
  assert.ok(normal.visual.shake);
  assert.equal(projected.visual.shake, undefined);
  const level = resolveFeedbackRecipe('levelUp', { ...autoLight, projectionMode: true })!;
  assert.equal(level.visual.particles?.count, 19);
  assert.equal(level.visual.shake, undefined);
});

test('resolveFeedbackRecipe 返回副本，修改结果不影响共享配方表', () => {
  const first = resolveFeedbackRecipe('correct', autoLight)!;
  first.visual.particles!.count = 999;
  first.hud.toast = 'combo';
  const second = resolveFeedbackRecipe('correct', autoLight)!;
  assert.equal(second.visual.particles?.count, 16);
  assert.equal(second.hud.toast, null);
  assert.equal(FEEDBACK_RECIPES.correct.visual.particles?.count, 16);
});

test('comboFeedbackCue 与 comboRecipeFor 按 3 / 6 / 9 连击选择音效与强度', () => {
  assert.deepEqual(comboFeedbackCue(3), { cue: 'combo3', event: 'combo' });
  assert.deepEqual(comboFeedbackCue(6), { cue: 'combo6', event: 'combo' });
  assert.deepEqual(comboFeedbackCue(9), { cue: 'combo9', event: 'combo' });
  assert.deepEqual(comboFeedbackCue(12), { cue: 'combo9', event: 'combo' });
  assert.deepEqual(comboFeedbackCue(1), { cue: 'combo3', event: 'combo' });

  const c3 = comboRecipeFor(3, autoLight)!;
  const c6 = comboRecipeFor(6, autoLight)!;
  const c9 = comboRecipeFor(9, autoLight)!;
  assert.equal(c3.visual.particles?.count, 16);
  assert.equal(c6.visual.particles?.count, 24);
  assert.equal(c9.visual.particles?.count, 32);
  assert.equal(c3.sound.cue, 'combo3');
  assert.equal(c6.sound.cue, 'combo6');
  assert.equal(c9.sound.cue, 'combo9');
  assert.equal(c3.hud.toast, 'combo');
  assert.equal(c9.visual.shake?.maxOffsetPx, 18);
  assert.equal(comboRecipeFor(9, { ...autoLight, enabled: false }), null);
});
