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
  | 'splitter'
  | 'runner'
  | 'shieldbearer'
  | 'sapper'
  | 'scavenger'
  | 'hound'
  | 'gunner'
  | 'chipImp'
  | 'cardShark'
  | 'swarmling'
  | 'leaper'
  | 'lampkiller'
  | 'bannerman'
  | 'hexpriest'
  | 'spireCultist'
  | 'mawBeast'
  | 'knifeThrower';

export type BossKind =
  | 'golem'
  | 'warden'
  | 'matriarch'
  | 'overlord'
  | 'mirage'
  | 'arbiter'
  | 'eliteking'
  | 'houndmaster'
  | 'dealerking'
  | 'archivist'
  | 'bellkeeper'
  | 'spirelord'
  | 'ramking';

/** 普通怪物的特殊行为钩子编号，缺省为 default（旧 9 种怪物继续走原有逻辑）。 */
export type EnemyBehavior =
  | 'default'
  | 'runner'
  | 'sapper'
  | 'scavenger'
  | 'hound'
  | 'gunner'
  | 'dice'
  | 'swarm'
  | 'leaper'
  | 'lampkiller'
  | 'bannerman'
  | 'hexpriest';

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
  | 'intro'
  | 'gamble'
  | 'camp'
  | 'deck';

/**
 * 规则类恩赐（kind: 'rule'）可用的效果键。
 * 实现口径：第 22 轮第四节表 75 个键，删除 escortFlameRegenPct / escortEnemySlowPct / escortCheckpointHealPct，
 * 新增 escortGuardDamagePct / escortFlameRegenPerSec / escortRollbackRatePct / escortRollbackDelayBonus /
 * escortFlameThornsPct / comboWindowBonus，共 78 个；本轮新增 luck（圣遗物综合幸运），共 79 个。
 */
export type RuleBoonKey =
  | 'healOnWaveClearPct'
  | 'lootLuck'
  | 'killRushDecayBonus'
  | 'killRushAttackPerStackBonus'
  | 'lifestealAtStacksPct'
  | 'killRushShockwaveRadiusPct'
  | 'bossKillAttackPct'
  | 'bossKillHealExtraPct'
  | 'bossKillShieldPct'
  | 'bossExecuteDamagePct'
  | 'postKillDamagePct'
  | 'tokenHolderDamageTakenPct'
  | 'enrageAttackSpeedPct'
  | 'aoeDamagePct'
  | 'eliteDamagePct'
  | 'antiShieldDamagePct'
  | 'eliteGoldPct'
  | 'eliteKillHealPct'
  | 'eliteHpPct'
  | 'eliteDamageTakenPct'
  | 'trialAttackPerCursePct'
  | 'trialLevelDamageTakenPct'
  | 'trialCritDamagePct'
  | 'endlessMovePerCyclePct'
  | 'endlessChestGoldPct'
  | 'endlessChestHealPct'
  | 'towerDamagePct'
  | 'towerRangePct'
  | 'clearGoldPct'
  | 'frostSlowPct'
  | 'frostSlowDurationPct'
  | 'mortarArmorBonusPct'
  | 'towerHasteOnBossPct'
  | 'rebuildCostPct'
  | 'poisonTowerDamagePct'
  | 'chainTargetsBonus'
  | 'coreDamageTakenPct'
  | 'supplyHealPct'
  | 'barrageDamageTakenPct'
  | 'lowHpMovePct'
  | 'finalWindowDamagePct'
  | 'channelSpeedPct'
  | 'safeSlotsBonus'
  | 'extractChannelSpeedPct'
  | 'extractGoldLossPct'
  | 'extractGoldPct'
  | 'escortPushRadiusPct'
  | 'escortGuardDamagePct'
  | 'escortFlameRegenPerSec'
  | 'escortRollbackRatePct'
  | 'escortRollbackDelayBonus'
  | 'escortFlameThornsPct'
  | 'captureZoneAttackSpeedPct'
  | 'doubleZoneDamagePct'
  | 'captureDecayPct'
  | 'captureZoneMovePct'
  | 'gateGoldPct'
  | 'gateRefreshDiscountPct'
  | 'skillSlowPct'
  | 'critSplashPct'
  | 'shieldGainHealPct'
  | 'executeThresholdBonus'
  | 'bonusTimeSec'
  | 'comboMaxBonus'
  | 'survivalScorePct'
  | 'comboWindowBonus'
  | 'slotRareWeightPct'
  | 'pushBecomesWin'
  | 'slotGoldPct'
  | 'multSymbolPct'
  | 'cashOutKeepPct'
  | 'bankruptBonus'
  | 'thornOnHit'
  | 'refundEnergyOnBigCard'
  | 'healAfterBattlePct'
  | 'extraDrawPerTurn'
  | 'blockRetainPct'
  | 'rareWeightPct'
  | 'luck';

export type BoonEffect =
  | { kind: 'stat'; key: StatKey; mode: 'add' | 'multiply'; value: number }
  | { kind: 'special'; key: SpecialKey; value: number }
  | { kind: 'rule'; key: RuleBoonKey; value: number };

/** 诅咒试炼的 8 条诅咒契约编号（定义见 curse.ts 的 CURSE_DEFS）。 */
export type CurseId = 'bloodmoon' | 'gale' | 'thinarmor' | 'barren' | 'twin' | 'surge' | 'drought' | 'unlight';

export interface BoonDef {
  id: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
  maxStacks: number;
  effect: BoonEffect;
  /** 模板专属恩赐：不进入通用随机池，只随模板配置提供。 */
  exclusive?: boolean;
  /** 圣遗物标记：界面以圣遗物外观展示，不改变恩赐的生效通道。 */
  relic?: boolean;
  /** 共鸣恩赐的前置恩赐编号，两者都已拥有时自动激活一次。 */
  requires?: [string, string];
  /** 除主效果外的附加效果（如 frostCore 同时强化减速比例与时长）。 */
  extraEffects?: BoonEffect[];
}

/** 沙漏综合评分分项 PB：各分项与总分的单局历史最高值。 */
export interface ChallengePbSnapshot {
  total: number;
  time: number;
  survival: number;
  combo: number;
  noHit: number;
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
  /** 沙漏综合评分分项 PB（未开启分项记录或尚未通关时为 null）。 */
  challengeBest: ChallengePbSnapshot | null;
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
  /** 持盾卫等怪物出生时自带的护盾比例（占最大生命）。 */
  shieldPct?: number;
  /** 固定减伤值（每次受击先扣减）。 */
  armor?: number;
  /** 远程怪物的攻击射程（像素）。 */
  attackRange?: number;
  /** 远程怪物的攻击间隔（秒）。 */
  attackInterval?: number;
  /** 特殊行为钩子编号，缺省 default。 */
  behavior?: EnemyBehavior;
}

/** 首领阶段 2 等阶段的附加参数，由通用阶段切换与各模板读取。 */
export interface BossPhaseDef {
  /** 进入该阶段的血量比例阈值（0–1）。 */
  atPct: number;
  /** 阶段移速倍率（可叠加）。 */
  speedMul?: number;
  /** 阶段攻速倍率（可叠加）。 */
  hasteMul?: number;
  /** 额外招式的编号列表（由各首领行为与模板解释）。 */
  extraMoves?: string[];
  /** 阶段名称，用于播报与 HUD。 */
  label?: string;
  /** 阶段切换时的召唤物类型列表。 */
  summon?: string[];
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
  /** 通用阶段列表（如阶段 2 攻速/移速/额外招式/召唤）。 */
  phases?: BossPhaseDef[];
  /** 攻城/双王等模板使用的默认招式标签列表。 */
  moves?: string[];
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
  /** 生成该配置的模板编号（空白/导入作品为空字符串）。 */
  templateId?: string;
  /** 模板版本号，v6 起模板升级时自增。 */
  templateVersion?: number;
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
  | 'endless'
  | 'gamble'
  | 'deck';

export type TowerKindMode = 'cycle' | 'rapid' | 'cannon' | 'frost';

export type CombatStyle = 'ember' | 'frost' | 'storm' | 'shadow' | 'bow';

/** 规则系统 v6 的 18 个嵌套规则组编号（与 `rule-groups.ts`、`rule-meta.ts` 保持一致）。 */
export type RuleGroupId =
  | 'pacing'
  | 'lootRules'
  | 'tower'
  | 'siege'
  | 'extraction'
  | 'gamble'
  | 'deck'
  | 'bossRush'
  | 'twinBoss'
  | 'killRush'
  | 'curseTrial'
  | 'eliteCarnival'
  | 'gateDraft'
  | 'challengeScore'
  | 'escortPush'
  | 'captureScore'
  | 'survivalTimeline'
  | 'endlessCycle';

export interface PacingRules {
  enabled: boolean;
  hpGrowthPerWave: number;
  dmgGrowthPerWave: number;
  speedGrowthPerWave: number;
  speedGrowthCap: number;
  clearGoldBase: number;
  clearGoldGrowth: number;
  breatherEnabled: boolean;
  breatherAfterWave: number;
  breatherBudgetMul: number;
  breatherGoldMul: number;
  eliteWaves: number[];
  bossWave: number;
  budgetBase: number;
  budgetGrowth: number;
  previewEnabled: boolean;
  earlyCallEnabled: boolean;
  earlyCallBonus: number;
  /** 清波回复最大生命比例（第 23 轮新增）。 */
  clearHealPct: number;
  /** 普通/精英敌人的基础生命倍率（不乘首领，仅 pacing.enabled 时生效，第 25 轮新增）。 */
  enemyHpBaseMul: number;
}

export interface LootRules {
  enabled: boolean;
  affixTierEnabled: boolean;
  affixTierMax: number;
  affixTierWaveStep: number;
  compoundAffixMinTier: number;
  /** 各稀有度词缀数量覆盖（null 表示沿用 rarityIndex）；长度 5，非降序。 */
  rarityAffixCount: number[] | null;
  luckSoftCap: number;
  luckSoftCapRate: number;
  luckSecondCap: number;
  luckSecondCapRate: number;
  waveDropGuaranteed: boolean;
  bossMinRarity: number;
  finalBossMinRarity: number;
  eliteWaveDropBonus: number;
  legendaryPityEnabled: boolean;
  legendaryPityCount: number;
  forgeReforgeEnabled: boolean;
  forgeReforgeCostBase: number;
  forgeReforgeCostGrowth: number;
  forgeReforgeMax: number;
  affixCompoundEnabled: boolean;
  targetFarmEnabled: boolean;
  luckTooltipEnabled: boolean;
}

export interface TowerRules {
  enabled: boolean;
  path: 'direct' | 'lane' | 'snake' | 'spiral' | 'fortress' | 'maze';
  pathHalfWidth: number;
  spotCount: number;
  spotCoverageMin: number;
  startGold: number;
  upgradeCostPct: number[];
  sellRefundPct: number;
  maxLevel: number;
  upgradeDamageMul: number[];
  upgradeRangeBonus: number[];
  upgradeHasteBonus: number[];
  clearBonusBase: number;
  clearBonusGrowth: number;
  earlyCallBonus: number;
  playerDamageScale: number;
  previewEnabled: boolean;
  enabledKinds: string[];
  damageMul: number;
  intervalMul: number;
  rangeMul: number;
  coreHealOnClearPct: number;
  mazeCell: number;
  mazeCols: number;
  mazeRows: number;
  mazeRocks: number;
  placeConfirmRequired: boolean;
  placeCancelDragPx: number;
  sellUndoSeconds: number;
  spotHitRadius: number;
  spotRadius: number;
  firstTowerDiscountPct: number;
}

export interface SiegeRules {
  enabled: boolean;
  towerHp: number;
  rebuildCostPct: number;
  bossAttacksTower: boolean;
  bossTowerDps: number;
  bossTriggerRadius: number;
  sapperTowerDamagePct: number;
  waves: number;
  dualBossFinaleEnabled: boolean;
  previewEnabled: boolean;
}

export interface ExtractionRules {
  enabled: boolean;
  raidSeconds: number;
  channelTiers: number[];
  channelInterruptPct: number;
  bagCap: number;
  safeSlots: number;
  points: number;
  channelSeconds: number;
  extractInterruptPct: number;
  deathDropPct: number;
  deathGoldLossPct: number;
  insureCost: number;
  insureReturnPct: number;
  lootPoints: number;
  lootItemsPerPoint: number[];
  raidsToWin: number;
  campEnabled: boolean;
  bagUpgradeCost: number[];
  safeUpgradeCost: number;
  campHealCost: number;
  houndmasterAt: number;
  extractGoldBase: number;
  extractGoldPerRarity: number;
  extractXpPerItem: number;
  bossMinRarityOnKill: number;
  contractorKeep: boolean;
}

/** 老虎机权重四元组：普通 / 稀有 / 史诗 / 传说。 */
export interface SlotWeights {
  common: number;
  rare: number;
  epic: number;
  legendary: number;
}

export interface GambleRules {
  enabled: boolean;
  /** 赌局目标筹码（达到即可兑现离场）。 */
  runGoalChips: number;
  /** 赌局最多进行的手数（用尽仍未达标即失败）。 */
  runMaxHands: number;
  /** 每累计几次胜局触发一次老虎机奖励。 */
  slotEveryWins: number;
  tableInterval: number;
  betSteps: number[];
  betMin: number;
  betMax: number;
  dealerStandsOn: number;
  blackjackPayout: number;
  winPayout: number;
  pushRefund: number;
  surrenderLowMax: number;
  surrenderLowPayout: number;
  surrenderMidPayout: number;
  surrenderHighPayout: number;
  slotEveryKills: number;
  slotWeightsEarly: SlotWeights;
  slotWeightsLate: SlotWeights;
  slotWeightLateAfter: number;
  multStart: number;
  multMax: number;
  bankruptProtection: boolean;
  bankruptGold: number;
  bankruptStreak: number;
  teachingHandEnabled: boolean;
  skullMultPenalty: number;
  doubleDownEnabled: boolean;
}

export interface DeckRules {
  enabled: boolean;
  handSize: number;
  energy: number;
  drawPerTurn: number;
  startingDeckSize: number;
  cardRewardChoices: number;
  skipRewardGoldBase: number;
  skipRewardGoldPerFloor: number;
  goldPerFloor: number;
  rarityWeights: number[];
  rarePityEnabled: boolean;
  rarePityThreshold: number;
  rarePityStep: number;
  rarePityMax: number;
  eliteRarityWeights: number[];
  bossRarityPolicy: 'normal' | 'epic';
  campRestPct: number;
  campUpgradePct: number;
  floors: number;
  eliteFloors: number[];
  campFloors: number[];
  bossFloor: number;
  bossPool: string[];
  ascension: number;
  ascensionMax: number;
  potionEnabled: boolean;
  combatTimerEnabled: boolean;
}

export interface BossRushRules {
  enabled: boolean;
  blessingEnabled: boolean;
  blessingChoiceCount: number;
  phase2Enabled: boolean;
  phase2AtPct: number;
  phase2Haste: number;
  phase2Move: number;
  phase2TransitionSeconds: number;
  bossRushTransitionSeconds: number;
  blessingHealOnKillPct: number;
}

export interface TwinBossRules {
  enabled: boolean;
  tokenInterval: number;
  tokenWarnTime: number;
  partnerHpMul: number;
  partnerDmgMul: number;
  enrageHealPct: number;
  enrageHaste: number;
  inheritMove: boolean;
  maxSeparation: number;
  partnerGimmickEnabled: boolean;
  partnerGimmickWindup: number;
  partnerGimmickMaxActive: number;
  encounters: number;
}

export interface KillRushRules {
  enabled: boolean;
  normalKills: number;
  eliteKills: number;
  bossKills: number;
  maxStacks: number;
  attackPerStack: number;
  movePerStack: number;
  decaySeconds: number;
  decayStepSeconds: number;
  hurtResetsDecayTimer: boolean;
  tierStacks: number[];
  tier5PickupPct: number;
  tier5MovePct: number;
  tier10ShockwavePct: number;
  tier10ShockwaveDuration: number;
  tier10ShockwaveInterval: number;
  tier15GoldRain: number;
  tier15ResetDash: boolean;
  tier15StormChance: number;
  tier15StormPct: number;
  enemyCap: number;
  densityMul: number;
  waveCount: number;
}

export interface CurseTrialRules {
  enabled: boolean;
  choiceInterval: number;
  choices: number;
  skipHealPct: number;
  rewardPerLevel: number;
  luckPerLevel: number;
  multMin: number;
  multMax: number;
  milestones: number[];
  poolIds: string[];
  recordEnabled: boolean;
  firstCurseId: string;
  bossAffixAtTrialLevel: number;
}

export interface EliteCarnivalRules {
  enabled: boolean;
  affixMaxCount: number;
  minWaveFor3: number;
  offenseMax: number;
  defenseMax: number;
  controlMax: number;
  luckPerAffix: number;
  goldPerAffixPct: number;
  xpPerAffixPct: number;
  frostRingEnabled: boolean;
  frostRingWarn: number;
  frostRingRadius: number;
  frostRingFreeze: number;
  frostRingCooldown: number;
  mortarEnabled: boolean;
  mortarCount: number;
  mortarRadius: number;
  mortarDamageMul: number;
  mortarWarn: number;
  mortarCooldown: number;
  regenEnabled: boolean;
  regenPctPerSec: number;
  regenInterruptSec: number;
  slayerEnabled: boolean;
  slayerHealPct: number;
  slayerChainWindow: number;
  slayerShockwavePct: number;
  slayerShockwaveDuration: number;
  slayerDropBonus: number;
  kingEnabled: boolean;
  kingWave: number;
}

export interface GateDraftRules {
  enabled: boolean;
  skipEnabled: boolean;
  skipGoldBase: number;
  skipGoldPerWave: number;
  skipHealPct: number;
  refreshEnabled: boolean;
  refreshBaseCost: number;
  refreshStepCost: number;
  banishCount: number;
  rarityTier1: number[];
  rarityTier2: number[];
  rarityTier3: number[];
  rarityTier2StartWave: number;
  rarityTier3StartWave: number;
  resonanceEnabled: boolean;
  weakSkipBonusEnabled: boolean;
  guaranteeBoonWithin: number;
  noDuplicateTypes: boolean;
  curseGateChance: number;
  epicAfterBoss: boolean;
}

export interface ChallengeScoreRules {
  enabled: boolean;
  mode: 'composite' | 'time';
  comboEnabled: boolean;
  comboStepKills: number;
  comboStep: number;
  comboMax: number;
  comboHurtTiers: number;
  comboDecayDelay: number;
  comboDecayStepSeconds: number;
  comboMilestones: number[];
  timeFullThreshold: number;
  survivalDamageFullPct: number;
  survivalDamageZeroPct: number;
  comboTargetFactor: number;
  noHitScore: number;
  fullClearScore: number;
  weightTime: number;
  weightSurvival: number;
  weightCombo: number;
  weightNoHit: number;
  rankS: number;
  rankA: number;
  rankB: number;
  rankC: number;
  rankSMinCategories: number;
  rankSMinCategoryPct: number;
  failRankCap: 'S' | 'A' | 'B' | 'C';
  dailyEnabled: boolean;
  dailyModifierCount: number;
  dailySingleAttempt: boolean;
  pbBreakdownEnabled: boolean;
}

export interface EscortPushRules {
  enabled: boolean;
  pushRadius: number;
  contestRadius: number;
  rollbackDelay: number;
  rollbackRate: number;
  playerRegenPct: number;
  hasteAuraPct: number;
  hasteAuraRadius: number;
  checkpointHealPct: number;
  checkpointTimeBonus: number;
  checkpointPauseSeconds: number;
  checkpointElites: number;
  overtimeEnabled: boolean;
  overtimeSeconds: number;
  segments: number;
  checkpoints: number;
  bossAtSegment: number;
  bossKind: string;
  bossHpScale: number;
  bossProgressBonus: number;
  bossFlameHealPct: number;
}

export interface CaptureScoreRules {
  enabled: boolean;
  scorePerSecond: number;
  targetScore: number;
  contestPause: boolean;
  decayRate: number;
  overtimeEnabled: boolean;
  overtimeSeconds: number;
  overtimeTriggerGap: number;
  zoneBuffPct: number;
  doubleZoneBonus: number;
  bossAtCaptures: number;
  bossKind: string;
  bossHpScale: number;
  bannermanReversePerSec: number;
  captureWaveOnCapture: boolean;
  captureRewardGoldBase: number;
  captureRewardGoldPerWave: number;
  captureRewardShockRadius: number;
  captureRewardHealPct: number;
  enemyReverseRate: number;
  decayGraceSeconds: number;
}

export interface SurvivalTimelineRules {
  enabled: boolean;
  supplyAtPct: number[];
  supplyChoiceCount: number;
  supplyHealPct: number;
  supplyShieldPct: number;
  supplyBuffPct: number;
  supplyBuffSeconds: number;
  supplyRefreshSkills: boolean;
  eliteSurgeAtPct: number;
  eliteSurgeCount: number;
  eliteSurgeSpawnIntervalMul: number;
  eliteSurgeWarnSeconds: number;
  eliteSurgeAdvanceWarnSeconds: number;
  eliteSurgeDropSupply: boolean;
  barrageStartPct: number;
  barrageInterval: number;
  barrageCount: number;
  barrageGapDeg: number;
  barrageBulletSpeed: number;
  barrageBulletDamage: number;
  barrageBulletCap: number;
  barrageHitIFrames: number;
  barrageWarnSeconds: number;
  barrageStopRangedSpawn: number;
  finaleSeconds: number;
  contactCap: number;
  clearOnTimer: boolean;
}

export interface EndlessCycleRules {
  enabled: boolean;
  hpMul: number;
  dmgMul: number;
  speedAdd: number;
  speedCap: number;
  attackSpeedAdd: number;
  attackSpeedCap: number;
  enemyCap: number;
  modifierEnabled: boolean;
  modifierStartCycle: number;
  modifierNoRepeatPrev: boolean;
  modifierPool: string[];
  chestEnabled: boolean;
  chestHealPct: number;
  chestGoldBase: number;
  chestGoldPerCycle: number;
  bankEnabled: boolean;
  softCapCycle: number;
  softCapStep: number;
  maxMultiplierCap: number;
  endgameEnabled: boolean;
  cycleStartRestSeconds: number;
  cycleStartHealPct: number;
}

/** 18 个嵌套规则组的集合，`ModeRules` 在此基础上叠加旧的 55 个平铺字段。 */
export interface RuleGroups {
  pacing: PacingRules;
  lootRules: LootRules;
  tower: TowerRules;
  siege: SiegeRules;
  extraction: ExtractionRules;
  gamble: GambleRules;
  deck: DeckRules;
  bossRush: BossRushRules;
  twinBoss: TwinBossRules;
  killRush: KillRushRules;
  curseTrial: CurseTrialRules;
  eliteCarnival: EliteCarnivalRules;
  gateDraft: GateDraftRules;
  challengeScore: ChallengeScoreRules;
  escortPush: EscortPushRules;
  captureScore: CaptureScoreRules;
  survivalTimeline: SurvivalTimelineRules;
  endlessCycle: EndlessCycleRules;
}

// ---------------------------------------------------------------------------
// 牌组（尖塔牌组模板）内容类型：卡池、起始牌组、意图敌人与意图首领。
// ---------------------------------------------------------------------------

export type DeckCardRarity = 0 | 1 | 2;
export type DeckCardType = 'attack' | 'skill' | 'power' | 'status' | 'curse';
export type DeckCardTarget = 'enemy' | 'all' | 'self' | 'none';
export type DeckIntentKind =
  | 'attack'
  | 'attackMulti'
  | 'block'
  | 'buff'
  | 'debuff'
  | 'addStatus'
  | 'charge'
  | 'unknown';

export interface DeckCardValues {
  damage?: number;
  hits?: number;
  block?: number;
  draw?: number;
  energy?: number;
  heal?: number;
  strength?: number;
  vulnerable?: number;
  weak?: number;
  burn?: number;
  wound?: number;
  /** 升级后的数值增量（费用 −1 用 cost: -1 表示）。 */
  upgradeDelta?: Partial<Record<'damage' | 'block' | 'draw' | 'energy' | 'heal' | 'strength' | 'vulnerable' | 'weak' | 'burn' | 'wound' | 'hits' | 'cost' | 'special', number>>;
  /** 卡牌专属的扩展数值（如处决阈值、双刃加伤等），缺省视为 0。 */
  special?: number;
}

export interface DeckCardDef {
  id: string;
  name: string;
  glyph: string;
  color: number;
  rarity: DeckCardRarity;
  type: DeckCardType;
  cost: number | 'X';
  target: DeckCardTarget;
  values: DeckCardValues;
  desc: string;
  flavor: string;
}

export interface DeckIntent {
  kind: DeckIntentKind;
  value?: number;
  times?: number;
  status?: 'vulnerable' | 'weak' | 'burn' | 'wound' | 'strength' | 'block' | string;
  count?: number;
  /** 是否作用于全部敌人（如「全体 8 伤」）。 */
  aoe?: boolean;
}

export interface DeckEnemyDef {
  id: string;
  name: string;
  hp: number;
  intents: DeckIntent[];
}

export interface DeckBossDef {
  id: string;
  name: string;
  hp: number;
  phase1: DeckIntent[];
  phase2: DeckIntent[];
  phase2AtPct: number;
}

export interface DeckStartingEntry {
  cardId: string;
  count: number;
}

export interface DeckContent {
  cards: DeckCardDef[];
  startingDeck: DeckStartingEntry[];
  enemies: DeckEnemyDef[];
  bosses: DeckBossDef[];
}

export interface ModeRules extends RuleGroups {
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
  /** 默认是否自动穿戴战力更高的掉落装备；关闭后装备先进入背包，可在背包界面由玩家手动开关覆盖。 */
  autoEquipEnabled: boolean;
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
  /** 牌组模板的卡池、起始牌组、意图敌人与首领内容（v6 起所有配置恒存在）。 */
  deck: DeckContent;
}
