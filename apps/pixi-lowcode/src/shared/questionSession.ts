/**
 * 四类判题节点（选择题、填空题、拖拽排序、连线配对）共享的尝试 / 提示 / 揭示状态机。
 * 采用「纯 reducer + 轻量会话包装」两层：stepQuestion 为可单测的纯函数，
 * QuestionSession 供各节点视图持有，把输出回调给播放器统一上报游戏会话。
 */

import type { QuizBehavior } from './types';

export type QuestionPhase = 'idle' | 'answering' | 'wrong' | 'correct' | 'revealed';

export type QuestionEvent =
  | { type: 'submit'; correct: boolean; atMs: number }
  | { type: 'hint'; atMs: number }
  | { type: 'retry'; atMs: number }
  | { type: 'reveal'; atMs: number }
  | { type: 'timeout'; atMs: number }
  | { type: 'reset'; full: boolean };

export interface QuestionState {
  phase: QuestionPhase;
  /** 已使用的作答次数（0 = 尚未提交；1..attempts） */
  attempt: number;
  /** 已揭示的提示级数（0..hints.length） */
  hintTier: number;
  /** 首次作答是否正确（只有第一次 submit 写入，之后不变） */
  firstTryCorrect: boolean | null;
  /** 首次作答耗时（毫秒，取自首次 submit 事件的 atMs，由视图按开始时间计算） */
  firstSubmitMs: number | null;
  /** 是否已揭示答案（用尽次数、超时或主动 reveal） */
  revealed: boolean;
  /** 是否已锁定（correct 与 revealed 后忽略 submit/hint） */
  locked: boolean;
  /** 本题是否已计入成绩（防重复计分；重做后保持 true） */
  scored: boolean;
}

export type QuestionOutput =
  | { kind: 'correct'; attempt: number; firstTry: boolean; scoreFactor: number; xpFactor: number }
  | { kind: 'wrong'; attempt: number; attemptsLeft: number; hintTierAvailable: number; nextHint: string | null }
  | { kind: 'hint'; tier: number; text: string }
  | { kind: 'revealed'; reason: 'attempts' | 'timeout' | 'manual' }
  | { kind: 'reset'; full: boolean }
  | { kind: 'ignored'; reason: 'locked' | 'no-hint' | 'not-active' };

export interface QuestionStepResult {
  state: QuestionState;
  output: QuestionOutput;
}

export interface QuestionScoring {
  attemptScores: number[];
  hintPenalty: number;
  maxAttempts: number;
  /** 第 1/2/3 次答对与揭示的 XP 系数；缺省取 [1, 0.7, 0.4, 0] */
  attemptFactors?: number[];
}

const DEFAULT_ATTEMPT_FACTORS = [1, 0.7, 0.4, 0];

/** 创建初始题目状态（未作答） */
export function createQuestionState(): QuestionState {
  return {
    phase: 'idle',
    attempt: 0,
    hintTier: 0,
    firstTryCorrect: null,
    firstSubmitMs: null,
    revealed: false,
    locked: false,
    scored: false,
  };
}

function isActivePhase(phase: QuestionPhase): boolean {
  return phase === 'idle' || phase === 'answering' || phase === 'wrong';
}

/** 计算实际允许的尝试次数：节点行为与全局上限取较小值，至少 1 次 */
function effectiveAttempts(behavior: QuizBehavior, scoring: QuestionScoring): number {
  const globalMax = scoring.maxAttempts > 0 ? scoring.maxAttempts : 3;
  const local = behavior.attempts > 0 ? behavior.attempts : globalMax;
  return Math.max(1, Math.min(local, globalMax));
}

/**
 * 纯函数：按事件推进状态机；非法 / 重入事件返回 ignored 且状态不变。
 * 状态对象不可变：所有分支返回新对象，不修改入参。
 */
export function stepQuestion(
  state: QuestionState,
  event: QuestionEvent,
  behavior: QuizBehavior,
  scoring: QuestionScoring,
): QuestionStepResult {
  switch (event.type) {
    case 'reset': {
      if (event.full) {
        return { state: createQuestionState(), output: { kind: 'reset', full: true } };
      }
      const next: QuestionState = {
        ...state,
        phase: 'answering',
        locked: false,
      };
      return { state: next, output: { kind: 'reset', full: false } };
    }
    case 'submit': {
      if (state.locked || !isActivePhase(state.phase)) {
        return { state, output: { kind: 'ignored', reason: 'locked' } };
      }
      const attemptNo = state.attempt + 1;
      const isFirst = state.attempt === 0;
      const firstTryCorrect = isFirst ? event.correct : state.firstTryCorrect;
      const firstSubmitMs = isFirst ? Math.max(0, event.atMs) : state.firstSubmitMs;
      const limit = effectiveAttempts(behavior, scoring);
      if (event.correct) {
        const scores = scoring.attemptScores.length > 0 ? scoring.attemptScores : [100];
        const factors = scoring.attemptFactors && scoring.attemptFactors.length > 0 ? scoring.attemptFactors : DEFAULT_ATTEMPT_FACTORS;
        const scoreIndex = Math.max(0, Math.min(scores.length - 1, attemptNo - 1));
        const factorIndex = Math.max(0, Math.min(factors.length - 1, attemptNo - 1));
        const next: QuestionState = {
          ...state,
          phase: 'correct',
          attempt: attemptNo,
          firstTryCorrect,
          firstSubmitMs,
          locked: true,
          scored: true,
        };
        return {
          state: next,
          output: {
            kind: 'correct',
            attempt: attemptNo,
            firstTry: isFirst,
            scoreFactor: scores[scoreIndex],
            xpFactor: factors[factorIndex],
          },
        };
      }
      // 答错：次数未用尽则进入 wrong 等待下一次尝试，用尽时按 revealAnswer 决定是否揭示
      if (attemptNo < limit) {
        const hints = behavior.hints ?? [];
        const hintsLeft = Math.max(0, hints.length - state.hintTier);
        const next: QuestionState = {
          ...state,
          phase: 'wrong',
          attempt: attemptNo,
          firstTryCorrect,
          firstSubmitMs,
        };
        return {
          state: next,
          output: {
            kind: 'wrong',
            attempt: attemptNo,
            attemptsLeft: Math.max(0, limit - attemptNo),
            hintTierAvailable: hintsLeft,
            nextHint: state.hintTier < hints.length ? hints[state.hintTier] : null,
          },
        };
      }
      if (behavior.revealAnswer !== false) {
        const next: QuestionState = {
          ...state,
          phase: 'revealed',
          attempt: attemptNo,
          firstTryCorrect,
          firstSubmitMs,
          revealed: true,
          locked: true,
          scored: true,
        };
        return { state: next, output: { kind: 'revealed', reason: 'attempts' } };
      }
      const hints = behavior.hints ?? [];
      const next: QuestionState = {
        ...state,
        phase: 'wrong',
        attempt: attemptNo,
        firstTryCorrect,
        firstSubmitMs,
      };
      return {
        state: next,
        output: {
          kind: 'wrong',
          attempt: attemptNo,
          attemptsLeft: 0,
          hintTierAvailable: Math.max(0, hints.length - state.hintTier),
          nextHint: state.hintTier < hints.length ? hints[state.hintTier] : null,
        },
      };
    }
    case 'hint': {
      if (state.locked || state.phase === 'correct' || state.phase === 'revealed') {
        return { state, output: { kind: 'ignored', reason: 'locked' } };
      }
      const hints = behavior.hints ?? [];
      if (state.hintTier >= hints.length) {
        return { state, output: { kind: 'ignored', reason: 'no-hint' } };
      }
      const tier = state.hintTier + 1;
      const next: QuestionState = { ...state, hintTier: tier };
      return { state: next, output: { kind: 'hint', tier, text: hints[tier - 1] } };
    }
    case 'retry': {
      if (behavior.allowRetry === false) {
        return { state, output: { kind: 'ignored', reason: 'not-active' } };
      }
      if (!isActivePhase(state.phase) && !(state.phase === 'correct' || state.phase === 'revealed')) {
        return { state, output: { kind: 'ignored', reason: 'not-active' } };
      }
      // 保留 attempt / firstTry 记录；已揭示过的题重做仍不计 XP
      const next: QuestionState = { ...state, phase: 'answering', locked: false };
      return { state: next, output: { kind: 'reset', full: false } };
    }
    case 'reveal': {
      if (state.locked || state.phase === 'correct' || state.phase === 'revealed') {
        return { state, output: { kind: 'ignored', reason: 'locked' } };
      }
      const next: QuestionState = {
        ...state,
        phase: 'revealed',
        revealed: true,
        locked: true,
        scored: true,
        firstTryCorrect: state.firstTryCorrect === null ? false : state.firstTryCorrect,
      };
      return { state: next, output: { kind: 'revealed', reason: 'manual' } };
    }
    case 'timeout': {
      if (state.locked || state.phase === 'correct' || state.phase === 'revealed') {
        return { state, output: { kind: 'ignored', reason: 'locked' } };
      }
      if (!(behavior.timeLimitSec > 0)) {
        return { state, output: { kind: 'ignored', reason: 'not-active' } };
      }
      const next: QuestionState = {
        ...state,
        phase: 'revealed',
        revealed: true,
        locked: true,
        scored: true,
        firstTryCorrect: state.firstTryCorrect === null ? false : state.firstTryCorrect,
      };
      return { state: next, output: { kind: 'revealed', reason: 'timeout' } };
    }
    default:
      return { state, output: { kind: 'ignored', reason: 'not-active' } };
  }
}

function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') return performance.now();
  return Date.now();
}

/** 运行时包装：视图持有一个实例，onOutput 回调上报给 GameSession / hooks.reportOutcome */
export class QuestionSession {
  private state: QuestionState = createQuestionState();
  private behavior: QuizBehavior;
  private scoring: QuestionScoring;
  private onOutput: (out: QuestionOutput) => void;
  private startedAt: number;

  constructor(behavior: QuizBehavior, scoring: QuestionScoring, onOutput: (out: QuestionOutput) => void) {
    this.behavior = behavior;
    this.scoring = scoring;
    this.onOutput = onOutput;
    this.startedAt = nowMs();
  }

  private elapsed(): number {
    return Math.max(0, nowMs() - this.startedAt);
  }

  private apply(event: QuestionEvent): QuestionOutput {
    const result = stepQuestion(this.state, event, this.behavior, this.scoring);
    this.state = result.state;
    try {
      this.onOutput(result.output);
    } catch {
      // 外部回调异常不影响状态机
    }
    return result.output;
  }

  /** 提交一次作答；答错后若开启 autoHintAfterWrong 且还有提示，额外自动推进一级提示 */
  submit(correct: boolean): QuestionOutput {
    const output = this.apply({ type: 'submit', correct, atMs: this.elapsed() });
    if (output.kind === 'wrong' && this.behavior.autoHintAfterWrong && output.nextHint) {
      this.apply({ type: 'hint', atMs: this.elapsed() });
    }
    return output;
  }

  /** 请求下一级提示 */
  requestHint(): QuestionOutput {
    return this.apply({ type: 'hint', atMs: this.elapsed() });
  }

  /** 不计分重试：回到 answering，attempt 不减少 */
  retry(): QuestionOutput {
    return this.apply({ type: 'retry', atMs: this.elapsed() });
  }

  /** 主动揭示答案 */
  reveal(): QuestionOutput {
    return this.apply({ type: 'reveal', atMs: this.elapsed() });
  }

  /** 限时耗尽 */
  timeout(): QuestionOutput {
    return this.apply({ type: 'timeout', atMs: this.elapsed() });
  }

  /** 重置：full = true 回到未作答初始态；false 仅回到 answering 重做 */
  reset(full: boolean): QuestionOutput {
    const output = this.apply({ type: 'reset', full });
    this.startedAt = nowMs();
    return output;
  }

  /** 返回当前状态快照（副本） */
  snapshot(): QuestionState {
    return { ...this.state };
  }

  /** 当前已揭示的提示级数 */
  get usedHints(): number {
    return this.state.hintTier;
  }
}
