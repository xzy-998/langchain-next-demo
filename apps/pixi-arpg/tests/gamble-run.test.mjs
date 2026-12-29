import test from 'node:test';
import assert from 'node:assert/strict';
import {
  casinoGoalChips,
  casinoHandsExhausted,
  casinoGoalReached,
  casinoMaxHands,
  casinoSlotEvery,
  casinoSlotWinsCountdown,
  casinoSymbolDefs,
  resolveCasinoSlot,
  shouldTriggerCasinoSlot,
  spinCasinoSlot,
} from '../src/game/gamble-run.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';
import { createRng } from '../src/game/rng.ts';
import { GAMBLE_SYMBOLS } from '../src/game/gamble.ts';

const rules = buildGameFromTemplate('gamble', { id: 'gamble-run-test', title: '赌局测试' }).rules.gamble;
const fixedRng = (value = 4) => ({ int: () => value });

// 构造赌局版老虎机上下文：默认第 3 手、0 胜、1000 筹码、倍率 ×1，可按需覆盖。
function slotCtx(overrides = {}) {
  return { rules, hand: 3, wins: 0, chips: 1000, mult: 1, ...overrides };
}

test('独立赌局目标、手数与老虎机触发节奏', () => {
  assert.equal(casinoGoalChips(rules), 300);
  assert.equal(casinoMaxHands(rules), 12);
  assert.equal(casinoSlotEvery(rules), 2);
  assert.equal(shouldTriggerCasinoSlot(0, rules), false);
  assert.equal(shouldTriggerCasinoSlot(1, rules), false);
  assert.equal(shouldTriggerCasinoSlot(2, rules), true);
  assert.equal(shouldTriggerCasinoSlot(4, rules), true);
  assert.equal(shouldTriggerCasinoSlot(3, rules), false);
  assert.equal(casinoSlotWinsCountdown(0, rules), 2);
  assert.equal(casinoSlotWinsCountdown(1, rules), 1);
  assert.equal(casinoSlotWinsCountdown(2, rules), 2);
  assert.equal(casinoGoalReached(rules, 300), true);
  assert.equal(casinoGoalReached(rules, 299), false);
  assert.equal(casinoHandsExhausted(rules, 11), false);
  assert.equal(casinoHandsExhausted(rules, 12), true);
  // 非法配置值会被钳制为至少 1，避免除零或负数手数。
  const broken = { ...rules, runGoalChips: 0, runMaxHands: 0, slotEveryWins: 0 };
  assert.equal(casinoGoalChips(broken), 1);
  assert.equal(casinoMaxHands(broken), 1);
  assert.equal(casinoSlotEvery(broken), 1);
  assert.equal(casinoSymbolDefs().length, GAMBLE_SYMBOLS.length);
});

test('赌局版老虎机：剑势与盾护写入下一手加成', () => {
  const pairSword = resolveCasinoSlot(['sword', 'sword', 'heart'], slotCtx(), fixedRng());
  assert.equal(pairSword.match, 'pair');
  assert.equal(pairSword.matchSymbol, 'sword');
  assert.equal(pairSword.headline, '两连 · 剑');
  assert.equal(pairSword.nextWinBonusPct, 0.2);
  assert.equal(pairSword.lossShieldPct, 0);
  assert.equal(pairSword.chips, 0);
  assert.equal(pairSword.multAfter, 1);

  const tripleSword = resolveCasinoSlot(['sword', 'sword', 'sword'], slotCtx(), fixedRng());
  assert.equal(tripleSword.match, 'triple');
  assert.equal(tripleSword.nextWinBonusPct, 0.5);

  const pairShield = resolveCasinoSlot(['shield', 'shield', 'coin'], slotCtx(), fixedRng());
  assert.equal(pairShield.lossShieldPct, 0.2);
  assert.equal(pairShield.nextWinBonusPct, 0);
  const tripleShield = resolveCasinoSlot(['shield', 'shield', 'shield'], slotCtx(), fixedRng());
  assert.equal(tripleShield.lossShieldPct, 0.5);
});

test('赌局版老虎机：心、币、骰、星与倍率符号结算', () => {
  // 心两连按当前筹码 10% 返现，三连 20%。
  const heartPair = resolveCasinoSlot(['heart', 'heart', 'coin'], slotCtx({ chips: 500 }), fixedRng());
  assert.equal(heartPair.chips, 50);
  const heartTriple = resolveCasinoSlot(['heart', 'heart', 'heart'], slotCtx({ chips: 500 }), fixedRng());
  assert.equal(heartTriple.chips, 100);

  // 币两连基础 20+6×手数，三连 40+12×手数，并乘当前倍率与金币加成。
  const coinPair = resolveCasinoSlot(['coin', 'coin', 'heart'], slotCtx({ hand: 3, mult: 2 }), fixedRng());
  assert.equal(coinPair.baseChips, 38);
  assert.equal(coinPair.chips, 76);
  const coinTriple = resolveCasinoSlot(['coin', 'coin', 'coin'], slotCtx({ hand: 3, mult: 1 }), fixedRng());
  assert.equal(coinTriple.baseChips, 76);
  assert.equal(coinTriple.chips, 76);
  const boosted = resolveCasinoSlot(['coin', 'coin', 'heart'], slotCtx({ hand: 3, mult: 2, bonus: { slotGoldPct: 0.25 } }), fixedRng());
  assert.equal(boosted.chips, 95);

  // 骰两连 1–6 ×3、三连 ×10，点数由 rng 决定。
  const dicePair = resolveCasinoSlot(['dice', 'dice', 'coin'], slotCtx(), fixedRng(4));
  assert.equal(dicePair.baseChips, 12);
  assert.equal(dicePair.chips, 12);
  const diceTriple = resolveCasinoSlot(['dice', 'dice', 'dice'], slotCtx(), fixedRng(6));
  assert.equal(diceTriple.baseChips, 60);

  // 星三连只翻倍下一手胜局收益，不直接给筹码或倍率。
  const starTriple = resolveCasinoSlot(['star', 'star', 'star'], slotCtx(), fixedRng());
  assert.equal(starTriple.doubleNextWin, true);
  assert.equal(starTriple.chips, 0);
  assert.equal(starTriple.multAfter, 1);
  const starPair = resolveCasinoSlot(['star', 'star', 'heart'], slotCtx(), fixedRng());
  assert.equal(starPair.doubleNextWin, false);

  // 宝石单格 +0.1，受 multSymbolPct 加成放大；三连 +0.3。
  const gemSingle = resolveCasinoSlot(['gem', 'heart', 'coin'], slotCtx({ mult: 1 }), fixedRng());
  assert.equal(gemSingle.multDelta, 0.1);
  assert.equal(gemSingle.multAfter, 1.1);
  const gemBoosted = resolveCasinoSlot(['gem', 'gem', 'heart'], slotCtx({ mult: 1, bonus: { multSymbolPct: 0.2 } }), fixedRng());
  assert.equal(gemBoosted.multDelta, 0.12);
  assert.equal(gemBoosted.multAfter, 1.12);
  const gemTriple = resolveCasinoSlot(['gem', 'gem', 'gem'], slotCtx({ mult: 1 }), fixedRng());
  assert.equal(gemTriple.multDelta, 0.3);
});

test('赌局版老虎机：骷髅扣倍率且三连厄运压回初始倍率', () => {
  const skullSingle = resolveCasinoSlot(['skull', 'heart', 'coin'], slotCtx({ mult: 3 }), fixedRng());
  assert.equal(skullSingle.curse, false);
  assert.equal(skullSingle.multAfter, 2.7);
  assert.equal(skullSingle.chips, 0);

  const skullPair = resolveCasinoSlot(['skull', 'skull', 'heart'], slotCtx({ mult: 3 }), fixedRng());
  assert.equal(skullPair.match, 'pair');
  assert.equal(skullPair.multAfter, 2.4);

  const skullTriple = resolveCasinoSlot(['skull', 'skull', 'skull'], slotCtx({ mult: 3 }), fixedRng());
  assert.equal(skullTriple.match, 'triple');
  assert.equal(skullTriple.curse, true);
  assert.equal(skullTriple.multAfter, rules.multStart);
  assert.equal(skullTriple.chips, 0);

  // 倍率下限为 multStart：低倍率再被骷髅扣减也不会低于初始倍率。
  const clamped = resolveCasinoSlot(['skull', 'heart', 'coin'], slotCtx({ mult: 1 }), fixedRng());
  assert.equal(clamped.multAfter, rules.multStart);
});

test('赌局版老虎机：随机转轮结果字段一致且可复现', () => {
  const valid = new Set(GAMBLE_SYMBOLS.map((symbol) => symbol.id));
  for (let index = 0; index < 80; index += 1) {
    const rng = createRng(7000 + index);
    const result = spinCasinoSlot(rng, slotCtx({ hand: 1 + (index % 12), wins: index }));
    assert.equal(result.symbols.length, 3);
    for (const symbol of result.symbols) assert.ok(valid.has(symbol));
    const counts = new Map();
    for (const symbol of result.symbols) counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
    const triple = [...counts.entries()].find(([, count]) => count >= 3);
    const pair = [...counts.entries()].find(([, count]) => count === 2);
    assert.equal(result.match, triple ? 'triple' : pair ? 'pair' : 'mixed');
    assert.equal(result.matchSymbol, triple ? triple[0] : pair ? pair[0] : null);
    assert.ok(Number.isFinite(result.chips) && result.chips >= 0);
    assert.ok(result.multAfter >= rules.multStart && result.multAfter <= rules.multMax);
    if (result.curse) assert.equal(result.symbols.join(','), 'skull,skull,skull');
    assert.ok(result.summary.length > 0);
  }
  const a = spinCasinoSlot(createRng(4242), slotCtx());
  const b = spinCasinoSlot(createRng(4242), slotCtx());
  assert.deepEqual(a, b, '同种子与同上下文的老虎机结果应完全可复现');
});
