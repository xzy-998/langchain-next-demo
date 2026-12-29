import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultGameConfig } from '../src/game/schema.ts';
import { DEFAULT_GAMBLE_RULES } from '../src/game/rule-groups.ts';
import { isRuleGroupActive } from '../src/game/rule-meta.ts';
import { computeRuleBonus, drawBoons } from '../src/game/progression.ts';
import { createRng } from '../src/game/rng.ts';
import {
  GAMBLE_BOONS,
  GAMBLE_EXCLUSIVE_IDS,
  GAMBLE_RANKS,
  GAMBLE_START_GOLD,
  GAMBLE_SUITS,
  GAMBLE_SWORD_PAIR_PCT,
  GAMBLE_SWORD_PAIR_SECONDS,
  GAMBLE_TEACHING_BET,
  bankruptReliefGold,
  canDoubleGamble,
  canHitGamble,
  canSurrenderGamble,
  clampGambleMult,
  drawGambleCard,
  formatGambleCard,
  gambleBetOptions,
  gambleCardPoint,
  gambleDouble,
  gambleHit,
  gambleSlotCountdown,
  gambleSlotEvery,
  gambleStand,
  gambleSurrender,
  gambleSurrenderRate,
  getGambleSymbol,
  handTotal,
  isBlackjackHand,
  isRedGambleCard,
  nextGambleLossStreak,
  pickGambleBonus,
  resolveGambleSlot,
  rollGambleSymbol,
  shouldGrantBankruptRelief,
  shouldOpenGambleTable,
  shouldTriggerGambleSlot,
  slotWeightsForKills,
  spinGambleSlot,
  startGambleHand,
  startTeachingHand,
} from '../src/game/gamble.ts';

const rules = DEFAULT_GAMBLE_RULES;

// 按剧本返回 int 的测试用 rng：用于精确控制发牌/骰子点数。
function scriptedRng(values) {
  const queue = [...values];
  return {
    next: () => 0.5,
    range: (min) => min,
    int: () => {
      if (queue.length === 0) throw new Error('scriptedRng 已耗尽');
      return queue.shift();
    },
    chance: () => false,
    pick: (list) => list[0],
    shuffle: (list) => [...list],
  };
}

const RANK_INDEX = (rank) => GAMBLE_RANKS.indexOf(rank);
const SUIT_INDEX = (suit) => GAMBLE_SUITS.indexOf(suit);
// 把点数序列转成 drawGambleCard 的 int 调用序列（rank, suit 交替；默认黑桃）。
const dealSeq = (...ranks) => ranks.flatMap((rank) => [RANK_INDEX(rank), SUIT_INDEX('spades')]);

// 发一手指定起手牌：玩家两张在前、庄家两张在后（庄家第二张为暗牌）。
function dealt(player, dealer, bet = 50, extraRanks = [], ctx = { rules, mult: 1 }) {
  const rng = scriptedRng(dealSeq(...player, ...dealer, ...extraRanks));
  const hand = startGambleHand(ctx, rng, bet);
  return { hand, rng };
}

test('牌面点数：A 软硬切换、黑杰克判定与抽牌范围', () => {
  const card = (rank, suit = 'spades') => ({ rank, suit });
  assert.equal(gambleCardPoint(card('A')), 11);
  assert.equal(gambleCardPoint(card('K')), 10);
  assert.equal(gambleCardPoint(card('7')), 7);
  assert.equal(handTotal([card('A'), card('K')]), 21);
  assert.equal(handTotal([card('A'), card('9')]), 20);
  assert.equal(handTotal([card('A'), card('A'), card('9')]), 21);
  assert.equal(handTotal([card('A'), card('A'), card('A'), card('8')]), 21);
  assert.equal(handTotal([card('A'), card('A'), card('A'), card('A')]), 14);
  assert.equal(handTotal([card('5'), card('9'), card('A')]), 15);
  assert.equal(handTotal([card('K'), card('Q'), card('J')]), 30);
  assert.equal(isBlackjackHand([card('A'), card('K')]), true);
  assert.equal(isBlackjackHand([card('7'), card('7'), card('7')]), false);
  assert.equal(isBlackjackHand([card('10'), card('5'), card('6')]), false);
  assert.equal(formatGambleCard(card('A', 'spades')), '♠A');
  assert.equal(formatGambleCard(card('10', 'hearts')), '♥10');
  assert.equal(isRedGambleCard(card('5', 'hearts')), true);
  assert.equal(isRedGambleCard(card('5', 'diamonds')), true);
  assert.equal(isRedGambleCard(card('5', 'clubs')), false);
  const rng = createRng(777);
  for (let i = 0; i < 200; i += 1) {
    const drawn = drawGambleCard(rng);
    assert.ok(GAMBLE_RANKS.includes(drawn.rank));
    assert.ok(GAMBLE_SUITS.includes(drawn.suit));
  }
});

test('押注档位：按比例取整、夹到 betMin/betMax、不超过现有筹码且去重升序', () => {
  assert.deepEqual(gambleBetOptions(rules, 100), [10, 25, 50]);
  assert.deepEqual(gambleBetOptions(rules, 500), [50, 125, 200]);
  assert.deepEqual(gambleBetOptions(rules, 400), [40, 100, 200]);
  assert.deepEqual(gambleBetOptions(rules, 20), [10]);
  assert.deepEqual(gambleBetOptions(rules, 15), [10]);
  assert.deepEqual(gambleBetOptions(rules, 5), [5]);
  assert.deepEqual(gambleBetOptions(rules, 0), []);
  assert.deepEqual(gambleBetOptions(rules, -20), []);
  assert.equal(GAMBLE_START_GOLD, 100);
  const options = gambleBetOptions(rules, 100);
  assert.equal(new Set(options).size, options.length);
  assert.deepEqual([...options].sort((a, b) => a - b), options);
});

test('21 点：起手黑杰克 3×、双黑杰克平局、庄家黑杰克与平局改判胜', () => {
  // 玩家黑杰克，倍率 1：50 × 3 × 1 = 150。
  const a = dealt(['A', 'K'], ['10', '7']);
  assert.equal(a.hand.phase, 'result');
  assert.equal(a.hand.outcome, 'blackjack');
  assert.equal(a.hand.payout, 150);
  assert.equal(a.hand.net, 100);
  // 黑杰克同样乘倍率：50 × 3 × 2.5 = 375。
  const b = dealt(['A', 'K'], ['10', '7'], 50, [], { rules, mult: 2.5 });
  assert.equal(b.hand.outcome, 'blackjack');
  assert.equal(b.hand.payout, 375);
  assert.equal(b.hand.net, 325);
  // 双方黑杰克：平局退押注（不乘倍率）。
  const c = dealt(['A', 'K'], ['A', 'Q'], 50, [], { rules, mult: 4 });
  assert.equal(c.hand.outcome, 'push');
  assert.equal(c.hand.payout, 50);
  assert.equal(c.hand.net, 0);
  // 幸运符：平局改判胜，按普通胜 2× 乘倍率结算。
  const c2 = dealt(['A', 'K'], ['A', 'Q'], 50, [], { rules, mult: 2, bonus: { pushBecomesWin: 1 } });
  assert.equal(c2.hand.outcome, 'win');
  assert.equal(c2.hand.payout, 200);
  assert.equal(c2.hand.net, 150);
  // 仅庄家黑杰克：玩家输。
  const d = dealt(['10', '9'], ['A', 'K']);
  assert.equal(d.hand.outcome, 'lose');
  assert.equal(d.hand.payout, 0);
  assert.equal(d.hand.net, -50);
  // 三张 21 点不是黑杰克：7+7 要 7 到 21，停牌只按普通胜 2× 结算（庄家 10+7=17 停）。
  const e = dealt(['7', '7'], ['10', '7'], 50, ['7']);
  assert.equal(isBlackjackHand(e.hand.playerCards), false);
  gambleHit(e.hand, e.rng, { rules, mult: 1 });
  assert.equal(handTotal(e.hand.playerCards), 21);
  assert.equal(e.hand.phase, 'player');
  gambleStand(e.hand, e.rng, { rules, mult: 1 });
  assert.equal(e.hand.outcome, 'win');
  assert.equal(e.hand.payout, 100);
});

test('21 点：要牌/停牌/爆牌、庄家 17 停牌与翻倍结算', () => {
  // 玩家 18 停牌，庄家 17 停牌 → 胜。
  const a = dealt(['10', '8'], ['10', '7']);
  assert.equal(a.hand.phase, 'player');
  gambleStand(a.hand, a.rng, { rules, mult: 1 });
  assert.equal(a.hand.phase, 'result');
  assert.equal(a.hand.outcome, 'win');
  assert.equal(a.hand.payout, 100);
  assert.equal(a.hand.net, 50);
  assert.equal(a.hand.dealerCards.length, 2);
  // 玩家 19 停牌，庄家 16 补 2 到 18 → 胜。
  const b = dealt(['10', '9'], ['10', '6'], 50, ['2']);
  gambleStand(b.hand, b.rng, { rules, mult: 1 });
  assert.equal(handTotal(b.hand.dealerCards), 18);
  assert.equal(b.hand.outcome, 'win');
  // 庄家停牌线可配：dealerStandsOn 21 时庄家 16 → 补 3、2 到 21，玩家 19 输。
  const highRules = { ...rules, dealerStandsOn: 21 };
  const c = dealt(['10', '9'], ['10', '6'], 50, ['3', '2'], { rules: highRules, mult: 1 });
  gambleStand(c.hand, c.rng, { rules: highRules, mult: 1 });
  assert.equal(handTotal(c.hand.dealerCards), 21);
  assert.equal(c.hand.outcome, 'lose');
  // 要牌到 21：要牌后不能继续要牌，停牌获胜。
  const d = dealt(['10', '5'], ['10', '7'], 50, ['6']);
  assert.equal(canHitGamble(d.hand), true);
  gambleHit(d.hand, d.rng, { rules, mult: 1 });
  assert.equal(handTotal(d.hand.playerCards), 21);
  assert.equal(d.hand.phase, 'player');
  assert.equal(canHitGamble(d.hand), false);
  const again = d.hand.playerCards.length;
  gambleHit(d.hand, d.rng, { rules, mult: 1 });
  assert.equal(d.hand.playerCards.length, again);
  gambleStand(d.hand, d.rng, { rules, mult: 1 });
  assert.equal(d.hand.outcome, 'win');
  // 爆牌：16 要 8 → 24，返还 0，净 −50，且后续操作无效。
  const e = dealt(['10', '6'], ['10', '7'], 50, ['8']);
  gambleHit(e.hand, e.rng, { rules, mult: 1 });
  assert.equal(handTotal(e.hand.playerCards), 24);
  assert.equal(e.hand.phase, 'result');
  assert.equal(e.hand.outcome, 'bust');
  assert.equal(e.hand.payout, 0);
  assert.equal(e.hand.net, -50);
  assert.equal(canSurrenderGamble(e.hand), false);
  gambleStand(e.hand, e.rng, { rules, mult: 1 });
  assert.equal(e.hand.outcome, 'bust');
  // 庄家爆牌：玩家 18 停牌，庄家 16 补 K → 26 → 玩家胜。
  const f = dealt(['10', '8'], ['10', '6'], 50, ['K']);
  gambleStand(f.hand, f.rng, { rules, mult: 1 });
  assert.equal(handTotal(f.hand.dealerCards), 26);
  assert.equal(f.hand.outcome, 'win');
  // 平局：双方 18，平局返还 pushRefund（不乘倍率），幸运符改判胜。
  const g = dealt(['10', '8'], ['10', '8'], 50, [], { rules, mult: 3 });
  gambleStand(g.hand, g.rng, { rules, mult: 3 });
  assert.equal(g.hand.outcome, 'push');
  assert.equal(g.hand.payout, 50);
  assert.equal(g.hand.net, 0);
  const g2 = dealt(['10', '8'], ['10', '8'], 50, [], { rules, mult: 3, bonus: { pushBecomesWin: 1 } });
  gambleStand(g2.hand, g2.rng, { rules, mult: 3, bonus: { pushBecomesWin: 1 } });
  assert.equal(g2.hand.outcome, 'win');
  assert.equal(g2.hand.payout, 300);
});

test('21 点：翻倍（押注 ×2 只补一张）、条件限制与爆牌', () => {
  // 起手 10+6=16，翻倍补 5 → 21，庄家 10+7=17 停 → 胜，4× 押注 × 倍率。
  const d1 = dealt(['10', '6'], ['10', '7'], 50, ['5'], { rules, mult: 1.5 });
  assert.equal(canDoubleGamble(d1.hand, rules, 200), true);
  gambleDouble(d1.hand, d1.rng, { rules, mult: 1.5 });
  assert.equal(d1.hand.doubled, true);
  assert.equal(d1.hand.stake, 100);
  assert.equal(d1.hand.playerCards.length, 3);
  assert.equal(handTotal(d1.hand.playerCards), 21);
  assert.equal(d1.hand.phase, 'result');
  assert.equal(d1.hand.outcome, 'win');
  assert.equal(d1.hand.payout, 300);
  assert.equal(d1.hand.net, 200);
  // 翻倍爆牌：16 翻倍补 9 → 25，净输 2× 押注。
  const d2 = dealt(['10', '6'], ['10', '7'], 50, ['9']);
  gambleDouble(d2.hand, d2.rng, { rules, mult: 1 });
  assert.equal(d2.hand.outcome, 'bust');
  assert.equal(d2.hand.payout, 0);
  assert.equal(d2.hand.net, -100);
  // 已经要过牌后不能再翻倍；筹码不足不能翻倍；规则关闭不能翻倍。
  const d3 = dealt(['5', '4'], ['10', '7'], 50, ['2']);
  gambleHit(d3.hand, d3.rng, { rules, mult: 1 });
  assert.equal(canDoubleGamble(d3.hand, rules, 500), false);
  const d4 = dealt(['10', '6'], ['10', '7'], 50);
  assert.equal(canDoubleGamble(d4.hand, rules, 49), false);
  assert.equal(canDoubleGamble(d4.hand, rules, 50), true);
  assert.equal(canDoubleGamble(d4.hand, { ...rules, doubleDownEnabled: false }, 500), false);
  // 翻倍被规则拒绝时不做任何事（押注不变、不补牌）。
  gambleDouble(d4.hand, d4.rng, { rules: { ...rules, doubleDownEnabled: false }, mult: 1 });
  assert.equal(d4.hand.doubled, false);
  assert.equal(d4.hand.stake, 50);
  assert.equal(d4.hand.playerCards.length, 2);
  // 翻倍后平局只退 2× 押注：17 翻倍补 A 到 18，庄家 10+8=18。
  const d5 = dealt(['10', '7'], ['10', '8'], 30, ['A'], { rules, mult: 2 });
  gambleDouble(d5.hand, d5.rng, { rules, mult: 2 });
  assert.equal(handTotal(d5.hand.playerCards), 18);
  assert.equal(d5.hand.outcome, 'push');
  assert.equal(d5.hand.payout, 60);
  assert.equal(d5.hand.net, 0);
});

test('收手赔率表：低档/中档/21 点高档、见好就收加成且不乘倍率', () => {
  assert.equal(gambleSurrenderRate(rules, 4), 1.2);
  assert.equal(gambleSurrenderRate(rules, 16), 1.2);
  assert.equal(gambleSurrenderRate(rules, 17), 1.5);
  assert.equal(gambleSurrenderRate(rules, 20), 1.5);
  assert.equal(gambleSurrenderRate(rules, 21), 2.5);
  // 19 点收手：中档 1.5，倍率 4 也不放大。
  const a = dealt(['10', '9'], ['10', '7'], 50, [], { rules, mult: 4 });
  assert.equal(canSurrenderGamble(a.hand), true);
  gambleSurrender(a.hand, { rules, mult: 4 });
  assert.equal(a.hand.outcome, 'surrender');
  assert.equal(a.hand.payout, 75);
  assert.equal(a.hand.net, 25);
  // 16 点收手：低档 1.2 → 60。
  const b = dealt(['10', '6'], ['10', '7'], 50);
  gambleSurrender(b.hand, { rules, mult: 1 });
  assert.equal(b.hand.outcome, 'surrender');
  assert.equal(b.hand.payout, 60);
  // 要牌到 21 点后收手：高档 2.5 → 125。
  const c = dealt(['10', '5'], ['10', '7'], 50, ['6']);
  gambleHit(c.hand, c.rng, { rules, mult: 1 });
  assert.equal(handTotal(c.hand.playerCards), 21);
  gambleSurrender(c.hand, { rules, mult: 1 });
  assert.equal(c.hand.outcome, 'surrender');
  assert.equal(c.hand.payout, 125);
  assert.equal(c.hand.net, 75);
  // 见好就收：收手保留押注 +25% → 1.5 → 1.75，50 × 1.75 = 87.5 → 88。
  const d = dealt(['10', '9'], ['10', '7'], 50, [], { rules, mult: 1, bonus: { cashOutKeepPct: 0.25 } });
  gambleSurrender(d.hand, { rules, mult: 1, bonus: { cashOutKeepPct: 0.25 } });
  assert.equal(d.hand.payout, 88);
  // 收手后不能再收手。
  gambleSurrender(d.hand, { rules, mult: 1 });
  assert.equal(d.hand.outcome, 'surrender');
  // 平局退注倍率可配：pushRefund 0.5 → 押 50 退 25。
  const e = dealt(['10', '8'], ['10', '8'], 50, [], { rules: { ...rules, pushRefund: 0.5 }, mult: 1 });
  gambleStand(e.hand, e.rng, { rules: { ...rules, pushRefund: 0.5 }, mult: 1 });
  assert.equal(e.hand.outcome, 'push');
  assert.equal(e.hand.payout, 25);
});

test('倍率夹取与权重档位/稀有度加成', () => {
  assert.equal(clampGambleMult(rules, 0.5), 1);
  assert.equal(clampGambleMult(rules, 1), 1);
  assert.equal(clampGambleMult(rules, 2.5), 2.5);
  assert.equal(clampGambleMult(rules, 5), 5);
  assert.equal(clampGambleMult(rules, 9), 5);
  assert.equal(clampGambleMult({ ...rules, multStart: 1.5, multMax: 4 }, 1.2), 1.5);
  // 前期 / 后期权重切换（slotWeightLateAfter 16）。
  assert.deepEqual(slotWeightsForKills(rules, 0), rules.slotWeightsEarly);
  assert.deepEqual(slotWeightsForKills(rules, 15), { common: 68, rare: 30, epic: 1.5, legendary: 0.5 });
  assert.deepEqual(slotWeightsForKills(rules, 16), { common: 56, rare: 37.5, epic: 5, legendary: 1.5 });
  // 灌铅骰子：稀有以上权重 +20%（普通不变）。
  const boosted = slotWeightsForKills(rules, 0, { slotRareWeightPct: 0.2 });
  assert.equal(boosted.common, 68);
  assert.ok(Math.abs(boosted.rare - 36) < 1e-9);
  assert.ok(Math.abs(boosted.epic - 1.8) < 1e-9);
  assert.ok(Math.abs(boosted.legendary - 0.6) < 1e-9);
});

test('权重抽样分布（固定种子容差）', () => {
  const earlyRng = createRng(20261228);
  const earlyWeights = slotWeightsForKills(rules, 0);
  const counts = { common: 0, rare: 0, epic: 0, legendary: 0 };
  const symbolCounts = {};
  const samples = 8000;
  for (let i = 0; i < samples; i += 1) {
    const id = rollGambleSymbol(earlyRng, earlyWeights);
    const def = getGambleSymbol(id);
    counts[def.rarity] += 1;
    symbolCounts[id] = (symbolCounts[id] ?? 0) + 1;
  }
  const ratio = (n) => n / samples;
  assert.ok(ratio(counts.common) > 0.64 && ratio(counts.common) < 0.72, `前期普通占比 ${ratio(counts.common)}`);
  assert.ok(ratio(counts.rare) > 0.26 && ratio(counts.rare) < 0.34, `前期稀有占比 ${ratio(counts.rare)}`);
  assert.ok(ratio(counts.epic) > 0.006 && ratio(counts.epic) < 0.026, `前期史诗占比 ${ratio(counts.epic)}`);
  assert.ok(ratio(counts.legendary) > 0.001 && ratio(counts.legendary) < 0.012, `前期传说占比 ${ratio(counts.legendary)}`);
  // 同稀有度内等概率：普通四符号各约 17%。
  for (const id of ['sword', 'shield', 'heart', 'coin']) {
    assert.ok(ratio(symbolCounts[id] ?? 0) > 0.13 && ratio(symbolCounts[id] ?? 0) < 0.21, `${id} 占比 ${ratio(symbolCounts[id] ?? 0)}`);
  }
  // 后期权重（≥16 杀）：稀有以上明显提高。
  const lateRng = createRng(20261228);
  const lateWeights = slotWeightsForKills(rules, 16);
  const late = { common: 0, rare: 0, epic: 0, legendary: 0 };
  for (let i = 0; i < samples; i += 1) {
    late[getGambleSymbol(rollGambleSymbol(lateRng, lateWeights)).rarity] += 1;
  }
  assert.ok(ratio(late.common) > 0.52 && ratio(late.common) < 0.6, `后期普通占比 ${ratio(late.common)}`);
  assert.ok(ratio(late.rare) > 0.33 && ratio(late.rare) < 0.42, `后期稀有占比 ${ratio(late.rare)}`);
  assert.ok(ratio(late.epic) > 0.03 && ratio(late.epic) < 0.07, `后期史诗占比 ${ratio(late.epic)}`);
  assert.ok(ratio(late.legendary) > 0.008 && ratio(late.legendary) < 0.024, `后期传说占比 ${ratio(late.legendary)}`);
  // 总权重为 0 时回退剑。
  assert.equal(rollGambleSymbol(createRng(1), { common: 0, rare: 0, epic: 0, legendary: 0 }), 'sword');
});

test('老虎机组合：三连/两连/单格逐符号效果', () => {
  const spin = (symbols, ctx = {}, dice = 4) => resolveGambleSlot(symbols, { rules, wave: 3, kills: 3, mult: 1, ...ctx }, scriptedRng([dice]));
  // 剑：两连攻速与攻击 +10% 持续 8 秒；三连本波攻击 +25%。
  const swordPair = spin(['sword', 'sword', 'heart']);
  assert.equal(swordPair.match, 'pair');
  assert.equal(swordPair.matchSymbol, 'sword');
  assert.equal(swordPair.attackBuffPct, GAMBLE_SWORD_PAIR_PCT);
  assert.equal(swordPair.attackBuffSeconds, GAMBLE_SWORD_PAIR_SECONDS);
  assert.equal(swordPair.waveAttackPct, 0);
  assert.equal(swordPair.headline, '两连 · 剑');
  const swordTriple = spin(['sword', 'sword', 'sword']);
  assert.equal(swordTriple.match, 'triple');
  assert.equal(swordTriple.waveAttackPct, 0.25);
  assert.equal(swordTriple.attackBuffPct, 0);
  assert.equal(swordTriple.headline, '三连 · 剑');
  // 盾：两连 6% 护盾；三连本波受伤 −25% 且 12% 护盾。
  const shieldPair = spin(['shield', 'shield', 'gem']);
  assert.equal(shieldPair.shieldPct, 0.06);
  assert.equal(shieldPair.waveDrPct, 0);
  const shieldTriple = spin(['shield', 'shield', 'shield']);
  assert.equal(shieldTriple.shieldPct, 0.12);
  assert.equal(shieldTriple.waveDrPct, 0.25);
  // 心：两连 6%、三连 15% 回复。
  assert.equal(spin(['heart', 'heart', 'coin']).healPct, 0.06);
  assert.equal(spin(['heart', 'heart', 'heart']).healPct, 0.15);
  // 币：两连 20+6×波次、三连 40+12×波次，金币 = 基础 × 结算前倍率。
  const coinPair = spin(['coin', 'coin', 'sword'], { mult: 2 });
  assert.equal(coinPair.baseChips, 20 + 6 * 3);
  assert.equal(coinPair.chips, (20 + 6 * 3) * 2);
  const coinTriple = spin(['coin', 'coin', 'coin'], { mult: 1.5 });
  assert.equal(coinTriple.baseChips, 40 + 12 * 3);
  assert.equal(coinTriple.chips, Math.round((40 + 12 * 3) * 1.5));
  // 星：三连触发恩赐三选一，两连无效果。
  const starTriple = spin(['star', 'star', 'star'], { mult: 4 });
  assert.equal(starTriple.boonDraft, true);
  assert.equal(starTriple.chips, 0);
  assert.equal(starTriple.multAfter, 4);
  const starPair = spin(['star', 'star', 'sword'], { mult: 4 });
  assert.equal(starPair.boonDraft, false);
  assert.equal(starPair.summary, '无效果');
  // 骰：两连 1–6×3，三连 1–6×10；掷点来自 rng.int(1, 6)。
  const dicePair = spin(['dice', 'dice', 'heart'], {}, 5);
  assert.equal(dicePair.baseChips, 15);
  assert.equal(dicePair.chips, 15);
  assert.ok(dicePair.summary.includes('骰子掷出 5'));
  const diceTriple = spin(['dice', 'dice', 'dice'], { mult: 2 }, 6);
  assert.equal(diceTriple.baseChips, 60);
  assert.equal(diceTriple.chips, 120);
  // 宝石：单格/两连 +0.1、三连 +0.3。
  const gemSingle = spin(['gem', 'sword', 'heart'], { mult: 1 });
  assert.equal(gemSingle.match, 'mixed');
  assert.equal(gemSingle.multDelta, 0.1);
  assert.equal(gemSingle.multAfter, 1.1);
  assert.equal(spin(['gem', 'gem', 'sword'], { mult: 1 }).multDelta, 0.1);
  const gemTriple = spin(['gem', 'gem', 'gem'], { mult: 1 });
  assert.equal(gemTriple.multDelta, 0.3);
  assert.equal(gemTriple.multAfter, 1.3);
  // 骷髅：单格 −0.3、两连 −0.6（不低于 multStart）；三连厄运不扣倍率。
  const skullSingle = spin(['skull', 'sword', 'heart'], { mult: 2 });
  assert.equal(skullSingle.multDelta, -0.3);
  assert.equal(skullSingle.multAfter, 1.7);
  const skullSingleFloor = spin(['skull', 'sword', 'heart'], { mult: 1.1 });
  assert.equal(skullSingleFloor.multAfter, 1);
  assert.equal(skullSingleFloor.multDelta, -0.1);
  const skullPair = spin(['skull', 'skull', 'heart'], { mult: 3 });
  assert.equal(skullPair.multDelta, -0.6);
  assert.equal(skullPair.multAfter, 2.4);
  const skullTriple = spin(['skull', 'skull', 'skull'], { mult: 2 });
  assert.equal(skullTriple.curse, true);
  assert.equal(skullTriple.multDelta, 0);
  assert.equal(skullTriple.multAfter, 2);
  assert.equal(skullTriple.chips, 0);
  assert.ok(skullTriple.summary.includes('厄运'));
  // 骷髅单格可脱离配置改惩罚值。
  assert.equal(spin(['skull', 'sword', 'heart'], { mult: 3, rules: { ...rules, skullMultPenalty: 0.5 } }).multDelta, -0.5);
});

test('老虎机组合：倍率恩赐、金币恩赐、结算前倍率与倍率夹取', () => {
  const spin = (symbols, ctx = {}, dice = 3) => resolveGambleSlot(symbols, { rules, wave: 1, kills: 0, mult: 1, ...ctx }, scriptedRng([dice]));
  // 倍率狂人：宝石正向增量 +20%（三连 0.36、单格 0.12），骷髅扣减不放大。
  assert.equal(spin(['gem', 'gem', 'gem'], { bonus: { multSymbolPct: 0.2 } }).multDelta, 0.36);
  assert.equal(spin(['gem', 'sword', 'heart'], { bonus: { multSymbolPct: 0.2 } }).multDelta, 0.12);
  assert.equal(spin(['skull', 'sword', 'heart'], { mult: 3, bonus: { multSymbolPct: 0.2 } }).multDelta, -0.3);
  // 筹码大师：老虎机金币结算 +25%。
  const boosted = spin(['coin', 'coin', 'sword'], { bonus: { slotGoldPct: 0.25 } });
  assert.equal(boosted.baseChips, 26);
  assert.equal(boosted.chips, Math.round(26 * 1.25));
  // 同一转里既有金币又有宝石：金币按结算前倍率，倍率在结算后更新。
  const mixed = spin(['coin', 'coin', 'gem'], { mult: 2 });
  assert.equal(mixed.multBefore, 2);
  assert.equal(mixed.baseChips, 26);
  assert.equal(mixed.chips, 52);
  assert.equal(mixed.multAfter, 2.1);
  assert.equal(mixed.match, 'pair');
  // 宝石三连把倍率顶到上限：multAfter 不超过 multMax，multDelta 记录实际变化。
  const capped = spin(['gem', 'gem', 'gem'], { mult: 4.9 });
  assert.equal(capped.multBefore, 4.9);
  assert.equal(capped.multAfter, 5);
  assert.equal(capped.multDelta, 0.1);
  // 骷髅把倍率压到下限：不低于 multStart。
  assert.equal(spin(['skull', 'skull', 'skull'], { mult: 0.2 }).multAfter, 1);
  // 随机 500 转不变量：倍率夹取、金币 = 基础 × 结算前倍率、摘要非空、三格符号。
  const rng = createRng(424242);
  for (let i = 0; i < 500; i += 1) {
    const result = spinGambleSlot(rng, { rules, wave: (i % 10) + 1, kills: i, mult: 1 + (i % 7) * 0.35 });
    assert.equal(result.symbols.length, 3);
    assert.ok(result.multAfter >= rules.multStart && result.multAfter <= rules.multMax);
    assert.equal(result.chips, result.baseChips > 0 ? Math.round(result.baseChips * result.multBefore) : 0);
    assert.ok(result.summary.length > 0);
    assert.ok(result.lines.length >= 1 && result.lines.length <= 3);
    assert.ok(['triple', 'pair', 'mixed'].includes(result.match));
    if (result.match === 'triple') assert.equal(new Set(result.symbols).size, 1);
  }
});

test('老虎机触发计数、间隔与赌桌时机、同种子可复现', () => {
  assert.equal(gambleSlotEvery(rules), 8);
  assert.equal(shouldTriggerGambleSlot(0, rules), false);
  assert.equal(shouldTriggerGambleSlot(7, rules), false);
  assert.equal(shouldTriggerGambleSlot(8, rules), true);
  assert.equal(shouldTriggerGambleSlot(15, rules), false);
  assert.equal(shouldTriggerGambleSlot(16, rules), true);
  assert.equal(gambleSlotCountdown(0, rules), 8);
  assert.equal(gambleSlotCountdown(3, rules), 5);
  assert.equal(gambleSlotCountdown(7, rules), 1);
  assert.equal(gambleSlotCountdown(8, rules), 8);
  assert.equal(gambleSlotCountdown(9, rules), 7);
  assert.equal(gambleSlotEvery({ ...rules, slotEveryKills: 5 }), 5);
  assert.equal(shouldTriggerGambleSlot(10, { ...rules, slotEveryKills: 5 }), true);
  assert.equal(gambleSlotEvery({ ...rules, slotEveryKills: 0 }), 1);
  // 赌桌默认每波清场开放；tableInterval 2 时偶数波开放。
  assert.equal(shouldOpenGambleTable(rules, 1), true);
  assert.equal(shouldOpenGambleTable(rules, 3), true);
  assert.equal(shouldOpenGambleTable(rules, 0), false);
  assert.equal(shouldOpenGambleTable({ ...rules, tableInterval: 2 }, 1), false);
  assert.equal(shouldOpenGambleTable({ ...rules, tableInterval: 2 }, 2), true);
  assert.equal(shouldOpenGambleTable({ ...rules, tableInterval: 2 }, 4), true);
  // 同种子两次转动结果一致。
  const ctx = { rules, wave: 4, kills: 9, mult: 1.4 };
  const first = spinGambleSlot(createRng(998877), ctx);
  const second = spinGambleSlot(createRng(998877), ctx);
  assert.deepEqual(first, second);
});

test('破产保护：连输计数、触发条件与救济金额', () => {
  assert.equal(nextGambleLossStreak(0, 'lose'), 1);
  assert.equal(nextGambleLossStreak(1, 'bust'), 2);
  assert.equal(nextGambleLossStreak(2, 'win'), 0);
  assert.equal(nextGambleLossStreak(2, 'blackjack'), 0);
  assert.equal(nextGambleLossStreak(2, 'push'), 0);
  assert.equal(nextGambleLossStreak(2, 'surrender'), 0);
  assert.equal(nextGambleLossStreak(2, null), 0);
  // 默认：连输 2 次且筹码低于最低押注 10 时触发，每局 1 次。
  assert.equal(shouldGrantBankruptRelief(rules, 5, 2, false), true);
  assert.equal(shouldGrantBankruptRelief(rules, 9, 2, false), true);
  assert.equal(shouldGrantBankruptRelief(rules, 10, 2, false), false);
  assert.equal(shouldGrantBankruptRelief(rules, 5, 1, false), false);
  assert.equal(shouldGrantBankruptRelief(rules, 5, 2, true), false);
  assert.equal(shouldGrantBankruptRelief({ ...rules, bankruptProtection: false }, 5, 2, false), false);
  assert.equal(shouldGrantBankruptRelief({ ...rules, bankruptStreak: 3 }, 5, 2, false), false);
  assert.equal(shouldGrantBankruptRelief({ ...rules, bankruptStreak: 3 }, 5, 3, false), true);
  // 救济金 = bankruptGold + 破产保险恩赐。
  assert.equal(bankruptReliefGold(rules), 30);
  assert.equal(bankruptReliefGold(rules, { bankruptBonus: 30 }), 60);
  assert.equal(bankruptReliefGold(rules, { bankruptBonus: 60 }), 90);
  assert.equal(bankruptReliefGold({ ...rules, bankruptGold: 50 }, { bankruptBonus: -10 }), 50);
});

test('教学局：固定 10 押注免费必赢（停牌/要牌/翻倍/收手四路都赢）', () => {
  // 停牌：玩家 19，庄家 16 补 2 到 18。
  const standHand = startTeachingHand();
  assert.equal(standHand.teaching, true);
  assert.equal(standHand.free, true);
  assert.equal(standHand.bet, GAMBLE_TEACHING_BET);
  assert.equal(standHand.stake, 10);
  assert.equal(standHand.phase, 'player');
  assert.equal(handTotal(standHand.playerCards), 19);
  assert.equal(handTotal(standHand.dealerCards), 16);
  gambleStand(standHand, createRng(1), { rules, mult: 1 });
  assert.equal(handTotal(standHand.dealerCards), 18);
  assert.equal(standHand.outcome, 'win');
  assert.equal(standHand.payout, 20);
  assert.equal(standHand.net, 20);
  // 要牌：补 2 → 21，庄家补 2 → 18，胜。
  const hitHand = startTeachingHand();
  gambleHit(hitHand, createRng(1), { rules, mult: 1 });
  assert.equal(handTotal(hitHand.playerCards), 21);
  assert.equal(canHitGamble(hitHand), false);
  gambleStand(hitHand, createRng(1), { rules, mult: 1 });
  assert.equal(hitHand.outcome, 'win');
  assert.equal(hitHand.payout, 20);
  assert.equal(hitHand.net, 20);
  // 翻倍：押注 20 → 补 2 到 21，庄家 18 → 4× 押注 = 40，免费净收益 40。
  const doubleHand = startTeachingHand();
  gambleDouble(doubleHand, createRng(1), { rules, mult: 1 });
  assert.equal(doubleHand.stake, 20);
  assert.equal(doubleHand.outcome, 'win');
  assert.equal(doubleHand.payout, 40);
  assert.equal(doubleHand.net, 40);
  // 收手：19 点中档 1.5 → 15，免费净收益 15。
  const surrenderHand = startTeachingHand();
  gambleSurrender(surrenderHand, { rules, mult: 1 });
  assert.equal(surrenderHand.outcome, 'surrender');
  assert.equal(surrenderHand.payout, 15);
  assert.equal(surrenderHand.net, 15);
  // 倍率参与教学局派彩（停牌 10 × 2 × 5 = 100）。
  const multHand = startTeachingHand();
  gambleStand(multHand, createRng(1), { rules, mult: 5 });
  assert.equal(multHand.payout, 100);
  // 即使庄家停牌线改为 21：庄家 16 补两张 2 到 20 再补黑桃 10 爆牌，玩家仍赢。
  const highRules = { ...rules, dealerStandsOn: 21 };
  const highHand = startTeachingHand();
  gambleStand(highHand, createRng(1), { rules: highRules, mult: 1 });
  assert.equal(handTotal(highHand.dealerCards) > 21, true);
  assert.equal(highHand.outcome, 'win');
});

test('专属恩赐数据、规则恩赐汇总与三选一池门控', () => {
  assert.deepEqual(
    GAMBLE_BOONS.map((boon) => boon.id),
    ['loadedDice', 'luckyCharm', 'chipMaster', 'multManiac', 'cashOut', 'bankruptInsurance'],
  );
  assert.deepEqual(GAMBLE_EXCLUSIVE_IDS, GAMBLE_BOONS.map((boon) => boon.id));
  const expected = {
    loadedDice: ['slotRareWeightPct', 0.2, 2],
    luckyCharm: ['pushBecomesWin', 1, 1],
    chipMaster: ['slotGoldPct', 0.25, 3],
    multManiac: ['multSymbolPct', 0.2, 2],
    cashOut: ['cashOutKeepPct', 0.25, 2],
    bankruptInsurance: ['bankruptBonus', 30, 1],
  };
  for (const boon of GAMBLE_BOONS) {
    assert.equal(boon.exclusive, true);
    assert.equal(boon.effect.kind, 'rule');
    const [key, value, stacks] = expected[boon.id];
    assert.equal(boon.effect.key, key);
    assert.equal(boon.effect.value, value);
    assert.equal(boon.maxStacks, stacks);
  }
  // 规则恩赐汇总：多层叠加，未拥有为 0/缺省。
  const bonus = computeRuleBonus(GAMBLE_BOONS, { loadedDice: 2, chipMaster: 3, luckyCharm: 1 });
  assert.equal(bonus.slotRareWeightPct, 0.4);
  assert.equal(bonus.slotGoldPct, 0.75);
  assert.equal(bonus.pushBecomesWin, 1);
  const picked = pickGambleBonus(bonus);
  assert.deepEqual(picked, {
    pushBecomesWin: 1,
    cashOutKeepPct: 0,
    slotRareWeightPct: 0.4,
    slotGoldPct: 0.75,
    multSymbolPct: 0,
    bankruptBonus: 0,
  });
  // 三选一池：默认不放开专属恩赐；allowExclusive 后在赌坊专属恩赐中抽，满层的不再出现。
  const config = createDefaultGameConfig();
  const baseCount = config.boons.length;
  config.boons = [...config.boons, ...GAMBLE_BOONS];
  assert.equal(config.boons.length, baseCount + 6);
  const rng = createRng(31415);
  for (let i = 0; i < 60; i += 1) {
    const normal = drawBoons(rng, config, {}, 3);
    assert.equal(normal.length, 3);
    for (const boon of normal) assert.equal(boon.exclusive ?? false, false);
  }
  const gambleConfig = { ...config, boons: [...GAMBLE_BOONS] };
  const pickedBoons = drawBoons(rng, gambleConfig, {}, 3, GAMBLE_EXCLUSIVE_IDS);
  assert.equal(pickedBoons.length, 3);
  for (const boon of pickedBoons) assert.ok(GAMBLE_EXCLUSIVE_IDS.includes(boon.id));
  const stacked = drawBoons(rng, gambleConfig, { loadedDice: 2, luckyCharm: 1 }, 6, GAMBLE_EXCLUSIVE_IDS);
  assert.ok(!stacked.some((boon) => boon.id === 'loadedDice' || boon.id === 'luckyCharm'));
  assert.equal(stacked.length, 4);
  // 未放开的专属恩赐即使存在于配置里也不会进入普通池。
  const noneOpen = drawBoons(rng, gambleConfig, {}, 3);
  assert.equal(noneOpen.length, 0);
});

test('规则组闸门与默认值：gamble 只在 gamble 模式且开启时生效', () => {
  const config = createDefaultGameConfig();
  assert.equal(config.rules.gamble.enabled, false);
  assert.equal(isRuleGroupActive(config.rules, 'gamble'), false);
  config.rules.gamble.enabled = true;
  assert.equal(isRuleGroupActive(config.rules, 'gamble'), false);
  config.rules.mode = 'gamble';
  assert.equal(isRuleGroupActive(config.rules, 'gamble'), true);
  assert.equal(config.rules.gamble.tableInterval, 1);
  assert.equal(config.rules.gamble.blackjackPayout, 3);
  assert.equal(config.rules.gamble.winPayout, 2);
  assert.equal(config.rules.gamble.pushRefund, 1);
  assert.equal(config.rules.gamble.doubleDownEnabled, true);
  assert.equal(config.rules.gamble.bankruptProtection, true);
  assert.equal(config.rules.gamble.teachingHandEnabled, true);
  assert.equal(config.rules.gamble.multStart, 1);
  assert.equal(config.rules.gamble.multMax, 5);
  assert.equal(rules.slotWeightLateAfter, 16);
});

test('基础策略模拟：21 点庄家优势区间（校准用简易仿真）', () => {
  // 简易策略：点数 < 17 要牌、≥17 停牌，不翻倍不收手；统计基础赔率（3/2/1）下的期望。
  const rng = createRng(20261228);
  const hands = 6000;
  let wins = 0;
  let pushes = 0;
  let losses = 0;
  let blackjacks = 0;
  for (let i = 0; i < hands; i += 1) {
    const ctx = { rules, mult: 1 };
    const hand = startGambleHand(ctx, rng, 10);
    while (hand.phase === 'player' && handTotal(hand.playerCards) < 17) gambleHit(hand, rng, ctx);
    if (hand.phase === 'player') gambleStand(hand, rng, ctx);
    if (hand.outcome === 'blackjack') blackjacks += 1;
    if (hand.outcome === 'win' || hand.outcome === 'blackjack') wins += 1;
    else if (hand.outcome === 'push') pushes += 1;
    else losses += 1;
  }
  assert.equal(wins + pushes + losses, hands);
  const returned = (wins - blackjacks) * 2 + blackjacks * 3 + pushes * 1;
  const ev = returned / hands - 1;
  assert.ok(blackjacks / hands > 0.02 && blackjacks / hands < 0.07, `黑杰克占比 ${blackjacks / hands}`);
  assert.ok(wins / hands > 0.36 && wins / hands < 0.5, `胜率 ${wins / hands}`);
  assert.ok(ev > -0.15 && ev < 0.05, `基础策略 EV ${ev}`);
});
