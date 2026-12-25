import type { BoonCounts, BoonDef, GameConfig, Item, PlayerStats, SlotId, StatKey } from './types.ts';
import type { Rng } from './rng.ts';
import { SLOT_ORDER } from './config.ts';
import { countSetPieces } from './affixes.ts';

export const BASE_CRIT_DAMAGE = 1.6;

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

// 汇总当前等级、装备与恩赐加成后的完整角色属性。
export function computeStats(
  level: number,
  equipped: Partial<Record<SlotId, Item>>,
  boons: BoonCounts,
  config: GameConfig,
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

  for (const boon of config.boons) {
    const stacks = Math.min(boon.maxStacks, Math.max(0, boons[boon.id] ?? 0));
    if (stacks <= 0) continue;
    const effect = boon.effect;
    if (effect.kind === 'stat') {
      if (effect.mode === 'multiply') {
        multipliers[effect.key] *= 1 + effect.value * stacks;
      } else {
        stats[effect.key] += effect.value * stacks;
      }
    } else {
      stats[effect.key] += effect.value * stacks;
    }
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

// 对生命低于阈值的敌人应用处决增伤。
export function applyExecute(stats: PlayerStats, hpRatio: number, amount: number): number {
  if (hpRatio > 0.3 || stats.executeDamage <= 0) return amount;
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
export function drawBoons(rng: Rng, config: GameConfig, boons: BoonCounts, count = 3): BoonDef[] {
  const rules = config.rules;
  const hasBossEncounter =
    rules.mode === 'bossrush' ||
    rules.mode === 'defense' ||
    (rules.mode === 'endless' && rules.endlessBossEnabled) ||
    config.waves.some((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-')));
  const hasDefenseTower = rules.mode === 'defense' && rules.towerCount > 0;
  const hasFrostSource =
    rules.combatStyle === 'frost' ||
    (hasDefenseTower &&
      rules.towerKindsEnabled &&
      (rules.towerKindMode === 'cycle' || rules.towerKindMode === 'frost'));
  const isUseful = (boon: BoonDef): boolean => {
    const effect = boon.effect;
    if (effect.kind === 'stat' && effect.key === 'bossDamage') return hasBossEncounter;
    if (effect.kind === 'special' && effect.key === 'towerPower') return hasDefenseTower;
    if (effect.kind === 'special' && effect.key === 'frostAmplify') return hasFrostSource;
    return true;
  };
  const available = config.boons.filter((boon) => (boons[boon.id] ?? 0) < boon.maxStacks && isUseful(boon));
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
