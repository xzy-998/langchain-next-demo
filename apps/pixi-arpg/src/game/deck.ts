import {
  DECK_ASCENSION,
  DEFAULT_DECK_CONTENT,
  type DeckAscensionDef,
} from './deck-content.ts';
import type {
  BoonDef,
  DeckBossDef,
  DeckCardDef,
  DeckCardType,
  DeckCardValues,
  DeckContent,
  DeckEnemyDef,
  DeckIntent,
  DeckIntentKind,
  DeckRules,
  RuleBoonKey,
} from './types.ts';

export { DECK_ASCENSION, type DeckAscensionDef };

/** 牌组卡池（24 张，默认内容与编辑器初始内容同源）。 */
export const DECK_CARDS = DEFAULT_DECK_CONTENT.cards;
/** 牌组起始牌组（5 打击 + 4 防御 + 1 重击）。 */
export const DECK_STARTING = DEFAULT_DECK_CONTENT.startingDeck;
/** 牌组意图敌人（3 普通 + 2 精英）。 */
export const DECK_ENEMIES = DEFAULT_DECK_CONTENT.enemies;
/** 牌组意图首领（3 位，均有阶段 2）。 */
export const DECK_BOSSES = DEFAULT_DECK_CONTENT.bosses;

/** 攀塔者基础生命上限：12 层压缩结构下的校准值（初版 80 时第 12 层首领到达率与胜率过低，见 topics/26-deck-numbers.md）。 */
export const DECK_BASE_MAX_HP = 100;
/** 开局携带的专属遗物编号。 */
export const DECK_STARTING_RELIC = 'thornPendant';
/** 奖励权重缺省值（普通 / 稀有 / 史诗）。 */
export const DECK_DEFAULT_WEIGHTS: readonly [number, number, number] = [60, 37, 3];
/** 卡牌品质名称（与 rarity 0/1/2 对应）。 */
export const DECK_RARITY_NAMES: readonly string[] = ['普通', '稀有', '史诗'];
/** 卡牌类型名称。 */
export const DECK_TYPE_NAMES: Record<DeckCardType, string> = {
  attack: '攻击',
  skill: '技能',
  power: '能力',
  status: '状态',
  curse: '诅咒',
};

// ---------------------------------------------------------------------------
// 按编号查找（默认内容）
// ---------------------------------------------------------------------------

// 按编号查找卡牌定义。
export function getDeckCard(id: string | undefined) {
  if (!id) return undefined;
  return DECK_CARDS.find((card) => card.id === id);
}

// 按编号查找意图敌人定义。
export function getDeckEnemy(id: string | undefined) {
  if (!id) return undefined;
  return DECK_ENEMIES.find((enemy) => enemy.id === id);
}

// 按编号查找意图首领定义。
export function getDeckBoss(id: string | undefined) {
  if (!id) return undefined;
  return DECK_BOSSES.find((boss) => boss.id === id);
}

// 在指定内容包中按编号查找卡牌定义（自定义牌组内容走这里）。
export function findDeckCard(content: DeckContent, id: string | undefined): DeckCardDef | undefined {
  if (!id) return undefined;
  return content.cards.find((card) => card.id === id);
}

// 在指定内容包中按编号查找意图敌人定义。
export function findDeckEnemy(content: DeckContent, id: string | undefined): DeckEnemyDef | undefined {
  if (!id) return undefined;
  return content.enemies.find((enemy) => enemy.id === id);
}

// 在指定内容包中按编号查找意图首领定义。
export function findDeckBoss(content: DeckContent, id: string | undefined): DeckBossDef | undefined {
  if (!id) return undefined;
  return content.bosses.find((boss) => boss.id === id);
}

/** 返回当前进阶等级已生效的全部进阶条目（level ≤ ascension）。 */
export function activeAscensionDefs(ascension: number): DeckAscensionDef[] {
  const clamped = Math.max(0, Math.min(20, Math.floor(ascension)));
  return DECK_ASCENSION.filter((item) => item.level <= clamped);
}

/** 将已生效的进阶条目按 target 累加为修正表（如 eliteHpMul: 0.1 表示精英生命 +10%）。 */
export function ascensionTargets(ascension: number): Record<string, number> {
  const targets: Record<string, number> = {};
  for (const item of activeAscensionDefs(ascension)) {
    targets[item.target] = (targets[item.target] ?? 0) + item.value;
  }
  return targets;
}

// 把数值夹取为整数（用于层数、进阶、能量等配置项的容错）。
function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

// ---------------------------------------------------------------------------
// 专属遗物（10 枚，均为规则恩赐，exclusive：只随牌组模式携带/掉落；relic：按圣遗物展示）
// ---------------------------------------------------------------------------

/** 黄金神像每层的牌组专属战斗金币加成（battleGoldPct 不是通用 RuleBoonKey，只进牌组自己的加成表）。 */
export const DECK_GOLD_IDOL_BATTLE_GOLD_PCT = 0.2;

/** 尖塔牌组 10 枚专属遗物：6 枚基础遗物 + 4 枚幸运系遗物（规则效果与 progression 的 ruleBonus 同键）。 */
export const DECK_RELICS: BoonDef[] = [
  {
    id: 'thornPendant',
    name: '荆棘吊坠',
    glyph: '荆',
    color: 0x9be36b,
    desc: '每回合首次受击时，对攻击者造成 3 点反伤',
    flavor: '吊坠上的刺朝内长着，挡刀的人自己也会疼。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'thornOnHit', value: 3 },
  },
  {
    id: 'energyCore',
    name: '能量核心',
    glyph: '核',
    color: 0x5fe3d4,
    desc: '每场战斗首次打出 2 费及以上的牌时返还 1 点能量',
    flavor: '塔里的旧炉心，烧的是时间，不是柴。',
    maxStacks: 1,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'refundEnergyOnBigCard', value: 1 },
  },
  {
    id: 'emberTome',
    name: '余烬之书',
    glyph: '书',
    color: 0xffb347,
    desc: '战斗胜利后回复 5% 最大生命',
    flavor: '书页烧掉了大半，剩下的字还在发烫。',
    maxStacks: 3,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'healAfterBattlePct', value: 0.05 },
  },
  {
    id: 'drawCharm',
    name: '抽牌护符',
    glyph: '符',
    color: 0x8fdcff,
    desc: '每回合额外抽 1 张牌',
    flavor: '挂在颈间的护符，总在你伸手之前多递一张牌。',
    maxStacks: 1,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'extraDrawPerTurn', value: 1 },
  },
  {
    id: 'blockMaster',
    name: '格挡大师',
    glyph: '壁',
    color: 0x6fb7ff,
    desc: '回合开始时保留 25% 格挡',
    flavor: '真正的守势从不清零，只会在下一次呼吸里继续叠加。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'blockRetainPct', value: 0.25 },
  },
  {
    id: 'cardSoul',
    name: '牌魂',
    glyph: '魂',
    color: 0xc58bff,
    desc: '稀有牌权重 +10%',
    flavor: '牌堆里寄宿着某个老赌徒的魂，偏爱稀有的那几张。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'rareWeightPct', value: 0.1 },
  },
  {
    id: 'fortuneCoin',
    name: '幸运古币',
    glyph: '运',
    color: 0xffd166,
    desc: '幸运 +8：提高稀有牌出现率、战斗金币与精英/首领额外圣遗物掉落几率',
    flavor: '古币的两面刻着同一个字，掷出去的时候从不会输。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 8 },
  },
  {
    id: 'gamblerDice',
    name: '命运骰子',
    glyph: '骰',
    color: 0xff9f5a,
    desc: '幸运 +5 · 稀有牌权重 +5%',
    flavor: '老赌徒临终前把它塞进你手里：点数由你来掷，运气由它来给。',
    maxStacks: 2,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 5 },
    extraEffects: [{ kind: 'rule', key: 'rareWeightPct', value: 0.05 }],
  },
  {
    id: 'goldIdol',
    name: '黄金神像',
    glyph: '金',
    color: 0xf6c56a,
    desc: '幸运 +2 · 战斗金币 +20%',
    flavor: '金像的笑脸在火光里晃了一下，你兜里的硬币也跟着响了一声。',
    maxStacks: 3,
    exclusive: true,
    relic: true,
    // 主效果只能使用合法 RuleBoonKey（battleGoldPct 不是通用键）：战斗金币加成由 collectDeckBonus 按牌组专属规则单独累加。
    effect: { kind: 'rule', key: 'luck', value: 2 },
  },
  {
    id: 'sageStone',
    name: '贤者之石',
    glyph: '贤',
    color: 0x8fdcff,
    desc: '幸运 +6 · 战斗胜利回复 5% 最大生命',
    flavor: '据说贤者用它把石头点成金子，却只用它来止血。',
    maxStacks: 1,
    exclusive: true,
    relic: true,
    effect: { kind: 'rule', key: 'luck', value: 6 },
    extraEffects: [{ kind: 'rule', key: 'healAfterBattlePct', value: 0.05 }],
  },
];

/** 10 枚牌组专属遗物的编号列表。 */
export const DECK_EXCLUSIVE_IDS: readonly string[] = DECK_RELICS.map((relic) => relic.id);

/** 按编号查找牌组专属遗物定义。 */
export function getDeckRelic(id: string | undefined): BoonDef | undefined {
  if (!id) return undefined;
  return DECK_RELICS.find((relic) => relic.id === id);
}

// ---------------------------------------------------------------------------
// 牌组战斗读取的规则加成（由遗物或 progression.ruleBonus 汇总）
// ---------------------------------------------------------------------------

/** 牌组系统读取的 8 项规则加成（6 项通用规则键 + 幸运 + 牌组专属金币加成）。 */
export interface DeckRuleBonus {
  /** 每回合首次受击反伤（点）。 */
  thornOnHit: number;
  /** 每场战斗首次打出 2 费及以上牌返还的能量。 */
  refundEnergyOnBigCard: number;
  /** 战斗胜利后回复最大生命的比例（余烬之书每层 5%）。 */
  healAfterBattlePct: number;
  /** 每回合额外抽牌数。 */
  extraDrawPerTurn: number;
  /** 回合开始时保留格挡的比例。 */
  blockRetainPct: number;
  /** 稀有牌权重提升比例。 */
  rareWeightPct: number;
  /** 综合幸运（通用规则键 luck）：提高稀有/史诗牌权重、战斗金币与精英/首领额外圣遗物掉落几率。 */
  luck: number;
  /** 战斗金币加成比例（牌组专属键，不是通用 RuleBoonKey，主要由 collectDeckBonus 按黄金神像层数汇总）。 */
  battleGoldPct: number;
}

/** 8 项规则加成的零值表。 */
export const EMPTY_DECK_BONUS: DeckRuleBonus = {
  thornOnHit: 0,
  refundEnergyOnBigCard: 0,
  healAfterBattlePct: 0,
  extraDrawPerTurn: 0,
  blockRetainPct: 0,
  rareWeightPct: 0,
  luck: 0,
  battleGoldPct: 0,
};

// 从外部规则加成表读取 8 项牌组键（缺省按 0 处理，忽略非数值）；battleGoldPct 主要来自 collectDeckBonus。
export function pickDeckBonus(ruleBonus: Partial<Record<RuleBoonKey, number>> | Record<string, number> | undefined): DeckRuleBonus {
  const src = ruleBonus ?? {};
  const read = (key: keyof DeckRuleBonus): number => {
    const value = (src as Record<string, unknown>)[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : 0;
  };
  return {
    thornOnHit: read('thornOnHit'),
    refundEnergyOnBigCard: read('refundEnergyOnBigCard'),
    healAfterBattlePct: read('healAfterBattlePct'),
    extraDrawPerTurn: read('extraDrawPerTurn'),
    blockRetainPct: read('blockRetainPct'),
    rareWeightPct: read('rareWeightPct'),
    luck: read('luck'),
    battleGoldPct: read('battleGoldPct'),
  };
}

// 保留 6 位小数，避免浮点累加误差（如 0.05 × 3）。
function roundDeckBonus(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

/** 按整局已拥有遗物（id → 层数）汇总 8 项规则加成：主效果与附加效果均按效果值 × 层数累加。 */
export function collectDeckBonus(relics: Record<string, number>): DeckRuleBonus {
  const bonus: DeckRuleBonus = { ...EMPTY_DECK_BONUS };
  for (const relic of DECK_RELICS) {
    const stacks = Math.max(0, Math.floor(relics[relic.id] ?? 0));
    if (stacks <= 0) continue;
    for (const effect of [relic.effect, ...(relic.extraEffects ?? [])]) {
      if (effect.kind !== 'rule') continue;
      const key = effect.key as keyof DeckRuleBonus;
      if (!(key in bonus)) continue;
      bonus[key] = roundDeckBonus(bonus[key] + effect.value * stacks);
    }
    // 黄金神像的牌组专属加成：战斗金币 +20%/层。battleGoldPct 不是通用 RuleBoonKey，
    // 不进入 progression 的 ruleBonus，只由牌组自己的加成表按遗物层数单独累加。
    if (relic.id === 'goldIdol') {
      bonus.battleGoldPct = roundDeckBonus(bonus.battleGoldPct + DECK_GOLD_IDOL_BATTLE_GOLD_PCT * stacks);
    }
  }
  return bonus;
}

// ---------------------------------------------------------------------------
// 卡牌数值读取
// ---------------------------------------------------------------------------

/** 卡牌是否可升级：状态牌与诅咒牌不可升级。 */
export function deckCardUpgradable(def: DeckCardDef): boolean {
  return def.type !== 'status' && def.type !== 'curse';
}

/** 读取卡牌费用：X 费返回 −1（由出牌流程按当前能量处理）；升级带 cost 增量时扣减且不低于 0。 */
export function deckCardCost(def: DeckCardDef, upgraded: boolean): number {
  if (def.cost === 'X') return -1;
  let cost = Math.max(0, Math.round(def.cost));
  if (upgraded) {
    const delta = def.values?.upgradeDelta?.cost;
    if (typeof delta === 'number') cost = Math.max(0, cost + Math.round(delta));
  }
  return cost;
}

// 升级数值增量的字段白名单（cost 由 deckCardCost 单独处理）。
const DECK_UPGRADE_KEYS = ['damage', 'block', 'draw', 'energy', 'heal', 'strength', 'vulnerable', 'weak', 'burn', 'wound', 'hits', 'special'] as const;

/** 计算卡牌在当前升级状态下的实际数值：有 upgradeDelta 用增量，否则按 campUpgradePct 放大大数值字段。 */
export function deckCardValues(def: DeckCardDef, upgraded: boolean, campUpgradePct = 0.4): DeckCardValues {
  const base = def.values ?? {};
  const out: DeckCardValues = { ...base };
  if (!upgraded) return out;
  const delta = base.upgradeDelta;
  if (delta && Object.keys(delta).length > 0) {
    for (const key of DECK_UPGRADE_KEYS) {
      const add = delta[key];
      if (typeof add === 'number' && add !== 0) out[key] = (out[key] ?? 0) + add;
    }
    return out;
  }
  // 未填写 upgradeDelta 的自定义卡牌：伤害、格挡、治疗按营地升级比例放大并至少 +1。
  const scale = 1 + Math.max(0, campUpgradePct);
  for (const key of ['damage', 'block', 'heal'] as const) {
    const value = base[key] ?? 0;
    if (value > 0) out[key] = Math.max(value + 1, Math.round(value * scale));
  }
  return out;
}

// 升级后卡牌名称（附加「+」标记）。
export function deckCardName(def: DeckCardDef, upgraded: boolean): string {
  return upgraded ? `${def.name}+` : def.name;
}

// 默认 24 张卡的描述数字顺序映射：升级后按序把 desc 中的数字替换为新数值。
const DECK_DESC_TOKENS: Record<string, Array<(v: DeckCardValues) => number>> = {
  strike: [(v) => v.damage ?? 0],
  defend: [(v) => v.block ?? 0],
  bash: [(v) => v.damage ?? 0, (v) => v.vulnerable ?? 0],
  sweep: [(v) => v.damage ?? 0],
  emberShield: [(v) => v.block ?? 0, (v) => v.draw ?? 0],
  ironWall: [(v) => v.block ?? 0],
  drawArt: [(v) => v.draw ?? 0],
  combo: [(v) => v.damage ?? 0, (v) => v.hits ?? 1],
  whirl: [(v) => v.damage ?? 0],
  spark: [(v) => v.damage ?? 0],
  flameSlash: [(v) => v.damage ?? 0, (v) => v.burn ?? 0],
  curseVuln: [(v) => v.vulnerable ?? 0, (v) => v.draw ?? 0],
  emberBurst: [(v) => v.special ?? 0, (v) => v.energy ?? 0],
  execute: [(v) => v.damage ?? 0, (v) => Math.round((v.special ?? 0) * 100), (v) => Math.round((v.damage ?? 0) * 2)],
  battleSpirit: [(v) => v.strength ?? 0],
  emberEcho: [(v) => v.block ?? 0],
  drain: [(v) => v.damage ?? 0, (v) => v.heal ?? 0],
  twinBlade: [(v) => v.special ?? 0],
  incinerate: [(v) => v.damage ?? 0, (v) => v.burn ?? 0],
  undyingEmber: [(v) => v.heal ?? 0],
  hourglass: [(v) => v.energy ?? 0, (v) => v.draw ?? 0],
  annihilate: [(v) => v.damage ?? 0],
};

/** 生成卡牌描述：未升级直接用原文；升级后按默认卡的数字映射替换为新数值，自定义卡回退原文。 */
export function deckCardDesc(def: DeckCardDef, upgraded: boolean, campUpgradePct = 0.4): string {
  if (!upgraded) return def.desc;
  const tokens = DECK_DESC_TOKENS[def.id];
  if (!tokens) return def.desc;
  const values = deckCardValues(def, true, campUpgradePct);
  let index = 0;
  return def.desc.replace(/\d+(?:\.\d+)?/g, (match) => {
    const token = tokens[index];
    index += 1;
    return token ? String(token(values)) : match;
  });
}

// ---------------------------------------------------------------------------
// 层数与遭遇编成
// ---------------------------------------------------------------------------

/** 单层类型：普通战、精英战、营地、首领战。 */
export type DeckFloorKind = 'normal' | 'elite' | 'camp' | 'boss';
/** 战斗类型（不含营地）。 */
export type DeckEncounterKind = 'normal' | 'elite' | 'boss';

/** 楼层计划条目：决定第 floor 层发生什么战斗。 */
export interface DeckFloorPlanEntry {
  floor: number;
  kind: DeckFloorKind;
  enemyIds: string[];
  bossId?: string;
}

// 收集不重复且升序的楼层编号。
function uniqueSorted(list: readonly number[] | undefined): number[] {
  if (!Array.isArray(list)) return [];
  const set = new Set<number>();
  for (const raw of list) {
    if (typeof raw === 'number' && Number.isFinite(raw)) set.add(Math.round(raw));
  }
  return [...set].sort((a, b) => a - b);
}

// 普通战敌人池（非精英、非首领条目）。
function deckNormalPool(content: DeckContent): string[] {
  return content.enemies.filter((enemy) => !/^elite/i.test(enemy.id)).map((enemy) => enemy.id);
}

// 精英敌人池（编号以 elite 开头）。
function deckElitePool(content: DeckContent): string[] {
  return content.enemies.filter((enemy) => /^elite/i.test(enemy.id)).map((enemy) => enemy.id);
}

/** 生成普通战编成：第 1 层固定两只尖塔信徒（首分钟教学），其余按层数配 2–4 只并错位轮转。 */
export function deckNormalEncounter(floor: number, content: DeckContent = DEFAULT_DECK_CONTENT): string[] {
  const pool = deckNormalPool(content);
  if (pool.length === 0) return [];
  if (floor <= 1) {
    const first = pool.includes('spireCultist') ? 'spireCultist' : pool[0];
    return [first, first];
  }
  const count = floor <= 3 ? 2 : floor <= 8 ? 3 : 4;
  const list: string[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (((floor - 2 + i) % pool.length) + pool.length) % pool.length;
    list.push(pool[idx]);
  }
  return list;
}

/** 生成精英战编成：按层数轮换 1 只精英 + 1 只普通怪；无精英内容时回退普通战。 */
export function deckEliteEncounter(floor: number, content: DeckContent = DEFAULT_DECK_CONTENT): string[] {
  const elites = deckElitePool(content);
  const pool = deckNormalPool(content);
  const list: string[] = [];
  if (elites.length > 0) list.push(elites[((floor - 1) % elites.length + elites.length) % elites.length]);
  if (pool.length > 0) list.push(pool[Math.max(0, floor) % pool.length]);
  return list.length > 0 ? list : deckNormalEncounter(floor, content);
}

/**
 * 生成整局楼层计划（R7 落地口径）：
 * − 第 1..floors 层默认普通战；campFloors 变为营地；
 * − 首领池前 n−1 位依次落在最靠前的 n−1 个精英层，最后一位固定落在 bossFloor；
 * − 没有被首领占用的精英层保留为精英战；其余普通战按层数生成编成。
 */
export function deckFloorPlan(rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): DeckFloorPlanEntry[] {
  const floors = Math.max(1, Math.round(rules.floors || 1));
  const bossFloor = clampInt(Number.isFinite(rules.bossFloor) ? rules.bossFloor : floors, 1, floors);
  const poolIds = Array.isArray(rules.bossPool) && rules.bossPool.length > 0 ? rules.bossPool : content.bosses.map((boss) => boss.id);
  const bossIds = poolIds.filter((id) => content.bosses.some((boss) => boss.id === id));
  const eliteFloors = uniqueSorted(rules.eliteFloors).filter((f) => f >= 1 && f <= floors && f !== bossFloor);
  const campFloors = uniqueSorted(rules.campFloors).filter((f) => f >= 1 && f <= floors && f !== bossFloor);
  const plan: DeckFloorPlanEntry[] = [];
  for (let f = 1; f <= floors; f++) plan.push({ floor: f, kind: 'normal', enemyIds: [] });
  // 营地占位：与精英层重叠时按规则提示“只按精英战处理”，营地让位。
  for (const f of campFloors) {
    if (!eliteFloors.includes(f)) plan[f - 1] = { floor: f, kind: 'camp', enemyIds: [] };
  }
  // 首领占位：最后一位固定在 bossFloor，其余依次占用最靠前的空余精英层。
  const bossAt = new Map<number, string>();
  if (bossIds.length > 0) {
    const slots = eliteFloors.filter((f) => plan[f - 1].kind === 'normal');
    const earlier = bossIds.slice(0, -1);
    earlier.forEach((id, i) => {
      const slot = slots[i];
      if (slot !== undefined) bossAt.set(slot, id);
    });
    bossAt.set(bossFloor, bossIds[bossIds.length - 1]);
  }
  for (const [floor, bossId] of bossAt) plan[floor - 1] = { floor, kind: 'boss', enemyIds: [], bossId };
  // 未被首领占用的精英层。
  for (const f of eliteFloors) {
    if (plan[f - 1].kind === 'normal') plan[f - 1] = { floor: f, kind: 'elite', enemyIds: deckEliteEncounter(f, content) };
  }
  // 其余普通战。
  for (const entry of plan) {
    if (entry.kind === 'normal') entry.enemyIds = deckNormalEncounter(entry.floor, content);
  }
  return plan;
}

// ---------------------------------------------------------------------------
// 整局与战斗状态
// ---------------------------------------------------------------------------

/** 牌组中的一张卡牌实例（uid 在整局内唯一）。 */
export interface DeckCardInstance {
  uid: string;
  cardId: string;
  upgraded: boolean;
}

/** 整局阶段：战斗、牌奖励、营地、地图（预留）、通关、失败。 */
export type DeckRunPhase = 'battle' | 'reward' | 'camp' | 'map' | 'victory' | 'defeat';

/** 战斗胜利后的三选一牌奖励状态。 */
export interface DeckRewardState {
  source: DeckEncounterKind;
  floor: number;
  /** 三选一候选卡牌编号（稀有度权重 + 稀有保底决定）。 */
  choices: string[];
  /** 本场战斗获得的金币（仅普通战）。 */
  goldGained: number;
  /** 跳过奖励可获得的补偿金币。 */
  skipGold: number;
  /** 精英/首领战掉落的遗物编号。 */
  relicId?: string;
  /** 精英/首领战因幸运额外掉落的遗物编号（仅命中额外掉落时写入）。 */
  extraRelicId?: string;
  /** 玩家已选择的卡牌编号。 */
  taken?: string;
  /** 玩家是否跳过了奖励。 */
  skipped?: boolean;
}

/** 营地阶段状态（休息或升级二选一）。 */
export interface DeckCampState {
  floor: number;
  /** 当前生命下休息可回复的生命值。 */
  healAmount: number;
  action?: 'rest' | 'upgrade';
  healed?: number;
  upgradedUid?: string;
}

/** 整局统计（用于结算页与测试断言）。 */
export interface DeckRunStats {
  battlesWon: number;
  eliteWins: number;
  bossWins: number;
  cardsPlayed: number;
  damageDealt: number;
  turns: number;
  goldEarned: number;
  cardsAdded: number;
}

/** 整局状态：生命、金币、牌组、遗物、层数、阶段与当前战斗。 */
export interface DeckRunState {
  floor: number;
  hp: number;
  maxHp: number;
  gold: number;
  deck: DeckCardInstance[];
  /** 遗物 id → 层数。 */
  relics: Record<string, number>;
  ascension: number;
  phase: DeckRunPhase;
  reward?: DeckRewardState;
  camp?: DeckCampState;
  battle?: DeckBattleState;
  /** 进入战斗时快照的 8 项规则加成。 */
  bonus: DeckRuleBonus;
  /** 规则加成是否由遗物自动推导（外部提供 bonus 时为 false，由宿主刷新）。 */
  bonusAuto: boolean;
  /** 本局楼层计划（开局按规则生成后固定）。 */
  plan: DeckFloorPlanEntry[];
  /** 内置伪随机数状态（用于洗牌、奖励与遗物掉落）。 */
  rngState: number;
  /** 下一张卡牌实例的 uid 序号。 */
  nextUid: number;
  /** 连续未出稀有以上奖励的次数（稀有保底计数）。 */
  rarePity: number;
  stats: DeckRunStats;
}

/** 敌人当前意图的展示预览。 */
export interface DeckIntentPreview {
  kind: DeckIntentKind;
  label: string;
  damage?: number;
  hits?: number;
  times?: number;
  value?: number;
}

/** 战斗中的敌人状态（含意图指针、阶段与减益层数）。 */
export interface DeckEnemyState {
  uid: string;
  defId: string;
  name: string;
  hp: number;
  maxHp: number;
  block: number;
  strength: number;
  vulnerable: number;
  weak: number;
  /** 灼伤层数：回合结束时每层造成 2 点伤害，随后减 1 层。 */
  burn: number;
  intentIndex: number;
  /** 已完成完整意图循环的次数（阶段 2 用来判断“第二循环起”）。 */
  cycle: number;
  phase: number;
  phase2AtPct: number;
  isElite: boolean;
  isBoss: boolean;
  /** 进阶伤害倍率（普通/精英敌人按对应进阶条目放大）。 */
  damageMul: number;
  alive: boolean;
  intent: DeckIntent;
}

/** 战斗中由能力牌累积的持续效果。 */
export interface DeckPowerState {
  /** 每回合开始时获得的力量。 */
  battleSpirit: number;
  /** 每回合开始时获得的格挡。 */
  emberEcho: number;
  /** 每回合第一张攻击牌每段追加的伤害。 */
  twinBlade: number;
  /** 每回合首次受击时回复的生命。 */
  undyingEmber: number;
}

/** 单场牌组战斗的完整状态。 */
export interface DeckBattleState {
  floor: number;
  kind: DeckEncounterKind;
  bossId?: string;
  playerHp: number;
  maxHp: number;
  block: number;
  energy: number;
  maxEnergy: number;
  hand: DeckCardInstance[];
  /** 抽牌堆末尾为牌顶（pop 摸牌）。 */
  drawPile: DeckCardInstance[];
  discardPile: DeckCardInstance[];
  exhaustPile: DeckCardInstance[];
  enemies: DeckEnemyState[];
  turn: number;
  log: string[];
  strength: number;
  /** 玩家身上的易伤层数（受到攻击伤害 ×1.5）。 */
  vulnerable: number;
  /** 玩家身上的虚弱层数（造成攻击伤害 ×0.75）。 */
  weak: number;
  powers: DeckPowerState;
  bonus: DeckRuleBonus;
  ascensionMods: Record<string, number>;
  firstAttackUsed: boolean;
  firstHitHealed: boolean;
  thornsUsed: boolean;
  /** 能量核心是否已在本场战斗中触发（每场战斗仅首次 2 费及以上牌触发）。 */
  bigCardRefunded: boolean;
  /** 玩家回合开始时是否已带有易伤/虚弱（决定回合末是否递减）。 */
  debuffsAtTurnStart: { vulnerable: boolean; weak: boolean };
  cardsPlayedThisTurn: number;
  damageDealt: number;
  turnsElapsed: number;
  result: 'ongoing' | 'victory' | 'defeat';
}

/** 出牌或营地操作的结果。 */
export interface DeckActionResult {
  ok: boolean;
  reason?: string;
  cardId?: string;
}

/** 创建整局的可选参数。 */
export interface DeckRunOptions {
  seed?: number;
  ascension?: number;
  /** 外部提供的规则加成（如 progression.ruleBonus）；提供后 bonusAuto 为 false。 */
  bonus?: Partial<DeckRuleBonus>;
  /** 开局携带的遗物编号；传 null 表示不携带。 */
  startRelic?: string | null;
  /** 攀塔者最大生命（缺省为 DECK_BASE_MAX_HP，便于数值模拟与扩展玩法覆写）。 */
  maxHp?: number;
}

// 下一张卡牌实例的 uid。
function nextDeckUid(run: DeckRunState): string {
  const uid = `c${run.nextUid}`;
  run.nextUid += 1;
  return uid;
}

// 内置 xorshift32 随机数：每次返回 [0, 1)，状态写回 run.rngState 保证可复现。
function nextDeckRandom(run: DeckRunState): number {
  let s = run.rngState | 0;
  if (s === 0) s = 0x9e3779b9;
  s ^= s << 13;
  s ^= s >>> 17;
  s ^= s << 5;
  run.rngState = s | 0;
  return (s >>> 0) / 4294967296;
}

// 原地 Fisher–Yates 洗牌，使用整局随机数状态。
function shuffleInPlace(run: DeckRunState, list: DeckCardInstance[]): DeckCardInstance[] {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(nextDeckRandom(run) * (i + 1)));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

// 向战斗日志追加一行（最多保留最近 80 行）。
function deckLog(battle: DeckBattleState, line: string): void {
  battle.log.push(line);
  if (battle.log.length > 80) battle.log.splice(0, battle.log.length - 80);
}

// 归一化奖励权重：缺失或全 0 时回退默认权重，负数夹为 0。
function normalizeDeckWeights(weights: readonly number[] | undefined): [number, number, number] {
  if (!Array.isArray(weights) || weights.length < 3) return [...DECK_DEFAULT_WEIGHTS] as [number, number, number];
  const w: [number, number, number] = [
    Math.max(0, Number.isFinite(weights[0]) ? weights[0] : 0),
    Math.max(0, Number.isFinite(weights[1]) ? weights[1] : 0),
    Math.max(0, Number.isFinite(weights[2]) ? weights[2] : 0),
  ];
  return w[0] + w[1] + w[2] > 0 ? w : ([...DECK_DEFAULT_WEIGHTS] as [number, number, number]);
}

/** 创建新一局：生成初始牌组（含 A6 伤口）、遗物、楼层计划，并直接进入第 1 层战斗。 */
export function createDeckRun(
  rules: DeckRules,
  content: DeckContent = DEFAULT_DECK_CONTENT,
  options: DeckRunOptions = {},
): DeckRunState {
  const maxAsc = Math.max(0, Math.round(rules.ascensionMax || 20));
  const ascension = clampInt(options.ascension ?? rules.ascension, 0, maxAsc);
  const mods = ascensionTargets(ascension);
  const plan = deckFloorPlan(rules, content);
  const deck: DeckCardInstance[] = [];
  let uidSeq = 1;
  const starting = content.startingDeck && content.startingDeck.length > 0 ? content.startingDeck : DECK_STARTING;
  for (const entry of starting) {
    if (!findDeckCard(content, entry.cardId)) continue;
    const count = Math.max(0, Math.round(entry.count));
    for (let i = 0; i < count; i++) deck.push({ uid: `c${uidSeq++}`, cardId: entry.cardId, upgraded: false });
  }
  // A6：初始牌组额外加入伤口。
  const wounds = Math.max(0, Math.round(mods.startWounds ?? 0));
  if (wounds > 0 && findDeckCard(content, 'wound')) {
    for (let i = 0; i < wounds; i++) deck.push({ uid: `c${uidSeq++}`, cardId: 'wound', upgraded: false });
  }
  const relics: Record<string, number> = {};
  const startRelic = options.startRelic === undefined ? DECK_STARTING_RELIC : options.startRelic;
  if (startRelic && getDeckRelic(startRelic)) relics[startRelic] = 1;
  const seed = options.seed === undefined ? 0x2f6e2b1 : options.seed >>> 0;
  const bonus = options.bonus ? { ...EMPTY_DECK_BONUS, ...options.bonus } : collectDeckBonus(relics);
  const maxHp = Math.max(1, Math.round(options.maxHp ?? DECK_BASE_MAX_HP));
  const run: DeckRunState = {
    floor: 1,
    hp: maxHp,
    maxHp,
    gold: 0,
    deck,
    relics,
    ascension,
    phase: 'battle',
    bonus,
    bonusAuto: !options.bonus,
    plan,
    rngState: seed === 0 ? 0x9e3779b9 : seed,
    nextUid: uidSeq,
    rarePity: 0,
    stats: { battlesWon: 0, eliteWins: 0, bossWins: 0, cardsPlayed: 0, damageDealt: 0, turns: 0, goldEarned: 0, cardsAdded: 0 },
  };
  run.battle = deckCreateBattle(run, rules, content);
  return run;
}

/** 取敌人当前阶段的意图列表（首领按 phase 在 phase1/phase2 间切换，空列表时回退另一阶段）。 */
function deckIntentListFor(enemy: DeckEnemyState, content: DeckContent): DeckIntent[] {
  if (!enemy.isBoss) return findDeckEnemy(content, enemy.defId)?.intents ?? [];
  const boss = findDeckBoss(content, enemy.defId);
  if (!boss) return [];
  if (enemy.phase >= 2) return boss.phase2.length > 0 ? boss.phase2 : boss.phase1;
  return boss.phase1.length > 0 ? boss.phase1 : boss.phase2;
}

// 根据当前意图指针刷新敌人展示/执行的意图。
function deckRefreshEnemyIntent(enemy: DeckEnemyState, content: DeckContent): void {
  const list = deckIntentListFor(enemy, content);
  if (list.length === 0) {
    enemy.intent = { kind: 'unknown' };
    return;
  }
  const idx = ((enemy.intentIndex % list.length) + list.length) % list.length;
  enemy.intent = list[idx];
}

// 构造一只敌人的战斗初始状态（按进阶应用生命与伤害倍率）。
function createDeckEnemyState(
  index: number,
  defId: string,
  name: string,
  baseHp: number,
  isBoss: boolean,
  isElite: boolean,
  phase2AtPct: number,
  mods: Record<string, number>,
): DeckEnemyState {
  const hpAdd = isBoss
    ? (mods.bossHpMul ?? 0) + (mods.allHpMul ?? 0)
    : isElite
      ? (mods.eliteHpMul ?? 0) + (mods.allHpMul ?? 0)
      : (mods.normalHpMul ?? 0) + (mods.allHpMul ?? 0);
  // 加极小量抵消浮点表示误差（如 110 × 1.15 = 126.49999999999999 应按 126.5 四舍五入为 127）。
  const hp = Math.max(1, Math.round(baseHp * (1 + hpAdd) + 1e-6));
  const damageMul = isBoss ? 1 : isElite ? 1 + (mods.eliteDamageMul ?? 0) : 1 + (mods.normalDamageMul ?? 0);
  return {
    uid: `${defId}#${index}`,
    defId,
    name,
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    vulnerable: 0,
    weak: 0,
    burn: 0,
    intentIndex: 0,
    cycle: 0,
    phase: 1,
    phase2AtPct,
    isElite,
    isBoss,
    damageMul,
    alive: true,
    intent: { kind: 'unknown' },
  };
}

/** 为当前层创建战斗：按楼层计划生成敌人、洗牌并开始第 1 回合。 */
export function deckCreateBattle(
  run: DeckRunState,
  rules: DeckRules,
  content: DeckContent = DEFAULT_DECK_CONTENT,
): DeckBattleState {
  const entry = run.plan[run.floor - 1] ?? {
    floor: run.floor,
    kind: 'normal' as DeckFloorKind,
    enemyIds: deckNormalEncounter(run.floor, content),
  };
  const kind: DeckEncounterKind = entry.kind === 'boss' ? 'boss' : entry.kind === 'elite' ? 'elite' : 'normal';
  const mods = ascensionTargets(run.ascension);
  const enemies: DeckEnemyState[] = [];
  if (kind === 'boss') {
    const bossDef = findDeckBoss(content, entry.bossId) ?? content.bosses[0];
    if (bossDef) {
      enemies.push(createDeckEnemyState(0, bossDef.id, bossDef.name, bossDef.hp, true, false, bossDef.phase2AtPct, mods));
    }
  } else {
    entry.enemyIds.forEach((id, index) => {
      const def = findDeckEnemy(content, id);
      if (!def) return;
      const isElite = kind === 'elite' && /^elite/i.test(def.id);
      enemies.push(createDeckEnemyState(enemies.length, def.id, def.name, def.hp, false, isElite, 0, mods));
    });
    if (enemies.length === 0) {
      // 内容缺失时回退到默认敌人，保证状态机不会空转。
      const fallback = content.enemies[0] ?? DECK_ENEMIES[0];
      enemies.push(createDeckEnemyState(0, fallback.id, fallback.name, fallback.hp, false, false, 0, mods));
    }
  }
  const drawPile = shuffleInPlace(run, run.deck.slice());
  const battle: DeckBattleState = {
    floor: run.floor,
    kind,
    bossId: entry.bossId,
    playerHp: Math.max(1, Math.min(run.maxHp, run.hp)),
    maxHp: run.maxHp,
    block: 0,
    energy: 0,
    maxEnergy: Math.max(0, Math.round(rules.energy)),
    hand: [],
    drawPile,
    discardPile: [],
    exhaustPile: [],
    enemies,
    turn: 0,
    log: [],
    strength: 0,
    vulnerable: 0,
    weak: 0,
    powers: { battleSpirit: 0, emberEcho: 0, twinBlade: 0, undyingEmber: 0 },
    bonus: { ...run.bonus },
    ascensionMods: { ...mods },
    firstAttackUsed: false,
    firstHitHealed: false,
    thornsUsed: false,
    bigCardRefunded: false,
    debuffsAtTurnStart: { vulnerable: false, weak: false },
    cardsPlayedThisTurn: 0,
    damageDealt: 0,
    turnsElapsed: 0,
    result: 'ongoing',
  };
  for (const enemy of battle.enemies) deckRefreshEnemyIntent(enemy, content);
  const label = kind === 'boss' ? `首领战 · ${enemies[0]?.name ?? ''}` : kind === 'elite' ? '精英战' : '普通战';
  deckLog(battle, `第 ${run.floor} 层 · ${label}`);
  deckStartPlayerTurn(battle, run, rules, content);
  return battle;
}

// ---------------------------------------------------------------------------
// 抽牌与回合流程
// ---------------------------------------------------------------------------

// 抽 count 张牌：手牌达到上限（handSize + 抽牌护符带来的额外抽牌数）即停；抽牌堆空时把弃牌堆洗回。返回实际抽到的张数。
function deckDrawCards(battle: DeckBattleState, run: DeckRunState, rules: DeckRules, content: DeckContent, count: number): number {
  // 额外抽牌同时抬高当回合手牌上限，保证「每回合额外抽 1 张」不会被 handSize 上限吞掉。
  const limit = Math.max(0, Math.round(rules.handSize)) + Math.max(0, Math.round(battle.bonus.extraDrawPerTurn));
  let drawn = 0;
  const wanted = Math.max(0, Math.round(count));
  for (let i = 0; i < wanted; i++) {
    if (battle.hand.length >= limit) break;
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) break;
      const recycled = battle.discardPile;
      battle.discardPile = [];
      shuffleInPlace(run, recycled);
      battle.drawPile = recycled;
    }
    const card = battle.drawPile.pop();
    if (!card) break;
    battle.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

// 开始玩家回合：格挡按保留比例结算、能量重置、能力结算、记录回合初减益、抽牌。
function deckStartPlayerTurn(battle: DeckBattleState, run: DeckRunState, rules: DeckRules, content: DeckContent): void {
  battle.turn += 1;
  const retainPct = Math.max(0, Math.min(1, battle.bonus.blockRetainPct));
  battle.block = retainPct > 0 ? Math.floor(battle.block * retainPct) : 0;
  battle.energy = battle.maxEnergy;
  battle.firstAttackUsed = false;
  battle.firstHitHealed = false;
  battle.thornsUsed = false;
  battle.cardsPlayedThisTurn = 0;
  // 战意：每回合开始时获得力量；余烬回响：每回合开始时获得格挡。
  if (battle.powers.battleSpirit > 0) battle.strength += battle.powers.battleSpirit;
  if (battle.powers.emberEcho > 0) battle.block += battle.powers.emberEcho;
  battle.debuffsAtTurnStart = { vulnerable: battle.vulnerable > 0, weak: battle.weak > 0 };
  const drawCount = Math.max(0, Math.round(rules.drawPerTurn)) + Math.max(0, Math.round(battle.bonus.extraDrawPerTurn));
  deckDrawCards(battle, run, rules, content, drawCount);
  deckLog(battle, `—— 第 ${battle.turn} 回合 ——`);
}

// ---------------------------------------------------------------------------
// 意图数值与预览
// ---------------------------------------------------------------------------

// A20 阶段 2 强化倍率：进入阶段 2 的第二轮完整循环起（cycle ≥ 1）数值 ×(1 + bossPhase2Mul)。
function deckBossPhaseMul(battle: DeckBattleState, enemy: DeckEnemyState): number {
  if (!enemy.isBoss || enemy.phase < 2) return 1;
  const pct = battle.ascensionMods.bossPhase2Mul ?? 0;
  if (pct <= 0) return 1;
  return enemy.cycle >= 1 ? 1 + pct : 1;
}

// 敌人单次攻击的数值：基础值 + 力量 → 虚弱 ×0.75 → A20 阶段 2 倍率 → 进阶伤害倍率。
function deckEnemyAttackValue(battle: DeckBattleState, enemy: DeckEnemyState, intent: DeckIntent): number {
  let value = intent.value ?? 0;
  value += enemy.strength;
  if (enemy.weak > 0) value = Math.floor(value * 0.75);
  value *= deckBossPhaseMul(battle, enemy);
  value *= Math.max(0, enemy.damageMul);
  // 四舍五入保留整数：进阶伤害倍率（A2/A14 的 +10%/+15%）在小数值上也能体现（5 → 6）。
  return Math.max(0, Math.round(value));
}

// 敌人单次攻击打到玩家身上的实际数值（玩家易伤时 ×1.5）。
function deckIncomingHitValue(battle: DeckBattleState, enemy: DeckEnemyState, intent: DeckIntent): number {
  let dmg = deckEnemyAttackValue(battle, enemy, intent);
  if (battle.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// 敌人格挡意图的数值（受 A20 阶段 2 倍率影响）。
function deckEnemyBlockValue(battle: DeckBattleState, enemy: DeckEnemyState, intent: DeckIntent): number {
  const raw = intent.value ?? 0;
  return Math.max(0, Math.floor(raw * deckBossPhaseMul(battle, enemy)));
}

// 把意图转成玩家可读的中文标签（攻击类带当前修正后的伤害）。
function describeDeckIntent(battle: DeckBattleState, enemy: DeckEnemyState, intent: DeckIntent): DeckIntentPreview {
  const kind = intent.kind;
  const count = Math.max(1, Math.round(intent.count ?? 1));
  switch (kind) {
    case 'attack': {
      const dmg = deckIncomingHitValue(battle, enemy, intent);
      return { kind, damage: dmg, hits: 1, times: 1, value: dmg, label: `攻击 ${dmg}` };
    }
    case 'attackMulti': {
      const per = deckIncomingHitValue(battle, enemy, intent);
      const times = Math.max(1, Math.round(intent.times ?? 1));
      return { kind, damage: per, hits: times, times, value: per, label: `攻击 ${per}×${times}` };
    }
    case 'block': {
      const value = deckEnemyBlockValue(battle, enemy, intent);
      return { kind, value, label: `格挡 ${value}` };
    }
    case 'buff': {
      const value = Math.max(0, Math.round((intent.value ?? 0) * deckBossPhaseMul(battle, enemy)));
      if (intent.status === 'block') return { kind, value, label: `格挡 +${value}` };
      if (intent.status === 'strength' || !intent.status) return { kind, value, label: `力量 +${value}` };
      return { kind, value, label: `强化 +${value}` };
    }
    case 'debuff': {
      if (intent.status === 'discard') return { kind, value: count, label: `弃 ${count} 张牌` };
      if (intent.status === 'vulnerable') return { kind, value: count, label: `施加 ${count} 层易伤` };
      if (intent.status === 'weak') return { kind, value: count, label: `施加 ${count} 层虚弱` };
      return { kind, value: count, label: '减益' };
    }
    case 'addStatus': {
      const name = intent.status === 'wound' ? '伤口' : intent.status === 'burn' ? '灼伤' : '状态牌';
      return { kind, value: count, label: `塞入 ${count} 张${name}` };
    }
    case 'charge':
      return { kind, label: '蓄力' };
    default:
      return { kind: 'unknown', label: '未知' };
  }
}

/** 返回敌人当前意图的预览（文本标签与修正后的伤害/格挡数值），供 UI 与测试使用。 */
export function deckIntentPreview(enemy: DeckEnemyState, battle: DeckBattleState): DeckIntentPreview {
  return describeDeckIntent(battle, enemy, enemy.intent ?? { kind: 'unknown' });
}

// ---------------------------------------------------------------------------
// 伤害结算
// ---------------------------------------------------------------------------

// 治疗玩家（不超过生命上限），返回实际回复量。
function healPlayer(battle: DeckBattleState, amount: number): number {
  const heal = Math.max(0, Math.round(amount));
  if (heal <= 0) return 0;
  const before = battle.playerHp;
  battle.playerHp = Math.min(battle.maxHp, battle.playerHp + heal);
  return battle.playerHp - before;
}

/**
 * 对玩家结算伤害：先由格挡吸收，再扣生命。
 * − isAttack（enemy 存在）时触发「不灭余烬」（每回合首次受击回复）与「荆棘吊坠」（每回合首次受击反伤，无视敌人格挡）。
 * 生命归零时把战斗结果标记为失败。
 */
function dealDamageToPlayer(
  run: DeckRunState,
  battle: DeckBattleState,
  amount: number,
  enemy: DeckEnemyState | undefined,
  content: DeckContent,
): void {
  const raw = Math.max(0, Math.floor(amount));
  if (raw <= 0) return;
  const absorbed = Math.min(battle.block, raw);
  battle.block -= absorbed;
  const hpLoss = raw - absorbed;
  if (hpLoss > 0) {
    battle.playerHp = Math.max(0, battle.playerHp - hpLoss);
    deckLog(battle, `你受到 ${hpLoss} 点伤害（格挡抵消 ${absorbed}）`);
  } else {
    deckLog(battle, `格挡抵消了全部 ${absorbed} 点伤害`);
  }
  if (battle.playerHp <= 0) {
    battle.result = 'defeat';
    return;
  }
  if (!enemy) return;
  // 不灭余烬：每回合首次受击时回复生命。
  if (!battle.firstHitHealed && battle.powers.undyingEmber > 0) {
    battle.firstHitHealed = true;
    const healed = healPlayer(battle, battle.powers.undyingEmber);
    if (healed > 0) deckLog(battle, `不灭余烬：回复 ${healed} 点生命`);
  }
  // 荆棘吊坠：每回合首次受击时对攻击者造成反伤（无视格挡）。
  if (!battle.thornsUsed && battle.bonus.thornOnHit > 0) {
    battle.thornsUsed = true;
    const reflect = Math.max(0, Math.floor(battle.bonus.thornOnHit));
    if (reflect > 0 && enemy.alive) {
      deckLog(battle, `荆棘吊坠反伤 ${enemy.name} ${reflect} 点`);
      applyDamageToEnemy(run, battle, enemy, reflect, content, true);
    }
  }
}

/**
 * 对敌人结算伤害：默认先由格挡吸收；ignoreBlock 为 true 时穿透格挡（灼伤与反伤）。
 * 生命归零标记死亡；未死亡时检查首领阶段切换。返回实际扣除的生命值。
 */
function applyDamageToEnemy(
  run: DeckRunState,
  battle: DeckBattleState,
  enemy: DeckEnemyState,
  amount: number,
  content: DeckContent,
  ignoreBlock = false,
): number {
  if (!enemy.alive) return 0;
  const raw = Math.max(0, Math.floor(amount));
  if (raw <= 0) return 0;
  const absorbed = ignoreBlock ? 0 : Math.min(enemy.block, raw);
  enemy.block -= absorbed;
  const dealt = raw - absorbed;
  enemy.hp = Math.max(0, enemy.hp - dealt);
  battle.damageDealt += dealt;
  if (enemy.hp <= 0) {
    enemy.alive = false;
    deckLog(battle, `${enemy.name} 被击败`);
  } else {
    updateBossPhase(run, battle, enemy, content);
  }
  return dealt;
}

// 首领生命首次降至 phase2AtPct 阈值以下时进入阶段 2：意图表切到 phase2 并从第 1 条重新开始。
function updateBossPhase(run: DeckRunState, battle: DeckBattleState, enemy: DeckEnemyState, content: DeckContent): void {
  if (!enemy.isBoss || enemy.phase >= 2 || !enemy.alive) return;
  if (enemy.maxHp <= 0) return;
  if (enemy.hp / enemy.maxHp <= enemy.phase2AtPct) {
    enemy.phase = 2;
    enemy.intentIndex = 0;
    enemy.cycle = 0;
    deckRefreshEnemyIntent(enemy, content);
    deckLog(battle, `${enemy.name} 进入第二阶段！`);
  }
}

// 全部敌人阵亡时把战斗结果标记为胜利（不覆盖已判定的失败），返回本次是否判定胜利。
function checkDeckBattleVictory(battle: DeckBattleState): boolean {
  if (battle.result !== 'ongoing') return false;
  if (!battle.enemies.every((enemy) => !enemy.alive)) return false;
  battle.result = 'victory';
  return true;
}

// ---------------------------------------------------------------------------
// 敌人意图执行
// ---------------------------------------------------------------------------

// 把意图携带的状态效果施加到玩家（易伤/虚弱/弃牌/塞入状态牌/力量）。
function applyIntentStatusToPlayer(
  run: DeckRunState,
  battle: DeckBattleState,
  enemy: DeckEnemyState,
  intent: DeckIntent,
  content: DeckContent,
): void {
  const status = intent.status;
  if (!status) return;
  const count = Math.max(1, Math.round(intent.count ?? intent.value ?? 1));
  if (status === 'vulnerable') {
    battle.vulnerable += count;
    deckLog(battle, `${enemy.name} 使你易伤 ${count} 层`);
  } else if (status === 'weak') {
    battle.weak += count;
    deckLog(battle, `${enemy.name} 使你虚弱 ${count} 层`);
  } else if (status === 'discard') {
    // 弃牌意图：敌人行动时玩家手牌已在回合结束时弃空，落地口径为从抽牌堆顶弃置 count 张牌到消耗堆
    // （本场战斗不再出现）；抽牌堆为空时改为从手牌随机弃置。
    let discarded = 0;
    for (let i = 0; i < count; i++) {
      if (battle.drawPile.length > 0) {
        const card = battle.drawPile.pop();
        if (card) {
          battle.exhaustPile.push(card);
          discarded += 1;
        }
      } else if (battle.hand.length > 0) {
        const idx = Math.min(battle.hand.length - 1, Math.floor(nextDeckRandom(run) * battle.hand.length));
        const [card] = battle.hand.splice(idx, 1);
        battle.discardPile.push(card);
        discarded += 1;
      } else {
        break;
      }
    }
    if (discarded > 0) deckLog(battle, `${enemy.name} 弃置了你 ${discarded} 张牌`);
  } else if (status === 'burn' || status === 'wound') {
    addDeckStatusCards(run, battle, status, count, content);
  } else if (status === 'strength') {
    enemy.strength += count;
    deckLog(battle, `${enemy.name} 力量 +${count}`);
  }
}

// 向弃牌堆加入 count 张状态牌（灼伤/伤口）。
function addDeckStatusCards(run: DeckRunState, battle: DeckBattleState, status: string, count: number, content: DeckContent): void {
  const cardId = status === 'wound' ? 'wound' : 'burn';
  if (!findDeckCard(content, cardId)) return;
  const n = Math.max(1, Math.round(count));
  for (let i = 0; i < n; i++) battle.discardPile.push({ uid: nextDeckUid(run), cardId, upgraded: false });
  deckLog(battle, `弃牌堆被塞入 ${n} 张${status === 'wound' ? '伤口' : '灼伤'}`);
}

// 执行一条敌方意图（不含意图指针推进与回合末结算）。
function executeEnemyIntent(
  run: DeckRunState,
  battle: DeckBattleState,
  enemy: DeckEnemyState,
  intent: DeckIntent,
  content: DeckContent,
): void {
  switch (intent.kind) {
    case 'attack': {
      const dmg = deckIncomingHitValue(battle, enemy, intent);
      deckLog(battle, `${enemy.name} 攻击，造成 ${dmg} 点伤害`);
      dealDamageToPlayer(run, battle, dmg, enemy, content);
      // 荆棘反伤可能击杀行动者，已阵亡敌人不再附带减益或召唤状态牌。
      if (battle.result === 'ongoing' && enemy.alive) applyIntentStatusToPlayer(run, battle, enemy, intent, content);
      break;
    }
    case 'attackMulti': {
      const times = Math.max(1, Math.round(intent.times ?? 1));
      const per = deckIncomingHitValue(battle, enemy, intent);
      deckLog(battle, `${enemy.name} 连击 ${times} 次，每次 ${per} 点`);
      for (let i = 0; i < times && battle.result === 'ongoing' && enemy.alive; i++) dealDamageToPlayer(run, battle, per, enemy, content);
      // 连击途中被反伤击杀时立即停手，并跳过后续减益结算。
      if (battle.result === 'ongoing' && enemy.alive) applyIntentStatusToPlayer(run, battle, enemy, intent, content);
      break;
    }
    case 'block': {
      const value = deckEnemyBlockValue(battle, enemy, intent);
      enemy.block += value;
      deckLog(battle, `${enemy.name} 获得 ${value} 点格挡`);
      break;
    }
    case 'buff': {
      const value = Math.max(0, Math.round(intent.value ?? 0));
      if (intent.status === 'block') {
        enemy.block += value;
        deckLog(battle, `${enemy.name} 格挡 +${value}`);
      } else {
        enemy.strength += value;
        deckLog(battle, `${enemy.name} 力量 +${value}`);
      }
      break;
    }
    case 'debuff': {
      applyIntentStatusToPlayer(run, battle, enemy, intent, content);
      break;
    }
    case 'addStatus': {
      const count = Math.max(1, Math.round(intent.count ?? 1));
      const status = intent.status === 'wound' ? 'wound' : 'burn';
      deckLog(battle, `${enemy.name} 向你的弃牌堆塞入 ${count} 张${status === 'wound' ? '伤口' : '灼伤'}`);
      addDeckStatusCards(run, battle, status, count, content);
      break;
    }
    case 'charge': {
      deckLog(battle, `${enemy.name} 正在蓄力`);
      break;
    }
    default: {
      deckLog(battle, `${enemy.name} 按兵不动`);
      break;
    }
  }
}

// 推进敌人意图指针：走到列表末尾时回到 0 并累计循环次数（cycle），返回本次是否完成了一轮循环。
function advanceEnemyIntent(enemy: DeckEnemyState, content: DeckContent): boolean {
  const list = deckIntentListFor(enemy, content);
  if (list.length === 0) return false;
  const wasLast = enemy.intentIndex >= list.length - 1;
  if (wasLast) {
    enemy.intentIndex = 0;
    enemy.cycle += 1;
  } else {
    enemy.intentIndex += 1;
  }
  enemy.intent = list[enemy.intentIndex % list.length];
  return wasLast;
}

// 敌人完整的一次行动：清空格挡 → 执行意图 → 推进指针（含 A20 额外行动）→ 灼伤结算 → 减益递减 → 检查胜负。
function runEnemyAction(run: DeckRunState, battle: DeckBattleState, enemy: DeckEnemyState, content: DeckContent): void {
  if (battle.result !== 'ongoing' || !enemy.alive) return;
  // 敌方格挡只维持到自己的下一次行动开始。
  enemy.block = 0;
  const intent = enemy.intent ?? { kind: 'unknown' };
  const phaseBefore = enemy.phase;
  executeEnemyIntent(run, battle, enemy, intent, content);
  if (battle.result !== 'ongoing') return;
  // 反伤（荆棘吊坠）可能在本方行动中击杀首领：已阵亡的首领不再推进意图或追加 A20 额外攻击。
  if (!enemy.alive) {
    checkDeckBattleVictory(battle);
    return;
  }
  // 反伤使首领在自身行动中跨过阶段 2 阈值时，保留阶段 2 的首条意图，不再把刚重置的指针推进到下一条。
  if (enemy.phase === phaseBefore) {
    const wrapped = advanceEnemyIntent(enemy, content);
    // A20：阶段 2 首领每完成一轮意图循环，立即额外执行一次循环内的首个攻击意图（“攻速 +20%”的折算口径）。
    if (wrapped && enemy.isBoss && enemy.phase >= 2 && (battle.ascensionMods.bossPhase2Mul ?? 0) > 0) {
      const list = deckIntentListFor(enemy, content);
      const extra = list.find((item) => item.kind === 'attack' || item.kind === 'attackMulti');
      if (extra) {
        deckLog(battle, `${enemy.name} 阶段 2 攻速强化：额外行动`);
        executeEnemyIntent(run, battle, enemy, extra, content);
      }
    }
  }
  if (battle.result !== 'ongoing') return;
  // 敌方灼伤：行动结束后每层造成 2 点穿透格挡的伤害，随后减 1 层。
  if (enemy.alive && enemy.burn > 0) {
    const burnDmg = 2 * enemy.burn;
    deckLog(battle, `${enemy.name} 灼伤发作，受到 ${burnDmg} 点伤害`);
    applyDamageToEnemy(run, battle, enemy, burnDmg, content, true);
    enemy.burn = Math.max(0, enemy.burn - 1);
  }
  // 敌人身上的易伤/虚弱在自身行动完毕后各减 1 层。
  if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  checkDeckBattleVictory(battle);
}

/** 让指定敌人单独执行一次当前意图（供测试与调试；正常流程由 deckEndTurn 驱动）。 */
export function deckEnemyAct(run: DeckRunState, enemyUid: string, content: DeckContent = DEFAULT_DECK_CONTENT): void {
  const battle = run.battle;
  if (!battle) return;
  const enemy = battle.enemies.find((item) => item.uid === enemyUid);
  if (!enemy) return;
  runEnemyAction(run, battle, enemy, content);
}

// ---------------------------------------------------------------------------
// 出牌
// ---------------------------------------------------------------------------

/** 计算玩家攻击牌对某只敌人的预计总伤害（不含易伤/虚弱之外的外部变化），供 AI 与目标提示使用。 */
function previewPlayerDamage(battle: DeckBattleState, enemy: DeckEnemyState, values: DeckCardValues, twinBonus: number): number {
  const hits = Math.max(1, Math.round(values.hits ?? 1));
  let base = values.damage ?? 0;
  const threshold = values.special ?? 0;
  // 处决类：special 位于 (0,1) 区间时视为斩杀阈值，目标生命低于该比例时伤害翻倍。
  if (threshold > 0 && threshold < 1 && enemy.maxHp > 0 && enemy.hp / enemy.maxHp < threshold) base *= 2;
  let per = base + battle.strength + twinBonus;
  if (battle.weak > 0) per = Math.floor(per * 0.75);
  if (enemy.vulnerable > 0) per = Math.floor(per * 1.5);
  per = Math.max(0, Math.floor(per));
  return per * hits;
}

/**
 * 打出手牌中的一张牌：
 * − 校验阶段、手牌、费用与目标；扣除能量（2 费及以上首次触发「能量核心」返还）；
 * − 攻击牌结算多段伤害（首张攻击触发「双刃」追加）、状态与治疗；技能牌结算格挡/能量/抽牌/失去生命/状态；
 *   能力牌把效果记入 powers 并移出战斗；
 * − 若击杀全部敌人自动结算战斗并进入奖励/通关阶段。
 */
export function deckPlayCard(
  run: DeckRunState,
  uid: string,
  targetId: string | undefined,
  rules: DeckRules,
  content: DeckContent = DEFAULT_DECK_CONTENT,
): DeckActionResult {
  const battle = run.battle;
  if (run.phase !== 'battle' || !battle) return { ok: false, reason: '当前不在战斗中' };
  if (battle.result !== 'ongoing') return { ok: false, reason: '战斗已结束' };
  const handIndex = battle.hand.findIndex((card) => card.uid === uid);
  if (handIndex < 0) return { ok: false, reason: '手牌中没有这张牌' };
  const inst = battle.hand[handIndex];
  const def = findDeckCard(content, inst.cardId);
  if (!def) return { ok: false, reason: '未知卡牌' };
  if (def.type === 'status' || def.type === 'curse') return { ok: false, reason: `${def.name}无法打出` };
  const cost = def.cost === 'X' ? battle.energy : deckCardCost(def, inst.upgraded);
  if (cost > battle.energy) return { ok: false, reason: '能量不足' };
  const alive = battle.enemies.filter((enemy) => enemy.alive);
  if (alive.length === 0) return { ok: false, reason: '没有可攻击的目标' };
  let target: DeckEnemyState | undefined;
  if (def.target === 'enemy') target = alive.find((enemy) => enemy.uid === targetId) ?? alive[0];
  // 扣除能量。
  battle.energy -= cost;
  // 能量核心：每场战斗首次打出 2 费及以上的牌返还 1 点能量（不超过上限）。
  if (cost >= 2 && !battle.bigCardRefunded && battle.bonus.refundEnergyOnBigCard > 0) {
    battle.bigCardRefunded = true;
    const refund = Math.max(0, Math.round(battle.bonus.refundEnergyOnBigCard));
    if (refund > 0) {
      const before = battle.energy;
      battle.energy = Math.min(battle.maxEnergy, battle.energy + refund);
      if (battle.energy > before) deckLog(battle, `能量核心：返还 ${battle.energy - before} 点能量`);
    }
  }
  battle.hand.splice(handIndex, 1);
  battle.cardsPlayedThisTurn += 1;
  run.stats.cardsPlayed += 1;
  const values = deckCardValues(def, inst.upgraded, rules.campUpgradePct);
  const cardName = deckCardName(def, inst.upgraded);
  if (def.type === 'attack') {
    const hits = Math.max(1, Math.round(values.hits ?? 1));
    const twinBonus = battle.powers.twinBlade > 0 && !battle.firstAttackUsed ? battle.powers.twinBlade : 0;
    if (!battle.firstAttackUsed) battle.firstAttackUsed = true;
    const targets = def.target === 'all' ? alive : target ? [target] : [];
    const threshold = values.special ?? 0;
    for (let hit = 0; hit < hits; hit++) {
      for (const t of targets) {
        if (!t.alive) continue;
        let base = values.damage ?? 0;
        if (threshold > 0 && threshold < 1 && t.maxHp > 0 && t.hp / t.maxHp < threshold) base *= 2;
        let dmg = base + battle.strength + twinBonus;
        if (battle.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (t.vulnerable > 0) dmg = Math.floor(dmg * 1.5);
        dmg = Math.max(0, Math.floor(dmg));
        deckLog(battle, `打出 ${cardName}，对 ${t.name} 造成 ${dmg} 点伤害`);
        applyDamageToEnemy(run, battle, t, dmg, content);
      }
    }
    // 攻击附带的负面状态只施加给仍存活的命中目标。
    const statusTargets = (def.target === 'all' ? targets : target ? [target] : []).filter((t) => t.alive);
    const atkVuln = values.vulnerable ?? 0;
    const atkWeak = values.weak ?? 0;
    const atkBurn = values.burn ?? 0;
    for (const t of statusTargets) {
      if (atkVuln > 0) {
        t.vulnerable += atkVuln;
        deckLog(battle, `${t.name} 易伤 +${atkVuln}`);
      }
      if (atkWeak > 0) {
        t.weak += atkWeak;
        deckLog(battle, `${t.name} 虚弱 +${atkWeak}`);
      }
      if (atkBurn > 0) {
        t.burn += atkBurn;
        deckLog(battle, `${t.name} 灼伤 +${atkBurn}`);
      }
    }
    const atkHeal = values.heal ?? 0;
    if (atkHeal > 0) {
      const healed = healPlayer(battle, atkHeal);
      if (healed > 0) deckLog(battle, `${cardName}：回复 ${healed} 点生命`);
    }
  } else if (def.type === 'skill') {
    const skillBlock = values.block ?? 0;
    const skillEnergy = values.energy ?? 0;
    const skillSpecial = values.special ?? 0;
    const skillStrength = values.strength ?? 0;
    const skillHeal = values.heal ?? 0;
    const skillDraw = values.draw ?? 0;
    if (skillBlock > 0) {
      battle.block += skillBlock;
      deckLog(battle, `打出 ${cardName}，获得 ${skillBlock} 点格挡`);
    }
    if (skillEnergy > 0) {
      battle.energy += skillEnergy;
      deckLog(battle, `${cardName}：获得 ${skillEnergy} 点能量`);
    }
    // 余烬爆发类：带能量收益的技能以 special 表示“失去生命”，不会把生命降到 1 以下。
    if (skillSpecial > 0 && skillEnergy > 0) {
      const loss = Math.max(0, Math.round(skillSpecial));
      const before = battle.playerHp;
      battle.playerHp = Math.max(1, battle.playerHp - loss);
      if (before > battle.playerHp) deckLog(battle, `${cardName}：失去 ${before - battle.playerHp} 点生命`);
    }
    if (skillStrength > 0) {
      battle.strength += skillStrength;
      deckLog(battle, `${cardName}：力量 +${skillStrength}`);
    }
    if (skillHeal > 0) {
      const healed = healPlayer(battle, skillHeal);
      if (healed > 0) deckLog(battle, `${cardName}：回复 ${healed} 点生命`);
    }
    if (skillDraw > 0) deckDrawCards(battle, run, rules, content, skillDraw);
    const statusTargets = (def.target === 'all' ? alive : target ? [target] : []).filter((t) => t.alive);
    const skillVuln = values.vulnerable ?? 0;
    const skillWeak = values.weak ?? 0;
    const skillBurn = values.burn ?? 0;
    for (const t of statusTargets) {
      if (skillVuln > 0) {
        t.vulnerable += skillVuln;
        deckLog(battle, `${cardName}：${t.name} 易伤 +${skillVuln}`);
      }
      if (skillWeak > 0) {
        t.weak += skillWeak;
        deckLog(battle, `${cardName}：${t.name} 虚弱 +${skillWeak}`);
      }
      if (skillBurn > 0) {
        t.burn += skillBurn;
        deckLog(battle, `${cardName}：${t.name} 灼伤 +${skillBurn}`);
      }
    }
  } else if (def.type === 'power') {
    // 能力牌：效果记入 powers 后移出本场战斗的牌堆循环。
    switch (def.id) {
      case 'battleSpirit':
        battle.powers.battleSpirit += Math.max(0, values.strength ?? 0);
        break;
      case 'emberEcho':
        battle.powers.emberEcho += Math.max(0, values.block ?? 0);
        break;
      case 'twinBlade':
        battle.powers.twinBlade += Math.max(0, values.special ?? 0);
        break;
      case 'undyingEmber':
        battle.powers.undyingEmber += Math.max(0, values.heal ?? 0);
        break;
      default: {
        const pStrength = values.strength ?? 0;
        const pBlock = values.block ?? 0;
        const pSpecial = values.special ?? 0;
        const pHeal = values.heal ?? 0;
        if (pStrength > 0) battle.powers.battleSpirit += pStrength;
        if (pBlock > 0) battle.powers.emberEcho += pBlock;
        if (pSpecial > 0) battle.powers.twinBlade += pSpecial;
        if (pHeal > 0) battle.powers.undyingEmber += pHeal;
        break;
      }
    }
    deckLog(battle, `打出能力牌 ${cardName}`);
  }
  if (def.type !== 'power') battle.discardPile.push(inst);
  if (checkDeckBattleVictory(battle)) deckResolveBattle(run, rules, content);
  return { ok: true, cardId: def.id };
}

/** 结束玩家回合：结算手牌灼伤 → 弃手牌 → 敌人依次行动 → 玩家减益递减 → 进入下一回合或结算胜负。 */
export function deckEndTurn(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): void {
  const battle = run.battle;
  if (run.phase !== 'battle' || !battle || battle.result !== 'ongoing') return;
  // 1) 手牌中的灼伤牌在回合结束时结算伤害（格挡可吸收）。
  for (const inst of battle.hand.slice()) {
    const def = findDeckCard(content, inst.cardId);
    if (def && def.type === 'status' && (def.values.damage ?? 0) > 0) {
      const dmg = Math.max(0, Math.round(def.values.damage ?? 0));
      deckLog(battle, `手牌中的灼伤发作，受到 ${dmg} 点伤害`);
      dealDamageToPlayer(run, battle, dmg, undefined, content);
      if (battle.result !== 'ongoing') break;
    }
  }
  if (battle.result !== 'ongoing') {
    deckResolveBattle(run, rules, content);
    return;
  }
  // 2) 弃掉全部手牌。
  battle.discardPile.push(...battle.hand);
  battle.hand = [];
  // 3) 敌人按顺序行动。
  for (const enemy of battle.enemies) {
    if (!enemy.alive) continue;
    if (battle.result !== 'ongoing') break;
    runEnemyAction(run, battle, enemy, content);
  }
  if (battle.result !== 'ongoing') {
    deckResolveBattle(run, rules, content);
    return;
  }
  // 4) 玩家易伤/虚弱在敌人行动完毕后各减 1 层（仅当玩家回合开始时已存在）。
  if (battle.debuffsAtTurnStart.vulnerable && battle.vulnerable > 0) battle.vulnerable -= 1;
  if (battle.debuffsAtTurnStart.weak && battle.weak > 0) battle.weak -= 1;
  battle.turnsElapsed += 1;
  run.stats.turns += 1;
  // 5) 进入下一回合。
  deckStartPlayerTurn(battle, run, rules, content);
}

// ---------------------------------------------------------------------------
// 战斗结算、奖励与保底
// ---------------------------------------------------------------------------

/** 幸运对稀有牌权重的每点增幅：+1%。 */
const DECK_LUCK_RARE_WEIGHT_PER_POINT = 0.01;
/** 幸运对史诗牌权重的每点增幅：+0.4%。 */
const DECK_LUCK_EPIC_WEIGHT_PER_POINT = 0.004;
/** 幸运对战斗金币的每点增幅：+1%。 */
const DECK_LUCK_GOLD_PER_POINT = 0.01;
/** 幸运每点提供的精英/首领额外遗物掉落几率。 */
const DECK_LUCK_EXTRA_RELIC_PER_POINT = 0.02;
/** 幸运带来的精英/首领额外遗物掉落几率上限。 */
const DECK_LUCK_EXTRA_RELIC_MAX_CHANCE = 0.5;

// 读取整局加成表中的幸运值（缺失或非法按 0 处理）。
function deckLuckOf(run: DeckRunState): number {
  const value = run.bonus.luck;
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
}

// 从尚未满层的专属遗物中等概率抽取 1 枚；全部满层时返回 undefined。
export function rollDeckRelic(run: DeckRunState): string | undefined {
  const eligible = DECK_RELICS.filter((relic) => (run.relics[relic.id] ?? 0) < Math.max(1, relic.maxStacks));
  if (eligible.length === 0) return undefined;
  const idx = Math.min(eligible.length - 1, Math.floor(nextDeckRandom(run) * eligible.length));
  return eligible[idx].id;
}

/**
 * 计算本次奖励的品质权重：
 * − 普通/精英用 rarityWeights / eliteRarityWeights，首领按 bossRarityPolicy（epic 必出史诗）；
 * − 牌魂（rareWeightPct）按比例放大稀有权重，增量从普通权重扣除；
 * − 幸运（luck）：稀有档权重 ×(1 + luck×0.01)、史诗档权重 ×(1 + luck×0.004)，增量同样从普通权重扣除（普通不低于 0）；
 * − 稀有保底：连续未出稀有以上的次数达到阈值后，每多 1 次把 step×权重池 的普通权重挪给稀有，上限 rarePityMax（A18 放大上限）。
 */
export function deckRewardWeights(run: DeckRunState, rules: DeckRules, kind: DeckEncounterKind): [number, number, number] {
  let weights: [number, number, number];
  if (kind === 'boss') {
    weights = rules.bossRarityPolicy === 'epic' ? [0, 0, 1] : normalizeDeckWeights(rules.rarityWeights);
  } else if (kind === 'elite') {
    weights = normalizeDeckWeights(rules.eliteRarityWeights);
  } else {
    weights = normalizeDeckWeights(rules.rarityWeights);
  }
  if (weights[0] + weights[1] + weights[2] <= 0) return [1, 0, 0];
  const rarePct = Math.max(0, run.bonus.rareWeightPct);
  if (rarePct > 0 && weights[1] > 0) {
    const nextRare = weights[1] * (1 + rarePct);
    const extra = nextRare - weights[1];
    weights[1] = nextRare;
    weights[0] = Math.max(0, weights[0] - extra);
  }
  // 幸运：稀有牌与史诗牌权重随幸运提升，增量从普通权重扣除（普通权重不低于 0）。
  const luck = deckLuckOf(run);
  if (luck > 0) {
    const nextRare = weights[1] * (1 + luck * DECK_LUCK_RARE_WEIGHT_PER_POINT);
    const nextEpic = weights[2] * (1 + luck * DECK_LUCK_EPIC_WEIGHT_PER_POINT);
    const extra = nextRare - weights[1] + (nextEpic - weights[2]);
    weights[1] = nextRare;
    weights[2] = nextEpic;
    weights[0] = Math.max(0, weights[0] - extra);
  }
  if (rules.rarePityEnabled && kind !== 'boss') {
    const threshold = Math.max(1, Math.round(rules.rarePityThreshold));
    if (run.rarePity >= threshold) {
      const step = Math.max(0, rules.rarePityStep);
      const cap = Math.max(0, rules.rarePityMax) * (1 + (ascensionTargets(run.ascension).rarePityMaxMul ?? 0));
      const bonusFrac = Math.min(cap, (run.rarePity - threshold + 1) * step);
      const pool = weights[0] + weights[1] + weights[2];
      const points = Math.min(weights[0], bonusFrac * pool);
      if (points > 0) {
        weights[1] += points;
        weights[0] -= points;
      }
    }
  }
  return weights;
}

// 按权重抽取一个稀有度（0 普通 / 1 稀有 / 2 史诗）。
function rollDeckRarity(run: DeckRunState, weights: readonly [number, number, number]): number {
  const total = weights[0] + weights[1] + weights[2];
  if (total <= 0) return 0;
  const roll = nextDeckRandom(run) * total;
  if (roll < weights[0]) return 0;
  if (roll < weights[0] + weights[1]) return 1;
  return 2;
}

// 按权重生成三选一牌奖励（同一次奖励不重复），并维护稀有保底计数。
function rollDeckCardRewards(run: DeckRunState, rules: DeckRules, content: DeckContent, kind: DeckEncounterKind): string[] {
  const weights = deckRewardWeights(run, rules, kind);
  const count = Math.max(0, Math.round(rules.cardRewardChoices));
  const available = content.cards.filter((card) => card.type !== 'status' && card.type !== 'curse');
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    const rarity = rollDeckRarity(run, weights);
    let candidates = available.filter((card) => card.rarity === rarity);
    // 该稀有度已抽空时回退到剩余卡池，保证选项数量。
    if (candidates.length === 0) candidates = available;
    if (candidates.length === 0) break;
    const card = candidates[Math.min(candidates.length - 1, Math.floor(nextDeckRandom(run) * candidates.length))];
    picked.push(card.id);
    available.splice(available.indexOf(card), 1);
  }
  const hasRare = picked.some((id) => (findDeckCard(content, id)?.rarity ?? 0) >= 1);
  run.rarePity = hasRare ? 0 : run.rarePity + 1;
  return picked;
}

// 本场战斗结算时生效的战斗金币加成：优先取整局加成表；宿主外部提供 bonus（bonusAuto=false）时
// battleGoldPct 不进入通用 ruleBonus，这里按 run.relics 补上黄金神像的牌组专属层数加成（取较大值避免重复累加）。
function deckBattleGoldPct(run: DeckRunState): number {
  const raw = run.bonus.battleGoldPct;
  const fromBonus = Number.isFinite(raw) ? Math.max(0, raw) : 0;
  const rawStacks = run.relics.goldIdol;
  const stacks = typeof rawStacks === 'number' && Number.isFinite(rawStacks) ? Math.max(0, Math.floor(rawStacks)) : 0;
  const fromRelics = roundDeckBonus(DECK_GOLD_IDOL_BATTLE_GOLD_PCT * stacks);
  return Math.max(fromBonus, fromRelics);
}

/**
 * 战斗结束结算：
 * − 失败：生命写回 0 并进入 defeat；
 * − 胜利：生命写回整局并结算「余烬之书」回复；最后一层首领直接 victory；
 *   普通战按 goldPerFloor × goldMul × 幸运 × 黄金神像发放金币；精英/首领战在黄金神像加成 > 0 时额外结算金币；
 *   精英/首领随机掉落 1 枚专属遗物，幸运 > 0 时再按 min(0.5, luck×0.02) 判定额外遗物掉落；
 *   随后生成三选一牌奖励并进入 reward 阶段。
 */
export function deckResolveBattle(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): void {
  const battle = run.battle;
  if (!battle || run.phase !== 'battle') return;
  if (battle.result !== 'victory' && battle.result !== 'defeat') return;
  run.stats.damageDealt += battle.damageDealt;
  if (battle.result === 'defeat') {
    run.hp = 0;
    run.phase = 'defeat';
    run.reward = undefined;
    run.camp = undefined;
    return;
  }
  run.hp = Math.max(0, Math.min(run.maxHp, battle.playerHp));
  run.stats.battlesWon += 1;
  if (battle.kind === 'boss') run.stats.bossWins += 1;
  if (battle.kind === 'elite') run.stats.eliteWins += 1;
  // 余烬之书：战斗胜利后按最大生命比例回复。
  const healPct = run.bonus.healAfterBattlePct;
  if (healPct > 0) {
    const heal = Math.round(run.maxHp * healPct);
    run.hp = Math.min(run.maxHp, run.hp + Math.max(0, heal));
  }
  // 击败最后一层首领即通关。
  if (run.floor >= run.plan.length) {
    run.phase = 'victory';
    run.reward = undefined;
    run.camp = undefined;
    return;
  }
  const floor = run.floor;
  // 幸运与黄金神像在遗物掉落前取快照：本场掉落的金币类遗物不追溯改写已结算的金币。
  const luck = deckLuckOf(run);
  const goldLuckMul = 1 + luck * DECK_LUCK_GOLD_PER_POINT;
  const battleGoldPct = deckBattleGoldPct(run);
  let goldGained = 0;
  if (battle.kind === 'normal') {
    // A16：战斗获得金币按 goldMul 比例下调（ascensionMods 是唯一来源，只取一份）；幸运与黄金神像同时放大普通战金币。
    const goldMult = 1 + (battle.ascensionMods.goldMul ?? 0);
    goldGained = Math.max(0, Math.round(rules.goldPerFloor * goldMult * goldLuckMul * (1 + battleGoldPct)));
    run.gold += goldGained;
    run.stats.goldEarned += goldGained;
  } else if (battleGoldPct > 0) {
    // 精英/首领战默认不发金币；黄金神像让它们按 1.5 倍基数的比例额外结算金币。
    goldGained = Math.max(0, Math.round(rules.goldPerFloor * 1.5 * battleGoldPct * goldLuckMul));
    run.gold += goldGained;
    run.stats.goldEarned += goldGained;
  }
  const skipGold = Math.max(0, Math.round(rules.skipRewardGoldBase + rules.skipRewardGoldPerFloor * floor));
  // 精英/首领掉落 1 枚尚未满层的专属遗物；幸运 > 0 时再判定一次额外遗物掉落。
  let relicId: string | undefined;
  let extraRelicId: string | undefined;
  if (battle.kind !== 'normal') {
    relicId = rollDeckRelic(run);
    if (relicId) {
      run.relics[relicId] = (run.relics[relicId] ?? 0) + 1;
      if (run.bonusAuto) run.bonus = collectDeckBonus(run.relics);
    }
    // 幸运额外遗物：几率 = min(0.5, luck×0.02)。仅当 luck>0 时才额外消耗随机数，保证无幸运遗物时既有随机序列不变。
    const dropLuck = deckLuckOf(run);
    if (dropLuck > 0) {
      const chance = Math.min(DECK_LUCK_EXTRA_RELIC_MAX_CHANCE, dropLuck * DECK_LUCK_EXTRA_RELIC_PER_POINT);
      if (nextDeckRandom(run) < chance) {
        extraRelicId = rollDeckRelic(run);
        if (extraRelicId) {
          run.relics[extraRelicId] = (run.relics[extraRelicId] ?? 0) + 1;
          if (run.bonusAuto) run.bonus = collectDeckBonus(run.relics);
        }
      }
    }
  }
  const choices = rollDeckCardRewards(run, rules, content, battle.kind);
  run.reward = { source: battle.kind, floor, choices, goldGained, skipGold, relicId, ...(extraRelicId ? { extraRelicId } : {}) };
  run.phase = 'reward';
}

// 离开当前层：清理奖励/营地状态，进入下一层的营地或战斗；超过最后一层则通关。
function deckAdvanceFloor(run: DeckRunState, rules: DeckRules, content: DeckContent): void {
  run.reward = undefined;
  run.camp = undefined;
  const nextFloor = run.floor + 1;
  if (nextFloor > run.plan.length) {
    run.phase = 'victory';
    return;
  }
  run.floor = nextFloor;
  const entry = run.plan[nextFloor - 1];
  if (entry && entry.kind === 'camp') {
    run.phase = 'camp';
    run.camp = { floor: nextFloor, healAmount: deckCampHealAmount(run, rules) };
    return;
  }
  run.phase = 'battle';
  run.battle = deckCreateBattle(run, rules, content);
}

/** 从三选一奖励中选择第 index 张牌加入牌组，然后推进到下一层。 */
export function deckChooseReward(run: DeckRunState, index: number, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): DeckActionResult {
  if (run.phase !== 'reward' || !run.reward) return { ok: false, reason: '当前没有牌奖励' };
  const reward = run.reward;
  if (!Number.isInteger(index) || index < 0 || index >= reward.choices.length) return { ok: false, reason: '奖励选项无效' };
  const cardId = reward.choices[index];
  if (!findDeckCard(content, cardId)) return { ok: false, reason: '未知卡牌' };
  run.deck.push({ uid: nextDeckUid(run), cardId, upgraded: false });
  run.stats.cardsAdded += 1;
  reward.taken = cardId;
  deckAdvanceFloor(run, rules, content);
  return { ok: true, cardId };
}

/** 跳过三选一奖励，领取补偿金币（skipRewardGoldBase + skipRewardGoldPerFloor × 层数）并推进到下一层。 */
export function deckSkipReward(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): DeckActionResult {
  if (run.phase !== 'reward' || !run.reward) return { ok: false, reason: '当前没有牌奖励' };
  const bonus = Math.max(0, Math.round(run.reward.skipGold));
  run.gold += bonus;
  run.stats.goldEarned += bonus;
  run.reward.skipped = true;
  deckAdvanceFloor(run, rules, content);
  return { ok: true };
}

/** 营地休息可回复的生命量：maxHp × campRestPct × (1 + campRestMul)（A8 降低回复量）。 */
export function deckCampHealAmount(run: DeckRunState, rules: DeckRules): number {
  const mul = 1 + (ascensionTargets(run.ascension).campRestMul ?? 0);
  return Math.max(0, Math.round(run.maxHp * Math.max(0, rules.campRestPct) * Math.max(0, mul)));
}

/** 营地休息：按休息回复量回血（不超过上限），然后推进到下一层。 */
export function deckCampRest(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): DeckActionResult {
  if (run.phase !== 'camp' || !run.camp) return { ok: false, reason: '当前不在营地' };
  const amount = deckCampHealAmount(run, rules);
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  run.camp.action = 'rest';
  run.camp.healed = run.hp - before;
  deckAdvanceFloor(run, rules, content);
  return { ok: true };
}

/** 营地升级：把牌组中的一张可升级牌升为升级版（数值按 upgradeDelta / campUpgradePct），然后推进到下一层。 */
export function deckCampUpgrade(run: DeckRunState, uid: string, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): DeckActionResult {
  if (run.phase !== 'camp' || !run.camp) return { ok: false, reason: '当前不在营地' };
  const inst = run.deck.find((card) => card.uid === uid);
  if (!inst) return { ok: false, reason: '牌组中没有这张牌' };
  const def = findDeckCard(content, inst.cardId);
  if (!def) return { ok: false, reason: '未知卡牌' };
  if (!deckCardUpgradable(def)) return { ok: false, reason: `${def.name}无法升级` };
  if (inst.upgraded) return { ok: false, reason: '这张牌已经升级过了' };
  inst.upgraded = true;
  run.camp.action = 'upgrade';
  run.camp.upgradedUid = uid;
  deckAdvanceFloor(run, rules, content);
  return { ok: true, cardId: def.id };
}

// ---------------------------------------------------------------------------
// 自动出牌（调试、测试与数值模拟用）
// ---------------------------------------------------------------------------

/** 敌人当前意图对玩家造成的预告伤害合计（不含将死敌人的灼伤等连锁）。 */
export function deckIncomingDamage(battle: DeckBattleState): number {
  let total = 0;
  for (const enemy of battle.enemies) {
    if (!enemy.alive) continue;
    const intent = enemy.intent ?? { kind: 'unknown' };
    if (intent.kind === 'attack') total += deckIncomingHitValue(battle, enemy, intent);
    else if (intent.kind === 'attackMulti') total += deckIncomingHitValue(battle, enemy, intent) * Math.max(1, Math.round(intent.times ?? 1));
  }
  return total;
}

// 敌人本回合的攻击威胁值（用于自动出牌选择目标）。
function deckEnemyThreat(battle: DeckBattleState, enemy: DeckEnemyState): number {
  const intent = enemy.intent ?? { kind: 'unknown' };
  if (intent.kind === 'attack') return deckIncomingHitValue(battle, enemy, intent);
  if (intent.kind === 'attackMulti') return deckIncomingHitValue(battle, enemy, intent) * Math.max(1, Math.round(intent.times ?? 1));
  return 0;
}

interface DeckAutoCandidate {
  uid: string;
  score: number;
  targetId?: string;
}

// 评估一张手牌的出牌优先级：防御按“本回合来袭伤害缺口”加权，攻击按伤害与击杀价值计分。
function scoreDeckHandCard(
  battle: DeckBattleState,
  inst: DeckCardInstance,
  def: DeckCardDef,
  values: DeckCardValues,
  incoming: number,
  content: DeckContent,
): DeckAutoCandidate | null {
  if (def.type === 'status' || def.type === 'curse') return null;
  const cost = def.cost === 'X' ? battle.energy : deckCardCost(def, inst.upgraded);
  if (cost > battle.energy) return null;
  const alive = battle.enemies.filter((enemy) => enemy.alive);
  if (alive.length === 0) return null;
  const need = Math.max(0, incoming - battle.block);
  const hpLow = battle.playerHp <= battle.maxHp * 0.35;
  const dying = need >= battle.playerHp;
  const retainPct = Math.max(0, battle.bonus.blockRetainPct);
  // 生命跨层累积、敌人生命每层重置：防住 1 点来袭伤害的价值高于打出 1 点伤害，来袭伤害越高攻击权重越低。
  const defWeight = dying ? 3.2 : need >= 8 || hpLow ? 2.2 : need > 0 ? 1.8 : retainPct > 0 ? 0.6 : 0.25;
  const atkWeight = dying ? 0.2 : need > 0 ? (hpLow ? 0.45 : 0.65) : 1;
  const twinBonus = battle.powers.twinBlade > 0 && !battle.firstAttackUsed ? battle.powers.twinBlade : 0;
  let score = 0;
  let targetId: string | undefined;
  const vulnV = values.vulnerable ?? 0;
  const burnV = values.burn ?? 0;
  const healV = values.heal ?? 0;
  if (def.type === 'attack') {
    if (def.target === 'all') {
      for (const enemy of alive) {
        const dmg = previewPlayerDamage(battle, enemy, values, twinBonus);
        score += dmg * atkWeight;
        if (dmg >= enemy.hp + enemy.block) score += 100;
        if (burnV > 0) score += burnV * 3 * atkWeight;
        if (vulnV > 0) score += vulnV * 3 * atkWeight;
      }
    } else {
      let best: { enemy: DeckEnemyState; dmg: number; kill: boolean; threat: number } | null = null;
      for (const enemy of alive) {
        const dmg = previewPlayerDamage(battle, enemy, values, twinBonus);
        const kill = dmg >= enemy.hp + enemy.block;
        const threat = deckEnemyThreat(battle, enemy);
        if (
          !best ||
          (kill && !best.kill) ||
          (kill === best.kill && threat > best.threat) ||
          (kill === best.kill && threat === best.threat && enemy.hp < best.enemy.hp)
        ) {
          best = { enemy, dmg, kill, threat };
        }
      }
      if (!best) return null;
      targetId = best.enemy.uid;
      score += best.dmg * atkWeight;
      if (best.kill) score += 100;
      if (vulnV > 0) score += vulnV * 3 * atkWeight;
      if (burnV > 0 && !best.kill) score += burnV * 3 * atkWeight;
    }
    if (healV > 0) score += healV * (battle.playerHp < battle.maxHp ? 1.2 : 0);
  } else if (def.type === 'skill') {
    const block = values.block ?? 0;
    score += Math.min(block, need) * defWeight + Math.max(0, block - need) * (retainPct > 0 ? 0.6 : 0.12);
    const draw = values.draw ?? 0;
    score += draw * 2.5;
    const energy = values.energy ?? 0;
    if (energy > 0) score += energy * 4.5;
    if (healV > 0) score += healV * (battle.playerHp < battle.maxHp ? 1.2 : 0);
    if (def.id === 'hourglass') score += 6;
    if (def.id === 'emberBurst') {
      score += 6;
      if (battle.playerHp <= 6) score = -1;
      else if (battle.energy >= battle.maxEnergy + 2) score -= 8;
    }
    if (vulnV > 0) score += vulnV * 3 * atkWeight;
    if (cost === 0 && score <= 0) score = 0.5;
  } else if (def.type === 'power') {
    switch (def.id) {
      case 'battleSpirit':
        score = 9;
        break;
      case 'twinBlade': {
        // 手牌里还有攻击牌时才值得先打出双刃。
        const hasAttack = battle.hand.some((other) => findDeckCard(content, other.cardId)?.type === 'attack');
        score = hasAttack ? 8 : 5;
        break;
      }
      case 'emberEcho':
        score = 8;
        break;
      case 'undyingEmber':
        score = 7;
        break;
      default:
        score = 7;
        break;
    }
    if (dying) score *= 0.3;
    else if (need > 0) score *= 0.55;
    if (battle.turn >= 4) score *= 0.8;
  }
  return { uid: inst.uid, score, targetId };
}

/** 自动打完当前玩家回合：按启发式逐张出牌，无可出牌或能量耗尽后结束回合。 */
export function deckAutoPlayTurn(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT): void {
  const battle = run.battle;
  if (run.phase !== 'battle' || !battle || battle.result !== 'ongoing') return;
  let guard = 0;
  while (battle.result === 'ongoing' && guard < 80) {
    guard += 1;
    const incoming = deckIncomingDamage(battle);
    let best: DeckAutoCandidate | null = null;
    for (const inst of battle.hand) {
      const def = findDeckCard(content, inst.cardId);
      if (!def) continue;
      const values = deckCardValues(def, inst.upgraded, rules.campUpgradePct);
      const candidate = scoreDeckHandCard(battle, inst, def, values, incoming, content);
      if (candidate && (!best || candidate.score > best.score)) best = candidate;
    }
    if (!best || best.score <= 0) break;
    const result = deckPlayCard(run, best.uid, best.targetId, rules, content);
    if (!result.ok) break;
  }
  if (run.phase === 'battle' && run.battle && run.battle.result === 'ongoing') deckEndTurn(run, rules, content);
}

/** 自动打完当前层战斗（最多 maxTurns 个玩家回合，防止死循环）。 */
export function deckAutoBattle(run: DeckRunState, rules: DeckRules, content: DeckContent = DEFAULT_DECK_CONTENT, maxTurns = 200): void {
  let guard = 0;
  while (run.phase === 'battle' && run.battle && run.battle.result === 'ongoing' && guard < maxTurns) {
    guard += 1;
    deckAutoPlayTurn(run, rules, content);
  }
}

/** 单张卡牌的奖励/升级价值评分：按品质、伤害、格挡、抽牌、能量与关键词效果估算。 */
export function deckRewardScore(def: DeckCardDef, upgraded = false, campUpgradePct = 0.4): number {
  const values = deckCardValues(def, upgraded, campUpgradePct);
  let score = def.rarity * 10;
  score += (values.damage ?? 0) * Math.max(1, values.hits ?? 1);
  score += (values.block ?? 0) * 0.8;
  score += (values.draw ?? 0) * 3;
  score += (values.energy ?? 0) * 4;
  score += (values.heal ?? 0) * 1.5;
  score += (values.strength ?? 0) * 8;
  score += (values.vulnerable ?? 0) * 3;
  score += (values.weak ?? 0) * 2;
  score += (values.burn ?? 0) * 4;
  if (def.type === 'power') score += 8;
  if (def.id === 'emberBurst') score += 6;
  if (def.id === 'hourglass') score += 6;
  if (def.id === 'annihilate' || def.id === 'incinerate') score += 4;
  if (def.type === 'status' || def.type === 'curse') score -= 20;
  return score;
}

/** 整局自动策略选项。 */
export interface DeckAutoOptions {
  /** 营地剩余生命低于该比例时选择休息，否则升级（默认 0.8，实测优于 0.6）。 */
  restBelowPct?: number;
  /** 自定义奖励选择：返回选项下标，−1 表示跳过；缺省选评分最高的一张。 */
  chooseReward?: (choices: string[], run: DeckRunState, content: DeckContent) => number;
  /** 每场战斗结束后回调：便于调用方逐场统计击杀，避免连续自动结算时只保留最后一场结果。 */
  onBattleResolved?: (battle: DeckBattleState, run: DeckRunState, content: DeckContent) => void;
}

/** 自动推进整局（战斗、奖励、营地）直到通关或失败，主要用于测试与数值模拟。返回最终阶段。 */
export function deckAutoResolve(
  run: DeckRunState,
  rules: DeckRules,
  content: DeckContent = DEFAULT_DECK_CONTENT,
  options: DeckAutoOptions = {},
): DeckRunPhase {
  const restBelow = options.restBelowPct ?? 0.8;
  let guard = 0;
  while (run.phase !== 'victory' && run.phase !== 'defeat' && guard < 600) {
    guard += 1;
    if (run.phase === 'battle') {
      const battle = run.battle;
      deckAutoBattle(run, rules, content);
      // 报告本场战斗结果（含被后续流程覆盖前的战斗快照），供调用方逐场统计击杀。
      if (battle && options.onBattleResolved) options.onBattleResolved(battle, run, content);
      // 战斗未能结束（超过回合上限）时放弃本局，避免死循环。
      if (run.phase === 'battle') break;
    } else if (run.phase === 'reward') {
      const reward = run.reward;
      if (!reward || reward.choices.length === 0) {
        deckSkipReward(run, rules, content);
        continue;
      }
      if (options.chooseReward) {
        const idx = options.chooseReward(reward.choices, run, content);
        if (idx < 0) deckSkipReward(run, rules, content);
        else deckChooseReward(run, idx, rules, content);
        continue;
      }
      let bestIdx = 0;
      let bestScore = -Infinity;
      reward.choices.forEach((id, index) => {
        const def = findDeckCard(content, id);
        if (!def) return;
        const score = deckRewardScore(def, false, rules.campUpgradePct);
        if (score > bestScore) {
          bestScore = score;
          bestIdx = index;
        }
      });
      deckChooseReward(run, bestIdx, rules, content);
    } else if (run.phase === 'camp') {
      if (run.hp / run.maxHp < restBelow) {
        deckCampRest(run, rules, content);
        continue;
      }
      let bestUid: string | null = null;
      let bestGain = 0;
      for (const inst of run.deck) {
        const def = findDeckCard(content, inst.cardId);
        if (!def || !deckCardUpgradable(def) || inst.upgraded) continue;
        const gain = deckRewardScore(def, true, rules.campUpgradePct) - deckRewardScore(def, false, rules.campUpgradePct);
        if (gain > bestGain) {
          bestGain = gain;
          bestUid = inst.uid;
        }
      }
      if (bestUid) deckCampUpgrade(run, bestUid, rules, content);
      else deckCampRest(run, rules, content);
    } else {
      break;
    }
  }
  return run.phase;
}

/** 生成结算页摘要行：层数、胜场、金币与牌组张数。 */
export function deckSummary(run: DeckRunState): string {
  const floorText = `第 ${Math.min(run.floor, run.plan.length)} / ${run.plan.length} 层`;
  return `尖塔牌组 · ${floorText} · 胜场 ${run.stats.battlesWon} · 金币 ${run.gold} · 牌组 ${run.deck.length} 张`;
}

/** 返回遗物名称（供 UI 展示）。 */
export function deckRelicName(id: string): string {
  return getDeckRelic(id)?.name ?? id;
}
