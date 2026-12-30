import type { BoonCounts, BoonDef, BoonEffect, GameConfig, Item, PlayerStats, RuleBoonKey, SlotId, StatKey } from './types.ts';
import type { Rng } from './rng.ts';
import { SLOT_ORDER } from './config.ts';
import { countSetPieces } from './affixes.ts';
import { collectRuleBonus, isRuleGroupActive } from './rule-meta.ts';
import { isTowerBuildPath } from './towers.ts';

export const BASE_CRIT_DAMAGE = 1.6;

/** 当前生效的一条恩赐：直接拥有的按层数计；`requires` 满足而自动激活的按 1 层计（auto=true）。 */
export interface ActiveBoon {
  boon: BoonDef;
  stacks: number;
  auto: boolean;
}

/**
 * 计算当前生效的全部恩赐：先收集直接拥有（层数 > 0，夹在 maxStacks 以内）的恩赐，
 * 再检查带 `requires` 的恩赐——两个前置恩赐都已拥有（层数 > 0）且自身尚未拥有时自动激活 1 层。
 */
export function collectActiveBoons(boons: readonly BoonDef[], owned: BoonCounts): ActiveBoon[] {
  const active: ActiveBoon[] = [];
  for (const boon of boons) {
    const stacks = Math.min(boon.maxStacks, Math.max(0, owned[boon.id] ?? 0));
    if (stacks > 0) active.push({ boon, stacks, auto: false });
  }
  for (const boon of boons) {
    if (!boon.requires || boon.requires.length < 2) continue;
    if ((owned[boon.id] ?? 0) > 0) continue;
    const [first, second] = boon.requires;
    if ((owned[first] ?? 0) > 0 && (owned[second] ?? 0) > 0) {
      active.push({ boon, stacks: Math.min(boon.maxStacks, 1), auto: true });
    }
  }
  return active;
}

/**
 * 汇总当前生效恩赐提供的规则加成（rule 类型主效果与 extraEffects 均按层数累加）。
 * 未在 `boons` 列表中的恩赐编号会被忽略。
 */
export function computeRuleBonus(boons: readonly BoonDef[], owned: BoonCounts): Partial<Record<RuleBoonKey, number>> {
  const active = collectActiveBoons(boons, owned).map((entry) => ({ id: entry.boon.id, stacks: entry.stacks }));
  return collectRuleBonus(boons as unknown as Parameters<typeof collectRuleBonus>[0], active);
}

const STAT_KEYS: StatKey[] = [
  'attack',
  'maxHp',
  'defense',
  'crit',
  'critDamage',
  'attackSpeed',
  'moveSpeed',
  'skillPower',
  'cooldown',
  'lifesteal',
  'bossDamage',
];

// 计算从当前等级升到下一级所需经验。
export function xpForLevel(level: number, config: GameConfig): number {
  const tuning = config.player;
  return Math.floor(tuning.xpBase * Math.pow(Math.max(1, level), tuning.xpExponent));
}

// 汇总当前等级、装备与恩赐加成后的完整角色属性；extraBoons 用于传入模板专属恩赐（如共鸣恩赐）。
export function computeStats(
  level: number,
  equipped: Partial<Record<SlotId, Item>>,
  boons: BoonCounts,
  config: GameConfig,
  extraBoons: readonly BoonDef[] = [],
): PlayerStats {
  const tuning = config.player;
  const stats: PlayerStats = {
    attack: tuning.baseAttack + (level - 1) * tuning.attackGrowth,
    maxHp: tuning.baseHp + (level - 1) * tuning.hpGrowth,
    defense: tuning.baseDefense + (level - 1) * tuning.defenseGrowth,
    crit: tuning.baseCrit,
    critDamage: tuning.baseCritDamage,
    attackSpeed: 1,
    moveSpeed: 1,
    skillPower: 1,
    cooldown: 0,
    lifesteal: 0,
    bossDamage: 0,
    damageReduction: 0,
    healOnKill: 0,
    goldGain: 0,
    xpGain: 0,
    executeDamage: 0,
    frostAmplify: 0,
    towerPower: 0,
  };

  for (const slot of SLOT_ORDER) {
    const item = equipped[slot];
    if (!item) continue;
    const itemStats = item.stats;
    for (const key of STAT_KEYS) {
      stats[key] += itemStats[key] ?? 0;
    }
  }

  const multipliers: Record<StatKey, number> = {
    attack: 1,
    maxHp: 1,
    defense: 1,
    crit: 1,
    critDamage: 1,
    attackSpeed: 1,
    moveSpeed: 1,
    skillPower: 1,
    cooldown: 1,
    lifesteal: 1,
    bossDamage: 1,
  };

  // 直接拥有的恩赐与 requires 自动激活的恩赐（如共鸣恩赐）一起结算；主效果与 extraEffects 均按层数生效。
  const allBoons = [...config.boons, ...extraBoons];
  const applyEffect = (effect: BoonEffect, stacks: number): void => {
    if (effect.kind === 'stat') {
      if (effect.mode === 'multiply') {
        multipliers[effect.key] *= 1 + effect.value * stacks;
      } else {
        stats[effect.key] += effect.value * stacks;
      }
    } else if (effect.kind === 'special') {
      stats[effect.key] += effect.value * stacks;
    }
    // 规则类恩赐不改角色面板，由 computeRuleBonus 汇总后在对应子系统中读取。
  };
  for (const entry of collectActiveBoons(allBoons, boons)) {
    applyEffect(entry.boon.effect, entry.stacks);
    for (const extra of entry.boon.extraEffects ?? []) applyEffect(extra, entry.stacks);
  }
  for (const key of STAT_KEYS) {
    stats[key] *= multipliers[key];
  }

  // 套装三件档属性加成：烬火攻击 +12%、霜息防御 +25%、雷鸣攻速 +12%。
  const sets = countSetPieces(equipped);
  if (sets.ember >= 3) stats.attack *= 1.12;
  if (sets.frost >= 3) stats.defense *= 1.25;
  if (sets.storm >= 3) stats.attackSpeed *= 1.12;

  stats.crit = Math.min(tuning.critCap, Math.max(0, stats.crit));
  stats.critDamage = Math.max(1, stats.critDamage);
  stats.attackSpeed = Math.min(tuning.attackSpeedCap, Math.max(0.2, stats.attackSpeed));
  stats.moveSpeed = Math.min(tuning.moveSpeedCap, Math.max(0.2, stats.moveSpeed));
  stats.skillPower = Math.max(0.1, stats.skillPower);
  stats.cooldown = Math.min(tuning.cooldownCap, Math.max(0, stats.cooldown));
  stats.lifesteal = Math.min(tuning.lifestealCap, Math.max(0, stats.lifesteal));
  stats.bossDamage = Math.max(0, stats.bossDamage);
  stats.damageReduction = Math.min(tuning.damageReductionCap, Math.max(0, stats.damageReduction));
  stats.healOnKill = Math.max(0, stats.healOnKill);
  stats.goldGain = Math.max(0, stats.goldGain);
  stats.xpGain = Math.max(0, stats.xpGain);
  stats.executeDamage = Math.max(0, stats.executeDamage);
  stats.frostAmplify = Math.max(0, stats.frostAmplify);
  stats.towerPower = Math.max(0, stats.towerPower);
  return stats;
}

// 计算角色综合战力，用于界面展示与成长反馈。
export function calcPower(stats: PlayerStats): number {
  return Math.max(
    1,
    Math.round(
      50 +
        stats.attack * 2.4 +
        stats.maxHp * 0.28 +
        stats.defense * 2.8 +
        stats.crit * 260 +
        Math.max(0, stats.critDamage - BASE_CRIT_DAMAGE) * 60 +
        (stats.attackSpeed - 1) * 180 +
        Math.max(0, stats.moveSpeed - 1) * 90 +
        (stats.skillPower - 1) * 120 +
        stats.cooldown * 100 +
        stats.lifesteal * 180 +
        stats.bossDamage * 50 +
        stats.damageReduction * 500 +
        stats.healOnKill * 400 +
        stats.goldGain * 40 +
        stats.xpGain * 50 +
        stats.executeDamage * 50 +
        stats.frostAmplify * 90 +
        stats.towerPower * 80,
    ),
  );
}

// 计算一次攻击的最终伤害，包含技能倍率、暴击加成与首领增伤。
export function rollDamage(
  rng: Rng,
  stats: PlayerStats,
  multiplier: number,
  options: { skill?: boolean; boss?: boolean; critBonus?: number; damageMult?: number } = {},
): { amount: number; crit: boolean } {
  let damage = stats.attack * multiplier * (options.damageMult ?? 1);
  if (options.skill) damage *= stats.skillPower;
  if (options.boss) damage *= 1 + stats.bossDamage;
  damage *= rng.range(0.92, 1.08);
  const critChance = Math.min(1, Math.max(0, stats.crit + (options.critBonus ?? 0)));
  const crit = rng.next() < critChance;
  if (crit) damage *= stats.critDamage;
  return { amount: Math.max(1, Math.round(damage)), crit };
}

// 对生命低于阈值的敌人应用处决增伤；threshold 默认 0.3，可由共鸣恩赐 executeThresholdBonus 抬高。
export function applyExecute(stats: PlayerStats, hpRatio: number, amount: number, threshold = 0.3): number {
  if (hpRatio > Math.max(0.05, threshold) || stats.executeDamage <= 0) return amount;
  return Math.max(1, Math.round(amount * (1 + stats.executeDamage)));
}

// 按防御值与减伤比例折算角色承受的伤害。
export function mitigateDamage(rawDamage: number, defense: number, damageReduction = 0): number {
  const reduced = rawDamage * (100 / (100 + Math.max(0, defense) * 2.4));
  const finalDamage = reduced * (1 - Math.min(0.95, Math.max(0, damageReduction)));
  return Math.max(1, Math.round(finalDamage));
}

// 计算指定技能的冷却时间（已计入冷却缩减）。
export function cooldownOf(baseCooldown: number, cooldownReduction: number): number {
  return baseCooldown * (1 - Math.min(0.5, Math.max(0, cooldownReduction)));
}

// 从配置恩赐池中随机抽取未满层的选项；按当前玩法与流派过滤掉当前无效的恩赐。
// allowExclusive：允许经三选一池给出的专属恩赐 id（如赌坊模式给出 GAMBLE_EXCLUSIVE_IDS），默认不放开。
export function drawBoons(
  rng: Rng,
  config: GameConfig,
  boons: BoonCounts,
  count = 3,
  allowExclusive: readonly string[] = [],
): BoonDef[] {
  const rules = config.rules;
  // 规则组直接生成首领的玩法同样视为有首领遭遇：据点达标、护送分段与搜打撤猎场主都不依赖波次里的 boss- 条目。
  // 搜打撤猎场主在 houndmasterAt=1 时与撤离倒计时同时结束，按运行期口径不会登场，因此仅在时间点小于 1 时计入。
  const ruleGroupBoss =
    (rules.mode === 'capture' &&
      isRuleGroupActive(rules, 'captureScore') &&
      Math.round(rules.captureZones) >= Math.max(1, Math.round(rules.captureScore.bossAtCaptures))) ||
    (rules.mode === 'escort' && isRuleGroupActive(rules, 'escortPush')) ||
    (rules.mode === 'bounty' && isRuleGroupActive(rules, 'extraction') && rules.extraction.houndmasterAt < 1);
  // 波次里的 boss- 条目只对波次驱动玩法生效：非波次玩法（占领据点/护送/搜打撤）与关闭牌组规则组的牌组模式不读取波次编排；
  // 守护核心也改为按波次中确有首领条目判断，不再无条件视为存在首领遭遇。
  const waveDrivenBoss =
    rules.mode === 'standard' ||
    rules.mode === 'bossrush' ||
    rules.mode === 'defense' ||
    rules.mode === 'gate' ||
    rules.mode === 'challenge' ||
    rules.mode === 'endless' ||
    rules.mode === 'gamble' ||
    (rules.mode === 'deck' && !rules.deck.enabled);
  const hasBossEncounter =
    ruleGroupBoss ||
    rules.mode === 'bossrush' ||
    (rules.mode === 'endless' && rules.endlessBossEnabled) ||
    (waveDrivenBoss && config.waves.some((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-'))));
  // 与战斗内塔防建造判定保持一致：防御规则组启用且路径为四条建塔路径之一时由自由建塔接管，忽略旧 towerCount/towerKindMode 字段。
  const towerBuildMode =
    isRuleGroupActive(rules, 'tower') && isTowerBuildPath(rules.tower.path);
  // 旧炮塔阵列仅在防御模式生效：其他玩法运行期不会创建防御塔，避免非塔防抽取塔芯/霜噬等无效恩赐。
  const legacyTowerMode = rules.mode === 'defense' && !towerBuildMode;
  const legacyTowerCount = Math.min(6, Math.max(0, Math.round(rules.towerCount)));
  // kind 列表按顺序循环取用，循环模式下第 3 座起才出现冰塔，单类型模式仅 frost 时提供冰源。
  const legacyHasFrost =
    legacyTowerMode &&
    legacyTowerCount > 0 &&
    rules.towerKindsEnabled &&
    (rules.towerKindMode === 'frost' || (rules.towerKindMode === 'cycle' && legacyTowerCount >= 3));
  const hasDefenseTower = towerBuildMode || (legacyTowerMode && legacyTowerCount > 0);
  const hasFrostSource =
    rules.combatStyle === 'frost' ||
    (towerBuildMode && rules.tower.enabledKinds.includes('frost')) ||
    legacyHasFrost;
  const isUseful = (boon: BoonDef): boolean => {
    const effect = boon.effect;
    if (effect.kind === 'stat' && effect.key === 'bossDamage') return hasBossEncounter;
    if (effect.kind === 'special' && effect.key === 'towerPower') return hasDefenseTower;
    // 霜噬（rime）是非霜冻流派下共鸣恩赐「冰心共鸣」「冰火同炉」的前置，命运之门开启共鸣时保留进随机池。
    if (effect.kind === 'special' && effect.key === 'frostAmplify') {
      return hasFrostSource || (isRuleGroupActive(rules, 'gateDraft') && rules.gateDraft.resonanceEnabled);
    }
    return true;
  };
  // 塔防建造模式下主角退场，只保留能作用于指挥官、防御塔或资源循环的恩赐，避免升级三选一出现无效近战/技能类选项。
  const towerCommanderUseful = (boon: BoonDef): boolean => {
    const effects = [boon.effect, ...(boon.extraEffects ?? [])];
    return effects.every((effect) => {
      if (effect.kind === 'rule') return true;
      if (effect.kind === 'stat') return effect.key === 'bossDamage';
      if (effect.kind === 'special') return effect.key === 'towerPower' || effect.key === 'goldGain' || effect.key === 'xpGain';
      return false;
    });
  };
  // 永夜求生：自动射击持续输出期间，击杀回复与吸血类恩赐会让站桩走位失衡，故从三选一池中剔除，
  // 把续航集中到升级小回复、空投补给与拾取血包上，生存压力交由走位、闪避与破晓闪避承担。
  const survivalNoSustain = rules.mode === 'survival' && isRuleGroupActive(rules, 'survivalTimeline');
  const survivalSustainBoon = (boon: BoonDef): boolean => {
    const effects = [boon.effect, ...(boon.extraEffects ?? [])];
    return effects.some(
      (effect) =>
        (effect.kind === 'special' && effect.key === 'healOnKill') || (effect.kind === 'stat' && effect.key === 'lifesteal'),
    );
  };
  // 专属恩赐（exclusive）与带前置条件的共鸣恩赐默认不进入随机三选一池，只能由模板机制（allowExclusive）、
  // 前置满足自动激活或赌坊等专属三选一给出。
  const allowSet = new Set(allowExclusive);
  const available = config.boons.filter(
    (boon) =>
      (!boon.exclusive || allowSet.has(boon.id)) &&
      !(boon.requires && boon.requires.length > 0) &&
      (boons[boon.id] ?? 0) < boon.maxStacks &&
      isUseful(boon) &&
      (!towerBuildMode || towerCommanderUseful(boon)) &&
      (!survivalNoSustain || !survivalSustainBoon(boon)),
  );
  return rng.shuffle(available).slice(0, Math.min(count, available.length));
}

// 返回指定恩赐当前叠加层数。
export function boonStacks(boons: BoonCounts, id: string): number {
  return boons[id] ?? 0;
}

// 累加一层恩赐并返回新的层数。
export function addBoon(boons: BoonCounts, id: string): number {
  boons[id] = (boons[id] ?? 0) + 1;
  return boons[id];
}

// 格式化角色面板中的属性数值，便于统一展示。
export function formatPlayerStat(key: keyof PlayerStats, stats: PlayerStats): string {
  switch (key) {
    case 'attack':
      return Math.round(stats.attack).toString();
    case 'maxHp':
      return Math.round(stats.maxHp).toString();
    case 'defense':
      return Math.round(stats.defense).toString();
    case 'crit':
      return `${(stats.crit * 100).toFixed(1)}%`;
    case 'critDamage':
      return `${Math.round(stats.critDamage * 100)}%`;
    case 'attackSpeed':
      return `${stats.attackSpeed.toFixed(2)}`;
    case 'moveSpeed':
      return `${stats.moveSpeed.toFixed(2)}`;
    case 'skillPower':
      return `${Math.round(stats.skillPower * 100)}%`;
    case 'cooldown':
      return `${Math.round(stats.cooldown * 100)}%`;
    case 'lifesteal':
      return `${(stats.lifesteal * 100).toFixed(1)}%`;
    case 'bossDamage':
      return `${Math.round(stats.bossDamage * 100)}%`;
    case 'damageReduction':
      return `${(stats.damageReduction * 100).toFixed(1)}%`;
    case 'healOnKill':
      return `${(stats.healOnKill * 100).toFixed(1)}%`;
    case 'goldGain':
      return `${Math.round(stats.goldGain * 100)}%`;
    case 'xpGain':
      return `${Math.round(stats.xpGain * 100)}%`;
    case 'executeDamage':
      return `${Math.round(stats.executeDamage * 100)}%`;
    case 'frostAmplify':
      return `${Math.round(stats.frostAmplify * 100)}%`;
    case 'towerPower':
      return `${Math.round(stats.towerPower * 100)}%`;
  }
}
