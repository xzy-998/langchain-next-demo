import type { BoonCounts, BoonDef } from './types.ts';

/**
 * 10 枚共鸣恩赐（命运之门模板专属）：`exclusive: true`、`maxStacks: 1`、带 `requires: [前置甲, 前置乙]`。
 * 当两个前置恩赐都已拥有时自动激活一次，不进入随机恩赐池；效果与文案口径见 99 设计文档 4.2。
 */
export const RESONANCE_BOONS: BoonDef[] = [
  {
    id: 'resonanceBlaze',
    name: '炽刃共鸣',
    glyph: '炽',
    color: 0xff7a44,
    desc: '攻击力 +18%，攻击速度 +8%。',
    flavor: '怒意与疾风在同一把刀上合流。',
    maxStacks: 1,
    exclusive: true,
    requires: ['rage', 'swift'],
    effect: { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.18 },
    extraEffects: [{ kind: 'stat', key: 'attackSpeed', mode: 'add', value: 0.08 }],
  },
  {
    id: 'resonanceIceHeart',
    name: '冰心共鸣',
    glyph: '冰',
    color: 0x8fdcff,
    desc: '受到伤害 −8%，对减速敌人伤害 +15%。',
    flavor: '霜气沉进胸膛，连心跳都慢了一拍。',
    maxStacks: 1,
    exclusive: true,
    requires: ['rime', 'bulwark'],
    effect: { kind: 'special', key: 'damageReduction', value: 0.08 },
    extraEffects: [{ kind: 'special', key: 'frostAmplify', value: 0.15 }],
  },
  {
    id: 'resonanceGold',
    name: '熔金共鸣',
    glyph: '金',
    color: 0xffd166,
    desc: '金币获取 +20%，经验获取 +20%。',
    flavor: '贪念与博识一起熔成了金水。',
    maxStacks: 1,
    exclusive: true,
    requires: ['greed', 'scholar'],
    effect: { kind: 'special', key: 'goldGain', value: 0.2 },
    extraEffects: [{ kind: 'special', key: 'xpGain', value: 0.2 }],
  },
  {
    id: 'resonanceUndying',
    name: '不朽共鸣',
    glyph: '朽',
    color: 0x6fe08a,
    desc: '击杀敌人回复 1% 最大生命。',
    flavor: '吸来的生命与收割的余烬，谁也没浪费。',
    maxStacks: 1,
    exclusive: true,
    requires: ['leech', 'harvest'],
    effect: { kind: 'special', key: 'healOnKill', value: 0.01 },
  },
  {
    id: 'resonanceEmberFrost',
    name: '冰火同炉',
    glyph: '炉',
    color: 0xffb347,
    desc: '技能命中减速 +30%，攻击力 +10%。',
    flavor: '一半是霜，一半是焰，炉火反而烧得更稳。',
    maxStacks: 1,
    exclusive: true,
    requires: ['rage', 'rime'],
    effect: { kind: 'rule', key: 'skillSlowPct', value: 0.3 },
    extraEffects: [{ kind: 'stat', key: 'attack', mode: 'multiply', value: 0.1 }],
  },
  {
    id: 'resonanceThunder',
    name: '雷霆余烬',
    glyph: '霆',
    color: 0xffe066,
    desc: '暴击时溅射 25% 伤害。',
    flavor: '雷光落在余烬上，炸开第二道回声。',
    maxStacks: 1,
    exclusive: true,
    requires: ['edge', 'arcane'],
    effect: { kind: 'rule', key: 'critSplashPct', value: 0.25 },
  },
  {
    id: 'resonanceLeech',
    name: '噬魂护盾',
    glyph: '魂',
    color: 0xc58bff,
    desc: '获得护盾时回复 10% 最大生命。',
    flavor: '护盾上浮动的紫光，正一点点补回裂口。',
    maxStacks: 1,
    exclusive: true,
    requires: ['leech', 'bulwark'],
    effect: { kind: 'rule', key: 'shieldGainHealPct', value: 0.1 },
  },
  {
    id: 'resonanceTitan',
    name: '巨像之怒',
    glyph: '巨',
    color: 0x9aa7b8,
    desc: '最大生命 +10%，攻击力 +6%。',
    flavor: '山一样的躯体里，余烬也烧得更旺。',
    maxStacks: 1,
    exclusive: true,
    requires: ['titan', 'colossus'],
    effect: { kind: 'stat', key: 'maxHp', mode: 'multiply', value: 0.1 },
    extraEffects: [{ kind: 'stat', key: 'attack', mode: 'multiply', value: 0.06 }],
  },
  {
    id: 'resonanceSlayer',
    name: '猎王之眼',
    glyph: '眼',
    color: 0xff5c7a,
    desc: '处决阈值 +5%，对首领伤害 +12%。',
    flavor: '看穿弱点的那只眼，从此再没闭上。',
    maxStacks: 1,
    exclusive: true,
    requires: ['slayer', 'execute'],
    effect: { kind: 'rule', key: 'executeThresholdBonus', value: 0.05 },
    extraEffects: [{ kind: 'stat', key: 'bossDamage', mode: 'add', value: 0.12 }],
  },
  {
    id: 'resonanceTime',
    name: '时之涟漪',
    glyph: '时',
    color: 0x5fe3d4,
    desc: '技能冷却 −8%，暴击伤害 +15%。',
    flavor: '沙漏倒转的瞬间，致命一击也被拉长了。',
    maxStacks: 1,
    exclusive: true,
    requires: ['sands', 'lethal'],
    effect: { kind: 'stat', key: 'cooldown', mode: 'add', value: 0.08 },
    extraEffects: [{ kind: 'stat', key: 'critDamage', mode: 'add', value: 0.15 }],
  },
];

/** 共鸣恩赐编号集合，便于判断与过滤。 */
export const RESONANCE_BOON_IDS: string[] = RESONANCE_BOONS.map((boon) => boon.id);

/** 判断编号是否为共鸣恩赐。 */
export function isResonanceBoon(id: string): boolean {
  return RESONANCE_BOON_IDS.includes(id);
}

/**
 * 计算当前因 `requires` 满足而自动激活的共鸣恩赐：
 * 两个前置恩赐都已拥有（count > 0）且该共鸣恩赐尚未被直接记入 `owned` 时返回其编号。
 */
export function satisfiedResonanceIds(boons: BoonDef[], owned: BoonCounts): string[] {
  const active: string[] = [];
  for (const boon of boons) {
    if (!boon.requires || (owned[boon.id] ?? 0) > 0) continue;
    const [first, second] = boon.requires;
    if ((owned[first] ?? 0) > 0 && (owned[second] ?? 0) > 0) active.push(boon.id);
  }
  return active;
}
