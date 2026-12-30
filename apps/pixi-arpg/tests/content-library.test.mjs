import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/game/rng.ts';
import {
  BOSS_KINDS,
  DEFAULT_DECK,
  ENEMY_TYPES,
  createDefaultGameConfig,
} from '../src/game/schema.ts';
import { DEFAULT_MODE_RULES } from '../src/game/modes.ts';
import { DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import { summarizeIssues, validateGameConfig } from '../src/game/validate.ts';
import { RULE_BOON_KEYS, RULE_BOON_TEXT, describeRuleBoon, isRuleBoonKey } from '../src/game/rule-meta.ts';
import {
  AFFIX_META,
  ELITE_AFFIXES,
  eliteAffixPool,
  rollEliteAffixes,
} from '../src/game/affixes.ts';
import {
  CURSE_DEFS,
  CURSE_IDS,
  aggregateCurseEffects,
  applyCurse,
  getCurseDef,
  reachedTrialMilestones,
  rollCurseChoices,
  trialLevel,
  trialLuckBonus,
  trialRewardMultiplier,
} from '../src/game/curse.ts';
import {
  TOWER_KINDS,
  TOWER_PATHS,
  getTowerKind,
  getTowerLevelStats,
  polylineLength,
  towerSellRefund,
  towerUpgradeCost,
} from '../src/game/towers.ts';
import { GAMBLE_RARITY_ORDER, GAMBLE_SYMBOLS, gambleSymbolsByRarity, getGambleSymbol } from '../src/game/gamble.ts';
import {
  BOSS_RUSH_BLESSINGS,
  ENDLESS_CYCLE_MODIFIERS,
  ENDLESS_MODIFIER_IDS,
  INHERIT_MOVES,
  TWIN_BOSS_ENCOUNTERS,
  getEndlessModifier,
} from '../src/game/run-modifiers.ts';
import {
  RESONANCE_BOONS,
  RESONANCE_BOON_IDS,
  isResonanceBoon,
  satisfiedResonanceIds,
} from '../src/game/resonance.ts';
import {
  DECK_ASCENSION,
  DECK_BOSSES,
  DECK_CARDS,
  DECK_ENEMIES,
  DECK_STARTING,
  activeAscensionDefs,
  ascensionTargets,
  getDeckBoss,
  getDeckCard,
  getDeckEnemy,
} from '../src/game/deck.ts';
import { DECK_CARDS as RAW_CARDS, DECK_BOSSES as RAW_BOSSES, DECK_ENEMIES as RAW_ENEMIES } from '../src/game/deck-content.ts';

// 断言编号列表无重复。
function assertUniqueIds(list, label) {
  const ids = list.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length, `${label} 存在重复编号：${ids.join(', ')}`);
}

// 收集恩赐中所有 rule 类型效果（主效果与额外效果）。
function ruleEffectsOf(boons) {
  const keys = [];
  for (const boon of boons) {
    if (boon.effect?.kind === 'rule') keys.push({ id: boon.id, key: boon.effect.key, value: boon.effect.value });
    for (const extra of boon.extraEffects ?? []) {
      if (extra.kind === 'rule') keys.push({ id: boon.id, key: extra.key, value: extra.value });
    }
  }
  return keys;
}

test('内容库：所有编号集合唯一', () => {
  assert.equal(new Set(ENEMY_TYPES).size, ENEMY_TYPES.length);
  assert.equal(new Set(BOSS_KINDS).size, BOSS_KINDS.length);
  assertUniqueIds(DECK_CARDS, '牌组卡牌');
  assertUniqueIds(DECK_ENEMIES, '牌组敌人');
  assertUniqueIds(DECK_BOSSES, '牌组首领');
  assertUniqueIds(TOWER_KINDS, '塔种');
  assertUniqueIds(GAMBLE_SYMBOLS, '赌坊符号');
  assertUniqueIds(CURSE_DEFS, '诅咒');
  assertUniqueIds(RESONANCE_BOONS, '共鸣恩赐');
  assertUniqueIds(BOSS_RUSH_BLESSINGS, '连战祝福');
  assertUniqueIds(ELITE_AFFIXES, '精英词缀');
  assertUniqueIds(ENDLESS_CYCLE_MODIFIERS, '无尽修正');
  for (const id of ENDLESS_MODIFIER_IDS) assert.ok(getEndlessModifier(id), `无效无尽修正 ${id}`);
  assert.equal(new Set(TWIN_BOSS_ENCOUNTERS.map((item) => item.index)).size, TWIN_BOSS_ENCOUNTERS.length);
  assert.equal(new Set(RULE_BOON_KEYS).size, RULE_BOON_KEYS.length);
  assert.equal(new Set(RESONANCE_BOON_IDS).size, RESONANCE_BOONS.length);
  assert.deepEqual(DECK_CARDS, RAW_CARDS);
  assert.deepEqual(DECK_ENEMIES, RAW_ENEMIES);
  assert.deepEqual(DECK_BOSSES, RAW_BOSSES);
  assert.deepEqual(DEFAULT_DECK.cards, DECK_CARDS);
});

test('内容库：默认配置基础数值范围合法', () => {
  const config = createDefaultGameConfig();
  assert.equal(Object.keys(config.enemies).length, 25);
  assert.equal(Object.keys(config.bosses).length, 13);
  for (const type of ENEMY_TYPES) {
    const enemy = config.enemies[type];
    assert.ok(enemy.hp > 0, `${type}.hp`);
    // 爆破工靠自爆、拾荒鼠靠偷掉落，二者不走普攻，基础伤害为 0 属正常。
    const noMelee = type === 'sapper' || type === 'scavenger';
    assert.ok(noMelee ? enemy.damage >= 0 : enemy.damage > 0, `${type}.damage`);
    assert.ok(enemy.speed > 0 && enemy.speed < 400, `${type}.speed`);
    assert.ok(enemy.radius > 0, `${type}.radius`);
    assert.ok(enemy.xp >= 0, `${type}.xp`);
    assert.ok(enemy.scale > 0, `${type}.scale`);
    if (enemy.shieldPct !== undefined) assert.ok(enemy.shieldPct >= 0 && enemy.shieldPct < 1, `${type}.shieldPct`);
    if (enemy.attackRange !== undefined) assert.ok(enemy.attackRange > 0, `${type}.attackRange`);
    if (enemy.attackInterval !== undefined) assert.ok(enemy.attackInterval > 0, `${type}.attackInterval`);
  }
  for (const kind of BOSS_KINDS) {
    const boss = config.bosses[kind];
    assert.ok(boss.hp > 0, `${kind}.hp`);
    assert.ok(boss.radius > 0, `${kind}.radius`);
    for (const phase of boss.phases ?? []) {
      assert.ok(phase.atPct > 0 && phase.atPct < 1, `${kind}.phases.atPct`);
      assert.ok(phase.speedMul === undefined || (phase.speedMul > 0 && phase.speedMul < 5), `${kind}.phases.speedMul`);
      assert.ok(phase.hasteMul === undefined || (phase.hasteMul > 0 && phase.hasteMul < 5), `${kind}.phases.hasteMul`);
      assert.ok((phase.extraMoves ?? []).every((move) => typeof move === 'string' && move.length > 0));
    }
  }
});

test('内容库：默认配置校验 0 错误', () => {
  const config = createDefaultGameConfig();
  const issues = validateGameConfig(config);
  const errors = issues.filter((issue) => issue.severity === 'error');
  assert.deepEqual(errors, [], `默认配置存在错误：${JSON.stringify(errors.slice(0, 3))}`);
  assert.equal(summarizeIssues(issues).errors, 0);
});

test('内容库：全部 rule 恩赐键都在 RULE_BOON_KEYS 中且有文案', () => {
  const config = createDefaultGameConfig();
  const allBoons = [...config.boons, ...RESONANCE_BOONS];
  const ruleEffects = ruleEffectsOf(allBoons);
  assert.ok(ruleEffects.length >= 4, '默认内容与共鸣恩赐中应包含 rule 类型效果');
  for (const effect of ruleEffects) {
    assert.ok(isRuleBoonKey(effect.key), `${effect.id} 的 rule 键 ${effect.key} 不在 RULE_BOON_KEYS`);
    assert.ok(Number.isFinite(effect.value), `${effect.id} 的 rule 数值非有限数`);
    assert.ok(describeRuleBoon(effect.key, effect.value).length > 0);
  }
  for (const key of RULE_BOON_KEYS) {
    assert.ok(RULE_BOON_TEXT[key] && RULE_BOON_TEXT[key].length > 0, `${key} 缺少文案`);
    assert.ok(describeRuleBoon(key, 0.25).includes('%') || describeRuleBoon(key, 2).length > 0);
  }
  assert.equal(isRuleBoonKey('notARealKey'), false);
});

test('内容库：requires 引用的恩赐都存在且不重复', () => {
  const config = createDefaultGameConfig();
  const ids = new Set([...config.boons, ...RESONANCE_BOONS].map((boon) => boon.id));
  for (const boon of config.boons) {
    if (!boon.requires) continue;
    assert.equal(boon.requires.length, 2, `${boon.id}.requires 应为两个前置`);
    assert.notEqual(boon.requires[0], boon.requires[1]);
    for (const ref of boon.requires) assert.ok(ids.has(ref), `${boon.id}.requires 引用了不存在的 ${ref}`);
  }
  for (const boon of RESONANCE_BOONS) {
    assert.ok(boon.requires && boon.requires.length === 2, `${boon.id} 缺少 requires`);
    for (const ref of boon.requires) {
      assert.ok(config.boons.some((item) => item.id === ref), `${boon.id}.requires 引用了不存在的默认恩赐 ${ref}`);
    }
    assert.equal(boon.exclusive, true);
    assert.equal(boon.maxStacks, 1);
    assert.ok(isResonanceBoon(boon.id));
  }
  assert.equal(isResonanceBoon('rage'), false);
});

test('内容库：共鸣恩赐按前置自动激活', () => {
  const config = createDefaultGameConfig();
  const all = [...config.boons, ...RESONANCE_BOONS];
  assert.deepEqual(satisfiedResonanceIds(all, {}), []);
  assert.deepEqual(satisfiedResonanceIds(all, { rage: 1 }), []);
  // 怒+疾风触发炽刃；疾风+霜意（rime）同时满足余烬寒霜共鸣的前置。
  assert.deepEqual(satisfiedResonanceIds(all, { rage: 1, swift: 1 }), ['resonanceBlaze']);
  assert.deepEqual(satisfiedResonanceIds(all, { rage: 1, swift: 1, rime: 1 }), ['resonanceBlaze', 'resonanceEmberFrost']);
  assert.deepEqual(satisfiedResonanceIds(all, { rime: 1, bulwark: 1 }), ['resonanceIceHeart']);
  // 已被直接拥有时不再作为待激活项返回。
  assert.deepEqual(satisfiedResonanceIds(all, { rage: 1, swift: 1, resonanceBlaze: 1 }), []);
});

test('内容库：精英词缀元数据与抽取约束', () => {
  assert.equal(ELITE_AFFIXES.length, 8);
  assert.equal(Object.keys(AFFIX_META).length, 8);
  for (const affix of ELITE_AFFIXES) {
    assert.ok(['offense', 'defense', 'control'].includes(affix.category), `${affix.id}.category`);
    assert.ok(affix.name.length > 0 && affix.desc.length > 0);
    assert.equal(AFFIX_META[affix.id], affix);
  }
  const rules = DEFAULT_RULE_GROUPS.eliteCarnival;
  const fullPool = eliteAffixPool(DEFAULT_MODE_RULES);
  assert.equal(fullPool.length, 8);
  const disabledPool = eliteAffixPool({ eliteCarnival: { ...rules, frostRingEnabled: false, mortarEnabled: false, regenEnabled: false } });
  assert.deepEqual(disabledPool.map((item) => item.id).sort(), ['brutal', 'shielded', 'split', 'swift', 'volatile']);
  const allowedPool = eliteAffixPool(DEFAULT_MODE_RULES, { allowed: ['swift', 'frostRing'] });
  assert.deepEqual(allowedPool.map((item) => item.id), ['swift', 'frostRing']);

  const rng = createRng(20261228);
  for (let index = 0; index < 200; index += 1) {
    const wave = (index % 12) + 1;
    const picked = rollEliteAffixes(rng, DEFAULT_MODE_RULES, wave);
    assert.equal(new Set(picked).size, picked.length, '词缀不可重复');
    const expectedMax = wave >= rules.minWaveFor3 ? rules.affixMaxCount : Math.min(2, rules.affixMaxCount);
    assert.ok(picked.length >= 1 && picked.length <= expectedMax, `第 ${wave} 波词缀数量越界：${picked.length}`);
    const counts = { offense: 0, defense: 0, control: 0 };
    for (const id of picked) {
      assert.ok(AFFIX_META[id], `未知词缀 ${id}`);
      counts[AFFIX_META[id].category] += 1;
    }
    assert.ok(counts.offense <= rules.offenseMax);
    assert.ok(counts.defense <= rules.defenseMax);
    assert.ok(counts.control <= rules.controlMax);
  }
  // 白名单只剩进攻类时，数量受该类别上限约束。
  const onlyOffense = rollEliteAffixes(createRng(7), DEFAULT_MODE_RULES, 9, { allowed: ['swift', 'volatile', 'brutal', 'mortar'] });
  assert.ok(onlyOffense.length <= Math.min(rules.offenseMax, 4));
  assert.ok(onlyOffense.every((id) => AFFIX_META[id].category === 'offense'));
});

test('内容库：塔种数值、升级费用与出售返还', () => {
  assert.equal(TOWER_KINDS.length, 6);
  for (const kind of TOWER_KINDS) {
    assert.equal(getTowerKind(kind.id), kind);
    assert.ok(kind.cost > 0 && kind.damage > 0 && kind.interval > 0 && kind.range > 0, `${kind.id} 基础值`);
    assert.ok(kind.name.length > 0 && kind.desc.length > 0 && kind.glyph.length > 0);
  }
  assert.deepEqual(TOWER_KINDS.map((kind) => kind.id), ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder']);
  assert.ok(TOWER_KINDS.some((kind) => typeof kind.splashRadius === 'number' && kind.splashRadius > 0));
  assert.ok(TOWER_KINDS.some((kind) => typeof kind.slowPct === 'number' && kind.slowPct > 0 && (kind.slowDuration ?? 0) > 0));
  assert.ok(TOWER_KINDS.some((kind) => kind.poison && kind.poison.dpsPerStack > 0 && kind.poison.stackPerHit > 0));
  assert.ok(TOWER_KINDS.some((kind) => kind.chain && kind.chain.targets > 1 && kind.chain.falloff > 0));
  assert.equal(getTowerKind('unknown'), undefined);

  const arrow = getTowerKind('arrow');
  const rules = DEFAULT_RULE_GROUPS.tower;
  assert.equal(towerUpgradeCost(arrow, rules, 1), 40);
  assert.equal(towerUpgradeCost(arrow, rules, 2), 80);
  assert.equal(towerUpgradeCost(getTowerKind('rapid'), rules, 1), 52);
  assert.equal(towerUpgradeCost(arrow, rules, 3), 80, '超过最大等级沿用最后一档倍率');

  const lv1 = getTowerLevelStats(arrow, rules, 1);
  assert.deepEqual(lv1, { damage: 34, interval: 0.8, range: 360 });
  const lv2 = getTowerLevelStats(arrow, rules, 2);
  assert.equal(lv2.damage, 52.7, 'Lv2 伤害 34 × 1.55 = 52.7');
  assert.equal(lv2.range, 396, 'Lv2 射程 360 × 1.1');
  assert.equal(lv2.interval, 0.73, 'Lv2 间隔 0.8 / 1.1 保留两位');
  const lv3 = getTowerLevelStats(arrow, rules, 3);
  assert.equal(lv3.damage, 78.2, 'Lv3 伤害为基础 × 2.3（绝对倍率，不逐级累乘）');
  assert.equal(lv3.range, 432, 'Lv3 射程为基础 × 1.2');
  assert.equal(lv3.interval, 0.7, 'Lv3 间隔 0.8 / 1.15 保留两位');
  assert.equal(towerSellRefund(120, rules), 84);
  assert.equal(towerSellRefund(5, rules), 3);
  assert.equal(towerSellRefund(100, { ...rules, sellRefundPct: 2 }), 100, '返还比例夹在 1 以内');

  assert.equal(polylineLength(TOWER_PATHS.lane), 1035.8);
  assert.ok(Math.abs(polylineLength(TOWER_PATHS.snake) - 2383.44) < 0.05);
  assert.ok(TOWER_PATHS.lane.length >= 2 && TOWER_PATHS.snake.length >= 2);
  assert.ok(polylineLength(TOWER_PATHS.snake) > polylineLength(TOWER_PATHS.lane) * 2, '蛇形路应显著长于折线走廊');
  assert.equal(polylineLength(TOWER_PATHS.spiral), 3700);
  assert.equal(polylineLength(TOWER_PATHS.fortress), 4336);
  assert.ok(TOWER_PATHS.spiral.length >= 2 && TOWER_PATHS.fortress.length >= 2);
  assert.ok(polylineLength(TOWER_PATHS.fortress) > polylineLength(TOWER_PATHS.spiral), '要塞环廊应长于回环迷径');
});

test('内容库：赌坊 8 符号与稀有度覆盖', () => {
  assert.equal(GAMBLE_SYMBOLS.length, 8);
  for (const symbol of GAMBLE_SYMBOLS) {
    assert.equal(getGambleSymbol(symbol.id), symbol);
    assert.ok(GAMBLE_RARITY_ORDER.includes(symbol.rarity), `${symbol.id}.rarity`);
    assert.ok(symbol.name.length > 0 && symbol.glyph.length > 0);
    assert.ok(symbol.pair.length > 0 && symbol.triple.length > 0 && symbol.single.length > 0);
    assert.ok(Number.isFinite(symbol.color) && symbol.color > 0);
    if (symbol.multDelta !== undefined) assert.ok(Number.isFinite(symbol.multDelta) && symbol.multDelta !== 0);
  }
  assert.equal(getGambleSymbol('unknown'), undefined);
  // 四档权重键都必须有符号可取，否则权重抽样会出现空档。
  for (const rarity of GAMBLE_RARITY_ORDER) {
    assert.ok(gambleSymbolsByRarity(rarity).length >= 1, `${rarity} 档没有符号`);
  }
  const weights = DEFAULT_RULE_GROUPS.gamble.slotWeightsEarly;
  for (const rarity of Object.keys(weights)) {
    assert.ok(GAMBLE_RARITY_ORDER.includes(rarity), `权重键 ${rarity} 无对应稀有度`);
  }
  for (const rarity of GAMBLE_RARITY_ORDER) {
    assert.equal(typeof weights[rarity], 'number');
  }
  const gem = getGambleSymbol('gem');
  const skull = getGambleSymbol('skull');
  assert.ok(gem.multDelta > 0, '宝石应提升倍率');
  assert.ok(skull.multDelta < 0, '骷髅应降低倍率');
});

test('内容库：8 条诅咒与诅咒试炼计算', () => {
  assert.equal(CURSE_DEFS.length, 8);
  assert.equal(CURSE_IDS.length, 8);
  for (const def of CURSE_DEFS) {
    assert.ok(def.level === 1 || def.level === 2, `${def.id}.level`);
    assert.ok(def.name.length > 0 && def.glyph.length > 0 && def.gain.length > 0 && def.cost.length > 0);
    assert.equal(getCurseDef(def.id), def);
    assert.ok(Object.keys(def.effects).length >= 1, `${def.id} 应至少有一条效果`);
  }
  assert.equal(trialLevel(['bloodmoon']), 1);
  assert.equal(trialLevel(['thinarmor', 'barren']), 4);
  assert.equal(trialLevel([...CURSE_IDS]), 10, '6 条普通 + 2 条高危（+2）= 10');

  const ct = { curseTrial: DEFAULT_RULE_GROUPS.curseTrial };
  assert.equal(trialRewardMultiplier(0, ct), 1);
  assert.equal(trialRewardMultiplier(3, ct), 1.6);
  assert.equal(trialRewardMultiplier(20, ct), ct.curseTrial.multMax, '超出上限夹到 multMax');
  assert.equal(trialRewardMultiplier(-2, ct), 1);
  assert.equal(trialLuckBonus(3, ct), 15);
  assert.equal(trialLuckBonus(-1, ct), 0);
  assert.deepEqual(reachedTrialMilestones(4, ct), []);
  assert.deepEqual(reachedTrialMilestones(5, ct), [5]);
  assert.deepEqual(reachedTrialMilestones(10, ct), [5, 10]);
  assert.deepEqual(reachedTrialMilestones(99, ct), [5, 10, 15]);

  const next = applyCurse(['bloodmoon'], 'gale');
  assert.deepEqual(next, ['bloodmoon', 'gale']);
  assert.deepEqual(applyCurse(next, 'gale'), ['bloodmoon', 'gale']);
  assert.deepEqual(next, ['bloodmoon', 'gale'], 'applyCurse 不应修改入参');

  const single = aggregateCurseEffects(['bloodmoon']);
  const bloodmoon = getCurseDef('bloodmoon');
  for (const [key, value] of Object.entries(bloodmoon.effects)) {
    if (key === 'darken') assert.equal(single.darken, Boolean(value));
    else assert.equal(single[key], value);
  }
  const total = aggregateCurseEffects([...CURSE_IDS]);
  assert.equal(total.darken, CURSE_DEFS.some((def) => Boolean(def.effects.darken)));
  // 无效果字段保持 0。
  assert.equal(aggregateCurseEffects([]).enemyDamagePct, 0);
  assert.equal(aggregateCurseEffects([]).darken, false);

  const rng = createRng(99);
  const first = rollCurseChoices(rng, ct, { owned: [], forcedFirst: 'bloodmoon' });
  assert.equal(first.length, ct.curseTrial.choices);
  assert.equal(first[0], 'bloodmoon');
  assert.equal(new Set(first).size, first.length);
  const second = rollCurseChoices(rng, ct, { owned: first });
  assert.equal(second.length, ct.curseTrial.choices);
  assert.ok(second.every((id) => !first.includes(id)), '已拥有诅咒不应再被抽到');
  const smallPool = rollCurseChoices(rng, { curseTrial: { ...ct.curseTrial, poolIds: ['gale', 'twin'] } }, { owned: ['gale'] });
  assert.deepEqual(smallPool, ['twin'], '池子不足 choices 时按剩余数量返回');
  const noneLeft = rollCurseChoices(rng, { curseTrial: { ...ct.curseTrial, poolIds: ['gale'] } }, { owned: ['gale'] });
  assert.deepEqual(noneLeft, []);
});

test('内容库：连战祝福、双王场次、继承招式与无尽修正', () => {
  assert.equal(BOSS_RUSH_BLESSINGS.length, 6);
  for (const blessing of BOSS_RUSH_BLESSINGS) {
    assert.ok(blessing.name.length > 0 && blessing.desc.length > 0 && blessing.glyph.length > 0);
    const values = Object.values(blessing.effect);
    assert.ok(values.length >= 1 && values.every((value) => Number.isFinite(value) && value > 0), `${blessing.id}.effect`);
  }
  assert.equal(TWIN_BOSS_ENCOUNTERS.length, 6);
  assert.deepEqual(TWIN_BOSS_ENCOUNTERS.map((item) => item.guards), [2, 2, 3, 3, 4, 4]);
  for (const encounter of TWIN_BOSS_ENCOUNTERS) {
    assert.equal(encounter.bosses.length, 2);
    assert.notEqual(encounter.bosses[0], encounter.bosses[1], '双王组合不应为同一首领');
    for (const boss of encounter.bosses) assert.ok(BOSS_KINDS.includes(boss), `未知首领 ${boss}`);
  }
  assert.deepEqual(Object.keys(INHERIT_MOVES).sort(), [...BOSS_KINDS].sort());
  for (const kind of BOSS_KINDS) {
    const move = INHERIT_MOVES[kind];
    assert.ok(move.id.length > 0 && move.name.length > 0, `${kind} 继承招式`);
  }
  assert.equal(ENDLESS_CYCLE_MODIFIERS.length, 8);
  assert.deepEqual([...ENDLESS_MODIFIER_IDS].sort(), [...DEFAULT_RULE_GROUPS.endlessCycle.modifierPool].sort());
  for (const modifier of ENDLESS_CYCLE_MODIFIERS) {
    assert.ok(modifier.name.length > 0 && modifier.desc.length > 0 && modifier.glyph.length > 0);
  }
});

test('内容库：牌组 24 卡 / 5 敌 / 3 王 / 11 档进阶', () => {
  assert.equal(DECK_CARDS.length, 24);
  const cardTypes = new Set(['attack', 'skill', 'power', 'status', 'curse']);
  for (const card of DECK_CARDS) {
    assert.ok(card.name.length > 0 && card.desc.length > 0 && card.glyph.length > 0, `${card.id} 文案`);
    const costOk = card.cost === 'X' || (Number.isInteger(card.cost) && card.cost >= 0 && card.cost <= 3);
    assert.ok(costOk && (card.type === 'status' || card.type === 'curse' || card.cost !== 'X'), `${card.id}.cost=${card.cost}`);
    assert.ok([0, 1, 2].includes(card.rarity), `${card.id}.rarity=${card.rarity}`);
    assert.ok(cardTypes.has(card.type), `${card.id}.type=${card.type}`);
    assert.ok(['enemy', 'all', 'self', 'none'].includes(card.target), `${card.id}.target=${card.target}`);
    assert.equal(getDeckCard(card.id), card);
    if (card.type === 'status') {
      assert.equal(card.target, 'none', `${card.id} 状态牌不可打出`);
      continue;
    }
    const upgrades = card.values.upgradeDelta ?? {};
    assert.ok(Object.keys(upgrades).length >= 1, `${card.id} 缺少升级增量`);
    for (const value of Object.values(upgrades)) assert.ok(Number.isFinite(value), `${card.id}.upgradeDelta 非数字`);
  }
  assert.equal(getDeckCard('unknown'), undefined);
  const upgraded = DECK_CARDS.filter((card) => card.type !== 'status' && card.values.upgradeDelta && Object.keys(card.values.upgradeDelta).length > 0);
  assert.equal(upgraded.length, 22, '全部 22 张可打出卡牌都应有升级增量');
  // 卡池分层：稀有 7 张、史诗 5 张，其余为普通/起始/状态。
  assert.equal(DECK_CARDS.filter((card) => card.rarity === 1).length, 7);
  assert.equal(DECK_CARDS.filter((card) => card.rarity === 2).length, 5);
  assert.equal(DECK_CARDS.filter((card) => card.type === 'status').length, 2);
  assert.equal(DECK_CARDS.filter((card) => card.rarity === 0 && card.type !== 'status').length, 10);

  assert.equal(DECK_STARTING.length, 3);
  const starts = Object.fromEntries(DECK_STARTING.map((entry) => [entry.cardId, entry.count]));
  assert.deepEqual(starts, { strike: 5, defend: 4, bash: 1 });
  assert.equal(DECK_STARTING.reduce((sum, entry) => sum + entry.count, 0), 10);
  for (const entry of DECK_STARTING) assert.ok(getDeckCard(entry.cardId), `起始牌组引用未知卡牌 ${entry.cardId}`);

  assert.equal(DECK_ENEMIES.length, 5);
  const intentKinds = new Set(['attack', 'attackMulti', 'block', 'buff', 'debuff', 'addStatus', 'charge', 'unknown']);
  for (const enemy of DECK_ENEMIES) {
    assert.equal(getDeckEnemy(enemy.id), enemy);
    assert.ok(enemy.name.length > 0 && enemy.hp > 0, `${enemy.id} 基础`);
    assert.ok(Array.isArray(enemy.intents) && enemy.intents.length >= 1, `${enemy.id} 意图`);
    for (const intent of enemy.intents) {
      assert.ok(intentKinds.has(intent.kind), `${enemy.id} 意图类型 ${intent.kind}`);
      assert.ok(intent.value === undefined || (Number.isFinite(intent.value) && intent.value >= 0), `${enemy.id} 意图数值`);
    }
  }
  assert.equal(DECK_BOSSES.length, 3);
  for (const boss of DECK_BOSSES) {
    assert.equal(getDeckBoss(boss.id), boss);
    assert.ok(boss.hp > 0, `${boss.id}.hp`);
    assert.ok(boss.phase2AtPct > 0 && boss.phase2AtPct < 1, `${boss.id} phase2AtPct`);
    assert.ok(Array.isArray(boss.phase1) && boss.phase1.length >= 1, `${boss.id} 阶段 1 意图`);
    assert.ok(Array.isArray(boss.phase2) && boss.phase2.length >= 1, `${boss.id} 阶段 2 意图`);
    assert.ok(boss.phase2.length >= boss.phase1.length, `${boss.id} 阶段 2 应不少于阶段 1 的意图`);
    for (const intent of [...boss.phase1, ...boss.phase2]) {
      assert.ok(intentKinds.has(intent.kind), `${boss.id} 意图类型 ${intent.kind}`);
    }
  }

  assert.equal(DECK_ASCENSION.length, 11);
  assert.deepEqual(DECK_ASCENSION.map((item) => item.level), [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
  for (const item of DECK_ASCENSION) {
    assert.ok(item.id.length > 0 && item.desc.length > 0 && item.target.length > 0 && item.value !== 0);
  }
  assert.equal(activeAscensionDefs(0).length, 0);
  assert.equal(activeAscensionDefs(3).length, 2);
  assert.equal(activeAscensionDefs(20).length, 11);
  assert.equal(activeAscensionDefs(-5).length, 0);
  assert.equal(activeAscensionDefs(99).length, 11);
  const targets = ascensionTargets(20);
  assert.equal(targets.eliteHpMul, 0.1);
  assert.equal(targets.bossPhase2Mul, 0.15);
  assert.equal(targets.campRestMul, -0.3);
  assert.equal(ascensionTargets(10).bossHpMul, 0.15);
  assert.equal(ascensionTargets(10).allHpMul, undefined);
});
