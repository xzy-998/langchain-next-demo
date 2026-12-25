import type { DailyModifierId } from './daily.ts';

export type StatKey =
  | 'attack'
  | 'maxHp'
  | 'defense'
  | 'crit'
  | 'critDamage'
  | 'attackSpeed'
  | 'moveSpeed'
  | 'skillPower'
  | 'cooldown'
  | 'lifesteal'
  | 'bossDamage';

export type SpecialKey =
  | 'damageReduction'
  | 'healOnKill'
  | 'goldGain'
  | 'xpGain'
  | 'executeDamage'
  | 'frostAmplify'
  | 'towerPower';

export type SlotId = 'weapon' | 'helm' | 'armor' | 'ring' | 'relic' | 'boots';

export type Rarity = 0 | 1 | 2 | 3 | 4;

export interface Item {
  id: number;
  slot: SlotId;
  name: string;
  rarity: Rarity;
  level: number;
  stats: Partial<Record<StatKey, number>>;
  score: number;
  /** 史诗以上装备附带的传奇词缀编号。 */
  affixId?: string;
  /** 传说装备所属的套装编号。 */
  setId?: string;
}

export interface PlayerStats {
  attack: number;
  maxHp: number;
  defense: number;
  crit: number;
  critDamage: number;
  attackSpeed: number;
  moveSpeed: number;
  skillPower: number;
  cooldown: number;
  lifesteal: number;
  bossDamage: number;
  damageReduction: number;
  healOnKill: number;
  goldGain: number;
  xpGain: number;
  executeDamage: number;
  frostAmplify: number;
  towerPower: number;
}

export type EnemyType =
  | 'crawler'
  | 'archer'
  | 'brute'
  | 'bomber'
  | 'assassin'
  | 'shaman'
  | 'flyer'
  | 'totem'
  | 'splitter';

export type BossKind = 'golem' | 'warden' | 'matriarch' | 'overlord' | 'mirage' | 'arbiter';

export type WaveEventId = 'bloodmoon' | 'goldrain' | 'hunt' | 'swift';

export type GameState =
  | 'title'
  | 'playing'
  | 'levelup'
  | 'inventory'
  | 'paused'
  | 'gameover'
  | 'victory'
  | 'altar'
  | 'gate'
  | 'codex'
  | 'intro';

export type BoonEffect =
  | { kind: 'stat'; key: StatKey; mode: 'add' | 'multiply'; value: number }
  | { kind: 'special'; key: SpecialKey; value: number };

export interface BoonDef {
  id: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
  maxStacks: number;
  effect: BoonEffect;
}

export interface RecordData {
  bestWave: number;
  bestLevel: number;
  bestKills: number;
  bestGold: number;
  bestScore: number;
  totalKills: number;
  victories: number;
  runs: number;
  /** 挑战模式历史最高评级（0 表示尚未通关，1–4 对应 C / B / A / S）。 */
  bestChallengeRank: number;
  /** 挑战模式历史最快通关用时（秒，0 表示尚未通关）。 */
  bestChallengeTime: number;
}

export interface RunRecordEntry {
  at: number;
  score: number;
  victory: boolean;
  wave: number;
  level: number;
  kills: number;
  gold: number;
  power: number;
  time: number;
}

export interface RunResult {
  victory: boolean;
  wave: number;
  level: number;
  kills: number;
  gold: number;
  power: number;
  time: number;
  newRecord: boolean;
}

export type BoonCounts = Record<string, number>;

export type SpawnType = EnemyType | `boss-${BossKind}`;

export interface EnemyDef {
  name: string;
  hp: number;
  damage: number;
  speed: number;
  radius: number;
  xp: number;
  scale: number;
  color: number;
  /** 图鉴中展示的怪物背景故事。 */
  lore?: string;
}

export interface BossDef {
  name: string;
  title: string;
  hp: number;
  radius: number;
  color: number;
  accent: number;
  xp: number;
  lore: string;
  /** 首领登场台词，留空时使用背景故事作为登场播报。 */
  entrance?: string;
}

export interface GameMeta {
  id: string;
  title: string;
  tagline: string;
  overline: string;
  subtitle: string;
  heroName: string;
  heroRole: string;
  victoryTitle: string;
  victorySub: string;
  defeatTitle: string;
  defeatSub: string;
  /** 开局序章独白，留空则跳过序章遮罩。 */
  intro: string;
  /** 结局文案（通关或无尽模式结算时展示），留空则结算页不展示结局段落。 */
  ending: string;
}

export interface ThemeConfig {
  accent: number;
  accentBright: number;
  ember: number;
  emberBright: number;
  teal: number;
  background: number;
}

export interface PlayerTuning {
  baseAttack: number;
  baseHp: number;
  baseDefense: number;
  baseCrit: number;
  baseCritDamage: number;
  attackGrowth: number;
  hpGrowth: number;
  defenseGrowth: number;
  attackInterval: number;
  moveSpeed: number;
  qCooldown: number;
  qMult: number;
  qRadius: number;
  eCooldown: number;
  eMult: number;
  eSpeed: number;
  dashCooldown: number;
  dashDuration: number;
  dashSpeed: number;
  xpBase: number;
  xpExponent: number;
  levelHealPct: number;
  waveHealPct: number;
  bossHealPct: number;
  comboWindow: number;
  critCap: number;
  attackSpeedCap: number;
  moveSpeedCap: number;
  cooldownCap: number;
  lifestealCap: number;
  damageReductionCap: number;
}

export interface ScalingConfig {
  enemyHpPerWave: number;
  enemyDamagePerWave: number;
  enemyXpPerWave: number;
  eliteHpMult: number;
  eliteDamageMult: number;
  eliteXpMult: number;
  eliteSpeedMult: number;
  bossHpMult: number;
  bossDamageMult: number;
}

export interface WaveEntry {
  type: SpawnType;
  count: number;
  at: number;
  spacing: number;
  elite: boolean;
}

export interface WaveDef {
  theme: string;
  entries: WaveEntry[];
  /** 波次开始时触发的全局事件；留空时按规则概率随机触发。 */
  event?: WaveEventId;
  /** 波次开场旁白台词。 */
  narrator?: string;
}

export interface RarityDef {
  name: string;
  color: number;
  glow: number;
  mult: number;
  prefix: string;
}

export interface SlotDef {
  label: string;
  glyph: string;
  color: number;
  names: string[];
}

export interface LootConfig {
  bagCap: number;
  goldMultiplier: number;
  baseGoldMin: number;
  baseGoldMax: number;
  goldPerWave: number;
  eliteGoldMult: number;
  bruteGoldMult: number;
  itemDropChance: number;
  bruteItemChance: number;
  eliteItemChance: number;
  healthDropChance: number;
  eliteHealthBonus: number;
  bruteHealthBonus: number;
  healthHealPct: number;
  eliteLuck: number;
  bossLuck: number;
  bossItemCount: number;
  rarities: RarityDef[];
  slots: Record<SlotId, SlotDef>;
}

export type GameplayMode =
  | 'standard'
  | 'bossrush'
  | 'defense'
  | 'survival'
  | 'bounty'
  | 'escort'
  | 'capture'
  | 'gate'
  | 'challenge'
  | 'endless';

export type TowerKindMode = 'cycle' | 'rapid' | 'cannon' | 'frost';

export type CombatStyle = 'ember' | 'frost' | 'storm' | 'shadow' | 'bow';

export interface ModeRules {
  mode: GameplayMode;
  combatStyle: CombatStyle;
  obstacleCount: number;
  coreHp: number;
  coreRegen: number;
  towerCount: number;
  towerDamage: number;
  towerInterval: number;
  towerRange: number;
  towerRadius: number;
  towerKindMode: TowerKindMode;
  survivalSeconds: number;
  survivalInterval: number;
  survivalBatch: number;
  survivalEnemyCap: number;
  survivalSupplyInterval: number;
  survivalSupplyPacks: number;
  survivalSupplyHealPct: number;
  survivalEliteAtPct: number;
  bountyContracts: number;
  bountyTargets: number;
  bountySeconds: number;
  bountyModifierCount: number;
  bountyModifierStrength: number;
  bossRushHealPct: number;
  killStreakStep: number;
  killStreakReward: number;
  killStreakEnabled: boolean;
  towerKindsEnabled: boolean;
  coreRepairEnabled: boolean;
  survivalSupplyEnabled: boolean;
  survivalEliteSurgeEnabled: boolean;
  survivalBarrageEnabled: boolean;
  bountyModifierEnabled: boolean;
  bountyLootEnabled: boolean;
  bossRushBlessingEnabled: boolean;
  /** 局内余烬祭坛事件开关。 */
  altarEnabled: boolean;
  /** 每隔多少波清场后出现余烬祭坛。 */
  altarInterval: number;
  /** 精英怪物携带词缀的开关。 */
  eliteAffixEnabled: boolean;
  /** 史诗与传说装备附带传奇词缀与套装的开关。 */
  legendaryAffixEnabled: boolean;
  /** 波次事件随机触发开关。 */
  waveEventsEnabled: boolean;
  /** 护送灵火目标时长（秒）。 */
  escortDuration: number;
  /** 灵火生命值。 */
  escortFlameHp: number;
  /** 护送玩法出怪间隔（秒）。 */
  escortSpawnInterval: number;
  /** 护送玩法每批出怪数量。 */
  escortSpawnBatch: number;
  /** 占点玩法的据点数。 */
  captureZones: number;
  /** 单个据点所需的占领秒数。 */
  captureSeconds: number;
  /** 据点判定半径。 */
  captureRadius: number;
  /** 占点玩法总时限（秒）。 */
  captureTimeLimit: number;
  /** 占点玩法出怪间隔（秒）。 */
  captureSpawnInterval: number;
  /** 命运之门每次提供的选项数量。 */
  gateChoices: number;
  /** 命运之门是否会出现诅咒之门。 */
  gateCurseEnabled: boolean;
  /** 挑战模式总时限（秒）：倒计时归零即判定失败。 */
  challengeSeconds: number;
  /** 挑战模式附加的词缀编号列表（去重后最多 4 条）。 */
  challengeModifierIds: DailyModifierId[];
  /** 无尽模式从第 2 轮起，每轮循环为每个普通出怪组追加的敌人数量基数。 */
  endlessExtraPerCycle: number;
  /** 无尽模式从第 2 轮起，每轮循环追加的精英敌人数量基数。 */
  endlessElitePerCycle: number;
  /** 无尽模式每轮末波是否追加一位轮换首领。 */
  endlessBossEnabled: boolean;
}

export interface GameConfig {
  version: number;
  meta: GameMeta;
  theme: ThemeConfig;
  player: PlayerTuning;
  scaling: ScalingConfig;
  enemies: Record<EnemyType, EnemyDef>;
  bosses: Record<BossKind, BossDef>;
  waves: WaveDef[];
  boons: BoonDef[];
  loot: LootConfig;
  rules: ModeRules;
}
