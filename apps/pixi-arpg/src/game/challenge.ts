// 挑战模式评级与词缀上限：纯逻辑模块，供对局结算、目标面板、导出说明与测试共用。

export type ChallengeRank = 0 | 1 | 2 | 3 | 4;

export interface ChallengeRankDef {
  rank: ChallengeRank;
  key: string;
  name: string;
  desc: string;
  color: number;
  /** 判定该评级所需的最低剩余时间比例（剩余时间 / 挑战总时限）。 */
  minRemainingRatio: number;
  /** 结算时附加的评级奖励分。 */
  scoreBonus: number;
}

// 挑战评级由高到低排列：S / A / B / C；0 表示未通关的未评级状态。
export const CHALLENGE_RANKS: ChallengeRankDef[] = [
  {
    rank: 4,
    key: 'S',
    name: '完美',
    desc: '剩余时间达到总时限的 50%',
    color: 0xffd166,
    minRemainingRatio: 0.5,
    scoreBonus: 1200,
  },
  {
    rank: 3,
    key: 'A',
    name: '优秀',
    desc: '剩余时间达到总时限的 30%',
    color: 0x9fe8ff,
    minRemainingRatio: 0.3,
    scoreBonus: 800,
  },
  {
    rank: 2,
    key: 'B',
    name: '良好',
    desc: '剩余时间达到总时限的 15%',
    color: 0x6fe08a,
    minRemainingRatio: 0.15,
    scoreBonus: 500,
  },
  {
    rank: 1,
    key: 'C',
    name: '通关',
    desc: '在倒计时归零前完成全部波次',
    color: 0xd8ccb5,
    minRemainingRatio: 0,
    scoreBonus: 300,
  },
];

// 挑战模式最多可同时启用的词缀数量。
export const CHALLENGE_MODIFIER_LIMIT = 4;

// 判断任意值是否为合法的挑战评级编号（0–4 的整数）。
export function isChallengeRank(value: unknown): value is ChallengeRank {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 4;
}

// 按剩余时间比例评定挑战评级：比例非法或为负视为未完成，否则最低为 C 级。
export function evaluateChallengeRank(remainingRatio: number): ChallengeRank {
  if (!Number.isFinite(remainingRatio) || remainingRatio < 0) return 0;
  for (const def of CHALLENGE_RANKS) {
    if (remainingRatio >= def.minRemainingRatio) return def.rank;
  }
  return 1;
}

// 按剩余秒数与挑战总时限直接评定评级，总时限非法时按 1 秒处理。
export function evaluateChallengeRankByTime(remainingSeconds: number, totalSeconds: number): ChallengeRank {
  const total = Math.max(1, totalSeconds);
  return evaluateChallengeRank(remainingSeconds / total);
}

// 按评级编号查找评级定义，未完成（0）或未知编号返回 undefined。
export function getChallengeRankDef(rank: number): ChallengeRankDef | undefined {
  return CHALLENGE_RANKS.find((item) => item.rank === rank);
}

// 将评级编号格式化为界面展示文本，未评级时返回“未评级”。
export function challengeRankKey(rank: number): string {
  return getChallengeRankDef(rank)?.key ?? '未评级';
}

// 返回评级对应的结算奖励分，未评级或非法编号按 0 计算。
export function challengeRankScoreBonus(rank: number): number {
  return getChallengeRankDef(rank)?.scoreBonus ?? 0;
}
