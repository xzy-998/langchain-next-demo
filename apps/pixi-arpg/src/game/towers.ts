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

/** 路径坐标点（画布像素坐标）。 */
export interface PathPoint {
  x: number;
  y: number;
}

/** 两条内置出怪路径：lane（折线走廊）与 snake（蛇形长路），坐标口径见 99 设计文档 4.1。 */
export const TOWER_PATHS: Record<'lane' | 'snake', PathPoint[]> = {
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
};

/** 计算折线路径总长度（像素）：lane 1035.8、snake 2383.4（保留两位小数）。 */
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
