import type { BoonDef, GambleRules, RuleBoonKey, SlotWeights } from './types.ts';
import type { Rng } from './rng.ts';

/** 赌坊老虎机的 8 种符号编号。 */
export type GambleSymbolId = 'sword' | 'shield' | 'heart' | 'coin' | 'star' | 'dice' | 'gem' | 'skull';

/** 符号稀有度（与 `GambleRules.slotWeightsEarly / slotWeightsLate` 的四个权重键一致）。 */
export type GambleSymbolRarity = keyof SlotWeights;

export interface GambleSymbolDef {
  id: GambleSymbolId;
  name: string;
  glyph: string;
  color: number;
  rarity: GambleSymbolRarity;
  /** 两连同符号的效果文案。 */
  pair: string;
  /** 三连同符号的效果文案。 */
  triple: string;
  /** 单格效果文案（仅骷髅有单格惩罚；宝石等按三格组合结算）。 */
  single: string;
  /** 单格倍率增量（宝石 +0.1）；骷髅为负值扣减，由引擎夹在 multStart 之上。 */
  multDelta?: number;
}

/**
 * 老虎机 8 种符号（第 23 轮 R8 定稿）：
 * 稀有度决定权重档位（common/rare/epic/legendary），同稀有度内等概率。
 */
export const GAMBLE_SYMBOLS: GambleSymbolDef[] = [
  {
    id: 'sword',
    name: '剑',
    glyph: '剑',
    color: 0xff7a5c,
    rarity: 'common',
    single: '无效果（需两连及以上）',
    pair: '攻速与攻击 +10%，持续 8 秒',
    triple: '本波剩余时间攻击 +25%',
  },
  {
    id: 'shield',
    name: '盾',
    glyph: '盾',
    color: 0x6fb7ff,
    rarity: 'common',
    single: '无效果（需两连及以上）',
    pair: '获得 6% 最大生命护盾',
    triple: '本波受伤 −25%，并立即获得 12% 最大生命护盾',
  },
  {
    id: 'heart',
    name: '心',
    glyph: '心',
    color: 0xff5c7a,
    rarity: 'common',
    single: '无效果（需两连及以上）',
    pair: '回复 6% 最大生命',
    triple: '回复 15% 最大生命',
  },
  {
    id: 'coin',
    name: '币',
    glyph: '币',
    color: 0xffd166,
    rarity: 'common',
    single: '无效果（需两连及以上）',
    pair: '金币 +20 + 6×波次',
    triple: '金币 +40 + 12×波次',
  },
  {
    id: 'star',
    name: '星',
    glyph: '星',
    color: 0xffe066,
    rarity: 'rare',
    single: '无效果（不参与单格倍率）',
    pair: '无效果',
    triple: '立即触发一次恩赐三选一',
  },
  {
    id: 'dice',
    name: '骰',
    glyph: '骰',
    color: 0xc58bff,
    rarity: 'rare',
    single: '无效果（需两连及以上）',
    pair: '筹码 +1–6 × 3',
    triple: '筹码 +1–6 × 10',
  },
  {
    id: 'gem',
    name: '宝石',
    glyph: '宝',
    color: 0x5fe3d4,
    rarity: 'epic',
    single: '倍率 +0.1',
    pair: '倍率 +0.1',
    triple: '倍率 +0.3',
    multDelta: 0.1,
  },
  {
    id: 'skull',
    name: '骷髅',
    glyph: '骷',
    color: 0xff5e6c,
    rarity: 'legendary',
    single: '无奖励且倍率 −0.3（不低于初始倍率）',
    pair: '无奖励且每格倍率 −0.3（不低于初始倍率）',
    triple: '厄运：下一波敌人伤害 +15%，但本波金币与幸运 +50%',
    multDelta: -0.3,
  },
];

/** 按编号查找符号定义。 */
export function getGambleSymbol(id: string | undefined): GambleSymbolDef | undefined {
  if (!id) return undefined;
  return GAMBLE_SYMBOLS.find((symbol) => symbol.id === id);
}

/** 某稀有度下的全部符号（稀有度内等概率抽取时使用）。 */
export function gambleSymbolsByRarity(rarity: GambleSymbolRarity): GambleSymbolDef[] {
  return GAMBLE_SYMBOLS.filter((symbol) => symbol.rarity === rarity);
}

/** 符号稀有度的展示顺序（权重抽样时按此顺序遍历）。 */
export const GAMBLE_RARITY_ORDER: GambleSymbolRarity[] = ['common', 'rare', 'epic', 'legendary'];

// ---------------------------------------------------------------------------
// 常量（R8–R11 定稿 + 第 02 轮符号/21 点细节）
// ---------------------------------------------------------------------------

/** 赌坊模式开局筹码（替代常规起始金币）。 */
export const GAMBLE_START_GOLD = 100;
/** 教学局固定押注（免费演示，不扣筹码）。 */
export const GAMBLE_TEACHING_BET = 10;
/** 剑两连：攻击与攻速加成比例。 */
export const GAMBLE_SWORD_PAIR_PCT = 0.1;
/** 剑两连：持续秒数。 */
export const GAMBLE_SWORD_PAIR_SECONDS = 8;
/** 剑三连：本波剩余时间攻击加成比例。 */
export const GAMBLE_SWORD_TRIPLE_PCT = 0.25;
/** 盾两连：最大生命护盾比例。 */
export const GAMBLE_SHIELD_PAIR_PCT = 0.06;
/** 盾三连：本波受到的伤害减免比例。 */
export const GAMBLE_SHIELD_TRIPLE_DR_PCT = 0.25;
/** 盾三连：立即获得的护盾比例。 */
export const GAMBLE_SHIELD_TRIPLE_SHIELD_PCT = 0.12;
/** 心两连：回复最大生命比例。 */
export const GAMBLE_HEART_PAIR_PCT = 0.06;
/** 心三连：回复最大生命比例。 */
export const GAMBLE_HEART_TRIPLE_PCT = 0.15;
/** 币两连：基础金币。 */
export const GAMBLE_COIN_PAIR_BASE = 20;
/** 币两连：每波次追加金币。 */
export const GAMBLE_COIN_PAIR_PER_WAVE = 6;
/** 币三连：基础金币。 */
export const GAMBLE_COIN_TRIPLE_BASE = 40;
/** 币三连：每波次追加金币。 */
export const GAMBLE_COIN_TRIPLE_PER_WAVE = 12;
/** 骰两连：掷点倍率（1–6 × 3）。 */
export const GAMBLE_DICE_PAIR_MULT = 3;
/** 骰三连：掷点倍率（1–6 × 10）。 */
export const GAMBLE_DICE_TRIPLE_MULT = 10;
/** 宝石单格 / 两连：倍率增量。 */
export const GAMBLE_GEM_SINGLE_DELTA = 0.1;
/** 宝石三连：倍率增量。 */
export const GAMBLE_GEM_TRIPLE_DELTA = 0.3;
/** 骷髅三连厄运：下一波敌人伤害加成。 */
export const GAMBLE_SKULL_TRIPLE_CURSE_ENEMY_DMG_PCT = 0.15;
/** 骷髅三连厄运：本波金币与幸运加成。 */
export const GAMBLE_SKULL_TRIPLE_CURSE_GOLD_PCT = 0.5;
/** 老虎机首次转动时长（秒，放慢并展示符号表说明）。 */
export const GAMBLE_SLOT_FIRST_SPIN_SECONDS = 1.5;
/** 老虎机常规转动时长（秒）。 */
export const GAMBLE_SLOT_SPIN_SECONDS = 1.2;
/** 老虎机结算结果停留时长（秒）。 */
export const GAMBLE_SLOT_RESULT_SECONDS = 2.4;

// ---------------------------------------------------------------------------
// 21 点：牌面、点数与发牌
// ---------------------------------------------------------------------------

/** 21 点花色（黑桃 / 红桃 / 梅花 / 方块）。 */
export type GambleSuit = 'spades' | 'hearts' | 'clubs' | 'diamonds';
/** 21 点点数（A、2–10、J / Q / K）。 */
export type GambleRank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';
/** 一张扑克牌。 */
export interface GambleCard {
  rank: GambleRank;
  suit: GambleSuit;
}

/** 四种花色（发牌用）。 */
export const GAMBLE_SUITS: readonly GambleSuit[] = ['spades', 'hearts', 'clubs', 'diamonds'];
/** 十三种点数（发牌用，等概率）。 */
export const GAMBLE_RANKS: readonly GambleRank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
/** 花色符号（界面展示用）。 */
export const GAMBLE_SUIT_GLYPHS: Record<GambleSuit, string> = { spades: '♠', hearts: '♥', clubs: '♣', diamonds: '♦' };

/** 是否红色花色（红桃 / 方块），界面用来区分牌面颜色。 */
export function isRedGambleCard(card: GambleCard): boolean {
  return card.suit === 'hearts' || card.suit === 'diamonds';
}

/** 单张牌的基础点值（A 先按 11 计，J / Q / K 记 10，软硬由 handTotal 处理）。 */
export function gambleCardPoint(card: GambleCard): number {
  if (card.rank === 'A') return 11;
  if (card.rank === 'J' || card.rank === 'Q' || card.rank === 'K') return 10;
  return Number(card.rank);
}

/** 计算一手牌的点数：A 先按 11 计，超过 21 时逐张按 1 回退（软牌转硬牌）。 */
export function handTotal(cards: readonly GambleCard[]): number {
  let total = 0;
  let aces = 0;
  for (const card of cards) {
    if (card.rank === 'A') {
      aces += 1;
      total += 11;
    } else {
      total += gambleCardPoint(card);
    }
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }
  return total;
}

/** 是否起手黑杰克（恰好两张牌且点数为 21）。 */
export function isBlackjackHand(cards: readonly GambleCard[]): boolean {
  return cards.length === 2 && handTotal(cards) === 21;
}

/** 从无限牌靴随机抽一张牌（点数与花色各自等概率，与真实牌靴相比不做剩余张数记忆）。 */
export function drawGambleCard(rng: Rng): GambleCard {
  const rank = GAMBLE_RANKS[rng.int(0, GAMBLE_RANKS.length - 1)];
  const suit = GAMBLE_SUITS[rng.int(0, GAMBLE_SUITS.length - 1)];
  return { rank, suit };
}

/** 格式化单张牌（花色符号 + 点数，如 ♠A、♥10）。 */
export function formatGambleCard(card: GambleCard): string {
  return `${GAMBLE_SUIT_GLYPHS[card.suit]}${card.rank}`;
}

/** 教学局玩家起手牌：10 + 9 = 19 点。 */
export const GAMBLE_TEACHING_PLAYER_CARDS: readonly GambleCard[] = [
  { rank: '10', suit: 'spades' },
  { rank: '9', suit: 'hearts' },
];
/** 教学局庄家起手牌：明牌 10、暗牌 6（16 点）。 */
export const GAMBLE_TEACHING_DEALER_CARDS: readonly GambleCard[] = [
  { rank: '10', suit: 'clubs' },
  { rank: '6', suit: 'diamonds' },
];
/** 教学局脚本补牌：两张 2——玩家要牌/翻倍得 21 点，庄家补牌到 18 点，无论怎么选都赢。 */
export const GAMBLE_TEACHING_SCRIPT: readonly GambleCard[] = [
  { rank: '2', suit: 'spades' },
  { rank: '2', suit: 'clubs' },
];

// ---------------------------------------------------------------------------
// 赌坊规则恩赐加成
// ---------------------------------------------------------------------------

/** 规则类恩赐的原始汇总（与 computeRuleBonus 的返回值同构，仅取赌坊相关的 6 个键）。 */
export type GambleBonusSource = Partial<Record<RuleBoonKey, number>>;

/** 赌坊规则恩赐在本局生效的数值集合（缺省为 0）。 */
export interface GambleRuleBonus {
  /** 21 点平局改判胜（>0 即生效）。 */
  pushBecomesWin: number;
  /** 收手保留押注加成。 */
  cashOutKeepPct: number;
  /** 老虎机稀有以上权重加成比例。 */
  slotRareWeightPct: number;
  /** 老虎机金币结算加成比例。 */
  slotGoldPct: number;
  /** 倍率类符号（宝石）正向效果加成比例。 */
  multSymbolPct: number;
  /** 破产救济金追加筹码。 */
  bankruptBonus: number;
}

/** 从规则恩赐汇总中提取赌坊相关加成（负值按 0 处理）。 */
export function pickGambleBonus(source?: GambleBonusSource): GambleRuleBonus {
  return {
    pushBecomesWin: Math.max(0, source?.pushBecomesWin ?? 0),
    cashOutKeepPct: Math.max(0, source?.cashOutKeepPct ?? 0),
    slotRareWeightPct: Math.max(0, source?.slotRareWeightPct ?? 0),
    slotGoldPct: Math.max(0, source?.slotGoldPct ?? 0),
    multSymbolPct: Math.max(0, source?.multSymbolPct ?? 0),
    bankruptBonus: Math.max(0, source?.bankruptBonus ?? 0),
  };
}

/** 赌桌结算上下文：规则 + 当前倍率 + 规则恩赐加成。 */
export interface GambleContext {
  rules: GambleRules;
  mult: number;
  bonus?: GambleBonusSource;
}

// ---------------------------------------------------------------------------
// 21 点：押注、状态机与结算
// ---------------------------------------------------------------------------

/** 21 点单手结果。 */
export type GambleHandOutcome = 'blackjack' | 'win' | 'push' | 'lose' | 'bust' | 'surrender';
/** 21 点单手阶段：player = 等待玩家操作；result = 已结算。 */
export type GambleHandPhase = 'player' | 'result';

/** 21 点单手状态（纯数据，游戏运行时持有并逐帧展示）。 */
export interface GambleHandState {
  phase: GambleHandPhase;
  /** 教学局：免费、固定牌序、必赢。 */
  teaching: boolean;
  /** 本手基础押注。 */
  bet: number;
  /** 实际押注（翻倍后为 2×bet）。 */
  stake: number;
  /** 是否已翻倍。 */
  doubled: boolean;
  /** 教学局免费（不扣押注、净收益不计押注成本）。 */
  free: boolean;
  playerCards: GambleCard[];
  dealerCards: GambleCard[];
  outcome: GambleHandOutcome | null;
  /** 本手返还筹码（已含押注与倍率）。 */
  payout: number;
  /** 本手净收益（返还 − 押注；教学局押注成本为 0）。 */
  net: number;
  /** 教学局剩余脚本牌序（普通牌局不使用）。 */
  script?: GambleCard[];
}

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

/** 把倍率夹在 [multStart, multMax] 区间内。 */
export function clampGambleMult(rules: GambleRules, mult: number): number {
  const min = Math.min(rules.multStart, rules.multMax);
  const max = Math.max(rules.multStart, rules.multMax);
  return Math.min(max, Math.max(min, mult));
}

/**
 * 计算当前筹码可选的押注档位：按 betSteps 各取「当前金币 × 比例」四舍五入，
 * 再夹到 [betMin, betMax] 且不超过当前金币，去重后升序返回；金币为 0 时返回空数组。
 */
export function gambleBetOptions(rules: GambleRules, gold: number): number[] {
  const purse = Math.max(0, Math.floor(gold));
  if (purse <= 0) return [];
  const options: number[] = [];
  for (const step of rules.betSteps) {
    const raw = Math.round(purse * step);
    const clamped = Math.min(rules.betMax, Math.max(rules.betMin, raw));
    const bet = Math.min(purse, clamped);
    if (bet > 0 && !options.includes(bet)) options.push(bet);
  }
  options.sort((a, b) => a - b);
  return options;
}

// 教学局按脚本发牌（脚本耗尽后以黑桃 10 保底：庄家补到爆牌或停牌，玩家不再需要补牌），普通牌局走随机牌靴。
function drawHandCard(state: GambleHandState, rng: Rng): GambleCard {
  if (state.teaching) {
    if (state.script && state.script.length > 0) return state.script.shift() as GambleCard;
    return { rank: '10', suit: 'spades' };
  }
  return drawGambleCard(rng);
}

// 庄家按停牌线补牌：点数低于 dealerStandsOn 时持续要牌，到达或超过即停（爆牌自然结束）。
function playDealer(state: GambleHandState, rng: Rng, rules: GambleRules): void {
  while (handTotal(state.dealerCards) < rules.dealerStandsOn) {
    state.dealerCards.push(drawHandCard(state, rng));
  }
}

// 按当前手牌与规则结算单手：黑杰克 3×、普通胜 2×、平局退押注（平局改判胜按普通胜算）、落败/爆牌 0；胜/黑杰克乘当前倍率。
function resolveGambleHand(state: GambleHandState, ctx: GambleContext): void {
  const bonus = pickGambleBonus(ctx.bonus);
  const player = handTotal(state.playerCards);
  const dealer = handTotal(state.dealerCards);
  const playerNatural = isBlackjackHand(state.playerCards);
  const dealerNatural = isBlackjackHand(state.dealerCards);
  const stake = state.stake;
  const mult = Math.max(0, ctx.mult);
  let outcome: GambleHandOutcome;
  let payout = 0;
  if (player > 21) {
    outcome = 'bust';
  } else if (playerNatural && !dealerNatural) {
    outcome = 'blackjack';
    payout = Math.round(stake * ctx.rules.blackjackPayout * mult);
  } else if (dealerNatural && !playerNatural) {
    outcome = 'lose';
  } else if (dealer > 21 || player > dealer) {
    outcome = 'win';
    payout = Math.round(stake * ctx.rules.winPayout * mult);
  } else if (player === dealer) {
    if (bonus.pushBecomesWin > 0) {
      outcome = 'win';
      payout = Math.round(stake * ctx.rules.winPayout * mult);
    } else {
      outcome = 'push';
      payout = Math.round(stake * ctx.rules.pushRefund);
    }
  } else {
    outcome = 'lose';
  }
  state.outcome = outcome;
  state.payout = payout;
  state.net = payout - (state.free ? 0 : stake);
  state.phase = 'result';
}

/** 发牌开始一手 21 点：玩家与庄家各两张（庄家第二张为暗牌），起手黑杰克立即结算。 */
export function startGambleHand(ctx: GambleContext, rng: Rng, bet: number): GambleHandState {
  const stake = Math.max(0, Math.round(bet));
  const state: GambleHandState = {
    phase: 'player',
    teaching: false,
    bet: stake,
    stake,
    doubled: false,
    free: false,
    playerCards: [drawGambleCard(rng), drawGambleCard(rng)],
    dealerCards: [drawGambleCard(rng), drawGambleCard(rng)],
    outcome: null,
    payout: 0,
    net: 0,
  };
  if (isBlackjackHand(state.playerCards) || isBlackjackHand(state.dealerCards)) resolveGambleHand(state, ctx);
  return state;
}

/** 创建开局教学局：免费、固定 10 押注、牌序必赢（玩家 19 对庄家 16，补牌 2）。 */
export function startTeachingHand(): GambleHandState {
  return {
    phase: 'player',
    teaching: true,
    bet: GAMBLE_TEACHING_BET,
    stake: GAMBLE_TEACHING_BET,
    doubled: false,
    free: true,
    playerCards: GAMBLE_TEACHING_PLAYER_CARDS.map((card) => ({ ...card })),
    dealerCards: GAMBLE_TEACHING_DEALER_CARDS.map((card) => ({ ...card })),
    outcome: null,
    payout: 0,
    net: 0,
    script: GAMBLE_TEACHING_SCRIPT.map((card) => ({ ...card })),
  };
}

/** 当前是否可以要牌（玩家阶段且点数未达 21）。 */
export function canHitGamble(state: GambleHandState): boolean {
  return state.phase === 'player' && handTotal(state.playerCards) < 21;
}

/** 当前是否可以翻倍（玩家阶段、起手两张未翻倍、规则允许、筹码足够再押一份）。 */
export function canDoubleGamble(state: GambleHandState, rules: GambleRules, gold: number): boolean {
  return (
    state.phase === 'player' &&
    rules.doubleDownEnabled &&
    !state.doubled &&
    state.playerCards.length === 2 &&
    gold >= state.bet
  );
}

/** 当前是否可以收手（玩家阶段、尚未停牌或翻倍结算的任意时刻）。 */
export function canSurrenderGamble(state: GambleHandState): boolean {
  return state.phase === 'player';
}

/** 收手赔率档位：≤ surrenderLowMax 低档；LowMax+1–20 中档；21 点高档。 */
export function gambleSurrenderRate(rules: GambleRules, total: number): number {
  if (total >= 21) return rules.surrenderHighPayout;
  if (total > rules.surrenderLowMax) return rules.surrenderMidPayout;
  return rules.surrenderLowPayout;
}

/** 要牌：补一张；超过 21 点立即爆牌结算（返还 0）。 */
export function gambleHit(state: GambleHandState, rng: Rng, ctx: GambleContext): GambleHandState {
  if (!canHitGamble(state)) return state;
  state.playerCards.push(drawHandCard(state, rng));
  if (handTotal(state.playerCards) > 21) {
    state.outcome = 'bust';
    state.payout = 0;
    state.net = state.free ? 0 : -state.stake;
    state.phase = 'result';
  }
  return state;
}

/** 停牌：庄家按停牌线补牌后结算。 */
export function gambleStand(state: GambleHandState, rng: Rng, ctx: GambleContext): GambleHandState {
  if (state.phase !== 'player') return state;
  playDealer(state, rng, ctx.rules);
  resolveGambleHand(state, ctx);
  return state;
}

/** 翻倍：押注 ×2、只再要一张牌后自动停牌结算（规则关闭或已非起手牌时不做任何事）。 */
export function gambleDouble(state: GambleHandState, rng: Rng, ctx: GambleContext): GambleHandState {
  if (state.phase !== 'player' || !ctx.rules.doubleDownEnabled || state.doubled || state.playerCards.length !== 2) {
    return state;
  }
  state.doubled = true;
  state.stake = state.bet * 2;
  state.playerCards.push(drawHandCard(state, rng));
  if (handTotal(state.playerCards) > 21) {
    state.outcome = 'bust';
    state.payout = 0;
    state.net = state.free ? 0 : -state.stake;
    state.phase = 'result';
    return state;
  }
  playDealer(state, rng, ctx.rules);
  resolveGambleHand(state, ctx);
  return state;
}

/** 收手：放弃本手，按当前点数对应的收手赔率（+ 见好就收加成）返还，不乘倍率。 */
export function gambleSurrender(state: GambleHandState, ctx: GambleContext): GambleHandState {
  if (state.phase !== 'player') return state;
  const bonus = pickGambleBonus(ctx.bonus);
  const total = handTotal(state.playerCards);
  const rate = gambleSurrenderRate(ctx.rules, total) + bonus.cashOutKeepPct;
  state.outcome = 'surrender';
  state.payout = Math.round(state.stake * rate);
  state.net = state.payout - (state.free ? 0 : state.stake);
  state.phase = 'result';
  return state;
}

// ---------------------------------------------------------------------------
// 破产保护
// ---------------------------------------------------------------------------

/** 累计连输次数：落败 / 爆牌 +1，其余结果（含平局、收手）清零。 */
export function nextGambleLossStreak(previous: number, outcome: GambleHandOutcome | null): number {
  if (outcome === 'lose' || outcome === 'bust') return previous + 1;
  return 0;
}

/** 是否触发破产保护救济：规则开启、本局未领过、连输达标、且筹码已低于最低押注。 */
export function shouldGrantBankruptRelief(
  rules: GambleRules,
  gold: number,
  streak: number,
  used: boolean,
  bonus?: GambleBonusSource,
): boolean {
  if (!rules.bankruptProtection || used) return false;
  if (streak < Math.max(1, Math.round(rules.bankruptStreak))) return false;
  return gold < rules.betMin;
}

/** 破产救济金数额（bankruptGold + 破产保险恩赐追加）。 */
export function bankruptReliefGold(rules: GambleRules, bonus?: GambleBonusSource): number {
  return Math.max(0, Math.round(rules.bankruptGold + pickGambleBonus(bonus).bankruptBonus));
}

// ---------------------------------------------------------------------------
// 老虎机：权重、抽取与组合结算
// ---------------------------------------------------------------------------

/** 按累计击杀数选择权重档位：击杀数 ≥ slotWeightLateAfter 用后期权重，否则前期；稀有以上权重乘以 (1 + slotRareWeightPct)。 */
export function slotWeightsForKills(rules: GambleRules, kills: number, bonus?: GambleBonusSource): SlotWeights {
  const base = kills >= rules.slotWeightLateAfter ? rules.slotWeightsLate : rules.slotWeightsEarly;
  const boost = 1 + pickGambleBonus(bonus).slotRareWeightPct;
  return {
    common: Math.max(0, base.common),
    rare: Math.max(0, base.rare) * boost,
    epic: Math.max(0, base.epic) * boost,
    legendary: Math.max(0, base.legendary) * boost,
  };
}

/** 按四元组权重抽取一个符号：先按权重选稀有度，再在该稀有度内等概率选符号；总权重为 0 时回退剑。 */
export function rollGambleSymbol(rng: Rng, weights: SlotWeights): GambleSymbolId {
  let total = 0;
  for (const rarity of GAMBLE_RARITY_ORDER) total += Math.max(0, weights[rarity]);
  if (total <= 0) return GAMBLE_SYMBOLS[0].id;
  let roll = rng.next() * total;
  let chosen: GambleSymbolRarity = GAMBLE_RARITY_ORDER[GAMBLE_RARITY_ORDER.length - 1];
  for (const rarity of GAMBLE_RARITY_ORDER) {
    const weight = Math.max(0, weights[rarity]);
    if (roll < weight) {
      chosen = rarity;
      break;
    }
    roll -= weight;
  }
  const pool = gambleSymbolsByRarity(chosen);
  if (pool.length === 0) return GAMBLE_SYMBOLS[0].id;
  return rng.pick(pool).id;
}

/** 老虎机三格组合类型：三连同符号 / 两连同符号 / 散牌。 */
export type GambleSlotMatch = 'triple' | 'pair' | 'mixed';

/** 一行符号效果（界面与摘要用）。 */
export interface GambleSlotLine {
  symbol: GambleSymbolId;
  name: string;
  count: number;
  /** 实际生效的文案（骰子会带上本次掷点）。 */
  text: string;
}

/** 一次老虎机转动的结算结果（纯数据）。 */
export interface GambleSpinResult {
  /** 三格最终符号（从左到右）。 */
  symbols: GambleSymbolId[];
  match: GambleSlotMatch;
  matchSymbol: GambleSymbolId | null;
  /** 横幅标题：三连 · 剑 / 两连 · 币 / 散牌。 */
  headline: string;
  /** 逐符号效果行。 */
  lines: GambleSlotLine[];
  /** 金币基础值（币 / 骰，未乘倍率与金币加成）。 */
  baseChips: number;
  /** 实际到账金币（基础 × 结算前倍率 × (1 + slotGoldPct)）。 */
  chips: number;
  /** 结算前倍率。 */
  multBefore: number;
  /** 本次倍率变化量。 */
  multDelta: number;
  /** 结算后倍率（已夹在 [multStart, multMax]）。 */
  multAfter: number;
  /** 回复最大生命比例。 */
  healPct: number;
  /** 立即获得护盾比例。 */
  shieldPct: number;
  /** 攻击与攻速临时加成比例。 */
  attackBuffPct: number;
  /** 攻击与攻速临时加成持续秒数。 */
  attackBuffSeconds: number;
  /** 本波剩余时间攻击加成比例。 */
  waveAttackPct: number;
  /** 本波受伤减免比例。 */
  waveDrPct: number;
  /** 是否触发一次恩赐三选一。 */
  boonDraft: boolean;
  /** 是否触发骷髅三连厄运。 */
  curse: boolean;
  /** 一句话效果摘要（无效果时为「无效果」）。 */
  summary: string;
}

/** 老虎机结算上下文：规则、当前波次、累计击杀（决定权重档位）、当前倍率与恩赐加成。 */
export interface GambleSlotContext {
  rules: GambleRules;
  wave: number;
  kills: number;
  mult: number;
  bonus?: GambleBonusSource;
}

/**
 * 结算三格符号：先按每个符号出现次数（3 三连 / 2 两连 / 1 单格）累加效果，
 * 再计算倍率变化与夹取、金币（基础 × 结算前倍率 × 金币加成）与摘要。
 * 骰子掷点消耗一次 rng.int(1, 6)；宝石正向增量乘 (1 + multSymbolPct)，骷髅扣减不乘。
 */
export function resolveGambleSlot(
  symbols: readonly GambleSymbolId[],
  ctx: GambleSlotContext,
  rng: Rng,
): GambleSpinResult {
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

  const wave = Math.max(1, Math.round(ctx.wave));
  let baseChips = 0;
  let multDelta = 0;
  let healPct = 0;
  let shieldPct = 0;
  let attackBuffPct = 0;
  let attackBuffSeconds = 0;
  let waveAttackPct = 0;
  let waveDrPct = 0;
  let boonDraft = false;
  let curse = false;
  const effects: string[] = [];
  const lines: GambleSlotLine[] = [];
  const gemBoost = 1 + bonus.multSymbolPct;

  for (const [id, count] of counts) {
    const def = getGambleSymbol(id);
    if (!def) continue;
    const tier = count >= 3 ? 'triple' : count === 2 ? 'pair' : 'single';
    let text = tier === 'triple' ? def.triple : tier === 'pair' ? def.pair : def.single;
    switch (id) {
      case 'sword':
        if (count >= 3) {
          waveAttackPct += GAMBLE_SWORD_TRIPLE_PCT;
          effects.push(`本波攻击 +${Math.round(GAMBLE_SWORD_TRIPLE_PCT * 100)}%`);
        } else if (count === 2) {
          attackBuffPct = Math.max(attackBuffPct, GAMBLE_SWORD_PAIR_PCT);
          attackBuffSeconds = GAMBLE_SWORD_PAIR_SECONDS;
          effects.push(`攻击与攻速 +${Math.round(GAMBLE_SWORD_PAIR_PCT * 100)}%（${GAMBLE_SWORD_PAIR_SECONDS} 秒）`);
        }
        break;
      case 'shield':
        if (count >= 3) {
          waveDrPct += GAMBLE_SHIELD_TRIPLE_DR_PCT;
          shieldPct += GAMBLE_SHIELD_TRIPLE_SHIELD_PCT;
          effects.push(
            `本波受伤 −${Math.round(GAMBLE_SHIELD_TRIPLE_DR_PCT * 100)}%，护盾 +${Math.round(GAMBLE_SHIELD_TRIPLE_SHIELD_PCT * 100)}% 最大生命`,
          );
        } else if (count === 2) {
          shieldPct += GAMBLE_SHIELD_PAIR_PCT;
          effects.push(`护盾 +${Math.round(GAMBLE_SHIELD_PAIR_PCT * 100)}% 最大生命`);
        }
        break;
      case 'heart':
        if (count >= 3) {
          healPct += GAMBLE_HEART_TRIPLE_PCT;
          effects.push(`回复 ${Math.round(GAMBLE_HEART_TRIPLE_PCT * 100)}% 最大生命`);
        } else if (count === 2) {
          healPct += GAMBLE_HEART_PAIR_PCT;
          effects.push(`回复 ${Math.round(GAMBLE_HEART_PAIR_PCT * 100)}% 最大生命`);
        }
        break;
      case 'coin':
        if (count >= 3) {
          const base = GAMBLE_COIN_TRIPLE_BASE + GAMBLE_COIN_TRIPLE_PER_WAVE * wave;
          baseChips += base;
          effects.push(`金币基础 +${base}`);
        } else if (count === 2) {
          const base = GAMBLE_COIN_PAIR_BASE + GAMBLE_COIN_PAIR_PER_WAVE * wave;
          baseChips += base;
          effects.push(`金币基础 +${base}`);
        }
        break;
      case 'star':
        if (count >= 3) {
          boonDraft = true;
          effects.push('恩赐三选一');
        }
        break;
      case 'dice':
        if (count === 2 || count >= 3) {
          const roll = rng.int(1, 6);
          const factor = count >= 3 ? GAMBLE_DICE_TRIPLE_MULT : GAMBLE_DICE_PAIR_MULT;
          const gain = roll * factor;
          baseChips += gain;
          text = `${text}（掷出 ${roll} → 金币基础 +${gain}）`;
          effects.push(`骰子掷出 ${roll}，金币基础 +${gain}`);
        }
        break;
      case 'gem': {
        if (count === 1 || count === 2 || count >= 3) {
          const delta = round3((count >= 3 ? GAMBLE_GEM_TRIPLE_DELTA : GAMBLE_GEM_SINGLE_DELTA) * gemBoost);
          multDelta += delta;
          effects.push(`倍率 +${delta}`);
        }
        break;
      }
      case 'skull':
        if (count >= 3) {
          curse = true;
          effects.push(
            `厄运：下一波敌人伤害 +${Math.round(GAMBLE_SKULL_TRIPLE_CURSE_ENEMY_DMG_PCT * 100)}%，本波金币与幸运 +${Math.round(GAMBLE_SKULL_TRIPLE_CURSE_GOLD_PCT * 100)}%`,
          );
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
  const multAfter = clampGambleMult(ctx.rules, round3(multBefore + multDeltaRounded));
  const chips = baseChips > 0 ? Math.round(baseChips * multBefore * (1 + bonus.slotGoldPct)) : 0;
  const matchName = getGambleSymbol(matchSymbol ?? undefined)?.name ?? '';
  const headline = match === 'triple' ? `三连 · ${matchName}` : match === 'pair' ? `两连 · ${matchName}` : '散牌';
  return {
    symbols: [...symbols],
    match,
    matchSymbol,
    headline,
    lines,
    baseChips,
    chips,
    multBefore,
    multDelta: round3(multAfter - multBefore),
    multAfter,
    healPct,
    shieldPct,
    attackBuffPct,
    attackBuffSeconds,
    waveAttackPct,
    waveDrPct,
    boonDraft,
    curse,
    summary: effects.length > 0 ? effects.join('；') : '无效果',
  };
}

/** 滚动三格符号并结算（权重按 ctx.kills 选档；骰子掷点在三次抽取之后消耗 rng）。 */
export function spinGambleSlot(rng: Rng, ctx: GambleSlotContext): GambleSpinResult {
  const weights = slotWeightsForKills(ctx.rules, ctx.kills, ctx.bonus);
  const symbols: GambleSymbolId[] = [
    rollGambleSymbol(rng, weights),
    rollGambleSymbol(rng, weights),
    rollGambleSymbol(rng, weights),
  ];
  return resolveGambleSlot(symbols, ctx, rng);
}

/** 老虎机触发间隔（每几次击杀转一次，至少 1）。 */
export function gambleSlotEvery(rules: GambleRules): number {
  return Math.max(1, Math.round(rules.slotEveryKills));
}

/** 累计击杀 kills 时是否正好触发老虎机（第 every、2×every… 次击杀触发）。 */
export function shouldTriggerGambleSlot(kills: number, rules: GambleRules): boolean {
  if (kills <= 0) return false;
  return kills % gambleSlotEvery(rules) === 0;
}

/** 距离下一次老虎机还差几次击杀（0 击杀时返回完整间隔；刚好触发时返回完整间隔的下一轮）。 */
export function gambleSlotCountdown(kills: number, rules: GambleRules): number {
  const every = gambleSlotEvery(rules);
  const mod = kills % every;
  return mod === 0 ? every : every - mod;
}

/** 波次 wave 清场后是否开放赌桌（每 tableInterval 波一次，至少 1）。 */
export function shouldOpenGambleTable(rules: GambleRules, wave: number): boolean {
  const interval = Math.max(1, Math.round(rules.tableInterval));
  return wave > 0 && wave % interval === 0;
}

// ---------------------------------------------------------------------------
// 专属恩赐（6 枚，exclusive：只在赌坊模式经 allowExclusive 进入三选一池）
// ---------------------------------------------------------------------------

/** 命运赌坊 6 枚专属规则恩赐（数据定稿：R8–R9、第 22 轮 3.3 节）。 */
export const GAMBLE_BOONS: BoonDef[] = [
  {
    id: 'loadedDice',
    name: '灌铅骰子',
    glyph: '骰',
    color: 0xc58bff,
    desc: '老虎机稀有以上符号权重 +20%',
    flavor: '骰子落地之前，它就已经知道答案。',
    maxStacks: 2,
    exclusive: true,
    effect: { kind: 'rule', key: 'slotRareWeightPct', value: 0.2 },
  },
  {
    id: 'luckyCharm',
    name: '幸运符',
    glyph: '符',
    color: 0xffe066,
    desc: '21 点平局改判胜',
    flavor: '庄家看了一眼你的手牌，又看了一眼你手里的黄纸，叹了口气。',
    maxStacks: 1,
    exclusive: true,
    effect: { kind: 'rule', key: 'pushBecomesWin', value: 1 },
  },
  {
    id: 'chipMaster',
    name: '筹码大师',
    glyph: '筹',
    color: 0xffd166,
    desc: '老虎机金币结算 +25%',
    flavor: '同样的三格，有人拿零头，有人拿整数。',
    maxStacks: 3,
    exclusive: true,
    effect: { kind: 'rule', key: 'slotGoldPct', value: 0.25 },
  },
  {
    id: 'multManiac',
    name: '倍率狂人',
    glyph: '倍',
    color: 0x5fe3d4,
    desc: '倍率类符号效果 +20%',
    flavor: '宝石每多闪一次，他的心跳就快一拍。',
    maxStacks: 2,
    exclusive: true,
    effect: { kind: 'rule', key: 'multSymbolPct', value: 0.2 },
  },
  {
    id: 'cashOut',
    name: '见好就收',
    glyph: '收',
    color: 0x9be36b,
    desc: '收手保留押注 +25%',
    flavor: '输赢未定的时候，先把自己的那份揣回兜里。',
    maxStacks: 2,
    exclusive: true,
    effect: { kind: 'rule', key: 'cashOutKeepPct', value: 0.25 },
  },
  {
    id: 'bankruptInsurance',
    name: '破产保险',
    glyph: '保',
    color: 0x78c6ff,
    desc: '破产救济金 +30 筹码',
    flavor: '输光的人才有资格领取，领过的人不想再领第二次。',
    maxStacks: 1,
    exclusive: true,
    effect: { kind: 'rule', key: 'bankruptBonus', value: 30 },
  },
];

/** 6 枚赌坊专属恩赐的 id 列表（drawBoons 的 allowExclusive 参数使用）。 */
export const GAMBLE_EXCLUSIVE_IDS: readonly string[] = GAMBLE_BOONS.map((boon) => boon.id);
