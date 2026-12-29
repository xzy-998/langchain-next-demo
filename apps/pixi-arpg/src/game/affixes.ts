import type { Item, ModeRules, SlotId } from './types.ts';
import type { Rng } from './rng.ts';

// 传奇装备词缀：史诗与传说装备有概率附带，提供具名战斗效果。
export type LegendaryAffixId =
  | 'rift_slash'
  | 'kill_explode'
  | 'dash_flame'
  | 'chain_cast'
  | 'thunder'
  | 'leech_strike'
  | 'frostbite'
  | 'boss_bane';

export interface LegendaryAffixDef {
  id: LegendaryAffixId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

export const LEGENDARY_AFFIXES: LegendaryAffixDef[] = [
  {
    id: 'rift_slash',
    name: '裂空回响',
    glyph: '裂',
    color: 0xff9b4a,
    desc: '裂空斩命中后 0.35 秒在原地再次释放一次 60% 伤害的余波。',
  },
  {
    id: 'kill_explode',
    name: '烬爆',
    glyph: '爆',
    color: 0xff7b4a,
    desc: '击杀敌人时引发爆炸，对周围 110 范围造成 40% 攻击力伤害。',
  },
  {
    id: 'dash_flame',
    name: '炎途',
    glyph: '途',
    color: 0xffb35c,
    desc: '冲刺时在路径上留下持续 2.4 秒的烈焰轨迹，灼烧经过的敌人。',
  },
  {
    id: 'chain_cast',
    name: '连锁奥术',
    glyph: '链',
    color: 0x8fdcff,
    desc: '裂空斩与焚天剑气命中时，有 30% 概率向附近 2 个敌人弹射 50% 伤害。',
  },
  {
    id: 'thunder',
    name: '落雷',
    glyph: '雷',
    color: 0xffe066,
    desc: '每第 5 次普攻召唤落雷，对最近的敌人或首领造成 120% 攻击力伤害。',
  },
  {
    id: 'leech_strike',
    name: '饮血',
    glyph: '饮',
    color: 0xd15a5a,
    desc: '暴击时回复 1% 最大生命值。',
  },
  {
    id: 'frostbite',
    name: '永冻',
    glyph: '冻',
    color: 0x8fdcff,
    desc: '所有命中使敌人霜冻减速 2 秒。',
  },
  {
    id: 'boss_bane',
    name: '弑王者',
    glyph: '弑',
    color: 0xe8c35a,
    desc: '对首领与精英敌人造成的伤害 +15%。',
  },
];

// 套装分档定义：2 件、3 件、5 件分别激活一档特殊效果。
export interface ItemSetTier {
  pieces: 2 | 3 | 5;
  name: string;
  desc: string;
}

// 套装定义：同时装备 2 / 3 / 5 件同名套装装备时逐档激活效果。
export type ItemSetId = 'ember' | 'frost' | 'storm';

export interface ItemSetDef {
  id: ItemSetId;
  name: string;
  glyph: string;
  color: number;
  tiers: ItemSetTier[];
}

export const ITEM_SETS: ItemSetDef[] = [
  {
    id: 'ember',
    name: '烬火之誓',
    glyph: '烬',
    color: 0xff9b4a,
    tiers: [
      {
        pieces: 2,
        name: '余烬爆裂',
        desc: '击杀敌人时引发烬火爆炸，对周围 100 范围造成 55% 攻击力伤害。',
      },
      {
        pieces: 3,
        name: '烈焰增幅',
        desc: '攻击力 +12%，烬火爆炸范围提升至 150、伤害提升至 85%。',
      },
      {
        pieces: 5,
        name: '连锁爆破',
        desc: '被烬火爆炸击杀的敌人会继续引发爆炸（最多连锁 3 层），爆炸范围再提升 20%。',
      },
    ],
  },
  {
    id: 'frost',
    name: '霜息之誓',
    glyph: '霜',
    color: 0x8fdcff,
    tiers: [
      {
        pieces: 2,
        name: '寒意侵蚀',
        desc: '命中使敌人霜冻减速 2 秒，且对已减速目标造成的伤害 +15%。',
      },
      {
        pieces: 3,
        name: '霜甲回响',
        desc: '防御 +25%，受到伤害时有 25% 概率释放霜环，减速周围 200 范围内敌人 2.5 秒。',
      },
      {
        pieces: 5,
        name: '永冬领域',
        desc: '霜冻减速幅度提升（移速降至 40%）且持续时间延长至 3 秒；对已减速目标暴击率 +20%。',
      },
    ],
  },
  {
    id: 'storm',
    name: '雷鸣之誓',
    glyph: '雷',
    color: 0xffe066,
    tiers: [
      {
        pieces: 2,
        name: '连锁风暴',
        desc: '普攻与技能命中时 35% 概率向附近 2 个敌人弹射 50% 伤害的闪电。',
      },
      {
        pieces: 3,
        name: '雷纹加速',
        desc: '攻击速度 +12%，连锁闪电额外弹射 1 个目标（最多 3 个）。',
      },
      {
        pieces: 5,
        name: '天罚落雷',
        desc: '每第 4 次普攻召唤落雷，造成 160% 攻击力伤害并对落点周围 80 范围的敌人溅射。',
      },
    ],
  },
];

// 精英词缀类别：进攻 / 防御 / 控制（召唤）三类，用于精英狂欢模式的类别上限约束。
export type EliteAffixCategory = 'offense' | 'defense' | 'control';

// 精英词缀：精英怪物登场时随机携带，改变其战斗特性（精英狂欢模式可携带 1–4 条）。
export type EliteAffixId = 'swift' | 'shielded' | 'split' | 'volatile' | 'brutal' | 'frostRing' | 'mortar' | 'regen';

export interface EliteAffixDef {
  id: EliteAffixId;
  name: string;
  glyph: string;
  color: number;
  category: EliteAffixCategory;
  desc: string;
}

export const ELITE_AFFIXES: EliteAffixDef[] = [
  { id: 'swift', name: '迅捷', glyph: '迅', color: 0x8fdcff, category: 'offense', desc: '移动速度 +30%。' },
  {
    id: 'shielded',
    name: '护盾',
    glyph: '盾',
    color: 0x9be37a,
    category: 'defense',
    desc: '获得相当于 35% 生命的护盾，脱战 3 秒后缓慢恢复。',
  },
  {
    id: 'split',
    name: '分裂',
    glyph: '裂',
    color: 0xc58bff,
    category: 'control',
    desc: '死亡时分裂成 2 个小型个体。',
  },
  {
    id: 'volatile',
    name: '爆裂',
    glyph: '爆',
    color: 0xff8a5c,
    category: 'offense',
    desc: '死亡时引发爆炸，0.35 秒后对周围造成伤害。',
  },
  { id: 'brutal', name: '狂怒', glyph: '怒', color: 0xff6b6b, category: 'offense', desc: '造成的伤害 +30%。' },
  {
    id: 'frostRing',
    name: '冰环',
    glyph: '冰',
    color: 0x8fdcff,
    category: 'control',
    desc: '蓄力 0.8 秒后释放 90 半径冰环，冻结范围内主角 1.2 秒（冷却 12 秒）。',
  },
  {
    id: 'mortar',
    name: '投石',
    glyph: '石',
    color: 0xffb347,
    category: 'offense',
    desc: '前摇 0.9 秒后在 3 处固定落点投下 70 半径石块，造成 1.2 倍伤害（冷却 6 秒）。',
  },
  {
    id: 'regen',
    name: '再生',
    glyph: '生',
    color: 0x6fe08a,
    category: 'defense',
    desc: '每秒回复 2% 最大生命，受击后中断 3 秒。',
  },
];

/** 精英词缀元信息索引：按编号查询名称、类别与说明（精英狂欢规则面板与图鉴共用）。 */
export const AFFIX_META: Record<EliteAffixId, EliteAffixDef> = ELITE_AFFIXES.reduce(
  (acc, affix) => {
    acc[affix.id] = affix;
    return acc;
  },
  {} as Record<EliteAffixId, EliteAffixDef>,
);

// 按编号查找传奇词缀定义。
export function getLegendaryAffix(id: string | undefined): LegendaryAffixDef | undefined {
  if (!id) return undefined;
  return LEGENDARY_AFFIXES.find((item) => item.id === id);
}

// 按编号查找套装定义。
export function getItemSet(id: string | undefined): ItemSetDef | undefined {
  if (!id) return undefined;
  return ITEM_SETS.find((item) => item.id === id);
}

// 按编号查找精英词缀定义。
export function getEliteAffix(id: string | undefined): EliteAffixDef | undefined {
  if (!id) return undefined;
  return ELITE_AFFIXES.find((item) => item.id === id);
}

// 随机掷出一条传奇词缀。
export function rollLegendaryAffix(rng: Rng): LegendaryAffixId {
  return rng.pick(LEGENDARY_AFFIXES).id;
}

// 随机掷出一套装备套装。
export function rollItemSet(rng: Rng): ItemSetId {
  return rng.pick(ITEM_SETS).id;
}

// 随机掷出一条精英词缀。
export function rollEliteAffix(rng: Rng): EliteAffixId {
  return rng.pick(ELITE_AFFIXES).id;
}

/** 精英词缀抽取选项：`allowed` 用于限定本次可出现的词缀（如模板仅启用部分词缀）。 */
export interface EliteAffixRollOptions {
  allowed?: EliteAffixId[];
}

/**
 * 按精英狂欢规则计算当前可用的精英词缀池：
 * 受 `frostRingEnabled / mortarEnabled / regenEnabled` 三个新词缀开关与可选 `allowed` 白名单约束。
 */
export function eliteAffixPool(rules: Pick<ModeRules, 'eliteCarnival'>, options?: EliteAffixRollOptions): EliteAffixDef[] {
  const ec = rules.eliteCarnival;
  return ELITE_AFFIXES.filter((affix) => {
    if (options?.allowed && !options.allowed.includes(affix.id)) return false;
    if (affix.id === 'frostRing' && !ec.frostRingEnabled) return false;
    if (affix.id === 'mortar' && !ec.mortarEnabled) return false;
    if (affix.id === 'regen' && !ec.regenEnabled) return false;
    return true;
  });
}

/** 计算精英狂欢在当前词缀池（含新词缀开关）与类别上限下的实际最大词缀条数；0 表示精英不会携带任何词缀。 */
export function eliteAffixEffectiveMax(rules: Pick<ModeRules, 'eliteCarnival'>): number {
  const ec = rules.eliteCarnival;
  const maxAffix = Math.max(1, Math.min(4, Math.round(ec.affixMaxCount)));
  const limits: Record<EliteAffixCategory, number> = {
    offense: Math.max(0, Math.round(ec.offenseMax)),
    defense: Math.max(0, Math.round(ec.defenseMax)),
    control: Math.max(0, Math.round(ec.controlMax)),
  };
  const available: Record<EliteAffixCategory, number> = { offense: 0, defense: 0, control: 0 };
  for (const affix of eliteAffixPool(rules)) available[affix.category] += 1;
  // 每类最多抽到「类别上限」与「该类别池内可用词缀数」的较小值，总数再受 affixMaxCount 限制。
  const categoryCap = (Object.keys(limits) as EliteAffixCategory[]).reduce(
    (sum, category) => sum + Math.min(limits[category], available[category]),
    0,
  );
  return Math.min(maxAffix, categoryCap);
}

/**
 * 计算某波精英应携带的词缀数量：
 * 波次 < `minWaveFor3` 时在 1–min(2, affixMaxCount) 间随机；达到后随机 2–affixMaxCount（不重复）。
 */
export function eliteAffixCount(rng: Rng, rules: Pick<ModeRules, 'eliteCarnival'>, wave: number): number {
  const ec = rules.eliteCarnival;
  const maxCount = Math.max(1, Math.min(4, Math.round(ec.affixMaxCount)));
  if (wave >= ec.minWaveFor3) {
    const low = Math.min(2, maxCount);
    return Math.max(low, Math.min(maxCount, rng.int(low, maxCount)));
  }
  const high = Math.min(2, maxCount);
  return Math.max(1, Math.min(high, rng.int(1, high)));
}

/**
 * 精英狂欢的词缀生成算法（纯函数、可复现）：
 * 1. 按 `eliteAffixCount` 决定数量（波 1–4 取 1–2 条，之后取 2–`affixMaxCount` 条）；
 * 2. 从可用词缀池不放回抽取，每次检查所属类别（进攻/防御/控制）是否已达上限；
 * 3. 所有类别都达上限或池耗尽时提前结束，返回值不含重复词缀。
 */
export function rollEliteAffixes(
  rng: Rng,
  rules: Pick<ModeRules, 'eliteCarnival'>,
  wave: number,
  options?: EliteAffixRollOptions,
): EliteAffixId[] {
  const ec = rules.eliteCarnival;
  const remaining = [...eliteAffixPool(rules, options)];
  const limits: Record<EliteAffixCategory, number> = {
    offense: Math.max(0, Math.round(ec.offenseMax)),
    defense: Math.max(0, Math.round(ec.defenseMax)),
    control: Math.max(0, Math.round(ec.controlMax)),
  };
  const counts: Record<EliteAffixCategory, number> = { offense: 0, defense: 0, control: 0 };
  const want = eliteAffixCount(rng, rules, wave);
  const picked: EliteAffixId[] = [];
  // 每轮随机抽一个候选；若该类别已满则仅从待选池移除，直到选够数量或候选耗尽。
  while (picked.length < want && remaining.length > 0) {
    const index = rng.int(0, remaining.length - 1);
    const candidate = remaining.splice(index, 1)[0];
    if (counts[candidate.category] >= limits[candidate.category]) continue;
    counts[candidate.category] += 1;
    picked.push(candidate.id);
  }
  return picked;
}

// 统计当前装备栏中各套装的件数。
export function countSetPieces(equipped: Partial<Record<SlotId, Item>>): Record<ItemSetId, number> {
  const counts: Record<ItemSetId, number> = { ember: 0, frost: 0, storm: 0 };
  for (const item of Object.values(equipped)) {
    if (item?.setId && item.setId in counts) {
      counts[item.setId as ItemSetId] += 1;
    }
  }
  return counts;
}

// 收集当前装备栏中生效的传奇词缀编号（允许重复，调用方按需去重）。
export function equippedAffixIds(equipped: Partial<Record<SlotId, Item>>): string[] {
  const ids: string[] = [];
  for (const item of Object.values(equipped)) {
    if (item?.affixId) ids.push(item.affixId);
  }
  return ids;
}

// 返回当前已达到两件激活条件的套装编号列表。
export function activeSets(equipped: Partial<Record<SlotId, Item>>): ItemSetId[] {
  const counts = countSetPieces(equipped);
  return (Object.keys(counts) as ItemSetId[]).filter((id) => counts[id] >= 2);
}

// 统计指定套装当前激活的最高档位（未满 2 件返回 0）。
export function activeSetTier(equipped: Partial<Record<SlotId, Item>>, id: ItemSetId): 0 | 2 | 3 | 5 {
  const pieces = countSetPieces(equipped)[id];
  if (pieces >= 5) return 5;
  if (pieces >= 3) return 3;
  if (pieces >= 2) return 2;
  return 0;
}

// 生成装备卡片上的词缀展示行，包含传奇词缀与套装各档位进度。
export function itemAffixLines(item: Item, equipped?: Partial<Record<SlotId, Item>>): string[] {
  const lines: string[] = [];
  const affix = getLegendaryAffix(item.affixId);
  if (affix) lines.push(`词缀 · ${affix.name}：${affix.desc}`);
  const set = getItemSet(item.setId);
  if (set) {
    const pieces = equipped ? countSetPieces(equipped)[set.id] : 1;
    lines.push(`套装 · ${set.name}（${Math.min(pieces, 5)}/5）`);
    for (const tier of set.tiers) {
      const active = pieces >= tier.pieces;
      lines.push(`· ${tier.pieces} 件 ${tier.name}${active ? '（已激活）' : ''}：${tier.desc}`);
    }
  }
  return lines;
}

// 返回套装各档位的简短说明，供图鉴与工具提示使用。
export function setTierSummary(set: ItemSetDef): string {
  return set.tiers.map((tier) => `${tier.pieces}件·${tier.name}：${tier.desc}`).join('\n');
}
