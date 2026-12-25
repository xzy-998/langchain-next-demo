import type { Item, SlotId } from './types.ts';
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

// 精英词缀：精英怪物登场时随机携带一种，改变其战斗特性。
export type EliteAffixId = 'swift' | 'shielded' | 'split' | 'volatile' | 'brutal';

export interface EliteAffixDef {
  id: EliteAffixId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
}

export const ELITE_AFFIXES: EliteAffixDef[] = [
  { id: 'swift', name: '迅捷', glyph: '迅', color: 0x8fdcff, desc: '移动速度 +30%。' },
  {
    id: 'shielded',
    name: '护盾',
    glyph: '盾',
    color: 0x9be37a,
    desc: '获得相当于 35% 生命的护盾，脱战 3 秒后缓慢恢复。',
  },
  {
    id: 'split',
    name: '分裂',
    glyph: '裂',
    color: 0xc58bff,
    desc: '死亡时分裂成 2 个小型个体。',
  },
  {
    id: 'volatile',
    name: '爆裂',
    glyph: '爆',
    color: 0xff8a5c,
    desc: '死亡时引发爆炸，0.35 秒后对周围造成伤害。',
  },
  { id: 'brutal', name: '狂怒', glyph: '怒', color: 0xff6b6b, desc: '造成的伤害 +30%。' },
];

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
