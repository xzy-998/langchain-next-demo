import type { BossPhaseDef } from './types.ts';

/** 首领通用阶段评估结果：已触发阶段数、移速/攻速倍率与阶段标签。 */
export interface BossPhaseEvaluation {
  /** 已触发的阶段条数（0 表示仍在阶段 1）。 */
  triggered: number;
  /** 所有已触发阶段的 `speedMul` 连乘结果。 */
  speedMul: number;
  /** 所有已触发阶段的 `hasteMul` 连乘结果。 */
  hasteMul: number;
  /** 最近触发的阶段标签（无标签时为空字符串）。 */
  label: string;
}

// 四舍五入到四位小数，避免连乘浮点误差。
function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/**
 * 通用首领阶段评估：按当前生命比例与 `BossDef.phases` 计算已触发的阶段。
 * 每条阶段在 `hpRatio ≤ atPct` 时触发；`speedMul` 与 `hasteMul` 缺省为 1（不改动）。
 */
export function evaluateBossPhases(hpRatio: number, phases: readonly BossPhaseDef[] | undefined): BossPhaseEvaluation {
  let triggered = 0;
  let speedMul = 1;
  let hasteMul = 1;
  let label = '';
  for (const phase of phases ?? []) {
    if (hpRatio <= phase.atPct) {
      triggered += 1;
      speedMul *= Math.max(0.1, phase.speedMul ?? 1);
      hasteMul *= Math.max(0.1, phase.hasteMul ?? 1);
      if (phase.label) label = phase.label;
    }
  }
  return { triggered, speedMul: round4(speedMul), hasteMul: round4(hasteMul), label };
}

/** 通用首领当前阶段号（阶段 1 起）：1 + 已触发阶段条数。 */
export function bossPhaseNumber(hpRatio: number, phases: readonly BossPhaseDef[] | undefined): number {
  return 1 + evaluateBossPhases(hpRatio, phases).triggered;
}

/** 已触发阶段汇总出的全部额外招式清单（按阶段顺序去重）。 */
export function bossPhaseExtraMoves(hpRatio: number, phases: readonly BossPhaseDef[] | undefined): string[] {
  const moves: string[] = [];
  for (const phase of phases ?? []) {
    if (hpRatio > phase.atPct) continue;
    for (const move of phase.extraMoves ?? []) {
      if (!moves.includes(move)) moves.push(move);
    }
  }
  return moves;
}
