/**
 * 游戏会话状态：把判题结果（OutcomeReport）累计为得分、连击、经验、等级、星级、
 * 徽章与学习路径进度，并以队列化事件派发给 HUD、反馈层、结算与页面钩子。
 * 数据流唯一权威：视图 → reportOutcome → submitOutcome → dispatch(GameEvent) → 订阅者。
 */

import { DEFAULT_QUIZ_BEHAVIOR } from '@/shared/defaults';
import {
  advanceCombo,
  attemptScoreFactor,
  clampComboXp,
  comboMilestoneXp,
  evaluateBadges,
  levelForXp,
  perQuestionXp,
  questionPoints,
  starRating,
  xpForAttempt,
  type BadgeStats,
} from '@/shared/gameRules';
import type {
  BadgeDefinition,
  GameSettings,
  Id,
  Page,
  Project,
  QuestionNodeType,
  QuizBehavior,
  ResultsActId,
  SceneNode,
  TransitionType,
} from '@/shared/types';
import type { OutcomeReport } from '@/shared/types';

export interface QuestionRecord {
  nodeId: Id;
  pageId: Id;
  nodeType: QuestionNodeType;
  attempts: number;
  /** 最好的一次尝试序号（最小 attempt） */
  bestAttempt: number;
  firstTryCorrect: boolean;
  hintsUsed: number;
  completed: boolean;
  revealed: boolean;
  score: number;
  xp: number;
  /** 最佳得分系数 0..1 */
  bestScoreFactor: number;
}

export interface GameSnapshot {
  score: number;
  combo: number;
  peakCombo: number;
  xp: number;
  level: number;
  /** 当前等级进度 0..1（只读变量 game.levelProgress 为其 ×100 取整） */
  levelProgress: number;
  requiredTotal: number;
  requiredCompleted: number;
  firstTryCorrect: number;
  /** 首次正确率 0..1（firstTryCorrect ÷ requiredTotal） */
  firstTryAccuracy: number;
  hintsUsed: number;
  retryRecovered: number;
  stars: 0 | 1 | 2 | 3;
  badges: Id[];
  pathDone: Id[];
  pathTotal: number;
  elapsedMs: number;
  perNode: Record<Id, QuestionRecord>;
  wrongNodeIds: Id[];
}

export interface SessionSummary extends GameSnapshot {
  startedAt: number;
  endedAt: number;
  totalQuestions: number;
}

/** 游戏事件（全部为普通可序列化对象，见设计文档 §6.5.1） */
export type GameEvent =
  | { type: 'pageEnter'; pageIndex: number; pageId: Id }
  | { type: 'pageLeave'; pageIndex: number; pageId: Id }
  | { type: 'questionAttempt'; nodeId: Id; pageId: Id; nodeType: QuestionNodeType; correct: boolean; attempt: number; firstTry: boolean; elapsedMs: number }
  | { type: 'questionCorrect'; nodeId: Id; pageId: Id; attempt: number; firstTry: boolean; points: number; xp: number; combo: number }
  | { type: 'questionWrong'; nodeId: Id; pageId: Id; attempt: number; attemptsLeft: number; hintTier: number; hintText: string | null }
  | { type: 'questionHint'; nodeId: Id; tier: number; text: string }
  | { type: 'questionReveal'; nodeId: Id; pageId: Id; answer: string; explanation: string }
  | { type: 'comboMilestone'; combo: number; tierIndex: number; multiplier: number; xpBonus: number }
  | { type: 'levelUp'; from: number; to: number; level: number; xp: number }
  | { type: 'badgeEarned'; badgeId: Id; name: string }
  | { type: 'pathNodeComplete'; nodeId: Id; index: number; total: number }
  | { type: 'starEarned'; stars: 0 | 1 | 2 | 3 }
  | { type: 'buttonPress'; nodeId: Id; pageId: Id }
  | { type: 'reveal'; nodeId: Id }
  | { type: 'timerTick'; nodeId: Id; remainingMs: number }
  | { type: 'timerEnd'; nodeId: Id }
  | { type: 'transitionStart'; from: number; to: number; transitionType: TransitionType }
  | { type: 'transitionEnd'; to: number }
  | { type: 'chapter'; pageId: Id; index: string; title: string }
  | { type: 'guideSay'; stepId: Id; text: string }
  | { type: 'resultsOpen'; summary: SessionSummary }
  | { type: 'resultsSkip'; act: ResultsActId }
  | { type: 'sessionEnd'; summary: SessionSummary };

/** 供 player 构造 hooks.getVariables 时追加的只读变量名（§6.5.2 完整表） */
export const GAME_READONLY_KEYS: string[] = [
  'game.score',
  'game.combo',
  'game.peakCombo',
  'game.xp',
  'game.level',
  'game.levelProgress',
  'game.accuracy',
  'game.answered',
  'game.required',
  'game.hintsUsed',
  'game.stars',
  'game.pathDone',
  'game.pathTotal',
  'game.badges',
  'game.elapsed',
  'game.lastCorrect',
];

const QUESTION_TYPES: QuestionNodeType[] = ['quizChoice', 'fillBlank', 'sortable', 'matching'];

interface QuestionMeta {
  nodeId: Id;
  pageId: Id;
  nodeType: QuestionNodeType;
  behavior: QuizBehavior;
  scored: boolean;
  required: boolean;
  /** 正确答案文本（揭示时播报 / 错题回顾展示） */
  answer: string;
  explanation: string;
  /** 错题回顾里显示的简短题目标题 */
  title: string;
}

function isQuestionType(type: string): type is QuestionNodeType {
  return (QUESTION_TYPES as string[]).includes(type);
}

/** 递归收集页面上全部节点（分组展开） */
function flattenSceneNodes(nodes: SceneNode[]): SceneNode[] {
  const result: SceneNode[] = [];
  const visit = (list: SceneNode[]): void => {
    for (const node of list) {
      result.push(node);
      if (node.type === 'group') visit(node.children);
    }
  };
  visit(nodes);
  return result;
}

/** 由节点配置推导正确答案与题目标题（供揭示播报与错题回顾使用） */
export function describeQuestion(node: SceneNode): { answer: string; title: string; explanation: string } {
  switch (node.type) {
    case 'quizChoice': {
      const answer = node.options
        .filter((option) => option.correct)
        .map((option) => option.text.trim())
        .filter(Boolean)
        .join('、');
      return { answer: answer || '（未设置正确选项）', title: node.question?.trim() || node.name || '选择题', explanation: node.explanation?.trim() || '' };
    }
    case 'fillBlank': {
      const answer = node.blanks
        .map((blank, index) => `第 ${index + 1} 空：${(blank.answers ?? []).join(' / ')}`)
        .join('；');
      return { answer: answer || '（未设置答案）', title: node.question?.trim() || node.name || '填空题', explanation: node.explanation?.trim() || '' };
    }
    case 'sortable': {
      const order = node.correctOrder && node.correctOrder.length > 0 ? node.correctOrder : node.items.map((item) => item.id);
      const textById = new Map(node.items.map((item) => [item.id, item.text]));
      const answer = order.map((id) => textById.get(id) ?? '').filter(Boolean).join(' → ');
      return { answer: answer || '（未设置正确顺序）', title: node.prompt?.trim() || node.name || '拖拽排序', explanation: node.explanation?.trim() || '' };
    }
    case 'matching': {
      const answer = node.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('；');
      return { answer: answer || '（未设置配对）', title: node.prompt?.trim() || node.name || '连线配对', explanation: node.explanation?.trim() || '' };
    }
    default:
      return { answer: '', title: '', explanation: '' };
  }
}

/**
 * 游戏会话：维护本课全部游戏化状态。
 * 事件通过内部队列派发（防重入，单次 drain 最多 64 个事件），订阅者按注册顺序收到通知。
 */
export class GameSession {
  private project: Project;
  private settings: GameSettings;
  private now: () => number;
  private startedAt: number;

  private score = 0;
  private combo = 0;
  private peakCombo = 0;
  private baseXp = 0;
  private comboXpRaw = 0;
  private completionAwarded = false;
  private longestFirstTryStreak = 0;
  private currentFirstTryStreak = 0;
  private retryRecovered = 0;
  private retryRecoveredNodes = new Set<string>();
  private lastCorrect = false;
  private previousStars: 0 | 1 | 2 | 3 = 0;
  private perNode: Record<Id, QuestionRecord> = {};
  private badgesEarned: string[] = [];
  private pathDone: string[] = [];
  private currentPage: { index: number; page: Page } | null = null;

  private meta = new Map<string, QuestionMeta>();
  private scorableCount = 0;
  private requiredTotal = 0;
  private pathTotal = 0;

  private listeners: ((event: GameEvent, snapshot: GameSnapshot) => void)[] = [];
  private queue: GameEvent[] = [];
  private draining = false;
  private capture: GameEvent[] | null = null;
  private droppedWarned = false;
  private snapshotCache: GameSnapshot | null = null;
  private disposed = false;

  constructor(project: Project, settings: GameSettings, now?: () => number) {
    this.project = project;
    this.settings = settings;
    this.now = now ?? (() => Date.now());
    this.startedAt = this.now();
    this.pathTotal = settings.learningPath.enabled ? settings.learningPath.nodes.length : 0;
    // 预先扫描全部页面：统计可判分节点、必答节点与节点元信息
    for (const page of project.pages) {
      for (const node of flattenSceneNodes(page.nodes ?? [])) {
        if (!isQuestionType(node.type)) continue;
        // isQuestionType 只按类型字符串过滤，此处显式收窄后读取答题行为
        const rawBehavior = (node as SceneNode & { behavior?: Partial<QuizBehavior> }).behavior;
        const behavior: QuizBehavior = rawBehavior
          ? { ...DEFAULT_QUIZ_BEHAVIOR, ...rawBehavior, hints: [...(rawBehavior.hints ?? DEFAULT_QUIZ_BEHAVIOR.hints)] }
          : { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] };
        const scored = behavior.scored !== false;
        const required = scored && (behavior.required ?? settings.scoring.defaultRequired);
        const described = describeQuestion(node);
        this.meta.set(node.id, {
          nodeId: node.id,
          pageId: page.id,
          nodeType: node.type,
          behavior,
          scored,
          required,
          answer: described.answer,
          title: described.title,
          explanation: behavior.explanation?.trim() || described.explanation,
        });
        if (scored) this.scorableCount += 1;
        if (required) this.requiredTotal += 1;
      }
    }
  }

  /** 订阅 GameEvent；返回取消订阅函数。顺序即注册顺序：HUD → 反馈 → 引导 → 结算 → 外部 */
  subscribe(listener: (event: GameEvent, snapshot: GameSnapshot) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index >= 0) this.listeners.splice(index, 1);
    };
  }

  /**
   * 派发事件：队列化并防重入，单次 drain 最多 64 个事件；监听器异常逐个隔离。
   */
  dispatch(event: GameEvent): void {
    if (this.disposed) return;
    if (this.capture) this.capture.push(event);
    if (this.draining) {
      if (this.queue.length < 64) this.queue.push(event);
      else if (!this.droppedWarned) {
        this.droppedWarned = true;
        // 防止模板钩子自激导致无限事件链
        console.warn('[pixi-lowcode] 游戏事件队列超出上限，已丢弃多余事件');
      }
      return;
    }
    this.queue.push(event);
    this.draining = true;
    let processed = 0;
    try {
      while (this.queue.length > 0) {
        if (processed >= 64) {
          if (!this.droppedWarned) {
            this.droppedWarned = true;
            console.warn('[pixi-lowcode] 游戏事件队列超出单轮上限，已丢弃多余事件');
          }
          this.queue.length = 0;
          break;
        }
        const next = this.queue.shift()!;
        processed += 1;
        const snap = this.snapshot();
        for (const listener of [...this.listeners]) {
          try {
            listener(next, snap);
          } catch {
            // 单个订阅者异常不影响其它订阅者
          }
        }
      }
    } finally {
      this.draining = false;
    }
  }

  private invalidate(): void {
    this.snapshotCache = null;
  }

  /** 外部（视图）上报一次判题结果；返回本次派发的事件列表 */
  submitOutcome(input: OutcomeReport & { pageId?: Id; nodeType?: QuestionNodeType }): GameEvent[] {
    const captured: GameEvent[] = [];
    if (this.disposed) return captured;
    const nodeId = input.nodeId;
    let meta = this.meta.get(nodeId);
    if (!meta) {
      // 未在初始化时扫描到的节点（例如运行时新增）：按上报信息补建元信息
      const nodeType = input.nodeType ?? 'quizChoice';
      const behavior: QuizBehavior = { ...DEFAULT_QUIZ_BEHAVIOR, hints: [] };
      meta = {
        nodeId,
        pageId: input.pageId ?? this.currentPage?.page.id ?? '',
        nodeType,
        behavior,
        scored: input.scored ?? behavior.scored,
        required: behavior.required,
        answer: '',
        title: '',
        explanation: '',
      };
      this.meta.set(nodeId, meta);
    }
    const behavior = meta.behavior;
    const pageId = input.pageId ?? this.currentPage?.page.id ?? meta.pageId;
    const nodeType = input.nodeType ?? meta.nodeType;
    const scored = input.scored ?? meta.scored;
    const firstTry = !!input.firstTry;
    const correct = !!input.correct;
    const revealed = !!input.revealed;
    const attempt = Math.max(0, Math.round(input.attempt));
    const elapsedMs = this.elapsedMs();

    const run = (events: GameEvent[]): GameEvent[] => {
      const previous = this.capture;
      this.capture = captured;
      try {
        for (const evt of events) this.dispatch(evt);
      } finally {
        this.capture = previous;
      }
      return captured;
    };

    // 1) 尝试事件（每次上报都发出，供统计与钩子使用）
    run([
      { type: 'questionAttempt', nodeId, pageId, nodeType, correct, attempt, firstTry, elapsedMs },
    ]);

    const record = this.perNode[nodeId];
    // 2) 不计分题目：只产生反馈事件，不进入必答统计与总分
    if (!scored) {
      if (correct) {
        run([{ type: 'questionCorrect', nodeId, pageId, attempt, firstTry, points: 0, xp: 0, combo: this.combo }]);
      } else if (revealed) {
        run([{ type: 'questionReveal', nodeId, pageId, answer: meta.answer, explanation: meta.explanation }]);
      } else {
        const hints = behavior.hints ?? [];
        const hintTier = Math.min(hints.length, Math.max(0, input.hintsUsed ?? 0));
        const left = Math.max(0, this.effectiveAttempts(behavior) - attempt);
        run([{ type: 'questionWrong', nodeId, pageId, attempt, attemptsLeft: left, hintTier, hintText: hints[hintTier] ?? null }]);
      }
      return captured;
    }

    // 3) 提示次数同步（视图直接上报 hintsUsed 时补齐会话累计）
    const syncHints = (): void => {
      const hints = behavior.hints ?? [];
      const limit = hints.length > 0 ? hints.length : 3;
      const reported = Math.min(limit, Math.max(0, Math.round(input.hintsUsed ?? 0)));
      const rec = this.perNode[nodeId];
      if (!rec || reported <= rec.hintsUsed) return;
      const diff = reported - rec.hintsUsed;
      rec.hintsUsed = reported;
      for (let i = 0; i < diff; i += 1) {
        const tier = reported - diff + i + 1;
        run([{ type: 'questionHint', nodeId, tier, text: hints[tier - 1] ?? '' }]);
      }
    };

    // 4) 已完成题目的重做：不再加分 / 加 XP / 改首答
    if (record && record.completed) {
      if (correct) {
        record.attempts = Math.max(record.attempts, attempt);
        run([{ type: 'questionCorrect', nodeId, pageId, attempt, firstTry, points: 0, xp: 0, combo: this.combo }]);
      } else if (revealed) {
        run([{ type: 'questionReveal', nodeId, pageId, answer: meta.answer, explanation: meta.explanation }]);
      } else {
        const hints = behavior.hints ?? [];
        const hintTier = record.hintsUsed;
        run([
          { type: 'questionWrong', nodeId, pageId, attempt, attemptsLeft: 0, hintTier, hintText: hints[hintTier] ?? null },
        ]);
      }
      return captured;
    }

    if (correct) {
      const hintUsed = Math.min(behavior.hints?.length ? behavior.hints.length : 3, Math.max(0, Math.round(input.hintsUsed ?? 0)));
      const prevXp = this.xpTotal();
      const prevLevel = levelForXp(prevXp, this.settings.xp).level;
      const comboResult = advanceCombo(this.combo, true, this.settings.combo);
      this.combo = comboResult.combo;
      this.peakCombo = Math.max(this.peakCombo, this.combo);

      const weight = input.scoreWeight ?? behavior.scoreWeight ?? this.settings.scoring.defaultWeight;
      const points = questionPoints({
        attempt: Math.max(1, attempt),
        hintsUsed: hintUsed,
        comboMult: comboResult.multiplier,
        scoreWeight: weight,
        scoring: this.settings.scoring,
        behaviorHintPenalty: behavior.hintPenalty,
      });
      this.score += points;

      const perQ = perQuestionXp(this.scorableCount, this.settings.xp);
      const xpGain = xpForAttempt({
        attempt: Math.max(1, attempt),
        revealed: false,
        alreadyCompleted: false,
        perQuestionXp: perQ,
        xp: this.settings.xp,
      });
      this.baseXp += xpGain;

      let bonusXp = 0;
      if (comboResult.milestone !== null) {
        bonusXp = comboMilestoneXp(comboResult.milestone, this.settings.combo);
        this.comboXpRaw += bonusXp;
      }
      const firstTryStreak = firstTry ? this.currentFirstTryStreak + 1 : 0;
      this.currentFirstTryStreak = firstTryStreak;
      this.longestFirstTryStreak = Math.max(this.longestFirstTryStreak, firstTryStreak);
      if (!firstTry && attempt > 1 && !this.retryRecoveredNodes.has(nodeId)) {
        this.retryRecoveredNodes.add(nodeId);
        this.retryRecovered += 1;
      }
      this.lastCorrect = true;

      const rec: QuestionRecord = {
        nodeId,
        pageId,
        nodeType,
        attempts: Math.max(1, attempt),
        bestAttempt: Math.max(1, attempt),
        firstTryCorrect: firstTry,
        hintsUsed: hintUsed,
        completed: true,
        revealed: false,
        score: points,
        xp: xpGain,
        bestScoreFactor: Math.max(0, Math.min(1, attemptScoreFactor(Math.max(1, attempt), this.settings.scoring) / 100)),
      };
      this.perNode[nodeId] = rec;
      this.invalidate();

      const events: GameEvent[] = [
        { type: 'questionCorrect', nodeId, pageId, attempt: Math.max(1, attempt), firstTry, points, xp: xpGain, combo: this.combo },
      ];
      if (comboResult.milestone !== null) {
        const tierIndex = Math.max(0, this.settings.combo.tiers.findIndex((tier) => tier.threshold <= comboResult.milestone!) );
        events.push({
          type: 'comboMilestone',
          combo: this.combo,
          tierIndex,
          multiplier: comboResult.multiplier,
          xpBonus: bonusXp,
        });
      }
      // 完成整课的一次性收尾奖励（默认 0，仍受连击 XP 上限约束）
      const allRequiredDone = this.requiredTotal > 0 && this.requiredCompleted() >= this.requiredTotal;
      if (allRequiredDone && !this.completionAwarded && this.settings.xp.completionBonus > 0) {
        this.completionAwarded = true;
        this.baseXp += this.settings.xp.completionBonus;
      }
      const newXp = this.xpTotal();
      const newLevel = levelForXp(newXp, this.settings.xp).level;
      if (newLevel > prevLevel) {
        events.push({ type: 'levelUp', from: prevLevel, to: newLevel, level: newLevel, xp: newXp });
      }
      this.appendStarAndBadgeEvents(events);
      this.appendPathEvents(events, pageId);
      run(events);
      return captured;
    }

    if (revealed) {
      // 用尽次数 / 超时 / 主动揭示：记完成但不计分不计 XP
      syncHints();
      const comboResult = advanceCombo(this.combo, false, this.settings.combo);
      this.combo = comboResult.combo;
      this.currentFirstTryStreak = 0;
      this.lastCorrect = false;
      const hintUsed = Math.min(behavior.hints?.length ? behavior.hints.length : 3, Math.max(0, Math.round(input.hintsUsed ?? 0)));
      this.perNode[nodeId] = {
        nodeId,
        pageId,
        nodeType,
        attempts: Math.max(1, attempt),
        bestAttempt: Math.max(1, attempt),
        firstTryCorrect: false,
        hintsUsed: hintUsed,
        completed: true,
        revealed: true,
        score: 0,
        xp: 0,
        bestScoreFactor: 0,
      };
      this.invalidate();
      const events: GameEvent[] = [{ type: 'questionReveal', nodeId, pageId, answer: meta.answer, explanation: meta.explanation }];
      const allRequiredDone = this.requiredTotal > 0 && this.requiredCompleted() >= this.requiredTotal;
      if (allRequiredDone && !this.completionAwarded && this.settings.xp.completionBonus > 0) {
        this.completionAwarded = true;
        this.baseXp += this.settings.xp.completionBonus;
      }
      this.appendStarAndBadgeEvents(events);
      this.appendPathEvents(events, pageId);
      run(events);
      return captured;
    }

    // 答错（还有剩余次数）
    syncHints();
    const comboResult = advanceCombo(this.combo, false, this.settings.combo);
    this.combo = comboResult.combo;
    this.lastCorrect = false;
    const previous = this.perNode[nodeId];
    const hintUsed = Math.min(behavior.hints?.length ? behavior.hints.length : 3, Math.max(0, Math.round(input.hintsUsed ?? 0)));
    this.perNode[nodeId] = {
      nodeId,
      pageId,
      nodeType,
      attempts: Math.max(1, attempt),
      bestAttempt: previous ? previous.bestAttempt : Math.max(1, attempt),
      firstTryCorrect: false,
      hintsUsed: hintUsed,
      completed: false,
      revealed: false,
      score: previous?.score ?? 0,
      xp: previous?.xp ?? 0,
      bestScoreFactor: previous?.bestScoreFactor ?? 0,
    };
    this.invalidate();
    const hints = behavior.hints ?? [];
    const hintTier = hintUsed;
    const attemptsLeft = Math.max(0, this.effectiveAttempts(behavior) - Math.max(1, attempt));
    const events: GameEvent[] = [
      { type: 'questionWrong', nodeId, pageId, attempt: Math.max(1, attempt), attemptsLeft, hintTier, hintText: hints[hintTier] ?? null },
    ];
    this.appendStarAndBadgeEvents(events);
    run(events);
    return captured;
  }

  /** 提示已揭示：累计提示次数并派发 questionHint（同一节点最多 3 级或节点提示条数） */
  hintUsed(nodeId: Id): void {
    if (this.disposed) return;
    const meta = this.meta.get(nodeId);
    const hints = meta?.behavior.hints ?? [];
    const limit = hints.length > 0 ? hints.length : 3;
    const rec = this.perNode[nodeId];
    const currentTier = rec?.hintsUsed ?? 0;
    if (currentTier >= limit) return;
    const tier = currentTier + 1;
    const text = hints[tier - 1] ?? '';
    if (rec) rec.hintsUsed = tier;
    else if (meta) {
      this.perNode[nodeId] = {
        nodeId,
        pageId: meta.pageId,
        nodeType: meta.nodeType,
        attempts: 0,
        bestAttempt: 0,
        firstTryCorrect: false,
        hintsUsed: tier,
        completed: false,
        revealed: false,
        score: 0,
        xp: 0,
        bestScoreFactor: 0,
      };
    }
    this.invalidate();
    this.dispatch({ type: 'questionHint', nodeId, tier, text });
  }

  /** 进入页面：派发 pageEnter，并检查该页学习路径节点是否达成 */
  onPageEnter(pageIndex: number, page: Page): void {
    if (this.disposed) return;
    this.currentPage = { index: pageIndex, page };
    this.invalidate();
    const events: GameEvent[] = [{ type: 'pageEnter', pageIndex, pageId: page.id }];
    this.appendPathEvents(events, page.id);
    this.dispatchAll(events);
  }

  /** 离开页面：派发 pageLeave；未开启跨页保留时清零连击 */
  onPageLeave(pageIndex: number, page: Page): void {
    if (this.disposed) return;
    if (!this.settings.combo.carryAcrossPages) this.combo = 0;
    this.invalidate();
    this.dispatch({ type: 'pageLeave', pageIndex, pageId: page.id });
  }

  /** 只读游戏变量（完整表见设计文档 §6.5.2）；未知名称返回 undefined */
  readonlyValue(name: string): string | undefined {
    const snap = this.snapshot();
    switch (name) {
      case 'game.score':
        return String(snap.score);
      case 'game.combo':
        return String(snap.combo);
      case 'game.peakCombo':
        return String(snap.peakCombo);
      case 'game.xp':
        return String(snap.xp);
      case 'game.level':
        return String(snap.level);
      case 'game.levelProgress':
        return String(Math.round(snap.levelProgress * 100));
      case 'game.accuracy':
        return String(Math.round(snap.firstTryAccuracy * 100));
      case 'game.answered':
        return String(snap.requiredCompleted);
      case 'game.required':
        return String(snap.requiredTotal);
      case 'game.hintsUsed':
        return String(snap.hintsUsed);
      case 'game.stars':
        return String(snap.stars);
      case 'game.pathDone':
        return String(snap.pathDone.length);
      case 'game.pathTotal':
        return String(snap.pathTotal);
      case 'game.badges':
        return snap.badges.join(',');
      case 'game.elapsed':
        return String(Math.floor(snap.elapsedMs / 1000));
      case 'game.lastCorrect':
        return this.lastCorrect ? '1' : '0';
      default:
        return undefined;
    }
  }

  /** 当前快照（缓存至下一次状态变化） */
  snapshot(): GameSnapshot {
    if (this.snapshotCache) return this.snapshotCache;
    const perNode: Record<Id, QuestionRecord> = {};
    const wrongNodeIds: string[] = [];
    let requiredCompleted = 0;
    let firstTryCorrect = 0;
    let hintsUsed = 0;
    for (const [nodeId, rec] of Object.entries(this.perNode)) {
      perNode[nodeId] = { ...rec };
      hintsUsed += rec.hintsUsed;
      const meta = this.meta.get(nodeId);
      if (rec.completed) {
        if (meta?.required ?? true) {
          requiredCompleted += 1;
          if (rec.firstTryCorrect) firstTryCorrect += 1;
        }
        if (!rec.firstTryCorrect) wrongNodeIds.push(nodeId);
      }
    }
    const xpTotal = this.xpTotal();
    const levelInfo = levelForXp(xpTotal, this.settings.xp);
    const starResult = starRating(
      {
        requiredTotal: this.requiredTotal,
        requiredCompleted,
        firstTryCorrect,
        hintsUsed,
      },
      this.settings.stars,
    );
    const snap: GameSnapshot = {
      score: this.score,
      combo: this.combo,
      peakCombo: this.peakCombo,
      xp: xpTotal,
      level: levelInfo.level,
      levelProgress: levelInfo.progress,
      requiredTotal: this.requiredTotal,
      requiredCompleted,
      firstTryCorrect,
      firstTryAccuracy: starResult.accuracy,
      hintsUsed,
      retryRecovered: this.retryRecovered,
      stars: starResult.stars,
      badges: [...this.badgesEarned],
      pathDone: [...this.pathDone],
      pathTotal: this.pathTotal,
      elapsedMs: this.elapsedMs(),
      perNode,
      wrongNodeIds,
    };
    this.snapshotCache = snap;
    return snap;
  }

  /** 结算摘要：快照 + 起止时间与题目总数 */
  summary(): SessionSummary {
    const snap = this.snapshot();
    return { ...snap, startedAt: this.startedAt, endedAt: this.now(), totalQuestions: this.scorableCount };
  }

  /**
   * 重置：'all'（重新开始）清空全部状态与起算时间；{ pageId }（重播当前页）只清该页题目记录，不清 XP 与总分。
   */
  reset(scope: 'all' | { pageId: Id }): void {
    if (this.disposed) return;
    if (scope === 'all') {
      this.score = 0;
      this.combo = 0;
      this.peakCombo = 0;
      this.baseXp = 0;
      this.comboXpRaw = 0;
      this.completionAwarded = false;
      this.longestFirstTryStreak = 0;
      this.currentFirstTryStreak = 0;
      this.retryRecovered = 0;
      this.retryRecoveredNodes.clear();
      this.lastCorrect = false;
      this.previousStars = 0;
      this.perNode = {};
      this.badgesEarned = [];
      this.pathDone = [];
      this.startedAt = this.now();
      this.invalidate();
      return;
    }
    const pageId = scope.pageId;
    for (const [nodeId, rec] of Object.entries(this.perNode)) {
      if (rec.pageId === pageId || this.meta.get(nodeId)?.pageId === pageId) delete this.perNode[nodeId];
    }
    this.pathDone = this.pathDone.filter((id) => {
      const node = this.settings.learningPath.nodes.find((item) => item.id === id);
      return !node || node.pageId !== pageId;
    });
    this.currentFirstTryStreak = 0;
    this.invalidate();
  }

  dispose(): void {
    this.disposed = true;
    this.listeners = [];
    this.queue = [];
    this.capture = null;
  }

  // ---------------- 内部计算 ----------------

  private elapsedMs(): number {
    return Math.max(0, this.now() - this.startedAt);
  }

  private effectiveAttempts(behavior: QuizBehavior): number {
    const globalMax = this.settings.scoring.maxAttempts > 0 ? this.settings.scoring.maxAttempts : 3;
    const local = behavior.attempts > 0 ? behavior.attempts : globalMax;
    return Math.max(1, Math.min(local, globalMax));
  }

  private xpTotal(): number {
    const comboXp = clampComboXp(this.baseXp, this.comboXpRaw, this.settings.combo);
    return Math.max(0, this.baseXp + comboXp);
  }

  private requiredCompleted(): number {
    let count = 0;
    for (const rec of Object.values(this.perNode)) {
      if (!rec.completed) continue;
      const meta = this.meta.get(rec.nodeId);
      if (meta?.required ?? true) count += 1;
    }
    return count;
  }

  private dispatchAll(events: GameEvent[]): void {
    for (const evt of events) this.dispatch(evt);
  }

  /** 追加星级提升与徽章新达成事件（在每次状态变化后求值） */
  private appendStarAndBadgeEvents(events: GameEvent[]): void {
    const snap = this.snapshot();
    if (snap.stars > this.previousStars) {
      this.previousStars = snap.stars;
      events.push({ type: 'starEarned', stars: snap.stars });
    }
    const badges: BadgeDefinition[] = this.settings.badges.enabled ? this.settings.badges.items : [];
    if (badges.length === 0) return;
    const stats = this.badgeStats(snap);
    const already = new Set(this.badgesEarned);
    const remaining = Math.max(0, this.settings.badges.maxPerSession - this.badgesEarned.length);
    if (remaining === 0) return;
    const result = evaluateBadges(stats, badges, already);
    for (const id of result.earned.slice(0, remaining)) {
      const badge = badges.find((item) => item.id === id);
      if (!badge) continue;
      this.badgesEarned.push(id);
      events.push({ type: 'badgeEarned', badgeId: badge.id, name: badge.name });
    }
    if (result.earned.length > 0) {
      this.invalidate();
    }
  }

  /** 组装徽章求值所需的统计数据（含章节完成度与连击峰值） */
  private badgeStats(snap: GameSnapshot): BadgeStats {
    const chapterCompletion: BadgeStats['chapterCompletion'] = {};
    const chapterHints: Record<string, number> = {};
    const chapterOfPage = (pageId: string): string => {
      // 章节归属：页面自身配置章节卡时以该页为章节起点，其后页面归属最近一个章节起点页
      const pages = this.project.pages;
      let current = pageId;
      let found: string | null = null;
      for (const page of pages) {
        if (page.chapter) found = page.id;
        if (page.id === pageId) {
          current = found ?? pageId;
          break;
        }
      }
      return current;
    };
    for (const rec of Object.values(this.perNode)) {
      if (!rec.completed) continue;
      const meta = this.meta.get(rec.nodeId);
      if (!meta?.required) continue;
      const chapterId = chapterOfPage(rec.pageId);
      if (!chapterCompletion[chapterId]) chapterCompletion[chapterId] = { completed: 0, total: 0, firstTryCorrect: 0 };
      chapterCompletion[chapterId].completed += 1;
      if (rec.firstTryCorrect) chapterCompletion[chapterId].firstTryCorrect += 1;
      chapterHints[chapterId] = (chapterHints[chapterId] ?? 0) + rec.hintsUsed;
    }
    // 补齐未开始章节的必答总数
    for (const meta of this.meta.values()) {
      if (!meta.required) continue;
      const chapterId = chapterOfPage(meta.pageId);
      if (!chapterCompletion[chapterId]) chapterCompletion[chapterId] = { completed: 0, total: 0, firstTryCorrect: 0 };
      chapterCompletion[chapterId].total += 1;
    }
    const hintFreeChapters = Object.keys(chapterCompletion).filter((chapterId) => {
      const chapter = chapterCompletion[chapterId];
      return chapter.total > 0 && chapter.completed >= chapter.total && chapter.firstTryCorrect >= chapter.total && (chapterHints[chapterId] ?? 0) === 0;
    });
    return {
      requiredTotal: snap.requiredTotal,
      requiredCompleted: snap.requiredCompleted,
      firstTryCorrect: snap.firstTryCorrect,
      firstTryAccuracy: snap.firstTryAccuracy,
      hintsUsed: snap.hintsUsed,
      currentCombo: snap.combo,
      peakCombo: snap.peakCombo,
      longestFirstTryStreak: this.longestFirstTryStreak,
      retryRecovered: snap.retryRecovered,
      totalScore: snap.score,
      totalXp: snap.xp,
      level: snap.level,
      stars: snap.stars,
      elapsedMs: snap.elapsedMs,
      hintFreeChapters,
      chapterCompletion,
    };
  }

  /** 检查学习路径：页面进入或页内题目全部完成后，把对应节点标为已完成并派发 pathNodeComplete */
  private appendPathEvents(events: GameEvent[], pageId: Id): void {
    const path = this.settings.learningPath;
    if (!path.enabled || path.nodes.length === 0) return;
    for (const node of path.nodes) {
      if (node.pageId !== pageId) continue;
      if (this.pathDone.includes(node.id)) continue;
      const pageNodes = [...this.meta.values()].filter((m) => m.pageId === pageId && m.required);
      const allDone = pageNodes.every((m) => {
        const rec = this.perNode[m.nodeId];
        return !!rec && rec.completed;
      });
      if (!allDone) continue;
      this.pathDone.push(node.id);
      this.invalidate();
      events.push({ type: 'pathNodeComplete', nodeId: node.id, index: this.pathDone.length - 1, total: path.nodes.length });
    }
  }
}
