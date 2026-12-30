/**
 * 判题视图公共控制层（QuestionController）：把四类判题节点（选择题、填空题、
 * 拖拽排序、连线配对）的统一判定逻辑封装为可复用控制器——解析答题行为默认值、
 * 驱动 QuestionSession 尝试 / 提示 / 揭示状态机、把输出映射为 OutcomeReport 上报
 * 游戏会话，并提供反馈文案、剩余次数、提示文本与限时倒计时供各视图渲染。
 * 本文件不依赖 Pixi，可在 Node 单元测试中直接引入纯函数。
 */

import { DEFAULT_QUIZ_BEHAVIOR } from '@/shared/defaults';
import { QuestionSession, type QuestionOutput, type QuestionState } from '@/shared/questionSession';
import type {
  OutcomeReport,
  QuestionNodeType,
  QuizBehavior,
  ScoringSettings,
} from '@/shared/types';
import type { RuntimeHooks } from './types';

/** 判题状态机所需的计分配置子集（来自 game.scoring，缺省时回退内置默认值） */
export type QuestionScoringConfig = Pick<ScoringSettings, 'attemptScores' | 'hintPenalty' | 'maxAttempts'>;

/** 未启用游戏化或缺少计分配置时的默认计分参数 */
export const DEFAULT_QUESTION_SCORING: QuestionScoringConfig = {
  attemptScores: [100, 70, 40],
  hintPenalty: 0,
  maxAttempts: 3,
};

/** 规范化判题行为：缺失或非法字段回退默认值，提示最多 3 条且每条去除首尾空白 */
export function resolveQuizBehavior(raw?: Partial<QuizBehavior> | null): QuizBehavior {
  const base = DEFAULT_QUIZ_BEHAVIOR;
  const src = raw ?? {};
  const hints: string[] = [];
  if (Array.isArray(src.hints)) {
    for (const item of src.hints) {
      if (hints.length >= 3) break;
      if (typeof item !== 'string') continue;
      const text = item.trim();
      if (text) hints.push(text);
    }
  }
  const behavior: QuizBehavior = {
    attempts:
      typeof src.attempts === 'number' && Number.isFinite(src.attempts)
        ? Math.max(1, Math.min(3, Math.round(src.attempts)))
        : base.attempts,
    hints,
    autoHintAfterWrong: src.autoHintAfterWrong ?? base.autoHintAfterWrong,
    revealAnswer: src.revealAnswer ?? base.revealAnswer,
    scoreWeight:
      typeof src.scoreWeight === 'number' && Number.isFinite(src.scoreWeight)
        ? Math.max(0.25, Math.min(2, src.scoreWeight))
        : base.scoreWeight,
    scored: src.scored ?? base.scored,
    timeLimitSec:
      typeof src.timeLimitSec === 'number' && Number.isFinite(src.timeLimitSec)
        ? Math.max(0, Math.min(600, Math.round(src.timeLimitSec)))
        : base.timeLimitSec,
    required: src.required ?? base.required,
    allowRetry: src.allowRetry ?? base.allowRetry,
  };
  if (typeof src.hintPenalty === 'number' && Number.isFinite(src.hintPenalty)) {
    behavior.hintPenalty = Math.max(0, Math.min(0.5, src.hintPenalty));
  }
  if (typeof src.correctText === 'string' && src.correctText.trim()) behavior.correctText = src.correctText.trim();
  if (typeof src.wrongText === 'string' && src.wrongText.trim()) behavior.wrongText = src.wrongText.trim();
  if (typeof src.explanation === 'string' && src.explanation.trim()) behavior.explanation = src.explanation.trim();
  // 反馈阶梯 / 思考窗 / 投票预测扩展字段：缺省不写出，保持旧序列化一致
  if (src.mode === 'predict' || src.mode === 'opinion') behavior.mode = src.mode;
  if (typeof src.thinkSec === 'number' && Number.isFinite(src.thinkSec) && src.thinkSec > 0) {
    const clampedThink = Math.max(0, Math.min(120, Math.round(src.thinkSec)));
    behavior.thinkSec = behavior.timeLimitSec > 0 ? Math.min(clampedThink, behavior.timeLimitSec) : clampedThink;
  }
  if (Array.isArray(src.hintKinds)) {
    const allowedKinds = ['orient', 'step', 'example'] as const;
    const kinds = src.hintKinds
      .filter((item): item is (typeof allowedKinds)[number] => (allowedKinds as readonly string[]).includes(item))
      .slice(0, 3);
    if (kinds.length > 0) behavior.hintKinds = kinds;
  }
  if (typeof src.hintCooldownMs === 'number' && Number.isFinite(src.hintCooldownMs) && src.hintCooldownMs > 0) {
    behavior.hintCooldownMs = Math.max(1, Math.min(30000, Math.round(src.hintCooldownMs)));
  }
  if (typeof src.reviewPageId === 'string' && src.reviewPageId.trim()) behavior.reviewPageId = src.reviewPageId.trim();
  if (typeof src.wrongCauseTag === 'string' && src.wrongCauseTag.trim()) behavior.wrongCauseTag = src.wrongCauseTag.trim();
  if (src.partialCredit === true) behavior.partialCredit = true;
  if (src.revealMode === 'afterSubmit' || src.revealMode === 'end') behavior.revealMode = src.revealMode;
  return behavior;
}

/** 合并全局计分配置与节点级提示扣分覆盖，得到状态机使用的计分配置 */
export function resolveQuestionScoring(
  behavior: QuizBehavior,
  global?: Partial<QuestionScoringConfig> | null,
): QuestionScoringConfig {
  const globalScores = Array.isArray(global?.attemptScores)
    ? global!.attemptScores.filter((value) => typeof value === 'number' && Number.isFinite(value))
    : [];
  const attemptScores = globalScores.length > 0 ? globalScores.slice() : [...DEFAULT_QUESTION_SCORING.attemptScores];
  const maxAttempts =
    typeof global?.maxAttempts === 'number' && Number.isFinite(global.maxAttempts) && global.maxAttempts > 0
      ? Math.max(1, Math.min(3, Math.round(global.maxAttempts)))
      : DEFAULT_QUESTION_SCORING.maxAttempts;
  const hintPenalty =
    behavior.hintPenalty ??
    (typeof global?.hintPenalty === 'number' && Number.isFinite(global.hintPenalty)
      ? Math.max(0, Math.min(0.5, global.hintPenalty))
      : DEFAULT_QUESTION_SCORING.hintPenalty);
  return { attemptScores, hintPenalty, maxAttempts };
}

/** 把状态机输出映射为上报游戏会话的 OutcomeReport；提示 / 重置 / 忽略输出返回 null */
export function buildOutcomeReport(params: {
  nodeId: string;
  pageId?: string;
  nodeType: QuestionNodeType;
  behavior: QuizBehavior;
  state: QuestionState;
  hintsUsed: number;
  output: QuestionOutput;
  /** 分量判定明细（仅 partialCredit 开启时写入） */
  parts?: boolean[];
  /** 分量得分比例 0..1（仅 partialCredit 开启时写入） */
  partialScore?: number;
}): OutcomeReport | null {
  const { output, behavior, state, hintsUsed } = params;
  const base = {
    nodeId: params.nodeId,
    pageId: params.pageId,
    nodeType: params.nodeType,
    hintsUsed,
    scoreWeight: behavior.scoreWeight,
    scored: behavior.scored,
  };
  // 反馈阶梯扩展字段：按需写入，缺省不写出以保持旧上报结构完全一致
  const extras: Partial<OutcomeReport> = {};
  if (behavior.hintKinds && hintsUsed > 0) {
    extras.hintKindsUsed = behavior.hintKinds.slice(0, hintsUsed);
  }
  const incompleteExtras: Partial<OutcomeReport> = { ...extras };
  if (behavior.wrongCauseTag) incompleteExtras.wrongCauseTag = behavior.wrongCauseTag;
  if (behavior.partialCredit && typeof params.partialScore === 'number') {
    incompleteExtras.partialScore = Math.max(0, Math.min(1, params.partialScore));
    if (params.parts) {
      incompleteExtras.parts = params.parts.map((correct, index) => ({ index, correct }));
    }
  }
  switch (output.kind) {
    case 'correct':
      return { ...base, correct: true, attempt: output.attempt, firstTry: output.firstTry, revealed: false, ...extras };
    case 'wrong':
      return {
        ...base,
        correct: false,
        attempt: output.attempt,
        firstTry: state.firstTryCorrect === true,
        revealed: false,
        ...incompleteExtras,
      };
    case 'revealed':
      return {
        ...base,
        correct: false,
        attempt: Math.max(1, state.attempt),
        firstTry: state.firstTryCorrect === true,
        revealed: true,
        ...incompleteExtras,
      };
    default:
      return null;
  }
}

/** 视图创建控制器时的配置项 */
export interface QuestionControllerOptions {
  nodeId: string;
  pageId?: string;
  nodeType: QuestionNodeType;
  /** 节点上的行为配置（可缺省，缺失字段按默认值补齐） */
  behavior?: Partial<QuizBehavior> | null;
  hooks: RuntimeHooks | null;
  /** 节点自带反馈文案（behavior 覆盖优先） */
  correctText?: string;
  wrongText?: string;
  explanation?: string;
  /** 节点未配置反馈文案时的默认正确提示 */
  defaultCorrectText?: string;
  /** 节点未配置反馈文案时的默认错误提示 */
  defaultWrongText?: string;
  /** 揭示时展示的正确答案文本（空串时显示「已揭示正确答案」） */
  answerText?: string;
  /** 状态变化回调（提交 / 提示 / 重试 / 超时后同步触发，供视图重绘） */
  onChange?: (output: QuestionOutput | null) => void;
}

/**
 * 判题视图控制器：封装 QuestionSession，负责输出上报与反馈文案计算。
 * 视图只需调用 submit / requestHint / retry / reset / tick 并在 onChange 中重绘。
 */
export class QuestionController {
  readonly nodeId: string;
  readonly pageId: string;
  readonly nodeType: QuestionNodeType;
  readonly behavior: QuizBehavior;
  readonly scoring: QuestionScoringConfig;
  /** 本题实际允许的作答次数（节点次数与全局上限取较小值） */
  readonly maxAttempts: number;

  private hooks: RuntimeHooks | null;
  private session: QuestionSession;
  private onChange?: (output: QuestionOutput | null) => void;
  private correctTextValue: string;
  private wrongTextValue: string;
  private explanationValue: string;
  private answerTextValue: string;
  private elapsedMs = 0;
  /** 思考窗已计时毫秒（thinkSec > 0 时生效：到点或点击「我准备好了」后解锁作答） */
  private thinkElapsedMs = 0;
  /** 思考窗是否已结束（进入页面 / 重置时复位，重试不重复触发） */
  private thinkDone = false;
  /** 提示按钮冷却总时长与剩余毫秒（手动请求提示后进入冷却；答错自动提示不受冷却限制；未配置节点不启用冷却） */
  private hintCooldownMs = 0;
  private hintCooldownRemainingMs = 0;
  /** 最近一次分量判定明细与得分比例（partialCredit 开启时随上报写入） */
  private lastParts: boolean[] | undefined;
  private lastPartialScore: number | undefined;
  /** 最近一次状态机输出（含自动提示产生的第二次输出） */
  private lastOutput: QuestionOutput | null = null;

  constructor(options: QuestionControllerOptions) {
    this.nodeId = options.nodeId;
    this.pageId = options.pageId ?? '';
    this.nodeType = options.nodeType;
    this.behavior = resolveQuizBehavior(options.behavior);
    this.hooks = options.hooks ?? null;
    this.scoring = resolveQuestionScoring(this.behavior, this.hooks?.getGameScoring?.() ?? null);
    this.hintCooldownMs =
      typeof this.behavior.hintCooldownMs === 'number' && this.behavior.hintCooldownMs > 0
        ? Math.min(30000, this.behavior.hintCooldownMs)
        : 0;
    const rawLimit = this.scoring.maxAttempts > 0 ? this.scoring.maxAttempts : 3;
    const local = this.behavior.attempts > 0 ? this.behavior.attempts : rawLimit;
    this.maxAttempts = Math.max(1, Math.min(local, rawLimit));
    this.onChange = options.onChange;
    this.correctTextValue = this.behavior.correctText ?? (options.correctText?.trim() || options.defaultCorrectText || '回答正确！');
    this.wrongTextValue = this.behavior.wrongText ?? (options.wrongText?.trim() || options.defaultWrongText || '回答错误，再试一次。');
    this.explanationValue = this.behavior.explanation ?? (options.explanation?.trim() || '');
    this.answerTextValue = options.answerText?.trim() ?? '';
    this.session = new QuestionSession(this.behavior, this.scoring, (output) => this.handleOutput(output));
  }

  /** 处理状态机输出：上报游戏会话（正确 / 错误 / 揭示走 reportOutcome，提示走 hintUsed） */
  private handleOutput(output: QuestionOutput): void {
    this.lastOutput = output;
    if (output.kind === 'hint') {
      try {
        this.hooks?.hintUsed?.(this.nodeId);
      } catch {
        // 上报异常不影响状态机与界面
      }
      return;
    }
    const report = buildOutcomeReport({
      nodeId: this.nodeId,
      pageId: this.pageId || undefined,
      nodeType: this.nodeType,
      behavior: this.behavior,
      state: this.state(),
      hintsUsed: this.session.usedHints,
      output,
      parts: this.lastParts,
      partialScore: this.lastPartialScore,
    });
    if (!report) return;
    try {
      this.hooks?.reportOutcome?.(report);
    } catch {
      // 上报异常不影响状态机与界面
    }
  }

  /** 通知视图状态已变化 */
  private notify(output: QuestionOutput | null): void {
    if (!this.onChange) return;
    try {
      this.onChange(output);
    } catch {
      // 视图回调异常不影响后续交互
    }
  }

  /** 返回当前状态快照（副本） */
  state(): QuestionState {
    return this.session.snapshot();
  }

  /** 当前已揭示的提示级数 */
  get usedHints(): number {
    return this.session.usedHints;
  }

  /** 提示总级数（0 表示未配置提示） */
  get hintTotal(): number {
    return this.behavior.hints.length;
  }

  /** 是否已锁定（答对或用尽次数揭示后不可继续提交） */
  isLocked(): boolean {
    return this.state().locked;
  }

  /** 剩余可作答次数 */
  attemptsLeft(): number {
    return Math.max(0, this.maxAttempts - this.state().attempt);
  }

  /** 是否还能请求下一级提示（未锁定、提示未用完且不在冷却中） */
  canHint(): boolean {
    const state = this.state();
    return this.hintCooldownRemainingMs <= 0 && !state.locked && state.hintTier < this.behavior.hints.length;
  }

  /** 提示按钮是否处于冷却中 */
  isHintCooling(): boolean {
    return this.hintCooldownRemainingMs > 0;
  }

  /** 提示冷却剩余毫秒 */
  hintCooldownLeftMs(): number {
    return Math.max(0, this.hintCooldownRemainingMs);
  }

  /** 提示冷却总时长（毫秒） */
  hintCooldownTotalMs(): number {
    return this.hintCooldownMs;
  }

  /** 提示冷却剩余比例 0..1（用于绘制冷却环） */
  hintCooldownFraction(): number {
    return this.hintCooldownMs > 0 ? Math.max(0, Math.min(1, this.hintCooldownRemainingMs / this.hintCooldownMs)) : 0;
  }

  /** 当前提示的分型标签（orient 思路 / step 步骤 / example 示例，缺省按级别映射） */
  hintKindLabel(tier?: number): string {
    const kinds = this.behavior.hintKinds ?? ['orient', 'step', 'example'];
    const index = Math.max(0, (tier ?? this.state().hintTier) - 1);
    const kind = kinds[Math.min(index, kinds.length - 1)] ?? 'orient';
    return kind === 'step' ? '步骤提示' : kind === 'example' ? '示例提示' : '思路提示';
  }

  /** 反馈第二层「为什么」：答对 / 揭示显示解析；答错优先显示所选干扰项的专属反馈，否则回退提示或解析 */
  whyMessage(optionFeedback?: string | null): string {
    const state = this.state();
    if (state.phase === 'correct') return this.explanationValue;
    if (state.phase === 'wrong') {
      if (optionFeedback && optionFeedback.trim()) return optionFeedback.trim();
      return this.hintMessage() ?? this.explanationValue;
    }
    if (state.phase === 'revealed') return this.explanationValue || this.revealMessage();
    return '';
  }

  /** 反馈第三层「下一步」：根据当前作答阶段给出一句可执行的行动建议 */
  nextStepMessage(): string {
    const state = this.state();
    switch (state.phase) {
      case 'correct':
        return '下一步：继续完成后面的题目或进入下一页';
      case 'wrong':
        return this.canHint() ? '下一步：再读一遍题干，或点击提示按钮' : '下一步：检查关键条件后重新作答';
      case 'revealed':
        return this.behavior.allowRetry !== false
          ? '下一步：对照解析记下关键点，可点击「再做一次」巩固'
          : '下一步：对照解析记下关键点';
      default:
        return '';
    }
  }

  /** 是否允许「再做一次」（不计分重试） */
  canRetry(): boolean {
    return this.behavior.allowRetry !== false;
  }

  /** 当前已揭示的最后一级提示文本；未揭示提示时返回 null */
  hintMessage(): string | null {
    const state = this.state();
    if (state.hintTier <= 0) return null;
    return this.behavior.hints[state.hintTier - 1] ?? null;
  }

  /** 正确反馈文案 */
  correctMessage(): string {
    return this.correctTextValue;
  }

  /** 错误反馈文案（不含剩余次数） */
  wrongMessage(): string {
    return this.wrongTextValue;
  }

  /** 解析文案（behavior.explanation 优先于节点自带解析） */
  explanationMessage(): string {
    return this.explanationValue;
  }

  /** 揭示状态下的答案提示文案 */
  revealMessage(): string {
    return this.answerTextValue ? `正确答案：${this.answerTextValue}` : '已揭示正确答案';
  }

  /** 剩余次数提示括号文案（次数为 0 时返回空串） */
  remainingClause(): string {
    const left = this.attemptsLeft();
    return left > 0 ? `（还剩 ${left} 次机会）` : '';
  }

  /** 提示按钮文案：显示已揭示级数与总级数 */
  hintButtonLabel(): string {
    if (this.hintTotal <= 0) return '';
    return `提示 ${Math.min(this.usedHints, this.hintTotal)}/${this.hintTotal}`;
  }

  /** 生成当前状态下的读屏反馈文本行（反馈、剩余次数、提示或解析） */
  feedbackLines(): string[] {
    const state = this.state();
    switch (state.phase) {
      case 'correct': {
        const lines = [this.correctMessage()];
        if (this.explanationValue) lines.push(this.explanationValue);
        return lines;
      }
      case 'revealed': {
        const lines = [this.revealMessage()];
        if (this.explanationValue) lines.push(this.explanationValue);
        return lines;
      }
      case 'wrong': {
        const left = this.attemptsLeft();
        const message = this.wrongMessage();
        // 原文案已带句末标点时不再追加逗号，避免出现「。，」连写
        const separator = /[。！？.!?]$/.test(message) ? '' : '，';
        const lines = [left > 0 ? `${message}${separator}还剩 ${left} 次机会` : message];
        const hint = this.hintMessage();
        if (hint) lines.push(`提示：${hint}`);
        return lines;
      }
      default: {
        const hint = this.hintMessage();
        return hint ? [`提示：${hint}`] : [];
      }
    }
  }

  /** 提交一次作答；onChange 会在输出上报后同步触发，返回本次提交输出 */
  submit(correct: boolean): QuestionOutput {
    this.lastParts = undefined;
    this.lastPartialScore = undefined;
    return this.submitDetailed(correct);
  }

  /**
   * 带分量判定的提交（填空 / 排序 / 连线）：parts 为逐项对错，partialScore 为 0..1 部分分；
   * 仅 behavior.partialCredit 开启时写入上报，首答正确语义仍要求首次提交全部正确。
   */
  submitDetailed(correct: boolean, parts?: boolean[], partialScore?: number): QuestionOutput {
    this.lastOutput = null;
    // 思考窗未结束时忽略提交（视图同时置灰选项，此处兜底防键盘/指针绕过）
    if (this.isThinking()) return { kind: 'ignored', reason: 'not-active' };
    this.lastParts = this.behavior.partialCredit && parts ? parts.slice() : undefined;
    this.lastPartialScore =
      this.behavior.partialCredit && typeof partialScore === 'number' && Number.isFinite(partialScore)
        ? Math.max(0, Math.min(1, partialScore))
        : undefined;
    const output = this.session.submit(correct);
    this.notify(this.lastOutput ?? output);
    return output;
  }

  /** 请求下一级提示；返回 hint / ignored 输出；手动请求成功后进入冷却 */
  requestHint(): QuestionOutput {
    this.lastOutput = null;
    if (this.isThinking()) return { kind: 'ignored', reason: 'not-active' };
    const before = this.session.usedHints;
    const output = this.session.requestHint();
    if (this.session.usedHints > before && !this.isThinking()) {
      this.hintCooldownRemainingMs = this.hintCooldownMs;
    }
    this.notify(this.lastOutput ?? output);
    return output;
  }

  /** 不计分重试（回到可作答状态，保留已用次数）；被禁止时返回 ignored */
  retry(): QuestionOutput {
    this.lastOutput = null;
    const output = this.session.retry();
    if (output.kind === 'reset') this.elapsedMs = 0;
    this.notify(this.lastOutput ?? output);
    return output;
  }

  /** 主动揭示答案 */
  reveal(): QuestionOutput {
    this.lastOutput = null;
    if (this.isThinking()) return { kind: 'ignored', reason: 'not-active' };
    const output = this.session.reveal();
    this.notify(this.lastOutput ?? output);
    return output;
  }

  /** 重置：full = true 回到初始未作答状态（进入页面 / 重新开始），不触发 onChange */
  reset(full: boolean): void {
    this.elapsedMs = 0;
    this.hintCooldownRemainingMs = 0;
    if (full) {
      // 进入页面 / 重新开始时思考窗重新开始；不计分重试保留已结束状态
      this.thinkElapsedMs = 0;
      this.thinkDone = false;
      this.lastParts = undefined;
      this.lastPartialScore = undefined;
    }
    this.session.reset(full);
  }

  /** 思考窗总时长（毫秒；0 = 未启用） */
  thinkMs(): number {
    const sec = this.behavior.thinkSec ?? 0;
    return sec > 0 ? Math.round(sec * 1000) : 0;
  }

  /** 是否处于思考窗中（题目出现后、解锁作答前） */
  isThinking(): boolean {
    if (this.thinkMs() <= 0 || this.thinkDone) return false;
    const state = this.state();
    return !state.locked && state.phase !== 'correct' && state.phase !== 'revealed';
  }

  /** 思考窗剩余毫秒 */
  thinkRemainingMs(): number {
    if (!this.isThinking()) return 0;
    return Math.max(0, this.thinkMs() - this.thinkElapsedMs);
  }

  /** 提前结束思考窗（「我准备好了」），通知视图解锁作答 */
  skipThink(): void {
    if (!this.isThinking()) return;
    this.thinkElapsedMs = this.thinkMs();
    this.thinkDone = true;
    this.notify(this.lastOutput);
  }

  /** 是否处于限时计时中（配置了限时且尚未锁定；思考窗期间不计时） */
  isTiming(): boolean {
    if (!(this.behavior.timeLimitSec > 0)) return false;
    if (this.isThinking()) return false;
    const state = this.state();
    return !state.locked && state.phase !== 'correct' && state.phase !== 'revealed';
  }

  /** 限时剩余毫秒（未配置限时返回 0） */
  remainingMs(): number {
    if (!(this.behavior.timeLimitSec > 0)) return 0;
    return Math.max(0, this.behavior.timeLimitSec * 1000 - this.elapsedMs);
  }

  /**
   * 每帧推进计时：先推进思考窗（到点自动解锁并通知视图），再推进限时倒计时，到点触发 timeout 揭示。
   * 返回 true 表示本次 tick 触发了超时揭示。
   */
  tick(dtMs: number): boolean {
    if (!(dtMs > 0)) return false;
    // 提示冷却倒计时：与思考窗 / 限时无关，始终推进
    if (this.hintCooldownRemainingMs > 0) {
      this.hintCooldownRemainingMs = Math.max(0, this.hintCooldownRemainingMs - dtMs);
    }
    if (this.isThinking()) {
      this.thinkElapsedMs = Math.min(this.thinkMs(), this.thinkElapsedMs + dtMs);
      if (this.thinkElapsedMs >= this.thinkMs()) {
        this.thinkDone = true;
        // 思考窗结束：通知视图重建（解锁选项、隐藏环形倒计时）
        this.notify(this.lastOutput);
      }
      return false;
    }
    if (!this.isTiming()) return false;
    const limitMs = this.behavior.timeLimitSec * 1000;
    this.elapsedMs = Math.min(limitMs, this.elapsedMs + dtMs);
    if (this.elapsedMs < limitMs) return false;
    this.lastOutput = null;
    const output = this.session.timeout();
    this.notify(this.lastOutput ?? output);
    return output.kind === 'revealed';
  }
}

/** 创建判题控制器（工厂函数，各视图统一通过它构造 QuestionController） */
export function createQuestionController(options: QuestionControllerOptions): QuestionController {
  return new QuestionController(options);
}
