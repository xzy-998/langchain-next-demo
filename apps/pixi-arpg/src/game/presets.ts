import type { CombatStyle, GameConfig, ModeRules, TowerKindMode } from './types.ts';
import { createDefaultGameConfig, normalizeGameConfig } from './schema.ts';
import { DEFAULT_MODE_RULES } from './modes.ts';
import { cloneRuleGroups } from './rule-groups.ts';
import { DAILY_MODIFIERS, type DailyModifierId } from './daily.ts';
import { CHALLENGE_MODIFIER_LIMIT } from './challenge.ts';
import { getGameTemplate } from '../studio/templates.ts';

export type RulePresetId = 'balanced' | 'relaxed' | 'hardcore';

export interface RulePresetDef {
  id: RulePresetId;
  name: string;
  glyph: string;
  tagline: string;
  description: string;
}

export const RULE_PRESETS: RulePresetDef[] = [
  {
    id: 'balanced',
    name: '均衡默认',
    glyph: '衡',
    tagline: '恢复标准数值',
    description: '按当前玩法与流派恢复默认规则、主角属性与难度成长，保留标题、主题、波次与恩赐内容；挑战模式下挑战词缀恢复为模板默认。',
  },
  {
    id: 'relaxed',
    name: '轻松畅玩',
    glyph: '逸',
    tagline: '更耐打、成长更缓',
    description: '提高生命与防御，降低怪物成长和精英倍率，并放宽各玩法的核心压制参数；挑战模式下保留当前挑战词缀。',
  },
  {
    id: 'hardcore',
    name: '硬核挑战',
    glyph: '砺',
    tagline: '高压生存与输出',
    description: '抬高难度成长与精英倍率，压缩容错与悬赏时间，适合已经熟悉操作的挑战者；挑战模式下保留当前挑战词缀。',
  },
];

// 按当前配置复制一份可安全修改的配置对象。
function cloneConfig(config: GameConfig): GameConfig {
  return JSON.parse(JSON.stringify(config)) as GameConfig;
}

// 将数值四舍五入到指定小数位，减少预设调整后的浮点噪声。
function roundTo(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// 规则预设中保留的特色开关与塔型策略键，避免重置数值时关闭作者选择的玩法特色。
const PRESERVED_RULE_SWITCHES: Array<
  keyof Pick<
    ModeRules,
    | 'killStreakEnabled'
    | 'towerKindsEnabled'
    | 'coreRepairEnabled'
    | 'survivalSupplyEnabled'
    | 'survivalEliteSurgeEnabled'
    | 'survivalBarrageEnabled'
    | 'bountyModifierEnabled'
    | 'bountyLootEnabled'
    | 'bossRushBlessingEnabled'
    | 'altarEnabled'
    | 'eliteAffixEnabled'
    | 'legendaryAffixEnabled'
    | 'autoEquipEnabled'
    | 'waveEventsEnabled'
    | 'gateCurseEnabled'
    | 'endlessBossEnabled'
  >
> = [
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

// 按作品模板获取预设基准数值：已知模板沿用其专属调校（含标准模板 buildStandard 的线性成长归零等调校），其余使用标准基板。
function presetBaseline(config: GameConfig, templateId?: string): GameConfig {
  if (!templateId || templateId === 'imported' || templateId === 'blank') {
    return createDefaultGameConfig();
  }
  const template = getGameTemplate(templateId);
  if (template.id !== templateId) return createDefaultGameConfig();
  return template.build({ id: config.meta.id, title: config.meta.title });
}

// 应用规则数值预设：保留作品内容、特色开关与塔型策略，只重置或缩放玩法、主角与难度数值。
export function applyRulePreset(config: GameConfig, presetId: RulePresetId, templateId?: string): GameConfig {
  const defaults = presetBaseline(config, templateId);
  const next = cloneConfig(config);
  const currentRules = next.rules;
  const mode = currentRules.mode;
  const combatStyle = currentRules.combatStyle;
  const obstacleCount = currentRules.obstacleCount;
  next.player = { ...defaults.player };
  next.scaling = { ...defaults.scaling };
  const rules: ModeRules = {
    ...DEFAULT_MODE_RULES,
    ...defaults.rules,
    mode,
    combatStyle,
    obstacleCount,
    towerKindMode: currentRules.towerKindMode,
  };
  for (const key of PRESERVED_RULE_SWITCHES) rules[key] = currentRules[key];
  // 规则组属于玩法特色：预设只重置或缩放旧数值，不修改任何规则组的 enabled 与组内字段。
  Object.assign(rules, cloneRuleGroups(currentRules));
  // 挑战词缀属于构筑选择而非可缩放数值：缩放预设保留当前词缀，均衡预设回退模板默认。
  if (presetId !== 'balanced' && mode === 'challenge') rules.challengeModifierIds = [...currentRules.challengeModifierIds];
  next.rules = rules;
  if (presetId === 'balanced') return normalizeGameConfig(next);

  if (presetId === 'relaxed') {
    const p = next.player;
    p.baseHp = Math.min(100000, Math.round(p.baseHp * 1.3));
    p.baseAttack = Math.min(10000, Math.round(p.baseAttack * 1.15));
    p.baseDefense = Math.min(5000, p.baseDefense + 6);
    p.levelHealPct = roundTo(Math.min(1, p.levelHealPct + 0.05));
    p.waveHealPct = roundTo(Math.min(1, p.waveHealPct + 0.05));
    next.scaling.enemyHpPerWave = roundTo(next.scaling.enemyHpPerWave * 0.78);
    next.scaling.enemyDamagePerWave = roundTo(next.scaling.enemyDamagePerWave * 0.78);
    next.scaling.eliteHpMult = roundTo(next.scaling.eliteHpMult * 0.88);
    next.scaling.eliteDamageMult = roundTo(next.scaling.eliteDamageMult * 0.88);
    next.scaling.bossHpMult = roundTo(next.scaling.bossHpMult * 0.85);
    next.scaling.bossDamageMult = roundTo(next.scaling.bossDamageMult * 0.85);
    const rules = next.rules;
    rules.killStreakReward = Math.round(rules.killStreakReward * 1.2);
    if (mode === 'defense') {
      rules.coreHp = Math.round(rules.coreHp * 1.3);
      rules.coreRegen = Math.max(rules.coreRegen, 0.01);
      rules.towerDamage = Math.round(rules.towerDamage * 1.25);
    } else if (mode === 'survival') {
      rules.survivalSeconds = Math.max(15, Math.round(rules.survivalSeconds * 0.85));
      rules.survivalSupplyInterval = Math.max(5, Math.round(rules.survivalSupplyInterval * 0.8));
      rules.survivalSupplyHealPct = roundTo(Math.min(0.5, rules.survivalSupplyHealPct + 0.05));
    } else if (mode === 'bounty') {
      rules.bountySeconds = Math.round(rules.bountySeconds * 1.2);
      rules.bountyModifierStrength = roundTo(rules.bountyModifierStrength * 0.85);
    } else if (mode === 'bossrush') {
      rules.bossRushHealPct = roundTo(Math.min(1, rules.bossRushHealPct + 0.1));
    } else if (mode === 'escort') {
      rules.escortDuration = Math.max(15, Math.round(rules.escortDuration * 0.88));
      rules.escortFlameHp = Math.round(rules.escortFlameHp * 1.3);
      rules.escortSpawnInterval = roundTo(rules.escortSpawnInterval * 1.1);
    } else if (mode === 'capture') {
      rules.captureSeconds = Math.max(2, roundTo(rules.captureSeconds * 0.85));
      rules.captureTimeLimit = Math.round(rules.captureTimeLimit * 1.25);
      rules.captureSpawnInterval = roundTo(rules.captureSpawnInterval * 1.1);
    } else if (mode === 'gate') {
      rules.gateCurseEnabled = false;
    } else if (mode === 'challenge') {
      rules.challengeSeconds = Math.min(1800, Math.round(rules.challengeSeconds * 1.25));
    } else if (mode === 'endless') {
      rules.endlessElitePerCycle = Math.max(0, rules.endlessElitePerCycle - 1);
    }
  } else {
    const p = next.player;
    p.baseHp = Math.max(10, Math.round(p.baseHp * 0.85));
    p.baseDefense = Math.max(0, Math.round(p.baseDefense * 0.8));
    next.scaling.enemyHpPerWave = roundTo(next.scaling.enemyHpPerWave * 1.25);
    next.scaling.enemyDamagePerWave = roundTo(next.scaling.enemyDamagePerWave * 1.25);
    next.scaling.eliteHpMult = roundTo(next.scaling.eliteHpMult * 1.15);
    next.scaling.eliteDamageMult = roundTo(next.scaling.eliteDamageMult * 1.15);
    next.scaling.bossHpMult = roundTo(next.scaling.bossHpMult * 1.15);
    next.scaling.bossDamageMult = roundTo(next.scaling.bossDamageMult * 1.12);
    const rules = next.rules;
    rules.killStreakReward = Math.round(rules.killStreakReward * 0.85);
    if (mode === 'defense') {
      rules.coreHp = Math.max(100, Math.round(rules.coreHp * 0.8));
    } else if (mode === 'survival') {
      rules.survivalInterval = roundTo(Math.max(0.25, rules.survivalInterval * 0.9));
      rules.survivalEnemyCap = Math.min(80, rules.survivalEnemyCap + 4);
      rules.survivalEliteAtPct = roundTo(Math.max(0.2, rules.survivalEliteAtPct - 0.1));
    } else if (mode === 'bounty') {
      rules.bountySeconds = Math.max(10, Math.round(rules.bountySeconds * 0.85));
      rules.bountyModifierStrength = roundTo(Math.min(2, rules.bountyModifierStrength * 1.15));
    } else if (mode === 'bossrush') {
      rules.bossRushHealPct = roundTo(rules.bossRushHealPct * 0.75);
    } else if (mode === 'escort') {
      rules.escortDuration = Math.round(rules.escortDuration * 1.1);
      rules.escortFlameHp = Math.max(50, Math.round(rules.escortFlameHp * 0.82));
      rules.escortSpawnInterval = roundTo(Math.max(0.25, rules.escortSpawnInterval * 0.9));
    } else if (mode === 'capture') {
      rules.captureSeconds = roundTo(Math.min(120, rules.captureSeconds * 1.15));
      rules.captureTimeLimit = Math.max(10, Math.round(rules.captureTimeLimit * 0.85));
      rules.captureSpawnInterval = roundTo(Math.max(0.25, rules.captureSpawnInterval * 0.9));
    } else if (mode === 'gate') {
      rules.gateCurseEnabled = true;
    } else if (mode === 'challenge') {
      rules.challengeSeconds = Math.max(30, Math.round(rules.challengeSeconds * 0.85));
    } else if (mode === 'endless') {
      rules.endlessExtraPerCycle = Math.min(10, rules.endlessExtraPerCycle + 1);
      rules.endlessElitePerCycle = Math.min(3, rules.endlessElitePerCycle + 1);
    }
  }
  return normalizeGameConfig(next);
}

// 生成指定范围内的随机整数。
function randomInt(rng: () => number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.floor(min + rng() * (max - min + 1))));
}

// 生成指定范围内的随机浮点数并四舍五入到指定小数位。
function randomFloat(rng: () => number, min: number, max: number, digits = 2): number {
  return roundTo(min + rng() * (max - min), digits);
}

// 从候选列表中随机抽取一项。
function pickOne<T>(rng: () => number, items: T[]): T {
  return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
}

// 随机生成一套保持在合理区间内的玩法与战斗参数，保留现有内容编排与主题。
export function randomizeGameplay(config: GameConfig, rng: () => number = Math.random): GameConfig {
  const defaults = createDefaultGameConfig();
  const next = cloneConfig(config);
  const mode = next.rules.mode;
  const styles: CombatStyle[] = ['ember', 'frost', 'storm', 'shadow', 'bow'];
  const towerModes: TowerKindMode[] = ['cycle', 'rapid', 'cannon', 'frost'];
  const rules = next.rules;
  rules.combatStyle = pickOne(rng, styles);
  rules.obstacleCount = randomInt(rng, 0, 5);
  rules.killStreakStep = randomInt(rng, 8, 25);
  rules.killStreakReward = randomInt(rng, 8, 24);
  rules.altarInterval = randomInt(rng, 2, 5);
  if (mode === 'defense') {
    rules.coreHp = randomInt(rng, 16, 36) * 50;
    rules.coreRegen = pickOne(rng, [0, 0.005, 0.01, 0.02]);
    rules.towerCount = randomInt(rng, 2, 4);
    rules.towerDamage = randomInt(rng, 20, 46);
    rules.towerInterval = randomFloat(rng, 0.6, 1.1);
    rules.towerRadius = randomInt(rng, 35, 55) * 4;
    rules.towerKindMode = pickOne(rng, towerModes);
  } else if (mode === 'survival') {
    rules.survivalSeconds = randomInt(rng, 12, 20) * 5;
    rules.survivalInterval = randomFloat(rng, 0.9, 1.5);
    rules.survivalBatch = randomInt(rng, 2, 4);
    rules.survivalEnemyCap = randomInt(rng, 14, 24) * 2;
    rules.survivalSupplyInterval = randomInt(rng, 10, 20);
    rules.survivalSupplyPacks = randomInt(rng, 2, 4);
    rules.survivalSupplyHealPct = randomFloat(rng, 0.08, 0.16);
    rules.survivalEliteAtPct = randomFloat(rng, 0.35, 0.55);
  } else if (mode === 'bounty') {
    rules.bountyContracts = randomInt(rng, 3, 6);
    rules.bountyTargets = randomInt(rng, 2, 4);
    rules.bountySeconds = randomInt(rng, 7, 12) * 5;
    rules.bountyModifierCount = randomInt(rng, 2, 4);
    rules.bountyModifierStrength = randomFloat(rng, 0.8, 1.3);
  } else if (mode === 'bossrush') {
    rules.bossRushHealPct = randomFloat(rng, 0.2, 0.4);
  } else if (mode === 'escort') {
    rules.escortDuration = randomInt(rng, 12, 18) * 5;
    rules.escortFlameHp = randomInt(rng, 10, 18) * 50;
    rules.escortSpawnInterval = randomFloat(rng, 1.1, 1.9);
    rules.escortSpawnBatch = randomInt(rng, 2, 4);
  } else if (mode === 'capture') {
    rules.captureZones = randomInt(rng, 2, 3);
    rules.captureSeconds = randomInt(rng, 8, 16);
    rules.captureRadius = randomInt(rng, 25, 34) * 4;
    rules.captureTimeLimit = randomInt(rng, 24, 36) * 5;
    rules.captureSpawnInterval = randomFloat(rng, 1.2, 2);
  } else if (mode === 'gate') {
    rules.gateChoices = randomInt(rng, 2, 4);
  } else if (mode === 'challenge') {
    rules.challengeSeconds = randomInt(rng, 24, 48) * 10;
    // 随机抽取 1–3 条不重复挑战词缀，数量不超过挑战模式上限。
    const pool: DailyModifierId[] = DAILY_MODIFIERS.map((item) => item.id);
    const picked: DailyModifierId[] = [];
    const count = randomInt(rng, 1, Math.min(3, CHALLENGE_MODIFIER_LIMIT));
    while (picked.length < count && pool.length > 0) {
      const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
      const [id] = pool.splice(index, 1);
      picked.push(id);
    }
    rules.challengeModifierIds = picked;
  } else if (mode === 'endless') {
    rules.endlessExtraPerCycle = randomInt(rng, 0, 4);
    rules.endlessElitePerCycle = randomInt(rng, 0, 2);
  }
  const p = next.player;
  p.baseAttack = Math.max(8, Math.round(defaults.player.baseAttack * randomFloat(rng, 0.88, 1.16)));
  p.baseHp = Math.round(defaults.player.baseHp * randomFloat(rng, 0.88, 1.18));
  p.baseDefense = Math.max(0, Math.round(defaults.player.baseDefense + randomFloat(rng, -1, 5)));
  p.baseCrit = Math.min(0.6, randomFloat(rng, 0.08, 0.16));
  p.baseCritDamage = randomFloat(rng, 1.6, 2.1);
  p.attackInterval = roundTo(defaults.player.attackInterval * randomFloat(rng, 0.9, 1.1), 3);
  p.moveSpeed = Math.max(180, Math.round(defaults.player.moveSpeed * randomFloat(rng, 0.92, 1.12)));
  p.qCooldown = roundTo(defaults.player.qCooldown * randomFloat(rng, 0.88, 1.15), 2);
  p.eCooldown = roundTo(defaults.player.eCooldown * randomFloat(rng, 0.88, 1.15), 2);
  p.qMult = roundTo(defaults.player.qMult * randomFloat(rng, 0.9, 1.15), 2);
  p.eMult = roundTo(defaults.player.eMult * randomFloat(rng, 0.9, 1.15), 2);
  next.scaling.enemyHpPerWave = roundTo(defaults.scaling.enemyHpPerWave * randomFloat(rng, 0.85, 1.2), 3);
  next.scaling.enemyDamagePerWave = roundTo(defaults.scaling.enemyDamagePerWave * randomFloat(rng, 0.85, 1.2), 3);
  next.scaling.eliteHpMult = roundTo(defaults.scaling.eliteHpMult * randomFloat(rng, 0.9, 1.15), 2);
  next.scaling.eliteDamageMult = roundTo(defaults.scaling.eliteDamageMult * randomFloat(rng, 0.9, 1.15), 2);
  next.scaling.bossHpMult = roundTo(defaults.scaling.bossHpMult * randomFloat(rng, 0.9, 1.12), 2);
  next.scaling.bossDamageMult = roundTo(defaults.scaling.bossDamageMult * randomFloat(rng, 0.9, 1.12), 2);
  // 规则组保持启用状态与专属模板组不变，仅对已启用的 pacing / lootRules 做小幅数值浮动。
  if (rules.pacing.enabled) {
    rules.pacing.hpGrowthPerWave = roundTo(defaults.rules.pacing.hpGrowthPerWave * randomFloat(rng, 0.92, 1.08), 3);
    rules.pacing.dmgGrowthPerWave = roundTo(defaults.rules.pacing.dmgGrowthPerWave * randomFloat(rng, 0.92, 1.08), 3);
    rules.pacing.clearGoldBase = randomInt(rng, 14, 26);
    rules.pacing.clearGoldGrowth = randomInt(rng, 3, 6);
  }
  if (rules.lootRules.enabled) {
    rules.lootRules.luckSoftCap = randomInt(rng, 40, 80);
    rules.lootRules.forgeReforgeCostBase = randomInt(rng, 40, 80);
  }
  return normalizeGameConfig(next);
}
