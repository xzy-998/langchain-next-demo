import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_TEMPLATES,
  getGameTemplate,
  defaultTitleForTemplate,
  buildGameFromTemplate,
  buildBossRushWaveDefs,
} from '../src/studio/templates.ts';
import { BUILTIN_EXAMPLES, getBuiltinExample, buildExampleConfig } from '../src/studio/examples.ts';
import { GAMEPLAY_MODES } from '../src/game/modes.ts';
import { validateGameConfig } from '../src/game/validate.ts';
import { RULE_GROUP_IDS } from '../src/game/rule-groups.ts';
import { RULE_GROUPS, isRuleGroupActive } from '../src/game/rule-meta.ts';
import { createRng } from '../src/game/rng.ts';
import { drawBoons } from '../src/game/progression.ts';
import { isBreatherWave, isPacingEliteWave, isPacingBossWave } from '../src/game/pacing.ts';
import { simulateTowerPressure } from '../src/game/tower-defense.ts';
import { THEME_PRESETS } from '../src/game/themes.ts';
import { TWIN_BOSS_ENCOUNTERS } from '../src/game/run-modifiers.ts';
import { collectActiveBoons } from '../src/game/progression.ts';
import { RESONANCE_BOONS } from '../src/game/resonance.ts';
import { DECK_RELICS } from '../src/game/deck.ts';
import { BOUNTY_RELICS, GAMBLE_RELICS, TOWER_RELICS } from '../src/game/relics.ts';

// 18 套内置模板（17 个主题模板 + 空白模板）的定稿元数据表：编号、名称、玩法、支柱、版本、示例绑定。
const TEMPLATE_META = {
  standard: { name: '余烬远征', mode: 'standard', pillar: 'standard', version: 2, example: 'standard' },
  endless: { name: '无尽回廊', mode: 'endless', pillar: 'endless', version: 2, example: 'endless' },
  horde: { name: '千军割草', mode: 'standard', pillar: 'horde', version: 2, example: 'horde' },
  bossrush: { name: '首领连战', mode: 'bossrush', pillar: 'bossrush', version: 2, example: 'bossrush' },
  defense: { name: '核心守卫', mode: 'defense', pillar: 'tower', version: 2, example: 'defense' },
  survival: { name: '绝境求生', mode: 'survival', pillar: 'survival', version: 2, example: 'survival' },
  bounty: { name: '悬赏猎人', mode: 'bounty', pillar: 'extraction', version: 2, example: 'bounty' },
  escort: { name: '灵火护送', mode: 'escort', pillar: 'escort', version: 2, example: 'escort' },
  capture: { name: '据点争夺', mode: 'capture', pillar: 'capture', version: 2, example: 'capture' },
  gate: { name: '命运之门', mode: 'gate', pillar: 'draft', version: 2, example: 'gate' },
  challenge: { name: '沙漏试炼', mode: 'challenge', pillar: 'challenge', version: 2, example: 'challenge' },
  twinboss: { name: '双王轮影', mode: 'bossrush', pillar: 'twinboss', version: 2, example: 'twinboss' },
  elitecarnival: { name: '精英狂欢', mode: 'standard', pillar: 'elite', version: 2, example: 'elitecarnival' },
  cursetrial: { name: '诅咒试炼', mode: 'standard', pillar: 'curse', version: 2, example: 'cursetrial' },
  siege: { name: '攻城塔防', mode: 'defense', pillar: 'towerSiege', version: 2, example: 'siege' },
  gamble: { name: '命运赌坊', mode: 'gamble', pillar: 'gamble', version: 1, example: 'gamble' },
  deck: { name: '尖塔牌组', mode: 'deck', pillar: 'deck', version: 1, example: 'deck' },
  blank: { name: '空白项目', mode: 'any', pillar: 'sandbox', version: 1, example: 'blank' },
};

// 各模板期望启用的规则组（与 features 中的规则组编号必须一致）。
const EXPECTED_GROUPS = {
  standard: ['pacing', 'lootRules'],
  endless: ['endlessCycle', 'pacing', 'lootRules'],
  horde: ['killRush', 'pacing', 'lootRules'],
  bossrush: ['bossRush', 'pacing', 'lootRules'],
  defense: ['tower', 'pacing', 'lootRules'],
  survival: ['survivalTimeline', 'lootRules'],
  bounty: ['extraction', 'lootRules'],
  escort: ['escortPush', 'lootRules'],
  capture: ['captureScore', 'lootRules'],
  gate: ['gateDraft', 'pacing', 'lootRules'],
  challenge: ['challengeScore', 'pacing', 'lootRules'],
  twinboss: ['bossRush', 'twinBoss', 'lootRules'],
  elitecarnival: ['eliteCarnival', 'pacing', 'lootRules', 'twinBoss'],
  cursetrial: ['curseTrial', 'pacing', 'lootRules', 'twinBoss'],
  siege: ['tower', 'siege', 'pacing', 'lootRules'],
  gamble: ['gamble', 'pacing', 'lootRules', 'twinBoss'],
  deck: ['deck'],
  blank: [],
};

// 各模板期望的 4–6 枚常规专属恩赐编号（命运之门另有 10 枚共鸣恩赐）。
const EXPECTED_EXCLUSIVE_IDS = {
  standard: ['emberHeart', 'seasoning', 'collector', 'emberCharm'],
  endless: ['insight', 'aegis', 'cycleWalker', 'secretCache', 'endlessRebirth', 'cycleSight'],
  horde: ['windBreath', 'comboMaster', 'bloodBlade', 'galeHunter', 'stormEye'],
  bossrush: ['kingSlayer', 'kingBlood', 'warHeart', 'executioner', 'emberShield'],
  defense: ['engineer', 'bountyOrder', 'frostCore', 'armorPierce', 'command'],
  survival: ['endurance', 'supplyExpert', 'barrageExpert', 'survivalInstinct', 'lastStand'],
  bounty: ['lightHands', 'safeCase', 'hunterEye', 'desperado', 'greed'],
  escort: ['escortGuardian', 'emberResonance', 'steadyStep', 'watcher', 'flameGuardian'],
  capture: ['echoZone', 'twinZone', 'holdGround', 'swiftStep'],
  gate: ['gateKeeper', 'fateChip'],
  challenge: ['hourglassShard', 'comboEngine', 'ironWall', 'precision', 'comboMaster2'],
  twinboss: ['kingSlayerTwin', 'insightTwin', 'reverseScale', 'twinHunter'],
  elitecarnival: ['hunter', 'shieldBreaker', 'bountyHunter', 'bloodbath', 'elitePressure'],
  cursetrial: ['cursedOne', 'trialHeart', 'curseEater', 'emberGambler'],
  siege: ['siegeAlert', 'sapperCorps', 'venomExpert', 'chainMaster', 'fortress'],
  gamble: ['loadedDice', 'luckyCharm', 'chipMaster', 'multManiac', 'cashOut', 'bankruptInsurance'],
  deck: [],
  blank: [],
};

// 18 个内置示例的定稿元数据表。
const EXAMPLE_META = {
  standard: { title: '余烬远征 · 初火', glyph: '烬', template: 'standard', themeIndex: 0, combatStyle: 'ember' },
  endless: { title: '回廊无尽', glyph: '尽', template: 'endless', themeIndex: 3, combatStyle: 'ember' },
  horde: { title: '疾风千军', glyph: '潮', template: 'horde', themeIndex: 2, combatStyle: 'ember' },
  bossrush: { title: '四王试炼', glyph: '王', template: 'bossrush', themeIndex: 1, combatStyle: 'ember' },
  defense: { title: '核心守卫 · 铁壁', glyph: '核', template: 'defense', themeIndex: 0, combatStyle: 'ember' },
  survival: { title: '永夜求生', glyph: '弹', template: 'survival', themeIndex: 2, combatStyle: 'bow' },
  bounty: { title: '残域搜刮', glyph: '猎', template: 'bounty', themeIndex: 2, combatStyle: 'bow' },
  escort: { title: '余烬护送', glyph: '护', template: 'escort', themeIndex: 0, combatStyle: 'bow' },
  capture: { title: '影刃夺阵', glyph: '占', template: 'capture', themeIndex: 4, combatStyle: 'shadow' },
  gate: { title: '命门行者', glyph: '门', template: 'gate', themeIndex: 4, combatStyle: 'shadow' },
  challenge: { title: '沙漏试炼', glyph: '挑', template: 'challenge', themeIndex: 2, combatStyle: 'storm' },
  twinboss: { title: '双王轮影', glyph: '双', template: 'twinboss', themeIndex: 1, combatStyle: 'frost' },
  elitecarnival: { title: '精英狂欢 · 词缀盛宴', glyph: '冠', template: 'elitecarnival', themeIndex: 4, combatStyle: 'storm' },
  cursetrial: { title: '血月诅咒', glyph: '咒', template: 'cursetrial', themeIndex: 4, combatStyle: 'shadow' },
  siege: { title: '王城攻防', glyph: '城', template: 'siege', themeIndex: 2, combatStyle: 'bow' },
  gamble: { title: '千金一掷', glyph: '赌', template: 'gamble', themeIndex: 3, combatStyle: 'ember' },
  deck: { title: '尖塔攀登', glyph: '塔', template: 'deck', themeIndex: 4, combatStyle: 'storm' },
  blank: { title: '自由骨架 · 初试锋芒', glyph: '始', template: 'blank', themeIndex: 3, combatStyle: 'ember', mode: 'standard' },
};

// 新增 16 种普通怪与 7 位首领（用于推导 newEnemies 能力标记）。
const NEW_ENEMIES = new Set([
  'runner', 'shieldbearer', 'sapper', 'scavenger', 'hound', 'gunner', 'chipImp', 'cardShark',
  'swarmling', 'leaper', 'lampkiller', 'bannerman', 'hexpriest', 'spireCultist', 'mawBeast', 'knifeThrower',
]);
const NEW_BOSSES = new Set(['eliteking', 'houndmaster', 'dealerking', 'archivist', 'bellkeeper', 'spirelord', 'ramking']);

// 按模板编号构建带合法 id 与标题的测试配置。
function buildFor(id) {
  const meta = TEMPLATE_META[id];
  return buildGameFromTemplate(id, { id: `tpl-${id}`, title: meta.name });
}

// 取波次中的首领种类列表。
function bossKindsOf(wave) {
  return wave.entries.filter((entry) => entry.type.startsWith('boss-')).map((entry) => entry.type.slice(5));
}

// 取波次中的普通怪条目。
function normalEntries(wave) {
  return wave.entries.filter((entry) => !entry.type.startsWith('boss-'));
}

// 统计某波全部普通怪数量。
function totalNormalCount(wave) {
  return normalEntries(wave).reduce((sum, entry) => sum + entry.count, 0);
}

// 统计某波精英敌人的总只数。
function eliteCount(wave) {
  return wave.entries.filter((entry) => entry.elite).reduce((sum, entry) => sum + entry.count, 0);
}

// 判断某波是否包含指定类型的条目。
function waveHasType(wave, type) {
  return wave.entries.some((entry) => entry.type === type);
}

// 配置归一化会把自定义恩赐编号转为小写，测试按小写查找。
function getBoon(config, id) {
  const target = id.toLowerCase();
  const boon = config.boons.find((item) => item.id === target);
  assert.ok(boon, `恩赐 ${id} 应存在`);
  return boon;
}

// 断言恩赐主效果与附加效果符合定稿表。
function assertBoonSpec(config, id, expected) {
  const boon = getBoon(config, id);
  assert.equal(boon.exclusive, true, `${id} 应为专属恩赐`);
  assert.ok(boon.maxStacks >= 1, `${id} 应至少有 1 层`);
  assert.ok(boon.desc.length > 0, `${id} 应有描述`);
  assert.ok(boon.flavor.length > 0, `${id} 应有风味文案`);
  if (expected.maxStacks !== undefined) assert.equal(boon.maxStacks, expected.maxStacks, `${id} 层数`);
  if (expected.kind) assert.equal(boon.effect.kind, expected.kind, `${id} 效果类型`);
  if (expected.key) assert.equal(boon.effect.key, expected.key, `${id} 效果键`);
  if (expected.value !== undefined) assert.equal(boon.effect.value, expected.value, `${id} 效果数值`);
  if (expected.extra) {
    assert.ok(Array.isArray(boon.extraEffects), `${id} 应有附加效果`);
    for (const [index, extra] of expected.extra.entries()) {
      assert.equal(boon.extraEffects[index].key, extra.key, `${id} 附加效果键 #${index}`);
      assert.equal(boon.extraEffects[index].value, extra.value, `${id} 附加效果值 #${index}`);
    }
  }
}

// 贪心放塔脚本：每波开始前按顺序补齐全部建塔点，再反复尝试把每座塔升到 3 级。
function greedyPlan(towerRules, buildOrder, rawKinds, waves) {
  const kinds = rawKinds.map((id) => (towerRules.enabledKinds.includes(id) ? id : 'arrow'));
  const plan = [];
  for (let wave = 1; wave <= waves; wave += 1) {
    for (let repeat = 0; repeat < 2; repeat += 1) {
      for (let index = 0; index < buildOrder.length; index += 1) {
        plan.push({ wave, action: 'build', spot: buildOrder[index], kind: kinds[index] });
      }
    }
    for (let pass = 0; pass < 4; pass += 1) {
      for (const spot of buildOrder) plan.push({ wave, action: 'upgrade', spot, toLevel: 3 });
    }
  }
  return plan;
}

// 递归检查对象中不存在 NaN / Infinity。
function assertFinite(value, path = 'root') {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `${path} 应为有限数值，实际 ${value}`);
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) assertFinite(child, `${path}.${key}`);
  }
}

test('模板总表：17 个主题模板 + 空白模板，元数据与定稿表一致且唯一', () => {
  assert.equal(GAME_TEMPLATES.length, 18);
  assert.deepEqual(
    GAME_TEMPLATES.map((item) => item.id).sort(),
    Object.keys(TEMPLATE_META).sort(),
  );
  for (const key of ['id', 'name', 'glyph', 'signature', 'tagline']) {
    const values = GAME_TEMPLATES.map((item) => item[key]);
    assert.equal(new Set(values).size, values.length, `模板字段 ${key} 应唯一`);
  }
  for (const template of GAME_TEMPLATES) {
    const meta = TEMPLATE_META[template.id];
    assert.ok(meta, `未知模板 ${template.id}`);
    assert.equal(template.name, meta.name, `${template.id} 名称`);
    assert.equal(template.mode, meta.mode, `${template.id} 模式`);
    assert.equal(template.pillar, meta.pillar, `${template.id} 支柱`);
    assert.equal(template.version, meta.version, `${template.id} 版本`);
    assert.equal(template.example, meta.example, `${template.id} 示例绑定`);
    assert.ok(template.signature.length >= 8, `${template.id} 应有签名`);
    assert.ok(template.description.length >= 30, `${template.id} 应有描述`);
    assert.ok(template.highlights.length >= 3, `${template.id} 至少有 3 条亮点`);
    assert.ok(['balanced', 'relaxed', 'hardcore'].includes(template.recommendedPreset), `${template.id} 推荐预设合法`);
    if (template.id === 'blank') assert.deepEqual(template.features, []);
    const example = getBuiltinExample(template.example);
    assert.ok(example, `${template.id} 示例应存在`);
    assert.equal(example.template, template.id, `${template.id} 示例应绑定同一模板`);
  }
});

test('模板构建：每个模板校验 0 错误，写入 templateId / templateVersion 与完整剧情', () => {
  for (const template of GAME_TEMPLATES) {
    const config = buildFor(template.id);
    const issues = validateGameConfig(config);
    const errors = issues.filter((issue) => issue.severity === 'error');
    assert.deepEqual(errors, [], `${template.id} 校验不应有错误`);
    assert.equal(config.meta.templateId, template.id, `${template.id} meta.templateId`);
    assert.equal(config.meta.templateVersion, template.version, `${template.id} meta.templateVersion`);
    assert.ok(config.waves.length > 0, `${template.id} 应有波次`);
    assert.ok(config.boons.length >= 18, `${template.id} 恩赐数量`);
    assert.ok(config.meta.overline.trim().length > 0, `${template.id} overline`);
    assert.ok(config.meta.heroRole.trim().length > 0, `${template.id} heroRole`);
    assert.ok(config.meta.intro.trim().length > 0, `${template.id} intro`);
    assert.ok(config.meta.ending.trim().length > 0, `${template.id} ending`);
    assert.ok(config.meta.victoryTitle.trim().length > 0 && config.meta.defeatTitle.trim().length > 0, `${template.id} 胜负标题`);
    const boonIds = config.boons.map((boon) => boon.id);
    assert.equal(new Set(boonIds).size, boonIds.length, `${template.id} 恩赐编号应唯一`);
    const boonNames = config.boons.map((boon) => boon.name);
    assert.equal(new Set(boonNames).size, boonNames.length, `${template.id} 恩赐名称应唯一`);
    for (const wave of config.waves) {
      assert.ok(wave.entries.length > 0, `${template.id} 波次不应为空`);
    }
  }
});

test('模板能力标记：features 与规则组 enabled、newEnemies、bossPhase2、exclusiveBoons 一致', () => {
  for (const template of GAME_TEMPLATES) {
    const config = buildFor(template.id);
    const enabled = RULE_GROUP_IDS.filter((group) => config.rules[group].enabled === true);
    const groupFeatures = template.features.filter((feature) => RULE_GROUP_IDS.includes(feature));
    assert.deepEqual([...enabled].sort(), [...EXPECTED_GROUPS[template.id]].sort(), `${template.id} 启用规则组`);
    assert.deepEqual([...groupFeatures].sort(), [...enabled].sort(), `${template.id} features 规则组应与 enabled 一致`);
    const usesNewEnemy = config.waves.some((wave) =>
      wave.entries.some((entry) => {
        if (entry.type.startsWith('boss-')) return NEW_BOSSES.has(entry.type.slice(5));
        return NEW_ENEMIES.has(entry.type);
      }),
    );
    assert.equal(template.features.includes('newEnemies'), usesNewEnemy, `${template.id} newEnemies 标记`);
    const usesPhase2 = config.rules.bossRush.enabled && config.rules.bossRush.phase2Enabled;
    assert.equal(template.features.includes('bossPhase2'), usesPhase2, `${template.id} bossPhase2 标记`);
    const hasExclusive = config.boons.some((boon) => boon.exclusive === true);
    assert.equal(template.features.includes('exclusiveBoons'), hasExclusive, `${template.id} exclusiveBoons 标记`);
  }
});

test('专属恩赐：数量与编号符合定稿表，带前置条件的共鸣不进随机池', () => {
  const allExclusiveIds = [];
  for (const template of GAME_TEMPLATES) {
    const config = buildFor(template.id);
    const expectedIds = EXPECTED_EXCLUSIVE_IDS[template.id].map((id) => id.toLowerCase());
    const exclusive = config.boons.filter((boon) => boon.exclusive === true && boon.relic !== true);
    const regular = exclusive.filter((boon) => !(boon.requires && boon.requires.length > 0));
    assert.deepEqual(regular.map((boon) => boon.id).sort(), [...expectedIds].sort(), `${template.id} 专属恩赐编号`);
    const expectedRelics = { defense: TOWER_RELICS, siege: TOWER_RELICS, gamble: GAMBLE_RELICS, bounty: BOUNTY_RELICS, deck: DECK_RELICS }[template.id] ?? [];
    const relics = config.boons.filter((boon) => boon.relic === true);
    assert.deepEqual(relics.map((boon) => boon.id).sort(), expectedRelics.map((relic) => relic.id.toLowerCase()).sort(), `${template.id} 圣遗物编号`);
    assert.ok(relics.every((boon) => boon.exclusive === true), `${template.id} 圣遗物应为专属恩赐`);
    if (template.id !== 'blank' && template.id !== 'deck') {
      assert.ok(regular.length >= 4 && regular.length <= 6 || template.id === 'gate', `${template.id} 常规专属恩赐应为 4–6 枚`);
    }
    allExclusiveIds.push(...regular.map((boon) => boon.id));

    // 常规三选一池不含专属恩赐；传入专属编号后才可出现，且始终不含带 requires 的共鸣恩赐。
    const withoutAllow = drawBoons(createRng(7), config, {}, 60);
    assert.equal(withoutAllow.filter((boon) => boon.exclusive).length, 0, `${template.id} 默认池不应出现专属恩赐`);
    const withAllow = drawBoons(createRng(7), config, {}, 60, regular.map((boon) => boon.id));
    const chooseIds = withAllow.map((boon) => boon.id);
    assert.deepEqual(
      regular.filter((boon) => !chooseIds.includes(boon.id)).map((boon) => boon.id),
      [],
      `${template.id} 放开专属编号后全部专属恩赐应可抽到`,
    );
    assert.equal(withAllow.filter((boon) => boon.requires && boon.requires.length > 0).length, 0, `${template.id} 共鸣不应进入随机池`);

    // 所有 requires 前置必须指向本配置内的恩赐编号。
    const ids = new Set(config.boons.map((boon) => boon.id));
    for (const boon of config.boons) {
      if (!boon.requires) continue;
      assert.equal(boon.requires.length, 2, `${template.id} ${boon.id} requires 应为两项`);
      assert.equal(boon.maxStacks, 1, `${template.id} ${boon.id} 共鸣层数应为 1`);
      for (const req of boon.requires) assert.ok(ids.has(req), `${template.id} ${boon.id} 前置 ${req} 应存在`);
    }
  }
  assert.equal(allExclusiveIds.length, 75, '17 个模板常规专属恩赐合计 75 枚（牌组 6 枚基础遗物升为圣遗物后计入圣遗物校验）');
  assert.equal(new Set(allExclusiveIds).size, allExclusiveIds.length, '各模板常规专属恩赐编号互不重复');
});

test('专属恩赐效果：关键模板的效果键、数值与层数与定稿表一致', () => {
  const standard = buildFor('standard');
  assertBoonSpec(standard, 'emberHeart', { kind: 'rule', key: 'healOnWaveClearPct', value: 0.04, maxStacks: 3 });
  assertBoonSpec(standard, 'seasoning', { kind: 'special', key: 'xpGain', value: 0.1, maxStacks: 3 });
  assertBoonSpec(standard, 'collector', { kind: 'rule', key: 'lootLuck', value: 8, maxStacks: 3 });
  assertBoonSpec(standard, 'emberCharm', {
    kind: 'stat', key: 'defense', value: 6, maxStacks: 3,
    extra: [{ key: 'damageReduction', value: 0.02 }],
  });

  const endless = buildFor('endless');
  assertBoonSpec(endless, 'insight', { kind: 'special', key: 'xpGain', value: 0.12, maxStacks: 5 });
  assertBoonSpec(endless, 'aegis', { kind: 'stat', key: 'defense', value: 8, maxStacks: 5 });
  assertBoonSpec(endless, 'cycleWalker', { kind: 'rule', key: 'endlessMovePerCyclePct', value: 0.02, maxStacks: 5 });
  assertBoonSpec(endless, 'secretCache', { kind: 'rule', key: 'endlessChestGoldPct', value: 0.25, maxStacks: 3 });
  assertBoonSpec(endless, 'endlessRebirth', { kind: 'rule', key: 'endlessChestHealPct', value: 0.08, maxStacks: 3 });
  assertBoonSpec(endless, 'cycleSight', { kind: 'stat', key: 'bossDamage', value: 0.08, maxStacks: 4 });

  const horde = buildFor('horde');
  assertBoonSpec(horde, 'windBreath', { kind: 'rule', key: 'killRushDecayBonus', value: 0.8, maxStacks: 2 });
  assertBoonSpec(horde, 'comboMaster', { kind: 'rule', key: 'killRushAttackPerStackBonus', value: 0.002, maxStacks: 3 });
  assertBoonSpec(horde, 'bloodBlade', { kind: 'rule', key: 'lifestealAtStacksPct', value: 0.015, maxStacks: 2 });
  assertBoonSpec(horde, 'galeHunter', { kind: 'stat', key: 'moveSpeed', value: 0.06, maxStacks: 3 });
  assertBoonSpec(horde, 'stormEye', { kind: 'rule', key: 'killRushShockwaveRadiusPct', value: 0.5, maxStacks: 1 });

  const bossrush = buildFor('bossrush');
  assertBoonSpec(bossrush, 'kingSlayer', { kind: 'stat', key: 'bossDamage', value: 0.08, maxStacks: 4 });
  assertBoonSpec(bossrush, 'kingBlood', { kind: 'rule', key: 'bossKillAttackPct', value: 0.2, maxStacks: 1 });
  assertBoonSpec(bossrush, 'warHeart', { kind: 'rule', key: 'bossKillHealExtraPct', value: 0.05, maxStacks: 3 });
  assertBoonSpec(bossrush, 'executioner', { kind: 'rule', key: 'bossExecuteDamagePct', value: 0.15, maxStacks: 2 });
  assertBoonSpec(bossrush, 'emberShield', { kind: 'rule', key: 'bossKillShieldPct', value: 0.15, maxStacks: 2 });

  const defense = buildFor('defense');
  assertBoonSpec(defense, 'engineer', { kind: 'rule', key: 'towerDamagePct', value: 0.08, maxStacks: 3 });
  assertBoonSpec(defense, 'bountyOrder', { kind: 'rule', key: 'clearGoldPct', value: 0.15, maxStacks: 3 });
  assertBoonSpec(defense, 'frostCore', {
    kind: 'rule', key: 'frostSlowPct', value: 0.08, maxStacks: 2,
    extra: [{ key: 'frostSlowDurationPct', value: 0.125 }],
  });
  assertBoonSpec(defense, 'armorPierce', { kind: 'rule', key: 'mortarArmorBonusPct', value: 0.2, maxStacks: 2 });
  assertBoonSpec(defense, 'command', { kind: 'rule', key: 'towerRangePct', value: 0.06, maxStacks: 3 });

  const survival = buildFor('survival');
  assertBoonSpec(survival, 'endurance', { kind: 'stat', key: 'maxHp', value: 40, maxStacks: 3 });
  assertBoonSpec(survival, 'supplyExpert', { kind: 'rule', key: 'supplyHealPct', value: 0.1, maxStacks: 2 });
  assertBoonSpec(survival, 'barrageExpert', { kind: 'rule', key: 'barrageDamageTakenPct', value: -0.15, maxStacks: 2 });
  assertBoonSpec(survival, 'survivalInstinct', { kind: 'rule', key: 'lowHpMovePct', value: 0.15, maxStacks: 1 });
  assertBoonSpec(survival, 'lastStand', { kind: 'rule', key: 'finalWindowDamagePct', value: 0.2, maxStacks: 1 });

  const bounty = buildFor('bounty');
  const greedCount = bounty.boons.filter((boon) => boon.id === 'greed').length;
  assert.equal(greedCount, 1, '悬赏猎人应原位替换基础贪婪，避免重复编号');
  assertBoonSpec(bounty, 'greed', { kind: 'rule', key: 'extractGoldPct', value: 0.2, maxStacks: 3 });
  assertBoonSpec(bounty, 'lightHands', { kind: 'rule', key: 'channelSpeedPct', value: 0.15, maxStacks: 2 });
  assertBoonSpec(bounty, 'safeCase', { kind: 'rule', key: 'safeSlotsBonus', value: 1, maxStacks: 2 });
  assertBoonSpec(bounty, 'hunterEye', { kind: 'rule', key: 'lootLuck', value: 12, maxStacks: 3 });
  assertBoonSpec(bounty, 'desperado', {
    kind: 'rule', key: 'extractChannelSpeedPct', value: 0.2, maxStacks: 1,
    extra: [{ key: 'extractGoldLossPct', value: -0.1 }],
  });

  const escort = buildFor('escort');
  assertBoonSpec(escort, 'escortGuardian', { kind: 'rule', key: 'escortGuardDamagePct', value: 0.12, maxStacks: 3 });
  assertBoonSpec(escort, 'emberResonance', { kind: 'rule', key: 'escortFlameRegenPerSec', value: 0.005, maxStacks: 3 });
  assertBoonSpec(escort, 'steadyStep', {
    kind: 'rule', key: 'escortRollbackRatePct', value: -0.5, maxStacks: 2,
    extra: [{ key: 'escortRollbackDelayBonus', value: 2 }],
  });
  assertBoonSpec(escort, 'watcher', { kind: 'rule', key: 'escortFlameThornsPct', value: 0.25, maxStacks: 2 });
  assertBoonSpec(escort, 'flameGuardian', { kind: 'rule', key: 'escortPushRadiusPct', value: 0.25, maxStacks: 2 });

  const capture = buildFor('capture');
  assertBoonSpec(capture, 'echoZone', { kind: 'rule', key: 'captureZoneAttackSpeedPct', value: 0.1, maxStacks: 2 });
  assertBoonSpec(capture, 'twinZone', { kind: 'rule', key: 'doubleZoneDamagePct', value: 0.15, maxStacks: 2 });
  assertBoonSpec(capture, 'holdGround', { kind: 'rule', key: 'captureDecayPct', value: -0.3, maxStacks: 2 });
  assertBoonSpec(capture, 'swiftStep', { kind: 'rule', key: 'captureZoneMovePct', value: 0.1, maxStacks: 1 });

  const gate = buildFor('gate');
  assertBoonSpec(gate, 'gateKeeper', { kind: 'rule', key: 'gateGoldPct', value: 0.25, maxStacks: 2 });
  assertBoonSpec(gate, 'fateChip', { kind: 'rule', key: 'gateRefreshDiscountPct', value: -0.3, maxStacks: 1 });

  const challenge = buildFor('challenge');
  assertBoonSpec(challenge, 'hourglassShard', { kind: 'rule', key: 'bonusTimeSec', value: 10, maxStacks: 2 });
  assertBoonSpec(challenge, 'comboEngine', { kind: 'rule', key: 'comboMaxBonus', value: 0.2, maxStacks: 2 });
  assertBoonSpec(challenge, 'ironWall', { kind: 'rule', key: 'survivalScorePct', value: 0.1, maxStacks: 2 });
  assertBoonSpec(challenge, 'precision', { kind: 'stat', key: 'crit', value: 0.06, maxStacks: 3 });
  assertBoonSpec(challenge, 'comboMaster2', { kind: 'rule', key: 'comboWindowBonus', value: 0.6, maxStacks: 2 });

  const twin = buildFor('twinboss');
  assertBoonSpec(twin, 'kingSlayerTwin', { kind: 'rule', key: 'postKillDamagePct', value: 0.2, maxStacks: 1 });
  assertBoonSpec(twin, 'insightTwin', { kind: 'rule', key: 'tokenHolderDamageTakenPct', value: -0.12, maxStacks: 2 });
  assertBoonSpec(twin, 'reverseScale', { kind: 'rule', key: 'enrageAttackSpeedPct', value: 0.15, maxStacks: 1 });
  assertBoonSpec(twin, 'twinHunter', { kind: 'rule', key: 'aoeDamagePct', value: 0.2, maxStacks: 2 });

  const elite = buildFor('elitecarnival');
  assertBoonSpec(elite, 'hunter', { kind: 'rule', key: 'eliteDamagePct', value: 0.15, maxStacks: 3 });
  assertBoonSpec(elite, 'shieldBreaker', { kind: 'rule', key: 'antiShieldDamagePct', value: 0.2, maxStacks: 3 });
  assertBoonSpec(elite, 'bountyHunter', { kind: 'rule', key: 'eliteGoldPct', value: 0.2, maxStacks: 3 });
  assertBoonSpec(elite, 'bloodbath', { kind: 'rule', key: 'eliteKillHealPct', value: 0.5, maxStacks: 2 });
  assertBoonSpec(elite, 'elitePressure', {
    kind: 'rule', key: 'eliteHpPct', value: 0.2, maxStacks: 1,
    extra: [{ key: 'eliteDamageTakenPct', value: 0.1 }],
  });

  const curse = buildFor('cursetrial');
  assertBoonSpec(curse, 'cursedOne', { kind: 'rule', key: 'trialAttackPerCursePct', value: 0.04, maxStacks: 5 });
  assertBoonSpec(curse, 'trialHeart', { kind: 'rule', key: 'trialLevelDamageTakenPct', value: -0.1, maxStacks: 3 });
  assertBoonSpec(curse, 'curseEater', { kind: 'rule', key: 'healOnWaveClearPct', value: 0.04, maxStacks: 4 });
  assertBoonSpec(curse, 'emberGambler', { kind: 'rule', key: 'trialCritDamagePct', value: 0.15, maxStacks: 2 });

  const siege = buildFor('siege');
  assertBoonSpec(siege, 'siegeAlert', { kind: 'rule', key: 'towerHasteOnBossPct', value: 0.25, maxStacks: 2 });
  assertBoonSpec(siege, 'sapperCorps', { kind: 'rule', key: 'rebuildCostPct', value: -0.4, maxStacks: 2 });
  assertBoonSpec(siege, 'venomExpert', { kind: 'rule', key: 'poisonTowerDamagePct', value: 0.15, maxStacks: 3 });
  assertBoonSpec(siege, 'chainMaster', { kind: 'rule', key: 'chainTargetsBonus', value: 1, maxStacks: 2 });
  assertBoonSpec(siege, 'fortress', { kind: 'rule', key: 'coreDamageTakenPct', value: -0.1, maxStacks: 2 });

  const gamble = buildFor('gamble');
  assertBoonSpec(gamble, 'loadedDice', { kind: 'rule', key: 'slotRareWeightPct', value: 0.2, maxStacks: 2 });
  assertBoonSpec(gamble, 'luckyCharm', { kind: 'rule', key: 'pushBecomesWin', value: 1, maxStacks: 1 });
  assertBoonSpec(gamble, 'chipMaster', { kind: 'rule', key: 'slotGoldPct', value: 0.25, maxStacks: 3 });
  assertBoonSpec(gamble, 'multManiac', { kind: 'rule', key: 'multSymbolPct', value: 0.2, maxStacks: 2 });
  assertBoonSpec(gamble, 'cashOut', { kind: 'rule', key: 'cashOutKeepPct', value: 0.25, maxStacks: 2 });
  assertBoonSpec(gamble, 'bankruptInsurance', { kind: 'rule', key: 'bankruptBonus', value: 30, maxStacks: 1 });

  const deck = buildFor('deck');
  assertBoonSpec(deck, 'thornPendant', { kind: 'rule', key: 'thornOnHit', value: 3, maxStacks: 2 });
  assertBoonSpec(deck, 'energyCore', { kind: 'rule', key: 'refundEnergyOnBigCard', value: 1, maxStacks: 1 });
  assertBoonSpec(deck, 'emberTome', { kind: 'rule', key: 'healAfterBattlePct', value: 0.05, maxStacks: 3 });
  assertBoonSpec(deck, 'drawCharm', { kind: 'rule', key: 'extraDrawPerTurn', value: 1, maxStacks: 1 });
  assertBoonSpec(deck, 'blockMaster', { kind: 'rule', key: 'blockRetainPct', value: 0.25, maxStacks: 2 });
  assertBoonSpec(deck, 'cardSoul', { kind: 'rule', key: 'rareWeightPct', value: 0.1, maxStacks: 2 });
});

test('模板专属怪物与首领：全部写入配置并出现在对应波次', () => {
  const standard = buildFor('standard');
  assert.equal(standard.waves.length, 20);
  assert.deepEqual(bossKindsOf(standard.waves[4]), ['golem']);
  assert.deepEqual(bossKindsOf(standard.waves[9]), ['warden']);
  assert.deepEqual(bossKindsOf(standard.waves[14]), ['matriarch']);
  assert.deepEqual(bossKindsOf(standard.waves[19]), ['overlord']);
  for (const kind of ['golem', 'warden', 'matriarch', 'overlord']) assert.ok(standard.bosses[kind], `standard 首领 ${kind}`);

  const horde = buildFor('horde');
  assert.ok(horde.enemies.swarmling && horde.enemies.leaper, '千军割草应含 swarmling 与 leaper');
  assert.ok(horde.waves.some((wave) => waveHasType(wave, 'swarmling')));
  assert.ok(horde.waves.some((wave) => waveHasType(wave, 'leaper')));
  assert.deepEqual(bossKindsOf(horde.waves[7]), ['golem']);
  assert.deepEqual(bossKindsOf(horde.waves[15]), ['overlord']);

  const defense = buildFor('defense');
  for (const type of ['runner', 'shieldbearer']) {
    assert.ok(defense.enemies[type], `defense 敌人 ${type}`);
    assert.ok(defense.waves.some((wave) => waveHasType(wave, type)), `defense 波次应出现 ${type}`);
  }
  assert.deepEqual(bossKindsOf(defense.waves[4]), ['golem']);
  assert.deepEqual(bossKindsOf(defense.waves[9]), ['overlord']);

  const bounty = buildFor('bounty');
  for (const type of ['scavenger', 'hound', 'gunner']) {
    assert.ok(bounty.enemies[type], `bounty 敌人 ${type}`);
    assert.ok(bounty.waves.some((wave) => waveHasType(wave, type)), `bounty 波次应出现 ${type}`);
  }
  assert.ok(bounty.bosses.houndmaster, 'bounty 应含 houndmaster');
  assert.deepEqual(bossKindsOf(bounty.waves[2]), ['houndmaster']);

  const escort = buildFor('escort');
  assert.ok(escort.enemies.lampkiller, 'escort 应含 lampkiller');
  assert.ok(escort.waves.some((wave) => waveHasType(wave, 'lampkiller')));
  assert.ok(escort.bosses.warden, 'escort 应含 warden');
  assert.ok(escort.waves.some((wave) => bossKindsOf(wave).includes('warden')));

  const capture = buildFor('capture');
  assert.ok(capture.enemies.bannerman, 'capture 应含 bannerman');
  assert.ok(capture.waves.some((wave) => waveHasType(wave, 'bannerman')));
  assert.ok(capture.bosses.arbiter, 'capture 应含 arbiter');
  assert.ok(capture.waves.some((wave) => bossKindsOf(wave).includes('arbiter')));

  const gate = buildFor('gate');
  assert.deepEqual(bossKindsOf(gate.waves[4]), ['golem']);
  assert.deepEqual(bossKindsOf(gate.waves[9]), ['mirage']);
  assert.deepEqual(bossKindsOf(gate.waves[11]), ['overlord']);
  assert.equal(gate.waves.filter((wave) => bossKindsOf(wave).length > 0).length, 3, '命运之门仅 3 个首领波');

  const challenge = buildFor('challenge');
  assert.deepEqual(bossKindsOf(challenge.waves[3]), ['golem']);
  assert.deepEqual(bossKindsOf(challenge.waves[7]), ['warden']);

  const twin = buildFor('twinboss');
  assert.equal(twin.waves.length, 6);
  for (const [index, wave] of twin.waves.entries()) {
    assert.deepEqual(bossKindsOf(wave), TWIN_BOSS_ENCOUNTERS[index].bosses, `双王场次 ${index + 1}`);
  }

  const elite = buildFor('elitecarnival');
  assert.deepEqual(bossKindsOf(elite.waves[3]), ['mirage']);
  assert.deepEqual(bossKindsOf(elite.waves[4]), [], '第 5 波精英之王由规则组动态登场，不在静态条目中重复');
  assert.deepEqual(bossKindsOf(elite.waves[7]), ['arbiter']);
  assert.deepEqual(bossKindsOf(elite.waves[9]), ['overlord', 'eliteking']);
  for (const kind of ['eliteking', 'mirage', 'arbiter', 'overlord']) assert.ok(elite.bosses[kind], `elitecarnival 首领 ${kind}`);

  const curse = buildFor('cursetrial');
  assert.ok(curse.enemies.hexpriest, 'cursetrial 应含 hexpriest');
  assert.ok(curse.waves.every((wave) => waveHasType(wave, 'hexpriest')), '诅咒试炼每波都应出现咒痕怪');
  assert.deepEqual(bossKindsOf(curse.waves[4]), ['arbiter']);
  assert.deepEqual(bossKindsOf(curse.waves[9]), ['overlord', 'mirage']);

  const siege = buildFor('siege');
  for (const type of ['sapper', 'runner', 'shieldbearer']) {
    assert.ok(siege.enemies[type], `siege 敌人 ${type}`);
    assert.ok(siege.waves.some((wave) => waveHasType(wave, type)), `siege 波次应出现 ${type}`);
  }
  assert.deepEqual(bossKindsOf(siege.waves[3]), ['golem']);
  assert.deepEqual(bossKindsOf(siege.waves[7]), ['arbiter']);
  assert.deepEqual(bossKindsOf(siege.waves[11]), ['ramking', 'overlord']);
  for (const kind of ['ramking', 'golem', 'arbiter', 'overlord']) assert.ok(siege.bosses[kind], `siege 首领 ${kind}`);

  const gamble = buildFor('gamble');
  for (const type of ['chipImp', 'cardShark']) {
    assert.ok(gamble.enemies[type], `gamble 敌人 ${type}`);
    assert.ok(gamble.waves.some((wave) => waveHasType(wave, type)), `gamble 波次应出现 ${type}`);
  }
  assert.deepEqual(bossKindsOf(gamble.waves[4]), ['dealerking']);
  assert.deepEqual(bossKindsOf(gamble.waves[9]), ['overlord', 'dealerking']);

  const deck = buildFor('deck');
  for (const type of ['spireCultist', 'mawBeast', 'knifeThrower']) {
    assert.ok(deck.enemies[type], `deck 敌人 ${type}`);
    assert.ok(deck.waves.some((wave) => waveHasType(wave, type)), `deck 波次应出现 ${type}`);
  }
  assert.deepEqual(bossKindsOf(deck.waves[3]), ['archivist']);
  assert.deepEqual(bossKindsOf(deck.waves[7]), ['bellkeeper']);
  assert.deepEqual(bossKindsOf(deck.waves[11]), ['spirelord']);
});

test('标准模板：20 波 4 王、精英与喘息节奏、专属恩赐与事件', () => {
  const config = buildFor('standard');
  assert.equal(config.waves.length, 20);
  assert.equal(totalNormalCount(config.waves[0]), 5, '第 1 波 4 爬行者 + 1 弓手共 5 只');
  assert.equal(config.waves[0].entries.find((entry) => entry.type === 'crawler').count, 4);
  assert.equal(config.waves[0].entries.find((entry) => entry.type === 'archer').count, 1);
  assert.deepEqual(config.rules.pacing.eliteWaves, [4, 9, 14]);
  assert.equal(config.rules.pacing.bossWave, 20);
  for (const wave of [4, 9, 14]) assert.ok(isPacingEliteWave(wave, config.rules.pacing), `第 ${wave} 波为精英波`);
  assert.ok(isBreatherWave(6, config.rules.pacing), '第 6 波为喘息波');
  assert.ok(!isBreatherWave(5, config.rules.pacing));
  assert.ok(isPacingBossWave(20, config.rules.pacing));
  assert.equal(config.rules.pacing.breatherGoldMul, 1.2);
  assert.equal(config.rules.pacing.breatherBudgetMul, 0.82);
  assert.equal(config.rules.pacing.hpGrowthPerWave, 1.14);
  assert.equal(config.rules.pacing.dmgGrowthPerWave, 1.08);
  assert.equal(config.scaling.enemyHpPerWave, 0, 'pacing 开启时旧线性成长归零避免双重缩放');
  assert.equal(config.scaling.enemyDamagePerWave, 0);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.altarInterval, 4);
  assert.equal(config.rules.killStreakStep, 15);
  assert.equal(config.rules.waveEventsEnabled, true);
  assert.equal(config.rules.eliteAffixEnabled, true);
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.meta.heroRole, '余烬行者');
  assert.equal(config.meta.victoryTitle, '裂隙已封印');
  const events = config.waves.map((wave) => wave.event).filter(Boolean);
  assert.ok(events.includes('bloodmoon') && events.includes('hunt') && events.includes('swift'), '标准模板应保留波次事件');
  assert.equal(config.boons.length, 28, '基础 24 项 + 4 枚专属恩赐');
});

test('无尽回廊模板：8 波一轮、无尽轮回组全开、30 恩赐与轮换首领', () => {
  const config = buildFor('endless');
  assert.equal(config.waves.length, 8);
  assert.ok(config.waves.every((wave) => bossKindsOf(wave).length === 0), '无尽波次本身不静态放置首领');
  for (const wave of config.waves) assert.ok(wave.entries.some((entry) => !entry.type.startsWith('boss-')), '每波至少 1 个普通出怪组');
  assert.equal(config.boons.length, 30);
  assert.equal(config.rules.endlessCycle.enabled, true);
  assert.equal(config.rules.endlessCycle.hpMul, 1.22);
  assert.equal(config.rules.endlessCycle.dmgMul, 1.12);
  assert.equal(config.rules.endlessCycle.modifierStartCycle, 3);
  assert.equal(config.rules.endlessCycle.chestEnabled, true);
  assert.equal(config.rules.endlessCycle.bankEnabled, true);
  assert.equal(config.rules.endlessCycle.softCapCycle, 12);
  assert.equal(config.rules.endlessCycle.endgameEnabled, true);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 8);
  assert.equal(config.rules.lootRules.enabled, true);
  // 旧平铺字段保留叠加。
  assert.equal(config.rules.endlessExtraPerCycle, 2);
  assert.equal(config.rules.endlessElitePerCycle, 1);
  assert.equal(config.rules.endlessBossEnabled, true);
  assert.equal(config.rules.altarEnabled, true);
  assert.equal(config.rules.altarInterval, 4);
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.meta.heroName, '循回者');
  assert.equal(config.meta.heroRole, '循回者');
  for (const kind of ['golem', 'warden', 'matriarch', 'arbiter', 'mirage', 'overlord']) {
    assert.ok(config.bosses[kind], `无尽轮换首领 ${kind}`);
  }
  assert.equal(getBoon(config, 'cycleSight').effect.key, 'bossDamage');
});

test('千军割草模板：16 波、连杀规则组全开、喘息与精英群节奏', () => {
  const config = buildFor('horde');
  assert.equal(config.waves.length, 16);
  assert.equal(totalNormalCount(config.waves[0]), 10);
  assert.equal(config.waves[0].entries[0].type, 'crawler');
  assert.ok(config.waves[1].entries.some((entry) => entry.type === 'swarmling'));
  assert.ok(config.waves.some((wave) => waveHasType(wave, 'leaper')));
  assert.ok(isBreatherWave(5, config.rules.pacing), '第 5 波为喘息小潮');
  assert.equal(config.rules.pacing.breatherAfterWave, 4);
  assert.deepEqual(config.rules.pacing.eliteWaves, [4, 12]);
  assert.ok(eliteCount(config.waves[3]) >= 2, '第 4 波为精英群');
  assert.ok(eliteCount(config.waves[11]) >= 2, '第 12 波为精英群');
  assert.equal(config.rules.killRush.enabled, true);
  assert.equal(config.rules.killRush.maxStacks, 15);
  assert.deepEqual(config.rules.killRush.tierStacks, [5, 10, 15]);
  assert.equal(config.rules.killRush.waveCount, 16);
  assert.equal(config.rules.killRush.enemyCap, 90);
  assert.equal(config.rules.killRush.densityMul, 1.6);
  assert.equal(config.rules.killRush.tier15StormChance, 0.2);
  assert.equal(config.rules.killRush.tier15StormPct, 0.6);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.hpGrowthPerWave, 1, '千军割草沿用旧线性成长，pacing 成长倍率保持 1');
  assert.equal(config.rules.pacing.dmgGrowthPerWave, 1);
  assert.equal(config.scaling.enemyHpPerWave, 0.26);
  assert.equal(config.scaling.enemyDamagePerWave, 0.6);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.rules.altarInterval, 4);
  assert.equal(config.rules.eliteAffixEnabled, true);
  assert.equal(config.rules.waveEventsEnabled, true);
  const events = new Set(config.waves.map((wave) => wave.event).filter(Boolean));
  assert.ok(events.has('bloodmoon') && events.has('goldrain'), '千军割草含血月与金雨事件');
  assert.equal(config.meta.victoryTitle, '潮汐平息');
  assert.equal(config.meta.defeatTitle, '被潮水淹没');
});

test('首领连战模板：4 波 4 王、每王 2–4 护卫、连战祝福与阶段 2', () => {
  const config = buildFor('bossrush');
  assert.deepEqual(config.waves, buildBossRushWaveDefs(), 'bossrush 模板波次应直接使用 buildBossRushWaveDefs');
  assert.equal(config.waves.length, 4);
  const expectedBosses = ['golem', 'warden', 'matriarch', 'overlord'];
  for (const [index, wave] of config.waves.entries()) {
    assert.deepEqual(bossKindsOf(wave), [expectedBosses[index]], `第 ${index + 1} 波首领`);
    const guards = totalNormalCount(wave);
    assert.ok(guards >= 2 && guards <= 4, `第 ${index + 1} 波护卫应在 2–4 之间，实际 ${guards}`);
  }
  assert.equal(config.rules.bossRush.enabled, true);
  assert.equal(config.rules.bossRush.blessingEnabled, true);
  assert.equal(config.rules.bossRush.blessingChoiceCount, 3);
  assert.equal(config.rules.bossRush.phase2Enabled, true);
  assert.equal(config.rules.bossRush.phase2AtPct, 0.5);
  assert.equal(config.rules.bossRush.phase2Haste, 0.1);
  assert.equal(config.rules.bossRush.phase2Move, 0.1);
  assert.equal(config.rules.bossRush.bossRushTransitionSeconds, 1.2);
  assert.equal(config.rules.bossRush.phase2TransitionSeconds, 1.2);
  assert.equal(config.rules.bossRushHealPct, 0.3);
  assert.equal(config.rules.bossRushBlessingEnabled, true);
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.waveEventsEnabled, false);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 4);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.loot.bossLuck, 70);
  assert.equal(config.loot.bossItemCount, 8);
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.meta.victoryTitle, '四王伏诛');
  assert.equal(config.meta.defeatTitle, '挑战中止');
});

test('核心守卫与攻城塔防：定稿规则字段、D1–D10 / S1–S12 与贪心基线压力 ≤ 1.0', () => {
  const defense = buildFor('defense');
  assert.equal(defense.rules.tower.enabled, true);
  assert.equal(defense.rules.tower.path, 'spiral');
  assert.equal(defense.rules.tower.spotCount, 16);
  assert.equal(defense.rules.tower.startGold, 160);
  assert.deepEqual(defense.rules.tower.enabledKinds, ['arrow', 'rapid', 'cannon', 'frost']);
  assert.equal(defense.rules.tower.previewEnabled, true);
  assert.equal(defense.rules.tower.playerDamageScale, 0.6);
  assert.deepEqual(defense.rules.tower.upgradeCostPct, [0.8, 1.6]);
  assert.equal(defense.rules.tower.firstTowerDiscountPct, 0.5);
  assert.equal(defense.rules.tower.spotCoverageMin, 480);
  assert.equal(defense.rules.tower.clearBonusBase, 8);
  assert.equal(defense.rules.tower.clearBonusGrowth, 1);
  assert.equal(defense.rules.coreHp, 1500);
  assert.equal(defense.loot.baseGoldMin, 2);
  assert.equal(defense.loot.baseGoldMax, 4);
  assert.equal(defense.rules.pacing.enabled, true);
  assert.equal(defense.rules.pacing.enemyHpBaseMul, 5);
  assert.equal(defense.rules.pacing.hpGrowthPerWave, 1.22);
  assert.equal(defense.rules.pacing.dmgGrowthPerWave, 1.08);
  assert.equal(defense.rules.pacing.speedGrowthPerWave, 0.015);
  assert.equal(defense.rules.pacing.speedGrowthCap, 0.25);
  assert.equal(defense.rules.pacing.breatherAfterWave, 5);
  assert.ok(isBreatherWave(6, defense.rules.pacing), '第 6 波为喘息波');
  assert.deepEqual(defense.rules.pacing.eliteWaves, [4]);
  assert.equal(defense.rules.pacing.bossWave, 10);
  assert.equal(defense.rules.pacing.clearGoldBase, 0);
  assert.equal(defense.rules.pacing.clearGoldGrowth, 0);
  assert.equal(defense.rules.pacing.clearHealPct, 0);
  assert.equal(defense.rules.lootRules.enabled, true);
  assert.equal(defense.scaling.enemyHpPerWave, 0);
  assert.equal(defense.scaling.enemyDamagePerWave, 0);
  assert.equal(defense.scaling.bossHpMult, 1.2);
  assert.equal(defense.waves.length, 10);
  assert.deepEqual(defense.waves.map((wave) => wave.theme), [
    '旧路初潮', '弓影随行', '疾步突袭', '铁壁小队', '熔核压境', '风隙', '空陆并进', '重盾洪流', '战鼓雷鸣', '深渊终主',
  ]);
  assert.equal(totalNormalCount(defense.waves[0]), 10);
  assert.equal(eliteCount(defense.waves[3]), 1, 'D4 精英持盾卫 1 只');
  assert.ok(normalEntries(defense.waves[3]).some((entry) => entry.type === 'shieldbearer' && entry.elite));
  assert.equal(totalNormalCount(defense.waves[4]) + 1, 7, 'D5 crawler×6 + golem');
  assert.equal(totalNormalCount(defense.waves[9]) + 1, 9, 'D10 shieldbearer×3 + archer×5 + overlord');
  assert.equal(defense.meta.intro.includes('城邦的心脏'), true);
  assert.equal(defense.meta.victoryTitle, '核心无恙');
  assert.equal(defense.meta.defeatTitle, '核心崩毁');
  const defenseReport = simulateTowerPressure(
    defense,
    greedyPlan(defense.rules.tower, [4, 0, 10, 11, 5, 3, 1, 2, 6, 9, 14, 12, 7, 8, 13, 15],
      ['arrow', 'arrow', 'rapid', 'cannon', 'frost', 'arrow', 'arrow', 'poison', 'arrow', 'cannon', 'rapid', 'thunder', 'arrow', 'cannon', 'frost', 'rapid'], 10),
    { waves: 10 },
  );
  assert.equal(defenseReport.clearedAll, true, '核心守卫贪心基线应可通关');
  assert.equal(defenseReport.waves.length, 10);
  assert.equal(defenseReport.coreHp, defenseReport.coreMaxHp, '核心守卫贪心基线不应漏怪');
  assert.ok(defenseReport.towers >= 16);
  assert.ok(defenseReport.waves.every((wave) => wave.cleared && wave.leaked === 0));
  assert.ok(defenseReport.waves[9].pressure <= 1.0, `核心守卫终局压力 ${defenseReport.waves[9].pressure} ≤ 1.0`);
  assertFinite(defenseReport);

  const siege = buildFor('siege');
  assert.equal(siege.rules.tower.enabled, true);
  assert.equal(siege.rules.tower.path, 'fortress');
  assert.equal(siege.rules.tower.spotCount, 16);
  assert.equal(siege.rules.tower.startGold, 200);
  assert.deepEqual(siege.rules.tower.enabledKinds, ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder']);
  assert.equal(siege.rules.tower.maxLevel, 3);
  assert.equal(siege.rules.tower.playerDamageScale, 0.5);
  assert.deepEqual(siege.rules.tower.upgradeCostPct, [0.8, 1.6]);
  assert.equal(siege.rules.tower.firstTowerDiscountPct, 0.5);
  assert.equal(siege.rules.tower.clearBonusBase, 10);
  assert.equal(siege.rules.tower.clearBonusGrowth, 2);
  assert.equal(siege.rules.siege.enabled, true);
  assert.equal(siege.rules.siege.towerHp, 300);
  assert.equal(siege.rules.siege.rebuildCostPct, 0.5);
  assert.equal(siege.rules.siege.bossTowerDps, 18);
  assert.equal(siege.rules.siege.bossTriggerRadius, 90);
  assert.equal(siege.rules.siege.sapperTowerDamagePct, 0.4);
  assert.equal(siege.rules.siege.waves, 12);
  assert.equal(siege.rules.siege.dualBossFinaleEnabled, true);
  assert.equal(siege.rules.coreHp, 1800);
  assert.equal(siege.rules.combatStyle, 'bow');
  assert.equal(siege.rules.obstacleCount, 2);
  assert.equal(siege.loot.baseGoldMin, 2);
  assert.equal(siege.loot.baseGoldMax, 4);
  assert.equal(siege.rules.pacing.enemyHpBaseMul, 4.2);
  assert.equal(siege.rules.pacing.hpGrowthPerWave, 1.22);
  assert.equal(siege.rules.pacing.dmgGrowthPerWave, 1.08);
  assert.equal(siege.rules.pacing.breatherAfterWave, 5);
  assert.ok(isBreatherWave(6, siege.rules.pacing), '第 6 波为喘息波');
  assert.deepEqual(siege.rules.pacing.eliteWaves, []);
  assert.equal(siege.rules.pacing.bossWave, 12);
  assert.equal(siege.rules.lootRules.enabled, true);
  assert.equal(siege.scaling.bossHpMult, 2.0);
  assert.equal(siege.waves.length, 12);
  assert.equal(totalNormalCount(siege.waves[0]), 16);
  assert.equal(totalNormalCount(siege.waves[4]), 18, 'S5 sapper×5 + runner×13');
  assert.deepEqual(bossKindsOf(siege.waves[11]), ['ramking', 'overlord']);
  assert.equal(totalNormalCount(siege.waves[11]) + 2, 6, 'S12 sapper×4 + 2 王');
  const siegeReport = simulateTowerPressure(
    siege,
    greedyPlan(siege.rules.tower, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      ['arrow', 'arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder', 'arrow', 'cannon', 'poison', 'thunder', 'frost', 'arrow', 'cannon', 'rapid', 'thunder'], 12),
    { waves: 12 },
  );
  assert.equal(siegeReport.clearedAll, true, '攻城塔防贪心基线应可通关');
  assert.equal(siegeReport.waves.length, 12);
  assert.equal(siegeReport.trackLength, 4336);
  assert.equal(siegeReport.coreHp, siegeReport.coreMaxHp, '攻城塔防贪心基线不应漏怪');
  assert.ok(siegeReport.towers >= 16);
  assert.ok(Math.max(...siegeReport.waves.map((wave) => wave.pressure)) <= 1.0, '攻城塔防最大压力 ≤ 1.0');
  assertFinite(siegeReport);
  assert.equal(siege.meta.victoryTitle, '围城告捷');
  assert.equal(siege.meta.defeatTitle, '城防陷落');
});

test('绝境求生模板：90 秒时间轴、三档补给、精英潮与弹幕开关', () => {
  const config = buildFor('survival');
  assert.equal(config.rules.mode, 'survival');
  assert.equal(config.rules.survivalSeconds, 90);
  assert.equal(config.rules.survivalInterval, 0.78);
  assert.equal(config.rules.survivalBatch, 5);
  assert.equal(config.rules.survivalEnemyCap, 60);
  assert.equal(config.rules.survivalSupplyEnabled, true);
  assert.equal(config.rules.survivalEliteSurgeEnabled, true);
  assert.equal(config.rules.survivalBarrageEnabled, true);
  assert.equal(config.rules.combatStyle, 'bow');
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.waveEventsEnabled, false);
  assert.equal(config.rules.eliteAffixEnabled, true);
  assert.equal(config.rules.survivalTimeline.enabled, true);
  assert.deepEqual(config.rules.survivalTimeline.supplyAtPct, [0.28, 0.5, 0.72]);
  assert.equal(config.rules.survivalTimeline.supplyChoiceCount, 3);
  assert.equal(config.rules.survivalTimeline.eliteSurgeAtPct, 0.4);
  assert.equal(config.rules.survivalTimeline.eliteSurgeCount, 3);
  assert.equal(config.rules.survivalTimeline.barrageStartPct, 0.55);
  assert.equal(config.rules.survivalTimeline.barrageInterval, 2.6);
  assert.equal(config.rules.survivalTimeline.barrageCount, 16);
  assert.equal(config.rules.survivalTimeline.barrageGapDeg, 50);
  assert.equal(config.rules.survivalTimeline.barrageBulletDamage, 24);
  assert.equal(config.rules.survivalTimeline.barrageBulletCap, 36);
  assert.equal(config.rules.survivalTimeline.barrageStopRangedSpawn, 2);
  assert.equal(config.rules.survivalTimeline.contactCap, 8);
  assert.equal(config.rules.survivalTimeline.supplyHealPct, 0.12);
  assert.equal(config.scaling.enemyHpPerWave, 0.4);
  assert.equal(config.scaling.enemyDamagePerWave, 1.8);
  assert.equal(config.rules.survivalTimeline.clearOnTimer, true);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.waves.length, 4);
  assert.ok(config.waves.every((wave) => bossKindsOf(wave).length === 0), '生存模式无首领波');
  assert.equal(config.meta.victoryTitle, '撑过永夜');
  assert.equal(config.meta.defeatTitle, '永夜吞没');
  assert.equal(config.meta.intro.includes('倒计时从 90 开始'), true);
});

test('悬赏猎人模板：搜打撤规则组、3 次撤离、5 搜刮点与 8+2 背包', () => {
  const config = buildFor('bounty');
  assert.equal(config.rules.mode, 'bounty');
  assert.equal(config.rules.extraction.enabled, true);
  assert.equal(config.rules.extraction.raidsToWin, 3);
  assert.equal(config.rules.extraction.lootPoints, 5);
  assert.equal(config.rules.extraction.campEnabled, true);
  assert.equal(config.rules.extraction.bagCap, 8);
  assert.equal(config.rules.extraction.safeSlots, 2);
  assert.equal(config.rules.extraction.raidSeconds, 210);
  assert.deepEqual(config.rules.extraction.channelTiers, [0.8, 1.6, 2.6]);
  assert.equal(config.rules.extraction.deathDropPct, 0.7);
  assert.equal(config.rules.extraction.deathGoldLossPct, 0.2);
  assert.equal(config.rules.extraction.insureCost, 40);
  assert.equal(config.rules.extraction.insureReturnPct, 0.5);
  assert.equal(config.rules.extraction.houndmasterAt, 0.6);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.combatStyle, 'bow');
  assert.equal(config.rules.pacing.enabled, false, '悬赏猎人不启用 pacing 规则组');
  assert.equal(config.waves.length, 3);
  assert.equal(config.waves.some((wave) => bossKindsOf(wave).includes('houndmaster')), true);
  assert.equal(config.meta.heroRole, '悬赏猎人');
  assert.equal(config.meta.victoryTitle, '满载而归');
  assert.equal(config.meta.defeatTitle, '葬身废墟');
  assert.equal(config.meta.intro.includes('猎人的规矩'), true);
});

test('灵火护送与据点争夺模板：定稿平铺字段与规则组默认值', () => {
  const escort = buildFor('escort');
  assert.equal(escort.rules.mode, 'escort');
  assert.equal(escort.rules.escortDuration, 90);
  assert.equal(escort.rules.escortFlameHp, 1000);
  assert.equal(escort.rules.escortSpawnInterval, 1.4);
  assert.equal(escort.rules.escortSpawnBatch, 3);
  assert.equal(escort.rules.combatStyle, 'bow');
  assert.equal(escort.rules.altarEnabled, false);
  assert.equal(escort.rules.waveEventsEnabled, false);
  assert.equal(escort.rules.eliteAffixEnabled, true);
  assert.equal(escort.rules.escortPush.enabled, true);
  assert.equal(escort.rules.escortPush.segments, 3);
  assert.equal(escort.rules.escortPush.checkpoints, 2);
  assert.equal(escort.rules.escortPush.pushRadius, 160);
  assert.equal(escort.rules.escortPush.contestRadius, 120);
  assert.equal(escort.rules.escortPush.rollbackDelay, 3);
  assert.equal(escort.rules.escortPush.rollbackRate, 0.25);
  assert.equal(escort.rules.escortPush.checkpointElites, 2);
  assert.equal(escort.rules.escortPush.bossKind, 'warden');
  assert.equal(escort.rules.escortPush.bossAtSegment, 3);
  assert.equal(escort.rules.escortPush.overtimeEnabled, true);
  assert.equal(escort.rules.lootRules.enabled, true);
  assert.equal(escort.waves.length, 4);
  assert.ok(escort.waves.some((wave) => waveHasType(wave, 'lampkiller')));
  assert.ok(escort.waves.some((wave) => bossKindsOf(wave).includes('warden')));
  assert.equal(escort.meta.heroRole, '引火者');
  assert.equal(escort.meta.victoryTitle, '灵火抵岸');
  assert.equal(escort.meta.defeatTitle, '灯火熄灭');

  const capture = buildFor('capture');
  assert.equal(capture.rules.mode, 'capture');
  assert.equal(capture.rules.captureZones, 2);
  assert.equal(capture.rules.captureSeconds, 12);
  assert.equal(capture.rules.captureRadius, 118);
  assert.equal(capture.rules.captureTimeLimit, 150);
  assert.equal(capture.rules.captureSpawnInterval, 1.6);
  assert.equal(capture.rules.combatStyle, 'shadow');
  assert.equal(capture.rules.altarEnabled, false);
  assert.equal(capture.rules.waveEventsEnabled, false);
  assert.equal(capture.rules.eliteAffixEnabled, true);
  assert.equal(capture.rules.captureScore.enabled, true);
  assert.equal(capture.rules.captureScore.targetScore, 60);
  assert.equal(capture.rules.captureScore.doubleZoneBonus, 1.5);
  assert.equal(capture.rules.captureScore.zoneBuffPct, 0.1);
  assert.equal(capture.rules.captureScore.bossKind, 'arbiter');
  assert.equal(capture.rules.captureScore.bossAtCaptures, 2);
  assert.equal(capture.rules.captureScore.overtimeEnabled, true);
  assert.equal(capture.rules.captureScore.bannermanReversePerSec, 0.25);
  assert.equal(capture.rules.lootRules.enabled, true);
  assert.equal(capture.waves.length, 4);
  assert.ok(capture.waves.some((wave) => waveHasType(wave, 'bannerman')));
  assert.ok(capture.waves.some((wave) => bossKindsOf(wave).includes('arbiter')));
  assert.equal(capture.meta.heroRole, '影刃');
  assert.equal(capture.meta.victoryTitle, '阵眼尽夺');
  assert.equal(capture.meta.defeatTitle, '阵眼失守');
});

test('命运之门模板：12 波、选门规则组默认、2 枚专属 + 10 枚共鸣', () => {
  const config = buildFor('gate');
  assert.equal(config.rules.mode, 'gate');
  assert.equal(config.waves.length, 12);
  assert.equal(config.rules.gateChoices, 3);
  assert.equal(config.rules.gateCurseEnabled, true);
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.waveEventsEnabled, true);
  assert.equal(config.rules.gateDraft.enabled, true);
  assert.deepEqual(config.rules.gateDraft.rarityTier1, [70, 26, 4]);
  assert.deepEqual(config.rules.gateDraft.rarityTier2, [55, 35, 10]);
  assert.deepEqual(config.rules.gateDraft.rarityTier3, [40, 40, 20]);
  assert.equal(config.rules.gateDraft.rarityTier2StartWave, 5);
  assert.equal(config.rules.gateDraft.rarityTier3StartWave, 10);
  assert.equal(config.rules.gateDraft.skipEnabled, true);
  assert.equal(config.rules.gateDraft.skipGoldBase, 15);
  assert.equal(config.rules.gateDraft.skipGoldPerWave, 4);
  assert.equal(config.rules.gateDraft.skipHealPct, 0.04);
  assert.equal(config.rules.gateDraft.refreshEnabled, true);
  assert.equal(config.rules.gateDraft.refreshBaseCost, 10);
  assert.equal(config.rules.gateDraft.refreshStepCost, 6);
  assert.equal(config.rules.gateDraft.banishCount, 2);
  assert.equal(config.rules.gateDraft.resonanceEnabled, true);
  assert.equal(config.rules.gateDraft.guaranteeBoonWithin, 3);
  assert.equal(config.rules.gateDraft.noDuplicateTypes, true);
  assert.equal(config.rules.gateDraft.curseGateChance, 0.3);
  assert.equal(config.rules.gateDraft.epicAfterBoss, true);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 12);
  assert.deepEqual(config.rules.pacing.eliteWaves, []);
  assert.equal(config.rules.pacing.breatherEnabled, false);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.boons.length, 26, '基础 24 + 2 枚专属；10 枚共鸣由引擎全局列表提供，不重复写入配置');
  // 10 枚共鸣由引擎固定列表提供：专属、单层、requires 两项，且前置都能在本配置中找到；集齐前置时自动激活且不重复计入。
  assert.equal(RESONANCE_BOONS.length, 10);
  const gateBoonIds = new Set(config.boons.map((boon) => boon.id));
  for (const boon of RESONANCE_BOONS) {
    assert.equal(boon.exclusive, true);
    assert.equal(boon.maxStacks, 1);
    assert.equal(boon.requires.length, 2);
    assert.ok(gateBoonIds.has(boon.requires[0]), `共鸣 ${boon.id} 前置 ${boon.requires[0]} 应在配置中`);
    assert.ok(gateBoonIds.has(boon.requires[1]), `共鸣 ${boon.id} 前置 ${boon.requires[1]} 应在配置中`);
  }
  const resonanceIds = RESONANCE_BOONS.map((boon) => boon.id);
  // 共鸣不进入随机池：即使允许专属编号也不会出现在三选一结果中。
  const drawn = drawBoons(createRng(11), config, {}, 60, [...EXPECTED_EXCLUSIVE_IDS.gate.map((id) => id.toLowerCase()), ...resonanceIds]);
  assert.equal(drawn.filter((boon) => resonanceIds.includes(boon.id)).length, 0);
  // 集齐前置后自动激活一次；配置中不重复写入共鸣定义，避免抵消重复叠加。
  const activated = collectActiveBoons(RESONANCE_BOONS, { rage: 1, swift: 1, rime: 1, bulwark: 1 });
  assert.deepEqual(activated.filter((entry) => entry.auto).map((entry) => entry.boon.id).sort(), ['resonanceBlaze', 'resonanceEmberFrost', 'resonanceIceHeart']);
  assert.equal(config.boons.some((boon) => Array.isArray(boon.requires)), false, '共鸣不带入 config.boons');
  assert.deepEqual(bossKindsOf(config.waves[4]), ['golem']);
  assert.deepEqual(bossKindsOf(config.waves[9]), ['mirage']);
  assert.deepEqual(bossKindsOf(config.waves[11]), ['overlord']);
  assert.equal(config.waves[8].event, 'hunt');
  assert.equal(config.waves[2].event, 'goldrain');
  assert.equal(config.waves[11].event, 'bloodmoon');
  assert.equal(config.meta.overline, '万门回廊 · 命运抉择');
  assert.equal(config.meta.heroRole, '推门者');
  assert.equal(config.meta.victoryTitle, '门后黎明');
  assert.equal(config.meta.defeatTitle, '困于门廊');
});

test('沙漏试炼模板：210 秒、两条词缀、8 波与四项评分默认值', () => {
  const config = buildFor('challenge');
  assert.equal(config.rules.mode, 'challenge');
  assert.equal(config.rules.challengeSeconds, 210);
  assert.deepEqual(config.rules.challengeModifierIds, ['frenzy', 'elite_invasion']);
  assert.equal(config.rules.combatStyle, 'storm');
  assert.equal(config.rules.obstacleCount, 2);
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.waveEventsEnabled, false);
  assert.equal(config.rules.challengeScore.enabled, true);
  assert.equal(config.rules.challengeScore.mode, 'composite');
  assert.equal(config.rules.challengeScore.weightTime, 40);
  assert.equal(config.rules.challengeScore.weightSurvival, 25);
  assert.equal(config.rules.challengeScore.weightCombo, 20);
  assert.equal(config.rules.challengeScore.weightNoHit, 15);
  assert.equal(config.rules.challengeScore.rankS, 90);
  assert.equal(config.rules.challengeScore.rankA, 75);
  assert.equal(config.rules.challengeScore.rankSMinCategories, 3);
  assert.equal(config.rules.challengeScore.rankSMinCategoryPct, 0.8);
  assert.equal(config.rules.challengeScore.dailyEnabled, true);
  assert.equal(config.rules.challengeScore.dailyModifierCount, 3);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 8);
  assert.deepEqual(config.rules.pacing.eliteWaves, []);
  assert.equal(config.rules.pacing.breatherEnabled, false);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.scaling.enemyDamagePerWave, 0);
  assert.equal(config.waves.length, 8);
  assert.equal(totalNormalCount(config.waves[0]), 6, '第 1 波 4 crawler + 2 archer');
  assert.equal(config.waves[0].entries.find((entry) => entry.type === 'crawler').count, 4);
  assert.equal(config.waves[0].entries.find((entry) => entry.type === 'archer').count, 2);
  assert.deepEqual(bossKindsOf(config.waves[3]), ['golem']);
  assert.deepEqual(bossKindsOf(config.waves[7]), ['warden']);
  assert.equal(config.meta.overline, '沙漏试炼 · 限时挑战');
  assert.equal(config.meta.heroRole, '试炼者');
  assert.equal(config.meta.victoryTitle, '挑战达成');
  assert.equal(config.meta.defeatTitle, '挑战失败');
});

test('双王轮影模板：六场同场双王、令牌与继承配置全默认、无 pacing', () => {
  const config = buildFor('twinboss');
  assert.equal(config.rules.mode, 'bossrush');
  assert.equal(config.rules.twinBoss.enabled, true);
  assert.equal(config.rules.twinBoss.tokenInterval, 3.5);
  assert.equal(config.rules.twinBoss.tokenWarnTime, 0.5);
  assert.equal(config.rules.twinBoss.maxSeparation, 620);
  assert.equal(config.rules.twinBoss.partnerHpMul, 0.6);
  assert.equal(config.rules.twinBoss.partnerDmgMul, 0.75);
  assert.equal(config.rules.twinBoss.partnerGimmickEnabled, true);
  assert.equal(config.rules.twinBoss.partnerGimmickWindup, 0.7);
  assert.equal(config.rules.twinBoss.enrageHealPct, 0.3);
  assert.equal(config.rules.twinBoss.enrageHaste, 0.15);
  assert.equal(config.rules.twinBoss.inheritMove, true);
  assert.equal(config.rules.twinBoss.encounters, 6);
  assert.equal(config.rules.bossRush.enabled, true);
  assert.equal(config.rules.bossRush.blessingChoiceCount, 3);
  assert.equal(config.rules.bossRush.phase2Enabled, true);
  assert.equal(config.rules.bossRush.phase2AtPct, 0.5);
  assert.equal(config.rules.bossRush.phase2Haste, 0.1);
  assert.equal(config.rules.bossRush.phase2Move, 0.1);
  assert.equal(config.rules.bossRushHealPct, 0.25);
  assert.equal(config.rules.pacing.enabled, false, '双王轮影按定稿不启用 pacing');
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.waveEventsEnabled, false);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.combatStyle, 'frost');
  assert.equal(config.waves.length, 6);
  for (const [index, wave] of config.waves.entries()) {
    assert.equal(bossKindsOf(wave).length, 2, `第 ${index + 1} 场应含两位首领`);
    assert.equal(totalNormalCount(wave), 0, '护卫由双王遭遇表按场次生成，不写进静态波次');
  }
  assert.equal(config.meta.overline, '双王轮影 · 连战试炼');
  assert.equal(config.meta.heroRole, '弑王挑战者');
  assert.equal(config.meta.victoryTitle, '双王尽覆');
  assert.equal(config.meta.defeatTitle, '止步车轮');
  assert.equal(config.meta.subtitle.includes('共用一枚进攻令牌'), true);
  assert.equal(config.meta.intro.includes('共用一枚进攻令牌'), true);
});

test('精英狂欢模板：10 波精英梯度、第 5 波精英之王、第 10 波同场简版', () => {
  const config = buildFor('elitecarnival');
  assert.equal(config.rules.mode, 'standard');
  assert.equal(config.rules.eliteCarnival.enabled, true);
  assert.equal(config.rules.eliteCarnival.affixMaxCount, 3);
  assert.equal(config.rules.eliteCarnival.minWaveFor3, 5);
  assert.equal(config.rules.eliteCarnival.offenseMax, 2);
  assert.equal(config.rules.eliteCarnival.defenseMax, 1);
  assert.equal(config.rules.eliteCarnival.controlMax, 1);
  assert.equal(config.rules.eliteCarnival.luckPerAffix, 10);
  assert.equal(config.rules.eliteCarnival.goldPerAffixPct, 0.15);
  assert.equal(config.rules.eliteCarnival.xpPerAffixPct, 0.2);
  assert.equal(config.rules.eliteCarnival.frostRingEnabled, true);
  assert.equal(config.rules.eliteCarnival.mortarEnabled, true);
  assert.equal(config.rules.eliteCarnival.regenEnabled, true);
  assert.equal(config.rules.eliteCarnival.slayerEnabled, true);
  assert.equal(config.rules.eliteCarnival.slayerHealPct, 0.12);
  assert.equal(config.rules.eliteCarnival.slayerChainWindow, 6);
  assert.equal(config.rules.eliteCarnival.slayerShockwavePct, 0.3);
  assert.equal(config.rules.eliteCarnival.slayerDropBonus, 1);
  assert.equal(config.rules.eliteCarnival.kingEnabled, true);
  assert.equal(config.rules.eliteCarnival.kingWave, 5);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 10);
  assert.deepEqual(config.rules.pacing.eliteWaves, []);
  assert.equal(config.rules.pacing.breatherAfterWave, 5);
  assert.equal(config.rules.pacing.breatherGoldMul, 1.2);
  assert.ok(isBreatherWave(6, config.rules.pacing), '第 6 波为喘息精英波');
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.twinBoss.enabled, true);
  assert.equal(config.rules.twinBoss.tokenInterval, 4);
  assert.equal(config.rules.twinBoss.inheritMove, false);
  assert.equal(config.rules.twinBoss.enrageHealPct, 0);
  assert.equal(config.rules.twinBoss.encounters, 1);
  assert.equal(config.rules.twinBoss.maxSeparation, 620);
  assert.equal(config.rules.altarEnabled, true);
  assert.equal(config.rules.altarInterval, 3);
  assert.equal(config.rules.eliteAffixEnabled, true);
  assert.equal(config.rules.legendaryAffixEnabled, true);
  assert.equal(config.rules.waveEventsEnabled, true);
  assert.equal(config.rules.combatStyle, 'storm');
  assert.equal(config.loot.eliteItemChance, 1);
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.scaling.enemyDamagePerWave, 0);
  assert.equal(config.waves.length, 10);
  assert.deepEqual(config.waves.map((wave) => eliteCount(wave)), [1, 1, 2, 2, 5, 2, 3, 3, 3, 3]);
  assert.deepEqual(bossKindsOf(config.waves[3]), ['mirage']);
  assert.deepEqual(bossKindsOf(config.waves[7]), ['arbiter']);
  assert.deepEqual(bossKindsOf(config.waves[9]), ['overlord', 'eliteking']);
  assert.equal(config.meta.overline, '精英狂潮 · 词缀盛宴');
  assert.equal(config.meta.heroRole, '狂潮猎手');
  assert.equal(config.meta.victoryTitle, '狂潮落幕');
  assert.equal(config.meta.defeatTitle, '被狂潮吞没');
});

test('诅咒试炼模板：全波次天象事件、试炼祭坛替代祭坛、第 10 波同场简版', () => {
  const config = buildFor('cursetrial');
  assert.equal(config.rules.mode, 'standard');
  assert.equal(config.rules.curseTrial.enabled, true);
  assert.equal(config.rules.curseTrial.choiceInterval, 2);
  assert.equal(config.rules.curseTrial.choices, 3);
  assert.equal(config.rules.curseTrial.skipHealPct, 0.2);
  assert.equal(config.rules.curseTrial.rewardPerLevel, 0.2);
  assert.equal(config.rules.curseTrial.luckPerLevel, 5);
  assert.equal(config.rules.curseTrial.multMin, 0.5);
  assert.equal(config.rules.curseTrial.multMax, 3);
  assert.deepEqual(config.rules.curseTrial.milestones, [5, 10, 15]);
  assert.equal(config.rules.curseTrial.poolIds.length, 8);
  assert.equal(config.rules.curseTrial.firstCurseId, 'bloodmoon');
  assert.equal(config.rules.curseTrial.bossAffixAtTrialLevel, 7);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 10);
  assert.deepEqual(config.rules.pacing.eliteWaves, []);
  assert.equal(config.rules.pacing.breatherEnabled, false);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.twinBoss.enabled, true);
  assert.equal(config.rules.twinBoss.tokenInterval, 4);
  assert.equal(config.rules.twinBoss.inheritMove, false);
  assert.equal(config.rules.twinBoss.enrageHealPct, 0);
  assert.equal(config.rules.twinBoss.encounters, 1);
  assert.equal(config.rules.altarEnabled, false);
  assert.equal(config.rules.altarInterval, 2);
  assert.equal(config.rules.eliteAffixEnabled, true);
  assert.equal(config.rules.legendaryAffixEnabled, true);
  assert.equal(config.rules.waveEventsEnabled, true);
  assert.equal(config.rules.combatStyle, 'shadow');
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.scaling.enemyDamagePerWave, 0);
  assert.equal(config.waves.length, 10);
  assert.ok(config.waves.every((wave) => Boolean(wave.event)), '每波都必须带天象事件');
  assert.deepEqual(config.waves.map((wave) => wave.event), [
    'bloodmoon', 'goldrain', 'hunt', 'swift', 'bloodmoon', 'bloodmoon', 'goldrain', 'hunt', 'swift', 'hunt',
  ]);
  assert.equal(config.waves.filter((wave) => eliteCount(wave) >= 2).length >= 3, true, '精英波次至少 3 波含双精英');
  assert.equal(eliteCount(config.waves[6]) >= 2, true, '第 7 波为双精英');
  assert.deepEqual(bossKindsOf(config.waves[4]), ['arbiter']);
  assert.deepEqual(bossKindsOf(config.waves[9]), ['overlord', 'mirage']);
  assert.equal(config.meta.overline, '血月诅咒 · 极限试炼');
  assert.equal(config.meta.heroRole, '负咒者');
  assert.equal(config.meta.victoryTitle, '诅咒终结');
  assert.equal(config.meta.defeatTitle, '坠入诅咒');
});

test('命运赌坊模板：gamble 模式全默认、10 波终局同场、34 恩赐（6 专属 + 4 圣遗物）与专属规则兼容', () => {
  const config = buildFor('gamble');
  assert.equal(config.rules.mode, 'gamble');
  assert.equal(config.rules.gamble.enabled, true);
  assert.equal(config.rules.gamble.tableInterval, 1);
  assert.deepEqual(config.rules.gamble.betSteps, [0.1, 0.25, 0.5]);
  assert.equal(config.rules.gamble.betMin, 10);
  assert.equal(config.rules.gamble.betMax, 200);
  assert.equal(config.rules.gamble.dealerStandsOn, 17);
  assert.equal(config.rules.gamble.blackjackPayout, 3);
  assert.equal(config.rules.gamble.winPayout, 2);
  assert.equal(config.rules.gamble.pushRefund, 1);
  assert.equal(config.rules.gamble.doubleDownEnabled, true);
  assert.equal(config.rules.gamble.slotEveryKills, 8);
  assert.equal(config.rules.gamble.skullMultPenalty, 0.3);
  assert.equal(config.rules.gamble.multStart, 1);
  assert.equal(config.rules.gamble.multMax, 5);
  assert.equal(config.rules.gamble.bankruptProtection, true);
  assert.equal(config.rules.gamble.bankruptGold, 30);
  assert.equal(config.rules.gamble.bankruptStreak, 2);
  assert.equal(config.rules.gamble.teachingHandEnabled, true);
  assert.equal(config.rules.pacing.enabled, true);
  assert.equal(config.rules.pacing.bossWave, 10);
  assert.equal(config.rules.pacing.breatherAfterWave, 5);
  assert.ok(isBreatherWave(6, config.rules.pacing), '第 6 波为喘息波');
  assert.equal(config.rules.pacing.breatherGoldMul, 1.25);
  assert.deepEqual(config.rules.pacing.eliteWaves, []);
  assert.equal(config.rules.lootRules.enabled, true);
  assert.equal(config.rules.twinBoss.enabled, true);
  assert.equal(config.rules.twinBoss.tokenInterval, 4);
  assert.equal(config.rules.twinBoss.inheritMove, false);
  assert.equal(config.rules.twinBoss.enrageHealPct, 0);
  assert.equal(config.rules.twinBoss.encounters, 1);
  assert.equal(isRuleGroupActive(config.rules, 'twinBoss'), true, 'gamble 模式下 twinBoss 规则组应生效');
  assert.equal(isRuleGroupActive(config.rules, 'pacing'), true, 'gamble 模式下 pacing 规则组应生效');
  assert.equal(config.scaling.enemyHpPerWave, 0);
  assert.equal(config.scaling.enemyDamagePerWave, 0);
  assert.equal(config.scaling.bossHpMult, 0.8);
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.waves.length, 10);
  assert.deepEqual(bossKindsOf(config.waves[4]), ['dealerking']);
  assert.deepEqual(bossKindsOf(config.waves[9]), ['overlord', 'dealerking']);
  assert.equal(config.waves.filter((wave) => waveHasType(wave, 'chipImp')).length >= 8, true);
  assert.equal(config.waves.filter((wave) => waveHasType(wave, 'cardShark')).length >= 8, true);
  assert.equal(config.boons.length, 34, '基础 24 项 + 6 枚赌坊专属恩赐 + 4 枚赌坊圣遗物');
  assert.equal(config.meta.overline, '命运赌坊 · 筹码与倍率');
  assert.equal(config.meta.heroRole, '赌徒');
  assert.equal(config.meta.victoryTitle, '满盘皆赢');
  assert.equal(config.meta.defeatTitle, '血本无归');
  assert.equal(config.meta.intro.includes('没有招牌的赌坊'), true);
});

test('尖塔牌组模板：deck 模式全默认、12 层 3 首领与 24 张卡池、10 枚专属圣遗物', () => {
  const config = buildFor('deck');
  assert.equal(config.rules.mode, 'deck');
  assert.equal(config.rules.deck.enabled, true);
  assert.equal(config.rules.deck.handSize, 5);
  assert.equal(config.rules.deck.energy, 3);
  assert.equal(config.rules.deck.drawPerTurn, 5);
  assert.equal(config.rules.deck.startingDeckSize, 10);
  assert.deepEqual(config.rules.deck.rarityWeights, [60, 37, 3]);
  assert.deepEqual(config.rules.deck.eliteRarityWeights, [50, 40, 10]);
  assert.equal(config.rules.deck.bossRarityPolicy, 'epic');
  assert.equal(config.rules.deck.rarePityThreshold, 2);
  assert.equal(config.rules.deck.rarePityStep, 0.05);
  assert.equal(config.rules.deck.rarePityMax, 0.4);
  assert.equal(config.rules.deck.campRestPct, 0.3);
  assert.equal(config.rules.deck.campUpgradePct, 0.4);
  assert.equal(config.rules.deck.goldPerFloor, 12);
  assert.equal(config.rules.deck.skipRewardGoldBase, 10);
  assert.equal(config.rules.deck.skipRewardGoldPerFloor, 3);
  assert.equal(config.rules.deck.floors, 12);
  assert.deepEqual(config.rules.deck.eliteFloors, [4, 8]);
  assert.deepEqual(config.rules.deck.campFloors, [5, 9, 11]);
  assert.equal(config.rules.deck.bossFloor, 12);
  assert.deepEqual(config.rules.deck.bossPool, ['archivist', 'bellkeeper', 'spirelord']);
  assert.equal(config.rules.deck.ascension, 0);
  assert.equal(config.rules.deck.ascensionMax, 20);
  assert.equal(config.rules.lootRules.enabled, false, '牌组模板不启用 lootRules');
  assert.equal(config.rules.pacing.enabled, false, '牌组模板不启用 pacing');
  assert.equal(config.rules.combatStyle, 'storm');
  assert.ok(config.deck && Array.isArray(config.deck.cards), 'config.deck 应包含卡池');
  assert.equal(config.deck.cards.length, 24, '默认卡池 24 张');
  const startingTotal = config.deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
  assert.equal(startingTotal, 10, '起始牌组 10 张');
  assert.equal(config.waves.length, 12);
  assert.deepEqual(bossKindsOf(config.waves[3]), ['archivist']);
  assert.deepEqual(bossKindsOf(config.waves[7]), ['bellkeeper']);
  assert.deepEqual(bossKindsOf(config.waves[11]), ['spirelord']);
  assert.equal(config.boons.length, 34, '基础 24 项 + 10 枚牌组专属圣遗物');
  assert.equal(config.meta.overline, '尖塔牌组 · 攀登试炼');
  assert.equal(config.meta.heroRole, '攀登者');
  assert.equal(config.meta.victoryTitle, '塔顶风光');
  assert.equal(config.meta.defeatTitle, '坠落塔底');
  assert.equal(config.meta.intro.includes('尖塔是从余烬裂隙里长出来的'), true);
});

test('空白模板：全部 18 个规则组默认关闭、最小 3 波骨架与可选玩法', () => {
  const config = buildFor('blank');
  for (const group of RULE_GROUP_IDS) {
    assert.equal(config.rules[group].enabled, false, `blank 的 ${group} 组应关闭`);
  }
  assert.equal(config.waves.length, 3);
  assert.equal(config.boons.length, 24);
  assert.equal(config.meta.templateId, 'blank');
  assert.equal(config.meta.templateVersion, 1);
  assert.equal(defaultTitleForTemplate('blank'), '自定义新作');
  assert.equal(getGameTemplate('blank').name, '空白项目');
  for (const mode of ['standard', 'defense', 'bounty', 'bossrush']) {
    const custom = buildGameFromTemplate('blank', { id: `blank-${mode}`, title: '自定义新作', mode });
    assert.equal(custom.rules.mode, mode);
    for (const group of RULE_GROUP_IDS) assert.equal(custom.rules[group].enabled, false, `blank(${mode}) 的 ${group} 组应关闭`);
    const errors = validateGameConfig(custom).filter((issue) => issue.severity === 'error');
    assert.deepEqual(errors, [], `blank(${mode}) 应校验 0 错误`);
  }
  assert.equal(getGameTemplate('missing-template').id, 'standard', '未知模板回退标准模板');
  assert.equal(defaultTitleForTemplate('standard'), '余烬远征');
});

test('18 个内置示例：元数据、模板绑定、主题流派与配置校验全部一致', () => {
  assert.equal(BUILTIN_EXAMPLES.length, 18);
  assert.deepEqual(BUILTIN_EXAMPLES.map((item) => item.id).sort(), Object.keys(EXAMPLE_META).sort());
  for (const key of ['id', 'title', 'glyph']) {
    const values = BUILTIN_EXAMPLES.map((item) => item[key]);
    assert.equal(new Set(values).size, values.length, `示例字段 ${key} 应唯一`);
  }
  for (const example of BUILTIN_EXAMPLES) {
    const meta = EXAMPLE_META[example.id];
    assert.ok(meta, `未知示例 ${example.id}`);
    assert.equal(example.title, meta.title, `${example.id} 标题`);
    assert.equal(example.glyph, meta.glyph, `${example.id} 字形`);
    assert.equal(example.template, meta.template, `${example.id} 绑定模板`);
    assert.equal(example.themeIndex, meta.themeIndex, `${example.id} 主题下标`);
    if (meta.mode) {
      assert.equal(example.mode, meta.mode, `${example.id} 演示玩法`);
      assert.equal(buildExampleConfig(example.id).rules.mode, meta.mode, `${example.id} 配置玩法`);
    }
    assert.ok(example.themeIndex >= 0 && example.themeIndex < THEME_PRESETS.length, `${example.id} 主题下标在预设范围内`);
    assert.ok(example.tagline.length > 0 && example.description.length >= 40, `${example.id} 应有文案`);
    const template = getGameTemplate(example.template);
    assert.equal(template.example, example.id, `模板 ${template.id} 应指向本示例`);
    const config = buildExampleConfig(example.id);
    assert.ok(config, `${example.id} 应可构建`);
    const issues = validateGameConfig(config);
    assert.deepEqual(issues.filter((issue) => issue.severity === 'error'), [], `${example.id} 校验不应有错误`);
    assert.equal(config.meta.id, `example-${example.id}`);
    assert.equal(config.meta.title, meta.title);
    assert.equal(config.meta.templateId, example.template);
    assert.equal(config.meta.templateVersion, template.version);
    assert.equal(config.rules.combatStyle, meta.combatStyle, `${example.id} 流派`);
    assert.deepEqual(config.theme, THEME_PRESETS[meta.themeIndex].theme, `${example.id} 主题应来自主题预设`);
    assert.equal(config.meta.intro.trim().length > 0 && config.meta.ending.trim().length > 0, true, `${example.id} 应有完整剧情`);
    assert.equal(config.meta.tagline, example.tagline, `${example.id} tagline 应保留`);
  }
  assert.equal(buildExampleConfig('not-exist'), null, '不存在的示例返回 null');
  // 12 种内置玩法均至少有一个可试玩的内置示例（空白骨架示例按声明的演示玩法计入），保证玩法库全覆盖。
  const exampleModes = new Set(BUILTIN_EXAMPLES.map((example) => buildExampleConfig(example.id).rules.mode));
  for (const mode of GAMEPLAY_MODES) assert.ok(exampleModes.has(mode.id), `玩法 ${mode.id} 应有内置示例`);
  // 旧 5 个示例编号与标题保持不变且可构建。
  const legacy = { escort: '余烬护送', twinboss: '双王轮影', gate: '命门行者', challenge: '沙漏试炼', endless: '回廊无尽' };
  for (const [id, title] of Object.entries(legacy)) {
    const example = getBuiltinExample(id);
    assert.ok(example, `旧示例 ${id} 应存在`);
    assert.equal(example.title, title, `旧示例 ${id} 标题不变`);
    assert.ok(buildExampleConfig(id), `旧示例 ${id} 应可构建`);
  }
});

test('模板差异化：17 个主题模板签名、剧情、专属恩赐与波次结构各自独立', () => {
  const themed = GAME_TEMPLATES.filter((item) => item.id !== 'blank');
  assert.equal(themed.length, 17);
  for (const key of ['signature', 'description', 'tagline']) {
    const values = themed.map((item) => item[key]);
    assert.equal(new Set(values).size, 17, `17 个主题模板的 ${key} 应互不相同`);
  }
  const intros = themed.map((item) => buildFor(item.id).meta.intro);
  const endings = themed.map((item) => buildFor(item.id).meta.ending);
  assert.equal(new Set(intros).size, 17, '17 个主题模板的序章应互不相同');
  assert.equal(new Set(endings).size, 17, '17 个主题模板的结局应互不相同');
  const exclusiveSets = themed.map((item) => EXPECTED_EXCLUSIVE_IDS[item.id].slice().sort().join(','));
  assert.equal(new Set(exclusiveSets).size, 17, '专属恩赐组合互不相同');
  const bossStepPatterns = themed.map((item) => buildFor(item.id).waves.map((wave) => bossKindsOf(wave).join('+')).join('|'));
  assert.ok(new Set(bossStepPatterns).size >= 14, '各模板首领节奏应有明显差异');
  // 规则组元数据扩展：双王同场适用于 bossrush / standard / gamble，pacing 适用于 gamble。
  const twinMeta = RULE_GROUPS.find((group) => group.id === 'twinBoss');
  const pacingMeta = RULE_GROUPS.find((group) => group.id === 'pacing');
  assert.deepEqual([...twinMeta.modes].sort(), ['bossrush', 'gamble', 'standard']);
  assert.ok(pacingMeta.modes.includes('gamble'));
  const cursetrial = buildFor('cursetrial');
  const elite = buildFor('elitecarnival');
  const gamble = buildFor('gamble');
  assert.equal(isRuleGroupActive(cursetrial.rules, 'twinBoss'), true);
  assert.equal(isRuleGroupActive(elite.rules, 'twinBoss'), true);
  assert.equal(isRuleGroupActive(gamble.rules, 'twinBoss'), true);
  assert.equal(isRuleGroupActive(gamble.rules, 'pacing'), true);
  assert.equal(isRuleGroupActive(buildFor('standard').rules, 'twinBoss'), false, '开启 twinBoss 组前标准模板不触发双王');
});
