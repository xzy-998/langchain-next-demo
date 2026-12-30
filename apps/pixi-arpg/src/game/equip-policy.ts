import type { Item, SlotId } from './types.ts';
import { SLOT_ORDER } from './config.ts';
import { activeSetTier, countSetPieces, type ItemSetId } from './affixes.ts';

/** 自动穿戴跳过原因：disabled 为作品/玩家关闭，其余为升级装备被保护策略拦下。 */
export type AutoEquipSkipReason = 'disabled' | 'locked' | 'guard-set' | 'min-rarity' | 'not-upgrade' | null;

/** 自动穿戴策略参数：由作品默认值、玩家覆盖值与背包保护设置组合而成。 */
export interface AutoEquipPolicy {
  enabled: boolean;
  locked: boolean;
  guardSet: boolean;
  /** 自动穿戴最低稀有度：-1 表示不限制，否则要求装备稀有度不低于该档。 */
  minRarity: number;
}

/** 单件装备的自动穿戴裁决结果：isUpgrade 独立于保护策略，用于提示“待穿戴”。 */
export interface AutoEquipDecision {
  equip: boolean;
  isUpgrade: boolean;
  reason: AutoEquipSkipReason;
}

// 替换该部位后是否会让任何已激活套装的档位下降：仅当当前已有激活档位且换入后档位变低时返回 true。
export function breaksActiveSet(equipped: Partial<Record<SlotId, Item>>, slot: SlotId, incoming: Item): boolean {
  const before = countSetPieces(equipped);
  const afterEquipped: Partial<Record<SlotId, Item>> = { ...equipped, [slot]: incoming };
  const after = countSetPieces(afterEquipped);
  for (const id of Object.keys(before) as ItemSetId[]) {
    if (after[id] >= before[id]) continue;
    if (activeSetTier(equipped, id) > activeSetTier(afterEquipped, id)) return true;
  }
  return false;
}

// 裁决一件新掉落的升级装备是否自动穿上：关闭、锁定部位、稀有度阈值与套装保护依次拦截。
export function evaluateAutoEquip(
  item: Item,
  current: Item | undefined,
  equipped: Partial<Record<SlotId, Item>>,
  policy: AutoEquipPolicy,
): AutoEquipDecision {
  const isUpgrade = !current || item.score > current.score;
  if (!isUpgrade) return { equip: false, isUpgrade: false, reason: 'not-upgrade' };
  if (!policy.enabled) return { equip: false, isUpgrade: true, reason: 'disabled' };
  if (policy.locked) return { equip: false, isUpgrade: true, reason: 'locked' };
  if (policy.minRarity >= 0 && item.rarity < policy.minRarity) return { equip: false, isUpgrade: true, reason: 'min-rarity' };
  if (policy.guardSet && breaksActiveSet(equipped, item.slot, item)) return { equip: false, isUpgrade: true, reason: 'guard-set' };
  return { equip: true, isUpgrade: true, reason: null };
}

/** 塔防装备加成结果：战力总和换算防御塔伤害与核心生命百分比。 */
export interface TowerEquipmentBonus {
  count: number;
  score: number;
  powerPct: number;
  coreHpPct: number;
}

/** 塔防装备加成换算系数：每点装备战力提供 0.04% 塔伤与 0.025% 核心生命，分别封顶 30% 与 20%。 */
export const TOWER_EQUIP_POWER_PCT_PER_SCORE = 0.0004;
export const TOWER_EQUIP_CORE_PCT_PER_SCORE = 0.00025;
export const TOWER_EQUIP_POWER_PCT_CAP = 0.3;
export const TOWER_EQUIP_CORE_PCT_CAP = 0.2;

// 汇总当前已装备物品并换算塔防加成：只统计已装备栏位，保证只读展示与运行期结算口径一致。
export function towerEquipmentBonus(equipped: Partial<Record<SlotId, Item>>): TowerEquipmentBonus {
  let count = 0;
  let score = 0;
  for (const slot of SLOT_ORDER) {
    const item = equipped[slot];
    if (!item) continue;
    count += 1;
    score += Math.max(0, item.score);
  }
  const roundPct = (value: number): number => Math.round(value * 10000) / 10000;
  return {
    count,
    score,
    powerPct: roundPct(Math.min(TOWER_EQUIP_POWER_PCT_CAP, score * TOWER_EQUIP_POWER_PCT_PER_SCORE)),
    coreHpPct: roundPct(Math.min(TOWER_EQUIP_CORE_PCT_CAP, score * TOWER_EQUIP_CORE_PCT_PER_SCORE)),
  };
}

// 生成塔防只读装备摘要文本：同时用于指挥 HUD 与暂停面板，展示装备件数、战力与塔/核心加成。
export function towerEquipmentSummary(equipped: Partial<Record<SlotId, Item>>): string {
  const bonus = towerEquipmentBonus(equipped);
  return `装备 ${bonus.count}/${SLOT_ORDER.length} · 战力 ${bonus.score} · 塔伤 +${Math.round(bonus.powerPct * 100)}% · 核心 +${Math.round(bonus.coreHpPct * 100)}%`;
}
