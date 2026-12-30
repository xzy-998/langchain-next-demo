import type { LootRules, ModeRules, Rarity } from './types.ts';
import { isRuleGroupActive } from './rule-meta.ts';

/** 清波保底判定中，单次“判定”直接出装备的概率（其余产出金币/治疗，保底判定本身仍然发生）。 */
export const WAVE_GUARANTEE_ITEM_CHANCE = 0.35;
/** 每档词缀的数值增幅（T2 起每档约 +9%，T5 约 +36%）。 */
export const AFFIX_TIER_STEP = 0.09;
/** 普通（稀有度 0）装备在开启掉落强化时，额外获得 1 条词条的概率（30%）。 */
export const COMMON_AFFIX_CHANCE = 0.3;

/** 返回当前配置中生效的掉落强化规则；规则组未启用或模式不匹配时返回 null（旧路径保持不变）。 */
export function activeLootRules(rules: ModeRules): LootRules | null {
  return isRuleGroupActive(rules, 'lootRules') ? rules.lootRules : null;
}

/**
 * 解析当前是否启用自动穿戴：塔防建造模式不开放背包，固定自动穿戴；
 * 其他模式由玩家手动覆盖值优先，缺省跟随作品配置的默认开关。
 */
export function resolveAutoEquipEnabled(configDefault: boolean, playerOverride: boolean | null, towerMode: boolean): boolean {
  if (towerMode) return true;
  return playerOverride ?? configDefault;
}

/**
 * 幸运软上限：有效幸运 = 第一软上限内的部分全额生效，超出部分按 `luckSoftCapRate` 折算；
 * 折算后若仍超过第二软上限，超出部分再按 `luckSecondCapRate` 折算。
 */
export function effectiveLuck(luck: number, rules: LootRules): number {
  let value = Math.max(0, luck);
  const cap1 = Math.max(0, rules.luckSoftCap);
  if (value > cap1) {
    value = cap1 + (value - cap1) * Math.max(0, Math.min(1, rules.luckSoftCapRate));
  }
  const cap2 = Math.max(cap1, rules.luckSecondCap);
  if (value > cap2) {
    value = cap2 + (value - cap2) * Math.max(0, Math.min(1, rules.luckSecondCapRate));
  }
  return Math.round(value * 10000) / 10000;
}

/**
 * 第 wave 波对应的词缀档位（1–`affixTierMax`）：`1 + floor((wave - 1) / affixTierWaveStep)`。
 * 关闭 `affixTierEnabled` 时恒为 T1。
 */
export function affixTierForWave(wave: number, rules: LootRules): number {
  if (!rules.affixTierEnabled) return 1;
  const step = Math.max(1, Math.round(rules.affixTierWaveStep));
  const maxTier = Math.max(1, Math.min(5, Math.round(rules.affixTierMax)));
  const tier = 1 + Math.floor(Math.max(0, Math.floor(wave) - 1) / step);
  return Math.max(1, Math.min(maxTier, tier));
}

/** 词缀档位对应的数值倍率：`1 + 0.09 × (tier - 1)`（T1=1，T2=1.09，…，T5=1.36）。 */
export function affixTierMultiplier(tier: number): number {
  const clamped = Math.max(1, Math.min(5, Math.round(tier)));
  return Math.round((1 + AFFIX_TIER_STEP * (clamped - 1)) * 10000) / 10000;
}

/**
 * 计算某稀有度（0–4）装备应有的随机词条数：
 * `rarityAffixCount` 非空时按其配置；否则普通（0）有 30% 概率获得 1 条（由 `roll` 决定），其余等于稀有度序号。
 */
export function affixCountForRarity(rarityIndex: number, rules: LootRules, roll = 0): number {
  const rarity = Math.max(0, Math.min(4, Math.floor(rarityIndex)));
  const override = rules.rarityAffixCount;
  if (Array.isArray(override) && override.length === 5) {
    const value = override[rarity];
    if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.min(5, Math.round(value)));
  }
  if (rarity === 0) return roll < COMMON_AFFIX_CHANCE ? 1 : 0;
  return rarity;
}

/** 当前词缀档位是否允许出现复合词条（需开启 `affixCompoundEnabled` 且档位 ≥ `compoundAffixMinTier`）。 */
export function canCompoundAffix(tier: number, rules: LootRules): boolean {
  return rules.affixCompoundEnabled && tier >= Math.max(1, Math.round(rules.compoundAffixMinTier));
}

/** 复合词条额外附加的第二条属性所使用的主属性倍率（约 0.55 倍，避免复合词条过强）。 */
export const COMPOUND_AFFIX_SCALE = 0.55;

/** 某波的保底掉落计划：普通清波 1 次保底判定；精英波额外固定 N 件装备。 */
export function waveDropPlan(rules: LootRules, isEliteWave: boolean): { guaranteeRolls: number; guaranteedItems: number } {
  return {
    guaranteeRolls: rules.waveDropGuaranteed ? 1 : 0,
    guaranteedItems: isEliteWave ? Math.max(0, Math.round(rules.eliteWaveDropBonus)) : 0,
  };
}

/** 首领最低稀有度：终局首领用 `finalBossMinRarity`，小首领用 `bossMinRarity`，结果夹在 0–4。 */
export function bossMinRarity(isFinal: boolean, rules: LootRules): Rarity {
  const raw = isFinal ? rules.finalBossMinRarity : rules.bossMinRarity;
  return Math.max(0, Math.min(4, Math.round(raw))) as Rarity;
}

/** 铁匠重铸费用：`forgeReforgeCostBase + forgeReforgeCostGrowth × wave`（至少按波次 1 计）。 */
export function reforgeCost(wave: number, rules: LootRules): number {
  return Math.max(0, Math.round(rules.forgeReforgeCostBase + rules.forgeReforgeCostGrowth * Math.max(1, Math.round(wave))));
}

/** 是否还能继续重铸：需开启重铸且本局已用次数小于 `forgeReforgeMax`。 */
export function canReforge(usedCount: number, rules: LootRules): boolean {
  return rules.forgeReforgeEnabled && usedCount < Math.max(0, Math.round(rules.forgeReforgeMax));
}

/** 目标 farming：设置偏好套装后，套装掉落向该套装偏置的概率。 */
export const TARGET_FARM_BIAS = 0.65;

/**
 * 传奇词缀保底计数（对局内状态）：
 * 史诗（稀有度 3）装备未出传奇词缀时计数 +1，连续 `legendaryPityCount` 次后下一次史诗强制附带传奇词缀；
 * 任何一次获得传奇词缀都会清零计数；传说（稀有度 4）必定附带，不参与计数。
 */
export class LegendaryPityTracker {
  count = 0;

  /** 本次掷史诗装备时是否应强制附带传奇词缀（达到保底次数后返回 true）。 */
  shouldForce(rules: LootRules): boolean {
    return rules.legendaryPityEnabled && this.count >= Math.max(1, Math.round(rules.legendaryPityCount));
  }

  /** 记录一次稀有度 ≥ 3 的装备生成结果，并据此推进或清零保底计数。 */
  record(rarityIndex: number, hasLegendaryAffix: boolean, rules: LootRules): void {
    if (!rules.legendaryPityEnabled) return;
    if (rarityIndex < 3) return;
    if (hasLegendaryAffix) {
      this.count = 0;
      return;
    }
    if (rarityIndex === 3) this.count += 1;
  }

  /** 重开对局时清零。 */
  reset(): void {
    this.count = 0;
  }
}
