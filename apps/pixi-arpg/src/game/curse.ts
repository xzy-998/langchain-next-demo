import type { CurseId, CurseTrialRules, ModeRules } from './types.ts';
import type { Rng } from './rng.ts';

/** 单条诅咒的效果数值（百分比统一存 0–1 小数，负值表示减益；倍数型直接存数值）。 */
export interface CurseEffects {
  /** 敌人伤害加成（+0.15 = +15%）。 */
  enemyDamagePct?: number;
  /** 金币获取倍率增量（可正可负）。 */
  goldPct?: number;
  /** 经验获取倍率增量。 */
  xpPct?: number;
  /** 敌人移速增量。 */
  enemySpeedPct?: number;
  /** 敌人攻速增量。 */
  enemyAttackSpeedPct?: number;
  /** 固定幸运加成。 */
  luckFlat?: number;
  /** 最大生命倍率增量（-0.15 = −15%）。 */
  maxHpPct?: number;
  /** 每波清场额外恩赐三选一次数。 */
  bonusBoonPerWave?: number;
  /** 清波必掉史诗+装备（1 表示启用）。 */
  epicDropOnClear?: number;
  /** 每波额外精英数量。 */
  extraElites?: number;
  /** 精英额外词缀数量。 */
  extraAffix?: number;
  /** 精英掉落倍率增量。 */
  eliteDropPct?: number;
  /** 每波敌人数量增量。 */
  enemyCountPct?: number;
  /** 所有回复效果的倍率增量（-0.30 = −30%）。 */
  healPct?: number;
  /** 技能冷却缩减增量（+0.15 = 冷却 −15%）。 */
  cooldownReductionPct?: number;
  /** 暴击率增量。 */
  critPct?: number;
  /** 画面是否变暗（无光契约）。 */
  darken?: boolean;
}

/** 诅咒契约定义：`gain` 为奖励文案、`cost` 为代价文案、`level` 为试炼等级增量。 */
export interface CurseDef {
  id: CurseId;
  name: string;
  glyph: string;
  color: number;
  level: 1 | 2;
  gain: string;
  cost: string;
  effects: CurseEffects;
}

/** 8 条诅咒契约（诅咒试炼模板的祭坛三选一池，数值口径见 22 轮 G11）。 */
export const CURSE_DEFS: CurseDef[] = [
  {
    id: 'bloodmoon',
    name: '血月契约',
    glyph: '月',
    color: 0xd94f5c,
    level: 1,
    gain: '金币与经验 +20%',
    cost: '敌人伤害 +15%',
    effects: { enemyDamagePct: 0.15, goldPct: 0.2, xpPct: 0.2 },
  },
  {
    id: 'gale',
    name: '疾风诅咒',
    glyph: '风',
    color: 0x8fdcff,
    level: 1,
    gain: '幸运 +20',
    cost: '敌人移速 +15%、攻速 +10%',
    effects: { enemySpeedPct: 0.15, enemyAttackSpeedPct: 0.1, luckFlat: 20 },
  },
  {
    id: 'thinarmor',
    name: '薄甲契约',
    glyph: '薄',
    color: 0x9be37a,
    level: 2,
    gain: '每波清场额外 1 次恩赐三选一',
    cost: '最大生命 −15%',
    effects: { maxHpPct: -0.15, bonusBoonPerWave: 1 },
  },
  {
    id: 'barren',
    name: '贫瘠契约',
    glyph: '贫',
    color: 0xc9a86a,
    level: 2,
    gain: '清波必掉史诗+装备',
    cost: '金币获取 −30%',
    effects: { goldPct: -0.3, epicDropOnClear: 1 },
  },
  {
    id: 'twin',
    name: '双生契约',
    glyph: '双',
    color: 0xc58bff,
    level: 1,
    gain: '精英掉落 +50%',
    cost: '每波精英 +1 且词缀 +1',
    effects: { extraElites: 1, extraAffix: 1, eliteDropPct: 0.5 },
  },
  {
    id: 'surge',
    name: '狂潮契约',
    glyph: '潮',
    color: 0xff8a5c,
    level: 1,
    gain: '本波金币 +40%',
    cost: '每波敌人 +25%',
    effects: { enemyCountPct: 0.25, goldPct: 0.4 },
  },
  {
    id: 'drought',
    name: '枯竭契约',
    glyph: '枯',
    color: 0xffb347,
    level: 1,
    gain: '技能冷却 −15%',
    cost: '所有回复效果 −30%',
    effects: { healPct: -0.3, cooldownReductionPct: 0.15 },
  },
  {
    id: 'unlight',
    name: '无光契约',
    glyph: '暗',
    color: 0x5a4a8a,
    level: 1,
    gain: '暴击率 +12%',
    cost: '视野变暗、敌人伤害 +10%',
    effects: { enemyDamagePct: 0.1, critPct: 0.12, darken: true },
  },
];

/** 全部诅咒编号（顺序与 CURSE_DEFS 一致）。 */
export const CURSE_IDS: CurseId[] = CURSE_DEFS.map((def) => def.id);

// 按编号查找诅咒定义。
export function getCurseDef(id: string | undefined): CurseDef | undefined {
  if (!id) return undefined;
  return CURSE_DEFS.find((def) => def.id === id);
}

// 判断任意值是否为受支持的诅咒编号。
export function isCurseId(value: unknown): value is CurseId {
  return typeof value === 'string' && CURSE_DEFS.some((def) => def.id === value);
}

// 向已拥有的诅咒列表追加一条诅咒（已拥有则原样返回新数组，保持不可变）。
export function applyCurse(curseIds: CurseId[], id: CurseId): CurseId[] {
  return curseIds.includes(id) ? [...curseIds] : [...curseIds, id];
}

// 计算试炼等级：每条诅咒按其 level（普通 +1、高危 +2）累加。
export function trialLevel(curseIds: CurseId[]): number {
  let level = 0;
  for (const id of curseIds) level += getCurseDef(id)?.level ?? 0;
  return level;
}

// 计算当前试炼等级的奖励倍率：1 + rewardPerLevel × 等级，并夹在 [multMin, multMax]。
export function trialRewardMultiplier(level: number, rules: Pick<ModeRules, 'curseTrial'>): number {
  const ct = rules.curseTrial;
  const raw = 1 + ct.rewardPerLevel * Math.max(0, level);
  const clamped = Math.min(ct.multMax, Math.max(ct.multMin, raw));
  return Math.round(clamped * 10000) / 10000;
}

// 计算当前试炼等级提供的幸运加成（luckPerLevel × 等级）。
export function trialLuckBonus(level: number, rules: Pick<ModeRules, 'curseTrial'>): number {
  return Math.max(0, level) * rules.curseTrial.luckPerLevel;
}

// 返回已达到的里程碑等级列表（严格升序）。
export function reachedTrialMilestones(level: number, rules: Pick<ModeRules, 'curseTrial'>): number[] {
  return [...rules.curseTrial.milestones].filter((item) => item <= level).sort((a, b) => a - b);
}

/** 多条诅咒聚合后的效果总计。 */
export type CurseTotals = Required<Omit<CurseEffects, 'darken'>> & { darken: boolean };

// 汇总多条诅咒的全部效果数值（加算；darken 取或）。
export function aggregateCurseEffects(curseIds: CurseId[]): CurseTotals {
  const totals: CurseTotals = {
    enemyDamagePct: 0,
    goldPct: 0,
    xpPct: 0,
    enemySpeedPct: 0,
    enemyAttackSpeedPct: 0,
    luckFlat: 0,
    maxHpPct: 0,
    bonusBoonPerWave: 0,
    epicDropOnClear: 0,
    extraElites: 0,
    extraAffix: 0,
    eliteDropPct: 0,
    enemyCountPct: 0,
    healPct: 0,
    cooldownReductionPct: 0,
    critPct: 0,
    darken: false,
  };
  for (const id of curseIds) {
    const effects = getCurseDef(id)?.effects;
    if (!effects) continue;
    for (const key of Object.keys(effects) as Array<keyof CurseEffects>) {
      if (key === 'darken') {
        if (effects.darken) totals.darken = true;
        continue;
      }
      const value = effects[key];
      if (typeof value === 'number') totals[key] += value;
    }
  }
  return totals;
}

export interface CurseChoiceOptions {
  /** 已有诅咒（不会被重复抽到）。 */
  owned: CurseId[];
  /** 首条强制诅咒（开局三选一的第一项，如模板的 firstCurseId）。 */
  forcedFirst?: CurseId;
}

/**
 * 从启用池中抽取候选诅咒：排除已拥有的条目后洗牌取前 `choices` 条；
 * 若提供 `forcedFirst` 且尚未拥有，则固定在第一位。
 */
export function rollCurseChoices(rng: Rng, rules: Pick<ModeRules, 'curseTrial'>, options: CurseChoiceOptions): CurseId[] {
  const ct: CurseTrialRules = rules.curseTrial;
  const owned = new Set<CurseId>(options.owned);
  const pool = ct.poolIds.filter((id): id is CurseId => isCurseId(id) && !owned.has(id));
  const choices: CurseId[] = [];
  const forced = options.forcedFirst && isCurseId(options.forcedFirst) && !owned.has(options.forcedFirst) ? options.forcedFirst : null;
  if (forced) {
    choices.push(forced);
    const index = pool.indexOf(forced);
    if (index >= 0) pool.splice(index, 1);
  }
  const shuffled = rng.shuffle(pool);
  for (const id of shuffled) {
    if (choices.length >= Math.max(1, ct.choices)) break;
    choices.push(id);
  }
  return choices;
}
