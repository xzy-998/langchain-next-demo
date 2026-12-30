import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/game/rng.ts';
import { createDefaultGameConfig, DEFAULT_DECK } from '../src/game/schema.ts';
import { DEFAULT_MODE_RULES } from '../src/game/modes.ts';
import { cloneRuleGroups, DEFAULT_RULE_GROUPS } from '../src/game/rule-groups.ts';
import {
  activePacingRules,
  breatherSpawnScale,
  earlyCallGold,
  enemyHpScale,
  isBreatherWave,
  isPacingBossWave,
  isPacingEliteWave,
  waveBudget,
  waveClearGold,
  waveClearHeal,
  waveGrowth,
  wavePreviewText,
} from '../src/game/pacing.ts';
import {
  LegendaryPityTracker,
  activeLootRules,
  affixCountForRarity,
  affixTierForWave,
  affixTierMultiplier,
  bossMinRarity,
  canCompoundAffix,
  canReforge,
  effectiveLuck,
  reforgeCost,
  waveDropPlan,
} from '../src/game/loot-rules.ts';
import { bossPhaseExtraMoves, bossPhaseNumber, evaluateBossPhases } from '../src/game/boss-phase.ts';
import { applyExecute, collectActiveBoons, computeRuleBonus, computeStats, drawBoons } from '../src/game/progression.ts';
import { RESONANCE_BOONS } from '../src/game/resonance.ts';
import { generateItem, generateLootItem, rollRarity } from '../src/game/items.ts';
import { RULE_BOON_KEYS } from '../src/game/rule-meta.ts';
import {
  BOSS_RUSH_BLESSINGS,
  ENDLESS_CYCLE_MODIFIERS,
  TWIN_BOSS_ENCOUNTERS,
} from '../src/game/run-modifiers.ts';
import {
  addCurseMark,
  bossRushBlessingHeal,
  bossRushPhase2Bonus,
  bossRushShouldEnterPhase2,
  captureAttackBonusPct,
  captureRewardGold,
  captureShouldSpawnBoss,
  comboMaxTier,
  comboMultiplier,
  comboOnHurt,
  comboOnKill,
  comboTick,
  createCaptureScoreState,
  createComboState,
  createCurseTrialState,
  createEndlessCycleState,
  ESCORT_KINDLE_NEED,
  ESCORT_KINDLE_PROGRESS,
  createEscortPushState,
  createGateDraftState,
  createKillRushState,
  createSlayerState,
  createSurvivalTimelineState,
  createTwinTokenState,
  curseMarkDamageMultiplier,
  curseTrialBossAffixCount,
  curseTrialReward,
  curseTrialRoll,
  curseTrialShouldOffer,
  curseTrialSkipHeal,
  curseTrialSummary,
  curseTrialTake,
  eliteCarnivalKingWave,
  eliteCarnivalReward,
  eliteCarnivalRoll,
  endlessChestReward,
  endlessCycleScaling,
  endlessExitRank,
  endlessIsEndgame,
  endlessSpawnAdjust,
  escortAuraBonus,
  escortKindlePush,
  escortOnBossKilled,
  escortPlayerRegen,
  evaluateChallengeScore,
  gateBanish,
  gateCanBanish,
  gateRarityMultiplier,
  gateRarityName,
  gateRarityWeights,
  gateRefreshCost,
  gateSkipReward,
  getEndlessModifierDef,
  killRushAddStacks,
  killRushAttackSpeedBonus,
  killRushDecaySeconds,
  killRushGainFor,
  killRushMoveBonus,
  killRushOnHurt,
  killRushPickupBonus,
  killRushTick,
  killRushTier,
  killRushTierName,
  killRushWaveCount,
  kingEliteAffixes,
  rollBossRushBlessings,
  rollDailyModifierIds,
  rollEndlessModifier,
  rollGateDraft,
  slayerOnEliteKill,
  slayerShockwaveDamage,
  slayerTick,
  sumBossRushBlessings,
  survivalBarrageAngles,
  survivalCanSpawnContact,
  survivalSpawnInterval,
  survivalSupplyBuff,
  survivalSupplyHeal,
  survivalSupplyOptions,
  survivalSupplyShield,
  survivalTimelineTick,
  tickCaptureScore,
  tickEscortPush,
  twinClampSeparation,
  twinEncounterAt,
  twinEnrageBonus,
  twinPartnerStats,
  twinTokenTick,
} from '../src/game/rule-mechanics.ts';

// 构造启用指定规则组（并保留默认字段）的配置：直接修改归一化后的默认配置并返回。
function configWithGroups(enabledIds, patch = {}) {
  const config = createDefaultGameConfig();
  for (const id of enabledIds) {
    config.rules[id].enabled = true;
  }
  for (const [id, fields] of Object.entries(patch)) {
    Object.assign(config.rules[id], fields);
  }
  return config;
}

// 旧版稀有度权重实现（开启掉落强化前的原始公式），用于验证 enabled=false 时结果完全不变。
function legacyRollRarity(rng, wave, bonus, config) {
  const luck = Math.max(0, wave - 1) * 2 + bonus;
  const weights = [
    Math.max(6, 46 - luck * 1.6),
    32,
    Math.max(4, 16 + luck * 0.8),
    5 + luck * 0.55,
    1 + luck * 0.25,
  ];
  const count = Math.max(1, Math.min(5, config.loot.rarities.length));
  const total = weights.slice(0, count).reduce((sum, weight) => sum + weight, 0);
  let roll = rng.next() * total;
  for (let index = 0; index < count; index += 1) {
    roll -= weights[index];
    if (roll <= 0) return index;
  }
  return 0;
}

test('波次节奏：成长倍率、移速封顶与基础生命倍率', () => {
  const rules = DEFAULT_RULE_GROUPS.pacing;
  assert.deepEqual(waveGrowth(1, rules), { hpMul: 1, dmgMul: 1, speedMul: 1 });
  assert.deepEqual(waveGrowth(0, rules), { hpMul: 1, dmgMul: 1, speedMul: 1 });
  const wave11 = waveGrowth(11, rules);
  assert.equal(wave11.hpMul, Math.round(Math.pow(1.14, 10) * 10000) / 10000);
  assert.equal(wave11.dmgMul, Math.round(Math.pow(1.08, 10) * 10000) / 10000);
  assert.equal(wave11.speedMul, 1.15, '第 11 波移速 +15%（0.015 × 10）');
  assert.equal(waveGrowth(30, rules).speedMul, 1.25, '移速成长封顶 +25%');
  assert.equal(waveGrowth(100, rules).speedMul, 1.25);
  // 生命成长远快于伤害成长（不对称缩放）。
  assert.ok(wave11.hpMul > wave11.dmgMul, '生命成长应快于伤害成长');
  assert.equal(enemyHpScale(1, rules), 1);
  assert.equal(enemyHpScale(3, { ...rules, enemyHpBaseMul: 2 }), Math.round(2 * Math.pow(1.14, 2) * 10000) / 10000);
});

test('波次节奏：喘息波、预算、清波金币、回复与预告', () => {
  const rules = DEFAULT_RULE_GROUPS.pacing;
  assert.equal(isBreatherWave(6, rules), true, '默认第 5 波之后（第 6 波）为喘息波');
  assert.equal(isBreatherWave(5, rules), false);
  assert.equal(isBreatherWave(6, { ...rules, breatherEnabled: false }), false);
  assert.equal(breatherSpawnScale(6, rules), 0.82);
  assert.equal(breatherSpawnScale(4, rules), 1);

  assert.equal(waveBudget(1, rules), 6);
  assert.equal(waveBudget(2, rules), Math.round(6 * 1.15 * 100) / 100);
  const expectedNormal = Math.round(6 * Math.pow(1.15, 5) * 100) / 100;
  assert.equal(waveBudget(6, rules), Math.round(expectedNormal * 0.82 * 100) / 100, '喘息波预算乘以 breatherBudgetMul');
  assert.ok(waveBudget(6, rules) < waveBudget(7, rules), '喘息波预算低于相邻波');

  assert.equal(waveClearGold(1, rules), 24, '20 + 4×1');
  assert.equal(waveClearGold(5, rules), 40);
  assert.equal(waveClearGold(6, rules), Math.round((20 + 24) * 1.2), '喘息波清波金币 ×1.2');
  assert.equal(waveClearGold(10, rules), 60);

  assert.equal(earlyCallGold(50, rules), 10, '提前开波奖励为清波金币 20%');
  assert.equal(earlyCallGold(50, { ...rules, earlyCallEnabled: false }), 0);
  assert.equal(waveClearHeal(1000, rules), 50);
  assert.equal(waveClearHeal(10, rules), 1, '10 × 5% 四舍五入为 1');
  assert.equal(waveClearHeal(1000, { ...rules, clearHealPct: 0.2 }), 200);

  assert.equal(isPacingEliteWave(4, rules), true);
  assert.equal(isPacingEliteWave(5, rules), false);
  assert.equal(isPacingBossWave(10, rules), true);
  assert.equal(isPacingBossWave(9, rules), false);

  assert.ok(wavePreviewText(10, rules).includes('首领'));
  assert.ok(wavePreviewText(10, rules, { bossName: '裁决者' }).includes('裁决者'));
  assert.ok(wavePreviewText(6, rules).includes('喘息波'));
  assert.ok(wavePreviewText(4, rules).includes('精英波'));
  assert.ok(wavePreviewText(2, rules).startsWith('第 2 波'));
});

test('波次节奏：规则组未启用或模式不匹配时不生效（旧路径回归）', () => {
  const defaultRules = DEFAULT_MODE_RULES;
  assert.equal(activePacingRules(defaultRules), null, '默认关闭');
  const enabled = { ...defaultRules, pacing: { ...DEFAULT_RULE_GROUPS.pacing, enabled: true } };
  assert.ok(activePacingRules(enabled), 'standard 模式下启用后生效');
  const survivalMode = { ...enabled, mode: 'survival' };
  assert.equal(activePacingRules(survivalMode), null, 'survival 不在 pacing 适用模式内');
  const enabledLoot = { ...defaultRules, lootRules: { ...DEFAULT_RULE_GROUPS.lootRules, enabled: true } };
  assert.ok(activeLootRules(enabledLoot));
  assert.equal(activeLootRules(defaultRules), null);
});

test('掉落强化：幸运软上限、词缀档位与词条数', () => {
  const rules = DEFAULT_RULE_GROUPS.lootRules;
  assert.equal(effectiveLuck(30, rules), 30, '软上限内全额生效');
  assert.equal(effectiveLuck(60, rules), 60);
  assert.equal(effectiveLuck(100, rules), 70, '60 + 40×0.25');
  const luck200 = effectiveLuck(200, rules);
  assert.equal(luck200, 95, '60 + 140×0.25');
  assert.ok(luck200 < 200 * 0.6 && luck200 > 0, '超上限后明显低于线性外推');
  const extreme = effectiveLuck(1000, rules);
  // 第一软上限重映射后为 60 + 940×0.25 = 295，超过第二上限 150 的部分按 0.1 折算 → 150 + 145×0.1 = 164.5。
  assert.equal(extreme, 164.5);

  assert.equal(affixTierForWave(1, rules), 1);
  assert.equal(affixTierForWave(2, rules), 1);
  assert.equal(affixTierForWave(3, rules), 2);
  assert.equal(affixTierForWave(9, rules), 5, '波 9 → T5');
  assert.equal(affixTierForWave(20, rules), 5, '不超过 affixTierMax');
  assert.equal(affixTierForWave(9, { ...rules, affixTierEnabled: false }), 1);
  assert.equal(affixTierForWave(9, { ...rules, affixTierMax: 3 }), 3);
  assert.equal(affixTierMultiplier(1), 1);
  assert.equal(affixTierMultiplier(5), 1.36);
  assert.equal(affixTierMultiplier(2), 1.09);

  assert.equal(affixCountForRarity(0, rules, 0.29), 1, '普通装备 30% 概率额外 1 条');
  assert.equal(affixCountForRarity(0, rules, 0.31), 0);
  assert.equal(affixCountForRarity(2, rules, 0.1), 2);
  assert.equal(affixCountForRarity(4, rules), 4);
  const custom = { ...rules, rarityAffixCount: [0, 1, 3, 4, 4] };
  assert.equal(affixCountForRarity(2, custom), 3, 'rarityAffixCount 覆盖词条数');
  assert.equal(affixCountForRarity(0, custom, 0.01), 0, '覆盖配置为 0 时普通装备不再额外词条');
  assert.equal(affixCountForRarity(9, custom), 4, '超出稀有度范围时夹到最大档');

  assert.equal(canCompoundAffix(3, rules), false, 'T3 不出现复合词条');
  assert.equal(canCompoundAffix(4, rules), true);
  assert.equal(canCompoundAffix(4, { ...rules, affixCompoundEnabled: false }), false);
});

test('掉落强化：保底、首领最低稀有度、重铸与传奇保底计数', () => {
  const rules = DEFAULT_RULE_GROUPS.lootRules;
  assert.deepEqual(waveDropPlan(rules, false), { guaranteeRolls: 1, guaranteedItems: 0 });
  assert.deepEqual(waveDropPlan(rules, true), { guaranteeRolls: 1, guaranteedItems: 1 });
  assert.deepEqual(waveDropPlan({ ...rules, eliteWaveDropBonus: 2 }, true), { guaranteeRolls: 1, guaranteedItems: 2 });
  assert.deepEqual(waveDropPlan({ ...rules, waveDropGuaranteed: false }, false), { guaranteeRolls: 0, guaranteedItems: 0 });

  assert.equal(bossMinRarity(false, rules), 3);
  assert.equal(bossMinRarity(true, rules), 4);
  assert.equal(bossMinRarity(true, { ...rules, finalBossMinRarity: 9 }), 4, '夹在 0–4');

  assert.equal(reforgeCost(1, rules), 85, '60 + 25×1');
  assert.equal(reforgeCost(4, rules), 160);
  assert.equal(canReforge(0, rules), true);
  assert.equal(canReforge(3, rules), false, '默认每局限 3 次');
  assert.equal(canReforge(0, { ...rules, forgeReforgeEnabled: false }), false);

  const pity = new LegendaryPityTracker();
  assert.equal(pity.shouldForce(rules), false);
  pity.record(3, false, rules);
  assert.equal(pity.count, 1);
  assert.equal(pity.shouldForce(rules), false);
  pity.record(3, false, rules);
  assert.equal(pity.count, 2);
  assert.equal(pity.shouldForce(rules), true, '连续 2 次史诗未出传奇词缀后触发保底');
  pity.record(3, true, rules);
  assert.equal(pity.count, 0, '出传奇词缀后清零');
  assert.equal(pity.shouldForce(rules), false);
  // 非史诗稀有度不计入；关闭保底后不触发。
  pity.record(2, false, rules);
  pity.record(4, false, rules);
  assert.equal(pity.count, 0);
  pity.record(3, false, { ...rules, legendaryPityEnabled: false });
  assert.equal(pity.count, 0);
  assert.equal(pity.shouldForce({ ...rules, legendaryPityEnabled: false }), false);
  pity.count = 5;
  pity.reset();
  assert.equal(pity.count, 0);
});

test('物品生成：旧路径完全不变，开启掉落强化后档位/复合/保底生效', () => {
  const base = createDefaultGameConfig();
  // 1) 旧路径：默认配置（lootRules 关闭）与原公式逐次一致。
  const rngA = createRng(4242);
  const rngB = createRng(4242);
  for (let index = 0; index < 200; index += 1) {
    const wave = 1 + (index % 30);
    const bonus = (index % 5) * 12;
    assert.equal(rollRarity(rngA, wave, bonus, base), legacyRollRarity(rngB, wave, bonus, base), `旧路径第 ${index} 次稀有度不一致`);
  }
  const oldCommon = generateItem(createRng(7), 5, 0, base, 'weapon');
  assert.deepEqual(Object.keys(oldCommon.stats), ['attack'], '旧路径普通武器只有主属性');
  const oldRare = generateItem(createRng(7), 5, 1, base, 'weapon');
  assert.equal(Object.keys(oldRare.stats).length, 2, '旧路径稀有武器 1 主属性 + 1 词条');

  // 2) 幸运软上限：高波次高幸运下平均稀有度下降（软上限抑制堆幸运收益）。
  const powered = configWithGroups(['lootRules']);
  const avg = (config) => {
    const rng = createRng(2026);
    let sum = 0;
    for (let index = 0; index < 600; index += 1) sum += rollRarity(rng, 30, 200, config);
    return sum / 600;
  };
  const avgDisabled = avg(base);
  const avgEnabled = avg(powered);
  assert.ok(avgDisabled > avgEnabled + 0.15, `软上限应显著降低高幸运期望：${avgDisabled} vs ${avgEnabled}`);

  // 3) 词缀档位：同一种子下波 1（T1）与波 9（T5）数值与词条数差异。
  const rngT1 = createRng(88);
  const rngT5 = createRng(88);
  const t1 = generateItem(rngT1, 9, 1, powered, 'weapon', { wave: 1 });
  const t5 = generateItem(rngT5, 9, 1, powered, 'weapon', { wave: 9 });
  const affixKeyT1 = Object.keys(t1.stats).find((key) => key !== 'attack');
  const affixKeyT5 = Object.keys(t5.stats).find((key) => key !== 'attack');
  assert.ok(affixKeyT1 && affixKeyT5);
  assert.equal(affixKeyT5, affixKeyT1, '档位不改变随机序列，词条属性键一致');
  const ratio = t5.stats[affixKeyT5] / t1.stats[affixKeyT1];
  assert.ok(Math.abs(ratio - 1.36) < 0.05, `T5 档位词条约为 T1 的 1.36 倍（实际 ${ratio.toFixed(3)}）`);
  assert.equal(Object.keys(t1.stats).length, 2, 'T1 稀有武器：主属性 + 1 词条');
  assert.ok(Object.keys(t5.stats).length >= 3, 'T4 以上追加复合词条');
  for (const value of Object.values(t5.stats)) assert.ok(Number.isFinite(value) && value > 0);

  // 4) rarityAffixCount 覆盖词条数。
  const overrideConfig = configWithGroups(['lootRules'], { lootRules: { rarityAffixCount: [0, 1, 4, 4, 4] } });
  const rich = generateItem(createRng(99), 6, 2, overrideConfig, 'armor', { wave: 1 });
  assert.equal(Object.keys(rich.stats).length, 2 + 4, '防具 2 主属性 + 4 词条');

  // 5) 传奇保底：计数器达到阈值后史诗必定附带传奇词缀并清零。
  const pity = new LegendaryPityTracker();
  pity.count = 2;
  const forced = generateItem(createRng(5), 8, 3, powered, 'weapon', { pity });
  assert.ok(forced.affixId, '保底触发后史诗必带传奇词缀');
  assert.equal(pity.count, 0, '触发保底后计数清零');
  assert.ok(RULE_BOON_KEYS.length > 0);

  // 6) generateLootItem 透传波次：boss 最低稀有度生效。
  const bossItem = generateLootItem(createRng(11), 10, 0, 4, 'weapon', powered);
  assert.equal(bossItem.rarity, 4, '最低稀有度 4 时必出传说');
});

test('规则恩赐与 requires：前置满足自动激活并累加规则加成', () => {
  const config = createDefaultGameConfig();
  const allBoons = [...config.boons, ...RESONANCE_BOONS];
  // 未满足前置：无自动激活。
  assert.deepEqual(collectActiveBoons(RESONANCE_BOONS, {}), []);
  // 满足前置即自动激活（不占用拥有层数）。
  const active = collectActiveBoons(RESONANCE_BOONS, { edge: 1, arcane: 1 });
  assert.equal(active.length, 1);
  assert.equal(active[0].boon.id, 'resonanceThunder');
  assert.equal(active[0].auto, true);
  assert.equal(active[0].stacks, 1);
  // 规则类恩赐累加到 ruleBonus。
  assert.deepEqual(computeRuleBonus(allBoons, { edge: 1, arcane: 1 }), { critSplashPct: 0.25 });
  assert.deepEqual(computeRuleBonus(allBoons, { slayer: 1, execute: 1 }), { executeThresholdBonus: 0.05 });
  assert.deepEqual(computeRuleBonus(allBoons, { rage: 1, swift: 1 }), {}, '纯属性类共鸣不产生规则加成');
  assert.deepEqual(computeRuleBonus(allBoons, { edge: 1 }), {}, '只满足一半前置不激活');
  // 直接拥有该共鸣恩赐时不再重复叠加。
  assert.deepEqual(computeRuleBonus(allBoons, { edge: 1, arcane: 1, resonanceThunder: 1 }), { critSplashPct: 0.25 });

  // 属性类共鸣与 extraEffects 生效：怒+疾风 → 额外攻击 +18%、攻速 +8%；extraEffects 同样参与结算。
  const baseStats = computeStats(1, {}, {}, config, RESONANCE_BOONS);
  const ownedStats = computeStats(1, {}, { rage: 1, swift: 1 }, config);
  const blazeStats = computeStats(1, {}, { rage: 1, swift: 1 }, config, RESONANCE_BOONS);
  assert.ok(Math.abs(blazeStats.attack / ownedStats.attack - 1.18) < 1e-6, '炽刃共鸣攻击 +18%');
  assert.ok(Math.abs(blazeStats.attackSpeed - ownedStats.attackSpeed - 0.08) < 1e-6, '炽刃共鸣攻速 +8%');
  const ownedSlayer = computeStats(1, {}, { slayer: 1, execute: 1 }, config);
  const slayerStats = computeStats(1, {}, { slayer: 1, execute: 1 }, config, RESONANCE_BOONS);
  assert.ok(Math.abs(slayerStats.bossDamage - ownedSlayer.bossDamage - 0.12) < 1e-6, '猎王之眼 extraEffects 对首领伤害 +12%');
  const ownedTitan = computeStats(1, {}, { titan: 1, colossus: 1 }, config);
  const titanStats = computeStats(1, {}, { titan: 1, colossus: 1 }, config, RESONANCE_BOONS);
  assert.ok(Math.abs(titanStats.maxHp / ownedTitan.maxHp - 1.1) < 1e-6, '巨像之怒生命 +10%');
  // 不传入 extraBoons 时共鸣不参与（旧路径回归）。
  const plainStats = computeStats(1, {}, { rage: 1, swift: 1 }, config);
  assert.equal(plainStats.attack, ownedStats.attack);
  assert.equal(plainStats.attackSpeed, ownedStats.attackSpeed);

  // 三选一池永远不出现 exclusive / requires 恩赐。
  const poolConfig = { ...config, boons: allBoons };
  const rng = createRng(77);
  for (let index = 0; index < 120; index += 1) {
    const choices = drawBoons(rng, poolConfig, {}, 3);
    assert.equal(choices.length, 3);
    for (const boon of choices) {
      assert.ok(!boon.exclusive, `${boon.id} 不应进入随机池`);
      assert.ok(!(boon.requires && boon.requires.length > 0), `${boon.id} 带 requires 不应进入随机池`);
    }
  }
});

test('通用首领阶段：按生命比例触发、倍率连乘与额外招式', () => {
  const phases = [
    { atPct: 0.5, speedMul: 1.2, hasteMul: 1.1, label: '狂暴', extraMoves: ['nova', 'ring'] },
    { atPct: 0.25, speedMul: 1.3, extraMoves: ['nova', 'beam'], label: '终幕' },
  ];
  const high = evaluateBossPhases(0.8, phases);
  assert.deepEqual(high, { triggered: 0, speedMul: 1, hasteMul: 1, label: '' });
  const mid = evaluateBossPhases(0.5, phases);
  assert.deepEqual(mid, { triggered: 1, speedMul: 1.2, hasteMul: 1.1, label: '狂暴' });
  const low = evaluateBossPhases(0.2, phases);
  assert.equal(low.triggered, 2);
  assert.equal(low.speedMul, 1.56, '1.2 × 1.3');
  assert.equal(low.hasteMul, 1.1, '未配置 hasteMul 的阶段按 1 计');
  assert.equal(low.label, '终幕');
  assert.equal(bossPhaseNumber(0.8, phases), 1);
  assert.equal(bossPhaseNumber(0.5, phases), 2);
  assert.equal(bossPhaseNumber(0.1, phases), 3);
  assert.deepEqual(bossPhaseExtraMoves(0.8, phases), []);
  assert.deepEqual(bossPhaseExtraMoves(0.2, phases), ['nova', 'ring', 'beam'], '按阶段顺序去重');
  assert.equal(evaluateBossPhases(0.1, undefined).triggered, 0, '无阶段配置的首领恒为阶段 1');
  assert.equal(evaluateBossPhases(0.1, []).speedMul, 1);

  // 默认配置中的新首领已带 phases：庄家 50% 进入阶段 2。
  const config = createDefaultGameConfig();
  const dealerPhases = config.bosses.dealerking.phases;
  assert.ok(Array.isArray(dealerPhases) && dealerPhases.length >= 1);
  assert.equal(evaluateBossPhases(0.49, dealerPhases).triggered, 1);
  assert.equal(evaluateBossPhases(0.6, dealerPhases).triggered, 0);
  assert.ok(evaluateBossPhases(0.49, config.bosses.houndmaster.phases).hasteMul > 1);
});

test('默认配置与克隆工具兼容：规则组开启不影响默认归一化与牌组内容', () => {
  const config = createDefaultGameConfig();
  assert.deepEqual(config.deck, DEFAULT_DECK);
  const cloned = cloneRuleGroups(config.rules);
  assert.equal(Object.keys(cloned).length, 18);
  for (const id of Object.keys(cloned)) assert.equal(cloned[id].enabled, config.rules[id].enabled);
  // 默认模式下所有可开关行为全部关闭：pacing/lootRules 均未激活。
  assert.equal(activePacingRules(config.rules), null);
  assert.equal(activeLootRules(config.rules), null);
  assert.ok(config.rules.tower && config.rules.extraction && config.rules.gamble);
});

// ---------------------------------------------------------------------------
// WP8 模板专有机制：纯逻辑模块断言（T6–T16 对应规则组）
// ---------------------------------------------------------------------------

test('疾风连杀：叠层、档位、衰减、受伤重置与增益', () => {
  const rules = DEFAULT_RULE_GROUPS;
  const kr = rules.killRush;
  const state = createKillRushState();
  assert.equal(killRushGainFor('normal', rules), 1);
  assert.equal(killRushGainFor('elite', rules), 3);
  assert.equal(killRushGainFor('boss', rules), 8);
  assert.equal(killRushDecaySeconds(rules), 3.5);
  assert.equal(killRushDecaySeconds(rules, 1), 4.5);

  killRushAddStacks(state, rules, 3);
  assert.equal(state.stacks, 3);
  assert.equal(state.decayT, 3.5);
  assert.equal(killRushTier(4, rules), 0);
  assert.equal(killRushTier(5, rules), 1);
  assert.equal(killRushTier(10, rules), 2);
  assert.equal(killRushTier(15, rules), 3);
  assert.equal(killRushPickupBonus(4, rules), 0);
  assert.equal(killRushPickupBonus(5, rules), 0.3);
  assert.ok(Math.abs(killRushMoveBonus(10, rules) - 0.15) < 1e-9, '10 层：10×0.01 + tier5 额外 0.05');
  assert.ok(Math.abs(killRushAttackSpeedBonus(10, rules) - 0.2) < 1e-9);
  assert.ok(Math.abs(killRushAttackSpeedBonus(10, rules, 0.01) - 0.3) < 1e-9, '恩赐加成叠加到每层');
  assert.equal(killRushTierName(0), '蓄势');
  assert.equal(killRushTierName(3), '风暴降临');

  // 上限 15 层。
  killRushAddStacks(state, rules, 20);
  assert.equal(state.stacks, 15);
  assert.equal(killRushTier(state.stacks, rules), 3);
  // 宽限期内不衰减，宽限结束后每 0.5 秒掉 1 层。
  assert.equal(killRushTick(state, 3.5, rules), 0);
  assert.equal(state.stacks, 15);
  assert.equal(killRushTick(state, 0.5, rules), 1);
  assert.equal(state.stacks, 14);
  assert.equal(killRushTick(state, 1.2, rules), 2);
  assert.equal(state.stacks, 12);
  // 受伤重置衰减计时。
  state.decayT = 0.1;
  assert.equal(killRushOnHurt(state, rules), true);
  assert.equal(state.decayT, 3.5);
  assert.equal(killRushOnHurt(state, { killRush: { ...kr, hurtResetsDecayTimer: false } }), false);
  // 衰减到 0 后不再继续扣。
  assert.ok(killRushTick(state, 60, rules) >= 12);
  assert.equal(state.stacks, 0);
  assert.equal(killRushWaveCount(5, rules), 8, '5 × 1.6 向上取整');
});

test('诅咒试炼：祭坛节奏、首条固定诅咒、等级 +1/+2、倍率与里程碑、首领词缀与咒痕', () => {
  const rules = DEFAULT_RULE_GROUPS;
  assert.equal(curseTrialShouldOffer(1, rules), true);
  assert.equal(curseTrialShouldOffer(2, rules), false);
  assert.equal(curseTrialShouldOffer(3, rules), true);
  assert.equal(curseTrialShouldOffer(5, rules), true);
  const state = createCurseTrialState();
  const rng = createRng(101);
  const first = curseTrialRoll(rng, rules, state);
  assert.equal(first.length, 3, '默认 3 个候选');
  assert.equal(first[0], 'bloodmoon', '开局首条必为血月契约');
  assert.equal(new Set(first).size, 3);
  // 首条 1 级、第二条 1 级、高危契约 2 级。
  const take1 = curseTrialTake(state, 'bloodmoon', rules);
  assert.equal(take1.level, 1);
  assert.equal(take1.added, true);
  const take2 = curseTrialTake(state, 'gale', rules);
  assert.equal(take2.level, 2);
  const take3 = curseTrialTake(state, 'thinarmor', rules);
  assert.equal(take3.level, 4, '+2 级');
  const take4 = curseTrialTake(state, 'barren', rules);
  assert.equal(take4.level, 6, '再 +2 级');
  assert.deepEqual(take4.newMilestones, [5], '跨过 5 级里程碑');
  // 已拥有诅咒不会重复加入，重复选择按跳过处理。
  const dup = curseTrialTake(state, 'gale', rules);
  assert.equal(dup.added, false);
  assert.equal(dup.level, 6);
  // 跳过：不加诅咒。
  const skip = curseTrialTake(state, null, rules);
  assert.equal(skip.added, false);
  assert.equal(skip.level, 6);
  assert.equal(curseTrialSkipHeal(1000, rules), 200);
  // 凑满 8 条 → 等级 10；倍率夹在 3.0 上限；幸运 = 等级 × 5。
  for (const id of ['twin', 'surge', 'drought', 'unlight']) curseTrialTake(state, id, rules);
  assert.equal(curseTrialReward(10, rules).multiplier, 3);
  assert.equal(curseTrialReward(10, rules).luck, 50);
  assert.equal(curseTrialReward(0, rules).multiplier, 1);
  assert.equal(curseTrialReward(20, rules).multiplier, 3, '超过上限夹到 3.0');
  // 默认试炼等级 7 起即给首领附加词缀（10 波诅咒试炼模板内可触达）。
  assert.equal(rules.curseTrial.bossAffixAtTrialLevel, 7);
  assert.equal(curseTrialBossAffixCount(6, rules), 0);
  assert.equal(curseTrialBossAffixCount(7, rules), 1);
  const summary = curseTrialSummary(state, rules);
  assert.equal(summary.level, 10);
  assert.deepEqual(summary.milestones, [5, 10]);
  assert.equal(summary.bossAffixCount, 1);
  assert.equal(summary.totals.enemyDamagePct, 0.25, '血月 0.15 + 无光 0.10');
  assert.equal(summary.totals.goldPct, 0.2 - 0.3 + 0.4, '血月 +0.2、贫瘠 −0.3、狂潮 +0.4');
  assert.equal(summary.totals.darken, true);
  // 咒痕：每层 +2% 受伤，上限 5 层。
  let marks = 0;
  for (let index = 0; index < 8; index += 1) marks = addCurseMark(marks);
  assert.equal(marks, 5);
  assert.ok(Math.abs(curseMarkDamageMultiplier(5) - 1.1) < 1e-9);
  assert.equal(curseMarkDamageMultiplier(0), 1);
});

test('精英狂欢：奖励倍率、精英猎手连杀、精英之王与 200 只样本约束', () => {
  const rules = DEFAULT_RULE_GROUPS;
  assert.deepEqual(eliteCarnivalReward(2, rules), { luck: 20, goldMul: 1.3, xpMul: 1.4 });
  assert.deepEqual(eliteCarnivalReward(0, rules), { luck: 0, goldMul: 1, xpMul: 1 });
  const slayer = createSlayerState();
  const first = slayerOnEliteKill(slayer, rules);
  assert.equal(first.healPct, 0.12);
  assert.equal(first.shockwave, false);
  assert.equal(first.dropBonus, 1);
  assert.equal(first.chain, 1);
  assert.ok(slayer.windowT > 0);
  const second = slayerOnEliteKill(slayer, rules);
  assert.equal(second.shockwave, true, '6 秒窗口内连杀第二名精英触发冲击波');
  assert.equal(second.chain, 2);
  assert.equal(slayerShockwaveDamage(100, rules), 30);
  slayerTick(slayer, 6.5);
  assert.equal(slayer.chain, 0, '窗口结束连杀清零');
  assert.deepEqual(kingEliteAffixes(), ['volatile', 'shielded', 'frostRing']);
  assert.equal(eliteCarnivalKingWave(5, rules), true);
  assert.equal(eliteCarnivalKingWave(4, rules), false);

  // 200 只样本：种类不重复、数量与类别上限满足规则。
  const rng = createRng(303);
  const ec = rules.eliteCarnival;
  let sawNewAffix = { frostRing: 0, mortar: 0, regen: 0 };
  for (let index = 0; index < 200; index += 1) {
    const wave = 1 + (index % 10);
    const affixes = eliteCarnivalRoll(rng, rules, wave);
    assert.equal(new Set(affixes).size, affixes.length, '同一精英不重复词缀');
    if (wave < ec.minWaveFor3) assert.ok(affixes.length >= 1 && affixes.length <= 2, `波 ${wave} 词缀数 ${affixes.length}`);
    else assert.ok(affixes.length >= 2 && affixes.length <= ec.affixMaxCount, `波 ${wave} 词缀数 ${affixes.length}`);
    let offense = 0;
    let defense = 0;
    let control = 0;
    for (const id of affixes) {
      const def = ELITE_AFFIX_CATEGORIES[id];
      assert.ok(def, `未知词缀 ${id}`);
      if (def === 'offense') offense += 1;
      else if (def === 'defense') defense += 1;
      else control += 1;
      if (id in sawNewAffix) sawNewAffix[id] += 1;
    }
    assert.ok(offense <= ec.offenseMax, '进攻词缀不超上限');
    assert.ok(defense <= ec.defenseMax, '防御词缀不超上限');
    assert.ok(control <= ec.controlMax, '控制词缀不超上限');
  }
  assert.ok(sawNewAffix.frostRing > 0 && sawNewAffix.mortar > 0 && sawNewAffix.regen > 0, '三条新词缀均应出现');
  const extra = eliteCarnivalRoll(createRng(9), rules, 6, 1);
  assert.equal(new Set(extra).size, extra.length);
  assert.ok(extra.length <= 4);
});

// 精英词缀类别表（与 affixes.ts 的 ELITE_AFFIXES 同步，供测试独立校验类别上限）。
const ELITE_AFFIX_CATEGORIES = {
  swift: 'offense',
  shielded: 'defense',
  split: 'control',
  volatile: 'offense',
  brutal: 'offense',
  frostRing: 'control',
  mortar: 'offense',
  regen: 'defense',
};

test('命运之门强化：稀有度分段、必出恩赐、不重复、跳过/刷新/放逐与诅咒门', () => {
  const rules = DEFAULT_RULE_GROUPS;
  const gd = rules.gateDraft;
  assert.deepEqual(gateRarityWeights(1, rules), [70, 26, 4]);
  assert.deepEqual(gateRarityWeights(4, rules), [70, 26, 4]);
  assert.deepEqual(gateRarityWeights(5, rules), [55, 35, 10]);
  assert.deepEqual(gateRarityWeights(9, rules), [55, 35, 10]);
  assert.deepEqual(gateRarityWeights(10, rules), [40, 40, 20]);
  assert.equal(gateRarityMultiplier(0), 1);
  assert.equal(gateRarityMultiplier(1), 1.5);
  assert.equal(gateRarityMultiplier(2), 2);
  assert.equal(gateRarityName(2), '史诗');

  // 每 3 门必出 1 恩赐门；同组门不重复类型。
  for (let seed = 1; seed <= 12; seed += 1) {
    const rng = createRng(seed * 97);
    const state = createGateDraftState(rules);
    let boonSeen = false;
    for (let offer = 0; offer < 3; offer += 1) {
      const choices = rollGateDraft(rng, rules, 1 + offer * 2, state, { count: 3 });
      assert.equal(choices.length, 3);
      const nonCurse = choices.filter((item) => item.gate.id !== 'curse').map((item) => item.gate.id);
      assert.equal(new Set(nonCurse).size, nonCurse.length, '同组门不重复类型');
      for (const choice of choices) assert.equal(choice.effectMul, gateRarityMultiplier(choice.rarity));
      if (choices.some((item) => item.gate.id === 'boon')) boonSeen = true;
    }
    assert.equal(boonSeen, true, '任意连续 3 门内至少出现 1 次恩赐门');
  }
  // 首领波后首门必为史诗。
  const afterBoss = rollGateDraft(createRng(55), rules, 6, createGateDraftState(rules), { count: 3, afterBoss: true });
  assert.equal(afterBoss[0].rarity, 2);
  assert.equal(afterBoss[0].effectMul, 2);
  // 诅咒门概率：0 时绝不出现；1 时替换全部非史诗、非恩赐选项。
  const noCurse = { ...rules, gateDraft: { ...gd, curseGateChance: 0, guaranteeBoonWithin: 0 } };
  for (let index = 0; index < 40; index += 1) {
    const choices = rollGateDraft(createRng(index + 1), noCurse, 3, createGateDraftState(noCurse), { count: 3 });
    assert.ok(choices.every((item) => item.gate.id !== 'curse'));
  }
  const allCurse = { ...rules, gateDraft: { ...gd, curseGateChance: 1, guaranteeBoonWithin: 0, rarityTier1: [0, 100, 0] } };
  const cursed = rollGateDraft(createRng(7), allCurse, 3, createGateDraftState(allCurse), { count: 3 });
  assert.ok(cursed.every((item) => item.gate.id === 'curse'), '全部非史诗选项被诅咒门替换');
  // 跳过奖励：15 + 4 × 波次金币与 4% 回血。
  assert.deepEqual(gateSkipReward(1, rules), { gold: 19, healPct: 0.04 });
  assert.equal(gateSkipReward(5, rules).gold, 35);
  // 刷新费用：10 + 6 × 已刷新次数；关闭刷新返回 -1。
  const state = createGateDraftState(rules);
  assert.equal(gateRefreshCost(state, rules), 10);
  state.refreshes = 2;
  assert.equal(gateRefreshCost(state, rules), 22);
  assert.equal(gateRefreshCost(state, { gateDraft: { ...gd, refreshEnabled: false } }), -1);
  // 放逐：默认 2 次，耗尽后不再生效。
  const bstate = createGateDraftState(rules);
  assert.equal(bstate.banishesLeft, 2);
  assert.equal(gateCanBanish(bstate), true);
  let choices = rollGateDraft(createRng(3), rules, 2, bstate, { count: 3, allowCurse: false });
  choices = gateBanish(bstate, choices, 0);
  assert.equal(choices.length, 2);
  assert.equal(bstate.banishesLeft, 1);
  choices = gateBanish(bstate, choices, 0);
  assert.equal(bstate.banishesLeft, 0);
  choices = gateBanish(bstate, choices, 0);
  assert.equal(choices.length, 1, '放逐次数耗尽后不再移除');
  assert.equal(gateCanBanish(bstate), false);
});

test('沙漏评分：四项边界值、S 档防偏科、未通关封顶、连击倍率与每日词缀', () => {
  const cs = DEFAULT_RULE_GROUPS.challengeScore;
  const perfect = { cleared: true, remainingRatio: 0.35, damageTakenPct: 0, maxCombo: 32, totalKills: 40, wavesCleared: 8, totalWaves: 8 };
  const full = evaluateChallengeScore(perfect, cs);
  assert.equal(full.time.score, 40);
  assert.equal(full.survival.score, 25);
  assert.equal(full.combo.score, 20);
  assert.equal(full.noHit.score, 15);
  assert.equal(full.total, 100);
  assert.equal(full.rankKey, 'S');
  assert.equal(full.sEligible, true);
  // 边界：剩余时间 0 → 时间 0；承伤 0.85 → 生存 0；承伤 0.5 → 生存 12.5；无伤但未全清 → 8 分；受伤全清 → 7 分。
  const low = evaluateChallengeScore({ ...perfect, remainingRatio: 0, damageTakenPct: 0.85, maxCombo: 0, wavesCleared: 7 }, cs);
  assert.equal(low.time.score, 0);
  assert.equal(low.survival.score, 0);
  assert.equal(low.combo.score, 0);
  assert.equal(low.noHit.score, 0);
  const notFull = evaluateChallengeScore({ ...perfect, wavesCleared: 7 }, cs);
  assert.equal(notFull.noHit.score, 8, '无伤但未全清');
  const hurtFull = evaluateChallengeScore({ ...perfect, damageTakenPct: 0.2 }, cs);
  assert.equal(hurtFull.noHit.score, 7, '全清但有受伤');
  assert.equal(hurtFull.survival.score, 23.21, '承伤 20% 线性折算：(0.85−0.2)/0.7×25');
  const withinFull = evaluateChallengeScore({ ...perfect, damageTakenPct: 0.15 }, cs);
  assert.equal(withinFull.survival.score, 25, '承伤 15% 以内满分');
  assert.equal(withinFull.noHit.score, 7, '承伤 15% 不算无伤');
  const mid = evaluateChallengeScore({ ...perfect, damageTakenPct: 0.5, maxCombo: 16 }, cs);
  assert.equal(mid.survival.score, 12.5);
  assert.equal(mid.combo.score, 10);
  // 89 分（未达 90）不是 S，只给 A。
  const almost = evaluateChallengeScore({ ...perfect, remainingRatio: 0.35 * 0.9, wavesCleared: 7 }, cs);
  assert.equal(almost.total, 89);
  assert.equal(almost.rankKey, 'A');
  // 总分 ≥ 90 但仅 2 项 ≥ 80% 占比 → 不满足 S，降为 A（防偏科）。
  const lopsidedRules = { ...cs, weightTime: 50, weightSurvival: 25, weightCombo: 20, weightNoHit: 5, noHitScore: 3, fullClearScore: 2 };
  const lopsided = evaluateChallengeScore({ ...perfect, maxCombo: 25.28, wavesCleared: 7 }, lopsidedRules);
  assert.ok(lopsided.total >= 90, `总分应 ≥ 90：${lopsided.total}`);
  assert.equal(lopsided.sEligible, false);
  assert.equal(lopsided.rankKey, 'A');
  // 未通关：评级封顶 failRankCap（B）。
  const relaxed = { ...cs, rankS: 30, rankA: 20, rankB: 10, rankC: 5 };
  const failed = evaluateChallengeScore({ ...perfect, cleared: false, remainingRatio: 0.5, damageTakenPct: 0, wavesCleared: 0 }, relaxed);
  assert.ok(failed.total >= 30);
  assert.equal(failed.rankKey, 'B');
  assert.equal(failed.capped, true);
  // 四项全 0 → D 档。
  const none = evaluateChallengeScore({ cleared: false, remainingRatio: 0, damageTakenPct: 1, maxCombo: 0, totalKills: 0, wavesCleared: 0, totalWaves: 8 }, cs);
  assert.equal(none.rankKey, 'D');
  assert.equal(none.rankName, '未达标');

  // 连击：每 5 连 +0.1；受击 −2 档；闲置 4 秒后每 4 秒 −1 档；里程碑 20/40/60；上限 2.0。
  const combo = createComboState();
  assert.equal(comboMultiplier(0, cs), 1);
  assert.equal(comboMultiplier(99, cs), 2);
  assert.equal(comboMaxTier(cs), 10);
  let last = null;
  for (let index = 0; index < 20; index += 1) last = comboOnKill(combo, cs);
  assert.equal(last.tier, 4);
  assert.equal(last.multiplier, 1.4);
  assert.equal(last.milestone, 20, '20 连击里程碑');
  assert.equal(combo.tier, 4);
  const afterHurt = comboOnHurt(combo, cs);
  assert.equal(afterHurt, 2, '受击 −2 档');
  assert.equal(comboMultiplier(combo.tier, cs), 1.2);
  assert.equal(combo.combo, 14, '连击数压到当前档位上限');
  comboOnKill(combo, cs);
  assert.equal(combo.tier, 3, '下一杀回到 3 档而非直接跳回 4 档');
  comboTick(combo, 4.0, cs);
  assert.equal(combo.tier, 3, '4 秒延迟未满不衰减');
  comboTick(combo, 4.0, cs);
  assert.equal(combo.tier, 2);
  comboTick(combo, 8.0, cs);
  assert.equal(combo.tier, 0);
  assert.equal(combo.maxCombo, 20, '最大连击不受衰减影响');

  // 每日词缀：同一天确定性、相邻两天不重复、数量 3。
  const day1 = rollDailyModifierIds('2026-12-28', 6, 3);
  const day1Again = rollDailyModifierIds('2026-12-28', 6, 3);
  assert.deepEqual(day1, day1Again);
  assert.equal(day1.length, 3);
  assert.equal(new Set(day1).size, 3);
  const day2 = rollDailyModifierIds('2026-12-29', 6, 3);
  assert.equal(day2.length, 3);
  assert.equal(day2.some((id) => day1.includes(id)), false, '相邻两天不重复');
  const day3 = rollDailyModifierIds('2026-12-30', 6, 3);
  assert.equal(day3.some((id) => day2.includes(id)), false);
  const ranged = rollDailyModifierIds('2026-12-28', 7, 3);
  assert.equal(ranged.length, 3, '配置版本变化仍抽满 3 条');
});

test('无尽轮回：逐轮倍率、软上限公式、轮回词缀与宝箱/撤离评级、30 轮无 NaN', () => {
  const base = DEFAULT_RULE_GROUPS;
  const rules = { ...base, endlessCycle: { ...base.endlessCycle, enabled: true } };
  const s1 = endlessCycleScaling(1, rules);
  assert.deepEqual(s1, { hpMul: 1, dmgMul: 1, speedAdd: 0, attackSpeedAdd: 0, multiplier: 1, softCapped: false });
  const s2 = endlessCycleScaling(2, rules);
  assert.equal(s2.hpMul, 1.22, '第 2 轮 HP ≈1.22');
  assert.equal(s2.dmgMul, 1.12, '第 2 轮伤害 ≈1.12');
  assert.equal(s2.speedAdd, 0.03);
  assert.equal(s2.attackSpeedAdd, 0.02);
  assert.equal(s2.multiplier, Math.round(1.22 * 1.12 * 1e6) / 1e6);
  const s3 = endlessCycleScaling(3, rules);
  assert.equal(s3.hpMul, Math.round(1.22 ** 2 * 1e6) / 1e6);
  assert.equal(s3.dmgMul, Math.round(1.12 ** 2 * 1e6) / 1e6);
  // 第 13 轮起软上限：有效轮次 = 11 + (13 − 12) × 0.85 = 11.85。
  const s13 = endlessCycleScaling(13, rules);
  assert.equal(s13.softCapped, true);
  assert.equal(s13.hpMul, Math.round(1.22 ** 11.85 * 1e6) / 1e6);
  const s12 = endlessCycleScaling(12, rules);
  assert.equal(s12.softCapped, false);
  assert.equal(s12.hpMul, Math.round(1.22 ** 11 * 1e6) / 1e6);
  // 规则组未启用时不成长。
  assert.equal(endlessCycleScaling(5, base).hpMul, 1);
  // 30 轮模拟：全部有限且生命倍率单调不减，极大轮次受安全上限约束。
  let prevHp = 0;
  for (let cycle = 1; cycle <= 30; cycle += 1) {
    const scaling = endlessCycleScaling(cycle, rules);
    assert.ok(Number.isFinite(scaling.hpMul) && Number.isFinite(scaling.dmgMul) && Number.isFinite(scaling.multiplier));
    assert.ok(scaling.hpMul >= prevHp);
    prevHp = scaling.hpMul;
    const adjust = endlessSpawnAdjust(cycle, null, rules);
    for (const value of Object.values(adjust)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value), `第 ${cycle} 轮系数非有限值`);
    }
  }
  assert.equal(endlessCycleScaling(5000, rules).hpMul, rules.endlessCycle.maxMultiplierCap, '倍率封顶安全上限');

  // 轮换词缀：第 3 轮起、不与上轮重复、池内 8 条。
  assert.equal(ENDLESS_CYCLE_MODIFIERS.length, 8);
  assert.equal(rollEndlessModifier(createRng(1), rules, 2, null), null, '第 2 轮尚无词缀');
  const picked = new Set();
  for (let seed = 1; seed <= 60; seed += 1) {
    const id = rollEndlessModifier(createRng(seed), rules, 3 + (seed % 5), 'swift');
    assert.ok(id && id !== 'swift', '开启不重复上一轮时绝不抽到上一轮词缀');
    picked.add(id);
  }
  assert.ok(picked.size >= 2);
  assert.ok(getEndlessModifierDef('twin')?.name === '双王');
  assert.equal(getEndlessModifierDef('nope'), undefined);

  // 词缀效果：twin 首领生命 +30%、horde 数量 +30%、curse 受伤 +10%/金币 +30%、bloodmoon 伤害 +10%。
  assert.equal(endlessSpawnAdjust(4, 'twin', rules).bossHpMul, 1.3);
  assert.equal(endlessSpawnAdjust(4, 'horde', rules).countMul, 1.3);
  const curseAdj = endlessSpawnAdjust(4, 'curse', rules);
  assert.equal(curseAdj.playerDmgTakenMul, 1.1);
  assert.equal(curseAdj.goldMul, 1.3);
  const moonAdj = endlessSpawnAdjust(4, 'bloodmoon', rules);
  assert.ok(Math.abs(moonAdj.dmgMul - endlessSpawnAdjust(4, null, rules).dmgMul * 1.1) < 1e-6);
  assert.equal(endlessSpawnAdjust(4, 'elite', rules).eliteDouble, true);
  assert.equal(endlessSpawnAdjust(4, 'elite', rules).eliteOneAffix, true);

  // 轮回宝箱：金币 80 + 30 × 轮次，回 25%，三选一恩赐。
  assert.deepEqual(endlessChestReward(3, rules), { gold: 170, healPct: 0.25, boonChoices: 3 });
  assert.equal(endlessChestReward(3, rules, 0.2).gold, 204);
  // 撤离评级：S ≥12、A ≥8、B ≥5、C ≥3。
  assert.equal(endlessExitRank(12).key, 'S');
  assert.equal(endlessExitRank(8).key, 'A');
  assert.equal(endlessExitRank(5).key, 'B');
  assert.equal(endlessExitRank(3).key, 'C');
  assert.equal(endlessExitRank(2).key, 'NONE');
  // 终末回廊：第 13 轮起。
  assert.equal(endlessIsEndgame(12, rules), false);
  assert.equal(endlessIsEndgame(13, rules), true);
  const state = createEndlessCycleState();
  assert.equal(state.cycle, 1);
});

test('生存时间轴：90 秒全流程事件（3 次补给、1 次精英潮、弹幕 3.5 秒循环、终幕与清场）', () => {
  const rules = DEFAULT_RULE_GROUPS.survivalTimeline;
  const state = createSurvivalTimelineState();
  const timeline = [];
  const total = 90;
  const dt = 0.1;
  const events = [];
  for (let tick = 0; tick < total / dt; tick += 1) {
    const time = (tick + 1) * dt;
    for (const event of survivalTimelineTick(state, dt, total, rules)) events.push({ ...event, time: Math.round(time * 100) / 100 });
  }
  const ofType = (type) => events.filter((item) => item.type === type);
  assert.equal(ofType('supply').length, 3, '三次空投补给');
  assert.deepEqual(ofType('supply').map((item) => item.index), [0, 1, 2]);
  assert.ok(Math.abs(ofType('supply')[0].time - 25.2) <= 0.21, `首次补给约 25.2 秒，实际 ${ofType('supply')[0].time}`);
  assert.ok(Math.abs(ofType('supply')[1].time - 45) <= 0.21);
  assert.ok(Math.abs(ofType('supply')[2].time - 64.8) <= 0.21);
  assert.equal(ofType('elite-advance').length, 1, '精英潮提前 5 秒播报');
  assert.equal(ofType('elite-surge-warn').length, 1, '精英潮全屏预警一次');
  assert.equal(ofType('elite-surge').length, 1, '精英潮触发一次');
  const surgeTime = ofType('elite-surge')[0].time;
  assert.ok(surgeTime >= 36 && surgeTime <= 37.2, `精英潮约 36.8 秒触发，实际 ${surgeTime}`);
  assert.equal(ofType('barrage-start').length, 1);
  const startTime = ofType('barrage-start')[0].time;
  assert.ok(Math.abs(startTime - 80.1) <= 0.21, `弹幕阶段约 80 秒开始，实际 ${startTime}`);
  const volleys = ofType('barrage-volley');
  assert.ok(volleys.length >= 2, `终幕前至少两轮齐射，实际 ${volleys.length}`);
  const gap12 = volleys[1].time - volleys[0].time;
  assert.ok(Math.abs(gap12 - 3.5) <= 0.25, `弹幕齐射间隔约 3.5 秒，实际 ${gap12.toFixed(2)}`);
  assert.equal(ofType('finale-start').length, 1, '终幕倒计时播报一次');
  assert.ok(ofType('finale-start')[0].seconds <= 10);
  assert.equal(ofType('clear').length, 1, '归零清场获胜一次');
  assert.equal(state.cleared, true);
  assert.equal(state.barrageRounds, volleys.length);
  // 清场后继续 tick 不再产生事件。
  assert.deepEqual(survivalTimelineTick(state, 1, total, rules), []);

  // 补给三选一与数值。
  const options = survivalSupplyOptions(rules);
  assert.deepEqual(options.map((item) => item.id), ['heal', 'shield', 'buff']);
  assert.equal(survivalSupplyHeal(1000, rules), 250);
  assert.equal(survivalSupplyShield(1000, rules), 100);
  assert.deepEqual(survivalSupplyBuff(rules), { pct: 0.15, seconds: 10, refreshSkills: true });
  // 弹幕角度：12 发、45° 缺口 → 弧长 315°，等间隔 (315 / 11)°。
  const angles = survivalBarrageAngles(createRng(5), rules.barrageCount, rules.barrageGapDeg);
  assert.equal(angles.length, 12);
  const stepDeg = ((angles[1] - angles[0]) * 180) / Math.PI;
  assert.ok(Math.abs(stepDeg - 315 / 11) < 1e-6);
  const spanDeg = ((angles[11] - angles[0]) * 180) / Math.PI;
  assert.ok(Math.abs(spanDeg - 315) < 1e-6, `12 发覆盖 315° 弧，缺口 45°，实际 ${spanDeg}`);
  // 接触上限 4；精英潮期间刷怪间隔 ×1.4。
  assert.equal(survivalCanSpawnContact(3, rules), true);
  assert.equal(survivalCanSpawnContact(4, rules), false);
  assert.equal(survivalCanSpawnContact(99, { ...rules, contactCap: 0 }), true);
  assert.ok(Math.abs(survivalSpawnInterval(1.05, true, rules) - 1.47) < 1e-9);
  assert.equal(survivalSpawnInterval(1.05, false, rules), 1.05);
});

test('灵火推车：推进/停止、3 秒回滚、检查点、首领守门、加时与胜负', () => {
  const rules = DEFAULT_RULE_GROUPS.escortPush;
  const duration = 90;
  const base = { rules, duration, enemyInContestRadius: false, bossAlive: false };
  // 推进：玩家在 160 半径内且无敌人阻挡。
  const state = createEscortPushState(rules, duration);
  let events = tickEscortPush(state, 1, { ...base, playerInPushRadius: true });
  assert.equal(state.moving, true);
  assert.ok(Math.abs(state.progress - 1 / 90) < 1e-9);
  assert.equal(events.length, 0);
  // 争夺：玩家在但敌人在圈内 → 停住。
  const before = state.progress;
  tickEscortPush(state, 1, { ...base, playerInPushRadius: true, enemyInContestRadius: true });
  assert.equal(state.progress, before);
  assert.equal(state.moving, false);
  assert.equal(state.contested, true);

  // 玩家离开：3 秒后以 0.25× 速率回滚，且不越过最近检查点。
  const away = createEscortPushState(rules, duration);
  away.progress = 0.5;
  away.checkpointsHit = 1;
  away.lastCheckpoint = 1 / 3;
  for (let tick = 0; tick < 3; tick += 1) tickEscortPush(away, 1, { ...base, playerInPushRadius: false });
  assert.equal(away.progress, 0.5, '离开 3 秒内不回滚');
  tickEscortPush(away, 1, { ...base, playerInPushRadius: false });
  assert.ok(Math.abs(away.progress - (0.5 - 0.25 / 90)) < 1e-9, '开始以 0.25× 回滚');
  tickEscortPush(away, 200, { ...base, playerInPushRadius: false });
  assert.ok(Math.abs(away.progress - 1 / 3) < 1e-9, '回滚不越过最近检查点');

  // 检查点：33% 与 66% 触发，停顿 1.5 秒、+6 秒、回 12% 灵火并刷 2 精英。
  const run = createEscortPushState(rules, duration);
  const cpEvents = [];
  let t = 0;
  const dt = 1 / 30;
  while (t < 32 && cpEvents.length < 1) {
    t += dt;
    for (const event of tickEscortPush(run, dt, { ...base, playerInPushRadius: true })) cpEvents.push(event);
  }
  const cp = cpEvents.find((item) => item.type === 'checkpoint');
  assert.ok(cp, '到达 33% 触发检查点');
  assert.equal(cp.index, 0);
  assert.equal(cp.timeBonus, 6);
  assert.equal(cp.healPct, 0.12);
  assert.equal(cp.elites, 2);
  assert.equal(cp.pauseSeconds, 1.5);
  assert.ok(Math.abs(run.progress - 1 / 3) < 1e-6, '触发时进度锁在 1/3');
  assert.ok(run.pauseT > 0 && run.pauseT <= 1.5);
  const pausedBefore = run.progress;
  tickEscortPush(run, 1, { ...base, playerInPushRadius: true });
  assert.equal(run.progress, pausedBefore, '检查点停顿期间不推进');
  // 停顿结束后继续推进，时间额外获得 6 秒补偿。
  assert.ok(run.timeLeft > 90 - (t + 1) - 0.5, '检查点加时生效');
  for (let index = 0; index < 40; index += 1) tickEscortPush(run, 0.25, { ...base, playerInPushRadius: true });
  assert.ok(run.progress > 1 / 3, '停顿后恢复推进');

  // 加时：时间归零时玩家在灵火旁 → 加时至下一检查点（上限 60 秒）；不在则失败。
  const over = createEscortPushState(rules, duration);
  over.timeLeft = 0.1;
  const overEvents = tickEscortPush(over, 0.2, { ...base, playerInPushRadius: true });
  const overtime = overEvents.find((item) => item.type === 'overtime');
  assert.ok(overtime, '时间归零且玩家在旁进入加时');
  assert.ok(overtime.seconds <= 60 && overtime.seconds > 0);
  assert.ok(over.timeLeft > 0);
  assert.equal(over.finished, null);
  const failState = createEscortPushState(rules, duration);
  failState.timeLeft = 0.1;
  const failEvents = tickEscortPush(failState, 0.2, { ...base, playerInPushRadius: false });
  assert.ok(failEvents.some((item) => item.type === 'fail' && item.reason === 'time'));
  assert.equal(failState.finished, 'fail');
  // 灵火归零立即失败。
  const flameDead = createEscortPushState(rules, duration);
  const flameEvents = tickEscortPush(flameDead, 0.1, { ...base, playerInPushRadius: true, flameHp: 0 });
  assert.ok(flameEvents.some((item) => item.type === 'fail' && item.reason === 'flame'));
  assert.equal(flameDead.finished, 'fail');

  // 首领守门：最终段（66.7%）登场，存活期间进度停在段末，击杀后给予推进加成与回血。
  const bossRun = createEscortPushState(rules, duration);
  bossRun.progress = 0.66;
  bossRun.checkpointsHit = 2;
  bossRun.lastCheckpoint = 2 / 3;
  const bossEvents = [];
  for (let index = 0; index < 20; index += 1) bossEvents.push(...tickEscortPush(bossRun, 0.1, { ...base, playerInPushRadius: true, bossAlive: true }));
  assert.ok(bossEvents.some((item) => item.type === 'boss'), '到达 66.7% 首领登场');
  assert.equal(bossRun.bossSpawned, true);
  assert.ok(bossRun.progress <= 1 + 1e-9);
  bossRun.progress = 0.72;
  tickEscortPush(bossRun, 0.1, { ...base, playerInPushRadius: true, bossAlive: true });
  assert.ok(bossRun.progress <= 1, '首领存活时限位不越过终点');
  // 若首领已击杀（bossKilled）即可突破。
  const bonus = escortOnBossKilled(bossRun, rules);
  assert.equal(bonus.progressBonus, 0.15);
  assert.equal(bonus.flameHealPct, 0.1);
  assert.equal(bossRun.bossKilled, true);
  bossRun.progress = 0.999;
  const winEvents = tickEscortPush(bossRun, 1, { ...base, playerInPushRadius: true, bossAlive: false });
  assert.ok(winEvents.some((item) => item.type === 'win'));
  assert.equal(bossRun.finished, 'win');
  assert.equal(bossRun.progress, 1);

  // 灵火旁回血 1.5%/s 与攻速光环 +10%。
  assert.equal(escortPlayerRegen(1000, rules), 15);
  assert.equal(escortAuraBonus(rules), 0.1);
});

test('据点分数：读条、冻结/反向/宽限/衰减、奖励、双阵加成、加时与达标获胜', () => {
  const rules = DEFAULT_RULE_GROUPS.captureScore;
  const state = createCaptureScoreState(2, 150);
  const tick = (dt, occupancy, bannerman = [false, false], wave = 1) =>
    tickCaptureScore(state, dt, { rules, occupancy, bannermanInside: bannerman, wave, captureSeconds: 12 });
  // 占点读条：12 秒进度到 1；期间双方同在冻结、仅敌人反向削减。
  state.zones[0].progress = 0.5;
  tick(1, ['both', 'none']);
  assert.ok(Math.abs(state.zones[0].progress - 0.5) < 1e-9, '双方同在冻结进度');
  tick(1, ['enemy', 'none']);
  assert.ok(Math.abs(state.zones[0].progress - (0.5 - 0.5 / 12)) < 1e-9, '仅敌人在圈内以 50% 反向削减');
  // 无人宽限 1 秒后以 50% 速率衰减。
  state.zones[1].progress = 0.5;
  tick(0.5, ['none', 'none']);
  assert.ok(Math.abs(state.zones[1].progress - 0.5) < 1e-9, '宽限期内不衰减');
  tick(0.5, ['none', 'none']);
  assert.ok(Math.abs(state.zones[1].progress - (0.5 - 0.5 * 0.5 / 12)) < 1e-9, '宽限结束后开始衰减');
  // 持旗手：圈内每秒 −25% 进度（即使玩家在圈内）。
  const bstate = createCaptureScoreState(2, 150);
  bstate.zones[0].progress = 0.5;
  tickCaptureScore(bstate, 1, { rules, occupancy: ['player', 'none'], bannermanInside: [true, false], wave: 1, captureSeconds: 12 });
  assert.ok(Math.abs(bstate.zones[0].progress - 0.25) < 1e-9);
  // 完整占领：读条结束触发占领事件与奖励（60 + 12×波次金币、220 冲击波、10% 回血）。
  const cap = createCaptureScoreState(2, 150);
  const capEvents = [];
  for (let index = 0; index < 120; index += 1) {
    capEvents.push(...tickCaptureScore(cap, 0.1, { rules, occupancy: ['player', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 }));
  }
  const captured = capEvents.find((item) => item.type === 'captured');
  assert.ok(captured, '12 秒读条完成占领');
  assert.equal(captured.index, 0);
  assert.deepEqual(captured.reward, { gold: 72, healPct: 0.1, shockRadius: 220 });
  assert.equal(cap.zones[0].captured, true);
  assert.equal(cap.captures, 1);
  assert.equal(captureRewardGold(1, rules), 72);
  assert.equal(captureRewardGold(3, rules, 2), 192);
  assert.equal(captureShouldSpawnBoss(1, rules), false);
  assert.equal(captureShouldSpawnBoss(2, rules), true);

  // 双阵：每据点每秒 +1 分，双阵 ×1.5 → 3 分/秒；双阵期间攻击 +10%。
  const dbl = createCaptureScoreState(2, 150);
  dbl.zones[0].captured = true;
  dbl.zones[1].captured = true;
  dbl.captures = 2;
  const dblEvents = [];
  for (let index = 0; index < 10; index += 1) {
    dblEvents.push(...tickCaptureScore(dbl, 0.1, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 }));
  }
  assert.equal(dbl.score, 3, '双阵 3 分/秒 × 1 秒');
  assert.equal(dbl.doubleActive, true);
  assert.equal(captureAttackBonusPct(dbl, rules), 0.1);
  assert.ok(dblEvents.some((item) => item.type === 'double-start'));
  // 单阵：1 分/秒。
  const single = createCaptureScoreState(2, 150);
  single.zones[0].captured = true;
  single.captures = 1;
  tickCaptureScore(single, 1, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  assert.equal(single.score, 1);
  assert.equal(captureAttackBonusPct(single, rules), 0);
  // 目标 60 分提前获胜。
  const winState = createCaptureScoreState(2, 150);
  winState.zones[0].captured = true;
  winState.zones[1].captured = true;
  winState.captures = 2;
  winState.score = 58.5;
  const winEvents = tickCaptureScore(winState, 1, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  assert.ok(winEvents.some((item) => item.type === 'win' && item.reason === 'score'));
  assert.equal(winState.finished, 'win');
  assert.equal(winState.score, 60);
  // 时限 150 秒归零未达标且剩余分差不超过 overtimeTriggerGap（5 分）→ 加时 20 秒；加时耗尽判负。
  const over = createCaptureScoreState(2, 150);
  over.elapsed = 149.95;
  over.score = 55;
  const overEvents = tickCaptureScore(over, 0.2, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  const ot = overEvents.find((item) => item.type === 'overtime');
  assert.ok(ot);
  assert.equal(ot.seconds, 20);
  assert.equal(over.overtime, true);
  assert.equal(over.finished, null);
  const loseEvents = tickCaptureScore(over, 25, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  assert.ok(loseEvents.some((item) => item.type === 'lose' && item.reason === 'overtime'));
  assert.equal(over.finished, 'lose');
  // 剩余分差超过阈值：不开加时直接判负（reason 'gap'）。
  const gapOut = createCaptureScoreState(2, 150);
  gapOut.elapsed = 149.95;
  gapOut.score = 54.9;
  const gapEvents = tickCaptureScore(gapOut, 0.2, { rules, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  assert.ok(gapEvents.some((item) => item.type === 'lose' && item.reason === 'gap'));
  assert.equal(gapOut.overtime, false);
  assert.equal(gapOut.finished, 'lose');
  // 关闭加时：时限归零直接判负。
  const noOt = createCaptureScoreState(2, 150);
  noOt.elapsed = 150;
  const noOtEvents = tickCaptureScore(noOt, 0.1, { rules: { ...rules, overtimeEnabled: false }, occupancy: ['none', 'none'], bannermanInside: [false, false], wave: 1, captureSeconds: 12 });
  assert.ok(noOtEvents.some((item) => item.type === 'lose' && item.reason === 'time'));
});

test('双王同场：令牌 3.5 秒轮换与预警、6 场顺序、伙伴系数、狂暴与间距约束', () => {
  const rules = DEFAULT_RULE_GROUPS;
  const token = createTwinTokenState(rules);
  assert.equal(token.holder, 0);
  assert.equal(token.timer, 3.5);
  let result = twinTokenTick(token, 2.9, rules);
  assert.deepEqual(result, { warning: false, rotate: false });
  result = twinTokenTick(token, 0.2, rules);
  assert.equal(result.warning, true, '轮换前 0.5 秒预警');
  assert.equal(result.rotate, false);
  assert.equal(token.warned, true);
  result = twinTokenTick(token, 0.5, rules);
  assert.equal(result.rotate, true, '3.5 秒到点轮换令牌');
  assert.equal(token.holder, 1);
  // 一次大步长跨越预警与轮换。
  const step = createTwinTokenState(rules);
  const jump = twinTokenTick(step, 3.5, rules);
  assert.equal(jump.warning, true);
  assert.equal(jump.rotate, true);
  assert.equal(step.holder, 1);
  // 6 场顺序与守卫数 [2,2,3,3,4,4]。
  assert.equal(TWIN_BOSS_ENCOUNTERS.length, 6);
  assert.deepEqual(TWIN_BOSS_ENCOUNTERS.map((item) => item.guards), [2, 2, 3, 3, 4, 4]);
  assert.deepEqual(twinEncounterAt(0, rules).bosses, ['golem', 'warden']);
  assert.deepEqual(twinEncounterAt(1, rules).bosses, ['arbiter', 'mirage']);
  assert.deepEqual(twinEncounterAt(5, rules).bosses, ['overlord', 'matriarch']);
  assert.deepEqual(twinEncounterAt(99, rules).bosses, ['overlord', 'matriarch'], '超出场次钳制到最后一组');
  const twoOnly = { ...rules, twinBoss: { ...rules.twinBoss, encounters: 2 } };
  assert.deepEqual(twinEncounterAt(5, twoOnly).bosses, ['arbiter', 'mirage'], '场次上限内截断');
  // 伙伴系数与狂暴。
  assert.deepEqual(twinPartnerStats(rules), { hpMul: 0.6, dmgMul: 0.75 });
  assert.deepEqual(twinEnrageBonus(rules), { healPct: 0.3, haste: 0.15 });
  // 最大间距 620：超出时把两位各拉回一半距离。
  const clamped = twinClampSeparation(0, 0, 1000, 0, 620);
  assert.equal(clamped.ax, 190);
  assert.equal(clamped.bx, 810);
  assert.ok(Math.abs(Math.hypot(clamped.bx - clamped.ax, clamped.by - clamped.ay) - 620) < 1e-9);
  const within = twinClampSeparation(100, 100, 400, 100, 620);
  assert.deepEqual(within, { ax: 100, ay: 100, bx: 400, by: 100 });
});

test('连战祝福：6 抽 3 不重复、叠层汇总、回血与阶段 2 修正', () => {
  const rules = DEFAULT_RULE_GROUPS;
  assert.equal(BOSS_RUSH_BLESSINGS.length, 6);
  const rng = createRng(2026);
  for (let index = 0; index < 40; index += 1) {
    const picks = rollBossRushBlessings(rng, 3);
    assert.equal(picks.length, 3);
    assert.equal(new Set(picks.map((item) => item.id)).size, 3, '三张祝福不重复');
  }
  assert.equal(rollBossRushBlessings(rng, 99).length, 6, '候选数不超过祝福池上限');
  const totals = sumBossRushBlessings({ rage: 2, bastion: 1, emberHeal: 1, resonance: 1 });
  assert.ok(Math.abs(totals.attackMult - 0.24) < 1e-9);
  assert.ok(Math.abs(totals.damageTakenReduce - 0.1) < 1e-9);
  assert.ok(Math.abs(totals.healPct - 0.35) < 1e-9);
  assert.ok(Math.abs(totals.skillPowerMult - 0.15) < 1e-9);
  assert.ok(Math.abs(totals.cooldownReduce - 0.1) < 1e-9);
  assert.equal(totals.critAdd, 0);
  assert.deepEqual(sumBossRushBlessings({}), { healPct: 0, attackMult: 0, attackSpeedAdd: 0, damageTakenReduce: 0, critAdd: 0, skillPowerMult: 0, cooldownReduce: 0 });
  const emberHeal = BOSS_RUSH_BLESSINGS.find((item) => item.id === 'emberHeal');
  assert.equal(bossRushBlessingHeal(1000, emberHeal), 350);
  assert.equal(bossRushBlessingHeal(1000, BOSS_RUSH_BLESSINGS[1]), 0);
  // 阶段 2：50% 触发，攻速/移速各 +10%。
  const enabled = { ...rules, bossRush: { ...rules.bossRush, enabled: true } };
  assert.deepEqual(bossRushPhase2Bonus(enabled, 1), { haste: 0, move: 0 });
  assert.deepEqual(bossRushPhase2Bonus(enabled, 2), { haste: 0.1, move: 0.1 });
  assert.equal(bossRushShouldEnterPhase2(0.49, 1, enabled.bossRush), true);
  assert.equal(bossRushShouldEnterPhase2(0.51, 1, enabled.bossRush), false);
  assert.equal(bossRushShouldEnterPhase2(0.49, 2, enabled.bossRush), false);
  assert.equal(bossRushShouldEnterPhase2(0.49, 1, rules.bossRush), false, '规则组未启用不触发');
});

test('规则恩赐接线：处决阈值、挑战生存分、放逐保底、连杀每层攻速与评估加分', () => {
  // 巨像之怒·猎王之眼（executeThresholdBonus）：处决阈值可从 30% 抬高到 35%。
  const stats = { executeDamage: 0.5 };
  assert.equal(applyExecute(stats, 0.34, 100), 100, '默认 30% 阈值不触发');
  assert.equal(applyExecute(stats, 0.34, 100, 0.35), 150, '阈值抬高后 34% 生命目标触发处决增伤');
  assert.equal(applyExecute({ executeDamage: 0 }, 0.1, 100, 0.5), 100, '没有处决增伤时阈值不生效');

  // 铁壁之誓（survivalScorePct）：生存项得分按 (1 + 加成) 提升并封顶满分。
  const cs = DEFAULT_RULE_GROUPS.challengeScore;
  const hurt = { cleared: true, remainingRatio: 0.35, damageTakenPct: 0.5, maxCombo: 32, totalKills: 40, wavesCleared: 8, totalWaves: 8 };
  assert.equal(evaluateChallengeScore(hurt, cs, 0).survival.score, 12.5);
  assert.equal(evaluateChallengeScore(hurt, cs, 0.1).survival.score, 13.75);
  assert.equal(evaluateChallengeScore(hurt, cs, 1).survival.score, 25, '加成后封顶满分');
  assert.equal(evaluateChallengeScore(hurt, cs, -1).survival.score, 12.5, '负值按 0 处理');

  // 放逐保底：只剩最后一扇门时拒绝放逐且不扣次数（此前可把两扇门全部放逐导致无门可选）。
  const rules = { gateDraft: DEFAULT_RULE_GROUPS.gateDraft };
  const bstate = createGateDraftState(rules);
  bstate.banishesLeft = 1;
  const pair = rollGateDraft(createRng(5), rules, 2, bstate, { count: 2, allowCurse: false });
  assert.equal(pair.length, 2);
  const once = gateBanish(bstate, pair, 0);
  assert.equal(once.length, 1);
  assert.equal(bstate.banishesLeft, 0);
  bstate.banishesLeft = 2;
  const last = gateBanish(bstate, once, 0);
  assert.equal(last, once, '只剩一扇门时拒绝放逐');
  assert.equal(bstate.banishesLeft, 2, '拒绝放逐不扣次数');
  assert.equal(gateCanBanish(bstate, 1), false);
  assert.equal(gateCanBanish(bstate, 2), true);

  // 连击行家（killRushAttackPerStackBonus）：perStackBonus 叠加到每层攻速。
  const krRules = { killRush: { ...DEFAULT_RULE_GROUPS.killRush } };
  const base = killRushAttackSpeedBonus(20, krRules);
  const boosted = killRushAttackSpeedBonus(20, krRules, 0.002);
  assert.ok(Math.abs(boosted - base - 20 * 0.002) < 1e-9);
});

test('护送添薪：满层推进灵火 1.5%，受首领守门、检查点停顿与结束状态限制', () => {
  const rules = { ...DEFAULT_RULE_GROUPS.escortPush, enabled: true };
  assert.equal(ESCORT_KINDLE_NEED, 4);
  assert.ok(Math.abs(ESCORT_KINDLE_PROGRESS - 0.015) < 1e-9);
  const state = createEscortPushState(rules, 90);
  state.progress = 0.2;
  const pushed = escortKindlePush(state, rules);
  assert.ok(Math.abs(pushed - 0.015) < 1e-9);
  assert.ok(Math.abs(state.progress - 0.215) < 1e-9);
  // 首领守门：进度上限被钳在首领段末（最后一段 = 1）。
  const bossEnd = Math.min(1, Math.round(rules.bossAtSegment) / Math.max(1, Math.round(rules.segments)));
  state.bossSpawned = true;
  state.bossKilled = false;
  state.progress = bossEnd - 0.005;
  const capped = escortKindlePush(state, rules);
  assert.ok(Math.abs(capped - 0.005) < 1e-9);
  assert.equal(state.progress, bossEnd);
  // 首领已击杀后恢复推进，且进度不会超过 1。
  state.bossKilled = true;
  state.progress = 0.998;
  escortKindlePush(state, rules);
  assert.equal(state.progress, 1);
  // 检查点停顿时不推进。
  const paused = createEscortPushState(rules, 90);
  paused.progress = 0.3;
  paused.pauseT = 1;
  assert.equal(escortKindlePush(paused, rules), 0);
  assert.equal(paused.progress, 0.3);
  // 已结束不推进。
  const done = createEscortPushState(rules, 90);
  done.progress = 0.5;
  done.finished = 'win';
  assert.equal(escortKindlePush(done, rules), 0);
  assert.equal(done.progress, 0.5);
});

test('永夜求生三选一剔除击杀回复与吸血恩赐，把续航集中到补给与升级回复', () => {
  const config = createDefaultGameConfig();
  config.rules.mode = 'survival';
  config.rules.combatStyle = 'bow';
  config.rules.survivalTimeline.enabled = true;
  const pool = drawBoons(createRng(17), config, {}, 999);
  assert.ok(pool.length >= 8, '生存模式仍应有完整通用恩赐池');
  for (const boon of pool) {
    const effects = [boon.effect, ...(boon.extraEffects ?? [])];
    assert.ok(
      !effects.some((effect) => (effect.kind === 'special' && effect.key === 'healOnKill') || (effect.kind === 'stat' && effect.key === 'lifesteal')),
      `生存模式不应抽到续航类恩赐：${boon.id}`,
    );
  }
  // 关闭时间轴规则后退化旧生存玩法，保留原始通用池（可含续航恩赐）。
  config.rules.survivalTimeline.enabled = false;
  const legacyPool = drawBoons(createRng(17), config, {}, 999);
  assert.ok(
    legacyPool.some((boon) => {
      const effects = [boon.effect, ...(boon.extraEffects ?? [])];
      return effects.some((effect) => (effect.kind === 'special' && effect.key === 'healOnKill') || (effect.kind === 'stat' && effect.key === 'lifesteal'));
    }),
    '旧生存玩法应保留原始恩赐池',
  );
});
