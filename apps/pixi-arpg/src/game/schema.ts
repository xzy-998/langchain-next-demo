import type {
  BoonDef,
  BoonEffect,
  BossDef,
  BossKind,
  EnemyDef,
  EnemyType,
  GameConfig,
  GameMeta,
  LootConfig,
  ModeRules,
  PlayerTuning,
  RarityDef,
  RecordData,
  ScalingConfig,
  SlotDef,
  SlotId,
  SpawnType,
  SpecialKey,
  StatKey,
  ThemeConfig,
  WaveDef,
  WaveEntry,
  WaveEventId,
} from './types.ts';
import { SLOT_ORDER } from './config.ts';
import { DEFAULT_MODE_RULES, isCombatStyle, isGameplayMode, isTowerKindMode } from './modes.ts';
import { isWaveEventId } from './events.ts';
import { DEFAULT_ENDING, DEFAULT_INTRO } from './story.ts';
import { isDailyModifierId, type DailyModifierId } from './daily.ts';
import { CHALLENGE_MODIFIER_LIMIT } from './challenge.ts';

export const CURRENT_GAME_VERSION = 5;

export const DEFAULT_RECORD: RecordData = {
  bestWave: 0,
  bestLevel: 0,
  bestKills: 0,
  bestGold: 0,
  bestScore: 0,
  totalKills: 0,
  victories: 0,
  runs: 0,
  bestChallengeRank: 0,
  bestChallengeTime: 0,
};

export const ENEMY_TYPES: EnemyType[] = [
  'crawler',
  'archer',
  'brute',
  'bomber',
  'assassin',
  'shaman',
  'flyer',
  'totem',
  'splitter',
];
export const BOSS_KINDS: BossKind[] = ['golem', 'warden', 'matriarch', 'overlord', 'mirage', 'arbiter'];

export const ENEMY_BEHAVIOR_LABELS: Record<EnemyType, string> = {
  crawler: '近战追击 · 贴身爪击',
  archer: '远程游走 · 蓄力箭矢',
  brute: '重甲推进 · 震地重击',
  bomber: '高速贴近 · 自爆范围伤害',
  assassin: '暗影突袭 · 蓄力直线穿刺',
  shaman: '后方施法 · 弹幕与群体治疗',
  flyer: '空中游弋 · 无视障碍的快步弓手',
  totem: '固定图腾 · 持续召唤爪牙',
  splitter: '近战黏怪 · 死亡后分裂成两个小型个体',
};

export const BOSS_BEHAVIOR_LABELS: Record<BossKind, string> = {
  golem: '巨像型 · 震击、陨火、冲锋与召唤',
  warden: '巨像型 · 冰霜震击、陨冰、冲锋与召唤',
  matriarch: '主母型 · 环形弹幕、新星、螺旋与瞬移',
  overlord: '主母型 · 强化弹幕、连续新星、螺旋与瞬移',
  mirage: '主母型 · 环形弹幕、新星、螺旋、瞬移与镜影分身',
  arbiter: '巨像型 · 震击、陨火、冲锋与机关轰击',
};

export const BOSS_DEFAULT_RADIUS: Record<BossKind, number> = {
  golem: 60,
  warden: 56,
  matriarch: 52,
  overlord: 60,
  mirage: 52,
  arbiter: 54,
};

export const ENEMY_DEFAULT_RADII: Record<EnemyType, number> = {
  crawler: 18,
  archer: 17,
  brute: 30,
  bomber: 16,
  assassin: 19,
  shaman: 21,
  flyer: 16,
  totem: 24,
  splitter: 22,
};

export interface BoonEffectPreset {
  id: string;
  label: string;
  unit: 'percent' | 'raw';
  defaultValue: number;
  make: (value: number) => BoonEffect;
  describe: (value: number) => string;
}

// 格式化比例数值为不带多余小数位的百分数文本。
function percentText(value: number): string {
  const n = Math.round(value * 100 * 100) / 100;
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
}

// 格式化固定数值文本。
function rawText(value: number): string {
  const n = Math.round(value * 100) / 100;
  return `${Number.isInteger(n) ? n : n.toFixed(2)}`;
}

export const BOON_EFFECT_PRESETS: BoonEffectPreset[] = [
  {
    id: 'attack:multiply',
    label: '攻击力提升（乘算）',
    unit: 'percent',
    defaultValue: 0.14,
    make: (value) => ({ kind: 'stat', key: 'attack', mode: 'multiply', value }),
    describe: (value) => `攻击力 +${percentText(value)}`,
  },
  {
    id: 'attack:add',
    label: '攻击力提升（固定值）',
    unit: 'raw',
    defaultValue: 8,
    make: (value) => ({ kind: 'stat', key: 'attack', mode: 'add', value }),
    describe: (value) => `攻击力 +${rawText(value)}`,
  },
  {
    id: 'maxHp:add',
    label: '生命上限提升（固定值）',
    unit: 'raw',
    defaultValue: 32,
    make: (value) => ({ kind: 'stat', key: 'maxHp', mode: 'add', value }),
    describe: (value) => `生命上限 +${rawText(value)}，并回复等量生命`,
  },
  {
    id: 'maxHp:multiply',
    label: '生命上限提升（乘算）',
    unit: 'percent',
    defaultValue: 0.12,
    make: (value) => ({ kind: 'stat', key: 'maxHp', mode: 'multiply', value }),
    describe: (value) => `生命上限 +${percentText(value)}`,
  },
  {
    id: 'defense:add',
    label: '防御提升（固定值）',
    unit: 'raw',
    defaultValue: 6,
    make: (value) => ({ kind: 'stat', key: 'defense', mode: 'add', value }),
    describe: (value) => `防御 +${rawText(value)}`,
  },
  {
    id: 'crit:add',
    label: '暴击率提升',
    unit: 'percent',
    defaultValue: 0.07,
    make: (value) => ({ kind: 'stat', key: 'crit', mode: 'add', value }),
    describe: (value) => `暴击率 +${percentText(value)}`,
  },
  {
    id: 'critDamage:add',
    label: '暴击伤害提升',
    unit: 'percent',
    defaultValue: 0.2,
    make: (value) => ({ kind: 'stat', key: 'critDamage', mode: 'add', value }),
    describe: (value) => `暴击伤害 +${percentText(value)}`,
  },
  {
    id: 'attackSpeed:add',
    label: '攻击速度提升',
    unit: 'percent',
    defaultValue: 0.1,
    make: (value) => ({ kind: 'stat', key: 'attackSpeed', mode: 'add', value }),
    describe: (value) => `攻击速度 +${percentText(value)}`,
  },
  {
    id: 'moveSpeed:add',
    label: '移动速度提升',
    unit: 'percent',
    defaultValue: 0.08,
    make: (value) => ({ kind: 'stat', key: 'moveSpeed', mode: 'add', value }),
    describe: (value) => `移动速度 +${percentText(value)}`,
  },
  {
    id: 'skillPower:add',
    label: '技能伤害提升',
    unit: 'percent',
    defaultValue: 0.18,
    make: (value) => ({ kind: 'stat', key: 'skillPower', mode: 'add', value }),
    describe: (value) => `技能伤害 +${percentText(value)}`,
  },
  {
    id: 'cooldown:add',
    label: '冷却缩减提升',
    unit: 'percent',
    defaultValue: 0.08,
    make: (value) => ({ kind: 'stat', key: 'cooldown', mode: 'add', value }),
    describe: (value) => `冷却缩减 +${percentText(value)}`,
  },
  {
    id: 'lifesteal:add',
    label: '吸血提升',
    unit: 'percent',
    defaultValue: 0.025,
    make: (value) => ({ kind: 'stat', key: 'lifesteal', mode: 'add', value }),
    describe: (value) => `吸血 +${percentText(value)}`,
  },
  {
    id: 'bossDamage:add',
    label: '对首领伤害提升',
    unit: 'percent',
    defaultValue: 0.15,
    make: (value) => ({ kind: 'stat', key: 'bossDamage', mode: 'add', value }),
    describe: (value) => `对首领伤害 +${percentText(value)}`,
  },
  {
    id: 'damageReduction',
    label: '受到的伤害降低',
    unit: 'percent',
    defaultValue: 0.05,
    make: (value) => ({ kind: 'special', key: 'damageReduction', value }),
    describe: (value) => `受到的伤害降低 ${percentText(value)}`,
  },
  {
    id: 'healOnKill',
    label: '击杀敌人回复生命',
    unit: 'percent',
    defaultValue: 0.015,
    make: (value) => ({ kind: 'special', key: 'healOnKill', value }),
    describe: (value) => `击杀敌人回复 ${percentText(value)} 最大生命`,
  },
  {
    id: 'goldGain',
    label: '金币获取提升',
    unit: 'percent',
    defaultValue: 0.15,
    make: (value) => ({ kind: 'special', key: 'goldGain', value }),
    describe: (value) => `获得的金币 +${percentText(value)}`,
  },
  {
    id: 'xpGain',
    label: '经验获取提升',
    unit: 'percent',
    defaultValue: 0.1,
    make: (value) => ({ kind: 'special', key: 'xpGain', value }),
    describe: (value) => `获得的经验 +${percentText(value)}`,
  },
  {
    id: 'executeDamage',
    label: '对残血敌人伤害提升',
    unit: 'percent',
    defaultValue: 0.2,
    make: (value) => ({ kind: 'special', key: 'executeDamage', value }),
    describe: (value) => `对生命低于 30% 的敌人伤害 +${percentText(value)}`,
  },
  {
    id: 'frostAmplify',
    label: '对减速敌人伤害提升',
    unit: 'percent',
    defaultValue: 0.14,
    make: (value) => ({ kind: 'special', key: 'frostAmplify', value }),
    describe: (value) => `对被减速敌人伤害 +${percentText(value)}`,
  },
  {
    id: 'towerPower',
    label: '防御塔伤害提升',
    unit: 'percent',
    defaultValue: 0.12,
    make: (value) => ({ kind: 'special', key: 'towerPower', value }),
    describe: (value) => `防御塔伤害 +${percentText(value)}`,
  },
];

// 根据恩赐效果匹配编辑器预设编号。
export function effectPresetId(effect: BoonEffect): string {
  if (effect.kind === 'special') return effect.key;
  return `${effect.key}:${effect.mode}`;
}

// 根据恩赐效果生成默认中文说明。
export function defaultEffectText(effect: BoonEffect): string {
  const preset = BOON_EFFECT_PRESETS.find((item) => item.id === effectPresetId(effect));
  return preset ? preset.describe(effect.value) : '神秘恩赐';
}

// 是否为可生成的首领波条目。
export function isBossSpawnType(type: SpawnType): type is `boss-${BossKind}` {
  return type.startsWith('boss-');
}

// 由首领波类型解析首领种类。
export function bossKindFromSpawn(type: SpawnType): BossKind | null {
  if (!isBossSpawnType(type)) return null;
  const kind = type.slice(5) as BossKind;
  return BOSS_KINDS.includes(kind) ? kind : null;
}

// 判断字符串是否为受支持的出怪类型。
export function isSpawnType(value: unknown): value is SpawnType {
  if (typeof value !== 'string') return false;
  if ((ENEMY_TYPES as string[]).includes(value)) return true;
  return value.startsWith('boss-') && BOSS_KINDS.includes(value.slice(5) as BossKind);
}

// 为波次条目生成普通怪组定义。
function group(type: EnemyType, count: number, at: number, spacing = 0.5, elite = false): WaveEntry {
  return { type, count, at, spacing, elite };
}

// 为波次条目生成首领战定义。
function bossEntry(kind: BossKind, at = 1.2): WaveEntry {
  return { type: `boss-${kind}`, count: 1, at, spacing: 0, elite: false };
}

const DEFAULT_BOONS: BoonDef[] = [
  {
    id: 'rage',
    name: '狂怒',
    glyph: '怒',
    color: 0xff7a44,
    desc: '攻击力 +14%',
    flavor: '怒火让剑锋更加灼热。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.14 },
  },
  {
    id: 'titan',
    name: '铁壁',
    glyph: '壁',
    color: 0x6fe08a,
    desc: '生命上限 +48，并回复等量生命',
    flavor: '以血肉筑起不屈的城墙。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'maxHp', mode: 'add', value: 48 },
  },
  {
    id: 'edge',
    name: '锋锐',
    glyph: '锋',
    color: 0xffd166,
    desc: '暴击率 +7%',
    flavor: '每一道裂隙，都藏在甲胄的缝隙里。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'crit', mode: 'add', value: 0.07 },
  },
  {
    id: 'lethal',
    name: '致命',
    glyph: '殁',
    color: 0xff5c7a,
    desc: '暴击伤害 +20%',
    flavor: '一击，便已足够。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'critDamage', mode: 'add', value: 0.2 },
  },
  {
    id: 'swift',
    name: '疾风',
    glyph: '疾',
    color: 0x5fe3d4,
    desc: '攻击速度 +10%',
    flavor: '剑光快过敌人眨眼的瞬间。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'attackSpeed', mode: 'add', value: 0.1 },
  },
  {
    id: 'fleet',
    name: '迅步',
    glyph: '闪',
    color: 0x7cd6ff,
    desc: '移动速度 +8%',
    flavor: '在死亡合拢之前离开。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'moveSpeed', mode: 'add', value: 0.08 },
  },
  {
    id: 'leech',
    name: '噬魂',
    glyph: '噬',
    color: 0xc86bff,
    desc: '吸血 +2.5%',
    flavor: '敌人的余温，成为你的薪柴。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'lifesteal', mode: 'add', value: 0.025 },
  },
  {
    id: 'arcane',
    name: '奥能',
    glyph: '奥',
    color: 0x8fa8ff,
    desc: '技能伤害 +18%',
    flavor: '裂隙的回响在血脉中奔涌。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'skillPower', mode: 'add', value: 0.18 },
  },
  {
    id: 'sands',
    name: '时之沙',
    glyph: '时',
    color: 0xf0d08a,
    desc: '冷却缩减 +8%',
    flavor: '指缝之间，漏下的是敌人的死期。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'cooldown', mode: 'add', value: 0.08 },
  },
  {
    id: 'slayer',
    name: '弑君',
    glyph: '王',
    color: 0xffa24a,
    desc: '对首领伤害 +15%',
    flavor: '王座上的怪物，也终将跪下。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'bossDamage', mode: 'add', value: 0.15 },
  },
  {
    id: 'bulwark',
    name: '坚垒',
    glyph: '垒',
    color: 0x78c6ff,
    desc: '受到的伤害降低 5%',
    flavor: '最坚固的盾，是未曾倒下的身躯。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'damageReduction', value: 0.05 },
  },
  {
    id: 'harvest',
    name: '收割',
    glyph: '收',
    color: 0x7df29a,
    desc: '击杀敌人回复 0.6% 最大生命',
    flavor: '每一次倒下，都在为你续命。',
    maxStacks: 3,
    effect: { kind: 'special', key: 'healOnKill', value: 0.006 },
  },
  {
    id: 'greed',
    name: '贪婪',
    glyph: '贪',
    color: 0xffd166,
    desc: '获得的金币 +15%',
    flavor: '深渊的财宝，本就该属于活着的人。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'goldGain', value: 0.15 },
  },
  {
    id: 'scholar',
    name: '博识',
    glyph: '识',
    color: 0x8fa8ff,
    desc: '获得的经验 +10%',
    flavor: '读懂裂隙的纹路，才能走得更远。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'xpGain', value: 0.1 },
  },
  {
    id: 'execute',
    name: '处决',
    glyph: '决',
    color: 0xff5c7a,
    desc: '对生命低于 30% 的敌人伤害 +20%',
    flavor: '残喘者，不配再握兵器。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'executeDamage', value: 0.2 },
  },
  {
    id: 'rime',
    name: '霜噬',
    glyph: '霜',
    color: 0x7cd6ff,
    desc: '对被减速敌人伤害 +14%',
    flavor: '寒意缠身之时，裂隙才会显露破绽。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'frostAmplify', value: 0.14 },
  },
  {
    id: 'core',
    name: '塔芯',
    glyph: '塔',
    color: 0xffb347,
    desc: '防御塔伤害 +12%',
    flavor: '与塔心共鸣，让每一道射线都更接近终焉。',
    maxStacks: 5,
    effect: { kind: 'special', key: 'towerPower', value: 0.12 },
  },
  {
    id: 'colossus',
    name: '巨像',
    glyph: '巨',
    color: 0x6fe08a,
    desc: '生命上限 +8%',
    flavor: '像山一样站着，像山一样倒下。',
    maxStacks: 5,
    effect: { kind: 'stat', key: 'maxHp', mode: 'multiply', value: 0.08 },
  },
];

const DEFAULT_WAVES: WaveDef[] = [
  {
    theme: '蚀影初现',
    narrator: '余烬在风中低语，裂隙又一次呼吸。',
    entries: [group('crawler', 4, 0.8, 0.55), group('crawler', 4, 9, 0.6)],
  },
  {
    theme: '骸骨之雨',
    entries: [
      group('crawler', 4, 0.8, 0.5),
      group('archer', 2, 3.2, 0.8),
      group('crawler', 3, 9, 0.55),
      group('archer', 2, 11.5, 0.8),
    ],
  },
  {
    theme: '幽影潜行',
    entries: [
      group('crawler', 4, 0.8, 0.45),
      group('archer', 2, 2.4, 0.7),
      group('brute', 1, 4.6),
      group('crawler', 4, 9.5, 0.5),
      group('archer', 2, 10.5, 0.7),
      group('bomber', 2, 13.5, 0.6),
      group('crawler', 1, 16, 0.5, true),
    ],
  },
  {
    theme: '群魔乱舞',
    entries: [
      group('crawler', 5, 0.8, 0.45),
      group('archer', 3, 2.4, 0.65),
      group('bomber', 3, 5, 0.55),
      group('brute', 2, 8, 0.9),
      group('assassin', 2, 10.8, 0.6),
      group('crawler', 4, 12.8, 0.5),
      group('archer', 2, 13.8, 0.7),
      group('shaman', 1, 15.8, 0.8),
      group('brute', 1, 16.8, 0.8, true),
      group('bomber', 2, 19.5, 0.6),
    ],
  },
  {
    theme: '熔核守卫',
    entries: [bossEntry('golem', 1.2)],
  },
  {
    theme: '腐化低语',
    entries: [
      group('crawler', 6, 0.8, 0.4),
      group('archer', 3, 2.6, 0.6),
      group('bomber', 3, 4.8, 0.5),
      group('shaman', 1, 6, 0.8),
      group('brute', 2, 7.8, 0.9),
      group('assassin', 2, 10, 0.55),
      group('archer', 1, 11.4, 0.5, true),
      group('crawler', 5, 13, 0.45),
      group('archer', 3, 14, 0.6),
      group('brute', 2, 17, 0.9),
      group('crawler', 1, 19.5, 0.5, true),
    ],
  },
  {
    theme: '血月降临',
    event: 'bloodmoon',
    narrator: '血月爬上城头，敌潮的脚步声骤然加快。',
    entries: [
      group('crawler', 6, 0.8, 0.4),
      group('bomber', 3, 2.4, 0.5),
      group('assassin', 3, 4.5, 0.55),
      group('archer', 3, 6, 0.6),
      group('brute', 2, 8, 0.9),
      group('shaman', 1, 9.8, 0.9),
      group('bomber', 1, 11.2, 0.5, true),
      group('crawler', 5, 13, 0.45),
      group('archer', 3, 14, 0.6),
      group('brute', 2, 16.5, 0.9),
      group('shaman', 1, 17.6, 0.9),
      group('brute', 1, 19.5, 0.7, true),
    ],
  },
  {
    theme: '霜牙前哨',
    entries: [
      group('crawler', 7, 0.8, 0.38),
      group('archer', 4, 2.4, 0.55),
      group('bomber', 3, 4.6, 0.5),
      group('assassin', 3, 6.6, 0.55),
      group('brute', 2, 8.6, 0.9),
      group('shaman', 2, 10.6, 0.9),
      group('archer', 1, 12.2, 0.5, true),
      group('crawler', 6, 13.4, 0.4),
      group('assassin', 3, 14.4, 0.55),
      group('bomber', 3, 16.2, 0.5),
      group('brute', 2, 18.6, 0.9),
      group('crawler', 1, 21, 0.5, true),
    ],
  },
  {
    theme: '寒潮将至',
    entries: [
      group('crawler', 8, 0.8, 0.35),
      group('archer', 4, 2.4, 0.55),
      group('bomber', 4, 4.6, 0.45),
      group('assassin', 3, 6.8, 0.55),
      group('brute', 3, 8.8, 0.8),
      group('shaman', 1, 10.6, 0.9),
      group('brute', 1, 12, 0.7, true),
      group('archer', 1, 13, 0.5, true),
      group('crawler', 6, 14, 0.4),
      group('archer', 4, 15, 0.55),
      group('assassin', 3, 16.8, 0.55),
      group('bomber', 3, 18.4, 0.45),
      group('brute', 2, 20.5, 0.8),
      group('shaman', 1, 22, 0.9),
      group('crawler', 1, 23.4, 0.5, true),
    ],
  },
  {
    theme: '霜狱督军',
    entries: [bossEntry('warden', 1.2)],
  },
  {
    theme: '余烬反扑',
    entries: [
      group('crawler', 6, 0.8, 0.38),
      group('assassin', 3, 3, 0.55),
      group('bomber', 3, 5, 0.5),
      group('brute', 2, 7.5, 0.9),
      group('shaman', 2, 9.4, 0.9),
      group('archer', 3, 11, 0.6),
      group('crawler', 6, 13, 0.4),
      group('assassin', 3, 15, 0.55),
      group('brute', 2, 17.4, 0.9),
      group('archer', 1, 19, 0.5, true),
      group('shaman', 1, 20.2, 0.9),
      group('brute', 1, 21.4, 0.7, true),
    ],
  },
  {
    theme: '幽影猎场',
    event: 'hunt',
    entries: [
      group('assassin', 4, 1, 0.55),
      group('archer', 4, 3, 0.6),
      group('crawler', 5, 5.4, 0.45),
      group('shaman', 2, 7.4, 0.9),
      group('brute', 2, 9.6, 0.9),
      group('bomber', 4, 11.6, 0.5),
      group('assassin', 3, 14, 0.55),
      group('archer', 2, 16, 0.6),
      group('brute', 2, 17.8, 0.9),
      group('crawler', 1, 19.6, 0.5, true),
      group('shaman', 1, 20.6, 0.9),
      group('bomber', 1, 22, 0.5, true),
    ],
  },
  {
    theme: '深渊潮汐',
    entries: [
      group('crawler', 7, 0.8, 0.38),
      group('bomber', 4, 3, 0.45),
      group('archer', 4, 5, 0.55),
      group('assassin', 4, 7, 0.55),
      group('shaman', 2, 9, 0.9),
      group('brute', 3, 11, 0.85),
      group('bomber', 1, 13, 0.5, true),
      group('archer', 1, 14, 0.5, true),
      group('crawler', 6, 15, 0.4),
      group('assassin', 3, 17, 0.55),
      group('shaman', 1, 18.6, 0.9),
      group('brute', 2, 20, 0.9),
      group('crawler', 1, 22, 0.5, true),
      group('bomber', 1, 23, 0.5, true),
    ],
  },
  {
    theme: '裂隙回响',
    event: 'swift',
    entries: [
      group('crawler', 7, 0.8, 0.36),
      group('archer', 5, 2.8, 0.55),
      group('assassin', 4, 5.2, 0.55),
      group('shaman', 2, 7.4, 0.9),
      group('brute', 3, 9.4, 0.85),
      group('bomber', 4, 11.8, 0.45),
      group('crawler', 6, 14, 0.38),
      group('assassin', 3, 16, 0.55),
      group('archer', 2, 18, 0.55),
      group('shaman', 1, 19, 0.9),
      group('brute', 2, 20.6, 0.9),
      group('archer', 1, 22.6, 0.5, true),
      group('bomber', 1, 24, 0.5, true),
    ],
  },
  {
    theme: '虚空主母',
    entries: [bossEntry('matriarch', 1.2)],
  },
  {
    theme: '崩解前夜',
    entries: [
      group('crawler', 8, 0.8, 0.36),
      group('assassin', 4, 3, 0.55),
      group('archer', 5, 5.2, 0.55),
      group('shaman', 2, 7.4, 0.9),
      group('brute', 3, 9.6, 0.82),
      group('bomber', 5, 12, 0.45),
      group('shaman', 1, 14, 0.9, true),
      group('assassin', 4, 15.4, 0.55),
      group('archer', 4, 17.4, 0.55),
      group('brute', 2, 19.6, 0.82),
      group('crawler', 1, 21.4, 0.5, true),
      group('shaman', 1, 22.4, 0.9),
      group('bomber', 2, 23.6, 0.45),
    ],
  },
  {
    theme: '星陨乱流',
    entries: [
      group('crawler', 8, 0.8, 0.34),
      group('bomber', 5, 3, 0.45),
      group('archer', 5, 5.4, 0.55),
      group('assassin', 4, 7.6, 0.55),
      group('brute', 3, 9.8, 0.8),
      group('shaman', 2, 12, 0.88),
      group('brute', 1, 14, 0.7, true),
      group('archer', 1, 15.2, 0.5, true),
      group('crawler', 7, 16.4, 0.38),
      group('assassin', 4, 18.4, 0.55),
      group('bomber', 4, 20.2, 0.45),
      group('shaman', 2, 22, 0.88),
      group('brute', 2, 23.8, 0.8),
      group('crawler', 1, 25.6, 0.5, true),
    ],
  },
  {
    theme: '余烬绝境',
    entries: [
      group('crawler', 9, 0.8, 0.34),
      group('archer', 5, 3, 0.55),
      group('bomber', 5, 5.4, 0.45),
      group('assassin', 5, 7.8, 0.52),
      group('shaman', 2, 10, 0.86),
      group('brute', 4, 12, 0.8),
      group('bomber', 1, 14.4, 0.5, true),
      group('shaman', 1, 15.4, 0.9, true),
      group('crawler', 8, 16.6, 0.35),
      group('assassin', 4, 19, 0.52),
      group('archer', 4, 20.8, 0.55),
      group('brute', 3, 23, 0.8),
      group('shaman', 1, 25.2, 0.86),
      group('bomber', 1, 26.2, 0.5, true),
      group('crawler', 1, 27.4, 0.5, true),
    ],
  },
  {
    theme: '终焉前夜',
    entries: [
      group('crawler', 10, 0.8, 0.32),
      group('assassin', 5, 3.2, 0.52),
      group('bomber', 6, 5.6, 0.42),
      group('archer', 6, 8, 0.52),
      group('shaman', 3, 10.4, 0.84),
      group('brute', 4, 12.8, 0.8),
      group('brute', 1, 15.4, 0.7, true),
      group('bomber', 1, 16.4, 0.5, true),
      group('archer', 1, 17.4, 0.5, true),
      group('crawler', 8, 18.6, 0.34),
      group('assassin', 5, 21, 0.52),
      group('shaman', 2, 23, 0.84),
      group('brute', 3, 25, 0.8),
      group('bomber', 2, 27.2, 0.45),
      group('crawler', 1, 28.6, 0.5, true),
      group('shaman', 1, 29.6, 0.9, true),
    ],
  },
  {
    theme: '深渊君王',
    entries: [bossEntry('overlord', 1.2)],
  },
];

const DEFAULT_ENEMIES: Record<EnemyType, EnemyDef> = {
  crawler: {
    name: '蚀影爬行者',
    hp: 46,
    damage: 10,
    speed: 114,
    radius: 18,
    xp: 11,
    scale: 1,
    color: 0x7c5cc4,
    lore: '最底层的蚀影，成群结队地涌向有余烬的地方。',
  },
  archer: {
    name: '骸骨弓手',
    hp: 38,
    damage: 12,
    speed: 92,
    radius: 17,
    xp: 14,
    scale: 1,
    color: 0xb9c2d4,
    lore: '它们生前是王城的弓卫，死后仍记得如何瞄准活人。',
  },
  brute: {
    name: '石甲卫',
    hp: 155,
    damage: 20,
    speed: 64,
    radius: 30,
    xp: 26,
    scale: 1,
    color: 0x6b7280,
    lore: '披着整块黑曜石甲的巨汉，每一步都让地面下陷。',
  },
  bomber: {
    name: '爆裂囊虫',
    hp: 30,
    damage: 22,
    speed: 142,
    radius: 16,
    xp: 15,
    scale: 1,
    color: 0xff8a3d,
    lore: '体内满是灼热孢子的囊虫，临终前会扑向最近的活物。',
  },
  assassin: {
    name: '幽影刺客',
    hp: 58,
    damage: 16,
    speed: 138,
    radius: 19,
    xp: 18,
    scale: 1,
    color: 0x5fe3d4,
    lore: '从影子里长出来的刺客，只对背脊与咽喉感兴趣。',
  },
  shaman: {
    name: '腐化祭司',
    hp: 92,
    damage: 13,
    speed: 78,
    radius: 21,
    xp: 24,
    scale: 1,
    color: 0xb45cff,
    lore: '腐化祭司的低语能让同类重新站起来，必须先杀之。',
  },
  flyer: {
    name: '裂翼蝠妖',
    hp: 42,
    damage: 11,
    speed: 128,
    radius: 16,
    xp: 16,
    scale: 1,
    color: 0x8fb8ff,
    lore: '裂隙的风把它从深渊托上夜空，从此再不肯落地。',
  },
  totem: {
    name: '唤魔图腾',
    hp: 120,
    damage: 8,
    speed: 30,
    radius: 24,
    xp: 24,
    scale: 1.08,
    color: 0xb45cff,
    lore: '被腐化祭司用活人骨血浇筑的图腾，会不断唤来爪牙。',
  },
  splitter: {
    name: '裂殖软泥',
    hp: 86,
    damage: 15,
    speed: 96,
    radius: 22,
    xp: 22,
    scale: 1,
    color: 0x9b7bff,
    lore: '被劈开时并不死去，只是分成两份继续蠕动。',
  },
};

const DEFAULT_BOSSES: Record<BossKind, BossDef> = {
  golem: {
    name: '熔核巨像 · 卡戎',
    title: '深渊守卫',
    hp: 4200,
    radius: 60,
    color: 0x3a2a2a,
    accent: 0xff7a2f,
    xp: 160,
    lore: '它胸腔里的熔核，曾点燃整座王座。',
    entrance: '“熔炉的看门人，从不允许活人靠近炉心。”',
  },
  warden: {
    name: '霜狱督军 · 赫尔加',
    title: '冰骸裁决者',
    hp: 7800,
    radius: 56,
    color: 0x22384f,
    accent: 0x8fe0ff,
    xp: 280,
    lore: '她将整座冻原的哀嚎，锻成了手中那柄霜刃。',
    entrance: '“霜狱的锁链，锁住的从来不是囚犯。”',
  },
  matriarch: {
    name: '虚空主母 · 奈瑟拉',
    title: '裂隙之主',
    hp: 10500,
    radius: 52,
    color: 0x2a2350,
    accent: 0x9b7bff,
    xp: 380,
    lore: '她不是从裂隙中诞生，她本身就是裂隙。',
    entrance: '“蛛网已织好，就等一只不自量力的飞蛾。”',
  },
  overlord: {
    name: '深渊君王 · 奥萨隆',
    title: '裂隙终主',
    hp: 16800,
    radius: 60,
    color: 0x2b1428,
    accent: 0xff5e6c,
    xp: 620,
    lore: '王座之下，万古长夜皆由他一念而生。',
    entrance: '“跪下吧，裂隙之上，只有一位君王。”',
  },
  mirage: {
    name: '千面幻后 · 薇拉',
    title: '镜影之主',
    hp: 9200,
    radius: 52,
    color: 0x1c2a4f,
    accent: 0x6fe0ff,
    xp: 340,
    lore: '镜中映出千万个她，每一个都带着同样的杀意。',
    entrance: '“看清楚了——哪一个才是我？”',
  },
  arbiter: {
    name: '机关裁决者 · 泰洛斯',
    title: '圣所裁决者',
    hp: 11200,
    radius: 54,
    color: 0x1f3a33,
    accent: 0xffd166,
    xp: 420,
    lore: '他把整座圣所改造成了会呼吸的机关。',
    entrance: '“踏入此阵者，皆要接受万箭裁决。”',
  },
};

const DEFAULT_RARITIES: RarityDef[] = [
  { name: '普通', color: 0xb9c2d4, glow: 0x5c6578, mult: 1.0, prefix: '' },
  { name: '精良', color: 0x6fe08a, glow: 0x2f8f55, mult: 1.06, prefix: '' },
  { name: '稀有', color: 0x5cb8ff, glow: 0x2a6fc4, mult: 1.22, prefix: '' },
  { name: '史诗', color: 0xc58bff, glow: 0x7a3fd0, mult: 1.42, prefix: '觉醒·' },
  { name: '传说', color: 0xffb347, glow: 0xd9741f, mult: 1.68, prefix: '神话·' },
];

const DEFAULT_SLOTS: Record<SlotId, SlotDef> = {
  weapon: {
    label: '武器',
    glyph: '刃',
    color: 0xff9b5e,
    names: ['断钢长剑', '赤焰弯刀', '裂空双刃', '龙牙巨剑', '烬灭之刃', '苍穹之牙', '熔核战斧', '影袭长枪', '渊海重剑', '星陨法杖'],
  },
  helm: {
    label: '头盔',
    glyph: '冠',
    color: 0x5fe3d4,
    names: ['旅者兜帽', '铁卫面甲', '月纹头冠', '龙鳞盔', '幽影面具', '不朽王冠'],
  },
  armor: {
    label: '护甲',
    glyph: '甲',
    color: 0x6fb7ff,
    names: ['旅者皮甲', '铁卫胸铠', '月纹法袍', '龙鳞战甲', '幽影斗篷', '壁垒重铠', '不朽王铠', '星界战衣', '冥河胸甲'],
  },
  ring: {
    label: '戒指',
    glyph: '戒',
    color: 0xffd166,
    names: ['青铜指环', '血玉指环', '疾风之戒', '星辰戒', '噬魂戒', '虚空之戒', '永恒之环'],
  },
  relic: {
    label: '遗物',
    glyph: '印',
    color: 0xc58bff,
    names: ['余烬护符', '古龙心核', '星界罗盘', '深渊之眼', '贤者遗物', '裂隙之锚', '神铸徽记'],
  },
  boots: {
    label: '战靴',
    glyph: '靴',
    color: 0x8fd16b,
    names: ['旅者长靴', '铁卫战靴', '疾风之靴', '龙鳞踏靴', '幽影步靴', '虚空行者', '苍穹飞靴'],
  },
};

const BASE_GAME_CONFIG: GameConfig = {
  version: CURRENT_GAME_VERSION,
  meta: {
    id: 'ember-rift',
    title: '余烬裂隙',
    tagline: '俯视角动作 RPG',
    overline: '余烬纪元 · 裂隙再临',
    subtitle: '在深渊吞没王座之前，燃尽最后一缕余烬。',
    heroName: '逐烬者',
    heroRole: '余烬行者',
    victoryTitle: '裂隙已封印',
    victorySub: '深渊的哀嚎归于沉寂，余烬重燃为王座之光。',
    defeatTitle: '余烬熄灭',
    defeatSub: '倒下的只是躯壳，余烬会在下一次征战中重燃。',
    intro: DEFAULT_INTRO,
    ending: DEFAULT_ENDING,
  },
  theme: {
    accent: 0xf6c56a,
    accentBright: 0xffe2a1,
    ember: 0xff7a2f,
    emberBright: 0xffb347,
    teal: 0x5fe3d4,
    background: 0x05070f,
  },
  player: {
    baseAttack: 24,
    baseHp: 230,
    baseDefense: 6,
    baseCrit: 0.08,
    baseCritDamage: 1.6,
    attackGrowth: 2.8,
    hpGrowth: 16,
    defenseGrowth: 0.8,
    attackInterval: 0.46,
    moveSpeed: 270,
    qCooldown: 5.5,
    qMult: 2.0,
    qRadius: 178,
    eCooldown: 8.5,
    eMult: 2.3,
    eSpeed: 690,
    dashCooldown: 2.2,
    dashDuration: 0.17,
    dashSpeed: 1120,
    xpBase: 28,
    xpExponent: 1.38,
    levelHealPct: 0.15,
    waveHealPct: 0.08,
    bossHealPct: 0.3,
    comboWindow: 1.05,
    critCap: 0.85,
    attackSpeedCap: 2.8,
    moveSpeedCap: 1.75,
    cooldownCap: 0.5,
    lifestealCap: 0.3,
    damageReductionCap: 0.7,
  },
  scaling: {
    enemyHpPerWave: 0.155,
    enemyDamagePerWave: 0.085,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.3,
    eliteDamageMult: 1.35,
    eliteXpMult: 3,
    eliteSpeedMult: 1.04,
    bossHpMult: 1,
    bossDamageMult: 1,
  },
  enemies: DEFAULT_ENEMIES,
  bosses: DEFAULT_BOSSES,
  waves: DEFAULT_WAVES,
  boons: DEFAULT_BOONS,
  loot: {
    bagCap: 30,
    goldMultiplier: 1,
    baseGoldMin: 3,
    baseGoldMax: 6,
    goldPerWave: 0.28,
    eliteGoldMult: 3,
    bruteGoldMult: 1.35,
    itemDropChance: 0.22,
    bruteItemChance: 0.3,
    eliteItemChance: 1,
    healthDropChance: 0.07,
    eliteHealthBonus: 0.18,
    bruteHealthBonus: 0.05,
    healthHealPct: 0.12,
    eliteLuck: 28,
    bossLuck: 50,
    bossItemCount: 6,
    rarities: DEFAULT_RARITIES,
    slots: DEFAULT_SLOTS,
  },
  rules: { ...DEFAULT_MODE_RULES },
};

// 深拷贝任意纯数据对象，避免编辑配置时影响默认模板。
export function cloneConfig<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

// 创建一份全新的默认游戏模板《余烬裂隙》。
export function createDefaultGameConfig(): GameConfig {
  return cloneConfig(BASE_GAME_CONFIG);
}

// 判断是否为有效游戏标识，用于存档隔离与导出文件名。
export function isValidGameId(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,31}$/.test(value);
}

type UnknownRecord = Record<string, unknown>;

// 判断值是否为普通对象。
function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// 读取字符串字段并限制长度，允许保留空字符串。
function readText(value: unknown, fallback: string, maxLength = 120): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

// 读取必填字符串字段，内容为空时使用回退值。
function readRequiredText(value: unknown, fallback: string, maxLength = 120): string {
  const text = readText(value, fallback, maxLength);
  return text.length > 0 ? text : fallback;
}

// 读取指定范围内的数值，非法值回退到默认值。
function readNumber(value: unknown, fallback: number, min: number, max: number): number {
  const num = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

// 读取指定范围内的整数。
function readInt(value: unknown, fallback: number, min: number, max: number): number {
  return Math.round(readNumber(value, fallback, min, max));
}

// 读取布尔开关字段，缺失或非法时回退到默认值。
function readBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 1) return true;
  if (value === 'false' || value === 0) return false;
  return fallback;
}

// 读取挑战词缀编号列表：过滤非法编号、去重并限制最多四条，非数组时回退默认列表。
function readChallengeModifiers(value: unknown, fallback: DailyModifierId[]): DailyModifierId[] {
  if (!Array.isArray(value)) return [...fallback];
  const ids: DailyModifierId[] = [];
  for (const item of value) {
    if (isDailyModifierId(item) && !ids.includes(item)) ids.push(item);
    if (ids.length >= CHALLENGE_MODIFIER_LIMIT) break;
  }
  return ids;
}

// 读取颜色值，支持数字与十六进制字符串。
function readColor(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.min(0xffffff, Math.round(value)));
  }
  if (typeof value === 'string') {
    const match = /^#?([0-9a-fA-F]{6})$/.exec(value.trim());
    if (match) return parseInt(match[1], 16);
  }
  return fallback;
}

// 归一化恩赐效果，结构必须匹配插件支持的属性或特殊效果。
function readBoonEffect(value: unknown, fallback: BoonEffect): BoonEffect {
  if (!isRecord(value)) return cloneConfig(fallback);
  const kind = value.kind;
  const key = value.key;
  if (kind === 'stat') {
    const validKeys: StatKey[] = [
      'attack', 'maxHp', 'defense', 'crit', 'critDamage', 'attackSpeed', 'moveSpeed',
      'skillPower', 'cooldown', 'lifesteal', 'bossDamage',
    ];
    const mode = value.mode === 'multiply' ? 'multiply' : 'add';
    if (validKeys.includes(key as StatKey)) {
      const raw = readNumber(value.value, fallback.value, 0, 1e6);
      const max = key === 'maxHp' || key === 'attack' || key === 'defense' ? 1e5 : 5;
      return { kind: 'stat', key: key as StatKey, mode, value: Math.max(0.0001, Math.min(max, raw)) };
    }
    return cloneConfig(fallback);
  }
  if (kind === 'special') {
    const validKeys: SpecialKey[] = [
      'damageReduction',
      'healOnKill',
      'goldGain',
      'xpGain',
      'executeDamage',
      'frostAmplify',
      'towerPower',
    ];
    if (validKeys.includes(key as SpecialKey)) {
      const raw = readNumber(value.value, 0.05, 0.0001, 5);
      return { kind: 'special', key: key as SpecialKey, value: raw };
    }
    return cloneConfig(fallback);
  }
  return cloneConfig(fallback);
}

// 复制并校正波次列表，限制最大波数与每波出怪组数量。
function readWaves(value: unknown, defaultWaves: WaveDef[]): WaveDef[] {
  if (!Array.isArray(value) || value.length === 0) return cloneConfig(defaultWaves);
  const waves: WaveDef[] = [];
  value.slice(0, 60).forEach((rawWave, waveIndex) => {
    const source = isRecord(rawWave) ? rawWave : {};
    const fallbackTheme = defaultWaves[waveIndex % defaultWaves.length]?.theme ?? `第 ${waveIndex + 1} 战`;
    const theme = readText(source.theme, fallbackTheme, 40) || fallbackTheme;
    const entries: WaveEntry[] = [];
    if (Array.isArray(source.entries)) {
      source.entries.slice(0, 80).forEach((rawEntry) => {
        if (!isRecord(rawEntry) || !isSpawnType(rawEntry.type)) return;
        const isBoss = isBossSpawnType(rawEntry.type);
        entries.push({
          type: rawEntry.type,
          count: isBoss ? 1 : readInt(rawEntry.count, 1, 1, 60),
          at: readNumber(rawEntry.at, 0.8, 0, 180),
          spacing: isBoss ? 0 : readNumber(rawEntry.spacing, 0.5, 0.05, 10),
          elite: isBoss ? false : Boolean(rawEntry.elite),
        });
      });
    }
    if (entries.length === 0) entries.push(group('crawler', 5, 0.8, 0.5));
    // 字段顺序与默认波次保持一致（主题、事件、旁白、敌人编组），保证序列化往返稳定。
    const wave = { theme } as WaveDef;
    if (isWaveEventId(source.event)) wave.event = source.event;
    const narrator = readText(source.narrator, '', 120);
    if (narrator) wave.narrator = narrator;
    wave.entries = entries;
    waves.push(wave);
  });
  return waves.length > 0 ? waves : cloneConfig(defaultWaves);
}

// 复制并校正恩赐列表，保证编号唯一且至少保留一项。
function readBoons(value: unknown, defaultBoons: BoonDef[]): BoonDef[] {
  if (!Array.isArray(value) || value.length === 0) return cloneConfig(defaultBoons);
  const seen = new Set<string>();
  const boons: BoonDef[] = [];
  value.slice(0, 40).forEach((rawBoon, index) => {
    if (!isRecord(rawBoon)) return;
    const fallback = defaultBoons[index % defaultBoons.length];
    let id = readText(rawBoon.id, '', 40).toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!id) id = `boon-${index + 1}`;
    let uniqueId = id;
    let suffix = 2;
    while (seen.has(uniqueId)) {
      uniqueId = `${id}-${suffix}`;
      suffix += 1;
    }
    seen.add(uniqueId);
    const effect = readBoonEffect(rawBoon.effect, fallback.effect);
    const desc = readText(rawBoon.desc, '', 160) || defaultEffectText(effect);
    const glyph = readRequiredText(rawBoon.glyph, fallback.glyph, 2);
    boons.push({
      id: uniqueId,
      name: readRequiredText(rawBoon.name, fallback.name, 16),
      glyph,
      color: readColor(rawBoon.color, fallback.color),
      desc,
      flavor: readText(rawBoon.flavor, fallback.flavor, 120),
      maxStacks: readInt(rawBoon.maxStacks, fallback.maxStacks, 1, 20),
      effect,
    });
  });
  return boons.length > 0 ? boons : cloneConfig(defaultBoons);
}

// 将旧版本配置按版本号逐级迁移到当前结构；v1 → v2 补齐特色开关与玩法参数，v2 → v3 补齐流派与障碍物。
function migrateGameConfig(raw: UnknownRecord): UnknownRecord {
  const rawVersion = typeof raw.version === 'number' && Number.isFinite(raw.version) ? Math.floor(raw.version) : 1;
  if (rawVersion >= CURRENT_GAME_VERSION) return raw;
  const migrated: UnknownRecord = { ...raw, version: CURRENT_GAME_VERSION };
  if (rawVersion < 2) {
    const rawRules = isRecord(raw.rules) ? { ...raw.rules } : {};
    const v2Defaults: Record<string, unknown> = {
      towerRadius: DEFAULT_MODE_RULES.towerRadius,
      towerKindMode: DEFAULT_MODE_RULES.towerKindMode,
      survivalEnemyCap: DEFAULT_MODE_RULES.survivalEnemyCap,
      survivalSupplyInterval: DEFAULT_MODE_RULES.survivalSupplyInterval,
      survivalSupplyPacks: DEFAULT_MODE_RULES.survivalSupplyPacks,
      survivalSupplyHealPct: DEFAULT_MODE_RULES.survivalSupplyHealPct,
      survivalEliteAtPct: DEFAULT_MODE_RULES.survivalEliteAtPct,
      bountyModifierCount: DEFAULT_MODE_RULES.bountyModifierCount,
      bountyModifierStrength: DEFAULT_MODE_RULES.bountyModifierStrength,
      killStreakStep: DEFAULT_MODE_RULES.killStreakStep,
      killStreakReward: DEFAULT_MODE_RULES.killStreakReward,
      killStreakEnabled: DEFAULT_MODE_RULES.killStreakEnabled,
      towerKindsEnabled: DEFAULT_MODE_RULES.towerKindsEnabled,
      coreRepairEnabled: DEFAULT_MODE_RULES.coreRepairEnabled,
      survivalSupplyEnabled: DEFAULT_MODE_RULES.survivalSupplyEnabled,
      survivalEliteSurgeEnabled: DEFAULT_MODE_RULES.survivalEliteSurgeEnabled,
      survivalBarrageEnabled: DEFAULT_MODE_RULES.survivalBarrageEnabled,
      bountyModifierEnabled: DEFAULT_MODE_RULES.bountyModifierEnabled,
      bountyLootEnabled: DEFAULT_MODE_RULES.bountyLootEnabled,
      bossRushBlessingEnabled: DEFAULT_MODE_RULES.bossRushBlessingEnabled,
    };
    for (const [key, value] of Object.entries(v2Defaults)) {
      if (rawRules[key] === undefined) rawRules[key] = value;
    }
    migrated.rules = rawRules;
  }
  if (rawVersion < 3) {
    const rawRules = isRecord(migrated.rules) ? { ...migrated.rules } : {};
    if (rawRules.combatStyle === undefined) rawRules.combatStyle = DEFAULT_MODE_RULES.combatStyle;
    if (rawRules.obstacleCount === undefined) rawRules.obstacleCount = DEFAULT_MODE_RULES.obstacleCount;
    migrated.rules = rawRules;
  }
  if (rawVersion < 4) {
    // v3 → v4：补齐余烬祭坛、精英/传奇词缀、波次事件、护送/占点/命运之门参数与故事文案。
    const rawRules = isRecord(migrated.rules) ? { ...migrated.rules } : {};
    const v4Rules: Record<string, unknown> = {
      altarEnabled: DEFAULT_MODE_RULES.altarEnabled,
      altarInterval: DEFAULT_MODE_RULES.altarInterval,
      eliteAffixEnabled: DEFAULT_MODE_RULES.eliteAffixEnabled,
      legendaryAffixEnabled: DEFAULT_MODE_RULES.legendaryAffixEnabled,
      waveEventsEnabled: DEFAULT_MODE_RULES.waveEventsEnabled,
      escortDuration: DEFAULT_MODE_RULES.escortDuration,
      escortFlameHp: DEFAULT_MODE_RULES.escortFlameHp,
      escortSpawnInterval: DEFAULT_MODE_RULES.escortSpawnInterval,
      escortSpawnBatch: DEFAULT_MODE_RULES.escortSpawnBatch,
      captureZones: DEFAULT_MODE_RULES.captureZones,
      captureSeconds: DEFAULT_MODE_RULES.captureSeconds,
      captureRadius: DEFAULT_MODE_RULES.captureRadius,
      captureTimeLimit: DEFAULT_MODE_RULES.captureTimeLimit,
      captureSpawnInterval: DEFAULT_MODE_RULES.captureSpawnInterval,
      gateChoices: DEFAULT_MODE_RULES.gateChoices,
      gateCurseEnabled: DEFAULT_MODE_RULES.gateCurseEnabled,
    };
    for (const [key, value] of Object.entries(v4Rules)) {
      if (rawRules[key] === undefined) rawRules[key] = value;
    }
    migrated.rules = rawRules;
    const rawMeta = isRecord(migrated.meta) ? { ...migrated.meta } : {};
    if (rawMeta.intro === undefined) rawMeta.intro = DEFAULT_INTRO;
    if (rawMeta.ending === undefined) rawMeta.ending = DEFAULT_ENDING;
    migrated.meta = rawMeta;
  }
  if (rawVersion < 5) {
    // v4 → v5：补齐挑战模式限时/词缀与无尽模式轮次强化参数。
    const rawRules = isRecord(migrated.rules) ? { ...migrated.rules } : {};
    const v5Rules: Record<string, unknown> = {
      challengeSeconds: DEFAULT_MODE_RULES.challengeSeconds,
      challengeModifierIds: [...DEFAULT_MODE_RULES.challengeModifierIds],
      endlessExtraPerCycle: DEFAULT_MODE_RULES.endlessExtraPerCycle,
      endlessElitePerCycle: DEFAULT_MODE_RULES.endlessElitePerCycle,
      endlessBossEnabled: DEFAULT_MODE_RULES.endlessBossEnabled,
    };
    for (const [key, value] of Object.entries(v5Rules)) {
      if (rawRules[key] === undefined) rawRules[key] = value;
    }
    migrated.rules = rawRules;
  }
  return migrated;
}

// 将任意来源的游戏配置归一化为完整可用结构，缺失字段回退默认模板；可指定非法标识的回退值。
export function normalizeGameConfig(raw: unknown, fallbackId?: string): GameConfig {
  const base = createDefaultGameConfig();
  if (!isRecord(raw)) return base;
  const source = migrateGameConfig(raw);

  const rawMeta = isRecord(source.meta) ? source.meta : {};
  const fallbackMetaId = fallbackId && isValidGameId(fallbackId) ? fallbackId : base.meta.id;
  const meta: GameMeta = {
    id: isValidGameId(readText(rawMeta.id, fallbackMetaId, 32)) ? readText(rawMeta.id, fallbackMetaId, 32) : fallbackMetaId,
    title: readRequiredText(rawMeta.title, base.meta.title, 16),
    tagline: readText(rawMeta.tagline, base.meta.tagline, 30) || base.meta.tagline,
    overline: readText(rawMeta.overline, base.meta.overline, 40),
    subtitle: readText(rawMeta.subtitle, base.meta.subtitle, 90),
    heroName: readRequiredText(rawMeta.heroName, base.meta.heroName, 14),
    heroRole: readRequiredText(rawMeta.heroRole, base.meta.heroRole, 14),
    victoryTitle: readRequiredText(rawMeta.victoryTitle, base.meta.victoryTitle, 20),
    victorySub: readText(rawMeta.victorySub, base.meta.victorySub, 58),
    defeatTitle: readRequiredText(rawMeta.defeatTitle, base.meta.defeatTitle, 20),
    defeatSub: readText(rawMeta.defeatSub, base.meta.defeatSub, 58),
    intro: readText(rawMeta.intro, base.meta.intro, 420),
    ending: readText(rawMeta.ending, base.meta.ending, 420),
  };

  const rawTheme = isRecord(source.theme) ? source.theme : {};
  const theme: ThemeConfig = {
    accent: readColor(rawTheme.accent, base.theme.accent),
    accentBright: readColor(rawTheme.accentBright, base.theme.accentBright),
    ember: readColor(rawTheme.ember, base.theme.ember),
    emberBright: readColor(rawTheme.emberBright, base.theme.emberBright),
    teal: readColor(rawTheme.teal, base.theme.teal),
    background: readColor(rawTheme.background, base.theme.background),
  };

  const rawPlayer = isRecord(source.player) ? source.player : {};
  const player = { ...base.player } as PlayerTuning;
  const playerRanges: Record<keyof PlayerTuning, [number, number]> = {
    baseAttack: [1, 10000],
    baseHp: [10, 100000],
    baseDefense: [0, 5000],
    baseCrit: [0, 1],
    baseCritDamage: [1, 20],
    attackGrowth: [0, 500],
    hpGrowth: [0, 5000],
    defenseGrowth: [0, 200],
    attackInterval: [0.08, 3],
    moveSpeed: [60, 600],
    qCooldown: [0.5, 60],
    qMult: [0.1, 50],
    qRadius: [60, 600],
    eCooldown: [0.5, 60],
    eMult: [0.1, 50],
    eSpeed: [200, 2000],
    dashCooldown: [0.3, 30],
    dashDuration: [0.05, 1],
    dashSpeed: [200, 3000],
    xpBase: [1, 10000],
    xpExponent: [1, 3],
    levelHealPct: [0, 1],
    waveHealPct: [0, 1],
    bossHealPct: [0, 1],
    comboWindow: [0.1, 5],
    critCap: [0.05, 1],
    attackSpeedCap: [0.5, 10],
    moveSpeedCap: [0.5, 5],
    cooldownCap: [0, 0.9],
    lifestealCap: [0, 1],
    damageReductionCap: [0, 0.95],
  };
  for (const key of Object.keys(player) as Array<keyof PlayerTuning>) {
    const [min, max] = playerRanges[key];
    player[key] = readNumber(rawPlayer[key], base.player[key], min, max);
  }

  const rawScaling = isRecord(source.scaling) ? source.scaling : {};
  const scaling: ScalingConfig = {
    enemyHpPerWave: readNumber(rawScaling.enemyHpPerWave, base.scaling.enemyHpPerWave, 0, 2),
    enemyDamagePerWave: readNumber(rawScaling.enemyDamagePerWave, base.scaling.enemyDamagePerWave, 0, 2),
    enemyXpPerWave: readNumber(rawScaling.enemyXpPerWave, base.scaling.enemyXpPerWave, 0, 2),
    eliteHpMult: readNumber(rawScaling.eliteHpMult, base.scaling.eliteHpMult, 0.5, 50),
    eliteDamageMult: readNumber(rawScaling.eliteDamageMult, base.scaling.eliteDamageMult, 0.5, 50),
    eliteXpMult: readNumber(rawScaling.eliteXpMult, base.scaling.eliteXpMult, 0.5, 50),
    eliteSpeedMult: readNumber(rawScaling.eliteSpeedMult, base.scaling.eliteSpeedMult, 0.2, 5),
    bossHpMult: readNumber(rawScaling.bossHpMult, base.scaling.bossHpMult, 0.2, 20),
    bossDamageMult: readNumber(rawScaling.bossDamageMult, base.scaling.bossDamageMult, 0.2, 20),
  };

  const rawEnemies = isRecord(source.enemies) ? source.enemies : {};
  const enemies = {} as Record<EnemyType, EnemyDef>;
  for (const type of ENEMY_TYPES) {
    const defaults = base.enemies[type];
    const source = isRecord(rawEnemies[type]) ? (rawEnemies[type] as UnknownRecord) : {};
    enemies[type] = {
      name: readRequiredText(source.name, defaults.name, 18),
      hp: readNumber(source.hp, defaults.hp, 1, 10000000),
      damage: readNumber(source.damage, defaults.damage, 0, 100000),
      speed: readNumber(source.speed, defaults.speed, 10, 600),
      radius: readNumber(source.radius, defaults.radius, 6, 120),
      xp: readNumber(source.xp, defaults.xp, 0, 100000),
      scale: readNumber(source.scale, defaults.scale, 0.3, 4),
      color: readColor(source.color, defaults.color),
      lore: readText(source.lore, defaults.lore ?? '', 120),
    };
  }

  const rawBosses = isRecord(source.bosses) ? source.bosses : {};
  const bosses = {} as Record<BossKind, BossDef>;
  for (const kind of BOSS_KINDS) {
    const defaults = base.bosses[kind];
    const source = isRecord(rawBosses[kind]) ? (rawBosses[kind] as UnknownRecord) : {};
    bosses[kind] = {
      name: readRequiredText(source.name, defaults.name, 24),
      title: readRequiredText(source.title, defaults.title, 16),
      hp: readNumber(source.hp, defaults.hp, 10, 100000000),
      radius: readNumber(source.radius, defaults.radius, 20, 160),
      color: readColor(source.color, defaults.color),
      accent: readColor(source.accent, defaults.accent),
      xp: readNumber(source.xp, defaults.xp, 0, 1000000),
      lore: readText(source.lore, defaults.lore, 100),
      entrance: readText(source.entrance, defaults.entrance ?? '', 90),
    };
  }

  const waves = readWaves(source.waves, base.waves);
  const boons = readBoons(source.boons, base.boons);

  const rawLoot = isRecord(source.loot) ? source.loot : {};
  const rawRarities = Array.isArray(rawLoot.rarities) ? rawLoot.rarities : [];
  const rarities: RarityDef[] = base.loot.rarities.map((fallback, index) => {
    const source = isRecord(rawRarities[index]) ? (rawRarities[index] as UnknownRecord) : {};
    return {
      name: readRequiredText(source.name, fallback.name, 8),
      color: readColor(source.color, fallback.color),
      glow: readColor(source.glow, fallback.glow),
      mult: readNumber(source.mult, fallback.mult, 0.1, 20),
      prefix: readText(source.prefix, fallback.prefix, 8),
    };
  });

  const rawSlots = isRecord(rawLoot.slots) ? rawLoot.slots : {};
  const slots = {} as Record<SlotId, SlotDef>;
  for (const slot of SLOT_ORDER) {
    const fallback = base.loot.slots[slot];
    const source = isRecord(rawSlots[slot]) ? (rawSlots[slot] as UnknownRecord) : {};
    const names = Array.isArray(source.names)
      ? source.names
          .filter((name): name is string => typeof name === 'string')
          .map((name) => name.trim())
          .filter((name) => name.length > 0)
          .slice(0, 30)
      : [];
    slots[slot] = {
      label: readRequiredText(source.label, fallback.label, 8),
      glyph: readRequiredText(source.glyph, fallback.glyph, 2),
      color: readColor(source.color, fallback.color),
      names: names.length > 0 ? names : [...fallback.names],
    };
  }

  const loot: LootConfig = {
    bagCap: readInt(rawLoot.bagCap, base.loot.bagCap, 6, 120),
    goldMultiplier: readNumber(rawLoot.goldMultiplier, base.loot.goldMultiplier, 0.1, 20),
    baseGoldMin: readNumber(rawLoot.baseGoldMin, base.loot.baseGoldMin, 0, 1000),
    baseGoldMax: readNumber(rawLoot.baseGoldMax, base.loot.baseGoldMax, 0, 1000),
    goldPerWave: readNumber(rawLoot.goldPerWave, base.loot.goldPerWave, 0, 5),
    eliteGoldMult: readNumber(rawLoot.eliteGoldMult, base.loot.eliteGoldMult, 0.5, 100),
    bruteGoldMult: readNumber(rawLoot.bruteGoldMult, base.loot.bruteGoldMult, 0.5, 50),
    itemDropChance: readNumber(rawLoot.itemDropChance, base.loot.itemDropChance, 0, 1),
    bruteItemChance: readNumber(rawLoot.bruteItemChance, base.loot.bruteItemChance, 0, 1),
    eliteItemChance: readNumber(rawLoot.eliteItemChance, base.loot.eliteItemChance, 0, 1),
    healthDropChance: readNumber(rawLoot.healthDropChance, base.loot.healthDropChance, 0, 1),
    eliteHealthBonus: readNumber(rawLoot.eliteHealthBonus, base.loot.eliteHealthBonus, 0, 1),
    bruteHealthBonus: readNumber(rawLoot.bruteHealthBonus, base.loot.bruteHealthBonus, 0, 1),
    healthHealPct: readNumber(rawLoot.healthHealPct, base.loot.healthHealPct, 0, 1),
    eliteLuck: readNumber(rawLoot.eliteLuck, base.loot.eliteLuck, 0, 500),
    bossLuck: readNumber(rawLoot.bossLuck, base.loot.bossLuck, 0, 500),
    bossItemCount: readInt(rawLoot.bossItemCount, base.loot.bossItemCount, 1, 12),
    rarities,
    slots,
  };
  if (loot.baseGoldMax < loot.baseGoldMin) loot.baseGoldMax = loot.baseGoldMin;

  const rawRules = isRecord(source.rules) ? source.rules : {};
  const rules: ModeRules = {
    mode: isGameplayMode(rawRules.mode) ? rawRules.mode : base.rules.mode,
    combatStyle: isCombatStyle(rawRules.combatStyle) ? rawRules.combatStyle : base.rules.combatStyle,
    obstacleCount: readInt(rawRules.obstacleCount, base.rules.obstacleCount, 0, 8),
    coreHp: readNumber(rawRules.coreHp, base.rules.coreHp, 100, 500000),
    coreRegen: readNumber(rawRules.coreRegen, base.rules.coreRegen, 0, 0.2),
    towerCount: readInt(rawRules.towerCount, base.rules.towerCount, 0, 6),
    towerDamage: readNumber(rawRules.towerDamage, base.rules.towerDamage, 1, 20000),
    towerInterval: readNumber(rawRules.towerInterval, base.rules.towerInterval, 0.15, 5),
    towerRange: readNumber(rawRules.towerRange, base.rules.towerRange, 120, 700),
    towerRadius: readNumber(rawRules.towerRadius, base.rules.towerRadius, 100, 300),
    towerKindMode: isTowerKindMode(rawRules.towerKindMode) ? rawRules.towerKindMode : base.rules.towerKindMode,
    survivalSeconds: readNumber(rawRules.survivalSeconds, base.rules.survivalSeconds, 15, 900),
    survivalInterval: readNumber(rawRules.survivalInterval, base.rules.survivalInterval, 0.25, 5),
    survivalBatch: readInt(rawRules.survivalBatch, base.rules.survivalBatch, 1, 15),
    survivalEnemyCap: readInt(rawRules.survivalEnemyCap, base.rules.survivalEnemyCap, 10, 80),
    survivalSupplyInterval: readNumber(rawRules.survivalSupplyInterval, base.rules.survivalSupplyInterval, 5, 120),
    survivalSupplyPacks: readInt(rawRules.survivalSupplyPacks, base.rules.survivalSupplyPacks, 1, 8),
    survivalSupplyHealPct: readNumber(rawRules.survivalSupplyHealPct, base.rules.survivalSupplyHealPct, 0, 0.5),
    survivalEliteAtPct: readNumber(rawRules.survivalEliteAtPct, base.rules.survivalEliteAtPct, 0.2, 0.8),
    bountyContracts: readInt(rawRules.bountyContracts, base.rules.bountyContracts, 1, 12),
    bountyTargets: readInt(rawRules.bountyTargets, base.rules.bountyTargets, 1, 8),
    bountySeconds: readNumber(rawRules.bountySeconds, base.rules.bountySeconds, 10, 300),
    bountyModifierCount: readInt(rawRules.bountyModifierCount, base.rules.bountyModifierCount, 1, 4),
    bountyModifierStrength: readNumber(rawRules.bountyModifierStrength, base.rules.bountyModifierStrength, 0, 2),
    bossRushHealPct: readNumber(rawRules.bossRushHealPct, base.rules.bossRushHealPct, 0, 1),
    killStreakStep: readInt(rawRules.killStreakStep, base.rules.killStreakStep, 5, 100),
    killStreakReward: readNumber(rawRules.killStreakReward, base.rules.killStreakReward, 0, 200),
    killStreakEnabled: readBool(rawRules.killStreakEnabled, base.rules.killStreakEnabled),
    towerKindsEnabled: readBool(rawRules.towerKindsEnabled, base.rules.towerKindsEnabled),
    coreRepairEnabled: readBool(rawRules.coreRepairEnabled, base.rules.coreRepairEnabled),
    survivalSupplyEnabled: readBool(rawRules.survivalSupplyEnabled, base.rules.survivalSupplyEnabled),
    survivalEliteSurgeEnabled: readBool(rawRules.survivalEliteSurgeEnabled, base.rules.survivalEliteSurgeEnabled),
    survivalBarrageEnabled: readBool(rawRules.survivalBarrageEnabled, base.rules.survivalBarrageEnabled),
    bountyModifierEnabled: readBool(rawRules.bountyModifierEnabled, base.rules.bountyModifierEnabled),
    bountyLootEnabled: readBool(rawRules.bountyLootEnabled, base.rules.bountyLootEnabled),
    bossRushBlessingEnabled: readBool(rawRules.bossRushBlessingEnabled, base.rules.bossRushBlessingEnabled),
    altarEnabled: readBool(rawRules.altarEnabled, base.rules.altarEnabled),
    altarInterval: readInt(rawRules.altarInterval, base.rules.altarInterval, 2, 10),
    eliteAffixEnabled: readBool(rawRules.eliteAffixEnabled, base.rules.eliteAffixEnabled),
    legendaryAffixEnabled: readBool(rawRules.legendaryAffixEnabled, base.rules.legendaryAffixEnabled),
    waveEventsEnabled: readBool(rawRules.waveEventsEnabled, base.rules.waveEventsEnabled),
    escortDuration: readNumber(rawRules.escortDuration, base.rules.escortDuration, 15, 600),
    escortFlameHp: readNumber(rawRules.escortFlameHp, base.rules.escortFlameHp, 50, 200000),
    escortSpawnInterval: readNumber(rawRules.escortSpawnInterval, base.rules.escortSpawnInterval, 0.25, 5),
    escortSpawnBatch: readInt(rawRules.escortSpawnBatch, base.rules.escortSpawnBatch, 1, 15),
    captureZones: readInt(rawRules.captureZones, base.rules.captureZones, 1, 4),
    captureSeconds: readNumber(rawRules.captureSeconds, base.rules.captureSeconds, 2, 120),
    captureRadius: readNumber(rawRules.captureRadius, base.rules.captureRadius, 70, 260),
    captureTimeLimit: readNumber(rawRules.captureTimeLimit, base.rules.captureTimeLimit, 10, 600),
    captureSpawnInterval: readNumber(rawRules.captureSpawnInterval, base.rules.captureSpawnInterval, 0.25, 5),
    gateChoices: readInt(rawRules.gateChoices, base.rules.gateChoices, 2, 4),
    gateCurseEnabled: readBool(rawRules.gateCurseEnabled, base.rules.gateCurseEnabled),
    challengeSeconds: readNumber(rawRules.challengeSeconds, base.rules.challengeSeconds, 30, 1800),
    challengeModifierIds: readChallengeModifiers(rawRules.challengeModifierIds, base.rules.challengeModifierIds),
    endlessExtraPerCycle: readInt(rawRules.endlessExtraPerCycle, base.rules.endlessExtraPerCycle, 0, 10),
    endlessElitePerCycle: readInt(rawRules.endlessElitePerCycle, base.rules.endlessElitePerCycle, 0, 3),
    endlessBossEnabled: readBool(rawRules.endlessBossEnabled, base.rules.endlessBossEnabled),
  };

  return { version: CURRENT_GAME_VERSION, meta, theme, player, scaling, enemies, bosses, waves, boons, loot, rules };
}

// 解析并校验导入的 JSON 文本，返回编辑可用的完整配置或错误提示。
export function parseGameConfig(text: string): { ok: true; config: GameConfig } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'JSON 解析失败，请检查括号、引号与逗号是否完整。' };
  }
  if (!isRecord(parsed) || (!('meta' in parsed) && !('waves' in parsed) && !('enemies' in parsed))) {
    return { ok: false, error: '内容不是有效的游戏配置：缺少 meta、waves 或 enemies 字段。' };
  }
  return { ok: true, config: normalizeGameConfig(parsed) };
}

// 将配置序列化为便于备份与导入的格式化 JSON。
export function stringifyGameConfig(config: GameConfig): string {
  return JSON.stringify(config, null, 2);
}

// 导出默认模板配置，供编辑器重置与说明使用。
export function getBaseGameConfig(): GameConfig {
  return createDefaultGameConfig();
}

// 恩赐组合预设：编辑器内容库可一键把整套恩赐补充进当前作品的恩赐池。
export interface BoonPack {
  id: string;
  name: string;
  glyph: string;
  description: string;
  boonIds: string[];
}

export const BOON_PACKS: BoonPack[] = [
  {
    id: 'fury-edge',
    name: '怒锋战意',
    glyph: '锋',
    description: '暴击、攻速与处决向的爆发输出组合。',
    boonIds: ['rage', 'edge', 'lethal', 'swift', 'slayer', 'execute', 'harvest'],
  },
  {
    id: 'iron-bulwark',
    name: '不灭壁垒',
    glyph: '垒',
    description: '堆叠生命、减伤与吸血，站着把敌潮磨平。',
    boonIds: ['titan', 'colossus', 'bulwark', 'leech', 'harvest', 'fleet'],
  },
  {
    id: 'arcane-flow',
    name: '奥术洪流',
    glyph: '奥',
    description: '技能伤害与冷却缩减为核心，兼顾续航。',
    boonIds: ['arcane', 'sands', 'scholar', 'leech', 'rage', 'execute'],
  },
  {
    id: 'tower-heart',
    name: '守护塔心',
    glyph: '塔',
    description: '围绕防御塔与核心生存构筑的守护组合。',
    boonIds: ['core', 'titan', 'bulwark', 'harvest', 'greed', 'scholar'],
  },
];

// 把指定恩赐包中尚未存在的恩赐补充进配置，返回新增数量。
export function applyBoonPackToConfig(config: GameConfig, packId: string): number {
  const pack = BOON_PACKS.find((item) => item.id === packId);
  if (!pack) return 0;
  let added = 0;
  const existing = new Set(config.boons.map((boon) => boon.id));
  for (const boonId of pack.boonIds) {
    if (existing.has(boonId)) continue;
    const source = DEFAULT_BOONS.find((boon) => boon.id === boonId);
    if (!source) continue;
    config.boons.push(cloneConfig(source));
    existing.add(boonId);
    added += 1;
  }
  return added;
}

// 随机返回一个恩赐包编号，供内容库“随机组合”按钮使用。
export function randomBoonPackId(seed = Math.random()): string {
  const index = Math.floor(seed * BOON_PACKS.length) % BOON_PACKS.length;
  return BOON_PACKS[Math.max(0, index)].id;
}
