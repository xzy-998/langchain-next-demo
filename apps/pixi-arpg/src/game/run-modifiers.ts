import type { BossKind } from './types.ts';

// ---------------------------------------------------------------------------
// 首领连战：6 种击杀祝福
// ---------------------------------------------------------------------------

/** 连战祝福的结构化效果：由首领连战引擎（WP8）读取后施加到玩家或回复。 */
export interface BossRushBlessingEffect {
  /** 立即回复最大生命的比例。 */
  healPct?: number;
  /** 攻击力乘算加成（0.12 = +12%）。 */
  attackMult?: number;
  /** 攻速加算加成。 */
  attackSpeedAdd?: number;
  /** 受到伤害减免比例（0.10 = −10%）。 */
  damageTakenReduce?: number;
  /** 暴击率加算加成。 */
  critAdd?: number;
  /** 技能伤害乘算加成。 */
  skillPowerMult?: number;
  /** 冷却缩减加算（0.10 = 冷却 −10%）。 */
  cooldownReduce?: number;
}

export interface BossRushBlessingDef {
  id: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  effect: BossRushBlessingEffect;
}

/** 连战祝福池（6 种）：击杀首领后不重复随机抽 `blessingChoiceCount` 张，可叠层显示。 */
export const BOSS_RUSH_BLESSINGS: BossRushBlessingDef[] = [
  {
    id: 'emberHeal',
    name: '余烬回春',
    glyph: '春',
    color: 0x6fe08a,
    desc: '立即回复 35% 最大生命。',
    effect: { healPct: 0.35 },
  },
  {
    id: 'rage',
    name: '狂怒',
    glyph: '怒',
    color: 0xff7a44,
    desc: '攻击力 +12%。',
    effect: { attackMult: 0.12 },
  },
  {
    id: 'haste',
    name: '疾速',
    glyph: '速',
    color: 0x5fe3d4,
    desc: '攻击速度 +10%。',
    effect: { attackSpeedAdd: 0.1 },
  },
  {
    id: 'bastion',
    name: '壁垒',
    glyph: '垒',
    color: 0x6fb7ff,
    desc: '受到的伤害 −10%。',
    effect: { damageTakenReduce: 0.1 },
  },
  {
    id: 'hunter',
    name: '猎手',
    glyph: '猎',
    color: 0xffd166,
    desc: '暴击率 +8%。',
    effect: { critAdd: 0.08 },
  },
  {
    id: 'resonance',
    name: '共鸣',
    glyph: '鸣',
    color: 0xc58bff,
    desc: '技能伤害 +15%，技能冷却 −10%。',
    effect: { skillPowerMult: 0.15, cooldownReduce: 0.1 },
  },
];

// ---------------------------------------------------------------------------
// 双王同场：6 场首领组合与狂暴继承招式
// ---------------------------------------------------------------------------

/** 双王同场场次：两位首领按同场规则轮换进攻令牌，护卫数量随场次递增。 */
export interface TwinBossEncounterDef {
  index: number;
  bosses: [BossKind, BossKind];
  guards: number;
}

/** 6 场双王组合（第 23 轮 R34 定稿）：护卫数依次 2/2/3/3/4/4。 */
export const TWIN_BOSS_ENCOUNTERS: TwinBossEncounterDef[] = [
  { index: 0, bosses: ['golem', 'warden'], guards: 2 },
  { index: 1, bosses: ['arbiter', 'mirage'], guards: 2 },
  { index: 2, bosses: ['golem', 'matriarch'], guards: 3 },
  { index: 3, bosses: ['warden', 'arbiter'], guards: 3 },
  { index: 4, bosses: ['mirage', 'matriarch'], guards: 4 },
  { index: 5, bosses: ['overlord', 'matriarch'], guards: 4 },
];

/** 狂暴继承招式：一位首领倒下后，另一位获得其招牌招式（`inheritMove` 开启时）。 */
export interface InheritMoveDef {
  id: string;
  name: string;
  glyph: string;
  desc: string;
  effect: {
    /** 环形弹幕数量。 */
    ringBullets?: number;
    /** 全屏减速时长（秒）。 */
    slowSeconds?: number;
    /** 召唤物数量与类型。 */
    summonCount?: number;
    summonType?: string;
    /** 追踪弹数量。 */
    homingBullets?: number;
    /** 护盾占最大生命比例。 */
    shieldPct?: number;
    /** 落点数量。 */
    meteors?: number;
    /** 近战重击伤害。 */
    strikeDamage?: number;
    /** 直线冲撞伤害。 */
    chargeDamage?: number;
    /** 全体伤害与附加状态。 */
    aoeDamage?: number;
    aoeStatus?: string;
    /** 预警圈数量。 */
    warnCircles?: number;
    /** 冰环预警半径。 */
    frostRingRadius?: number;
  };
}

/** 各首领倒下后由伙伴继承的招式（旧 6 王 + 新 7 王均给出定义，便于模板复用）。 */
export const INHERIT_MOVES: Record<BossKind, InheritMoveDef> = {
  golem: {
    id: 'lavaNova',
    name: '熔岩新星',
    glyph: '熔',
    desc: '环形喷发 6 发熔岩弹。',
    effect: { ringBullets: 6 },
  },
  warden: {
    id: 'frostPulse',
    name: '霜狱脉冲',
    glyph: '霜',
    desc: '全屏脉冲，使主角减速 2 秒。',
    effect: { slowSeconds: 2 },
  },
  matriarch: {
    id: 'broodCall',
    name: '蛛群召唤',
    glyph: '召',
    desc: '召唤 2 只裂殖软泥。',
    effect: { summonCount: 2, summonType: 'splitter' },
  },
  mirage: {
    id: 'phantomVolley',
    name: '幻影追踪',
    glyph: '幻',
    desc: '发射 3 枚追踪幻影弹。',
    effect: { homingBullets: 3 },
  },
  arbiter: {
    id: 'arbiterShell',
    name: '机关护盾',
    glyph: '盾',
    desc: '获得 15% 最大生命的机关护盾。',
    effect: { shieldPct: 0.15 },
  },
  overlord: {
    id: 'meteorRain',
    name: '陨石落点',
    glyph: '陨',
    desc: '在主角周围标记 2 处陨石落点。',
    effect: { meteors: 2 },
  },
  eliteking: {
    id: 'frostCrown',
    name: '王座冰环',
    glyph: '冰',
    desc: '以自身为中心释放 90 半径冰环预警。',
    effect: { frostRingRadius: 90 },
  },
  houndmaster: {
    id: 'houndCall',
    name: '放犬',
    glyph: '犬',
    desc: '召唤 2 只猎犬。',
    effect: { summonCount: 2, summonType: 'hound' },
  },
  dealerking: {
    id: 'bustCards',
    name: '爆牌',
    glyph: '爆',
    desc: '在场上标记 3 处圆形预警。',
    effect: { warnCircles: 3 },
  },
  archivist: {
    id: 'burnPages',
    name: '灼页',
    glyph: '页',
    desc: '向主角手牌方向塞入 2 层灼伤（以环形弹幕表现）。',
    effect: { ringBullets: 2, aoeStatus: 'burn' },
  },
  bellkeeper: {
    id: 'bellToll',
    name: '钟鸣',
    glyph: '钟',
    desc: '全体钟声造成 10 点伤害。',
    effect: { aoeDamage: 10 },
  },
  spirelord: {
    id: 'spireSmash',
    name: '重击',
    glyph: '重',
    desc: '近战重击造成 30 点伤害。',
    effect: { strikeDamage: 30 },
  },
  ramking: {
    id: 'ramCharge',
    name: '冲撞',
    glyph: '撞',
    desc: '直线冲撞造成 24 点伤害。',
    effect: { chargeDamage: 24 },
  },
};

// ---------------------------------------------------------------------------
// 无尽轮回：8 条轮换词缀
// ---------------------------------------------------------------------------

/** 无尽轮回轮换词缀编号（与 `EndlessCycleRules.modifierPool` 的默认选项一致）。 */
export type EndlessModifierId = 'swift' | 'elite' | 'armament' | 'twin' | 'storm' | 'horde' | 'curse' | 'bloodmoon';

/** 单条轮换词缀的结构化效果：只在本轮生效。 */
export interface EndlessModifierEffect {
  enemySpeedPct?: number;
  /** 精英数量翻倍且必带 1 条词缀。 */
  eliteDouble?: boolean;
  enemyAttackSpeedPct?: number;
  bossHpPct?: number;
  /** 波次事件触发频率倍率。 */
  eventRateMul?: number;
  enemyCountPct?: number;
  playerDamageTakenPct?: number;
  enemyDamagePct?: number;
  goldPct?: number;
}

export interface EndlessCycleModifierDef {
  id: EndlessModifierId;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  effect: EndlessModifierEffect;
}

/** 8 条无尽轮回词缀：第 3 轮起每轮 1 条，只在本轮生效，不与上一轮重复。 */
export const ENDLESS_CYCLE_MODIFIERS: EndlessCycleModifierDef[] = [
  {
    id: 'swift',
    name: '迅捷',
    glyph: '迅',
    color: 0x8fdcff,
    desc: '敌人移动速度 +12%。',
    effect: { enemySpeedPct: 0.12 },
  },
  {
    id: 'elite',
    name: '精英年代',
    glyph: '精',
    color: 0xffd166,
    desc: '精英数量翻倍，且精英必定携带 1 条词缀。',
    effect: { eliteDouble: true },
  },
  {
    id: 'armament',
    name: '军备',
    glyph: '军',
    color: 0xff8a5c,
    desc: '敌人攻击速度 +15%。',
    effect: { enemyAttackSpeedPct: 0.15 },
  },
  {
    id: 'twin',
    name: '双王',
    glyph: '双',
    color: 0xc58bff,
    desc: '首领生命 +30%。',
    effect: { bossHpPct: 0.3 },
  },
  {
    id: 'storm',
    name: '余烬风暴',
    glyph: '暴',
    color: 0xff7a2f,
    desc: '波次事件触发频率翻倍。',
    effect: { eventRateMul: 2 },
  },
  {
    id: 'horde',
    name: '狂潮',
    glyph: '潮',
    color: 0x9be37a,
    desc: '出怪数量 +30%。',
    effect: { enemyCountPct: 0.3 },
  },
  {
    id: 'curse',
    name: '诅咒回廊',
    glyph: '咒',
    color: 0xd94f5c,
    desc: '主角受到的伤害 +10%，金币获取 +30%。',
    effect: { playerDamageTakenPct: 0.1, goldPct: 0.3 },
  },
  {
    id: 'bloodmoon',
    name: '血月',
    glyph: '月',
    color: 0xe8c35a,
    desc: '敌人伤害 +10%，金币获取 +20%。',
    effect: { enemyDamagePct: 0.1, goldPct: 0.2 },
  },
];

/** 按编号查找无尽轮换词缀定义。 */
export function getEndlessModifier(id: string | undefined): EndlessCycleModifierDef | undefined {
  if (!id) return undefined;
  return ENDLESS_CYCLE_MODIFIERS.find((modifier) => modifier.id === id);
}

/** 全部无尽词缀编号（顺序与 ENDLESS_CYCLE_MODIFIERS 一致）。 */
export const ENDLESS_MODIFIER_IDS: EndlessModifierId[] = ENDLESS_CYCLE_MODIFIERS.map((modifier) => modifier.id);
