/**
 * 游戏化计分、连击、经验、星级、徽章与动效档位的纯计算规则。
 * 只依赖数据模型与默认数值，不访问 DOM 与 Pixi，可被单元测试直接加载，
 * 编辑器预览与播放运行时共用同一套规则。
 */

import type {
  BadgeDefinition,
  ComboSettings,
  MotionLevel,
  MotionSettings,
  ScoringSettings,
  ScoreMode,
  RunMode,
  StarsSettings,
  XpSettings,
} from './types';

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** 尝试阶梯得分（百分比 0..100）：attempt 从 1 开始；超出阶梯长度时取末项 */
export function attemptScoreFactor(attempt: number, scoring: ScoringSettings): number {
  const list = scoring.attemptScores.length > 0 ? scoring.attemptScores : [100];
  const index = clampNum(Math.round(attempt) - 1, 0, list.length - 1);
  return list[index];
}

/** 计分三态的置信倍率：1 分保守 0.7 倍、2 分常规 1 倍、3 分押注 1.4 倍；缺省 1 倍 */
export function confidenceMultiplier(confidence?: number): number {
  if (confidence === 1) return 0.7;
  if (confidence === 2) return 1;
  if (confidence === 3) return 1.4;
  return 1;
}

/** 速度优先模式的时间系数：剩余时间越多倍率越高（0.6–1.0）；未限时或缺少用时返回 1 */
export function speedFactor(timeLimitSec?: number, elapsedMs?: number): number {
  if (!timeLimitSec || timeLimitSec <= 0) return 1;
  if (elapsedMs === undefined || !Number.isFinite(elapsedMs)) return 1;
  const remain = clampNum(1 - Math.max(0, elapsedMs) / (timeLimitSec * 1000), 0, 1);
  return 0.6 + 0.4 * remain;
}

/** 信心押注答错扣分：1 分不扣，2 分扣 0.25×基础分，3 分扣 0.5×基础分（下限 0） */
export function confidenceWrongPenalty(basePoints: number, confidence?: number): number {
  if (!confidence || confidence <= 1) return 0;
  const rate = confidence === 2 ? 0.25 : 0.5;
  return Math.max(0, Math.round(Math.max(0, basePoints) * rate));
}

/**
 * 本题最终积分 = round(basePoints × 尝试阶梯/100 × 连击倍率 × 权重 × 提示扣减 × 计分模式倍率)，下限 0。
 * 提示扣减系数 hintPenalty 默认 0（用提示不扣分），大于 0 时按 (1 − hintPenalty × hintsUsed) 乘在阶梯之后。
 * 计分三态（scoreMode）：accuracy 正确率（缺省，倍率 1）；speed 速度优先（按剩余时间 0.6–1.0）；
 * confidence 信心押注（1/2/3 分对应 0.7/1/1.4，答错扣分另由 confidenceWrongPenalty 计算）。
 */
export function questionPoints(input: {
  attempt: number;
  hintsUsed: number;
  comboMult: number;
  scoreWeight: number;
  scoring: ScoringSettings;
  behaviorHintPenalty?: number;
  scoreMode?: ScoreMode;
  timeLimitSec?: number;
  elapsedMs?: number;
  confidence?: 1 | 2 | 3;
}): number {
  const factor = attemptScoreFactor(input.attempt, input.scoring) / 100;
  const penaltyRate = input.behaviorHintPenalty ?? input.scoring.hintPenalty;
  const hints = Math.max(0, input.hintsUsed);
  const penalty = Math.max(0, 1 - Math.max(0, penaltyRate) * hints);
  const weight = Math.max(0, input.scoreWeight);
  const mult = Math.max(0, input.comboMult);
  const mode = input.scoreMode ?? input.scoring.scoreMode ?? 'accuracy';
  const modeMult =
    mode === 'speed'
      ? speedFactor(input.timeLimitSec, input.elapsedMs)
      : mode === 'confidence'
        ? confidenceMultiplier(input.confidence)
        : 1;
  const raw = input.scoring.basePoints * factor * mult * weight * penalty * modeMult;
  return Math.max(0, Math.round(raw));
}

/** 连击倍率：返回命中的最高档 multiplier；未命中或未启用返回 1 */
export function comboMultiplier(comboCount: number, combo: ComboSettings): number {
  if (!combo.enabled || comboCount <= 0) return 1;
  let best = 1;
  for (const tier of combo.tiers) {
    if (comboCount >= tier.threshold && tier.threshold > 0) best = Math.max(best, tier.multiplier);
  }
  return Math.max(1, best);
}

/** 连击里程碑奖励：恰好命中 xpMilestones.threshold 时返回该档 xp，否则 0 */
export function comboMilestoneXp(comboCount: number, combo: ComboSettings): number {
  if (!combo.enabled || comboCount <= 0) return 0;
  for (const item of combo.xpMilestones) {
    if (item.threshold === comboCount) return Math.max(0, item.xp);
  }
  return 0;
}

/** 连击 XP 上限：min(累计里程碑 XP, floor(基础总 XP × xpCapRatio)) */
export function clampComboXp(baseXpTotal: number, comboXpRaw: number, combo: ComboSettings): number {
  const cap = Math.floor(Math.max(0, baseXpTotal) * Math.max(0, combo.xpCapRatio));
  return Math.max(0, Math.min(Math.max(0, comboXpRaw), cap));
}

/** 单题首次答对 XP：clamp(round(末级阈值 × targetRatio / N / 5) × 5, min, max)；N 为可判分节点数 */
export function perQuestionXp(scorableCount: number, xp: XpSettings): number {
  const count = Math.max(1, Math.round(scorableCount));
  const thresholds = xp.thresholds.length > 0 ? xp.thresholds : [0];
  const maxThreshold = thresholds[thresholds.length - 1];
  const raw = Math.round((maxThreshold * xp.targetRatio) / count / 5) * 5;
  return Math.round(clampNum(raw, xp.perQuestionMin, xp.perQuestionMax));
}

/** 按尝试系数计算某题 XP：第 1/2/3 次答对取 factors[0..2]，用尽次数揭示取 factors[3]，完成后重做 0 */
export function xpForAttempt(input: {
  attempt: number;
  revealed: boolean;
  alreadyCompleted: boolean;
  perQuestionXp: number;
  xp: XpSettings;
}): number {
  if (input.alreadyCompleted) return 0;
  const factors = input.xp.attemptFactors.length > 0 ? input.xp.attemptFactors : [1];
  let factor: number;
  if (input.revealed) {
    factor = factors[3] ?? 0;
  } else {
    const index = clampNum(Math.round(input.attempt) - 1, 0, Math.min(3, factors.length - 1));
    factor = factors[index] ?? 0;
  }
  return Math.max(0, Math.round(Math.max(0, input.perQuestionXp) * Math.max(0, factor) + 1e-9));
}

export interface LevelInfo {
  level: number;
  threshold: number;
  next: number | null;
  xpIntoLevel: number;
  xpForNext: number;
  progress: number;
}

/** 由累计 XP 求等级：thresholds [0,60,150,280,450,660] → Lv.1..Lv.6；超过末级时 progress = 1 */
export function levelForXp(xp: number, xpSettings: XpSettings): LevelInfo {
  const thresholds = xpSettings.thresholds.length > 0 ? xpSettings.thresholds : [0];
  const total = Math.max(0, xp);
  let level = 1;
  for (let i = 0; i < thresholds.length; i += 1) {
    if (total >= thresholds[i]) level = i + 1;
  }
  const threshold = thresholds[level - 1] ?? 0;
  const next = level < thresholds.length ? thresholds[level] : null;
  if (next === null) {
    return { level, threshold, next: null, xpIntoLevel: Math.max(0, total - threshold), xpForNext: 0, progress: 1 };
  }
  const xpForNext = Math.max(1, next - threshold);
  const xpIntoLevel = clampNum(Math.max(0, total - threshold), 0, xpForNext);
  return {
    level,
    threshold,
    next,
    xpIntoLevel,
    xpForNext,
    progress: clampNum(xpIntoLevel / xpForNext, 0, 1),
  };
}

/** XP 数字滚动时长（毫秒）= min(capSec, baseSec + perDecadeSec × log10(max(1, gain))) × 1000，四舍五入 */
export function xpRollDurationMs(gain: number, xp: XpSettings): number {
  const g = Math.max(1, gain);
  const sec = Math.min(xp.roll.capSec, xp.roll.baseSec + xp.roll.perDecadeSec * Math.log10(g));
  return Math.round(Math.max(0, sec) * 1000);
}

export interface StarInput {
  /** 必答节点数 */
  requiredTotal: number;
  /** 至少作答过一次（含揭示）的必答节点数 */
  requiredCompleted: number;
  /** 首答即对的必答节点数 */
  firstTryCorrect: number;
  /** 全程揭示提示次数（任意题） */
  hintsUsed: number;
}

export interface StarResult {
  stars: 0 | 1 | 2 | 3;
  /** 首次正确率 0..1（firstTryCorrect ÷ requiredTotal） */
  accuracy: number;
  /** 必答完成度 0..1（requiredCompleted ÷ requiredTotal） */
  completion: number;
  /** 本次评定是否至少获得 1 星 */
  newStar: boolean;
  reason: string;
}

/** 星级：1★ 完成全部必答；2★ 首次正确率 ≥ twoStarAccuracy；3★ ≥ threeStarAccuracy 且满足无提示条件 */
export function starRating(input: StarInput, stars: StarsSettings): StarResult {
  const total = Math.max(0, input.requiredTotal);
  const completed = clampNum(input.requiredCompleted, 0, Math.max(total, 0));
  const firstTry = clampNum(input.firstTryCorrect, 0, Math.max(total, 0));
  const accuracy = total > 0 ? firstTry / total : 0;
  const completion = total > 0 ? completed / total : 0;
  if (!stars.enabled) {
    return { stars: 0, accuracy, completion, newStar: false, reason: '星级未启用' };
  }
  if (total <= 0) {
    return { stars: 0, accuracy, completion, newStar: false, reason: '没有必答题目' };
  }
  const done = stars.requireAllRequired ? completed >= total : completion >= 0.8;
  if (!done) {
    return { stars: 0, accuracy, completion, newStar: false, reason: '未完成全部必答题目' };
  }
  let value: 0 | 1 | 2 | 3 = 1;
  let reason = '完成全部必答题目';
  if (accuracy + 1e-9 >= stars.threeStarAccuracy && (!stars.threeStarNoHint || input.hintsUsed <= 0)) {
    value = 3;
    reason = '首次正确率达标且未使用提示';
  } else if (accuracy + 1e-9 >= stars.twoStarAccuracy) {
    value = 2;
    reason = '首次正确率达标';
  }
  return { stars: value, accuracy, completion, newStar: value >= 1, reason };
}

export interface BadgeStats {
  requiredTotal: number;
  requiredCompleted: number;
  firstTryCorrect: number;
  firstTryAccuracy: number;
  hintsUsed: number;
  currentCombo: number;
  peakCombo: number;
  longestFirstTryStreak: number;
  retryRecovered: number;
  totalScore: number;
  totalXp: number;
  level: number;
  stars: number;
  elapsedMs: number;
  hintFreeChapters: string[];
  chapterCompletion: Record<string, { completed: number; total: number; firstTryCorrect: number }>;
}

export interface BadgeEval {
  /** 本次新达成的徽章 id（不含已获得的） */
  earned: string[];
  /** 求值后累计已获得的徽章 id（保持徽章定义顺序） */
  nextEarned: string[];
}

function meetsBadgeCriterion(criterion: BadgeDefinition['criterion'], stats: BadgeStats): boolean {
  switch (criterion.kind) {
    case 'completeAll':
      return stats.requiredTotal > 0 && stats.requiredCompleted >= stats.requiredTotal;
    case 'firstTryAccuracy': {
      const minCount = criterion.minQuestions ?? 1;
      return stats.requiredCompleted >= minCount && stats.firstTryAccuracy + 1e-9 >= criterion.min;
    }
    case 'firstTryStreak':
      return stats.longestFirstTryStreak >= criterion.count;
    case 'comboPeak':
      return stats.peakCombo >= criterion.count;
    case 'noHintPerfect': {
      const minCount = criterion.minQuestions ?? 1;
      return (
        stats.hintsUsed <= 0 &&
        stats.requiredCompleted >= minCount &&
        stats.firstTryCorrect >= stats.requiredCompleted
      );
    }
    case 'retryRecovery':
      return stats.retryRecovered >= criterion.count;
    case 'scoreAtLeast':
      return stats.totalScore >= criterion.points;
    case 'hintFreeChapter': {
      if (stats.hintFreeChapters.includes(criterion.chapterId)) return true;
      const chapter = stats.chapterCompletion[criterion.chapterId];
      return !!chapter && chapter.total > 0 && chapter.completed >= chapter.total && chapter.firstTryCorrect >= chapter.total;
    }
    case 'levelAtLeast':
      return stats.level >= criterion.level;
    default:
      return false;
  }
}

/** 徽章求值：只返回本次新达成的徽章 id（已获得的不重复）；criterion 逐个求值，纯函数 */
export function evaluateBadges(
  stats: BadgeStats,
  badges: BadgeDefinition[],
  alreadyEarned: ReadonlySet<string>,
): BadgeEval {
  const earned: string[] = [];
  const nextEarned: string[] = [];
  const seen = new Set<string>();
  for (const badge of badges) {
    if (seen.has(badge.id)) continue;
    const wasEarned = alreadyEarned.has(badge.id);
    const nowEarned = wasEarned || meetsBadgeCriterion(badge.criterion, stats);
    if (nowEarned) {
      nextEarned.push(badge.id);
      if (!wasEarned) earned.push(badge.id);
    }
    seen.add(badge.id);
  }
  for (const id of alreadyEarned) {
    if (!seen.has(id)) nextEarned.push(id);
  }
  return { earned, nextEarned };
}

/** 引导气泡自动停留时长：0 表示手动；否则 1000 + 220 × 字数（毫秒） */
export function guideAutoMs(text: string, configuredMs: number): number {
  if (!(configuredMs > 0)) return 0;
  const length = Array.from(text ?? '').length;
  return 1000 + 220 * length;
}

/** 解析实际动效档位：system reduce 且 respectSystem 时，auto/full → calm；用户显式 off → off */
export function resolveMotionLevel(
  motion: MotionSettings,
  systemReduced: boolean,
  userOverride?: MotionLevel | null,
): MotionLevel {
  if (userOverride === 'full' || userOverride === 'calm' || userOverride === 'off') return userOverride;
  const level = motion.level;
  if (level === 'off' || level === 'calm') return level;
  if (systemReduced && motion.respectSystem) return 'calm';
  return level === 'auto' ? 'full' : level;
}

/**
 * 生成读屏用的游戏状态摘要（≤60 字）：等级、累计经验、连击（>0 时）与必答完成度。
 * 供 player.updateAccessiblePageSummary 追加到页面摘要末尾，不修改任何游戏状态。
 */
export function formatHudSummary(input: {
  level: number;
  xp: number;
  combo: number;
  requiredCompleted: number;
  requiredTotal: number;
}): string {
  const parts: string[] = [`Lv.${Math.max(1, Math.round(input.level))}`, `${Math.max(0, Math.round(input.xp))} 经验`];
  if (input.combo > 0) parts.push(`连击 ${Math.round(input.combo)}`);
  if (input.requiredTotal > 0) {
    const done = Math.max(0, Math.min(input.requiredTotal, Math.round(input.requiredCompleted)));
    parts.push(`已完成 ${done}/${Math.round(input.requiredTotal)}`);
  }
  const text = parts.join('，');
  return text.length <= 60 ? text : `${text.slice(0, 59)}…`;
}

/** 连击推进：返回新连击值、命中的里程碑阈值（未命中为 null）与当前连击倍率 */
export function advanceCombo(
  prevCombo: number,
  correct: boolean,
  combo: ComboSettings,
): { combo: number; milestone: number | null; multiplier: number } {
  if (!combo.enabled) {
    return { combo: Math.max(0, prevCombo), milestone: null, multiplier: 1 };
  }
  if (!correct) {
    const next = combo.resetOnWrong ? 0 : Math.max(0, prevCombo);
    return { combo: next, milestone: null, multiplier: comboMultiplier(next, combo) };
  }
  const next = Math.max(0, prevCombo) + 1;
  const milestoneHit = combo.xpMilestones.some((item) => item.threshold === next);
  return { combo: next, milestone: milestoneHit ? next : null, multiplier: comboMultiplier(next, combo) };
}

/** 运行模式策略：控制提示可用性、解析时机、团队轮换与是否记录错题回炉 */
export interface RunModePolicy {
  mode: RunMode;
  /** 是否允许点击提示按钮与自动提示 */
  hintsEnabled: boolean;
  /** 是否在作答后立即展示解析（测验模式延迟到结算） */
  showExplanationsOnAnswer: boolean;
  /** 答对后是否轮换到下一支队伍（团队模式） */
  rotateTeams: boolean;
  /** 是否把错题写入错题回炉队列（练习模式只给即时反馈） */
  trackWrongReview: boolean;
  /** 是否启用信心押注入口（confidence 计分模式配合使用） */
  showConfidenceBet: boolean;
}

/** 由运行模式推导策略；缺省 classic 与旧项目语义完全一致 */
export function runModePolicy(mode: RunMode | undefined): RunModePolicy {
  switch (mode ?? 'classic') {
    case 'paced':
      return { mode: 'paced', hintsEnabled: true, showExplanationsOnAnswer: true, rotateTeams: false, trackWrongReview: true, showConfidenceBet: false };
    case 'team':
      return { mode: 'team', hintsEnabled: true, showExplanationsOnAnswer: true, rotateTeams: true, trackWrongReview: true, showConfidenceBet: false };
    case 'test':
      return { mode: 'test', hintsEnabled: false, showExplanationsOnAnswer: false, rotateTeams: false, trackWrongReview: true, showConfidenceBet: false };
    case 'practice':
      return { mode: 'practice', hintsEnabled: true, showExplanationsOnAnswer: true, rotateTeams: false, trackWrongReview: false, showConfidenceBet: false };
    case 'classic':
    default:
      return { mode: 'classic', hintsEnabled: true, showExplanationsOnAnswer: true, rotateTeams: false, trackWrongReview: true, showConfidenceBet: false };
  }
}

/** 团队轮换：下一队索引（total ≤ 1 时始终为 0） */
export function nextTeamIndex(current: number, total: number): number {
  if (total <= 1) return 0;
  return (Math.max(0, current) + 1) % total;
}

/** Boss 血条扣血：按命中次数 × 每次伤害从 100 扣至 0，返回剩余血量与是否击破 */
export function bossHpAfterHits(hits: number, perHit: number, maxHp = 100): { hp: number; defeated: boolean; defeatedNow: boolean } {
  const safeHits = Math.max(0, Math.round(hits));
  const damage = Math.max(0, perHit) * safeHits;
  const hp = Math.max(0, Math.min(maxHp, maxHp - damage));
  const defeated = hp <= 0;
  const defeatedNow = defeated && safeHits > 0 && maxHp - Math.max(0, perHit) * (safeHits - 1) > 0;
  return { hp, defeated, defeatedNow };
}

/** 连胜奖励卡判定：连胜达到 every 的整数倍时发放一张（every ≤ 0 表示关闭） */
export function shouldIssueRewardCard(streak: number, every: number): boolean {
  if (!every || every <= 0) return false;
  return streak > 0 && streak % Math.round(every) === 0;
}
