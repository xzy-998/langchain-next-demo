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
];

test('默认配置为当前版本且特色开关默认全部开启', () => {
  const config = createDefaultGameConfig();
  assert.equal(config.version, CURRENT_GAME_VERSION);
  assert.equal(CURRENT_GAME_VERSION, 2);
  for (const flag of FEATURE_FLAGS) {
    assert.equal(config.rules[flag], true, `${flag} 默认应为 true`);
  }
  assert.deepEqual(config.rules, DEFAULT_MODE_RULES);
});

test('v1 旧配置迁移到 v2 并保留已有旧字段', () => {
  const legacy = {
    version: 1,
    meta: { id: 'legacy-game', title: '旧作' },
    rules: {
      mode: 'defense',
      coreHp: 900,
      towerCount: 3,
      killStreakEnabled: false,
    },
  };
  const config = normalizeGameConfig(legacy);
  assert.equal(config.version, CURRENT_GAME_VERSION);
  assert.equal(config.meta.id, 'legacy-game');
  assert.equal(config.rules.mode, 'defense');
  assert.equal(config.rules.coreHp, 900);
  assert.equal(config.rules.towerCount, 3);
  assert.equal(config.rules.killStreakEnabled, false);
  assert.equal(config.rules.towerKindsEnabled, true);
  assert.equal(config.rules.towerRadius, DEFAULT_MODE_RULES.towerRadius);
  assert.equal(config.rules.towerKindMode, 'cycle');
  assert.equal(config.rules.survivalEnemyCap, DEFAULT_MODE_RULES.survivalEnemyCap);
  assert.equal(config.rules.survivalSupplyInterval, 15);
  assert.equal(config.rules.survivalSupplyPacks, 3);
  assert.equal(config.rules.bountyModifierCount, 4);
  assert.equal(config.rules.bountyModifierStrength, 1);
  assert.equal(config.rules.killStreakStep, 15);
  assert.equal(config.rules.killStreakReward, 12);
});

test('归一化会裁剪越界参数并校验枚举', () => {
  const config = normalizeGameConfig({
    version: 2,
    rules: {
      mode: 'survival',
      towerKindMode: 'unknown',
      survivalEnemyCap: 999,
      survivalSupplyInterval: 1,
      survivalSupplyHealPct: 5,
      survivalEliteAtPct: 0,
      bountyModifierCount: 9,
      bountyModifierStrength: -3,
      killStreakStep: 1,
      killStreakReward: 9999,
    },
  });
  assert.equal(config.rules.towerKindMode, 'cycle');
  assert.equal(config.rules.survivalEnemyCap, 80);
  assert.equal(config.rules.survivalSupplyInterval, 5);
  assert.equal(config.rules.survivalSupplyHealPct, 0.5);
  assert.equal(config.rules.survivalEliteAtPct, 0.2);
  assert.equal(config.rules.bountyModifierCount, 4);
  assert.equal(config.rules.bountyModifierStrength, 0);
  assert.equal(config.rules.killStreakStep, 5);
  assert.equal(config.rules.killStreakReward, 200);
});

test('配置序列化与解析可完整往返', () => {
  const config = createDefaultGameConfig();
  config.rules.towerKindMode = 'frost';
  config.rules.towerRadius = 220;
  config.rules.killStreakStep = 20;
  config.rules.bountyModifierCount = 2;
  config.rules.bountyModifierStrength = 1.5;
  const parsed = parseGameConfig(JSON.stringify(config));
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;
  assert.equal(parsed.config.version, CURRENT_GAME_VERSION);
  assert.equal(parsed.config.rules.towerKindMode, 'frost');
  assert.equal(parsed.config.rules.towerRadius, 220);
  assert.equal(parsed.config.rules.killStreakStep, 20);
  assert.equal(parsed.config.rules.bountyModifierCount, 2);
  assert.equal(parsed.config.rules.bountyModifierStrength, 1.5);
  assert.equal(parseGameConfig('{ bad json').ok, false);
});

test('玩法类型与塔型枚举校验', () => {
  assert.equal(GAMEPLAY_MODES.length, 5);
  for (const mode of GAMEPLAY_MODES) {
    assert.equal(isGameplayMode(mode.id), true);
    assert.equal(getGameplayMode(mode.id).id, mode.id);
  }
  assert.equal(isGameplayMode('unknown'), false);
  assert.equal(getGameplayMode('unknown').id, 'standard');
  assert.equal(isTowerKindMode('cycle'), true);
  assert.equal(isTowerKindMode('cannon'), true);
  assert.equal(isTowerKindMode('basic'), false);
  assert.equal(isTowerKindMode(3), false);
});

test('全部模板生成当前版本配置且玩法匹配', () => {
  for (const template of GAME_TEMPLATES) {
    const config = buildGameFromTemplate(template.id, { id: 'test-game', title: '测试作品' });
    assert.equal(config.version, CURRENT_GAME_VERSION, `${template.id} 版本应为当前版本`);
    if (template.mode !== 'any') {
      assert.equal(config.rules.mode, template.mode, `${template.id} 玩法应为 ${template.mode}`);
    }
    for (const flag of FEATURE_FLAGS) {
      assert.equal(config.rules[flag], true, `${template.id} 的 ${flag} 默认应开启`);
    }
  }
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
