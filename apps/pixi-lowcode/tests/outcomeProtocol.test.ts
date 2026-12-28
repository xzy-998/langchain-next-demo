/**
 * 判题控制层（src/runtime/questionUi.ts）单元测试：
 * 覆盖行为默认值解析、计分配置合并、OutcomeReport 映射，
 * 以及 QuestionController 的上报顺序（reportOutcome / hintUsed）、自动提示、
 * 用尽次数揭示、重做不计分、重入保护与限时超时。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_QUESTION_SCORING,
  QuestionController,
  buildOutcomeReport,
  createQuestionController,
  resolveQuestionScoring,
  resolveQuizBehavior,
} from '../src/runtime/questionUi';
import { DEFAULT_QUIZ_BEHAVIOR } from '../src/shared/defaults';
import { createQuestionState } from '../src/shared/questionSession';
import type { OutcomeReport, QuizBehavior } from '../src/shared/types';
import type { RuntimeHooks } from '../src/runtime/types';

interface Recorded {
  outcomes: OutcomeReport[];
  hints: string[];
}

function createHookBag(overrides: Partial<RuntimeHooks> = {}): { hooks: RuntimeHooks; recorded: Recorded } {
  const recorded: Recorded = { outcomes: [], hints: [] };
  const hooks: RuntimeHooks = {
    showHotspotTip: () => undefined,
    setVariable: () => undefined,
    reportOutcome: (report) => recorded.outcomes.push(report),
    hintUsed: (nodeId) => recorded.hints.push(nodeId),
    ...overrides,
  };
  return { hooks, recorded };
}

function makeController(
  behavior: Partial<QuizBehavior> = {},
  options: { hooks?: RuntimeHooks; onChange?: () => void; answerText?: string } = {},
) {
  const bag = createHookBag();
  const hooks = options.hooks ?? bag.hooks;
  const controller = createQuestionController({
    nodeId: 'q1',
    pageId: 'p1',
    nodeType: 'quizChoice',
    behavior,
    hooks,
    correctText: '答对啦',
    wrongText: '再想想',
    explanation: '因为 1+1=2',
    answerText: options.answerText ?? 'B',
    onChange: options.onChange,
  });
  return { controller, recorded: bag.recorded };
}

test('resolveQuizBehavior 补齐默认值并钳制越界字段', () => {
  const base = resolveQuizBehavior(undefined);
  assert.deepEqual(base, DEFAULT_QUIZ_BEHAVIOR);
  assert.notEqual(base.hints, DEFAULT_QUIZ_BEHAVIOR.hints);
  assert.deepEqual(base, resolveQuizBehavior(base));

  const custom = resolveQuizBehavior({
    attempts: 9,
    hints: [' 提示一 ', '', '提示二', '提示三', '多余'],
    autoHintAfterWrong: false,
    revealAnswer: false,
    scoreWeight: 5,
    scored: false,
    timeLimitSec: -3,
    required: false,
    allowRetry: false,
    hintPenalty: 0.9,
    correctText: '  ',
  });
  assert.equal(custom.attempts, 3);
  assert.deepEqual(custom.hints, ['提示一', '提示二', '提示三']);
  assert.equal(custom.autoHintAfterWrong, false);
  assert.equal(custom.revealAnswer, false);
  assert.equal(custom.scoreWeight, 2);
  assert.equal(custom.scored, false);
  assert.equal(custom.timeLimitSec, 0);
  assert.equal(custom.required, false);
  assert.equal(custom.allowRetry, false);
  assert.equal(custom.hintPenalty, 0.5);
  assert.equal(custom.correctText, undefined);
});

test('resolveQuestionScoring 合并全局配置与节点提示扣分覆盖', () => {
  const behavior = resolveQuizBehavior({});
  assert.deepEqual(resolveQuestionScoring(behavior, null), DEFAULT_QUESTION_SCORING);
  assert.deepEqual(resolveQuestionScoring(behavior, { attemptScores: [], maxAttempts: 0 }), DEFAULT_QUESTION_SCORING);

  const merged = resolveQuestionScoring(behavior, { attemptScores: [120, 80, 40], maxAttempts: 2, hintPenalty: 0.2 });
  assert.deepEqual(merged, { attemptScores: [120, 80, 40], maxAttempts: 2, hintPenalty: 0.2 });

  const overridden = resolveQuestionScoring(resolveQuizBehavior({ hintPenalty: 0.35 }), { hintPenalty: 0.1 });
  assert.equal(overridden.hintPenalty, 0.35);
});

test('buildOutcomeReport 按状态机输出映射 OutcomeReport', () => {
  const behavior = resolveQuizBehavior({ scoreWeight: 1.5, scored: false });
  const base = { nodeId: 'n1', pageId: 'p1', nodeType: 'fillBlank' as const, behavior };
  const idle = createQuestionState();

  const correct = buildOutcomeReport({
    ...base,
    state: { ...idle, phase: 'correct', attempt: 2, locked: true, scored: true, firstTryCorrect: false },
    hintsUsed: 1,
    output: { kind: 'correct', attempt: 2, firstTry: false, scoreFactor: 70, xpFactor: 0.7 },
  });
  assert.deepEqual(correct, {
    nodeId: 'n1',
    pageId: 'p1',
    nodeType: 'fillBlank',
    hintsUsed: 1,
    scoreWeight: 1.5,
    scored: false,
    correct: true,
    attempt: 2,
    firstTry: false,
    revealed: false,
  });

  const wrong = buildOutcomeReport({
    ...base,
    state: { ...idle, phase: 'wrong', attempt: 1, firstTryCorrect: false },
    hintsUsed: 0,
    output: { kind: 'wrong', attempt: 1, attemptsLeft: 2, hintTierAvailable: 1, nextHint: 'h' },
  });
  assert.equal(wrong?.correct, false);
  assert.equal(wrong?.revealed, false);
  assert.equal(wrong?.attempt, 1);
  assert.equal(wrong?.firstTry, false);

  const revealed = buildOutcomeReport({
    ...base,
    state: { ...idle, phase: 'revealed', attempt: 3, revealed: true, locked: true, firstTryCorrect: false },
    hintsUsed: 0,
    output: { kind: 'revealed', reason: 'attempts' },
  });
  assert.equal(revealed?.correct, false);
  assert.equal(revealed?.revealed, true);
  assert.equal(revealed?.attempt, 3);
  assert.equal(revealed?.firstTry, false);

  // 未作答即超时揭示：attempt 至少为 1
  const timeout = buildOutcomeReport({
    ...base,
    state: { ...idle, phase: 'revealed', revealed: true, locked: true, attempt: 0, firstTryCorrect: false },
    hintsUsed: 0,
    output: { kind: 'revealed', reason: 'timeout' },
  });
  assert.equal(timeout?.attempt, 1);

  assert.equal(
    buildOutcomeReport({ ...base, state: idle, hintsUsed: 0, output: { kind: 'hint', tier: 1, text: 'h' } }),
    null,
  );
  assert.equal(
    buildOutcomeReport({ ...base, state: idle, hintsUsed: 0, output: { kind: 'reset', full: false } }),
    null,
  );
  assert.equal(
    buildOutcomeReport({ ...base, state: idle, hintsUsed: 0, output: { kind: 'ignored', reason: 'locked' } }),
    null,
  );
});

test('QuestionController 答对：上报首答正确并触发 onChange', () => {
  let changes = 0;
  const { controller, recorded } = makeController({ hints: ['想一想加法'] }, { onChange: () => (changes += 1) });
  assert.equal(controller.maxAttempts, 3);
  assert.equal(controller.isLocked(), false);
  assert.equal(controller.correctMessage(), '答对啦');
  assert.equal(controller.wrongMessage(), '再想想');
  assert.equal(controller.explanationMessage(), '因为 1+1=2');

  const output = controller.submit(true);
  assert.equal(output.kind, 'correct');
  assert.equal(changes, 1);
  assert.equal(recorded.outcomes.length, 1);
  const report = recorded.outcomes[0];
  assert.equal(report.correct, true);
  assert.equal(report.attempt, 1);
  assert.equal(report.firstTry, true);
  assert.equal(report.revealed, false);
  assert.equal(report.hintsUsed, 0);
  assert.equal(report.scoreWeight, 1);
  assert.equal(report.scored, true);
  assert.equal(report.nodeId, 'q1');
  assert.equal(report.pageId, 'p1');
  assert.equal(report.nodeType, 'quizChoice');
  assert.equal(controller.isLocked(), true);
  assert.equal(controller.revealMessage(), '正确答案：B');

  // 锁定后重复提交被忽略且不再上报
  const again = controller.submit(true);
  assert.equal(again.kind, 'ignored');
  assert.equal(recorded.outcomes.length, 1);
});

test('QuestionController 答错自动提示：先上报答错，再上报提示，答案揭示前不锁定', () => {
  const { controller, recorded } = makeController({
    hints: ['先看个位', '再算十位'],
    autoHintAfterWrong: true,
  });
  const first = controller.submit(false);
  assert.equal(first.kind, 'wrong');
  assert.equal(recorded.outcomes.length, 1);
  assert.equal(recorded.outcomes[0].correct, false);
  assert.equal(recorded.outcomes[0].attempt, 1);
  assert.equal(recorded.outcomes[0].firstTry, false);
  assert.equal(recorded.outcomes[0].revealed, false);
  assert.equal(recorded.outcomes[0].hintsUsed, 0);
  assert.deepEqual(recorded.hints, ['q1']);
  assert.equal(controller.usedHints, 1);
  assert.equal(controller.hintMessage(), '先看个位');
  assert.equal(controller.attemptsLeft(), 2);
  assert.equal(controller.remainingClause(), '（还剩 2 次机会）');
  assert.equal(controller.hintButtonLabel(), '提示 1/2');
  assert.deepEqual(controller.feedbackLines(), ['再想想，还剩 2 次机会', '提示：先看个位']);

  // 手动请求下一级提示
  const hint = controller.requestHint();
  assert.equal(hint.kind, 'hint');
  assert.equal(controller.hintMessage(), '再算十位');
  assert.equal(controller.canHint(), false);
  assert.deepEqual(recorded.hints, ['q1', 'q1']);
  const exhausted = controller.requestHint();
  assert.equal(exhausted.kind, 'ignored');

  // 第二次答对：上报 hintsUsed=2、attempt=2、firstTry=false
  const second = controller.submit(true);
  assert.equal(second.kind, 'correct');
  assert.equal(recorded.outcomes.length, 2);
  assert.equal(recorded.outcomes[1].correct, true);
  assert.equal(recorded.outcomes[1].attempt, 2);
  assert.equal(recorded.outcomes[1].firstTry, false);
  assert.equal(recorded.outcomes[1].hintsUsed, 2);
  assert.equal(controller.isLocked(), true);
});

test('QuestionController 手动提示不经自动提示：请求提示时仅调用 hintUsed', () => {
  const { controller, recorded } = makeController({
    hints: ['提示一'],
    autoHintAfterWrong: false,
  });
  const out = controller.requestHint();
  assert.equal(out.kind, 'hint');
  assert.deepEqual(recorded.hints, ['q1']);
  assert.equal(recorded.outcomes.length, 0);
  assert.equal(controller.hintMessage(), '提示一');
  assert.equal(controller.canHint(), false);
});

test('QuestionController 用尽 3 次机会揭示答案并锁定', () => {
  const { controller, recorded } = makeController({ hints: [] });
  assert.equal(controller.submit(false).kind, 'wrong');
  assert.equal(controller.submit(false).kind, 'wrong');
  const third = controller.submit(false);
  assert.equal(third.kind, 'revealed');
  assert.equal(controller.isLocked(), true);
  assert.equal(controller.attemptsLeft(), 0);
  assert.equal(controller.state().revealed, true);
  assert.equal(recorded.outcomes.length, 3);
  assert.deepEqual(
    recorded.outcomes.map((item) => [item.correct, item.revealed, item.attempt]),
    [
      [false, false, 1],
      [false, false, 2],
      [false, true, 3],
    ],
  );
  assert.deepEqual(controller.feedbackLines(), ['正确答案：B', '因为 1+1=2']);
  // 锁定后提交与提示均被忽略
  assert.equal(controller.submit(true).kind, 'ignored');
  assert.equal(controller.requestHint().kind, 'ignored');
  assert.equal(recorded.outcomes.length, 3);
});

test('QuestionController 重做保留已用次数且不再首答计分；禁止重试时返回 ignored', () => {
  const { controller, recorded } = makeController({});
  controller.submit(true);
  const retried = controller.retry();
  assert.equal(retried.kind, 'reset');
  assert.equal(controller.isLocked(), false);
  assert.equal(controller.state().attempt, 1);
  const again = controller.submit(true);
  assert.equal(again.kind, 'correct');
  assert.equal(recorded.outcomes.length, 2);
  assert.equal(recorded.outcomes[1].attempt, 2);
  assert.equal(recorded.outcomes[1].firstTry, false);

  const bag = createHookBag();
  const locked = createQuestionController({
    nodeId: 'q2',
    nodeType: 'sortable',
    behavior: { allowRetry: false },
    hooks: bag.hooks,
  });
  locked.submit(true);
  assert.equal(locked.canRetry(), false);
  assert.equal(locked.retry().kind, 'ignored');
  assert.equal(locked.isLocked(), true);
  assert.equal(bag.recorded.outcomes.length, 1);
});

test('QuestionController 重置回到初始状态且不触发 onChange / 上报', () => {
  let changes = 0;
  const { controller, recorded } = makeController({}, { onChange: () => (changes += 1) });
  controller.submit(false);
  const changesAfterSubmit = changes;
  controller.reset(true);
  assert.equal(controller.state().phase, 'idle');
  assert.equal(controller.state().attempt, 0);
  assert.equal(controller.attemptsLeft(), 3);
  assert.equal(changes, changesAfterSubmit);
  assert.equal(recorded.outcomes.length, 1);
});

test('QuestionController 限时超时：按 tick 累计，到点揭示并上报一次', () => {
  let changes = 0;
  const { controller, recorded } = makeController({ timeLimitSec: 2 }, { onChange: () => (changes += 1) });
  assert.equal(controller.isTiming(), true);
  assert.equal(controller.remainingMs(), 2000);
  assert.equal(controller.tick(1200), false);
  assert.equal(controller.remainingMs(), 800);
  assert.equal(controller.tick(0), false);
  assert.equal(controller.isTiming(), true);
  assert.equal(controller.tick(900), true);
  assert.equal(controller.isTiming(), false);
  assert.equal(controller.remainingMs(), 0);
  assert.equal(controller.state().revealed, true);
  assert.equal(controller.state().phase, 'revealed');
  assert.equal(changes, 1);
  assert.equal(recorded.outcomes.length, 1);
  assert.equal(recorded.outcomes[0].revealed, true);
  assert.equal(recorded.outcomes[0].attempt, 1);
  // 超时后不再累计也不重复上报
  assert.equal(controller.tick(1000), false);
  assert.equal(recorded.outcomes.length, 1);

  // 未配置限时：tick 始终无动作
  const { controller: untimed, recorded: untimedRecords } = makeController({});
  assert.equal(untimed.isTiming(), false);
  assert.equal(untimed.tick(10_000), false);
  assert.equal(untimedRecords.outcomes.length, 0);
});

test('QuestionController 读取全局计分配置限制最大尝试次数', () => {
  const bag = createHookBag({ getGameScoring: () => ({ attemptScores: [100, 60, 30], hintPenalty: 0.1, maxAttempts: 2, basePoints: 100, defaultWeight: 1, defaultRequired: true }) });
  const controller = createQuestionController({
    nodeId: 'q3',
    nodeType: 'matching',
    behavior: { attempts: 3 },
    hooks: bag.hooks,
  });
  assert.equal(controller.maxAttempts, 2);
  assert.equal(controller.submit(false).kind, 'wrong');
  assert.equal(controller.submit(false).kind, 'revealed');
  assert.equal(bag.recorded.outcomes.length, 2);
  assert.equal(bag.recorded.outcomes[1].revealed, true);
  // 报告中的权重与计分标记来自节点行为
  assert.equal(bag.recorded.outcomes[0].scoreWeight, 1);
  assert.equal(bag.recorded.outcomes[0].scored, true);
  assert.ok(controller instanceof QuestionController);
});

test('QuestionController 不上报钩子异常：钩子抛错不影响状态推进', () => {
  const throwingHooks: RuntimeHooks = {
    showHotspotTip: () => undefined,
    setVariable: () => undefined,
    reportOutcome: () => {
      throw new Error('boom');
    },
    hintUsed: () => {
      throw new Error('boom');
    },
  };
  const controller = createQuestionController({
    nodeId: 'q4',
    nodeType: 'quizChoice',
    behavior: { hints: ['h'] },
    hooks: throwingHooks,
  });
  assert.equal(controller.submit(false).kind, 'wrong');
  assert.equal(controller.hintMessage(), 'h');
  assert.equal(controller.isLocked(), false);
});
