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

export type SpecialKey = 'damageReduction' | 'healOnKill' | 'goldGain' | 'xpGain' | 'executeDamage';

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
}

export type EnemyType = 'crawler' | 'archer' | 'brute' | 'bomber' | 'assassin' | 'shaman';

export type BossKind = 'golem' | 'warden' | 'matriarch' | 'overlord';

export type GameState = 'title' | 'playing' | 'levelup' | 'inventory' | 'paused' | 'gameover' | 'victory';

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
  totalKills: number;
  victories: number;
  runs: number;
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

export type GameplayMode = 'standard' | 'bossrush' | 'defense' | 'survival' | 'bounty';

export type TowerKindMode = 'cycle' | 'rapid' | 'cannon' | 'frost';

export interface ModeRules {
  mode: GameplayMode;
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
