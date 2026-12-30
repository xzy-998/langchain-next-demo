import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_GAME_VERSION,
  createDefaultGameConfig,
  normalizeGameConfig,
  parseGameConfig,
} from '../src/game/schema.ts';
import {
  DEFAULT_MODE_RULES,
  GAMEPLAY_MODES,
  getGameplayMode,
  isGameplayMode,
  isTowerKindMode,
} from '../src/game/modes.ts';
import { GAME_TEMPLATES, buildBossRushWaveDefs, buildGameFromTemplate } from '../src/studio/templates.ts';
import { BUILTIN_EXAMPLES, buildExampleConfig, getBuiltinExample } from '../src/studio/examples.ts';
import { summarizeIssues, validateGameConfig } from '../src/game/validate.ts';
import { COMBAT_STYLES } from '../src/game/modes.ts';
import {
  ENDLESS_BOSS_ORDER,
  buildWave,
  countWaveEntries,
  endlessWaveMeta,
  isBossWave,
  resolveWaveDef,
  waveBossKind,
} from '../src/game/waves.ts';
import { formatCountdown, formatTime } from '../src/game/utils.ts';

const FEATURE_FLAGS = [
  'killStreakEnabled',
  'towerKindsEnabled',
  'coreRepairEnabled',
  'survivalSupplyEnabled',
  'survivalEliteSurgeEnabled',
  'survivalBarrageEnabled',
  'bountyModifierEnabled',
  'bountyLootEnabled',
  'bossRushBlessingEnabled',
  'altarEnabled',
  'eliteAffixEnabled',
  'legendaryAffixEnabled',
  'autoEquipEnabled',
  'waveEventsEnabled',
  'gateCurseEnabled',
  'endlessBossEnabled',
];

test('默认配置为当前版本且特色开关默认全部开启', () => {
  const config = createDefaultGameConfig();
  assert.equal(config.version, CURRENT_GAME_VERSION);
  assert.equal(CURRENT_GAME_VERSION, 6);
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.rules.obstacleCount, 3);
  assert.equal(config.rules.altarInterval, 4);
  assert.equal(config.rules.escortDuration, 75);
  assert.equal(config.rules.captureZones, 2);
  assert.equal(config.rules.gateChoices, 3);
  assert.equal(config.rules.challengeSeconds, 240);
  assert.deepEqual(config.rules.challengeModifierIds, []);
  assert.equal(config.rules.endlessExtraPerCycle, 2);
  assert.equal(config.rules.endlessElitePerCycle, 1);
  assert.equal(config.rules.endlessBossEnabled, true);
  assert.ok(config.meta.intro.length > 0);
  assert.ok(config.meta.ending.length > 0);
  for (const flag of FEATURE_FLAGS) {
    assert.equal(config.rules[flag], true, `${flag} 默认应为 true`);
  }
  assert.deepEqual(config.rules, DEFAULT_MODE_RULES);
});

test('v1、v2、v3、v4 旧配置逐级迁移到 v5 并补齐流派、障碍物、新玩法参数与故事文案', () => {
  const legacyV1 = {
    version: 1,
    meta: { id: 'legacy-game', title: '旧作' },
    rules: {
      mode: 'defense',
      coreHp: 900,
      towerCount: 3,
      killStreakEnabled: false,
    },
  };
  const migratedV1 = normalizeGameConfig(legacyV1);
  assert.equal(migratedV1.version, CURRENT_GAME_VERSION);
  assert.equal(migratedV1.meta.id, 'legacy-game');
  assert.equal(migratedV1.rules.mode, 'defense');
  assert.equal(migratedV1.rules.coreHp, 900);
  assert.equal(migratedV1.rules.towerCount, 3);
  assert.equal(migratedV1.rules.killStreakEnabled, false);
  assert.equal(migratedV1.rules.towerKindsEnabled, true);
  assert.equal(migratedV1.rules.towerRadius, DEFAULT_MODE_RULES.towerRadius);
  assert.equal(migratedV1.rules.towerKindMode, 'cycle');
  assert.equal(migratedV1.rules.survivalEnemyCap, DEFAULT_MODE_RULES.survivalEnemyCap);
  assert.equal(migratedV1.rules.survivalSupplyInterval, 15);
  assert.equal(migratedV1.rules.survivalSupplyPacks, 3);
  assert.equal(migratedV1.rules.bountyModifierCount, 4);
  assert.equal(migratedV1.rules.bountyModifierStrength, 1);
  assert.equal(migratedV1.rules.killStreakStep, 15);
  assert.equal(migratedV1.rules.killStreakReward, 12);
  assert.equal(migratedV1.rules.combatStyle, 'ember');
  assert.equal(migratedV1.rules.obstacleCount, 3);
  assert.equal(migratedV1.rules.altarEnabled, true);
  assert.equal(migratedV1.rules.altarInterval, 4);
  assert.equal(migratedV1.rules.eliteAffixEnabled, true);
  assert.equal(migratedV1.rules.legendaryAffixEnabled, true);
  assert.equal(migratedV1.rules.autoEquipEnabled, true, '旧配置缺省应开启自动穿戴');
  assert.equal(migratedV1.rules.waveEventsEnabled, true);
  assert.equal(migratedV1.rules.escortDuration, 75);
  assert.equal(migratedV1.rules.escortFlameHp, 1000);
  assert.equal(migratedV1.rules.captureZones, 2);
  assert.equal(migratedV1.rules.captureSeconds, 12);
  assert.equal(migratedV1.rules.gateChoices, 3);
  assert.equal(migratedV1.rules.gateCurseEnabled, true);
  assert.equal(migratedV1.rules.challengeSeconds, 240);
  assert.deepEqual(migratedV1.rules.challengeModifierIds, []);
  assert.equal(migratedV1.rules.endlessExtraPerCycle, 2);
  assert.equal(migratedV1.rules.endlessElitePerCycle, 1);
  assert.equal(migratedV1.rules.endlessBossEnabled, true);
  assert.ok(migratedV1.meta.intro.length > 0);
  assert.ok(migratedV1.meta.ending.length > 0);

  const legacyV2 = {
    version: 2,
    rules: { mode: 'survival', towerKindsEnabled: false, killStreakStep: 20 },
  };
  const migratedV2 = normalizeGameConfig(legacyV2);
  assert.equal(migratedV2.version, CURRENT_GAME_VERSION);
  assert.equal(migratedV2.rules.towerKindsEnabled, false);
  assert.equal(migratedV2.rules.killStreakStep, 20);
  assert.equal(migratedV2.rules.combatStyle, 'ember');
  assert.equal(migratedV2.rules.obstacleCount, 3);
  assert.equal(migratedV2.rules.altarInterval, 4);

  const explicitV3 = normalizeGameConfig({
    version: 3,
    rules: { mode: 'standard', combatStyle: 'frost', obstacleCount: 6, altarInterval: 3 },
  });
  assert.equal(explicitV3.version, CURRENT_GAME_VERSION);
  assert.equal(explicitV3.rules.combatStyle, 'frost');
  assert.equal(explicitV3.rules.obstacleCount, 6);
  assert.equal(explicitV3.rules.altarInterval, 3);
  assert.equal(explicitV3.rules.eliteAffixEnabled, true);
  assert.equal(explicitV3.rules.captureTimeLimit, 150);
  assert.equal(normalizeGameConfig(explicitV3).version, CURRENT_GAME_VERSION);

  const explicitV4 = normalizeGameConfig({
    version: 4,
    rules: { mode: 'standard', challengeSeconds: 300, challengeModifierIds: ['frenzy'] },
  });
  assert.equal(explicitV4.version, CURRENT_GAME_VERSION);
  assert.equal(explicitV4.rules.challengeSeconds, 300);
  assert.deepEqual(explicitV4.rules.challengeModifierIds, ['frenzy']);
  assert.equal(explicitV4.rules.endlessExtraPerCycle, 2);
  assert.equal(explicitV4.rules.endlessElitePerCycle, 1);
  assert.equal(explicitV4.rules.endlessBossEnabled, true);
  const explicitV6Disabled = normalizeGameConfig({
    version: 6,
    rules: { mode: 'standard', autoEquipEnabled: false },
  });
  assert.equal(explicitV6Disabled.rules.autoEquipEnabled, false, 'v6 旧配置显式关闭自动穿戴应保留');
});

test('归一化会裁剪越界参数并校验枚举', () => {
  const config = normalizeGameConfig({
    version: 2,
    rules: {
      mode: 'survival',
      towerKindMode: 'unknown',
      combatStyle: 'unknown',
      obstacleCount: 99,
      survivalEnemyCap: 999,
      survivalSupplyInterval: 1,
      survivalSupplyHealPct: 5,
      survivalEliteAtPct: 0,
      bountyModifierCount: 9,
      bountyModifierStrength: -3,
      killStreakStep: 1,
      killStreakReward: 9999,
      altarInterval: 99,
      escortDuration: 1,
      escortFlameHp: 1,
      escortSpawnInterval: 99,
      escortSpawnBatch: 0,
      captureZones: 9,
      captureSeconds: 1,
      captureRadius: 999,
      captureTimeLimit: 1,
      captureSpawnInterval: 0,
      gateChoices: 9,
      challengeSeconds: 5,
      challengeModifierIds: ['frenzy', 'frenzy', 'unknown', 'gold_rush', 'glass_cannon', 'melee_only', 'enemy_haste'],
      endlessExtraPerCycle: 99,
      endlessElitePerCycle: -2,
      endlessBossEnabled: 'false',
    },
  });
  assert.equal(config.rules.towerKindMode, 'cycle');
  assert.equal(config.rules.combatStyle, 'ember');
  assert.equal(config.rules.obstacleCount, 8);
  assert.equal(config.rules.survivalEnemyCap, 80);
  assert.equal(config.rules.survivalSupplyInterval, 5);
  assert.equal(config.rules.survivalSupplyHealPct, 0.5);
  assert.equal(config.rules.survivalEliteAtPct, 0.2);
  assert.equal(config.rules.bountyModifierCount, 4);
  assert.equal(config.rules.bountyModifierStrength, 0);
  assert.equal(config.rules.killStreakStep, 5);
  assert.equal(config.rules.killStreakReward, 200);
  assert.equal(config.rules.altarInterval, 10);
  assert.equal(config.rules.escortDuration, 15);
  assert.equal(config.rules.escortFlameHp, 50);
  assert.equal(config.rules.escortSpawnInterval, 5);
  assert.equal(config.rules.escortSpawnBatch, 1);
  assert.equal(config.rules.captureZones, 4);
  assert.equal(config.rules.captureSeconds, 2);
  assert.equal(config.rules.captureRadius, 260);
  assert.equal(config.rules.captureTimeLimit, 10);
  assert.equal(config.rules.captureSpawnInterval, 0.25);
  assert.equal(config.rules.gateChoices, 4);
  assert.equal(config.rules.challengeSeconds, 30);
  assert.deepEqual(config.rules.challengeModifierIds, ['frenzy', 'gold_rush', 'glass_cannon', 'melee_only']);
  assert.equal(config.rules.endlessExtraPerCycle, 10);
  assert.equal(config.rules.endlessElitePerCycle, 0);
  assert.equal(config.rules.endlessBossEnabled, false);
  assert.equal(normalizeGameConfig({ version: 3, rules: { combatStyle: 'storm', obstacleCount: -4 } }).rules.obstacleCount, 0);
  assert.equal(normalizeGameConfig({ version: 5, rules: { challengeSeconds: 9999 } }).rules.challengeSeconds, 1800);
});

test('配置序列化与解析可完整往返', () => {
  const config = createDefaultGameConfig();
  config.rules.towerKindMode = 'frost';
  config.rules.towerRadius = 220;
  config.rules.killStreakStep = 20;
  config.rules.bountyModifierCount = 2;
  config.rules.bountyModifierStrength = 1.5;
  config.rules.combatStyle = 'storm';
  config.rules.obstacleCount = 5;
  config.rules.altarInterval = 3;
  config.rules.escortDuration = 90;
  config.rules.captureSeconds = 15;
  config.rules.gateChoices = 4;
  config.rules.challengeSeconds = 300;
  config.rules.challengeModifierIds = ['frenzy', 'gold_rush'];
  config.rules.endlessExtraPerCycle = 4;
  config.rules.endlessElitePerCycle = 2;
  config.rules.endlessBossEnabled = false;
  config.meta.intro = '自定义开场';
  const parsed = parseGameConfig(JSON.stringify(config));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.config.version, CURRENT_GAME_VERSION);
  assert.equal(parsed.config.rules.towerKindMode, 'frost');
  assert.equal(parsed.config.rules.towerRadius, 220);
  assert.equal(parsed.config.rules.killStreakStep, 20);
  assert.equal(parsed.config.rules.bountyModifierCount, 2);
  assert.equal(parsed.config.rules.bountyModifierStrength, 1.5);
  assert.equal(parsed.config.rules.combatStyle, 'storm');
  assert.equal(parsed.config.rules.obstacleCount, 5);
  assert.equal(parsed.config.rules.altarInterval, 3);
  assert.equal(parsed.config.rules.escortDuration, 90);
  assert.equal(parsed.config.rules.captureSeconds, 15);
  assert.equal(parsed.config.rules.gateChoices, 4);
  assert.equal(parsed.config.rules.challengeSeconds, 300);
  assert.deepEqual(parsed.config.rules.challengeModifierIds, ['frenzy', 'gold_rush']);
  assert.equal(parsed.config.rules.endlessExtraPerCycle, 4);
  assert.equal(parsed.config.rules.endlessElitePerCycle, 2);
  assert.equal(parsed.config.rules.endlessBossEnabled, false);
  assert.equal(parsed.config.meta.intro, '自定义开场');
  assert.equal(parseGameConfig('{ bad json').ok, false);
});

test('玩法类型与塔型枚举校验', () => {
  assert.equal(GAMEPLAY_MODES.length, 12);
  assert.equal(COMBAT_STYLES.length, 5);
  for (const mode of GAMEPLAY_MODES) {
    assert.equal(isGameplayMode(mode.id), true);
    assert.equal(getGameplayMode(mode.id).id, mode.id);
  }
  assert.equal(isGameplayMode('escort'), true);
  assert.equal(isGameplayMode('capture'), true);
  assert.equal(isGameplayMode('gate'), true);
  assert.equal(isGameplayMode('challenge'), true);
  assert.equal(isGameplayMode('endless'), true);
  assert.equal(isGameplayMode('unknown'), false);
  assert.equal(getGameplayMode('unknown').id, 'standard');
  assert.equal(isTowerKindMode('cycle'), true);
  assert.equal(isTowerKindMode('cannon'), true);
  assert.equal(isTowerKindMode('basic'), false);
  assert.equal(isTowerKindMode(3), false);
});

test('全部模板生成当前版本配置且玩法匹配', () => {
  const styleIds = COMBAT_STYLES.map((style) => style.id);
  for (const template of GAME_TEMPLATES) {
    const config = buildGameFromTemplate(template.id, { id: 'test-game', title: '测试作品' });
    assert.equal(config.version, CURRENT_GAME_VERSION, `${template.id} 版本应为当前版本`);
    if (template.mode !== 'any') {
      assert.equal(config.rules.mode, template.mode, `${template.id} 玩法应为 ${template.mode}`);
    }
    // 不与波次/祭坛冲突的模板默认开启全部特色开关；护送、占点、生存与搜打撤没有波次，首领连战与沙漏试炼关闭波次事件。
    const waveFree = template.mode === 'escort' || template.mode === 'capture' || template.mode === 'survival' || template.mode === 'bounty';
    const noWaveEvents = waveFree || template.id === 'twinboss' || template.id === 'gate' || template.id === 'bossrush' || template.id === 'challenge';
    const noAltar = waveFree || template.id === 'gate' || template.id === 'twinboss' || template.id === 'bossrush' || template.id === 'challenge' || template.id === 'cursetrial';
    for (const flag of FEATURE_FLAGS) {
      if (flag === 'waveEventsEnabled' && noWaveEvents) continue;
      if (flag === 'altarEnabled' && noAltar) continue;
      assert.equal(config.rules[flag], true, `${template.id} 的 ${flag} 默认应开启`);
    }
    if (template.id !== 'blank') {
      assert.ok(styleIds.includes(config.rules.combatStyle), `${template.id} 流派应合法`);
    }
    assert.ok(config.rules.obstacleCount >= 0, `${template.id} 障碍物数量应非负`);
  }
  assert.equal(buildGameFromTemplate('escort', { id: 'x', title: '护送' }).rules.combatStyle, 'bow');
  assert.equal(buildGameFromTemplate('capture', { id: 'x', title: '占点' }).rules.combatStyle, 'shadow');
  assert.equal(buildGameFromTemplate('siege', { id: 'x', title: '围城' }).rules.combatStyle, 'bow');
  assert.equal(buildGameFromTemplate('challenge', { id: 'x', title: '挑战' }).rules.combatStyle, 'storm');
  assert.equal(buildGameFromTemplate('endless', { id: 'x', title: '无尽' }).rules.combatStyle, 'ember');
});

test('新增玩法、精英词缀与双王模板均包含对应机制', () => {
  const escort = buildGameFromTemplate('escort', { id: 'x', title: '护送' });
  assert.equal(escort.rules.mode, 'escort');
  assert.ok(escort.rules.escortDuration > 0 && escort.rules.escortFlameHp > 0);
  const capture = buildGameFromTemplate('capture', { id: 'x', title: '占点' });
  assert.equal(capture.rules.mode, 'capture');
  assert.ok(capture.rules.captureZones >= 2 && capture.rules.captureSeconds > 0);
  const gate = buildGameFromTemplate('gate', { id: 'x', title: '选门' });
  assert.equal(gate.rules.mode, 'gate');
  assert.ok(gate.rules.gateChoices >= 2);
  const twin = buildGameFromTemplate('twinboss', { id: 'x', title: '双王' });
  const twinBossWaves = twin.waves.filter((wave) => wave.entries.filter((entry) => entry.type.startsWith('boss-')).length >= 2);
  assert.ok(twinBossWaves.length >= 4, '双王车轮战应有多波双首领');
  const twinKinds = new Set();
  for (const wave of twin.waves) {
    for (const entry of wave.entries) {
      if (entry.type.startsWith('boss-')) twinKinds.add(entry.type);
    }
  }
  assert.equal(twinKinds.size, 6, '双王车轮战应覆盖六位首领');
  const carnival = buildGameFromTemplate('elitecarnival', { id: 'x', title: '精英' });
  assert.equal(carnival.rules.eliteAffixEnabled, true);
  assert.equal(carnival.rules.legendaryAffixEnabled, true);
  const trial = buildGameFromTemplate('cursetrial', { id: 'x', title: '诅咒' });
  const eventWaves = trial.waves.filter((wave) => typeof wave.event === 'string' && wave.event.length > 0);
  assert.equal(eventWaves.length, trial.waves.length, '诅咒试炼每波都应带波次事件');
  const challenge = buildGameFromTemplate('challenge', { id: 'x', title: '挑战' });
  assert.equal(challenge.rules.mode, 'challenge');
  assert.equal(challenge.rules.challengeSeconds, 210);
  assert.deepEqual(challenge.rules.challengeModifierIds, ['frenzy', 'elite_invasion']);
  assert.equal(challenge.waves.length, 8);
  assert.ok(challenge.waves[challenge.waves.length - 1].entries.some((entry) => entry.type === 'boss-warden'));
  const endless = buildGameFromTemplate('endless', { id: 'x', title: '无尽' });
  assert.equal(endless.rules.mode, 'endless');
  assert.equal(endless.waves.length, 8);
  assert.equal(endless.rules.endlessBossEnabled, true);
  assert.ok(endless.rules.endlessExtraPerCycle >= 1 && endless.rules.endlessElitePerCycle >= 1);
});

test('内置示例作品可构建、可游玩且体检无错误', () => {
  assert.ok(BUILTIN_EXAMPLES.length >= 2);
  const ids = BUILTIN_EXAMPLES.map((example) => example.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const example of BUILTIN_EXAMPLES) {
    assert.equal(getBuiltinExample(example.id), example);
    const config = buildExampleConfig(example.id);
    assert.ok(config, `${example.id} 应能构建配置`);
    assert.equal(config.meta.id, `example-${example.id}`);
    assert.equal(config.meta.title, example.title);
    assert.ok(config.meta.intro.length > 0 && config.meta.ending.length > 0);
    const issues = validateGameConfig(config);
    assert.equal(summarizeIssues(issues).errors, 0, `${example.id}: ${JSON.stringify(issues)}`);
  }
  assert.equal(buildExampleConfig('unknown-example'), null);
  assert.equal(getBuiltinExample('unknown-example'), undefined);
});

test('首领连战波次生成器每波都包含首领', () => {
  const waves = buildBossRushWaveDefs();
  assert.equal(waves.length, 4);
  for (const wave of waves) {
    assert.ok(wave.entries.some((entry) => entry.type.startsWith('boss-')), `${wave.theme} 应包含首领`);
  }
  const template = buildGameFromTemplate('bossrush', { id: 'test-boss', title: '首领测试' });
  assert.equal(template.rules.mode, 'bossrush');
  assert.deepEqual(template.waves, waves);
});

test('全部模板名称与标识唯一、生成配置体检无错误', () => {
  const ids = GAME_TEMPLATES.map((template) => template.id);
  const names = GAME_TEMPLATES.map((template) => template.name);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(names).size, names.length);
  for (const template of GAME_TEMPLATES) {
    const config = buildGameFromTemplate(template.id, { id: 'tpl-check', title: template.name });
    const issues = validateGameConfig(config);
    assert.equal(summarizeIssues(issues).errors, 0, `${template.id}: ${JSON.stringify(issues)}`);
    assert.ok(config.meta.title.length > 0);
    assert.ok(config.waves.length > 0);
  }
});

test('无尽模板以八波为一轮循环，逐轮强化并轮换首领，恩赐池完整不重名', () => {
  const endless = buildGameFromTemplate('endless', { id: 'endless-check', title: '无尽试炼' });
  assert.equal(endless.rules.mode, 'endless');
  assert.equal(endless.waves.length, 8);
  assert.equal(endless.boons.length, 30);
  assert.equal(new Set(endless.boons.map((boon) => boon.id)).size, 30);
  assert.equal(new Set(endless.boons.map((boon) => boon.name)).size, 30);
  assert.equal(endless.boons.filter((boon) => boon.exclusive === true).length, 6, '无尽模板含 6 枚专属恩赐');
  // 末波不编排首领，由轮换首领按轮次坐镇。
  assert.equal(endless.waves.every((wave) => !wave.entries.some((entry) => entry.type.startsWith('boss-'))), true);

  assert.deepEqual(endlessWaveMeta(endless, 1), { index: 0, cycle: 1, total: 8 });
  assert.deepEqual(endlessWaveMeta(endless, 9), { index: 0, cycle: 2, total: 8 });
  assert.deepEqual(endlessWaveMeta(endless, 16), { index: 7, cycle: 2, total: 8 });

  // 首轮第 1 波与基础编排完全一致；第 2 轮同位置波次主题附加轮次，敌人与精英数量提升。
  assert.deepEqual(resolveWaveDef(endless, 1), endless.waves[0]);
  const secondCycleFirst = resolveWaveDef(endless, 9);
  assert.ok(secondCycleFirst.theme.includes('第 2 轮'), `主题应标注轮次：${secondCycleFirst.theme}`);
  assert.ok(buildWave(endless, 9).length > buildWave(endless, 1).length, '第 2 轮同波次敌人应更多');
  const baseElites = endless.waves[0].entries.filter((entry) => entry.elite).length;
  const cycleElites = secondCycleFirst.entries.filter((entry) => entry.elite).length;
  assert.ok(cycleElites > baseElites, '第 2 轮应追加精英敌人');
  assert.ok(countWaveEntries(endless, 9) > countWaveEntries(endless, 1));
  assert.deepEqual(resolveWaveDef(endless, 9), secondCycleFirst, '同一波次解析结果应稳定可复现');
  // 编排中的精英出怪组保持原数量，精英增长只来自“每轮额外精英”。
  const eliteWaveIndex = endless.waves.findIndex((wave) => wave.entries.some((entry) => entry.elite));
  const eliteBase = endless.waves[eliteWaveIndex].entries.find((entry) => entry.elite);
  const eliteCycle = resolveWaveDef(endless, endless.waves.length + eliteWaveIndex + 1);
  const matchedElite = eliteCycle.entries.find((entry) => entry.type === eliteBase.type && entry.elite && Math.abs(entry.at - eliteBase.at) < 1e-6);
  assert.ok(matchedElite, '第 2 轮应保留原精英出怪组');
  assert.equal(matchedElite.count, eliteBase.count, '精英出怪组数量不应随每轮额外敌人增加');

  // 轮末波按 ENDLESS_BOSS_ORDER 轮换首领，且首领生命波次成长由对局层负责。
  assert.equal(ENDLESS_BOSS_ORDER[0], 'golem');
  assert.equal(isBossWave(endless, 8), true);
  assert.equal(waveBossKind(endless, 8), 'golem');
  assert.equal(waveBossKind(endless, 16), 'warden');
  assert.equal(waveBossKind(endless, 24), 'matriarch');
  assert.equal(isBossWave(endless, 7), false);

  // 关闭轮换首领后，末波不再追加首领。
  const noBoss = buildGameFromTemplate('endless', { id: 'endless-noboss', title: '无尽无王' });
  noBoss.rules.endlessBossEnabled = false;
  assert.equal(isBossWave(noBoss, 8), false);
  assert.equal(isBossWave(noBoss, 16), false);

  // 编排末波自带首领时，首轮沿用编排首领，第 2 轮起同场追加轮换首领。
  const withBoss = buildGameFromTemplate('blank', { id: 'blank-endless', title: '空白无尽', mode: 'endless' });
  assert.equal(waveBossKind(withBoss, 3), 'golem');
  const cycleTwoEnd = resolveWaveDef(withBoss, 6);
  const bossEntries = cycleTwoEnd.entries.filter((entry) => entry.type.startsWith('boss-'));
  assert.equal(bossEntries.length, 2, '第 2 轮末波应同场追加轮换首领');
  assert.equal(bossEntries[1].type, 'boss-warden');
});

test('无尽模式轮换首领排在全部出怪之后，且不会把极短出怪间隔反向拉长', () => {
  const custom = buildGameFromTemplate('blank', { id: 'blank-endless-timing', title: '时序无尽', mode: 'endless' });
  custom.rules.endlessBossEnabled = true;
  custom.rules.endlessExtraPerCycle = 2;
  custom.rules.endlessElitePerCycle = 1;
  custom.waves = [
    { theme: '密集敌潮', entries: [{ type: 'crawler', count: 10, at: 1, spacing: 0.05, elite: false }] },
    { theme: '短促敌潮', entries: [{ type: 'crawler', count: 8, at: 1, spacing: 0.5, elite: false }], event: 'bloodmoon', narrator: '号角响起。' },
  ];

  // 第 1 轮末波（编排无首领）追加轮换首领：出场时间晚于该组最后一只小怪，卡牌事件与旁白沿用原编排。
  const firstCycleEnd = resolveWaveDef(custom, 2);
  const appendedBoss = firstCycleEnd.entries.find((entry) => entry.type === 'boss-golem');
  assert.ok(appendedBoss, '第 1 轮末波应追加轮换首领');
  const lastRegularEnd = 1 + 7 * 0.5;
  assert.ok(appendedBoss.at >= lastRegularEnd + 1.2 - 1e-6, `首领应在最后一只小怪出场后再登场：${appendedBoss.at}`);
  const schedule = buildWave(custom, 2);
  const bossSpawnAt = schedule.find((item) => item.type === 'boss-golem').at;
  const lastRegularSpawn = Math.max(...schedule.filter((item) => item.type !== 'boss-golem').map((item) => item.at));
  assert.ok(bossSpawnAt > lastRegularSpawn, '首领出场时间应晚于本波全部普通敌人');
  assert.equal(firstCycleEnd.event, 'bloodmoon');
  assert.equal(firstCycleEnd.narrator, '号角响起。');

  // 第 2 轮密集组：普通组追加 2 只敌人，但作者设置的 0.05 秒间隔保持不变，不会被拉长到 0.2 秒。
  const denseCycle = resolveWaveDef(custom, 3);
  const dense = denseCycle.entries.find((entry) => entry.type === 'crawler');
  assert.equal(dense.count, 12);
  assert.ok(dense.spacing <= 0.05 + 1e-9, `极短间隔不应被反向拉长：${dense.spacing}`);

  // 第 2 轮正常间隔：按轮次收紧但不低于 0.2 秒，末波轮换为霜狱督军。
  const tightCycle = resolveWaveDef(custom, 4);
  const tight = tightCycle.entries.find((entry) => entry.type === 'crawler');
  assert.equal(tight.count, 10);
  assert.ok(tight.spacing < 0.5 && tight.spacing >= 0.2, `第 2 轮间隔应收紧且不低于 0.2：${tight.spacing}`);
  assert.equal(tightCycle.event, 'bloodmoon');
  assert.equal(tightCycle.narrator, '号角响起。');
  assert.equal(tightCycle.entries.some((entry) => entry.type === 'boss-warden'), true, '第 2 轮末波轮换为霜狱督军');
});

test('倒计时格式化向上取整，已发生用时保持向下取整', () => {
  assert.equal(formatTime(209.98), '03:29');
  assert.equal(formatCountdown(209.98), '03:30');
  assert.equal(formatCountdown(0.2), '00:01');
  assert.equal(formatCountdown(30), '00:30');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-5), '00:00');
  assert.equal(formatTime(59.99), '00:59');
});

test('波次主题前导的重复波次前缀会被剥离，且不影响无尽轮次后缀', () => {
  const config = buildGameFromTemplate('blank', { id: 'blank-theme-prefix', title: '主题前缀', mode: 'standard' });
  config.waves = [
    { theme: '第 3 波 · 新战线', entries: [{ type: 'crawler', count: 4, at: 0.5, spacing: 0.5, elite: false }] },
    { theme: '第 9 波 · 终章', entries: [{ type: 'crawler', count: 4, at: 0.5, spacing: 0.5, elite: false }] },
    { theme: '纯文字主题', entries: [{ type: 'crawler', count: 4, at: 0.5, spacing: 0.5, elite: false }] },
  ];
  // 复制或移动波次导致主题中的波次号与当前位置不一致时，同样剥离前导的任意「第 N 波 · 」。
  assert.equal(resolveWaveDef(config, 1).theme, '新战线');
  assert.equal(resolveWaveDef(config, 2).theme, '终章');
  assert.equal(resolveWaveDef(config, 3).theme, '纯文字主题');
  assert.equal(config.waves[2], resolveWaveDef(config, 3), '无重复前缀的主题直接复用原波次对象');

  // 无尽模式第 2 轮在清洗后的主题上追加轮次后缀，第 1 轮不附加轮次。
  config.rules.mode = 'endless';
  config.rules.endlessExtraPerCycle = 0;
  config.rules.endlessElitePerCycle = 0;
  config.rules.endlessBossEnabled = false;
  assert.equal(resolveWaveDef(config, 1).theme, '新战线');
  assert.equal(resolveWaveDef(config, 4).theme, '新战线 · 第 2 轮');
});
