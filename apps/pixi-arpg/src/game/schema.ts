import type {
  BoonDef,
  BoonEffect,
  BossDef,
  BossKind,
  BossPhaseDef,
  DeckBossDef,
  DeckCardDef,
  DeckCardRarity,
  DeckCardTarget,
  DeckCardType,
  DeckContent,
  DeckEnemyDef,
  DeckIntent,
  DeckIntentKind,
  DeckStartingEntry,
  EnemyBehavior,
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
import type { DeckCardValues } from './types.ts';
import { SLOT_ORDER } from './config.ts';
import { DEFAULT_MODE_RULES, isCombatStyle, isGameplayMode, isTowerKindMode } from './modes.ts';
import { isWaveEventId } from './events.ts';
import { DEFAULT_ENDING, DEFAULT_INTRO } from './story.ts';
import { isDailyModifierId, type DailyModifierId } from './daily.ts';
import { CHALLENGE_MODIFIER_LIMIT } from './challenge.ts';
import { cloneRuleGroups } from './rule-groups.ts';
import { describeRuleBoon, isRuleBoonKey, normalizeRuleGroups } from './rule-meta.ts';
import { DEFAULT_DECK_CONTENT } from './deck-content.ts';

export const CURRENT_GAME_VERSION = 6;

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
  challengeBest: null,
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
  'runner',
  'shieldbearer',
  'sapper',
  'scavenger',
  'hound',
  'gunner',
  'chipImp',
  'cardShark',
  'swarmling',
  'leaper',
  'lampkiller',
  'bannerman',
  'hexpriest',
  'spireCultist',
  'mawBeast',
  'knifeThrower',
];
export const BOSS_KINDS: BossKind[] = [
  'golem', 'warden', 'matriarch', 'overlord', 'mirage', 'arbiter',
  'eliteking', 'houndmaster', 'dealerking', 'archivist', 'bellkeeper', 'spirelord', 'ramking',
];
/** 受支持的怪物行为钩子白名单，归一化时非法值回退默认行为。 */
export const ENEMY_BEHAVIORS: EnemyBehavior[] = [
  'default', 'runner', 'sapper', 'scavenger', 'hound', 'gunner', 'dice', 'swarm', 'leaper', 'lampkiller', 'bannerman', 'hexpriest',
];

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
  runner: '高速疾行 · 低血快攻，克制慢速单体',
  shieldbearer: '持盾推进 · 出生自带 40% 最大生命护盾',
  sapper: '爆破工 · 靠近防御塔自爆并扣除塔 40% 最大生命',
  scavenger: '拾荒鼠 · 偷走地上未拾取的掉落并逃向边缘',
  hound: '猎犬 · 高速追踪主角，读条时打断',
  gunner: '枪手 · 远程点射压制（射程 360，间隔 1.4 秒）',
  chipImp: '骰子小鬼 · 每 2.5 秒掷骰 1–6 点触发随机效果',
  cardShark: '牌桌恶棍 · 远程飞牌，击杀额外掉落 12 金币',
  swarmling: '虫群幼体 · 成群结队，单体脆弱',
  leaper: '跃击者 · 每 3 秒跃击突进 120 像素',
  lampkiller: '熄灯者 · 远程攻击灵火，主角靠近后后跃逃离',
  bannerman: '持旗手 · 进入据点后使占领进度每秒反向推进',
  hexpriest: '咒术祭司 · 远程叠加咒痕，每层受伤 +2%',
  spireCultist: '牌组敌人 · 意图循环：仪式 → 攻击 6 → 攻击 6',
  mawBeast: '牌组敌人 · 意图循环：攻击 11 / 格挡 6 交替',
  knifeThrower: '牌组敌人 · 意图循环：攻击 7×2 / 弃 1 张随机手牌',
};

export const BOSS_BEHAVIOR_LABELS: Record<BossKind, string> = {
  golem: '巨像型 · 震击、陨火、冲锋与召唤',
  warden: '巨像型 · 冰霜震击、陨冰、冲锋与召唤',
  matriarch: '主母型 · 环形弹幕、新星、螺旋与瞬移',
  overlord: '主母型 · 强化弹幕、连续新星、螺旋与瞬移',
  mirage: '主母型 · 环形弹幕、新星、螺旋、瞬移与镜影分身',
  arbiter: '巨像型 · 震击、陨火、冲锋与机关轰击',
  eliteking: '精英之王 · 基础固定 3 词缀，随精英狂欢子开关增减，近战重击与周期冰环预警',
  houndmaster: '猎场主 · 召唤猎犬、飞扑与咆哮打断读条',
  dealerking: '庄家 · 洗牌飞牌、加注偷金币与爆牌预警',
  archivist: '牌组首领 · 塞灼伤、知识碾压与墨迹虚弱',
  bellkeeper: '牌组首领 · 全体钟鸣、守时格挡与敲钟',
  spirelord: '牌组首领 · 蓄能、重击与尖塔崩塌',
  ramking: '破城之王 · 攻城锤、冲撞与号令召唤爆破工',
};

export const BOSS_DEFAULT_RADIUS: Record<BossKind, number> = {
  golem: 60,
  warden: 56,
  matriarch: 52,
  overlord: 60,
  mirage: 52,
  arbiter: 54,
  eliteking: 58,
  houndmaster: 50,
  dealerking: 48,
  archivist: 46,
  bellkeeper: 48,
  spirelord: 54,
  ramking: 58,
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
  runner: 15,
  shieldbearer: 22,
  sapper: 16,
  scavenger: 14,
  hound: 16,
  gunner: 18,
  chipImp: 15,
  cardShark: 19,
  swarmling: 12,
  leaper: 20,
  lampkiller: 16,
  bannerman: 19,
  hexpriest: 18,
  spireCultist: 17,
  mawBeast: 22,
  knifeThrower: 16,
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

// 根据恩赐效果匹配编辑器预设编号；规则类恩赐以 `rule:键` 作为虚拟预设编号。
export function effectPresetId(effect: BoonEffect): string {
  if (effect.kind === 'special') return effect.key;
  if (effect.kind === 'rule') return `rule:${effect.key}`;
  return `${effect.key}:${effect.mode}`;
}

// 根据恩赐效果生成默认中文说明；规则类恩赐复用规则键文案模板。
export function defaultEffectText(effect: BoonEffect): string {
  if (effect.kind === 'rule') return describeRuleBoon(effect.key, effect.value);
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
  {
    id: 'berserk',
    name: '狂潮',
    glyph: '潮',
    color: 0xff8a5c,
    desc: '攻击力 +8%，攻击速度 +6%',
    flavor: '越是濒临绝境，刀锋越是不肯停下。',
    maxStacks: 4,
    effect: { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.08 },
    extraEffects: [{ kind: 'stat', key: 'attackSpeed', mode: 'add', value: 0.06 }],
  },
  {
    id: 'renewal',
    name: '回春',
    glyph: '春',
    color: 0x7df29a,
    desc: '生命上限 +30，击杀敌人回复 0.4% 最大生命',
    flavor: '每一次收割，都让余烬重新长出嫩芽。',
    maxStacks: 4,
    effect: { kind: 'stat', key: 'maxHp', mode: 'add', value: 30 },
    extraEffects: [{ kind: 'special', key: 'healOnKill', value: 0.004 }],
  },
  {
    id: 'keen',
    name: '锐眼',
    glyph: '眼',
    color: 0xffd166,
    desc: '暴击率 +5%，暴击伤害 +12%',
    flavor: '甲胄的接缝，在它眼中比裂隙更醒目。',
    maxStacks: 4,
    effect: { kind: 'stat', key: 'crit', mode: 'add', value: 0.05 },
    extraEffects: [{ kind: 'stat', key: 'critDamage', mode: 'add', value: 0.12 }],
  },
  {
    id: 'tribute',
    name: '战利品',
    glyph: '利',
    color: 0xe8c35a,
    desc: '金币获取 +10%，经验获取 +10%',
    flavor: '活着带走的每一枚硬币，都是下一场战斗的底气。',
    maxStacks: 4,
    effect: { kind: 'special', key: 'goldGain', value: 0.1 },
    extraEffects: [{ kind: 'special', key: 'xpGain', value: 0.1 }],
  },
  {
    id: 'warden',
    name: '守望者',
    glyph: '守',
    color: 0x78c6ff,
    desc: '受到的伤害降低 3%，生命上限 +6%',
    flavor: '不退半步，身后的余烬才有明天。',
    maxStacks: 4,
    effect: { kind: 'special', key: 'damageReduction', value: 0.03 },
    extraEffects: [{ kind: 'stat', key: 'maxHp', mode: 'multiply', value: 0.06 }],
  },
  {
    id: 'overload',
    name: '过载',
    glyph: '载',
    color: 0x8fa8ff,
    desc: '技能伤害 +12%，冷却缩减 +4%',
    flavor: '让裂隙的回响在血脉里多停留一瞬。',
    maxStacks: 4,
    effect: { kind: 'stat', key: 'skillPower', mode: 'add', value: 0.12 },
    extraEffects: [{ kind: 'stat', key: 'cooldown', mode: 'add', value: 0.04 }],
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
  runner: {
    name: '疾行蛛',
    hp: 26,
    damage: 6,
    speed: 175,
    radius: 15,
    xp: 12,
    scale: 0.95,
    color: 0x8fd16b,
    lore: '八条细腿在石板上敲出急雨般的声响，它赌的是你的塔来不及转身。',
    behavior: 'runner',
  },
  shieldbearer: {
    name: '持盾卫',
    hp: 90,
    damage: 12,
    speed: 70,
    radius: 22,
    xp: 22,
    scale: 1,
    color: 0x9aa7b8,
    lore: '举着一面比人还高的旧盾，盾面上的裂纹越多，它走得越慢。',
    shieldPct: 0.4,
  },
  sapper: {
    name: '爆破工',
    hp: 45,
    damage: 0,
    speed: 120,
    radius: 16,
    xp: 16,
    scale: 0.95,
    color: 0xff8a3d,
    lore: '背上捆着一整箱炸药的火药鬼，眼里只有城墙上的防御塔。',
    behavior: 'sapper',
  },
  scavenger: {
    name: '拾荒鼠',
    hp: 35,
    damage: 0,
    speed: 150,
    radius: 14,
    xp: 12,
    scale: 0.9,
    color: 0xc9a86a,
    lore: '它们不攻击任何人，只捡走地上没人要的东西——包括你刚打倒敌人的战利品。',
    behavior: 'scavenger',
  },
  hound: {
    name: '猎犬',
    hp: 55,
    damage: 9,
    speed: 165,
    radius: 16,
    xp: 16,
    scale: 0.95,
    color: 0xb5651d,
    lore: '闻着活人的气味追来，只要你在搜刮读条，它就一定咬得中。',
    behavior: 'hound',
  },
  gunner: {
    name: '枪手',
    hp: 70,
    damage: 8,
    speed: 80,
    radius: 18,
    xp: 20,
    scale: 1,
    color: 0xd4a373,
    lore: '架起长枪就不肯再挪步的雇佣兵，枪口始终对着最显眼的目标。',
    attackRange: 360,
    attackInterval: 1.4,
    behavior: 'gunner',
  },
  chipImp: {
    name: '骰子小鬼',
    hp: 42,
    damage: 6,
    speed: 100,
    radius: 15,
    xp: 16,
    scale: 0.95,
    color: 0xffcf5c,
    lore: '每 2.5 秒掷一次骰子：它自己也不知道这次会伤你、偷你，还是把自己炸飞。',
    behavior: 'dice',
  },
  cardShark: {
    name: '牌桌恶棍',
    hp: 80,
    damage: 9,
    speed: 90,
    radius: 19,
    xp: 22,
    scale: 1,
    color: 0xd68cff,
    lore: '袖口里永远藏着几张灌了铅的纸牌，被打倒时还会从怀里掉出一袋筹码。',
    attackRange: 320,
    attackInterval: 1.5,
  },
  swarmling: {
    name: '虫群幼体',
    hp: 18,
    damage: 5,
    speed: 155,
    radius: 12,
    xp: 6,
    scale: 0.8,
    color: 0x9be37a,
    lore: '单独一只连刀都不用拔，可它们从来不会单独出现。',
    behavior: 'swarm',
  },
  leaper: {
    name: '跃击者',
    hp: 58,
    damage: 10,
    speed: 110,
    radius: 20,
    xp: 20,
    scale: 1,
    color: 0x6fe0a8,
    lore: '蹲下、蓄力、跃起——每三秒一次，它总能越过你算好的距离。',
    behavior: 'leaper',
  },
  lampkiller: {
    name: '熄灯者',
    hp: 48,
    damage: 10,
    speed: 95,
    radius: 16,
    xp: 18,
    scale: 0.95,
    color: 0x8fb8ff,
    lore: '对活人不感兴趣，只朝灵火吹出灯焰；谁靠近它，它就往后跳开。',
    attackRange: 260,
    attackInterval: 2,
    behavior: 'lampkiller',
  },
  bannerman: {
    name: '持旗手',
    hp: 75,
    damage: 8,
    speed: 85,
    radius: 19,
    xp: 20,
    scale: 1,
    color: 0xe8c35a,
    lore: '只要那面旗插进据点，你辛苦读满的占领进度就会一点点退回去。',
    behavior: 'bannerman',
  },
  hexpriest: {
    name: '咒术祭司',
    hp: 60,
    damage: 7,
    speed: 75,
    radius: 18,
    xp: 22,
    scale: 1,
    color: 0xb45cff,
    lore: '站在远处念诵咒文，每一道咒痕都让你多受一分伤，直到本波清空才会消散。',
    attackRange: 300,
    attackInterval: 1.6,
    behavior: 'hexpriest',
  },
  spireCultist: {
    name: '尖塔信徒',
    hp: 28,
    damage: 6,
    speed: 90,
    radius: 17,
    xp: 14,
    scale: 1,
    color: 0xc58bff,
    lore: '先在原地举行仪式，然后一遍遍挥出同样力道的拳头——回合制战斗中的基础敌人。',
  },
  mawBeast: {
    name: '巨口兽',
    hp: 42,
    damage: 11,
    speed: 70,
    radius: 22,
    xp: 16,
    scale: 1,
    color: 0xd9735c,
    lore: '一张嘴张合之间，不是咬人就是护住自己；在牌组战斗中两种意图交替出现。',
  },
  knifeThrower: {
    name: '投刃贼',
    hp: 30,
    damage: 7,
    speed: 110,
    radius: 16,
    xp: 14,
    scale: 0.95,
    color: 0x8fd16b,
    lore: '两把飞刀之后总爱顺手摸走你一张手牌，牌组战斗里最恼人的小偷。',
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
  eliteking: {
    name: '精英之王',
    title: '狂欢之主',
    hp: 9600,
    radius: 58,
    color: 0x3a1f2a,
    accent: 0xff5c7a,
    xp: 500,
    lore: '它把每一头被词缀淬炼过的精英都视作自己的臣民，而王座下堆满了挑战者的徽记。',
    entrance: '“来吧，让我看看你能撑过几道词缀。”',
    phases: [
      { atPct: 0.5, speedMul: 1.08, hasteMul: 1.12, extraMoves: ['frostRing'], label: '王座震怒' },
    ],
    moves: ['重击', '冰环预警'],
  },
  houndmaster: {
    name: '猎场主 · 犬王',
    title: '废墟猎场主',
    hp: 2600,
    radius: 50,
    color: 0x3d2f1f,
    accent: 0xe8c35a,
    xp: 260,
    lore: '他从不亲自搜刮，只把猎犬放进废墟，然后等着听谁的脚步先乱。',
    entrance: '“别急着跑——我的狗已经记住你的味道了。”',
    phases: [
      { atPct: 0.5, hasteMul: 1.15, extraMoves: ['summonHounds'], label: '放犬' },
    ],
    moves: ['召唤猎犬', '飞扑', '咆哮'],
  },
  dealerking: {
    name: '庄家 · 无面荷官',
    title: '命运赌坊庄家',
    hp: 2400,
    radius: 48,
    color: 0x123328,
    accent: 0xffcf5c,
    xp: 240,
    lore: '没人见过他的脸，只知道他洗牌的时候，桌上的筹码会自己少掉一摞。',
    entrance: '“下注吧。反正你赢走的，迟早会再还回来。”',
    phases: [
      { atPct: 0.5, hasteMul: 1.1, extraMoves: ['raiseAgain'], label: '庄家加注' },
    ],
    moves: ['洗牌飞牌', '加注', '爆牌'],
  },
  archivist: {
    name: '典藏长 · 伊瑟琳',
    title: '禁区典藏长',
    hp: 180,
    radius: 46,
    color: 0x2a2140,
    accent: 0xc58bff,
    xp: 140,
    lore: '她把禁书一页页翻给闯入者看，页边的墨迹会在你身上留下灼烧与伤口。',
    entrance: '“第 404 号藏品：一位不该读到这里的读者。”',
    phases: [
      { atPct: 0.5, extraMoves: ['forbiddenBook'], label: '禁书解封' },
    ],
    moves: ['翻阅', '知识碾压', '墨迹'],
  },
  bellkeeper: {
    name: '钟楼夫人 · 薇拉',
    title: '钟楼守望者',
    hp: 280,
    radius: 48,
    color: 0x22293f,
    accent: 0x8fdcff,
    xp: 180,
    lore: '钟声每响一次，她就多一分力气；钟楼里的时间从来不为攀登者停留。',
    entrance: '“钟声还没停，你就不算迟到。”',
    phases: [
      { atPct: 0.5, extraMoves: ['growStrength'], label: '守时崩坏' },
    ],
    moves: ['钟鸣', '守时', '敲钟'],
  },
  spirelord: {
    name: '尖塔之主 · 奥瑞恩',
    title: '尖塔之主',
    hp: 420,
    radius: 54,
    color: 0x2d1f45,
    accent: 0xff7a5c,
    xp: 300,
    lore: '他在塔顶蓄了太久的力，直到整座尖塔都开始随他的呼吸摇晃。',
    entrance: '“塔顶只有一个人能站着——你猜是谁？”',
    phases: [
      { atPct: 0.5, hasteMul: 1.2, extraMoves: ['collapseFaster'], label: '塔崩' },
    ],
    moves: ['蓄能', '重击', '尖塔崩塌'],
  },
  ramking: {
    name: '破城之王 · 格罗姆',
    title: '破城之王',
    hp: 3600,
    radius: 58,
    color: 0x3a2c22,
    accent: 0xff8a3d,
    xp: 320,
    lore: '他扛着一柄比塔楼还粗的攻城锤，走过的城墙没有一处需要第二下。',
    entrance: '“城墙挡不住我，几座小塔更不行。”',
    phases: [
      { atPct: 0.5, speedMul: 1.05, hasteMul: 1.1, extraMoves: ['splashHammer'], label: '锤震' },
    ],
    moves: ['攻城锤', '冲撞', '号令'],
  },
};

/** 默认怪物库（全部 25 种）：归一化新怪、编辑器怪物库与模板 `ensureEnemy` 共用。 */
export const DEFAULT_ENEMY_LIBRARY: Record<EnemyType, EnemyDef> = DEFAULT_ENEMIES;
/** 默认首领库（全部 13 位）：归一化新首领与模板 `ensureBoss` 共用。 */
export const DEFAULT_BOSS_LIBRARY: Record<BossKind, BossDef> = DEFAULT_BOSSES;
/** 默认牌组内容（24 卡 / 起始 10 张 / 5 敌 / 3 王），供归一化、迁移与模板共用。 */
export const DEFAULT_DECK: DeckContent = DEFAULT_DECK_CONTENT;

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
    templateId: '',
    templateVersion: 1,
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
  deck: DEFAULT_DECK_CONTENT,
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
  let text = value.trim().slice(0, maxLength);
  // 截断点落在代理对中间时丢掉末尾孤立的高位代理（以及开头孤立低位代理），避免产出无法编码的残缺 emoji。
  if (text.length > 0) {
    const lastCode = text.charCodeAt(text.length - 1);
    if (lastCode >= 0xd800 && lastCode <= 0xdbff) text = text.slice(0, -1);
    const firstCode = text.charCodeAt(0);
    if (firstCode >= 0xdc00 && firstCode <= 0xdfff) text = text.slice(1);
  }
  return text;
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

// 尝试把任意输入解析为合法恩赐效果；无法识别时返回 null（不生成兜底对象）。
function tryReadBoonEffect(value: unknown): BoonEffect | null {
  if (!isRecord(value)) return null;
  const kind = value.kind;
  const key = value.key;
  if (kind === 'stat') {
    const validKeys: StatKey[] = [
      'attack', 'maxHp', 'defense', 'crit', 'critDamage', 'attackSpeed', 'moveSpeed',
      'skillPower', 'cooldown', 'lifesteal', 'bossDamage',
    ];
    const mode = value.mode === 'multiply' ? 'multiply' : 'add';
    if (validKeys.includes(key as StatKey)) {
      const raw = readNumber(value.value, 0.05, 0, 1e6);
      const max = key === 'maxHp' || key === 'attack' || key === 'defense' ? 1e5 : 5;
      return { kind: 'stat', key: key as StatKey, mode, value: Math.max(0.0001, Math.min(max, raw)) };
    }
    return null;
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
    return null;
  }
  if (kind === 'rule') {
    if (isRuleBoonKey(key)) {
      // 规则类恩赐允许负值（如「弹幕受伤 −15%」「重建费用 −40%」），下界放宽到 −1000。
      const raw = readNumber(value.value, 0.05, -1000, 1000);
      return { kind: 'rule', key, value: raw };
    }
    return null;
  }
  return null;
}

// 归一化恩赐效果，结构必须匹配插件支持的属性、特殊或规则类效果。
function readBoonEffect(value: unknown, fallback: BoonEffect): BoonEffect {
  return tryReadBoonEffect(value) ?? cloneConfig(fallback);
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
  // 未知编号的恩赐使用中性默认字段，避免数组位置变化时静默继承其他默认恩赐的效果与文案。
  const neutralEffect: BoonEffect = { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.0001 };
  value.slice(0, 40).forEach((rawBoon, index) => {
    if (!isRecord(rawBoon)) return;
    let id = readText(rawBoon.id, '', 40).toLowerCase().replace(/[^a-z0-9_-]/g, '-');
    if (!id) id = `boon-${index + 1}`;
    let uniqueId = id;
    let suffix = 2;
    while (seen.has(uniqueId)) {
      uniqueId = `${id}-${suffix}`;
      suffix += 1;
    }
    seen.add(uniqueId);
    // 仅在编号命中默认恩赐时补齐缺省效果，新编号使用中性占位效果而不是按下标取默认项。
    const matched = defaultBoons.find((boon) => boon.id === id);
    const fallback = matched ?? {
      name: '新恩赐',
      glyph: '恩',
      color: 0xd9a441,
      desc: '新恩赐效果',
      flavor: '',
      maxStacks: 1,
      effect: neutralEffect,
    };
    const parsedEffect = tryReadBoonEffect(rawBoon.effect);
    const effect = parsedEffect ?? cloneConfig(fallback.effect);
    const desc = readText(rawBoon.desc, '', 160) || (matched || parsedEffect ? defaultEffectText(effect) : fallback.desc);
    const glyph = readRequiredText(rawBoon.glyph, fallback.glyph, 2);
    const boon: BoonDef = {
      id: uniqueId,
      name: readRequiredText(rawBoon.name, fallback.name, 16),
      glyph,
      color: readColor(rawBoon.color, fallback.color),
      desc,
      flavor: readText(rawBoon.flavor, fallback.flavor, 120),
      maxStacks: readInt(rawBoon.maxStacks, fallback.maxStacks, 1, 20),
      effect,
    };
    // 模板专属标记：仅 true 时保留，缺省省略以保持旧配置序列化结果不变。
    if (rawBoon.exclusive === true) boon.exclusive = true;
    // 圣遗物标记：仅 true 时保留，供界面按圣遗物外观展示。
    if (rawBoon.relic === true) boon.relic = true;
    // 共鸣恩赐前置：必须为两个非空编号。
    if (Array.isArray(rawBoon.requires)) {
      const pair = rawBoon.requires
        .slice(0, 2)
        .map((item) => (typeof item === 'string' ? item.trim().slice(0, 40) : ''));
      if (pair.length === 2 && pair[0] && pair[1]) boon.requires = [pair[0], pair[1]];
    }
    // 附加效果：逐项解析，无法识别的项直接丢弃。
    if (Array.isArray(rawBoon.extraEffects)) {
      const extra = rawBoon.extraEffects
        .slice(0, 6)
        .map((item) => tryReadBoonEffect(item))
        .filter((item): item is BoonEffect => item !== null);
      if (extra.length > 0) boon.extraEffects = extra;
    }
    boons.push(boon);
  });
  return boons.length > 0 ? boons : cloneConfig(defaultBoons);
}

/**
 * 配置迁移步骤：每个条目只负责单一版本号的升级，`runMigrations` 按版本号链式执行。
 * （v1 → v2：特色开关；v2 → v3：流派与障碍物；v3 → v4：祭坛/词缀/事件/波次参数；v4 → v5：挑战与无尽参数；v5 → v6：规则组/模板标记/牌组内容）
 */
export interface ConfigMigration {
  from: number;
  to: number;
  migrate(raw: UnknownRecord): UnknownRecord;
}

// v1 → v2：补齐特色开关与玩法参数。
function migrateV1ToV2(raw: UnknownRecord): UnknownRecord {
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
  return { ...raw, version: 2, rules: rawRules };
}

// v2 → v3：补齐流派与障碍物数量。
function migrateV2ToV3(raw: UnknownRecord): UnknownRecord {
  const rawRules = isRecord(raw.rules) ? { ...raw.rules } : {};
  if (rawRules.combatStyle === undefined) rawRules.combatStyle = DEFAULT_MODE_RULES.combatStyle;
  if (rawRules.obstacleCount === undefined) rawRules.obstacleCount = DEFAULT_MODE_RULES.obstacleCount;
  return { ...raw, version: 3, rules: rawRules };
}

// v3 → v4：补齐余烬祭坛、精英/传奇词缀、波次事件、护送/占点/命运之门参数与故事文案。
function migrateV3ToV4(raw: UnknownRecord): UnknownRecord {
  const rawRules = isRecord(raw.rules) ? { ...raw.rules } : {};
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
  const rawMeta = isRecord(raw.meta) ? { ...raw.meta } : {};
  if (rawMeta.intro === undefined) rawMeta.intro = DEFAULT_INTRO;
  if (rawMeta.ending === undefined) rawMeta.ending = DEFAULT_ENDING;
  return { ...raw, version: 4, rules: rawRules, meta: rawMeta };
}

// v4 → v5：补齐挑战模式限时/词缀与无尽模式轮次强化参数。
function migrateV4ToV5(raw: UnknownRecord): UnknownRecord {
  const rawRules = isRecord(raw.rules) ? { ...raw.rules } : {};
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
  return { ...raw, version: 5, rules: rawRules };
}

// v5 → v6：补齐 18 个规则组默认值（全部 enabled=false）、模板标记与牌组内容，不改动旧字段。
// 守护核心玩法的旧作品升级时默认启用自由建塔（lane 路径），避免旧存档落入中心环绕炮塔的退化体验。
function migrateV5ToV6(raw: UnknownRecord): UnknownRecord {
  const rawRules = isRecord(raw.rules) ? { ...raw.rules } : {};
  const hadTowerGroup = rawRules.tower !== undefined;
  const groups = cloneRuleGroups() as unknown as Record<string, unknown>;
  for (const [group, value] of Object.entries(groups)) {
    if (rawRules[group] === undefined) rawRules[group] = value;
  }
  if (rawRules.mode === 'defense' && !hadTowerGroup) {
    const tower = groups.tower as Record<string, unknown>;
    tower.enabled = true;
  }
  const rawMeta = isRecord(raw.meta) ? { ...raw.meta } : {};
  if (rawMeta.templateId === undefined) rawMeta.templateId = '';
  if (rawMeta.templateVersion === undefined) rawMeta.templateVersion = 1;
  const deck = raw.deck === undefined ? cloneConfig(DEFAULT_DECK_CONTENT) : raw.deck;
  return { ...raw, version: 6, rules: rawRules, meta: rawMeta, deck };
}

/** 全部版本迁移步骤（按 from/to 链接，供 `runMigrations` 与测试遍历）。 */
export const MIGRATIONS: ConfigMigration[] = [
  { from: 1, to: 2, migrate: migrateV1ToV2 },
  { from: 2, to: 3, migrate: migrateV2ToV3 },
  { from: 3, to: 4, migrate: migrateV3ToV4 },
  { from: 4, to: 5, migrate: migrateV4ToV5 },
  { from: 5, to: 6, migrate: migrateV5ToV6 },
];

/** 迁移结果：`quarantined` 为 true 表示版本高于当前支持版本，应隔离而不再载入。 */
export interface MigrationResult {
  config: UnknownRecord;
  fromVersion: number;
  quarantined: boolean;
}

/** 将任意版本配置逐级迁移到当前版本；高于当前版本时标记隔离并原样返回。 */
export function runMigrations(raw: UnknownRecord): MigrationResult {
  const rawVersion = typeof raw.version === 'number' && Number.isFinite(raw.version) ? Math.floor(raw.version) : 1;
  if (rawVersion > CURRENT_GAME_VERSION) return { config: raw, fromVersion: rawVersion, quarantined: true };
  let current: UnknownRecord = raw;
  let version = Math.max(1, rawVersion);
  for (const migration of MIGRATIONS) {
    if (version === migration.from) {
      current = migration.migrate(current);
      version = migration.to;
    }
  }
  if (current.version !== CURRENT_GAME_VERSION) current = { ...current, version: CURRENT_GAME_VERSION };
  return { config: current, fromVersion: rawVersion, quarantined: false };
}

// 兼容旧调用：返回迁移后的原始配置对象。
function migrateGameConfig(raw: UnknownRecord): UnknownRecord {
  return runMigrations(raw).config;
}

const DECK_CARD_TYPES: DeckCardType[] = ['attack', 'skill', 'power', 'status', 'curse'];
const DECK_CARD_TARGETS: DeckCardTarget[] = ['enemy', 'all', 'self', 'none'];
const DECK_INTENT_KINDS: DeckIntentKind[] = ['attack', 'attackMulti', 'block', 'buff', 'debuff', 'addStatus', 'charge', 'unknown'];
const DECK_VALUE_KEYS = ['damage', 'hits', 'block', 'draw', 'energy', 'heal', 'strength', 'vulnerable', 'weak', 'burn', 'wound', 'special'] as const;
const DECK_DELTA_KEYS = [...DECK_VALUE_KEYS, 'cost'] as const;

// 为一组编号生成不重复的新编号（重复时追加 -2、-3 后缀）。
function uniqueDeckId(base: string, seen: Set<string>): string {
  let id = base;
  let suffix = 2;
  while (seen.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  seen.add(id);
  return id;
}

// 归一化单条牌组意图：非法类型返回 null 由调用方丢弃。
function readDeckIntent(value: unknown): DeckIntent | null {
  if (!isRecord(value) || !DECK_INTENT_KINDS.includes(value.kind as DeckIntentKind)) return null;
  const intent: DeckIntent = { kind: value.kind as DeckIntentKind };
  if (value.value !== undefined) intent.value = readNumber(value.value, 0, 0, 9999);
  if (value.times !== undefined) intent.times = readInt(value.times, 1, 1, 20);
  if (typeof value.status === 'string' && value.status.trim()) intent.status = readText(value.status, '', 16);
  if (value.count !== undefined) intent.count = readInt(value.count, 0, 0, 20);
  if (value.aoe === true) intent.aoe = true;
  return intent;
}

// 归一化意图序列；为空或全部非法时回退默认序列。
function readDeckIntents(value: unknown, fallback: DeckIntent[]): DeckIntent[] {
  if (!Array.isArray(value)) return cloneConfig(fallback);
  const list = value
    .slice(0, 12)
    .map((item) => readDeckIntent(item))
    .filter((item): item is DeckIntent => item !== null);
  return list.length > 0 ? list : cloneConfig(fallback);
}

// 归一化卡牌数值：按来源键顺序保留已知数值键与升级增量，缺省取默认卡数值。
function readDeckCardValues(value: unknown, fallback: DeckCardValues | undefined): DeckCardValues {
  const source = isRecord(value) ? value : {};
  const base = fallback ?? {};
  const result: DeckCardValues = {};
  const target = result as Record<string, number | undefined>;
  const baseRecord = base as Record<string, number | undefined>;
  for (const key of Object.keys(source)) {
    if ((DECK_VALUE_KEYS as readonly string[]).includes(key) && source[key] !== undefined) {
      target[key] = readNumber(source[key], 0, 0, 9999);
    }
  }
  for (const key of DECK_VALUE_KEYS) {
    if (target[key] === undefined && baseRecord[key] !== undefined) target[key] = baseRecord[key];
  }
  const deltaSource = isRecord(source.upgradeDelta) ? source.upgradeDelta : null;
  const deltaBase = base.upgradeDelta;
  if (deltaSource || deltaBase) {
    const delta: NonNullable<DeckCardValues['upgradeDelta']> = {};
    for (const key of DECK_DELTA_KEYS) {
      if (key === 'cost') {
        if (deltaSource && deltaSource.cost !== undefined) delta.cost = readInt(deltaSource.cost, 0, -5, 5);
        else if (deltaBase?.cost !== undefined) delta.cost = deltaBase.cost;
      } else if (deltaSource && deltaSource[key] !== undefined) delta[key] = readNumber(deltaSource[key], 0, -9999, 9999);
      else if (deltaBase?.[key] !== undefined) delta[key] = deltaBase[key];
    }
    if (Object.keys(delta).length > 0) result.upgradeDelta = delta;
  }
  return result;
}

// 归一化牌组内容（卡池/起始牌组/意图敌人/意图首领），空列表回退默认牌组内容。
function readDeckContent(value: unknown, fallback: DeckContent): DeckContent {
  const source = isRecord(value) ? value : {};

  const cards: DeckCardDef[] = [];
  if (Array.isArray(source.cards)) {
    const seen = new Set<string>();
    // 新卡牌（默认卡池中不存在的编号）使用中性默认卡兜底，避免按数组下标错位继承其他默认卡的数值。
    const neutralCard: DeckCardDef = { id: '', name: '新卡牌', glyph: '牌', color: 0xd9a441, rarity: 0, type: 'attack', cost: 1, target: 'enemy', values: {}, desc: '', flavor: '' };
    source.cards.slice(0, 80).forEach((item, index) => {
      if (!isRecord(item)) return;
      const rawId = readText(item.id, '', 40).replace(/[^a-zA-Z0-9_-]/g, '-');
      // 优先按编号匹配默认卡，缺失的文案/数值从同一张默认卡补齐，不再按数组下标取默认卡。
      const fb = fallback.cards.find((card) => card.id === rawId) ?? neutralCard;
      const id = uniqueDeckId(rawId || `card-${index + 1}`, seen);
      const type = DECK_CARD_TYPES.includes(item.type as DeckCardType) ? (item.type as DeckCardType) : fb.type;
      const target = DECK_CARD_TARGETS.includes(item.target as DeckCardTarget) ? (item.target as DeckCardTarget) : fb.target;
      const rarity = readInt(item.rarity, fb.rarity, 0, 2) as DeckCardRarity;
      const fallbackCost = fb.cost === 'X' ? 1 : fb.cost;
      const cost: number | 'X' = item.cost === 'X' ? 'X' : readInt(item.cost, fallbackCost, 0, 5);
      cards.push({
        id,
        name: readRequiredText(item.name, fb.name, 16),
        glyph: readRequiredText(item.glyph, fb.glyph, 2),
        color: readColor(item.color, fb.color),
        rarity,
        type,
        cost,
        target,
        values: readDeckCardValues(item.values, fb.values),
        desc: readText(item.desc, '', 160) || fb.desc,
        flavor: readText(item.flavor, fb.flavor, 120),
      });
    });
  }
  const finalCards = cards.length > 0 ? cards : cloneConfig(fallback.cards);
  const cardIds = new Set(finalCards.map((card) => card.id));

  let startingDeck: DeckStartingEntry[] = [];
  if (Array.isArray(source.startingDeck)) {
    for (const item of source.startingDeck.slice(0, 40)) {
      if (!isRecord(item)) continue;
      // 与卡牌编号使用同一套字符清洗，避免含非 ASCII 字符的编号在起始牌组中失配。
      const cardId = readText(item.cardId, '', 40).replace(/[^a-zA-Z0-9_-]/g, '-');
      const count = readInt(item.count, 0, 0, 30);
      if (cardIds.has(cardId) && count > 0) startingDeck.push({ cardId, count });
    }
  }
  if (startingDeck.length === 0) startingDeck = cloneConfig(fallback.startingDeck);

  const enemies: DeckEnemyDef[] = [];
  if (Array.isArray(source.enemies)) {
    const seen = new Set<string>();
    // 未知编号的敌人使用中性默认值，避免数组位置变化时静默继承其他默认敌人的名称、生命与意图；
    // 意图留空交由 validateGameConfig 报错，缺省合法意图时不再从默认池补齐。
    const neutralEnemy: DeckEnemyDef = { id: '', name: '新敌人', hp: 24, intents: [] };
    source.enemies.slice(0, 40).forEach((item, index) => {
      if (!isRecord(item)) return;
      const rawId = readText(item.id, '', 40).replace(/[^a-zA-Z0-9_-]/g, '-');
      const fb = fallback.enemies.find((enemy) => enemy.id === rawId) ?? neutralEnemy;
      enemies.push({
        id: uniqueDeckId(rawId || `enemy-${index + 1}`, seen),
        name: readRequiredText(item.name, fb.name, 16),
        hp: readNumber(item.hp, fb.hp, 1, 99999),
        intents: readDeckIntents(item.intents, fb.intents),
      });
    });
  }
  const finalEnemies = enemies.length > 0 ? enemies : cloneConfig(fallback.enemies);

  const bosses: DeckBossDef[] = [];
  if (Array.isArray(source.bosses)) {
    const seen = new Set<string>();
    // 未知编号的首领同样使用中性默认值，避免按下标继承其他默认首领的阶段阈值与意图。
    const neutralBoss: DeckBossDef = { id: '', name: '新首领', hp: 110, phase2AtPct: 0.5, phase1: [], phase2: [] };
    source.bosses.slice(0, 20).forEach((item, index) => {
      if (!isRecord(item)) return;
      const rawId = readText(item.id, '', 40).replace(/[^a-zA-Z0-9_-]/g, '-');
      const fb = fallback.bosses.find((boss) => boss.id === rawId) ?? neutralBoss;
      bosses.push({
        id: uniqueDeckId(rawId || `boss-${index + 1}`, seen),
        name: readRequiredText(item.name, fb.name, 20),
        hp: readNumber(item.hp, fb.hp, 1, 99999),
        phase2AtPct: readNumber(item.phase2AtPct, fb.phase2AtPct, 0.1, 0.9),
        phase1: readDeckIntents(item.phase1, fb.phase1),
        phase2: readDeckIntents(item.phase2, fb.phase2),
      });
    });
  }
  const finalBosses = bosses.length > 0 ? bosses : cloneConfig(fallback.bosses);

  return { cards: finalCards, startingDeck, enemies: finalEnemies, bosses: finalBosses };
}

// 归一化首领阶段列表：缺省时返回 undefined 以保持旧配置结构不变。
function readBossPhases(value: unknown): BossPhaseDef[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const phases: BossPhaseDef[] = [];
  for (const item of value.slice(0, 4)) {
    if (!isRecord(item)) continue;
    const phase: BossPhaseDef = { atPct: readNumber(item.atPct, 0.5, 0.05, 0.99) };
    if (item.speedMul !== undefined) phase.speedMul = readNumber(item.speedMul, 1, 0.1, 5);
    if (item.hasteMul !== undefined) phase.hasteMul = readNumber(item.hasteMul, 1, 0.1, 5);
    if (Array.isArray(item.extraMoves)) {
      const moves = item.extraMoves.filter((m): m is string => typeof m === 'string' && m.trim().length > 0).map((m) => m.trim().slice(0, 24)).slice(0, 8);
      if (moves.length > 0) phase.extraMoves = moves;
    }
    if (typeof item.label === 'string' && item.label.trim()) phase.label = item.label.trim().slice(0, 20);
    if (Array.isArray(item.summon)) {
      const summon = item.summon.filter((m): m is string => typeof m === 'string' && m.trim().length > 0).map((m) => m.trim().slice(0, 24)).slice(0, 8);
      if (summon.length > 0) phase.summon = summon;
    }
    phases.push(phase);
  }
  return phases.length > 0 ? phases : undefined;
}

// 归一化字符串列表（首领招式等），非法或为空时返回 undefined。
function readStringList(value: unknown, maxItems = 12, maxLength = 24): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim().slice(0, maxLength)).slice(0, maxItems);
  return list.length > 0 ? list : undefined;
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
    templateId: readText(rawMeta.templateId, base.meta.templateId ?? '', 32).replace(/[^a-z0-9-]/g, ''),
    templateVersion: readInt(rawMeta.templateVersion, base.meta.templateVersion ?? 1, 1, 9999),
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
    const defaults = DEFAULT_ENEMY_LIBRARY[type];
    const entry = isRecord(rawEnemies[type]) ? (rawEnemies[type] as UnknownRecord) : {};
    const enemy: EnemyDef = {
      name: readRequiredText(entry.name, defaults.name, 18),
      hp: readNumber(entry.hp, defaults.hp, 1, 10000000),
      damage: readNumber(entry.damage, defaults.damage, 0, 100000),
      speed: readNumber(entry.speed, defaults.speed, 10, 600),
      radius: readNumber(entry.radius, defaults.radius, 6, 120),
      xp: readNumber(entry.xp, defaults.xp, 0, 100000),
      scale: readNumber(entry.scale, defaults.scale, 0.3, 4),
      color: readColor(entry.color, defaults.color),
      lore: readText(entry.lore, defaults.lore ?? '', 120),
    };
    // 可选字段仅在来源或默认库存在时写入，保持旧 9 种怪物的序列化结构不变。
    if (entry.shieldPct !== undefined || defaults.shieldPct !== undefined) {
      enemy.shieldPct = readNumber(entry.shieldPct, defaults.shieldPct ?? 0, 0, 5);
    }
    if (entry.armor !== undefined || defaults.armor !== undefined) {
      enemy.armor = readNumber(entry.armor, defaults.armor ?? 0, 0, 10000);
    }
    if (entry.attackRange !== undefined || defaults.attackRange !== undefined) {
      enemy.attackRange = readNumber(entry.attackRange, defaults.attackRange ?? 0, 0, 1200);
    }
    if (entry.attackInterval !== undefined || defaults.attackInterval !== undefined) {
      enemy.attackInterval = readNumber(entry.attackInterval, defaults.attackInterval ?? 1, 0.1, 20);
    }
    const behavior = typeof entry.behavior === 'string' && ENEMY_BEHAVIORS.includes(entry.behavior as EnemyBehavior)
      ? (entry.behavior as EnemyBehavior)
      : defaults.behavior;
    if (behavior && behavior !== 'default') enemy.behavior = behavior;
    enemies[type] = enemy;
  }

  const rawBosses = isRecord(source.bosses) ? source.bosses : {};
  const bosses = {} as Record<BossKind, BossDef>;
  for (const kind of BOSS_KINDS) {
    const defaults = DEFAULT_BOSS_LIBRARY[kind];
    const entry = isRecord(rawBosses[kind]) ? (rawBosses[kind] as UnknownRecord) : {};
    const boss: BossDef = {
      name: readRequiredText(entry.name, defaults.name, 24),
      title: readRequiredText(entry.title, defaults.title, 16),
      hp: readNumber(entry.hp, defaults.hp, 10, 100000000),
      radius: readNumber(entry.radius, defaults.radius, 20, 160),
      color: readColor(entry.color, defaults.color),
      accent: readColor(entry.accent, defaults.accent),
      xp: readNumber(entry.xp, defaults.xp, 0, 1000000),
      lore: readText(entry.lore, defaults.lore, 100),
      entrance: readText(entry.entrance, defaults.entrance ?? '', 90),
    };
    const phases = readBossPhases(entry.phases ?? defaults.phases);
    if (phases) boss.phases = phases;
    const moves = readStringList(entry.moves ?? defaults.moves);
    if (moves) boss.moves = moves;
    bosses[kind] = boss;
  }

  const waves = readWaves(source.waves, base.waves);
  const boons = readBoons(source.boons, base.boons);
  const deck = readDeckContent(source.deck, base.deck);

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
    autoEquipEnabled: readBool(rawRules.autoEquipEnabled, base.rules.autoEquipEnabled),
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
    ...normalizeRuleGroups(rawRules),
  };

  return { version: CURRENT_GAME_VERSION, meta, theme, player, scaling, enemies, bosses, waves, boons, loot, rules, deck };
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
  // 版本高于当前支持版本时拒绝载入并隔离，避免新字段在旧逻辑中被静默丢弃。
  if (typeof parsed.version === 'number' && Number.isFinite(parsed.version) && parsed.version > CURRENT_GAME_VERSION) {
    return { ok: false, error: `配置版本 v${Math.floor(parsed.version)} 高于当前支持的 v${CURRENT_GAME_VERSION}，已隔离，请升级后再导入。` };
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

// 把指定恩赐包中尚未存在的恩赐补充进配置，返回新增数量；恩赐池最多 40 项，达到上限后不再追加，避免保存时被截断。
export function applyBoonPackToConfig(config: GameConfig, packId: string): number {
  const pack = BOON_PACKS.find((item) => item.id === packId);
  if (!pack) return 0;
  let added = 0;
  const existing = new Set(config.boons.map((boon) => boon.id));
  for (const boonId of pack.boonIds) {
    if (config.boons.length >= 40) break;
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
