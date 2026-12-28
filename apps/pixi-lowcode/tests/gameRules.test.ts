/**
 * 游戏化纯计算规则（src/shared/gameRules.ts）单元测试：
 * 覆盖尝试阶梯得分、积分公式、连击倍率与里程碑 XP、单题 XP 与尝试系数、
 * 等级换算、XP 滚动时长、星级评定、徽章求值、引导停留时长、动效档位解析与连击推进。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceCombo,
  attemptScoreFactor,
  clampComboXp,
  comboMilestoneXp,
  comboMultiplier,
  evaluateBadges,
  formatHudSummary,
  guideAutoMs,
  levelForXp,
  perQuestionXp,
  questionPoints,
  resolveMotionLevel,
  starRating,
  xpForAttempt,
  xpRollDurationMs,
  type BadgeStats,
} from '../src/shared/gameRules';
import { createDefaultGameSettings } from '../src/shared/defaults';
import type { BadgeDefinition, ComboSettings, MotionSettings, ScoringSettings, StarsSettings, XpSettings } from '../src/shared/types';

const game = createDefaultGameSettings();
const scoring: ScoringSettings = game.scoring;
const combo: ComboSettings = game.combo;
const xp: XpSettings = game.xp;
const stars: StarsSettings = game.stars;

test('attemptScoreFactor 按阶梯取百分比并在越界时取末项', () => {
  assert.equal(attemptScoreFactor(1, scoring), 100);
  assert.equal(attemptScoreFactor(2, scoring), 70);
  assert.equal(attemptScoreFactor(3, scoring), 40);
  assert.equal(attemptScoreFactor(4, scoring), 0);
  assert.equal(attemptScoreFactor(99, scoring), 0);
  const custom: ScoringSettings = { ...scoring, attemptScores: [100, 50] };
  assert.equal(attemptScoreFactor(1, custom), 100);
  assert.equal(attemptScoreFactor(5, custom), 50);
});

test('questionPoints 按尝试、连击、权重与提示扣分计算并下限为 0', () => {
  const base = { hintsUsed: 0, comboMult: 1, scoreWeight: 1, scoring };
  assert.equal(questionPoints({ ...base, attempt: 1 }), 100);
  assert.equal(questionPoints({ ...base, attempt: 2 }), 70);
  assert.equal(questionPoints({ ...base, attempt: 3 }), 40);
  assert.equal(questionPoints({ ...base, attempt: 1, comboMult: 1.5 }), 150);
  assert.equal(questionPoints({ ...base, attempt: 1, comboMult: 3, scoreWeight: 0.5 }), 150);
  assert.equal(questionPoints({ ...base, attempt: 1, hintsUsed: 3 }), 100, '默认 hintPenalty=0 时提示不扣分');
  const penaltyScoring: ScoringSettings = { ...scoring, hintPenalty: 0.2 };
  assert.equal(questionPoints({ ...base, attempt: 1, hintsUsed: 2, scoring: penaltyScoring }), 60);
  assert.equal(questionPoints({ ...base, attempt: 1, hintsUsed: 1, behaviorHintPenalty: 0.5 }), 50);
  assert.equal(questionPoints({ ...base, attempt: 1, hintsUsed: 1, behaviorHintPenalty: 0.5, scoring: penaltyScoring }), 50);
  assert.equal(questionPoints({ ...base, attempt: 4, comboMult: 1 }), 0);
});

test('comboMultiplier 与 comboMilestoneXp 命中阈值才生效', () => {
  assert.equal(comboMultiplier(0, combo), 1);
  assert.equal(comboMultiplier(2, combo), 1);
  assert.equal(comboMultiplier(3, combo), 1.5);
  assert.equal(comboMultiplier(5, combo), 1.5);
  assert.equal(comboMultiplier(6, combo), 2);
  assert.equal(comboMultiplier(9, combo), 3);
  assert.equal(comboMultiplier(20, combo), 3);
  assert.equal(comboMultiplier(9, { ...combo, enabled: false }), 1);
  assert.equal(comboMultiplier(9, { ...combo, tiers: [] }), 1);

  assert.equal(comboMilestoneXp(3, combo), 8);
  assert.equal(comboMilestoneXp(4, combo), 0);
  assert.equal(comboMilestoneXp(6, combo), 14);
  assert.equal(comboMilestoneXp(9, combo), 20);
  assert.equal(comboMilestoneXp(9, { ...combo, enabled: false }), 0);
});

test('clampComboXp 把连击 XP 限制在基础总 XP 的比例上限内', () => {
  assert.equal(clampComboXp(100, 20, combo), 20);
  assert.equal(clampComboXp(50, 20, combo), 10);
  assert.equal(clampComboXp(100, 5, combo), 5);
  assert.equal(clampComboXp(0, 20, combo), 0);
  assert.equal(clampComboXp(759, 500, combo), Math.floor(759 * 0.2));
});

test('perQuestionXp 针对不同可判分节点数给出 190/125/85/60/40', () => {
  assert.equal(perQuestionXp(4, xp), 190);
  assert.equal(perQuestionXp(6, xp), 125);
  assert.equal(perQuestionXp(9, xp), 85);
  assert.equal(perQuestionXp(13, xp), 60);
  assert.equal(perQuestionXp(19, xp), 40);
  assert.equal(perQuestionXp(1, xp), xp.perQuestionMax);
  assert.equal(perQuestionXp(0, xp), xp.perQuestionMax);
});

test('xpForAttempt 按尝试系数计算 XP，揭示后为 0，完成后重做为 0', () => {
  const per = 85;
  const call = (attempt: number, revealed = false, alreadyCompleted = false) =>
    xpForAttempt({ attempt, revealed, alreadyCompleted, perQuestionXp: per, xp });
  assert.equal(call(1), 85);
  assert.equal(call(2), 60);
  assert.equal(call(3), 34);
  assert.equal(call(3, true), 0);
  assert.equal(call(1, false, true), 0);
  assert.equal(call(4), 0);
});

test('levelForXp 由累计 XP 求等级、阈值与进度', () => {
  const start = levelForXp(0, xp);
  assert.deepEqual(start, { level: 1, threshold: 0, next: 60, xpIntoLevel: 0, xpForNext: 60, progress: 0 });
  const lv2 = levelForXp(60, xp);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.threshold, 60);
  assert.equal(lv2.next, 150);
  assert.equal(lv2.xpIntoLevel, 0);
  assert.equal(lv2.xpForNext, 90);
  assert.equal(lv2.progress, 0);
  const mid = levelForXp(320, xp);
  assert.equal(mid.level, 4);
  assert.equal(mid.threshold, 280);
  assert.equal(mid.next, 450);
  assert.equal(mid.xpIntoLevel, 40);
  assert.equal(mid.xpForNext, 170);
  assert.ok(Math.abs(mid.progress - 40 / 170) < 1e-9);
  const max = levelForXp(660, xp);
  assert.equal(max.level, 6);
  assert.equal(max.next, null);
  assert.equal(max.progress, 1);
  assert.equal(levelForXp(9999, xp).level, 6);
  assert.equal(levelForXp(9999, xp).progress, 1);
});

test('xpRollDurationMs 按对数公式计算并封顶 1.8 秒', () => {
  assert.equal(xpRollDurationMs(0, xp), 350);
  assert.equal(xpRollDurationMs(1, xp), 350);
  assert.equal(xpRollDurationMs(100, xp), 790);
  assert.equal(xpRollDurationMs(660, xp), 970);
  assert.equal(xpRollDurationMs(1e6, xp), 1670);
  assert.equal(xpRollDurationMs(1e9, xp), 1800);
});

test('starRating 分轨计算完成度与首次正确率，并校验 3★ 无提示条件', () => {
  const base = { requiredTotal: 8, requiredCompleted: 8, firstTryCorrect: 6, hintsUsed: 0 };
  const two = starRating(base, stars);
  assert.equal(two.stars, 2);
  assert.equal(two.completion, 1);
  assert.equal(two.accuracy, 0.75);
  assert.equal(two.newStar, true);

  const three = starRating({ ...base, firstTryCorrect: 7 }, stars);
  assert.equal(three.stars, 3);

  const hinted = starRating({ ...base, firstTryCorrect: 7, hintsUsed: 1 }, stars);
  assert.equal(hinted.stars, 2, '使用过提示时不能拿 3★');

  const noHintRuleOff = starRating({ ...base, firstTryCorrect: 7, hintsUsed: 1 }, { ...stars, threeStarNoHint: false });
  assert.equal(noHintRuleOff.stars, 3);

  const one = starRating({ ...base, firstTryCorrect: 5 }, stars);
  assert.equal(one.stars, 1);

  const incomplete = starRating({ ...base, requiredCompleted: 7 }, stars);
  assert.equal(incomplete.stars, 0);
  assert.equal(incomplete.newStar, false);

  const relaxed = starRating({ requiredTotal: 5, requiredCompleted: 4, firstTryCorrect: 5, hintsUsed: 0 }, { ...stars, requireAllRequired: false });
  assert.equal(relaxed.stars, 3);

  const disabled = starRating(base, { ...stars, enabled: false });
  assert.equal(disabled.stars, 0);
  const empty = starRating({ requiredTotal: 0, requiredCompleted: 0, firstTryCorrect: 0, hintsUsed: 0 }, stars);
  assert.equal(empty.stars, 0);
});

function badgeStats(overrides: Partial<BadgeStats> = {}): BadgeStats {
  return {
    requiredTotal: 8,
    requiredCompleted: 8,
    firstTryCorrect: 8,
    firstTryAccuracy: 1,
    hintsUsed: 0,
    currentCombo: 0,
    peakCombo: 9,
    longestFirstTryStreak: 8,
    retryRecovered: 1,
    totalScore: 1200,
    totalXp: 700,
    level: 6,
    stars: 3,
    elapsedMs: 60000,
    hintFreeChapters: ['ch1'],
    chapterCompletion: { ch1: { completed: 4, total: 4, firstTryCorrect: 4 }, ch2: { completed: 4, total: 4, firstTryCorrect: 3 } },
    ...overrides,
  };
}

test('evaluateBadges 逐条求值并只返回本次新达成的徽章', () => {
  const badges: BadgeDefinition[] = [
    { id: 'all', name: '全对', description: '完成全部', icon: 'award', criterion: { kind: 'completeAll' } },
    { id: 'acc', name: '高准确', description: '首次正确率达标', icon: 'target', criterion: { kind: 'firstTryAccuracy', min: 0.9, minQuestions: 4 } },
    { id: 'streak', name: '连对', description: '连续首答正确', icon: 'flame', criterion: { kind: 'firstTryStreak', count: 8 } },
    { id: 'peak', name: '连击王', description: '峰值连击', icon: 'zap', criterion: { kind: 'comboPeak', count: 9 } },
    { id: 'nohint', name: '无提示', description: '全对且无提示', icon: 'sparkles', criterion: { kind: 'noHintPerfect', minQuestions: 8 } },
    { id: 'retry', name: '错后改对', description: '重试后答对', icon: 'refresh', criterion: { kind: 'retryRecovery', count: 1 } },
    { id: 'score', name: '高分', description: '得分达标', icon: 'star', criterion: { kind: 'scoreAtLeast', points: 1000 } },
    { id: 'ch1', name: '章节全对', description: '章节内全对', icon: 'book', criterion: { kind: 'hintFreeChapter', chapterId: 'ch1' } },
    { id: 'ch2', name: '第二章', description: '章节全对', icon: 'book', criterion: { kind: 'hintFreeChapter', chapterId: 'ch2' } },
    { id: 'lv', name: '满级', description: '达到满级', icon: 'crown', criterion: { kind: 'levelAtLeast', level: 6 } },
  ];
  const first = evaluateBadges(badgeStats(), badges, new Set());
  assert.deepEqual(first.earned, ['all', 'acc', 'streak', 'peak', 'nohint', 'retry', 'score', 'ch1', 'lv']);
  assert.equal(first.earned.includes('ch2'), false, '第二章有一次首答未对，不算全对章节');
  assert.deepEqual(first.nextEarned, first.earned);

  const second = evaluateBadges(badgeStats(), badges, new Set(first.earned));
  assert.deepEqual(second.earned, []);
  assert.deepEqual(second.nextEarned, first.earned);

  const partial = evaluateBadges(badgeStats({ hintsUsed: 1, firstTryCorrect: 5, firstTryAccuracy: 0.625, peakCombo: 2 }), badges, new Set(['all']));
  assert.ok(partial.earned.includes('retry'));
  assert.ok(!partial.earned.includes('nohint'));
  assert.ok(!partial.earned.includes('peak'));
  assert.ok(!partial.earned.includes('all'));
  assert.ok(!partial.earned.includes('ch2'), '第二章有一次首答未对，不算全对章节');
  assert.ok(partial.nextEarned.includes('all'));
});

test('guideAutoMs 大于 0 时按 1000 + 220 × 字数 计算', () => {
  assert.equal(guideAutoMs('你好', 0), 0);
  assert.equal(guideAutoMs('你好', -100), 0);
  assert.equal(guideAutoMs('', 500), 1000);
  assert.equal(guideAutoMs('你好', 1000), 1440);
  assert.equal(guideAutoMs('点击卡片查看答案', 3000), 1000 + 220 * 8);
  assert.equal(guideAutoMs('🧭abc', 1000), 1000 + 220 * 4, '按字符数而非 UTF-16 码元计数');
});

test('resolveMotionLevel 按系统减少动效偏好与用户覆盖解析档位', () => {
  const auto: MotionSettings = { level: 'auto', respectSystem: true };
  assert.equal(resolveMotionLevel(auto, false), 'full');
  assert.equal(resolveMotionLevel(auto, true), 'calm');
  assert.equal(resolveMotionLevel({ level: 'auto', respectSystem: false }, true), 'full');
  assert.equal(resolveMotionLevel({ level: 'full', respectSystem: true }, true), 'calm');
  assert.equal(resolveMotionLevel({ level: 'full', respectSystem: false }, true), 'full');
  assert.equal(resolveMotionLevel({ level: 'off', respectSystem: true }, true), 'off');
  assert.equal(resolveMotionLevel({ level: 'off', respectSystem: true }, false), 'off');
  assert.equal(resolveMotionLevel({ level: 'calm', respectSystem: true }, false), 'calm');
  assert.equal(resolveMotionLevel(auto, true, 'full'), 'full');
  assert.equal(resolveMotionLevel(auto, false, 'off'), 'off');
  assert.equal(resolveMotionLevel(auto, false, null), 'full');
});

test('advanceCombo 推进连击值、里程碑与倍率', () => {
  assert.deepEqual(advanceCombo(2, true, combo), { combo: 3, milestone: 3, multiplier: 1.5 });
  assert.deepEqual(advanceCombo(3, true, combo), { combo: 4, milestone: null, multiplier: 1.5 });
  assert.deepEqual(advanceCombo(5, true, combo), { combo: 6, milestone: 6, multiplier: 2 });
  assert.deepEqual(advanceCombo(8, true, combo), { combo: 9, milestone: 9, multiplier: 3 });
  assert.deepEqual(advanceCombo(4, false, combo), { combo: 0, milestone: null, multiplier: 1 });
  assert.deepEqual(advanceCombo(4, false, { ...combo, resetOnWrong: false }), { combo: 4, milestone: null, multiplier: 1.5 });
  assert.deepEqual(advanceCombo(4, true, { ...combo, enabled: false }), { combo: 4, milestone: null, multiplier: 1 });
});

test('formatHudSummary 生成 ≤60 字读屏摘要并省略无连击 / 无必答题片段', () => {
  assert.equal(
    formatHudSummary({ level: 3, xp: 320, combo: 3, requiredCompleted: 4, requiredTotal: 6 }),
    'Lv.3，320 经验，连击 3，已完成 4/6',
  );
  assert.equal(formatHudSummary({ level: 1, xp: 0, combo: 0, requiredCompleted: 0, requiredTotal: 0 }), 'Lv.1，0 经验');
  assert.equal(formatHudSummary({ level: 2, xp: 80, combo: 0, requiredCompleted: 2, requiredTotal: 5 }), 'Lv.2，80 经验，已完成 2/5');
  // 越界输入被钳制
  assert.equal(formatHudSummary({ level: 0, xp: -5, combo: -1, requiredCompleted: 9, requiredTotal: 4 }), 'Lv.1，0 经验，已完成 4/4');
  const long = formatHudSummary({ level: 9999, xp: 999999999, combo: 99999, requiredCompleted: 99999, requiredTotal: 99999 });
  assert.ok(long.length <= 60);
  assert.ok(long.startsWith('Lv.9999，'));
});
