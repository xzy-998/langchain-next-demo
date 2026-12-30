import type {
  BoonDef,
  BoonEffect,
  BossKind,
  EnemyType,
  GameConfig,
  GameMeta,
  GameplayMode,
  ModeRules,
  RuleBoonKey,
  RuleGroupId,
  RuleGroups,
  SpecialKey,
  StatKey,
  ThemeConfig,
  WaveDef,
  WaveEntry,
  WaveEventId,
} from '../game/types.ts';
import {
  DEFAULT_BOSS_LIBRARY,
  DEFAULT_ENEMY_LIBRARY,
  createDefaultGameConfig,
  normalizeGameConfig,
} from '../game/schema.ts';
import { GAMEPLAY_MODES, getGameplayMode } from '../game/modes.ts';
import { DEFAULT_RULE_GROUPS } from '../game/rule-groups.ts';
import { describeRuleBoon } from '../game/rule-meta.ts';
import { EXTRACTION_BOONS } from '../game/extraction.ts';
import { GAMBLE_BOONS } from '../game/gamble.ts';
import { DECK_RELICS } from '../game/deck.ts';
import { BOUNTY_RELICS, GAMBLE_RELICS, TOWER_RELICS } from '../game/relics.ts';
import { TWIN_BOSS_ENCOUNTERS } from '../game/run-modifiers.ts';

export type TemplateId =
  | 'standard'
  | 'endless'
  | 'horde'
  | 'bossrush'
  | 'defense'
  | 'survival'
  | 'bounty'
  | 'escort'
  | 'capture'
  | 'gate'
  | 'challenge'
  | 'twinboss'
  | 'elitecarnival'
  | 'cursetrial'
  | 'siege'
  | 'gamble'
  | 'deck'
  | 'blank';

/** 模板玩法支柱：决定模板在工坊中的分类与展示说明。 */
export type TemplatePillar =
  | 'standard'
  | 'endless'
  | 'horde'
  | 'bossrush'
  | 'tower'
  | 'towerSiege'
  | 'survival'
  | 'extraction'
  | 'escort'
  | 'capture'
  | 'draft'
  | 'challenge'
  | 'twinboss'
  | 'elite'
  | 'curse'
  | 'gamble'
  | 'deck'
  | 'sandbox';

/** 模板能力标记：18 个规则组编号加 3 项非规则组能力。 */
export type TemplateFeatureId = RuleGroupId | 'bossPhase2' | 'newEnemies' | 'exclusiveBoons';

export interface TemplateBuildOptions {
  id: string;
  title: string;
  tagline?: string;
  theme?: ThemeConfig;
  mode?: GameplayMode;
}

export interface GameTemplate {
  id: TemplateId;
  name: string;
  tagline: string;
  description: string;
  glyph: string;
  highlights: string[];
  mode: GameplayMode | 'any';
  version: number;
  pillar: TemplatePillar;
  signature: string;
  features: TemplateFeatureId[];
  /** 绑定示例的 BuiltinExample 编号（每个模板均配有内置示例）。 */
  example: string;
  recommendedPreset: 'balanced' | 'relaxed' | 'hardcore';
  build(options: TemplateBuildOptions): GameConfig;
}

// ---------------------------------------------------------------------------
// 模板构建帮助函数：统一生成波次、规则组、恩赐、怪物与首领补全，避免平铺打补丁。
// ---------------------------------------------------------------------------

// 生成普通怪物出怪组条目。
function enemy(type: EnemyType, count: number, at: number, spacing = 0.5, elite = false): WaveEntry {
  return { type, count, at, spacing, elite };
}

// 生成首领出怪组条目。
function boss(kind: BossKind, at = 1.3): WaveEntry {
  return { type: `boss-${kind}` as WaveEntry['type'], count: 1, at, spacing: 0, elite: false };
}

// 波次定义草稿：主题、出怪组与可选天象事件/旁白。
interface WaveSpec {
  theme: string;
  entries: WaveEntry[];
  event?: WaveEventId;
  narrator?: string;
}

// 将波次草稿转换为规范波次定义。
function pacedWave(spec: WaveSpec): WaveDef {
  const wave: WaveDef = { theme: spec.theme, entries: spec.entries };
  if (spec.event) wave.event = spec.event;
  if (spec.narrator) wave.narrator = spec.narrator;
  return wave;
}

// 批量转换波次草稿。
function pacedWaves(specs: WaveSpec[]): WaveDef[] {
  return specs.map(pacedWave);
}

// 深拷贝波次定义，避免模板生成波次时与原数据共享引用。
function cloneWave(wave: WaveDef): WaveDef {
  const copy: WaveDef = { theme: wave.theme, entries: wave.entries.map((entry) => ({ ...entry })) };
  if (wave.event) copy.event = wave.event;
  if (wave.narrator) copy.narrator = wave.narrator;
  return copy;
}

// 写入作品身份与主题，并由模板决定默认文案与玩法覆盖。
function applyIdentity(config: GameConfig, options: TemplateBuildOptions, overrides: Partial<GameMeta>): void {
  const tagline = options.tagline?.trim();
  config.meta = {
    ...config.meta,
    id: options.id,
    title: options.title,
    ...overrides,
    tagline: tagline || overrides.tagline || config.meta.tagline,
  };
  if (options.theme) config.theme = { ...config.theme, ...options.theme };
}

// 写入指定玩法类型及其旧版平铺规则，未提供的规则项沿用默认值。
function applyRules(config: GameConfig, mode: GameplayMode, patch: Partial<ModeRules> = {}): void {
  config.rules = { ...config.rules, ...patch, mode };
}

// 启用一个嵌套规则组，并按传入覆盖项合并默认值；每次都从默认组的深拷贝出发，避免共享引用。
function withRules<K extends RuleGroupId>(config: GameConfig, group: K, values: Partial<RuleGroups[K]> = {}): void {
  const base = JSON.parse(JSON.stringify(DEFAULT_RULE_GROUPS[group])) as RuleGroups[K];
  config.rules[group] = { ...base, ...values, enabled: true } as unknown as ModeRules[K];
}

// 覆盖主角数值字段。
function tunePlayer(config: GameConfig, patch: Partial<GameConfig['player']>): void {
  config.player = { ...config.player, ...patch };
}

// 覆盖成长数值字段。
function tuneScaling(config: GameConfig, patch: Partial<GameConfig['scaling']>): void {
  config.scaling = { ...config.scaling, ...patch };
}

// 覆盖掉落与经济数值字段。
function tuneLoot(config: GameConfig, patch: Partial<GameConfig['loot']>): void {
  config.loot = { ...config.loot, ...patch };
}

// 确保模板使用的普通怪定义存在于作品敌人表中（默认配置已内置全部 25 种，此处显式声明依赖）。
function ensureEnemy(config: GameConfig, ...ids: EnemyType[]): void {
  for (const id of ids) {
    if (!config.enemies[id]) {
      config.enemies[id] = JSON.parse(JSON.stringify(DEFAULT_ENEMY_LIBRARY[id]));
    }
  }
}

// 确保模板使用的首领定义存在于作品首领表中（默认配置已内置全部 13 位，此处显式声明依赖）。
function ensureBoss(config: GameConfig, ...ids: BossKind[]): void {
  for (const id of ids) {
    if (!config.bosses[id]) {
      config.bosses[id] = JSON.parse(JSON.stringify(DEFAULT_BOSS_LIBRARY[id]));
    }
  }
}

// 追加或替换模板专属恩赐：同编号条目原位替换（如悬赏猎人用专属贪婪替换基础贪婪），其余追加。
function addExclusiveBoons(config: GameConfig, boons: BoonDef[]): void {
  for (const boon of boons) {
    const copy = JSON.parse(JSON.stringify(boon)) as BoonDef;
    copy.exclusive = true;
    const index = config.boons.findIndex((item) => item.id === copy.id);
    if (index >= 0) config.boons[index] = copy;
    else config.boons.push(copy);
  }
}

// 构造规则类恩赐效果。
function ruleEffect(key: RuleBoonKey, value: number): BoonEffect {
  return { kind: 'rule', key, value };
}

// 构造属性类恩赐效果。
function statEffect(key: StatKey, mode: 'add' | 'multiply', value: number): BoonEffect {
  return { kind: 'stat', key, mode, value };
}

// 构造特殊类恩赐效果。
function specialEffect(key: SpecialKey, value: number): BoonEffect {
  return { kind: 'special', key, value };
}

// 专属恩赐描述草稿：未提供 desc 时按规则文案模板自动拼接。
interface ExclusiveSpec {
  id: string;
  name: string;
  glyph: string;
  color: number;
  maxStacks: number;
  flavor: string;
  effect: BoonEffect;
  desc?: string;
  extraEffects?: BoonEffect[];
}

// 生成一枚模板专属恩赐（exclusive: true），文案缺省时由规则效果自动生成。
function ex(spec: ExclusiveSpec): BoonDef {
  const effects = [spec.effect, ...(spec.extraEffects ?? [])];
  const auto = effects
    .map((effect) => (effect.kind === 'rule' ? describeRuleBoon(effect.key, effect.value) : ''))
    .filter(Boolean)
    .join('，');
  const boon: BoonDef = {
    id: spec.id,
    name: spec.name,
    glyph: spec.glyph,
    color: spec.color,
    desc: spec.desc ?? auto,
    flavor: spec.flavor,
    maxStacks: spec.maxStacks,
    effect: spec.effect,
    exclusive: true,
  };
  if (spec.extraEffects) boon.extraEffects = spec.extraEffects;
  return boon;
}

// 生成模板构建函数：统一归一化配置并写入模板编号与版本号。
function branded(id: TemplateId, version: number, builder: (options: TemplateBuildOptions) => GameConfig): (options: TemplateBuildOptions) => GameConfig {
  return (options) => {
    const config = normalizeGameConfig(builder(options));
    config.meta.templateId = id;
    config.meta.templateVersion = version;
    return config;
  };
}

// ---------------------------------------------------------------------------
// 各模板专属恩赐清单（4–6 枚，均带 exclusive: true）。
// ---------------------------------------------------------------------------

const STANDARD_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'emberHeart', name: '余烬之心', glyph: '心', color: 0xff8a5c, maxStacks: 3,
    desc: '每清空一波回复 4% 最大生命',
    flavor: '每次潮水退去，余烬都替你补上一口气。',
    effect: ruleEffect('healOnWaveClearPct', 0.04),
  }),
  ex({
    id: 'seasoning', name: '历练', glyph: '历', color: 0xffd166, maxStacks: 3,
    desc: '经验获取 +10%',
    flavor: '走得越远，越知道下一刀该落在哪里。',
    effect: specialEffect('xpGain', 0.1),
  }),
  ex({
    id: 'collector', name: '收藏家', glyph: '藏', color: 0x9be36b, maxStacks: 3,
    flavor: '别人眼里的破烂，在你手里总能多卖几个铜板。',
    effect: ruleEffect('lootLuck', 8),
  }),
  ex({
    id: 'emberCharm', name: '余烬护符', glyph: '护', color: 0x8fdcff, maxStacks: 3,
    desc: '防御 +6，受到伤害 −2%',
    flavor: '护符里封着一小簇不灭的火，替你挡下最锋利的那一下。',
    effect: statEffect('defense', 'add', 6),
    extraEffects: [specialEffect('damageReduction', 0.02)],
  }),
];

const ENDLESS_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'insight', name: '洞察', glyph: '识', color: 0x7da8ff, maxStacks: 5,
    desc: '获得的经验 +12%',
    flavor: '回廊的每一次回响，都在诉说下一层的秘密。',
    effect: specialEffect('xpGain', 0.12),
  }),
  ex({
    id: 'aegis', name: '壁垒', glyph: '垒', color: 0x8fe0c0, maxStacks: 5,
    desc: '防御 +8',
    flavor: '每一步都踏在坚不可摧的余烬之上。',
    effect: statEffect('defense', 'add', 8),
  }),
  ex({
    id: 'cycleWalker', name: '轮回行者', glyph: '轮', color: 0x5fe3d4, maxStacks: 5,
    flavor: '回廊每转一圈，你的脚步就比上一圈轻一点。',
    effect: ruleEffect('endlessMovePerCyclePct', 0.02),
  }),
  ex({
    id: 'secretCache', name: '秘藏箱', glyph: '箱', color: 0xffd166, maxStacks: 3,
    flavor: '宝箱的夹层里，总还藏着第二层。',
    effect: ruleEffect('endlessChestGoldPct', 0.25),
  }),
  ex({
    id: 'endlessRebirth', name: '轮回新生', glyph: '生', color: 0x6fe08a, maxStacks: 3,
    flavor: '每一次打开宝箱，都像重新睁开一次眼。',
    effect: ruleEffect('endlessChestHealPct', 0.08),
  }),
  ex({
    id: 'cycleSight', name: '轮回之眼', glyph: '眼', color: 0xff8a5c, maxStacks: 4,
    desc: '对首领伤害 +8%',
    flavor: '见过轮回尽头的王，便知道它们的破绽在哪。',
    effect: statEffect('bossDamage', 'add', 0.08),
  }),
];

const HORDE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'windBreath', name: '风息', glyph: '息', color: 0x9be36b, maxStacks: 2,
    desc: '连杀断连计时 +0.8 秒',
    flavor: '风停之前，下一刀已经到了。',
    effect: ruleEffect('killRushDecayBonus', 0.8),
  }),
  ex({
    id: 'comboMaster', name: '连击行家', glyph: '连', color: 0xffd166, maxStacks: 3,
    flavor: '每一次连杀都在给刀锋上弦。',
    effect: ruleEffect('killRushAttackPerStackBonus', 0.002),
  }),
  ex({
    id: 'bloodBlade', name: '血刃', glyph: '刃', color: 0xff7a44, maxStacks: 2,
    flavor: '杀得够快，伤口就追不上你。',
    effect: ruleEffect('lifestealAtStacksPct', 0.015),
  }),
  ex({
    id: 'galeHunter', name: '疾风猎手', glyph: '猎', color: 0x5fe3d4, maxStacks: 3,
    desc: '移动速度 +6%',
    flavor: '风不是追着你跑，是替你开路。',
    effect: statEffect('moveSpeed', 'add', 0.06),
  }),
  ex({
    id: 'stormEye', name: '风暴之眼', glyph: '暴', color: 0xc58bff, maxStacks: 1,
    flavor: '站在风暴正中，反而看得最清楚。',
    effect: ruleEffect('killRushShockwaveRadiusPct', 0.5),
  }),
];

const BOSSRUSH_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'kingSlayer', name: '屠王者', glyph: '屠', color: 0xff8a5c, maxStacks: 4,
    desc: '对首领伤害 +8%',
    flavor: '每一顶王冠都记得你的刀。',
    effect: statEffect('bossDamage', 'add', 0.08),
  }),
  ex({
    id: 'kingBlood', name: '王血', glyph: '血', color: 0xffd166, maxStacks: 1,
    flavor: '王的血落在刃上，比任何磨刀石都烫。',
    effect: ruleEffect('bossKillAttackPct', 0.2),
  }),
  ex({
    id: 'warHeart', name: '战心', glyph: '战', color: 0x6fe08a, maxStacks: 3,
    flavor: '越战越热的心脏，从不肯在胜利后停下。',
    effect: ruleEffect('bossKillHealExtraPct', 0.05),
  }),
  ex({
    id: 'executioner', name: '行刑者', glyph: '刑', color: 0xc58bff, maxStacks: 2,
    flavor: '残血的王，只是一个待落下的句子。',
    effect: ruleEffect('bossExecuteDamagePct', 0.15),
  }),
  ex({
    id: 'emberShield', name: '余烬护盾', glyph: '盾', color: 0x78c6ff, maxStacks: 2,
    flavor: '王的余烬凝成一面盾，挡在下一位王面前。',
    effect: ruleEffect('bossKillShieldPct', 0.15),
  }),
];

const DEFENSE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'engineer', name: '工程师', glyph: '工', color: 0xffd166, maxStacks: 3,
    flavor: '每一颗铆钉都拧到最紧，每一点伤害都算到最准。',
    effect: ruleEffect('towerDamagePct', 0.08),
  }),
  ex({
    id: 'bountyOrder', name: '悬赏令', glyph: '令', color: 0x9be36b, maxStacks: 3,
    flavor: '城邦按清掉的怪物结账，从不拖欠。',
    effect: ruleEffect('clearGoldPct', 0.15),
  }),
  ex({
    id: 'frostCore', name: '冰霜核心', glyph: '冰', color: 0x8fdcff, maxStacks: 2,
    flavor: '核心结了一层薄霜，连时间都被拖慢了半拍。',
    effect: ruleEffect('frostSlowPct', 0.08),
    extraEffects: [ruleEffect('frostSlowDurationPct', 0.125)],
  }),
  ex({
    id: 'armorPierce', name: '破甲弹', glyph: '穿', color: 0xff8a5c, maxStacks: 2,
    flavor: '盾能挡住炮弹，挡不住炮弹里那一点余烬。',
    effect: ruleEffect('mortarArmorBonusPct', 0.2),
  }),
  ex({
    id: 'command', name: '指挥塔', glyph: '指', color: 0x5fe3d4, maxStacks: 3,
    flavor: '旗语一挥，所有塔都看得更远。',
    effect: ruleEffect('towerRangePct', 0.06),
  }),
];

const SURVIVAL_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'endurance', name: '强韧体魄', glyph: '体', color: 0x6fe08a, maxStacks: 3,
    desc: '生命上限 +40',
    flavor: '撑过永夜的人，骨头都比别人硬一些。',
    effect: statEffect('maxHp', 'add', 40),
  }),
  ex({
    id: 'supplyExpert', name: '补给专家', glyph: '补', color: 0xffd166, maxStacks: 2,
    flavor: '空投还没落地，他就知道里面该拿哪一包。',
    effect: ruleEffect('supplyHealPct', 0.1),
  }),
  ex({
    id: 'barrageExpert', name: '弹幕专家', glyph: '弹', color: 0x8fdcff, maxStacks: 2,
    desc: '弹幕受伤 −15%',
    flavor: '看得懂弹道的人，总能在缝隙里站住脚。',
    effect: ruleEffect('barrageDamageTakenPct', -0.15),
  }),
  ex({
    id: 'survivalInstinct', name: '求生本能', glyph: '生', color: 0xff8a5c, maxStacks: 1,
    flavor: '血越少，脚步声越轻。',
    effect: ruleEffect('lowHpMovePct', 0.15),
  }),
  ex({
    id: 'lastStand', name: '最后一搏', glyph: '搏', color: 0xc58bff, maxStacks: 1,
    flavor: '最后十五秒，连余烬都在替你燃烧。',
    effect: ruleEffect('finalWindowDamagePct', 0.2),
  }),
];

const ESCORT_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'escortGuardian', name: '护送者', glyph: '护', color: 0xffd166, maxStacks: 3,
    flavor: '站在火边的人，每一刀都带着光。',
    effect: ruleEffect('escortGuardDamagePct', 0.12),
  }),
  ex({
    id: 'emberResonance', name: '余烬共鸣', glyph: '焰', color: 0xff8a5c, maxStacks: 3,
    flavor: '你与灵火呼吸同频，它便不肯轻易熄灭。',
    effect: ruleEffect('escortFlameRegenPerSec', 0.005),
  }),
  ex({
    id: 'steadyStep', name: '坚定脚步', glyph: '步', color: 0x9be36b, maxStacks: 2,
    desc: '灵火回滚速率降低 50%，回滚延迟 +2 秒',
    flavor: '只要脚步不乱，火就不会往后退。',
    effect: ruleEffect('escortRollbackRatePct', -0.5),
    extraEffects: [ruleEffect('escortRollbackDelayBonus', 2)],
  }),
  ex({
    id: 'watcher', name: '看护者', glyph: '看', color: 0x8fdcff, maxStacks: 2,
    flavor: '敢碰这簇火的家伙，都得先被烫掉一层皮。',
    effect: ruleEffect('escortFlameThornsPct', 0.25),
  }),
  ex({
    id: 'flameGuardian', name: '护火者', glyph: '火', color: 0xc58bff, maxStacks: 2,
    flavor: '火光所及之处，都是灵火前进的路。',
    effect: ruleEffect('escortPushRadiusPct', 0.25),
  }),
];

const CAPTURE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'echoZone', name: '回响据点', glyph: '响', color: 0xffd166, maxStacks: 2,
    flavor: '阵眼的回声落进刀里，每一击都多震一次。',
    effect: ruleEffect('captureZoneAttackSpeedPct', 0.1),
  }),
  ex({
    id: 'twinZone', name: '双阵共鸣', glyph: '双', color: 0x5fe3d4, maxStacks: 2,
    flavor: '两点同时亮起时，整座城的影子都在帮你。',
    effect: ruleEffect('doubleZoneDamagePct', 0.15),
  }),
  ex({
    id: 'holdGround', name: '寸步不让', glyph: '守', color: 0x9be36b, maxStacks: 2,
    desc: '占点进度衰减降低 30%',
    flavor: '你站过的地方，阵眼就不肯再暗下去。',
    effect: ruleEffect('captureDecayPct', -0.3),
  }),
  ex({
    id: 'swiftStep', name: '据点疾步', glyph: '疾', color: 0xc58bff, maxStacks: 1,
    flavor: '在阵眼之间来回的人，脚下从来不留尘。',
    effect: ruleEffect('captureZoneMovePct', 0.1),
  }),
];

const GATE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'gateKeeper', name: '守门人', glyph: '守', color: 0xffd166, maxStacks: 2,
    flavor: '看得懂门后机关的人，总能多带走几枚金币。',
    effect: ruleEffect('gateGoldPct', 0.25),
  }),
  ex({
    id: 'fateChip', name: '命运筹码', glyph: '筹', color: 0x5fe3d4, maxStacks: 1,
    desc: '刷新费用降低 30%',
    flavor: '捏在指间的那枚筹码，能让门再开一次。',
    effect: ruleEffect('gateRefreshDiscountPct', -0.3),
  }),
];

const CHALLENGE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'hourglassShard', name: '沙漏碎片', glyph: '沙', color: 0xffd166, maxStacks: 2,
    flavor: '从沙漏裂缝里接住的那几粒，也是时间。',
    effect: ruleEffect('bonusTimeSec', 10),
  }),
  ex({
    id: 'comboEngine', name: '连击引擎', glyph: '连', color: 0xff8a5c, maxStacks: 2,
    flavor: '连击越久，机关转得越快。',
    effect: ruleEffect('comboMaxBonus', 0.2),
  }),
  ex({
    id: 'ironWall', name: '铁壁之誓', glyph: '壁', color: 0x6fb7ff, maxStacks: 2,
    flavor: '少挨一下，评分表就多一行好看的数。',
    effect: ruleEffect('survivalScorePct', 0.1),
  }),
  ex({
    id: 'precision', name: '精准', glyph: '准', color: 0x8fdcff, maxStacks: 3,
    desc: '暴击率 +6%',
    flavor: '沙漏在流，你只看着敌人露出破绽的那一瞬。',
    effect: statEffect('crit', 'add', 0.06),
  }),
  ex({
    id: 'comboMaster2', name: '连击大师', glyph: '师', color: 0xc58bff, maxStacks: 2,
    flavor: '别人数秒，你数连击。',
    effect: ruleEffect('comboWindowBonus', 0.6),
  }),
];

const TWINBOSS_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'kingSlayerTwin', name: '双王克星', glyph: '双', color: 0xffd166, maxStacks: 1,
    flavor: '先倒下的那位，会让活着的这位记住你的刀。',
    effect: ruleEffect('postKillDamagePct', 0.2),
  }),
  ex({
    id: 'insightTwin', name: '洞察令牌', glyph: '令', color: 0x8fdcff, maxStacks: 2,
    desc: '持令牌首领对你的伤害降低 12%',
    flavor: '你看得懂令牌的节奏，也就看得懂王的下一步。',
    effect: ruleEffect('tokenHolderDamageTakenPct', -0.12),
  }),
  ex({
    id: 'reverseScale', name: '逆鳞', glyph: '鳞', color: 0xff8a5c, maxStacks: 1,
    flavor: '伙伴狂暴时，你的刀比它更快。',
    effect: ruleEffect('enrageAttackSpeedPct', 0.15),
  }),
  ex({
    id: 'twinHunter', name: '双王猎手', glyph: '猎', color: 0xc58bff, maxStacks: 2,
    flavor: '两位王站得那么近，范围之内没有死角。',
    effect: ruleEffect('aoeDamagePct', 0.2),
  }),
];

const ELITECARNIVAL_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'hunter', name: '精英猎手', glyph: '猎', color: 0xffd166, maxStacks: 3,
    flavor: '精英的符文再亮，也亮不过猎人的眼睛。',
    effect: ruleEffect('eliteDamagePct', 0.15),
  }),
  ex({
    id: 'shieldBreaker', name: '破盾专家', glyph: '破', color: 0x8fdcff, maxStacks: 3,
    flavor: '盾碎的那一刻，精英才真正开始害怕。',
    effect: ruleEffect('antiShieldDamagePct', 0.2),
  }),
  ex({
    id: 'bountyHunter', name: '悬赏猎手', glyph: '赏', color: 0x9be36b, maxStacks: 3,
    flavor: '词缀越多，赏金越厚。',
    effect: ruleEffect('eliteGoldPct', 0.2),
  }),
  ex({
    id: 'bloodbath', name: '浴血', glyph: '血', color: 0xff8a5c, maxStacks: 2,
    flavor: '杀穿词缀的代价是血，回报也是血。',
    effect: ruleEffect('eliteKillHealPct', 0.5),
  }),
  ex({
    id: 'elitePressure', name: '高压猎场', glyph: '压', color: 0xc58bff, maxStacks: 1,
    flavor: '想让猎物更肥，就得先把猎场调得更凶。',
    effect: ruleEffect('eliteHpPct', 0.2),
    extraEffects: [ruleEffect('eliteDamageTakenPct', 0.1)],
  }),
];

const CURSETRIAL_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'cursedOne', name: '受咒者', glyph: '咒', color: 0xc58bff, maxStacks: 5,
    flavor: '每多签一份契约，刀锋就多一分诅咒的锋利。',
    effect: ruleEffect('trialAttackPerCursePct', 0.04),
  }),
  ex({
    id: 'trialHeart', name: '试炼之心', glyph: '心', color: 0xff8a5c, maxStacks: 3,
    desc: '试炼等级 ≥3 时减伤 10%',
    flavor: '试炼越深，心跳越稳。',
    effect: ruleEffect('trialLevelDamageTakenPct', -0.1),
  }),
  ex({
    id: 'curseEater', name: '噬咒者', glyph: '噬', color: 0x6fe08a, maxStacks: 4,
    desc: '每清空一波回复 4% 最大生命',
    flavor: '把诅咒咽下去的人，清完一波就多一口活气。',
    effect: ruleEffect('healOnWaveClearPct', 0.04),
  }),
  ex({
    id: 'emberGambler', name: '余烬赌徒', glyph: '赌', color: 0xffd166, maxStacks: 2,
    flavor: '敢签下诅咒的人，暴击时也从不算账。',
    effect: ruleEffect('trialCritDamagePct', 0.15),
  }),
];

const SIEGE_EXCLUSIVE: BoonDef[] = [
  ex({
    id: 'siegeAlert', name: '守城号令', glyph: '号', color: 0xffd166, maxStacks: 2,
    flavor: '号角一响，城头所有弩机都跟着提速。',
    effect: ruleEffect('towerHasteOnBossPct', 0.25),
  }),
  ex({
    id: 'sapperCorps', name: '工兵队', glyph: '工', color: 0x9be36b, maxStacks: 2,
    desc: '塔重建费用降低 40%',
    flavor: '塔倒了不要紧，工兵队一炷香就能再立一座。',
    effect: ruleEffect('rebuildCostPct', -0.4),
  }),
  ex({
    id: 'venomExpert', name: '毒雾专家', glyph: '毒', color: 0x8fd16b, maxStacks: 3,
    flavor: '毒雾越浓，敌军倒下的脚步越密。',
    effect: ruleEffect('poisonTowerDamagePct', 0.15),
  }),
  ex({
    id: 'chainMaster', name: '连锁大师', glyph: '链', color: 0x8fdcff, maxStacks: 2,
    flavor: '一道雷劈下去，整条长路都亮起来。',
    effect: ruleEffect('chainTargetsBonus', 1),
  }),
  ex({
    id: 'fortress', name: '城防要塞', glyph: '城', color: 0x6fb7ff, maxStacks: 2,
    desc: '核心受伤降低 10%',
    flavor: '墙厚一寸，核心就多撑一息。',
    effect: ruleEffect('coreDamageTakenPct', -0.1),
  }),
];

// ---------------------------------------------------------------------------
// 模板构建函数
// ---------------------------------------------------------------------------

// 空白/自定义模板：按所选玩法生成最小可玩骨架，其余内容交由后台配置自由编排。
function buildBlank(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  const mode: GameplayMode = options.mode ?? 'standard';
  const modeDef = getGameplayMode(mode);
  applyIdentity(config, options, {
    tagline: `自定义${modeDef.name}骨架`,
    overline: '自定义纪元 · 新作启程',
    heroRole: '初行者',
    victoryTitle: '试炼完成',
    victorySub: '你亲手编排的挑战已顺利通关，继续打磨更多内容吧。',
    defeatTitle: '试炼中止',
    defeatSub: '调整玩法规则与数值后，再来挑战一次。',
  });
  applyRules(config, mode);
  // 牌组与赌坊玩法在运行期依赖对应规则组启用，空白骨架按所选玩法补启所需规则组，避免退化为普通波次战斗。
  if (mode === 'deck') withRules(config, 'deck');
  if (mode === 'gamble') withRules(config, 'gamble');
  if (mode === 'bossrush') {
    config.waves = pacedWaves([
      { theme: '初试强敌', entries: [enemy('crawler', 3, 0.5, 0.35, true), boss('golem', 1.4)] },
      { theme: '再战强敌', entries: [enemy('archer', 3, 0.5, 0.4), boss('warden', 1.4)] },
      { theme: '终战强敌', entries: [enemy('assassin', 2, 0.5, 0.4, true), boss('matriarch', 1.4)] },
    ]);
  } else {
    config.waves = pacedWaves([
      {
        theme: mode === 'bounty' ? '契约 · 初试身手' : '初试身手',
        entries: [enemy('crawler', 5, 0.6, 0.45), enemy('archer', 1, 1.6, 0.6)],
      },
      {
        theme: mode === 'bounty' ? '契约 · 敌潮渐起' : '敌潮渐起',
        entries: [enemy('crawler', 7, 0.6, 0.4), enemy('archer', 2, 2.4, 0.6)],
      },
      {
        theme: mode === 'bounty' ? '契约 · 首战强敌' : '首战强敌',
        entries: [enemy('crawler', 5, 0.5, 0.4), enemy('brute', 1, 1.5, 0.5), boss('golem', 1.6)],
      },
    ]);
  }
  return config;
}

// 标准模板：直接沿用基板 20 波、4 首领与 24 项基础恩赐，叠加波次节奏、专属恩赐与剧情文案。
function buildStandard(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '标准 20 波构筑远征',
    overline: '余烬纪元 · 裂隙再临',
    heroRole: '余烬行者',
    victoryTitle: '裂隙已封印',
    victorySub: '深渊的哀嚎归于沉寂，余烬重燃为王座之光。',
    defeatTitle: '余烬熄灭',
    defeatSub: '倒下的只是躯壳，余烬会在下一次征战中重燃。',
    intro: '余烬纪元的第一百个冬天，裂隙在王座下重新裂开。\n你从灰里拾起一柄仍在发烫的剑，身后的城邦只剩下最后一盏灯。\n踏过二十重潮汐，把裂缝重新缝上——这是余烬行者唯一的路。',
    ending: '裂隙的哀嚎在第二十道门前停住，余烬凝成新的王座。\n你把剑插回灰里，听见远处有人重新点起了灯。',
  });
  applyRules(config, 'standard', {
    altarInterval: 4,
    killStreakStep: 15,
    eliteAffixEnabled: true,
    waveEventsEnabled: true,
  });
  withRules(config, 'pacing', {
    eliteWaves: [4, 9, 14],
    bossWave: 20,
    breatherAfterWave: 5,
    breatherEnabled: true,
  });
  withRules(config, 'lootRules');
  tuneScaling(config, { enemyHpPerWave: 0, enemyDamagePerWave: 0 });
  const waves = config.waves.map(cloneWave);
  waves[0] = pacedWave({
    theme: waves[0].theme,
    narrator: waves[0].narrator,
    entries: [enemy('crawler', 4, 0.8, 0.5), enemy('archer', 1, 2.4, 0.6)],
  });
  config.waves = waves;
  ensureBoss(config, 'golem', 'warden', 'matriarch', 'overlord');
  addExclusiveBoons(config, STANDARD_EXCLUSIVE);
  return config;
}

// 无尽回廊模板：八波一轮循环往复，轮末六位首领轮换坐镇，轮次倍率、词缀、宝箱与撤离结算全部开启。
function buildEndless(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '八波轮回 · 无尽强化',
    overline: '无尽试炼 · 回廊轮回',
    heroName: '循回者',
    heroRole: '循回者',
    subtitle: '回廊没有尽头，每一轮轮回都在等你走得更远。',
    victoryTitle: '轮回归寂',
    victorySub: '回廊的尽头被暂时封住，但轮回仍在等待下一位挑战者。',
    defeatTitle: '止步回廊',
    defeatSub: '回廊没有尽头，下一次冲锋会走得更远。',
    intro: '回廊没有门，只有一段走不完的楼梯。\n每一步都会回到相似的风景，只是墙上的火把换了一种颜色。\n走到尽头的人会看见宝箱——也会被问到：还要再走一轮吗？',
    ending: '你选择带着分数离开，回廊在身后继续旋转。\n最高处刻着你的名字，和一行小字：这里没有尽头，只有更远的轮回。',
  });
  tunePlayer(config, { xpBase: 26, xpExponent: 1.34, levelHealPct: 0.18, waveHealPct: 0.09 });
  tuneScaling(config, {
    enemyHpPerWave: 0,
    enemyDamagePerWave: 0,
    enemyXpPerWave: 0.05,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.45,
    eliteXpMult: 3.2,
    eliteSpeedMult: 1.05,
    bossHpMult: 1.7,
    bossDamageMult: 1.15,
  });
  tuneLoot(config, { bagCap: 40, goldPerWave: 0.32, bossItemCount: 6, eliteLuck: 36, bossLuck: 65 });
  config.waves = pacedWaves([
    {
      theme: '回廊初探',
      narrator: '回廊总在尽头重新开始，别停下脚步。',
      entries: [enemy('crawler', 5, 0.8, 0.45), enemy('archer', 2, 2.2, 0.6)],
    },
    { theme: '余烬回响', entries: [enemy('crawler', 4, 0.6, 0.4), enemy('bomber', 2, 1.8, 0.5), enemy('shaman', 1, 3.1, 0.5)] },
    { theme: '裂殖回廊', entries: [enemy('splitter', 2, 0.8, 0.7), enemy('brute', 1, 1.8, 0.5), enemy('archer', 3, 2.8, 0.5)] },
    {
      theme: '霜风前哨',
      entries: [
        enemy('flyer', 2, 0.8, 0.6),
        enemy('crawler', 4, 1.6, 0.4),
        enemy('assassin', 2, 2.6, 0.6),
        enemy('brute', 1, 3.6, 0.5, true),
      ],
    },
    {
      theme: '图腾低语',
      entries: [enemy('totem', 1, 0.7, 0.5), enemy('shaman', 1, 1.6, 0.5), enemy('crawler', 5, 2.4, 0.4), enemy('archer', 2, 3.6, 0.5)],
    },
    {
      theme: '熔核余温',
      entries: [enemy('bomber', 3, 0.6, 0.5), enemy('brute', 2, 1.8, 0.7), enemy('splitter', 2, 3.0, 0.6), enemy('shaman', 1, 4.0, 0.5)],
    },
    {
      theme: '群魔乱舞',
      entries: [
        enemy('crawler', 5, 0.5, 0.35),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.4, 0.5),
        enemy('archer', 2, 3.4, 0.5),
        enemy('shaman', 1, 4.2, 0.5),
      ],
    },
    {
      theme: '回廊尽头',
      narrator: '每一轮的尽头，都有一位旧王守门。',
      entries: [
        enemy('brute', 1, 0.8, 0.5, true),
        enemy('splitter', 1, 1.6, 0.6, true),
        enemy('archer', 3, 2.4, 0.45),
        enemy('totem', 1, 3.4, 0.5),
      ],
    },
  ]);
  applyRules(config, 'endless', {
    endlessExtraPerCycle: 2,
    endlessElitePerCycle: 1,
    endlessBossEnabled: true,
    altarEnabled: true,
    altarInterval: 4,
    killStreakEnabled: true,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
    combatStyle: 'ember',
    obstacleCount: 3,
  });
  withRules(config, 'endlessCycle');
  // 无尽轮回的成长由 endlessCycle 按轮次统一计算，pacing 不再叠加每波生命/伤害成长，避免双重指数膨胀。
  withRules(config, 'pacing', { bossWave: 8, hpGrowthPerWave: 1, dmgGrowthPerWave: 1, speedGrowthPerWave: 0 });
  withRules(config, 'lootRules');
  ensureBoss(config, 'golem', 'warden', 'matriarch', 'arbiter', 'mirage', 'overlord');
  addExclusiveBoons(config, ENDLESS_EXCLUSIVE);
  return config;
}

// 生成四波首领连战编排，供首领连战模板与编辑器一键修复波次共用（每波 4 名护卫小怪）。
export function buildBossRushWaveDefs(): WaveDef[] {
  return pacedWaves([
    {
      theme: '熔核试炼',
      entries: [enemy('crawler', 3, 0.5, 0.3, true), enemy('brute', 1, 0.8, 0.5), boss('golem', 1.4)],
    },
    {
      theme: '霜狱试炼',
      entries: [enemy('archer', 3, 0.4, 0.4), enemy('shaman', 1, 0.6, 0.5), boss('warden', 1.4)],
    },
    {
      theme: '虚空试炼',
      entries: [enemy('assassin', 3, 0.4, 0.4, true), enemy('archer', 1, 0.7, 0.4), boss('matriarch', 1.4)],
    },
    {
      theme: '深渊终试',
      entries: [
        enemy('brute', 1, 0.4, 0.5, true),
        enemy('shaman', 1, 0.6, 0.5),
        enemy('assassin', 2, 0.8, 0.35),
        boss('overlord', 1.5),
      ],
    },
  ]);
}

// 首领连战模板：四波四王，击杀回复 30% 生命并从六种连战祝福中三选一，半血进入阶段 2。
function buildBossRush(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '四王试炼 · 连战祝福',
    overline: '首领连战 · 四王试炼',
    heroRole: '弑王挑战者',
    victoryTitle: '四王伏诛',
    victorySub: '四座王座尽数倾覆，试炼场的钟声为你而鸣。',
    defeatTitle: '挑战中止',
    defeatSub: '王座仍在等待下一位挑战者。',
    intro: '四座王座上的名字早已被遗忘，只剩钟声每隔百年敲响一次。\n试炼场不设小径——每一层都有一头王在等你。\n杀掉它，拿走它的祝福，再去敲下一扇门。',
    ending: '钟声停了。四顶王冠滚落在地，你把它们排成一排，像四枚磨旧的硬币。',
  });
  config.waves = buildBossRushWaveDefs();
  tunePlayer(config, {
    baseAttack: 30,
    baseHp: 320,
    baseDefense: 10,
    baseCrit: 0.12,
    baseCritDamage: 1.75,
    attackGrowth: 3.2,
    hpGrowth: 20,
    defenseGrowth: 1,
    attackInterval: 0.42,
    moveSpeed: 285,
    qCooldown: 4.2,
    qMult: 2.4,
    qRadius: 190,
    eCooldown: 6.8,
    eMult: 2.8,
    eSpeed: 730,
    dashCooldown: 1.6,
    xpBase: 26,
    xpExponent: 1.3,
    levelHealPct: 0.22,
    waveHealPct: 0.12,
    bossHealPct: 0.35,
  });
  tuneScaling(config, {
    enemyHpPerWave: 0,
    enemyDamagePerWave: 0,
    enemyXpPerWave: 0.06,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.5,
    eliteXpMult: 4,
    eliteSpeedMult: 1.06,
  });
  tuneLoot(config, {
    bagCap: 36,
    goldMultiplier: 1.25,
    baseGoldMin: 5,
    baseGoldMax: 9,
    goldPerWave: 0.35,
    eliteGoldMult: 3.2,
    itemDropChance: 0.28,
    bruteItemChance: 0.4,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 38,
    bossLuck: 70,
    bossItemCount: 8,
  });
  applyRules(config, 'bossrush', {
    bossRushHealPct: 0.3,
    bossRushBlessingEnabled: true,
    altarEnabled: false,
    waveEventsEnabled: false,
  });
  withRules(config, 'bossRush', {
    blessingEnabled: true,
    blessingChoiceCount: 3,
    phase2Enabled: true,
    phase2AtPct: 0.5,
    phase2Haste: 0.1,
    phase2Move: 0.1,
    bossRushTransitionSeconds: 1.2,
    phase2TransitionSeconds: 1.2,
  });
  withRules(config, 'pacing', { bossWave: 4, eliteWaves: [], breatherEnabled: false });
  withRules(config, 'lootRules');
  ensureBoss(config, 'golem', 'warden', 'matriarch', 'overlord');
  addExclusiveBoons(config, BOSSRUSH_EXCLUSIVE);
  return config;
}

// 千军割草模板：16 波高密度怪潮，击杀叠加疾风连杀层数，5/10/15 层触发档位效果。
function buildHorde(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '16 波怪潮 · 自动挥砍',
    overline: '千军割草 · 潮汐狂潮',
    heroRole: '疾风猎手',
    victoryTitle: '潮汐平息',
    victorySub: '十六波狂潮尽数斩落，战场只剩你的余烬。',
    defeatTitle: '被潮水淹没',
    defeatSub: '重整旗鼓，下一轮挥砍会更快。',
    intro: '潮水一样的兽群漫过原野，没人数得清它们有多少只。\n你只需要比它们更快。\n杀得越快，风就越听你的话——别让风停下来。',
    ending: '最后一波潮水退去，原野上只剩你的脚印和满地余烬。\n风还在吹，它记得你的名字。',
  });
  tunePlayer(config, {
    baseAttack: 28,
    baseHp: 260,
    attackGrowth: 3.2,
    hpGrowth: 18,
    attackInterval: 0.34,
    moveSpeed: 320,
    qCooldown: 3.8,
    qMult: 1.85,
    qRadius: 210,
    eCooldown: 6,
    eMult: 2.2,
    eSpeed: 720,
    dashCooldown: 1.4,
    dashDuration: 0.18,
    xpBase: 42,
    xpExponent: 1.55,
    // 千军割草强调正面割草与连杀维持：压低升级/清波回复，避免站桩靠回复拖过整局。
    levelHealPct: 0.05,
    waveHealPct: 0.02,
    comboWindow: 1.15,
    attackSpeedCap: 3.2,
    moveSpeedCap: 1.9,
  });
  tuneScaling(config, {
    // 敌人随波次更明显地变硬变痛，配合中后期远程编成，让站桩不躲箭的玩法无法通关。
    enemyHpPerWave: 0.26,
    enemyDamagePerWave: 0.6,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.6,
    eliteDamageMult: 1.5,
    eliteXpMult: 3.2,
    eliteSpeedMult: 1.06,
  });
  tuneLoot(config, {
    bagCap: 36,
    goldPerWave: 0.3,
    itemDropChance: 0.32,
    healthDropChance: 0.12,
    healthHealPct: 0.14,
    eliteLuck: 30,
    bossLuck: 55,
    bossItemCount: 6,
  });
  config.waves = pacedWaves([
    { theme: '微风起', entries: [enemy('crawler', 10, 0.5, 0.32)] },
    {
      theme: '群兽初鸣',
      entries: [enemy('crawler', 8, 0.5, 0.3), enemy('swarmling', 6, 1.8, 0.35), enemy('archer', 2, 3, 0.6)],
    },
    {
      theme: '虫群渐密',
      entries: [enemy('swarmling', 10, 0.5, 0.3), enemy('leaper', 3, 2, 0.5), enemy('bomber', 3, 3.2, 0.5)],
    },
    {
      theme: '精英群',
      event: 'bloodmoon',
      entries: [
        enemy('brute', 2, 0.5, 0.8, true),
        enemy('assassin', 2, 1.4, 0.5, true),
        enemy('swarmling', 8, 2.4, 0.3),
        enemy('archer', 4, 3, 0.55),
        enemy('leaper', 4, 3.6, 0.5),
      ],
    },
    {
      theme: '风隙小潮',
      entries: [enemy('crawler', 8, 0.5, 0.4), enemy('archer', 5, 1.6, 0.55), enemy('flyer', 4, 2.8, 0.5)],
    },
    {
      theme: '跃影穿行',
      entries: [enemy('leaper', 6, 0.5, 0.45), enemy('assassin', 3, 1.8, 0.5), enemy('crawler', 6, 3, 0.35)],
    },
    {
      theme: '暗潮涌起',
      entries: [
        enemy('swarmling', 12, 0.5, 0.28),
        enemy('leaper', 6, 2, 0.45),
        enemy('shaman', 2, 3.4, 0.8),
        enemy('flyer', 5, 4.2, 0.45),
      ],
    },
    {
      theme: '主母降临',
      event: 'bloodmoon',
      entries: [enemy('swarmling', 10, 0.5, 0.28), enemy('leaper', 5, 2, 0.45), boss('golem', 1.4)],
    },
    {
      theme: '狂潮再起',
      entries: [enemy('leaper', 8, 0.5, 0.4), enemy('assassin', 5, 2, 0.45), enemy('flyer', 6, 3.4, 0.45), enemy('archer', 4, 4.4, 0.5)],
    },
    {
      theme: '骨潮翻涌',
      entries: [enemy('swarmling', 14, 0.5, 0.26), enemy('brute', 3, 2.2, 0.8), enemy('shaman', 2, 3.4, 0.8)],
    },
    {
      theme: '利爪风暴',
      entries: [enemy('assassin', 7, 0.5, 0.42), enemy('leaper', 8, 2, 0.4), enemy('archer', 7, 3.6, 0.5)],
    },
    {
      theme: '精英割草',
      event: 'goldrain',
      entries: [
        enemy('brute', 3, 0.5, 0.75, true),
        enemy('assassin', 3, 1.4, 0.45, true),
        enemy('leaper', 6, 2.6, 0.4),
        enemy('flyer', 5, 3.4, 0.45),
        enemy('swarmling', 10, 4, 0.28),
      ],
    },
    {
      theme: '熔火余波',
      entries: [
        enemy('swarmling', 16, 0.5, 0.24),
        enemy('bomber', 6, 2.2, 0.4),
        enemy('leaper', 6, 3.6, 0.4),
        enemy('shaman', 3, 4.6, 0.8),
        enemy('archer', 5, 5.2, 0.5),
      ],
    },
    {
      theme: '割草之巅',
      entries: [
        enemy('leaper', 10, 0.5, 0.36),
        enemy('assassin', 6, 2, 0.42),
        enemy('flyer', 8, 3.4, 0.42),
        enemy('brute', 3, 4.6, 0.75),
      ],
    },
    {
      theme: '终局倒计时',
      entries: [
        enemy('swarmling', 18, 0.5, 0.22),
        enemy('leaper', 10, 2.2, 0.36),
        enemy('brute', 4, 3.8, 0.75, true),
        enemy('shaman', 3, 5, 0.8),
        enemy('flyer', 6, 5.4, 0.45),
      ],
    },
    {
      theme: '深渊君王',
      event: 'bloodmoon',
      entries: [enemy('swarmling', 12, 0.5, 0.26), enemy('leaper', 6, 1.8, 0.4), boss('overlord', 1.2)],
    },
  ]);
  applyRules(config, 'standard', {
    combatStyle: 'ember',
    obstacleCount: 3,
    altarInterval: 4,
    eliteAffixEnabled: true,
    waveEventsEnabled: true,
  });
  // 千军割草沿用旧线性成长 enemyHpPerWave 0.10；pacing 只提供喘息、提前开波与波次预告，成长倍率保持 1。
  withRules(config, 'pacing', {
    enemyHpBaseMul: 1,
    hpGrowthPerWave: 1,
    dmgGrowthPerWave: 1,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 4,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.2,
    eliteWaves: [4, 12],
    bossWave: 16,
    earlyCallEnabled: true,
    earlyCallBonus: 0.2,
    previewEnabled: true,
    clearGoldBase: 20,
    clearGoldGrowth: 4,
    clearHealPct: 0.05,
  });
  withRules(config, 'killRush', { waveCount: 16 });
  withRules(config, 'lootRules');
  ensureEnemy(config, 'swarmling', 'leaper');
  ensureBoss(config, 'golem', 'overlord');
  addExclusiveBoons(config, HORDE_EXCLUSIVE);
  return config;
}

// 守护核心模板：回环迷径 16 个建塔点（含高地、超载与富矿特殊塔位）、四塔种自由建塔，10 波定稿压力曲线与深渊终主。
function buildDefense(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '回环迷径 · 塔防指挥室',
    overline: '核心守卫 · 塔防试炼',
    heroName: '塔防指挥官',
    heroRole: '塔防指挥官',
    subtitle: '坐镇指挥所，沿回环迷径抢占高地、超载与富矿塔位，布置四系防御塔守住城邦中央的核。',
    victoryTitle: '核心无恙',
    victorySub: '全部来敌已被击退，核心的辉光依旧明亮。',
    defeatTitle: '核心崩毁',
    defeatSub: '敌人淹没了核心，重整防线再战一次。',
    intro: '城邦的心脏是一枚悬在广场中央的核，它一跳，城墙上的灯就亮一次。\n敌人从北边的旧路涌来，它们不看你——只想熄灭那枚核。\n沿着路线建起塔，把它们一只只留在路上。',
    ending: '最后一只怪物倒在核心前，核的光重新照亮了整座城。\n你听见塔楼上的齿轮又开始转动，像一首很慢的歌。',
  });
  applyRules(config, 'defense', { coreHp: 1500, coreRegen: 0 });
  withRules(config, 'tower', {
    path: 'spiral',
    spotCount: 16,
    startGold: 160,
    enabledKinds: ['arrow', 'rapid', 'cannon', 'frost'],
    previewEnabled: true,
    playerDamageScale: 0.6,
    upgradeCostPct: [0.8, 1.6],
    firstTowerDiscountPct: 0.5,
    spotCoverageMin: 480,
    clearBonusBase: 8,
    clearBonusGrowth: 1,
  });
  withRules(config, 'pacing', {
    enemyHpBaseMul: 5,
    hpGrowthPerWave: 1.22,
    dmgGrowthPerWave: 1.08,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.2,
    eliteWaves: [4],
    bossWave: 10,
    earlyCallEnabled: true,
    earlyCallBonus: 0.2,
    previewEnabled: true,
    clearGoldBase: 0,
    clearGoldGrowth: 0,
    clearHealPct: 0,
  });
  withRules(config, 'lootRules');
  // 回环迷径 3700px（旧走廊 1035.8px 的 3.57 倍）带来更长暴露时间：enemyHpBaseMul 5（规则上限）、bossHpMult 1.2 让贪心基线 16 塔满核心通关且最大压力 ≤ 0.9；击杀金币基线 2–4。
  tuneScaling(config, { enemyHpPerWave: 0, enemyDamagePerWave: 0, bossHpMult: 1.2 });
  tuneLoot(config, { baseGoldMin: 2, baseGoldMax: 4 });
  config.waves = pacedWaves([
    { theme: '旧路初潮', entries: [enemy('crawler', 10, 0.4, 0.62)] },
    { theme: '弓影随行', entries: [enemy('crawler', 8, 0.4, 0.6), enemy('archer', 6, 2.4, 0.8)] },
    { theme: '疾步突袭', entries: [enemy('crawler', 8, 0.4, 0.55), enemy('runner', 8, 1.6, 0.45)] },
    {
      theme: '铁壁小队',
      entries: [enemy('runner', 6, 0.4, 0.4), enemy('shieldbearer', 3, 1.8, 1.1), enemy('shieldbearer', 1, 4.6, 1, true)],
    },
    { theme: '熔核压境', entries: [enemy('crawler', 6, 0.4, 0.6), boss('golem', 2.4)] },
    { theme: '风隙', entries: [enemy('crawler', 10, 0.4, 0.6)] },
    {
      theme: '空陆并进',
      entries: [enemy('crawler', 6, 0.4, 0.55), enemy('archer', 4, 1.6, 0.8), enemy('brute', 2, 3, 1.3), enemy('flyer', 4, 4.4, 0.7)],
    },
    { theme: '重盾洪流', entries: [enemy('shieldbearer', 4, 0.4, 1), enemy('archer', 6, 1.8, 0.7), enemy('runner', 8, 3.8, 0.4)] },
    { theme: '战鼓雷鸣', entries: [enemy('brute', 3, 0.4, 1.1), enemy('shaman', 3, 2.2, 1.1), enemy('runner', 10, 4, 0.38)] },
    { theme: '深渊终主', entries: [enemy('shieldbearer', 3, 0.4, 1.1), enemy('archer', 5, 1.8, 0.8), boss('overlord', 4.6)] },
  ]);
  ensureEnemy(config, 'runner', 'shieldbearer');
  ensureBoss(config, 'golem', 'overlord');
  addExclusiveBoons(config, DEFENSE_EXCLUSIVE);
  // 核心守卫圣遗物：开局携带幸运熔炉，其余四枚可在局内获取，规则加成经 ruleBonus 生效。
  addExclusiveBoons(config, TOWER_RELICS);
  return config;
}

// 绝境求生模板：90 秒时间轴生存，三档补给、精英潮与环形弹幕全开，归零清场即胜。
function buildSurvival(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '90 秒自动射击 · 三档补给',
    overline: '永夜弹幕 · 生存倒计时',
    heroRole: '永夜行者',
    subtitle: '自动射击会锁定最近敌人，你只需要走位、吃补给，撑到倒计时归零。',
    victoryTitle: '撑过永夜',
    victorySub: '倒计时归零，弹幕散尽，你仍站在光里。',
    defeatTitle: '永夜吞没',
    defeatSub: '黎明只差一线，下次再撑久一点。',
    intro: '永夜降临后的第九十天，城外的一切都会移动。\n你在一座废弃的钟楼下撑开灯，倒计时从 90 开始。\n撑到归零，黎明会替你把它们赶回去。',
    ending: '倒计时归零的那一瞬，钟楼顶上的灯闪了一下。\n弹幕散尽，你听见很久没听过的声音——远处有人在敲晨钟。',
  });
  applyRules(config, 'survival', {
    survivalSeconds: 90,
    survivalInterval: 0.78,
    survivalBatch: 5,
    survivalEnemyCap: 60,
    survivalSupplyEnabled: true,
    survivalEliteSurgeEnabled: true,
    survivalBarrageEnabled: true,
    combatStyle: 'bow',
    altarEnabled: false,
    waveEventsEnabled: false,
    eliteAffixEnabled: true,
  });
  withRules(config, 'survivalTimeline', {
    // 永夜弹幕提前到 55% 进度开场并加密到 2.6 秒一轮，配合收拢式环形弹幕形成持续走位压力。
    barrageStartPct: 0.55,
    barrageInterval: 2.6,
    barrageCount: 16,
    barrageGapDeg: 50,
    barrageBulletDamage: 24,
    contactCap: 8,
    supplyHealPct: 0.12,
  });
  withRules(config, 'lootRules');
  config.waves = pacedWaves([
    { theme: '游魂试探', entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 2, 1.4, 0.6)] },
    { theme: '箭雨压境', entries: [enemy('archer', 4, 0.6, 0.5), enemy('crawler', 3, 2, 0.4), enemy('bomber', 2, 3.4, 0.5)] },
    { theme: '暗影穿插', entries: [enemy('assassin', 3, 0.6, 0.5), enemy('archer', 3, 2, 0.55), enemy('shaman', 1, 3.4, 0.8)] },
    { theme: '秽语终潮', entries: [enemy('shaman', 2, 0.8, 0.8), enemy('archer', 4, 2.2, 0.5), enemy('brute', 2, 4, 0.8)] },
  ]);
  tunePlayer(config, {
    baseHp: 260,
    baseAttack: 25,
    attackInterval: 0.44,
    moveSpeed: 290,
    dashCooldown: 1.7,
    dashDuration: 0.19,
    // 永夜求生依赖走位与闪避：升级只做小幅回复，主要续航来自空投补给与拾取。
    levelHealPct: 0.05,
    xpBase: 56,
    xpExponent: 1.65,
    qCooldown: 4.4,
    eCooldown: 7,
  });
  // 敌人随进度波次更明显地成长：站桩吃满弓手齐射会被迅速击穿，走位与破晓闪避才是主要生存手段。
  tuneScaling(config, {
    enemyHpPerWave: 0.4,
    enemyDamagePerWave: 1.8,
  });
  tuneLoot(config, {
    healthDropChance: 0.14,
    healthHealPct: 0.15,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    goldMultiplier: 1.15,
  });
  addExclusiveBoons(config, SURVIVAL_EXCLUSIVE);
  return config;
}

// 悬赏猎人模板：搜打撤三局撤离，5 个搜刮点、8+2 背包、营地四项消费与悬赏目标全接入。
function buildBounty(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '搜刮撤离 · 悬赏猎场',
    overline: '悬赏猎人 · 搜打撤',
    heroRole: '悬赏猎人',
    subtitle: '搜刮、撤离、活着回来——这就是猎人的规矩。',
    victoryTitle: '满载而归',
    victorySub: '三次撤离全部成功，营地的灯为你亮到天明。',
    defeatTitle: '葬身废墟',
    defeatSub: '废土吞没了这次行程，好在下一次还有机会。',
    intro: '裂隙撕开的那一夜，城邦的金库和怪物一起被卷进了废土。\n猎人营地在废墟边缘支起了灯：进去的人带回战利品，带不回来的人留下名字。\n搜刮、撤离、活着回来——这就是猎人的规矩。',
    ending: '你把最后一只箱子放上营地的柜台，里面装着别人不敢来拿的东西。\n营地的灯照在你身上，有人在背后小声说：又是他活着回来了。',
  });
  applyRules(config, 'bounty', { combatStyle: 'bow', obstacleCount: 3 });
  withRules(config, 'extraction', { raidsToWin: 3, lootPoints: 5, campEnabled: true });
  withRules(config, 'lootRules');
  tunePlayer(config, {
    baseAttack: 28,
    baseHp: 270,
    moveSpeed: 290,
    dashCooldown: 1.6,
    dashDuration: 0.19,
    levelHealPct: 0.18,
  });
  tuneLoot(config, {
    goldMultiplier: 1.3,
    eliteItemChance: 1,
    eliteLuck: 40,
    healthDropChance: 0.12,
  });
  config.waves = pacedWaves([
    {
      theme: '锈铁废墟',
      entries: [enemy('scavenger', 4, 0.6, 0.5), enemy('hound', 3, 1.8, 0.55), enemy('gunner', 2, 3.2, 0.7)],
    },
    {
      theme: '猎犬巡道',
      entries: [enemy('scavenger', 4, 0.6, 0.48), enemy('hound', 4, 1.8, 0.5), enemy('gunner', 3, 3.2, 0.65), enemy('archer', 2, 4.4, 0.6)],
    },
    {
      theme: '犬王巢穴',
      entries: [
        enemy('scavenger', 5, 0.6, 0.45),
        enemy('hound', 4, 1.6, 0.5),
        enemy('gunner', 3, 2.8, 0.65),
        boss('houndmaster', 1.4),
      ],
    },
  ]);
  ensureEnemy(config, 'scavenger', 'hound', 'gunner');
  ensureBoss(config, 'houndmaster');
  // 悬赏猎人专属恩赐：以专属贪婪替换基础贪婪（同编号原位替换），共 5 枚。
  addExclusiveBoons(config, EXTRACTION_BOONS);
  // 悬赏猎人圣遗物：开局携带猎神像，其余三枚可在局内获取。
  addExclusiveBoons(config, BOUNTY_RELICS);
  return config;
}

// 灵火护送模板：灵弓流派护送灵火推过三段长夜，检查点、回滚、加时与最终段督军守门全开。
function buildEscort(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '护火自动射击 · 三段长夜',
    overline: '长夜行灯 · 护送灵火',
    heroName: '引火者',
    heroRole: '引火者',
    subtitle: '守在灵火旁自动开火推车，护着这簇火走完长夜。',
    victoryTitle: '灵火抵岸',
    victorySub: '灵火安然抵达长夜尽头，黑暗退散，余温照亮归途。',
    defeatTitle: '灯火熄灭',
    defeatSub: '灵火在风中熄灭，但火种仍留在你的掌心。',
    intro: '长夜吞没了整片原野，只有一簇灵火尚未熄灭。\n敌人循着光而来，它们不在乎你——只想吹灭那点火。\n护着它穿过三段长夜，走到黎明该出现的地方。',
    ending: '灵火落入长夜尽头的灯台，原野上亮起第二颗太阳。\n你回头望了一眼来路，黑暗里已开满了细小的光。',
  });
  applyRules(config, 'escort', {
    combatStyle: 'bow',
    obstacleCount: 2,
    escortDuration: 90,
    escortFlameHp: 1000,
    escortSpawnInterval: 1.4,
    escortSpawnBatch: 3,
    altarEnabled: false,
    waveEventsEnabled: false,
    eliteAffixEnabled: true,
  });
  withRules(config, 'escortPush');
  withRules(config, 'lootRules');
  config.waves = pacedWaves([
    {
      theme: '荒原夜行',
      entries: [enemy('crawler', 5, 0.7, 0.45), enemy('lampkiller', 1, 2.2, 0.8), enemy('archer', 2, 3.2, 0.6)],
    },
    {
      theme: '裂翼盘旋',
      entries: [enemy('flyer', 4, 0.7, 0.5), enemy('lampkiller', 2, 1.8, 0.7), enemy('crawler', 5, 2.8, 0.4), enemy('archer', 2, 4.2, 0.6)],
    },
    {
      theme: '软泥阻路',
      entries: [enemy('splitter', 4, 0.7, 0.55), enemy('lampkiller', 2, 2, 0.7), enemy('flyer', 3, 3.2, 0.5), enemy('shaman', 1, 4.2, 0.8)],
    },
    {
      theme: '长夜守门',
      entries: [
        enemy('lampkiller', 3, 0.7, 0.65),
        enemy('archer', 3, 1.8, 0.55),
        enemy('brute', 2, 3, 0.8),
        boss('warden', 1.8),
      ],
    },
  ]);
  tunePlayer(config, {
    baseAttack: 26,
    baseHp: 240,
    baseCrit: 0.14,
    baseCritDamage: 1.65,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.4,
    moveSpeed: 300,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.4,
    eMult: 2.4,
    eSpeed: 720,
    dashCooldown: 1.6,
    dashDuration: 0.18,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 26,
    xpExponent: 1.34,
  });
  tuneLoot(config, {
    goldMultiplier: 1.15,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 32,
    bossLuck: 55,
    bossItemCount: 6,
  });
  // 护送玩法中敌人绕过主角直扑灵火，放缓旧版线性成长与精英血量，避免后期远程怪堆积后灵火被瞬间清空。
  tuneScaling(config, {
    enemyHpPerWave: 0.09,
    enemyDamagePerWave: 0.05,
    eliteHpMult: 1.8,
    eliteDamageMult: 1.2,
  });
  ensureEnemy(config, 'lampkiller');
  ensureBoss(config, 'warden');
  addExclusiveBoons(config, ESCORT_EXCLUSIVE);
  return config;
}

// 据点争夺模板：影刃流派在 150 秒内争夺两处阵眼，双阵加成、首占奖励、加时赛与机关裁决者全开。
function buildCapture(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '阵眼自动射击 · 双阵争夺',
    overline: '据点争夺 · 暗夜夺阵',
    heroName: '影刃',
    heroRole: '影刃',
    subtitle: '站进未占领的阵眼会自动御敌，清空敌人守住读条，限时夺下所有据点。',
    victoryTitle: '阵眼尽夺',
    victorySub: '全部据点亮起你的印记，暗夜战场的节奏由你掌控。',
    defeatTitle: '阵眼失守',
    defeatSub: '时限耗尽，据点仍在敌潮中明灭不定。',
    intro: '城邦的阵眼被敌潮占据，每一处都涌出新的爪牙。\n你带着一柄影刃潜入夜色，要在天亮前夺回所有阵眼。\n站进阵眼就会自动御敌——清干净，守住那道读条，时间不站在你这边。',
    ending: '最后一处阵眼亮起幽紫的印记，敌潮像退去的潮水般消散。\n你甩去刃上的暗影，在天亮前隐入城邦的屋檐。',
  });
  applyRules(config, 'capture', {
    combatStyle: 'shadow',
    obstacleCount: 2,
    captureZones: 2,
    captureSeconds: 12,
    captureRadius: 118,
    captureTimeLimit: 150,
    captureSpawnInterval: 1.6,
    altarEnabled: false,
    waveEventsEnabled: false,
    eliteAffixEnabled: true,
  });
  withRules(config, 'captureScore');
  withRules(config, 'lootRules');
  config.waves = pacedWaves([
    { theme: '外环哨影', entries: [enemy('crawler', 5, 0.7, 0.42), enemy('bannerman', 1, 1.8, 0.8), enemy('archer', 2, 3, 0.6)] },
    {
      theme: '暗巷伏兵',
      entries: [enemy('assassin', 3, 0.7, 0.5), enemy('bannerman', 1, 1.8, 0.8), enemy('flyer', 3, 2.8, 0.5), enemy('crawler', 4, 3.8, 0.4)],
    },
    {
      theme: '裂殖沼泽',
      entries: [enemy('splitter', 4, 0.7, 0.55), enemy('bannerman', 2, 2, 0.8), enemy('archer', 3, 3, 0.55), enemy('shaman', 1, 4, 0.8)],
    },
    {
      theme: '图腾祭坛',
      entries: [
        enemy('totem', 2, 0.8, 1.4),
        enemy('bannerman', 2, 1.8, 0.8),
        enemy('brute', 2, 2.8, 0.8),
        enemy('assassin', 3, 3.8, 0.5),
        boss('arbiter', 1.8),
      ],
    },
  ]);
  tunePlayer(config, {
    baseAttack: 25,
    baseHp: 230,
    baseCrit: 0.16,
    baseCritDamage: 1.8,
    attackGrowth: 3,
    hpGrowth: 16,
    attackInterval: 0.4,
    moveSpeed: 305,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    dashSpeed: 1180,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.2,
    eMult: 2.4,
    eSpeed: 720,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 25,
    xpExponent: 1.33,
  });
  tuneLoot(config, {
    goldMultiplier: 1.2,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 34,
    bossLuck: 58,
    bossItemCount: 7,
  });
  ensureEnemy(config, 'bannerman');
  ensureBoss(config, 'arbiter');
  addExclusiveBoons(config, CAPTURE_EXCLUSIVE);
  return config;
}

// 命运之门模板：12 波选门构筑，5/10 波分段稀有度，跳过/刷新/放逐、诅咒门与 10 枚共鸣恩赐全开。
function buildGate(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '十二波选门构筑 · 共鸣恩赐',
    overline: '万门回廊 · 命运抉择',
    heroName: '推门者',
    heroRole: '推门者',
    subtitle: '每清一波推开一扇门，恩赐、财富或诅咒都由你亲手选择。',
    victoryTitle: '门后黎明',
    victorySub: '所有命运之门在身后合拢，你推开了最后一扇通往黎明的门。',
    defeatTitle: '困于门廊',
    defeatSub: '门廊的回声渐远，下一次你会推开不一样的门。',
    intro: '万门回廊里没有风，只有一扇扇等待被推开的门。\n每扇门后都藏着馈赠，也藏着代价。\n清空拦路的敌潮，然后选择你的命运。',
    ending: '最后一扇门在身后轻轻合上，门外是久违的风和晨光。\n你回头笑了笑——那些门后的馈赠，已经成了你的一部分。',
  });
  applyRules(config, 'gate', {
    combatStyle: 'ember',
    obstacleCount: 3,
    gateChoices: 3,
    gateCurseEnabled: true,
    altarEnabled: false,
    waveEventsEnabled: true,
  });
  withRules(config, 'gateDraft');
  withRules(config, 'pacing', { bossWave: 12, eliteWaves: [], breatherEnabled: false });
  withRules(config, 'lootRules');
  tuneScaling(config, { enemyHpPerWave: 0, enemyDamagePerWave: 0 });
  const waves = config.waves.slice(0, 11).map(cloneWave);
  waves[2].event = 'goldrain';
  waves[8].event = 'hunt';
  // 第 10 波按定稿改为千面幻后守门（原默认波次第 10 波为霜狱督军）。
  waves[9] = pacedWave({ theme: '镜影门扉', entries: [boss('mirage', 1.2)] });
  const finalWave = pacedWave({ theme: '门扉尽头', event: 'bloodmoon', entries: [boss('overlord', 1.2)] });
  config.waves = [...waves, finalWave];
  tunePlayer(config, {
    baseAttack: 26,
    baseHp: 250,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.42,
    moveSpeed: 290,
    qCooldown: 4.6,
    eCooldown: 7.2,
    dashCooldown: 1.7,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    xpBase: 25,
    xpExponent: 1.33,
  });
  tuneLoot(config, {
    goldMultiplier: 1.25,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    eliteLuck: 34,
    bossLuck: 60,
    bossItemCount: 7,
    bagCap: 38,
  });
  ensureBoss(config, 'golem', 'mirage', 'overlord');
  // 命运之门专属恩赐：2 枚常规专属；10 枚共鸣由引擎固定列表 RESONANCE_BOONS 在集齐前置时自动激活，不重复写入 config.boons 以免叠加两次。
  addExclusiveBoons(config, GATE_EXCLUSIVE);
  return config;
}

// 沙漏试炼模板：210 秒限时评分，8 波来敌、两条挑战词缀与四项综合评分，通关评定 S/A/B/C。
function buildChallenge(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '限时综合评分 · 冲击 S 级',
    overline: '沙漏试炼 · 限时挑战',
    heroName: '试炼者',
    heroRole: '试炼者',
    subtitle: '倒计时开始的那一刻，每一秒都在为最终评级定价。',
    victoryTitle: '挑战达成',
    victorySub: '倒计时尚未归零，试炼榜首已刻下你的名字。',
    defeatTitle: '挑战失败',
    defeatSub: '时限或生命走到了尽头，调整构筑再来冲击更高评级。',
    intro: '试炼场的沙漏已经翻转。\n八波来敌、巨像与霜狱督军，都必须在倒计时归零前倒下。\n每多留下一秒，最终评级就更高一档。',
    ending: '倒计时停在最后一刻之前，试炼场的钟声为胜利者长鸣。',
  });
  applyRules(config, 'challenge', {
    challengeSeconds: 210,
    challengeModifierIds: ['frenzy', 'elite_invasion'],
    combatStyle: 'storm',
    obstacleCount: 2,
    altarEnabled: false,
    waveEventsEnabled: false,
  });
  withRules(config, 'challengeScore');
  withRules(config, 'pacing', { bossWave: 8, eliteWaves: [], breatherEnabled: false });
  withRules(config, 'lootRules');
  tuneScaling(config, { enemyHpPerWave: 0, enemyDamagePerWave: 0 });
  config.waves = pacedWaves([
    { theme: '初试锋芒', entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 2, 2.0, 0.5)] },
    {
      theme: '箭雨回廊',
      entries: [enemy('crawler', 4, 0.6, 0.4), enemy('archer', 3, 1.8, 0.5), enemy('flyer', 1, 3.2, 0.6)],
    },
    {
      theme: '裂殖骚动',
      entries: [enemy('splitter', 2, 0.6, 0.7), enemy('bomber', 2, 2.0, 0.5), enemy('crawler', 4, 3.0, 0.4)],
    },
    {
      theme: '熔核镇守',
      entries: [enemy('crawler', 3, 0.6, 0.4), enemy('brute', 1, 1.4, 0.5, true), enemy('shaman', 1, 2.4, 0.5), boss('golem', 3.2)],
    },
    {
      theme: '暗影突袭',
      entries: [enemy('assassin', 2, 0.6, 0.6), enemy('archer', 2, 1.6, 0.5), enemy('splitter', 2, 2.8, 0.6), enemy('totem', 1, 3.8, 0.5)],
    },
    {
      theme: '图腾召唤',
      entries: [enemy('totem', 1, 0.5, 0.5), enemy('shaman', 1, 1.2, 0.5), enemy('brute', 2, 2.0, 0.8), enemy('bomber', 3, 3.4, 0.5)],
    },
    {
      theme: '群魔乱舞',
      entries: [
        enemy('crawler', 5, 0.5, 0.35),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.4, 0.5),
        enemy('archer', 2, 3.4, 0.5),
        enemy('shaman', 1, 4.2, 0.5),
      ],
    },
    {
      theme: '霜狱终试',
      entries: [
        enemy('archer', 3, 0.6, 0.4),
        enemy('flyer', 2, 1.4, 0.5),
        enemy('assassin', 2, 2.2, 0.5),
        enemy('shaman', 1, 3.0, 0.5),
        boss('warden', 3.8),
      ],
    },
  ]);
  tunePlayer(config, {
    baseAttack: 26,
    baseHp: 240,
    attackInterval: 0.38,
    moveSpeed: 288,
    qCooldown: 4.8,
    eCooldown: 7.4,
    dashCooldown: 1.8,
    levelHealPct: 0.16,
    waveHealPct: 0.08,
    xpBase: 24,
    xpExponent: 1.32,
  });
  tuneLoot(config, {
    goldMultiplier: 1.2,
    itemDropChance: 0.26,
    eliteItemChance: 1,
    eliteLuck: 32,
    bossLuck: 58,
    bossItemCount: 7,
    bagCap: 36,
  });
  ensureBoss(config, 'golem', 'warden');
  addExclusiveBoons(config, CHALLENGE_EXCLUSIVE);
  return config;
}

// 双王轮影模板：六场同场双王按遭遇表登场，共用进攻令牌，狂暴继承招式与连战祝福全开。
function buildTwinBoss(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '同场双王 · 令牌轮转',
    overline: '双王轮影 · 连战试炼',
    heroName: '弑王挑战者',
    heroRole: '弑王挑战者',
    subtitle: '六场试炼，每场两位首领同场——他们共用一枚进攻令牌，先杀谁由你决定。',
    victoryTitle: '双王尽覆',
    victorySub: '十二位王座的咆哮尽数平息，试炼场只剩下你的呼吸声。',
    defeatTitle: '止步车轮',
    defeatSub: '令牌仍在轮转，调整构筑后再战。',
    intro: '试炼场的规则只有一条：每次推开一扇门，都会同时面对两位王。\n他们共用一枚进攻令牌，谁握着它，谁就进攻。\n看清楚令牌在谁手里，然后决定——先杀哪一个。',
    ending: '最后一枚令牌落在地上，十二顶王冠滚作一团。\n你拄着武器站在试炼场中央，听见远处传来新挑战者的脚步声。',
  });
  const twinThemes = ['熔霜双壁', '机关镜影', '熔核主母', '霜狱裁决', '幻后主母', '终焉双王'];
  config.waves = TWIN_BOSS_ENCOUNTERS.map((enc, index) =>
    pacedWave({
      theme: twinThemes[index] ?? `双王试炼 ${index + 1}`,
      entries: [boss(enc.bosses[0] as BossKind, 1.3), boss(enc.bosses[1] as BossKind, 1.3)],
    }),
  );
  tunePlayer(config, {
    baseAttack: 32,
    baseHp: 340,
    baseDefense: 10,
    baseCrit: 0.12,
    baseCritDamage: 1.75,
    attackGrowth: 3.4,
    hpGrowth: 22,
    defenseGrowth: 1.1,
    attackInterval: 0.4,
    moveSpeed: 290,
    qCooldown: 4,
    qMult: 2.5,
    qRadius: 190,
    eCooldown: 6.4,
    eMult: 2.9,
    eSpeed: 740,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    xpBase: 24,
    xpExponent: 1.3,
    levelHealPct: 0.22,
    waveHealPct: 0.1,
    bossHealPct: 0.3,
  });
  tuneScaling(config, {
    enemyHpPerWave: 0.19,
    enemyDamagePerWave: 0.1,
    enemyXpPerWave: 0.055,
    eliteHpMult: 2.4,
    eliteDamageMult: 1.4,
    eliteXpMult: 3.8,
    eliteSpeedMult: 1.05,
    bossHpMult: 0.95,
    bossDamageMult: 1.05,
  });
  tuneLoot(config, {
    bagCap: 42,
    goldMultiplier: 1.35,
    baseGoldMin: 5,
    baseGoldMax: 9,
    goldPerWave: 0.35,
    eliteGoldMult: 3.2,
    itemDropChance: 0.3,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 40,
    bossLuck: 75,
    bossItemCount: 8,
  });
  applyRules(config, 'bossrush', {
    combatStyle: 'frost',
    obstacleCount: 2,
    bossRushHealPct: 0.25,
    bossRushBlessingEnabled: true,
    altarEnabled: false,
    waveEventsEnabled: false,
  });
  withRules(config, 'bossRush', {
    blessingEnabled: true,
    blessingChoiceCount: 3,
    phase2Enabled: true,
    phase2AtPct: 0.5,
    phase2Haste: 0.1,
    phase2Move: 0.1,
    bossRushTransitionSeconds: 1.2,
    phase2TransitionSeconds: 1.2,
  });
  withRules(config, 'twinBoss', {
    tokenInterval: 3.5,
    tokenWarnTime: 0.5,
    maxSeparation: 620,
    partnerHpMul: 0.6,
    partnerDmgMul: 0.75,
    partnerGimmickEnabled: true,
    partnerGimmickWindup: 0.7,
    partnerGimmickMaxActive: 1,
    enrageHealPct: 0.3,
    enrageHaste: 0.15,
    inheritMove: true,
    encounters: 6,
  });
  withRules(config, 'lootRules');
  ensureBoss(config, 'golem', 'warden', 'arbiter', 'mirage', 'matriarch', 'overlord');
  addExclusiveBoons(config, TWINBOSS_EXCLUSIVE);
  return config;
}

// 精英狂欢模板：10 波精英词缀狂潮，1–3 条词缀、精英之王第 5 波与第 10 波同场终局。
function buildEliteCarnival(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '精英词缀狂潮 · 精英之王',
    overline: '精英狂潮 · 词缀盛宴',
    heroName: '狂潮猎手',
    heroRole: '狂潮猎手',
    subtitle: '精英成群出现，每一只都带着随机词缀；越战越强，战利品也越丰厚。',
    victoryTitle: '狂潮落幕',
    victorySub: '最后一只词缀精英倒下，满地的战利品见证了这场狂欢。',
    defeatTitle: '被狂潮吞没',
    defeatSub: '精英们的词缀组合太过凶狠，换个构筑再来。',
    intro: '裂隙把积攒多年的精英全部放了出来，每一只都带着怪异的词缀。\n它们不再单独行动，而是成群结队地涌来。\n杀光它们，拿走它们守护的一切。',
    ending: '最后一枚精英词缀在余烬中碎裂，战场安静得能听见战利品滚动的声音。\n你弯腰拾起一件泛着神话光泽的装备，知道这场狂欢值回票价。',
  });
  applyRules(config, 'standard', {
    combatStyle: 'storm',
    obstacleCount: 3,
    altarEnabled: true,
    altarInterval: 3,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
  });
  withRules(config, 'eliteCarnival');
  withRules(config, 'pacing', {
    bossWave: 10,
    eliteWaves: [],
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherGoldMul: 1.2,
    breatherBudgetMul: 0.82,
  });
  withRules(config, 'lootRules');
  // 第 10 波深渊君王 + 精英之王同场简版：关闭狂暴继承招式与回血，仅保留令牌轮转与伙伴系数。
  withRules(config, 'twinBoss', {
    tokenInterval: 4,
    inheritMove: false,
    enrageHealPct: 0,
    encounters: 1,
    maxSeparation: 620,
  });
  tuneScaling(config, {
    enemyHpPerWave: 0,
    enemyDamagePerWave: 0,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.05,
    eliteDamageMult: 1.32,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.04,
  });
  config.waves = pacedWaves([
    {
      theme: '精英初鸣',
      entries: [enemy('crawler', 1, 0.8, 0.6, true), enemy('crawler', 5, 1.4, 0.4), enemy('archer', 2, 2.8, 0.6)],
    },
    {
      theme: '双词缀前兆',
      entries: [enemy('archer', 1, 0.8, 0.5, true), enemy('crawler', 6, 1.2, 0.38), enemy('bomber', 2, 2.8, 0.5)],
    },
    {
      theme: '精英渐起',
      entries: [
        enemy('bomber', 1, 0.8, 0.5, true),
        enemy('assassin', 1, 1.2, 0.5, true),
        enemy('crawler', 6, 1.8, 0.36),
        enemy('brute', 1, 3.2, 0.6),
      ],
    },
    {
      theme: '镜影扰阵',
      entries: [
        enemy('assassin', 1, 0.8, 0.5, true),
        enemy('shaman', 1, 1.2, 0.6, true),
        enemy('archer', 3, 2, 0.5),
        boss('mirage', 1.5),
      ],
    },
    {
      theme: '狂欢加冕',
      entries: [
        enemy('brute', 2, 0.6, 0.8, true),
        enemy('shaman', 2, 1, 0.8, true),
        enemy('assassin', 1, 1.4, 0.5, true),
        enemy('flyer', 4, 2.4, 0.5),
      ],
    },
    {
      theme: '喘息之刻',
      entries: [enemy('brute', 1, 0.8, 0.7, true), enemy('archer', 1, 1.2, 0.5, true), enemy('crawler', 6, 1.8, 0.36)],
    },
    {
      theme: '精英压境',
      entries: [
        enemy('brute', 1, 0.6, 0.7, true),
        enemy('shaman', 1, 1, 0.7, true),
        enemy('assassin', 1, 1.4, 0.5, true),
        enemy('crawler', 5, 2.2, 0.34),
      ],
    },
    {
      theme: '机关压阵',
      entries: [
        enemy('brute', 1, 0.6, 0.7, true),
        enemy('flyer', 1, 1, 0.5, true),
        enemy('assassin', 1, 1.4, 0.5, true),
        enemy('shaman', 1, 2, 0.7),
        boss('arbiter', 1.5),
      ],
    },
    {
      theme: '词缀共鸣',
      entries: [
        enemy('brute', 1, 0.6, 0.8, true),
        enemy('shaman', 1, 1.2, 0.7, true),
        enemy('assassin', 1, 1.6, 0.5, true),
        enemy('crawler', 8, 2.4, 0.32),
        enemy('flyer', 4, 3.6, 0.45),
      ],
    },
    {
      theme: '终焉精英',
      entries: [
        enemy('brute', 1, 0.6, 0.6, true),
        enemy('shaman', 1, 0.9, 0.6, true),
        enemy('assassin', 1, 1.2, 0.5, true),
        boss('overlord', 1.6),
        boss('eliteking', 1.6),
      ],
    },
  ]);
  tunePlayer(config, {
    baseAttack: 30,
    baseHp: 285,
    baseDefense: 7,
    baseCrit: 0.14,
    baseCritDamage: 1.75,
    attackGrowth: 3.2,
    hpGrowth: 19,
    attackInterval: 0.38,
    moveSpeed: 305,
    qCooldown: 4,
    qMult: 2.2,
    qRadius: 190,
    eCooldown: 6.6,
    eMult: 2.5,
    eSpeed: 730,
    dashCooldown: 1.5,
    dashDuration: 0.18,
    xpBase: 24,
    xpExponent: 1.3,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
  });
  tuneLoot(config, {
    bagCap: 42,
    goldMultiplier: 1.25,
    itemDropChance: 0.34,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 46,
    bossLuck: 68,
    bossItemCount: 8,
  });
  ensureBoss(config, 'mirage', 'arbiter', 'overlord', 'eliteking');
  addExclusiveBoons(config, ELITECARNIVAL_EXCLUSIVE);
  return config;
}

// 诅咒试炼模板：每波天象事件、每两波签一份诅咒契约，终局深渊君王与千面幻后同场。
function buildCurseTrial(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '契约诅咒 · 试炼等级',
    overline: '血月诅咒 · 极限试炼',
    heroName: '负咒者',
    heroRole: '负咒者',
    subtitle: '每一波都带着天象事件；每两波在试炼祭坛签下一份诅咒契约——代价越重，奖励越大。',
    victoryTitle: '诅咒终结',
    victorySub: '十重诅咒尽数踏破，试炼祭坛的余烬为你加冕。',
    defeatTitle: '坠入诅咒',
    defeatSub: '诅咒越叠越重，下一次记得在祭坛前多想一想。',
    intro: '试炼场被十重诅咒笼罩，每一波都会唤起不同的天象。\n试炼祭坛在诅咒中格外活跃，它愿意给你力量——只要你也敢签下契约。\n活着走到第十波，所有诅咒都会变成你的战利品。',
    ending: '第十重诅咒在祭坛中央崩解，化作漫天金色的灰。\n你把最后一件战利品收进行囊，第一次觉得诅咒也没有那么可怕。',
  });
  applyRules(config, 'standard', {
    combatStyle: 'shadow',
    obstacleCount: 3,
    altarEnabled: false,
    altarInterval: 2,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
  });
  withRules(config, 'curseTrial');
  withRules(config, 'pacing', { bossWave: 10, eliteWaves: [], breatherEnabled: false });
  withRules(config, 'lootRules');
  // 第 10 波深渊君王 + 千面幻后同场简版：关闭狂暴继承招式与回血。
  withRules(config, 'twinBoss', {
    tokenInterval: 4,
    inheritMove: false,
    enrageHealPct: 0,
    encounters: 1,
    maxSeparation: 620,
  });
  tuneScaling(config, {
    enemyHpPerWave: 0,
    enemyDamagePerWave: 0,
    enemyXpPerWave: 0.045,
    eliteHpMult: 2.5,
    eliteDamageMult: 1.45,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.06,
    bossHpMult: 1.05,
    bossDamageMult: 1.05,
  });
  config.waves = pacedWaves([
    {
      theme: '血月初升',
      event: 'bloodmoon',
      entries: [enemy('crawler', 5, 0.7, 0.42), enemy('hexpriest', 1, 1.6, 0.8), enemy('archer', 2, 2.4, 0.6)],
    },
    {
      theme: '金雨初落',
      event: 'goldrain',
      entries: [enemy('crawler', 5, 0.7, 0.4), enemy('hexpriest', 1, 1.6, 0.8), enemy('bomber', 3, 2.4, 0.45), enemy('flyer', 2, 3.4, 0.5)],
    },
    {
      theme: '猎杀令下',
      event: 'hunt',
      entries: [enemy('assassin', 3, 0.7, 0.5, true), enemy('hexpriest', 1, 1.6, 0.8), enemy('archer', 3, 2.4, 0.55), enemy('splitter', 2, 3.4, 0.55)],
    },
    {
      theme: '疾风狂啸',
      event: 'swift',
      entries: [enemy('flyer', 4, 0.7, 0.45), enemy('hexpriest', 1, 1.6, 0.8), enemy('crawler', 6, 2.4, 0.35), enemy('totem', 1, 3.4, 0.8)],
    },
    {
      theme: '裁决之影',
      event: 'bloodmoon',
      entries: [enemy('hexpriest', 1, 0.8, 0.8), enemy('brute', 2, 1.4, 0.7), enemy('shaman', 1, 2, 0.8), boss('arbiter', 1.4)],
    },
    {
      theme: '血染金雨',
      event: 'bloodmoon',
      entries: [enemy('splitter', 4, 0.7, 0.5), enemy('hexpriest', 1, 1.5, 0.8), enemy('archer', 4, 2.2, 0.5), enemy('assassin', 3, 3.4, 0.5)],
    },
    {
      theme: '精英猎场',
      event: 'goldrain',
      entries: [enemy('brute', 2, 0.7, 0.7, true), enemy('shaman', 2, 1.4, 0.7, true), enemy('hexpriest', 1, 2.2, 0.8), enemy('flyer', 4, 3.2, 0.45)],
    },
    {
      theme: '风卷残烬',
      event: 'hunt',
      entries: [enemy('totem', 2, 0.7, 1.4), enemy('hexpriest', 2, 1.5, 1), enemy('crawler', 8, 2.4, 0.32), enemy('bomber', 4, 3.8, 0.42)],
    },
    {
      theme: '双月同辉',
      event: 'swift',
      entries: [
        enemy('assassin', 4, 0.7, 0.5),
        enemy('hexpriest', 1, 1.5, 0.8),
        enemy('shaman', 2, 2.2, 0.75),
        enemy('splitter', 4, 3.2, 0.5),
        enemy('brute', 2, 4.2, 0.7, true),
      ],
    },
    {
      theme: '终焉双王',
      event: 'hunt',
      entries: [
        enemy('hexpriest', 1, 0.5, 0.8),
        enemy('brute', 2, 0.9, 0.6, true),
        boss('overlord', 1.4),
        boss('mirage', 1.4),
      ],
    },
  ]);
  tunePlayer(config, {
    baseAttack: 30,
    baseHp: 260,
    baseDefense: 6,
    baseCrit: 0.16,
    baseCritDamage: 1.8,
    attackGrowth: 3.3,
    hpGrowth: 18,
    attackInterval: 0.38,
    moveSpeed: 305,
    qCooldown: 4,
    qMult: 2.3,
    qRadius: 190,
    eCooldown: 6.5,
    eMult: 2.6,
    eSpeed: 730,
    dashCooldown: 1.4,
    dashDuration: 0.18,
    xpBase: 23,
    xpExponent: 1.3,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    bossHealPct: 0.3,
  });
  tuneLoot(config, {
    bagCap: 42,
    goldMultiplier: 1.6,
    itemDropChance: 0.32,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 48,
    bossLuck: 80,
    bossItemCount: 8,
  });
  ensureEnemy(config, 'hexpriest');
  ensureBoss(config, 'arbiter', 'overlord', 'mirage');
  addExclusiveBoons(config, CURSETRIAL_EXCLUSIVE);
  return config;
}

// 攻城塔防模板：要塞环廊、16 个建塔点（含特殊塔位）与 6 塔全开，首领停步拆塔、爆破工自爆与半价重建全接入。
function buildSiege(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '要塞环廊 · 指挥官攻城塔防',
    overline: '攻城塔防 · 王城攻防',
    heroName: '守城指挥官',
    heroRole: '守城指挥官',
    subtitle: '坐镇指挥台，沿要塞环廊抢占高地、超载与富矿塔位，布置六种防御塔守住王城核心直到围城号角沉默。',
    victoryTitle: '围城告捷',
    victorySub: '双王倒在核心之前，六种塔的光彻夜长明。',
    defeatTitle: '城防陷落',
    defeatSub: '核心在围攻中熄灭，重整塔位与防线再战。',
    intro: '敌潮与首领一同围住了最后的城池，核心是城里唯一的光。\n它们带来了撞城的巨兽、炸塔的工兵和一位破城的王。\n沿着长路建起六种塔，守住核心，直到城外的号角彻底沉默。',
    ending: '破城之王倒在核心之前，六种塔的光重新亮起。\n你放下指挥旗，听见城门内外同时响起劫后余生的欢呼。',
  });
  applyRules(config, 'defense', {
    combatStyle: 'bow',
    obstacleCount: 2,
    coreHp: 1800,
    coreRegen: 0,
    coreRepairEnabled: true,
  });
  withRules(config, 'tower', {
    path: 'fortress',
    spotCount: 16,
    startGold: 200,
    enabledKinds: ['arrow', 'rapid', 'cannon', 'frost', 'poison', 'thunder'],
    maxLevel: 3,
    playerDamageScale: 0.5,
    upgradeCostPct: [0.8, 1.6],
    firstTowerDiscountPct: 0.5,
    spotCoverageMin: 480,
    clearBonusBase: 10,
    clearBonusGrowth: 2,
    previewEnabled: true,
  });
  withRules(config, 'siege');
  withRules(config, 'pacing', {
    enemyHpBaseMul: 4.2,
    hpGrowthPerWave: 1.22,
    dmgGrowthPerWave: 1.08,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.2,
    eliteWaves: [],
    bossWave: 12,
    earlyCallEnabled: true,
    earlyCallBonus: 0.2,
    previewEnabled: true,
    clearGoldBase: 0,
    clearGoldGrowth: 0,
    clearHealPct: 0,
  });
  withRules(config, 'lootRules');
  // 要塞环廊 4336px（旧蛇形路 2383.44px 的 1.82 倍）带来更长暴露时间：enemyHpBaseMul 4.2、bossHpMult 2.0 让贪心基线 16 塔满核心通关且最大压力 0.97 ≤1.0；击杀金币基线 2–4。
  tuneScaling(config, {
    enemyHpPerWave: 0,
    enemyDamagePerWave: 0,
    enemyXpPerWave: 0.04,
    eliteHpMult: 2.35,
    eliteDamageMult: 1.38,
    eliteXpMult: 3.4,
    eliteSpeedMult: 1.05,
    bossHpMult: 2.0,
  });
  tuneLoot(config, { baseGoldMin: 2, baseGoldMax: 4 });
  config.waves = pacedWaves([
    { theme: '城下试探', entries: [enemy('crawler', 16, 0.4, 0.55)] },
    { theme: '疾步先行', entries: [enemy('crawler', 10, 0.4, 0.55), enemy('runner', 8, 1.4, 0.42)] },
    { theme: '弓雨压城', entries: [enemy('runner', 14, 0.4, 0.38), enemy('archer', 10, 2.2, 0.7)] },
    { theme: '巨像叩门', entries: [enemy('crawler', 8, 0.4, 0.6), boss('golem', 2.4)] },
    { theme: '爆破工兵', entries: [enemy('sapper', 5, 0.4, 0.9), enemy('runner', 13, 1.2, 0.4)] },
    { theme: '风隙重整', entries: [enemy('crawler', 12, 0.4, 0.55), enemy('archer', 8, 2.2, 0.75)] },
    {
      theme: '空陆工兵',
      entries: [enemy('runner', 8, 0.4, 0.4), enemy('shieldbearer', 4, 1.2, 1), enemy('sapper', 3, 2.8, 0.9), enemy('flyer', 6, 4.4, 0.6)],
    },
    { theme: '裁决压阵', entries: [enemy('shieldbearer', 4, 0.4, 1), enemy('runner', 6, 1.8, 0.4), boss('arbiter', 4.2)] },
    { theme: '重盾工兵', entries: [enemy('shieldbearer', 4, 0.4, 1), enemy('sapper', 4, 2, 0.85), enemy('runner', 11, 3.4, 0.38)] },
    {
      theme: '战鼓雷鸣',
      entries: [enemy('brute', 3, 0.4, 1.1), enemy('shaman', 3, 1.8, 1), enemy('sapper', 4, 3.6, 0.85), enemy('runner', 9, 5, 0.38)],
    },
    { theme: '铁壁围城', entries: [enemy('shieldbearer', 5, 0.4, 1), enemy('sapper', 5, 2, 0.8), enemy('runner', 12, 4, 0.36)] },
    { theme: '终局双王', entries: [enemy('sapper', 4, 0.4, 0.85), boss('ramking', 2.4), boss('overlord', 5.4)] },
  ]);
  tunePlayer(config, {
    baseAttack: 26,
    baseHp: 250,
    attackGrowth: 3,
    hpGrowth: 17,
    attackInterval: 0.42,
    moveSpeed: 300,
    qCooldown: 4.6,
    qMult: 2.1,
    eCooldown: 7.2,
    eMult: 2.4,
    eSpeed: 720,
    dashCooldown: 1.7,
    dashDuration: 0.18,
    levelHealPct: 0.18,
    waveHealPct: 0.1,
    xpBase: 25,
    xpExponent: 1.33,
  });
  tuneLoot(config, {
    bagCap: 40,
    goldMultiplier: 1.2,
    itemDropChance: 0.28,
    eliteItemChance: 1,
    healthDropChance: 0.12,
    eliteLuck: 36,
    bossLuck: 64,
    bossItemCount: 8,
  });
  ensureEnemy(config, 'sapper', 'runner', 'shieldbearer');
  ensureBoss(config, 'ramking', 'golem', 'arbiter', 'overlord');
  addExclusiveBoons(config, SIEGE_EXCLUSIVE);
  // 攻城塔防与核心守卫共用塔防圣遗物池，开局携带守望者徽章。
  addExclusiveBoons(config, TOWER_RELICS);
  return config;
}

// 命运赌坊模板：全新 gamble 模式，波间 21 点押注、每 8 杀老虎机与 10 波赌桌终局全接入。
function buildGamble(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '完整 21 点 · 目标筹码闯关',
    overline: '命运赌坊 · 筹码与倍率',
    heroRole: '赌徒',
    subtitle: '坐上正式赌桌：下注、要牌、停牌或收手，在有限手数内把筹码赢到目标。',
    victoryTitle: '满盘皆赢',
    victorySub: '筹码堆成了小山，庄家空着牌靴向你点头。',
    defeatTitle: '血本无归',
    defeatSub: '最后一把押注化作泡影，但赌坊的门永远为你留着一盏灯。',
    intro: '裂隙深处开着一间没有招牌的赌坊。\n荷官不收门票，只认筹码——坐下、下注、开牌，在有限的手数里赢够目标就能带着筹码离场。\n问题是：每一次想“再来一手”的时候，你真的舍得走吗？',
    ending: '你推开赌坊的门，身后是摊了一地的牌和荷官空空的牌靴。\n筹码在口袋里叮当作响——你忘了自己赢了多少，只记得每一次说“再来一局”时的心跳。',
  });
  applyRules(config, 'gamble', {
    combatStyle: 'ember',
    obstacleCount: 3,
    altarEnabled: true,
    altarInterval: 4,
    eliteAffixEnabled: true,
    legendaryAffixEnabled: true,
    waveEventsEnabled: true,
    killStreakEnabled: true,
  });
  withRules(config, 'gamble', {
    // 独立 21 点赌局：100 起始筹码、300 目标、12 手限制，每 2 场胜局转一次老虎机。
    runGoalChips: 300,
    runMaxHands: 12,
    slotEveryWins: 2,
    tableInterval: 1,
    betSteps: [0.1, 0.25, 0.5],
    betMin: 10,
    betMax: 200,
    dealerStandsOn: 17,
    blackjackPayout: 3,
    winPayout: 2,
    pushRefund: 1,
    doubleDownEnabled: true,
    slotEveryKills: 8,
    skullMultPenalty: 0.3,
    multStart: 1,
    multMax: 5,
    bankruptProtection: true,
    bankruptGold: 30,
    bankruptStreak: 2,
    teachingHandEnabled: true,
  });
  withRules(config, 'pacing', {
    hpGrowthPerWave: 1.14,
    dmgGrowthPerWave: 1.08,
    speedGrowthPerWave: 0.015,
    speedGrowthCap: 0.25,
    breatherEnabled: true,
    breatherAfterWave: 5,
    breatherBudgetMul: 0.82,
    breatherGoldMul: 1.25,
    eliteWaves: [],
    bossWave: 10,
    earlyCallEnabled: true,
    earlyCallBonus: 0.2,
    previewEnabled: true,
  });
  withRules(config, 'lootRules');
  // 第 10 波深渊君王 + 庄家之王同场简版：关闭狂暴继承招式与回血。
  withRules(config, 'twinBoss', {
    tokenInterval: 4,
    inheritMove: false,
    enrageHealPct: 0,
    encounters: 1,
    maxSeparation: 620,
  });
  tuneScaling(config, { enemyHpPerWave: 0, enemyDamagePerWave: 0, bossHpMult: 0.8 });
  config.waves = pacedWaves([
    { theme: '筹码初响', entries: [enemy('chipImp', 4, 0.6, 0.5), enemy('crawler', 3, 1.8, 0.45)] },
    {
      theme: '纸牌暗流',
      entries: [enemy('chipImp', 4, 0.6, 0.45), enemy('cardShark', 2, 1.8, 0.6), enemy('archer', 2, 3, 0.6)],
    },
    {
      theme: '叠注前夜',
      entries: [enemy('chipImp', 5, 0.6, 0.42), enemy('cardShark', 3, 1.8, 0.6), enemy('bomber', 2, 3.2, 0.5)],
    },
    {
      theme: '倍率攀升',
      entries: [
        enemy('chipImp', 6, 0.6, 0.4),
        enemy('cardShark', 3, 1.8, 0.55),
        enemy('assassin', 3, 3.2, 0.5),
        enemy('archer', 2, 4.4, 0.6),
      ],
    },
    { theme: '庄家登台', entries: [enemy('chipImp', 4, 0.6, 0.45), enemy('cardShark', 2, 1.4, 0.6), boss('dealerking', 1.6)] },
    { theme: '喘息之局', entries: [enemy('chipImp', 4, 0.6, 0.5), enemy('crawler', 4, 1.8, 0.45)] },
    {
      theme: '牌局混编',
      entries: [enemy('chipImp', 6, 0.6, 0.4), enemy('cardShark', 4, 1.8, 0.55), enemy('shaman', 1, 3.4, 0.8)],
    },
    {
      theme: '筹码风暴',
      entries: [
        enemy('chipImp', 7, 0.6, 0.38),
        enemy('cardShark', 5, 1.8, 0.5),
        enemy('assassin', 4, 3.4, 0.48),
        enemy('bomber', 3, 4.6, 0.45),
      ],
    },
    {
      theme: '庄家旧影',
      entries: [
        enemy('chipImp', 8, 0.6, 0.36),
        enemy('cardShark', 5, 1.8, 0.5),
        enemy('shaman', 2, 3.2, 0.8),
        enemy('brute', 2, 4.4, 0.75),
      ],
    },
    {
      theme: '终局赌桌',
      entries: [enemy('chipImp', 3, 0.5, 0.5), enemy('cardShark', 3, 0.9, 0.5), boss('overlord', 1.6), boss('dealerking', 1.6)],
    },
  ]);
  ensureEnemy(config, 'chipImp', 'cardShark');
  ensureBoss(config, 'dealerking', 'overlord');
  addExclusiveBoons(config, GAMBLE_BOONS);
  // 命运赌坊圣遗物：开局携带四叶圣草，其余三枚可在局内获取。
  addExclusiveBoons(config, GAMBLE_RELICS);
  return config;
}

// 尖塔牌组模板：全新 deck 模式，12 层、3 位首领、营地与 10 枚专属圣遗物全接入。
function buildDeck(options: TemplateBuildOptions): GameConfig {
  const config = createDefaultGameConfig();
  applyIdentity(config, options, {
    tagline: '回合抽牌 · 12 层尖塔攀登',
    overline: '尖塔牌组 · 攀登试炼',
    heroRole: '攀登者',
    subtitle: '每回合抽五张牌、三点能量，读懂敌人意图，用牌组登上塔顶。',
    victoryTitle: '塔顶风光',
    victorySub: '尖塔之主倒下，塔顶的风第一次吹到你的脸上。',
    defeatTitle: '坠落塔底',
    defeatSub: '牌堆见底，尖塔又多了一位沉默的守门人。',
    intro: '尖塔是从余烬裂隙里长出来的，每一层都有人守着旧日的牌。\n他们没有刀，只有一叠洗不完的牌——和读懂你下一步的眼睛。\n从第一层开始，抽牌、出牌、往上走。',
    ending: '尖塔之主倒下时，整座塔安静了一瞬。\n你翻开他的牌堆，最后一张是空白的——像是留给下一个攀登者的。',
  });
  applyRules(config, 'deck', { combatStyle: 'storm' });
  withRules(config, 'deck', {
    handSize: 5,
    energy: 3,
    drawPerTurn: 5,
    startingDeckSize: 10,
    rarityWeights: [60, 37, 3],
    eliteRarityWeights: [50, 40, 10],
    bossRarityPolicy: 'epic',
    rarePityEnabled: true,
    rarePityThreshold: 2,
    rarePityStep: 0.05,
    rarePityMax: 0.4,
    campRestPct: 0.3,
    campUpgradePct: 0.4,
    goldPerFloor: 12,
    skipRewardGoldBase: 10,
    skipRewardGoldPerFloor: 3,
    floors: 12,
    eliteFloors: [4, 8],
    campFloors: [5, 9, 11],
    bossFloor: 12,
    bossPool: ['archivist', 'bellkeeper', 'spirelord'],
    ascension: 0,
  });
  // 12 层波次骨架与牌组楼层一一对应（牌组模式使用 config.deck 内容，波次供校验与回退展示）。
  config.waves = pacedWaves([
    { theme: '第 1 层 · 尖塔信徒', entries: [enemy('spireCultist', 2, 0.6, 0.6)] },
    { theme: '第 2 层 · 巨口回廊', entries: [enemy('mawBeast', 2, 0.6, 0.7)] },
    { theme: '第 3 层 · 飞刃暗巷', entries: [enemy('knifeThrower', 2, 0.6, 0.6), enemy('spireCultist', 1, 1.6, 0.6)] },
    { theme: '第 4 层 · 典藏长', entries: [enemy('spireCultist', 1, 0.5, 0.6), boss('archivist', 1.2)] },
    { theme: '第 5 层 · 营火', entries: [enemy('spireCultist', 2, 0.8, 0.6)] },
    { theme: '第 6 层 · 钟声回廊', entries: [enemy('mawBeast', 2, 0.6, 0.7), enemy('knifeThrower', 1, 1.8, 0.6)] },
    { theme: '第 7 层 · 塔中暗室', entries: [enemy('spireCultist', 2, 0.5, 0.6), enemy('mawBeast', 1, 1.4, 0.7)] },
    { theme: '第 8 层 · 钟楼夫人', entries: [enemy('knifeThrower', 1, 0.5, 0.6), boss('bellkeeper', 1.2)] },
    { theme: '第 9 层 · 营火', entries: [enemy('knifeThrower', 2, 0.8, 0.6)] },
    {
      theme: '第 10 层 · 尖塔前厅',
      entries: [enemy('spireCultist', 2, 0.5, 0.6), enemy('mawBeast', 2, 1.4, 0.7), enemy('knifeThrower', 1, 2.6, 0.6)],
    },
    { theme: '第 11 层 · 最后的营火', entries: [enemy('spireCultist', 2, 0.8, 0.6)] },
    { theme: '第 12 层 · 尖塔之主', entries: [enemy('mawBeast', 1, 0.5, 0.7), boss('spirelord', 1.2)] },
  ]);
  ensureEnemy(config, 'spireCultist', 'mawBeast', 'knifeThrower');
  ensureBoss(config, 'archivist', 'bellkeeper', 'spirelord');
  addExclusiveBoons(config, DECK_RELICS);
  return config;
}

// ---------------------------------------------------------------------------
// 模板定义表（17 主题模板 + 空白模板）
// ---------------------------------------------------------------------------

export const GAME_TEMPLATES: GameTemplate[] = [
  {
    id: 'standard',
    name: '余烬远征',
    tagline: '标准 20 波构筑远征',
    description:
      '20 波标准远征：第 1 波 4 爬行者 + 1 弓手教学，第 4/9/14 波精英波，第 5/10/15/20 波四位首领坐镇，第 7/12/14 波带波次事件；清波金币与提前开波奖励、三选一恩赐与装备构筑，4 枚专属恩赐与 24 项基础恩赐一同随机。',
    glyph: '烬',
    highlights: ['20 波', '4 首领', '4 专属恩赐', '波次节奏'],
    mode: 'standard',
    version: 2,
    pillar: 'standard',
    signature: '用三选一恩赐与装备构筑，按尖峰与喘息节奏打穿 20 波',
    features: ['pacing', 'lootRules', 'exclusiveBoons'],
    example: 'standard',
    recommendedPreset: 'balanced',
    build: branded('standard', 2, buildStandard),
  },
  {
    id: 'endless',
    name: '无尽回廊',
    tagline: '八波轮回 · 无尽强化',
    description:
      '以八波为一轮循环往复、永不终结：每轮敌人生命 ×1.22、伤害 ×1.12，第 3 轮起附加轮换词缀，第 12 轮后进入软上限与终末回廊；轮末六位首领依次轮换坐镇，轮回宝箱可三选一恩赐并选择继续深入或存分撤离，共 24 项恩赐。',
    glyph: '尽',
    highlights: ['无限轮回', '8 波一轮', '轮换词缀', '24 恩赐'],
    mode: 'endless',
    version: 2,
    pillar: 'endless',
    signature: '每轮重新加码难度词缀，带着分数选择继续深入或撤离结算',
    features: ['endlessCycle', 'pacing', 'lootRules', 'exclusiveBoons'],
    example: 'endless',
    recommendedPreset: 'balanced',
    build: branded('endless', 2, buildEndless),
  },
  {
    id: 'horde',
    name: '千军割草',
    tagline: '16 波怪潮 · 自动挥砍',
    description:
      '16 波高密度怪潮：靠近敌人自动挥砍（仍可按住左键手动瞄准），击杀叠加疾风连杀层数（每层攻速 +2%、移速 +1%，5 层解锁拾取范围强化与额外移速，10 层起每 5 秒释放余烬冲击波，15 层起触发金币雨、刷新闪避冷却并有 20% 概率引发余烬风暴），第 4/12 波精英群、第 5 波喘息、第 8 波熔核巨像、第 16 波深渊君王；新怪 swarmling 与 leaper 让潮水更密更快。',
    glyph: '潮',
    highlights: ['16 波', '15 层连杀', '自动挥砍', '高密度'],
    mode: 'standard',
    version: 2,
    pillar: 'horde',
    signature: '在怪潮里边走边自动挥砍，不断杀敌维持疾风连杀层数，层数越高打得越快',
    features: ['killRush', 'pacing', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'horde',
    recommendedPreset: 'balanced',
    build: branded('horde', 2, buildHorde),
  },
  {
    id: 'bossrush',
    name: '首领连战',
    tagline: '四王试炼 · 连战祝福',
    description:
      '四波四王高难连战：熔核巨像、霜狱督军、虚空主母、深渊君王依次登场，每位带 4 名护卫；每王半血触发阶段 2 新招，击杀回复 30% 生命并从 6 种连战祝福中三选一，高掉率与专属恩赐让构筑更快成型。',
    glyph: '王',
    highlights: ['4 波 4 王', '连战祝福', '阶段 2', '高掉率'],
    mode: 'bossrush',
    version: 2,
    pillar: 'bossrush',
    signature: '每斩一王从六种连战祝福中抽三选一，四王各半血进入阶段 2',
    features: ['bossRush', 'pacing', 'lootRules', 'bossPhase2', 'exclusiveBoons'],
    example: 'bossrush',
    recommendedPreset: 'relaxed',
    build: branded('bossrush', 2, buildBossRush),
  },
  {
    id: 'defense',
    name: '核心守卫',
    tagline: '回环迷径 · 塔防指挥室',
    description:
      '指挥官视角的回环迷径塔防：主角退居幕后，无需走位、普攻或释放技能，只专注建塔与升级。单条回环迷径设有 16 个建塔点，其中包含高地（射程 +15%）、超载（伤害 +15%）与富矿（造价 -15%）特殊塔位，可自由选择箭塔、速射塔、重炮塔、冰霜塔并用金币升级或出售，首座箭塔半价，所有防御塔获得 25% 指挥官塔伤加成；10 波定稿压力曲线含第 4 波精英与第 10 波深渊君王，清波金币 8+波 独立结算。',
    glyph: '核',
    highlights: ['10 波', '16 建塔点', '4 塔种', '指挥官加成'],
    mode: 'defense',
    version: 2,
    pillar: 'tower',
    signature: '坐镇指挥所，在回环迷径的高地、超载与富矿塔位上布置并升级四系防御塔，守住核心',
    features: ['tower', 'pacing', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'defense',
    recommendedPreset: 'balanced',
    build: branded('defense', 2, buildDefense),
  },
  {
    id: 'survival',
    name: '绝境求生',
    tagline: '90 秒自动射击 · 三档补给',
    description:
      '90 秒自动射击生存：主角会自动锁定最近敌人开火，玩家只需专注走位、闪避与技能释放。每 1.05 秒刷 3 只敌人（同屏上限 44），28%/50%/72% 进度触发三选一补给，40% 触发 3 只精英潮，89% 起每 3.5 秒一轮环形弹幕；归零清场即胜，5 枚专属恩赐围绕补给与弹幕强化。',
    glyph: '弹',
    highlights: ['90 秒', '自动射击', '三档补给', '环形弹幕'],
    mode: 'survival',
    version: 2,
    pillar: 'survival',
    signature: '走位躲弹幕、拾取补给，普通攻击自动锁定最近敌人开火，撑到倒计时归零',
    features: ['survivalTimeline', 'lootRules', 'exclusiveBoons'],
    example: 'survival',
    recommendedPreset: 'balanced',
    build: branded('survival', 2, buildSurvival),
  },
  {
    id: 'bounty',
    name: '悬赏猎人',
    tagline: '搜刮撤离 · 悬赏猎场',
    description:
      '搜打撤 3 次成功撤离通关：210 秒一局，5 个搜刮点三档读条、背包 8 格 + 安全箱 2 格、2 个撤离点、3 个悬赏目标与 0.6 进度登场的犬王；阵亡掉包 70% 与 20% 金币，营地可治疗、扩容、升级保险箱与投保，5 枚专属恩赐全部服务于搜刮与撤离。',
    glyph: '猎',
    highlights: ['3 次撤离', '5 搜刮点', '安全箱', '悬赏目标'],
    mode: 'bounty',
    version: 2,
    pillar: 'extraction',
    signature: '进图搜刮、读条捡宝、完成悬赏，从撤离点带着战利品活着离开',
    features: ['extraction', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'bounty',
    recommendedPreset: 'balanced',
    build: branded('bounty', 2, buildBounty),
  },
  {
    id: 'escort',
    name: '灵火护送',
    tagline: '护火自动射击 · 三段长夜',
    description:
      '灵火推车护送：守在灵火护持圈内会自动对最近敌人开火，玩家在 160px 内且 120px 内无敌人时灵火推进；离开 3 秒后以 25% 回滚，检查点回 12% 灵火并加时 6 秒；最终段霜狱督军守门，倒计时归零时在灵火旁可触发加时，5 枚专属恩赐围绕灵火展开。',
    glyph: '护',
    highlights: ['90 秒', '护火自动射击', '3 段推车', '2 检查点'],
    mode: 'escort',
    version: 2,
    pillar: 'escort',
    signature: '守在灵火旁自动射击并推车前进，清掉近身敌人才能把它送过三段长夜',
    features: ['escortPush', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'escort',
    recommendedPreset: 'balanced',
    build: branded('escort', 2, buildEscort),
  },
  {
    id: 'capture',
    name: '据点争夺',
    tagline: '阵眼自动射击 · 双阵争夺',
    description:
      '双据点占点得分：站进未占领的阵眼会自动射击最近敌人，圈内无敌人读条 12 秒占领，在 150 秒内累计拿到 60 分即可获胜，超时按加时赛规则再战 20 秒或判负；首占奖励金币、冲击波与回血，双阵期间每秒 3 分且伤害 +10%，第 2 次占点后机关裁决者登场，持旗手会反向削减进度。',
    glyph: '占',
    highlights: ['2 据点', '阵眼自动射击', '60 分目标', '双阵加成'],
    mode: 'capture',
    version: 2,
    pillar: 'capture',
    signature: '在两处阵眼之间来回踩点，站进圈内自动御敌，算好分数与加时抢下控制权',
    features: ['captureScore', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'capture',
    recommendedPreset: 'balanced',
    build: branded('capture', 2, buildCapture),
  },
  {
    id: 'gate',
    name: '命运之门',
    tagline: '十二波选门构筑 · 共鸣恩赐',
    description:
      '12 波选门肉鸽：每清一波三选一命运之门，稀有度随 5/10 波分段提升；支持跳过换金币、刷新、放逐与 30% 血誓诅咒门，10 枚共鸣恩赐在集齐前置时自动激活；第 5/10/12 波为熔核巨像、千面幻后、深渊君王。',
    glyph: '门',
    highlights: ['12 波', '选门构筑', '10 共鸣', '3 王'],
    mode: 'gate',
    version: 2,
    pillar: 'draft',
    signature: '每波之后三选一挑门：跳过换金币、刷新、放逐，集齐组合触发共鸣',
    features: ['gateDraft', 'pacing', 'lootRules', 'exclusiveBoons'],
    example: 'gate',
    recommendedPreset: 'balanced',
    build: branded('gate', 2, buildGate),
  },
  {
    id: 'challenge',
    name: '沙漏试炼',
    tagline: '限时综合评分 · 冲击 S 级',
    description:
      '210 秒内清空 8 波来敌并击败熔核巨像与霜狱督军，默认附带狂热战意与精英入侵两条词缀；结算按时间 40 / 生存 25 / 连击 20 / 无伤 15 四项综合评分，S 级需 ≥90 分且至少 3 项达到 80%，每日挑战按日期固定抽 3 条词缀。',
    glyph: '挑',
    highlights: ['210 秒', '8 波', '综合评分', '每日挑战'],
    mode: 'challenge',
    version: 2,
    pillar: 'challenge',
    signature: '倒计时内清波、连击、少挨打，用综合评分冲击 S 级和最快纪录',
    features: ['challengeScore', 'pacing', 'lootRules', 'exclusiveBoons'],
    example: 'challenge',
    recommendedPreset: 'balanced',
    build: branded('challenge', 2, buildChallenge),
  },
  {
    id: 'twinboss',
    name: '双王轮影',
    tagline: '同场双王 · 令牌轮转',
    description:
      '六场同场双王：每场两位首领共用进攻令牌（每 3.5 秒轮换、0.5 秒预警），只有持令牌者进攻；一位倒下后另一位回复 30% 生命、提速并继承倒下者的招牌招式；含 6 场遭遇表、连战祝福与半血阶段 2。',
    glyph: '双',
    highlights: ['6 场双王', '令牌轮转', '狂暴继承', '连战祝福'],
    mode: 'bossrush',
    version: 2,
    pillar: 'twinboss',
    signature: '同一场内两位首领共用一枚进攻令牌，先杀谁决定另一位的狂暴与继承招式',
    features: ['bossRush', 'twinBoss', 'lootRules', 'bossPhase2', 'exclusiveBoons'],
    example: 'twinboss',
    recommendedPreset: 'relaxed',
    build: branded('twinboss', 2, buildTwinBoss),
  },
  {
    id: 'elitecarnival',
    name: '精英狂欢',
    tagline: '精英词缀狂潮 · 精英之王',
    description:
      '10 波精英狂潮：每只精英按类别上限携带 1–3 条词缀（含冰环、投石、再生 3 种新词缀），击杀精英回复 12% 生命并刷新技能，6 秒内连杀触发冲击波；第 5 波精英之王带 3 词缀与宝箱，第 10 波深渊君王与精英之王同场，精英必掉装备。',
    glyph: '冠',
    highlights: ['10 波', '8 词缀', '精英之王', '必掉装备'],
    mode: 'standard',
    version: 2,
    pillar: 'elite',
    signature: '看词缀类别决定先打谁；击杀精英回血刷技能，连杀触发冲击波',
    features: ['eliteCarnival', 'pacing', 'lootRules', 'twinBoss', 'newEnemies', 'exclusiveBoons'],
    example: 'elitecarnival',
    recommendedPreset: 'balanced',
    build: branded('elitecarnival', 2, buildEliteCarnival),
  },
  {
    id: 'cursetrial',
    name: '诅咒试炼',
    tagline: '契约诅咒 · 试炼等级',
    description:
      '10 波高压诅咒试炼：开局与每 2 波弹出试炼祭坛三选一（首条必为血月契约，可跳过回 20% 生命），试炼等级提升金币与幸运倍率（0.5–3.0），每波附带天象事件；终局深渊君王与千面幻后同场，新增咒痕怪 hexpriest。',
    glyph: '咒',
    highlights: ['10 波', '8 诅咒', '试炼等级', '同场终局'],
    mode: 'standard',
    version: 2,
    pillar: 'curse',
    signature: '每两波签一份诅咒契约：代价真实、试炼等级更高、奖励倍率更大',
    features: ['curseTrial', 'pacing', 'lootRules', 'twinBoss', 'newEnemies', 'exclusiveBoons'],
    example: 'cursetrial',
    recommendedPreset: 'relaxed',
    build: branded('cursetrial', 2, buildCurseTrial),
  },
  {
    id: 'siege',
    name: '攻城塔防',
    tagline: '要塞环廊 · 指挥官攻城塔防',
    description:
      '指挥官视角的要塞环廊塔防：主角退居幕后，无需走位或释放技能，16 个建塔点（含高地、超载与富矿特殊塔位）、6 种防御塔全部开放，防御塔获得 25% 指挥官塔伤加成；首领进入塔 90px 停步攻城，爆破工自爆摧毁塔（可半价重建）；12 波定稿压力曲线含熔核巨像、机关裁决者与终局破城之王 + 深渊君王同场。',
    glyph: '城',
    highlights: ['12 波', '6 塔种', '拆塔与重建', '指挥官加成'],
    mode: 'defense',
    version: 2,
    pillar: 'towerSiege',
    signature: '在要塞环廊上用 6 种塔对抗会拆塔的攻城首领，塔被毁可半价重建',
    features: ['tower', 'siege', 'pacing', 'lootRules', 'newEnemies', 'exclusiveBoons'],
    example: 'siege',
    recommendedPreset: 'balanced',
    build: branded('siege', 2, buildSiege),
  },
  {
    id: 'gamble',
    name: '命运赌坊',
    tagline: '完整 21 点 · 目标筹码闯关',
    description:
      '完整单机 21 点赌局：开局无风险教学手后进入正式赌桌，在最多 12 手内把 100 起始筹码赢到 300 目标；每手可选押注并要牌（达到 21 点自动锁定要牌）、停牌、双倍下注或按 17 点前收手，庄家 17 点停牌；每 2 场胜局转一次老虎机，剑势/盾护/生命/金币/星光/骰子/宝石/骷髅符号带来下注加成与筹码变动；达成目标可兑现离场，手数用尽或筹码不足则结算。',
    glyph: '赌',
    highlights: ['完整 21 点', '目标筹码与手数', '老虎机奖励', '兑现离场'],
    mode: 'gamble',
    version: 1,
    pillar: 'gamble',
    signature: '坐上正式赌桌：在有限手数内用 21 点把筹码赢到目标，每次胜局累积老虎机奖励，达成后兑现离场',
    features: ['gamble', 'pacing', 'lootRules', 'twinBoss', 'newEnemies', 'exclusiveBoons'],
    example: 'gamble',
    recommendedPreset: 'balanced',
    build: branded('gamble', 1, buildGamble),
  },
  {
    id: 'deck',
    name: '尖塔牌组',
    tagline: '回合抽牌 · 12 层尖塔攀登',
    description:
      '全新牌组模式：12 层尖塔、3 位首领（典藏长 / 钟楼夫人 / 尖塔之主）分段守关，营地可选休息或升级卡牌；每场胜利三选一加牌（可跳过换金币），精英与首领掉落专属遗物，进阶 A1–A20 逐档加压，24 张卡池与 6 枚专属遗物全开放。',
    glyph: '塔',
    highlights: ['新模式', '12 层', '3 首领', '6 遗物'],
    mode: 'deck',
    version: 1,
    pillar: 'deck',
    signature: '每回合抽 5 张、3 点能量，读懂敌人意图分配攻击与格挡，用牌组登上尖塔',
    features: ['deck', 'newEnemies', 'exclusiveBoons'],
    example: 'deck',
    recommendedPreset: 'balanced',
    build: branded('deck', 1, buildDeck),
  },
  {
    id: 'blank',
    name: '空白项目',
    tagline: '任选玩法，从最小骨架搭建',
    description: '不套用现成题材：先选玩法类型，只生成一份最小可玩骨架，再进入后台配置自由编排规则、波次、首领、恩赐与主题；除牌组与赌坊运行所需的对应规则组外，其余规则组默认关闭。',
    glyph: '创',
    highlights: [`${GAMEPLAY_MODES.length} 种玩法可选`, '最小骨架', '自由编排', '规则按需启用'],
    mode: 'any',
    version: 1,
    pillar: 'sandbox',
    signature: '自由创作：任选玩法从零编排',
    features: [],
    example: 'blank',
    recommendedPreset: 'balanced',
    build: branded('blank', 1, buildBlank),
  },
];

// 根据模板编号获取模板定义，未知编号回退到标准模板。
export function getGameTemplate(id: string): GameTemplate {
  return GAME_TEMPLATES.find((item) => item.id === id) ?? GAME_TEMPLATES.find((item) => item.id === 'standard') ?? GAME_TEMPLATES[0];
}

// 获取模板在新建与重置时使用的默认标题，空白骨架使用中性占位标题。
export function defaultTitleForTemplate(id: string): string {
  return id === 'blank' ? '自定义新作' : getGameTemplate(id).name;
}

// 按模板编号与作品身份生成一份完整可玩的归一化配置。
export function buildGameFromTemplate(templateId: string, options: TemplateBuildOptions): GameConfig {
  return getGameTemplate(templateId).build(options);
}
