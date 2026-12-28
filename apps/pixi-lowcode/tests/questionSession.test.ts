/**
 * 判题状态机（src/shared/questionSession.ts）单元测试：
 * 覆盖 stepQuestion 纯函数的正确 / 答错 / 用尽次数揭示 / 提示阶梯 / 重试 / 主动揭示 / 超时 / 重置，
 * 重入保护与 ignored 输出，以及 QuestionSession 包装层的输出顺序与自动提示。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  QuestionSession,
  createQuestionState,
  stepQuestion,
  type QuestionEvent,
  type QuestionOutput,
} from '../src/shared/questionSession';
import { DEFAULT_QUIZ_BEHAVIOR } from '../src/shared/defaults';
import type { QuizBehavior } from '../src/shared/types';

const scoring = {
  attemptScores: [100, 70, 40, 0],
  hintPenalty: 0,
  maxAttempts: 3,
  attemptFactors: [1, 0.7, 0.4, 0],
};

function behavior(overrides: Partial<QuizBehavior> = {}): QuizBehavior {
  return { ...DEFAULT_QUIZ_BEHAVIOR, hints: [], ...overrides };
}

function run(events: QuestionEvent[], b: QuizBehavior = behavior()) {
  let state = createQuestionState();
  const outputs: QuestionOutput[] = [];
  for (const event of events) {
    const result = stepQuestion(state, event, b, scoring);
    outputs.push(result.output);
    state = result.state;
  }
  return { state, outputs };
}

test('createQuestionState 返回未作答初始状态', () => {
  const state = createQuestionState();
  assert.equal(state.phase, 'idle');
  assert.equal(state.attempt, 0);
  assert.equal(state.hintTier, 0);
  assert.equal(state.firstTryCorrect, null);
  assert.equal(state.firstSubmitMs, null);
  assert.equal(state.revealed, false);
  assert.equal(state.locked, false);
  assert.equal(state.scored, false);
});

test('首次答对进入 correct 并锁定，重复提交返回 ignored', () => {
  const first = stepQuestion(createQuestionState(), { type: 'submit', correct: true, atMs: 1500 }, behavior(), scoring);
  assert.equal(first.state.phase, 'correct');
  assert.equal(first.state.attempt, 1);
  assert.equal(first.state.firstTryCorrect, true);
  assert.equal(first.state.firstSubmitMs, 1500);
  assert.equal(first.state.locked, true);
  assert.equal(first.state.scored, true);
  assert.deepEqual(first.output, { kind: 'correct', attempt: 1, firstTry: true, scoreFactor: 100, xpFactor: 1 });

  const again = stepQuestion(first.state, { type: 'submit', correct: true, atMs: 2000 }, behavior(), scoring);
  assert.deepEqual(again.output, { kind: 'ignored', reason: 'locked' });
  assert.equal(again.state, first.state);

  const hintAfter = stepQuestion(first.state, { type: 'hint', atMs: 2100 }, behavior({ hints: ['提示'] }), scoring);
  assert.deepEqual(hintAfter.output, { kind: 'ignored', reason: 'locked' });
});

test('答错后再次答对按第二档计分，首答记录保持不变', () => {
  const { state, outputs } = run([
    { type: 'submit', correct: false, atMs: 800 },
    { type: 'submit', correct: true, atMs: 2400 },
  ]);
  assert.deepEqual(outputs[0], { kind: 'wrong', attempt: 1, attemptsLeft: 2, hintTierAvailable: 0, nextHint: null });
  assert.deepEqual(outputs[1], { kind: 'correct', attempt: 2, firstTry: false, scoreFactor: 70, xpFactor: 0.7 });
  assert.equal(state.firstTryCorrect, false);
  assert.equal(state.firstSubmitMs, 800);
  assert.equal(state.attempt, 2);
  assert.equal(state.phase, 'correct');
});

test('用尽次数后按 revealAnswer 揭示答案并标记 revealed', () => {
  const { state, outputs } = run([
    { type: 'submit', correct: false, atMs: 100 },
    { type: 'submit', correct: false, atMs: 200 },
    { type: 'submit', correct: false, atMs: 300 },
  ]);
  assert.equal(outputs[0].kind, 'wrong');
  assert.equal(outputs[1].kind, 'wrong');
  assert.deepEqual(outputs[2], { kind: 'revealed', reason: 'attempts' });
  assert.equal(state.phase, 'revealed');
  assert.equal(state.attempt, 3);
  assert.equal(state.revealed, true);
  assert.equal(state.locked, true);
  assert.equal(state.scored, true);
});

test('revealAnswer 为 false 时用尽次数停留在 wrong 且不锁定', () => {
  const { state, outputs } = run(
    [
      { type: 'submit', correct: false, atMs: 100 },
      { type: 'submit', correct: false, atMs: 200 },
      { type: 'submit', correct: false, atMs: 300 },
    ],
    behavior({ revealAnswer: false }),
  );
  const last = outputs[2];
  assert.equal(last.kind, 'wrong');
  if (last.kind === 'wrong') assert.equal(last.attemptsLeft, 0);
  assert.equal(state.phase, 'wrong');
  assert.equal(state.locked, false);
  assert.equal(state.revealed, false);
});

test('多级提示逐次揭示，无提示时返回 no-hint，答错输出携带下一级提示', () => {
  const b = behavior({ hints: ['第一级提示', '第二级提示'] });
  const r1 = stepQuestion(createQuestionState(), { type: 'submit', correct: false, atMs: 100 }, b, scoring);
  assert.equal(r1.output.kind, 'wrong');
  if (r1.output.kind === 'wrong') {
    assert.equal(r1.output.hintTierAvailable, 2);
    assert.equal(r1.output.nextHint, '第一级提示');
  }
  const r2 = stepQuestion(r1.state, { type: 'hint', atMs: 200 }, b, scoring);
  assert.deepEqual(r2.output, { kind: 'hint', tier: 1, text: '第一级提示' });
  assert.equal(r2.state.hintTier, 1);
  const r3 = stepQuestion(r2.state, { type: 'hint', atMs: 300 }, b, scoring);
  assert.deepEqual(r3.output, { kind: 'hint', tier: 2, text: '第二级提示' });
  const r4 = stepQuestion(r3.state, { type: 'hint', atMs: 400 }, b, scoring);
  assert.deepEqual(r4.output, { kind: 'ignored', reason: 'no-hint' });
  assert.equal(r4.state, r3.state);
  assert.equal(r4.state.hintTier, 2);
});

test('重试不减少次数并回到 answering，allowRetry=false 时拒绝重试', () => {
  const retried = run([
    { type: 'submit', correct: false, atMs: 100 },
    { type: 'retry', atMs: 200 },
  ]);
  assert.deepEqual(retried.outputs[1], { kind: 'reset', full: false });
  assert.equal(retried.state.phase, 'answering');
  assert.equal(retried.state.attempt, 1);
  const third = stepQuestion(retried.state, { type: 'submit', correct: true, atMs: 300 }, behavior(), scoring);
  assert.equal(third.output.kind, 'correct');
  if (third.output.kind === 'correct') assert.equal(third.output.attempt, 2);

  const denied = stepQuestion(retried.state, { type: 'retry', atMs: 400 }, behavior({ allowRetry: false }), scoring);
  assert.deepEqual(denied.output, { kind: 'ignored', reason: 'not-active' });
  assert.equal(denied.state, retried.state);
});

test('答对后允许重做：attempt 保留、scored 保持、再次提交不覆盖首答', () => {
  const correct = stepQuestion(createQuestionState(), { type: 'submit', correct: true, atMs: 500 }, behavior(), scoring);
  const retried = stepQuestion(correct.state, { type: 'retry', atMs: 600 }, behavior(), scoring);
  assert.deepEqual(retried.output, { kind: 'reset', full: false });
  assert.equal(retried.state.phase, 'answering');
  assert.equal(retried.state.locked, false);
  assert.equal(retried.state.scored, true);
  assert.equal(retried.state.attempt, 1);
  assert.equal(retried.state.firstTryCorrect, true);
});

test('主动揭示与超时揭示锁定题目，未开启限时时超时无效', () => {
  const manual = stepQuestion(createQuestionState(), { type: 'reveal', atMs: 100 }, behavior(), scoring);
  assert.deepEqual(manual.output, { kind: 'revealed', reason: 'manual' });
  assert.equal(manual.state.revealed, true);
  assert.equal(manual.state.locked, true);
  assert.equal(manual.state.firstTryCorrect, false);

  const noLimit = stepQuestion(createQuestionState(), { type: 'timeout', atMs: 100 }, behavior(), scoring);
  assert.deepEqual(noLimit.output, { kind: 'ignored', reason: 'not-active' });

  const timed = stepQuestion(createQuestionState(), { type: 'timeout', atMs: 30000 }, behavior({ timeLimitSec: 30 }), scoring);
  assert.deepEqual(timed.output, { kind: 'revealed', reason: 'timeout' });
  assert.equal(timed.state.phase, 'revealed');
  assert.equal(timed.state.locked, true);
});

test('reset(full) 回到初始态，reset(false) 只回到 answering', () => {
  const wrong = stepQuestion(createQuestionState(), { type: 'submit', correct: false, atMs: 100 }, behavior(), scoring);
  const soft = stepQuestion(wrong.state, { type: 'reset', full: false }, behavior(), scoring);
  assert.deepEqual(soft.output, { kind: 'reset', full: false });
  assert.equal(soft.state.phase, 'answering');
  assert.equal(soft.state.attempt, 1);

  const full = stepQuestion(wrong.state, { type: 'reset', full: true }, behavior(), scoring);
  assert.deepEqual(full.output, { kind: 'reset', full: true });
  assert.deepEqual(full.state, createQuestionState());
});

test('节点的 attempts 覆盖全局次数并受全局上限约束', () => {
  const single = behavior({ attempts: 1 });
  const first = stepQuestion(createQuestionState(), { type: 'submit', correct: false, atMs: 100 }, single, scoring);
  assert.deepEqual(first.output, { kind: 'revealed', reason: 'attempts' });
  assert.equal(first.state.attempt, 1);

  const loose = behavior({ attempts: 3 });
  const capped = stepQuestion(createQuestionState(), { type: 'submit', correct: false, atMs: 100 }, loose, { ...scoring, maxAttempts: 2 });
  assert.equal(capped.output.kind, 'wrong');
  if (capped.output.kind === 'wrong') assert.equal(capped.output.attemptsLeft, 1);
});

test('QuestionSession 包装层按序上报输出并支持自动提示', () => {
  const outputs: QuestionOutput[] = [];
  const session = new QuestionSession(behavior({ hints: ['先看题干', '排除错误项'] }), scoring, (out) => outputs.push(out));
  assert.equal(session.usedHints, 0);
  const wrong = session.submit(false);
  assert.equal(wrong.kind, 'wrong');
  assert.equal(outputs.length, 2, '答错后自动推进一级提示并额外上报 hint 输出');
  assert.equal(outputs[0].kind, 'wrong');
  assert.deepEqual(outputs[1], { kind: 'hint', tier: 1, text: '先看题干' });
  assert.equal(session.usedHints, 1);
  const snap = session.snapshot();
  assert.equal(snap.attempt, 1);
  assert.equal(snap.hintTier, 1);
  const correct = session.submit(true);
  assert.equal(correct.kind, 'correct');
  if (correct.kind === 'correct') {
    assert.equal(correct.attempt, 2);
    assert.equal(correct.firstTry, false);
    assert.equal(correct.scoreFactor, 70);
  }
  const reset = session.reset(true);
  assert.deepEqual(reset, { kind: 'reset', full: true });
  assert.equal(session.usedHints, 0);
  assert.equal(session.snapshot().phase, 'idle');
});

test('QuestionSession 在关闭自动提示时只上报答错输出', () => {
  const outputs: QuestionOutput[] = [];
  const session = new QuestionSession(behavior({ hints: ['提示一'], autoHintAfterWrong: false }), scoring, (out) => outputs.push(out));
  session.submit(false);
  assert.equal(outputs.length, 1);
  assert.equal(outputs[0].kind, 'wrong');
  assert.equal(session.usedHints, 0);
  const hint = session.requestHint();
  assert.deepEqual(hint, { kind: 'hint', tier: 1, text: '提示一' });
  assert.equal(session.usedHints, 1);
});
