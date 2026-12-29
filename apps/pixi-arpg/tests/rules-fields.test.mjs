import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRENT_GAME_VERSION,
  DEFAULT_DECK,
  MIGRATIONS,
  createDefaultGameConfig,
  normalizeGameConfig,
  parseGameConfig,
  runMigrations,
} from '../src/game/schema.ts';
import {
  DEFAULT_RULE_GROUPS,
  RULE_GROUP_IDS,
  cloneRuleGroups,
} from '../src/game/rule-groups.ts';
import {
  RULE_BOON_KEYS,
  RULE_BOON_TEXT,
  RULE_CROSS_CHECKS,
  RULE_FIELDS_BY_GROUP,
  RULE_FIELD_META,
  RULE_GROUPS,
  autoFixRuleGroups,
  collectRuleBonus,
  describeRuleBoon,
  isRuleBoonKey,
  isRuleGroupActive,
  normalizeRuleGroups,
  normalizeRuleListValue,
  validateRuleGroups,
} from '../src/game/rule-meta.ts';
import { DEFAULT_MODE_RULES, GAMEPLAY_MODES, isGameplayMode } from '../src/game/modes.ts';
import { summarizeIssues, validateGameConfig, autoFixGameConfig } from '../src/game/validate.ts';
import { applyRulePreset, randomizeGameplay } from '../src/game/presets.ts';
import { DEFAULT_CONTROL_PREFS, normalizeControlPrefs } from '../src/game/prefs.ts';
import { buildGameFromTemplate } from '../src/studio/templates.ts';

// 固定种子的线性同余随机数，保证随机化测试可复现。
function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// 克隆默认配置并返回。
function freshConfig() {
  return createDefaultGameConfig();
}

// 开启全部 18 个规则组（用于整组默认值校验）。
function enableAllGroups(config) {
  for (const group of RULE_GROUP_IDS) config.rules[group].enabled = true;
  return config;
}

test('18 个规则组元数据与默认值一致且默认全部关闭', () => {
  assert.equal(RULE_GROUP_IDS.length, 18);
  assert.equal(RULE_GROUPS.length, 18);
  assert.deepEqual(RULE_GROUPS.map((group) => group.id), RULE_GROUP_IDS);
  const config = freshConfig();
  for (const group of RULE_GROUP_IDS) {
    assert.equal(DEFAULT_RULE_GROUPS[group].enabled, false, `${group} 默认应关闭`);
    assert.equal(config.rules[group].enabled, false, `${config.rules[group]} 默认应关闭`);
    assert.deepEqual(config.rules[group], DEFAULT_RULE_GROUPS[group], `${group} 默认值应与 DEFAULT_MODE_RULES 一致`);
    // 元数据字段集合必须与默认组字段集合完全一致（无遗漏、无多余）。
    const metaKeys = RULE_FIELDS_BY_GROUP[group].map((meta) => meta.path).sort();
    const defaultKeys = Object.keys(DEFAULT_RULE_GROUPS[group]).sort();
    assert.deepEqual(metaKeys, defaultKeys, `${group} 元数据字段应与默认值键一致`);
    // 每个字段都有中文名称且元信息中的 group 字段正确。
    for (const meta of RULE_FIELDS_BY_GROUP[group]) {
      assert.equal(meta.group, group);
      assert.ok(meta.label.length > 0, `${group}.${meta.path} 缺少标签`);
    }
  }
  // 全部元数据字段路径唯一。
  const paths = RULE_FIELD_META.map((meta) => `${meta.group}.${meta.path}`);
  assert.equal(new Set(paths).size, paths.length, 'RULE_FIELD_META 存在重复字段');
  assert.ok(RULE_FIELD_META.length > 200, '规则字段总数应超过 200');
});

test('默认配置与全组启用配置校验均无错误', () => {
  const defaultIssues = validateGameConfig(freshConfig());
  assert.equal(summarizeIssues(defaultIssues).errors, 0, JSON.stringify(defaultIssues));

  const all = enableAllGroups(freshConfig());
  const issues = validateGameConfig(all);
  assert.equal(summarizeIssues(issues).errors, 0, JSON.stringify(issues.filter((issue) => issue.severity === 'error')));

  // 单组逐一启用（mode 为标准模式）都不应产生错误。
  for (const group of RULE_GROUP_IDS) {
    const config = freshConfig();
    config.rules[group].enabled = true;
    const single = validateGameConfig(config).filter((issue) => issue.severity === 'error');
    assert.equal(single.length, 0, `${group} 单独启用时报错：${JSON.stringify(single)}`);
  }
});

test('每个数值与枚举字段越界时报告带路径的错误', () => {
  const numeric = RULE_FIELD_META.filter((meta) => meta.type === 'number' || meta.type === 'percent');
  assert.ok(numeric.length > 150);
  for (const meta of numeric) {
    const config = freshConfig();
    config.rules[meta.group].enabled = true;
    // 按期望方向越界：优先低于下限，下限为 0 时高于上限。
    const outOfRange = meta.min !== undefined && meta.min > 0 ? meta.min - 1 : (meta.max ?? 100) + 1;
    config.rules[meta.group][meta.path] = outOfRange;
    const issues = validateGameConfig(config).filter((issue) => issue.severity === 'error' && issue.section === 'rules');
    const hit = issues.find((issue) => issue.path === `rules.${meta.group}.${meta.path}`);
    assert.ok(hit, `${meta.group}.${meta.path} 设为 ${outOfRange} 时应报错，实际：${JSON.stringify(issues.map((i) => i.path))}`);
  }
  for (const meta of RULE_FIELD_META.filter((item) => item.type === 'select')) {
    const config = freshConfig();
    config.rules[meta.group].enabled = true;
    config.rules[meta.group][meta.path] = '__bad__';
    const issues = validateGameConfig(config).filter((issue) => issue.severity === 'error');
    assert.ok(issues.some((issue) => issue.path === `rules.${meta.group}.${meta.path}`), `${meta.group}.${meta.path} 非法枚举应报错`);
  }
  for (const meta of RULE_FIELD_META.filter((item) => item.type === 'multiSelect')) {
    const config = freshConfig();
    config.rules[meta.group].enabled = true;
    config.rules[meta.group][meta.path] = ['__bad__'];
    const issues = validateGameConfig(config).filter((issue) => issue.severity === 'error');
    assert.ok(issues.some((issue) => issue.path === `rules.${meta.group}.${meta.path}`), `${meta.group}.${meta.path} 非法多选应报错`);
  }
});

test('列表字段的长度、升序与权重和会触发校验并可由自动修复恢复', () => {
  // 列表长度：tower.upgradeCostPct 需要 maxLevel - 1 项。
  const lengthConfig = freshConfig();
  lengthConfig.rules.tower.enabled = true;
  lengthConfig.rules.tower.upgradeCostPct = [0.8];
  const lengthErrors = validateGameConfig(lengthConfig).filter((issue) => issue.path === 'rules.tower' && issue.severity === 'error' && issue.message.includes('升级费用比例'));
  assert.ok(lengthErrors.length > 0, '升级费用比例长度不符应报错');

  // 升序：killRush.tierStacks 必须升序。
  const orderConfig = freshConfig();
  orderConfig.rules.killRush.enabled = true;
  orderConfig.rules.killRush.tierStacks = [15, 5, 10];
  assert.ok(validateGameConfig(orderConfig).some((issue) => issue.path === 'rules.killRush.tierStacks' && issue.severity === 'error'));

  // 权重和：deck.rarityWeights 之和必须为 100。
  const sumConfig = freshConfig();
  sumConfig.rules.deck.enabled = true;
  sumConfig.rules.deck.rarityWeights = [60, 37, 10];
  assert.ok(validateGameConfig(sumConfig).some((issue) => issue.path === 'rules.deck.rarityWeights' && issue.severity === 'error'));

  // weights4：gamble.slotWeightsEarly 全 0 应报错。
  const weightsConfig = freshConfig();
  weightsConfig.rules.gamble.enabled = true;
  weightsConfig.rules.gamble.slotWeightsEarly = { common: 0, rare: 0, epic: 0, legendary: 0 };
  assert.ok(validateGameConfig(weightsConfig).some((issue) => issue.path === 'rules.gamble.slotWeightsEarly' && issue.severity === 'error'));

  // 自动修复：一次性破坏多个启用组字段后，修复结果应无错误。
  const broken = enableAllGroups(freshConfig());
  broken.rules.tower.upgradeCostPct = [3, 0.1];
  broken.rules.killRush.tierStacks = [15, 5, 10];
  broken.rules.deck.rarityWeights = [60, 37, 10];
  broken.rules.gamble.betMin = 500;
  broken.rules.gamble.betMax = 100;
  broken.rules.twinBoss.tokenWarnTime = 9;
  broken.rules.challengeScore.rankS = 10;
  broken.rules.curseTrial.firstCurseId = 'unlight';
  broken.rules.curseTrial.poolIds = ['bloodmoon', 'gale'];
  broken.rules.gateDraft.rarityTier3StartWave = 2;
  broken.rules.survivalTimeline.eliteSurgeAtPct = 0.5;
  broken.rules.survivalTimeline.supplyAtPct = [0.28, 0.5, 0.72];
  broken.rules.killRush.decaySeconds = 99;
  const fixed = autoFixGameConfig(broken);
  const remainingErrors = fixed.remaining.filter((issue) => issue.severity === 'error');
  assert.equal(remainingErrors.length, 0, JSON.stringify(remainingErrors));
  assert.equal(fixed.config.rules.gamble.betMax >= fixed.config.rules.gamble.betMin + 10, true);
  assert.deepEqual(fixed.config.rules.killRush.tierStacks, [5, 10, 15]);
  assert.equal(fixed.config.rules.deck.rarityWeights.reduce((sum, n) => sum + n, 0), 100);
  assert.equal(fixed.config.rules.gateDraft.rarityTier3StartWave > fixed.config.rules.gateDraft.rarityTier2StartWave, true);
  assert.ok(fixed.config.rules.curseTrial.poolIds.includes(fixed.config.rules.curseTrial.firstCurseId));
  assert.ok(fixed.config.rules.twinBoss.tokenWarnTime < fixed.config.rules.twinBoss.tokenInterval);
  assert.ok(fixed.config.rules.challengeScore.rankS > fixed.config.rules.challengeScore.rankA);
});

test('跨字段校验覆盖赌坊、双王、门与牌组关键约束', () => {
  const cases = [
    ['gamble', (rules) => { rules.gamble.betMin = 100; rules.gamble.betMax = 50; }, 'rules.gamble'],
    ['gamble-win-payout', (rules) => { rules.gamble.winPayout = 4; rules.gamble.blackjackPayout = 3; }, 'rules.gamble'],
    ['twinBoss', (rules) => { rules.twinBoss.tokenWarnTime = 5; rules.twinBoss.tokenInterval = 3.5; }, 'rules.twinBoss'],
    ['challengeScore', (rules) => { rules.challengeScore.rankA = 95; }, 'rules.challengeScore'],
    ['challengeScore-weight', (rules) => { rules.challengeScore.weightTime = 10; }, 'rules.challengeScore'],
    ['escortPush', (rules) => { rules.escortPush.checkpoints = 5; rules.escortPush.segments = 3; }, 'rules.escortPush'],
    ['survivalTimeline', (rules) => { rules.survivalTimeline.supplyAtPct = [0.28, 0.5]; rules.survivalTimeline.eliteSurgeAtPct = 0.5; }, 'rules.survivalTimeline'],
    ['deck', (rules) => { rules.deck.startingDeckSize = 7; }, 'rules.deck'],
    ['gateDraft', (rules) => { rules.gateDraft.rarityTier2StartWave = 8; rules.gateDraft.rarityTier3StartWave = 6; }, 'rules.gateDraft'],
    ['bossRush', (rules) => { rules.bossRush.blessingChoiceCount = 9; }, 'rules.bossRush'],
  ];
  for (const [name, mutate, expectedPrefix] of cases) {
    const config = freshConfig();
    const group = name.startsWith('gamble') ? 'gamble' : name.startsWith('challengeScore') ? 'challengeScore' : name;
    config.rules[group].enabled = true;
    mutate(config.rules);
    const errors = validateGameConfig(config).filter((issue) => issue.severity === 'error');
    assert.ok(errors.some((issue) => (issue.path ?? '').startsWith(expectedPrefix)), `${name} 应报告跨字段错误：${JSON.stringify(errors)}`);
  }
  // 未启用规则组时跨字段不校验（保持旧配置行为）。
  const disabled = freshConfig();
  disabled.rules.gamble.betMin = 500;
  disabled.rules.gamble.betMax = 10;
  assert.equal(validateGameConfig(disabled).filter((issue) => issue.severity === 'error').length, 0);
  // 跨字段修复函数独立可用。
  const fixable = freshConfig();
  fixable.rules.gamble.enabled = true;
  fixable.rules.gamble.betMin = 300;
  fixable.rules.gamble.betMax = 100;
  assert.equal(autoFixRuleGroups(fixable.rules, fixable), true);
  assert.ok(fixable.rules.gamble.betMax >= fixable.rules.gamble.betMin + 10);
  assert.ok(RULE_CROSS_CHECKS.length >= 15);
});

test('normalizeRuleGroups 对缺失、非法与越界输入回退或裁剪', () => {
  const empty = normalizeRuleGroups(undefined);
  assert.deepEqual(empty, cloneRuleGroups());
  const messy = normalizeRuleGroups({
    pacing: { enabled: 'yes', hpGrowthPerWave: 99, eliteWaves: [9, 3, 'x', 3], breatherAfterWave: -5 },
    tower: { enabled: true, path: 'unknown', upgradeCostPct: [5], enabledKinds: [] },
    gamble: { slotWeightsEarly: { common: -1, rare: 2 } },
    killRush: { tierStacks: [15, 5] },
    deck: { enabled: 1, rarityWeights: [1, 2] },
  });
  assert.equal(messy.pacing.enabled, false, '非布尔 enabled 回退默认');
  assert.equal(messy.pacing.hpGrowthPerWave, 1.4, '超出上限裁剪到 max');
  assert.deepEqual(messy.pacing.eliteWaves, [3, 3, 9].slice(0, 3), '列表过滤非数值并升序');
  assert.equal(messy.pacing.breatherAfterWave, 2, '低于下限裁剪到 min');
  assert.equal(messy.tower.enabled, true);
  assert.equal(messy.tower.path, 'lane', '非法枚举报错回退默认');
  assert.deepEqual(messy.tower.enabledKinds, ['arrow', 'rapid', 'cannon', 'frost'], '空多选回退默认');
  assert.equal(messy.gamble.slotWeightsEarly.common, 0);
  assert.equal(messy.gamble.slotWeightsEarly.rare, 2);
  assert.equal(messy.gamble.slotWeightsEarly.epic, 1.5, '缺失权重取默认');
  assert.deepEqual(messy.killRush.tierStacks, [5, 10, 15], '定长列表长度不符时整体回退默认');
  assert.equal(messy.deck.enabled, false);
  // 归一化幂等：再归一化一次结果不变。
  assert.deepEqual(normalizeRuleGroups(messy), messy);
  // cloneRuleGroups 只复制 18 组，不复制平铺字段。
  const mixed = cloneRuleGroups(DEFAULT_MODE_RULES);
  assert.deepEqual(Object.keys(mixed).sort(), [...RULE_GROUP_IDS].sort());
});

test('v5 旧配置迁移到 v6：18 组默认关闭、补牌组与模板标记且旧字段不变', () => {
  assert.equal(CURRENT_GAME_VERSION, 6);
  assert.deepEqual(MIGRATIONS.map((item) => `${item.from}>${item.to}`), ['1>2', '2>3', '3>4', '4>5', '5>6']);

  const legacy = {
    version: 5,
    meta: { id: 'legacy-v5', title: '旧作 v5' },
    rules: { mode: 'defense', coreHp: 900, tower: { enabled: true, spotCount: 99 }, pacing: { enemyHpBaseMul: 3 } },
  };
  const migrated = normalizeGameConfig(legacy);
  assert.equal(migrated.version, 6);
  assert.equal(migrated.rules.mode, 'defense');
  assert.equal(migrated.rules.coreHp, 900);
  assert.equal(migrated.meta.templateId, '');
  assert.equal(migrated.meta.templateVersion, 1);
  assert.equal(migrated.deck.cards.length, 24);
  assert.deepEqual(migrated.deck.startingDeck, DEFAULT_DECK.startingDeck);
  assert.equal(migrated.deck.enemies.length, 5);
  assert.equal(migrated.deck.bosses.length, 3);
  for (const group of RULE_GROUP_IDS) {
    if (group === 'tower') continue;
    assert.equal(migrated.rules[group].enabled, false, `迁移后 ${group} 应保持关闭`);
  }
  // 旧配置自带的组值经归一化保留（越界裁剪）。
  assert.equal(migrated.rules.tower.enabled, true);
  assert.equal(migrated.rules.tower.spotCount, 20);
  assert.equal(migrated.rules.pacing.enemyHpBaseMul, 3);
  assert.equal(validateGameConfig(migrated).filter((issue) => issue.severity === 'error').length, 0);

  // runMigrations 返回 fromVersion；高于当前版本标记隔离。
  const result = runMigrations({ version: 3, rules: {} });
  assert.equal(result.fromVersion, 3);
  assert.equal(result.quarantined, false);
  assert.equal(result.config.version, 6);
  const future = runMigrations({ version: 7, rules: {} });
  assert.equal(future.quarantined, true);
  assert.equal(future.fromVersion, 7);
  assert.equal(parseGameConfig(JSON.stringify({ version: 7, meta: { id: 'future', title: '未来' } })).ok, false);

  // 新怪与牌组内容往返稳定（序列化两次结果一致）。
  const defaultConfig = freshConfig();
  const roundTrip = normalizeGameConfig(JSON.parse(JSON.stringify(defaultConfig)));
  assert.deepEqual(roundTrip, defaultConfig);
  assert.equal(Object.keys(defaultConfig.enemies).length, 25);
  assert.equal(Object.keys(defaultConfig.bosses).length, 13);
  assert.equal(defaultConfig.enemies.shieldbearer.shieldPct, 0.4);
  assert.equal(defaultConfig.enemies.sapper.behavior, 'sapper');
  assert.equal(defaultConfig.enemies.gunner.attackRange, 360);
  assert.equal(defaultConfig.enemies.crawler.behavior, undefined, '旧怪物不应写入多余可选字段');
  assert.equal(defaultConfig.bosses.dealerking.phases.length, 1);
});

test('两种新模式与文案更新自动纳入枚举', () => {
  assert.equal(GAMEPLAY_MODES.length, 12);
  assert.equal(isGameplayMode('gamble'), true);
  assert.equal(isGameplayMode('deck'), true);
  assert.equal(GAMEPLAY_MODES.find((mode) => mode.id === 'defense').name, '核心守卫');
  assert.equal(GAMEPLAY_MODES.find((mode) => mode.id === 'bounty').name, '悬赏撤离');
  const mode = freshConfig().rules.mode;
  assert.equal(mode, 'standard');
  assert.equal(DEFAULT_MODE_RULES.deck.enabled, false);
});

test('规则类恩赐键、文案与汇总函数自洽', () => {
  assert.equal(RULE_BOON_KEYS.length, 78);
  assert.equal(new Set(RULE_BOON_KEYS).size, 78);
  for (const key of RULE_BOON_KEYS) {
    assert.equal(isRuleBoonKey(key), true);
    assert.ok(RULE_BOON_TEXT[key] && RULE_BOON_TEXT[key].length > 0, `${key} 缺少文案`);
    const text = describeRuleBoon(key, 0.1);
    assert.ok(!text.includes('{v}'), `${key} 文案占位符未替换`);
    if (RULE_BOON_TEXT[key].includes('{v}')) {
      assert.ok(text.includes('10') || text.includes('0.1'), `${key} 文案应包含格式化数值：${text}`);
    }
  }
  assert.equal(isRuleBoonKey('notAKey'), false);
  assert.equal(RULE_BOON_TEXT.pushBecomesWin.includes('{v}'), false);
  // extraEffects 与 main effect 一并累加，stacks 乘算。
  const boons = [
    { id: 'a', effect: { kind: 'rule', key: 'towerDamagePct', value: 0.1 }, extraEffects: [{ kind: 'stat', key: 'attack', mode: 'multiply', value: 0.1 }, { kind: 'rule', key: 'towerRangePct', value: 0.05 }] },
    { id: 'b', effect: { kind: 'stat', key: 'attack', mode: 'add', value: 5 } },
  ];
  const bonus = collectRuleBonus(boons, [{ id: 'a', stacks: 2 }, { id: 'b', stacks: 3 }]);
  assert.ok(Math.abs(bonus.towerDamagePct - 0.2) < 1e-9);
  assert.ok(Math.abs(bonus.towerRangePct - 0.1) < 1e-9);
  assert.equal(bonus.attack, undefined);

  // 恩赐校验：非法规则键与缺失前置。
  const config = freshConfig();
  config.boons.push({
    id: 'badRule', name: '坏规则', glyph: '坏', color: 0xffffff, desc: '', flavor: '', maxStacks: 1,
    effect: { kind: 'rule', key: 'notAKey', value: 0.1 },
  });
  config.boons.push({
    id: 'resonanceTest', name: '共鸣测试', glyph: '鸣', color: 0xffffff, desc: '', flavor: '', maxStacks: 1,
    effect: { kind: 'rule', key: 'towerDamagePct', value: 0.1 },
    requires: ['missingA', 'missingB'],
  });
  const issues = validateGameConfig(config);
  assert.ok(issues.some((issue) => issue.section === 'boons' && issue.severity === 'error' && issue.message.includes('notAKey')));
  assert.ok(issues.some((issue) => issue.section === 'boons' && issue.message.includes('missingA')));
  // 合法规则类恩赐可往返保存（默认恩赐池已接近 40 项上限，先裁剪再追加）。
  const withRule = freshConfig();
  withRule.boons = withRule.boons.slice(0, 5);
  withRule.boons.push({
    id: 'towerboon', name: '塔之赐', glyph: '塔', color: 0xffcf5c, desc: '', flavor: '', maxStacks: 3,
    effect: { kind: 'rule', key: 'towerDamagePct', value: 0.12 },
    exclusive: true,
    extraEffects: [{ kind: 'rule', key: 'towerRangePct', value: 0.05 }],
  });
  const round = normalizeGameConfig(JSON.parse(JSON.stringify(withRule)));
  const boon = round.boons.find((item) => item.id === 'towerboon');
  assert.equal(boon.effect.kind, 'rule');
  assert.equal(boon.effect.key, 'towerDamagePct');
  assert.equal(boon.exclusive, true);
  assert.equal(boon.extraEffects.length, 1);
});

test('牌组内容校验：重复卡牌、悬空起始牌组与非法数值', () => {
  const config = freshConfig();
  config.deck.cards.push({ ...config.deck.cards[0] });
  config.deck.startingDeck.push({ cardId: 'ghostCard', count: 1 });
  config.deck.enemies[0].hp = 0;
  config.deck.bosses[0].phase2 = [];
  const issues = validateGameConfig(config).filter((issue) => issue.section === 'deck' && issue.severity === 'error');
  assert.ok(issues.some((issue) => issue.message.includes('重复')));
  assert.ok(issues.some((issue) => issue.message.includes('ghostCard')));
  assert.ok(issues.some((issue) => issue.message.includes('生命必须大于 0')));
  assert.ok(issues.some((issue) => issue.message.includes('阶段 2')));
  // 默认牌组内容校验无错误。
  assert.equal(validateGameConfig(freshConfig()).filter((issue) => issue.section === 'deck').length, 0);
});

test('规则预设与随机化不改动任何规则组的启用与字段', () => {
  const base = enableAllGroups(freshConfig());
  base.rules.tower.spotCount = 9;
  base.rules.gamble.betMax = 333;
  base.rules.deck.floors = 15;
  const groupsBefore = JSON.stringify(cloneRuleGroups(base.rules));
  for (const presetId of ['balanced', 'relaxed', 'hardcore']) {
    const result = applyRulePreset(base, presetId);
    assert.equal(JSON.stringify(cloneRuleGroups(result.rules)), groupsBefore, `${presetId} 不应改动规则组`);
    assert.equal(result.rules.tower.spotCount, 9);
  }
  const randomized = randomizeGameplay(base, seededRng(20261228));
  const groupsAfter = cloneRuleGroups(randomized.rules);
  for (const group of RULE_GROUP_IDS) {
    assert.equal(groupsAfter[group].enabled, true, `${group} 启用状态不应被随机化改动`);
    for (const meta of RULE_FIELDS_BY_GROUP[group]) {
      if (meta.path === 'enabled') continue;
      if (group === 'pacing' && ['hpGrowthPerWave', 'dmgGrowthPerWave', 'clearGoldBase', 'clearGoldGrowth'].includes(meta.path)) continue;
      if (group === 'lootRules' && ['luckSoftCap', 'forgeReforgeCostBase'].includes(meta.path)) continue;
      assert.deepEqual(groupsAfter[group][meta.path], base.rules[group][meta.path], `${group}.${meta.path} 不应被随机化改动`);
    }
  }
  assert.equal(summarizeIssues(validateGameConfig(randomized)).errors, 0, JSON.stringify(validateGameConfig(randomized)));
  // 已启用的 pacing / lootRules 浮动后仍在范围内。
  assert.ok(randomized.rules.pacing.hpGrowthPerWave >= 1 && randomized.rules.pacing.hpGrowthPerWave <= 1.4);
  assert.ok(randomized.rules.lootRules.luckSoftCap >= 0 && randomized.rules.lootRules.luckSoftCap <= 200);
});

test('规则组生效门槛按玩法匹配', () => {
  const config = freshConfig();
  config.rules.mode = 'defense';
  config.rules.tower.enabled = true;
  assert.equal(isRuleGroupActive(config.rules, 'tower'), true);
  config.rules.mode = 'standard';
  assert.equal(isRuleGroupActive(config.rules, 'tower'), false, '塔防组在标准模式不生效');
  config.rules.tower.enabled = false;
  assert.equal(isRuleGroupActive(config.rules, 'tower'), false);
  // 已启用组与当前玩法不匹配时给出提醒但不报错。
  const mismatched = freshConfig();
  mismatched.rules.mode = 'standard';
  mismatched.rules.tower.enabled = true;
  const issues = validateGameConfig(mismatched);
  assert.ok(issues.some((issue) => issue.severity === 'warn' && issue.message.includes('塔防建造')));
  assert.equal(issues.filter((issue) => issue.severity === 'error').length, 0);
  // validateRuleGroups 可直接调用。
  const collected = [];
  validateRuleGroups(config.rules, (severity, message, path) => collected.push({ severity, message, path }));
  assert.equal(collected.length, 0);
  // 旧模板仍可构建并保持无错误。
  for (const id of ['standard', 'defense', 'bounty', 'challenge', 'endless']) {
    const built = buildGameFromTemplate(id, { id: `wp1-${id}`, title: `WP1-${id}` });
    assert.equal(built.version, 6);
    assert.equal(summarizeIssues(validateGameConfig(built)).errors, 0, `${id}: ${JSON.stringify(validateGameConfig(built))}`);
  }
});

test('操控偏好新增 11 个字段具备默认值与范围裁剪', () => {
  const defaults = normalizeControlPrefs(null);
  assert.deepEqual(defaults, DEFAULT_CONTROL_PREFS);
  assert.equal(defaults.hitStop, true);
  assert.equal(defaults.hitStopScale, 1);
  assert.equal(defaults.damageNumbers, 'all');
  assert.equal(defaults.shakeScale, 1);
  assert.equal(defaults.aimAssist, 0.6);
  assert.equal(defaults.touchDeadzone, 0.1);
  assert.equal(defaults.touchJoystickMode, 'floating');
  assert.equal(defaults.touchHaptic, false);
  assert.equal(defaults.gamepadSensitivity, 1);
  assert.equal(defaults.gamepadVibrateStrength, 1);
  assert.equal(defaults.gamepadInnerDeadzone, 0.08);

  const clamped = normalizeControlPrefs({
    hitStop: 0,
    hitStopScale: 99,
    damageNumbers: 'sometimes',
    shakeScale: 5,
    aimAssist: -3,
    touchDeadzone: 0.9,
    touchJoystickMode: 'weird',
    touchHaptic: 1,
    gamepadSensitivity: 9,
    gamepadVibrateStrength: -2,
    gamepadInnerDeadzone: 0,
  });
  assert.equal(clamped.hitStop, false);
  assert.equal(clamped.hitStopScale, 1.5);
  assert.equal(clamped.damageNumbers, 'all');
  assert.equal(clamped.shakeScale, 1);
  assert.equal(clamped.aimAssist, 0);
  assert.equal(clamped.touchDeadzone, 0.25);
  assert.equal(clamped.touchJoystickMode, 'floating');
  assert.equal(clamped.touchHaptic, true);
  assert.equal(clamped.gamepadSensitivity, 1.5);
  assert.equal(clamped.gamepadVibrateStrength, 0);
  assert.equal(clamped.gamepadInnerDeadzone, 0.04);
  const low = normalizeControlPrefs({ hitStopScale: -1, aimAssist: 2, touchDeadzone: 0, gamepadSensitivity: 0, gamepadInnerDeadzone: 1, damageNumbers: 'crit', touchJoystickMode: 'fixed' });
  assert.equal(low.hitStopScale, 0);
  assert.equal(low.aimAssist, 1);
  assert.equal(low.touchDeadzone, 0.05);
  assert.equal(low.gamepadSensitivity, 0.5);
  assert.equal(low.gamepadInnerDeadzone, 0.2);
  assert.equal(low.damageNumbers, 'crit');
  assert.equal(low.touchJoystickMode, 'fixed');
});

test('规则列表小数保留（编辑器夹取不取整）与稀有度词缀数列表回退不崩溃', () => {
  const metaOf = (group, path) => RULE_FIELD_META.find((item) => item.group === group && item.path === path);
  // 空投补给进度点：0.3 / 0.5 / 0.72 这类小数不得被取整成 0/1。
  const supplyMeta = metaOf('survivalTimeline', 'supplyAtPct');
  assert.deepEqual(normalizeRuleListValue(supplyMeta, [0.3, 0.5, 0.72]), [0.3, 0.5, 0.72]);
  assert.deepEqual(normalizeRuleListValue(supplyMeta, [0.72, 0.01, 0.97]), [0.05, 0.72, 0.95]);
  // 押注档位：0.25 / 0.5 / 1 保持原值并升序。
  const betMeta = metaOf('gamble', 'betSteps');
  assert.deepEqual(normalizeRuleListValue(betMeta, [0.5, 0.25, 1]), [0.25, 0.5, 1]);
  // 精确保留 4 位小数。
  assert.deepEqual(normalizeRuleListValue({ itemMin: 0, itemMax: 1 }, [0.123456]), [0.1235]);

  // 稀有度词缀数（rareList）默认值为 null：长度不符或非数组时回退 null，不再抛 TypeError。
  for (const bad of [[0, 1, 2, 3], [], [0, 1, 2, 3, 4, 5], 'oops', 5]) {
    const config = createDefaultGameConfig();
    config.rules.lootRules.enabled = true;
    config.rules.lootRules.rarityAffixCount = bad;
    const parsed = parseGameConfig(JSON.stringify(config));
    assert.equal(parsed.ok, true);
    assert.equal(parsed.config.rules.lootRules.rarityAffixCount, null, `非法稀有度词缀数 ${JSON.stringify(bad)} 应回退 null`);
  }
  const valid = createDefaultGameConfig();
  valid.rules.lootRules.rarityAffixCount = [0, 1, 2, 2, 3];
  assert.deepEqual(parseGameConfig(JSON.stringify(valid)).config.rules.lootRules.rarityAffixCount, [0, 1, 2, 2, 3]);
});

test('牌组卡牌归一化按编号匹配默认卡，新增卡不再按下标继承错位数值', () => {
  const config = createDefaultGameConfig();
  config.rules.mode = 'deck';
  config.deck.cards = [
    { id: 'brandNew', name: '新牌', glyph: '新', color: 0xffffff, rarity: 0, type: 'attack', cost: 1, target: 'enemy', values: { damage: 6 }, desc: '', flavor: '' },
  ];
  config.deck.startingDeck = [{ cardId: 'brandNew', count: 5 }];
  const parsed = parseGameConfig(JSON.stringify(config));
  assert.equal(parsed.ok, true);
  const card = parsed.config.deck.cards.find((item) => item.id === 'brandNew');
  assert.ok(card);
  assert.deepEqual(card.values, { damage: 6 }, '新卡只保留自身数值，不继承默认卡池按下标错位的数值');
});
