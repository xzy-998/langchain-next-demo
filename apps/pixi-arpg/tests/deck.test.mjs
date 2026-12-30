import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_DECK_RULES } from '../src/game/rule-groups.ts';
import { isRuleBoonKey } from '../src/game/rule-meta.ts';
import { DEFAULT_DECK_CONTENT } from '../src/game/deck-content.ts';
import {
  DECK_ASCENSION,
  DECK_BASE_MAX_HP,
  DECK_BOSSES,
  DECK_CARDS,
  DECK_ENEMIES,
  DECK_EXCLUSIVE_IDS,
  DECK_GOLD_IDOL_BATTLE_GOLD_PCT,
  DECK_RELICS,
  DECK_STARTING_RELIC,
  EMPTY_DECK_BONUS,
  activeAscensionDefs,
  ascensionTargets,
  collectDeckBonus,
  createDeckRun,
  deckAutoBattle,
  deckAutoPlayTurn,
  deckAutoResolve,
  deckCampHealAmount,
  deckCampRest,
  deckCampUpgrade,
  deckCardCost,
  deckCardDesc,
  deckCardName,
  deckCardUpgradable,
  deckCardValues,
  deckChooseReward,
  deckCreateBattle,
  deckEliteEncounter,
  deckEndTurn,
  deckEnemyAct,
  deckFloorPlan,
  deckIncomingDamage,
  deckIntentPreview,
  deckNormalEncounter,
  deckPlayCard,
  deckRewardScore,
  deckRewardWeights,
  deckResolveBattle,
  deckSkipReward,
  deckSummary,
  findDeckBoss,
  findDeckCard,
  findDeckEnemy,
  getDeckBoss,
  getDeckCard,
  getDeckEnemy,
  getDeckRelic,
  pickDeckBonus,
  rollDeckRelic,
} from '../src/game/deck.ts';

// ---------------------------------------------------------------------------
// 测试辅助
// ---------------------------------------------------------------------------

// 组装启用了牌组规则的规则对象。
function rulesWith(overrides = {}) {
  return { ...DEFAULT_DECK_RULES, enabled: true, ...overrides };
}

// 创建一局并返回规则与整局状态。
function makeRun({ seed = 11, rules = {}, content = undefined, options = {} } = {}) {
  const merged = rulesWith(rules);
  return { rules: merged, run: createDeckRun(merged, content, { seed, ...options }) };
}

// 把自定义敌人定义并入默认内容包后开一局（自定义敌人的意图推进需要在内容包里查到定义）。
function makeRunWithDefs(defs, { seed = 11, rules = {}, options = {} } = {}) {
  const content = { ...DEFAULT_DECK_CONTENT, enemies: [...DEFAULT_DECK_CONTENT.enemies, ...defs] };
  const merged = rulesWith(rules);
  return { rules: merged, run: createDeckRun(merged, content, { seed, ...options }), content };
}

// 为一次测试生成新的卡牌实例（uid 递增避免冲突）。
function inst(run, spec) {
  const upgraded = spec.endsWith('+');
  const cardId = upgraded ? spec.slice(0, -1) : spec;
  return { uid: `t${run.nextUid++}`, cardId, upgraded };
}

// 给战斗手工摆放手牌（'strike+' 表示已升级）。
function dealHand(run, specs) {
  run.battle.hand = specs.map((spec) => inst(run, spec));
  return run.battle.hand;
}

// 把战斗替换成单只指定敌人（用于精确验证意图与数值）。
function forceEnemy(run, def, overrides = {}) {
  const list = def.phase1 ?? def.intents ?? [];
  const hp = overrides.hp ?? def.hp;
  const enemy = {
    uid: `${def.id}#0`,
    defId: def.id,
    name: def.name,
    hp,
    maxHp: overrides.maxHp ?? def.hp,
    block: 0,
    strength: 0,
    vulnerable: 0,
    weak: 0,
    burn: 0,
    intentIndex: 0,
    cycle: 0,
    phase: 1,
    phase2AtPct: def.phase2AtPct ?? 0,
    isElite: false,
    isBoss: Boolean(def.phase1),
    damageMul: 1,
    alive: true,
    intent: list[0] ?? { kind: 'unknown' },
    ...overrides,
  };
  run.battle.enemies = [enemy];
  return enemy;
}

// 只有一位首领的短局：可指定首领所在层与总层数。
function bossRun(bossId, { seed = 5, ascension = 0, floors = 1, bossFloor = floors, rules = {} } = {}) {
  return makeRun({
    seed,
    rules: { floors, bossFloor, eliteFloors: [], campFloors: [], bossPool: [bossId], ascension, ...rules },
    options: { ascension },
  });
}

// 木桩敌人定义：不行动、高生命，便于验证卡牌效果。
function dummyDef(hp = 999) {
  return { id: 'dummy', name: '木桩', hp, intents: [{ kind: 'unknown' }] };
}

// 清空手牌后结束回合（只验证意图与敌人行为时使用，避免抽到的灼伤/伤口牌干扰玩家生命）。
function endClean(run, rules) {
  run.battle.hand = [];
  deckEndTurn(run, rules);
}

// 用一张 spark 击杀木桩，直接拿到该层战斗胜利后的奖励（用于奖励权重/保底测试）。
function winReward(run, rules) {
  const enemy = forceEnemy(run, dummyDef(1));
  run.battle.energy = 3;
  run.battle.hand = [inst(run, 'spark')];
  const result = deckPlayCard(run, run.battle.hand[0].uid, enemy.uid, rules);
  assert.equal(result.ok, true);
  return run.reward;
}

// 在指定卡牌上验证“出牌一次”的结果。
function playCase(cardId, { upgraded = false, enemy = dummyDef(999), enemyState = {}, energy = 3, hp = 100, block = 0 } = {}) {
  const { rules, run } = makeRun({ seed: 3 });
  const battle = run.battle;
  const target = forceEnemy(run, enemy, enemyState);
  battle.energy = energy;
  battle.block = block;
  battle.playerHp = hp;
  const card = inst(run, upgraded ? `${cardId}+` : cardId);
  battle.hand = [card];
  const result = deckPlayCard(run, card.uid, target.uid, rules);
  return { rules, run, battle, enemy: target, card, result };
}

// 近似断言（浮点权重比较用）。
function assertClose(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= eps, `期望 ${expected}，实际 ${actual}`);
}

// 复刻 deck.ts 内置 xorshift32 随机数：用于挑选确定性的整局随机数状态，验证额外掉落判定与随机数消耗次数。
function deckRandomStep(state) {
  let s = state | 0;
  if (s === 0) s = 0x9e3779b9;
  s ^= s << 13;
  s ^= s >>> 17;
  s ^= s << 5;
  return { state: s | 0, value: (s >>> 0) / 4294967296 };
}

// 找到初始随机数状态，使第 2 次随机数（第 1 次给必掉遗物判定）落在 [min, max)。
function findRngStateSecond(min, max) {
  for (let s = 1; s < 200000; s++) {
    const first = deckRandomStep(s);
    const second = deckRandomStep(first.state);
    if (second.value >= min && second.value < max) return s;
  }
  throw new Error('未找到合适的随机数状态');
}

// 从初始状态推进 steps 次随机数后的状态（用于校验随机数消耗次数）。
function rngAfter(state, steps) {
  let cur = state;
  for (let i = 0; i < steps; i++) cur = deckRandomStep(cur).state;
  return cur;
}

// ---------------------------------------------------------------------------
// 一、专属遗物与规则加成
// ---------------------------------------------------------------------------

test('牌组专属遗物：10 枚均为专属圣遗物，编号、层数、规则键与附加效果固定', () => {
  assert.equal(DECK_RELICS.length, 10);
  assert.deepEqual(
    [...DECK_EXCLUSIVE_IDS],
    ['thornPendant', 'energyCore', 'emberTome', 'drawCharm', 'blockMaster', 'cardSoul', 'fortuneCoin', 'gamblerDice', 'goldIdol', 'sageStone'],
  );
  assert.deepEqual(
    DECK_RELICS.map((relic) => relic.effect.key).sort(),
    ['blockRetainPct', 'extraDrawPerTurn', 'healAfterBattlePct', 'luck', 'luck', 'luck', 'luck', 'rareWeightPct', 'refundEnergyOnBigCard', 'thornOnHit'],
  );
  // 主效果键与数值表（黄金神像主效果为 luck +2，战斗金币加成由 collectDeckBonus 单独汇总）。
  assert.deepEqual(
    Object.fromEntries(DECK_RELICS.map((relic) => [relic.id, [relic.effect.key, relic.effect.value]])),
    {
      thornPendant: ['thornOnHit', 3],
      energyCore: ['refundEnergyOnBigCard', 1],
      emberTome: ['healAfterBattlePct', 0.05],
      drawCharm: ['extraDrawPerTurn', 1],
      blockMaster: ['blockRetainPct', 0.25],
      cardSoul: ['rareWeightPct', 0.1],
      fortuneCoin: ['luck', 8],
      gamblerDice: ['luck', 5],
      goldIdol: ['luck', 2],
      sageStone: ['luck', 6],
    },
  );
  // 附加效果表：命运骰子 +5% 稀有牌权重，贤者之石 +5% 战后回复，其余遗物没有附加效果。
  const extras = Object.fromEntries(
    DECK_RELICS.filter((relic) => (relic.extraEffects ?? []).length > 0).map((relic) => [
      relic.id,
      relic.extraEffects.map((effect) => [effect.key, effect.value]),
    ]),
  );
  assert.deepEqual(extras, {
    gamblerDice: [['rareWeightPct', 0.05]],
    sageStone: [['healAfterBattlePct', 0.05]],
  });
  assert.deepEqual(DECK_RELICS.map((relic) => relic.maxStacks), [2, 1, 3, 1, 2, 2, 2, 2, 3, 1]);
  for (const relic of DECK_RELICS) {
    assert.equal(relic.exclusive, true);
    assert.equal(relic.relic, true, `${relic.id} 应带圣遗物标记`);
    assert.equal(relic.effect.kind, 'rule');
    assert.ok(isRuleBoonKey(relic.effect.key), `${relic.id} 主效果键 ${relic.effect.key} 不是合法规则键`);
    for (const extra of relic.extraEffects ?? []) {
      assert.equal(extra.kind, 'rule');
      assert.ok(isRuleBoonKey(extra.key), `${relic.id} 附加效果键 ${extra.key} 不是合法规则键`);
    }
    assert.ok(relic.name && relic.glyph && relic.desc && relic.flavor);
    assert.equal([...relic.glyph].length, 1, `${relic.id} 字形应为单字`);
    assert.equal(typeof relic.color, 'number');
    assert.equal(getDeckRelic(relic.id), relic);
    assert.equal(getDeckRelic(relic.id)?.name, relic.name);
  }
  assert.equal(new Set(DECK_EXCLUSIVE_IDS).size, 10, '遗物编号不应重复');
  assert.equal(new Set(DECK_RELICS.map((relic) => relic.name)).size, 10, '遗物名称不应重复');
  assert.equal(getDeckRelic('not-a-relic'), undefined);
  assert.equal(DECK_STARTING_RELIC, 'thornPendant');
});

test('collectDeckBonus 按层数累加主效果与附加效果，pickDeckBonus 读取外部规则表', () => {
  const one = collectDeckBonus({ thornPendant: 1 });
  assert.deepEqual(one, { ...EMPTY_DECK_BONUS, thornOnHit: 3 });
  const all = collectDeckBonus({ thornPendant: 2, energyCore: 1, emberTome: 3, drawCharm: 1, blockMaster: 2, cardSoul: 2 });
  assert.equal(all.thornOnHit, 6);
  assert.equal(all.refundEnergyOnBigCard, 1);
  assertClose(all.healAfterBattlePct, 0.15);
  assert.equal(all.extraDrawPerTurn, 1);
  assertClose(all.blockRetainPct, 0.5);
  assertClose(all.rareWeightPct, 0.2);
  // 幸运系遗物：luck 走通用规则键，附加效果一并累加，黄金神像另计 battleGoldPct。
  assert.deepEqual(collectDeckBonus({ fortuneCoin: 2 }), { ...EMPTY_DECK_BONUS, luck: 16 });
  assert.deepEqual(collectDeckBonus({ gamblerDice: 2 }), { ...EMPTY_DECK_BONUS, luck: 10, rareWeightPct: 0.1 });
  assert.deepEqual(collectDeckBonus({ goldIdol: 3 }), { ...EMPTY_DECK_BONUS, luck: 6, battleGoldPct: 0.6 });
  assert.deepEqual(collectDeckBonus({ sageStone: 1 }), { ...EMPTY_DECK_BONUS, luck: 6, healAfterBattlePct: 0.05 });
  const mixed = collectDeckBonus({ fortuneCoin: 2, gamblerDice: 2, goldIdol: 1, sageStone: 1 });
  assert.equal(mixed.luck, 34, '16 + 10 + 2 + 6');
  assertClose(mixed.rareWeightPct, 0.1);
  assertClose(mixed.battleGoldPct, 0.2);
  assertClose(mixed.healAfterBattlePct, 0.05);
  // 未知 id 与 0 层不计入。
  assert.deepEqual(collectDeckBonus({ unknownRelic: 3, thornPendant: 0 }), EMPTY_DECK_BONUS);
  // pickDeckBonus：缺省与非法值按 0 处理，luck 与 battleGoldPct 同样可读。
  assert.deepEqual(pickDeckBonus(undefined), EMPTY_DECK_BONUS);
  assert.deepEqual(pickDeckBonus({ thornOnHit: 6, extraDrawPerTurn: 1, blockRetainPct: Number.NaN }), {
    ...EMPTY_DECK_BONUS,
    thornOnHit: 6,
    extraDrawPerTurn: 1,
  });
  assert.equal(pickDeckBonus({ rareWeightPct: 0.3 }).rareWeightPct, 0.3);
  const picked = pickDeckBonus({ luck: 12, battleGoldPct: 0.4, rareWeightPct: 0.3 });
  assert.equal(picked.luck, 12);
  assert.equal(picked.battleGoldPct, 0.4);
  assert.equal(picked.rareWeightPct, 0.3);
  assert.equal(pickDeckBonus({ luck: Number.NaN, battleGoldPct: 0.4 }).luck, 0);
  assert.equal(pickDeckBonus({ luck: Number.NaN, battleGoldPct: 0.4 }).battleGoldPct, 0.4);
});

// ---------------------------------------------------------------------------
// 二、卡牌数值与升级
// ---------------------------------------------------------------------------

test('卡牌费用与升级：drawArt+ 与 battleSpirit+ 变为 0 费，X 费返回 -1', () => {
  assert.equal(deckCardCost(getDeckCard('strike'), false), 1);
  assert.equal(deckCardCost(getDeckCard('bash'), false), 2);
  assert.equal(deckCardCost(getDeckCard('drawArt'), false), 1);
  assert.equal(deckCardCost(getDeckCard('drawArt'), true), 0);
  assert.equal(deckCardCost(getDeckCard('battleSpirit'), true), 0);
  assert.equal(deckCardCost(getDeckCard('annihilate'), true), 3);
  const xCard = { ...getDeckCard('strike'), id: 'xStrike', cost: 'X', values: { damage: 5, upgradeDelta: { cost: -1 } } };
  assert.equal(deckCardCost(xCard, false), -1);
  assert.equal(deckCardCost(xCard, true), -1);
});

test('卡牌升级数值：22 张可升级牌全部有可读的升级变化', () => {
  const playable = DECK_CARDS.filter((card) => card.type !== 'status');
  assert.equal(playable.length, 22);
  for (const def of playable) {
    assert.equal(deckCardUpgradable(def), true, `${def.name} 应可升级`);
    const base = deckCardValues(def, false);
    const plus = deckCardValues(def, true);
    const costChanged = deckCardCost(def, true) !== deckCardCost(def, false);
    const valueChanged = JSON.stringify({ ...base, upgradeDelta: undefined }) !== JSON.stringify({ ...plus, upgradeDelta: undefined });
    assert.ok(costChanged || valueChanged, `${def.name} 升级后没有任何变化`);
  }
  assert.equal(deckCardValues(getDeckCard('strike'), true).damage, 9);
  assert.equal(deckCardValues(getDeckCard('defend'), true).block, 8);
  assert.deepEqual(
    { ...deckCardValues(getDeckCard('bash'), true), upgradeDelta: undefined },
    { damage: 10, vulnerable: 3, upgradeDelta: undefined },
  );
  const comboPlus = deckCardValues(getDeckCard('combo'), true);
  assert.equal(comboPlus.damage, 6);
  assert.equal(comboPlus.hits, 2);
  const execPlus = deckCardValues(getDeckCard('execute'), true);
  assert.equal(execPlus.damage, 16);
  assert.equal(execPlus.special, 0.3);
  const burstPlus = deckCardValues(getDeckCard('emberBurst'), true);
  assert.equal(burstPlus.energy, 3);
  assert.equal(burstPlus.special, 3);
  const hourglassPlus = deckCardValues(getDeckCard('hourglass'), true);
  assert.equal(hourglassPlus.energy, 1);
  assert.equal(hourglassPlus.draw, 3);
  assert.equal(deckCardValues(getDeckCard('twinBlade'), true).special, 6);
  assert.equal(deckCardValues(getDeckCard('incinerate'), true).damage, 26);
  assert.equal(deckCardValues(getDeckCard('undyingEmber'), true).heal, 5);
  assert.equal(deckCardValues(getDeckCard('battleSpirit'), true).strength, 1);
  assert.equal(deckCardValues(getDeckCard('emberEcho'), true).block, 2);
  assert.equal(deckCardValues(getDeckCard('drain'), true).heal, 6);
  assert.equal(deckCardValues(getDeckCard('flameSlash'), true).burn, 3);
  assert.equal(deckCardValues(getDeckCard('curseVuln'), true).vulnerable, 3);
  assert.equal(deckCardValues(getDeckCard('annihilate'), true).damage, 40);
  assert.equal(deckCardValues(getDeckCard('ironWall'), true).block, 16);
  assert.equal(deckCardValues(getDeckCard('emberShield'), true).block, 7);
  assert.equal(deckCardValues(getDeckCard('whirl'), true).damage, 12);
  assert.equal(deckCardValues(getDeckCard('sweep'), true).damage, 8);
  assert.equal(deckCardValues(getDeckCard('spark'), true).damage, 10);
  // 状态牌不可升级。
  for (const id of ['wound', 'burn']) {
    assert.equal(deckCardUpgradable(getDeckCard(id)), false);
    assert.equal(deckCardName(getDeckCard(id), true), `${getDeckCard(id).name}+`);
  }
});

test('自定义卡牌升级：缺少 upgradeDelta 时按 campUpgradePct 放大并至少 +1', () => {
  const custom = {
    id: 'customHeavy',
    name: '自定义重击',
    glyph: '自',
    color: 0xffffff,
    rarity: 0,
    type: 'attack',
    cost: 2,
    target: 'enemy',
    values: { damage: 10, block: 5, heal: 1, draw: 1, energy: 1 },
    desc: '造成 10 点伤害。',
    flavor: '',
  };
  const plus = deckCardValues(custom, true, 0.4);
  assert.equal(plus.damage, 14);
  assert.equal(plus.block, 7);
  assert.equal(plus.heal, 2);
  assert.equal(plus.draw, 1);
  assert.equal(plus.energy, 1);
  assert.equal(deckCardDesc(custom, true, 0.4), '造成 10 点伤害。');
});

test('升级后卡牌描述数字同步替换', () => {
  assert.equal(deckCardName(getDeckCard('strike'), true), '打击+');
  assert.equal(deckCardName(getDeckCard('strike'), false), '打击');
  assert.equal(deckCardDesc(getDeckCard('strike'), true), '造成 9 点伤害。');
  assert.equal(deckCardDesc(getDeckCard('bash'), true), '造成 10 点伤害，施加 3 层易伤。');
  assert.equal(deckCardDesc(getDeckCard('combo'), true), '造成 6 点伤害 2 次。');
  assert.equal(deckCardDesc(getDeckCard('execute'), true), '造成 16 点伤害；若目标生命低于 30%，改为 32 点。');
  assert.equal(deckCardDesc(getDeckCard('emberBurst'), true), '失去 3 点生命，获得 3 点能量。');
  assert.equal(deckCardDesc(getDeckCard('twinBlade'), true), '能力：每回合打出的第一张攻击牌伤害 +6。');
  assert.equal(deckCardDesc(getDeckCard('flameSlash'), true), '造成 17 点伤害，施加 3 层灼伤。');
  assert.equal(deckCardDesc(getDeckCard('hourglass'), true), '本回合获得 1 点能量，抽 3 张牌。');
  assert.equal(deckCardDesc(getDeckCard('drawArt'), true), '抽 2 张牌。');
  assert.equal(deckCardDesc(getDeckCard('strike'), false), '造成 6 点伤害。');
});

// ---------------------------------------------------------------------------
// 三、层数与遭遇编成
// ---------------------------------------------------------------------------

test('默认 12 层计划：首领 4/8/12、营地 5/9/11、其余普通战', () => {
  const plan = deckFloorPlan(rulesWith());
  assert.equal(plan.length, 12);
  assert.deepEqual(
    plan.map((entry) => entry.kind),
    ['normal', 'normal', 'normal', 'boss', 'camp', 'normal', 'normal', 'boss', 'camp', 'normal', 'camp', 'boss'],
  );
  assert.equal(plan[0].enemyIds.join(','), 'spireCultist,spireCultist');
  assert.equal(plan[1].enemyIds.length, 2);
  assert.equal(plan[2].enemyIds.length, 2);
  assert.equal(plan[5].enemyIds.length, 3);
  assert.equal(plan[6].enemyIds.length, 3);
  assert.equal(plan[9].enemyIds.length, 4);
  for (const entry of plan) {
    if (entry.kind !== 'normal') continue;
    for (const id of entry.enemyIds) {
      assert.ok(['spireCultist', 'mawBeast', 'knifeThrower'].includes(id), `普通战出现非普通敌人 ${id}`);
    }
  }
  assert.equal(plan[3].bossId, 'archivist');
  assert.equal(plan[7].bossId, 'bellkeeper');
  assert.equal(plan[11].bossId, 'spirelord');
  assert.equal(plan[1].enemyIds.join(','), 'spireCultist,mawBeast');
  assert.equal(plan[2].enemyIds.join(','), 'mawBeast,knifeThrower');
});

test('楼层计划：多余精英层保留精英战，单首领/双首领按 R7 口径落位', () => {
  const planWithExtraElite = deckFloorPlan(rulesWith({ eliteFloors: [4, 8, 10], campFloors: [5, 9, 11] }));
  assert.equal(planWithExtraElite[3].kind, 'boss');
  assert.equal(planWithExtraElite[3].bossId, 'archivist');
  assert.equal(planWithExtraElite[7].kind, 'boss');
  assert.equal(planWithExtraElite[7].bossId, 'bellkeeper');
  assert.equal(planWithExtraElite[9].kind, 'elite');
  assert.ok(['eliteKnight', 'eliteWitch'].includes(planWithExtraElite[9].enemyIds[0]));
  assert.equal(planWithExtraElite[9].enemyIds.length, 2);
  assert.equal(planWithExtraElite[11].bossId, 'spirelord');
  // 只有 1 位首领：精英层全部保留为精英战，首领只在 bossFloor。
  const single = deckFloorPlan(rulesWith({ bossPool: ['spirelord'] }));
  assert.equal(single[3].kind, 'elite');
  assert.equal(single[7].kind, 'elite');
  assert.equal(single[11].kind, 'boss');
  assert.equal(single[11].bossId, 'spirelord');
  // 2 位首领：第 1 位落在第 4 层，第 8 层保留精英战，最后一位在 12 层。
  const pair = deckFloorPlan(rulesWith({ bossPool: ['archivist', 'spirelord'] }));
  assert.equal(pair[3].bossId, 'archivist');
  assert.equal(pair[7].kind, 'elite');
  assert.equal(pair[11].bossId, 'spirelord');
});

test('楼层计划：营地与精英重叠时按精英战处理，自定义层数生效', () => {
  const overlap = deckFloorPlan(rulesWith({ eliteFloors: [5, 8], campFloors: [5, 9, 11] }));
  assert.equal(overlap[4].kind, 'boss');
  assert.equal(overlap[4].bossId, 'archivist');
  assert.equal(overlap[8].kind, 'camp');
  const custom = deckFloorPlan(rulesWith({ floors: 6, bossFloor: 6, eliteFloors: [2], campFloors: [3], bossPool: ['bellkeeper'] }));
  assert.equal(custom.length, 6);
  assert.deepEqual(
    custom.map((entry) => entry.kind),
    ['normal', 'elite', 'camp', 'normal', 'normal', 'boss'],
  );
  assert.equal(custom[5].bossId, 'bellkeeper');
  // 精英与普通编成可单独调用。
  assert.deepEqual(deckNormalEncounter(1), ['spireCultist', 'spireCultist']);
  assert.equal(deckNormalEncounter(10).length, 4);
  assert.deepEqual(deckEliteEncounter(4), ['eliteWitch', 'mawBeast']);
  assert.deepEqual(deckEliteEncounter(5), ['eliteKnight', 'knifeThrower']);
});

// ---------------------------------------------------------------------------
// 四、创建整局
// ---------------------------------------------------------------------------

test('createDeckRun：起始牌组 10 张、100 生命、荆棘吊坠与第 1 层战斗', () => {
  const { rules, run } = makeRun({ seed: 21 });
  assert.equal(DECK_BASE_MAX_HP, 100);
  assert.equal(run.maxHp, 100);
  assert.equal(run.hp, 100);
  assert.equal(run.gold, 0);
  assert.equal(run.ascension, 0);
  assert.equal(run.phase, 'battle');
  assert.equal(run.floor, 1);
  assert.deepEqual(run.relics, { thornPendant: 1 });
  assert.equal(run.bonusAuto, true);
  assert.equal(run.bonus.thornOnHit, 3);
  assert.equal(run.deck.length, 10);
  const counts = {};
  for (const card of run.deck) counts[card.cardId] = (counts[card.cardId] ?? 0) + 1;
  assert.deepEqual(counts, { strike: 5, defend: 4, bash: 1 });
  assert.equal(new Set(run.deck.map((card) => card.uid)).size, 10);
  assert.equal(run.plan.length, 12);
  const battle = run.battle;
  assert.equal(battle.floor, 1);
  assert.equal(battle.kind, 'normal');
  assert.equal(battle.turn, 1);
  assert.equal(battle.energy, rules.energy);
  assert.equal(battle.maxEnergy, 3);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.drawPile.length, 5);
  assert.equal(battle.discardPile.length, 0);
  assert.equal(battle.exhaustPile.length, 0);
  assert.equal(battle.result, 'ongoing');
  assert.equal(battle.enemies.length, 2);
  for (const enemy of battle.enemies) {
    assert.equal(enemy.defId, 'spireCultist');
    assert.equal(enemy.hp, 24);
    assert.equal(enemy.maxHp, 24);
    assert.equal(enemy.intent.kind, 'buff');
    assert.equal(deckIntentPreview(enemy, battle).label, '力量 +2');
  }
  // 牌堆 + 手牌守恒。
  const all = [...battle.hand, ...battle.drawPile, ...battle.discardPile, ...battle.exhaustPile];
  assert.equal(all.length, 10);
  assert.deepEqual(new Set(all.map((card) => card.uid)), new Set(run.deck.map((card) => card.uid)));
});

test('createDeckRun：种子可复现、外部加成与开局遗物可配置', () => {
  const a = createDeckRun(rulesWith(), undefined, { seed: 99 });
  const b = createDeckRun(rulesWith(), undefined, { seed: 99 });
  const c = createDeckRun(rulesWith(), undefined, { seed: 101 });
  assert.deepEqual(a.battle.drawPile.map((card) => card.cardId), b.battle.drawPile.map((card) => card.cardId));
  assert.deepEqual(a.battle.hand.map((card) => card.cardId), b.battle.hand.map((card) => card.cardId));
  let differs = false;
  for (let seed = 100; seed < 120 && !differs; seed++) {
    const other = createDeckRun(rulesWith(), undefined, { seed });
    differs = other.battle.hand.map((card) => card.cardId).join(',') !== a.battle.hand.map((card) => card.cardId).join(',');
  }
  assert.ok(differs, '不同种子应产生不同的起手顺序');
  // 不带开局遗物。
  const bare = createDeckRun(rulesWith(), undefined, { seed: 1, startRelic: null });
  assert.deepEqual(bare.relics, {});
  assert.equal(bare.bonusAuto, true);
  assert.equal(bare.bonus.thornOnHit, 0);
  // 更换开局遗物：能量核心。
  const core = createDeckRun(rulesWith(), undefined, { seed: 1, startRelic: 'energyCore' });
  assert.deepEqual(core.relics, { energyCore: 1 });
  assert.equal(core.bonus.refundEnergyOnBigCard, 1);
  // 外部规则加成（bonusAuto=false）+ 抽牌护符效果：起手 6 张。
  const drawRun = createDeckRun(rulesWith(), undefined, { seed: 1, bonus: { extraDrawPerTurn: 1 } });
  assert.equal(drawRun.bonusAuto, false);
  assert.equal(drawRun.bonus.extraDrawPerTurn, 1);
  assert.equal(drawRun.battle.hand.length, 6);
  // 覆写最大生命。
  const sturdy = createDeckRun(rulesWith(), undefined, { seed: 1, maxHp: 60 });
  assert.equal(sturdy.maxHp, 60);
  assert.equal(sturdy.hp, 60);
});

// ---------------------------------------------------------------------------
// 五、抽牌、弃牌、洗牌、能力与状态牌
// ---------------------------------------------------------------------------

test('抽牌/弃牌/洗牌：牌堆守恒，抽牌堆空时弃牌堆洗回', () => {
  const { rules, run } = makeRun({ seed: 31 });
  const battle = run.battle;
  const total = () => battle.hand.length + battle.drawPile.length + battle.discardPile.length + battle.exhaustPile.length;
  assert.equal(total(), 10);
  // 不出一张牌直接结束回合：手牌 5 张进弃牌堆，敌人上力量，下回合再抽 5 张（正好抽完抽牌堆）。
  deckEndTurn(run, rules);
  assert.equal(run.phase, 'battle');
  assert.equal(battle.turn, 2);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.drawPile.length, 0);
  assert.equal(battle.discardPile.length, 5);
  assert.equal(total(), 10);
  // 第 3 回合：抽牌堆空 → 弃牌堆洗回抽牌堆后抽 5 张。
  deckEndTurn(run, rules);
  assert.equal(battle.turn, 3);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.drawPile.length, 5);
  assert.equal(battle.discardPile.length, 0);
  assert.equal(total(), 10);
});

test('手牌上限与抽牌：drawArt 抽 2、抽牌护符抬高上限', () => {
  const { rules, run } = makeRun({ seed: 32 });
  const battle = run.battle;
  const cards = dealHand(run, ['drawArt', 'strike', 'strike', 'strike']);
  // 手牌 4 张 → 打出抽牌术（手牌 3）后抽 2 张 → 5 张（上限 5）。
  assert.equal(deckPlayCard(run, cards[0].uid, undefined, rules).ok, true);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.energy, 2);
  // 上限保护：手牌 5 张时抽牌术只补到 5 张。
  const hand2 = dealHand(run, ['drawArt', 'strike', 'strike', 'strike', 'strike']);
  battle.energy = 3;
  const before = battle.drawPile.length;
  assert.equal(deckPlayCard(run, hand2[0].uid, undefined, rules).ok, true);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.drawPile.length, before - 1);
  // 抽牌护符：手牌上限与每回合抽牌都 +1，起手 6 张。
  const { rules: drawRules, run: drawRun } = makeRun({ seed: 33, options: { startRelic: 'drawCharm' } });
  assert.equal(drawRun.battle.hand.length, 6);
  deckEndTurn(drawRun, drawRules);
  assert.equal(drawRun.battle.turn, 2);
  assert.equal(drawRun.battle.hand.length, 6);
});

test('能力牌移出牌堆循环，状态牌不可打出且不会写入整局牌组', () => {
  const { rules, run } = makeRun({ seed: 34 });
  const battle = run.battle;
  const card = inst(run, 'battleSpirit');
  battle.hand = [card];
  const res = deckPlayCard(run, card.uid, undefined, rules);
  assert.equal(res.ok, true);
  assert.equal(battle.powers.battleSpirit, 1);
  assert.equal(battle.discardPile.length, 0);
  assert.equal(battle.exhaustPile.length, 0);
  assert.equal(battle.hand.length, 0);
  // 能力效果在下回合开始生效（获得 1 点力量）。
  deckEndTurn(run, rules);
  assert.equal(battle.turn, 2);
  assert.equal(battle.strength, 1);
  // 状态牌不可打出。
  const wound = inst(run, 'wound');
  const burn = inst(run, 'burn');
  battle.hand = [wound, burn];
  assert.equal(deckPlayCard(run, wound.uid, undefined, rules).ok, false);
  assert.equal(deckPlayCard(run, burn.uid, undefined, rules).ok, false);
  // 敌人塞入的状态牌只存在于战斗中，不进入整局牌组。
  const deckLen = run.deck.length;
  const enemy = forceEnemy(run, { id: 'bloat', name: '塞牌者', hp: 50, intents: [{ kind: 'addStatus', status: 'burn', count: 2 }] });
  deckEndTurn(run, rules);
  assert.ok([...battle.hand, ...battle.discardPile].filter((c) => c.cardId === 'burn').length >= 2);
  assert.equal(run.deck.length, deckLen);
  assert.equal(enemy.alive, true);
});

test('敌人弃牌意图：玩家手牌已弃空时改为从抽牌堆顶弃置 1 张到消耗堆', () => {
  const { rules, run } = makeRun({ seed: 35 });
  const battle = run.battle;
  run.deck.push(inst(run, 'strike'));
  const enemy = forceEnemy(run, { id: 'knifeCutter', name: '削牌贼', hp: 50, intents: [{ kind: 'debuff', status: 'discard', count: 1 }] });
  assert.equal(deckIntentPreview(enemy, battle).label, '弃 1 张牌');
  const drawBefore = battle.drawPile.length;
  deckEndTurn(run, rules);
  assert.equal(battle.exhaustPile.length, 1);
  assert.equal(battle.drawPile.length, drawBefore - 1);
  assert.equal(battle.hand.length, 5);
  assert.equal(battle.discardPile.length, 0);
  assert.equal(run.deck.length, 11);
});

// ---------------------------------------------------------------------------
// 六、回合流程、格挡与关键词
// ---------------------------------------------------------------------------

test('回合流程：格挡清零、能量重置、意图推进与荆棘吊坠首次受击反伤', () => {
  const { rules, run } = makeRun({ seed: 41 });
  const battle = run.battle;
  const [c0, c1] = battle.enemies;
  // 第 1 回合：两只信徒只会上力量。
  battle.block = 12;
  deckEndTurn(run, rules);
  assert.equal(battle.turn, 2);
  assert.equal(c0.strength, 2);
  assert.equal(c1.strength, 2);
  assert.equal(battle.playerHp, 100);
  assert.equal(battle.block, 0, '未保留格挡时回合开始清零');
  assert.equal(battle.energy, 3);
  assert.equal(deckIntentPreview(c0, battle).label, '攻击 7');
  assert.equal(deckIntentPreview(c1, battle).label, '攻击 7');
  // 第 2 回合不防御：两只各打 7，首次受击反伤 3 点（无视格挡），第二次受击不再反伤。
  deckEndTurn(run, rules);
  assert.equal(battle.playerHp, 100 - 14);
  assert.equal(c0.hp, 24 - 3);
  assert.equal(c1.hp, 24);
  assert.equal(battle.turn, 3);
  assert.equal(c0.strength, 2);
  assert.match(c0.intent.kind, /attack/);
  // 第 3 回合再来一轮：反伤标记已重置，第一次受击再次反伤。
  deckEndTurn(run, rules);
  assert.equal(battle.playerHp, 100 - 28);
  assert.equal(c0.hp, 24 - 6);
  assert.equal(c1.hp, 24, '每回合仅首次受击反伤，第二个攻击者不受反伤');
  // 第 4 回合：意图绕回「力量 +2」。
  assert.equal(c0.intent.kind, 'buff');
  deckEndTurn(run, rules);
  assert.equal(c0.strength, 4);
  assert.equal(c1.strength, 4);
});

test('格挡与格挡大师：blockRetainPct 按比例保留（向下取整）', () => {
  const half = makeRun({ seed: 42, options: { startRelic: null, bonus: { blockRetainPct: 0.5 } } });
  half.run.battle.block = 21;
  deckEndTurn(half.run, half.rules);
  assert.equal(half.run.battle.block, 10);
  const quarter = makeRun({ seed: 42, options: { startRelic: null, bonus: { blockRetainPct: 0.25 } } });
  quarter.run.battle.block = 20;
  deckEndTurn(quarter.run, quarter.rules);
  assert.equal(quarter.run.battle.block, 5);
  const none = makeRun({ seed: 42 });
  none.run.battle.block = 20;
  deckEndTurn(none.run, none.rules);
  assert.equal(none.run.battle.block, 0);
});

test('关键词：易伤 +50%、虚弱 -25%、力量加伤与玩家/敌人各自递减时机', () => {
  // 敌人易伤 2 层：本回合剩余攻击与下回合都享受 +50%，敌人行动两次后归零。
  const { rules, run } = makeRun({ seed: 43 });
  const battle = run.battle;
  const enemy = forceEnemy(run, { id: 'post', name: '高塔木桩', hp: 200, intents: [{ kind: 'unknown' }] });
  const hand = dealHand(run, ['bash', 'strike', 'strike']);
  battle.energy = 3;
  assert.equal(deckPlayCard(run, hand[0].uid, enemy.uid, rules).ok, true);
  assert.equal(enemy.hp, 192, '重击 8 点');
  assert.equal(enemy.vulnerable, 2);
  assert.equal(deckPlayCard(run, hand[1].uid, enemy.uid, rules).ok, true);
  assert.equal(enemy.hp, 183, '易伤下打击 9 点');
  deckEndTurn(run, rules);
  assert.equal(enemy.vulnerable, 1, '敌人行动完毕减 1 层');
  assert.equal(deckIntentPreview(enemy, battle).kind, 'unknown');
  // 下一回合再打一记打击：仍享受易伤。
  battle.energy = 3;
  const next = [inst(run, 'strike')];
  battle.hand = next;
  deckPlayCard(run, next[0].uid, enemy.uid, rules);
  assert.equal(enemy.hp, 174, '第二回合易伤下打击 9 点');
  deckEndTurn(run, rules);
  assert.equal(enemy.vulnerable, 0);
  battle.energy = 3;
  battle.hand = [inst(run, 'strike')];
  deckPlayCard(run, battle.hand[0].uid, enemy.uid, rules);
  assert.equal(enemy.hp, 168, '易伤归零后恢复 6 点');

  // 玩家虚弱：虚弱 2 层覆盖接下来的两回合，造成伤害 ×0.75（向下取整）。
  const weakerDef = {
    id: 'weaker',
    name: '削弱者',
    hp: 300,
    intents: [{ kind: 'attack', value: 6, status: 'weak', count: 2 }, { kind: 'attack', value: 6 }, { kind: 'attack', value: 6 }, { kind: 'attack', value: 6 }],
  };
  const weakRun = makeRunWithDefs([weakerDef], { seed: 44, options: { startRelic: null } });
  const weakEnemy = forceEnemy(weakRun.run, weakerDef);
  deckEndTurn(weakRun.run, weakRun.rules, weakRun.content);
  assert.equal(weakRun.run.battle.weak, 2);
  const playStrike = () => {
    weakRun.run.battle.energy = 3;
    const card = inst(weakRun.run, 'strike');
    weakRun.run.battle.hand = [card];
    deckPlayCard(weakRun.run, card.uid, weakEnemy.uid, weakRun.rules, weakRun.content);
  };
  playStrike();
  assert.equal(weakEnemy.hp, 296, '虚弱下 6 → 4 点');
  deckEndTurn(weakRun.run, weakRun.rules, weakRun.content);
  assert.equal(weakRun.run.battle.weak, 1);
  playStrike();
  assert.equal(weakEnemy.hp, 292, '第二回合仍虚弱');
  deckEndTurn(weakRun.run, weakRun.rules, weakRun.content);
  assert.equal(weakRun.run.battle.weak, 0);
  playStrike();
  assert.equal(weakEnemy.hp, 286, '虚弱归零后恢复 6 点');

  // 玩家易伤：敌人施加 1 层后，下一次攻击（下一轮敌方行动）×1.5，再之后归零。
  const vulnerDef = {
    id: 'vulner',
    name: '标记者',
    hp: 300,
    intents: [{ kind: 'attack', value: 4, status: 'vulnerable', count: 1 }, { kind: 'attack', value: 10 }, { kind: 'attack', value: 10 }, { kind: 'attack', value: 10 }],
  };
  const vulnRun = makeRunWithDefs([vulnerDef], { seed: 45, options: { startRelic: null } });
  const vulnEnemy = forceEnemy(vulnRun.run, vulnerDef);
  deckEndTurn(vulnRun.run, vulnRun.rules, vulnRun.content);
  assert.equal(vulnRun.run.battle.playerHp, 96, '首击 4 点后才施加易伤');
  assert.equal(vulnRun.run.battle.vulnerable, 1);
  deckEndTurn(vulnRun.run, vulnRun.rules, vulnRun.content);
  assert.equal(vulnRun.run.battle.playerHp, 96 - 15, '易伤下 10 → 15 点');
  assert.equal(vulnRun.run.battle.vulnerable, 0);
  deckEndTurn(vulnRun.run, vulnRun.rules, vulnRun.content);
  assert.equal(vulnRun.run.battle.playerHp, 81 - 10);
  assert.equal(vulnEnemy.intent.value, 10);
});

test('玩家力量：攻击每段 +力量，多段攻击每段都加成', () => {
  const { rules, run } = makeRun({ seed: 46 });
  const battle = run.battle;
  const enemy = forceEnemy(run, dummyDef(999));
  battle.strength = 3;
  const hand = dealHand(run, ['combo']);
  battle.energy = 3;
  deckPlayCard(run, hand[0].uid, enemy.uid, rules);
  assert.equal(enemy.hp, 999 - (4 + 3) * 2);
});

// ---------------------------------------------------------------------------
// 七、每张卡效果（基础与升级）
// ---------------------------------------------------------------------------

test('基础攻击牌：打击、连击、火花、旋风、横扫、重击、烈焰斩、焚天、烬灭、处决、余烬汲取', () => {
  let c = playCase('strike');
  assert.equal(c.enemy.hp, 993);
  assert.equal(c.battle.discardPile.length, 1);
  assert.equal(playCase('strike', { upgraded: true }).enemy.hp, 990);
  assert.equal(playCase('spark').enemy.hp, 992);
  assert.equal(playCase('spark', { upgraded: true }).enemy.hp, 989);
  assert.equal(playCase('combo').enemy.hp, 991);
  assert.equal(playCase('combo', { upgraded: true }).enemy.hp, 987);
  assert.equal(playCase('annihilate', { energy: 3 }).enemy.hp, 967);
  assert.equal(playCase('annihilate', { upgraded: true }).enemy.hp, 959);
  // 重击：伤害 + 2 层易伤（易伤在伤害之后施加，不放大本次伤害）。
  c = playCase('bash');
  assert.equal(c.enemy.hp, 991);
  assert.equal(c.enemy.vulnerable, 2);
  c = playCase('bash', { upgraded: true });
  assert.equal(c.enemy.hp, 989);
  assert.equal(c.enemy.vulnerable, 3);
  assert.equal(c.battle.energy, 1);
  // 烈焰斩：伤害 + 灼伤层数。
  c = playCase('flameSlash');
  assert.equal(c.enemy.hp, 985);
  assert.equal(c.enemy.burn, 2);
  c = playCase('flameSlash', { upgraded: true });
  assert.equal(c.enemy.hp, 982);
  assert.equal(c.enemy.burn, 3);
  // 汲取：伤害 + 治疗（不超过生命上限）。
  c = playCase('drain', { hp: 90 });
  assert.equal(c.enemy.hp, 989);
  assert.equal(c.battle.playerHp, 94);
  c = playCase('drain', { upgraded: true, hp: 98 });
  assert.equal(c.enemy.hp, 986);
  assert.equal(c.battle.playerHp, 100);
  // 处决：目标生命低于 30% 时翻倍；正好 30% 不触发。
  c = playCase('execute', { energy: 3, enemy: { id: 'e', name: '靶子', hp: 100, intents: [{ kind: 'unknown' }] } });
  assert.equal(c.enemy.hp, 88, '满血目标只受 12 点');
  const dummy100 = { id: 'e', name: '靶子', hp: 100, intents: [{ kind: 'unknown' }] };
  c = playCase('execute', { energy: 3, enemy: dummy100, enemyState: { hp: 30 } });
  assert.equal(c.enemy.hp, 18, '正好 30% 不触发处决');
  c = playCase('execute', { energy: 3, enemy: dummy100, enemyState: { hp: 20 } });
  assert.equal(c.enemy.alive, false, '20% 生命被处决');
  c = playCase('execute', { upgraded: true, energy: 3, enemy: dummy100 });
  assert.equal(c.enemy.hp, 84, '满血目标受 16 点');
  c = playCase('execute', { upgraded: true, energy: 3, enemy: dummy100, enemyState: { hp: 29 } });
  assert.equal(c.enemy.alive, false, '升级处决对 29% 目标造成 32 点');
});

test('全体攻击牌：横扫、旋风、焚天命中所有存活敌人并分别施加灼伤', () => {
  for (const [cardId, dmg, burn] of [['sweep', 5, 0], ['whirl', 8, 0], ['incinerate', 20, 2]]) {
    const { rules, run } = makeRun({ seed: 51 });
    const battle = run.battle;
    const e0 = forceEnemy(run, dummyDef(500));
    const e1 = { ...e0, uid: 'e1', hp: 500 };
    battle.enemies.push(e1);
    battle.energy = 3;
    const card = inst(run, cardId);
    battle.hand = [card];
    assert.equal(deckPlayCard(run, card.uid, undefined, rules).ok, true);
    assert.equal(e0.hp, 500 - dmg);
    assert.equal(e1.hp, 500 - dmg);
    assert.equal(e0.burn, burn);
    assert.equal(e1.burn, burn);
  }
  const sweepPlus = playCase('sweep', { upgraded: true });
  assert.equal(sweepPlus.enemy.hp, 991);
  const whirlPlus = playCase('whirl', { upgraded: true });
  assert.equal(whirlPlus.enemy.hp, 987);
  const incPlus = playCase('incinerate', { upgraded: true });
  assert.equal(incPlus.enemy.hp, 973);
});

test('技能牌：防御、铁壁、余烬护盾、抽牌术、易伤诅咒、余烬爆发、时之沙漏', () => {
  let c = playCase('defend');
  assert.equal(c.battle.block, 5);
  assert.equal(c.battle.energy, 2);
  assert.equal(playCase('defend', { upgraded: true }).battle.block, 8);
  assert.equal(playCase('ironWall', { energy: 3 }).battle.block, 12);
  assert.equal(playCase('ironWall', { energy: 3, upgraded: true }).battle.block, 16);
  // 余烬护盾：格挡 + 抽 1。
  c = playCase('emberShield');
  assert.equal(c.battle.block, 4);
  assert.equal(c.battle.hand.length, 1, '打出后抽 1 张');
  c = playCase('emberShield', { upgraded: true });
  assert.equal(c.battle.block, 7);
  assert.equal(c.battle.hand.length, 1);
  // 抽牌术：抽 2；升级后 0 费。
  c = playCase('drawArt');
  assert.equal(c.battle.hand.length, 2);
  assert.equal(c.battle.energy, 2);
  c = playCase('drawArt', { upgraded: true });
  assert.equal(c.battle.hand.length, 2);
  assert.equal(c.battle.energy, 3, '抽牌术+ 为 0 费');
  // 易伤诅咒：施加易伤 + 抽 1。
  c = playCase('curseVuln');
  assert.equal(c.enemy.vulnerable, 2);
  assert.equal(c.enemy.hp, 999);
  assert.equal(c.battle.hand.length, 1);
  c = playCase('curseVuln', { upgraded: true });
  assert.equal(c.enemy.vulnerable, 3);
  // 余烬爆发：失去 3 生命换 2 能量；升级后换 3 能量；生命不会被扣到 1 以下。
  c = playCase('emberBurst');
  assert.equal(c.battle.playerHp, 97);
  assert.equal(c.battle.energy, 4);
  c = playCase('emberBurst', { upgraded: true });
  assert.equal(c.battle.playerHp, 97);
  assert.equal(c.battle.energy, 5);
  c = playCase('emberBurst', { hp: 2 });
  assert.equal(c.battle.playerHp, 1);
  assert.equal(c.battle.energy, 4);
  // 时之沙漏：本回合 +1 能量并抽 2。
  c = playCase('hourglass');
  assert.equal(c.battle.energy, 3);
  assert.equal(c.battle.hand.length, 2);
  c = playCase('hourglass', { upgraded: true });
  assert.equal(c.battle.energy, 3);
  assert.equal(c.battle.hand.length, 3);
});

test('能力牌：战意、余烬回响、双刃、不灭余烬的持续效果', () => {
  // 战意：每回合开始 +1 力量（升级 0 费）。
  let c = playCase('battleSpirit');
  assert.equal(c.battle.powers.battleSpirit, 1);
  assert.equal(c.battle.discardPile.length, 0);
  c = playCase('battleSpirit', { upgraded: true });
  assert.equal(c.battle.energy, 3);
  assert.equal(c.battle.powers.battleSpirit, 1);
  // 余烬回响：每回合开始 +格挡。
  c = playCase('emberEcho');
  assert.equal(c.battle.powers.emberEcho, 1);
  forceEnemy(c.run, dummyDef(500));
  deckEndTurn(c.run, c.rules);
  assert.equal(c.battle.block, 1);
  c = playCase('emberEcho', { upgraded: true });
  assert.equal(c.battle.powers.emberEcho, 2);
  // 双刃：每回合第一张攻击牌每段 +4，第二张攻击牌不再追加。
  {
    const { rules, run } = makeRun({ seed: 52 });
    const battle = run.battle;
    const enemy = forceEnemy(run, dummyDef(999));
    battle.energy = 3;
    const [cTwin, cCombo, cStrike] = dealHand(run, ['twinBlade', 'combo', 'strike']);
    assert.equal(deckPlayCard(run, cTwin.uid, undefined, rules).ok, true);
    assert.equal(battle.powers.twinBlade, 4);
    deckPlayCard(run, cCombo.uid, enemy.uid, rules);
    assert.equal(enemy.hp, 999 - 16, '连击两段各 +4');
    battle.energy = 2;
    deckPlayCard(run, cStrike.uid, enemy.uid, rules);
    assert.equal(enemy.hp, 999 - 22, '第二张攻击牌不再追加');
  }
  // 不灭余烬：每回合首次受击回复 3 点生命（升级回复 5）。
  {
    const slapperDef = { id: 'slapper', name: '拍打者', hp: 300, intents: [{ kind: 'attackMulti', value: 4, times: 2 }, { kind: 'attack', value: 5 }] };
    const { rules, run, content } = makeRunWithDefs([slapperDef], { seed: 53 });
    const battle = run.battle;
    const enemy = forceEnemy(run, slapperDef);
    const [cEmber, cEmberPlus] = dealHand(run, ['undyingEmber', 'undyingEmber+']);
    battle.energy = 4;
    deckPlayCard(run, cEmber.uid, undefined, rules, content);
    assert.equal(battle.powers.undyingEmber, 3);
    deckPlayCard(run, cEmberPlus.uid, undefined, rules, content);
    assert.equal(battle.powers.undyingEmber, 8);
    assert.equal(enemy.alive, true);
    // 第 1 回合敌人连击 4×2：首次受击回 8（上限 100），第二段正常扣血 → 100 - 4 + 8 - 4 = 100（回复封顶后第二段落到 96）。
    deckEndTurn(run, rules, content);
    assert.equal(battle.playerHp, 96);
    // 第 2 回合敌人攻击 5：首次受击再回 8 → 96 - 5 + 8 = 99。
    deckEndTurn(run, rules, content);
    assert.equal(battle.playerHp, 99);
  }
});

test('手牌灼伤结算与敌方灼伤结算：灼伤牌先由格挡吸收，敌方灼伤无视格挡', () => {
  const { rules, run } = makeRun({ seed: 54 });
  const battle = run.battle;
  forceEnemy(run, dummyDef(999));
  dealHand(run, ['burn', 'burn', 'strike']);
  battle.block = 3;
  deckEndTurn(run, rules);
  // 两张灼伤共 4 点：格挡吸收 3，扣 1 点生命。
  assert.equal(battle.playerHp, 99);
  // 敌方灼伤：无视格挡直接扣血，每回合递减 1 层。
  const enemy = forceEnemy(run, { id: 'burner', name: '灼烧木桩', hp: 100, intents: [{ kind: 'block', value: 5 }, { kind: 'block', value: 5 }, { kind: 'block', value: 5 }] }, { burn: 2 });
  enemy.block = 20;
  deckEndTurn(run, rules);
  assert.equal(enemy.hp, 100 - 4, '2 层灼伤造成 4 点无视格挡伤害');
  assert.equal(enemy.burn, 1);
  assert.equal(enemy.block, 5, '格挡意图正常生效');
  deckEndTurn(run, rules);
  assert.equal(enemy.hp, 100 - 4 - 2);
  assert.equal(enemy.burn, 0);
  deckEndTurn(run, rules);
  assert.equal(enemy.hp, 100 - 6);
});

// ---------------------------------------------------------------------------
// 八、意图执行与预览
// ---------------------------------------------------------------------------

test('意图预览与执行：攻击、多段攻击、格挡、增益、减益、塞牌、蓄力与未知', () => {
  const names = (intent) => {
    const { rules, run } = makeRun({ seed: 61 });
    const enemy = forceEnemy(run, { id: 'probe', name: '探针', hp: 80, intents: [intent] });
    const preview = deckIntentPreview(enemy, run.battle);
    const before = run.battle.playerHp;
    deckEndTurn(run, rules);
    return { preview, enemy, after: run.battle, hpLoss: before - run.battle.playerHp };
  };
  let r = names({ kind: 'attack', value: 7 });
  assert.equal(r.preview.label, '攻击 7');
  assert.equal(r.preview.damage, 7);
  assert.equal(r.hpLoss, 7);
  r = names({ kind: 'attackMulti', value: 5, times: 3 });
  assert.equal(r.preview.label, '攻击 5×3');
  assert.equal(r.preview.times, 3);
  assert.equal(r.hpLoss, 15);
  r = names({ kind: 'block', value: 9 });
  assert.equal(r.preview.label, '格挡 9');
  assert.equal(r.enemy.block, 9);
  assert.equal(r.hpLoss, 0);
  r = names({ kind: 'buff', value: 2, status: 'strength' });
  assert.equal(r.preview.label, '力量 +2');
  assert.equal(r.enemy.strength, 2);
  r = names({ kind: 'buff', value: 4, status: 'block' });
  assert.equal(r.preview.label, '格挡 +4');
  assert.equal(r.enemy.block, 4);
  r = names({ kind: 'debuff', status: 'vulnerable', count: 2 });
  assert.equal(r.preview.label, '施加 2 层易伤');
  assert.equal(r.after.vulnerable, 2);
  r = names({ kind: 'debuff', status: 'weak', count: 1 });
  assert.equal(r.preview.label, '施加 1 层虚弱');
  assert.equal(r.after.weak, 1);
  r = names({ kind: 'addStatus', status: 'burn', count: 2 });
  assert.equal(r.preview.label, '塞入 2 张灼伤');
  assert.equal(r.after.discardPile.filter((card) => card.cardId === 'burn').length, 2);
  r = names({ kind: 'addStatus', status: 'wound', count: 1 });
  assert.equal(r.preview.label, '塞入 1 张伤口');
  assert.equal(r.after.discardPile.filter((card) => card.cardId === 'wound').length, 1);
  r = names({ kind: 'charge' });
  assert.equal(r.preview.label, '蓄力');
  assert.equal(r.hpLoss, 0);
  r = names({ kind: 'unknown' });
  assert.equal(r.preview.label, '未知');
  // 意图状态附加：攻击同时施加易伤/虚弱/伤口，以及在攻击后生效。
  const { rules, run } = makeRun({ seed: 62 });
  const enemy = forceEnemy(run, { id: 'striker', name: '刺击者', hp: 90, intents: [{ kind: 'attack', value: 6, status: 'vulnerable', count: 2 }] });
  deckEndTurn(run, rules);
  assert.equal(run.battle.playerHp, 94, '本次攻击 6 点不享受刚施加的易伤');
  assert.equal(run.battle.vulnerable, 2);
  const enemy2 = forceEnemy(run, { id: 'ink', name: '墨迹者', hp: 90, intents: [{ kind: 'attack', value: 5, status: 'wound', count: 1 }] });
  void enemy2;
  deckEndTurn(run, rules);
  assert.ok([...run.battle.hand, ...run.battle.discardPile].some((card) => card.cardId === 'wound'));
  assert.equal(enemy.alive, true);
});

test('意图修正：力量、虚弱、玩家易伤与预告伤害合计', () => {
  const { rules, run } = makeRun({ seed: 63 });
  const battle = run.battle;
  const enemy = forceEnemy(run, { id: 'probe', name: '探针', hp: 80, intents: [{ kind: 'attack', value: 8 }] }, { strength: 3 });
  assert.equal(deckIntentPreview(enemy, battle).label, '攻击 11');
  enemy.weak = 1;
  assert.equal(deckIntentPreview(enemy, battle).label, '攻击 8', '(8+3)×0.75=8.25 向下取整');
  enemy.weak = 0;
  battle.vulnerable = 1;
  assert.equal(deckIntentPreview(enemy, battle).damage, 16, '11×1.5=16.5 向下取整');
  assert.equal(deckIncomingDamage(battle), 16);
  battle.vulnerable = 0;
  enemy.intent = { kind: 'attackMulti', value: 5, times: 2 };
  assert.equal(deckIncomingDamage(battle), 16, '两段各 8：5+3=8，8×2=16');
  assert.equal(deckIntentPreview(enemy, battle).label, '攻击 8×2');
  enemy.intent = { kind: 'block', value: 6 };
  assert.equal(deckIncomingDamage(battle), 0);
  // 单独执行一次敌人行动。
  enemy.intent = { kind: 'attack', value: 5 };
  enemy.block = 12;
  deckEnemyAct(run, enemy.uid);
  assert.equal(battle.playerHp, 100 - 8);
  assert.equal(enemy.block, 0, '敌人行动开始先清空自己的格挡');
  void rules;
});

// ---------------------------------------------------------------------------
// 九、战斗结算、奖励与跳选
// ---------------------------------------------------------------------------

test('胜利结算：普通战发放金币并进入三选一奖励，奖励不含状态牌且不重复', () => {
  const { rules, run } = makeRun({ seed: 71 });
  const reward = winReward(run, rules);
  assert.equal(run.phase, 'reward');
  assert.equal(run.reward, reward);
  assert.equal(reward.source, 'normal');
  assert.equal(reward.floor, 1);
  assert.equal(reward.goldGained, 12);
  assert.equal(run.gold, 12);
  assert.equal(reward.skipGold, 13, '跳过金币 = 10 + 3×1');
  assert.equal(reward.choices.length, 3);
  assert.equal(new Set(reward.choices).size, 3);
  for (const id of reward.choices) {
    const def = findDeckCard(DEFAULT_DECK_CONTENT, id);
    assert.ok(def, `奖励卡牌 ${id} 不存在`);
    assert.ok(def.type !== 'status' && def.type !== 'curse');
  }
  assert.equal(run.stats.battlesWon, 1);
  assert.equal(run.stats.cardsPlayed, 1);
});

test('选择奖励：加入牌组并推进到下一层；跳过奖励领取补偿金币；非法操作被拒绝', () => {
  const a = makeRun({ seed: 72 });
  const reward = winReward(a.run, a.rules);
  const picked = reward.choices[1];
  const res = deckChooseReward(a.run, 1, a.rules);
  assert.equal(res.ok, true);
  assert.equal(res.cardId, picked);
  assert.equal(a.run.deck.length, 11);
  assert.equal(a.run.deck[10].cardId, picked);
  assert.equal(a.run.deck[10].upgraded, false);
  assert.equal(a.run.floor, 2);
  assert.equal(a.run.phase, 'battle');
  assert.equal(a.run.reward, undefined);
  assert.equal(a.run.battle.floor, 2);
  assert.equal(a.run.battle.turn, 1);
  assert.equal(a.run.stats.cardsAdded, 1);
  // 非法下标与非奖励阶段。
  winReward(a.run, a.rules);
  assert.equal(deckChooseReward(a.run, 3, a.rules).ok, false);
  assert.equal(deckChooseReward(a.run, -1, a.rules).ok, false);
  // 跳过奖励：拿金币推进。
  const b = makeRun({ seed: 73 });
  winReward(b.run, b.rules);
  const goldBefore = b.run.gold;
  const skip = deckSkipReward(b.run, b.rules);
  assert.equal(skip.ok, true);
  assert.equal(b.run.gold, goldBefore + 13);
  assert.equal(b.run.floor, 2);
  assert.equal(b.run.phase, 'battle');
  assert.equal(deckSkipReward(b.run, b.rules).ok, false, '非奖励阶段不能跳过');
  assert.equal(deckChooseReward(b.run, 0, b.rules).ok, false);
});

test('战斗失败与余烬之书：生命写回整局、阵亡进入 defeat、胜利后按比例回复', () => {
  // 阵亡。
  const lose = makeRun({ seed: 74 });
  lose.run.battle.playerHp = 3;
  forceEnemy(lose.run, { id: 'killer', name: '斩杀者', hp: 50, intents: [{ kind: 'attack', value: 10 }] });
  deckEndTurn(lose.run, lose.rules);
  assert.equal(lose.run.phase, 'defeat');
  assert.equal(lose.run.hp, 0);
  assert.equal(lose.run.battle.result, 'defeat');
  // 余烬之书：胜利后回复 5% 最大生命（叠 2 层 10%）。
  const heal = makeRun({ seed: 75, options: { startRelic: null, bonus: { healAfterBattlePct: 0.1 } } });
  heal.run.battle.playerHp = 50;
  const reward = winReward(heal.run, heal.rules);
  assert.equal(reward.source, 'normal');
  assert.equal(heal.run.hp, 60);
  // 回复不超过上限。
  const capped = makeRun({ seed: 76, options: { startRelic: null, bonus: { healAfterBattlePct: 0.5 } } });
  capped.run.battle.playerHp = 90;
  winReward(capped.run, capped.rules);
  assert.equal(capped.run.hp, 100);
});

test('首领战奖励：史诗三选一 + 1 枚遗物 + 不发放普通金币；最后一层首领直接通关', () => {
  // 首领在第 2 层、总共 3 层：击败后应进入 reward 而不是通关。
  const { rules, run } = bossRun('archivist', { seed: 77, floors: 3, bossFloor: 2 });
  assert.equal(run.plan[1].kind, 'boss');
  run.floor = 2;
  run.battle = deckCreateBattle(run, rules);
  assert.equal(run.battle.kind, 'boss');
  assert.equal(run.battle.enemies[0].defId, 'archivist');
  const reward = winReward(run, rules);
  assert.equal(run.phase, 'reward');
  assert.equal(reward.source, 'boss');
  assert.equal(reward.goldGained, 0);
  assert.equal(run.gold, 0);
  assert.ok(reward.relicId, '首领战必掉 1 枚遗物');
  assert.ok(DECK_EXCLUSIVE_IDS.includes(reward.relicId));
  assert.ok((run.relics[reward.relicId] ?? 0) >= 1);
  assert.ok((run.relics[reward.relicId] ?? 0) <= (getDeckRelic(reward.relicId)?.maxStacks ?? 1));
  assert.equal(reward.choices.length, 3);
  for (const id of reward.choices) assert.equal(findDeckCard(DEFAULT_DECK_CONTENT, id).rarity, 2, '默认史诗政策下首领奖励必出史诗');
  // 最后一层首领：直接通关，不进入奖励阶段。
  const final = bossRun('archivist', { seed: 78, floors: 1, bossFloor: 1 });
  winReward(final.run, final.rules);
  assert.equal(final.run.phase, 'victory');
  assert.equal(final.run.reward, undefined);
  assert.equal(final.run.stats.bossWins, 1);
  // 重复调用结算不会再次发放奖励。
  deckResolveBattle(final.run, final.rules);
  assert.equal(final.run.phase, 'victory');
});

test('精英战：按精英权重出牌、掉落遗物并计入精英胜场', () => {
  const { rules, run } = makeRun({ seed: 79, rules: { floors: 4, bossFloor: 4, eliteFloors: [2], campFloors: [], bossPool: ['spirelord'] } });
  assert.equal(run.plan[1].kind, 'elite');
  run.floor = 2;
  run.battle = deckCreateBattle(run, rules);
  assert.equal(run.battle.kind, 'elite');
  assert.deepEqual(run.battle.enemies.map((enemy) => enemy.defId), ['eliteWitch', 'knifeThrower']);
  assert.equal(run.battle.enemies[0].isElite, true);
  assert.equal(run.battle.enemies[1].isElite, false);
  // 把两只敌人打到 1 血，用旋风一并击杀。
  for (const enemy of run.battle.enemies) enemy.hp = 1;
  run.battle.energy = 3;
  const hand = dealHand(run, ['whirl']);
  assert.equal(deckPlayCard(run, hand[0].uid, undefined, rules).ok, true);
  assert.equal(run.phase, 'reward');
  assert.equal(run.reward.source, 'elite');
  assert.ok(run.reward.relicId);
  assert.equal(run.reward.goldGained, 0);
  assert.equal(run.stats.eliteWins, 1);
  assert.equal(run.stats.battlesWon, 1);
});

// ---------------------------------------------------------------------------
// 十、奖励权重、稀有保底与遗物掉落
// ---------------------------------------------------------------------------

test('奖励权重：普通/精英/首领政策与牌魂（稀有牌权重 +10%）', () => {
  const { rules, run } = makeRun({ seed: 81 });
  assert.deepEqual(deckRewardWeights(run, rules, 'normal'), [60, 37, 3]);
  assert.deepEqual(deckRewardWeights(run, rules, 'elite'), [50, 40, 10]);
  assert.deepEqual(deckRewardWeights(run, rules, 'boss'), [0, 0, 1]);
  const normalPolicy = rulesWith({ bossRarityPolicy: 'normal' });
  assert.deepEqual(deckRewardWeights(run, normalPolicy, 'boss'), [60, 37, 3]);
  // 牌魂 1 层：稀有 37 × 1.1 = 40.7，增量从普通扣除（60 − 3.7 = 56.3）。
  const soul1 = collectDeckBonus({ cardSoul: 1 });
  const r1 = { ...run, bonus: soul1 };
  const w1 = deckRewardWeights(r1, rules, 'normal');
  assertClose(w1[1], 40.7);
  assertClose(w1[0], 56.3);
  assertClose(w1[0] + w1[1] + w1[2], 100);
  // 牌魂 2 层：+20% → 44.4 / 52.6 / 3。
  const r2 = { ...run, bonus: collectDeckBonus({ cardSoul: 2 }) };
  const w2 = deckRewardWeights(r2, rules, 'normal');
  assertClose(w2[1], 44.4);
  assertClose(w2[0], 52.6);
  // 首领史诗政策不受牌魂影响。
  assert.deepEqual(deckRewardWeights(r2, rules, 'boss'), [0, 0, 1]);
});

test('稀有保底：阈值、步长、上限与 A18 上限放大', () => {
  const { rules, run } = makeRun({ seed: 82 });
  // 未达阈值不变。
  assert.deepEqual(deckRewardWeights({ ...run, rarePity: 1 }, rules, 'normal'), [60, 37, 3]);
  // 阈值 2：首次触发 +5% 权重池（普通 −5，稀有 +5）。
  let w = deckRewardWeights({ ...run, rarePity: 2 }, rules, 'normal');
  assertClose(w[0], 55);
  assertClose(w[1], 42);
  w = deckRewardWeights({ ...run, rarePity: 3 }, rules, 'normal');
  assertClose(w[0], 50);
  assertClose(w[1], 47);
  // 上限 0.4：最多挪 40 点。
  w = deckRewardWeights({ ...run, rarePity: 50 }, rules, 'normal');
  assertClose(w[0], 20);
  assertClose(w[1], 77);
  // 精英奖励同样吃保底。
  w = deckRewardWeights({ ...run, rarePity: 2 }, rules, 'elite');
  assertClose(w[0], 45);
  assertClose(w[1], 45);
  // 关闭保底开关则不变。
  const off = rulesWith({ rarePityEnabled: false });
  assert.deepEqual(deckRewardWeights({ ...run, rarePity: 50 }, off, 'normal'), [60, 37, 3]);
  // A18：保底上限 +25% → 0.4 × 1.25 = 0.5，挪 50 点。
  const hard = makeRun({ seed: 82, rules: { ascension: 18 } });
  w = deckRewardWeights({ ...hard.run, rarePity: 50 }, hard.rules, 'normal');
  assertClose(w[0], 10);
  assertClose(w[1], 87);
});

test('稀有保底计数：连续无稀有累加、出现稀有以上清零', () => {
  // 全普通权重：每次奖励都无稀有，计数递增。
  const commonsOnly = { floors: 6, bossFloor: 6, eliteFloors: [4], campFloors: [], bossPool: ['spirelord'], rarityWeights: [100, 0, 0], eliteRarityWeights: [100, 0, 0] };
  const { rules, run } = makeRun({ seed: 83, rules: commonsOnly });
  winReward(run, rules);
  assert.equal(run.rarePity, 1);
  for (const id of run.reward.choices) assert.equal(findDeckCard(DEFAULT_DECK_CONTENT, id).rarity, 0);
  deckChooseReward(run, 0, rules);
  winReward(run, rules);
  assert.equal(run.rarePity, 2);
  deckChooseReward(run, 0, rules);
  winReward(run, rules);
  assert.equal(run.rarePity, 3, '连续第三次未出稀有');
  // 出现稀有以上即清零：把保底计数拨高后用全稀有权重拿一次奖励。
  const raresOnly = { floors: 6, bossFloor: 6, eliteFloors: [], campFloors: [], bossPool: ['spirelord'], rarityWeights: [0, 100, 0] };
  const rareRun = makeRun({ seed: 84, rules: raresOnly });
  rareRun.run.rarePity = 5;
  const reward = winReward(rareRun.run, rareRun.rules);
  for (const id of reward.choices) assert.equal(findDeckCard(DEFAULT_DECK_CONTENT, id).rarity, 1);
  assert.equal(rareRun.run.rarePity, 0);
});

test('奖励抽样分布：默认权重下普通/稀有/史诗比例接近 60/37/3', () => {
  const { rules } = makeRun({ seed: 1 });
  const counts = [0, 0, 0];
  const trials = 400;
  for (let seed = 1; seed <= trials; seed++) {
    const run = createDeckRun(rules, undefined, { seed: seed * 131 + 7 });
    // 跳过开头几层之前的奖励：直接给一个「已打 0 层」的奖励抽样，借助普通战奖励流程。
    const reward = winReward(run, rules);
    // 只看第一张：避免后续选项之间的相关性。
    counts[findDeckCard(DEFAULT_DECK_CONTENT, reward.choices[0]).rarity] += 1;
  }
  const p0 = counts[0] / trials;
  const p1 = counts[1] / trials;
  const p2 = counts[2] / trials;
  assert.ok(p0 > 0.5 && p0 < 0.7, `普通占比 ${p0.toFixed(3)} 应在 0.5–0.7`);
  assert.ok(p1 > 0.28 && p1 < 0.46, `稀有占比 ${p1.toFixed(3)} 应在 0.28–0.46`);
  assert.ok(p2 < 0.09, `史诗占比 ${p2.toFixed(3)} 应低于 0.09`);
});

test('遗物掉落：优先尚未满层的专属遗物，全部满层后不再掉落', () => {
  const { run } = makeRun({ seed: 85, options: { startRelic: null } });
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    const id = rollDeckRelic(run);
    assert.ok(id && DECK_EXCLUSIVE_IDS.includes(id));
    seen.add(id);
  }
  assert.ok(seen.size >= 5, '多次掉落应覆盖多枚遗物');
  // 全部满层后返回 undefined。
  const full = makeRun({ seed: 86, options: { startRelic: null } }).run;
  for (const relic of DECK_RELICS) full.relics[relic.id] = relic.maxStacks;
  assert.equal(rollDeckRelic(full), undefined);
  // 只有荆棘吊坠时可重复叠到 2 层。
  const stackable = makeRun({ seed: 87, options: { startRelic: null } }).run;
  stackable.relics.thornPendant = 1;
  const rolled = rollDeckRelic(stackable);
  assert.ok(rolled);
});

test('幸运：稀有/史诗牌权重按 luck 提升，增量从普通权重扣除并先于稀有保底结算', () => {
  const { rules, run } = makeRun({ seed: 81 });
  const withBonus = (bonus) => deckRewardWeights({ ...run, bonus: { ...EMPTY_DECK_BONUS, ...bonus } }, rules, 'normal');
  // luck 10：稀有 37×1.1 = 40.7，史诗 3×1.04 = 3.12，普通 60 − 3.7 − 0.12 = 56.18。
  const w = withBonus({ luck: 10 });
  assertClose(w[0], 56.18);
  assertClose(w[1], 40.7);
  assertClose(w[2], 3.12);
  // 与牌魂叠加：先结算 rareWeightPct，再结算幸运。
  const combo = withBonus({ luck: 10, rareWeightPct: 0.1 });
  assertClose(combo[1], 44.77);
  assertClose(combo[2], 3.12);
  assertClose(combo[0], 52.11);
  assertClose(combo[0] + combo[1] + combo[2], 100);
  // 精英权重 [50, 40, 10] → [45.6, 44, 10.4]。
  const elite = deckRewardWeights({ ...run, bonus: { ...EMPTY_DECK_BONUS, luck: 10 } }, rules, 'elite');
  assertClose(elite[0], 45.6);
  assertClose(elite[1], 44);
  assertClose(elite[2], 10.4);
  // 幸运在稀有保底之前生效：保底 2 层按幸运处理后的普通权重挪 5 点给稀有。
  const pity = deckRewardWeights({ ...run, bonus: { ...EMPTY_DECK_BONUS, luck: 10 }, rarePity: 2 }, rules, 'normal');
  assertClose(pity[0], 51.18);
  assertClose(pity[1], 45.7);
  assertClose(pity[2], 3.12);
  // 普通权重扣到 0 为止：luck 200 时普通为 0，稀有 111，史诗 5.4。
  const capped = withBonus({ luck: 200 });
  assert.equal(capped[0], 0);
  assertClose(capped[1], 111);
  assertClose(capped[2], 5.4);
  // 首领史诗政策仍必出史诗（普通/稀有均为 0）。
  const boss = deckRewardWeights({ ...run, bonus: { ...EMPTY_DECK_BONUS, luck: 10 } }, rules, 'boss');
  assert.equal(boss[0], 0);
  assert.equal(boss[1], 0);
  assert.ok(boss[2] > 0);
  // 无幸运时维持原值（牌魂 1 层仍为 56.3 / 40.7 / 3）。
  const soul = withBonus({ rareWeightPct: 0.1 });
  assertClose(soul[0], 56.3);
  assertClose(soul[1], 40.7);
  assertClose(soul[2], 3);
});

test('幸运：精英/首领战额外遗物掉落几率 = min(0.5, luck×0.02)，命中写入 extraRelicId', () => {
  // 非最终层的首领战：通关分支只落在最后一层。
  const setup = (luck) => {
    const { rules, run } = bossRun('archivist', { seed: 151, floors: 3, bossFloor: 2 });
    run.relics = { fortuneCoin: 1 };
    // 锁定外部加成表（bonusAuto=false）：本场掉落的遗物不改写幸运值，随机数消耗次数只由 luck 决定。
    run.bonusAuto = false;
    run.bonus = { ...EMPTY_DECK_BONUS, luck };
    run.floor = 2;
    run.battle = deckCreateBattle(run, rules);
    assert.equal(run.battle.kind, 'boss');
    return { rules, run };
  };
  const stacksOf = (relics) => Object.values(relics).reduce((sum, count) => sum + count, 0);
  // luck 8 → 额外掉落几率 0.16：第 2 次随机数约 0.0157 命中 → 必掉 1 枚 + 额外 1 枚。
  const hitSeed = findRngStateSecond(0, 0.15);
  const hit = setup(8);
  hit.run.rngState = hitSeed;
  let reward = winReward(hit.run, hit.rules);
  assert.ok(reward.relicId);
  assert.ok(reward.extraRelicId, '命中额外掉落时应写入 extraRelicId');
  assert.ok(DECK_EXCLUSIVE_IDS.includes(reward.extraRelicId));
  assert.ok((hit.run.relics[reward.extraRelicId] ?? 0) >= 1);
  assert.ok((hit.run.relics[reward.relicId] ?? 0) >= 1);
  assert.equal(stacksOf(hit.run.relics), 3, '初始 1 枚 + 必掉 1 枚 + 额外 1 枚');
  assert.equal(hit.run.rngState, rngAfter(hitSeed, 9), '必掉 + 判定 + 额外掉落 + 6 次选牌共消耗 9 次随机数');
  // 第 2 次随机数约 0.2033 未命中 → 不写 extraRelicId 字段，只消耗 8 次随机数。
  const missSeed = findRngStateSecond(0.2, 1);
  const miss = setup(8);
  miss.run.rngState = missSeed;
  reward = winReward(miss.run, miss.rules);
  assert.ok(reward.relicId);
  assert.equal('extraRelicId' in reward, false);
  assert.equal(stacksOf(miss.run.relics), 2);
  assert.equal(miss.run.rngState, rngAfter(missSeed, 8), '未命中时只多消耗 1 次判定随机数');
  // luck 40 → 名义几率 0.8，封顶 0.5：第 2 次随机数在 0.6–0.7 应未命中（不封顶会命中）。
  const capMissSeed = findRngStateSecond(0.6, 0.7);
  const capMiss = setup(40);
  capMiss.run.rngState = capMissSeed;
  reward = winReward(capMiss.run, capMiss.rules);
  assert.equal('extraRelicId' in reward, false, '额外掉落几率应封顶 0.5');
  assert.equal(stacksOf(capMiss.run.relics), 2);
  // luck 40 且第 2 次随机数在 0.45–0.5 → 命中。
  const capHitSeed = findRngStateSecond(0.45, 0.5);
  const capHit = setup(40);
  capHit.run.rngState = capHitSeed;
  reward = winReward(capHit.run, capHit.rules);
  assert.ok(reward.extraRelicId);
  assert.equal(stacksOf(capHit.run.relics), 3);
  // luck 0：不额外消耗随机数（必掉 1 次 + 选牌 6 次 = 7 次），也不写 extraRelicId。
  const none = setup(0);
  none.run.rngState = 12345;
  reward = winReward(none.run, none.rules);
  assert.equal('extraRelicId' in reward, false);
  assert.equal(stacksOf(none.run.relics), 2);
  assert.equal(none.run.rngState, rngAfter(12345, 7), '无幸运时不额外消耗随机数');
  // 最后一层首领直接通关：不进入奖励阶段，也不会额外掉落。
  const finalRun = bossRun('archivist', { seed: 152, floors: 1, bossFloor: 1 });
  finalRun.run.relics = { fortuneCoin: 2 };
  finalRun.run.bonus = collectDeckBonus(finalRun.run.relics);
  finalRun.run.rngState = hitSeed;
  winReward(finalRun.run, finalRun.rules);
  assert.equal(finalRun.run.phase, 'victory');
  assert.equal(finalRun.run.reward, undefined);
  assert.deepEqual(finalRun.run.relics, { fortuneCoin: 2 });
  // bonusAuto=true（遗物自动汇总）：开局携带幸运古币（luck 8），必掉遗物自动刷新加成后继续判定额外掉落。
  const auto = makeRun({
    seed: 153,
    rules: { floors: 3, bossFloor: 2, eliteFloors: [], campFloors: [], bossPool: ['archivist'] },
    options: { startRelic: 'fortuneCoin' },
  });
  assert.equal(auto.run.bonusAuto, true);
  assert.equal(auto.run.bonus.luck, 8);
  auto.run.floor = 2;
  auto.run.battle = deckCreateBattle(auto.run, auto.rules);
  auto.run.rngState = hitSeed;
  reward = winReward(auto.run, auto.rules);
  assert.ok(reward.extraRelicId);
  assert.ok(DECK_EXCLUSIVE_IDS.includes(reward.extraRelicId));
  assert.equal(stacksOf(auto.run.relics), 3, '开局 1 枚 + 必掉 1 枚 + 额外 1 枚');
  assert.ok(auto.run.bonus.luck >= 8, '自动汇总后幸运仍生效');
});

// ---------------------------------------------------------------------------
// 十一、营地
// ---------------------------------------------------------------------------

test('营地休息：按 campRestPct 回复并推进下一层，生命封顶；A8 降低回复量', () => {
  const { rules, run } = makeRun({
    seed: 91,
    rules: { floors: 5, bossFloor: 5, eliteFloors: [], campFloors: [2], bossPool: ['spirelord'] },
  });
  assert.deepEqual(run.plan.map((entry) => entry.kind), ['normal', 'camp', 'normal', 'normal', 'boss']);
  winReward(run, rules);
  deckSkipReward(run, rules);
  assert.equal(run.phase, 'camp');
  assert.equal(run.floor, 2);
  assert.equal(run.camp.floor, 2);
  assert.equal(run.camp.healAmount, 30);
  run.hp = 40;
  const res = deckCampRest(run, rules);
  assert.equal(res.ok, true);
  assert.equal(run.hp, 70);
  assert.equal(run.phase, 'battle');
  assert.equal(run.floor, 3);
  assert.equal(run.battle.playerHp, 70, '进入下一层战斗时沿用回复后的生命');
  assert.equal(run.camp, undefined);
  // 非营地阶段不可休息。
  assert.equal(deckCampRest(run, rules).ok, false);
  // 封顶：生命 90 时只回复 10。
  const capped = makeRun({
    seed: 92,
    rules: { floors: 5, bossFloor: 5, eliteFloors: [], campFloors: [2], bossPool: ['spirelord'] },
  });
  winReward(capped.run, capped.rules);
  deckSkipReward(capped.run, capped.rules);
  capped.run.hp = 90;
  deckCampRest(capped.run, capped.rules);
  assert.equal(capped.run.hp, 100);
  // A8：休息回复 −30% → round(100 × 0.3 × 0.7) = 21。
  const hard = makeRun({
    seed: 93,
    rules: { floors: 5, bossFloor: 5, eliteFloors: [], campFloors: [2], bossPool: ['spirelord'], ascension: 8 },
  });
  assert.equal(deckCampHealAmount(hard.run, hard.rules), 21);
  winReward(hard.run, hard.rules);
  deckSkipReward(hard.run, hard.rules);
  assert.equal(hard.run.camp.healAmount, 21);
  hard.run.hp = 50;
  deckCampRest(hard.run, hard.rules);
  assert.equal(hard.run.hp, 71);
});

test('营地升级：升级 1 张牌并进入下一层战斗；已升级、状态牌、未知牌与重复操作被拒绝', () => {
  const campRules = { floors: 5, bossFloor: 5, eliteFloors: [], campFloors: [2], bossPool: ['spirelord'] };
  const { rules, run } = makeRun({ seed: 94, rules: campRules });
  winReward(run, rules);
  deckSkipReward(run, rules);
  assert.equal(run.phase, 'camp');
  const target = run.deck.find((card) => card.cardId === 'strike');
  const res = deckCampUpgrade(run, target.uid, rules);
  assert.equal(res.ok, true);
  assert.equal(target.upgraded, true);
  assert.equal(run.floor, 3);
  assert.equal(run.phase, 'battle');
  // 下一场战斗的牌堆里同一实例为升级状态。
  const inBattle = [...run.battle.hand, ...run.battle.drawPile].find((card) => card.uid === target.uid);
  assert.ok(inBattle);
  assert.equal(inBattle.upgraded, true);
  assert.equal(deckCardValues(getDeckCard('strike'), inBattle.upgraded).damage, 9);
  // 非营地阶段操作被拒绝。
  assert.equal(deckCampUpgrade(run, target.uid, rules).ok, false);
  // 重复升级 / 状态牌 / 未知牌：重新走到第 5 层营地。
  const second = makeRun({ seed: 95, rules: { ...campRules, campFloors: [2, 4] } });
  winReward(second.run, second.rules);
  deckSkipReward(second.run, second.rules);
  const upgraded = second.run.deck.find((card) => card.cardId === 'strike');
  assert.equal(deckCampUpgrade(second.run, upgraded.uid, second.rules).ok, true);
  // 第 3 层战斗后进入第 4 层营地。
  winReward(second.run, second.rules);
  deckSkipReward(second.run, second.rules);
  assert.equal(second.run.phase, 'camp');
  assert.equal(second.run.floor, 4);
  assert.match(deckCampUpgrade(second.run, upgraded.uid, second.rules).reason ?? '', /已经升级/);
  assert.equal(deckCampUpgrade(second.run, 'missing', second.rules).ok, false);
  // 状态牌不可升级（A6 加入的伤口）。
  const hard = makeRun({ seed: 96, rules: { ...campRules, ascension: 6 } });
  winReward(hard.run, hard.rules);
  deckSkipReward(hard.run, hard.rules);
  const wound = hard.run.deck.find((card) => card.cardId === 'wound');
  assert.ok(wound);
  assert.match(deckCampUpgrade(hard.run, wound.uid, hard.rules).reason ?? '', /无法升级/);
  assert.equal(hard.run.phase, 'camp', '失败的操作不推进楼层');
});

// ---------------------------------------------------------------------------
// 十二、三位首领与阶段 2
// ---------------------------------------------------------------------------

test('三位首领基础数据：生命、阶段阈值 0.5 与阶段 1/2 首条意图', () => {
  assert.deepEqual(DECK_BOSSES.map((boss) => boss.id), ['archivist', 'bellkeeper', 'spirelord']);
  assert.deepEqual(DECK_BOSSES.map((boss) => boss.hp), [110, 170, 240]);
  for (const boss of DECK_BOSSES) {
    assert.equal(boss.phase2AtPct, 0.5);
    assert.ok(boss.phase1.length >= 3 && boss.phase2.length >= 4, `${boss.name} 阶段意图数量不足`);
  }
  assert.equal(findDeckBoss(DEFAULT_DECK_CONTENT, 'bellkeeper').name, '钟楼夫人 · 薇拉');
  assert.equal(getDeckBoss('spirelord').name, '尖塔之主 · 奥瑞恩');
  assert.equal(findDeckEnemy(DEFAULT_DECK_CONTENT, 'eliteWitch').name, '咒术女巫');
  assert.equal(getDeckEnemy('spireCultist').hp, 24);
});

test('典藏长 · 伊瑟琳：阶段 1 循环、血量过半切入阶段 2 并重置意图（含塞伤口）', () => {
  const { rules, run } = bossRun('archivist', { seed: 101 });
  const battle = run.battle;
  const boss = battle.enemies[0];
  assert.equal(boss.name, '典藏长 · 伊瑟琳');
  assert.equal(boss.maxHp, 110);
  assert.equal(boss.isBoss, true);
  assert.equal(boss.phase, 1);
  assert.equal(deckIntentPreview(boss, battle).label, '塞入 2 张灼伤');
  // 阶段 1 意图循环：塞灼伤 → 攻击 10 → 攻击 4 + 虚弱 2 → 回到塞灼伤。
  endClean(run, rules);
  assert.equal(battle.discardPile.filter((card) => card.cardId === 'burn').length, 2);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 10');
  endClean(run, rules);
  assert.equal(battle.playerHp, 90);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 4');
  assert.equal(boss.intent.status, 'weak');
  assert.equal(boss.intent.count, 2);
  endClean(run, rules);
  assert.equal(battle.playerHp, 86);
  assert.equal(battle.weak, 2);
  assert.equal(boss.intent.kind, 'addStatus', '阶段 1 循环回到第一条');
  // 打出 1 点以上伤害把血量打到 55 以下（55 以下即 ≤ 50%）。
  boss.hp = 56;
  battle.energy = 3;
  const hand = dealHand(run, ['strike']);
  assert.equal(deckPlayCard(run, hand[0].uid, boss.uid, rules).ok, true);
  assert.equal(boss.phase, 2);
  assert.equal(boss.intentIndex, 0);
  assert.equal(boss.cycle, 0);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 7');
  assert.equal(boss.intent.status, 'wound');
  // 阶段 2：7 + 塞伤口 → 塞 2 灼伤 → 攻击 10 → 攻击 4 + 虚弱。
  const hpBefore = battle.playerHp;
  const blockBefore = battle.block;
  endClean(run, rules);
  assert.equal(battle.playerHp, hpBefore - Math.max(0, 7 - blockBefore));
  assert.ok([...battle.hand, ...battle.discardPile].some((card) => card.cardId === 'wound'));
  assert.equal(deckIntentPreview(boss, battle).label, '塞入 2 张灼伤');
  endClean(run, rules);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 10');
  endClean(run, rules);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 4');
  endClean(run, rules);
  assert.equal(boss.intent.kind, 'attack', '阶段 2 循环回到第一条');
  assert.equal(boss.cycle, 1);
  assert.equal(boss.intentIndex, 0);
});

test('钟楼夫人 · 薇拉：阶段 1 易伤/格挡/重击，阶段 2 先加力量再循环', () => {
  const { rules, run } = bossRun('bellkeeper', { seed: 102 });
  const battle = run.battle;
  const boss = battle.enemies[0];
  assert.equal(boss.maxHp, 170);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 8');
  deckEndTurn(run, rules);
  assert.equal(battle.playerHp, 92);
  assert.equal(battle.vulnerable, 1);
  assert.equal(deckIntentPreview(boss, battle).label, '格挡 14');
  deckEndTurn(run, rules);
  assert.equal(boss.block, 14);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 12');
  // 格挡生效：测试一记打击被格挡吸收。
  battle.energy = 3;
  const hand = dealHand(run, ['strike']);
  const hpBefore = boss.hp;
  // 此时玩家易伤 1 层在上一轮已递减：上一轮结束时 weak/vuln 递减 → 让我们直接检查伤害 6 被 14 格挡吸收。
  deckPlayCard(run, hand[0].uid, boss.uid, rules);
  assert.equal(boss.hp, hpBefore, '6 点伤害全部被格挡吸收');
  assert.equal(boss.block, 8);
  // 进入阶段 2：85 血以下。
  boss.hp = 86;
  boss.block = 0;
  battle.vulnerable = 0;
  battle.weak = 0;
  battle.energy = 3;
  const hand2 = dealHand(run, ['spark']);
  deckPlayCard(run, hand2[0].uid, boss.uid, rules);
  assert.equal(boss.phase, 2);
  assert.equal(deckIntentPreview(boss, battle).label, '力量 +2');
  deckEndTurn(run, rules);
  assert.equal(boss.strength, 2);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 10', '阶段 2 攻击 8 + 力量 2');
  deckEndTurn(run, rules);
  assert.equal(deckIntentPreview(boss, battle).label, '格挡 14');
  deckEndTurn(run, rules);
  assert.equal(boss.block, 14);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 14', '阶段 2 重击 12 + 力量 2');
});

test('尖塔之主 · 奥瑞恩：三意图蓄力—重击—崩塌循环，阶段 2 四意图循环', () => {
  const { rules, run } = bossRun('spirelord', { seed: 103 });
  const battle = run.battle;
  const boss = battle.enemies[0];
  assert.equal(boss.maxHp, 240);
  assert.equal(deckIntentPreview(boss, battle).label, '力量 +2');
  endClean(run, rules);
  assert.equal(boss.strength, 2);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 20');
  endClean(run, rules);
  assert.equal(battle.playerHp, 80);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 7', '崩塌 5 + 力量 2');
  assert.equal(boss.intent.status, 'burn');
  endClean(run, rules);
  assert.equal(battle.playerHp, 73);
  assert.ok([...battle.hand, ...battle.discardPile].some((card) => card.cardId === 'burn'));
  assert.equal(boss.intent.kind, 'buff');
  assert.equal(boss.intentIndex, 0);
  // 阶段 2：120 血以下。
  boss.hp = 121;
  battle.energy = 3;
  battle.block = 0;
  battle.playerHp = 100;
  battle.vulnerable = 0;
  battle.weak = 0;
  const hand = dealHand(run, ['spark']);
  deckPlayCard(run, hand[0].uid, boss.uid, rules);
  assert.equal(boss.phase, 2);
  assert.equal(boss.intentIndex, 0);
  assert.equal(deckIntentPreview(boss, battle).label, '力量 +2');
  // 阶段 2 循环：力量 2 → 攻击 20 → 攻击 7 → 攻击 10 → 回到力量。
  endClean(run, rules);
  assert.equal(boss.strength, 4);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 22');
  endClean(run, rules);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 9');
  endClean(run, rules);
  assert.equal(deckIntentPreview(boss, battle).label, '攻击 12', '阶段 2 第四意图 8 + 力量 4');
  endClean(run, rules);
  assert.equal(boss.intent.kind, 'buff');
  assert.equal(boss.cycle, 1);
  assert.equal(boss.strength, 4);
  assert.equal(deckIntentPreview(boss, battle).label, '力量 +2');
});

// ---------------------------------------------------------------------------
// 十三、进阶 A1–A20 逐条
// ---------------------------------------------------------------------------

test('进阶生效等级与目标表：上级包含下级、越界夹取', () => {
  assert.equal(DECK_ASCENSION.length, 11);
  assert.deepEqual(DECK_ASCENSION.map((item) => item.level), [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
  assert.deepEqual(activeAscensionDefs(0), []);
  assert.deepEqual(activeAscensionDefs(5).map((item) => item.level), [1, 2, 4]);
  assert.equal(activeAscensionDefs(20).length, 11);
  assert.equal(activeAscensionDefs(99).length, 11, '超过 20 按 20 处理');
  assert.equal(activeAscensionDefs(-3).length, 0);
  assert.deepEqual(ascensionTargets(5), { eliteHpMul: 0.1, normalDamageMul: 0.1, normalHpMul: 0.1 });
  assertClose(ascensionTargets(20).rarePityMaxMul, 0.25);
  assertClose(ascensionTargets(20).campRestMul, -0.3);
  assertClose(ascensionTargets(20).goldMul, -0.2);
  assertClose(ascensionTargets(20).bossPhase2Mul, 0.15);
});

test('A1 精英生命 +10%、A14 精英伤害 +15%：只作用于精英战中的精英', () => {
  const eliteRules = { floors: 4, bossFloor: 4, eliteFloors: [1], campFloors: [], bossPool: ['spirelord'] };
  const base = makeRun({ seed: 111, rules: eliteRules, options: { ascension: 0 } });
  const elite0 = base.run.battle.enemies[0];
  const small0 = base.run.battle.enemies[1];
  assert.equal(elite0.defId, 'eliteKnight');
  assert.equal(small0.defId, 'mawBeast');
  assert.equal(elite0.maxHp, 70);
  assert.equal(elite0.damageMul, 1);
  const a1 = makeRun({ seed: 111, rules: eliteRules, options: { ascension: 1 } });
  assert.equal(a1.run.ascension, 1);
  assert.equal(a1.run.battle.enemies[0].maxHp, 77, '70 × 1.1 = 77');
  assert.equal(a1.run.battle.enemies[1].maxHp, 30, '普通小怪不受 A1 影响');
  assert.equal(a1.run.battle.enemies[0].damageMul, 1);
  const a14 = makeRun({ seed: 111, rules: eliteRules, options: { ascension: 14 } });
  assertClose(a14.run.battle.enemies[0].damageMul, 1.15);
  assertClose(a14.run.battle.enemies[1].damageMul, 1.1, 1e-9); // 小怪为普通敌人，吃到 A2 的 +10%
  // 精英伤害 +15% 体现在意图数值上：eliteKnight 攻击 9 → 9 × 1.15 = 10.35 → 10。
  const elite = a14.run.battle.enemies[0];
  elite.intent = { kind: 'attack', value: 9, status: 'vulnerable', count: 2 };
  assert.equal(deckIntentPreview(elite, a14.run.battle).damage, 10);
});

test('A2 普通敌人伤害 +10%、A4 普通敌人生命 +10%', () => {
  const base = makeRun({ seed: 112 });
  assert.equal(base.run.battle.enemies[0].maxHp, 24);
  assert.equal(base.run.battle.enemies[0].damageMul, 1);
  const a2 = makeRun({ seed: 112, options: { ascension: 2 } });
  assertClose(a2.run.battle.enemies[0].damageMul, 1.1);
  assert.equal(a2.run.battle.enemies[0].maxHp, 24, 'A2 不影响生命');
  // 攻击 5 × 1.1 = 5.5 → 四舍五入为 6。
  const probe = forceEnemy(a2.run, { id: 'probe', name: '探针', hp: 60, intents: [{ kind: 'attack', value: 5 }] }, { damageMul: 1.1 });
  assert.equal(deckIntentPreview(probe, a2.run.battle).damage, 6);
  const a4 = makeRun({ seed: 112, options: { ascension: 4 } });
  assert.equal(a4.run.battle.enemies[0].maxHp, 26, '24 × 1.1 = 26.4 → 26');
  assertClose(a4.run.battle.enemies[0].damageMul, 1.1, 1e-9); // A4 包含 A2 的伤害 +10%
});

test('A6 起始牌组加入 1 张伤口、A8 营地休息 -30%、A10 首领生命 +15%', () => {
  const a6 = makeRun({ seed: 113, options: { ascension: 6 } });
  assert.equal(a6.run.deck.length, 11);
  assert.equal(a6.run.deck.filter((card) => card.cardId === 'wound').length, 1);
  assert.equal(a6.run.deck.some((card) => card.cardId === 'wound' && card.upgraded), false);
  // A6 的伤口进入抽牌循环。
  const total = a6.run.battle.hand.length + a6.run.battle.drawPile.length;
  assert.equal(total, 11);
  // A8。
  const a8 = makeRun({ seed: 113, options: { ascension: 8 } });
  assert.equal(deckCampHealAmount(a8.run, a8.rules), 21);
  assert.equal(deckCampHealAmount(baseRun().run, baseRun().rules), 30);
  // A10：三位首领生命 +15%。
  const a10a = bossRun('archivist', { seed: 1, ascension: 10 });
  assert.equal(a10a.run.battle.enemies[0].maxHp, 127, '110 × 1.15 = 126.5 → 127');
  const a10b = bossRun('bellkeeper', { seed: 1, ascension: 10 });
  assert.equal(a10b.run.battle.enemies[0].maxHp, 196, '170 × 1.15 = 195.5 → 196');
  const a10c = bossRun('spirelord', { seed: 1, ascension: 10 });
  assert.equal(a10c.run.battle.enemies[0].maxHp, 276, '240 × 1.15 = 276');
});

test('A12 所有敌人生命再 +10%、A16 战斗金币 -20%', () => {
  const a12 = makeRun({ seed: 114, options: { ascension: 12 } });
  assert.equal(a12.run.battle.enemies[0].maxHp, 29, '24 × (1 + 0.1 + 0.1) = 28.8 → 29');
  const boss12 = bossRun('archivist', { seed: 1, ascension: 12 });
  assert.equal(boss12.run.battle.enemies[0].maxHp, 138, '110 × (1 + 0.15 + 0.1) = 137.5 → 138');
  const a16 = makeRun({ seed: 115, options: { ascension: 16 } });
  const reward = winReward(a16.run, a16.rules);
  assert.equal(reward.goldGained, 10, '12 × 0.8 = 9.6 → 10');
  assert.equal(a16.run.gold, 10);
});

test('A18 稀有保底上限 +25% 与 A20 阶段 2 强化（额外行动与第二循环数值 +15%）', () => {
  // A18 已在保底测试中验证；此处复核上限数值。
  const a18 = makeRun({ seed: 116, options: { ascension: 18 } });
  const w = deckRewardWeights({ ...a18.run, rarePity: 99 }, a18.rules, 'normal');
  assertClose(w[1], 87);
  // A20：阶段 2 第 1 轮循环数值不变。
  const { rules, run } = bossRun('bellkeeper', { seed: 117, ascension: 20 });
  const battle = run.battle;
  const boss = battle.enemies[0];
  const bellDef = getDeckBoss('bellkeeper');
  Object.assign(boss, { phase: 2, cycle: 0, intentIndex: 0, intent: bellDef.phase2[0], hp: 80 });
  assertClose(ascensionTargets(20).bossPhase2Mul, 0.15);
  assert.equal(deckIntentPreview(boss, battle).kind, 'buff');
  deckEndTurn(run, rules);
  assert.equal(boss.strength, 2);
  // 第 1 轮循环内：攻击 8 + 力量 2 = 10，不乘 1.15。
  assert.equal(deckIntentPreview(boss, battle).damage, 10);
  deckEndTurn(run, rules);
  assert.equal(boss.intentIndex, 2);
  deckEndTurn(run, rules);
  assert.equal(boss.intentIndex, 3);
  // 执行最后一条意图（重击 12 + 力量 2 = 14）：随后循环归零，触发额外行动（攻击 8 + 力量 2 = 10 → ×1.15 = 11.5 → 12）。
  battle.playerHp = 100;
  battle.block = 0;
  battle.vulnerable = 0;
  deckEndTurn(run, rules);
  assert.equal(battle.turn, 5);
  assert.equal(boss.cycle, 1);
  assert.equal(boss.intentIndex, 0);
  // 14 + 12（额外行动）= 26；额外行动附带易伤 1 层，但易伤在攻击之后施加，不影响本次伤害。
  assert.equal(battle.playerHp, 100 - 26);
  // 第二循环：攻击 8 + 力量 2 = 10 → ×1.15 = 11.5 → 12。
  deckEndTurn(run, rules);
  assert.equal(boss.strength, 4);
  assert.equal(deckIntentPreview(boss, battle).damage, 14, '(8 + 4) × 1.15 = 13.8 → 14');
  // 对照组：A0 不触发额外行动且第二循环数值不放大。
  const base = bossRun('bellkeeper', { seed: 117, ascension: 0 });
  const b2 = base.run.battle;
  const boss2 = b2.enemies[0];
  Object.assign(boss2, { phase: 2, cycle: 0, intentIndex: 3, intent: bellDef.phase2[3], hp: 80, strength: 2 });
  b2.playerHp = 100;
  b2.block = 0;
  b2.vulnerable = 0;
  deckEndTurn(base.run, base.rules);
  assert.equal(boss2.cycle, 1);
  assert.equal(b2.playerHp, 100 - 14, 'A0 只执行一次重击');
  deckEndTurn(base.run, base.rules);
  assert.equal(boss2.strength, 4);
  assert.equal(deckIntentPreview(boss2, b2).damage, 12, 'A0 第二循环不放大（8 + 力量 4）');
});

// 基准参照：默认 A0 新开一局（用于 A8 对照）。
function baseRun() {
  return makeRun({ seed: 1 });
}

// ---------------------------------------------------------------------------
// 十四、遗物实战效果
// ---------------------------------------------------------------------------

test('能量核心：每场战斗首次打出 2 费及以上牌返还 1 点能量（不超过上限）', () => {
  const { rules, run } = makeRun({ seed: 121, options: { startRelic: 'energyCore' } });
  const battle = run.battle;
  const [cWall, cBash] = dealHand(run, ['ironWall', 'bash', 'strike']);
  battle.energy = 3;
  assert.equal(deckPlayCard(run, cWall.uid, undefined, rules).ok, true);
  assert.equal(battle.energy, 2, '3 − 2 + 1 = 2');
  assert.equal(battle.bigCardRefunded, true);
  const enemy = battle.enemies[0];
  assert.equal(deckPlayCard(run, cBash.uid, enemy.uid, rules).ok, true);
  assert.equal(battle.energy, 0, '本场战斗后续 2 费牌不再返还');
  // 下回合不重置标记：每场战斗仅首次触发。
  deckEndTurn(run, rules);
  assert.equal(battle.turn, 2);
  assert.equal(battle.bigCardRefunded, true);
  const next = dealHand(run, ['ironWall']);
  battle.energy = 3;
  deckPlayCard(run, next[0].uid, undefined, rules);
  assert.equal(battle.energy, 1, '第二回合 3 − 2 = 1，不再返还');
  // 1 费牌不触发返还。
  run.battle = deckCreateBattle(run, rules);
  const cheapBattle = run.battle;
  const cheap = dealHand(run, ['strike']);
  cheapBattle.energy = 3;
  deckPlayCard(run, cheap[0].uid, cheapBattle.enemies[0].uid, rules);
  assert.equal(cheapBattle.energy, 2);
  assert.equal(cheapBattle.bigCardRefunded, false);
  // 下一场战斗重置：再次返还。
  run.battle = deckCreateBattle(run, rules);
  const fresh = run.battle;
  const again = dealHand(run, ['ironWall']);
  fresh.energy = 3;
  deckPlayCard(run, again[0].uid, undefined, rules);
  assert.equal(fresh.energy, 2);
  assert.equal(fresh.bigCardRefunded, true);
});

test('荆棘吊坠反伤无视敌方格挡，仅在每回合首次受击触发', () => {
  const { rules, run } = makeRun({ seed: 122 });
  const battle = run.battle;
  const enemy = forceEnemy(run, { id: 'smasher', name: '重击者', hp: 80, intents: [{ kind: 'attack', value: 6 }, { kind: 'attack', value: 6 }] }, { block: 10 });
  deckEndTurn(run, rules);
  assert.equal(battle.playerHp, 94);
  assert.equal(enemy.hp, 77, '反伤 3 点');
  assert.equal(enemy.block, 0, '敌人行动开始时清空自己的格挡');
  deckEndTurn(run, rules);
  assert.equal(enemy.hp, 74, '下一回合首次受击再次反伤');
});

test('抽牌护符、格挡大师、余烬之书：跨回合持续生效', () => {
  // 抽牌护符：起手 6 张、每回合 6 张。
  const charm = makeRun({ seed: 123, options: { startRelic: 'drawCharm' } });
  assert.equal(charm.run.battle.hand.length, 6);
  const charmCard = dealHand(charm.run, ['emberShield', 'strike', 'strike', 'strike', 'strike', 'strike']);
  charm.run.battle.energy = 3;
  deckPlayCard(charm.run, charmCard[0].uid, undefined, charm.rules);
  assert.equal(charm.run.battle.hand.length, 6, '6 张手牌上限：打出 1 张后抽回 1 张');
  // 格挡大师 2 层：回合开始保留 50% 格挡。
  const master = makeRun({ seed: 124, options: { startRelic: null } });
  master.run.relics.blockMaster = 2;
  master.run.bonus = collectDeckBonus(master.run.relics);
  master.run.battle = deckCreateBattle(master.run, master.rules);
  master.run.battle.block = 20;
  deckEndTurn(master.run, master.rules);
  assert.equal(master.run.battle.block, 10);
  // 余烬之书 2 层：胜利后回复 10% 最大生命。
  const tome = makeRun({ seed: 125, options: { startRelic: null } });
  tome.run.relics.emberTome = 2;
  tome.run.bonus = collectDeckBonus(tome.run.relics);
  tome.run.battle = deckCreateBattle(tome.run, tome.rules);
  tome.run.battle.playerHp = 40;
  winReward(tome.run, tome.rules);
  assert.equal(tome.run.hp, 50);
});

test('幸运与黄金神像：放大普通战金币，精英/首领战按比例额外结算金币', () => {
  // 命运骰子 1 层（幸运 +5）：普通战金币 round(12 × 1.05) = 13。
  const dice = makeRun({ seed: 141, options: { startRelic: 'gamblerDice' } });
  assert.equal(dice.run.bonus.luck, 5);
  let reward = winReward(dice.run, dice.rules);
  assert.equal(reward.goldGained, 13);
  assert.equal(dice.run.gold, 13);
  assert.equal(dice.run.stats.goldEarned, 13);
  assert.equal('extraRelicId' in reward, false, '普通战不触发额外遗物掉落');
  assert.equal(reward.relicId, undefined, '普通战不掉落遗物');
  // 黄金神像 1 层（幸运 +2 · 战斗金币 +20%）：round(12 × 1.02 × 1.2) = round(14.688) = 15。
  const idol = makeRun({ seed: 142, options: { startRelic: 'goldIdol' } });
  assert.equal(idol.run.bonus.luck, 2);
  assertClose(idol.run.bonus.battleGoldPct, DECK_GOLD_IDOL_BATTLE_GOLD_PCT);
  reward = winReward(idol.run, idol.rules);
  assert.equal(reward.goldGained, 15);
  assert.equal(idol.run.gold, 15);
  assert.equal(idol.run.stats.goldEarned, 15);
  // 幸运古币 1 层 + 黄金神像 1 层：幸运 8+2=10，round(12 × 1.1 × 1.2) = round(15.84) = 16。
  const stack = makeRun({ seed: 143, options: { startRelic: 'fortuneCoin' } });
  stack.run.relics.goldIdol = 1;
  stack.run.bonus = collectDeckBonus(stack.run.relics);
  assert.equal(stack.run.bonus.luck, 10);
  reward = winReward(stack.run, stack.rules);
  assert.equal(reward.goldGained, 16);
  assert.equal(stack.run.stats.goldEarned, 16);
  // A16 金币 −20% 与幸运、黄金神像叠乘：round(12 × 0.8 × 1.1 × 1.2) = round(12.672) = 13。
  const hard = makeRun({ seed: 144, rules: { ascension: 16 }, options: { ascension: 16, startRelic: 'fortuneCoin' } });
  hard.run.relics.goldIdol = 1;
  hard.run.bonus = collectDeckBonus(hard.run.relics);
  reward = winReward(hard.run, hard.rules);
  assert.equal(reward.goldGained, 13);
  // 精英/首领战：黄金神像加成 > 0 时额外金币 = round(12 × 1.5 × 0.2 × 1.02) = round(3.672) = 4。
  const boss = bossRun('archivist', { seed: 145, floors: 3, bossFloor: 2 });
  boss.run.relics.goldIdol = 1;
  boss.run.bonus = collectDeckBonus(boss.run.relics);
  boss.run.floor = 2;
  boss.run.battle = deckCreateBattle(boss.run, boss.rules);
  assert.equal(boss.run.battle.kind, 'boss');
  reward = winReward(boss.run, boss.rules);
  assert.equal(reward.goldGained, 4);
  assert.equal(boss.run.gold, 4);
  assert.equal(boss.run.stats.goldEarned, 4);
  // 宿主外部提供 bonus（bonusAuto=false）时，battleGoldPct 不经过通用 ruleBonus，按遗物层数补算：round(12 × 1.02 × 1.2) = 15。
  const host = makeRun({ seed: 146, options: { startRelic: 'goldIdol', bonus: { luck: 2 } } });
  assert.equal(host.run.bonusAuto, false);
  assert.equal(host.run.bonus.battleGoldPct, 0);
  reward = winReward(host.run, host.rules);
  assert.equal(reward.goldGained, 15);
});

test('幸运系遗物开局效果：幸运古币、命运骰子、贤者之石与黄金神像', () => {
  const coin = makeRun({ seed: 161, options: { startRelic: 'fortuneCoin' } });
  assert.deepEqual(coin.run.relics, { fortuneCoin: 1 });
  assert.equal(coin.run.bonus.luck, 8);
  assert.equal(coin.run.bonus.battleGoldPct, 0);
  const dice = makeRun({ seed: 161, options: { startRelic: 'gamblerDice' } });
  assert.equal(dice.run.bonus.luck, 5);
  assertClose(dice.run.bonus.rareWeightPct, 0.05);
  // 命运骰子 1 层：先 rareWeightPct 再幸运 → 稀有 37×1.05×1.05 = 40.7925，史诗 3×1.02 = 3.06，普通扣到 56.1475。
  const w = deckRewardWeights(dice.run, dice.rules, 'normal');
  assertClose(w[1], 40.7925);
  assertClose(w[2], 3.06);
  assertClose(w[0], 56.1475);
  assertClose(w[0] + w[1] + w[2], 100);
  // 贤者之石：幸运 +6 且战后回复 5% 最大生命（100 × 5% = 5）。
  const sage = makeRun({ seed: 162, options: { startRelic: 'sageStone' } });
  assert.equal(sage.run.bonus.luck, 6);
  assertClose(sage.run.bonus.healAfterBattlePct, 0.05);
  sage.run.battle.playerHp = 50;
  winReward(sage.run, sage.rules);
  assert.equal(sage.run.hp, 55);
  // 黄金神像 3 层：幸运 +6，战斗金币 +60% → round(12 × 1.06 × 1.6) = round(20.352) = 20。
  const idol = makeRun({ seed: 163, options: { startRelic: 'goldIdol' } });
  idol.run.relics.goldIdol = 3;
  idol.run.bonus = collectDeckBonus(idol.run.relics);
  assert.equal(idol.run.bonus.luck, 6);
  assertClose(idol.run.bonus.battleGoldPct, 0.6);
  const reward = winReward(idol.run, idol.rules);
  assert.equal(reward.goldGained, 20);
});

// ---------------------------------------------------------------------------
// 十五、自动出牌与 12 层自动通关模拟
// ---------------------------------------------------------------------------

test('自动出牌：单回合会优先击杀，打完自动结束回合', () => {
  const { rules, run } = makeRun({ seed: 131 });
  const battle = run.battle;
  const hand = dealHand(run, ['strike', 'strike', 'strike', 'bash', 'defend']);
  assert.equal(hand.length, 5);
  battle.energy = 3;
  battle.enemies[0].hp = 10;
  battle.enemies[1].hp = 10;
  deckAutoPlayTurn(run, rules);
  // 两次重击/打击足以击杀第一只，剩余敌人或进入奖励，或至少打出一张牌。
  assert.ok(run.phase === 'reward' || battle.turn === 2);
  if (run.phase === 'battle') assert.ok(run.battle.cardsPlayedThisTurn === 0 && run.battle.turn === 2);
});

test('自动战斗与 12 层通关模拟：固定种子可稳定通关并记录胜场、遗物与牌组规模', () => {
  const rules = rulesWith();
  // 遗物池由 6 枚扩至 10 枚后固定种子 1 的掉落序列改变（止步第 12 层首领），改用仍能完整通关的种子 2 验证通关记录。
  const run = createDeckRun(rules, undefined, { seed: 2 });
  const phase = deckAutoResolve(run, rules);
  assert.equal(phase, 'victory');
  assert.equal(run.phase, 'victory');
  assert.equal(run.floor, 12);
  assert.equal(run.stats.bossWins, 3, '依次击败三位首领');
  assert.equal(run.stats.battlesWon, 9, '6 场普通战 + 3 场首领战');
  assert.equal(run.stats.cardsAdded, 8, '除最终首领外每场胜利选 1 张牌');
  assert.equal(run.deck.length, 18);
  assert.deepEqual(run.relics, { thornPendant: 1, emberTome: 1, energyCore: 1 });
  const relicTotal = Object.values(run.relics).reduce((sum, count) => sum + count, 0);
  assert.ok(relicTotal >= 3, '开局 1 枚 + 前两位首领各掉 1 枚');
  assert.equal(run.hp, 13);
  assert.ok(run.hp > 0 && run.hp <= run.maxHp);
  assert.equal(run.gold, 72);
  assert.ok(run.gold > 0);
  // 多个种子：A0 通关率约一半，至少若干个种子稳定通关。
  let wins = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const r = createDeckRun(rules, undefined, { seed });
    if (deckAutoResolve(r, rules) === 'victory') wins += 1;
  }
  assert.ok(wins >= 6, `A0 12 个种子通关数 ${wins} 应不少于 6`);
  // A20 明显更难：同样种子几乎无法通关。
  const hardRules = { ...rules, ascension: 20 };
  let hardWins = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const r = createDeckRun(hardRules, undefined, { seed });
    if (deckAutoResolve(r, hardRules) === 'victory') hardWins += 1;
  }
  assert.ok(hardWins <= 2, `A20 通关数 ${hardWins} 应远低于 A0`);
});

test('自动整局策略：chooseReward 返回 -1 时跳过奖励换金币', () => {
  const rules = rulesWith();
  const run = createDeckRun(rules, undefined, { seed: 1 });
  deckAutoBattle(run, rules);
  assert.equal(run.phase, 'reward');
  const phase = deckAutoResolve(run, rules, undefined, { chooseReward: () => -1 });
  assert.ok(phase === 'defeat' || phase === 'victory' || phase === 'battle');
  // 跳过奖励后金币至少包含第一层的跳过金币 13（若首战失败则金币不变，但这里首战已胜利）。
  assert.ok(run.gold >= 13);
  assert.equal(run.stats.cardsAdded, 0, '全部跳过时不增加牌组张数');
  assert.equal(run.deck.length, 10);
});

test('自动结算容错：未分出胜负的战斗不会死循环，摘要与评分工具可用', () => {
  const { rules, run } = makeRun({ seed: 132 });
  // 把敌人血量设为极高并每回合不清空，验证 deckAutoBattle 在回合上限内返回。
  run.battle.enemies[0].hp = 99999;
  run.battle.enemies[0].maxHp = 99999;
  run.battle.enemies[1].hp = 99999;
  run.battle.enemies[1].maxHp = 99999;
  for (const enemy of run.battle.enemies) enemy.intent = { kind: 'unknown' };
  deckAutoBattle(run, rules, undefined, 3);
  assert.equal(run.battle.turn, 4, '最多执行 3 个玩家回合后返回');
  // 摘要。
  const summary = deckSummary(run);
  assert.match(summary, /尖塔牌组/);
  assert.match(summary, /第 1 \/ 12 层/);
  // 奖励评分：输出牌优于基础牌，状态牌为负。
  assert.ok(deckRewardScore(getDeckCard('annihilate')) > deckRewardScore(getDeckCard('strike')));
  assert.ok(deckRewardScore(getDeckCard('flameSlash')) > deckRewardScore(getDeckCard('strike')));
  assert.ok(deckRewardScore(getDeckCard('wound')) < 0);
  assert.ok(deckRewardScore(getDeckCard('strike'), true) > deckRewardScore(getDeckCard('strike')));
});

test('荆棘反伤击杀首领后不追加行动，反伤触发阶段 2 时保留阶段 2 开场意图', () => {
  // 反伤击杀：A20 钟楼夫人阶段 2 末条重击被荆棘吊坠反伤击杀，不应再执行额外行动把玩家打死。
  const lethal = bossRun('bellkeeper', { seed: 119, ascension: 20 });
  const battle = lethal.run.battle;
  const boss = battle.enemies[0];
  const bellDef = getDeckBoss('bellkeeper');
  Object.assign(boss, { phase: 2, cycle: 0, intentIndex: 3, intent: bellDef.phase2[3], hp: 2, strength: 0 });
  battle.playerHp = 100;
  battle.block = 0;
  battle.vulnerable = 0;
  battle.thornsUsed = false;
  battle.hand = [];
  deckEndTurn(lethal.run, lethal.rules);
  assert.equal(boss.hp, 0);
  assert.equal(boss.alive, false);
  assert.equal(battle.playerHp, 100 - 12, '只承受末条重击 12 点，反伤击杀后不再追加额外行动');
  assert.notEqual(lethal.run.phase, 'defeat');

  // 阶段切换：阶段 1 末条攻击被反伤打进阶段 2 后，下一回合应执行阶段 2 开场首个意图（力量 +2）。
  const crossing = bossRun('bellkeeper', { seed: 120, ascension: 0 });
  const b2 = crossing.run.battle;
  const boss2 = b2.enemies[0];
  Object.assign(boss2, { phase: 1, cycle: 0, intentIndex: 2, intent: bellDef.phase1[2], hp: 86, strength: 0 });
  b2.playerHp = 100;
  b2.block = 0;
  b2.vulnerable = 0;
  b2.thornsUsed = false;
  b2.hand = [];
  deckEndTurn(crossing.run, crossing.rules);
  assert.equal(boss2.phase, 2, '反伤把首领生命打到 50% 以下进入阶段 2');
  assert.equal(boss2.hp, 83);
  assert.equal(boss2.intentIndex, 0, '阶段切换后不被推进到第二条意图');
  assert.equal(boss2.intent.kind, 'buff', '阶段 2 开场意图保持为力量增益');
});
