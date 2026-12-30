/**
 * 玩法结果分账与思考窗测试：
 * 覆盖 outcomeSlots 登记（不计入必答与正确率分母）、reportOutcome 来源分账、targetCount 达标、
 * 一遍过关去重、不计分上报、答错 / 揭示反馈、reset({pageId}) 与 reset('all') 清空，
 * 以及 QuestionController 思考窗（thinkSec 计时 / 提前解锁 / 之后才启动限时超时）。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { GameSession } from '../src/runtime/gameState';
import { createQuestionController, resolveQuizBehavior } from '../src/runtime/questionUi';
import { createDefaultGameSettings, createNode, createPage, createProject } from '@/shared/defaults';
import type { GameEvent } from '../src/runtime/gameState';
import type { OutcomeReport, Page, Project } from '@/shared/types';
import type { RuntimeHooks } from '../src/runtime/types';

/** 构造带玩法槽位与一道必答选择题的测试项目 */
function buildProject(): { project: Project; page: Page } {
  const project = createProject('分账测试');
  const page = createPage('第一页');
  page.id = 'page-1';
  page.nodes = [
    createNode('quizChoice', {
      id: 'quiz-1',
      question: '1 + 1 = ?',
      options: [
        { id: 'a', text: '2', correct: true },
        { id: 'b', text: '3', correct: false },
      ],
    }),
  ];
  page.outcomeSlots = [
    { id: 'slot-whack', title: '打地鼠达人', answer: '打中 3 只', explanation: '连续击中才算达标', targetCount: 3, scoreWeight: 1 },
    { id: 'slot-reveal', title: '翻牌挑战', answer: '翻开全部卡片', explanation: '翻牌即完成' },
  ];
  project.pages = [page];
  return { project, page };
}

function playReport(overrides: Partial<OutcomeReport & { pageId?: string }>): OutcomeReport & { pageId?: string } {
  return {
    nodeId: 'game-node',
    pageId: 'page-1',
    correct: true,
    attempt: 1,
    firstTry: true,
    hintsUsed: 0,
    revealed: false,
    source: 'game',
    ...overrides,
  };
}

test('outcomeSlots 登记元信息：不计入 requiredTotal 与首次正确率分母', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  const snap = game.snapshot();
  assert.equal(snap.requiredTotal, 1);
  assert.equal(snap.playScore, 0);
  assert.equal(snap.playCorrect, 0);
  assert.equal(snap.firstTryAccuracy, 0);
  // 槽位元信息可供错题回顾 / 回跳查询
  const desc = game.describeOutcome('slot-whack');
  assert.deepEqual(desc, { title: '打地鼠达人', answer: '打中 3 只', explanation: '连续击中才算达标', pageId: 'page-1' });
});

test('reportOutcome 分账：slot targetCount 达标前逐次计分，达标后去重不再加分', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  const events: GameEvent[] = [];
  game.subscribe((event) => events.push(event));

  const first = game.submitOutcome(playReport({ slotId: 'slot-whack', label: '打地鼠' }));
  assert.ok(first.some((event) => event.type === 'questionCorrect'));
  const snap1 = game.snapshot();
  assert.ok(snap1.playScore > 0);
  assert.equal(snap1.playCorrect, 0, 'targetCount=3 尚未达标');
  assert.equal(snap1.requiredCompleted, 0, '玩法上报不进入必答完成数');
  assert.equal(snap1.firstTryAccuracy, 0, '玩法上报不进入正确率');

  const scoreAfterFirst = snap1.playScore;
  game.submitOutcome(playReport({ slotId: 'slot-whack', label: '打地鼠-第二次' }));
  const snap2 = game.snapshot();
  assert.ok(snap2.playScore > scoreAfterFirst);

  game.submitOutcome(playReport({ slotId: 'slot-whack', label: '打地鼠-第三次' }));
  const snap3 = game.snapshot();
  assert.equal(snap3.playCorrect, 1, '达到 targetCount 后记完成');
  const scoreAtDone = snap3.playScore;

  // 一遍过关只记一次：达标后重复上报不再加分
  const repeat = game.submitOutcome(playReport({ slotId: 'slot-whack', label: '打地鼠-重复' }));
  const repeatCorrect = repeat.find((event) => event.type === 'questionCorrect');
  assert.ok(repeatCorrect && repeatCorrect.type === 'questionCorrect' && repeatCorrect.points === 0);
  assert.equal(game.snapshot().playScore, scoreAtDone);
  assert.equal(game.snapshot().playCorrect, 1);
  const record = game.getPlayRecords().find((item) => item.slotId === 'slot-whack');
  assert.ok(record && record.count === 3 && record.completed === true);
  assert.equal(game.snapshot().requiredTotal, 1, '玩法上报不改变必答题目总数');
  assert.ok(events.length > 0);
});

test('无槽位上报按 pageId + label 去重合成虚拟节点；不计分上报只反馈不计分', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  game.submitOutcome(playReport({ nodeId: 'flip-1', label: '翻牌全翻', source: 'exploration' }));
  const afterFirst = game.snapshot().playScore;
  assert.ok(afterFirst > 0);
  assert.equal(game.snapshot().playCorrect, 1);
  // 同页同标签重复上报：去重
  game.submitOutcome(playReport({ nodeId: 'flip-2', label: '翻牌全翻', source: 'exploration' }));
  assert.equal(game.snapshot().playScore, afterFirst);
  assert.equal(game.snapshot().playCorrect, 1);
  // 不同标签单独记录
  game.submitOutcome(playReport({ nodeId: 'flip-3', label: '连点过关', source: 'game' }));
  assert.ok(game.snapshot().playScore > afterFirst);
  assert.equal(game.snapshot().playCorrect, 2);

  // 投票参与（scored:false）：不计分、不增加 playCorrect
  const scoreBefore = game.snapshot().playScore;
  const playBefore = game.snapshot().playCorrect;
  game.submitOutcome(playReport({ nodeId: 'poll-1', label: '第一轮投票', source: 'poll', scored: false }));
  assert.equal(game.snapshot().playScore, scoreBefore);
  assert.equal(game.snapshot().playCorrect, playBefore);
});

test('玩法答错与揭示：只反馈不加分；揭示携带槽位答案与解析', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  const wrongEvents = game.submitOutcome(playReport({ slotId: 'slot-reveal', label: '翻牌', correct: false }));
  assert.ok(wrongEvents.some((event) => event.type === 'questionWrong'));
  assert.equal(game.snapshot().playScore, 0);

  const revealEvents = game.submitOutcome(
    playReport({ slotId: 'slot-reveal', label: '翻牌', correct: false, revealed: true }),
  );
  const reveal = revealEvents.find((event) => event.type === 'questionReveal');
  assert.ok(reveal && reveal.type === 'questionReveal');
  if (reveal && reveal.type === 'questionReveal') {
    assert.equal(reveal.answer, '翻开全部卡片');
    assert.equal(reveal.explanation, '翻牌即完成');
  }
  assert.equal(game.snapshot().playScore, 0);
  // 答错后答对：仍可计分，但不再算首次正确
  game.submitOutcome(playReport({ slotId: 'slot-reveal', label: '翻牌', correct: true }));
  assert.ok(game.snapshot().playScore > 0);
  assert.equal(game.snapshot().playCorrect, 1);
  const record = game.getPlayRecords().find((item) => item.slotId === 'slot-reveal');
  assert.ok(record && record.firstTryCorrect === false);
});

test('reset({pageId}) 清空该页玩法记录并回退分值；reset("all") 全部清零', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  game.submitOutcome(playReport({ slotId: 'slot-reveal', label: '翻牌' }));
  const earned = game.snapshot().playScore;
  assert.ok(earned > 0);
  assert.equal(game.snapshot().playCorrect, 1);

  game.reset({ pageId: 'page-1' });
  const afterReplay = game.snapshot();
  assert.equal(afterReplay.playScore, 0);
  assert.equal(afterReplay.playCorrect, 0);
  assert.equal(afterReplay.score, 0);
  assert.equal(game.getPlayRecords().length, 0);

  // 重播后再次通过可重新计分
  game.submitOutcome(playReport({ slotId: 'slot-reveal', label: '翻牌' }));
  assert.ok(game.snapshot().playScore > 0);

  game.reset('all');
  assert.equal(game.snapshot().playScore, 0);
  assert.equal(game.snapshot().playCorrect, 0);
  assert.equal(game.snapshot().score, 0);
});

test('真实判题节点仍走必答路径：计入 requiredTotal 与首次正确率，不进入 playScore', () => {
  const { project } = buildProject();
  const settings = createDefaultGameSettings();
  const game = new GameSession(project, settings, () => 1000);
  game.submitOutcome({
    nodeId: 'quiz-1',
    pageId: 'page-1',
    nodeType: 'quizChoice',
    correct: true,
    attempt: 1,
    firstTry: true,
    hintsUsed: 0,
    revealed: false,
    source: 'question',
  });
  const snap = game.snapshot();
  assert.equal(snap.requiredCompleted, 1);
  assert.equal(snap.firstTryCorrect, 1);
  assert.equal(snap.firstTryAccuracy, 1);
  assert.equal(snap.playScore, 0);
  assert.equal(snap.playCorrect, 0);
  assert.ok(snap.score > 0);
});

test('QuestionController 思考窗：计时期间忽略作答，到点 / 提前解锁后才可提交并启动限时', () => {
  const reports: OutcomeReport[] = [];
  const hooks: RuntimeHooks = {
    showHotspotTip: () => undefined,
    setVariable: () => undefined,
    reportOutcome: (report) => reports.push(report),
  };
  let changes = 0;
  const controller = createQuestionController({
    nodeId: 'q-think',
    pageId: 'page-1',
    nodeType: 'quizChoice',
    behavior: { thinkSec: 2, timeLimitSec: 10 },
    hooks,
    onChange: () => {
      changes += 1;
    },
  });
  assert.equal(resolveQuizBehavior({ thinkSec: 2, timeLimitSec: 10 }).thinkSec, 2);
  assert.equal(controller.thinkMs(), 2000);
  assert.equal(controller.isThinking(), true);
  assert.equal(controller.isTiming(), false);

  // 思考窗中提交被忽略，不上报、不改变状态
  const ignored = controller.submit(true);
  assert.equal(ignored.kind, 'ignored');
  assert.equal(reports.length, 0);
  assert.equal(controller.state().phase, 'idle');

  // 经过 1 秒仍未解锁
  controller.tick(1000);
  assert.equal(controller.isThinking(), true);
  assert.equal(controller.thinkRemainingMs(), 1000);

  // 「我准备好了」提前解锁并通知视图
  const before = changes;
  controller.skipThink();
  assert.equal(controller.isThinking(), false);
  assert.ok(changes > before);
  assert.equal(controller.isTiming(), true);

  // 解锁后作答正常上报
  controller.submit(true);
  assert.equal(reports.length, 1);
  assert.equal(reports[0].correct, true);
  assert.equal(controller.state().phase, 'correct');
});

test('QuestionController 思考窗自然到期后开始限时计时，超时上报 revealed', () => {
  const reports: OutcomeReport[] = [];
  const hooks: RuntimeHooks = {
    showHotspotTip: () => undefined,
    setVariable: () => undefined,
    reportOutcome: (report) => reports.push(report),
  };
  const controller = createQuestionController({
    nodeId: 'q-timeout',
    pageId: 'page-1',
    nodeType: 'quizChoice',
    behavior: { thinkSec: 1, timeLimitSec: 3 },
    hooks,
  });
  controller.tick(1000);
  assert.equal(controller.isThinking(), false, '思考窗到点自动解锁');
  assert.equal(controller.isTiming(), true);
  controller.tick(3000);
  assert.equal(reports.length, 1);
  assert.equal(reports[0].revealed, true);
  assert.equal(controller.state().phase, 'revealed');

  // 重置（进入页面 / 重新开始）后思考窗重新开始
  controller.reset(true);
  assert.equal(controller.isThinking(), true);
  // 校验：thinkSec 超过 timeLimitSec 时运行时钳制到 timeLimitSec
  const clamped = resolveQuizBehavior({ thinkSec: 30, timeLimitSec: 5 });
  assert.equal(clamped.thinkSec, 5);
});
