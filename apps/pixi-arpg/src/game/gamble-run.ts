import type { GambleRules } from './types.ts';
import type { Rng } from './rng.ts';
import {
  GAMBLE_SYMBOLS,
  clampGambleMult,
  getGambleSymbol,
  pickGambleBonus,
  rollGambleSymbol,
  slotWeightsForKills,
  type GambleBonusSource,
  type GambleSlotMatch,
  type GambleSymbolId,
} from './gamble.ts';

/**
 * 命运赌坊（独立 21 点赌局）的番型与奖励规则：
 * 完成目标筹码或手数用尽时结束整局，不再依赖波次战斗。
 */

/** 老虎机单行效果（赌局版，仅供赌桌结果面板展示）。 */
export interface CasinoSlotLine {
  symbol: GambleSymbolId;
  name: string;
  count: number;
  text: string;
}

/** 独立赌局中的老虎机结算结果：只产出筹码、倍率与下一手加成，不涉及生命与战斗增益。 */
export interface CasinoSlotResult {
  symbols: GambleSymbolId[];
  match: GambleSlotMatch;
  matchSymbol: GambleSymbolId | null;
  headline: string;
  lines: CasinoSlotLine[];
  /** 实际到账筹码（基础筹码 × 结算前倍率 × 金币加成 + 心符号按当前筹码比例发放的部分）。 */
  chips: number;
  /** 乘倍率前的基础筹码。 */
  baseChips: number;
  multBefore: number;
  multDelta: number;
  multAfter: number;
  /** 剑：下一手胜局额外返还的押注比例。 */
  nextWinBonusPct: number;
  /** 盾：下一手落败或爆牌时返还的押注比例。 */
  lossShieldPct: number;
  /** 星三连：下一手胜局收益翻倍。 */
  doubleNextWin: boolean;
  /** 骷髅三连：厄运把倍率压回初始值。 */
  curse: boolean;
  summary: string;
}

/** 赌局版老虎机上下文：当前手数、累计胜局、当前筹码与倍率。 */
export interface CasinoSlotContext {
  rules: GambleRules;
  hand: number;
  wins: number;
  chips: number;
  mult: number;
  bonus?: GambleBonusSource;
}

// 赌局版 8 种符号在单格 / 两连 / 三连时的效果文案。
const CASINO_SLOT_TEXT: Record<GambleSymbolId, { single: string; pair: string; triple: string }> = {
  sword: {
    single: '无效果（需两连及以上）',
    pair: '下一手胜局额外 +20% 押注筹码',
    triple: '下一手胜局额外 +50% 押注筹码',
  },
  shield: {
    single: '无效果（需两连及以上）',
    pair: '下一手落败或爆牌返还 20% 押注',
    triple: '下一手落败或爆牌返还 50% 押注',
  },
  heart: {
    single: '无效果（需两连及以上）',
    pair: '筹码 +10%（按当前筹码）',
    triple: '筹码 +20%（按当前筹码）',
  },
  coin: {
    single: '无效果（需两连及以上）',
    pair: '筹码基础 +20 + 6×手数',
    triple: '筹码基础 +40 + 12×手数',
  },
  star: {
    single: '无效果（不参与单格倍率）',
    pair: '无效果',
    triple: '下一手胜局收益翻倍',
  },
  dice: {
    single: '无效果（需两连及以上）',
    pair: '筹码基础 +1–6 × 3',
    triple: '筹码基础 +1–6 × 10',
  },
  gem: {
    single: '倍率 +0.1',
    pair: '倍率 +0.1',
    triple: '倍率 +0.3',
  },
  skull: {
    single: '无效果且倍率 −0.3（不低于初始倍率）',
    pair: '无效果且每格倍率 −0.3（不低于初始倍率）',
    triple: '厄运：倍率降回初始值',
  },
};

/** 四舍五入到三位小数，避免倍率累加出现浮点尾差。 */
function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** 每累计几次胜局触发一次老虎机奖励（至少 1）。 */
export function casinoSlotEvery(rules: GambleRules): number {
  return Math.max(1, Math.round(rules.slotEveryWins));
}

/** 累计胜局 wins 时是否触发老虎机（第 every、2×every… 场胜利触发）。 */
export function shouldTriggerCasinoSlot(wins: number, rules: GambleRules): boolean {
  if (wins <= 0) return false;
  return wins % casinoSlotEvery(rules) === 0;
}

/** 距离下一场老虎机奖励还差几场胜利（刚好触发时返回下一轮的完整间隔）。 */
export function casinoSlotWinsCountdown(wins: number, rules: GambleRules): number {
  const every = casinoSlotEvery(rules);
  const mod = wins % every;
  return mod === 0 ? every : every - mod;
}

/** 赌局目标筹码（至少 1）。 */
export function casinoGoalChips(rules: GambleRules): number {
  return Math.max(1, Math.round(rules.runGoalChips));
}

/** 赌局最多手数（至少 1）。 */
export function casinoMaxHands(rules: GambleRules): number {
  return Math.max(1, Math.round(rules.runMaxHands));
}

/** 当前筹码是否已达到赌局目标。 */
export function casinoGoalReached(rules: GambleRules, chips: number): boolean {
  return chips >= casinoGoalChips(rules);
}

/** 已完成手数是否用尽赌局手数上限。 */
export function casinoHandsExhausted(rules: GambleRules, hands: number): boolean {
  return hands >= casinoMaxHands(rules);
}

/**
 * 结算赌局版老虎机三格符号（与战斗版规则解耦）：
 * 剑/盾提供下一手胜局加档或败局保底，心按当前筹码比例返现，币/骰给基础筹码，
 * 宝石提升倍率，星三连令下一手收益翻倍，骷髅扣倍率、三连把倍率降回初始。
 */
export function resolveCasinoSlot(
  symbols: readonly GambleSymbolId[],
  ctx: CasinoSlotContext,
  rng: Rng,
): CasinoSlotResult {
  const bonus = pickGambleBonus(ctx.bonus);
  const multBefore = clampGambleMult(ctx.rules, ctx.mult);
  const counts = new Map<GambleSymbolId, number>();
  for (const id of symbols) counts.set(id, (counts.get(id) ?? 0) + 1);

  // 主结果：先找三连，再找两连，否则散牌。
  let tripleId: GambleSymbolId | null = null;
  let pairId: GambleSymbolId | null = null;
  for (const [id, count] of counts) {
    if (count >= 3) tripleId = id;
    else if (count === 2) pairId = id;
  }
  const match: GambleSlotMatch = tripleId ? 'triple' : pairId ? 'pair' : 'mixed';
  const matchSymbol = tripleId ?? pairId;

  const hand = Math.max(1, Math.round(ctx.hand));
  const bankroll = Math.max(0, Math.round(ctx.chips));
  let baseChips = 0;
  let bankrollBonus = 0;
  let multDelta = 0;
  let nextWinBonusPct = 0;
  let lossShieldPct = 0;
  let doubleNextWin = false;
  let curse = false;
  const effects: string[] = [];
  const lines: CasinoSlotLine[] = [];
  const gemBoost = 1 + bonus.multSymbolPct;

  for (const [id, count] of counts) {
    const def = getGambleSymbol(id);
    if (!def) continue;
    const tier = count >= 3 ? 'triple' : count === 2 ? 'pair' : 'single';
    let text = CASINO_SLOT_TEXT[id][tier];
    switch (id) {
      case 'sword':
        if (count >= 3) {
          nextWinBonusPct += 0.5;
          effects.push('下一手胜局 +50% 押注筹码');
        } else if (count === 2) {
          nextWinBonusPct += 0.2;
          effects.push('下一手胜局 +20% 押注筹码');
        }
        break;
      case 'shield':
        if (count >= 3) {
          lossShieldPct += 0.5;
          effects.push('下一手败局返还 50% 押注');
        } else if (count === 2) {
          lossShieldPct += 0.2;
          effects.push('下一手败局返还 20% 押注');
        }
        break;
      case 'heart': {
        if (count === 2 || count >= 3) {
          const pct = count >= 3 ? 0.2 : 0.1;
          const amount = Math.round(bankroll * pct);
          bankrollBonus += amount;
          text = `筹码 +${amount}（当前筹码的 ${Math.round(pct * 100)}%）`;
          effects.push(`按当前筹码返现 +${amount}`);
        }
        break;
      }
      case 'coin': {
        if (count >= 3) {
          const base = 40 + 12 * hand;
          baseChips += base;
          text = `筹码基础 +${base}`;
          effects.push(`筹码基础 +${base}`);
        } else if (count === 2) {
          const base = 20 + 6 * hand;
          baseChips += base;
          text = `筹码基础 +${base}`;
          effects.push(`筹码基础 +${base}`);
        }
        break;
      }
      case 'star':
        if (count >= 3) {
          doubleNextWin = true;
          effects.push('下一手胜局收益翻倍');
        }
        break;
      case 'dice':
        if (count === 2 || count >= 3) {
          const roll = rng.int(1, 6);
          const factor = count >= 3 ? 10 : 3;
          const gain = roll * factor;
          baseChips += gain;
          text = `${text}（掷出 ${roll} → 筹码基础 +${gain}）`;
          effects.push(`骰子掷出 ${roll}，筹码基础 +${gain}`);
        }
        break;
      case 'gem': {
        const delta = round3((count >= 3 ? 0.3 : 0.1) * gemBoost);
        multDelta += delta;
        text = `倍率 +${delta}`;
        effects.push(`倍率 +${delta}`);
        break;
      }
      case 'skull':
        if (count >= 3) {
          curse = true;
          effects.push('厄运：倍率降回初始值');
        } else if (count === 2) {
          const penalty = round3(2 * ctx.rules.skullMultPenalty);
          multDelta -= penalty;
          effects.push(`倍率 −${penalty}`);
        } else {
          const penalty = round3(ctx.rules.skullMultPenalty);
          multDelta -= penalty;
          effects.push(`倍率 −${penalty}`);
        }
        break;
    }
    lines.push({ symbol: id, name: def.name, count, text });
  }

  const multDeltaRounded = round3(multDelta);
  let multAfter = clampGambleMult(ctx.rules, round3(multBefore + multDeltaRounded));
  if (curse) {
    // 骷髅三连厄运：把倍率压回初始值（不低于初始倍率）。
    multAfter = clampGambleMult(ctx.rules, Math.min(multAfter, ctx.rules.multStart));
  }
  const chips = Math.round(baseChips * multBefore * (1 + bonus.slotGoldPct)) + bankrollBonus;
  const matchName = getGambleSymbol(matchSymbol ?? undefined)?.name ?? '';
  const headline = match === 'triple' ? `三连 · ${matchName}` : match === 'pair' ? `两连 · ${matchName}` : '散牌';
  const cappedNextWin = Math.min(2, round3(nextWinBonusPct));
  const cappedLossShield = Math.min(2, round3(lossShieldPct));
  return {
    symbols: [...symbols],
    match,
    matchSymbol,
    headline,
    lines,
    chips,
    baseChips,
    multBefore,
    multDelta: round3(multAfter - multBefore),
    multAfter,
    nextWinBonusPct: cappedNextWin,
    lossShieldPct: cappedLossShield,
    doubleNextWin,
    curse,
    summary: effects.length > 0 ? effects.join('；') : '无效果',
  };
}

/** 滚动三格符号并结算（权重按累计胜局选档；骰子掷点在三次抽取之后消耗 rng）。 */
export function spinCasinoSlot(rng: Rng, ctx: CasinoSlotContext): CasinoSlotResult {
  const weights = slotWeightsForKills(ctx.rules, Math.max(0, Math.round(ctx.wins)), ctx.bonus);
  const symbols: GambleSymbolId[] = [
    rollGambleSymbol(rng, weights),
    rollGambleSymbol(rng, weights),
    rollGambleSymbol(rng, weights),
  ];
  return resolveCasinoSlot(symbols, ctx, rng);
}

/** 赌局版符号表的只读展示列表（调试与说明使用）。 */
export function casinoSymbolDefs(): typeof GAMBLE_SYMBOLS {
  return GAMBLE_SYMBOLS;
}
