import type { ModeRules, PacingRules } from './types.ts';
import { isRuleGroupActive } from './rule-meta.ts';

/** 波次成长倍率（相对第 1 波）。 */
export interface WaveGrowth {
  hpMul: number;
  dmgMul: number;
  speedMul: number;
}

// 四舍五入到四位小数，避免浮点误差进入断言与配置比较。
function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** 返回当前配置中生效的波次节奏规则；规则组未启用或模式不匹配时返回 null（旧路径保持不变）。 */
export function activePacingRules(rules: ModeRules): PacingRules | null {
  return isRuleGroupActive(rules, 'pacing') ? rules.pacing : null;
}

/**
 * 计算第 wave 波相对第 1 波的生命/伤害/移速成长倍率：
 * 生命与伤害按 `*GrowthPerWave^(wave-1)` 几何成长；移速按 `speedGrowthPerWave` 线性累加并受 `speedGrowthCap` 封顶。
 */
export function waveGrowth(wave: number, rules: PacingRules): WaveGrowth {
  const index = Math.max(0, Math.floor(wave) - 1);
  return {
    hpMul: round4(Math.pow(Math.max(1, rules.hpGrowthPerWave), index)),
    dmgMul: round4(Math.pow(Math.max(1, rules.dmgGrowthPerWave), index)),
    speedMul: round4(1 + Math.min(Math.max(0, rules.speedGrowthCap), Math.max(0, rules.speedGrowthPerWave) * index)),
  };
}

/** 敌人最终生命倍率：`enemyHpBaseMul × waveGrowth.hpMul`（不含首领；旧路径不调用）。 */
export function enemyHpScale(wave: number, rules: PacingRules): number {
  return round4(Math.max(0.05, rules.enemyHpBaseMul) * waveGrowth(wave, rules).hpMul);
}

/** 判断某波是否为喘息波（默认第 5 波之后即第 6 波，可配置关闭）。 */
export function isBreatherWave(wave: number, rules: PacingRules): boolean {
  if (!rules.breatherEnabled || wave <= 0) return false;
  return Math.round(wave) === Math.round(rules.breatherAfterWave) + 1;
}

/** 喘息波对出怪数量/预算的缩放比例（非喘息波为 1）。 */
export function breatherSpawnScale(wave: number, rules: PacingRules): number {
  if (!isBreatherWave(wave, rules)) return 1;
  return Math.min(1, Math.max(0.3, rules.breatherBudgetMul));
}

/**
 * 第 wave 波的敌人预算：`budgetBase × budgetGrowth^(wave-1)`，喘息波乘以 `breatherBudgetMul`。
 */
export function waveBudget(wave: number, rules: PacingRules): number {
  const index = Math.max(0, Math.floor(wave) - 1);
  const base = Math.max(0, rules.budgetBase) * Math.pow(Math.max(1, rules.budgetGrowth), index);
  const scale = isBreatherWave(wave, rules) ? Math.max(0, rules.breatherBudgetMul) : 1;
  return Math.round(base * scale * 100) / 100;
}

/** 清波金币：`clearGoldBase + clearGoldGrowth × wave`，喘息波乘以 `breatherGoldMul` 后取整（不叠加击杀金币倍率）。 */
export function waveClearGold(wave: number, rules: PacingRules): number {
  const base = Math.max(0, rules.clearGoldBase) + Math.max(0, rules.clearGoldGrowth) * Math.max(0, wave);
  const scale = isBreatherWave(wave, rules) ? Math.max(0, rules.breatherGoldMul) : 1;
  return Math.max(0, Math.round(base * scale));
}

/** 提前开波奖励金币：`earlyCallEnabled` 时为本波清波金币 × `earlyCallBonus`，否则 0。 */
export function earlyCallGold(clearGold: number, rules: PacingRules): number {
  if (!rules.earlyCallEnabled) return 0;
  return Math.max(0, Math.round(clearGold * Math.max(0, Math.min(1, rules.earlyCallBonus))));
}

/** 清波回复量：`maxHp × clearHealPct` 取整，上限为最大生命值。 */
export function waveClearHeal(maxHp: number, rules: PacingRules): number {
  const heal = Math.round(Math.max(0, maxHp) * Math.max(0, Math.min(0.2, rules.clearHealPct)));
  return Math.max(0, Math.min(Math.round(maxHp), heal));
}

/** 判断某波是否为配置的精英波（波次与 `eliteWaves` 列表项均按 Math.round 取整后比较）。 */
export function isPacingEliteWave(wave: number, rules: PacingRules): boolean {
  const rounded = Math.round(wave);
  return rules.eliteWaves.some((item) => Math.round(item) === rounded);
}

/** 判断某波是否为配置首领波（`bossWave`）。 */
export function isPacingBossWave(wave: number, rules: PacingRules): boolean {
  return Math.round(wave) === Math.round(rules.bossWave);
}

/**
 * 生成波次预告文本：标明波次、是否为首领/精英/喘息波，首领波可附带首领名。
 * 仅用于 HUD 与波次播报，不参与数值结算。
 */
export function wavePreviewText(wave: number, rules: PacingRules, options: { bossName?: string } = {}): string {
  const parts: string[] = [`第 ${Math.round(wave)} 波`];
  if (isPacingBossWave(wave, rules)) {
    parts.push(options.bossName ? `首领：${options.bossName}` : '首领战');
  } else if (isBreatherWave(wave, rules)) {
    parts.push('喘息波 · 敌人减少、清波金币提高');
  } else if (isPacingEliteWave(wave, rules)) {
    parts.push('精英波 · 预计出现精英敌人');
  }
  return parts.join(' · ');
}
