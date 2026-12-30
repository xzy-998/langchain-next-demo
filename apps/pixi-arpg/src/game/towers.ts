import type { TowerRules } from './types.ts';

/** 塔种编号（与 `TowerRules.enabledKinds` 的选项一致）。 */
export type TowerKind = 'arrow' | 'rapid' | 'cannon' | 'frost' | 'poison' | 'thunder';

/** 索敌优先级：最前（路径进度最大）/ 最强（血量最高）/ 最近 / 当前生命最高。 */
export type TowerTargetMode = 'first' | 'strongest' | 'nearest' | 'mostHp';

/** 毒雾塔的持续毒伤参数：每次命中叠层、每层每秒伤害、持续与层数上限。 */
export interface TowerPoisonDef {
  stackPerHit: number;
  dpsPerStack: number;
  duration: number;
  maxStacks: number;
}

/** 雷电塔的连锁参数：连锁目标数（含主目标）与每跳伤害衰减。 */
export interface TowerChainDef {
  targets: number;
  falloff: number;
}

export interface TowerKindDef {
  id: TowerKind;
  name: string;
  glyph: string;
  color: number;
  cost: number;
  damage: number;
  interval: number;
  range: number;
  splashRadius?: number;
  slowPct?: number;
  slowDuration?: number;
  poison?: TowerPoisonDef;
  chain?: TowerChainDef;
  role: string;
  desc: string;
}

/** 六种防御塔的 Lv1 基础数据（第 25 轮 R81–R89 定稿口径）。 */
export const TOWER_KINDS: TowerKindDef[] = [
  {
    id: 'arrow',
    name: '箭塔',
    glyph: '箭',
    color: 0x8fd16b,
    cost: 50,
    damage: 34,
    interval: 0.8,
    range: 360,
    role: '单体均衡',
    desc: '造价最低、射程最远的基础单体塔，首座半价，适合开局铺场。',
  },
  {
    id: 'rapid',
    name: '速射塔',
    glyph: '速',
    color: 0xffd166,
    cost: 65,
    damage: 18,
    interval: 0.35,
    range: 320,
    role: '高频单体',
    desc: '射速极快的单体塔，克制低血快速目标，但会被护盾与再生抵消大半输出。',
  },
  {
    id: 'cannon',
    name: '重炮塔',
    glyph: '炮',
    color: 0xff8a3d,
    cost: 90,
    damage: 55,
    interval: 1.6,
    range: 340,
    splashRadius: 90,
    role: '范围溅射',
    desc: '攻速慢、单发高，落点 90 范围溅射，适合清理密集敌群与持盾卫。',
  },
  {
    id: 'frost',
    name: '冰霜塔',
    glyph: '冰',
    color: 0x8fdcff,
    cost: 75,
    damage: 14,
    interval: 1.0,
    range: 330,
    slowPct: 0.4,
    slowDuration: 1.6,
    role: '减速控场',
    desc: '命中使敌人减速 40% 持续 1.6 秒，为其他塔争取输出时间。',
  },
  {
    id: 'poison',
    name: '毒雾塔',
    glyph: '毒',
    color: 0x9be37a,
    cost: 85,
    damage: 9,
    interval: 0.9,
    range: 330,
    poison: { stackPerHit: 1, dpsPerStack: 10, duration: 3, maxStacks: 3 },
    role: '持续毒伤',
    desc: '每次命中叠加 1 层毒（最多 3 层），每层每秒 10 点、持续 3 秒，毒伤无视护盾并随升级伤害倍率放大。',
  },
  {
    id: 'thunder',
    name: '雷电塔',
    glyph: '雷',
    color: 0xffe066,
    cost: 110,
    damage: 40,
    interval: 1.3,
    range: 360,
    chain: { targets: 3, falloff: 0.75 },
    role: '连锁弹射',
    desc: '命中后向附近目标连锁弹射，共 3 个目标，每跳伤害衰减至 75%。',
  },
];

/** 按编号查找塔种定义，未知编号返回 undefined。 */
export function getTowerKind(id: string | undefined): TowerKindDef | undefined {
  if (!id) return undefined;
  return TOWER_KINDS.find((kind) => kind.id === id);
}

/** 判断任意值是否为受支持的塔种编号。 */
export function isTowerKind(value: unknown): value is TowerKind {
  return typeof value === 'string' && TOWER_KINDS.some((kind) => kind.id === value);
}

/** 可启用自由建塔的路径编号：走廊、蛇形、回环迷径与要塞环廊。 */
export type TowerPathChoice = 'lane' | 'snake' | 'spiral' | 'fortress';

/** 全部可自由建塔路径的只读列表（规则校验、编辑器选项与标题页共用）。 */
export const TOWER_BUILD_PATHS: readonly TowerPathChoice[] = ['lane', 'snake', 'spiral', 'fortress'];

/** 四条可建塔路径的中文名称（标题卡、导出说明与编辑器共用）。 */
export const TOWER_PATH_LABELS: Record<TowerPathChoice, string> = {
  lane: '折线走廊',
  snake: '蛇形长路',
  spiral: '回环迷径',
  fortress: '要塞环廊',
};

/** 判断任意值是否为可自由建塔的路径编号；direct 等旧值返回 false。 */
export function isTowerBuildPath(value: unknown): value is TowerPathChoice {
  return typeof value === 'string' && (TOWER_BUILD_PATHS as readonly string[]).includes(value);
}

/** 建塔点特殊加成编号：高地（射程）、超载（伤害）、富矿（造价）。 */
export type TowerSpotBonus = 'highland' | 'overcharge' | 'gilded';

/** 特殊建塔位加成的展示与数值定义。 */
export interface TowerSpotBonusDef {
  id: TowerSpotBonus;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  /** 射程倍率（高地 1.15，其余 1）。 */
  rangePct: number;
  /** 伤害倍率（超载 1.15，其余 1）。 */
  damagePct: number;
  /** 造价倍率（富矿 0.85，其余 1）。 */
  costPct: number;
}

/** 三种特殊建塔位的完整定义：倍率均为在建塔/开火结算时直接相乘。 */
export const TOWER_SPOT_BONUS_DEFS: Record<TowerSpotBonus, TowerSpotBonusDef> = {
  highland: {
    id: 'highland',
    name: '高地塔位',
    glyph: '高',
    color: 0xffe066,
    desc: '建在此处射程 +15%',
    rangePct: 1.15,
    damagePct: 1,
    costPct: 1,
  },
  overcharge: {
    id: 'overcharge',
    name: '超载塔位',
    glyph: '超',
    color: 0xff8a3d,
    desc: '建在此处伤害 +15%',
    rangePct: 1,
    damagePct: 1.15,
    costPct: 1,
  },
  gilded: {
    id: 'gilded',
    name: '富矿塔位',
    glyph: '富',
    color: 0x6fe08a,
    desc: '建在此处造价 −15%',
    rangePct: 1,
    damagePct: 1,
    costPct: 0.85,
  },
};

/** 按编号读取特殊塔位加成定义，未知或空值返回 undefined。 */
export function getTowerSpotBonusDef(bonus: TowerSpotBonus | undefined): TowerSpotBonusDef | undefined {
  return bonus ? TOWER_SPOT_BONUS_DEFS[bonus] : undefined;
}

/** 特殊塔位提供的射程倍率（无加成返回 1）。 */
export function towerSpotRangeMul(bonus: TowerSpotBonus | undefined): number {
  return getTowerSpotBonusDef(bonus)?.rangePct ?? 1;
}

/** 特殊塔位提供的伤害倍率（无加成返回 1）。 */
export function towerSpotDamageMul(bonus: TowerSpotBonus | undefined): number {
  return getTowerSpotBonusDef(bonus)?.damagePct ?? 1;
}

/** 特殊塔位提供的造价倍率（无加成返回 1）。 */
export function towerSpotCostMul(bonus: TowerSpotBonus | undefined): number {
  return getTowerSpotBonusDef(bonus)?.costPct ?? 1;
}

/** 路径坐标点（画布像素坐标）。 */
export interface PathPoint {
  x: number;
  y: number;
}

/**
 * 四条内置出怪路径：
 * - lane（折线走廊，1035.8px）与 snake（蛇形长路，2383.44px）为旧模板保留兼容；
 * - spiral（回环迷径，3700px）：外圈回字折返后从右侧贴近核心，适合核心守卫；
 * - fortress（要塞环廊，4336px）：沿外郭一圈后折入瓮城再绕核心入城，适合攻城塔防。
 */
export const TOWER_PATHS: Record<TowerPathChoice, PathPoint[]> = {
  lane: [
    { x: 86, y: 400 },
    { x: 300, y: 400 },
    { x: 300, y: 610 },
    { x: 610, y: 610 },
    { x: 610, y: 420 },
    { x: 720, y: 400 },
  ],
  snake: [
    { x: 86, y: 180 },
    { x: 880, y: 180 },
    { x: 880, y: 560 },
    { x: 300, y: 560 },
    { x: 300, y: 360 },
    { x: 640, y: 360 },
    { x: 720, y: 400 },
  ],
  spiral: [
    { x: 88, y: 400 },
    { x: 120, y: 400 },
    { x: 120, y: 176 },
    { x: 1140, y: 176 },
    { x: 1140, y: 264 },
    { x: 240, y: 264 },
    { x: 240, y: 490 },
    { x: 1040, y: 490 },
    { x: 1040, y: 400 },
    { x: 720, y: 400 },
  ],
  fortress: [
    { x: 88, y: 176 },
    { x: 1300, y: 176 },
    { x: 1300, y: 650 },
    { x: 150, y: 650 },
    { x: 150, y: 330 },
    { x: 620, y: 330 },
    { x: 620, y: 490 },
    { x: 900, y: 490 },
    { x: 900, y: 400 },
    { x: 720, y: 400 },
  ],
};

/** 计算折线路径总长度（像素）：lane 1035.8、snake 2383.44、spiral 3700、fortress 4336（保留两位小数）。 */
export function polylineLength(points: PathPoint[]): number {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    const dx = points[index].x - points[index - 1].x;
    const dy = points[index].y - points[index - 1].y;
    total += Math.hypot(dx, dy);
  }
  return Math.round(total * 100) / 100;
}

/** 某等级（Lv1 起）的塔最终属性：对 Lv1 基础值乘绝对倍率（R89，不做逐级累乘）。 */
export interface TowerLevelStats {
  damage: number;
  interval: number;
  range: number;
}

/** 按 R89 口径计算指定等级的伤害、射击间隔与射程（Lv3 伤害 = 基础 × upgradeDamageMul[1]）。 */
export function getTowerLevelStats(kind: TowerKindDef, rules: TowerRules, level: number): TowerLevelStats {
  const maxLevel = Math.max(1, Math.round(rules.maxLevel));
  const step = Math.max(0, Math.min(maxLevel, Math.round(level)) - 1);
  const pick = (list: number[], fallback: number): number => (step <= 0 ? fallback : list[Math.min(step - 1, list.length - 1)] ?? fallback);
  const damageMul = pick(rules.upgradeDamageMul, 1);
  const hasteBonus = pick(rules.upgradeHasteBonus, 0);
  const rangeBonus = pick(rules.upgradeRangeBonus, 0);
  const round2 = (value: number): number => Math.round(value * 100) / 100;
  return {
    damage: round2(kind.damage * damageMul),
    interval: round2(kind.interval / (1 + Math.max(0, hasteBonus))),
    range: round2(kind.range * (1 + Math.max(0, rangeBonus))),
  };
}

/** 从当前等级升到下一级的费用（`upgradeCostPct[level-1] × 造价`，四舍五入到整数金币）。 */
export function towerUpgradeCost(kind: TowerKindDef, rules: TowerRules, currentLevel: number): number {
  const index = Math.max(0, Math.round(currentLevel) - 1);
  const pct = rules.upgradeCostPct[index] ?? rules.upgradeCostPct[rules.upgradeCostPct.length - 1] ?? 1;
  return Math.max(0, Math.round(kind.cost * pct));
}

/** 塔的出售返还金币（`sellRefundPct × 已投入总金币`）。 */
export function towerSellRefund(totalInvested: number, rules: TowerRules): number {
  const pct = Math.min(1, Math.max(0, rules.sellRefundPct));
  return Math.floor(totalInvested * pct);
}
