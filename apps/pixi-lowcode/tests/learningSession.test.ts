/**
 * 学习会话续存 / 错题回炉 / 掌握度四级 / 自适应，以及计分三态、运行模式、团队轮换、Boss 血条、
 * 连胜奖励卡与 GameSession 暂停 / 导出状态的单元测试。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { GameSession } from '../src/runtime/gameState';
import { createDefaultGameSettings, createNode, createPage, createProject } from '@/shared/defaults';
import {
  MemoryStorage,
  ReviewScheduler,
  SessionStore,
  adaptiveAdjustment,
  masteryFromRecord,
  masterySummary,
} from '@/shared/learningSession';
import {
  attemptScoreFactor,
  bossHpAfterHits,
  confidenceMultiplier,
  confidenceWrongPenalty,
  nextTeamIndex,
  questionPoints,
  runModePolicy,
  shouldIssueRewardCard,
  speedFactor,
} from '@/shared/gameRules';
import type { GameSessionState } from '../src/runtime/gameState';
import type { Project } from '@/shared/types';
import type { StorageLike } from '@/shared/learningSession';

function buildQuizProject(): Project {
  const project = createProject('会话测试');
  const page = createPage('第一页');
  page.id = 'page-1';
  page.nodes = [
    createNode('quizChoice', {
      id: 'quiz-1',
      question: '2 + 2 = ?',
      options: [
        { id: 'a', text: '4', correct: true },
        { id: 'b', text: '5', correct: false },
      ],
      behavior: {
        attempts: 3,
        hints: ['h1', 'h2', 'h3'],
        autoHintAfterWrong: true,
        revealAnswer: true,
        scoreWeight: 1,
        scored: true,
        timeLimitSec: 10,
        required: true,
        allowRetry: true,
      },
    }),
  ];
  project.pages = [page];
  return project;
}

test('掌握度四级与分布统计', () => {
  assert.equal(masteryFromRecord(undefined), 1);
  assert.equal(masteryFromRecord({ completed: false }), 1);
  assert.equal(masteryFromRecord({ completed: true, revealed: true, firstTryCorrect: false }), 1);
  assert.equal(masteryFromRecord({ completed: true, firstTryCorrect: false }), 2);
  assert.equal(masteryFromRecord({ completed: true, firstTryCorrect: true, hintsUsed: 1 }), 3);
  assert.equal(masteryFromRecord({ completed: true, firstTryCorrect: true, hintsUsed: 0 }), 4);
  const summary = masterySummary({
    a: { completed: true, firstTryCorrect: true, hintsUsed: 0 },
    b: { completed: true, firstTryCorrect: false },
    c: { completed: true, revealed: true },
  });
  assert.deepEqual(summary.counts, { 1: 1, 2: 1, 3: 0, 4: 1 });
  assert.equal(summary.total, 3);
  assert.equal(summary.average, 2.33);
});

test('错题回炉调度：阈值入队、答对移出、上限保留错误最多项、序列化恢复', () => {
  const scheduler = new ReviewScheduler({ max: 2, threshold: 2 });
  scheduler.recordWrong('n1', 'p1', 10, { title: '题一' });
  assert.equal(scheduler.size, 0, '未达到阈值不入队');
  scheduler.recordWrong('n1', 'p1', 20);
  assert.equal(scheduler.size, 1);
  assert.equal(scheduler.getQueue()[0].wrongCount, 2);
  scheduler.recordWrong('n2', 'p1', 30);
  scheduler.recordWrong('n2', 'p1', 40);
  scheduler.recordWrong('n2', 'p1', 50);
  scheduler.recordWrong('n3', 'p1', 60);
  scheduler.recordWrong('n3', 'p1', 70);
  // 上限 2：n2（3 次）与 n3（2 次）保留，n1（2 次但更早）被挤掉
  assert.deepEqual(scheduler.getQueue().map((item) => item.nodeId), ['n2', 'n3']);
  scheduler.recordCorrect('n2');
  assert.deepEqual(scheduler.getQueue().map((item) => item.nodeId), ['n3']);
  const saved = scheduler.serialize();
  const restored = new ReviewScheduler({ max: 2, threshold: 2 });
  restored.restore(saved);
  assert.deepEqual(restored.getQueue().map((item) => item.nodeId), ['n3']);
  const next = restored.next();
  assert.equal(next?.nodeId, 'n3');
  assert.equal(restored.size, 0);
});

test('自适应 80–85% 区间：低于下限 support、目标区 normal、高于上限 challenge', () => {
  assert.equal(adaptiveAdjustment([]).action, 'normal');
  // 3/4 = 75% < 80% → support
  const support = adaptiveAdjustment([true, true, true, false]);
  assert.equal(support.action, 'support');
  assert.equal(support.hintTier, 1);
  // 4/5 = 80% 属于目标区间下限（不低于 80%）→ normal
  assert.equal(adaptiveAdjustment([true, true, true, true, false]).action, 'normal');
  // 6/7 ≈ 85.7% > 85% → challenge
  assert.equal(adaptiveAdjustment([true, true, true, true, true, true, false]).action, 'challenge');
  assert.equal(adaptiveAdjustment([true, true, true, true, true, true, false]).hintTier, 0);
});

test('SessionStore：项目与学生隔离、保存读取清除、解析容错与内存降级', () => {
  const storage = new MemoryStorage();
  const store = new SessionStore(storage);
  const payload = {
    projectId: 'proj_1',
    studentId: 'stu-a',
    pageIndex: 4,
    game: { version: 1, score: 30 },
    review: [{ nodeId: 'q1', pageId: 'p1', wrongCount: 2, lastAt: 100 }],
    recentOutcomes: [true, false],
    savedAt: 1234,
  };
  assert.equal(store.save(payload), true);
  const loaded = store.load('proj_1', 'stu-a');
  assert.equal(loaded?.pageIndex, 4);
  assert.equal(loaded?.review[0].nodeId, 'q1');
  assert.deepEqual(loaded?.recentOutcomes, [true, false]);
  assert.equal(store.load('proj_1', 'stu-b'), null, '不同学生隔离');
  assert.equal(store.load('proj_2', 'stu-a'), null, '不同项目隔离');
  storage.setItem(store.key('proj_1', 'stu-a'), '{broken json');
  assert.equal(store.load('proj_1', 'stu-a'), null, '损坏数据安全回退 null');
  store.save(payload);
  store.clear('proj_1', 'stu-a');
  assert.equal(store.load('proj_1', 'stu-a'), null);

  // 写入抛错的存储：降级到内存继续保存，不抛异常
  const failing: StorageLike = {
    getItem: () => null,
    setItem: () => {
      throw new Error('quota');
    },
    removeItem: () => undefined,
  };
  const fallback = new SessionStore(failing);
  assert.equal(fallback.save(payload), false, '首次写入失败返回 false');
  assert.equal(fallback.load('proj_1', 'stu-a')?.pageIndex, 4, '已降级到内存，可继续读取');
});

test('计分三态纯函数：速度系数、信心倍率与答错扣分、运行模式策略', () => {
  assert.equal(speedFactor(0, 5000), 1);
  assert.equal(speedFactor(10, 0), 1);
  assert.ok(Math.abs(speedFactor(10, 5000) - 0.8) < 1e-9, '用掉一半时间 → 0.8');
  assert.equal(speedFactor(10, 20000), 0.6, '超时也保底 0.6');
  assert.equal(confidenceMultiplier(undefined), 1);
  assert.equal(confidenceMultiplier(1), 0.7);
  assert.equal(confidenceMultiplier(3), 1.4);
  assert.equal(confidenceWrongPenalty(100, 1), 0);
  assert.equal(confidenceWrongPenalty(100, 2), 25);
  assert.equal(confidenceWrongPenalty(100, 3), 50);
  assert.equal(runModePolicy(undefined).hintsEnabled, true);
  assert.equal(runModePolicy('test').hintsEnabled, false);
  assert.equal(runModePolicy('test').showExplanationsOnAnswer, false);
  assert.equal(runModePolicy('team').rotateTeams, true);
  assert.equal(runModePolicy('practice').trackWrongReview, false);
  const scoring = createDefaultGameSettings().scoring;
  const base = questionPoints({ attempt: 1, hintsUsed: 0, comboMult: 1, scoreWeight: 1, scoring });
  const speed = questionPoints({ attempt: 1, hintsUsed: 0, comboMult: 1, scoreWeight: 1, scoring, scoreMode: 'speed', timeLimitSec: 10, elapsedMs: 5000 });
  assert.ok(speed < base && speed > 0);
  const conf3 = questionPoints({ attempt: 1, hintsUsed: 0, comboMult: 1, scoreWeight: 1, scoring, scoreMode: 'confidence', confidence: 3 });
  assert.ok(conf3 > base);
});

test('团队轮换、Boss 血条与连胜奖励卡推进', () => {
  assert.equal(nextTeamIndex(0, 3), 1);
  assert.equal(nextTeamIndex(2, 3), 0);
  assert.equal(nextTeamIndex(5, 1), 0);
  assert.deepEqual(bossHpAfterHits(2, 25), { hp: 50, defeated: false, defeatedNow: false });
  const defeated = bossHpAfterHits(4, 25);
  assert.equal(defeated.hp, 0);
  assert.equal(defeated.defeated, true);
  assert.equal(defeated.defeatedNow, true);
  assert.equal(bossHpAfterHits(0, 25).defeatedNow, false);
  assert.equal(shouldIssueRewardCard(3, 3), true);
  assert.equal(shouldIssueRewardCard(4, 3), false);
  assert.equal(shouldIssueRewardCard(3, 0), false);

  const project = buildQuizProject();
  const settings = createDefaultGameSettings();
  settings.runMode = 'team';
  settings.challenge = { boardSize: 3, teams: ['红队', '蓝队'], bossHpPerHit: 20, rewardCardStreak: 1, rewardCards: ['双倍分', '免答卡'] };
  const game = new GameSession(project, settings, () => 1000);
  const report = { nodeId: 'quiz-1', correct: true, attempt: 1, firstTry: true, hintsUsed: 0, revealed: false };
  game.submitOutcome(report);
  let snap = game.snapshot();
  assert.equal(snap.teamIndex, 1, '红队答对后轮换到蓝队');
  assert.ok((snap.teamScores ?? [])[0].score > 0, '红队得分');
  assert.equal(snap.bossHp, 80);
  assert.deepEqual(snap.rewardCards, ['双倍分']);
  // 导出 / 导入状态往返保持进度
  const exported = game.exportState();
  const restored = new GameSession(project, settings, () => 1000);
  assert.equal(restored.importState(exported), true);
  assert.equal(restored.snapshot().score, snap.score);
  assert.equal(restored.snapshot().bossHp, 80);
  assert.equal(restored.importState({ ...exported, version: 9 }), false, '非法版本拒绝导入');
});

test('GameSession 暂停冻结用时，信心模式答错按押注扣分，速度模式按用时折减', () => {
  const project = buildQuizProject();
  let now = 1000;
  const settings = createDefaultGameSettings();
  settings.scoring.scoreMode = 'speed';
  const game = new GameSession(project, settings, () => now);
  now = 3000;
  game.pause();
  now = 8000;
  game.resume();
  now = 9000;
  game.submitOutcome({ nodeId: 'quiz-1', correct: true, attempt: 1, firstTry: true, hintsUsed: 0, revealed: false });
  const snap = game.snapshot();
  // 有效用时 = 9000 - 1000 - 暂停 5000 = 3000ms（限时 10s → 系数 0.6 + 0.4×0.7 = 0.88）
  assert.ok(Math.abs(snap.elapsedMs - 3000) < 1e-6, `暂停期间不计时，实际 ${snap.elapsedMs}`);
  const expected = Math.round(settings.scoring.basePoints * 0.88);
  assert.equal(snap.score, expected);

  // 信心押注：3 分答对 1.4 倍；3 分答错扣 0.5×基础分
  const project2 = buildQuizProject();
  const conf = createDefaultGameSettings();
  conf.scoring.scoreMode = 'confidence';
  const g2 = new GameSession(project2, conf, () => 1000);
  g2.submitOutcome({ nodeId: 'quiz-1', correct: false, attempt: 1, firstTry: true, hintsUsed: 0, revealed: false, confidence: 3 });
  assert.equal(g2.snapshot().score, 0, '尚未得分时扣分下限为 0');
  g2.submitOutcome({ nodeId: 'quiz-1', correct: true, attempt: 2, firstTry: false, hintsUsed: 0, revealed: false, confidence: 3 });
  const scoreAfter = g2.snapshot().score;
  const expectedConf = Math.round((conf.scoring.basePoints * attemptScoreFactor(2, conf.scoring) * 1.4) / 100);
  assert.equal(scoreAfter, expectedConf, '3 分押注答对按第 2 次尝试阶梯 × 1.4 倍计分');
});

test('GameSession.exportState 包含可序列化会话字段，JSON 往返可导入', () => {
  const project = buildQuizProject();
  const game = new GameSession(project, createDefaultGameSettings(), () => 1000);
  game.submitOutcome({ nodeId: 'quiz-1', correct: true, attempt: 1, firstTry: true, hintsUsed: 0, revealed: false });
  const state: GameSessionState = JSON.parse(JSON.stringify(game.exportState()));
  assert.equal(state.version, 1);
  assert.equal(state.perNode['quiz-1'].firstTryCorrect, true);
  const restored = new GameSession(project, createDefaultGameSettings(), () => 1000);
  assert.equal(restored.importState(state), true);
  assert.equal(restored.snapshot().requiredCompleted, 1);
  assert.equal(restored.snapshot().xp, game.snapshot().xp);
});
