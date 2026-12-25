import type { GameConfig, Item, Rarity, SlotId, StatKey } from './types.ts';
import type { Rng } from './rng.ts';
import { SLOT_ORDER, STAT_META, STAT_ORDER } from './config.ts';
import {
  rollItemSet,
  rollLegendaryAffix,
  type ItemSetId,
  type LegendaryAffixId,
} from './affixes.ts';

let itemIdSeed = 1;
const MAX_ITEM_LEVEL = 24;

// 装备生成附加选项：可指定词缀或套装，也可提供优先套装以鼓励凑齐高阶套装效果。
export interface ItemGenOptions {
  affixId?: LegendaryAffixId;
  setId?: ItemSetId;
  preferredSetId?: ItemSetId;
}

// 保留指定小数位，避免装备词条出现浮点误差。
function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// 计算装备战力评分，用于自动换装与背包对比。
export function calcItemScore(stats: Partial<Record<StatKey, number>>): number {
  let score = 0;
  for (const key of STAT_ORDER) {
    const value = stats[key] ?? 0;
    score += value * STAT_META[key].weight;
  }
  return Math.round(score);
}

// 格式化单条装备属性，百分比与固定值分别展示。
export function formatStatLine(key: StatKey, value: number): string {
  const meta = STAT_META[key];
  if (meta.percent) {
    const digits = value < 0.1 ? 1 : 0;
    return `${meta.label} +${(value * 100).toFixed(digits)}%`;
  }
  return `${meta.label} +${Math.round(value)}`;
}

// 生成装备的完整属性文本行，按固定顺序展示。
export function itemStatLines(item: Item): string[] {
  const lines: string[] = [];
  for (const key of STAT_ORDER) {
    const value = item.stats[key];
    if (value !== undefined && value !== 0) {
      lines.push(formatStatLine(key, value));
    }
  }
  return lines;
}

// 生成物品卡片上使用的简短属性摘要。
export function itemSummary(item: Item, maxLines = 2): string {
  return itemStatLines(item).slice(0, maxLines).join(' · ');
}

// 计算物品分解后可获得的金币数量。
export function salvageValue(item: Item): number {
  return 10 + item.rarity * 18 + item.level * 3;
}

// 根据配置中的稀有度档数与波次幸运值掷出装备稀有度。
export function rollRarity(rng: Rng, wave: number, bonus: number, config: GameConfig): Rarity {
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
    if (roll <= 0) return index as Rarity;
  }
  return 0;
}

// 生成单件装备，包含主属性、随机词条、名称与战力评分；史诗与传说装备可附带传奇词缀与套装。
export function generateItem(
  rng: Rng,
  level: number,
  rarity: Rarity,
  config: GameConfig,
  slot?: SlotId,
  options?: ItemGenOptions,
): Item {
  const finalSlot = slot ?? rng.pick(SLOT_ORDER);
  const clampedLevel = Math.max(1, Math.min(MAX_ITEM_LEVEL, Math.round(level)));
  const levelScale = 1 + (clampedLevel - 1) * 0.16;
  const rarityList = config.loot.rarities;
  const rarityIndex = Math.max(0, Math.min(rarityList.length - 1, rarity));
  const rarityInfo = rarityList[rarityIndex];
  const rarityScale = rarityInfo.mult;
  const stats: Partial<Record<StatKey, number>> = {};

  if (finalSlot === 'weapon') {
    stats.attack = Math.round((9 + clampedLevel * 3.1) * rarityScale * rng.range(0.94, 1.06));
  } else if (finalSlot === 'armor') {
    stats.maxHp = Math.round((28 + clampedLevel * 10) * rarityScale * rng.range(0.94, 1.06));
    stats.defense = Math.round((3 + clampedLevel * 1.1) * rarityScale * rng.range(0.94, 1.06));
  } else if (finalSlot === 'helm') {
    stats.maxHp = Math.round((18 + clampedLevel * 7) * rarityScale * rng.range(0.94, 1.06));
    stats.defense = Math.round((3 + clampedLevel * 0.9) * rarityScale * rng.range(0.94, 1.06));
  } else if (finalSlot === 'boots') {
    stats.moveSpeed = roundTo((0.03 + clampedLevel * 0.0025) * (1 + rarityIndex * 0.18) * rng.range(0.94, 1.06), 3);
    stats.defense = Math.round((1 + clampedLevel * 0.4) * rarityScale * rng.range(0.94, 1.06));
  } else if (finalSlot === 'ring') {
    stats.crit = roundTo((0.03 + clampedLevel * 0.004) * (1 + rarityIndex * 0.16) * rng.range(0.94, 1.06), 4);
    stats.attackSpeed = roundTo((0.04 + clampedLevel * 0.004) * (1 + rarityIndex * 0.16) * rng.range(0.94, 1.06), 3);
  } else {
    stats.skillPower = roundTo((0.06 + clampedLevel * 0.008) * (1 + rarityIndex * 0.16) * rng.range(0.94, 1.06), 3);
    stats.cooldown = roundTo((0.035 + clampedLevel * 0.003) * (1 + rarityIndex * 0.16) * rng.range(0.94, 1.06), 3);
  }

  const affixScale = (0.85 + rarityIndex * 0.22) * (0.85 + levelScale * 0.15);
  const affixPool = rng.shuffle(STAT_ORDER.filter((key) => !(key in stats)));
  for (let index = 0; index < rarityIndex && index < affixPool.length; index += 1) {
    const key = affixPool[index];
    const jitter = rng.range(0.86, 1.14);
    let value = 0;
    switch (key) {
      case 'attack':
        value = Math.round((2.5 + clampedLevel * 0.75) * affixScale * jitter);
        break;
      case 'maxHp':
        value = Math.round((14 + clampedLevel * 5.2) * affixScale * jitter);
        break;
      case 'defense':
        value = Math.round((1.4 + clampedLevel * 0.5) * affixScale * jitter);
        break;
      case 'crit':
        value = roundTo((0.02 + clampedLevel * 0.0022) * affixScale * jitter, 4);
        break;
      case 'critDamage':
        value = roundTo((0.08 + clampedLevel * 0.006) * affixScale * jitter, 3);
        break;
      case 'attackSpeed':
        value = roundTo((0.035 + clampedLevel * 0.0025) * affixScale * jitter, 3);
        break;
      case 'moveSpeed':
        value = roundTo((0.025 + clampedLevel * 0.0015) * affixScale * jitter, 3);
        break;
      case 'skillPower':
        value = roundTo((0.05 + clampedLevel * 0.005) * affixScale * jitter, 3);
        break;
      case 'cooldown':
        value = roundTo((0.028 + clampedLevel * 0.0022) * affixScale * jitter, 3);
        break;
      case 'lifesteal':
        value = roundTo((0.014 + clampedLevel * 0.0012) * affixScale * jitter, 3);
        break;
      case 'bossDamage':
        value = roundTo((0.05 + clampedLevel * 0.004) * affixScale * jitter, 3);
        break;
    }
    if (value > 0) stats[key] = value;
  }

  // 史诗装备有半数概率附带传奇词缀或套装，传说装备必定同时附带。
  let affixId: LegendaryAffixId | undefined;
  let setId: ItemSetId | undefined;
  if (config.rules.legendaryAffixEnabled !== false && rarityIndex >= 3) {
    const opts = options ?? {};
    const affixChance = rarityIndex >= 4 ? 1 : 0.5;
    if (opts.affixId) affixId = opts.affixId;
    else if (rng.next() < affixChance) affixId = rollLegendaryAffix(rng);
    const setChance = rarityIndex >= 4 ? 1 : 0.55;
    if (opts.setId) setId = opts.setId;
    else if (rng.next() < setChance) {
      if (opts.preferredSetId && rng.next() < 0.65) setId = opts.preferredSetId;
      else setId = rollItemSet(rng);
    }
  }

  const slotNames = config.loot.slots[finalSlot].names;
  const baseName = rng.pick(slotNames);
  const prefix = rarityInfo.prefix ?? '';
  const item: Item = {
    id: itemIdSeed,
    slot: finalSlot,
    name: `${prefix}${baseName}`,
    rarity: rarityIndex as Rarity,
    level: clampedLevel,
    stats,
    score: 0,
  };
  if (affixId) item.affixId = affixId;
  if (setId) item.setId = setId;
  itemIdSeed += 1;
  item.score = calcItemScore(stats);
  return item;
}

// 生成开局赠送的旧铁剑，保证角色拥有初始武器。
export function generateStarterWeapon(): Item {
  const stats: Partial<Record<StatKey, number>> = { attack: 8 };
  return {
    id: itemIdSeed++,
    slot: 'weapon',
    name: '旧铁剑',
    rarity: 0,
    level: 1,
    stats,
    score: calcItemScore(stats),
  };
}

// 根据波次与额外幸运值生成一件随机掉落装备，可指定装备部位与词缀/套装选项。
export function generateLootItem(
  rng: Rng,
  wave: number,
  bonus: number,
  minRarity: Rarity,
  slot: SlotId | undefined,
  config: GameConfig,
  options?: ItemGenOptions,
): Item {
  const rarity = Math.max(minRarity, rollRarity(rng, wave, bonus, config)) as Rarity;
  const level = Math.max(1, wave + (rarity >= 3 ? 1 : 0));
  return generateItem(rng, level, rarity, config, slot, options);
}

// 返回装备槽对应的中文名称与图标字。
export function slotLabel(slot: SlotId, config: GameConfig): string {
  return config.loot.slots[slot].label;
}

// 返回稀有度对应的中文名称。
export function rarityLabel(rarity: number, config: GameConfig): string {
  const list = config.loot.rarities;
  const index = Math.max(0, Math.min(list.length - 1, Math.floor(rarity)));
  return list[index]?.name ?? '普通';
}
