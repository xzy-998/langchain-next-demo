import type { BoonDef, ExtractionRules, Item, LootRules, Rarity } from './types.ts';
import type { Rng } from './rng.ts';
import { FIELD } from './config.ts';
import { salvageValue } from './items.ts';
import { effectiveLuck } from './loot-rules.ts';

/**
 * 搜打撤（悬赏猎人）纯逻辑模块：搜刮点/撤离点布局、三档读条、背包与安全箱、
 * 阵亡与保险结算、营地四项消费、悬赏目标与猎场主阈值、专属恩赐数据。
 * 不依赖 PixiJS，供 game.ts 运行时与 tests/extraction.test.mjs 共用。
 */

export interface ExtractionPos {
  x: number;
  y: number;
}

/** 场地中心：撤离点与搜刮点的安全距离以它为圆心计算。 */
export const EXTRACTION_CENTER: ExtractionPos = { x: 720, y: 420 };
/** 搜刮点距场地中心的最小距离。 */
export const EXTRACTION_CENTER_CLEARANCE = 150;
/** 搜刮点距任一撤离点的最小距离。 */
export const EXTRACTION_EXIT_CLEARANCE = 100;
/** 搜刮点之间的最小间距。 */
export const EXTRACTION_LOOT_SPACING = 120;
/** 搜刮点交互半径（进入该范围可按 F 读条搜刮）。 */
export const EXTRACTION_LOOT_RADIUS = 78;
/** 撤离点圆形区域半径（站在圈内累计读条）。 */
export const EXTRACTION_POINT_RADIUS = 92;
/** 搜刮点与撤离点距场地边界的最小边距。 */
export const EXTRACTION_FIELD_MARGIN = 60;

/** 四个候选撤离点：左上 / 右下为一组，右上 / 左下为左右镜像组。 */
export const EXTRACTION_EXTRACT_CANDIDATES: ReadonlyArray<ExtractionPos> = [
  { x: 180, y: 200 },
  { x: 1260, y: 640 },
  { x: 1260, y: 200 },
  { x: 180, y: 640 },
];

/** 12 个固定搜刮点坐标（前 5 个为默认 5 点布局），全部避开中心 150 与撤离点 100 的禁区。 */
export const EXTRACTION_LOOT_POSITIONS: ReadonlyArray<ExtractionPos> = [
  { x: 520, y: 250 },
  { x: 930, y: 260 },
  { x: 300, y: 590 },
  { x: 1130, y: 590 },
  { x: 720, y: 620 },
  { x: 180, y: 420 },
  { x: 1260, y: 420 },
  { x: 300, y: 270 },
  { x: 1140, y: 280 },
  { x: 520, y: 470 },
  { x: 920, y: 470 },
  { x: 720, y: 250 },
];

/** 3 个悬赏目标固定刷新点。 */
export const EXTRACTION_TARGET_SPAWNS: ReadonlyArray<ExtractionPos> = [
  { x: 400, y: 500 },
  { x: 1040, y: 500 },
  { x: 720, y: 300 },
];

/** 搜刮点稀有度权重表：普通 60 / 稀有(2 档) 30 / 史诗 8 / 传说 2。 */
export const EXTRACTION_RARITY_TABLE: ReadonlyArray<{ rarity: Rarity; weight: number }> = [
  { rarity: 0, weight: 60 },
  { rarity: 2, weight: 30 },
  { rarity: 3, weight: 8 },
  { rarity: 4, weight: 2 },
];

/** 每次背包/安全箱扩容增加的格数。 */
export const EXTRACTION_BAG_UPGRADE_STEP = 2;
/** 营地回血药剂回复的最大生命比例。 */
export const EXTRACTION_CAMP_HEAL_PCT = 0.5;
/** 背包与安全箱都已满时，新战利品折算为金币的比例。 */
export const EXTRACTION_FULL_SALVAGE_RATE = 0.5;
/** 悬赏目标击杀保底金币：基础 + 每次突袭递增。 */
export const EXTRACTION_TARGET_GOLD_BASE = 24;
export const EXTRACTION_TARGET_GOLD_PER_RAID = 12;
/** 猎场主击杀金币：基础 + 每次突袭递增。 */
export const EXTRACTION_HOUNDMASTER_GOLD_BASE = 80;
export const EXTRACTION_HOUNDMASTER_GOLD_PER_RAID = 30;
/** 猎场主咆哮打断读条的半径。 */
export const EXTRACTION_HOUNDMASTER_ROAR_RADIUS = 240;
/** 猎场主飞扑伤害。 */
export const EXTRACTION_HOUNDMASTER_POUNCE_DAMAGE = 18;
/** 猎场主每次召唤的猎犬数量与冷却间隔。 */
export const EXTRACTION_HOUNDMASTER_SUMMON_COUNT = 2;
export const EXTRACTION_HOUNDMASTER_SUMMON_INTERVAL = 12;
/** 撤离倒计时预警比例：剩余时间低于该比例时计时转红。 */
export const EXTRACTION_RAID_WARN_RATIO = 0.25;
/** 抢先撤离窗口：突袭进行未超过 raidSeconds 的该比例时完成撤离，可获得额外金币。 */
export const EXTRACTION_EARLY_RATIO = 0.5;
/** 抢先撤离额外金币比例：按撤离结算基础金币的该比例追加。 */
export const EXTRACTION_EARLY_BONUS_PCT = 0.5;
/** 读条环三色：搜刮 / 撤离 / 拉闸（拉闸为条件撤离预留色）。 */
export const EXTRACTION_CHANNEL_COLORS = {
  loot: 0xffc857,
  extract: 0x5fe3a0,
  pull: 0x7fb4ff,
} as const;

/** 把数值夹取到 [min, max] 区间。 */
function clampNum(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/** 把数值取整后夹取到 [min, max] 区间。 */
function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/** 按数量返回确定性搜刮点坐标（数量夹在 2–12，取固定表中的前 N 个）。 */
export function extractionLootPositions(count: number): ExtractionPos[] {
  const total = clampInt(count, 2, EXTRACTION_LOOT_POSITIONS.length);
  return EXTRACTION_LOOT_POSITIONS.slice(0, total).map((pos) => ({ ...pos }));
}

/**
 * 生成撤离点坐标：2 个时在「左上+右下」与「右上+左下」之间随机左右镜像；
 * 1 个时取同侧上方点位；3 个时额外补一个对侧下方点位。
 */
export function extractionPointPositions(count: number, rng: Rng): ExtractionPos[] {
  const total = clampInt(count, 1, 3);
  const [tl, br, tr, bl] = EXTRACTION_EXTRACT_CANDIDATES;
  const mirrored = rng.chance(0.5);
  const pair = mirrored ? [tr, bl] : [tl, br];
  if (total === 1) return [{ ...pair[0] }];
  if (total === 2) return [{ ...pair[0] }, { ...pair[1] }];
  const extra = mirrored ? tl : tr;
  return [{ ...pair[0] }, { ...pair[1] }, { ...extra }];
}

export interface ExtractionLayoutCheck {
  /** 所有点位是否都在场地边距内。 */
  insideField: boolean;
  /** 搜刮点是否都离场地中心至少 150。 */
  centerClear: boolean;
  /** 搜刮点是否都离任一撤离点至少 100。 */
  exitClear: boolean;
  /** 搜刮点彼此间距是否都不小于 120。 */
  spacingOk: boolean;
  /** 以上四项是否全部满足。 */
  ok: boolean;
}

/** 校验搜刮点与撤离点布局是否满足全部安全距离约束。 */
export function validateExtractionLayout(loot: ExtractionPos[], exits: ExtractionPos[]): ExtractionLayoutCheck {
  const inside = (pos: ExtractionPos): boolean =>
    pos.x >= FIELD.left + EXTRACTION_FIELD_MARGIN &&
    pos.x <= FIELD.right - EXTRACTION_FIELD_MARGIN &&
    pos.y >= FIELD.top + EXTRACTION_FIELD_MARGIN &&
    pos.y <= FIELD.bottom - EXTRACTION_FIELD_MARGIN;
  const insideField = loot.every(inside) && exits.every(inside);
  const centerClear = loot.every((pos) => Math.hypot(pos.x - EXTRACTION_CENTER.x, pos.y - EXTRACTION_CENTER.y) >= EXTRACTION_CENTER_CLEARANCE);
  const exitClear = loot.every((pos) => exits.every((exit) => Math.hypot(pos.x - exit.x, pos.y - exit.y) >= EXTRACTION_EXIT_CLEARANCE));
  let spacingOk = true;
  for (let i = 0; i < loot.length; i += 1) {
    for (let j = i + 1; j < loot.length; j += 1) {
      if (Math.hypot(loot[i].x - loot[j].x, loot[i].y - loot[j].y) < EXTRACTION_LOOT_SPACING) spacingOk = false;
    }
  }
  return { insideField, centerClear, exitClear, spacingOk, ok: insideField && centerClear && exitClear && spacingOk };
}

/** 搜刮稀有度权重随幸运值的线性调整：幸运越高普通越少、史诗与传说越多（基础 60/30/8/2）。 */
export function extractionRarityWeights(luck: number): [number, number, number, number] {
  const l = Math.max(0, Number.isFinite(luck) ? luck : 0);
  return [Math.max(10, 60 - l * 1.5), 30 + l * 0.3, 8 + l * 0.5, 2 + l * 0.7];
}

/** 计算搜刮实际幸运：开启掉落强化时先经过幸运软上限折算，否则直接取原值。 */
export function extractionLuck(rawLuck: number, lootRules: LootRules | null): number {
  const value = Math.max(0, Number.isFinite(rawLuck) ? rawLuck : 0);
  return lootRules ? effectiveLuck(value, lootRules) : value;
}

/** 按幸运权重掷出一个搜刮点稀有度（只会是 0 普通 / 2 稀有 / 3 史诗 / 4 传说）。 */
export function rollExtractionRarity(rng: Rng, luck = 0): Rarity {
  const weights = extractionRarityWeights(luck);
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = rng.next() * total;
  for (let index = 0; index < weights.length; index += 1) {
    roll -= weights[index];
    if (roll < 0) return EXTRACTION_RARITY_TABLE[index].rarity;
  }
  return EXTRACTION_RARITY_TABLE[weights.length - 1].rarity;
}

/** 稀有度对应的搜刮读条档位：普通(0/1)→0 档、稀有与史诗(2/3)→1 档、传说(4)→2 档。 */
export function lootChannelTier(rarity: number): 0 | 1 | 2 {
  if (rarity >= 4) return 2;
  if (rarity >= 2) return 1;
  return 0;
}

/** 计算搜刮读条时长：基础档位时长 × (1 − 读条加速)，加速最多减免 50%。 */
export function lootChannelDuration(tier: number, rules: ExtractionRules, channelSpeedPct = 0): number {
  const tiers = Array.isArray(rules.channelTiers) && rules.channelTiers.length === 3 ? rules.channelTiers : [0.8, 1.6, 2.6];
  const base = Math.max(0.1, tiers[clampInt(tier, 0, 2)] ?? 0.8);
  const speed = clampNum(channelSpeedPct, 0, 0.5);
  return Math.round(base * (1 - speed) * 1000) / 1000;
}

/** 计算撤离读条时长：基础秒数 × (1 − 撤离读条加速)，加速最多减免 80%。 */
export function extractChannelDuration(rules: ExtractionRules, extractChannelSpeedPct = 0): number {
  const base = Math.max(0.5, Number(rules.channelSeconds) || 6);
  const speed = clampNum(extractChannelSpeedPct, 0, 0.8);
  return Math.round(base * (1 - speed) * 1000) / 1000;
}

/** 读条状态：kind 区分搜刮点读条与撤离点读条，progress 为已累计秒数。 */
export interface ExtractionChannel {
  kind: 'loot' | 'extract';
  index: number;
  progress: number;
  duration: number;
}

/** 创建一条新的读条状态（进度清零）。 */
export function startChannel(kind: 'loot' | 'extract', index: number, duration: number): ExtractionChannel {
  return { kind, index, progress: 0, duration: Math.max(0.05, duration) };
}

/** 推进读条进度，返回是否已经读满完成。 */
export function tickChannel(channel: ExtractionChannel, dt: number): boolean {
  channel.progress = Math.min(channel.duration, channel.progress + Math.max(0, dt));
  return channel.progress >= channel.duration;
}

/** 受击回退：按总时长的 interruptPct 扣减进度（最低回退到 0），返回本次回退的秒数。 */
export function rollbackChannel(channel: ExtractionChannel, interruptPct: number): number {
  const pct = clampNum(interruptPct, 0, 1);
  const before = channel.progress;
  channel.progress = Math.max(0, channel.progress - channel.duration * pct);
  return Math.round((before - channel.progress) * 1000) / 1000;
}

/** 读条剩余秒数（四舍五入到 0.001）。 */
export function channelRemaining(channel: ExtractionChannel): number {
  return Math.max(0, Math.round((channel.duration - channel.progress) * 1000) / 1000);
}

/** 当前背包上限：基础格数 + 已完成的背包扩容次数 × 2。 */
export function extractionBagCap(rules: ExtractionRules, bagUpgradeLevel = 0): number {
  return Math.max(1, Math.round(rules.bagCap) + clampInt(bagUpgradeLevel, 0, 2) * EXTRACTION_BAG_UPGRADE_STEP);
}

/** 当前安全箱上限：基础格数 + 扩容次数 × 2 + 安全箱恩赐加成。 */
export function extractionSafeCap(rules: ExtractionRules, safeUpgradeLevel = 0, safeSlotsBonus = 0): number {
  return Math.max(
    0,
    Math.round(rules.safeSlots) +
      clampInt(safeUpgradeLevel, 0, 1) * EXTRACTION_BAG_UPGRADE_STEP +
      Math.max(0, Math.floor(safeSlotsBonus)),
  );
}

/** 下一次背包扩容的价格；已扩满两次时返回 null。 */
export function extractionBagUpgradeCost(rules: ExtractionRules, level: number): number | null {
  const idx = Math.max(0, Math.floor(level));
  if (idx >= 2) return null;
  const costs = Array.isArray(rules.bagUpgradeCost) && rules.bagUpgradeCost.length === 2 ? rules.bagUpgradeCost : [80, 140];
  return Math.max(0, Math.round(costs[idx] ?? 0));
}

/** 安全箱扩容价格；已扩容一次时返回 null。 */
export function extractionSafeUpgradeCost(rules: ExtractionRules, level: number): number | null {
  if (Math.max(0, Math.floor(level)) >= 1) return null;
  return Math.max(0, Math.round(rules.safeUpgradeCost));
}

/** 单件搜刮物的估值（与分解价一致：10 + 稀有度 × 18 + 等级 × 3）。 */
export function extractionItemValue(item: Item): number {
  return salvageValue(item);
}

/** 统计一组物品的总估值。 */
export function extractionBagValue(items: Item[]): number {
  return items.reduce((sum, item) => sum + extractionItemValue(item), 0);
}

/**
 * 把一件战利品收入背包：背包有位置进背包，否则进安全箱，都满返回 'full'。
 */
export function pushExtractionLoot(
  bag: Item[],
  safe: Item[],
  item: Item,
  bagCap: number,
  safeCap: number,
): 'bag' | 'safe' | 'full' {
  if (bag.length < Math.max(0, bagCap)) {
    bag.push(item);
    return 'bag';
  }
  if (safe.length < Math.max(0, safeCap)) {
    safe.push(item);
    return 'safe';
  }
  return 'full';
}

/** 把背包中估值最高的一件物品移入安全箱；安全箱已满或背包为空时返回 null。 */
export function secureBestItem(bag: Item[], safe: Item[], safeCap: number): Item | null {
  if (safe.length >= Math.max(0, safeCap) || bag.length === 0) return null;
  let bestIndex = 0;
  let bestValue = -1;
  for (let index = 0; index < bag.length; index += 1) {
    const value = extractionItemValue(bag[index]);
    if (value > bestValue) {
      bestValue = value;
      bestIndex = index;
    }
  }
  const [item] = bag.splice(bestIndex, 1);
  safe.push(item);
  return item ?? null;
}

/** 一次突袭的结算结果：带出 / 流失 / 保留三栏与金币、经验变化。 */
export interface ExtractionSettlement {
  outcome: 'extracted' | 'dead';
  /** 成功撤离时带出的物品（背包 + 安全箱）；阵亡时为空。 */
  broughtOut: Item[];
  /** 阵亡时真正流失的背包物品（已扣除保险返还）。 */
  lost: Item[];
  /** 阵亡后保留的物品：安全箱 + 背包未流失部分 + 保险返还。 */
  kept: Item[];
  /** 保险返还的物品（从流失物品中按价值从高到低取 50%）。 */
  insuranceReturned: Item[];
  /** 撤离结算奖励金币（含贪婪等恩赐加成与抢先撤离奖励）。 */
  goldReward: number;
  /** 抢先撤离窗口内完成撤离追加的额外金币（已计入 goldReward）。 */
  earlyBonus: number;
  /** 阵亡扣除的金币。 */
  goldLost: number;
  /** 本次带回物品提供的经验。 */
  xp: number;
  broughtValue: number;
  lostValue: number;
  keptValue: number;
}

export interface ExtractionSettlementInput {
  bag: Item[];
  safe: Item[];
  gold: number;
  insured: boolean;
  /** 本次突袭已用时间（秒）；省略时视为未触发抢先撤离奖励。 */
  elapsed?: number;
}

/** 结算相关的规则恩赐取值（来自 collectRuleBonus）。 */
export interface ExtractionRuleBonusLike {
  extractGoldPct?: number;
  extractGoldLossPct?: number;
}

/**
 * 计算一次突袭的结算结果：
 * - 撤离成功：背包 + 安全箱全部带出，金币 =（基础 + 每稀有度加成 × 稀有度总和）×（1 + 撤离金币加成），经验 = 每件带回物品经验 × 件数；
 * - 阵亡：按估值从低到高流失 round(件数 × deathDropPct) 件，安全箱必然保留；已投保时从流失物品中返还 round(流失件数 × insureReturnPct) 件（优先高价值）；
 *   金币损失 = round(金币 × (deathGoldLossPct + 阵亡金币损失减免))。
 */
export function resolveExtractionSettlement(
  input: ExtractionSettlementInput,
  rules: ExtractionRules,
  bonus: ExtractionRuleBonusLike = {},
  outcome: 'extracted' | 'dead',
): ExtractionSettlement {
  if (outcome === 'extracted') {
    const broughtOut = [...input.bag, ...input.safe];
    const raritySum = broughtOut.reduce((sum, item) => sum + Math.max(0, item.rarity), 0);
    const goldMult = 1 + Math.max(0, bonus.extractGoldPct ?? 0);
    const baseGold = Math.max(
      0,
      Math.round((Math.max(0, rules.extractGoldBase) + Math.max(0, rules.extractGoldPerRarity) * raritySum) * goldMult),
    );
    // 抢先撤离：窗口内成功撤离按基础金币追加奖励，激励玩家权衡搜刮收益与时间风险。
    const earlyBonus = earlyExtractionBonus(rules, input.elapsed, baseGold);
    const goldReward = baseGold + earlyBonus;
    const xp = Math.max(0, Math.round(Math.max(0, rules.extractXpPerItem) * broughtOut.length));
    return {
      outcome,
      broughtOut,
      lost: [],
      kept: [],
      insuranceReturned: [],
      goldReward,
      earlyBonus,
      goldLost: 0,
      xp,
      broughtValue: extractionBagValue(broughtOut),
      lostValue: 0,
      keptValue: 0,
    };
  }
  const bag = [...input.bag];
  const dropPct = clampNum(rules.deathDropPct, 0, 1);
  const lostCount = clampInt(Math.round(bag.length * dropPct), 0, bag.length);
  // 按估值从低到高流失：低价值物品先掉，高价值物品更可能保下来。
  const byValueAsc = bag
    .map((item, index) => ({ item, index, value: extractionItemValue(item) }))
    .sort((a, b) => a.value - b.value || a.index - b.index);
  const lostIndexes = new Set(byValueAsc.slice(0, lostCount).map((entry) => entry.index));
  let lost = bag.filter((_, index) => lostIndexes.has(index));
  const keptBag = bag.filter((_, index) => !lostIndexes.has(index));
  const insuranceReturned: Item[] = [];
  if (input.insured && lost.length > 0) {
    const returnPct = clampNum(rules.insureReturnPct, 0, 1);
    const returnCount = clampInt(Math.round(lost.length * returnPct), 0, lost.length);
    const byValueDesc = lost
      .map((item, index) => ({ item, index, value: extractionItemValue(item) }))
      .sort((a, b) => b.value - a.value || a.index - b.index);
    const returnedIndexes = new Set(byValueDesc.slice(0, returnCount).map((entry) => entry.index));
    insuranceReturned.push(...lost.filter((_, index) => returnedIndexes.has(index)));
    lost = lost.filter((_, index) => !returnedIndexes.has(index));
  }
  const kept = [...keptBag, ...input.safe, ...insuranceReturned];
  const goldLossPct = clampNum(rules.deathGoldLossPct + (bonus.extractGoldLossPct ?? 0), 0, 1);
  const goldLost = Math.max(0, Math.round(Math.max(0, input.gold) * goldLossPct));
  const xp = Math.max(0, Math.round(Math.max(0, rules.extractXpPerItem) * kept.length));
  return {
    outcome,
    broughtOut: [],
    lost,
    kept,
    insuranceReturned,
    goldReward: 0,
    earlyBonus: 0,
    goldLost,
    xp,
    broughtValue: 0,
    lostValue: extractionBagValue(lost),
    keptValue: extractionBagValue(kept),
  };
}

/** 营地可用消费项。 */
export type CampActionId = 'heal' | 'bagUpgrade' | 'safeUpgrade' | 'insure';

/** 营地购买所需的玩家状态快照。 */
export interface ExtractionCampState {
  gold: number;
  hp: number;
  maxHp: number;
  insured: boolean;
  bagUpgradeLevel: number;
  safeUpgradeLevel: number;
  /** 「保险箱」等恩赐提供的安全箱额外格数，用于扩容结果文案与实际容量保持一致。 */
  safeSlotsBonus?: number;
}

/** 营地单个消费项的报价与可购买状态。 */
export interface CampOffer {
  id: CampActionId;
  cost: number | null;
  available: boolean;
  reason: string;
}

/** 营地回血药剂回复的生命值。 */
export function campHealAmount(maxHp: number): number {
  return Math.max(1, Math.round(Math.max(1, maxHp) * EXTRACTION_CAMP_HEAL_PCT));
}

/** 生成营地四项消费（回血药剂 / 背包扩容 / 安全箱扩容 / 保险）的报价与可购买状态。 */
export function campOffers(rules: ExtractionRules, state: ExtractionCampState): CampOffer[] {
  const healCost = Math.max(0, Math.round(rules.campHealCost));
  const bagCost = extractionBagUpgradeCost(rules, state.bagUpgradeLevel);
  const safeCost = extractionSafeUpgradeCost(rules, state.safeUpgradeLevel);
  const insureCost = Math.max(0, Math.round(rules.insureCost));
  return [
    {
      id: 'heal',
      cost: healCost,
      available: state.hp < state.maxHp && state.gold >= healCost,
      reason: state.hp >= state.maxHp ? '生命已满' : state.gold < healCost ? '金币不足' : '',
    },
    {
      id: 'bagUpgrade',
      cost: bagCost,
      available: bagCost !== null && state.gold >= bagCost,
      reason: bagCost === null ? '已达上限' : state.gold < bagCost ? '金币不足' : '',
    },
    {
      id: 'safeUpgrade',
      cost: safeCost,
      available: safeCost !== null && state.gold >= safeCost,
      reason: safeCost === null ? '已达上限' : state.gold < safeCost ? '金币不足' : '',
    },
    {
      id: 'insure',
      cost: insureCost,
      available: !state.insured && state.gold >= insureCost,
      reason: state.insured ? '已投保' : state.gold < insureCost ? '金币不足' : '',
    },
  ];
}

export interface CampPurchaseResult {
  ok: boolean;
  state: ExtractionCampState;
  cost: number;
  message: string;
}

/** 执行一次营地消费：校验报价与余额后扣费并返回新状态，失败时状态保持不变。 */
export function campPurchase(rules: ExtractionRules, state: ExtractionCampState, id: CampActionId): CampPurchaseResult {
  const offer = campOffers(rules, state).find((item) => item.id === id);
  if (!offer || offer.cost === null) {
    return { ok: false, state: { ...state }, cost: 0, message: offer?.reason || '已达上限' };
  }
  if (!offer.available) {
    return { ok: false, state: { ...state }, cost: 0, message: offer.reason || '无法购买' };
  }
  const next: ExtractionCampState = { ...state, gold: Math.max(0, state.gold - offer.cost) };
  let message = '';
  if (id === 'heal') {
    const heal = Math.min(Math.max(0, state.maxHp - state.hp), campHealAmount(state.maxHp));
    next.hp = state.hp + heal;
    message = `生命 +${heal}`;
  } else if (id === 'bagUpgrade') {
    next.bagUpgradeLevel = state.bagUpgradeLevel + 1;
    message = `背包扩容至 ${extractionBagCap(rules, next.bagUpgradeLevel)} 格`;
  } else if (id === 'safeUpgrade') {
    next.safeUpgradeLevel = state.safeUpgradeLevel + 1;
    message = `安全箱扩容至 ${extractionSafeCap(rules, next.safeUpgradeLevel, state.safeSlotsBonus ?? 0)} 格`;
  } else {
    next.insured = true;
    message = `已投保：阵亡返还 ${Math.round(clampNum(rules.insureReturnPct, 0, 1) * 100)}% 流失物品`;
  }
  return { ok: true, state: next, cost: offer.cost, message };
}

/** 悬赏目标与猎场主击杀的保底最低稀有度（默认 3 = 史诗）。 */
export function bountyTargetMinRarity(rules: ExtractionRules): Rarity {
  return clampInt(rules.bossMinRarityOnKill, 0, 4) as Rarity;
}

/** 猎场主是否已到登场时刻：突袭已进行时间 ≥ raidSeconds × houndmasterAt。 */
export function shouldSpawnHoundmaster(raidElapsed: number, rules: ExtractionRules): boolean {
  const at = clampNum(rules.houndmasterAt, 0, 1);
  return raidElapsed >= Math.max(0, rules.raidSeconds) * at;
}

/** 判断突袭已用时间是否仍在抢先撤离窗口内（elapsed ≤ raidSeconds × 50%）。 */
export function isEarlyExtractionWindow(rules: ExtractionRules, elapsed: number | undefined): boolean {
  if (elapsed === undefined || !Number.isFinite(elapsed)) return false;
  return elapsed >= 0 && elapsed <= Math.max(0, rules.raidSeconds) * EXTRACTION_EARLY_RATIO;
}

/** 计算抢先撤离额外金币：窗口内成功撤离按基础金币的 50% 追加，否则为 0。 */
export function earlyExtractionBonus(rules: ExtractionRules, elapsed: number | undefined, baseGold: number): number {
  if (!isEarlyExtractionWindow(rules, elapsed)) return 0;
  return Math.max(0, Math.round(Math.max(0, baseGold) * EXTRACTION_EARLY_BONUS_PCT));
}

/** 悬赏目标击杀金币：基础 + 每次突袭递增。 */
export function extractionTargetGold(raidIndex: number): number {
  return Math.max(1, Math.round(EXTRACTION_TARGET_GOLD_BASE + EXTRACTION_TARGET_GOLD_PER_RAID * Math.max(0, raidIndex - 1)));
}

/** 猎场主击杀金币：基础 + 每次突袭递增。 */
export function extractionHoundmasterGold(raidIndex: number): number {
  return Math.max(1, Math.round(EXTRACTION_HOUNDMASTER_GOLD_BASE + EXTRACTION_HOUNDMASTER_GOLD_PER_RAID * Math.max(0, raidIndex - 1)));
}

/** 突袭倒计时是否进入红色预警区间（剩余 ≤ 25%）。 */
export function isRaidWarnTime(raidLeft: number, rules: ExtractionRules): boolean {
  return Math.max(0, raidLeft) <= Math.max(0, rules.raidSeconds) * EXTRACTION_RAID_WARN_RATIO;
}

/** 悬赏猎人 5 枚专属恩赐（exclusive，不进入随机三选一池）。 */
export const EXTRACTION_BOONS: BoonDef[] = [
  {
    id: 'lightHands',
    name: '轻装快手',
    glyph: '快',
    color: 0xffd166,
    desc: '搜刮读条速度 +15%',
    flavor: '废土上的老手从不和箱子较劲：手指一动，锁扣就开了。',
    maxStacks: 2,
    exclusive: true,
    effect: { kind: 'rule', key: 'channelSpeedPct', value: 0.15 },
  },
  {
    id: 'safeCase',
    name: '保险箱',
    glyph: '箱',
    color: 0x78c6ff,
    desc: '安全箱 +1 格',
    flavor: '最值钱的东西，要放在连死亡都翻不到的那一层。',
    maxStacks: 2,
    exclusive: true,
    effect: { kind: 'rule', key: 'safeSlotsBonus', value: 1 },
  },
  {
    id: 'hunterEye',
    name: '猎人之眼',
    glyph: '眼',
    color: 0x9be36b,
    desc: '搜刮与悬赏掉落幸运 +12',
    flavor: '废墟里哪只箱子值得开，他隔着三堵墙就能闻出来。',
    maxStacks: 3,
    exclusive: true,
    effect: { kind: 'rule', key: 'lootLuck', value: 12 },
  },
  {
    id: 'desperado',
    name: '亡命徒',
    glyph: '命',
    color: 0xff8a5c,
    desc: '撤离读条速度 +20%，阵亡金币损失 −10%',
    flavor: '别人数着秒撤离，他只数自己还剩几条命。',
    maxStacks: 1,
    exclusive: true,
    effect: { kind: 'rule', key: 'extractChannelSpeedPct', value: 0.2 },
    extraEffects: [{ kind: 'rule', key: 'extractGoldLossPct', value: -0.1 }],
  },
  {
    id: 'greed',
    name: '贪婪',
    glyph: '贪',
    color: 0xffb347,
    desc: '撤离结算金币 +20%',
    flavor: '再拿一箱，再拿一箱……直到背带勒进肉里才肯往撤离点走。',
    maxStacks: 3,
    exclusive: true,
    effect: { kind: 'rule', key: 'extractGoldPct', value: 0.2 },
  },
];
