import { Container, Graphics, Rectangle, Sprite, Text, Texture, type FederatedPointerEvent } from 'pixi.js';
import { COLORS, FIELD, H, ITEMS_PER_PAGE, SLOT_ORDER, W } from './config.ts';
import type {
  BoonCounts,
  BoonDef,
  BossKind,
  ChallengePbSnapshot,
  EnemyType,
  GameConfig,
  GameState,
  Item,
  PlayerStats,
  Rarity,
  RecordData,
  RunRecordEntry,
  SlotId,
  WaveEventId,
} from './types.ts';
import { createRng, type Rng } from './rng.ts';
import {
  generateItem,
  generateLootItem,
  generateStarterWeapon,
  rarityLabel,
  salvageValue,
} from './items.ts';
import {
  addBoon,
  applyExecute,
  calcPower,
  cooldownOf,
  computeRuleBonus,
  computeStats,
  drawBoons,
  mitigateDamage,
  rollDamage,
  xpForLevel,
} from './progression.ts';
import {
  activePacingRules,
  breatherSpawnScale,
  earlyCallGold,
  isBreatherWave,
  isPacingBossWave,
  isPacingEliteWave,
  waveClearGold,
  waveClearHeal,
  waveGrowth,
  wavePreviewText,
} from './pacing.ts';
import { coachTick, coachTipsForConfig, createCoachState, type CoachSnapshot, type CoachState, type CoachTip } from './coach.ts';
import {
  LegendaryPityTracker,
  WAVE_GUARANTEE_ITEM_CHANCE,
  activeLootRules,
  bossMinRarity,
  canReforge,
  reforgeCost,
  resolveAutoEquipEnabled,
  waveDropPlan,
} from './loot-rules.ts';
import {
  breaksActiveSet,
  evaluateAutoEquip,
  towerEquipmentBonus,
  towerEquipmentSummary,
  type AutoEquipPolicy,
  type AutoEquipSkipReason,
} from './equip-policy.ts';
import {
  DamageNumberAggregator,
  MAX_FLOAT_TEXTS,
  TRAUMA_MAX_SHAKE_PX,
  addTrauma,
  createFlashGate,
  decayTrauma,
  gateFlash,
  hitStopEnabled,
  hitStopForHit,
  hitStopSimScale,
  mergeHitStop,
  tickHitStop,
  traumaShakeOffset,
  type FlashGateState,
} from './feedback.ts';
import {
  TOUCH_JOYSTICK_BASE_RADIUS,
  TOUCH_JOYSTICK_KNOB_TRAVEL,
  applyJoystickDeadzone,
  deflectAngle,
  extractionTouchButtonLayout,
  gamepadAimAssist,
  pickAimTarget,
  pointInRect,
  stepAimAngle,
  touchButtonLayout,
  touchJoystickLayout,
  towerMenuLayout,
  type AimCandidate,
  type AimTargetSelection,
  type TowerMenuButtonLayout,
  type TowerMenuButtonSpec,
} from './aim.ts';
import { bossPhaseExtraMoves, evaluateBossPhases } from './boss-phase.ts';
import {
  BOSS_SIEGE_INTERVAL,
  SAPPER_FUSE_SECONDS,
  SAPPER_TRIGGER_RADIUS,
  advanceTrack,
  bossSiegeDamage,
  canPlaceTower,
  distanceToPolyline,
  generateTowerSpots,
  nextUpgradeCost,
  sapperExplodeDamage,
  selectTowerTarget,
  towerBuildCost,
  towerRebuildCost,
  towerOrderDamage,
  towerOrderDefs,
  TOWER_ORDER_BLOCK_PCT,
  TOWER_ORDER_BLOCK_RADIUS,
  TOWER_ORDER_BLOCK_SECONDS,
  TOWER_ORDER_CORE_HEAL_PCT,
  TOWER_ORDER_GUARD_MULT,
  TOWER_ORDER_GUARD_SECONDS,
  TOWER_ORDER_HASTE_MULT,
  TOWER_ORDER_HASTE_SECONDS,
  TOWER_ORDER_THUNDER_RADIUS,
  towerShotProfile,
  towerTrack,
  trackPosition,
  type PathTrack,
  type TowerShotProfile,
  type TowerSpot,
  type TowerTargetCandidate,
} from './tower-defense.ts';
import {
  TOWER_PATH_LABELS,
  TOWER_SPOT_BONUS_DEFS,
  getTowerKind,
  isTowerBuildPath,
  towerSellRefund,
  type TowerKind as DefenseTowerKind,
  type TowerKindDef,
  type TowerPathChoice,
  type TowerSpotBonus,
  type TowerTargetMode,
} from './towers.ts';
import {
  EXTRACTION_CHANNEL_COLORS,
  EXTRACTION_EARLY_BONUS_PCT,
  EXTRACTION_EARLY_RATIO,
  EXTRACTION_FULL_SALVAGE_RATE,
  EXTRACTION_HOUNDMASTER_POUNCE_DAMAGE,
  EXTRACTION_HOUNDMASTER_ROAR_RADIUS,
  EXTRACTION_HOUNDMASTER_SUMMON_COUNT,
  EXTRACTION_HOUNDMASTER_SUMMON_INTERVAL,
  EXTRACTION_LOOT_RADIUS,
  EXTRACTION_POINT_RADIUS,
  EXTRACTION_RAID_WARN_RATIO,
  EXTRACTION_TARGET_SPAWNS,
  bountyTargetMinRarity,
  campHealAmount,
  campOffers,
  campPurchase,
  channelRemaining,
  extractChannelDuration,
  extractionBagCap,
  extractionBagValue,
  extractionHoundmasterGold,
  extractionItemValue,
  extractionLootPositions,
  extractionLuck,
  extractionPointPositions,
  extractionSafeCap,
  extractionTargetGold,
  isEarlyExtractionWindow,
  isRaidWarnTime,
  lootChannelDuration,
  lootChannelTier,
  pushExtractionLoot,
  resolveExtractionSettlement,
  rollExtractionRarity,
  rollbackChannel,
  secureBestItem,
  shouldSpawnHoundmaster,
  startChannel,
  tickChannel,
  type CampActionId,
  type ExtractionChannel,
  type ExtractionSettlement,
} from './extraction.ts';
import {
  GAMBLE_EXCLUSIVE_IDS,
  GAMBLE_SKULL_TRIPLE_CURSE_ENEMY_DMG_PCT,
  GAMBLE_SKULL_TRIPLE_CURSE_GOLD_PCT,
  GAMBLE_SLOT_FIRST_SPIN_SECONDS,
  GAMBLE_SLOT_RESULT_SECONDS,
  GAMBLE_SLOT_SPIN_SECONDS,
  GAMBLE_START_GOLD,
  GAMBLE_SUIT_GLYPHS,
  GAMBLE_SWORD_PAIR_PCT,
  GAMBLE_SYMBOLS,
  bankruptReliefGold,
  canDoubleGamble,
  canHitGamble,
  canSurrenderGamble,
  formatGambleCard,
  gambleBetOptions,
  gambleDouble,
  gambleHit,
  gambleSlotCountdown,
  gambleSlotEvery,
  gambleStand,
  gambleSurrender,
  gambleSurrenderRate,
  getGambleSymbol,
  handTotal,
  isRedGambleCard,
  nextGambleLossStreak,
  pickGambleBonus,
  shouldGrantBankruptRelief,
  shouldOpenGambleTable,
  shouldTriggerGambleSlot,
  startGambleHand,
  startTeachingHand,
  type GambleCard,
  type GambleContext,
  type GambleHandOutcome,
  type GambleHandState,
  type GambleSymbolId,
} from './gamble.ts';
import {
  casinoGoalChips,
  casinoHandsExhausted,
  casinoMaxHands,
  casinoSlotEvery,
  casinoSlotWinsCountdown,
  resolveCasinoSlot,
  shouldTriggerCasinoSlot,
  spinCasinoSlot,
  type CasinoSlotResult,
} from './gamble-run.ts';
import { getTemplateRelics, getTemplateStartingRelic } from './relics.ts';
import {
  DECK_BASE_MAX_HP,
  DECK_RARITY_NAMES,
  DECK_RELICS,
  DECK_STARTING_RELIC,
  DECK_TYPE_NAMES,
  createDeckRun,
  deckAutoPlayTurn,
  deckAutoResolve,
  deckCampHealAmount,
  deckCampRest,
  deckCampUpgrade,
  deckCardCost,
  deckCardDesc,
  deckCardName,
  deckCardUpgradable,
  deckChooseReward,
  deckEndTurn,
  deckIncomingDamage,
  deckIntentPreview,
  deckPlayCard,
  deckSkipReward,
  deckSummary as formatDeckSummary,
  findDeckBoss,
  findDeckCard,
  findDeckEnemy,
  getDeckRelic,
  collectDeckBonus,
  pickDeckBonus,
  type DeckActionResult,
  type DeckBattleState,
  type DeckCardInstance,
  type DeckFloorKind,
  type DeckRunState,
} from './deck.ts';
import { isRuleGroupActive } from './rule-meta.ts';
import {
  addCurseMark,
  bossRushBlessingHeal,
  bossRushPhase2Bonus,
  bossRushShouldEnterPhase2,
  captureAttackBonusPct,
  captureShouldSpawnBoss,
  comboMaxTier,
  comboMultiplier,
  comboOnHurt,
  comboOnKill,
  comboTick,
  createCaptureScoreState,
  createComboState,
  createCurseTrialState,
  createEndlessCycleState,
  createEscortPushState,
  createGateDraftState,
  createKillRushState,
  createSlayerState,
  createSurvivalTimelineState,
  createTwinTokenState,
  curseMarkDamageMultiplier,
  curseTrialBossAffixCount,
  curseTrialReward,
  curseTrialRoll,
  curseTrialShouldOffer,
  curseTrialSkipHeal,
  curseTrialSummary,
  curseTrialTake,
  eliteCarnivalKingWave,
  eliteCarnivalReward,
  eliteCarnivalRoll,
  endlessChestReward,
  endlessExitRank,
  endlessIsEndgame,
  endlessSpawnAdjust,
  escortAuraBonus,
  ESCORT_KINDLE_NEED,
  ESCORT_KINDLE_PROGRESS,
  ESCORT_KINDLE_RADIUS,
  escortKindlePush,
  escortOnBossKilled,
  escortPlayerRegen,
  evaluateChallengeScore,
  gateBanish,
  gateCanBanish,
  gateRarityName,
  gateRefreshCost,
  gateSkipReward,
  getEndlessModifierDef,
  kingEliteAffixes,
  killRushAddStacks,
  rollDailyModifierIds,
  killRushAttackSpeedBonus,
  killRushGainFor,
  killRushMoveBonus,
  killRushOnHurt,
  killRushPickupBonus,
  killRushTick,
  killRushTier,
  killRushTierName,
  killRushWaveCount,
  rollBossRushBlessings,
  rollEndlessModifier,
  rollGateDraft,
  slayerOnEliteKill,
  slayerShockwaveDamage,
  slayerTick,
  sumBossRushBlessings,
  survivalBarrageAngles,
  survivalCanSpawnContact,
  survivalSpawnInterval,
  survivalSupplyBuff,
  survivalSupplyHeal,
  survivalSupplyOptions,
  survivalSupplyShield,
  survivalTimelineTick,
  tickCaptureScore,
  tickEscortPush,
  twinClampSeparation,
  twinEncounterAt,
  twinEnrageBonus,
  twinPartnerStats,
  twinTokenTick,
  type CaptureOccupancy,
  type CaptureScoreState,
  type ChallengeScoreBreakdown,
  type ComboState,
  type CurseTrialState,
  type EndlessCycleState,
  type EscortPushState,
  type GateDraftChoice,
  type GateDraftState,
  type KillRushState,
  type SlayerState,
  type SurvivalEvent,
  type SurvivalTimelineState,
  type TwinTokenState,
} from './rule-mechanics.ts';
import { RESONANCE_BOONS } from './resonance.ts';
import type { RuleBoonKey } from './types.ts';
import type { LootRules, PacingRules } from './types.ts';
import type { ItemGenOptions } from './items.ts';
import { bossKindOf, buildWave, endlessWaveMeta, isBossWave, resolveWaveDef, waveBossKind, waveTheme, type SpawnEntry } from './waves.ts';
import { DEFAULT_RECORD } from './schema.ts';
import {
  addRunHistory,
  loadMetaProgress,
  loadMutedSetting,
  loadRunHistory,
  recordKeyFor,
  saveMetaProgress,
  saveMutedSetting,
} from './storage.ts';
import {
  activeSetTier,
  countSetPieces,
  getEliteAffix,
  getItemSet,
  getLegendaryAffix,
  rollEliteAffix,
  rollEliteAffixes,
  type EliteAffixId,
  type ItemSetId,
  type LegendaryAffixId,
} from './affixes.ts';
import {
  getWaveEvent,
  rollAltarEvents,
  rollGates,
  rollWaveEvent,
  WAVE_CURSE,
  waveCurseDesc,
  type AltarEventDef,
  type AltarEventId,
  type GateDef,
  type GateId,
} from './events.ts';
import { DAILY_MODIFIER_COUNT, formatModifierList, type DailyModifierId } from './daily.ts';
import {
  ASSIST_MAX_LEVEL,
  assistBonusForLevel,
  assistDeckGold,
  assistDeckMaxHp,
  buildAssistSnapshot,
  clampAssistLevel,
  clearDefeatStreak,
  formatAssistSummary,
  loadDefeatStreak,
  recordDefeatStreak,
  resolveAssistLevel,
} from './assist.ts';
import {
  EMBER_MARK_MAX,
  clampEmberMark,
  clearEmberMarks,
  emberMarkBonus,
  formatEmberMarkSummary,
  formatEmberMarkTitle,
  loadEmberMark,
  recordEmberVictory,
} from './marks.ts';
import { BOSS_RUSH_BLESSINGS, INHERIT_MOVES, TWIN_BOSS_ENCOUNTERS, type BossRushBlessingDef } from './run-modifiers.ts';
import { getCurseDef } from './curse.ts';
import { challengeRankScoreBonus, evaluateChallengeRank, getChallengeRankDef } from './challenge.ts';
import { BOSS_NARRATOR_LINE, pickPoolNarrator } from './story.ts';
import {
  buildCodexView,
  emptyMetaProgress,
  evaluateAchievements,
  getAchievement,
  isCodexTab,
  type AchievementDef,
  type CodexTab,
  type CodexView,
  type MetaProgress,
} from './achievements.ts';
import { appStorage, hasDesktopStorage, loadControlPrefs, matchesActionKey, matchesCustomActionKey, prefersTouchControls, saveControlPrefs, type ControlPrefs } from './prefs.ts';
import { copyText, promptText, showCopyFallback } from './prompt.ts';
import { resolveAppQuery } from './routes.ts';
import {
  emptyGamepadReading,
  findActiveGamepad,
  gamepadPressedEdges,
  pulseGamepad,
  readGamepad,
  type GamepadLike,
  type GamepadReading,
} from './gamepad.ts';
import { autoCombatMode, getCombatStyle, type AutoCombatKind } from './modes.ts';
import {
  buildArena,
  buildBossVisual,
  buildEnemyVisual,
  buildGoldVisual,
  buildHealthVisual,
  buildHeroVisual,
  buildLootVisual,
  createGlowTextures,
  drawPortal,
  makeGlowSprite,
  type ArenaBuild,
  type BossVisual,
  type EnemyVisual,
  type GlowTextures,
  type HeroVisual,
  type LootVisual,
} from './art.ts';
import { AudioKit, type MusicScene } from './audio.ts';
import { GameUI, type BoonChip, type ChoiceView, type DeckCardView, type DeckEnemyView, type DeckRelicView, type DeckView, type EndView, type ExtractionSettlementView, type GambleCardView, type GambleTableView, type HudState, type IntroView, type InventoryView, type PauseView, type SlotSpinView, type UIActions } from './ui.ts';
import { angleDelta, clamp, dist, easeOutBack, easeOutCubic, formatCountdown, formatTime, lerp, randomRange, TAU } from './utils.ts';
import { makeText } from './ui-kit.ts';

interface PlayerState {
  x: number;
  y: number;
  r: number;
  level: number;
  xp: number;
  xpNext: number;
  hp: number;
  gold: number;
  kills: number;
  time: number;
  aim: number;
  attackCd: number;
  attackAnimT: number;
  attackAnimDur: number;
  attackAngle: number;
  attackSide: number;
  attackStep: number;
  comboTimer: number;
  qCd: number;
  eCd: number;
  dashCd: number;
  qMax: number;
  eMax: number;
  dashMax: number;
  dashTime: number;
  dashDirX: number;
  dashDirY: number;
  invuln: number;
  hurtFlash: number;
  knockX: number;
  knockY: number;
  moveVX: number;
  moveVY: number;
  walkPhase: number;
}

interface Enemy {
  id: number;
  type: EnemyType;
  elite: boolean;
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  xp: number;
  alive: boolean;
  state: 'spawn' | 'chase' | 'windup' | 'recover';
  stateT: number;
  stateDur: number;
  attackCd: number;
  specialCd: number;
  castHeal: boolean;
  face: number;
  knockX: number;
  knockY: number;
  hitFlash: number;
  bob: number;
  aimAngle: number;
  strafeDir: number;
  strafeT: number;
  sparkT: number;
  fuseT: number;
  slowT: number;
  /** 精英词缀编号，普通怪与分裂子体为空。 */
  affix?: EliteAffixId;
  /** 精英狂欢：一只精英可携带多条词缀（首条同时写入 affix 以兼容旧显示）。 */
  affixes?: EliteAffixId[];
  /** 词缀行为冷却（冰环/投石）与蓄力剩余时间。 */
  affixT?: number;
  affixCastT?: number;
  /** 冰环词缀：冷却剩余、预警剩余秒数与迫击词缀冷却剩余秒数（多词缀各自独立计时）。 */
  frostT?: number;
  frostCastT?: number;
  mortarT?: number;
  /** 再生词缀：受击后中断计时的剩余秒数。 */
  regenHitT?: number;
  /** 护盾词缀剩余护盾与回复延迟计时。 */
  shield: number;
  shieldMax: number;
  shieldT: number;
  /** 来自敌人配置的护甲值（重炮对护盾/护甲目标享有专精增伤）。 */
  armor?: number;
  /** 影刃破绽标记剩余时间，期间受到普攻暴击率提升。 */
  exposedT: number;
  /** 是否为分裂产生的子体，子体不再继续分裂。 */
  splitChild?: boolean;
  /** 塔防路径模式标记：该敌人沿出怪路径推进，不走通用追击 AI。 */
  laneKind?: boolean;
  /** 沿路径已行进的距离（像素，单调递增）与横向错位偏移。 */
  laneProgress?: number;
  laneLateral?: number;
  /** 爆破工自爆引信倒计时（秒），大于 0 时停步待爆。 */
  laneFuseT?: number;
  /** 毒雾塔叠层数、剩余持续时间与每层每秒毒伤（无视护盾）。 */
  poisonStacks?: number;
  poisonT?: number;
  poisonDps?: number;
  /** 冰霜塔减速幅度（0–1），与减速剩余时间 slowT 配合决定移速。 */
  laneSlowPct?: number;
  /** 非塔防怪物的自定义减速幅度（0–1，共鸣技能减速等），slowT 期间取与基础霜冻中更慢者。 */
  slowPct?: number;
  /** 搜打撤·拾荒鼠叼走的掉落物（击杀后掉回）。 */
  carriedItem?: Item;
  /** 搜打撤·拾荒鼠叼走的金币数额（击杀后掉回）。 */
  carriedGold?: number;
  /** 赌坊·骰子小鬼掷出 3–4 时的自身加速剩余秒数（移速 ×1.5）。 */
  hasteT?: number;
  /** 护送·熄灯者被玩家逼近后的逃跑剩余秒数（期间朝远离主角的方向移动）。 */
  fleeT?: number;
  vis: EnemyVisual;
}

interface BossState {
  /** 稳定的首领目标编号（主王 -2 / 伙伴 -3）：伙伴晋升为主王后保持不变，供伤害飘字聚合与穿透弹命中记录持久区分。 */
  uid: number;
  kind: BossKind;
  name: string;
  title: string;
  accent: number;
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  phase: number;
  action: string;
  actT: number;
  actDur: number;
  cd: number;
  patternIndex: number;
  fired: boolean;
  fired2: boolean;
  fired3: boolean;
  face: number;
  hitFlash: number;
  bob: number;
  chargeDirX: number;
  chargeDirY: number;
  chargeHit: boolean;
  trailTimer: number;
  spiralTimer: number;
  spiralAngle: number;
  patternStep: number;
  telegraph: Graphics | null;
  visual: BossVisual;
  /** 塔防路径模式：首领沿路径已行进的距离；到达终点后标记 atCore 并周期性轰击核心。 */
  laneProgress?: number;
  /** 塔防双王伙伴沿路径法线的横向错位，避免同场首领完全重叠。 */
  laneLateral?: number;
  atCore?: boolean;
  /** 攻城强化：当前轰击的防御塔位索引、轰击冷却与攻击核心的冷却。 */
  siegeTower?: number;
  siegeCd?: number;
  coreAttackCd?: number;
  /** 阶段额外招式冷却与预警剩余时间（冰环 / 锤震等由 BossDef.phases.extraMoves 解锁的周期招式）。 */
  phaseMoveCd?: number;
  phaseCastT?: number;
  /** 首领精英词缀：精英之王固定 3 条，诅咒试炼达到词缀等级后随机 1 条。 */
  affixes?: EliteAffixId[];
  /** 护盾词缀护盾池与受击后的再生延迟计时。 */
  shield?: number;
  shieldMax?: number;
  shieldT?: number;
  /** 再生词缀受击中断计时。 */
  regenHitT?: number;
  /** 冰环词缀的冷却与预警计时。 */
  affixFrostT?: number;
  affixFrostCastT?: number;
  /** 迫击词缀冷却计时。 */
  affixMortarT?: number;
  /** 完美闪避触发的破绽剩余秒数：期间首领受到额外伤害。 */
  exposeT?: number;
}

interface Bullet {
  source: 'enemy' | 'player';
  kind: 'arrow' | 'ember' | 'orb' | 'wave';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  damage: number;
  mult: number;
  skill: boolean;
  color: number;
  view: Container;
  life: number;
  age: number;
  angle: number;
  hitIds: Set<number>;
  hitBoss: boolean;
  trailT: number;
  rot: number;
  stamp: number;
  /** 咒术祭司的咒弹：命中主角时叠加一层咒痕。 */
  curseMark?: boolean;
  /** 熄灯者的灯焰弹：只与灵火结算碰撞，不伤害主角。 */
  targetFlame?: boolean;
  /** 生存时间轴环形弹幕：命中主角时按 survivalTimeline.barrageHitIFrames 给予受击无敌帧。 */
  barrage?: boolean;
  /** 擦弹标记：每发敌弹只结算一次擦弹充能。 */
  grazed?: boolean;
}

interface Hazard {
  mode: 'explode' | 'burn';
  sub: 'slam' | 'meteor' | 'nova' | 'bomb' | 'burn';
  x: number;
  y: number;
  r: number;
  delay: number;
  delayMax: number;
  age: number;
  life: number;
  lifeMax: number;
  damage: number;
  color: number;
  tick: number;
  tickT: number;
  sourceId: number;
  view: Container;
  g: Graphics;
  spin: number;
  dead: boolean;
}

interface Portal {
  x: number;
  y: number;
  type: EnemyType;
  elite: boolean;
  t: number;
  delay: number;
  radius: number;
  color: number;
  view: Container;
  g: Graphics;
  glow: Sprite;
}

interface Pickup {
  kind: 'item' | 'gold' | 'health';
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  magnet: boolean;
  value: number;
  item?: Item;
  view: Container;
  glow?: Sprite;
  seal?: Container;
  bob: number;
  life: number;
  dead: boolean;
}

interface Particle {
  sprite: Sprite;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  endScale: number;
  alpha: number;
  gravity: number;
  drag: number;
  spin: number;
  rotation: number;
}

interface Effect {
  view: Container;
  t: number;
  dur: number;
  update: (k: number) => void;
}

type FloatKind = 'enemy' | 'crit' | 'player' | 'heal' | 'info';

const FLOAT_STYLES: Record<FloatKind, { color: number; size: number; dur: number; rise: number; crit: boolean }> = {
  enemy: { color: 0xfff3d6, size: 19, dur: 0.82, rise: 48, crit: false },
  crit: { color: 0xffd45e, size: 25, dur: 1.02, rise: 66, crit: true },
  player: { color: 0xff6b5e, size: 23, dur: 0.88, rise: 52, crit: false },
  heal: { color: 0x7df29a, size: 21, dur: 0.92, rise: 52, crit: false },
  info: { color: 0xffe08a, size: 16, dur: 0.9, rise: 40, crit: false },
};

interface FloatText {
  text: ReturnType<typeof makeText>;
  kind: FloatKind;
  startX: number;
  startY: number;
  vx: number;
  rise: number;
  t: number;
  dur: number;
  crit: boolean;
  /** 伤害数字归属的受击目标编号：飘字过期或被挤出时用于清理 damageFloatByTarget 聚合表，避免长局内条目无限增长。 */
  targetId?: number;
}

interface ParticleOptions {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  endScale?: number;
  alpha?: number;
  color: number;
  gravity?: number;
  drag?: number;
  spin?: number;
  tex?: 'glow' | 'dot';
}

interface BurstOptions {
  speedMin?: number;
  speedMax?: number;
  sizeMin?: number;
  sizeMax?: number;
  lifeMin?: number;
  lifeMax?: number;
  gravity?: number;
  drag?: number;
  angle?: number;
  spread?: number;
  tex?: 'glow' | 'dot';
}

const PLAYER_BODY_RADIUS = 14;

// 千军割草无双乱舞：击杀充能满槽后按 Q 触发 4 秒无敌旋斩，期间吸附敌人、击杀可延长持续时间并以余烬风暴收尾。
const MUSOU_MAX_CHARGE = 100;
const MUSOU_DURATION = 4;
const MUSOU_MAX_DURATION = 6;
const MUSOU_KILL_EXTEND = 0.06;
const MUSOU_RADIUS = 180;
const MUSOU_PULL_RADIUS = 200;
const MUSOU_PULL_SPEED = 260;
const MUSOU_ATTACK_INTERVAL = 0.18;
const MUSOU_DAMAGE_MULT = 1.1;
const MUSOU_SPEED_ADD = 0.25;
const MUSOU_FINISH_RADIUS = 260;
const MUSOU_FINISH_MULT = 1.8;

// 永夜求生擦弹与破晓闪避：贴近敌弹擦过累积充能，满槽后的下一次闪避清弹并获得慢动作与额外无敌。
const SURVIVAL_GRAZE_MAX = 30;
const SURVIVAL_GRAZE_RANGE = 16;
const SURVIVAL_GRAZE_COOLDOWN = 0.06;
const SURVIVAL_DAWN_RADIUS = 140;
const SURVIVAL_DAWN_SLOWMO = 0.25;
const SURVIVAL_DAWN_SLOW_SCALE = 0.35;
// 首领战完美闪避的凝时窗口：闪避穿过攻击时触发短慢动作并让首领暴露破绽。
const PERFECT_DODGE_SLOWMO = 0.3;
const PERFECT_DODGE_EXPOSE = 1.6;
const PERFECT_DODGE_COOLDOWN = 0.6;

// 命中来源：用于区分普攻、技能与其他伤害（陷阱、爆炸、连锁、防御塔），决定连锁类效果是否触发。
type HitSource = 'attack' | 'skill' | 'other';

type TowerKind = 'basic' | 'rapid' | 'cannon' | 'frost';

/** 塔防自由建塔模式下的一座已建防御塔（含攻城强化的生命值与重建状态）。 */
interface DefenseTower {
  /** 占用的建塔点索引。 */
  spot: number;
  kind: DefenseTowerKind;
  x: number;
  y: number;
  level: number;
  hp: number;
  maxHp: number;
  cd: number;
  angle: number;
  /** 累计投入金币（用于出售返还计算）。 */
  invested: number;
  targetMode: TowerTargetMode;
  /** 存活状态：攻城模式被毁后为 false，可半价重建。 */
  alive: boolean;
  view: Container;
  body: Container;
  head: Container;
  glow: Sprite;
  /** 攻城模式的生命条。 */
  bar: Graphics;
  /** 等级与破坏状态文字。 */
  badge: Text;
}

// 塔防防御塔底座碰撞半径：爆破工以「到塔身边缘距离」判定引爆，首领攻城距离也按中心距计算。
const DEFENSE_TOWER_BODY_RADIUS = 26;

// 索敌模式循环顺序与中文标签。
const TOWER_TARGET_ORDER: TowerTargetMode[] = ['first', 'strongest', 'nearest', 'mostHp'];
const TOWER_TARGET_LABELS: Record<TowerTargetMode, string> = {
  first: '最前',
  strongest: '最强',
  nearest: '最近',
  mostHp: '当前生命最高',
};

/** 出售撤销快照：记录 2 秒内可原样恢复的塔数据与需要退还的返还金币。 */
interface TowerSellUndo {
  spot: number;
  kind: DefenseTowerKind;
  level: number;
  /** 出售时的生命比例，撤销时恢复受损塔的原有生命而不是回满。 */
  hpRatio: number;
  invested: number;
  targetMode: TowerTargetMode;
  refund: number;
  expiresAt: number;
}

interface BountyModifier {
  id: 'swift' | 'iron' | 'rage' | 'gold' | 'plain';
  name: string;
  short: string;
  desc: string;
  glyph: string;
  color: number;
  hpMult: number;
  speedMult: number;
  damageMult: number;
  rewardMult: number;
}

const BOUNTY_MODIFIERS: BountyModifier[] = [
  { id: 'swift', name: '迅捷悬赏', short: '迅捷', desc: '目标移动速度提升', glyph: '疾', color: 0x5fe3d4, hpMult: 1, speedMult: 1.28, damageMult: 1, rewardMult: 1.1 },
  { id: 'iron', name: '铁壁悬赏', short: '铁壁', desc: '目标生命大幅提升', glyph: '壁', color: 0x9fe8ff, hpMult: 1.65, speedMult: 0.96, damageMult: 1, rewardMult: 1.2 },
  { id: 'rage', name: '狂怒悬赏', short: '狂怒', desc: '目标伤害提升', glyph: '怒', color: 0xff9b5e, hpMult: 1.15, speedMult: 1.05, damageMult: 1.4, rewardMult: 1.25 },
  { id: 'gold', name: '重金悬赏', short: '重金', desc: '契约奖励翻倍', glyph: '金', color: 0xffd166, hpMult: 1.2, speedMult: 1, damageMult: 1.1, rewardMult: 2 },
];

// 关闭契约词缀功能时使用的标准词缀，保持目标基础属性与金色提示。
const NEUTRAL_BOUNTY_MODIFIER: BountyModifier = {
  id: 'plain',
  name: '标准契约',
  short: '标准',
  desc: '无额外契约词缀',
  glyph: '契',
  color: 0xedbf70,
  hpMult: 1,
  speedMult: 1,
  damageMult: 1,
  rewardMult: 1,
};

// 赌坊专属怪与首领的招式常量（第 21 轮第 16 节 / 第 23 轮 R8–R11 定稿）。
/** 牌桌恶棍被击杀时额外掉落的金币（直接入账）。 */
const GAMBLE_CARDSHARK_EXTRA_GOLD = 12;
/** 骰子小鬼掷出 6 自爆时掉落的金币（直接掉在地面）。 */
const GAMBLE_CHIPIMP_SELF_DESTRUCT_GOLD = 10;
/** 骰子小鬼自爆伤害与基础爪击伤害的比值（14 / 6）。 */
const GAMBLE_CHIPIMP_SELF_DESTRUCT_DMG_RATIO = 14 / 6;
/** 庄家「加注」偷取主角当前筹码的比例。 */
const GAMBLE_DEALERKING_RAISE_STEAL_PCT = 0.1;
/** 庄家「加注」后击杀庄家双倍取回被偷筹码的时限（秒）。 */
const GAMBLE_DEALERKING_RAISE_RECOVER_SECONDS = 5;
/** 庄家二阶段定期再次「加注」的间隔（秒）。 */
const GAMBLE_DEALERKING_RAISE_INTERVAL = 8;
/** 骰子小鬼掷骰间隔（秒）；specialCd 初始化取 1.6–2.6，首次掷骰后固定为该间隔。 */
const GAMBLE_CHIPIMP_ROLL_INTERVAL = 2.5;

type TouchRole = 'joystick' | 'attack' | 'q' | 'e' | 'dash' | 'loot' | 'safe';

type TouchButtonRole = Exclude<TouchRole, 'joystick'>;

interface TouchControlButton {
  role: TouchButtonRole;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  r: number;
  glyph: string;
  label: string;
  color: number;
  view: Container;
  bg: Graphics;
  glyphText: Text;
  labelText: Text;
  cdText: Text;
  pressed: boolean;
}

interface Obstacle {
  id: number;
  kind: 'crate' | 'pillar' | 'crystal';
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
  view: Container;
  body: Graphics;
  bar: Graphics;
  glow: Sprite;
}

// 烈焰轨迹：炎途词缀与烬火三件档留下的持续灼烧区域。
interface FireTrail {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
  tickT: number;
  view: Container;
  g: Graphics;
}

// 延迟余波：裂空回响词缀在短暂延迟后于原地再次释放的范围伤害。
interface PendingPulse {
  t: number;
  x: number;
  y: number;
  radius: number;
  mult: number;
  color: number;
}

// 镜影分身：千面幻后释放的幻象分身，存活期间发射环形弹幕。
interface MirageClone {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  fired: boolean;
  bob: number;
  /** 生成分身的幻后目标编号（-2 主王 / -3 伙伴），开火时按分身归属恢复出招上下文。 */
  ownerUid: number;
  /** 生成分身时幻后的伤害缩放（伙伴为 partnerDmgMul），避免令牌轮转后错用当前持令牌者的倍率。 */
  ownerScale: number;
  view: Container;
  body: Container;
  aura: Sprite;
}

// 护送灵火：沿固定路径前进的护送目标，敌人直扑灵火造成伤害。
interface EscortFlame {
  x: number;
  y: number;
  r: number;
  hp: number;
  maxHp: number;
  progress: number;
  view: Container;
  body: Container;
  fill: Graphics;
  glow: Sprite;
}

// 占领据点：站入阵眼读条占领，敌人进入范围时进入争夺状态。
interface CaptureZone {
  x: number;
  y: number;
  r: number;
  progress: number;
  captured: boolean;
  contested: boolean;
  view: Container;
  g: Graphics;
  label: Text;
}

/** 搜打撤搜刮点：固定坐标、容器稀有度与档位、是否已搜、视图与读条环。 */
interface ExtractionLootPoint {
  x: number;
  y: number;
  rarity: Rarity;
  tier: 0 | 1 | 2;
  looted: boolean;
  /** 当前是否处于靠近高亮范围，用于按帧检测变化并重绘箱体。 */
  near: boolean;
  view: Container;
  body: Graphics;
  ring: Graphics;
  label: Text;
}

/** 搜打撤撤离点：圆形读条区域与视图。 */
interface ExtractionExitPoint {
  x: number;
  y: number;
  r: number;
  view: Container;
  body: Graphics;
  ring: Graphics;
  label: Text;
}

// 将数字或文本种子换算为稳定的 32 位无符号整数，供可复现随机数使用。
function normalizeRunSeed(value: string | number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.floor(value) >>> 0 || 1;
  }
  const text = String(value).trim();
  if (/^\d+$/.test(text)) return Number(text) >>> 0 || 1;
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0 || 1;
}

// 生成本地日期键（YYYY-MM-DD），用于每日挑战固定种子与独立存档隔离。
function localDateKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// 将整数颜色转换为 #rrggbb 文本，供文本样式与调试输出使用。
function hexColorText(color: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(color))).toString(16).padStart(6, '0')}`;
}

export interface StartRunOptions {
  seed?: string | number;
  daily?: boolean;
  /** 重开或调试开局时跳过序章遮罩。 */
  skipIntro?: boolean;
  /** 显式指定本局余烬援助等级（0–3），缺省按操控设置与连败次数解析。 */
  assistLevel?: number;
  /** 显式指定本局余烬印记等级（0–10），缺省读取通关记录；每日挑战与预览固定为 0。 */
  emberMark?: number;
}

interface LootPrefs {
  autoSalvageBelow: number;
  filterRarity: number;
  filterSlot: SlotId | 'all';
  // 自动穿戴的玩家覆盖值：null 表示跟随作品配置中的 autoEquipEnabled 默认开关。
  autoEquip: boolean | null;
  // 套装保护：开启时自动换装不会拆散已激活的套装档位。
  autoEquipGuardSet: boolean;
  // 自动穿戴最低稀有度阈值：-1 表示不限制，否则新掉落稀有度低于该档时只入包不自动穿戴。
  autoEquipMinRarity: number;
}

const LOOT_PREFS_KEY = 'ember-rift-loot-prefs-v1';
// 默认掉落偏好：不自动分解、不筛选掉落，自动穿戴跟随作品配置并默认开启套装保护与不限制稀有度。
const DEFAULT_LOOT_PREFS: LootPrefs = {
  autoSalvageBelow: -1,
  filterRarity: -1,
  filterSlot: 'all',
  autoEquip: null,
  autoEquipGuardSet: true,
  autoEquipMinRarity: -1,
};

// 余烬裂隙主控制器：管理战斗循环、波次、首领、掉落、背包与界面状态。

// 解析记录中保存的沙漏分项 PB：字段缺失或非法时返回 null，合法时各分项取非负数值。
function parseChallengePb(raw: unknown): ChallengePbSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  return {
    total: Math.max(0, Number(item.total) || 0),
    time: Math.max(0, Number(item.time) || 0),
    survival: Math.max(0, Number(item.survival) || 0),
    combo: Math.max(0, Number(item.combo) || 0),
    noHit: Math.max(0, Number(item.noHit) || 0),
  };
}

export class Game {
  private app: { canvas: HTMLCanvasElement; ticker: unknown };
  private stage: Container;
  private textures: GlowTextures;
  private ui: GameUI;
  private actions: UIActions;
  private audio: AudioKit;
  private rng: Rng;
  private config: GameConfig;
  private previewMode: boolean;
  private baseRecordKey: string;
  private recordKey: string;
  private runSeed = 1;
  private dailyChallenge = false;
  /** 标题页当前展示数据对应的本地日期键：跨过零点后据此自动刷新今日词缀与今日最佳。 */
  private titleDayKey = '';
  private seededRun = false;
  private dailyKey = '';

  private world = new Container();
  private bgLayer = new Container();
  private decalLayer = new Container();
  private modeLayer = new Container();
  private lootLayer = new Container();
  private entityLayer = new Container();
  private bulletLayer = new Container();
  private fxLayer = new Container();
  private textLayer = new Container();
  private arena!: ArenaBuild;
  private heroVis!: HeroVisual;
  private flashSprite!: Sprite;
  private darkenOverlay: Graphics | null = null;
  private flashRate = 0;

  private state: GameState = 'title';
  private elapsed = 0;
  private runTime = 0;
  private player: PlayerState;
  private stats: PlayerStats;
  private equipped: Partial<Record<SlotId, Item>> = {};
  private bag: Item[] = [];
  private boons: BoonCounts = {};
  private boonChipCache: BoonChip[] = [];
  private boonChipKey = '';
  private enemies: Enemy[] = [];
  private boss: BossState | null = null;
  private bullets: Bullet[] = [];
  private bulletTick = 0;
  private hazards: Hazard[] = [];
  private portals: Portal[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private particlePool: Sprite[] = [];
  private effects: Effect[] = [];
  private floats: FloatText[] = [];
  private floatPool = new Map<FloatKind, Array<ReturnType<typeof makeText>>>();

  private spawnQueue: SpawnEntry[] = [];
  private wave = 1;
  private waveActive = false;
  private waveTime = 0;
  private waveTotal = 0;
  private intermission = 0;
  private clearDelay = 0;
  private victoryTimer = 0;
  private nextEnemyId = 1;

  private core: { x: number; y: number; r: number; hp: number; maxHp: number; alive: boolean; view: Container; body: Container; fill: Graphics; glow: Sprite } | null = null;
  private towers: Array<{ kind: TowerKind; x: number; y: number; cd: number; angle: number; view: Container; head: Container; glow: Sprite; range: number }> = [];
  // 塔防自由建塔状态：路径轨道、建塔点、已建防御塔与当前的选中/预览。
  private defTowers: DefenseTower[] = [];
  private towerTrackData: PathTrack | null = null;
  private towerSpotList: TowerSpot[] = [];
  private towerPathId: TowerPathChoice = 'lane';
  private towerBoardG: Graphics | null = null;
  private towerSelectedSpot = -1;
  private towerSelectedTower = -1;
  private towerSelectedKind: DefenseTowerKind = 'arrow';
  /** 塔防指挥官号令冷却与增益计时：Q/E 冷却、攻城战鼓攻速与加固减伤剩余时间。 */
  private towerOrderQCd = 0;
  private towerOrderECd = 0;
  private towerOrderHasteT = 0;
  private towerOrderGuardT = 0;
  private towerFirstArrow = false;
  private towerSellUndo: TowerSellUndo | null = null;
  // 塔防首波等待开关：进入塔防后先停留在布防阶段，玩家点击「开始第 1 波」或按 Enter 后才生成出怪队列。
  private towerFirstWavePending = false;
  private obstacles: Obstacle[] = [];
  private nextObstacleId = 1;
  private survivalLeft = 0;
  private survivalElapsed = 0;
  private survivalSpawnT = 0;
  private survivalPulseT = 0;
  private survivalMilestone = 15;
  private survivalBarrageAlt = false;
  private survivalSpawnTick = 0;
  private survivalEliteSurge = false;
  private survivalCleanup = false;
  private bountyRound = 1;
  private bountyLeft = 0;
  private bountyPhase: 'active' | 'intermission' | 'cleared' = 'active';
  private bountyIntermission = 0;
  private bountyTargetIds = new Set<number>();
  private bountyTargetsLeft = 0;
  private bountyModifier: BountyModifier = BOUNTY_MODIFIERS[0];
  // 搜打撤（extraction）运行时状态：突袭轮次、时钟、搜刮点/撤离点、背包与安全箱、读条、保险与结算。
  private extractionLoot: ExtractionLootPoint[] = [];
  private extractionExits: ExtractionExitPoint[] = [];
  private extractionRaid = 1;
  private extractionDone = 0;
  private extractionRaidElapsed = 0;
  private extractionRaidLeft = 0;
  private extractionBag: Item[] = [];
  private extractionSafe: Item[] = [];
  private extractionBagUpgrade = 0;
  private extractionSafeUpgrade = 0;
  private extractionInsured = false;
  private extractionChannel: ExtractionChannel | null = null;
  private extractionHoundSpawned = false;
  private extractionSpawnT = 0;
  private extractionSpawnTick = 0;
  private extractionSettlement: ExtractionSettlement | null = null;
  /** 开启「悬赏目标保留」时，成功撤离后带入下一次突袭的存活目标（类型与血量比例）。 */
  private extractionKeptTargets: Array<{ type: EnemyType; hpRatio: number }> = [];
  /** HUD 使用的搜打撤即时提示（离开撤离圈、背包已满等）。 */
  private extractionHint = '';
  /** 搜打撤即时提示的剩余显示时间（秒）。 */
  private extractionHintT = 0;
  /** 撤离警报节拍计时：读条期间每隔固定间隔触发一次脉冲提示音与环光。 */
  private extractionAlarmT = 0;
  /** 最近一次撤离/阵亡结算的三栏视图（供通关或阵亡结算页展示）。 */
  private extractionSettlementView: ExtractionSettlementView | null = null;
  /** 突袭剩余时间预警是否已播报（每次突袭重置）。 */
  private extractionWarned = false;
  // 赌坊（gamble）运行时状态：倍率、击杀计数、赌桌对局、押注/结果焦点、破产保护、老虎机滚动与临时增益。
  /** 当前倍率（胜/黑杰克派彩与老虎机金币乘数，夹在 [multStart, multMax]）。 */
  private gambleMult = 1;
  /** 赌坊模式下累计击杀数（决定老虎机触发与权重档位）。 */
  private gambleKills = 0;
  /** 当前进行的 21 点手牌状态；押注阶段为 null。 */
  private gambleTable: GambleHandState | null = null;
  /** 当前赌桌类型：none 未开桌 / teaching 开局教学局 / run 正式独立赌局。 */
  private gambleTableKind: 'none' | 'teaching' | 'run' = 'none';
  /** 押注阶段焦点档位下标。 */
  private gambleBetIndex = 0;
  /** 结果阶段焦点选项下标。 */
  private gambleResultIndex = 0;
  /** 正式赌局累计胜场（含黑杰克，决定老虎机触发与权重档位）。 */
  private gambleWins = 0;
  /** 老虎机剑符号给下一手胜局的额外返还比例（按押注筹码计）。 */
  private gambleNextWinBonusPct = 0;
  /** 老虎机盾符号给下一手败局或爆牌的返还比例（按押注筹码计）。 */
  private gambleLossShieldPct = 0;
  /** 老虎机星三连：下一手胜局收益翻倍。 */
  private gambleDoubleNextWin = false;
  /** 最近一手结算触发的额外加成说明（剑势 / 盾护 / 星光），展示在结果详情末尾。 */
  private gambleLastBonusNote = '';
  /** 21 点当前连输次数（落败 / 爆牌累计，其余清零）。 */
  private gambleLossStreak = 0;
  /** 本局是否已领取过破产保护救济金（每局 1 次）。 */
  private gambleBankruptUsed = false;
  /** 暂停菜单打开前的状态：战斗或牌组，恢复时回到原状态。 */
  private pauseReturnState: 'playing' | 'deck' = 'playing';
  /** 本局老虎机累计转动次数（首次转动放慢并展示符号表）。 */
  private gambleSpinCount = 0;
  /** 当前老虎机滚动动画状态：结果、已播放时间、时长、是否首次、是否已结算、结算后停留倒计时。 */
  private gambleSlotSpin: { result: CasinoSlotResult; t: number; duration: number; first: boolean; applied: boolean; hideT: number } | null = null;
  /** 老虎机排队队列：当前转动尚未结算时再次触发（连续胜场）的转动依次排队，避免结果被覆盖丢失。 */
  private gambleSlotQueue: Array<{ result: CasinoSlotResult; t: number; duration: number; first: boolean; applied: boolean; hideT: number }> = [];
  /** 剑两连攻击与攻速加成的剩余秒数。 */
  private gambleAttackBuffT = 0;
  /** 剑三连本波剩余时间攻击加成（下一波开始清空）。 */
  private gambleWaveAttackPct = 0;
  /** 盾三连本波受伤减免（下一波开始清空）。 */
  private gambleWaveDrPct = 0;
  /** 护盾吸收池（盾两连 6% / 盾三连 12% 最大生命，先于生命吸收伤害）。 */
  private gambleShield = 0;
  /** 骷髅三连厄运：本波金币与幸运 +50%。 */
  private gambleCurseWave = false;
  /** 骷髅三连厄运：下一波敌人伤害 +15%（startWave 时转为 curseActive）。 */
  private gambleCurseNext = false;
  /** 骷髅三连厄运：本波敌人伤害 +15%。 */
  private gambleCurseActive = false;
  /** 庄家「加注」偷走且尚未取回的筹码。 */
  private gambleStolenGold = 0;
  /** 庄家「加注」双倍取回的截止时间（runTime 秒）。 */
  private gambleStealDeadline = 0;
  /** 本局 21 点已结算手数（含教学局）与累计净收益（结算页摘要用）。 */
  private gambleHands = 0;
  private gambleNet = 0;
  // 牌组（deck）运行时状态：整局状态、当前选中的敌人、手柄焦点与最近一次操作提示。
  /** 牌组整局状态；非牌组模式或未开局时为 null。 */
  private deckRun: DeckRunState | null = null;
  /** 单目标牌当前选中的敌人 uid（多目标时点击或 Tab / 方向键切换）。 */
  private deckTargetUid: string | null = null;
  /** 手柄与焦点高亮的选项下标：战斗为手牌下标，奖励与营地为卡片下标。 */
  private deckPadIndex = 0;
  /** 最近一次牌组操作失败的原因提示（操作成功后清空）。 */
  private deckHint = '';
  /** 首分钟引导提示序列与运行状态：按当前配置生成，逐帧按条件触发。 */
  private coach: CoachState = createCoachState();
  private coachTips: CoachTip[] = [];
  /** 最近一次失败结算的原因文案，用于结算页「败因」行与调试快照。 */
  private defeatCause = '';
  // WP8 规则组运行时状态：疾风连杀、诅咒试炼、精英猎手、命运之门强化、沙漏评分、无尽轮回、生存时间轴、灵火推车、据点分数与双王同屏。
  private killRushState: KillRushState = createKillRushState();
  private killRushStormT = 0;
  private curseTrialState: CurseTrialState = createCurseTrialState();
  private curseTrialOpenPending = false;
  private slayerState: SlayerState = createSlayerState();
  private gateDraftState: GateDraftState = { offered: 0, boonGateCounter: 0, refreshes: 0, banishesLeft: 2, skips: 0 };
  private gateDraftChoices: GateDraftChoice[] = [];
  private comboState: ComboState = createComboState();
  private challengeDamageTaken = 0;
  private challengeMaxCombo = 0;
  private challengeBreakdown: ChallengeScoreBreakdown | null = null;
  private endlessState: EndlessCycleState = createEndlessCycleState();
  private survivalTimeline: SurvivalTimelineState = createSurvivalTimelineState();
  private survivalShield = 0;
  /** 规则恩赐提供的通用护盾（余烬护盾：击杀首领获得最大生命比例护盾），先于生命吸收伤害。 */
  private ruleShield = 0;
  private survivalBuffT = 0;
  private survivalBuffPct = 0;
  private survivalSurgeUntil = 0;
  private survivalRangedPauseT = 0;
  /** 千军割草无双槽（0–100）与无双乱舞剩余时间。 */
  private musouCharge = 0;
  private musouT = 0;
  private musouTickT = 0;
  /** 生存时间轴擦弹充能（0–30）与擦弹冷却计时。 */
  private grazeCharge = 0;
  private grazeCdT = 0;
  /** 慢动作剩余真实时间与倍率：完美闪避、破晓闪避触发时放慢世界模拟。 */
  private slowMoT = 0;
  private slowMoScale = SURVIVAL_DAWN_SLOW_SCALE;
  /** 弹幕预警阶段预先锁定的齐射角度：预警扇形与正式齐射共用同一缺口。 */
  private survivalPendingBarrage: number[] | null = null;
  /** 完美闪避冷却，避免位移途中同一招被重复判定。 */
  private perfectDodgeCdT = 0;
  private escortPush: EscortPushState | null = null;
  private captureState: CaptureScoreState | null = null;
  private captureBossSpawned = false;
  /** 上一帧玩家是否站在任一据点内，用于进出据点时刷新攻速/移速类规则加成。 */
  private capturePlayerInZone = false;
  /** 赌桌与余烬祭坛同波触发时的挂起标记：离开赌桌后补开祭坛。 */
  private altarPendingAfterGamble = false;
  /** 无尽轮回宝箱与余烬祭坛同波触发时的挂起标记：选择继续深入后补开祭坛。 */
  private altarPendingAfterChest = false;
  /** 生存时间轴同一帧内因打开补给弹窗而暂存的后续事件，补给结算后按顺序继续处理，避免丢失同帧精英潮/弹幕/后续补给。 */
  private survivalEventQueue: SurvivalEvent[] = [];
  private twinPartner: BossState | null = null;
  private twinWaveSpawned = false;
  private twinSkipBossEntries = 0;
  private twinToken: TwinTokenState = { holder: 0, timer: 3.5, warned: false };
  private twinEncounterIndex = 0;
  private twinEnraged = false;
  private twinInherited: BossKind[] = [];
  private twinInheritT = 0;
  private twinGimmickT = 0;
  private twinGimmickCastT = 0;
  private bossDmgScaleOverride = 1;
  /** 当前正在执行招式结算的首领（updateBoss / updateTwinIdle 期间临时设置）：供狂怒词缀在开火、布置陷阱与直接伤害处按出招者结算。 */
  private bossAttackSource: BossState | null = null;
  /** 双王同场：当前是否正处于持令牌首领的出招结算中（用于令牌恩赐的承伤减免）。 */
  private twinHolderActing = false;
  /** 王血：击杀首领后的限时攻击加成剩余秒数与比例。 */
  private bossKillAttackBuffT = 0;
  private bossKillAttackBuffPct = 0;
  private bossRushBlessings: Record<string, number> = {};
  private bossTransitionT = 0;
  private playerSlowT = 0;
  private playerSlowPct = 0;
  /** 通用弹窗抉择（连战祝福 / 诅咒试炼 / 生存补给 / 轮回宝箱）的待结算负载，复用祭坛界面与按键。 */
  private pendingChoice: { kind: 'bossRushBlessing' | 'curseTrial' | 'supply' | 'endlessChest'; ids?: string[] } | null = null;
  /** 同帧击杀多位首领时暂存的连战祝福候选组，在前一项祝福结算后依次弹出。 */
  private pendingBlessingQueue: BossRushBlessingDef[][] = [];
  private bossRushStreak = 0;
  private killStreak = 0;
  private dailyModifiers: DailyModifierId[] = [];
  private challengeModifiers: DailyModifierId[] = [];
  private challengeLeft = 0;
  private challengeCleared = false;
  private challengeRemaining = 0;
  private challengeRank = 0;
  private challengeTimedOut = false;
  private challengeClearTime = 0;
  /** 咒术祭司叠加的咒痕层数：每层使主角承伤 +2%，清波与开局清零。 */
  private curseMarks = 0;
  /** 已计入图鉴与成就的牌组敌人实例，避免同一场战斗重复累计。 */
  private deckRecordedEnemies = new WeakSet<object>();
  /** 已计入挑战倒计时的 bonusTimeSec 总量，用于恩赐获得/叠加时只追加差值。 */
  private bonusTimeApplied = 0;
  private metaProgress: MetaProgress = emptyMetaProgress();
  private altarChoices: AltarEventDef[] = [];
  private gateChoices: GateDef[] = [];
  private choiceIndex = 0;
  private trialNextWave = false;
  private curseNextWave = false;
  private waveCurseActive = false;
  private altarsTaken = 0;
  private waveEvent: WaveEventId | null = null;
  private runAttackMult = 1;
  private runHpMult = 1;
  /** 本局生效的余烬援助等级（0–3）与开局时的连续失败次数。 */
  private assistLevel = 0;
  private assistStreak = 0;
  /** 本局生效的余烬印记等级（0–10），通关后逐级提升，带来更强敌人与更高评分加成。 */
  private emberMarkLevel = 0;
  private codexTab: CodexTab = 'enemy';
  private codexReturn: 'title' | 'paused' = 'title';
  private bossQueue: BossKind[] = [];
  private mirageClones: MirageClone[] = [];
  private arbiterMechCd = 0;
  private flame: EscortFlame | null = null;
  /** 护送灵火路线图层：虚线路径、前进箭头与检查点门（位于灵火下方）。 */
  private escortRouteLayer: Container | null = null;
  /** 护送灵火路线底图 Graphics。 */
  private escortRouteG: Graphics | null = null;
  /** 护送灵火路线标签：起点、各检查点与终点，重绘时按通过状态更新文字与颜色。 */
  private escortRouteLabels: Array<{ kind: 'start' | 'checkpoint' | 'end'; index: number; text: Text }> = [];
  /** 添薪累积点数：灵火附近击杀满 ESCORT_KINDLE_NEED 点触发一次推进。 */
  private escortKindleKills = 0;
  /** 双王令牌场地标记容器：悬停在持令牌首领头顶，显示令牌与轮换倒计时弧。 */
  private twinTokenMarker: Container | null = null;
  /** 双王令牌标记图形：每帧重绘倒计时弧、旋转刻度与菱形令牌。 */
  private twinTokenMarkerG: Graphics | null = null;
  /** 双王令牌标记文字（令）。 */
  private twinTokenMarkerLabel: Text | null = null;
  private escortElapsed = 0;
  private escortSpawnT = 0;
  private escortSpawnTick = 0;
  private zones: CaptureZone[] = [];
  private captureElapsed = 0;
  private captureTimeLeft = 0;
  private captureSpawnT = 0;
  private captureSpawnTick = 0;
  private dashHitIds = new Set<number>();
  private dashHitBossList: BossState[] = [];
  private fireTrails: FireTrail[] = [];
  private pendingPulses: PendingPulse[] = [];
  private thunderCount = 0;
  private explosionDepth = 0;
  /** 暴击溅射（共鸣恩赐）递归深度，避免溅射伤害再次触发溅射。 */
  private critSplashDepth = 0;
  private musicScene: MusicScene = 'title';

  private pendingLevelUps = 0;
  private levelUpChoices: BoonDef[] = [];

  private inventorySelected = -1;
  private inventoryPage = 0;
  // 本局装备部位锁定：锁定后自动穿戴与一键最优都会跳过该部位，每局开始时清空。
  private slotLocks: Partial<Record<SlotId, boolean>> = {};
  private lootPrefs: LootPrefs = { ...DEFAULT_LOOT_PREFS };

  private record: RecordData;
  private muted = false;
  private invincible = false;

  private keysDown = new Set<string>();
  private mouse = { x: W / 2, y: H / 2, active: false };
  // 最近一次实际使用的瞄准输入源：决定触控辅助瞄准与鼠标/手柄瞄准分支的优先级，避免残留状态互相抢占。
  private lastAimInput: 'mouse' | 'touch' | 'gamepad' | null = null;
  private attackHeld = false;
  private gamepad: GamepadReading = emptyGamepadReading();
  private gamepadPrev: GamepadReading | null = null;
  private gamepadConnected = false;
  private gamepadId = '';
  private gamepadPollCooldown = 0;
  private levelupIndex = 0;
  private padNavX = 0;
  private padNavY = 0;
  private controlPrefs: ControlPrefs = loadControlPrefs();
  private touchHome = { x: 176, y: 642 };

  private touchMode = false;
  private touchLayer = new Container();
  private touchJoystickView = new Container();
  private touchJoystickBase = new Graphics();
  private touchJoystickKnob = new Graphics();
  private touchJoystickHint!: Text;
  private touchButtons: TouchControlButton[] = [];
  private touchPointers = new Map<number, TouchRole>();
  private touchMove = { x: 0, y: 0 };
  private touchJoystick = { active: false, pointerId: -1, originX: 176, originY: 642, knobX: 0, knobY: 0 };

  // 塔防建造菜单图层与缓存：位于 HUD 之上、触控层之下，仅在塔防玩法选中建塔点或防御塔时显示。
  private towerMenuLayer = new Container();
  private towerMenuButtons: TowerMenuButtonLayout[] = [];
  private towerMenuPanel: { x: number; y: number; w: number; h: number } | null = null;
  private towerMenuKey = '';

  private ambientTimer = 0;
  private trauma = 0;
  private shakeClock = 0;
  private hitStopT = 0;
  private flashGate: FlashGateState = createFlashGate();
  private damageAggregator = new DamageNumberAggregator();
  private damageFloatByTarget = new Map<number, FloatText>();
  private aimTargetId: number | null = null;
  private aimTargetScore = 0;
  private aimSinceSwitch = Infinity;
  private ruleBonus: Partial<Record<RuleBoonKey, number>> = {};
  private activeResonance: string[] = [];
  private pity = new LegendaryPityTracker();
  private reforgeUsed = 0;
  private targetSetId: ItemSetId | undefined;
  private lastRewardedWave = 0;
  private touchJoystickUsed = false;
  private lastVibrateAt = -1;
  private lastTouchVibrateAt = -1;
  private aimTargetPos: { x: number; y: number } | null = null;

  private perfAccumMs = 0;
  private perfAccumFrames = 0;
  private perfFps = 60;
  private perfFrameMs = 16.7;
  private perfSimMs = 0;
  private perfGridPairs = 0;
  private perfVisible = false;
  private perfEl: HTMLDivElement | null = null;
  private perfElUpdateAt = 0;

  constructor(
    app: { canvas: HTMLCanvasElement; ticker: unknown; stage: Container },
    config: GameConfig,
    options: { preview?: boolean; editorEnabled?: boolean; workspace?: boolean } = {},
  ) {
    this.app = app;
    this.stage = app.stage;
    this.config = config;
    this.previewMode = Boolean(options.preview);
    this.baseRecordKey = recordKeyFor(config.meta.id);
    this.recordKey = this.baseRecordKey;
    this.lootPrefs = this.loadLootPrefs();
    this.textures = createGlowTextures();
    this.rng = createRng((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0 || 1);
    this.record = this.loadRecord();
    this.muted = loadMutedSetting();
    this.metaProgress = this.previewMode ? emptyMetaProgress() : loadMetaProgress();
    this.audio = new AudioKit(this.muted, this.controlPrefs.sfxVolume, this.controlPrefs.musicVolume);
    this.audio.configureMusic(this.config.theme, this.config);

    this.stats = computeStats(1, {}, {}, this.config);
    this.player = {
      x: W / 2,
      y: 440,
      r: 16,
      level: 1,
      xp: 0,
      xpNext: xpForLevel(1, this.config),
      hp: this.stats.maxHp,
      gold: 0,
      kills: 0,
      time: 0,
      aim: 0,
      attackCd: 0,
      attackAnimT: 0,
      attackAnimDur: 0.2,
      attackAngle: 0,
      attackSide: 1,
      attackStep: 0,
      comboTimer: 0,
      qCd: 0,
      eCd: 0,
      dashCd: 0,
      qMax: 1,
      eMax: 1,
      dashMax: 1,
      dashTime: 0,
      dashDirX: 1,
      dashDirY: 0,
      invuln: 0,
      hurtFlash: 0,
      knockX: 0,
      knockY: 0,
      moveVX: 0,
      moveVY: 0,
      walkPhase: 0,
    };

    this.actions = {
      onStart: () => {
        this.audio.unlock();
        this.audio.play('click');
        this.startRun();
      },
      onStartDaily: () => {
        this.audio.unlock();
        this.audio.play('click');
        this.startRun({ daily: true });
      },
      onStartSeed: () => {
        void (async () => {
          const input = await promptText({
            title: '种子开局',
            message: '输入数字或任意文本作为随机种子；相同种子可复现掉落、词条与恩赐，适合与好友比对成绩。',
            initial: String(this.runSeed),
            placeholder: '例如 20261224',
            confirmLabel: '开始挑战',
            maxLength: 32,
          });
          if (input === null) return;
          this.audio.unlock();
          this.audio.play('click');
          this.startRun({ seed: input });
        })();
      },
      onCopySeed: () => {
        void this.copyRunSeed();
      },
      onResume: () => {
        this.resumeGame();
      },
      onPause: () => {
        this.openPause();
      },
      onOpenInventory: () => {
        this.openInventory();
      },
      onCloseInventory: () => {
        this.closeInventory();
      },
      onReturnTitle: () => {
        this.audio.play('click');
        this.returnToTitle();
      },
      onRestart: () => {
        this.audio.play('click');
        this.restartRun();
      },
      onOpenEditor: () => {
        this.openEditor();
      },
      onOpenStudio: () => {
        this.openStudio();
      },
      onToggleMute: () => {
        this.toggleMute();
      },
      onChooseBoon: (index: number) => {
        this.chooseBoon(index);
      },
      onBagSelect: (index: number) => {
        this.selectBagItem(index);
      },
      onBagPage: (delta: number) => {
        this.changeBagPage(delta);
      },
      onEquipSelected: () => {
        this.equipSelected();
      },
      // 拖拽穿戴：把指定背包索引设为当前选中项并走同一套换装与属性刷新流程。
      onEquipIndex: (index: number) => {
        this.equipBagIndex(index);
      },
      onSalvageSelected: () => {
        this.salvageSelected();
      },
      onReforgeSelected: () => {
        this.reforgeSelected();
      },
      onEquipBest: () => {
        this.equipBest();
      },
      onToggleAutoEquip: () => {
        this.toggleAutoEquip();
      },
      onResetAutoEquip: () => {
        this.resetAutoEquipOverride();
      },
      onToggleAutoEquipGuard: () => {
        this.toggleAutoEquipGuard();
      },
      onCycleAutoEquipMinRarity: () => {
        this.cycleAutoEquipMinRarity();
      },
      onToggleSlotLock: (slot) => {
        this.toggleSlotLock(slot);
      },
      onCycleAutoSalvage: () => {
        this.cycleLootSetting('autoSalvage');
      },
      onCycleFilterRarity: () => {
        this.cycleLootSetting('filterRarity');
      },
      onCycleFilterSlot: () => {
        this.cycleLootSetting('filterSlot');
      },
      onCycleTargetSet: () => {
        this.cycleTargetSet();
      },
      onDismissIntro: () => {
        this.dismissIntro();
      },
      // 塔防布防阶段开始首波：与点击「开始第 1 波」按钮、按 Enter 共用同一入口。
      onStartTowerWave: () => {
        this.startTowerFirstWave();
      },
      onOpenCodex: () => {
        this.openCodex();
      },
      onCloseCodex: () => {
        this.closeCodex();
      },
      onSelectCodexTab: (tab: CodexTab) => {
        this.selectCodexTab(tab);
      },
    };

    this.setupStage();
    this.ui = new GameUI(this.textures, this.actions, this.config, {
      editorEnabled: options.editorEnabled !== false,
      workspace: Boolean(options.workspace),
      preview: this.previewMode,
    });
    this.stage.addChild(this.ui.root);
    // 塔防建造菜单放在 HUD 之上、触控层之下（initTouchControls 随后把触控层加到最顶层）。
    this.towerMenuLayer.eventMode = 'none';
    this.towerMenuLayer.visible = false;
    this.stage.addChild(this.towerMenuLayer);
    this.initTouchControls();
    this.applyTouchLayout();
    this.heroVis = buildHeroVisual(this.textures, this.config.rules.combatStyle);
    this.bindInput();
    window.addEventListener('ember-controls-change', this.onControlsChange);
    this.exposeDebugApi();
    this.refreshTitle();
  }

  // 复制当前对局种子到剪贴板，便于分享固定随机挑战。
  private async copyRunSeed(): Promise<void> {
    const text = String(this.runSeed);
    const copied = await copyText(text);
    if (copied) {
      this.ui.pushFeed(`已复制种子 ${text}`, COLORS.teal);
    } else {
      showCopyFallback('复制当前种子', text);
    }
  }

  // 按当前对局类型重新开始：每日挑战保持当日种子，种子开局沿用原种子，其余开始新随机局。
  private restartRun(): void {
    if (this.dailyChallenge) this.startRun({ daily: true });
    else if (this.seededRun) this.startRun({ seed: this.runSeed });
    else this.startRun();
  }

  // 重开对局时清空命中停顿、震屏、闪光闸门、伤害数字聚合、瞄准目标与掉落强化计数。
  private resetFeedbackState(): void {
    this.hitStopT = 0;
    this.trauma = 0;
    this.shakeClock = 0;
    this.flashGate = createFlashGate();
    this.damageAggregator.reset();
    this.damageFloatByTarget.clear();
    this.aimTargetId = null;
    this.aimTargetScore = 0;
    this.aimSinceSwitch = Infinity;
    this.aimTargetPos = null;
    this.lastVibrateAt = -1;
    this.lastTouchVibrateAt = -1;
    this.activeResonance = [];
    this.ruleBonus = {};
    this.pity.reset();
    this.reforgeUsed = 0;
    this.targetSetId = undefined;
    this.lastRewardedWave = 0;
    this.touchJoystickUsed = false;
  }

  // 打开后台配置：预览画布中在新标签页打开，正式游戏在当前页进入。
  private openEditor(): void {
    this.openStudioPage(resolveAppQuery({ editor: '1' }));
  }

  // 打开小游戏工坊：预览画布中在新标签页打开，正式游戏在当前页进入。
  private openStudio(): void {
    this.openStudioPage(resolveAppQuery({ studio: '1' }));
  }

  // 按当前是否处于预览模式打开工坊相关页面。
  private openStudioPage(target: string): void {
    this.audio.play('click');
    // 离开页面前先落盘元进度（图鉴、成就与击杀累计），避免返回工坊/配置时本局进度随页面卸载丢失。
    this.persistMeta();
    if (this.previewMode) window.open(target, '_blank');
    else window.location.href = target;
  }

  // 读取当前作品独立的历史战绩，数据异常时回退到默认值。
  private loadRecord(): RecordData {
    return this.loadRecordFromKey(this.recordKey);
  }

  // 读取指定存储键的历史战绩，预览模式直接返回默认值。
  private loadRecordFromKey(key: string): RecordData {
    if (this.previewMode) return { ...DEFAULT_RECORD };
    try {
      const raw = appStorage.getItem(key);
      if (!raw) return { ...DEFAULT_RECORD };
      const data = JSON.parse(raw) as Partial<RecordData>;
      return {
        bestWave: Number(data.bestWave) || 0,
        bestLevel: Number(data.bestLevel) || 0,
        bestKills: Number(data.bestKills) || 0,
        bestGold: Number(data.bestGold) || 0,
        bestScore: Number(data.bestScore) || 0,
        totalKills: Number(data.totalKills) || 0,
        victories: Number(data.victories) || 0,
        runs: Number(data.runs) || 0,
        bestChallengeRank: Math.max(0, Math.min(4, Math.round(Number(data.bestChallengeRank) || 0))),
        bestChallengeTime: Math.max(0, Number(data.bestChallengeTime) || 0),
        challengeBest: parseChallengePb(data.challengeBest),
      };
    } catch {
      return { ...DEFAULT_RECORD };
    }
  }

  // 读取今日每日挑战的最佳分与完成次数，供标题页展示。
  private todayDailySummary(): { date: string; runs: number; score: number } | null {
    if (this.previewMode) return null;
    const date = localDateKey();
    const record = this.loadRecordFromKey(`${this.baseRecordKey}:daily:${date}`);
    return { date, runs: record.runs, score: record.bestScore };
  }

  // 刷新标题页战绩与挑战榜，同时附带今日每日挑战最佳、今日词缀与余烬援助状态。
  private refreshTitle(): void {
    const today = localDateKey();
    this.titleDayKey = today;
    const assistMode = this.previewMode ? 'off' : this.controlPrefs.assistMode ?? 'auto';
    const streak = this.previewMode ? 0 : loadDefeatStreak(this.baseRecordKey);
    const nextLevel = resolveAssistLevel(assistMode, streak);
    const modeLabel = this.previewMode ? '预览不记录' : assistMode === 'on' ? '手动开启' : assistMode === 'off' ? '关闭' : `自动 · 连败 ${streak}`;
    const assistInfo = `${modeLabel} · ${nextLevel > 0 ? `下局生效 Lv.${nextLevel}` : '下局未启用'}`;
    // 标题页第二行展示余烬印记：正式对局读取通关记录，预览沙盒固定展示说明。
    const markLevel = this.previewMode ? 0 : loadEmberMark(this.baseRecordKey);
    const markInfo = this.previewMode ? '余烬印记：预览沙盒不记录' : formatEmberMarkTitle(markLevel);
    this.ui.showTitle(
      this.record,
      this.previewMode ? [] : loadRunHistory(this.config.meta.id),
      this.todayDailySummary(),
      formatModifierList(this.dailyModifierIdsFor(today)),
      `${assistInfo}\n${markInfo}`,
    );
  }

  // 按日期与配置版本确定性抽取每日词缀（相邻两天不重复），标题页与对局开局共用同一口径。
  private dailyModifierIdsFor(dateKey: string): DailyModifierId[] {
    return rollDailyModifierIds(dateKey, this.config.version, this.dailyModifierPickCount());
  }

  // 解析每日挑战的词缀数量：挑战模式开启沙漏评分时按「每日试炼词缀」开关与数量设定抽取（关闭则为 0 条），其余玩法固定两条。
  private dailyModifierPickCount(): number {
    if (!this.isChallengeScoreActive()) return DAILY_MODIFIER_COUNT;
    const cs = this.config.rules.challengeScore;
    return cs.dailyEnabled ? clamp(Math.floor(cs.dailyModifierCount), 0, 6) : 0;
  }

  // 保存历史战绩到当前作品对应的本地存储键。
  private saveRecord(): void {
    if (this.previewMode) return;
    try {
      appStorage.setItem(this.recordKey, JSON.stringify(this.record));
    } catch {
      // 存储不可用时忽略，不影响当前对局。
    }
  }

  // 读取当前配置的总波数，配置变化后波次结算与界面同步使用。
  private totalWaves(): number {
    return Math.max(1, this.config.waves.length);
  }

  // 构建守护核心的视觉对象：发光核心、符文外环与上方血条。
  private buildCoreVisual(x: number, y: number): { view: Container; body: Container; fill: Graphics; glow: Sprite } {
    const view = new Container();
    view.position.set(x, y);
    const glow = makeGlowSprite(this.textures.glow, COLORS.goldBright, 4.8, 0.26);
    view.addChild(glow);
    const ring = new Graphics();
    ring.circle(0, 0, 62).stroke({ width: 1.5, color: COLORS.teal, alpha: 0.4 });
    ring.circle(0, 0, 52).stroke({ width: 3, color: COLORS.gold, alpha: 0.65 });
    ring.circle(0, 0, 44).fill({ color: 0x0a1424, alpha: 0.86 });
    ring.circle(0, 0, 44).stroke({ width: 2, color: COLORS.goldBright, alpha: 0.85 });
    for (let index = 0; index < 8; index += 1) {
      const angle = (index * TAU) / 8;
      ring.circle(Math.cos(angle) * 52, Math.sin(angle) * 52, 3).fill(COLORS.teal);
    }
    view.addChild(ring);
    const body = new Container();
    const crystal = new Graphics();
    crystal.poly([0, -30, 19, 0, 0, 30, -19, 0]).fill({ color: COLORS.teal, alpha: 0.85 });
    crystal.poly([0, -21, 11, 0, 0, 21, -11, 0]).fill({ color: 0xffffff, alpha: 0.72 });
    crystal.poly([0, -30, 19, 0, 0, 30, -19, 0]).stroke({ width: 2, color: COLORS.goldBright, alpha: 0.9 });
    body.addChild(crystal);
    view.addChild(body);
    const barBg = new Graphics();
    barBg.roundRect(-48, -82, 96, 10, 3).fill({ color: 0x05070f, alpha: 0.92 });
    barBg.roundRect(-48, -82, 96, 10, 3).stroke({ width: 1, color: COLORS.gold, alpha: 0.55 });
    view.addChild(barBg);
    const fill = new Graphics();
    fill.roundRect(0, 0, 92, 6, 2).fill(COLORS.teal);
    fill.position.set(-46, -80);
    view.addChild(fill);
    return { view, body, fill, glow };
  }

  // 构建自动防御塔的视觉对象：按炮塔类型区分配色、底座纹样与炮管造型。
  private buildTowerVisual(x: number, y: number, kind: TowerKind): { view: Container; head: Container; glow: Sprite } {
    const palette = kind === 'rapid' ? COLORS.teal : kind === 'cannon' ? COLORS.emberBright : kind === 'frost' ? COLORS.ice : COLORS.gold;
    const view = new Container();
    view.position.set(x, y);
    const base = new Graphics();
    base.circle(0, 0, 24).fill({ color: 0x0b1424, alpha: 0.96 });
    base.circle(0, 0, 24).stroke({ width: 2, color: palette, alpha: 0.82 });
    base.circle(0, 0, 16).stroke({ width: 1, color: COLORS.gold, alpha: 0.42 });
    if (kind === 'rapid') {
      for (let index = 0; index < 4; index += 1) {
        const angle = (index * TAU) / 4;
        base.circle(Math.cos(angle) * 20, Math.sin(angle) * 20, 2).fill(palette);
      }
    } else if (kind === 'cannon') {
      base.poly([0, -22, 6, -15, 0, -8, -6, -15]).fill({ color: palette, alpha: 0.75 });
      base.poly([0, 22, 6, 15, 0, 8, -6, 15]).fill({ color: palette, alpha: 0.75 });
    } else if (kind === 'frost') {
      base.poly([0, -21, 10, 0, 0, 21, -10, 0]).stroke({ width: 1.4, color: palette, alpha: 0.6 });
    } else {
      base.circle(0, 0, 10).stroke({ width: 1.4, color: palette, alpha: 0.6 });
    }
    view.addChild(base);
    const head = new Container();
    const glow = makeGlowSprite(this.textures.glow, palette, kind === 'cannon' ? 1.5 : 1.1, 0.36);
    const barrel = new Graphics();
    if (kind === 'rapid') {
      barrel.roundRect(-4, -3, 26, 6, 2).fill({ color: palette, alpha: 0.95 });
      barrel.roundRect(15, -4.5, 9, 9, 2).fill({ color: 0xffffff, alpha: 0.85 });
    } else if (kind === 'cannon') {
      barrel.roundRect(-6, -6, 24, 12, 4).fill({ color: 0x2a1a12, alpha: 0.95 });
      barrel.roundRect(-2, -4, 22, 8, 3).fill({ color: palette, alpha: 0.95 });
      barrel.circle(20, 0, 7).fill({ color: COLORS.emberHot, alpha: 0.95 });
      barrel.circle(20, 0, 7).stroke({ width: 1.5, color: 0xfff3cf, alpha: 0.8 });
    } else if (kind === 'frost') {
      barrel.poly([-4, 0, 6, -6, 24, 0, 6, 6]).fill({ color: palette, alpha: 0.95 });
      barrel.poly([4, 0, 10, -3, 20, 0, 10, 3]).fill({ color: 0xffffff, alpha: 0.78 });
      barrel.circle(-2, 0, 5).fill({ color: palette, alpha: 0.9 });
    } else {
      barrel.roundRect(-4, -3, 24, 6, 2).fill({ color: palette, alpha: 0.95 });
      barrel.circle(16, 0, 4.5).fill({ color: 0xffffff, alpha: 0.82 });
    }
    head.addChild(glow, barrel);
    view.addChild(head);
    return { view, head, glow };
  }

  // 清零 WP8 规则组运行时状态：每次开局或返回标题时调用，避免跨局残留。
  private resetRuleMechanicState(): void {
    const rules = this.config.rules;
    this.killRushState = createKillRushState();
    this.killRushStormT = 0;
    this.curseTrialState = createCurseTrialState();
    this.curseTrialOpenPending = false;
    this.slayerState = createSlayerState();
    this.gateDraftState = createGateDraftState(rules);
    this.gateDraftChoices = [];
    this.comboState = createComboState();
    this.challengeDamageTaken = 0;
    this.challengeMaxCombo = 0;
    this.challengeBreakdown = null;
    this.endlessState = createEndlessCycleState();
    this.survivalTimeline = createSurvivalTimelineState();
    this.survivalShield = 0;
    this.ruleShield = 0;
    this.survivalBuffT = 0;
    this.survivalBuffPct = 0;
    this.survivalSurgeUntil = 0;
    this.survivalRangedPauseT = 0;
    this.musouCharge = 0;
    this.musouT = 0;
    this.musouTickT = 0;
    this.grazeCharge = 0;
    this.grazeCdT = 0;
    this.slowMoT = 0;
    this.slowMoScale = SURVIVAL_DAWN_SLOW_SCALE;
    this.survivalPendingBarrage = null;
    this.perfectDodgeCdT = 0;
    this.escortPush = null;
    this.captureState = null;
    this.captureBossSpawned = false;
    this.capturePlayerInZone = false;
    this.altarPendingAfterGamble = false;
    this.altarPendingAfterChest = false;
    this.survivalEventQueue = [];
    this.twinPartner = null;
    this.twinWaveSpawned = false;
    this.twinSkipBossEntries = 0;
    this.twinToken = createTwinTokenState(rules);
    this.twinEncounterIndex = 0;
    this.twinEnraged = false;
    this.twinInherited = [];
    this.twinInheritT = 0;
    this.twinGimmickT = 0;
    this.twinGimmickCastT = 0;
    this.bossDmgScaleOverride = 1;
    this.bossAttackSource = null;
    this.twinHolderActing = false;
    this.bossKillAttackBuffT = 0;
    this.bossKillAttackBuffPct = 0;
    this.bossRushBlessings = {};
    this.bossTransitionT = 0;
    this.bonusTimeApplied = 0;
    this.critSplashDepth = 0;
    this.playerSlowT = 0;
    this.playerSlowPct = 0;
    this.pendingChoice = null;
    this.pendingBlessingQueue = [];
    this.coach = createCoachState();
    this.coachTips = coachTipsForConfig(this.config);
    this.defeatCause = '';
  }

  // 按玩法类型准备新一局的开场状态与专属场景对象。
  private prepareMode(): void {
    const rules = this.config.rules;
    this.resetRuleMechanicState();
    if (this.darkenOverlay) this.darkenOverlay.alpha = 0;
    this.core = null;
    this.towers = [];
    this.survivalLeft = 0;
    this.survivalElapsed = 0;
    this.survivalSpawnT = 0;
    this.survivalPulseT = 0;
    this.survivalMilestone = Math.max(1, this.config.rules.survivalSupplyInterval);
    this.survivalBarrageAlt = false;
    this.survivalSpawnTick = 0;
    this.survivalEliteSurge = false;
    this.survivalCleanup = false;
    this.bountyRound = 1;
    this.bountyLeft = 0;
    this.bountyPhase = 'active';
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.bountyModifier = BOUNTY_MODIFIERS[0];
    // 搜打撤状态：新一局从第 1 次突袭开始，清空背包/安全箱/扩容/投保/读条与结算。
    this.extractionLoot = [];
    this.extractionExits = [];
    this.extractionRaid = 1;
    this.extractionDone = 0;
    this.extractionRaidElapsed = 0;
    this.extractionRaidLeft = 0;
    this.extractionBag = [];
    this.extractionSafe = [];
    this.extractionBagUpgrade = 0;
    this.extractionSafeUpgrade = 0;
    this.extractionInsured = false;
    this.extractionChannel = null;
    this.extractionHoundSpawned = false;
    this.extractionSpawnT = 0;
    this.extractionSpawnTick = 0;
    this.extractionSettlement = null;
    this.extractionKeptTargets = [];
    this.extractionHint = '';
    this.extractionHintT = 0;
    this.extractionSettlementView = null;
    this.extractionWarned = false;
    this.resetGambleState();
    this.resetDeckState();
    this.bossRushStreak = 0;
    this.killStreak = 0;
    this.trialNextWave = false;
    this.curseNextWave = false;
    this.waveCurseActive = false;
    this.altarsTaken = 0;
    this.waveEvent = null;
    this.bossQueue = [];
    this.mirageClones = [];
    this.arbiterMechCd = 0;
    this.dashHitIds.clear();
    this.dashHitBossList = [];
    this.fireTrails = [];
    this.pendingPulses = [];
    this.thunderCount = 0;
    this.explosionDepth = 0;
    this.flame = null;
    this.escortKindleKills = 0;
    this.escortRouteLayer = null;
    this.escortRouteG = null;
    this.escortRouteLabels = [];
    this.escortElapsed = 0;
    this.escortSpawnT = 0;
    this.escortSpawnTick = 0;
    this.zones = [];
    this.captureElapsed = 0;
    this.captureTimeLeft = 0;
    this.captureSpawnT = 0;
    this.captureSpawnTick = 0;
    this.challengeLeft = rules.mode === 'challenge' ? Math.max(1, rules.challengeSeconds) : 0;
    // 挑战时间类规则恩赐（bonusTimeSec）：开局若已持有则直接计入剩余时间，后续叠加由 syncBonusTime 追加差值。
    this.bonusTimeApplied = rules.mode === 'challenge' ? Math.max(0, this.ruleBonus.bonusTimeSec ?? 0) : 0;
    this.challengeLeft += this.bonusTimeApplied;
    this.challengeCleared = false;
    this.challengeRemaining = 0;
    this.challengeRank = 0;
    this.challengeTimedOut = false;
    this.challengeClearTime = 0;
    this.curseMarks = 0;
    this.choiceIndex = 0;
    if (rules.mode === 'escort') {
      this.player.x = FIELD.left + 190;
      this.player.y = 590;
      this.buildEscortFlame();
      return;
    }
    if (rules.mode === 'capture') {
      this.player.x = W / 2;
      this.player.y = 560;
      this.buildCaptureZones();
      return;
    }
    if (rules.mode !== 'defense') return;

    this.player.x = W / 2;
    this.player.y = 590;
    const x = W / 2;
    const y = 400;
    const visual = this.buildCoreVisual(x, y);
    this.modeLayer.addChild(visual.view);
    // 余烬援助与装备战力共同强化守护核心生命，降低连续失败后仍守不住的压力。
    const coreMaxHp = this.towerCoreMaxHp();
    this.core = {
      x,
      y,
      r: 44,
      hp: coreMaxHp,
      maxHp: coreMaxHp,
      alive: true,
      view: visual.view,
      body: visual.body,
      fill: visual.fill,
      glow: visual.glow,
    };
    // 塔防建造模式：不走旧的中心环绕静态炮塔，改为路径轨道 + 建塔点 + 自由建塔。
    if (this.isTowerMode()) {
      this.setupTowerDefense();
      return;
    }
    const count = clamp(Math.round(rules.towerCount), 0, 6);
    const towerKinds: TowerKind[] = rules.towerKindsEnabled
      ? rules.towerKindMode === 'cycle'
        ? ['rapid', 'cannon', 'frost']
        : [rules.towerKindMode]
      : ['basic'];
    for (let index = 0; index < count; index += 1) {
      const kind = towerKinds[index % towerKinds.length];
      const angle = -Math.PI / 2 + (index * TAU) / Math.max(1, count);
      const tx = clamp(x + Math.cos(angle) * rules.towerRadius, FIELD.left + 40, FIELD.right - 40);
      const ty = clamp(y + Math.sin(angle) * rules.towerRadius, FIELD.top + 40, FIELD.bottom - 40);
      const tower = this.buildTowerVisual(tx, ty, kind);
      this.modeLayer.addChild(tower.view);
      this.towers.push({
        kind,
        x: tx,
        y: ty,
        cd: 0.3 + index * 0.16,
        angle: -Math.PI / 2,
        view: tower.view,
        head: tower.head,
        glow: tower.glow,
        range: rules.towerRange,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 塔防自由建塔（tower.enabled + defense + lane/snake 路径）
  // ---------------------------------------------------------------------------

  // 是否处于塔防建造模式：防御规则组启用、玩法为守护核心且路径为四条建塔路径之一（走廊/蛇形/回环迷径/要塞环廊）。
  private isTowerMode(): boolean {
    const rules = this.config.rules;
    if (!isRuleGroupActive(rules, 'tower')) return false;
    return isTowerBuildPath(rules.tower.path);
  }

  // 攻城强化是否生效：塔防模式且 siege 规则组启用。
  private isSiegeMode(): boolean {
    return this.isTowerMode() && isRuleGroupActive(this.config.rules, 'siege');
  }

  // 读取指定建塔点的特殊加成编号；越界、旧路径或自动补点无加成时返回 undefined。
  private towerSpotBonusAt(spotIndex: number): TowerSpotBonus | undefined {
    if (spotIndex < 0) return undefined;
    return this.towerSpotList[spotIndex]?.bonus;
  }

  // 读取指定建塔点特殊加成的定义（高地/超载/富矿），无加成返回 undefined。
  private towerSpotBonusDefAt(spotIndex: number): (typeof TOWER_SPOT_BONUS_DEFS)[TowerSpotBonus] | undefined {
    const bonus = this.towerSpotBonusAt(spotIndex);
    return bonus ? TOWER_SPOT_BONUS_DEFS[bonus] : undefined;
  }

  // 特殊塔位简称（高地/超载/富矿），用于塔操作提示等紧凑文案；无加成返回空串。
  private towerSpotShortTag(spotIndex: number): string {
    const def = this.towerSpotBonusDefAt(spotIndex);
    return def ? def.name.replace('塔位', '') : '';
  }

  // 初始化塔防模式：构建路径轨道、建塔点、开局金币与底板图层。
  private setupTowerDefense(): void {
    const rules = this.config.rules;
    const tr = rules.tower;
    this.towerPathId = isTowerBuildPath(tr.path) ? tr.path : 'lane';
    this.towerTrackData = towerTrack(this.towerPathId);
    this.towerSpotList = generateTowerSpots(this.towerPathId, tr);
    this.defTowers = [];
    this.towerSelectedSpot = -1;
    this.towerSelectedTower = -1;
    this.towerFirstArrow = false;
    this.towerSellUndo = null;
    this.towerFirstWavePending = false;
    this.towerOrderQCd = 0;
    this.towerOrderECd = 0;
    this.towerOrderHasteT = 0;
    this.towerOrderGuardT = 0;
    const firstKind = tr.enabledKinds.find((id) => getTowerKind(id)) as DefenseTowerKind | undefined;
    this.towerSelectedKind = firstKind ?? 'arrow';
    // 塔防开局金币以 tower.startGold 为准（startRun 已把玩家金币清零）。
    this.player.gold = Math.max(0, Math.round(tr.startGold));
    const board = new Graphics();
    this.decalLayer.addChild(board);
    this.towerBoardG = board;
    this.redrawTowerBoard();
    // 塔防模式采用指挥官视角：隐藏主角外观，通关输出全部来自玩家亲手布置的防御塔。
    this.heroVis.view.visible = false;
    this.ui.pushFeed('塔防建造 · 点击发光建塔点选塔，数字键切塔种，再点一次确认；U 升级 / X 出售 / T 切索敌 / Q·E 指挥官号令', COLORS.teal);
  }

  // 重绘塔防底板：出怪道路、方向箭头、起点标记、建塔点、已毁塔标记与选中射程预览。
  private redrawTowerBoard(): void {
    const g = this.towerBoardG;
    const track = this.towerTrackData;
    if (!g || !track || track.points.length < 2 || !this.isTowerMode()) return;
    g.clear();
    const tr = this.config.rules.tower;
    const halfW = Math.max(16, tr.pathHalfWidth);
    const drawPath = (width: number, color: number, alpha: number): void => {
      g.moveTo(track.points[0].x, track.points[0].y);
      for (let index = 1; index < track.points.length; index += 1) g.lineTo(track.points[index].x, track.points[index].y);
      g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
    };
    drawPath(halfW * 2 + 8, 0x060b16, 0.9);
    drawPath(halfW * 2 - 4, 0x16263e, 0.92);
    drawPath(halfW * 2 - 14, 0x22395a, 0.32);
    // 中心虚线
    for (let d = 0; d < track.total; d += 34) {
      const a = trackPosition(track, d);
      const b = trackPosition(track, Math.min(track.total, d + 16));
      g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: 2.5, color: COLORS.gold, alpha: 0.22, cap: 'round' });
    }
    // 行进方向箭头
    for (let d = 70; d < track.total - 20; d += 150) {
      const p = trackPosition(track, d);
      const tipX = p.x + Math.cos(p.angle) * 12;
      const tipY = p.y + Math.sin(p.angle) * 12;
      const leftX = p.x + Math.cos(p.angle - 2.4) * 10;
      const leftY = p.y + Math.sin(p.angle - 2.4) * 10;
      const rightX = p.x + Math.cos(p.angle + 2.4) * 10;
      const rightY = p.y + Math.sin(p.angle + 2.4) * 10;
      g.poly([tipX, tipY, leftX, leftY, rightX, rightY]).fill({ color: COLORS.gold, alpha: 0.34 });
    }
    // 拐点道钉与沿途巡检灯：更长更曲折的路径靠拐角标记与等距灯带区分段落，提升路线可读性。
    for (let index = 1; index < track.points.length - 1; index += 1) {
      const corner = track.points[index];
      g.circle(corner.x, corner.y, 9).fill({ color: 0x070d19, alpha: 0.92 }).stroke({ width: 2, color: COLORS.gold, alpha: 0.5 });
      g.circle(corner.x, corner.y, 3).fill({ color: COLORS.goldBright, alpha: 0.7 });
    }
    for (let d = 320; d < track.total - 140; d += 520) {
      const lamp = trackPosition(track, d);
      g.circle(lamp.x, lamp.y, 13).fill({ color: COLORS.teal, alpha: 0.12 });
      g.circle(lamp.x, lamp.y, 5).fill({ color: COLORS.ice, alpha: 0.72 });
    }
    // 出怪起点标记
    const start = track.points[0];
    g.circle(start.x, start.y, 22).fill({ color: 0x1b0d14, alpha: 0.85 }).stroke({ width: 2.5, color: 0xff5e6c, alpha: 0.75 });
    g.circle(start.x, start.y, 8).fill({ color: 0xff5e6c, alpha: 0.55 });
    const spotR = Math.max(14, tr.spotRadius);
    const selectedKindDef = getTowerKind(this.towerSelectedKind);
    // 射程圈统一经战场矩形裁剪，避免圆心靠近边缘时圆弧溢出塔防底板与 HUD。
    const drawRangeCircle = (cx: number, cy: number, range: number, color: number, alpha: number, width: number): void => {
      const left = FIELD.left;
      const top = FIELD.top;
      const right = FIELD.right;
      const bottom = FIELD.bottom;
      const insideRect = (x: number, y: number): boolean => x >= left && x <= right && y >= top && y <= bottom;
      type Pt2 = { x: number; y: number };
      let poly: Pt2[] = [];
      for (let i = 0; i < 96; i += 1) {
        const a = (i / 96) * Math.PI * 2;
        poly.push({ x: cx + Math.cos(a) * range, y: cy + Math.sin(a) * range });
      }
      const clipEdge = (points: Pt2[], keep: (p: Pt2) => boolean, cross: (a: Pt2, b: Pt2) => Pt2): Pt2[] => {
        const out: Pt2[] = [];
        for (let i = 0; i < points.length; i += 1) {
          const cur = points[i];
          const prev = points[(i + points.length - 1) % points.length];
          const curIn = keep(cur);
          const prevIn = keep(prev);
          if (curIn) {
            if (!prevIn) out.push(cross(prev, cur));
            out.push(cur);
          } else if (prevIn) {
            out.push(cross(prev, cur));
          }
        }
        return out;
      };
      const crossX = (x: number) => (a: Pt2, b: Pt2): Pt2 => {
        const t = Math.abs(b.x - a.x) < 1e-6 ? 0 : (x - a.x) / (b.x - a.x);
        return { x, y: a.y + (b.y - a.y) * t };
      };
      const crossY = (y: number) => (a: Pt2, b: Pt2): Pt2 => {
        const t = Math.abs(b.y - a.y) < 1e-6 ? 0 : (y - a.y) / (b.y - a.y);
        return { x: a.x + (b.x - a.x) * t, y };
      };
      poly = clipEdge(poly, (p) => p.x >= left, crossX(left));
      poly = clipEdge(poly, (p) => p.x <= right, crossX(right));
      poly = clipEdge(poly, (p) => p.y >= top, crossY(top));
      poly = clipEdge(poly, (p) => p.y <= bottom, crossY(bottom));
      if (poly.length >= 3) g.poly(poly.flatMap((p) => [p.x, p.y])).fill({ color, alpha: alpha * 0.14 });
      // 圆环描边按采样点分段，只保留位于战场范围内的连续弧段。
      const steps = 180;
      let drawing = false;
      for (let i = 0; i <= steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const x = cx + Math.cos(a) * range;
        const y = cy + Math.sin(a) * range;
        if (insideRect(x, y)) {
          if (drawing) g.lineTo(x, y);
          else {
            g.moveTo(x, y);
            drawing = true;
          }
        } else if (drawing) {
          g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
          drawing = false;
        }
      }
      if (drawing) g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
    };
    const rangePct = 1 + Math.max(0, this.ruleBonus.towerRangePct ?? 0);
    this.towerSpotList.forEach((spot, index) => {
      const tower = this.defTowers.find((item) => item.spot === index);
      // 存活塔由独立视图绘制，底板只画空位与已毁标记。
      if (tower && tower.alive) return;
      const destroyed = Boolean(tower && !tower.alive);
      const selected = this.towerSelectedSpot === index;
      // 特殊塔位（高地/超载/富矿）使用各自主题色，空位即有辨识度。
      const bonusDef = spot.bonus && !destroyed ? TOWER_SPOT_BONUS_DEFS[spot.bonus] : undefined;
      const color = destroyed ? COLORS.crimson : selected ? COLORS.goldBright : bonusDef ? bonusDef.color : COLORS.teal;
      g.circle(spot.x, spot.y, spotR).fill({ color: selected ? 0x1d2a3f : 0x0b1626, alpha: destroyed ? 0.35 : selected ? 0.85 : 0.6 });
      g.circle(spot.x, spot.y, spotR).stroke({ width: selected ? 3.5 : 2, color, alpha: selected ? 0.95 : bonusDef ? 0.85 : 0.62 });
      // 特殊塔位标记：外圈光环 + 右上角菱形徽记（高地三角 / 超载闪电 / 富矿金币）。
      if (bonusDef && spot.bonus) {
        g.circle(spot.x, spot.y, spotR + 5).stroke({ width: 1.5, color: bonusDef.color, alpha: selected ? 0.85 : 0.45 });
        const bx = spot.x + spotR * 0.78;
        const by = spot.y - spotR * 0.78;
        g.poly([bx, by - 11, bx + 11, by, bx, by + 11, bx - 11, by]).fill({ color: 0x0a1220, alpha: 0.95 }).stroke({ width: 1.6, color: bonusDef.color, alpha: 0.95 });
        if (spot.bonus === 'highland') {
          g.poly([bx, by - 6, bx + 6, by + 5, bx - 6, by + 5]).fill(bonusDef.color);
        } else if (spot.bonus === 'overcharge') {
          g.poly([bx + 2, by - 7, bx - 4, by + 1, bx, by + 1, bx - 2, by + 7, bx + 5, by - 2, bx + 1, by - 2]).fill(bonusDef.color);
        } else {
          g.circle(bx, by, 5).fill(bonusDef.color).stroke({ width: 1.5, color: 0xfff3cf, alpha: 0.85 });
        }
      }
      if (destroyed) {
        g.moveTo(spot.x - 9, spot.y - 9).lineTo(spot.x + 9, spot.y + 9).stroke({ width: 3, color, alpha: 0.85 });
        g.moveTo(spot.x + 9, spot.y - 9).lineTo(spot.x - 9, spot.y + 9).stroke({ width: 3, color, alpha: 0.85 });
      } else {
        g.moveTo(spot.x - 8, spot.y).lineTo(spot.x + 8, spot.y).stroke({ width: 2, color, alpha: 0.6 });
        g.moveTo(spot.x, spot.y - 8).lineTo(spot.x, spot.y + 8).stroke({ width: 2, color, alpha: 0.6 });
      }
      // 选中建塔点：按当前塔种（或待重建塔种）与塔位加成预览射程。
      if (selected) {
        const previewKind = destroyed ? getTowerKind(tower?.kind) : selectedKindDef;
        if (previewKind) {
          const range = towerShotProfile(previewKind, tr, destroyed ? tower?.level ?? 1 : 1, this.stats.towerPower + this.towerEquipPowerPct(), spot.bonus).range * rangePct;
          drawRangeCircle(spot.x, spot.y, range, previewKind.color, 0.5, 2);
        }
      }
    });
    // 选中已建塔：显示射程圈与选中环。
    const selectedTower = this.towerSelectedTower >= 0 ? this.defTowers.find((item) => item.spot === this.towerSelectedTower) : undefined;
    if (selectedTower && selectedTower.alive) {
      const kindDef = getTowerKind(selectedTower.kind);
      if (kindDef) {
        const range = towerShotProfile(kindDef, tr, selectedTower.level, this.stats.towerPower + this.towerEquipPowerPct(), this.towerSpotBonusAt(selectedTower.spot)).range * rangePct;
        drawRangeCircle(selectedTower.x, selectedTower.y, range, kindDef.color, 0.75, 2.5);
        g.circle(selectedTower.x, selectedTower.y, spotR + 6).stroke({ width: 3, color: COLORS.goldBright, alpha: 0.9 });
      }
    }
    // 底板重绘往往对应选中状态或塔种变化，顺带刷新塔防建造菜单。
    this.refreshTowerMenu();
  }

  // 构建塔防防御塔视图：底座（六边形石台、塔种符文字）、可旋转炮头与光晕、攻城生命条和等级徽标。
  private buildDefenseTowerVisual(
    x: number,
    y: number,
    kindDef: TowerKindDef,
    level: number,
  ): { view: Container; body: Container; head: Container; glow: Sprite; bar: Graphics; badge: Text } {
    const view = new Container();
    view.position.set(x, y);
    view.zIndex = y;
    const body = new Container();
    const g = new Graphics();
    g.ellipse(0, 20, 26, 9).fill({ color: 0x03060c, alpha: 0.45 });
    const pts: number[] = [];
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * TAU + Math.PI / 6;
      pts.push(Math.cos(angle) * 27, Math.sin(angle) * 27);
    }
    g.poly(pts).fill({ color: 0x0c1728, alpha: 0.97 }).stroke({ width: 2.5, color: kindDef.color, alpha: 0.9 });
    g.circle(0, 0, 17).fill({ color: kindDef.color, alpha: 0.16 }).stroke({ width: 1.5, color: kindDef.color, alpha: 0.55 });
    body.addChild(g);
    const glyph = makeText(kindDef.glyph, { size: 15, font: 'display', weight: 'bold', color: 0xffffff, anchor: 0.5 });
    glyph.position.set(0, -1);
    body.addChild(glyph);
    view.addChild(body);
    const head = new Container();
    const glow = makeGlowSprite(this.textures.glow, kindDef.color, 1.2, 0.32);
    const barrel = new Graphics();
    const c = kindDef.color;
    // 炮管统一指向 +x，运行时按目标方向旋转 head。
    if (kindDef.id === 'arrow') {
      barrel.roundRect(-4, -3, 26, 6, 2).fill({ color: 0xe9f5e0, alpha: 0.95 });
      barrel.poly([20, -7, 34, 0, 20, 7]).fill({ color: c, alpha: 0.95 });
    } else if (kindDef.id === 'rapid') {
      barrel.roundRect(-4, -6, 24, 5, 2).fill({ color: c, alpha: 0.95 });
      barrel.roundRect(-4, 1, 24, 5, 2).fill({ color: c, alpha: 0.95 });
      barrel.circle(21, -3.5, 3).fill({ color: 0xffffff, alpha: 0.85 });
      barrel.circle(21, 3.5, 3).fill({ color: 0xffffff, alpha: 0.85 });
    } else if (kindDef.id === 'cannon') {
      barrel.roundRect(-6, -7, 22, 14, 5).fill({ color: 0x2a1a12, alpha: 0.95 });
      barrel.roundRect(-2, -5, 22, 10, 4).fill({ color: c, alpha: 0.95 });
      barrel.circle(21, 0, 8).fill({ color: 0xfff3cf, alpha: 0.9 });
    } else if (kindDef.id === 'frost') {
      barrel.poly([-4, 0, 8, -7, 28, 0, 8, 7]).fill({ color: c, alpha: 0.95 });
      barrel.poly([6, 0, 12, -3, 24, 0, 12, 3]).fill({ color: 0xffffff, alpha: 0.8 });
    } else if (kindDef.id === 'poison') {
      barrel.roundRect(-4, -4, 20, 8, 3).fill({ color: c, alpha: 0.95 });
      barrel.circle(22, 0, 8).fill({ color: c, alpha: 0.5 }).stroke({ width: 2, color: 0xd7ffc4, alpha: 0.85 });
      barrel.circle(24, -2, 2.2).fill({ color: 0xeaffd8, alpha: 0.8 });
    } else {
      barrel.poly([-4, -4, 22, -8, 18, -2, 30, -4, 18, 2, 22, 8, -4, 4]).fill({ color: c, alpha: 0.95 });
      barrel.circle(-2, 0, 5).fill({ color: 0xffffff, alpha: 0.85 });
    }
    head.addChild(glow, barrel);
    view.addChild(head);
    const bar = new Graphics();
    view.addChild(bar);
    const badge = makeText(`Lv${level}`, { size: 11, font: 'body', weight: 'bold', color: 0xe8f4ff, anchor: 0.5, stroke: 0x05070f, strokeWidth: 3 });
    badge.position.set(0, 38);
    view.addChild(badge);
    return { view, body, head, glow, bar, badge };
  }

  // 生成一座防御塔并加入场景与列表：支持指定等级、累计投入、索敌模式与生命比例（重建时满血）。
  private addDefenseTower(
    spotIndex: number,
    kindId: DefenseTowerKind,
    level: number,
    invested: number,
    targetMode: TowerTargetMode = 'first',
    hpRatio = 1,
  ): DefenseTower | null {
    const kindDef = getTowerKind(kindId);
    const spot = this.towerSpotList[spotIndex];
    if (!kindDef || !spot) return null;
    const rules = this.config.rules;
    const maxLevel = Math.max(1, Math.round(rules.tower.maxLevel));
    const lv = clamp(Math.round(level), 1, maxLevel);
    const maxHp = this.isSiegeMode() ? Math.max(1, Math.round(rules.siege.towerHp)) : 0;
    const visual = this.buildDefenseTowerVisual(spot.x, spot.y, kindDef, lv);
    this.entityLayer.addChild(visual.view);
    const tower: DefenseTower = {
      spot: spotIndex,
      kind: kindId,
      x: spot.x,
      y: spot.y,
      level: lv,
      hp: Math.round(maxHp * clamp(hpRatio, 0, 1)),
      maxHp,
      cd: 0.25,
      angle: -Math.PI / 2,
      invested: Math.max(0, Math.round(invested)),
      targetMode,
      alive: true,
      view: visual.view,
      body: visual.body,
      head: visual.head,
      glow: visual.glow,
      bar: visual.bar,
      badge: visual.badge,
    };
    visual.head.rotation = tower.angle;
    this.defTowers.push(tower);
    this.redrawTowerBar(tower);
    return tower;
  }

  // 重绘防御塔的攻城生命条与等级/状态徽标；非攻城模式不显示生命条。
  private redrawTowerBar(tower: DefenseTower): void {
    const bar = tower.bar;
    bar.clear();
    if (!tower.alive) {
      tower.badge.text = '已毁';
      return;
    }
    tower.badge.text = `Lv${tower.level}`;
    if (!this.isSiegeMode() || tower.maxHp <= 0) return;
    const width = 42;
    const ratio = clamp(tower.hp / Math.max(1, tower.maxHp), 0, 1);
    bar.position.set(0, -42);
    bar.rect(-width / 2, 0, width, 5).fill({ color: 0x05070f, alpha: 0.85 });
    bar.rect(-width / 2, 0, width * ratio, 5).fill({ color: ratio > 0.4 ? 0x5fe3d4 : COLORS.crimson, alpha: 0.95 });
  }

  // 返回距离坐标最近的建塔点索引（在命中半径内），没有则返回 -1。
  private findTowerSpotAt(x: number, y: number, radius: number): number {
    let best = -1;
    let bestDist = radius;
    this.towerSpotList.forEach((spot, index) => {
      const d = dist(x, y, spot.x, spot.y);
      if (d <= bestDist) {
        bestDist = d;
        best = index;
      }
    });
    return best;
  }

  // 返回坐标附近最近且存活的防御塔，没有则返回 null。
  private findAliveTowerNear(x: number, y: number, radius: number): DefenseTower | null {
    let best: DefenseTower | null = null;
    let bestDist = radius;
    for (const tower of this.defTowers) {
      if (!tower.alive) continue;
      const d = dist(x, y, tower.x, tower.y);
      if (d <= bestDist) {
        bestDist = d;
        best = tower;
      }
    }
    return best;
  }

  // 当前选中的已建防御塔（不存在或已毁时返回 null）。
  private selectedDefenseTower(): DefenseTower | null {
    if (this.towerSelectedTower < 0) return null;
    const tower = this.defTowers.find((item) => item.spot === this.towerSelectedTower);
    return tower && tower.alive ? tower : null;
  }

  // 当前选中相关的一句话提示，用于 HUD 目标副标题与反馈播报。
  private towerSelectionHint(): string {
    if (!this.isTowerMode()) return '';
    const tr = this.config.rules.tower;
    const tower = this.selectedDefenseTower();
    if (tower) {
      const kindDef = getTowerKind(tower.kind);
      const upgradeCost = kindDef ? nextUpgradeCost(kindDef, tr, tower.level) : 0;
      const refund = towerSellRefund(tower.invested, tr);
      const kindName = kindDef?.name ?? tower.kind;
      // 塔血用百分比压缩宽度，配合紧凑提示保证 330px 副标题内不裁掉索敌与操作键；
      // 索敌标签为较长的「当前生命最高」时省略塔血段，避免攻城塔提示总宽超过 330px。
      const compactTarget = TOWER_TARGET_LABELS[tower.targetMode].length >= 5;
      const hpText = this.isSiegeMode() && tower.maxHp > 0 && !compactTarget ? ` · 血${Math.max(0, Math.min(100, Math.round((tower.hp / tower.maxHp) * 100)))}%` : '';
      // 特殊塔位上的防御塔在等级后追加两字简称（高地/超载/富矿），旧路径塔保持原文案不变。
      const spotTag = this.towerSpotShortTag(tower.spot);
      const bonusText = spotTag ? `·${spotTag}` : '';
      return `${kindName} Lv${tower.level}${bonusText}${hpText} · T 索敌：${TOWER_TARGET_LABELS[tower.targetMode]} · U ${upgradeCost > 0 ? `升级${upgradeCost}金` : '满级'} · X +${refund}`;
    }
    if (this.towerSelectedSpot >= 0) {
      const spot = this.towerSpotList[this.towerSelectedSpot];
      const dead = this.defTowers.find((item) => item.spot === this.towerSelectedSpot && !item.alive);
      if (dead) {
        const kindDef = getTowerKind(dead.kind);
        const cost = kindDef ? this.rebuildCostFor(kindDef, spot?.bonus) : 0;
        return `建塔点 #${this.towerSelectedSpot + 1} 已毁 · 再点重建 ${kindDef?.name ?? dead.kind}（${cost} 金）· Esc 取消`;
      }
      const kindDef = getTowerKind(this.towerSelectedKind);
      const cost = kindDef ? towerBuildCost(kindDef, tr, !this.towerFirstArrow, spot?.bonus) : 0;
      const bonusName = spot?.bonus ? `（${TOWER_SPOT_BONUS_DEFS[spot.bonus].name}）` : '';
      return spot ? `建塔点 #${this.towerSelectedSpot + 1}${bonusName} · ${kindDef?.name ?? '—'} ${cost} 金 · 再点确认 · 数字切塔种 · Esc 取消` : '';
    }
    // 布防阶段未选择建塔点或防御塔时，目标副标题提示玩家点击开始按钮或按 Enter 进入首波。
    if (this.towerFirstWavePending) return '布防阶段 · 点击「开始第 1 波」或按 Enter 出怪';
    const kindShort: Record<string, string> = { arrow: '箭', rapid: '速', cannon: '炮', frost: '冰', poison: '毒', thunder: '雷' };
    const kinds = tr.enabledKinds
      .map((id, index) => {
        const kindDef = getTowerKind(id);
        return kindDef ? `${index + 1}${kindShort[id] ?? kindDef.name.replace(/塔$/, '')}` : '';
      })
      .filter(Boolean)
      .join(' ');
    return `建塔：点空位选塔种 · ${kinds}`;
  }

  // 重建费用：按重建比例乘以塔基础造价，应用 rebuildCostPct 恩赐减免，富矿塔位再乘 0.85。
  private rebuildCostFor(kindDef: TowerKindDef, spotBonus?: TowerSpotBonus): number {
    const siege = this.config.rules.siege;
    const modifier = 1 + clamp(this.ruleBonus.rebuildCostPct ?? 0, -0.9, 1);
    const pct = clamp(siege.rebuildCostPct * modifier, 0, 1);
    const base = towerRebuildCost(kindDef, { rebuildCostPct: pct });
    const costMul = spotBonus ? TOWER_SPOT_BONUS_DEFS[spotBonus].costPct : 1;
    return costMul === 1 ? base : Math.max(0, Math.round(base * costMul));
  }

  // 确认建塔（或重建已毁塔）：校验金币与占用后扣费并生成防御塔，失败时给出具体原因。
  private confirmTowerPlacement(spotIndex: number): boolean {
    const rules = this.config.rules;
    const tr = rules.tower;
    const spot = this.towerSpotList[spotIndex];
    if (!spot) return false;
    const live = this.defTowers.find((item) => item.spot === spotIndex && item.alive);
    if (live) {
      this.addFloatText(spot.x, spot.y - 40, '已被占用', 'info');
      return false;
    }
    // 攻城模式：已毁塔按原塔种半价重建并回满生命。
    const dead = this.defTowers.find((item) => item.spot === spotIndex && !item.alive);
    if (dead) {
      const kindDef = getTowerKind(dead.kind);
      if (!kindDef) return false;
      const cost = this.rebuildCostFor(kindDef, spot.bonus);
      if (this.player.gold < cost) {
        this.addFloatText(spot.x, spot.y - 40, '金币不足', 'info');
        this.audio.play('click');
        return false;
      }
      this.player.gold -= cost;
      dead.alive = true;
      dead.hp = dead.maxHp;
      dead.level = 1;
      dead.invested = cost;
      dead.cd = 0.2;
      dead.view.alpha = 1;
      dead.head.visible = true;
      dead.body.alpha = 1;
      this.redrawTowerBar(dead);
      this.spawnRingFx(spot.x, spot.y, kindDef.color, 14, 76, 5, 0.36);
      this.addFloatText(spot.x, spot.y - 42, `重建 ${kindDef.name} -${cost}`, 'heal');
      this.audio.play('heal');
      this.towerSelectedSpot = -1;
      this.towerSelectedTower = spotIndex;
      this.redrawTowerBoard();
      return true;
    }
    const kindDef = getTowerKind(this.towerSelectedKind);
    if (!kindDef || !tr.enabledKinds.includes(kindDef.id)) return false;
    const check = canPlaceTower(kindDef, tr, {
      inBuildRange: true,
      occupied: false,
      blocksPath: false,
      gold: this.player.gold,
      firstTowerArrow: !this.towerFirstArrow,
      bonus: spot.bonus,
    });
    if (!check.ok) {
      this.addFloatText(spot.x, spot.y - 40, check.reason ?? '无法建造', 'info');
      this.audio.play('click');
      return false;
    }
    this.player.gold -= check.cost;
    if (kindDef.id === 'arrow') this.towerFirstArrow = true;
    const tower = this.addDefenseTower(spotIndex, kindDef.id, 1, check.cost);
    if (!tower) return false;
    this.spawnRingFx(spot.x, spot.y, kindDef.color, 10, 70, 4, 0.3);
    this.emitSparks(spot.x, spot.y, 8, kindDef.color, 200);
    const builtBonus = spot.bonus ? ` · ${TOWER_SPOT_BONUS_DEFS[spot.bonus].name}` : '';
    this.addFloatText(spot.x, spot.y - 42, `${kindDef.name} -${check.cost}${builtBonus}`, 'heal');
    this.audio.play('select');
    this.towerSelectedSpot = -1;
    this.towerSelectedTower = spotIndex;
    this.redrawTowerBoard();
    return true;
  }

  // 升级当前选中的防御塔：扣除下一级费用并提升等级、累计投入与徽标。
  private upgradeSelectedTower(): boolean {
    const tower = this.selectedDefenseTower();
    if (!tower) return false;
    const tr = this.config.rules.tower;
    const kindDef = getTowerKind(tower.kind);
    if (!kindDef) return false;
    const cost = nextUpgradeCost(kindDef, tr, tower.level);
    if (cost <= 0) {
      this.addFloatText(tower.x, tower.y - 44, '已达最高等级', 'info');
      return true;
    }
    if (this.player.gold < cost) {
      this.addFloatText(tower.x, tower.y - 44, '金币不足', 'info');
      this.audio.play('click');
      return true;
    }
    this.player.gold -= cost;
    tower.invested += cost;
    tower.level = Math.min(Math.max(1, Math.round(tr.maxLevel)), tower.level + 1);
    this.redrawTowerBar(tower);
    this.spawnRingFx(tower.x, tower.y, kindDef.color, 12, 82, 5, 0.34);
    this.emitSparks(tower.x, tower.y, 10, COLORS.goldBright, 220);
    this.addFloatText(tower.x, tower.y - 46, `升级 Lv${tower.level} -${cost}`, 'heal');
    this.audio.play('boon');
    this.redrawTowerBoard();
    return true;
  }

  // 出售当前选中的防御塔：返还 sellRefundPct 比例金币，并记录 sellUndoSeconds 内可撤销的快照。
  private sellSelectedTower(): boolean {
    const tower = this.selectedDefenseTower();
    if (!tower) return false;
    const tr = this.config.rules.tower;
    const kindDef = getTowerKind(tower.kind);
    const refund = towerSellRefund(tower.invested, tr);
    this.player.gold += refund;
    const undoSeconds = Math.max(0, tr.sellUndoSeconds);
    this.towerSellUndo =
      undoSeconds > 0
        ? {
            spot: tower.spot,
            kind: tower.kind,
            level: tower.level,
            hpRatio: tower.maxHp > 0 ? clamp(tower.hp / tower.maxHp, 0, 1) : 1,
            invested: tower.invested,
            targetMode: tower.targetMode,
            refund,
            expiresAt: this.runTime + undoSeconds,
          }
        : null;
    if (tower.view.parent) tower.view.parent.removeChild(tower.view);
    tower.view.destroy({ children: true });
    this.defTowers = this.defTowers.filter((item) => item !== tower);
    this.towerSelectedTower = -1;
    this.addFloatText(tower.x, tower.y - 44, `出售 +${refund}${undoSeconds > 0 ? '（Z 撤销）' : ''}`, 'heal');
    if (kindDef) this.spawnRingFx(tower.x, tower.y, kindDef.color, 8, 56, 3, 0.26);
    this.audio.play('gold');
    this.redrawTowerBoard();
    return true;
  }

  // 撤销最近一次出售：在时限内退还返还金币并原样恢复防御塔。
  private undoTowerSell(): boolean {
    const undo = this.towerSellUndo;
    if (!undo) return false;
    if (this.runTime > undo.expiresAt) {
      this.towerSellUndo = null;
      return false;
    }
    if (this.player.gold < undo.refund || this.defTowers.some((item) => item.spot === undo.spot)) return false;
    const spot = this.towerSpotList[undo.spot];
    if (!spot) return false;
    this.player.gold -= undo.refund;
    const tower = this.addDefenseTower(undo.spot, undo.kind, undo.level, undo.invested, undo.targetMode, undo.hpRatio);
    if (!tower) return false;
    this.towerSellUndo = null;
    this.towerSelectedTower = undo.spot;
    this.addFloatText(spot.x, spot.y - 44, '已撤销出售', 'heal');
    this.audio.play('select');
    this.redrawTowerBoard();
    return true;
  }

  // 切换当前选中防御塔的索敌模式：最前 → 最强 → 最近 → 当前生命最高 循环。
  private cycleTowerTargetMode(): boolean {
    const tower = this.selectedDefenseTower();
    if (!tower) return false;
    const index = TOWER_TARGET_ORDER.indexOf(tower.targetMode);
    tower.targetMode = TOWER_TARGET_ORDER[(index + 1) % TOWER_TARGET_ORDER.length];
    this.addFloatText(tower.x, tower.y - 44, `索敌：${TOWER_TARGET_LABELS[tower.targetMode]}`, 'info');
    this.audio.play('select');
    return true;
  }

  // 取消当前建塔点/防御塔选中并重绘底板。
  private cancelTowerSelection(): void {
    if (this.towerSelectedSpot < 0 && this.towerSelectedTower < 0) return;
    this.towerSelectedSpot = -1;
    this.towerSelectedTower = -1;
    this.redrawTowerBoard();
  }

  /**
   * 处理塔防模式下的屏幕点击（鼠标左键或触控轻点）：
   * 点存活塔 → 选中该塔；点空位/已毁位 → 首次选中、再次轻点确认建造/重建；点空白 → 取消选中。
   * 返回 true 表示点击已被塔防交互消费（不再触发普通攻击）。
   */
  private handleTowerPointer(x: number, y: number): boolean {
    if (!this.isTowerMode() || this.state !== 'playing') return false;
    const hitR = Math.max(24, this.config.rules.tower.spotHitRadius);
    const tower = this.findAliveTowerNear(x, y, hitR);
    if (tower) {
      this.towerSelectedTower = tower.spot;
      this.towerSelectedSpot = -1;
      this.towerSellUndo = null;
      this.redrawTowerBoard();
      this.audio.play('select');
      this.addFloatText(tower.x, tower.y - 46, `${getTowerKind(tower.kind)?.name ?? tower.kind} Lv${tower.level}`, 'info');
      return true;
    }
    const spotIndex = this.findTowerSpotAt(x, y, hitR);
    if (spotIndex >= 0) {
      if (this.towerSelectedSpot === spotIndex) {
        this.confirmTowerPlacement(spotIndex);
      } else {
        this.towerSelectedSpot = spotIndex;
        this.towerSelectedTower = -1;
        this.towerSellUndo = null;
        this.redrawTowerBoard();
        this.audio.play('select');
      }
      return true;
    }
    this.cancelTowerSelection();
    return false;
  }

  // 处理塔防模式快捷键：数字键选塔种、U 升级、X 出售、T 切索敌、Z 撤销出售、Esc 取消选中。
  private handleTowerKey(code: string): boolean {
    if (!this.isTowerMode() || this.state !== 'playing') return false;
    // 布防阶段按 Enter 等价于点击「开始第 1 波」按钮，开始后恢复原有塔防快捷键。
    if ((code === 'Enter' || code === 'NumpadEnter') && this.towerFirstWavePending) return this.startTowerFirstWave();
    const tr = this.config.rules.tower;
    const digit = code.startsWith('Digit') ? Number(code.slice(5)) : code.startsWith('Numpad') ? Number(code.slice(6)) : 0;
    if (digit >= 1) {
      const kindId = tr.enabledKinds[digit - 1];
      const kindDef = getTowerKind(kindId);
      if (!kindDef) return false;
      this.towerSelectedKind = kindDef.id as DefenseTowerKind;
      // 提示按当前实际造价显示，首座箭塔折扣生效时与建塔菜单保持一致。
      const cost = towerBuildCost(kindDef, tr, !this.towerFirstArrow, this.towerSpotBonusAt(this.towerSelectedSpot));
      this.addFloatText(this.player.x, this.player.y - 52, `塔种：${kindDef.name}（${cost} 金）`, 'info');
      this.audio.play('select');
      this.redrawTowerBoard();
      return true;
    }
    if (code === 'KeyU') return this.upgradeSelectedTower() || this.towerSelectedTower >= 0;
    if (code === 'KeyX') return this.sellSelectedTower() || this.towerSelectedTower >= 0;
    if (code === 'KeyT') return this.cycleTowerTargetMode() || this.towerSelectedTower >= 0;
    if (code === 'KeyZ') return this.undoTowerSell();
    if (code === 'Escape') {
      if (this.towerSelectedSpot < 0 && this.towerSelectedTower < 0) return false;
      this.cancelTowerSelection();
      return true;
    }
    return false;
  }

  // 塔防手柄左摇杆左右：循环选中建塔点；空位选中建塔点，已有存活塔的点直接选中防御塔。
  private cycleTowerSpot(dir: number): boolean {
    if (!this.isTowerMode() || this.state !== 'playing') return false;
    const count = this.towerSpotList.length;
    if (count <= 0) return false;
    const current = this.towerSelectedTower >= 0 ? this.towerSelectedTower : this.towerSelectedSpot;
    const next = current < 0 ? (dir > 0 ? 0 : count - 1) : (current + dir + count) % count;
    const live = this.defTowers.find((item) => item.spot === next && item.alive);
    this.towerSellUndo = null;
    if (live) {
      this.towerSelectedTower = next;
      this.towerSelectedSpot = -1;
      this.addFloatText(live.x, live.y - 46, `${getTowerKind(live.kind)?.name ?? live.kind} Lv${live.level}`, 'info');
    } else {
      this.towerSelectedSpot = next;
      this.towerSelectedTower = -1;
    }
    this.redrawTowerBoard();
    this.audio.play('select');
    return true;
  }

  // 塔防手柄左摇杆上下：在当前作品启用的塔种之间循环切换建塔种类。
  private cycleTowerKind(dir: number): boolean {
    if (!this.isTowerMode() || this.state !== 'playing') return false;
    const kinds = this.config.rules.tower.enabledKinds.filter((id) => Boolean(getTowerKind(id)));
    if (kinds.length === 0) return false;
    const index = kinds.indexOf(this.towerSelectedKind);
    const next = kinds[((index < 0 ? 0 : index) + dir + kinds.length) % kinds.length];
    this.towerSelectedKind = next as DefenseTowerKind;
    const def = getTowerKind(next);
    const cost = def ? towerBuildCost(def, this.config.rules.tower, !this.towerFirstArrow, this.towerSpotBonusAt(this.towerSelectedSpot)) : 0;
    this.addFloatText(this.player.x, this.player.y - 52, `塔种：${def?.name ?? next}（${cost} 金）`, 'info');
    this.redrawTowerBoard();
    this.audio.play('select');
    return true;
  }

  // 塔防手柄操作（playing 状态）：左摇杆左右切建塔点 / 防御塔，上下切塔种；A 建造、重建或升级，B 取消选中。
  private pollTowerGamepad(dirX: number, dirY: number, edges: { confirm: boolean; dash: boolean }): boolean {
    if (!this.isTowerMode() || this.state !== 'playing') return false;
    let consumed = false;
    if (dirX !== this.padNavX) {
      this.padNavX = dirX;
      if (dirX !== 0) consumed = this.cycleTowerSpot(dirX) || consumed;
    }
    if (dirY !== this.padNavY) {
      this.padNavY = dirY;
      if (dirY !== 0) consumed = this.cycleTowerKind(dirY) || consumed;
    }
    if (edges.confirm) {
      // 布防阶段未选中任何建塔点或防御塔时，确认键用于开始第 1 波；其余情况保持原有建造/升级操作。
      if (this.towerFirstWavePending && this.towerSelectedTower < 0 && this.towerSelectedSpot < 0) {
        this.startTowerFirstWave();
      } else if (this.towerSelectedTower >= 0) this.upgradeSelectedTower();
      else if (this.towerSelectedSpot >= 0) this.confirmTowerPlacement(this.towerSelectedSpot);
      else this.cycleTowerSpot(1);
      consumed = true;
    } else if (edges.dash && (this.towerSelectedSpot >= 0 || this.towerSelectedTower >= 0)) {
      this.cancelTowerSelection();
      consumed = true;
    }
    return consumed;
  }

  // 构建塔防建造菜单的按钮声明与标题：空位显示塔种卡片 + 确认/取消，已毁位显示重建/取消，存活塔显示升级/出售/索敌/取消；无选中时返回 null。
  private buildTowerMenuSpec(): { title: string; row1: TowerMenuButtonSpec[]; row2: TowerMenuButtonSpec[]; key: string } | null {
    if (!this.isTowerMode() || this.state !== 'playing') return null;
    const tr = this.config.rules.tower;
    const gold = this.player.gold;
    if (this.towerSelectedSpot >= 0) {
      const dead = this.defTowers.find((item) => item.spot === this.towerSelectedSpot && !item.alive);
      if (dead) {
        const kindDef = getTowerKind(dead.kind);
        const cost = kindDef ? this.rebuildCostFor(kindDef, this.towerSpotBonusAt(this.towerSelectedSpot)) : 0;
        const bonusDef = this.towerSpotBonusDefAt(this.towerSelectedSpot);
        return {
          title: `建塔点 #${this.towerSelectedSpot + 1} 已毁${bonusDef ? ` · ${bonusDef.name}` : ''} · 重建 ${kindDef?.name ?? dead.kind}`,
          row1: [{ id: 'rebuild', action: 'rebuild' }, { id: 'cancel', action: 'cancel' }],
          row2: [],
          key: `rebuild|${this.towerSelectedSpot}|${dead.kind}|${cost}|${gold}|${bonusDef?.id ?? ''}`,
        };
      }
      const kinds = tr.enabledKinds.filter((id) => Boolean(getTowerKind(id)));
      const row1: TowerMenuButtonSpec[] = kinds.map((id) => ({ id: `kind:${id}`, action: 'kind', kindId: id }));
      // 特殊塔位在菜单标题与缓存键中带上加成名称，保证塔位切换时菜单立即刷新。
      const spotBonusDef = this.towerSpotBonusDefAt(this.towerSelectedSpot);
      return {
        title: `建塔点 #${this.towerSelectedSpot + 1} · 选择塔种并确认${spotBonusDef ? ` · ${spotBonusDef.name}` : ''}`,
        row1,
        row2: [{ id: 'confirm', action: 'confirm' }, { id: 'cancel', action: 'cancel' }],
        key: `build|${this.towerSelectedSpot}|${this.towerSelectedKind}|${gold}|${this.towerFirstArrow ? 1 : 0}|${kinds.join(',')}|${spotBonusDef?.id ?? ''}`,
      };
    }
    if (this.towerSelectedTower >= 0) {
      const tower = this.defTowers.find((item) => item.spot === this.towerSelectedTower && item.alive);
      if (!tower) return null;
      const kindDef = getTowerKind(tower.kind);
      const maxLevel = Math.max(1, Math.round(tr.maxLevel));
      const upgradeCost = kindDef ? nextUpgradeCost(kindDef, tr, tower.level) : 0;
      const refund = towerSellRefund(tower.invested, tr);
      const hpText = this.isSiegeMode() && tower.maxHp > 0 ? ` · 塔血 ${Math.max(0, Math.ceil(tower.hp))}/${tower.maxHp}` : '';
      return {
        title: `${kindDef?.name ?? tower.kind} Lv${tower.level}/${maxLevel}${this.towerSpotShortTag(tower.spot) ? `·${this.towerSpotShortTag(tower.spot)}` : ''}${hpText}`,
        row1: [
          { id: 'upgrade', action: 'upgrade' },
          { id: 'sell', action: 'sell' },
          { id: 'target', action: 'target' },
          { id: 'cancel', action: 'cancel' },
        ],
        row2: [],
        key: `tower|${tower.spot}|${tower.kind}|${tower.level}|${tower.targetMode}|${upgradeCost}|${refund}|${gold}|${Math.ceil(tower.hp)}`,
      };
    }
    return null;
  }

  // 当前建造菜单需要避让的塔位或防御塔中心：面板会据此在底部与顶部之间择位，避免遮挡正在操作的目标。
  private towerMenuAvoidPoint(): { x: number; y: number; radius: number } | null {
    if (this.towerSelectedSpot >= 0) {
      const spot = this.towerSpotList[this.towerSelectedSpot];
      if (spot) return { x: spot.x, y: spot.y, radius: 32 };
    }
    if (this.towerSelectedTower >= 0) {
      const tower = this.defTowers.find((item) => item.spot === this.towerSelectedTower && item.alive);
      if (tower) return { x: tower.x, y: tower.y, radius: DEFENSE_TOWER_BODY_RADIUS + 6 };
    }
    return null;
  }

  // 重建塔防建造菜单面板：按选中状态绘制塔种卡片与操作按钮；无选中或非塔防战斗时隐藏，状态未变化时跳过重绘。
  private refreshTowerMenu(): void {
    const spec = this.buildTowerMenuSpec();
    if (!spec) {
      if (this.towerMenuLayer.visible || this.towerMenuKey) {
        this.towerMenuLayer.visible = false;
        this.towerMenuLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
        this.towerMenuButtons = [];
        this.towerMenuPanel = null;
        this.towerMenuKey = '';
      }
      return;
    }
    if (spec.key === this.towerMenuKey && this.towerMenuLayer.visible) return;
    this.towerMenuKey = spec.key;
    this.towerMenuLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
    const mirror = this.controlPrefs.touchLayout === 'left';
    const layout = towerMenuLayout(W, H, mirror, spec.row1, spec.row2, this.towerMenuAvoidPoint() ?? undefined);
    this.towerMenuButtons = [...layout.row1, ...layout.row2];
    this.towerMenuPanel = layout.panel;
    const panel = layout.panel;
    const tr = this.config.rules.tower;
    const gold = this.player.gold;
    const root = new Container();
    const bg = new Graphics();
    bg.roundRect(panel.x, panel.y, panel.w, panel.h, 12).fill({ color: 0x0a1220, alpha: 0.9 });
    bg.roundRect(panel.x, panel.y, panel.w, panel.h, 12).stroke({ width: 2, color: COLORS.gold, alpha: 0.52 });
    root.addChild(bg);
    const title = makeText(spec.title, { size: 13, font: 'body', color: COLORS.bone, anchor: [0, 0.5], weight: 'bold' });
    title.position.set(layout.titleX, layout.titleY);
    root.addChild(title);
    const drawButton = (
      rect: TowerMenuButtonLayout,
      lines: Array<{ text: string; size: number; color: number; weight?: 'bold' | 'normal'; dy: number }>,
      fill: number,
      stroke: number,
      accent?: number,
    ): void => {
      const g = new Graphics();
      g.roundRect(rect.x, rect.y, rect.w, rect.h, 9).fill({ color: fill, alpha: 0.94 });
      g.roundRect(rect.x, rect.y, rect.w, rect.h, 9).stroke({ width: 1.8, color: stroke, alpha: 0.84 });
      if (accent !== undefined) g.roundRect(rect.x + 6, rect.y + 5, rect.w - 12, 3, 1.5).fill({ color: accent, alpha: 0.8 });
      root.addChild(g);
      for (const line of lines) {
        const text = makeText(line.text, {
          size: line.size,
          font: 'body',
          weight: line.weight ?? 'bold',
          color: line.color,
          anchor: 0.5,
        });
        text.position.set(rect.x + rect.w / 2, rect.y + line.dy);
        root.addChild(text);
      }
    };
    for (const btn of this.towerMenuButtons) {
      if (btn.action === 'kind' && btn.kindId) {
        const kindDef = getTowerKind(btn.kindId);
        if (!kindDef) continue;
        const cost = towerBuildCost(kindDef, tr, !this.towerFirstArrow, this.towerSpotBonusAt(this.towerSelectedSpot));
        const affordable = gold >= cost;
        const selected = this.towerSelectedKind === kindDef.id;
        drawButton(
          btn,
          [
            { text: kindDef.name, size: 14, color: selected ? 0xffffff : COLORS.bone, dy: 23 },
            { text: `${cost} 金`, size: 12, color: affordable ? COLORS.goldBright : COLORS.crimson, dy: 42 },
          ],
          selected ? 0x1b2b44 : 0x0f1a2e,
          selected ? COLORS.goldBright : kindDef.color,
          kindDef.color,
        );
      } else if (btn.action === 'confirm') {
        const kindDef = getTowerKind(this.towerSelectedKind);
        const cost = kindDef ? towerBuildCost(kindDef, tr, !this.towerFirstArrow, this.towerSpotBonusAt(this.towerSelectedSpot)) : 0;
        const affordable = gold >= cost;
        drawButton(
          btn,
          [
            { text: '确认建造', size: 15, color: 0xffffff, dy: 21 },
            { text: `${kindDef?.name ?? '—'} ${cost} 金${affordable ? '' : ' · 金币不足'}`, size: 12, color: affordable ? COLORS.goldBright : COLORS.crimson, dy: 42 },
          ],
          0x12312f,
          COLORS.teal,
        );
      } else if (btn.action === 'rebuild') {
        const dead = this.defTowers.find((item) => item.spot === this.towerSelectedSpot && !item.alive);
        const kindDef = dead ? getTowerKind(dead.kind) : undefined;
        const cost = kindDef ? this.rebuildCostFor(kindDef, this.towerSpotBonusAt(this.towerSelectedSpot)) : 0;
        const affordable = gold >= cost;
        drawButton(
          btn,
          [
            { text: `重建 ${kindDef?.name ?? '—'}`, size: 15, color: 0xffffff, dy: 21 },
            { text: `${cost} 金${affordable ? '' : ' · 金币不足'}`, size: 12, color: affordable ? COLORS.goldBright : COLORS.crimson, dy: 42 },
          ],
          0x12312f,
          COLORS.teal,
        );
      } else if (btn.action === 'upgrade') {
        const tower = this.selectedDefenseTower();
        const kindDef = tower ? getTowerKind(tower.kind) : undefined;
        const cost = tower && kindDef ? nextUpgradeCost(kindDef, tr, tower.level) : 0;
        const maxed = cost <= 0;
        const affordable = gold >= cost;
        drawButton(
          btn,
          [
            { text: maxed ? '已满级' : `升级 Lv${(tower?.level ?? 1) + 1}`, size: 14, color: maxed ? COLORS.muted : 0xffffff, dy: 23 },
            { text: maxed ? '已达上限' : `${cost} 金`, size: 12, color: maxed ? COLORS.muted : affordable ? COLORS.goldBright : COLORS.crimson, dy: 42 },
          ],
          0x0f1a2e,
          maxed ? COLORS.muted : COLORS.goldBright,
          COLORS.gold,
        );
      } else if (btn.action === 'sell') {
        const tower = this.selectedDefenseTower();
        const refund = tower ? towerSellRefund(tower.invested, tr) : 0;
        drawButton(
          btn,
          [
            { text: '出售', size: 14, color: COLORS.bone, dy: 23 },
            { text: `+${refund} 金`, size: 12, color: COLORS.goldBright, dy: 42 },
          ],
          0x0f1a2e,
          COLORS.gold,
        );
      } else if (btn.action === 'target') {
        const tower = this.selectedDefenseTower();
        const label = tower ? TOWER_TARGET_LABELS[tower.targetMode] : '—';
        drawButton(
          btn,
          [
            { text: '切换索敌', size: 13, color: COLORS.bone, dy: 23 },
            { text: label, size: 12, color: COLORS.teal, dy: 42 },
          ],
          0x0f1a2e,
          COLORS.teal,
        );
      } else {
        drawButton(
          btn,
          [{ text: '取消', size: 14, color: COLORS.bone, dy: btn.h / 2 }],
          0x121a2a,
          COLORS.line,
        );
      }
    }
    this.towerMenuLayer.addChild(root);
    this.towerMenuLayer.visible = true;
  }

  // 处理塔防建造菜单点击：命中按钮时执行对应操作；未命中按钮但落在面板内同样消费点击，避免穿透到地图或触发摇杆。
  private handleTowerMenuPointer(x: number, y: number): boolean {
    if (!this.towerMenuLayer.visible || this.state !== 'playing' || !this.isTowerMode()) return false;
    if (this.towerMenuPanel && !pointInRect(x, y, this.towerMenuPanel, 6)) return false;
    const hit = this.towerMenuButtons.find((btn) => pointInRect(x, y, btn, 4));
    if (!hit) return true;
    this.activateTowerMenuButton(hit);
    this.refreshTowerMenu();
    return true;
  }

  // 执行塔防菜单按钮对应的操作：切塔种、确认建造/重建、升级、出售、切换索敌或取消选中。
  private activateTowerMenuButton(btn: TowerMenuButtonLayout): void {
    if (btn.action === 'kind' && btn.kindId) {
      const kindDef = getTowerKind(btn.kindId);
      if (!kindDef || !this.config.rules.tower.enabledKinds.includes(kindDef.id)) return;
      this.towerSelectedKind = kindDef.id as DefenseTowerKind;
      // 切换塔种时按当前实际造价提示，首座箭塔折扣生效时不再显示未折扣基础价。
      const cost = towerBuildCost(kindDef, this.config.rules.tower, !this.towerFirstArrow, this.towerSpotBonusAt(this.towerSelectedSpot));
      this.addFloatText(this.player.x, this.player.y - 52, `塔种：${kindDef.name}（${cost} 金）`, 'info');
      this.audio.play('select');
      this.redrawTowerBoard();
      return;
    }
    if (btn.action === 'confirm' || btn.action === 'rebuild') {
      if (this.towerSelectedSpot >= 0) this.confirmTowerPlacement(this.towerSelectedSpot);
      return;
    }
    if (btn.action === 'upgrade') {
      this.upgradeSelectedTower();
      return;
    }
    if (btn.action === 'sell') {
      this.sellSelectedTower();
      return;
    }
    if (btn.action === 'target') {
      this.cycleTowerTargetMode();
      return;
    }
    this.cancelTowerSelection();
  }

  // 依据当前战斗流派返回普攻与技能使用的双色配色。
  private styleColors(): { primary: number; secondary: number } {
    const style = this.config.rules.combatStyle;
    if (style === 'frost') return { primary: COLORS.ice, secondary: COLORS.teal };
    if (style === 'storm') return { primary: COLORS.goldBright, secondary: COLORS.teal };
    if (style === 'shadow') return { primary: 0xc58bff, secondary: 0x8fdcff };
    if (style === 'bow') return { primary: 0x9be37a, secondary: COLORS.goldBright };
    return { primary: COLORS.emberBright, secondary: COLORS.goldBright };
  }

  // 计算护送灵火在指定路程进度处的位置：沿横向推进并叠加轻微正弦起伏。
  private flamePathAt(progress: number): { x: number; y: number } {
    const clamped = clamp(progress, 0, 1);
    const startX = FIELD.left + 150;
    const endX = FIELD.right - 150;
    const baseY = 436;
    return { x: lerp(startX, endX, clamped), y: baseY + Math.sin(clamped * TAU) * 72 };
  }

  // 构建护送灵火路线图层：沿灵火轨迹绘制虚线路径、方向箭头、起点/检查点门与终点，添加到 modeLayer。
  private buildEscortRoute(): void {
    const layer = new Container();
    const g = new Graphics();
    layer.addChild(g);
    const start = this.flamePathAt(0);
    const startLabel = makeText('起点', { size: 12, font: 'display', weight: 'bold', color: 0xffd08a, anchor: 0.5 });
    startLabel.position.set(start.x, start.y - 62);
    layer.addChild(startLabel);
    const labels: Array<{ kind: 'start' | 'checkpoint' | 'end'; index: number; text: Text }> = [
      { kind: 'start', index: 0, text: startLabel },
    ];
    const active = this.isEscortPushActive();
    const ep = this.config.rules.escortPush;
    const segments = Math.max(1, Math.round(ep?.segments ?? 1));
    const checkpointCount = active ? clamp(Math.round(ep?.checkpoints ?? 0), 0, segments) : 0;
    for (let index = 0; index < checkpointCount; index += 1) {
      const pos = this.flamePathAt((index + 1) / segments);
      const label = makeText(`检 ${index + 1}`, { size: 12, font: 'display', weight: 'bold', color: COLORS.goldBright, anchor: 0.5 });
      label.position.set(pos.x, pos.y - 56);
      layer.addChild(label);
      labels.push({ kind: 'checkpoint', index, text: label });
    }
    const end = this.flamePathAt(1);
    const endLabel = makeText('终点', { size: 13, font: 'display', weight: 'bold', color: COLORS.goldBright, anchor: 0.5 });
    endLabel.position.set(end.x + 6, end.y - 62);
    layer.addChild(endLabel);
    labels.push({ kind: 'end', index: 0, text: endLabel });
    this.modeLayer.addChild(layer);
    this.escortRouteLayer = layer;
    this.escortRouteG = g;
    this.escortRouteLabels = labels;
    this.redrawEscortRoute();
  }

  // 重绘护送路线：路径虚线、前进箭头、起点/终点标记与各检查点门按是否已通过切换颜色。
  private redrawEscortRoute(): void {
    const g = this.escortRouteG;
    if (!g) return;
    g.clear();
    const samples = 64;
    // 底层柔光带 + 交替虚线，沿灵火正弦轨迹铺开。
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= samples; i += 1) pts.push(this.flamePathAt(i / samples));
    g.poly(pts.flatMap((pt) => [pt.x, pt.y])).stroke({ width: 54, color: 0xffb35c, alpha: 0.045, cap: 'round', join: 'round' });
    const dashLen = 3;
    for (let i = 0; i + dashLen <= samples; i += dashLen * 2) {
      const seg: number[] = [];
      for (let k = i; k <= Math.min(samples, i + dashLen); k += 1) seg.push(pts[k].x, pts[k].y);
      g.poly(seg).stroke({ width: 2.6, color: 0xffd08a, alpha: 0.26, cap: 'round', join: 'round' });
    }
    // 前进方向箭头：沿路径等距放置，指向灵火行进方向。
    for (let i = 4; i < samples; i += 9) {
      const pt = pts[i];
      const next = pts[Math.min(samples, i + 1)];
      const ang = Math.atan2(next.y - pt.y, next.x - pt.x);
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const arrow = (dx: number, dy: number): [number, number] => [pt.x + dx * cos - dy * sin, pt.y + dx * sin + dy * cos];
      const a = arrow(7, 0);
      const b = arrow(-4, -5);
      const c = arrow(-4, 5);
      g.poly([a[0], a[1], b[0], b[1], c[0], c[1]]).fill({ color: 0xffd08a, alpha: 0.22 });
    }
    const ep = this.config.rules.escortPush;
    const active = this.isEscortPushActive();
    const segments = Math.max(1, Math.round(ep?.segments ?? 1));
    // 起点篝火圈：标示灵火出发位置。
    const start = pts[0];
    g.circle(start.x, start.y, 34).stroke({ width: 2, color: 0xffb35c, alpha: 0.35 });
    g.circle(start.x, start.y, 22).fill({ color: 0xffb35c, alpha: 0.08 });
    // 检查点门：两根立柱夹住路径，按未到达 / 已通过切换金色与青绿色。
    const hit = active && this.escortPush ? this.escortPush.checkpointsHit : 0;
    for (const item of this.escortRouteLabels) {
      if (item.kind !== 'checkpoint') continue;
      const pos = this.flamePathAt((item.index + 1) / segments);
      const passed = item.index < hit;
      const next = active && item.index === hit;
      const color = passed ? COLORS.teal : next ? 0xfff3cf : COLORS.gold;
      const alpha = passed ? 0.75 : next ? 0.95 : 0.52;
      g.roundRect(pos.x - 4, pos.y - 46, 8, 34, 3).fill({ color, alpha: alpha * 0.9 });
      g.roundRect(pos.x - 4, pos.y + 12, 8, 34, 3).fill({ color, alpha: alpha * 0.9 });
      g.poly([pos.x, pos.y - 12, pos.x + 10, pos.y, pos.x, pos.y + 12, pos.x - 10, pos.y]).fill({ color, alpha: passed ? 0.7 : 0.35 }).stroke({ width: 2, color, alpha });
      if (passed) g.moveTo(pos.x - 5, pos.y).lineTo(pos.x - 1, pos.y + 4).lineTo(pos.x + 6, pos.y - 4).stroke({ width: 2.2, color: 0x08101a, alpha: 0.9, cap: 'round' });
      else g.circle(pos.x, pos.y, 3.5).fill({ color: next ? 0xffffff : color, alpha: 0.9 });
    }
    // 终点：三层同心光环标记护送目标。
    const end = pts[samples];
    g.circle(end.x, end.y, 52).stroke({ width: 2, color: COLORS.goldBright, alpha: 0.4 });
    g.circle(end.x, end.y, 38).stroke({ width: 2.4, color: COLORS.goldBright, alpha: 0.55 });
    g.circle(end.x, end.y, 22).fill({ color: COLORS.goldBright, alpha: 0.12 });
    for (const item of this.escortRouteLabels) {
      const pos = item.kind === 'start' ? start : item.kind === 'end' ? end : this.flamePathAt((item.index + 1) / segments);
      if (item.kind === 'checkpoint') {
        const passed = item.index < hit;
        const next = active && item.index === hit;
        item.text.style.fill = hexColorText(passed ? COLORS.teal : next ? 0xfff3cf : COLORS.gold);
        item.text.text = passed ? `检 ${item.index + 1} ✓` : `检 ${item.index + 1}`;
      } else {
        item.text.style.fill = hexColorText(item.kind === 'start' ? 0xffd08a : COLORS.goldBright);
        item.text.position.set(item.kind === 'end' ? pos.x + 6 : pos.x, pos.y - 62);
      }
    }
  }

  // 构建护送玩法的灵火视觉：外焰、内焰、光晕与上方生命条。
  private buildEscortFlame(): void {
    this.buildEscortRoute();
    const start = this.flamePathAt(0);
    const view = new Container();
    view.position.set(start.x, start.y);
    const glow = makeGlowSprite(this.textures.glow, 0xffb35c, 2.8, 0.36);
    const body = new Container();
    const g = new Graphics();
    g.ellipse(0, 34, 30, 10).fill({ color: 0x05060d, alpha: 0.5 });
    g.poly([0, -46, 20, -8, 26, 16, 14, 38, -14, 38, -26, 16, -20, -8]).fill(0xff7a2f);
    g.poly([0, -28, 12, -2, 14, 16, 6, 28, -6, 28, -14, 16, -12, -2]).fill(0xffc56a);
    g.poly([0, -8, 6, 8, 3, 20, -3, 20, -6, 8]).fill(0xfff3cf);
    body.addChild(g);
    const barBg = new Graphics();
    barBg.roundRect(-40, -72, 80, 9, 3).fill({ color: 0x05070f, alpha: 0.85 });
    barBg.roundRect(-40, -72, 80, 9, 3).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.6 });
    const fill = new Graphics();
    fill.roundRect(0, 0, 76, 5, 2).fill(0xffb35c);
    fill.position.set(-38, -70);
    view.addChild(glow, body, barBg, fill);
    this.modeLayer.addChild(view);
    const maxHp = Math.max(1, Math.round(this.config.rules.escortFlameHp * (1 + assistBonusForLevel(this.assistLevel).maxHpPct)));
    this.flame = {
      x: start.x,
      y: start.y,
      r: 30,
      hp: maxHp,
      maxHp,
      progress: 0,
      view,
      body,
      fill,
      glow,
    };
  }

  // 生成占点玩法的据点坐标：按数量均匀分布在场地中部，保证彼此留有移动空间。
  private captureZonePositions(count: number): Array<[number, number]> {
    if (count <= 1) return [[W / 2, 430]];
    if (count === 2) return [[420, 440], [1020, 440]];
    if (count === 3) return [[380, 410], [720, 540], [1060, 410]];
    return [[380, 360], [1060, 360], [380, 580], [1060, 580]];
  }

  // 构建占点玩法的阵眼视觉与进度状态。
  private buildCaptureZones(): void {
    const count = clamp(Math.round(this.config.rules.captureZones), 1, 4);
    const radius = clamp(this.config.rules.captureRadius, 70, 260);
    const positions = this.captureZonePositions(count);
    for (let index = 0; index < count; index += 1) {
      const [x, y] = positions[index];
      const view = new Container();
      view.position.set(x, y);
      const g = new Graphics();
      const label = makeText(`${index + 1}`, { size: 22, font: 'display', weight: 'bold', color: 0xb48cff, anchor: 0.5 });
      view.addChild(g, label);
      this.modeLayer.addChild(view);
      const zone: CaptureZone = { x, y, r: radius, progress: 0, captured: false, contested: false, view, g, label };
      this.zones.push(zone);
      this.redrawCaptureZone(zone, index);
    }
  }

  // 重绘单个据点：外环刻度、五态阵纹（待占领/占领中/争夺/已占/衰减）与中心进度弧和编号。
  private redrawCaptureZone(zone: CaptureZone, index: number): void {
    const g = zone.g;
    const ratio = clamp(zone.progress / Math.max(1, this.config.rules.captureSeconds), 0, 1);
    const color = zone.captured ? COLORS.teal : zone.contested ? COLORS.crimson : 0xb48cff;
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * (zone.contested ? 11 : 5));
    g.clear();
    // 地面法阵底色：已占更深，争夺中泛红，占领中随进度加深。
    g.circle(0, 0, zone.r).fill({ color, alpha: zone.captured ? 0.18 : zone.contested ? 0.1 + 0.04 * pulse : 0.05 + 0.07 * ratio });
    // 外圈刻度（12 道）：像罗盘刻线一样标出据点边界。
    for (let k = 0; k < 12; k += 1) {
      const ang = (k / 12) * TAU;
      const inner = zone.r + 4;
      const outer = zone.r + (zone.captured ? 12 : zone.contested ? 10 : 8);
      g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner)
        .lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer)
        .stroke({ width: 2, color, alpha: zone.captured ? 0.6 : 0.32 + (zone.contested ? 0.3 * pulse : 0) });
    }
    g.circle(0, 0, zone.r).stroke({ width: zone.captured ? 3.2 : 2.5, color, alpha: zone.contested ? 0.55 + 0.35 * pulse : 0.78 });
    // 内圈断续纹：让阵眼前后层次更清晰。
    for (let k = 0; k < 12; k += 1) {
      const start = (k / 12) * TAU + 0.1;
      g.arc(0, 0, Math.max(14, zone.r - 15), start, start + TAU / 12 - 0.2).stroke({ width: 1.4, color, alpha: zone.captured ? 0.5 : 0.28 });
    }
    // 中心菱形阵纹：已占填充青绿，争夺中叠加红色叉线提示先清怪。
    const d = Math.max(18, zone.r * 0.34);
    g.poly([0, -d, d, 0, 0, d, -d, 0]).fill({ color, alpha: zone.captured ? 0.22 : 0.07 }).stroke({ width: 1.6, color, alpha: 0.6 });
    if (zone.captured) {
      g.circle(0, 0, Math.max(20, zone.r * 0.46)).stroke({ width: 1.6, color: COLORS.teal, alpha: 0.45 });
    } else if (zone.contested) {
      g.moveTo(-d * 0.7, -d * 0.7).lineTo(d * 0.7, d * 0.7).stroke({ width: 2.6, color: COLORS.crimson, alpha: 0.45 + 0.35 * pulse, cap: 'round' });
      g.moveTo(d * 0.7, -d * 0.7).lineTo(-d * 0.7, d * 0.7).stroke({ width: 2.6, color: COLORS.crimson, alpha: 0.45 + 0.35 * pulse, cap: 'round' });
    }
    // 进度弧：外圈辉光 + 主弧，随进度和脉冲呼吸。
    if (ratio > 0.001) {
      g.arc(0, 0, zone.r - 7, -Math.PI / 2, -Math.PI / 2 + TAU * ratio).stroke({ width: 15, color, alpha: 0.16, cap: 'round' });
      g.arc(0, 0, zone.r - 7, -Math.PI / 2, -Math.PI / 2 + TAU * ratio).stroke({ width: 8, color, alpha: 0.78 + 0.18 * pulse, cap: 'round' });
    }
    zone.label.style.fill = hexColorText(color);
    zone.label.text = zone.captured ? '✓' : `${index + 1}`;
  }

  // 构建可破坏场景障碍的外观：符文木箱、石柱或晶簇，并附带生命条。
  private buildObstacleVisual(kind: Obstacle['kind'], r: number): { view: Container; body: Graphics; bar: Graphics; glow: Sprite } {
    const accent = this.config.theme.accent;
    const bright = this.config.theme.accentBright;
    const teal = this.config.theme.teal;
    const view = new Container();
    const glow = makeGlowSprite(this.textures.glow, accent, r / 24, 0.24);
    glow.position.set(0, 8);
    const body = new Graphics();
    body.ellipse(0, r * 0.72, r * 0.95, r * 0.34).fill({ color: 0x05060d, alpha: 0.55 });
    if (kind === 'crate') {
      const s = r * 0.78;
      body.roundRect(-s, -s * 1.35, s * 2, s * 2.25, 6).fill({ color: 0x2a1b16, alpha: 0.96 });
      body.roundRect(-s, -s * 1.35, s * 2, s * 2.25, 6).stroke({ width: 2.4, color: accent, alpha: 0.85 });
      body.moveTo(-s + 5, -s * 1.35 + 7).lineTo(s - 5, -s * 0.18).stroke({ width: 2, color: accent, alpha: 0.55 });
      body.moveTo(s - 5, -s * 1.35 + 7).lineTo(-s + 5, -s * 0.18).stroke({ width: 2, color: accent, alpha: 0.55 });
      body.roundRect(-s * 0.42, -s * 0.98, s * 0.84, s * 0.86, 3).fill({ color: accent, alpha: 0.14 });
      body.roundRect(-s * 0.42, -s * 0.98, s * 0.84, s * 0.86, 3).stroke({ width: 1.4, color: bright, alpha: 0.6 });
      body.poly([0, -s * 0.82, s * 0.2, -s * 0.55, 0, -s * 0.28, -s * 0.2, -s * 0.55]).fill({ color: bright, alpha: 0.5 });
    } else if (kind === 'pillar') {
      body.roundRect(-r * 0.55, -r * 1.55, r * 1.1, r * 2.15, 6).fill({ color: 0x232033, alpha: 0.97 });
      body.roundRect(-r * 0.55, -r * 1.55, r * 1.1, r * 2.15, 6).stroke({ width: 2.4, color: accent, alpha: 0.85 });
      body.roundRect(-r * 0.78, r * 0.34, r * 1.56, r * 0.42, 5).fill({ color: 0x17141f, alpha: 0.96 });
      body.roundRect(-r * 0.78, r * 0.34, r * 1.56, r * 0.42, 5).stroke({ width: 1.8, color: accent, alpha: 0.6 });
      body.circle(0, -r * 0.72, r * 0.28).stroke({ width: 1.8, color: bright, alpha: 0.7 });
      body.moveTo(-r * 0.28, -r * 0.18).lineTo(r * 0.28, -r * 0.18).stroke({ width: 1.6, color: accent, alpha: 0.55 });
      body.moveTo(-r * 0.28, r * 0.08).lineTo(r * 0.28, r * 0.08).stroke({ width: 1.6, color: accent, alpha: 0.4 });
    } else {
      body.poly([0, -r * 1.55, r * 0.6, -r * 0.2, r * 0.34, r * 0.7, -r * 0.36, r * 0.7, -r * 0.62, -r * 0.25]).fill({ color: accent, alpha: 0.76 });
      body
        .poly([0, -r * 1.55, r * 0.6, -r * 0.2, r * 0.34, r * 0.7, -r * 0.36, r * 0.7, -r * 0.62, -r * 0.25])
        .stroke({ width: 2.4, color: bright, alpha: 0.9 });
      body.poly([0, -r * 1.42, r * 0.22, -r * 0.36, 0, r * 0.46, -r * 0.32, -r * 0.3]).fill({ color: 0xffffff, alpha: 0.14 });
      body.poly([r * 0.52, r * 0.15, r * 0.86, r * 0.62, r * 0.3, r * 0.78]).fill({ color: teal, alpha: 0.55 });
      body.circle(-r * 0.52, r * 0.5, r * 0.22).fill({ color: accent, alpha: 0.5 });
    }
    const bar = new Graphics();
    view.addChild(glow, body, bar);
    return { view, body, bar, glow };
  }

  // 按配置数量在场地中散布可破坏障碍，避开主角、核心、防御塔与首领出生点。
  private spawnObstacles(): void {
    const count = clamp(Math.round(this.config.rules.obstacleCount), 0, 8);
    this.obstacles = [];
    if (count <= 0) return;
    const kinds: Array<Obstacle['kind']> = ['crate', 'pillar', 'crystal'];
    const avoid: Array<{ x: number; y: number; r: number }> = [
      { x: this.player.x, y: this.player.y, r: 150 },
      { x: W / 2, y: 400, r: 205 },
    ];
    for (const tower of this.towers) avoid.push({ x: tower.x, y: tower.y, r: 90 });
    const needsTowerClearance = this.isTowerMode() && this.towerTrackData !== null;
    let created = 0;
    // 判定候选坐标是否满足全部避让条件：主角、核心、防御塔、已有障碍、塔防走廊与建塔点。
    const canPlaceObstacle = (x: number, y: number, r: number): boolean => {
      if (avoid.some((zone) => dist(x, y, zone.x, zone.y) < zone.r + 24)) return false;
      if (this.obstacles.some((item) => item.alive && dist(x, y, item.x, item.y) < 128)) return false;
      // 塔防模式：障碍物避开出怪道路走廊与建塔点，避免堵塞视觉通道或占用空位。
      if (needsTowerClearance && this.towerTrackData) {
        if (distanceToPolyline(this.towerTrackData.points, x, y) < this.config.rules.tower.pathHalfWidth + r + 26) return false;
        if (this.towerSpotList.some((spot) => dist(x, y, spot.x, spot.y) < 64)) return false;
      }
      return true;
    };
    // 在已通过校验的坐标创建障碍物并登记到场景。
    const placeObstacle = (x: number, y: number, r: number): void => {
      const kind = kinds[created % kinds.length];
      const maxHp = Math.max(40, Math.round(this.config.player.baseAttack * 4 + 18 + created * 8));
      const visual = this.buildObstacleVisual(kind, r);
      visual.view.position.set(x, y);
      visual.view.zIndex = y;
      this.entityLayer.addChild(visual.view);
      const obstacle: Obstacle = {
        id: this.nextObstacleId,
        kind,
        x,
        y,
        r,
        hp: maxHp,
        maxHp,
        alive: true,
        hitFlash: 0,
        view: visual.view,
        body: visual.body,
        bar: visual.bar,
        glow: visual.glow,
      };
      this.nextObstacleId += 1;
      this.obstacles.push(obstacle);
      this.redrawObstacleBar(obstacle);
      created += 1;
    };
    for (let attempt = 0; attempt < count * 30 && created < count; attempt += 1) {
      const x = this.rng.range(FIELD.left + 120, FIELD.right - 120);
      const y = this.rng.range(FIELD.top + 110, FIELD.bottom - 110);
      const r = this.rng.range(24, 34);
      if (!canPlaceObstacle(x, y, r)) continue;
      placeObstacle(x, y, r);
    }
    // 塔防新路径的走廊与 16 个建塔点占用了大部分空地，随机落点不足时改为网格扫描并优先挑最分散的位置补齐。
    if (created < count && needsTowerClearance) {
      const candidates: Array<{ x: number; y: number; r: number }> = [];
      for (let y = FIELD.top + 110; y <= FIELD.bottom - 110; y += 12) {
        for (let x = FIELD.left + 120; x <= FIELD.right - 120; x += 12) {
          const r = this.rng.range(24, 34);
          if (canPlaceObstacle(x, y, r)) candidates.push({ x, y, r });
        }
      }
      while (created < count && candidates.length > 0) {
        let bestIndex = -1;
        let bestScore = -1;
        for (let index = 0; index < candidates.length; index += 1) {
          const candidate = candidates[index];
          if (!canPlaceObstacle(candidate.x, candidate.y, candidate.r)) continue;
          let nearest = Infinity;
          for (const obstacle of this.obstacles) {
            const d = dist(candidate.x, candidate.y, obstacle.x, obstacle.y);
            if (d < nearest) nearest = d;
          }
          const score = Number.isFinite(nearest) ? nearest : 9999;
          if (score > bestScore) {
            bestScore = score;
            bestIndex = index;
          }
        }
        if (bestIndex < 0) break;
        const picked = candidates.splice(bestIndex, 1)[0];
        placeObstacle(picked.x, picked.y, picked.r);
      }
    }
  }

  // 重绘障碍物上方的生命条，按剩余比例改变填充颜色。
  private redrawObstacleBar(obstacle: Obstacle): void {
    const width = Math.max(26, obstacle.r * 1.35);
    const ratio = clamp(obstacle.hp / Math.max(1, obstacle.maxHp), 0, 1);
    const bar = obstacle.bar;
    bar.clear();
    bar.position.set(0, -obstacle.r * 1.95);
    bar.rect(-width / 2, 0, width, 4).fill({ color: 0x070a12, alpha: 0.82 });
    bar.rect(-width / 2, 0, width * ratio, 4).fill({ color: ratio > 0.45 ? this.config.theme.accentBright : COLORS.crimson, alpha: 0.95 });
  }

  // 对场景障碍造成伤害，归零时触发碎裂、掉落与粒子反馈。
  private damageObstacle(obstacle: Obstacle, amount: number): void {
    if (!obstacle.alive) return;
    const damage = Math.max(1, Math.round(amount));
    obstacle.hp = Math.max(0, obstacle.hp - damage);
    obstacle.hitFlash = 0.16;
    this.addFloatText(obstacle.x + randomRange(-8, 8), obstacle.y - obstacle.r - 8, `${damage}`, 'info');
    this.emitSparks(obstacle.x, obstacle.y, 5, this.config.theme.accentBright, 190);
    this.redrawObstacleBar(obstacle);
    if (obstacle.hp <= 0) this.destroyObstacle(obstacle);
  }

  // 击碎障碍物并移除显示对象，按配置掉落金币并有机会掉落生命余烬。
  private destroyObstacle(obstacle: Obstacle): void {
    if (!obstacle.alive) return;
    obstacle.alive = false;
    this.audio.play('explode');
    this.addShake(4, 0.1);
    this.emitBurst(obstacle.x, obstacle.y, 16, this.config.theme.accent, {
      speedMin: 60,
      speedMax: 260,
      sizeMin: 0.2,
      sizeMax: 0.48,
      lifeMin: 0.35,
      lifeMax: 0.65,
    });
    this.spawnRingFx(obstacle.x, obstacle.y, COLORS.gold, 10, obstacle.r * 2.4, 4, 0.32);
    const totalGold = Math.max(2, Math.round(this.rng.range(6, 12) * this.config.loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult()));
    const pieces = Math.min(3, Math.max(1, Math.ceil(totalGold / 4)));
    let remaining = totalGold;
    for (let index = 0; index < pieces; index += 1) {
      const value = index === pieces - 1 ? Math.max(1, remaining) : Math.max(1, Math.round(totalGold / pieces));
      remaining = Math.max(0, remaining - value);
      this.spawnGoldPickup(obstacle.x + randomRange(-14, 14), obstacle.y + randomRange(-10, 10), value);
    }
    if (this.rng.chance(0.28)) {
      this.spawnHealthPickup(obstacle.x + 18, obstacle.y + 8, Math.max(6, Math.round(this.stats.maxHp * 0.05)));
    }
    this.ui.pushFeed('击碎场景障碍 · 掉落补给', COLORS.gold);
    if (obstacle.view.parent) obstacle.view.parent.removeChild(obstacle.view);
    obstacle.view.destroy({ children: true });
    this.obstacles = this.obstacles.filter((item) => item !== obstacle);
  }

  // 每帧更新障碍物受击闪白、轻微浮动与光晕呼吸效果。
  private updateObstacles(dt: number): void {
    for (const obstacle of this.obstacles) {
      if (!obstacle.alive) continue;
      obstacle.hitFlash = Math.max(0, obstacle.hitFlash - dt);
      obstacle.body.tint = obstacle.hitFlash > 0 ? 0xffb199 : 0xffffff;
      obstacle.body.y = Math.sin(this.elapsed * 1.4 + obstacle.x * 0.01) * 1.2;
      obstacle.glow.alpha = 0.18 + 0.06 * Math.sin(this.elapsed * 2.2 + obstacle.y * 0.01);
    }
  }

  // 将圆形实体推出所有存活的障碍物，避免主角与怪物穿模。
  private pushOutOfObstacles(target: { x: number; y: number }, radius: number): void {
    for (const obstacle of this.obstacles) {
      if (!obstacle.alive) continue;
      const dx = target.x - obstacle.x;
      const dy = target.y - obstacle.y;
      const minDist = obstacle.r + radius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= minDist * minDist) continue;
      const d = Math.sqrt(d2);
      if (d < 0.001) {
        target.x += minDist * 0.5;
        continue;
      }
      const overlap = minDist - d;
      target.x += (dx / d) * overlap;
      target.y += (dy / d) * overlap;
    }
  }

  // 推进场景障碍碰撞修正并重新限制实体在战场边界内。
  private resolveObstacleCollisions(): void {
    if (this.obstacles.length === 0) return;
    this.pushOutOfObstacles(this.player, PLAYER_BODY_RADIUS * 0.85);
    this.player.x = clamp(this.player.x, FIELD.left + 26, FIELD.right - 26);
    this.player.y = clamp(this.player.y, FIELD.top + 26, FIELD.bottom - 26);
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (enemy.type !== 'flyer') this.pushOutOfObstacles(enemy, enemy.r * 0.82);
      enemy.x = clamp(enemy.x, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
      enemy.y = clamp(enemy.y, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
    }
  }

  // 展示开局首个播报：每日挑战把日期与词缀并入首条播报，避免每日横幅被随后触发的玩法开场播报覆盖。
  private showOpeningAnnounce(title: string, sub: string, color: number, duration = 2.2, big = false): void {
    if (!this.dailyChallenge) {
      this.ui.showAnnounce(title, sub, color, duration, big);
      return;
    }
    // 列出本局实际生效的全部词缀（每日词缀在前、挑战词缀在后去重），与 HUD 词缀条数一致。
    const modText = formatModifierList(this.activeModifierIds()) || '无';
    this.ui.showAnnounce(
      `每日挑战 · ${title}`,
      `每日 ${this.dailyKey} · 词缀 ${modText} · ${sub}`,
      COLORS.goldBright,
      Math.max(duration, 2.2),
      big,
    );
  }

  // 按玩法类型启动首波、倒计时、护送灵火、占点争夺或首份悬赏契约。
  private beginMode(): void {
    const rules = this.config.rules;
    if (rules.mode === 'escort') {
      this.escortElapsed = 0;
      this.escortSpawnT = 0.8;
      this.escortSpawnTick = 0;
      this.wave = 1;
      this.waveActive = false;
      this.spawnQueue = [];
      this.waveTotal = 0;
      if (this.flame) {
        this.flame.progress = 0;
        this.flame.hp = this.flame.maxHp;
        const pos = this.flamePathAt(0);
        this.flame.x = pos.x;
        this.flame.y = pos.y;
        this.flame.view.position.set(pos.x, pos.y);
      }
      this.showOpeningAnnounce(`护送灵火 · ${rules.escortDuration} 秒`, '护住灵火走到长夜尽头 · 敌人会绕过你直扑灵火', COLORS.emberBright, 2.1, true);
      this.audio.play('wave');
      return;
    }
    if (rules.mode === 'capture') {
      this.captureElapsed = 0;
      this.captureTimeLeft = rules.captureTimeLimit;
      this.captureSpawnT = 0.8;
      this.captureSpawnTick = 0;
      for (const zone of this.zones) {
        zone.progress = 0;
        zone.captured = false;
        zone.contested = false;
      }
      this.wave = 1;
      this.waveActive = false;
      this.spawnQueue = [];
      this.waveTotal = 0;
      this.showOpeningAnnounce(`占领据点 · ${this.zones.length} 处`, `站进阵眼读条占领 · 倒计时 ${rules.captureTimeLimit} 秒`, 0xb48cff, 2.1, true);
      this.audio.play('wave');
      return;
    }
    if (rules.mode === 'survival') {
      this.survivalLeft = rules.survivalSeconds;
      this.survivalElapsed = 0;
      this.survivalSpawnT = 0.7;
      this.survivalPulseT = 3.2;
      this.survivalMilestone = Math.max(1, rules.survivalSupplyInterval);
      this.wave = 1;
      this.waveActive = false;
      this.spawnQueue = [];
      this.waveTotal = 0;
      const survivalSub = rules.survivalBarrageEnabled ? '撑到倒计时归零 · 躲开敌潮与密集弹幕' : '撑到倒计时归零 · 活过整段生存时限';
      this.showOpeningAnnounce(`限时生存 · ${rules.survivalSeconds} 秒`, survivalSub, COLORS.goldBright, 2.1, true);
      this.audio.play('wave');
      return;
    }
    if (rules.mode === 'bounty') {
      // 启用搜打撤规则组时进入突袭循环；关闭时沿用旧的限时悬赏契约。
      if (this.isExtractionMode()) {
        this.startExtractionRaid();
        return;
      }
      this.startBountyContract(1);
      return;
    }
    if (rules.mode === 'gamble' && this.isGambleMode()) {
      // 命运赌坊为独立 21 点赌局：开局 100 起始筹码，不进入波次战斗；开启教学局时先免费演示一手再转入正式赌局。
      this.player.gold = GAMBLE_START_GOLD;
      this.gambleMult = Math.min(rules.gamble.multStart, rules.gamble.multMax);
      if (rules.gamble.teachingHandEnabled) {
        this.startCasinoTable('teaching');
        return;
      }
      this.startCasinoTable('run');
      return;
    }
    if (rules.mode === 'deck' && this.isDeckMode()) {
      // 牌组：进入回合制卡牌战斗（由牌组面板接管界面与输入）；关闭 deck 规则组时退回普通波次玩法。
      this.beginDeckRun();
      return;
    }
    if (rules.mode === 'challenge') {
      // 播报列出本局实际生效的全部词缀（每日词缀 + 挑战词缀去重），与 HUD 词缀条数、暂停与结算页口径一致。
      const modText = formatModifierList(this.activeModifierIds());
      this.startWave(1);
      this.ui.pushFeed(
        `限时挑战 ${formatCountdown(this.challengeLeft)}${modText ? ` · 词缀 ${modText}` : ''} · 倒计时归零即失败`,
        0xff6b8a,
      );
      return;
    }
    // 塔防首波改为手动开始：先停留在布防阶段，允许玩家完成建塔后再点击「开始第 1 波」或按 Enter 出怪；后续波次逻辑保持不变。
    if (rules.mode === 'defense' && this.isTowerMode()) {
      this.towerFirstWavePending = true;
      this.wave = 1;
      this.waveActive = false;
      this.waveTime = 0;
      this.waveTotal = 0;
      this.spawnQueue = [];
      this.intermission = 0;
      this.clearDelay = 0;
      this.victoryTimer = 0;
      this.showOpeningAnnounce('布防阶段 · 准备迎敌', '在发光建塔点布置防御塔，准备好后点击「开始第 1 波」或按 Enter 出怪', COLORS.teal, 2.4, true);
      this.audio.play('boon');
      this.ui.pushFeed('布防阶段 · 建好塔后点击「开始第 1 波」或按 Enter 迎敌', COLORS.teal);
      return;
    }
    this.startWave(1);
  }

  // 结束塔防首波布防阶段：点击开始按钮、按 Enter 或手柄确认时调用，启动第 1 波出怪。
  startTowerFirstWave(): boolean {
    if (!this.isTowerMode() || this.state !== 'playing' || !this.towerFirstWavePending) return false;
    this.towerFirstWavePending = false;
    this.startWave(1);
    return true;
  }

  // 是否处于守护核心玩法且核心仍然存活。
  private isDefendingCore(): boolean {
    return this.config.rules.mode === 'defense' && this.core !== null && this.core.alive;
  }

  // 是否处于护送玩法的护送阶段。
  private isEscorting(): boolean {
    return this.config.rules.mode === 'escort' && this.flame !== null;
  }

  // 计算敌人当前追击的目标：守护核心直扑核心、护送灵火直扑灵火，其余玩法追击主角。
  private getEnemyTarget(): { x: number; y: number; r: number; alive: boolean } {
    if (this.isDefendingCore() && this.core) {
      return { x: this.core.x, y: this.core.y, r: this.core.r, alive: true };
    }
    if (this.isEscorting() && this.flame) {
      return { x: this.flame.x, y: this.flame.y, r: this.flame.r, alive: true };
    }
    return { x: this.player.x, y: this.player.y, r: PLAYER_BODY_RADIUS, alive: this.player.hp > 0 };
  }

  // 将敌人攻击结算到当前目标：守护核心伤害核心、护送灵火伤害灵火，否则伤害主角。
  private damageEnemyTarget(rawDamage: number): boolean {
    if (this.isDefendingCore()) {
      this.damageCore(rawDamage);
      return true;
    }
    if (this.isEscorting()) {
      this.damageFlame(rawDamage);
      return true;
    }
    return this.damagePlayer(rawDamage, 'melee');
  }

  // 对护送灵火造成伤害，处理受击反馈与灵火熄灭失败结算。
  private damageFlame(rawDamage: number): void {
    const flame = this.flame;
    if (this.state !== 'playing' || !flame) return;
    if (this.invincible) return;
    const damage = Math.max(1, Math.round(rawDamage));
    flame.hp = Math.max(0, flame.hp - damage);
    this.addFloatText(flame.x + randomRange(-10, 10), flame.y - 70, `-${damage}`, 'player');
    this.emitSparks(flame.x, flame.y, 6, 0xffb35c, 200);
    // 看护者：灵火受击时按 escortFlameThornsPct 对周围敌人反弹伤害。
    const thornsPct = Math.max(0, this.ruleBonus.escortFlameThornsPct ?? 0);
    if (thornsPct > 0 && this.isEscortPushActive()) {
      const reflect = Math.max(1, Math.round(damage * thornsPct));
      const radius = 220;
      this.spawnRingFx(flame.x, flame.y, 0xff8a5c, 10, radius, 5, 0.3);
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive) continue;
        if (dist(enemy.x, enemy.y, flame.x, flame.y) > radius + enemy.r) continue;
        this.hitEnemy(enemy, { amount: reflect, crit: false }, { from: 'other' });
      }
    }
    if (flame.hp <= 0) {
      this.emitBurst(flame.x, flame.y, 40, 0xffb35c, { speedMin: 100, speedMax: 400, sizeMin: 0.24, sizeMax: 0.68, lifeMin: 0.5, lifeMax: 1 });
      this.spawnRingFx(flame.x, flame.y, COLORS.crimson, 24, 260, 8, 0.6);
      this.ui.showAnnounce('灵火熄灭', '护火失败，长夜重新合拢', COLORS.crimson, 1.4, true);
      this.defeatCause = '灵火生命归零，护火失败';
      this.endRun(false);
    }
  }

  // 对守护核心造成伤害，处理受击反馈、飘字与核心崩毁失败结算。
  private damageCore(rawDamage: number): void {
    const core = this.core;
    if (this.state !== 'playing' || !core || !core.alive) return;
    if (this.invincible) return;
    // 攻城加固令生效期间，核心受到的最终伤害按倍率打折。
    const guard = this.isSiegeMode() && this.towerOrderGuardT > 0 ? TOWER_ORDER_GUARD_MULT : 1;
    const damage = Math.max(1, Math.round(rawDamage * guard));
    core.hp = Math.max(0, core.hp - damage);
    this.addShake(8, 0.2);
    this.flashScreen(0.12, 0xff3a2a);
    this.addFloatText(core.x + randomRange(-10, 10), core.y - core.r - 24, `-${damage}`, 'player');
    this.emitSparks(core.x, core.y, 8, COLORS.teal, 220);
    this.audio.play('playerHurt');
    if (core.hp <= 0) {
      core.alive = false;
      this.emitBurst(core.x, core.y, 44, COLORS.teal, { speedMin: 100, speedMax: 440, sizeMin: 0.24, sizeMax: 0.72, lifeMin: 0.5, lifeMax: 1 });
      this.spawnRingFx(core.x, core.y, COLORS.crimson, 30, 280, 9, 0.65);
      this.ui.showAnnounce('核心崩毁', '防线失守，来敌淹没了核心', COLORS.crimson, 1.4, true);
      this.defeatCause = '守护核心被敌人摧毁';
      this.endRun(false);
    }
  }

  // 每帧更新守护核心的旋转动画、生命回复与血条显示。
  private updateModeDecor(dt: number): void {
    const rules = this.config.rules;
    if (rules.mode !== 'defense') return;
    const core = this.core;
    if (!core) return;
    if (!core.alive) {
      core.glow.alpha = 0.05;
      core.fill.scale.x = 0.001;
      return;
    }
    core.body.rotation += dt * 0.9;
    const pulse = 1 + 0.04 * Math.sin(this.elapsed * 3);
    core.body.scale.set(pulse);
    core.glow.alpha = 0.24 + 0.08 * Math.sin(this.elapsed * 2.4);
    if (rules.coreRegen > 0) core.hp = Math.min(core.maxHp, core.hp + core.maxHp * rules.coreRegen * dt);
    core.fill.scale.x = Math.max(0.001, core.hp / Math.max(1, core.maxHp));
  }

  // 塔防模式：按射程与索敌模式选取目标、开火结算六种塔种效果，并刷新炮头朝向与光晕。
  private updateDefenseTowers(dt: number): void {
    if (this.state !== 'playing' || !this.isTowerMode()) return;
    const tr = this.config.rules.tower;
    const rb = this.ruleBonus;
    // 塔防模式主角退场后不参与输出，这里给所有防御塔统一提供 25% 指挥官加成，补偿失去的主角伤害并降低漏怪压力。
    const commanderMul = 1.25;
    const damageBonus = (1 + Math.max(0, rb.towerDamagePct ?? 0)) * commanderMul;
    const rangePct = 1 + Math.max(0, rb.towerRangePct ?? 0);
    const hasteOnBoss = 1 + Math.max(0, rb.towerHasteOnBossPct ?? 0);
    const chainBonus = Math.max(0, Math.round(rb.chainTargetsBonus ?? 0));
    const power = this.stats.towerPower + this.towerEquipPowerPct();
    const core = this.core;
    const maxLevel = Math.max(1, Math.round(tr.maxLevel));
    // 攻城战鼓令生效期间，所有防御塔开火间隔按倍率缩短。
    const orderHaste = this.isSiegeMode() && this.towerOrderHasteT > 0 ? TOWER_ORDER_HASTE_MULT : 1;
    for (const tower of this.defTowers) {
      if (!tower.alive) continue;
      const kindDef = getTowerKind(tower.kind);
      if (!kindDef) continue;
      if (tower.level > maxLevel) tower.level = maxLevel;
      tower.cd = Math.max(0, tower.cd - dt);
      // 塔位特殊加成（高地射程 / 超载伤害）随塔所在建塔点一并计入射击档案。
      const profile = towerShotProfile(kindDef, tr, tower.level, power, this.towerSpotBonusAt(tower.spot));
      const range = profile.range * rangePct;
      // 组装候选目标：路径怪按 laneProgress 取“最前”，飞行怪按距核心的接近程度折算进度。
      const candidates: TowerTargetCandidate[] = [];
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        let progress = enemy.laneProgress ?? 0;
        if (enemy.type === 'flyer' && core && this.towerTrackData) {
          progress = this.towerTrackData.total - dist(enemy.x, enemy.y, core.x, core.y);
        }
        candidates.push({ id: enemy.id, x: enemy.x, y: enemy.y, r: enemy.r, alive: true, progress, hp: enemy.hp, maxHp: enemy.maxHp });
      }
      // 双王同场（含攻城终局双王）：主王与伙伴都作为可选首领目标，使用稳定 uid（-2/-3）区分。
      const activeBosses = this.activeBosses();
      for (const b of activeBosses) {
        candidates.push({
          id: b.uid,
          x: b.x,
          y: b.y,
          r: b.r,
          alive: true,
          progress: b.atCore ? (this.towerTrackData?.total ?? 10000) + 10 : b.laneProgress ?? 0,
          hp: b.hp,
          maxHp: b.maxHp,
          boss: true,
        });
      }
      const targetId = selectTowerTarget(tower.targetMode, { x: tower.x, y: tower.y, range }, candidates, core ?? undefined);
      if (targetId === null) {
        tower.glow.alpha = 0.18 + 0.06 * Math.sin(this.runTime * 2.2 + tower.spot);
        continue;
      }
      const targetBoss = activeBosses.find((b) => b.uid === targetId) ?? null;
      const isBossTarget = targetBoss !== null;
      const targetEnemy = isBossTarget ? null : this.enemies.find((enemy) => enemy.id === targetId && enemy.alive) ?? null;
      if (!targetEnemy && !targetBoss) continue;
      const tx = targetBoss ? targetBoss.x : targetEnemy!.x;
      const ty = targetBoss ? targetBoss.y : targetEnemy!.y;
      tower.angle = Math.atan2(ty - tower.y, tx - tower.x);
      tower.head.rotation = tower.angle;
      tower.glow.alpha = tower.cd <= 0.25 ? 0.72 : 0.34;
      if (tower.cd > 0) continue;
      tower.cd = isBossTarget ? profile.interval / (hasteOnBoss * orderHaste) : profile.interval / orderHaste;
      const damage = profile.damage * damageBonus;
      const hitPrimary = (amount: number): void => {
        if (targetBoss) this.damageBossByTower(targetBoss, amount);
        else if (targetEnemy) this.damageLaneEnemy(targetEnemy, amount);
      };
      // 六塔种效果：箭/速射单体、重炮溅射、冰霜减速、毒雾叠毒、雷电连锁。
      if (kindDef.id === 'cannon') {
        // 破甲弹：重炮对带护盾或护甲的目标增伤，主目标与溅射分别按各自是否带护甲结算。
        const mortarMult = 1 + Math.max(0, rb.mortarArmorBonusPct ?? 0);
        const vsArmor = (enemy: Enemy): number => ((enemy.shield ?? 0) > 0 || (enemy.armor ?? 0) > 0 ? mortarMult : 1);
        hitPrimary(damage * (targetEnemy ? vsArmor(targetEnemy) : 1));
        const splashRadius = profile.splashRadius ?? 90;
        const splashAmount = Math.max(1, Math.round(profile.damage * 0.55 * damageBonus));
        for (const other of this.enemies) {
          if (!other.alive || other === targetEnemy) continue;
          if (dist(other.x, other.y, tx, ty) <= splashRadius) this.damageLaneEnemy(other, Math.round(splashAmount * vsArmor(other)));
        }
        // 溅射对范围内另一位首领同样结算（排除主目标自身，避免重复伤害）。
        for (const b of activeBosses) {
          if (b === targetBoss) continue;
          if (dist(b.x, b.y, tx, ty) <= splashRadius + b.r) this.damageBossByTower(b, splashAmount);
        }
        this.spawnRingFx(tx, ty, kindDef.color, 10, splashRadius, 5, 0.28);
      } else if (kindDef.id === 'frost') {
        hitPrimary(damage);
        if (targetEnemy && targetEnemy.alive) {
          const slowPct = Math.min(0.8, (profile.slowPct ?? 0.4) + Math.max(0, rb.frostSlowPct ?? 0));
          const slowDuration = (profile.slowDuration ?? 1.6) * (1 + Math.max(0, rb.frostSlowDurationPct ?? 0));
          if (targetEnemy.slowT <= 0 || slowPct >= (targetEnemy.laneSlowPct ?? 0)) targetEnemy.laneSlowPct = slowPct;
          targetEnemy.slowT = Math.max(targetEnemy.slowT, slowDuration);
        }
        this.spawnRingFx(tx, ty, kindDef.color, 8, 52, 3, 0.22);
      } else if (kindDef.id === 'poison') {
        hitPrimary(damage);
        if (targetEnemy && targetEnemy.alive && profile.poisonDpsPerStack !== undefined) {
          const maxStacks = Math.max(1, Math.round(profile.poisonMaxStacks ?? 3));
          targetEnemy.poisonStacks = Math.min(maxStacks, (targetEnemy.poisonStacks ?? 0) + 1);
          targetEnemy.poisonT = profile.poisonDuration ?? 3;
          targetEnemy.poisonDps = profile.poisonDpsPerStack * (1 + Math.max(0, rb.poisonTowerDamagePct ?? 0)) * commanderMul;
        }
        this.spawnRingFx(tx, ty, kindDef.color, 6, 44, 3, 0.2);
      } else if (kindDef.id === 'thunder') {
        hitPrimary(damage);
        const chainTotal = Math.max(1, (profile.chainTargets ?? 1) + chainBonus);
        const falloff = profile.chainFalloff ?? 0.75;
        let fromX = tx;
        let fromY = ty;
        let chainDamage = damage;
        const hitIds = new Set<number>([targetId]);
        for (let jump = 1; jump < chainTotal; jump += 1) {
          chainDamage *= falloff;
          let nextEnemy: Enemy | null = null;
          let nextBoss: BossState | null = null;
          let bestDist = 170;
          for (const other of this.enemies) {
            if (!other.alive || hitIds.has(other.id)) continue;
            const d = dist(other.x, other.y, fromX, fromY);
            if (d <= bestDist) {
              bestDist = d;
              nextEnemy = other;
            }
          }
          // 连锁可在主王与伙伴之间继续跳跃，命中记录使用各自稳定 uid。
          for (const b of activeBosses) {
            if (hitIds.has(b.uid)) continue;
            const d = dist(b.x, b.y, fromX, fromY) - b.r;
            if (d <= bestDist) {
              bestDist = d;
              nextBoss = b;
              nextEnemy = null;
            }
          }
          if (!nextEnemy && !nextBoss) break;
          const nx = nextBoss ? nextBoss.x : nextEnemy!.x;
          const ny = nextBoss ? nextBoss.y : nextEnemy!.y;
          this.spawnBeamFx(fromX, fromY, nx, ny, kindDef.color, 3, 0.16);
          if (nextBoss) {
            hitIds.add(nextBoss.uid);
            this.damageBossByTower(nextBoss, chainDamage);
          } else if (nextEnemy) {
            hitIds.add(nextEnemy.id);
            this.damageLaneEnemy(nextEnemy, chainDamage);
          }
          fromX = nx;
          fromY = ny;
        }
      } else {
        hitPrimary(damage);
      }
      const beamWidth = kindDef.id === 'cannon' ? 5 : kindDef.id === 'rapid' ? 2 : 3;
      this.spawnBeamFx(tower.x + Math.cos(tower.angle) * 20, tower.y + Math.sin(tower.angle) * 20, tx, ty, kindDef.color, beamWidth, 0.15);
      this.emitSparks(tx, ty, 3, kindDef.color, 170);
    }
  }

  // 对路径怪结算防御塔伤害：普通伤害先扣护盾，ignoreShield（毒伤）直扣生命；死亡走 dieEnemy 结算赏金与经验。
  private damageLaneEnemy(enemy: Enemy, amount: number, options: { ignoreShield?: boolean; silent?: boolean } = {}): void {
    if (!enemy.alive || amount <= 0) return;
    // 再生词缀：防御塔伤害同样重置回复中断计时，与主角命中口径一致。
    if (this.enemyHasAffix(enemy, 'regen')) enemy.regenHitT = Math.max(0, this.config.rules.eliteCarnival.regenInterruptSec);
    let remain = amount;
    if (!options.ignoreShield && enemy.shield > 0) {
      const absorbed = Math.min(enemy.shield, remain);
      enemy.shield -= absorbed;
      remain -= absorbed;
      if (enemy.shield <= 0) {
        enemy.shield = 0;
        this.spawnRingFx(enemy.x, enemy.y, 0x9be37a, 8, 56, 4, 0.24);
        this.emitSparks(enemy.x, enemy.y, 8, 0x9be37a, 220);
      }
      if (remain <= 0.0001) {
        enemy.hitFlash = Math.max(enemy.hitFlash, 0.08);
        return;
      }
    }
    enemy.hp -= remain;
    enemy.hitFlash = Math.max(enemy.hitFlash, 0.1);
    if (!options.silent) {
      this.spawnDamageNumber(enemy.x + randomRange(-8, 8), enemy.y - enemy.r - 14 + randomRange(-6, 6), Math.max(1, Math.round(remain)), false, enemy.id);
    }
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      this.dieEnemy(enemy);
    }
  }

  // 对首领结算防御塔伤害：不走主角吸血与弑王增伤，生命归零时调用 killBoss 进入首领陨落流程。
  private damageBossByTower(boss: BossState, amount: number): void {
    // 主王与双王伙伴都可承受防御塔伤害，避免伙伴对塔免疫。
    if ((this.boss !== boss && this.twinPartner !== boss) || boss.hp <= 0 || amount <= 0) return;
    // 首领护盾词缀与再生中断：防御塔伤害同样先经过护盾吸收。
    if (boss.affixes?.includes('regen')) boss.regenHitT = Math.max(0, this.config.rules.eliteCarnival.regenInterruptSec);
    amount = this.applyBossShield(boss, amount);
    if (amount <= 0) {
      boss.hitFlash = 0.1;
      return;
    }
    boss.hp -= amount;
    boss.hitFlash = 0.14;
    this.spawnDamageNumber(boss.x + randomRange(-boss.r * 0.4, boss.r * 0.4), boss.y - boss.r * 0.4, Math.max(1, Math.round(amount)), false, boss.uid);
    if (boss.hp <= 0) {
      boss.hp = 0;
      this.killBoss(boss);
    }
  }

  // 对防御塔造成伤害（攻城强化：首领轰击与爆破工自爆），生命归零时触发防御塔被毁。
  private damageDefenseTower(tower: DefenseTower, amount: number): void {
    if (!tower.alive || amount <= 0) return;
    tower.hp = Math.max(0, tower.hp - Math.max(0, Math.round(amount)));
    this.addFloatText(tower.x + randomRange(-6, 6), tower.y - 46, `-${Math.round(amount)}`, 'player');
    this.redrawTowerBar(tower);
    if (tower.hp <= 0) this.destroyDefenseTower(tower);
  }

  // 防御塔被毁：标记为可重建、隐藏炮头并推送重建提示。
  private destroyDefenseTower(tower: DefenseTower): void {
    if (!tower.alive) return;
    tower.alive = false;
    tower.hp = 0;
    tower.head.visible = false;
    tower.body.alpha = 0.3;
    tower.glow.alpha = 0;
    tower.view.alpha = 0.55;
    this.redrawTowerBar(tower);
    const kindDef = getTowerKind(tower.kind);
    const cost = kindDef ? this.rebuildCostFor(kindDef, this.towerSpotBonusAt(tower.spot)) : 0;
    this.spawnRingFx(tower.x, tower.y, COLORS.crimson, 16, 110, 6, 0.4);
    this.emitBurst(tower.x, tower.y, 22, COLORS.crimson, { speedMin: 60, speedMax: 280, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.35, lifeMax: 0.7 });
    this.audio.play('explode');
    this.addShake(10, 0.25);
    this.addFloatText(tower.x, tower.y - 48, '防御塔被毁', 'info');
    this.ui.pushFeed(`防御塔被毁 · ${kindDef?.name ?? tower.kind}（${cost} 金可重建）`, COLORS.crimson);
    if (this.towerSelectedTower === tower.spot) {
      this.towerSelectedTower = -1;
      this.towerSelectedSpot = tower.spot;
    }
    this.redrawTowerBoard();
  }

  // 路径怪抵达核心：扣除等同攻击力的核心生命（受核心减伤恩赐影响），怪物消失且不结算击杀奖励。
  private leakToCore(enemy: Enemy): void {
    if (!enemy.alive) return;
    const px = enemy.x;
    const py = enemy.y;
    enemy.alive = false;
    if (enemy.vis.view.parent) {
      enemy.vis.view.parent.removeChild(enemy.vis.view);
      enemy.vis.view.destroy({ children: true });
    }
    this.spawnRingFx(px, py, COLORS.crimson, 8, 54, 4, 0.28);
    this.emitSparks(px, py, 6, COLORS.crimson, 200);
    this.removeHazardsBySource(enemy.id);
    // 核心受伤系数：规则值为负表示减免（如 城防要塞 -10%/层），最终倍率夹取在 0.1–2 之间。
    const coreTaken = clamp(1 + (this.ruleBonus.coreDamageTakenPct ?? 0), 0.1, 2);
    this.damageCore(enemy.damage * coreTaken);
  }

  // 爆破工引信燃尽：对最近的存活防御塔造成其最大生命 sapperTowerDamagePct 比例的伤害，自身同归于尽。
  private sapperExplode(enemy: Enemy): void {
    const siege = this.config.rules.siege;
    // 与引信触发距离保持同一半径（中心距 70 + 塔身 26），否则正常帧率下爆破工停步自爆时永远差一点炸不到塔。
    const tower = this.findAliveTowerNear(enemy.x, enemy.y, SAPPER_TRIGGER_RADIUS + DEFENSE_TOWER_BODY_RADIUS);
    this.spawnRingFx(enemy.x, enemy.y, 0xff8a3d, 14, 118, 6, 0.36);
    this.emitBurst(enemy.x, enemy.y, 22, 0xff8a3d, { speedMin: 80, speedMax: 320, sizeMin: 0.2, sizeMax: 0.55, lifeMin: 0.3, lifeMax: 0.65 });
    this.audio.play('explode');
    this.addShake(8, 0.2);
    if (tower) this.damageDefenseTower(tower, sapperExplodeDamage(tower.maxHp, siege));
    enemy.alive = false;
    if (enemy.vis.view.parent) {
      enemy.vis.view.parent.removeChild(enemy.vis.view);
      enemy.vis.view.destroy({ children: true });
    }
  }

  // 塔防路径怪更新：沿轨道推进（支持减速、毒伤、飞行怪直飞核心、攻城爆破工引信），到终点则撞击核心。
  private updateLaneEnemy(enemy: Enemy, dt: number): void {
    const track = this.towerTrackData;
    if (!track) return;
    enemy.bob += dt;
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.attackCd = Math.max(0, enemy.attackCd - dt * this.enemyAttackSpeedFactor());
    enemy.slowT = Math.max(0, enemy.slowT - dt);
    // 减速结束后清掉本次减速幅度，避免残留的冰霜塔减速值影响后续主角霜冻减速。
    if (enemy.slowT <= 0) enemy.laneSlowPct = undefined;
    const decay = Math.exp(-9 * dt);
    enemy.knockX *= decay;
    enemy.knockY *= decay;
    if (enemy.state === 'spawn') {
      enemy.stateT += dt;
      if (enemy.stateT >= enemy.stateDur) {
        enemy.state = 'chase';
        enemy.stateT = 0;
      }
    }
    // 毒雾塔持续毒伤：无视护盾，叠层到期后清零。
    if ((enemy.poisonStacks ?? 0) > 0 && (enemy.poisonT ?? 0) > 0) {
      enemy.poisonT = Math.max(0, (enemy.poisonT ?? 0) - dt);
      const dps = (enemy.poisonDps ?? 0) * (enemy.poisonStacks ?? 0);
      if (dps > 0) this.damageLaneEnemy(enemy, dps * dt, { ignoreShield: true, silent: true });
      if (!enemy.alive) return;
      if ((enemy.poisonT ?? 0) <= 0) {
        enemy.poisonStacks = 0;
        enemy.poisonDps = 0;
      }
    }
    const slowFactor = 1 - clamp(enemy.slowT > 0 ? enemy.laneSlowPct ?? 0.4 : 0, 0, 0.8);
    const speed = enemy.speed * slowFactor;
    // 飞行怪：无视路径，从当前位置直线飞向核心。
    if (enemy.type === 'flyer') {
      const core = this.core;
      if (core && core.alive) {
        const dx = core.x - enemy.x;
        const dy = core.y - enemy.y;
        const d = Math.hypot(dx, dy) || 1;
        enemy.face = dx >= 0 ? 1 : -1;
        if (d <= core.r + enemy.r + 4) {
          this.leakToCore(enemy);
          return;
        }
        enemy.x += (dx / d) * speed * dt;
        enemy.y += (dy / d) * speed * dt;
      }
      this.updateEnemyVisual(enemy, dt);
      return;
    }
    // 攻城强化：爆破工靠近存活防御塔后停下点燃引信，引信结束自爆。
    if (enemy.type === 'sapper' && this.isSiegeMode()) {
      if ((enemy.laneFuseT ?? 0) > 0) {
        enemy.laneFuseT = Math.max(0, (enemy.laneFuseT ?? 0) - dt);
        enemy.hitFlash = Math.max(enemy.hitFlash, 0.08);
        if (enemy.laneFuseT <= 0) {
          this.sapperExplode(enemy);
          return;
        }
        this.updateEnemyVisual(enemy, dt);
        return;
      }
      // 触发距离按“到塔身边缘”计算：建塔点到路径中心线的净空 ≥ 80，直接以中心距判定永远够不到 70。
      const nearTower = this.findAliveTowerNear(enemy.x, enemy.y, SAPPER_TRIGGER_RADIUS + DEFENSE_TOWER_BODY_RADIUS);
      if (nearTower) {
        enemy.laneFuseT = SAPPER_FUSE_SECONDS;
        this.addFloatText(enemy.x, enemy.y - enemy.r - 16, '引爆！', 'info');
        this.updateEnemyVisual(enemy, dt);
        return;
      }
    }
    // 沿路径推进：步进量直接累加到 laneProgress，位置严格落在折线上（加横向错位），不会超调。
    enemy.laneProgress = advanceTrack(track, enemy.laneProgress ?? 0, speed * dt);
    const pos = trackPosition(track, enemy.laneProgress, enemy.laneLateral ?? 0);
    enemy.x = pos.x;
    enemy.y = pos.y;
    enemy.face = Math.cos(pos.angle) >= 0 ? 1 : -1;
    if (enemy.laneProgress >= track.total - 0.01) {
      this.leakToCore(enemy);
      return;
    }
    this.updateEnemyVisual(enemy, dt);
  }

  // 塔防模式首领更新：沿路径推进（攻城强化下停步轰击范围内防御塔）、阶段切换不释放玩家向招式，到核心后持续轰击核心。
  private updateLaneBoss(boss: BossState, dt: number): void {
    const track = this.towerTrackData;
    if (!track) return;
    // 塔防首领不经过 updateBoss 的通用阶段动作计时，这里推进转场动作并在结束后复位，避免动作与手臂动画长期停在 phase。
    if (boss.action === 'phase') {
      boss.actT += dt;
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
      }
    }
    // 每帧入口按当前 laneProgress 与横向错位同步路径坐标，保证停步/抵达核心与索敌使用同一路径位置。
    const synced = trackPosition(track, boss.laneProgress ?? 0, boss.laneLateral ?? 0);
    boss.x = synced.x;
    boss.y = synced.y;
    boss.bob += dt;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    const ratio = boss.hp / Math.max(1, boss.maxHp);
    // 旧六王阶段切换：塔防模式下只保留阶段播报与阶段数，不释放陨火/新星等玩家向招式（与 updateBoss 同样覆盖两段阈值）。
    const legacy =
      boss.kind === 'golem' || boss.kind === 'warden' || boss.kind === 'arbiter' || boss.kind === 'overlord' || boss.kind === 'mirage' || boss.kind === 'matriarch';
    if (legacy && boss.action !== 'phase' && boss.phase === 1 && ratio <= 0.5) {
      const title =
        boss.kind === 'golem' ? '熔核暴走' : boss.kind === 'warden' ? '霜狱解封' : boss.kind === 'arbiter' ? '机关全开' : boss.kind === 'overlord' ? '深渊觉醒' : boss.kind === 'mirage' ? '镜影分身' : '主母震怒';
      const sub =
        boss.kind === 'golem'
          ? '巨像胸腔中的熔核彻底解放'
          : boss.kind === 'warden'
            ? '冰晶甲胄碎裂，寒潮倾泻而出'
            : boss.kind === 'arbiter'
              ? '圣所的每一道机关同时苏醒'
              : boss.kind === 'overlord'
                ? '沉睡的深渊睁开巨眼'
                : boss.kind === 'mirage'
                  ? '镜面碎裂，幻影从四面八方涌来'
                  : '虚空的潮汐开始翻涌';
      this.beginBossPhase(boss, 2, title, sub);
    } else if (legacy && boss.action !== 'phase' && boss.phase === 2 && ratio <= 0.25) {
      const title = boss.kind === 'golem' ? '熔核超载' : boss.kind === 'warden' ? '绝对零度' : boss.kind === 'arbiter' ? '圣所裁决' : boss.kind === 'overlord' ? '烬灭降临' : boss.kind === 'mirage' ? '千面崩解' : '虚空崩解';
      const sub =
        boss.kind === 'golem'
          ? '大地在烈焰中哀鸣，小心连续冲锋'
          : boss.kind === 'warden'
            ? '永冻领域降临，小心连续冲锋'
            : boss.kind === 'arbiter'
              ? '万箭齐发，裁决无处可逃'
              : boss.kind === 'overlord'
                ? '一切归于深渊，弹幕将更加密集'
                : boss.kind === 'mirage'
                  ? '千万张面孔同时露出杀意'
                  : '她不再保留，弹幕将更加密集';
      this.beginBossPhase(boss, 3, title, sub);
    }
    const bossDef = this.config.bosses[boss.kind];
    let laneSpeedMul = 1;
    let laneHasteMul = 1;
    if (!legacy && bossDef.phases && bossDef.phases.length > 0) {
      const evaluation = evaluateBossPhases(ratio, bossDef.phases);
      laneSpeedMul = evaluation.speedMul;
      laneHasteMul = evaluation.hasteMul;
      // 与通用首领阶段逻辑一致：转场动作期间不重复触发，且单帧最多推进一阶。
      const targetPhase = Math.min(1 + evaluation.triggered, boss.phase + 1);
      if (boss.action !== 'phase' && targetPhase > boss.phase) {
        this.beginBossPhase(boss, targetPhase, evaluation.label || '阶段转换', `${boss.name} 进入第 ${targetPhase} 阶段`);
      }
    }
    // 抵达核心：原地每 2.2 秒轰击核心一次，直到被击败。
    if (boss.atCore) {
      boss.coreAttackCd = Math.max(0, (boss.coreAttackCd ?? 0) - dt * laneHasteMul);
      if ((boss.coreAttackCd ?? 0) <= 0) {
        boss.coreAttackCd = BOSS_SIEGE_INTERVAL / laneHasteMul;
        const dmgScale = Math.max(0.2, this.config.scaling.bossDamageMult) * (1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave);
        this.flashScreen(0.1, boss.accent, true);
        this.emitSparks(boss.x, boss.y, 10, boss.accent, 260);
        this.addShake(6, 0.18);
        const coreTaken = clamp(1 + (this.ruleBonus.coreDamageTakenPct ?? 0), 0.1, 2);
        this.damageCore(Math.round(90 * dmgScale * coreTaken));
      }
      this.updateBossVisual(boss, dt);
      return;
    }
    const siege = this.config.rules.siege;
    // 阶段额外招式「锤震」：进入阶段后周期性震击周围防御塔，即使关闭首领单点攻城也会生效。
    if (bossPhaseExtraMoves(ratio, bossDef.phases).includes('splashHammer')) {
      boss.phaseMoveCd = Math.max(0, (boss.phaseMoveCd ?? 1.2) - dt);
      if (boss.phaseMoveCd <= 0) {
        boss.phaseMoveCd = 3.2;
        const radius = 210;
        this.spawnRingFx(boss.x, boss.y, boss.accent, 18, radius, 7, 0.45);
        this.addShake(7, 0.2);
        const splash = Math.max(1, Math.round(bossSiegeDamage(siege) * 0.5));
        for (const tower of [...this.defTowers]) {
          if (!tower.alive) continue;
          if (dist(boss.x, boss.y, tower.x, tower.y) > radius + DEFENSE_TOWER_BODY_RADIUS) continue;
          this.damageDefenseTower(tower, splash);
        }
        this.updateBossVisual(boss, dt);
        if (boss.atCore) return;
      }
    }
    // 攻城强化：范围内有存活防御塔时停步，每 2.2 秒轰击一次。
    if (this.isSiegeMode() && siege.bossAttacksTower) {
      let target: DefenseTower | null = null;
      const pinned = (boss.siegeTower ?? -1) >= 0 ? this.defTowers.find((item) => item.spot === boss.siegeTower && item.alive) : undefined;
      if (pinned && dist(boss.x, boss.y, pinned.x, pinned.y) <= siege.bossTriggerRadius + 40) target = pinned ?? null;
      if (!target) target = this.findAliveTowerNear(boss.x, boss.y, siege.bossTriggerRadius);
      if (target) {
        boss.siegeTower = target.spot;
        boss.siegeCd = Math.max(0, (boss.siegeCd ?? 0) - dt * laneHasteMul);
        if ((boss.siegeCd ?? 0) <= 0) {
          boss.siegeCd = BOSS_SIEGE_INTERVAL / laneHasteMul;
          this.spawnBeamFx(boss.x, boss.y - 10, target.x, target.y, boss.accent, 6, 0.22);
          this.spawnRingFx(target.x, target.y, boss.accent, 10, 64, 5, 0.3);
          this.addShake(6, 0.18);
          this.damageDefenseTower(target, bossSiegeDamage(siege));
        }
        this.updateBossVisual(boss, dt);
        return;
      }
      boss.siegeTower = -1;
    }
    // 沿路径推进：基础移速 46 像素/秒，阶段移速倍率叠加生效。
    boss.laneProgress = advanceTrack(track, boss.laneProgress ?? 0, 46 * laneSpeedMul * dt);
    const pos = trackPosition(track, boss.laneProgress, boss.laneLateral ?? 0);
    boss.x = pos.x;
    boss.y = pos.y;
    boss.face = Math.cos(pos.angle) >= 0 ? 1 : -1;
    if (boss.laneProgress >= track.total - 0.01) {
      boss.atCore = true;
      boss.coreAttackCd = 0.6 / laneHasteMul;
      this.ui.showAnnounce('核心遭到攻击', `${boss.name} 已抵达核心`, COLORS.crimson, 1.3, false);
    }
    this.updateBossVisual(boss, dt);
  }

  // 推进守护核心玩法中的自动防御塔：索敌、按塔种开火、溅射与减速。
  private updateTowers(dt: number): void {
    if (this.isTowerMode()) {
      // 塔防指挥官号令：冷却与战鼓/加固增益计时随玩法时钟推进。
      this.towerOrderQCd = Math.max(0, this.towerOrderQCd - dt);
      this.towerOrderECd = Math.max(0, this.towerOrderECd - dt);
      this.towerOrderHasteT = Math.max(0, this.towerOrderHasteT - dt);
      this.towerOrderGuardT = Math.max(0, this.towerOrderGuardT - dt);
      this.updateDefenseTowers(dt);
      return;
    }
    if (!this.towers.length) return;
    const rules = this.config.rules;
    const baseDamage = rules.towerDamage * (1 + (this.wave - 1) * 0.12);
    for (const tower of this.towers) {
      tower.cd = Math.max(0, tower.cd - dt);
      let targetEnemy: Enemy | null = null;
      let targetBoss: BossState | null = null;
      let targetX = 0;
      let targetY = 0;
      let best = tower.range;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        const d = dist(tower.x, tower.y, enemy.x, enemy.y) - enemy.r;
        if (d <= best) {
          best = d;
          targetEnemy = enemy;
          targetBoss = null;
          targetX = enemy.x;
          targetY = enemy.y;
        }
      }
      if (this.boss) {
        const d = dist(tower.x, tower.y, this.boss.x, this.boss.y) - this.boss.r;
        if (d <= best) {
          best = d;
          targetBoss = this.boss;
          targetEnemy = null;
          targetX = this.boss.x;
          targetY = this.boss.y;
        }
      }
      if (targetEnemy || targetBoss) {
        tower.angle = Math.atan2(targetY - tower.y, targetX - tower.x);
        if (tower.cd <= 0) {
          let interval = rules.towerInterval;
          let damage = baseDamage;
          let beamColor: number;
          let beamWidth: number;
          if (tower.kind === 'rapid') {
            interval *= 0.55;
            damage *= 0.6;
            beamColor = COLORS.teal;
            beamWidth = 2;
          } else if (tower.kind === 'cannon') {
            interval *= 1.9;
            damage *= 2;
            beamColor = COLORS.emberBright;
            beamWidth = 5.5;
          } else if (tower.kind === 'frost') {
            interval *= 1.05;
            damage *= 0.85;
            beamColor = COLORS.ice;
            beamWidth = 3.2;
          } else {
            beamColor = COLORS.gold;
            beamWidth = 3;
          }
          tower.cd = interval;
          // 塔芯恩赐：按比例放大防御塔最终伤害。
          const amount = Math.round(damage * (1 + this.stats.towerPower));
          if (tower.kind === 'cannon') {
            const splashTargets = this.enemies.filter((other) => other.alive && other !== targetEnemy && dist(other.x, other.y, targetX, targetY) <= 96);
            if (targetEnemy) this.hitEnemy(targetEnemy, { amount, crit: false });
            else if (targetBoss) this.hitBoss(targetBoss, { amount, crit: false });
            const splashAmount = Math.max(1, Math.round(amount * 0.55));
            for (const other of splashTargets) {
              if (other.alive) this.hitEnemy(other, { amount: splashAmount, crit: false }, { knockback: 130 });
            }
            if (targetEnemy && this.boss && !targetBoss && dist(this.boss.x, this.boss.y, targetX, targetY) <= 96 + this.boss.r) {
              this.hitBoss(this.boss, { amount: splashAmount, crit: false });
            }
            this.spawnRingFx(targetX, targetY, COLORS.ember, 12, 98, 5, 0.3);
          } else if (tower.kind === 'frost') {
            if (targetEnemy) {
              if (targetEnemy.slowT <= 0) this.addFloatText(targetEnemy.x, targetEnemy.y - targetEnemy.r - 16, '减速', 'info');
              targetEnemy.slowT = 2.6;
              this.hitEnemy(targetEnemy, { amount, crit: false }, { knockback: 60 });
            } else if (targetBoss) {
              this.hitBoss(targetBoss, { amount, crit: false });
            }
            this.spawnRingFx(targetX, targetY, COLORS.ice, 8, 56, 3, 0.24);
          } else if (targetEnemy) {
            this.hitEnemy(targetEnemy, { amount, crit: false });
          } else if (targetBoss) {
            this.hitBoss(targetBoss, { amount, crit: false });
          }
          this.spawnBeamFx(
            tower.x + Math.cos(tower.angle) * 20,
            tower.y + Math.sin(tower.angle) * 20,
            targetX,
            targetY,
            beamColor,
            beamWidth,
            0.16,
          );
          this.emitSparks(targetX, targetY, 3, beamColor, 180);
        }
      }
      tower.head.rotation = tower.angle;
      tower.glow.alpha = tower.cd <= 0.24 ? 0.78 : 0.34;
    }
  }

  // 按生存进度抽取当前可出现的怪物类型，后期逐步加入重甲与祭司。
  private pickSurvivalEnemy(progress: number): EnemyType {
    const pool: Array<{ type: EnemyType; weight: number; from: number }> = [
      { type: 'crawler', weight: 4, from: 0 },
      { type: 'archer', weight: 3.2, from: 0 },
      { type: 'bomber', weight: 2, from: 0.12 },
      { type: 'assassin', weight: 2, from: 0.28 },
      { type: 'brute', weight: 1.2, from: 0.42 },
      { type: 'shaman', weight: 1.5, from: 0.36 },
    ];
    const available = pool.filter((item) => progress >= item.from);
    const total = available.reduce((sum, item) => sum + item.weight, 0);
    let roll = this.rng.range(0, total);
    for (const item of available) {
      roll -= item.weight;
      if (roll <= 0) return item.type;
    }
    return 'crawler';
  }

  // 非波次清场玩法（生存/悬赏/护送/占点）的阶段推进：波次编号变化时同步清零咒痕，避免咒痕跨阶段永久累积。
  private advanceModeWave(nextWave: number): void {
    const clamped = Math.max(1, Math.round(nextWave));
    if (clamped !== this.wave) this.curseMarks = 0;
    this.wave = clamped;
  }

  // 限时生存玩法：推进倒计时、持续刷怪、定时空投补给、精英潮与交替弹幕压制。
  private updateSurvival(dt: number): void {
    if (this.isSurvivalTimelineActive()) {
      this.updateSurvivalTimeline(dt);
      return;
    }
    const rules = this.config.rules;
    const total = Math.max(1, rules.survivalSeconds);
    this.survivalElapsed += dt;
    this.survivalLeft = Math.max(0, this.survivalLeft - dt);
    const progress = clamp(1 - this.survivalLeft / total, 0, 1);
    this.advanceModeWave(Math.min(30, 1 + Math.floor(this.survivalElapsed / Math.max(6, total / 8))));
    if (this.survivalLeft <= 0) {
      this.waveActive = false;
      this.endRun(true);
      return;
    }
    if (rules.survivalEliteSurgeEnabled && !this.survivalEliteSurge && progress >= rules.survivalEliteAtPct) {
      this.triggerEliteSurge();
    }
    if (rules.survivalSupplyEnabled) {
      const interval = Math.max(1, rules.survivalSupplyInterval);
      while (this.survivalElapsed >= this.survivalMilestone && this.survivalMilestone < total) {
        this.triggerSurvivalSupply(this.survivalMilestone);
        this.survivalMilestone += interval;
      }
    }
    this.survivalSpawnT -= dt;
    if (this.survivalSpawnT <= 0) {
      this.survivalSpawnT = Math.max(0.28, rules.survivalInterval * (1 - progress * 0.32));
      const batch = Math.max(1, Math.round(rules.survivalBatch + progress * 2));
      const cap = clamp(Math.round(rules.survivalEnemyCap), 10, 80);
      for (let index = 0; index < batch && this.remainingInWave() < cap; index += 1) {
        this.survivalSpawnTick += 1;
        const type = this.pickSurvivalEnemy(progress);
        const elite = this.rng.chance(0.04 + progress * 0.16) || (progress > 0.3 && this.survivalSpawnTick % 12 === 0);
        this.openPortal(type, elite);
      }
    }
    this.survivalPulseT -= dt;
    if (this.survivalPulseT <= 0) {
      this.survivalPulseT = Math.max(2.6, 5.2 - progress * 2.2);
      if (rules.survivalBarrageEnabled) {
        this.survivalBarrageAlt = !this.survivalBarrageAlt;
        if (this.survivalBarrageAlt) this.fireSurvivalBarrage(progress);
        else this.fireSurvivalFan(progress);
      }
    }
    this.updatePortals(dt);
  }

  // 生存定时补给：按配置比例回复生命，并空投血包与金币补给。
  private triggerSurvivalSupply(seconds: number): void {
    const rules = this.config.rules;
    // 补给专家：旧版生存补给回复同样按 supplyHealPct 放大。
    const heal = Math.round(this.stats.maxHp * clamp(rules.survivalSupplyHealPct, 0, 0.5) * (1 + Math.max(0, this.ruleBonus.supplyHealPct ?? 0)));
    let supplyHealed = 0;
    if (heal > 0) {
      supplyHealed = this.healPlayerHp(heal);
      this.addFloatText(this.player.x, this.player.y - 46, `+${supplyHealed}`, 'heal');
    }
    const healthValue = Math.max(1, Math.round(this.stats.maxHp * 0.12));
    const packs = clamp(Math.round(rules.survivalSupplyPacks), 1, 8);
    for (let index = 0; index < packs; index += 1) {
      const x = clamp(this.player.x + this.rng.range(-180, 180), FIELD.left + 80, FIELD.right - 80);
      const y = clamp(this.player.y + this.rng.range(-140, 140), FIELD.top + 70, FIELD.bottom - 70);
      this.spawnHealthPickup(x, y, healthValue);
      this.spawnRingFx(x, y, COLORS.teal, 10, 66, 3, 0.45);
    }
    for (let index = 0; index < packs + 2; index += 1) {
      const x = clamp(this.player.x + this.rng.range(-220, 220), FIELD.left + 80, FIELD.right - 80);
      const y = clamp(this.player.y + this.rng.range(-170, 170), FIELD.top + 70, FIELD.bottom - 70);
      this.spawnGoldPickup(x, y, Math.max(2, Math.round((6 + seconds * 0.3) * this.config.loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult())));
    }
    this.ui.showAnnounce(
      `生存 ${seconds} 秒 · 补给抵达`,
      heal > 0 ? `余烬回复 ${supplyHealed} 生命 · 空投补给已投放` : '空投补给已投放',
      COLORS.teal,
      1.8,
      false,
    );
    this.audio.play('heal');
  }

  // 生存精英潮：在进度达到配置阈值时额外派遣两名强化精英入场。
  private triggerEliteSurge(): void {
    this.survivalEliteSurge = true;
    this.openPortal('assassin', true);
    this.openPortal('brute', true);
    this.ui.pushFeed('精英潮来袭 · 两名强化精英正在入场', COLORS.gold);
    this.ui.showAnnounce('精英潮来袭', '生存进度已达标 · 两名强化精英正在入场', COLORS.emberBright, 1.8, true);
    this.audio.play('heal');
  }

  // 从场地四边随机挑选一个弹幕发射点。
  private pickEdgePoint(): { x: number; y: number } {
    const edge = this.rng.int(0, 3);
    if (edge === 0) return { x: this.rng.range(FIELD.left + 70, FIELD.right - 70), y: FIELD.top + 70 };
    if (edge === 1) return { x: this.rng.range(FIELD.left + 70, FIELD.right - 70), y: FIELD.bottom - 70 };
    if (edge === 2) return { x: FIELD.left + 70, y: this.rng.range(FIELD.top + 70, FIELD.bottom - 70) };
    return { x: FIELD.right - 70, y: this.rng.range(FIELD.top + 70, FIELD.bottom - 70) };
  }

  // 从场地边缘释放一圈向四周扩散的弹幕，增加限时生存的走位压力；弹幕专家降低弹幕承伤。
  private fireSurvivalBarrage(progress: number): void {
    const origin = this.pickEdgePoint();
    const count = 10 + Math.floor(progress * 8);
    const offset = this.rng.range(0, TAU);
    const speed = 165 + progress * 80;
    const damage = Math.max(1, Math.round(Math.round(8 + progress * 14) * this.barrageDamageMult()));
    this.spawnRingFx(origin.x, origin.y, COLORS.violet, 10, 70, 4, 0.4);
    for (let index = 0; index < count; index += 1) {
      const angle = offset + (index * TAU) / count;
      this.fireEnemyBullet(origin.x, origin.y, angle, speed, damage, 'orb', COLORS.violet, 9);
    }
  }

  // 从场地边缘向主角方向释放扇形弹幕，逼迫玩家横向走位规避。
  private fireSurvivalFan(progress: number): void {
    const origin = this.pickEdgePoint();
    const aim = Math.atan2(this.player.y - origin.y, this.player.x - origin.x);
    const count = 5 + Math.floor(progress * 4);
    const spread = 0.16 + progress * 0.08;
    const speed = 215 + progress * 95;
    const damage = Math.max(1, Math.round(Math.round(9 + progress * 13) * this.barrageDamageMult()));
    this.spawnRingFx(origin.x, origin.y, COLORS.ember, 10, 58, 4, 0.32);
    for (let index = 0; index < count; index += 1) {
      const angle = aim + (index - (count - 1) / 2) * spread;
      this.fireEnemyBullet(origin.x, origin.y, angle, speed, damage, 'ember', COLORS.ember, 8);
    }
  }

  // 悬赏猎杀玩法：推进契约倒计时、发布下一份契约并处理超时失败；启用搜打撤时改为推进突袭循环。
  private updateBounty(dt: number): void {
    if (this.isExtractionMode()) {
      this.updateExtraction(dt);
      return;
    }
    if (this.bountyPhase === 'cleared') {
      this.victoryTimer -= dt;
      if (this.victoryTimer <= 0) this.endRun(true);
      return;
    }
    this.updatePortals(dt);
    if (this.bountyPhase === 'intermission') {
      this.bountyIntermission -= dt;
      if (this.bountyIntermission <= 0) this.startBountyContract(this.bountyRound + 1);
      return;
    }
    this.bountyLeft = Math.max(0, this.bountyLeft - dt);
    if (this.bountyLeft <= 0 && this.bountyTargetsLeft > 0) {
      this.ui.showAnnounce('契约超时', '悬赏目标已趁乱逃脱', COLORS.crimson, 1.5, true);
      this.defeatCause = '悬赏契约超时，目标已逃脱';
      this.endRun(false);
    }
  }

  // 发布指定编号的悬赏契约：直接落位精英悬赏目标，并通过传送门补充护卫。
  private startBountyContract(round: number): void {
    const rules = this.config.rules;
    this.clearEnemyBullets();
    this.removeHazardsBySource(-1);
    for (const portal of this.portals) {
      if (portal.view.parent) portal.view.parent.removeChild(portal.view);
      portal.view.destroy({ children: true });
    }
    this.portals = [];
    this.bountyRound = clamp(round, 1, rules.bountyContracts);
    const useModifier = rules.bountyModifierEnabled;
    const poolSize = clamp(Math.round(rules.bountyModifierCount), 1, BOUNTY_MODIFIERS.length);
    const strength = clamp(rules.bountyModifierStrength, 0, 2);
    const pickedModifier = useModifier ? BOUNTY_MODIFIERS[(this.bountyRound - 1) % poolSize] : NEUTRAL_BOUNTY_MODIFIER;
    this.bountyModifier =
      useModifier && strength !== 1
        ? {
            ...pickedModifier,
            hpMult: 1 + (pickedModifier.hpMult - 1) * strength,
            speedMult: 1 + (pickedModifier.speedMult - 1) * strength,
            damageMult: 1 + (pickedModifier.damageMult - 1) * strength,
            rewardMult: 1 + (pickedModifier.rewardMult - 1) * strength,
            desc: `${pickedModifier.desc}（强度 ${Math.round(strength * 100)}%）`,
          }
        : pickedModifier;
    const modifier = this.bountyModifier;
    this.bountyPhase = 'active';
    this.bountyLeft = rules.bountySeconds;
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.advanceModeWave(this.bountyRound);
    this.waveActive = true;
    this.waveTime = 0;
    this.spawnQueue = [];
    const wave = this.config.waves[Math.min(this.config.waves.length - 1, this.bountyRound - 1)];
    const pool: EnemyType[] = [];
    if (wave) {
      for (const entry of wave.entries) {
        if (entry.type.startsWith('boss-')) continue;
        const count = Math.max(1, Math.min(4, entry.count));
        for (let index = 0; index < count; index += 1) pool.push(entry.type as EnemyType);
      }
    }
    if (pool.length === 0) pool.push('crawler', 'archer', 'brute');
    const targetCount = clamp(Math.round(rules.bountyTargets), 1, 8);
    for (let index = 0; index < targetCount; index += 1) {
      const type = this.rng.pick(pool);
      const pos = this.pickSpawnPosition();
      const bonusHp = 1.25 + (this.bountyRound - 1) * 0.12;
      const enemy = this.spawnEnemy(type, true, pos.x, pos.y, true, 0.5);
      enemy.hp = Math.round(enemy.hp * bonusHp * modifier.hpMult);
      enemy.maxHp = enemy.hp;
      enemy.speed *= modifier.speedMult;
      enemy.damage = Math.round(enemy.damage * modifier.damageMult);
      this.bountyTargetIds.add(enemy.id);
      this.bountyTargetsLeft += 1;
      this.spawnRingFx(pos.x, pos.y, modifier.color, 18, 96, 5, 0.5);
      this.spawnRingFx(pos.x, pos.y, COLORS.gold, 10, 54, 3, 0.42);
    }
    this.waveTotal = targetCount;
    const escortCount = 2 + Math.min(3, Math.floor((this.bountyRound - 1) / 2));
    for (let index = 0; index < escortCount; index += 1) {
      this.openPortal(this.rng.pick(pool), false);
    }
    const title = wave?.theme ?? '悬赏';
    if (useModifier) this.ui.pushFeed(`契约词缀 · ${modifier.name}：${modifier.desc}`, modifier.color);
    const contractSub = useModifier
      ? `${modifier.name} · ${rules.bountySeconds} 秒内猎杀 ${targetCount} 名精英目标`
      : `${rules.bountySeconds} 秒内猎杀 ${targetCount} 名精英目标`;
    // 首份契约与每日挑战开场合并播报，后续契约使用普通播报。
    if (this.bountyRound === 1) {
      this.showOpeningAnnounce(`悬赏契约 ${this.bountyRound} / ${rules.bountyContracts} · ${title}`, contractSub, COLORS.goldBright, 2.0, this.bountyRound >= rules.bountyContracts);
    } else {
      this.ui.showAnnounce(`悬赏契约 ${this.bountyRound} / ${rules.bountyContracts} · ${title}`, contractSub, COLORS.goldBright, 2.0, this.bountyRound >= rules.bountyContracts);
    }
    this.audio.play('wave');
  }

  // 当前悬赏契约目标全部伏诛：清理残余护卫、回复生命并推进下一份契约或通关。
  private completeBountyContract(): void {
    if (this.bountyPhase !== 'active') return;
    const rules = this.config.rules;
    for (const enemy of [...this.enemies]) {
      if (enemy.alive) this.dieEnemy(enemy, { noRewards: true });
    }
    this.clearEnemyBullets();
    this.removeHazardsBySource(-1);
    const modifier = this.bountyModifier;
    const heal = Math.round(this.stats.maxHp * 0.18);
    const healed = this.healPlayerHp(heal);
    this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
    const lootEnabled = rules.bountyLootEnabled;
    if (lootEnabled) {
      const rewardGold = Math.round(
        (24 + this.bountyRound * 14) * modifier.rewardMult * this.config.loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult(),
      );
      for (let index = 0; index < 4; index += 1) {
        const angle = (index * TAU) / 4 + 0.4;
        this.spawnGoldPickup(
          clamp(this.player.x + Math.cos(angle) * 56, FIELD.left + 40, FIELD.right - 40),
          clamp(this.player.y + Math.sin(angle) * 44 + 14, FIELD.top + 40, FIELD.bottom - 40),
          Math.max(1, Math.round(rewardGold / 4)),
        );
      }
      const bonusItem = generateLootItem(this.rng, this.bountyRound + 2, this.config.loot.eliteLuck, 1, undefined, this.config, this.lootGenOptions());
      this.spawnItemPickup(bonusItem, clamp(this.player.x + 74, FIELD.left + 60, FIELD.right - 60), clamp(this.player.y + 30, FIELD.top + 60, FIELD.bottom - 60));
      this.ui.pushFeed(`契约奖励 · ${bonusItem.name} 与金币 +${rewardGold}${modifier.id === 'gold' ? '（重金加倍）' : ''}`, modifier.color);
    }
    const lootLine = lootEnabled ? ' · 战利品已掉落' : '';
    if (this.bountyRound >= rules.bountyContracts) {
      this.bountyPhase = 'cleared';
      this.victoryTimer = 1.6;
      this.ui.showAnnounce('最后一份契约完成', `余烬回复 ${healed} 生命${lootLine} · 所有悬赏目标均已伏诛`, COLORS.goldBright, 1.9, true);
      return;
    }
    this.bountyPhase = 'intermission';
    this.bountyIntermission = 2.0;
    this.ui.showAnnounce(
      `契约 ${this.bountyRound} 完成`,
      `余烬回复 ${healed} 生命${lootLine} · 下一份契约即将发布`,
      COLORS.teal,
      1.7,
      false,
    );
  }

  // ==================== 搜打撤（悬赏猎人）========

  // 是否为搜打撤模式：悬赏玩法且启用 extraction 规则组（关闭时走旧悬赏契约）。
  private isExtractionMode(): boolean {
    return isRuleGroupActive(this.config.rules, 'extraction');
  }

  // 搜刮幸运值：规则恩赐 lootLuck（猎人之眼 +12/层）经掉落强化软上限折算。
  private extractionLootLuck(): number {
    return extractionLuck(this.ruleBonus.lootLuck ?? 0, activeLootRules(this.config.rules));
  }

  // 当前背包容量上限：基础 8 + 营地扩容（+2 / +4）。
  private extractionBagCap(): number {
    return extractionBagCap(this.config.rules.extraction, this.extractionBagUpgrade);
  }

  // 当前安全箱容量上限：基础 2 + 营地扩容（+2）+ 保险箱恩赐。
  private extractionSafeCap(): number {
    return extractionSafeCap(this.config.rules.extraction, this.extractionSafeUpgrade, this.ruleBonus.safeSlotsBonus ?? 0);
  }

  // 设置搜打撤 HUD 临时提示并记录显示时长。
  private setExtractionHint(text: string, duration = 2.4): void {
    this.extractionHint = text;
    this.extractionHintT = duration;
  }

  // 开始当前突袭：清场、布置搜刮点与撤离点、刷新悬赏目标并重置突袭时钟。
  private startExtractionRaid(): void {
    const rules = this.config.rules;
    const ex = rules.extraction;
    this.clearCombatEntities();
    for (let index = this.pickups.length - 1; index >= 0; index -= 1) this.removePickupAt(index);
    this.clearExtractionBoard();
    this.advanceModeWave(Math.max(1, this.extractionRaid));
    this.waveActive = false;
    this.spawnQueue = [];
    this.waveTime = 0;
    this.waveTotal = 0;
    this.intermission = 0;
    this.bountyPhase = 'active';
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.extractionRaidElapsed = 0;
    this.extractionRaidLeft = Math.max(1, ex.raidSeconds);
    this.bountyLeft = this.extractionRaidLeft;
    this.extractionChannel = null;
    this.extractionHoundSpawned = false;
    this.extractionSpawnT = 1.2;
    this.extractionSpawnTick = 0;
    this.extractionHint = '';
    this.extractionHintT = 0;
    this.extractionWarned = false;
    // 主角回到场地中央偏下位置，并给予短暂无敌避免落地即受击。
    this.player.x = W / 2;
    this.player.y = 480;
    this.player.knockX = 0;
    this.player.knockY = 0;
    this.player.invuln = Math.max(this.player.invuln, 1.0);
    // 搜刮点：第 1 个固定为普通品质保底，其余按权重 + 幸运掷稀有度。
    const luck = this.extractionLootLuck();
    const lootPositions = extractionLootPositions(ex.lootPoints);
    this.extractionLoot = lootPositions.map((pos, index) => {
      const rarity: Rarity = index === 0 ? 0 : rollExtractionRarity(this.rng, luck);
      return this.createExtractionLootPoint(pos.x, pos.y, rarity, index);
    });
    // 撤离点：2 个时在「左上 + 右下」与左右镜像之间随机。
    const exits = extractionPointPositions(ex.points, this.rng);
    this.extractionExits = exits.map((pos, index) => this.createExtractionExitPoint(pos.x, pos.y, index));
    this.spawnExtractionTargets();
    this.showOpeningExtractionAnnounce();
    this.audio.play('wave');
  }

  // 播报当前突袭的开场信息（首次突袭与每日挑战合并展示）。
  private showOpeningExtractionAnnounce(): void {
    const ex = this.config.rules.extraction;
    const title = `悬赏猎人 · 突袭 ${this.extractionRaid} / ${ex.raidsToWin}`;
    const sub =
      this.extractionRaid === 1
        ? `${ex.raidSeconds} 秒内搜刮并撤离 · 搜刮 ${this.extractionLoot.length} 点 · 撤离点 ${this.extractionExits.length} 处 · 背包 ${this.extractionBagCap()} + 安全箱 ${this.extractionSafeCap()}`
        : `带出物品已入账 · 下一处撤离点见 · 背包 ${this.extractionBag.length}/${this.extractionBagCap()} · 安全箱 ${this.extractionSafe.length}/${this.extractionSafeCap()}`;
    if (this.extractionRaid === 1) this.showOpeningAnnounce(title, sub, COLORS.goldBright, 2.2, true);
    else this.ui.showAnnounce(title, sub, COLORS.goldBright, 2.0, false);
  }

  // 移除本次突袭布置的搜刮点与撤离点视图。
  private clearExtractionBoard(): void {
    for (const point of this.extractionLoot) {
      if (point.view.parent) point.view.parent.removeChild(point.view);
      point.view.destroy({ children: true });
    }
    for (const exit of this.extractionExits) {
      if (exit.view.parent) exit.view.parent.removeChild(exit.view);
      exit.view.destroy({ children: true });
    }
    this.extractionLoot = [];
    this.extractionExits = [];
  }

  // 创建搜刮点视图：可交互圈、箱体图标与品质名称，初始化读条环。
  private createExtractionLootPoint(x: number, y: number, rarity: Rarity, index: number): ExtractionLootPoint {
    const view = new Container();
    view.position.set(x, y);
    const body = new Graphics();
    const ring = new Graphics();
    const color = this.config.loot.rarities[rarity]?.color ?? COLORS.gold;
    const label = makeText('', { size: 12, font: 'display', weight: 'bold', color, anchor: 0.5 });
    label.position.set(0, 36);
    view.addChild(body, ring, label);
    this.modeLayer.addChild(view);
    const point: ExtractionLootPoint = { x, y, rarity, tier: lootChannelTier(rarity), looted: false, near: false, view, body, ring, label };
    this.redrawExtractionLootPoint(point, index);
    return point;
  }

  // 重绘搜刮点：靠近高亮，已搜显示勾选；读条环由读条更新单独绘制。
  private redrawExtractionLootPoint(point: ExtractionLootPoint, index: number): void {
    const g = point.body;
    const color = this.config.loot.rarities[point.rarity]?.color ?? COLORS.gold;
    const near = !point.looted && dist(this.player.x, this.player.y, point.x, point.y) <= EXTRACTION_LOOT_RADIUS + 12;
    point.near = near;
    g.clear();
    if (point.looted) {
      g.circle(0, 0, 30).fill({ color: 0x0c1324, alpha: 0.55 }).stroke({ width: 1.6, color: COLORS.muted, alpha: 0.45 });
      g.moveTo(-10, 0).lineTo(-2, 8).lineTo(12, -8).stroke({ width: 3, color: COLORS.muted, alpha: 0.75, cap: 'round' });
      point.label.text = '已搜';
      point.label.style.fill = hexColorText(COLORS.muted);
      return;
    }
    g.circle(0, 0, EXTRACTION_LOOT_RADIUS).fill({ color, alpha: near ? 0.1 : 0.05 }).stroke({ width: 1.6, color, alpha: near ? 0.65 : 0.3 });
    g.roundRect(-21, -15, 42, 30, 6).fill({ color: 0x151a2b, alpha: 0.96 }).stroke({ width: 2.4, color, alpha: 0.9 });
    g.moveTo(-21, -4).lineTo(21, -4).stroke({ width: 1.8, color, alpha: 0.65 });
    g.circle(0, -4, 4.5).fill({ color, alpha: 0.9 });
    g.roundRect(-8, 6, 16, 3, 1.5).fill({ color, alpha: 0.5 });
    point.label.text = `${index + 1} · ${this.config.loot.rarities[point.rarity]?.name ?? '普通'}箱`;
    point.label.style.fill = hexColorText(color);
  }

  // 创建撤离点视图：圆形读条区域与中央「撤离」字样。
  private createExtractionExitPoint(x: number, y: number, index: number): ExtractionExitPoint {
    const view = new Container();
    view.position.set(x, y);
    const body = new Graphics();
    const ring = new Graphics();
    const color = EXTRACTION_CHANNEL_COLORS.extract;
    body.circle(0, 0, EXTRACTION_POINT_RADIUS).fill({ color, alpha: 0.07 }).stroke({ width: 2.6, color, alpha: 0.72 });
    body.circle(0, 0, EXTRACTION_POINT_RADIUS - 16).stroke({ width: 1.2, color, alpha: 0.3 });
    const label = makeText(`撤离 ${index + 1}`, { size: 18, font: 'display', weight: 'bold', color, anchor: 0.5 });
    view.addChild(body, ring, label);
    this.modeLayer.addChild(view);
    return { x, y, r: EXTRACTION_POINT_RADIUS, view, body, ring, label };
  }

  // 读取条环：底环与顶部起顺时针的进度弧。
  private drawExtractionChannelRing(ring: Graphics, radius: number, ratio: number, color: number): void {
    ring.clear();
    ring.circle(0, 0, radius).stroke({ width: 4, color: 0x000000, alpha: 0.35 });
    ring.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(ratio, 0, 1)).stroke({ width: 6, color, alpha: 0.95, cap: 'round' });
  }

  // 清空所有搜刮点与撤离点上的读条环。
  private clearExtractionChannelRings(): void {
    for (const point of this.extractionLoot) point.ring.clear();
    for (const exit of this.extractionExits) exit.ring.clear();
  }

  // 生成当前突袭的悬赏目标：先复活保留目标，再在固定刷新点补齐；每个目标为带血量加成的精英。
  private spawnExtractionTargets(): void {
    const rules = this.config.rules;
    const ex = rules.extraction;
    const targetCount = clamp(Math.round(rules.bountyTargets), 1, 8);
    const kept = ex.contractorKeep ? this.extractionKeptTargets.splice(0) : [];
    const pool: EnemyType[] = ['brute', 'assassin', 'shaman', 'archer', 'gunner'];
    const hpMult = 1.25 + (this.extractionRaid - 1) * 0.12;
    const spawnOne = (type: EnemyType, spawnIndex: number, hpRatio: number): void => {
      const spawn = EXTRACTION_TARGET_SPAWNS[spawnIndex % EXTRACTION_TARGET_SPAWNS.length];
      const x = clamp(spawn.x + this.rng.range(-28, 28), FIELD.left + 60, FIELD.right - 60);
      const y = clamp(spawn.y + this.rng.range(-24, 24), FIELD.top + 60, FIELD.bottom - 60);
      const enemy = this.spawnEnemy(type, true, x, y, true, 0.5);
      enemy.hp = Math.max(1, Math.round(enemy.hp * hpMult * hpRatio));
      enemy.maxHp = enemy.hp;
      this.bountyTargetIds.add(enemy.id);
      this.bountyTargetsLeft += 1;
      this.spawnRingFx(x, y, COLORS.gold, 16, 96, 5, 0.5);
    };
    let spawnIndex = 0;
    for (const item of kept) {
      if (spawnIndex >= targetCount) break;
      spawnOne(item.type, spawnIndex, clamp(item.hpRatio, 0.1, 1));
      spawnIndex += 1;
    }
    while (spawnIndex < targetCount) {
      spawnOne(this.rng.pick(pool), spawnIndex, 1);
      spawnIndex += 1;
    }
    this.waveTotal = this.bountyTargetsLeft;
  }

  // 记录尚未击杀的悬赏目标，开启「悬赏目标保留」时带入下一次突袭继续追猎。
  private rememberExtractionTargets(): void {
    if (!this.config.rules.extraction.contractorKeep) {
      this.extractionKeptTargets = [];
      return;
    }
    const kept: Array<{ type: EnemyType; hpRatio: number }> = [];
    for (const enemy of this.enemies) {
      if (enemy.alive && this.bountyTargetIds.has(enemy.id)) {
        kept.push({ type: enemy.type, hpRatio: clamp(enemy.hp / Math.max(1, enemy.maxHp), 0.1, 1) });
      }
    }
    this.extractionKeptTargets = kept;
  }

  // 推进搜打撤突袭：倒计时与预警、猎场主登场、读条状态机、普通怪增援与传送门。
  private updateExtraction(dt: number): void {
    const ex = this.config.rules.extraction;
    this.extractionHintT = Math.max(0, this.extractionHintT - dt);
    if (this.extractionHintT <= 0) this.extractionHint = '';
    this.extractionRaidElapsed += dt;
    this.extractionRaidLeft = Math.max(0, ex.raidSeconds - this.extractionRaidElapsed);
    this.bountyLeft = this.extractionRaidLeft;
    // 剩余时间进入 25% 预警区：播报一次并让 HUD 倒计时转红。
    if (!this.extractionWarned && isRaidWarnTime(this.extractionRaidLeft, ex)) {
      this.extractionWarned = true;
      this.ui.pushFeed(`突袭剩余 ${formatCountdown(this.extractionRaidLeft)} · 尽快前往撤离点！`, COLORS.crimson);
      this.flashScreen(0.08, COLORS.crimson);
      this.setExtractionHint('倒计时预警 · 尽快撤离', 3);
      this.audio.play('portal');
    }
    if (this.extractionRaidLeft <= 0) {
      this.ui.showAnnounce('突袭超时', '未能在时限内抵达撤离点，判定为阵亡', COLORS.crimson, 1.5, true);
      this.defeatCause = '突袭倒计时归零，未能在时限内撤离';
      this.finishExtractionRaid(false);
      return;
    }
    // 猎场主在突袭进度达到 houndmasterAt（默认 60%）时于场地中心登场。
    if (!this.extractionHoundSpawned && shouldSpawnHoundmaster(this.extractionRaidElapsed, ex)) {
      this.extractionHoundSpawned = true;
      this.spawnExtractionHoundmaster();
    }
    this.updateExtractionChannel(dt);
    if (this.state !== 'playing') return;
    // 按玩家站位刷新搜刮点靠近高亮：仅当进入/离开高亮范围时重绘，避免每帧重建图形。
    for (let index = 0; index < this.extractionLoot.length; index += 1) {
      const point = this.extractionLoot[index];
      const near = !point.looted && dist(this.player.x, this.player.y, point.x, point.y) <= EXTRACTION_LOOT_RADIUS + 12;
      if (near !== point.near) this.redrawExtractionLootPoint(point, index);
    }
    // 普通怪持续增援：随突袭进度逐步加密，保持搜刮读条的风险压力。
    this.extractionSpawnT -= dt;
    if (this.extractionSpawnT <= 0) {
      const progress = clamp(this.extractionRaidElapsed / Math.max(1, ex.raidSeconds), 0, 1);
      this.extractionSpawnT = Math.max(1.6, 4.6 - progress * 2.2);
      const cap = 16;
      const batch = 1 + (this.rng.next() < 0.35 + progress * 0.3 ? 1 : 0);
      for (let index = 0; index < batch; index += 1) {
        if (this.aliveEnemyCount() + this.portals.length >= cap) break;
        this.extractionSpawnTick += 1;
        const type = this.pickExtractionEnemy(progress);
        const elite = this.rng.chance(0.05 + progress * 0.1);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 按突袭进度挑选增援怪种：前期以猎犬/拾荒鼠为主，中后期加入枪手与基础怪。
  private pickExtractionEnemy(progress: number): EnemyType {
    const table: Array<[EnemyType, number]> = [
      ['crawler', 4],
      ['hound', 2 + progress * 2],
      ['scavenger', 1.6],
      ['archer', 2],
      ['gunner', 1 + progress * 2.5],
      ['runner', 1 + progress * 1.5],
      ['assassin', progress * 1.5],
      ['brute', progress * 1.2],
    ];
    let total = 0;
    for (const [type, weight] of table) if (this.config.enemies[type]) total += weight;
    if (total <= 0) return 'crawler';
    let roll = this.rng.range(0, total);
    let fallback: EnemyType = 'crawler';
    for (const [type, weight] of table) {
      if (!this.config.enemies[type]) continue;
      fallback = type;
      roll -= weight;
      if (roll <= 0) return type;
    }
    return fallback;
  }

  // 推进当前读条：无读条时若站在撤离圈内自动开始撤离读条；搜刮读条需留在搜刮点范围内并站定。
  private updateExtractionChannel(dt: number): void {
    const ex = this.config.rules.extraction;
    const p = this.player;
    if (!this.extractionChannel) {
      for (let index = 0; index < this.extractionExits.length; index += 1) {
        const exit = this.extractionExits[index];
        if (dist(p.x, p.y, exit.x, exit.y) <= exit.r) {
          const duration = extractChannelDuration(ex, this.ruleBonus.extractChannelSpeedPct ?? 0);
          this.extractionChannel = startChannel('extract', index, duration);
          this.extractionAlarmT = 0;
          this.setExtractionHint(`撤离读条 ${duration.toFixed(1)} 秒 · 留在圈内`, 2.4);
          this.ui.pushFeed(
            `开始撤离读条 ${duration.toFixed(1)} 秒 · 受击回退 ${Math.round(clamp(ex.extractInterruptPct, 0, 1) * 100)}%`,
            EXTRACTION_CHANNEL_COLORS.extract,
          );
          // 撤离警报启动：读条开始即闪光并扩散一圈提示环，让全场注意到倒计时开始。
          this.flashScreen(0.1, EXTRACTION_CHANNEL_COLORS.extract);
          this.spawnRingFx(exit.x, exit.y, EXTRACTION_CHANNEL_COLORS.extract, 18, exit.r + 26, 5, 0.5);
          this.audio.play('portal');
          break;
        }
      }
      return;
    }
    const channel = this.extractionChannel;
    if (channel.kind === 'loot') {
      const point = this.extractionLoot[channel.index];
      if (!point || point.looted) {
        this.extractionChannel = null;
        this.clearExtractionChannelRings();
        return;
      }
      if (dist(p.x, p.y, point.x, point.y) > EXTRACTION_LOOT_RADIUS + 10) {
        this.extractionChannel = null;
        this.clearExtractionChannelRings();
        this.setExtractionHint('离开搜刮点 · 搜刮读条中断', 2.6);
        this.ui.pushFeed('离开搜刮点 · 搜刮读条中断', COLORS.muted);
        return;
      }
      const done = tickChannel(channel, dt);
      this.drawExtractionChannelRing(point.ring, 44, channel.progress / Math.max(0.01, channel.duration), EXTRACTION_CHANNEL_COLORS.loot);
      if (done) this.completeExtractionLoot(channel.index);
      return;
    }
    // 撤离读条：离开撤离圈则取消读条并清空进度。
    const exit = this.extractionExits[channel.index];
    if (!exit || dist(p.x, p.y, exit.x, exit.y) > exit.r) {
      this.extractionChannel = null;
      this.clearExtractionChannelRings();
      this.setExtractionHint('离开撤离圈 · 撤离读条取消', 2.6);
      this.ui.pushFeed('离开撤离圈 · 撤离读条取消', COLORS.muted);
      return;
    }
    const done = tickChannel(channel, dt);
    const extractColor = EXTRACTION_CHANNEL_COLORS.extract;
    this.drawExtractionChannelRing(exit.ring, exit.r - 10, channel.progress / Math.max(0.01, channel.duration), extractColor);
    // 撤离警报：外圈呼吸光环随节拍扩散，越接近完成脉冲越密。
    const ratio = clamp(channel.progress / Math.max(0.01, channel.duration), 0, 1);
    const pulse = 0.5 + 0.5 * Math.sin(this.runTime * (8 + ratio * 8));
    exit.ring
      .circle(0, 0, exit.r - 10 + 5 + pulse * 6)
      .stroke({ width: 2.4, color: extractColor, alpha: 0.18 + 0.32 * (1 - pulse) });
    exit.ring.circle(0, 0, exit.r - 10).stroke({ width: 1.2, color: 0xffffff, alpha: 0.1 + 0.18 * pulse });
    this.extractionAlarmT -= dt;
    if (this.extractionAlarmT <= 0) {
      this.extractionAlarmT = Math.max(0.34, 0.8 - ratio * 0.42);
      this.spawnRingFx(exit.x, exit.y, extractColor, 6, exit.r + 12, 3, 0.34);
      this.audio.play('portal');
      if (ratio >= 0.66) this.flashScreen(0.05, extractColor);
    }
    if (done) this.finishExtractionRaid(true);
  }

  // 完成指定搜刮点的读条：按该点稀有度生成 1–2 件战利品并收入背包/安全箱，标记已搜。
  private completeExtractionLoot(index: number): void {
    const point = this.extractionLoot[index];
    this.extractionChannel = null;
    if (!point || point.looted) return;
    point.looted = true;
    point.ring.clear();
    this.redrawExtractionLootPoint(point, index);
    const items = this.rollExtractionLootItems(point.rarity);
    let stored = 0;
    for (const item of items) {
      if (this.storeExtractionLoot(item, `搜刮点 ${index + 1}`)) stored += 1;
    }
    this.audio.play(point.rarity >= 3 ? 'rare' : 'pickup');
    this.spawnRingFx(point.x, point.y, this.config.loot.rarities[point.rarity]?.color ?? COLORS.gold, 14, 74, 4, 0.4);
    this.setExtractionHint(`搜刮完成 · 背包 ${this.extractionBag.length}/${this.extractionBagCap()} · 安全箱 ${this.extractionSafe.length}/${this.extractionSafeCap()}`, 2.6);
    this.ui.pushFeed(
      `搜刮完成 · 获得 ${stored}/${items.length} 件 · 背包 ${this.extractionBag.length}/${this.extractionBagCap()} · 估值 ${extractionBagValue(this.extractionBag)}`,
      COLORS.gold,
    );
  }

  // 按搜刮点稀有度生成战利品：件数取 lootItemsPerPoint 区间，装备等级随突袭次数增长。
  private rollExtractionLootItems(rarity: Rarity): Item[] {
    const ex = this.config.rules.extraction;
    const raw = Array.isArray(ex.lootItemsPerPoint) && ex.lootItemsPerPoint.length === 2 ? ex.lootItemsPerPoint : [1, 2];
    const min = Math.max(0, Math.round(Math.min(raw[0], raw[1])));
    const max = Math.max(min, Math.round(Math.max(raw[0], raw[1])));
    const count = this.rng.int(min, max);
    const level = Math.max(1, this.extractionRaid + 1);
    const items: Item[] = [];
    // 搜刮点装备沿用统一掉落参数（当前突袭波次计词缀档位、传奇词缀保底计数与目标套装偏好）。
    const genOptions = this.lootGenOptions();
    genOptions.wave = Math.max(1, this.extractionRaid);
    for (let index = 0; index < count; index += 1) {
      items.push(generateItem(this.rng, level, rarity, this.config, undefined, genOptions));
    }
    return items;
  }

  // 把战利品收入搜刮背包：先背包后安全箱，都满时按 50% 估值折算金币；返回是否入库。
  private storeExtractionLoot(item: Item, source: string): boolean {
    const slot = pushExtractionLoot(this.extractionBag, this.extractionSafe, item, this.extractionBagCap(), this.extractionSafeCap());
    const rarityColor = this.config.loot.rarities[item.rarity]?.color ?? COLORS.bone;
    const label = rarityLabel(item.rarity, this.config);
    const value = extractionItemValue(item);
    if (slot === 'full') {
      const gold = Math.max(1, Math.floor(value * EXTRACTION_FULL_SALVAGE_RATE));
      this.player.gold += gold;
      this.ui.pushFeed(`背包已满 · ${label} ${item.name} 折算 +${gold} 金币`, COLORS.muted);
      return false;
    }
    const where =
      slot === 'safe'
        ? `安全箱 ${this.extractionSafe.length}/${this.extractionSafeCap()}`
        : `背包 ${this.extractionBag.length}/${this.extractionBagCap()}`;
    this.ui.pushFeed(`${source} · ${label} ${item.name}（${where} · 估值 ${value}）`, rarityColor);
    return true;
  }

  // 搜打撤读条受击：按规则回退进度（搜刮 channelInterruptPct / 撤离 extractInterruptPct，默认各 50%）。
  private interruptExtractionChannel(reason = '受击'): void {
    const channel = this.extractionChannel;
    if (!channel) return;
    const ex = this.config.rules.extraction;
    const pct = channel.kind === 'loot' ? ex.channelInterruptPct : ex.extractInterruptPct;
    const rolled = rollbackChannel(channel, pct);
    const label = channel.kind === 'loot' ? '搜刮' : '撤离';
    this.setExtractionHint(`${reason}打断${label}读条 · 回退 ${Math.round(clamp(pct, 0, 1) * 100)}%`, 2.6);
    this.ui.pushFeed(
      `${reason}打断${label}读条 · 回退 ${(Math.round(rolled * 10) / 10).toFixed(1)} 秒（剩余 ${channelRemaining(channel).toFixed(1)} 秒）`,
      COLORS.crimson,
    );
    if (channel.kind === 'extract') this.flashScreen(0.14, COLORS.crimson);
  }

  // 按 F 切换搜刮读条：读条中再次按下取消；否则寻找附近未搜的搜刮点开始读条。
  private toggleExtractionLootChannel(): void {
    if (this.extractionChannel) {
      if (this.extractionChannel.kind === 'loot') {
        this.extractionChannel = null;
        this.clearExtractionChannelRings();
        this.setExtractionHint('已取消搜刮', 1.6);
        this.ui.pushFeed('已取消搜刮读条', COLORS.muted);
      }
      return;
    }
    const index = this.nearestExtractionLootIndex();
    if (index < 0) {
      this.setExtractionHint(`靠近搜刮点后按 F 搜刮（半径 ${EXTRACTION_LOOT_RADIUS}）`, 1.8);
      return;
    }
    this.startExtractionLootChannel(index);
  }

  // 返回主角附近可搜刮的搜刮点编号（交互半径内距离最近且未搜），没有则返回 -1。
  private nearestExtractionLootIndex(): number {
    let best = -1;
    let bestDist = EXTRACTION_LOOT_RADIUS;
    for (let index = 0; index < this.extractionLoot.length; index += 1) {
      const point = this.extractionLoot[index];
      if (point.looted) continue;
      const d = dist(this.player.x, this.player.y, point.x, point.y);
      if (d <= bestDist) {
        bestDist = d;
        best = index;
      }
    }
    return best;
  }

  // 对指定搜刮点开始读条：时长由容器稀有度档位与读条加速恩赐（轻装快手）决定。
  private startExtractionLootChannel(index: number): boolean {
    const point = this.extractionLoot[index];
    if (!point || point.looted) return false;
    const ex = this.config.rules.extraction;
    const duration = lootChannelDuration(point.tier, ex, this.ruleBonus.channelSpeedPct ?? 0);
    this.extractionChannel = startChannel('loot', index, duration);
    const tierNames = ['普通', '稀有', '传说'];
    this.setExtractionHint(`搜刮 ${tierNames[point.tier]}箱 · 读条 ${duration.toFixed(2)} 秒`, 2.4);
    this.ui.pushFeed(
      `开始搜刮 ${tierNames[point.tier]}箱 · 读条 ${duration.toFixed(2)} 秒（受击回退 ${Math.round(clamp(ex.channelInterruptPct, 0, 1) * 100)}%）`,
      EXTRACTION_CHANNEL_COLORS.loot,
    );
    this.audio.play('portal');
    return true;
  }

  // 搜打撤快捷键：F 开始/取消搜刮读条，G 把背包中估值最高的物品存入安全箱。
  private handleExtractionKey(code: string): boolean {
    if (!this.isExtractionMode()) return false;
    if (code === 'KeyF') {
      this.toggleExtractionLootChannel();
      return true;
    }
    if (code === 'KeyG') {
      const item = secureBestItem(this.extractionBag, this.extractionSafe, this.extractionSafeCap());
      if (item) {
        this.ui.pushFeed(
          `已存入安全箱 · ${rarityLabel(item.rarity, this.config)} ${item.name}（安全箱 ${this.extractionSafe.length}/${this.extractionSafeCap()}）`,
          COLORS.teal,
        );
        this.audio.play('click');
      } else {
        this.ui.pushFeed(this.extractionSafe.length >= this.extractionSafeCap() ? '安全箱已满' : '背包里没有可存入的物品', COLORS.muted);
      }
      return true;
    }
    return false;
  }

  // 猎场主登场：在场地中心生成犬王首领（播报、震屏与入场语由 spawnBoss 完成）。
  private spawnExtractionHoundmaster(): void {
    this.ui.pushFeed('猎场主巡场 · 召唤猎犬、飞扑，并以咆哮打断 240 半径内的读条', 0xe8c35a);
    this.spawnBoss('houndmaster');
  }

  // 猎场主 AI：缓慢逼近主角，按顺序循环「召唤猎犬 → 飞扑 → 咆哮」，二阶段后节奏加快。
  private updateHoundmaster(boss: BossState, dt: number, dx: number, dy: number, d: number): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    // 阶段强化：放犬后按 phases 配置提升移速与出招频率。
    const { speedMul, hasteMul } = this.bossPhaseScaling(boss);
    if (boss.action === 'idle') {
      boss.face = dx >= 0 ? 1 : -1;
      const speed = (boss.phase >= 2 ? 96 : 72) * speedMul;
      if (d > 200) {
        boss.x += (dx / d) * speed * dt;
        boss.y += (dy / d) * speed * dt;
      } else if (d < 120) {
        boss.x -= (dx / d) * speed * 0.6 * dt;
        boss.y -= (dy / d) * speed * 0.6 * dt;
      }
      boss.cd -= dt * hasteMul;
      if (boss.cd <= 0) {
        const patterns = ['summon', 'pounce', 'roar', 'pounce'];
        const pattern = patterns[boss.patternIndex % patterns.length];
        boss.patternIndex += 1;
        boss.action = pattern;
        boss.actT = 0;
        boss.fired = false;
        boss.fired2 = false;
        boss.fired3 = false;
        boss.actDur = pattern === 'summon' ? 1.0 : pattern === 'roar' ? 1.15 : 1.0;
      }
      return;
    }
    boss.actT += dt * (boss.action === 'phase' ? 1 : hasteMul);
    if (boss.action === 'summon') {
      if (!boss.fired && boss.actT >= 0.45) {
        boss.fired = true;
        for (let index = 0; index < EXTRACTION_HOUNDMASTER_SUMMON_COUNT; index += 1) {
          const angle = this.rng.range(0, TAU);
          this.spawnAdd('hound', false, boss.x + Math.cos(angle) * 96, boss.y + Math.sin(angle) * 84);
        }
        this.audio.play('bossRoar');
        this.spawnRingFx(boss.x, boss.y, boss.accent, 20, 150, 6, 0.45);
        this.ui.pushFeed(`犬王召唤了 ${EXTRACTION_HOUNDMASTER_SUMMON_COUNT} 只猎犬`, boss.accent);
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 2 ? EXTRACTION_HOUNDMASTER_SUMMON_INTERVAL * 0.7 : EXTRACTION_HOUNDMASTER_SUMMON_INTERVAL;
      }
      return;
    }
    if (boss.action === 'pounce') {
      // 0.5 秒蓄力后扑向主角当前位置，落点产生 0.4 秒预警的圆形扑击范围。
      if (!boss.fired && boss.actT >= 0.5) {
        boss.fired = true;
        const tx = this.player.x;
        const ty = this.player.y;
        const angle = Math.atan2(ty - boss.y, tx - boss.x);
        const leap = Math.min(210, Math.max(0, d - 64));
        boss.x = clamp(boss.x + Math.cos(angle) * leap, FIELD.left + boss.r + 20, FIELD.right - boss.r - 20);
        boss.y = clamp(boss.y + Math.sin(angle) * leap, FIELD.top + boss.r + 30, FIELD.bottom - boss.r - 20);
        this.addHazard({
          mode: 'explode',
          sub: 'slam',
          x: tx,
          y: ty,
          r: 84,
          delay: 0.4,
          damage: EXTRACTION_HOUNDMASTER_POUNCE_DAMAGE * dmgScale,
          color: boss.accent,
          sourceId: -1,
        });
        this.spawnRingFx(tx, ty, boss.accent, 18, 90, 5, 0.4);
        this.audio.play('dash');
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 2 ? 1.0 : 1.5;
      }
      return;
    }
    if (boss.action === 'roar') {
      if (!boss.fired && boss.actT >= 0.45) {
        boss.fired = true;
        this.audio.play('bossRoar');
        this.addShake(10, 0.3);
        this.spawnRingFx(boss.x, boss.y, boss.accent, 40, EXTRACTION_HOUNDMASTER_ROAR_RADIUS, 9, 0.5);
        // 咆哮会打断 240 半径内主角正在进行的搜刮/撤离读条。
        if (this.extractionChannel && dist(this.player.x, this.player.y, boss.x, boss.y) <= EXTRACTION_HOUNDMASTER_ROAR_RADIUS) {
          this.extractionChannel = null;
          this.clearExtractionChannelRings();
          this.setExtractionHint('犬王咆哮 · 读条被打断', 2.6);
          this.ui.pushFeed('犬王咆哮打断了读条！', COLORS.crimson);
        }
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 2 ? 1.4 : 2.0;
      }
      return;
    }
    // 阶段切换等其余动作：到时后回到待机。
    if (boss.actT >= boss.actDur) {
      boss.action = 'idle';
      boss.actT = 0;
      boss.cd = 1.2;
    }
  }

  // 悬赏目标伏诛：掉落 1 件 bossMinRarity 以上的装备（收入背包）与金币（直接入账）。
  private onExtractionTargetKilled(enemy: Enemy): void {
    const ex = this.config.rules.extraction;
    const minRarity = bountyTargetMinRarity(ex);
    const item = generateLootItem(
      this.rng,
      2 + this.extractionRaid,
      this.config.loot.eliteLuck + (this.ruleBonus.lootLuck ?? 0),
      minRarity,
      undefined,
      this.config,
      this.lootGenOptions(),
    );
    this.ui.showAnnounce('悬赏目标伏诛', `${item.name} 已收入行囊 · 剩余目标 ${this.bountyTargetsLeft}`, COLORS.goldBright, 1.6, false);
    this.storeExtractionLoot(item, '悬赏目标');
    const gold = extractionTargetGold(this.extractionRaid);
    this.player.gold += gold;
    this.addFloatText(enemy.x, enemy.y - 30, `+${gold}`, 'heal');
    this.audio.play('gold');
    if (this.bountyTargetsLeft <= 0) this.ui.pushFeed('本局悬赏目标已全部伏诛', COLORS.gold);
  }

  // 猎场主被击杀：必掉 1 件 bossMinRarityOnKill 以上装备与金币，并把 1 个未搜刮点升级为传说品质。
  private onExtractionHoundmasterKilled(boss: BossState): void {
    const ex = this.config.rules.extraction;
    const minRarity = bountyTargetMinRarity(ex);
    const item = generateLootItem(
      this.rng,
      4 + this.extractionRaid,
      this.config.loot.bossLuck + (this.ruleBonus.lootLuck ?? 0),
      minRarity,
      undefined,
      this.config,
      this.lootGenOptions(),
    );
    this.ui.showAnnounce('猎场主伏诛', `${item.name} 已收入行囊 · 一处搜刮点升格为传说`, COLORS.goldBright, 1.8, true);
    this.storeExtractionLoot(item, '猎场主');
    const gold = extractionHoundmasterGold(this.extractionRaid);
    this.player.gold += gold;
    this.addFloatText(boss.x, boss.y - 40, `+${gold}`, 'heal');
    this.ui.pushFeed(`猎场主掉落 · 金币 +${gold}`, COLORS.gold);
    this.audio.play('gold');
    const candidates = this.extractionLoot
      .map((point, index) => ({ point, index }))
      .filter((entry) => !entry.point.looted);
    if (candidates.length > 0) {
      const target = candidates[this.rng.int(0, candidates.length - 1)];
      target.point.rarity = 4;
      target.point.tier = lootChannelTier(4);
      this.redrawExtractionLootPoint(target.point, target.index);
      this.spawnRingFx(target.point.x, target.point.y, this.config.loot.rarities[4]?.color ?? COLORS.gold, 22, 110, 6, 0.6);
      this.ui.pushFeed(
        `搜刮点 ${target.index + 1} 升格为传说宝箱（读条 ${lootChannelDuration(2, ex, this.ruleBonus.channelSpeedPct ?? 0).toFixed(2)} 秒）`,
        COLORS.goldBright,
      );
    }
  }

  // 结束当前突袭：成功撤离则结算带出并进入营地或下一突袭/通关；阵亡或超时则按阵亡规则结算并结束本局。
  private finishExtractionRaid(success: boolean): void {
    if (this.state !== 'playing') return;
    const ex = this.config.rules.extraction;
    this.extractionChannel = null;
    this.clearExtractionChannelRings();
    const bonus = {
      extractGoldPct: this.ruleBonus.extractGoldPct ?? 0,
      extractGoldLossPct: this.ruleBonus.extractGoldLossPct ?? 0,
    };
    const safeCount = this.extractionSafe.length;
    if (success) {
      const settlement = resolveExtractionSettlement(
        { bag: this.extractionBag, safe: this.extractionSafe, gold: this.player.gold, insured: this.extractionInsured, elapsed: this.extractionRaidElapsed },
        ex,
        bonus,
        'extracted',
      );
      // 带出的物品并入装备与行囊，结算金币与经验直接发放。
      for (const item of settlement.broughtOut) this.acquireItem(item);
      this.player.gold += settlement.goldReward;
      this.addXp(settlement.xp);
      this.extractionDone += 1;
      // 悬赏圣遗物：每次成功撤离获得下一枚圣遗物，三次撤离逐步凑齐遗物池。
      this.grantTemplateRelic();
      this.extractionSettlement = settlement;
      this.extractionSettlementView = this.buildExtractionSettlementView(settlement, safeCount);
      this.extractionBag = [];
      this.extractionSafe = [];
      this.extractionInsured = false;
      this.rememberExtractionTargets();
      this.ui.pushFeed(
        `${settlement.earlyBonus > 0 ? '抢先撤离' : '撤离成功'} · 带出 ${settlement.broughtOut.length} 件（估值 ${settlement.broughtValue}）· 金币 +${settlement.goldReward}${settlement.earlyBonus > 0 ? `（含抢先 +${settlement.earlyBonus}）` : ''} · 经验 +${settlement.xp}`,
        EXTRACTION_CHANNEL_COLORS.extract,
      );
      this.flashScreen(0.2, EXTRACTION_CHANNEL_COLORS.extract);
      this.audio.play('victory');
      if (this.extractionDone >= Math.max(1, ex.raidsToWin)) {
        this.endRun(true);
        return;
      }
      if (ex.campEnabled) {
        this.openExtractionCamp();
        return;
      }
      this.extractionRaid += 1;
      this.startExtractionRaid();
      return;
    }
    // 阵亡 / 超时：保留安全箱、未流失背包与保险返还物品，扣除 20% 金币（亡命徒可减半）。
    const settlement = resolveExtractionSettlement(
      { bag: this.extractionBag, safe: this.extractionSafe, gold: this.player.gold, insured: this.extractionInsured, elapsed: this.extractionRaidElapsed },
      ex,
      bonus,
      'dead',
    );
    for (const item of settlement.kept) this.acquireItem(item);
    this.player.gold = Math.max(0, this.player.gold - settlement.goldLost);
    if (settlement.xp > 0) this.addXp(settlement.xp);
    this.extractionSettlement = settlement;
    this.extractionSettlementView = this.buildExtractionSettlementView(settlement, safeCount);
    this.extractionBag = [];
    this.extractionSafe = [];
    this.extractionInsured = false;
    this.extractionKeptTargets = [];
    this.ui.pushFeed(
      `阵亡 · 流失 ${settlement.lost.length} 件（估值 ${settlement.lostValue}）· 保留 ${settlement.kept.length} 件 · 金币 -${settlement.goldLost}`,
      COLORS.crimson,
    );
    if (!this.defeatCause) this.defeatCause = '突袭中止，未能撤离';
    this.endRun(false);
  }

  // 构造结算页三栏视图（带出 / 流失 / 保留）与摘要行。
  private buildExtractionSettlementView(settlement: ExtractionSettlement, safeCount: number): ExtractionSettlementView {
    const success = settlement.outcome === 'extracted';
    const insuredCount = settlement.insuranceReturned.length;
    const safeKeep = success ? safeCount : Math.min(safeCount, Math.max(0, settlement.kept.length - insuredCount));
    const keptBag = Math.max(0, settlement.kept.length - safeKeep - insuredCount);
    const columns = [
      {
        title: '带出',
        color: EXTRACTION_CHANNEL_COLORS.extract,
        lines: success
          ? [
              `${settlement.broughtOut.length} 件 · 估值 ${settlement.broughtValue}`,
              settlement.earlyBonus > 0
                ? `金币 +${settlement.goldReward}（抢先 +${settlement.earlyBonus}）· 经验 +${settlement.xp}`
                : `金币 +${settlement.goldReward} · 经验 +${settlement.xp}`,
            ]
          : ['未能撤离 · 0 件', '金币 +0'],
      },
      {
        title: '流失',
        color: 0xff8a7a,
        lines: success
          ? ['无流失', '金币 −0']
          : [`${settlement.lost.length} 件 · 估值 ${settlement.lostValue}`, `金币 −${settlement.goldLost}`],
      },
      {
        title: '保留',
        color: COLORS.gold,
        lines: success
          ? ['全部带出并并入行囊', `安全箱 ${safeCount} 件随行带出`]
          : [`${settlement.kept.length} 件 · 安全箱 ${safeKeep} · 保险 ${insuredCount} · 背包 ${keptBag}`, `估值 ${settlement.keptValue} · 经验 +${settlement.xp}`],
      },
    ];
    const summary = success
      ? `${settlement.earlyBonus > 0 ? `抢先撤离（额外金币 +${settlement.earlyBonus}）` : '撤离成功'} · 第 ${this.extractionDone} / ${this.config.rules.extraction.raidsToWin} 次 · 带出估值 ${settlement.broughtValue}`
      : `阵亡 · 第 ${this.extractionRaid} / ${this.config.rules.extraction.raidsToWin} 次突袭 · 流失估值 ${settlement.lostValue}`;
    return { outcome: settlement.outcome, columns, summary };
  }

  // 打开营地：撤离成功后进入，可用金币购买回血药剂、背包/安全箱扩容与保险。
  private openExtractionCamp(): void {
    this.state = 'camp';
    this.attackHeld = false;
    this.choiceIndex = 0;
    this.padNavX = 0;
    this.audio.play('portal');
    this.showExtractionCampPanel();
  }

  // 汇总营地购买所需的玩家状态快照。
  private extractionCampState() {
    return {
      gold: this.player.gold,
      hp: this.player.hp,
      maxHp: this.stats.maxHp,
      insured: this.extractionInsured,
      bagUpgradeLevel: this.extractionBagUpgrade,
      safeUpgradeLevel: this.extractionSafeUpgrade,
      // 安全箱恩赐加成随营地状态一并传入，保证扩容提示与实际容量一致。
      safeSlotsBonus: Math.max(0, this.ruleBonus.safeSlotsBonus ?? 0),
    };
  }

  // 构造并显示营地面板：前 4 张为四项消费，第 5 张为出发前往下一次突袭。
  private showExtractionCampPanel(): void {
    const ex = this.config.rules.extraction;
    const state = this.extractionCampState();
    const offers = campOffers(ex, state);
    const bagCap = this.extractionBagCap();
    const safeCap = this.extractionSafeCap();
    const colors: Record<CampActionId, number> = {
      heal: COLORS.green,
      bagUpgrade: COLORS.teal,
      safeUpgrade: 0x78c6ff,
      insure: COLORS.gold,
    };
    const glyphs: Record<CampActionId, string> = { heal: '药', bagUpgrade: '包', safeUpgrade: '箱', insure: '险' };
    const cards = offers.map((offer) => {
      let name = '';
      let desc = '';
      let flavor = '';
      if (offer.id === 'heal') {
        name = '回血药剂';
        desc = `回复 ${campHealAmount(state.maxHp)} 生命（${Math.ceil(state.hp)}/${Math.round(state.maxHp)}）`;
        flavor = '营地里永远温着一锅苦药，猎人管它叫「第二条命」。';
      } else if (offer.id === 'bagUpgrade') {
        name = '背包扩容';
        desc = offer.cost === null ? `背包已达上限 ${bagCap} 格` : `背包 +2 格（${bagCap} → ${bagCap + 2}）`;
        flavor = '多缝一条背带，就能多带一件值钱的东西回来。';
      } else if (offer.id === 'safeUpgrade') {
        name = '安全箱扩容';
        desc = offer.cost === null ? `安全箱已达上限 ${safeCap} 格` : `安全箱 +2 格（${safeCap} → ${safeCap + 2}）`;
        flavor = '焊死的铁盒里，只装死了也不会掉的那几件。';
      } else {
        name = '悬赏保险';
        desc = state.insured
          ? '下次突袭已投保'
          : `阵亡返还 ${Math.round(clamp(ex.insureReturnPct, 0, 1) * 100)}% 流失物品（下次突袭生效）`;
        flavor = '营地的账房先生只认金子，但办事还算牢靠。';
      }
      return {
        key: String(offer.id),
        name,
        glyph: glyphs[offer.id],
        color: colors[offer.id],
        desc,
        flavor,
        tag: offer.cost === null ? '已满级' : offer.reason || `${offer.cost} 金`,
        actionLabel: offer.available ? '购买' : offer.reason || '不可购买',
      };
    });
    cards.push({
      key: 'leave',
      name: '出发突袭',
      glyph: '行',
      color: COLORS.emberBright,
      desc: `前往第 ${this.extractionRaid + 1} / ${ex.raidsToWin} 次突袭`,
      flavor: '灯还亮着，废墟里的箱子不会自己长腿跑掉。',
      tag: '出发',
      actionLabel: '出发',
    });
    // 重建卡片后 ui.showChoice 会把高亮复位到首项，这里同步复位内部索引，避免回车/手柄按旧索引重复购买。
    this.choiceIndex = 0;
    this.ui.showChoice(
      {
        tag: '猎人营地',
        title: `第 ${this.extractionDone} / ${ex.raidsToWin} 次撤离成功 · 整顿行囊`,
        subtitle: `金币 ${this.player.gold} · 生命 ${Math.ceil(this.player.hp)}/${Math.round(this.stats.maxHp)} · 背包 ${this.extractionBag.length}/${bagCap} · 安全箱 ${this.extractionSafe.length}/${safeCap} · ${this.extractionInsured ? '已投保' : '未投保'}`,
        accent: COLORS.gold,
        choices: cards,
        footer: '数字键 / 方向键选择 · 回车确认 · 购买后留在营地 · Esc 直接出发',
      },
      (index) => this.chooseCamp(index),
    );
  }

  // 处理营地面板选择：0–3 购买对应项目并刷新面板，最后一项（或 Esc）出发进入下一次突袭。
  private chooseCamp(index: number): void {
    if (this.state !== 'camp') return;
    const ex = this.config.rules.extraction;
    const count = this.ui.getChoiceCount();
    if (index < 0 || index >= count - 1) {
      this.leaveExtractionCamp();
      return;
    }
    const ids: CampActionId[] = ['heal', 'bagUpgrade', 'safeUpgrade', 'insure'];
    const id = ids[index];
    if (!id) return;
    const result = campPurchase(ex, this.extractionCampState(), id);
    if (!result.ok) {
      this.ui.pushFeed(`营地：${result.message}`, COLORS.muted);
      this.audio.play('click');
      return;
    }
    this.player.gold = result.state.gold;
    let campMessage = result.message;
    if (id === 'heal') {
      // 营地治疗同样走 healPlayerHp，让枯血税等治疗惩罚与封顶规则生效，并按实际回复量更新提示。
      const rawHeal = Math.max(0, result.state.hp - this.player.hp);
      const healed = this.healPlayerHp(rawHeal);
      campMessage = `生命 +${healed}`;
    }
    if (id === 'bagUpgrade') this.extractionBagUpgrade = result.state.bagUpgradeLevel;
    if (id === 'safeUpgrade') this.extractionSafeUpgrade = result.state.safeUpgradeLevel;
    if (id === 'insure') this.extractionInsured = result.state.insured;
    this.ui.pushFeed(`营地消费 · ${campMessage}（-${result.cost} 金）`, COLORS.gold);
    this.audio.play(id === 'heal' ? 'heal' : 'gold');
    this.showExtractionCampPanel();
  }

  // 离开营地：关闭面板并开始下一次突袭（第 extractionRaid + 1 次）。
  private leaveExtractionCamp(): void {
    if (this.state !== 'camp') return;
    this.ui.hideChoice();
    this.state = 'playing';
    this.attackHeld = false;
    this.extractionRaid += 1;
    this.audio.play('click');
    this.startExtractionRaid();
  }

  // 搜打撤 HUD 目标：突袭轮次与倒计时标题 + 随状态变化的副标题（读条/搜刮提示/背包估值）。
  private buildExtractionObjective(): Partial<Pick<HudState, 'objectiveTitle' | 'objectiveSub' | 'objectiveCompact' | 'objectiveRatio' | 'objectiveColor'>> {
    const rules = this.config.rules;
    const ex = rules.extraction;
    const remain = Math.max(0, this.extractionRaidLeft);
    const bagCap = this.extractionBagCap();
    const safeCap = this.extractionSafeCap();
    const bagValue = extractionBagValue(this.extractionBag);
    const lossValue = Math.round(bagValue * clamp(ex.deathDropPct, 0, 1));
    let sub = '';
    const channel = this.extractionChannel;
    // 抢先撤离窗口：剩余早鸟时间与额外金币比例，窗口结束后不再提示。
    const earlyLeft = Math.max(0, Math.max(0, ex.raidSeconds) * EXTRACTION_EARLY_RATIO - this.extractionRaidElapsed);
    const earlyActive = isEarlyExtractionWindow(ex, this.extractionRaidElapsed);
    const earlyPct = Math.round(EXTRACTION_EARLY_BONUS_PCT * 100);
    if (channel) {
      const seconds = channelRemaining(channel).toFixed(1);
      sub =
        channel.kind === 'loot'
          ? `搜刮中 ${seconds}s · 受击回退 ${Math.round(clamp(ex.channelInterruptPct, 0, 1) * 100)}%`
          : earlyActive
            ? `撤离中 ${seconds}s · 留在圈内 · 抢先 +${earlyPct}% 金币`
            : `撤离中 ${seconds}s · 留在圈内`;
    } else {
      const nearLoot = this.nearestExtractionLootIndex();
      const nearExit = this.extractionExits.find((exit) => dist(this.player.x, this.player.y, exit.x, exit.y) <= exit.r + 60);
      if (nearLoot >= 0) {
        const point = this.extractionLoot[nearLoot];
        const tierNames = ['普通', '稀有', '传说'];
        sub = `按 F 搜刮 ${tierNames[point.tier]}箱（${lootChannelDuration(point.tier, ex, this.ruleBonus.channelSpeedPct ?? 0).toFixed(2)} 秒）`;
      } else if (nearExit) {
        sub = earlyActive
          ? `站进撤离圈 ${extractChannelDuration(ex, this.ruleBonus.extractChannelSpeedPct ?? 0).toFixed(1)} 秒可撤离 · 抢先 +${earlyPct}% 剩 ${formatCountdown(earlyLeft)}`
          : `站进撤离圈 ${extractChannelDuration(ex, this.ruleBonus.extractChannelSpeedPct ?? 0).toFixed(1)} 秒可撤离`;
      } else if (this.extractionHint) {
        sub = this.extractionHint;
      } else if (earlyActive) {
        sub = `抢先撤离窗口 ${formatCountdown(earlyLeft)} · 金币 +${earlyPct}% · 背包 ${this.extractionBag.length}/${bagCap} · 估值 ${bagValue}`;
      } else {
        sub = `背包 ${this.extractionBag.length}/${bagCap} · 估值 ${bagValue} · 阵亡损 ${lossValue}`;
      }
    }
    const warn = remain <= Math.max(0, ex.raidSeconds) * EXTRACTION_RAID_WARN_RATIO;
    return {
      objectiveTitle: `突袭 ${this.extractionRaid} / ${ex.raidsToWin} · ${formatCountdown(remain)}`,
      objectiveSub: sub,
      // 首领血条面板宽度有限：保留突袭轮次、倒计时与背包/安全箱占用，去掉「背包」「安全箱」与多余分隔符。
      objectiveCompact: `突袭 ${this.extractionRaid}/${ex.raidsToWin} ${formatCountdown(remain)} · 包${this.extractionBag.length}/${bagCap} 箱${this.extractionSafe.length}/${safeCap}`,
      objectiveRatio: 1 - remain / Math.max(1, ex.raidSeconds),
      objectiveColor: warn ? COLORS.crimson : COLORS.gold,
    };
  }

  // 汇总搜打撤调试状态：轮次、时钟、背包/安全箱、读条、点位、悬赏目标与结算。
  private buildExtractionDebugState() {
    const ex = this.config.rules.extraction;
    const channel = this.extractionChannel;
    return {
      enabled: this.isExtractionMode(),
      raid: this.extractionRaid,
      raidsToWin: ex.raidsToWin,
      extractionsDone: this.extractionDone,
      raidElapsed: Number(this.extractionRaidElapsed.toFixed(2)),
      raidLeft: Number(this.extractionRaidLeft.toFixed(2)),
      raidSeconds: ex.raidSeconds,
      earlyWindow: isEarlyExtractionWindow(ex, this.extractionRaidElapsed),
      earlyLeft: Number(Math.max(0, Math.max(0, ex.raidSeconds) * EXTRACTION_EARLY_RATIO - this.extractionRaidElapsed).toFixed(2)),
      earlyBonusPct: EXTRACTION_EARLY_BONUS_PCT,
      channel: channel
        ? {
            kind: channel.kind,
            index: channel.index,
            progress: Number(channel.progress.toFixed(3)),
            duration: Number(channel.duration.toFixed(3)),
            remaining: channelRemaining(channel),
          }
        : null,
      bag: this.extractionBag.map((item) => ({ id: item.id, name: item.name, rarity: item.rarity, value: extractionItemValue(item) })),
      safe: this.extractionSafe.map((item) => ({ id: item.id, name: item.name, rarity: item.rarity, value: extractionItemValue(item) })),
      bagCap: this.extractionBagCap(),
      safeCap: this.extractionSafeCap(),
      bagValue: extractionBagValue(this.extractionBag),
      safeValue: extractionBagValue(this.extractionSafe),
      deathLossValue: Math.round(extractionBagValue(this.extractionBag) * clamp(ex.deathDropPct, 0, 1)),
      goldLoss: Math.round(this.player.gold * clamp(ex.deathGoldLossPct + (this.ruleBonus.extractGoldLossPct ?? 0), 0, 1)),
      insured: this.extractionInsured,
      bagUpgrade: this.extractionBagUpgrade,
      safeUpgrade: this.extractionSafeUpgrade,
      lootPoints: this.extractionLoot.map((point, index) => ({
        index,
        x: point.x,
        y: point.y,
        rarity: point.rarity,
        tier: point.tier,
        looted: point.looted,
      })),
      exits: this.extractionExits.map((exit, index) => ({ index, x: exit.x, y: exit.y, r: exit.r })),
      targetsLeft: this.bountyTargetsLeft,
      targetIds: [...this.bountyTargetIds],
      houndSpawned: this.extractionHoundSpawned,
      boss: this.boss
        ? { kind: this.boss.kind, hp: Math.round(this.boss.hp), maxHp: this.boss.maxHp, phase: this.boss.phase, action: this.boss.action }
        : null,
      hint: this.extractionHint,
      settlement: this.extractionSettlement
        ? {
            outcome: this.extractionSettlement.outcome,
            broughtOut: this.extractionSettlement.broughtOut.length,
            lost: this.extractionSettlement.lost.length,
            kept: this.extractionSettlement.kept.length,
            insuranceReturned: this.extractionSettlement.insuranceReturned.length,
            goldReward: this.extractionSettlement.goldReward,
            earlyBonus: this.extractionSettlement.earlyBonus,
            goldLost: this.extractionSettlement.goldLost,
            xp: this.extractionSettlement.xp,
          }
        : null,
      settlementView: this.extractionSettlementView,
      campOpen: this.state === 'camp',
    };
  }

  // 统计当前仍存活并已退出出生状态的怪物数量。
  private aliveEnemyCount(): number {
    let total = 0;
    for (const enemy of this.enemies) if (enemy.alive) total += 1;
    return total;
  }

  // ---------------------------------------------------------------------------
  // 赌坊（gamble）：21 点赌桌、连杀老虎机、倍率与破产保护
  // ---------------------------------------------------------------------------

  // 是否处于赌坊模式：玩法为 gamble 且 gamble 规则组启用（enabled=false 时退化为普通波次玩法）。
  private isGambleMode(): boolean {
    return this.config.rules.mode === 'gamble' && isRuleGroupActive(this.config.rules, 'gamble');
  }

  // 重置赌坊运行时状态：新一局开始与清场时调用，清空对局、计时器、护盾与临时增益。
  private resetGambleState(): void {
    const rules = this.config.rules.gamble;
    this.gambleMult = Math.min(rules.multStart, rules.multMax);
    this.gambleKills = 0;
    this.gambleTable = null;
    this.gambleTableKind = 'none';
    this.gambleBetIndex = 0;
    this.gambleResultIndex = 0;
    this.gambleWins = 0;
    this.gambleNextWinBonusPct = 0;
    this.gambleLossShieldPct = 0;
    this.gambleDoubleNextWin = false;
    this.gambleLastBonusNote = '';
    this.gambleLossStreak = 0;
    this.gambleBankruptUsed = false;
    this.gambleSpinCount = 0;
    this.gambleSlotSpin = null;
    this.gambleSlotQueue = [];
    this.gambleAttackBuffT = 0;
    this.gambleWaveAttackPct = 0;
    this.gambleWaveDrPct = 0;
    this.gambleShield = 0;
    this.gambleCurseWave = false;
    this.gambleCurseNext = false;
    this.gambleCurseActive = false;
    this.gambleStolenGold = 0;
    this.gambleStealDeadline = 0;
    this.gambleHands = 0;
    this.gambleNet = 0;
  }

  // 升级三选一允许出现的专属恩赐编号：模板内所有无前置条件的专属恩赐 + 赌坊模式额外放开赌坊专属恩赐。
  private levelUpExclusiveIds(): readonly string[] {
    const ids = new Set<string>();
    for (const boon of this.config.boons) {
      if (boon.exclusive && !(boon.requires && boon.requires.length > 0)) ids.add(boon.id);
    }
    if (this.isGambleMode()) {
      for (const id of GAMBLE_EXCLUSIVE_IDS) ids.add(id);
    }
    return [...ids];
  }

  // 组装赌桌结算上下文：当前规则、倍率与规则恩赐加成。
  private gambleContext(): GambleContext {
    return { rules: this.config.rules.gamble, mult: this.gambleMult, bonus: this.ruleBonus };
  }

  // 开始/切换独立赌桌：teaching 为开局免费教学局，run 为正式赌局；全程停留在赌桌，不进入波次战斗。
  private startCasinoTable(kind: 'teaching' | 'run'): void {
    if (this.state !== 'playing' && this.state !== 'gamble') return;
    const rules = this.config.rules.gamble;
    this.gambleTableKind = kind;
    this.gambleTable = kind === 'teaching' ? startTeachingHand() : null;
    this.gambleBetIndex = 0;
    this.gambleResultIndex = 0;
    this.gambleLastBonusNote = '';
    this.attackHeld = false;
    this.padNavX = 0;
    this.state = 'gamble';
    this.heroVis.view.visible = false;
    this.audio.play('portal');
    if (kind === 'teaching') {
      this.ui.pushFeed('命运赌坊 · 教学局：免费 10 押注演示，熟悉要牌 / 停牌 / 翻倍 / 收手', 0xffcf5c);
    } else {
      this.ui.pushFeed(`命运赌坊开桌 · 目标 ${casinoGoalChips(rules)} 筹码 · 最多 ${casinoMaxHands(rules)} 手`, 0xffcf5c);
    }
    this.showGambleTable();
  }

  // 打开赌桌入口（教学局或正式赌局）；兼容旧的 interval 参数，统一按正式赌局处理。
  private openGambleTable(kind: 'teaching' | 'run' | 'interval'): void {
    if (this.state !== 'playing' && this.state !== 'gamble') return;
    this.startCasinoTable(kind === 'teaching' ? 'teaching' : 'run');
  }

  // 构建赌桌视图并交给界面渲染；每次押注、出牌或结算后刷新。
  private showGambleTable(): void {
    const rules = this.config.rules.gamble;
    const bonus = pickGambleBonus(this.ruleBonus);
    const table = this.gambleTable;
    const gold = this.player.gold;
    const options = gambleBetOptions(rules, gold);
    const betIndex = options.length > 0 ? clamp(this.gambleBetIndex, 0, options.length - 1) : 0;
    this.gambleBetIndex = betIndex;
    const optionList = table && table.phase === 'result' ? this.gambleResultOptions() : [];
    const optionIndex = optionList.length > 0 ? clamp(this.gambleResultIndex, 0, optionList.length - 1) : 0;
    const playerValue = table ? handTotal(table.playerCards) : 0;
    const dealerHidden = Boolean(table && table.phase === 'player');
    const dealerValue = table ? (dealerHidden ? handTotal(table.dealerCards.slice(0, 1)) : handTotal(table.dealerCards)) : 0;
    const toView = (card: GambleCard, hidden: boolean): GambleCardView => ({
      rank: card.rank,
      suit: GAMBLE_SUIT_GLYPHS[card.suit],
      red: isRedGambleCard(card),
      hidden,
    });
    const bet = table ? table.bet : options[betIndex] ?? 0;
    const stake = table ? table.stake : bet;
    const teaching = table ? table.teaching : this.gambleTableKind === 'teaching';
    const goal = casinoGoalChips(rules);
    const maxHands = casinoMaxHands(rules);
    const hands = this.gambleHands;
    const wins = this.gambleWins;
    const slotEvery = casinoSlotEvery(rules);
    const bonusParts: string[] = [];
    if (this.gambleNextWinBonusPct > 0) bonusParts.push(`剑势 胜局 +${Math.round(this.gambleNextWinBonusPct * 100)}% 押注`);
    if (this.gambleDoubleNextWin) bonusParts.push('星光 胜局收益翻倍');
    if (this.gambleLossShieldPct > 0) bonusParts.push(`盾护 败局返还 ${Math.round(this.gambleLossShieldPct * 100)}% 押注`);
    const bonusLine = bonusParts.join(' · ');
    const hint = !table
      ? `← → 选择押注档位 · 回车 / 空格 发牌 · Esc ${gold >= goal ? '兑现离场' : '提前离场'}`
      : table.phase === 'player'
        ? canHitGamble(table)
          ? 'A 要牌 · D 停牌 · F 翻倍 · S 收手'
          : '已达 21 点，要牌已锁定 · D 停牌 · S 收手'
        : '← → 选择 · 回车 确认';
    const introLine = teaching
      ? '开局教学局 · 固定 10 押注免费演示：你 19 点对庄家 16 点，无论怎么选都会赢'
      : `目标 ${goal} 筹码 · 第 ${Math.min(maxHands, hands + 1)} / ${maxHands} 手 · 每 ${slotEvery} 场胜利转一次老虎机${bonusLine ? ` · 下一手加成：${bonusLine}` : ''}`;
    const view: GambleTableView = {
      phase: table ? table.phase : 'bet',
      teaching,
      gold,
      mult: this.gambleMult,
      wave: Math.max(1, this.wave),
      goal,
      hands,
      maxHands,
      wins,
      slotEvery,
      winsToSlot: casinoSlotWinsCountdown(wins, rules),
      nextWinBonusPct: this.gambleNextWinBonusPct,
      lossShieldPct: this.gambleLossShieldPct,
      doubleNextWin: this.gambleDoubleNextWin,
      bonusLine,
      betOptions: options,
      betIndex,
      bet,
      stake,
      playerCards: table ? table.playerCards.map((card) => toView(card, false)) : [],
      dealerCards: table ? table.dealerCards.map((card, index) => toView(card, dealerHidden && index === 1)) : [],
      playerValue,
      dealerValue,
      dealerHidden,
      outcome: table?.outcome ?? null,
      resultTitle: table && table.phase === 'result' ? this.gambleOutcomeTitle(table) : '',
      resultDetail: table && table.phase === 'result' ? this.gambleOutcomeDetail(table) : '',
      payout: table?.payout ?? 0,
      net: table?.net ?? 0,
      canHit: table ? canHitGamble(table) : false,
      canDouble: table ? canDoubleGamble(table, rules, gold) : false,
      canSurrender: table ? canSurrenderGamble(table) : false,
      surrenderRate: gambleSurrenderRate(rules, playerValue) + bonus.cashOutKeepPct,
      options: optionList,
      optionIndex,
      hint,
      introLine,
    };
    this.ui.showGambleTable(view, (cmd) => this.handleGambleCommand(cmd));
  }

  // 21 点结果标题（教学局特殊标注）。
  private gambleOutcomeTitle(table: GambleHandState): string {
    const prefix = table.teaching ? '教学局 · ' : '';
    switch (table.outcome) {
      case 'blackjack':
        return `${prefix}黑杰克！`;
      case 'win':
        return `${prefix}胜利`;
      case 'push':
        return `${prefix}平局`;
      case 'lose':
        return `${prefix}落败`;
      case 'bust':
        return `${prefix}爆牌`;
      case 'surrender':
        return `${prefix}收手`;
      default:
        return '';
    }
  }

  // 21 点结果说明：双方点数、返还与净收益，平局改判胜、收手赔率与老虎机下一手加成会单独注明。
  private gambleOutcomeDetail(table: GambleHandState): string {
    const pv = handTotal(table.playerCards);
    const dv = handTotal(table.dealerCards);
    const bonus = pickGambleBonus(this.ruleBonus);
    const netText = `${table.net >= 0 ? '+' : ''}${table.net}`;
    let detail = '';
    switch (table.outcome) {
      case 'blackjack':
        detail = `起手 21 点 · 庄家 ${dv} 点 · 返还 ${table.payout} 筹码（净 ${netText}）`;
        break;
      case 'win':
        detail = `${bonus.pushBecomesWin > 0 && pv === dv ? '幸运符改判胜 · ' : ''}你 ${pv} 点 对 庄家 ${dv} 点 · 返还 ${table.payout} 筹码（净 ${netText}）`;
        break;
      case 'push':
        detail = `双方 ${pv} 点 · 退回押注 ${table.payout}`;
        break;
      case 'lose':
        detail = table.payout > 0
          ? `你 ${pv} 点 对 庄家 ${dv} 点 · 盾护返还 ${table.payout} 筹码（净 ${netText}）`
          : `你 ${pv} 点 对 庄家 ${dv} 点 · 失去押注 ${table.stake}`;
        break;
      case 'bust':
        detail = table.payout > 0
          ? `点数 ${pv} 超过 21 · 盾护返还 ${table.payout} 筹码（净 ${netText}）`
          : `点数 ${pv} 超过 21 · 失去押注 ${table.stake}`;
        break;
      case 'surrender': {
        const rate = gambleSurrenderRate(this.config.rules.gamble, pv) + bonus.cashOutKeepPct;
        detail = `${pv} 点收手 · 按 ${rate.toFixed(2)} 倍返还 ${table.payout} 筹码（净 ${netText}）`;
        break;
      }
      default:
        detail = '';
    }
    if (this.gambleLastBonusNote) detail = detail ? `${detail} · ${this.gambleLastBonusNote}` : this.gambleLastBonusNote;
    return detail;
  }

  // 结果阶段可选项：教学局进入正式赌局；正式赌局达成目标可兑现离场，未达成可选择再来一手或提前离场，手数用尽/筹码不足则查看结算。
  private gambleResultOptions(): Array<{ id: string; label: string }> {
    const rules = this.config.rules.gamble;
    const table = this.gambleTable;
    if (table?.teaching) return [{ id: 'continue', label: '进入正式赌局' }];
    const goal = casinoGoalChips(rules);
    const gold = this.player.gold;
    const reached = gold >= goal;
    const canNext = !casinoHandsExhausted(rules, this.gambleHands) && gambleBetOptions(rules, gold).length > 0;
    const options: Array<{ id: string; label: string }> = [];
    if (reached) options.push({ id: 'cashout', label: `兑现离场 · 达成 ${goal} 目标` });
    if (canNext) options.push({ id: 'next', label: reached ? '继续再战' : '再来一手' });
    if (!reached) {
      if (canNext) options.push({ id: 'leave', label: '提前离场' });
      else options.push({ id: 'finish', label: '查看结算' });
    }
    return options;
  }

  // 是否有正在滚动尚未结算的老虎机：结果阶段的离场/下一手操作需等奖励到账，避免丢失筹码或倍率。
  private casinoSpinPending(): boolean {
    const currentPending = Boolean(this.gambleSlotSpin && !this.gambleSlotSpin.applied);
    return currentPending || this.gambleSlotQueue.length > 0;
  }

  // 处理赌桌命令：押注档位切换、发牌、要牌 / 停牌 / 翻倍 / 收手，以及结果后的兑现 / 下一手 / 离场 / 结算。
  private handleGambleCommand(cmd: string): void {
    if (this.state !== 'gamble') return;
    const rules = this.config.rules.gamble;
    const p = this.player;
    if (cmd.startsWith('bet:')) {
      if (this.gambleTable) return;
      const index = Number(cmd.slice(4));
      const options = gambleBetOptions(rules, p.gold);
      if (!Number.isFinite(index) || index < 0 || index >= options.length) return;
      this.gambleBetIndex = index;
      this.audio.play('select');
      this.showGambleTable();
      return;
    }
    if (cmd === 'skip' || cmd === 'leave') {
      // 玩家出牌阶段不允许直接离场，必须先停牌 / 收手 / 翻倍结算本手，避免吞掉已下注筹码。
      if (this.gambleTable && this.gambleTable.phase === 'player') return;
      this.leaveCasinoRun();
      return;
    }
    if (cmd === 'deal') {
      if (this.gambleTable) return;
      const options = gambleBetOptions(rules, p.gold);
      if (options.length === 0) {
        this.ui.pushFeed('筹码不足，无法下注', COLORS.muted);
        return;
      }
      const bet = options[clamp(this.gambleBetIndex, 0, options.length - 1)];
      p.gold = Math.max(0, p.gold - bet);
      this.gambleTable = startGambleHand(this.gambleContext(), this.rng, bet);
      this.gambleResultIndex = 0;
      this.gambleLastBonusNote = '';
      this.audio.play('pickup');
      if (this.gambleTable.phase === 'result') this.finishGambleHand();
      else this.showGambleTable();
      return;
    }
    const table = this.gambleTable;
    if (!table) return;
    if (cmd === 'hit') {
      if (table.phase !== 'player') return;
      // 21 点封顶后禁止继续要牌：命令与按键都在此处拦截，不摸牌、不播音效、不切换场景。
      if (!canHitGamble(table)) {
        this.ui.pushFeed('已达 21 点，不能再要牌', COLORS.muted);
        return;
      }
      gambleHit(table, this.rng, this.gambleContext());
      this.audio.play('select');
      // 要牌后爆牌即结算（outcome 非空），否则停在玩家阶段继续出牌。
      if (table.outcome !== null) this.finishGambleHand();
      else this.showGambleTable();
      return;
    }
    if (cmd === 'stand') {
      if (table.phase !== 'player') return;
      gambleStand(table, this.rng, this.gambleContext());
      this.audio.play('click');
      this.finishGambleHand();
      return;
    }
    if (cmd === 'double') {
      if (table.phase !== 'player') return;
      if (!canDoubleGamble(table, rules, p.gold)) {
        this.ui.pushFeed(p.gold < table.bet ? '筹码不足以翻倍' : '当前不能翻倍', COLORS.muted);
        return;
      }
      // 教学局为免费演示，翻倍加注不再额外扣除筹码。
      if (!table.teaching) p.gold -= table.bet;
      gambleDouble(table, this.rng, this.gambleContext());
      this.audio.play('pickup');
      this.finishGambleHand();
      return;
    }
    if (cmd === 'surrender') {
      if (table.phase !== 'player') return;
      gambleSurrender(table, this.gambleContext());
      this.audio.play('click');
      this.finishGambleHand();
      return;
    }
    if (cmd === 'cashout') {
      if (table.phase !== 'result' || table.teaching) return;
      if (this.casinoSpinPending()) {
        this.ui.pushFeed('老虎机正在结算，请稍候…', COLORS.muted);
        return;
      }
      if (p.gold < casinoGoalChips(rules)) return;
      this.endCasinoRun(true, '');
      return;
    }
    if (cmd === 'finish') {
      if (table.phase !== 'result' || table.teaching) return;
      if (this.casinoSpinPending()) {
        this.ui.pushFeed('老虎机正在结算，请稍候…', COLORS.muted);
        return;
      }
      const goal = casinoGoalChips(rules);
      const gold = p.gold;
      const cause = casinoHandsExhausted(rules, this.gambleHands)
        ? `手数用尽（${this.gambleHands} / ${casinoMaxHands(rules)} 手），筹码 ${gold} 未达目标 ${goal}`
        : `筹码不足，无法继续下注（筹码 ${gold}，目标 ${goal}）`;
      this.endCasinoRun(false, cause);
      return;
    }
    if (cmd === 'next' || cmd === 'continue') {
      if (table.phase !== 'result') return;
      if (this.casinoSpinPending()) {
        this.ui.pushFeed('老虎机正在结算，请稍候…', COLORS.muted);
        return;
      }
      if (table.teaching) {
        // 教学局结算后原地转入正式赌局，不再切入波次战斗。
        this.gambleTable = null;
        this.gambleTableKind = 'run';
        this.gambleBetIndex = 0;
        this.gambleResultIndex = 0;
        this.gambleLastBonusNote = '';
        this.audio.play('click');
        this.ui.pushFeed(`正式赌局开始 · 目标 ${casinoGoalChips(rules)} 筹码 · 最多 ${casinoMaxHands(rules)} 手`, 0xffcf5c);
        this.showGambleTable();
        return;
      }
      if (casinoHandsExhausted(rules, this.gambleHands)) return;
      const options = gambleBetOptions(rules, p.gold);
      if (options.length === 0) {
        this.ui.pushFeed('筹码不足，无法继续下注', COLORS.muted);
        return;
      }
      this.gambleTable = null;
      this.gambleBetIndex = clamp(this.gambleBetIndex, 0, options.length - 1);
      this.gambleResultIndex = 0;
      this.gambleLastBonusNote = '';
      this.audio.play('click');
      this.showGambleTable();
    }
  }

  // 提前离场：已达目标按兑现胜利结算，未达目标按失败结算并记录具体败因；老虎机未结算时等待奖励到账。
  private leaveCasinoRun(): void {
    if (this.state !== 'gamble') return;
    if (this.casinoSpinPending()) {
      this.ui.pushFeed('老虎机正在结算，请稍候…', COLORS.muted);
      return;
    }
    const rules = this.config.rules.gamble;
    const gold = this.player.gold;
    const goal = casinoGoalChips(rules);
    if (gold >= goal) {
      this.endCasinoRun(true, '');
      return;
    }
    this.endCasinoRun(false, `提前离场，筹码 ${gold} 未达目标 ${goal}`);
  }

  // 结束独立赌局：关闭赌桌与老虎机浮层、清理赌桌状态，写入败因并交回通用结算流程。
  private endCasinoRun(victory: boolean, cause: string): void {
    if (this.state !== 'gamble') return;
    this.gambleTable = null;
    this.gambleTableKind = 'none';
    this.gambleBetIndex = 0;
    this.gambleResultIndex = 0;
    this.gambleSlotSpin = null;
    this.gambleSlotQueue = [];
    this.gambleLastBonusNote = '';
    this.attackHeld = false;
    this.ui.hideGambleTable();
    this.defeatCause = cause;
    this.endRun(victory);
  }

  // 结算当前手牌：先应用老虎机留给下一手的剑势 / 盾护 / 星光加成，再派彩、累计手数与净收益、更新连输与破产保护、胜场触发老虎机。
  private finishGambleHand(): void {
    const table = this.gambleTable;
    if (!table) return;
    const rules = this.config.rules.gamble;
    const p = this.player;
    const outcome = table.outcome;
    const isWin = outcome === 'win' || outcome === 'blackjack';
    const isLoss = outcome === 'lose' || outcome === 'bust';
    let bonusNote = '';
    if (!table.teaching) {
      if (isWin) {
        let payout = table.payout;
        if (this.gambleDoubleNextWin) {
          const before = payout;
          payout *= 2;
          bonusNote = `星光翻倍 ${before} → ${payout}`;
        }
        if (this.gambleNextWinBonusPct > 0) {
          const extra = Math.round(table.stake * this.gambleNextWinBonusPct);
          if (extra > 0) {
            payout += extra;
            bonusNote = bonusNote ? `${bonusNote} · 剑势 +${extra}` : `剑势 +${extra}`;
          }
        }
        table.payout = payout;
        table.net = payout - table.stake;
      } else if (isLoss && this.gambleLossShieldPct > 0) {
        const refund = Math.round(table.stake * this.gambleLossShieldPct);
        if (refund > 0) {
          table.payout = refund;
          table.net = refund - table.stake;
          bonusNote = `盾护返还 ${refund}`;
        }
      }
      this.gambleNextWinBonusPct = 0;
      this.gambleLossShieldPct = 0;
      this.gambleDoubleNextWin = false;
    }
    this.gambleLastBonusNote = bonusNote;
    if (table.payout > 0) p.gold += table.payout;
    // 教学局是免费演示，不占用正式赌局的手数预算。
    if (!table.teaching) this.gambleHands += 1;
    this.gambleNet += table.net;
    if (!table.teaching) {
      this.gambleLossStreak = nextGambleLossStreak(this.gambleLossStreak, table.outcome);
      if (shouldGrantBankruptRelief(rules, p.gold, this.gambleLossStreak, this.gambleBankruptUsed, this.ruleBonus)) {
        const relief = bankruptReliefGold(rules, this.ruleBonus);
        p.gold += relief;
        this.gambleBankruptUsed = true;
        this.gambleLossStreak = 0;
        this.ui.pushFeed(`破产保护 · 领取救济金 ${relief} 筹码（每局 1 次）`, COLORS.goldBright);
      }
    }
    this.gambleResultIndex = 0;
    if (outcome === 'blackjack' || outcome === 'win') this.audio.play(outcome === 'blackjack' ? 'rare' : 'gold');
    else if (outcome === 'push' || outcome === 'surrender') this.audio.play('pickup');
    else this.audio.play('playerHurt');
    // 胜场累计与老虎机：正式赌局每场胜利计数，每满 slotEveryWins 场触发一次赌局版老虎机。
    if (!table.teaching && isWin) {
      this.gambleWins += 1;
      if (shouldTriggerCasinoSlot(this.gambleWins, rules)) this.triggerGambleSlot();
      // 赌坊圣遗物：每累计 2 场胜局随老虎机一并获得下一枚圣遗物，强化后续牌局。
      if (this.gambleWins % 2 === 0) this.grantTemplateRelic();
    }
    this.showGambleTable();
  }

  // 旧的离开赌桌入口：独立赌局中按提前离场 / 兑现处理，不再切回波次战斗。
  private closeGambleTable(): void {
    if (this.state !== 'gamble') return;
    this.leaveCasinoRun();
  }

  // 赌桌键盘操作：押注阶段左右换档 / 回车发牌 / Esc 离场；玩家阶段 A 要牌、D 停牌、F 翻倍、S 收手；结果阶段左右选选项 / 回车确认。
  private handleGambleKey(code: string): boolean {
    if (this.state !== 'gamble') return false;
    const table = this.gambleTable;
    if (!table) {
      if (code === 'ArrowLeft' || code === 'KeyA') {
        this.moveGambleBet(-1);
        return true;
      }
      if (code === 'ArrowRight' || code === 'KeyD') {
        this.moveGambleBet(1);
        return true;
      }
      if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        this.handleGambleCommand('deal');
        return true;
      }
      if (code === 'Escape') {
        this.handleGambleCommand('skip');
        return true;
      }
      return false;
    }
    if (table.phase === 'player') {
      if (code === 'KeyA' || code === 'ArrowLeft') {
        // 21 点封顶时命令层会拦截并给出提示，按键仍消费掉，不触发摸牌或任何场景切换。
        this.handleGambleCommand('hit');
        return true;
      }
      if (code === 'KeyD' || code === 'ArrowRight') {
        this.handleGambleCommand('stand');
        return true;
      }
      if (code === 'KeyF') {
        this.handleGambleCommand('double');
        return true;
      }
      if (code === 'KeyS') {
        this.handleGambleCommand('surrender');
        return true;
      }
      return false;
    }
    const options = this.gambleResultOptions();
    const count = Math.max(1, options.length);
    if (code === 'ArrowLeft' || code === 'KeyA') {
      this.gambleResultIndex = (this.gambleResultIndex - 1 + count) % count;
      this.audio.play('select');
      this.showGambleTable();
      return true;
    }
    if (code === 'ArrowRight' || code === 'KeyD') {
      this.gambleResultIndex = (this.gambleResultIndex + 1) % count;
      this.audio.play('select');
      this.showGambleTable();
      return true;
    }
    if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
      const option = options[clamp(this.gambleResultIndex, 0, options.length - 1)];
      if (option) this.handleGambleCommand(option.id);
      return true;
    }
    if (code === 'Escape') {
      // 结果阶段 Esc 仅消费按键：避免误触提前离场或跳过兑现；离场必须用方向键选中对应选项回车确认。
      if (table.teaching) this.handleGambleCommand('continue');
      return true;
    }
    return false;
  }

  // 押注阶段循环切换押注档位。
  private moveGambleBet(delta: number): void {
    const options = gambleBetOptions(this.config.rules.gamble, this.player.gold);
    if (options.length === 0) return;
    this.gambleBetIndex = (this.gambleBetIndex + delta + options.length) % options.length;
    this.audio.play('select');
    this.showGambleTable();
  }

  // 赌坊击杀计数：累计击杀达到 slotEveryKills 的整数倍时滚动老虎机并结算。
  private registerGambleKill(): void {
    if (!this.isGambleMode()) return;
    this.gambleKills += 1;
    if (shouldTriggerGambleSlot(this.gambleKills, this.config.rules.gamble)) this.triggerGambleSlot();
  }

  // 触发一次赌局版老虎机：按累计胜场选权重档位滚动三格符号，首次转动放慢到 1.5 秒并展示符号表。
  // 当前仍有滚动 / 结果展示时新转动进入队列，待当前转动结束后依次播放，避免覆盖未结算的结果。
  private triggerGambleSlot(): void {
    const first = this.gambleSpinCount === 0;
    const rules = this.config.rules.gamble;
    const result = spinCasinoSlot(this.rng, {
      rules,
      hand: Math.max(1, this.gambleHands),
      wins: this.gambleWins,
      chips: Math.max(0, this.player.gold),
      mult: this.gambleMult,
      bonus: this.ruleBonus,
    });
    this.gambleSpinCount += 1;
    const spin = {
      result,
      t: 0,
      duration: first ? GAMBLE_SLOT_FIRST_SPIN_SECONDS : GAMBLE_SLOT_SPIN_SECONDS,
      first,
      applied: false,
      hideT: GAMBLE_SLOT_RESULT_SECONDS,
    };
    if (this.gambleSlotSpin) {
      this.gambleSlotQueue.push(spin);
      return;
    }
    this.gambleSlotSpin = spin;
    this.audio.play('select');
  }

  // 把赌局版老虎机结果落到筹码循环：到账筹码、倍率变化，并把剑势 / 盾护 / 星光加成留给下一手结算。
  private applyGambleSlotResult(result: CasinoSlotResult): void {
    if (result.chips > 0) this.player.gold += result.chips;
    if (result.nextWinBonusPct > 0) {
      this.gambleNextWinBonusPct = Math.min(2, Math.round((this.gambleNextWinBonusPct + result.nextWinBonusPct) * 1000) / 1000);
    }
    if (result.lossShieldPct > 0) {
      this.gambleLossShieldPct = Math.min(2, Math.round((this.gambleLossShieldPct + result.lossShieldPct) * 1000) / 1000);
    }
    if (result.doubleNextWin) this.gambleDoubleNextWin = true;
    this.gambleMult = result.multAfter;
    const feedColor = result.curse ? 0xff5e6c : result.match === 'triple' ? 0xffe066 : result.match === 'pair' ? COLORS.goldBright : COLORS.ice;
    const chipText = result.chips > 0 ? ` · 筹码 +${result.chips}` : '';
    this.ui.pushFeed(`老虎机 ${result.headline} · ${result.summary}${chipText}`, feedColor);
    this.audio.play(result.curse ? 'playerHurt' : result.match === 'triple' ? 'rare' : result.match === 'pair' ? 'gold' : 'pickup');
    // 老虎机结果落地会改变筹码、倍率与下一手加成，刷新赌桌视图与结果选项，避免显示过期。
    if (this.state === 'gamble') this.showGambleTable();
  }

  // 每帧推进老虎机滚动与结果停留计时：滚动结束立即结算奖励，停留结束取出队列中的下一转或清除浮层。
  private updateGambleTimers(dt: number): void {
    if (!this.isGambleMode()) return;
    const spin = this.gambleSlotSpin;
    if (!spin) return;
    if (!spin.applied) {
      spin.t += dt;
      if (spin.t >= spin.duration) {
        spin.t = spin.duration;
        spin.applied = true;
        this.applyGambleSlotResult(spin.result);
      }
    } else {
      spin.hideT -= dt;
      if (spin.hideT <= 0) {
        // 当前转动结果展示结束后从队列取出下一转继续播放；队列为空则清空滚动状态。
        const next = this.gambleSlotQueue.shift();
        if (next) {
          this.gambleSlotSpin = next;
          this.audio.play('select');
        } else {
          this.gambleSlotSpin = null;
        }
      }
    }
  }

  // 组装老虎机 HUD 视图：滚动中三格按确定性序列轮换符号，定格后展示最终符号、标题与效果摘要。
  private buildSlotSpinView(): SlotSpinView | null {
    const spin = this.gambleSlotSpin;
    if (!spin || !this.isGambleMode()) return null;
    const spinning = !spin.applied;
    const result = spin.result;
    const reels = result.symbols.map((id, index) => {
      const symbol = getGambleSymbol(id);
      if (!spinning) return { glyph: symbol?.glyph ?? '?', color: symbol?.color ?? 0xffffff, spinning: false };
      const cycling = GAMBLE_SYMBOLS[Math.floor(spin.t * 24 + index * 3.7 + this.gambleWins) % GAMBLE_SYMBOLS.length];
      return { glyph: cycling.glyph, color: cycling.color, spinning: true };
    });
    const title = spinning ? (spin.first ? '老虎机 · 首次转动' : '老虎机 · 滚动中') : result.headline;
    const detail = spinning
      ? spin.first
        ? '剑 盾 心 币 · 星 骰 · 宝 · 骷：三连同符号触发强力效果，两连触发小效果，骷髅扣倍率'
        : '老虎机滚动中 · 符号组合将带来筹码、倍率或下一手加成'
      : result.summary;
    return {
      reels,
      title,
      detail,
      spinning,
      first: spin.first,
      progress: clamp(spin.t / Math.max(0.01, spin.duration), 0, 1),
    };
  }

  // 赌坊目标面板：标题为波次进度与厄运标记，副标题常驻筹码、倍率与下一次老虎机倒计时。
  private buildGambleObjective(): Partial<Pick<HudState, 'objectiveTitle' | 'objectiveSub' | 'objectiveCompact' | 'objectiveRatio' | 'objectiveColor'>> {
    const rules = this.config.rules.gamble;
    const total = Math.max(1, this.totalWaves());
    const every = gambleSlotEvery(rules);
    const countdown = gambleSlotCountdown(this.gambleKills, rules);
    const multText = `×${this.gambleMult.toFixed(1)}`;
    if (this.state === 'gamble') {
      return {
        objectiveTitle: `命运赌坊 · 第 ${this.wave} / ${total} 波`,
        objectiveSub: `筹码 ${this.player.gold} · 倍率 ${multText} · 正在赌桌`,
        objectiveCompact: `赌桌 · 筹码 ${this.player.gold} · ${multText}`,
        objectiveRatio: clamp(this.wave / total, 0, 1),
        objectiveColor: 0xffcf5c,
      };
    }
    const curseTag = this.gambleCurseActive ? ' · 厄运' : this.gambleCurseWave ? ' · 横财' : '';
    const subParts = [`筹码 ${this.player.gold}`, `倍率 ${multText}`, `下一转 ${countdown}/${every}`];
    if (this.gambleShield > 0) subParts.push(`盾 ${Math.round(this.gambleShield)}`);
    const progress = this.waveActive && this.waveTotal > 0 ? 1 - this.remainingInWave() / this.waveTotal : 0;
    // 与默认分支同口径：双王幸存者狂暴时在紧凑目标中常驻显示狂暴标识。
    const twinEnrageLabel = this.config.rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';
    const twinTag = this.twinEnraged ? ` · ${twinEnrageLabel}` : '';
    return {
      objectiveTitle: `命运赌坊 ${this.wave}/${total}${curseTag}`,
      objectiveSub: subParts.join(' · '),
      objectiveCompact: `第 ${this.wave} / ${total} 波 · 筹码 ${this.player.gold} · ${multText}${twinTag}`,
      objectiveRatio: clamp((this.wave - 1 + progress) / total, 0, 1),
      objectiveColor: this.gambleCurseActive ? 0xff5e6c : 0xffcf5c,
    };
  }

  // 赌局调试状态：目标进度、倍率、胜场 / 下一转、下一手加成、对局牌面、老虎机滚动与赌桌焦点。
  private buildGambleDebugState() {
    const table = this.gambleTable;
    const spin = this.gambleSlotSpin;
    const rules = this.config.rules.gamble;
    const goal = casinoGoalChips(rules);
    const maxHands = casinoMaxHands(rules);
    return {
      enabled: this.isGambleMode(),
      goal,
      maxHands,
      goalReached: this.player.gold >= goal,
      handsLeft: Math.max(0, maxHands - this.gambleHands),
      gold: this.player.gold,
      mult: this.gambleMult,
      wins: this.gambleWins,
      // 兼容旧字段：独立赌局不再统计击杀，保留 0 值供旧调试脚本读取。
      kills: this.gambleKills,
      slotEvery: casinoSlotEvery(rules),
      nextSlot: casinoSlotWinsCountdown(this.gambleWins, rules),
      spins: this.gambleSpinCount,
      // 排队等待播放的后续老虎机转动数量（当前转动未结束时再次触发）。
      slotQueued: this.gambleSlotQueue.length,
      nextWinBonusPct: this.gambleNextWinBonusPct,
      lossShieldPct: this.gambleLossShieldPct,
      doubleNextWin: this.gambleDoubleNextWin,
      bonusNote: this.gambleLastBonusNote,
      lossStreak: this.gambleLossStreak,
      bankruptUsed: this.gambleBankruptUsed,
      // 兼容旧字段：均不再参与独立赌局玩法。
      shield: this.gambleShield,
      attackBuffT: Number(this.gambleAttackBuffT.toFixed(2)),
      waveAttackPct: this.gambleWaveAttackPct,
      waveDrPct: this.gambleWaveDrPct,
      curseWave: this.gambleCurseWave,
      curseNext: this.gambleCurseNext,
      curseActive: this.gambleCurseActive,
      stolenGold: this.gambleStolenGold,
      stealRemain: 0,
      hands: this.gambleHands,
      net: this.gambleNet,
      tableKind: this.gambleTableKind,
      tableOpen: this.state === 'gamble',
      betOptions: gambleBetOptions(rules, this.player.gold),
      betIndex: this.gambleBetIndex,
      resultIndex: this.gambleResultIndex,
      table: table
        ? {
            phase: table.phase,
            teaching: table.teaching,
            bet: table.bet,
            stake: table.stake,
            doubled: table.doubled,
            free: table.free,
            playerCards: table.playerCards.map(formatGambleCard),
            dealerCards: table.phase === 'player' ? [formatGambleCard(table.dealerCards[0]), '??'] : table.dealerCards.map(formatGambleCard),
            playerValue: handTotal(table.playerCards),
            dealerValue: table.phase === 'player' ? handTotal(table.dealerCards.slice(0, 1)) : handTotal(table.dealerCards),
            outcome: table.outcome,
            payout: table.payout,
            net: table.net,
            canHit: canHitGamble(table),
            canDouble: canDoubleGamble(table, rules, this.player.gold),
            canSurrender: canSurrenderGamble(table),
            resultOptions: table.phase === 'result' ? this.gambleResultOptions().map((option) => option.id) : [],
          }
        : null,
      slotSpin: spin
        ? {
            symbols: spin.result.symbols,
            match: spin.result.match,
            headline: spin.result.headline,
            summary: spin.result.summary,
            chips: spin.result.chips,
            baseChips: spin.result.baseChips,
            multBefore: spin.result.multBefore,
            multDelta: spin.result.multDelta,
            multAfter: spin.result.multAfter,
            curse: spin.result.curse,
            nextWinBonusPct: spin.result.nextWinBonusPct,
            lossShieldPct: spin.result.lossShieldPct,
            doubleNextWin: spin.result.doubleNextWin,
            boonDraft: false,
            t: Number(spin.t.toFixed(2)),
            duration: spin.duration,
            first: spin.first,
            applied: spin.applied,
            hideT: Number(spin.hideT.toFixed(2)),
          }
        : null,
    };
  }

  // ---------------------------------------------------------------------------
  // 牌组（deck）：回合制卡牌战斗、三选一奖励、营地与首领
  // ---------------------------------------------------------------------------

  // 是否处于牌组模式：玩法为 deck 且 deck 规则组启用（enabled=false 时退化为普通波次玩法）。
  private isDeckMode(): boolean {
    return this.config.rules.mode === 'deck' && isRuleGroupActive(this.config.rules, 'deck');
  }

  // 重置牌组运行时状态：新一局开始与清场时调用，清空整局、目标选择、焦点与提示。
  private resetDeckState(): void {
    this.deckRun = null;
    this.deckTargetUid = null;
    this.deckPadIndex = 0;
    this.deckHint = '';
  }

  // 牌组开局：把初始遗物写入恩赐并创建整局，切换到 'deck' 状态并由牌组面板接管界面。
  private beginDeckRun(): void {
    if (!this.isDeckMode()) return;
    const deckRules = this.config.rules.deck;
    this.deckTargetUid = null;
    this.deckPadIndex = 0;
    this.deckHint = '';
    // 初始遗物并入恩赐表，ruleBonus 作为牌组加成的唯一来源（bonusAuto=false，由宿主在掉落时同步）。
    if (getDeckRelic(DECK_STARTING_RELIC)) this.boons[DECK_STARTING_RELIC] = 1;
    this.syncRuleBonus();
    const assistBonus = assistBonusForLevel(this.assistLevel);
    // 牌组模式援助：生命按 25%/级 注入开局最大生命，并追加起始金币，保证连续失败后能稳定通关最终首领。
    const deckAssistMaxHp = assistDeckMaxHp(DECK_BASE_MAX_HP, this.assistLevel);
    const run = createDeckRun(deckRules, this.config.deck, {
      seed: (this.runSeed ^ 0x9e3779b9) >>> 0,
      ascension: deckRules.ascension,
      startRelic: DECK_STARTING_RELIC,
      bonus: pickDeckBonus(this.ruleBonus),
      ...(assistBonus.level > 0 ? { maxHp: deckAssistMaxHp } : {}),
    });
    const deckAssistGold = assistDeckGold(this.assistLevel);
    if (deckAssistGold > 0) run.gold += deckAssistGold;
    this.deckRun = run;
    this.state = 'deck';
    this.attackHeld = false;
    this.keysDown.clear();
    this.mouse.active = false;
    this.syncDeckToPlayer();
    this.normalizeDeckTarget();
    this.audio.play('wave');
    const first = run.plan[0];
    const firstLabel = first?.kind === 'boss' ? '首领战' : first?.kind === 'elite' ? '精英战' : '战斗';
    this.ui.pushFeed(`尖塔牌组 · 第 1 层${firstLabel}：点击卡牌或按 1–5 出牌，空格结束回合`, 0xffb347);
    this.refreshDeckView();
  }

  // 把牌组整局的生命、金币与胜场同步到角色对象，供 HUD、暂停与结算页沿用现有展示。
  private syncDeckToPlayer(): void {
    const run = this.deckRun;
    if (!run) return;
    this.player.hp = run.hp;
    this.player.gold = run.gold;
    this.player.kills = run.stats.battlesWon;
  }

  // 战斗胜利掉落遗物后把 run.relics 同步进恩赐表，重算规则加成并回写整局与战斗加成（bonusAuto=false）。
  private syncDeckRelics(): void {
    const run = this.deckRun;
    if (!run) return;
    let changed = false;
    for (const [id, stacks] of Object.entries(run.relics)) {
      if (!getDeckRelic(id)) continue;
      if ((this.boons[id] ?? 0) !== stacks) {
        this.boons[id] = stacks;
        changed = true;
      }
    }
    if (!changed) return;
    this.syncRuleBonus();
    run.bonus = pickDeckBonus(this.ruleBonus);
    // 黄金神像的战斗金币加成（battleGoldPct）不属于通用规则键，按牌组遗物层数单独汇总。
    run.bonus.battleGoldPct = collectDeckBonus(run.relics).battleGoldPct;
    if (run.battle) run.battle.bonus = { ...run.bonus };
  }

  // 校正目标选择：当前目标已阵亡或不存在时改为第一只存活敌人；无存活敌人时清空。
  private normalizeDeckTarget(): void {
    const battle = this.deckRun?.battle;
    const alive = battle ? battle.enemies.filter((enemy) => enemy.alive) : [];
    if (alive.length === 0) {
      this.deckTargetUid = null;
      return;
    }
    if (!this.deckTargetUid || !alive.some((enemy) => enemy.uid === this.deckTargetUid)) {
      this.deckTargetUid = alive[0].uid;
    }
  }

  // 在多目标战斗中循环切换当前目标（Tab / 方向键 / 手柄）。
  private cycleDeckTarget(delta: number): void {
    const battle = this.deckRun?.battle;
    if (!battle || this.state !== 'deck' || this.deckRun?.phase !== 'battle') return;
    const alive = battle.enemies.filter((enemy) => enemy.alive);
    if (alive.length === 0) return;
    const found = alive.findIndex((enemy) => enemy.uid === this.deckTargetUid);
    const index = found >= 0 ? found : delta >= 0 ? -1 : 0;
    const next = alive[(((index + (delta >= 0 ? 1 : -1)) % alive.length) + alive.length) % alive.length];
    if (next) {
      this.deckTargetUid = next.uid;
      this.audio.play('select');
      this.refreshDeckView();
    }
  }

  // 直接选中指定 uid 的存活敌人为目标。
  private selectDeckTarget(uid: string): void {
    const battle = this.deckRun?.battle;
    if (!battle || this.state !== 'deck' || this.deckRun?.phase !== 'battle') return;
    if (!battle.enemies.some((enemy) => enemy.uid === uid && enemy.alive)) return;
    if (this.deckTargetUid === uid) return;
    this.deckTargetUid = uid;
    this.audio.play('select');
    this.refreshDeckView();
  }

  // 营地可升级的牌：牌组中可升级且尚未升级的牌，按牌组顺序返回（键盘数字键与营地列表共用）。
  private deckUpgradeCandidates(): DeckCardInstance[] {
    const run = this.deckRun;
    if (!run) return [];
    const content = this.config.deck;
    return run.deck.filter((inst) => {
      const def = findDeckCard(content, inst.cardId);
      return Boolean(def && deckCardUpgradable(def) && !inst.upgraded);
    });
  }

  // 刷新牌组面板：重建视图并重新绑定操作回调（ui.showDeck 每次按最新状态重绘）。
  private refreshDeckView(): void {
    if (this.state !== 'deck' || !this.deckRun) return;
    this.ui.showDeck(this.buildDeckView(), (action) => this.handleDeckAction(action));
  }

  // 牌组状态变化后的统一收尾：同步遗物与角色、校正目标、处理通关/失败结算，否则刷新面板。
  // 将一场牌组战斗胜利中消灭的普通敌人计入图鉴与成就进度：牌组专属敌人不经过 spawnEnemy 与 dieEnemy。
  private recordDeckBattleKills(battle: DeckBattleState | null | undefined): boolean {
    if (!battle || battle.result !== 'victory') return false;
    let recorded = false;
    for (const enemy of battle.enemies) {
      if (enemy.alive || enemy.isBoss) continue;
      if (!this.config.enemies[enemy.defId as EnemyType]) continue;
      if (this.deckRecordedEnemies.has(enemy)) continue;
      this.deckRecordedEnemies.add(enemy);
      if (!this.previewMode) {
        this.metaProgress.enemyKills[enemy.defId] = (this.metaProgress.enemyKills[enemy.defId] ?? 0) + 1;
        this.metaProgress.totalKills += 1;
      }
      recorded = true;
    }
    return recorded;
  }

  private afterDeckMutation(): void {
    const run = this.deckRun;
    if (!run) return;
    // 牌组战斗消灭的敌人同步计入图鉴与成就进度，并立即检查成就解锁。
    if (this.recordDeckBattleKills(run.battle)) this.checkAchievements();
    this.syncDeckRelics();
    this.normalizeDeckTarget();
    this.syncDeckToPlayer();
    if (run.phase === 'victory' || run.phase === 'defeat') {
      this.ui.hideDeck();
      if (run.phase === 'defeat' && !this.defeatCause) {
        this.defeatCause = `在尖塔第 ${Math.min(run.plan.length, Math.max(1, run.floor))} 层生命归零`;
      }
      this.endRun(run.phase === 'victory');
      return;
    }
    if (run.phase === 'reward' || run.phase === 'camp') {
      this.deckPadIndex = 0;
    } else if (run.phase === 'battle' && run.battle) {
      this.deckPadIndex = clamp(this.deckPadIndex, 0, Math.max(0, run.battle.hand.length - 1));
    } else {
      this.deckPadIndex = 0;
    }
    this.refreshDeckView();
  }

  // 处理牌组面板发出的操作命令（点击卡牌/敌人/按钮统一汇聚到这里）：出牌、换目标、结束回合、奖励与营地操作。
  private handleDeckAction(action: string): void {
    if (this.state !== 'deck' || !this.deckRun) return;
    if (action === 'endTurn') {
      this.endDeckTurn();
    } else if (action === 'targetNext') {
      this.cycleDeckTarget(1);
    } else if (action.startsWith('target:')) {
      this.selectDeckTarget(action.slice(7));
    } else if (action.startsWith('play:')) {
      this.playDeckCard(action.slice(5));
    } else if (action.startsWith('reward:')) {
      this.chooseDeckReward(Number(action.slice(7)));
    } else if (action === 'skip') {
      this.skipDeckReward();
    } else if (action === 'rest') {
      this.restDeckCamp();
    } else if (action.startsWith('upgrade:')) {
      this.upgradeDeckCamp(action.slice(8));
    }
  }

  // 牌组键盘操作：战斗中 1–9 出牌 / Tab 与方向键换目标 / 空格或回车结束回合；奖励 1–3 选牌 / S 跳过；营地 R 休息 / 数字键升级。
  private handleDeckKey(code: string): boolean {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return false;
    const digit = code.startsWith('Digit') ? Number(code.slice(5)) : code.startsWith('Numpad') ? Number(code.slice(6)) : 0;
    if (run.phase === 'battle' && run.battle) {
      if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter') {
        this.endDeckTurn();
        return true;
      }
      if (code === 'Tab' || code === 'ArrowRight' || code === 'KeyD' || code === 'ArrowDown') {
        this.cycleDeckTarget(1);
        return true;
      }
      if (code === 'ArrowLeft' || code === 'KeyA' || code === 'ArrowUp') {
        this.cycleDeckTarget(-1);
        return true;
      }
      if (Number.isInteger(digit) && digit >= 1 && digit <= run.battle.hand.length) {
        const card = run.battle.hand[digit - 1];
        if (card) this.playDeckCard(card.uid);
        return true;
      }
      return false;
    }
    if (run.phase === 'reward' && run.reward) {
      if (Number.isInteger(digit) && digit >= 1 && digit <= run.reward.choices.length) {
        this.chooseDeckReward(digit - 1);
        return true;
      }
      if (code === 'KeyS') {
        this.skipDeckReward();
        return true;
      }
      return false;
    }
    if (run.phase === 'camp' && run.camp) {
      if (code === 'KeyR') {
        this.restDeckCamp();
        return true;
      }
      const candidates = this.deckUpgradeCandidates();
      if (Number.isInteger(digit) && digit >= 1 && digit <= candidates.length) {
        const target = candidates[digit - 1];
        if (target) this.upgradeDeckCamp(target.uid);
        return true;
      }
      return false;
    }
    return false;
  }

  // 打出一张手牌：失败时显示原因提示，成功后结算遗物/目标/阶段并刷新面板（战斗结束自动进入奖励或结算）。
  private playDeckCard(uid: string, targetUid?: string): DeckActionResult | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const result = deckPlayCard(run, uid, targetUid ?? this.deckTargetUid ?? undefined, this.config.rules.deck, this.config.deck);
    if (!result.ok) {
      this.deckHint = result.reason ?? '无法打出这张牌';
      this.refreshDeckView();
      return result;
    }
    this.deckHint = '';
    this.audio.play('select');
    this.afterDeckMutation();
    return result;
  }

  // 结束玩家回合：结算敌人行动与下一回合开始；失败/胜利后进入对应阶段并刷新面板。
  private endDeckTurn(): void {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return;
    const battle = run.battle;
    if (run.phase !== 'battle' || !battle || battle.result !== 'ongoing') return;
    deckEndTurn(run, this.config.rules.deck, this.config.deck);
    this.deckHint = '';
    this.audio.play('wave');
    this.afterDeckMutation();
  }

  // 三选一奖励：选择第 index 张牌加入牌组；失败显示原因，成功推进到下一层（营地/战斗/通关）。
  private chooseDeckReward(index: number): DeckActionResult | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const result = deckChooseReward(run, index, this.config.rules.deck, this.config.deck);
    if (!result.ok) {
      this.deckHint = result.reason ?? '无法选择这张牌';
      this.refreshDeckView();
      return result;
    }
    this.deckHint = '';
    this.audio.play('gold');
    this.afterDeckMutation();
    return result;
  }

  // 跳过三选一奖励领取补偿金币并推进到下一层。
  private skipDeckReward(): DeckActionResult | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const result = deckSkipReward(run, this.config.rules.deck, this.config.deck);
    if (!result.ok) {
      this.deckHint = result.reason ?? '当前无法跳过';
      this.refreshDeckView();
      return result;
    }
    this.deckHint = '';
    this.audio.play('pickup');
    this.afterDeckMutation();
    return result;
  }

  // 营地休息：回复生命并推进到下一层。
  private restDeckCamp(): DeckActionResult | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const result = deckCampRest(run, this.config.rules.deck, this.config.deck);
    if (!result.ok) {
      this.deckHint = result.reason ?? '当前无法休息';
      this.refreshDeckView();
      return result;
    }
    this.deckHint = '';
    this.audio.play('pickup');
    this.afterDeckMutation();
    return result;
  }

  // 营地升级：把 uid 对应的牌升级并推进到下一层。
  private upgradeDeckCamp(uid: string): DeckActionResult | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const result = deckCampUpgrade(run, uid, this.config.rules.deck, this.config.deck);
    if (!result.ok) {
      this.deckHint = result.reason ?? '无法升级这张牌';
      this.refreshDeckView();
      return result;
    }
    this.deckHint = '';
    this.audio.play('rare');
    this.afterDeckMutation();
    return result;
  }

  // 自动打完当前回合（调试与自动化验证用）：贪心出牌后结束回合并刷新/结算。
  private autoPlayDeckTurn(): boolean {
    const run = this.deckRun;
    if (!run || this.state !== 'deck' || run.phase !== 'battle' || !run.battle) return false;
    deckAutoPlayTurn(run, this.config.rules.deck, this.config.deck);
    this.deckHint = '';
    this.afterDeckMutation();
    return true;
  }

  // 自动推进整局直到通关或失败（调试与自动化验证用）：自动战斗、领奖与营地决策。
  private autoResolveDeck(): string | null {
    const run = this.deckRun;
    if (!run || this.state !== 'deck') return null;
    const phase = deckAutoResolve(run, this.config.rules.deck, this.config.deck, {
      // 自动结算会连续打完多层战斗，逐场记录每场胜利消灭的敌人，避免中间楼层的击杀被最后一场覆盖。
      onBattleResolved: (battle) => {
        if (this.recordDeckBattleKills(battle)) this.checkAchievements();
      },
    });
    this.deckHint = '';
    this.afterDeckMutation();
    return phase;
  }

  // 调试：直接设定牌组当前生命（同步到战斗中的玩家生命与角色对象）。
  private debugSetDeckHp(value: number): number | null {
    const run = this.deckRun;
    if (!run) return null;
    run.hp = Math.max(0, Math.min(run.maxHp, Math.round(value)));
    if (run.battle) run.battle.playerHp = Math.max(0, Math.min(run.battle.maxHp, run.hp));
    this.syncDeckToPlayer();
    if (this.state === 'deck') this.refreshDeckView();
    return run.hp;
  }

  // 调试：设定当前战斗的能量（夹取在 0..maxEnergy），便于验证高费牌与能量核心。
  private debugSetDeckEnergy(value: number): number | null {
    const battle = this.deckRun?.battle;
    if (!battle || this.deckRun?.phase !== 'battle') return null;
    battle.energy = Math.max(0, Math.min(battle.maxEnergy, Math.round(value)));
    if (this.state === 'deck') this.refreshDeckView();
    return battle.energy;
  }

  // 调试：直接授予一枚牌组专属遗物（计入层数并同步规则加成）。
  private debugAddDeckRelic(id: string): boolean {
    const run = this.deckRun;
    const relic = getDeckRelic(id);
    if (!run || !relic) return false;
    run.relics[id] = Math.min(relic.maxStacks, (run.relics[id] ?? 0) + 1);
    this.syncDeckRelics();
    this.syncDeckToPlayer();
    if (this.state === 'deck') this.refreshDeckView();
    return true;
  }

  // 组装单张卡牌视图：手牌按当前能量判断是否可出；奖励与营地候选不传 energy，恒为可查看状态。
  private buildDeckCardView(inst: DeckCardInstance, energy?: number): DeckCardView {
    const content = this.config.deck;
    const rules = this.config.rules.deck;
    const def = findDeckCard(content, inst.cardId);
    if (!def) {
      return {
        uid: inst.uid,
        cardId: inst.cardId,
        name: inst.cardId,
        glyph: '?',
        color: COLORS.muted,
        typeName: '',
        rarityName: '',
        rarity: 0,
        costText: '?',
        desc: '',
        playable: false,
        upgraded: inst.upgraded,
        target: 'none',
      };
    }
    const cost = deckCardCost(def, inst.upgraded);
    const isCard = def.type !== 'status' && def.type !== 'curse';
    const playable = isCard && (energy === undefined ? true : cost <= energy);
    return {
      uid: inst.uid,
      cardId: def.id,
      name: deckCardName(def, inst.upgraded),
      glyph: def.glyph,
      color: def.color,
      typeName: DECK_TYPE_NAMES[def.type] ?? def.type,
      rarityName: DECK_RARITY_NAMES[def.rarity] ?? '',
      rarity: def.rarity,
      costText: def.cost === 'X' ? 'X' : String(Math.max(0, cost)),
      desc: deckCardDesc(def, inst.upgraded, rules.campUpgradePct),
      playable,
      upgraded: inst.upgraded,
      target: def.target,
    };
  }

  // 组装牌组面板视图：固定顶栏信息 + 当前阶段（战斗/奖励/营地/终局）的展示数据，供 ui.showDeck 渲染。
  private buildDeckView(): DeckView {
    const run = this.deckRun;
    if (!run) {
      return {
        phase: 'battle',
        title: '尖塔牌组',
        floor: 1,
        totalFloors: Math.max(1, this.config.rules.deck.floors),
        floorKind: 'normal',
        floorKindLabel: '战斗',
        ascension: 0,
        hp: 0,
        maxHp: 0,
        gold: 0,
        relics: [],
        summary: '',
        turn: 0,
        energy: 0,
        maxEnergy: 0,
        block: 0,
        strength: 0,
        vulnerable: 0,
        weak: 0,
        incoming: 0,
        drawCount: 0,
        discardCount: 0,
        exhaustCount: 0,
        hand: [],
        enemies: [],
        powers: [],
        focusIndex: 0,
        hint: '',
        lastLog: '',
        footer: '',
      };
    }
    const content = this.config.deck;
    const rules = this.config.rules.deck;
    const floorEntry = run.plan[run.floor - 1];
    const floorKind: DeckFloorKind = floorEntry?.kind ?? 'normal';
    const floorKindLabel = floorKind === 'boss' ? '首领战' : floorKind === 'elite' ? '精英战' : floorKind === 'camp' ? '营地' : '战斗';
    const phase = run.phase === 'map' ? 'victory' : run.phase;
    const relics: DeckRelicView[] = DECK_RELICS.filter((relic) => (run.relics[relic.id] ?? 0) > 0).map((relic) => ({
      id: relic.id,
      name: relic.name,
      glyph: relic.glyph,
      color: relic.color,
      stacks: run.relics[relic.id] ?? 1,
      desc: relic.desc,
    }));
    const base = {
      title: `尖塔牌组 · 第 ${run.floor} / ${run.plan.length} 层 · ${floorKindLabel}`,
      floor: run.floor,
      totalFloors: run.plan.length,
      floorKind,
      floorKindLabel,
      ascension: run.ascension,
      hp: run.hp,
      maxHp: run.maxHp,
      gold: run.gold,
      relics,
      summary: formatDeckSummary(run),
      hint: this.deckHint,
      coachTip: this.coach.remaining > 0 && this.coach.currentText ? this.coach.currentText : undefined,
    };
    const idle = {
      turn: 0,
      energy: 0,
      maxEnergy: 0,
      block: 0,
      strength: 0,
      vulnerable: 0,
      weak: 0,
      incoming: 0,
      drawCount: 0,
      discardCount: 0,
      exhaustCount: 0,
      hand: [] as DeckCardView[],
      enemies: [] as DeckEnemyView[],
      powers: [] as string[],
      focusIndex: clamp(this.deckPadIndex, 0, 99),
      lastLog: '',
      footer: '',
    };
    if (phase === 'battle' && run.battle) {
      const battle = run.battle;
      const hand = battle.hand.map((inst) => this.buildDeckCardView(inst, battle.energy));
      const enemies: DeckEnemyView[] = battle.enemies.map((enemy) => {
        const def = enemy.isBoss ? findDeckBoss(content, enemy.defId) : findDeckEnemy(content, enemy.defId);
        const name = def?.name ?? enemy.name;
        const preview = deckIntentPreview(enemy, battle);
        return {
          uid: enemy.uid,
          defId: enemy.defId,
          name,
          glyph: Array.from(name)[0] ?? '敌',
          hp: enemy.hp,
          maxHp: enemy.maxHp,
          block: enemy.block,
          strength: enemy.strength,
          vulnerable: enemy.vulnerable,
          weak: enemy.weak,
          burn: enemy.burn,
          intentLabel: preview.label,
          intentKind: preview.kind,
          intentDamage: preview.damage ?? 0,
          intentHits: preview.hits ?? preview.times ?? 1,
          intentValue: preview.value ?? 0,
          intentLethal:
            (preview.kind === 'attack' || preview.kind === 'attackMulti') &&
            Math.max(0, preview.damage ?? 0) * Math.max(1, preview.times ?? preview.hits ?? 1) >= battle.playerHp + Math.max(0, battle.block),
          isBoss: enemy.isBoss,
          isElite: enemy.isElite,
          phase: enemy.phase,
          alive: enemy.alive,
          targeted: enemy.uid === this.deckTargetUid,
        };
      });
      const powers: string[] = [];
      if (battle.powers.battleSpirit > 0) powers.push(`战意 · 每回合力量 +${battle.powers.battleSpirit}`);
      if (battle.powers.emberEcho > 0) powers.push(`余烬回响 · 每回合格挡 +${battle.powers.emberEcho}`);
      if (battle.powers.twinBlade > 0) powers.push(`双刃 · 首张攻击 +${battle.powers.twinBlade}`);
      if (battle.powers.undyingEmber > 0) powers.push(`不灭余烬 · 首次受击回复 ${battle.powers.undyingEmber}`);
      return {
        ...base,
        ...idle,
        phase: 'battle',
        // 战斗阶段生命以实时战斗状态（battle.playerHp）为准，run.hp 只在战斗结算或营地时回写。
        hp: battle.playerHp,
        maxHp: battle.maxHp,
        turn: battle.turn,
        energy: battle.energy,
        maxEnergy: battle.maxEnergy,
        block: battle.block,
        strength: battle.strength,
        vulnerable: battle.vulnerable,
        weak: battle.weak,
        incoming: deckIncomingDamage(battle),
        drawCount: battle.drawPile.length,
        discardCount: battle.discardPile.length,
        exhaustCount: battle.exhaustPile.length,
        hand,
        enemies,
        powers,
        focusIndex: clamp(this.deckPadIndex, 0, Math.max(0, hand.length - 1)),
        lastLog: battle.log.length > 0 ? battle.log[battle.log.length - 1] : '',
        footer: '1–5 出牌 · Tab / ←→ 切换目标 · 空格或回车 结束回合',
      };
    }
    if (phase === 'reward' && run.reward) {
      const reward = run.reward;
      const sourceLabel = reward.source === 'boss' ? '首领战胜利' : reward.source === 'elite' ? '精英战胜利' : '战斗胜利';
      const relicDef = reward.relicId ? getDeckRelic(reward.relicId) : undefined;
      const extraRelicDef = reward.extraRelicId ? getDeckRelic(reward.extraRelicId) : undefined;
      const toRewardRelic = (def: typeof relicDef) => (def ? { name: def.name, glyph: def.glyph, color: def.color, desc: def.desc, stacks: run.relics[def.id] ?? 1 } : undefined);
      return {
        ...base,
        ...idle,
        phase: 'reward',
        focusIndex: clamp(this.deckPadIndex, 0, Math.max(0, reward.choices.length)),
        footer: '数字键 1–3 或点击卡牌选择 · S 跳过并获得金币',
        reward: {
          source: reward.source,
          sourceLabel,
          goldGained: reward.goldGained,
          skipGold: reward.skipGold,
          relic: toRewardRelic(relicDef),
          extraRelic: toRewardRelic(extraRelicDef),
          choices: reward.choices.map((cardId, index) => this.buildDeckCardView({ uid: `reward:${index}`, cardId, upgraded: false })),
          focusIndex: clamp(this.deckPadIndex, 0, Math.max(0, reward.choices.length)),
        },
      };
    }
    if (phase === 'camp' && run.camp) {
      const healAmount = deckCampHealAmount(run, rules);
      const candidates = this.deckUpgradeCandidates().map((inst) => {
        const card = this.buildDeckCardView(inst);
        const def = findDeckCard(content, inst.cardId);
        return {
          uid: inst.uid,
          name: card.name,
          glyph: card.glyph,
          color: card.color,
          descBefore: card.desc,
          descAfter: def ? deckCardDesc(def, true, rules.campUpgradePct) : card.desc,
        };
      });
      return {
        ...base,
        ...idle,
        phase: 'camp',
        focusIndex: clamp(this.deckPadIndex, 0, Math.max(0, candidates.length)),
        footer: '按 R 休息回复生命 · 数字键或点击卡牌升级（二选一，随后进入下一层）',
        camp: {
          healAmount,
          hp: run.hp,
          maxHp: run.maxHp,
          afterHealHp: Math.min(run.maxHp, run.hp + healAmount),
          candidates,
          focusIndex: clamp(this.deckPadIndex, 0, Math.max(0, candidates.length)),
        },
      };
    }
    return {
      ...base,
      ...idle,
      phase: phase === 'defeat' ? 'defeat' : 'victory',
      footer: '',
    };
  }

  // 牌组目标面板：标题为层数进度与层类型，副标题常驻生命、金币与牌组张数（奖励/营地阶段给出当前操作提示）。
  private buildDeckObjective(): Partial<Pick<HudState, 'objectiveTitle' | 'objectiveSub' | 'objectiveCompact' | 'objectiveRatio' | 'objectiveColor'>> {
    const run = this.deckRun;
    if (!run) {
      return {
        objectiveTitle: '尖塔牌组',
        objectiveSub: '准备登塔',
        objectiveCompact: '尖塔牌组',
        objectiveRatio: 0,
        objectiveColor: 0xffb347,
      };
    }
    const total = Math.max(1, run.plan.length);
    const floorEntry = run.plan[run.floor - 1];
    const kindLabel = floorEntry?.kind === 'boss' ? '首领战' : floorEntry?.kind === 'elite' ? '精英战' : floorEntry?.kind === 'camp' ? '营地' : '战斗';
    // 战斗阶段显示实时生命（battle.playerHp），其余阶段沿用整局生命 run.hp。
    const displayHp = run.phase === 'battle' && run.battle ? run.battle.playerHp : run.hp;
    const displayMaxHp = run.phase === 'battle' && run.battle ? run.battle.maxHp : run.maxHp;
    const sub =
      run.phase === 'reward'
        ? '选择牌奖励或跳过'
        : run.phase === 'camp'
          ? '营地：休息回复或升级卡牌'
          : `生命 ${displayHp}/${displayMaxHp} · 金币 ${run.gold} · 牌组 ${run.deck.length} 张`;
    return {
      objectiveTitle: `尖塔牌组 · 第 ${run.floor} / ${total} 层 · ${kindLabel}`,
      objectiveSub: sub,
      objectiveCompact: `第 ${run.floor}/${total} 层 · ${displayHp}/${displayMaxHp}`,
      objectiveRatio: clamp(run.floor / total, 0, 1),
      objectiveColor: floorEntry?.kind === 'boss' ? 0xff8a5c : 0xffb347,
    };
  }

  // 牌组调试状态：整局进度、生命/金币/遗物/牌组、当前阶段与战斗手牌/敌人意图、奖励/营地数据。
  private buildDeckDebugState() {
    const run = this.deckRun;
    if (!run) {
      return { enabled: this.isDeckMode(), state: this.state, active: false };
    }
    const battle = run.battle;
    return {
      enabled: this.isDeckMode(),
      state: this.state,
      active: this.state === 'deck',
      floor: run.floor,
      totalFloors: run.plan.length,
      phase: run.phase,
      hp: run.hp,
      maxHp: run.maxHp,
      gold: run.gold,
      ascension: run.ascension,
      deckSize: run.deck.length,
      deck: run.deck.map((inst) => ({ uid: inst.uid, cardId: inst.cardId, upgraded: inst.upgraded })),
      relics: { ...run.relics },
      bonus: { ...run.bonus },
      rarePity: run.rarePity,
      stats: { ...run.stats },
      targetUid: this.deckTargetUid,
      padIndex: this.deckPadIndex,
      hint: this.deckHint,
      plan: run.plan.map((entry) => ({ floor: entry.floor, kind: entry.kind, enemyIds: [...entry.enemyIds], bossId: entry.bossId })),
      battle: battle
        ? {
            floor: battle.floor,
            kind: battle.kind,
            turn: battle.turn,
            playerHp: battle.playerHp,
            maxHp: battle.maxHp,
            energy: battle.energy,
            maxEnergy: battle.maxEnergy,
            block: battle.block,
            strength: battle.strength,
            vulnerable: battle.vulnerable,
            weak: battle.weak,
            hand: battle.hand.map((inst) => ({ uid: inst.uid, cardId: inst.cardId, upgraded: inst.upgraded })),
            drawPile: battle.drawPile.map((inst) => inst.cardId),
            discardPile: battle.discardPile.map((inst) => inst.cardId),
            exhaustPile: battle.exhaustPile.map((inst) => inst.cardId),
            enemies: battle.enemies.map((enemy) => ({
              uid: enemy.uid,
              defId: enemy.defId,
              name: enemy.name,
              hp: enemy.hp,
              maxHp: enemy.maxHp,
              block: enemy.block,
              strength: enemy.strength,
              vulnerable: enemy.vulnerable,
              weak: enemy.weak,
              burn: enemy.burn,
              phase: enemy.phase,
              alive: enemy.alive,
              isBoss: enemy.isBoss,
              isElite: enemy.isElite,
              intent: deckIntentPreview(enemy, battle).label,
            })),
            incoming: deckIncomingDamage(battle),
            result: battle.result,
            log: battle.log.slice(-12),
          }
        : null,
      reward: run.reward ? { ...run.reward, choices: [...run.reward.choices] } : null,
      camp: run.camp ? { ...run.camp } : null,
    };
  }

  // 按玩法类型生成顶部目标面板所需的标题、副标题、紧凑目标文本、进度比例与主题色。
  // ---------------------------------------------------------------------------
  // WP8 模板专有机制：通用弹窗抉择 / 疾风连杀 / 诅咒试炼 / 精英狂欢 / 命运之门强化
  // ---------------------------------------------------------------------------

  // 打开通用弹窗抉择（连战祝福 / 诅咒试炼 / 生存补给 / 轮回宝箱），复用祭坛界面与按键。
  private openPendingChoice(kind: 'bossRushBlessing' | 'curseTrial' | 'supply' | 'endlessChest', ids: string[], view: ChoiceView): void {
    this.pendingChoice = { kind, ids };
    this.choiceIndex = 0;
    this.padNavX = 0;
    this.state = 'altar';
    this.attackHeld = false;
    this.intermission = 0;
    this.audio.play('portal');
    this.ui.showChoice(view, (index) => this.chooseAltar(index));
  }

  // 结算通用弹窗抉择：按当前弹窗类型分发到对应机制，并恢复战斗状态。
  private resolvePendingChoice(index: number): void {
    const pending = this.pendingChoice;
    if (!pending) return;
    const ids = pending.ids ?? [];
    this.ui.hideChoice();
    this.pendingChoice = null;
    this.state = 'playing';
    this.attackHeld = false;
    this.intermission = 1.8;
    this.choiceIndex = index;
    const p = this.player;
    if (pending.kind === 'bossRushBlessing') {
      const id = ids[index];
      const blessing = BOSS_RUSH_BLESSINGS.find((item) => item.id === id);
      if (!blessing) return;
      this.bossRushBlessings[id] = (this.bossRushBlessings[id] ?? 0) + 1;
      const heal = bossRushBlessingHeal(this.stats.maxHp, blessing);
      if (heal > 0) {
        const healed = this.healPlayerHp(heal);
        this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
      }
      this.refreshStats();
      this.ui.pushFeed(`连战祝福 · ${blessing.name}（${blessing.desc}）`, blessing.color);
      this.spawnRingFx(p.x, p.y, blessing.color, 16, 140, 5, 0.55);
      this.audio.play('boon');
      // 同帧击杀多位首领时依次结算所有连战祝福，避免后一组候选覆盖前一组导致少拿祝福。
      const nextBlessing = this.pendingBlessingQueue.shift();
      if (nextBlessing && nextBlessing.length > 0) this.openBossRushBlessing(nextBlessing);
      return;
    }
    if (pending.kind === 'curseTrial') {
      const rules = this.config.rules;
      const id = ids[index] ?? null;
      const result = curseTrialTake(this.curseTrialState, id as never, rules);
      if (result.added) {
        const summary = curseTrialSummary(this.curseTrialState, rules);
        this.refreshStats();
        this.ui.showAnnounce(`诅咒契约 · 等级 ${result.level}`, `奖励倍率 ×${summary.multiplier.toFixed(2)} · 幸运 +${Math.round(summary.luck)}${result.newMilestones.length > 0 ? ` · 里程碑 ${result.newMilestones.join('/')}` : ''}`, 0xd94f5c, 1.9, true);
        this.ui.pushFeed(`试炼等级 ${result.level} · 奖励 ×${summary.multiplier.toFixed(2)} · 已生效 ${summary.curses.length} 条诅咒`, 0xd94f5c);
      } else {
        const heal = curseTrialSkipHeal(this.stats.maxHp, rules);
        let healed = 0;
        if (heal > 0) {
          healed = this.healPlayerHp(heal);
          this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
        }
        this.ui.pushFeed(`跳过试炼 · 回复 ${healed} 生命`, COLORS.green);
        this.audio.play('heal');
      }
      this.checkAchievements();
      this.persistMeta();
      return;
    }
    if (pending.kind === 'supply') {
      const rules = this.config.rules.survivalTimeline;
      const id = ids[index];
      if (id === 'heal') {
        // 补给专家：补给回复量按 supplyHealPct 放大。
        const baseHeal = survivalSupplyHeal(this.stats.maxHp, rules);
        const heal = Math.round(baseHeal * (1 + Math.max(0, this.ruleBonus.supplyHealPct ?? 0)));
        const healed = this.healPlayerHp(heal);
        this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
        this.ui.pushFeed(`空投补给 · 余烬回复 ${healed} 生命`, COLORS.green);
        this.audio.play('heal');
      } else if (id === 'shield') {
        const beforeShield = this.survivalShield;
        this.survivalShield = Math.max(this.survivalShield, survivalSupplyShield(this.stats.maxHp, rules));
        const gainedShield = Math.max(0, this.survivalShield - beforeShield);
        this.ui.pushFeed(`空投补给 · 余烬护盾 ${Math.round(this.survivalShield)}`, COLORS.ice);
        this.audio.play('boon');
        // 噬魂护盾（共鸣恩赐）：获得护盾时回复生命。
        this.onPlayerShieldGained(gainedShield);
      } else if (id === 'buff') {
        const buff = survivalSupplyBuff(rules);
        this.survivalBuffT = buff.seconds;
        this.survivalBuffPct = buff.pct;
        if (buff.refreshSkills) {
          p.qCd = 0;
          p.eCd = 0;
          p.dashCd = 0;
        }
        this.refreshStats();
        this.ui.pushFeed(`空投补给 · 余烬强化 +${Math.round(buff.pct * 100)}%（${buff.seconds} 秒）`, COLORS.goldBright);
        this.audio.play('boon');
      }
      // 补给结算后继续处理同一帧暂存的后续时间轴事件（第二次补给、精英潮、弹幕或终幕等）。
      if (this.survivalEventQueue.length > 0) {
        const queued = this.survivalEventQueue.splice(0);
        this.processSurvivalEvents(queued);
      }
      return;
    }
    if (pending.kind === 'endlessChest') {
      const rules = this.config.rules;
      const action = ids[index] ?? 'continue';
      const reward = endlessChestReward(this.endlessState.cycle, rules, this.ruleBonus.endlessChestGoldPct ?? 0, this.ruleBonus.endlessChestHealPct ?? 0);
      p.gold += reward.gold;
      const heal = Math.round(this.stats.maxHp * reward.healPct);
      let healed = 0;
      if (heal > 0) {
        healed = this.healPlayerHp(heal);
        this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
      }
      this.pendingLevelUps += reward.boonChoices > 0 ? 1 : 0;
      this.endlessState.chests += 1;
      this.ui.pushFeed(`轮回宝箱 · 金币 +${reward.gold} · 回复 ${healed}`, COLORS.goldBright);
      this.audio.play('gold');
      if (action === 'bank') {
        this.endlessState.banked = true;
        this.altarPendingAfterChest = false;
        this.ui.showAnnounce('存分撤离', `第 ${this.endlessState.cycle} 轮 · 撤离评级 ${endlessExitRank(this.endlessState.cycle).key}`, COLORS.goldBright, 1.8, true);
        this.endRun(true);
        return;
      }
      this.intermission = Math.max(this.intermission, Math.max(0, rules.endlessCycle.cycleStartRestSeconds));
      // 宝箱与祭坛同波：选择继续深入后补开挂起的余烬祭坛（升级三选一在祭坛结束后按既有流程依次弹出）。
      if (this.altarPendingAfterChest) {
        this.altarPendingAfterChest = false;
        this.openAltar();
      }
      return;
    }
  }

  // 判断疾风连杀是否生效（standard 模式 + killRush 规则组开启）。
  private isKillRushActive(): boolean {
    return this.config.rules.mode === 'standard' && isRuleGroupActive(this.config.rules, 'killRush');
  }

  // 击杀敌人时累加连杀层数；跨过 5/10/15 层档位时播报并触发档位奖励（金币雨、刷新闪避、余烬风暴）。
  private onKillRushKill(kind: 'normal' | 'elite' | 'boss', x: number, y: number): void {
    if (!this.isKillRushActive()) return;
    // 千军割草：击杀同时为无双槽充能（无双乱舞期间则延长爆发时间）。
    this.onMusouKill(kind);
    const rules = this.config.rules;
    const bonusSec = Math.max(0, this.ruleBonus.killRushDecayBonus ?? 0);
    const before = killRushTier(this.killRushState.stacks, rules);
    const gain = killRushGainFor(kind, rules);
    const stacks = killRushAddStacks(this.killRushState, rules, gain, bonusSec);
    const after = killRushTier(stacks, rules);
    if (gain > 0) this.addFloatText(x, y - 30, `连杀 +${gain}`, 'info');
    if (after <= before) return;
    this.refreshStats();
    this.ui.pushFeed(`连杀 ${stacks} 层 · ${killRushTierName(after)}`, COLORS.goldBright);
    // 5/10/15 层档位播报按实际生效的数值与开关动态生成，零值效果不再出现在文案中。
    const tier5Parts: string[] = [];
    if (rules.killRush.tier5PickupPct > 0) tier5Parts.push('拾取范围提升');
    if (rules.killRush.tier5MovePct > 0) tier5Parts.push('移速提升');
    const tier15Parts: string[] = [];
    if (Math.max(0, Math.round(rules.killRush.tier15GoldRain)) > 0) tier15Parts.push('金币雨');
    if (rules.killRush.tier15ResetDash) tier15Parts.push('闪避冷却刷新');
    if (rules.killRush.tier15StormChance > 0 && rules.killRush.tier15StormPct > 0) {
      tier15Parts.push(`概率触发余烬风暴（${Math.round(rules.killRush.tier15StormChance * 100)}%）`);
    }
    const announceText =
      after === 1
        ? tier5Parts.length > 0
          ? tier5Parts.join(' · ')
          : '无额外档位奖励'
        : after === 2
          ? rules.killRush.tier10ShockwavePct > 0
            ? `每 ${Math.round(rules.killRush.tier10ShockwaveInterval)} 秒释放余烬冲击波`
            : '无额外档位奖励'
          : tier15Parts.length > 0
            ? tier15Parts.join(' · ')
            : '连杀达到最高档位';
    this.ui.showAnnounce(`连杀档位 · ${killRushTierName(after)}`, announceText, COLORS.goldBright, 1.5, false);
    this.spawnRingFx(this.player.x, this.player.y, COLORS.goldBright, 12, 120, 5, 0.4);
    if (after >= 3) {
      const goldCount = Math.max(0, Math.round(rules.killRush.tier15GoldRain));
      for (let index = 0; index < goldCount; index += 1) {
        this.spawnGoldPickup(x + this.rng.range(-44, 44), y + this.rng.range(-32, 32), Math.max(2, Math.round(4 + this.wave)));
      }
      if (rules.killRush.tier15ResetDash) this.player.dashCd = 0;
      if (rules.killRush.tier15StormChance > 0 && rules.killRush.tier15StormPct > 0 && this.rng.chance(rules.killRush.tier15StormChance)) {
        this.triggerKillRushStorm();
      }
    }
  }

  // 15 层余烬风暴：以主角为中心释放一圈范围伤害并附带环形特效。
  private triggerKillRushStorm(): void {
    const rules = this.config.rules;
    // 余烬风暴伤害比例为 0 时不播放特效与播报，避免释放 1 点伤害的空风暴。
    if (rules.killRush.tier15StormPct <= 0) return;
    const radius = 240 * (1 + Math.max(0, this.ruleBonus.killRushShockwaveRadiusPct ?? 0));
    this.spawnRingFx(this.player.x, this.player.y, COLORS.ember, 30, radius, 10, 0.45);
    this.spawnSlashFx(this.player.x, this.player.y, this.player.aim, radius, TAU, COLORS.ember, 1, false, true);
    this.applyPlayerAreaDamage(this.player.x, this.player.y, radius, rules.killRush.tier15StormPct, { skill: true });
    this.ui.pushFeed('余烬风暴 · 环形爆发', COLORS.ember);
    this.audio.play('skillQ');
  }

  // 判断无双乱舞是否进行中（千军割草专属：满槽后按 Q 触发的无敌旋斩爆发）。
  private isMusouActive(): boolean {
    return this.isKillRushActive() && this.musouT > 0;
  }

  // 判断无双槽是否已满且可释放。
  private isMusouReady(): boolean {
    return this.isKillRushActive() && this.musouT <= 0 && this.musouCharge >= MUSOU_MAX_CHARGE;
  }

  // 击杀为无双槽充能：普通 +2、精英 +6、首领 +20；无双乱舞期间击杀改为延长持续时间，满槽时提示按 Q 释放。
  private onMusouKill(kind: 'normal' | 'elite' | 'boss'): void {
    if (!this.isKillRushActive()) return;
    if (this.musouT > 0) {
      this.musouT = Math.min(MUSOU_MAX_DURATION, this.musouT + MUSOU_KILL_EXTEND);
      return;
    }
    const before = this.musouCharge;
    const gain = kind === 'boss' ? 20 : kind === 'elite' ? 6 : 2;
    this.musouCharge = Math.min(MUSOU_MAX_CHARGE, this.musouCharge + gain);
    if (before < MUSOU_MAX_CHARGE && this.musouCharge >= MUSOU_MAX_CHARGE) {
      this.ui.showAnnounce('无双就绪', '按 Q 释放无双乱舞 · 无敌旋斩清场', COLORS.goldBright, 1.5, false);
      this.ui.pushFeed('无双槽已满 · 按 Q 释放无双乱舞', COLORS.goldBright);
      this.addFloatText(this.player.x, this.player.y - 62, '无双就绪 Q', 'heal');
      this.spawnRingFx(this.player.x, this.player.y, COLORS.goldBright, 14, 150, 6, 0.45);
      this.audio.play('boon');
    }
  }

  // 释放无双乱舞：清空无双槽，获得 4 秒无敌与移速加成，期间每 0.18 秒向四周旋斩并吸附附近敌人。
  private startMusou(): void {
    const p = this.player;
    this.musouCharge = 0;
    this.musouT = MUSOU_DURATION;
    this.musouTickT = 0;
    p.invuln = Math.max(p.invuln, MUSOU_DURATION + 0.2);
    this.refreshStats();
    this.audio.play('skillQ');
    this.addShake(14, 0.3);
    this.flashScreen(0.16, COLORS.goldBright);
    this.ui.showAnnounce('无双乱舞', '无敌 4 秒 · 旋斩吸附 · 击杀延长', COLORS.goldBright, 1.5, true);
    this.ui.pushFeed('无双乱舞 · 击杀延长持续时间', COLORS.goldBright);
    this.addFloatText(p.x, p.y - 56, '无双乱舞', 'heal');
    this.spawnRingFx(p.x, p.y, COLORS.goldBright, 24, MUSOU_RADIUS + 40, 10, 0.5);
    this.spawnSlashFx(p.x, p.y, 0, MUSOU_RADIUS + 30, TAU, COLORS.goldBright, 1, true, true);
  }

  // 无双乱舞逐帧推进：维持无敌、吸附 200px 内敌人、周期 360° 旋斩；时间耗尽后以余烬风暴收尾。
  private updateMusou(dt: number): void {
    if (!this.isKillRushActive()) {
      this.musouT = 0;
      return;
    }
    if (this.musouT <= 0) return;
    const p = this.player;
    this.musouT = Math.max(0, this.musouT - dt);
    p.invuln = Math.max(p.invuln, 0.14);
    // 吸附：把 200px 内的怪物缓慢拉向主角，避免旋斩期间目标被击退出范围。
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const d = Math.hypot(dx, dy);
      if (d <= 36 || d > MUSOU_PULL_RADIUS) continue;
      const step = Math.min(d - 36, MUSOU_PULL_SPEED * dt);
      enemy.x += (dx / d) * step;
      enemy.y += (dy / d) * step;
    }
    this.musouTickT -= dt;
    if (this.musouTickT <= 0) {
      this.musouTickT = MUSOU_ATTACK_INTERVAL;
      const angle = this.rng.range(0, TAU);
      this.spawnSlashFx(p.x, p.y, angle, MUSOU_RADIUS, TAU, COLORS.goldBright, 1, false, true);
      this.spawnSlashFx(p.x, p.y, angle + Math.PI, MUSOU_RADIUS - 22, TAU, COLORS.ember, -1, false, true);
      this.applyPlayerAreaDamage(p.x, p.y, MUSOU_RADIUS, MUSOU_DAMAGE_MULT, { skill: true });
      this.emitSparks(p.x, p.y, 6, COLORS.goldBright, 320);
    }
    if (this.musouT <= 0 && this.state === 'playing') this.finishMusou();
  }

  // 无双乱舞收尾：260px 余烬风暴造成范围伤害并清空敌方弹幕，随后恢复常规属性。
  private finishMusou(): void {
    const p = this.player;
    this.spawnRingFx(p.x, p.y, COLORS.goldBright, 30, MUSOU_FINISH_RADIUS, 12, 0.5);
    this.spawnSlashFx(p.x, p.y, p.aim, MUSOU_FINISH_RADIUS, TAU, COLORS.ember, 1, true, true);
    this.applyPlayerAreaDamage(p.x, p.y, MUSOU_FINISH_RADIUS, MUSOU_FINISH_MULT, { skill: true });
    this.clearEnemyBullets();
    this.addShake(12, 0.26);
    this.flashScreen(0.14, 0xfff3cf);
    this.audio.play('skillE');
    this.refreshStats();
  }

  // 主角受伤时重置疾风连杀的衰减宽限计时。
  private onKillRushHurt(): void {
    if (!this.isKillRushActive()) return;
    killRushOnHurt(this.killRushState, this.config.rules, Math.max(0, this.ruleBonus.killRushDecayBonus ?? 0));
  }

  // 疾风连杀逐帧推进：衰减计时、档位跌落后刷新属性，10 层档位按间隔释放余烬冲击波。
  private updateKillRush(dt: number): void {
    if (!this.isKillRushActive()) return;
    const rules = this.config.rules;
    const lost = killRushTick(this.killRushState, dt, rules, Math.max(0, this.ruleBonus.killRushDecayBonus ?? 0));
    if (lost > 0) this.refreshStats();
    const tier = killRushTier(this.killRushState.stacks, rules);
    // 10 层冲击波伤害比例为 0 时不进入周期触发，避免持续释放 1 点伤害冲击波。
    if (tier >= 2 && rules.killRush.tier10ShockwavePct > 0) {
      this.killRushStormT -= dt;
      if (this.killRushStormT <= 0) {
        this.killRushStormT = Math.max(1, rules.killRush.tier10ShockwaveInterval);
        const radius = 150 * (1 + Math.max(0, this.ruleBonus.killRushShockwaveRadiusPct ?? 0));
        this.spawnRingFx(this.player.x, this.player.y, 0xffd166, 24, radius, 7, rules.killRush.tier10ShockwaveDuration);
        this.applyPlayerAreaDamage(this.player.x, this.player.y, radius, rules.killRush.tier10ShockwavePct, { skill: true });
        this.audio.play('skillQ');
      }
    } else {
      this.killRushStormT = 0;
    }
  }

  // 判断诅咒试炼是否生效（standard 模式 + curseTrial 规则组开启）。
  private isCurseTrialActive(): boolean {
    return this.config.rules.mode === 'standard' && isRuleGroupActive(this.config.rules, 'curseTrial');
  }

  // 打开试炼祭坛：抽取候选诅咒并提供跳过（回复 skipHealPct 生命）。
  private openCurseTrial(): void {
    if (this.state !== 'playing') return;
    const rules = this.config.rules;
    const ids = curseTrialRoll(this.rng, rules, this.curseTrialState);
    const skipHeal = curseTrialSkipHeal(this.stats.maxHp, rules);
    const summary = curseTrialSummary(this.curseTrialState, rules);
    const choices: ChoiceView['choices'] = ids.map((id) => {
      const def = getCurseDef(id);
      return {
        key: id,
        name: def?.name ?? id,
        glyph: def?.glyph ?? '咒',
        color: def?.color ?? 0xd94f5c,
        desc: def ? `获得：${def.gain}\n代价：${def.cost}` : '',
        flavor: `试炼等级 +${def?.level ?? 1}`,
        tag: '诅咒契约',
      };
    });
    choices.push({
      key: 'skip',
      name: '跳过试炼',
      glyph: '避',
      color: 0x9be37a,
      desc: `不签订新的契约，立刻回复 ${skipHeal} 点生命。`,
      flavor: '保留余力，等待下一次抉择',
      tag: '跳过',
    });
    this.openPendingChoice('curseTrial', ids, {
      tag: '血月试炼祭坛',
      title: `选择一份诅咒契约 · 当前试炼等级 ${summary.level}`,
      subtitle: `奖励倍率 ×${summary.multiplier.toFixed(2)} · 幸运 +${Math.round(summary.luck)} · 契约仅在本次试炼生效`,
      accent: 0xd94f5c,
      choices,
      footer: '方向键选择 · 回车确认 · 数字键直接选择',
    });
  }

  // 判断精英狂欢是否生效（standard 模式 + eliteCarnival 规则组开启）。
  private isEliteCarnivalActive(): boolean {
    return this.config.rules.mode === 'standard' && isRuleGroupActive(this.config.rules, 'eliteCarnival');
  }

  // 精英狂欢：击杀带词缀精英时触发精英猎手回馈（回血、刷新技能、连杀冲击波与额外掉宝）。
  private onEliteCarnivalKill(enemy: Enemy): void {
    if (!this.isEliteCarnivalActive() || !enemy.elite) return;
    const rules = this.config.rules;
    const slayer = slayerOnEliteKill(this.slayerState, rules);
    if (slayer.healPct > 0 && this.player.hp > 0) {
      const heal = Math.max(1, Math.round(this.stats.maxHp * slayer.healPct));
      const healed = this.healPlayerHp(heal);
      this.addFloatText(this.player.x, this.player.y - 48, `精英猎手 +${healed}`, 'heal');
    }
    if (rules.eliteCarnival.slayerEnabled) {
      this.player.qCd = 0;
      this.player.eCd = 0;
      this.addFloatText(this.player.x, this.player.y - 64, '技能已刷新', 'info');
    }
    if (slayer.shockwave) {
      const dmg = slayerShockwaveDamage(this.stats.attack, rules);
      const radius = 210;
      this.spawnRingFx(enemy.x, enemy.y, COLORS.goldBright, 24, radius, 8, rules.eliteCarnival.slayerShockwaveDuration);
      for (const other of [...this.enemies]) {
        if (!other.alive || other.id === enemy.id) continue;
        if (dist(other.x, other.y, enemy.x, enemy.y) > radius + other.r) continue;
        this.hitEnemy(other, { amount: dmg, crit: false }, { from: 'other' });
      }
      for (const b of this.activeBosses()) {
        if (dist(b.x, b.y, enemy.x, enemy.y) <= radius + b.r) {
          this.hitBoss(b, { amount: dmg, crit: false }, { from: 'other' });
        }
      }
      this.ui.pushFeed(`精英猎手连杀 ×${slayer.chain} · 冲击波 ${dmg}`, COLORS.goldBright);
    }
    for (let index = 0; index < slayer.dropBonus; index += 1) {
      const item = generateLootItem(this.rng, Math.max(1, this.wave), 12, 1, undefined, this.config, this.lootGenOptions());
      this.spawnItemPickup(item, enemy.x + this.rng.range(-30, 30), enemy.y + this.rng.range(-24, 24));
    }
  }

  // 判断命运之门强化是否生效（gate 模式 + gateDraft 规则组开启）。
  private isGateDraftActive(): boolean {
    return this.config.rules.mode === 'gate' && isRuleGroupActive(this.config.rules, 'gateDraft');
  }

  // 返回当前玩法可参与属性与规则结算的共鸣恩赐：仅命运之门强化生效且开启共鸣开关时参与，其余玩法不自动激活共鸣。
  private activeResonanceBoons(): typeof RESONANCE_BOONS {
    const rules = this.config.rules;
    return isRuleGroupActive(rules, 'gateDraft') && rules.gateDraft.resonanceEnabled ? RESONANCE_BOONS : [];
  }

  // 计算当前刷新命门的实际费用：基础费用按命运筹码（gateRefreshDiscountPct，负值折扣）折算，未开启刷新时返回 -1。
  private gateRefreshCostNow(): number {
    const cost = gateRefreshCost(this.gateDraftState, this.config.rules);
    if (cost < 0) return cost;
    const discount = this.ruleBonus.gateRefreshDiscountPct ?? 0;
    return Math.max(0, Math.round(cost * Math.max(0.1, 1 + discount)));
  }

  // 命运之门强化版开选门：按波次稀有度权重抽取，支持跳过、刷新与放逐。
  private openGateDraftChoice(): void {
    const rules = this.config.rules;
    const gd = rules.gateDraft;
    const count = clamp(Math.round(rules.gateChoices), 2, 4);
    // 恩赐门已满（全部恩赐达到层数上限）时不再给出恩赐门，改出军械/财富门。
    const boonBlocked = this.config.boons.length > 0 && this.config.boons.every((boon) => (this.boons[boon.id] ?? 0) >= boon.maxStacks);
    const choices = rollGateDraft(this.rng, rules, this.wave, this.gateDraftState, {
      count,
      afterBoss: waveBossKind(this.config, this.wave) !== null,
      allowCurse: rules.gateCurseEnabled,
      exclude: boonBlocked ? ['boon'] : [],
    });
    this.gateDraftChoices = choices;
    this.gateChoices = choices.map((item) => item.gate);
    this.showGateDraftChoice();
  }

  // 渲染命运之门强化版选择界面（含跳过奖励、刷新费用与放逐次数提示）。
  private showGateDraftChoice(): void {
    const rules = this.config.rules;
    const gd = rules.gateDraft;
    const skip = gateSkipReward(this.wave, rules);
    const refreshCost = this.gateRefreshCostNow();
    const canAfford = refreshCost >= 0 && this.player.gold >= refreshCost;
    const skipPart = gd.skipEnabled ? `跳过 +${skip.gold} 金币回 ${Math.round(skip.healPct * 100)}%` : '';
    const refreshPart = refreshCost >= 0 ? `R 刷新（${refreshCost} 金）` : '';
    const banishPart = gateCanBanish(this.gateDraftState, this.gateDraftChoices.length) ? `B 放逐（剩 ${this.gateDraftState.banishesLeft}）` : '';
    const footer = [ '方向键选择 · 回车确认 · 数字键直选', skipPart ? 'S 跳过' : '', canAfford ? refreshPart : '', banishPart ].filter(Boolean).join(' · ');
    this.choiceIndex = clamp(this.choiceIndex, 0, Math.max(0, this.gateDraftChoices.length - 1));
    this.padNavX = 0;
    this.state = 'gate';
    this.attackHeld = false;
    this.intermission = 0;
    this.audio.play('portal');
    this.ui.showChoice(
      {
        tag: '命运之门 · 万门回廊',
        title: `第 ${this.wave} 波已清除 · 推开一扇命门`,
        subtitle: `共 ${this.gateDraftChoices.length} 扇门 · 稀有度倍率 普通 ×1 / 稀有 ×1.5 / 史诗 ×2${this.gateDraftState.offered > 0 ? ` · 已开 ${this.gateDraftState.offered} 组` : ''}`,
        accent: 0xd68cff,
        choices: this.gateDraftChoices.map((item) => ({
          key: `${item.gate.id}-${item.rarity}`,
          name: item.rarity > 0 ? `${item.gate.name} · ${gateRarityName(item.rarity)}` : item.gate.name,
          glyph: item.gate.glyph,
          color: item.rarity === 2 ? COLORS.goldBright : item.rarity === 1 ? 0xc58bff : item.gate.color,
          desc: item.effectMul > 1 ? `${item.gate.desc}（效果 ×${item.effectMul}）` : item.gate.desc,
          flavor: item.gate.flavor,
          tag: `命门 · ${gateRarityName(item.rarity)}`,
        })),
        footer,
      },
      (index) => this.chooseGate(index),
    );
    this.ui.setChoiceSelection(this.choiceIndex);
  }

  // 命运之门强化版额外按键：R 刷新（付费重抽）、B 放逐当前门、S 跳过（领取金币与回血）。
  private handleGateDraftKey(code: string): boolean {
    const rules = this.config.rules;
    const gd = rules.gateDraft;
    if (code === 'KeyR') {
      const cost = this.gateRefreshCostNow();
      if (cost < 0 || this.player.gold < cost) {
        this.ui.pushFeed(cost < 0 ? '当前未开启刷新' : `金币不足 · 刷新需要 ${cost} 金币`, COLORS.muted);
        return true;
      }
      this.player.gold -= cost;
      this.gateDraftState.refreshes += 1;
      this.ui.hideChoice();
      this.state = 'playing';
      this.openGateDraftChoice();
      this.ui.pushFeed(`刷新命门 · 花费 ${cost} 金币`, 0xd68cff);
      this.audio.play('gold');
      return true;
    }
    if (code === 'KeyB') {
      if (!gateCanBanish(this.gateDraftState, this.gateDraftChoices.length)) {
        this.ui.pushFeed(gateCanBanish(this.gateDraftState) ? '至少保留一扇命门' : '本局放逐次数已用尽', COLORS.muted);
        return true;
      }
      const next = gateBanish(this.gateDraftState, this.gateDraftChoices, this.choiceIndex);
      if (next === this.gateDraftChoices) return true;
      this.gateDraftChoices = next;
      this.gateChoices = next.map((item) => item.gate);
      this.ui.hideChoice();
      this.state = 'playing';
      this.choiceIndex = Math.max(0, this.choiceIndex - 1);
      this.showGateDraftChoice();
      this.ui.pushFeed(`放逐命门 · 剩余 ${this.gateDraftState.banishesLeft} 次`, 0xd68cff);
      return true;
    }
    if (code === 'KeyS') {
      if (!gd.skipEnabled) return false;
      const skip = gateSkipReward(this.wave, rules);
      this.gateDraftState.skips += 1;
      this.ui.hideChoice();
      this.state = 'playing';
      this.attackHeld = false;
      this.intermission = 1.8;
      this.player.gold += skip.gold;
      const heal = Math.round(this.stats.maxHp * skip.healPct);
      let healed = 0;
      if (heal > 0) {
        healed = this.healPlayerHp(heal);
        this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
      }
      this.addFloatText(this.player.x, this.player.y - 62, `跳过金币 +${skip.gold}`, 'heal');
      this.ui.pushFeed(`跳过命门 · 金币 +${skip.gold} · 回复 ${healed} 生命`, 0xd68cff);
      this.audio.play('gold');
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // WP8 模板专有机制：沙漏评分 / 无尽轮回 / 生存时间轴 / 灵火推车 / 据点分数 / 双王同场与连战祝福
  // ---------------------------------------------------------------------------

  // 判断沙漏综合评分是否生效（challenge 模式 + challengeScore 规则组开启）。
  private isChallengeScoreActive(): boolean {
    return this.config.rules.mode === 'challenge' && isRuleGroupActive(this.config.rules, 'challengeScore');
  }

  // 判断是否采用综合评分模式：评分模式为 time 时走原 S/A/B/C 速通评级，不启用连击与四项加权。
  private isCompositeChallengeScoreActive(): boolean {
    return this.isChallengeScoreActive() && this.config.rules.challengeScore.mode === 'composite';
  }

  // 挑战模式击杀：推进连击倍率并记录最大连击，命中里程碑时发放金币奖励。
  private onChallengeKill(): void {
    if (!this.isCompositeChallengeScoreActive()) return;
    const cs = this.config.rules.challengeScore;
    const res = comboOnKill(this.comboState, cs, Math.max(0, this.ruleBonus.comboMaxBonus ?? 0));
    this.challengeMaxCombo = Math.max(this.challengeMaxCombo, this.comboState.maxCombo);
    if (res.milestone !== null) {
      // 连击倍率只作用于里程碑金币与连击评分，不改变攻击力；倍率越高里程碑金币越多。
      const gold = Math.round((12 + res.milestone * 0.6) * res.multiplier);
      this.player.gold += gold;
      this.addFloatText(this.player.x, this.player.y - 54, `连击里程碑 ${res.milestone} · +${gold}`, 'heal');
      this.ui.pushFeed(`连击 ${res.milestone} · 倍率 ×${res.multiplier.toFixed(1)} · 金币 +${gold}`, COLORS.goldBright);
    }
  }

  // 挑战模式受击：累计承伤比例并扣减连击档位。
  private onChallengeHurt(damage: number): void {
    if (!this.isCompositeChallengeScoreActive()) return;
    this.challengeDamageTaken += Math.max(0, damage);
    comboOnHurt(this.comboState, this.config.rules.challengeScore);
  }

  // 挑战模式逐帧推进连击衰减；连击大师（comboWindowBonus）延长断连前的衰减延迟窗口。
  private updateChallengeCombo(dt: number): void {
    if (!this.isCompositeChallengeScoreActive()) return;
    const cs = this.config.rules.challengeScore;
    const windowBonus = Math.max(0, this.ruleBonus.comboWindowBonus ?? 0);
    comboTick(this.comboState, dt, windowBonus > 0 ? { ...cs, comboDecayDelay: cs.comboDecayDelay + windowBonus } : cs);
  }

  // 结算沙漏综合评分并写入 challengeRank（映射 S=4/A=3/B=2/C=1/D=0），供结算页沿用现有评级展示。
  private settleChallengeScore(cleared: boolean): void {
    if (!this.isCompositeChallengeScoreActive()) return;
    const rules = this.config.rules;
    const total = this.totalWaves();
    const breakdown = evaluateChallengeScore(
      {
        cleared,
        remainingRatio: cleared ? Math.max(0, this.challengeRemaining) / Math.max(1, rules.challengeSeconds) : 0,
        damageTakenPct: this.challengeDamageTaken / Math.max(1, this.stats.maxHp),
        maxCombo: Math.max(this.challengeMaxCombo, this.comboState.maxCombo),
        totalKills: this.player.kills,
        wavesCleared: cleared ? total : Math.max(0, this.wave - 1),
        totalWaves: total,
      },
      rules.challengeScore,
      Math.max(0, this.ruleBonus.survivalScorePct ?? 0),
    );
    this.challengeBreakdown = breakdown;
    const map: Record<string, number> = { S: 4, A: 3, B: 2, C: 1, D: 0 };
    this.challengeRank = map[breakdown.rankKey] ?? 0;
    this.ui.pushFeed(
      `综合评分 ${breakdown.total.toFixed(1)} · ${breakdown.rankKey} 级（时间 ${breakdown.time.score} / 生存 ${breakdown.survival.score} / 连击 ${breakdown.combo.score} / 无伤 ${breakdown.noHit.score}）`,
      breakdown.rankColor,
    );
  }

  // 判断无尽轮回强化是否生效（endless 模式 + endlessCycle 规则组开启）。
  private isEndlessCycleActive(): boolean {
    return this.config.rules.mode === 'endless' && isRuleGroupActive(this.config.rules, 'endlessCycle');
  }

  // 无尽轮回：每轮第一波开始时推进轮次、掷出轮换词缀并结算轮初回血。
  private beginEndlessCycle(cycle: number): void {
    const rules = this.config.rules;
    const ec = rules.endlessCycle;
    const prev = this.endlessState.modifierId;
    const modifier = rollEndlessModifier(this.rng, rules, cycle, prev);
    this.endlessState.prevModifierId = prev;
    this.endlessState.modifierId = modifier;
    this.endlessState.cycle = cycle;
    this.endlessState.bestCycle = Math.max(this.endlessState.bestCycle, cycle);
    if (cycle <= 1) return;
    // 轮次推进后刷新属性，使轮回行者等按已通过轮次生效的恩赐立即更新。
    this.refreshStats();
    const heal = Math.round(this.stats.maxHp * Math.max(0, ec.cycleStartHealPct));
    if (heal > 0) {
      const healed = this.healPlayerHp(heal);
      this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
    }
    const modDef = getEndlessModifierDef(modifier ?? undefined);
    this.ui.pushFeed(`第 ${cycle} 轮开启${modDef ? ` · 轮换词缀「${modDef.name}」：${modDef.desc}` : ''}`, modDef?.color ?? 0x7fe3a8);
    if (modDef) this.ui.showAnnounce(`第 ${cycle} 轮 · ${modDef.name}`, modDef.desc, modDef.color, 1.8, false);
    if (endlessIsEndgame(cycle, rules)) this.ui.pushFeed('终末回廊 · 敌人携带词缀 · 成长倍率进入软上限', COLORS.crimson);
  }

  // 无尽轮回：轮末开启轮回宝箱，可选择「继续深入」或「存分撤离」。
  private openEndlessChest(cycle: number): void {
    const rules = this.config.rules;
    const reward = endlessChestReward(cycle, rules, this.ruleBonus.endlessChestGoldPct ?? 0, this.ruleBonus.endlessChestHealPct ?? 0);
    const rank = endlessExitRank(cycle);
    const ids = ['continue'];
    const choices: ChoiceView['choices'] = [
      {
        key: 'continue',
        name: '继续深入',
        glyph: '进',
        color: 0x7fe3a8,
        desc: `领取宝箱：金币 +${reward.gold}、回复 ${Math.round(reward.healPct * 100)}% 生命与一次恩赐三选一，进入第 ${cycle + 1} 轮。`,
        flavor: '轮回永续，越深越强',
        tag: '继续深入',
      },
    ];
    if (rules.endlessCycle.bankEnabled) {
      ids.push('bank');
      choices.push({
        key: 'bank',
        name: '存分撤离',
        glyph: '撤',
        color: COLORS.goldBright,
        desc: `领取宝箱后立即撤离结算，按抵达轮次评定撤离评级（当前 ${rank.key === 'NONE' ? '未评级' : `${rank.key} · ${rank.name}`}）。`,
        flavor: '见好就收也是一种胜利',
        tag: '存分撤离',
      });
    }
    this.openPendingChoice('endlessChest', ids, {
      tag: '轮回宝箱',
      title: `第 ${cycle} 轮通过 · 开启轮回宝箱`,
      subtitle: `金币 +${reward.gold} · 回复 ${Math.round(reward.healPct * 100)}% 生命 · 恩赐 ${reward.boonChoices} 选 1`,
      accent: 0x7fe3a8,
      choices,
      footer: '方向键选择 · 回车确认 · 数字键直接选择',
    });
  }

  // 判断生存时间轴是否生效（survival 模式 + survivalTimeline 规则组开启）。
  private isSurvivalTimelineActive(): boolean {
    return this.config.rules.mode === 'survival' && isRuleGroupActive(this.config.rules, 'survivalTimeline');
  }

  // 判断怪物类型是否属于远程/召唤类（弹幕阶段暂停远程刷怪时用于替换）。
  private isRangedEnemyType(type: EnemyType): boolean {
    return type === 'archer' || type === 'shaman' || type === 'flyer' || type === 'gunner' || type === 'totem' || type === 'knifeThrower' || type === 'hexpriest';
  }

  // 依次处理生存时间轴事件：遇到补给事件时打开弹窗并把同批后续事件暂存队列，待补给结算后继续处理，
  // 避免同一帧的精英潮、弹幕、后续补给或终幕事件因提前 return 被丢弃；返回 true 表示已触发通关结算。
  private processSurvivalEvents(events: SurvivalEvent[]): boolean {
    const st = this.config.rules.survivalTimeline;
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      if (event.type === 'supply') {
        if (index + 1 < events.length) this.survivalEventQueue.push(...events.slice(index + 1));
        this.openSurvivalSupply(event.seconds);
        return false;
      }
      if (event.type === 'elite-advance') {
        this.ui.pushFeed(`精英潮即将来袭 · 约 ${event.seconds} 秒后`, COLORS.gold);
      } else if (event.type === 'elite-surge-warn') {
        this.ui.showAnnounce('精英潮预警', `${Math.round(st.eliteSurgeWarnSeconds * 10) / 10} 秒后精英入场`, COLORS.emberBright, Math.max(0.6, st.eliteSurgeWarnSeconds), true);
        this.flashScreen(0.12, COLORS.emberBright);
        this.audio.play('wave');
      } else if (event.type === 'elite-surge') {
        this.spawnSurvivalSurge();
      } else if (event.type === 'barrage-start') {
        this.ui.showAnnounce('弹幕阶段', `环形弹幕每 ${st.barrageInterval} 秒齐射 · 寻找 ${Math.round(st.barrageGapDeg)}° 缺口`, COLORS.violet, 1.8, true);
        this.ui.pushFeed(`弹幕阶段开始 · 每轮前 ${Math.min(st.barrageWarnSeconds, st.barrageInterval)} 秒预警`, COLORS.violet);
      } else if (event.type === 'barrage-warn') {
        this.flashScreen(0.08, COLORS.violet);
        // 两阶段预警：先锁定本轮齐射角度并描出收拢弹环，再用青金色弧段标出安全缺口方向供玩家提前走位。
        const angles = survivalBarrageAngles(this.rng, st.barrageCount, st.barrageGapDeg);
        this.survivalPendingBarrage = angles;
        const warnDur = Math.max(0.1, Math.min(st.barrageWarnSeconds, st.barrageInterval));
        this.spawnRingFx(this.player.x, this.player.y, COLORS.violet, 300, 336, 5, warnDur);
        this.spawnRingFx(this.player.x, this.player.y, COLORS.violet, 90, 130, 4, warnDur);
        const gapCenter = this.pendingBarrageGapCenter(angles);
        if (gapCenter !== null) {
          this.spawnSlashFx(this.player.x, this.player.y, gapCenter, 330, Math.max(0.3, (st.barrageGapDeg * Math.PI) / 180), COLORS.teal, 1, false, true);
        }
      } else if (event.type === 'barrage-volley') {
        this.fireTimelineBarrage();
      } else if (event.type === 'finale-start') {
        this.ui.showAnnounce('终幕倒计时', `坚持最后 ${event.seconds} 秒！`, COLORS.crimson, 1.8, true);
        this.audio.play('wave');
      } else if (event.type === 'clear') {
        // 黎明清场演出：以主角为中心扩散晨光并白闪，清空子弹后结算胜利。
        this.spawnRingFx(this.player.x, this.player.y, COLORS.goldBright, 30, 720, 16, 0.7);
        this.spawnRingFx(this.player.x, this.player.y, COLORS.teal, 20, 460, 8, 0.55);
        this.flashScreen(0.32, 0xfff3cf);
        this.audio.play('boon');
        this.clearEnemyBullets();
        this.waveActive = false;
        this.endRun(true);
        return true;
      } else if (event.type === 'cleanup-start') {
        // clearOnTimer 关闭：倒计时归零后停止刷怪与时间轴事件，清空场上剩余敌人与传送门后才结算胜利。
        this.survivalCleanup = true;
        this.waveActive = false;
        this.ui.showAnnounce('倒计时归零', '停止刷怪 · 清空剩余敌人即可获胜', COLORS.teal, 2, true);
        this.ui.pushFeed('清场结算 · 清空剩余敌人后获胜', COLORS.teal);
        this.audio.play('wave');
      }
    }
    return false;
  }

  // 生存时间轴版主循环：按进度触发补给三选一、精英潮、环形弹幕、终幕与归零清场。
  private updateSurvivalTimeline(dt: number): void {
    const rules = this.config.rules;
    const st = rules.survivalTimeline;
    const total = Math.max(1, rules.survivalSeconds);
    this.survivalElapsed += dt;
    this.survivalLeft = Math.max(0, total - this.survivalElapsed);
    const progress = clamp(this.survivalElapsed / total, 0, 1);
    this.advanceModeWave(Math.min(30, 1 + Math.floor(this.survivalElapsed / Math.max(6, total / 8))));
    // 余烬强化倒计时由 simulate 统一推进，避免同一计时器每帧被扣减两次。
    if (this.survivalRangedPauseT > 0) this.survivalRangedPauseT = Math.max(0, this.survivalRangedPauseT - dt);
    const events = survivalTimelineTick(this.survivalTimeline, dt, total, st);
    if (this.processSurvivalEvents(events)) return;
    if (this.state !== 'playing') return;
    if (this.survivalCleanup) {
      const bossAlive = Boolean(this.boss && this.boss.hp > 0);
      if (this.aliveEnemyCount() === 0 && this.portals.length === 0 && !bossAlive) {
        this.clearEnemyBullets();
        this.endRun(true);
        return;
      }
      this.updatePortals(dt);
      return;
    }
    this.survivalSpawnT -= dt;
    if (this.survivalSpawnT <= 0) {
      const baseInterval = Math.max(0.28, rules.survivalInterval * (1 - progress * 0.32));
      const surgeActive = this.survivalElapsed < this.survivalSurgeUntil;
      this.survivalSpawnT = survivalSpawnInterval(baseInterval, surgeActive, st);
      const batch = Math.max(1, Math.round(rules.survivalBatch + progress * 2));
      const cap = clamp(Math.round(rules.survivalEnemyCap), 10, 80);
      let contact = 0;
      for (const enemy of this.enemies) {
        if (enemy.alive && !this.isRangedEnemyType(enemy.type)) contact += 1;
      }
      for (let index = 0; index < batch && this.remainingInWave() < cap; index += 1) {
        this.survivalSpawnTick += 1;
        const type = this.pickSurvivalEnemy(progress);
        const ranged = this.isRangedEnemyType(type);
        // 弹幕阶段短时暂停远程出怪：远程类型改为近战。
        if (ranged && this.survivalRangedPauseT > 0) continue;
        // 贴身近战同屏上限：达到 contactCap 后不再补充近战（远程照常）。
        if (!ranged && !survivalCanSpawnContact(contact, st)) continue;
        if (!ranged) contact += 1;
        const elite = this.rng.chance(0.04 + progress * 0.16) || (progress > 0.3 && this.survivalSpawnTick % 12 === 0);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 打开生存补给三选一（弹窗期间时间轴暂停）。
  private openSurvivalSupply(seconds: number): void {
    const st = this.config.rules.survivalTimeline;
    const options = survivalSupplyOptions(st);
    this.openPendingChoice(
      'supply',
      options.map((option) => option.id),
      {
        tag: `生存 ${seconds} 秒 · 空投补给`,
        title: '选择一项空投补给',
        subtitle: `${options.length} 项择一 · 立即生效`,
        accent: COLORS.teal,
        choices: options.map((option) => ({
          key: option.id,
          name: option.name,
          glyph: option.glyph,
          color: option.color,
          desc: option.desc,
          flavor: '空投补给已抵达',
          tag: '补给',
        })),
        footer: '方向键选择 · 回车确认 · 数字键直接选择',
      },
    );
  }

  // 生存精英潮：派遣配置数量的带词缀精英入场，并在短时间内拉长刷怪间隔。
  private spawnSurvivalSurge(): void {
    const st = this.config.rules.survivalTimeline;
    const count = clamp(Math.round(st.eliteSurgeCount), 1, 10);
    const pool: EnemyType[] = ['brute', 'assassin', 'shaman', 'runner'];
    for (let index = 0; index < count; index += 1) this.openPortal(pool[index % pool.length], true);
    this.survivalSurgeUntil = this.survivalElapsed + 6;
    this.ui.showAnnounce('精英潮来袭', `${count} 名强化精英正在入场`, COLORS.emberBright, 1.8, true);
    this.ui.pushFeed(`精英潮 · ${count} 名精英入场 · 刷怪间隔 ×${st.eliteSurgeSpawnIntervalMul}`, COLORS.gold);
    this.audio.play('heal');
  }

  // 生存弹幕齐射：以主角为中心发射带 45° 缺口的一圈弹幕（受同屏子弹上限约束）。
  private fireTimelineBarrage(): void {
    const st = this.config.rules.survivalTimeline;
    this.survivalRangedPauseT = Math.max(0, st.barrageStopRangedSpawn);
    const angles = this.survivalPendingBarrage ?? survivalBarrageAngles(this.rng, st.barrageCount, st.barrageGapDeg);
    this.survivalPendingBarrage = null;
    const px = this.player.x;
    const py = this.player.y;
    // 收拢式环形弹幕：在主角外圈 330 像素成环生成，沿缺口外的方向向内收拢；站在原点会被命中，
    // 必须提前走位进入缺口扇形或冲出弹环。
    const ringRadius = 330;
    this.spawnRingFx(px, py, COLORS.violet, ringRadius - 18, ringRadius + 6, 6, 0.3);
    const enemyBullets = this.bullets.filter((bullet) => bullet.source === 'enemy').length;
    let budget = Math.max(0, st.barrageBulletCap - enemyBullets);
    for (const angle of angles) {
      if (budget <= 0) break;
      const ox = px + Math.cos(angle) * ringRadius;
      const oy = py + Math.sin(angle) * ringRadius;
      // 弹幕专家：按 barrageDamageTakenPct 调整时间轴环形弹幕伤害。
      const barrageDamage = Math.max(1, Math.round(st.barrageBulletDamage * this.barrageDamageMult()));
      this.fireEnemyBullet(ox, oy, angle + Math.PI, st.barrageBulletSpeed, barrageDamage, 'orb', COLORS.violet, 9, { barrage: true });
      budget -= 1;
    }
    this.audio.play('portal');
  }

  // 计算环形弹幕最大空档的中心角度（即安全缺口方向），供预警弧段提示玩家提前走位。
  private pendingBarrageGapCenter(angles: number[]): number | null {
    if (angles.length === 0) return null;
    const sorted = [...angles].sort((a, b) => a - b);
    let bestGap = -1;
    let bestCenter = 0;
    for (let index = 0; index < sorted.length; index += 1) {
      const current = sorted[index];
      const next = index + 1 < sorted.length ? sorted[index + 1] : sorted[0] + TAU;
      const gap = next - current;
      if (gap > bestGap) {
        bestGap = gap;
        bestCenter = current + gap / 2;
      }
    }
    return bestCenter;
  }

  // 判断灵火推车是否生效（escort 模式 + escortPush 规则组开启）。
  private isEscortPushActive(): boolean {
    return this.config.rules.mode === 'escort' && isRuleGroupActive(this.config.rules, 'escortPush');
  }

  // 添薪：护送灵火附近击杀敌人累积薪火，满层直接推进灵火进度并停在检查点/首领门前，鼓励贴火清怪。
  private onEscortKindleKill(x: number, y: number, elite: boolean): void {
    if (!this.isEscortPushActive() || !this.escortPush || !this.flame) return;
    const state = this.escortPush;
    if (state.finished || state.pauseT > 0) return;
    if (dist(x, y, this.flame.x, this.flame.y) > ESCORT_KINDLE_RADIUS) return;
    this.escortKindleKills += elite ? 2 : 1;
    if (this.escortKindleKills < ESCORT_KINDLE_NEED) return;
    this.escortKindleKills = 0;
    const pushed = escortKindlePush(state, this.config.rules.escortPush);
    if (pushed <= 0) return;
    const gained = Math.round(pushed * 1000) / 10;
    this.flame.progress = state.progress;
    this.spawnRingFx(this.flame.x, this.flame.y, 0xffb35c, 14, 140, 6, 0.42);
    this.addFloatText(this.flame.x, this.flame.y - 60, `添薪 +${gained}%`, 'info');
    this.audio.play('pickup');
  }

  // 灵火推车版护送主循环：推车/阻挡/回滚/检查点/首领守门/加时与胜负。
  private updateEscortPush(dt: number): void {
    const flame = this.flame;
    if (!flame) return;
    const rules = this.config.rules;
    const ep = rules.escortPush;
    if (!this.escortPush) this.escortPush = createEscortPushState(ep, rules.escortDuration);
    const state = this.escortPush;
    const p = this.player;
    const pushRadius = ep.pushRadius * (1 + Math.max(0, this.ruleBonus.escortPushRadiusPct ?? 0));
    const playerNear = dist(p.x, p.y, flame.x, flame.y) <= pushRadius;
    let enemyInContest = false;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (dist(enemy.x, enemy.y, flame.x, flame.y) <= ep.contestRadius + enemy.r * 0.4) {
        enemyInContest = true;
        break;
      }
    }
    const bossAlive = Boolean(this.boss && this.boss.kind === (ep.bossKind as BossKind));
    // 坚定脚步：按 ruleBonus 调整灵火回滚速率（负值降低）与回滚延迟（额外秒数）后再推进推车逻辑。
    const rollbackRatePct = this.ruleBonus.escortRollbackRatePct ?? 0;
    const rollbackDelayBonus = Math.max(0, this.ruleBonus.escortRollbackDelayBonus ?? 0);
    const tickRules =
      rollbackRatePct !== 0 || rollbackDelayBonus > 0
        ? {
            ...ep,
            rollbackRate: Math.max(0, ep.rollbackRate * Math.max(0, 1 + rollbackRatePct)),
            rollbackDelay: Math.max(0, ep.rollbackDelay + rollbackDelayBonus),
          }
        : ep;
    const events = tickEscortPush(state, dt, {
      playerInPushRadius: playerNear,
      enemyInContestRadius: enemyInContest,
      bossAlive,
      flameHp: flame.hp,
      rules: tickRules,
      duration: rules.escortDuration,
    });
    for (const event of events) {
      if (event.type === 'checkpoint') {
        const heal = Math.round(flame.maxHp * event.healPct);
        flame.hp = Math.min(flame.maxHp, flame.hp + heal);
        this.ui.showAnnounce(`检查点 ${event.index + 1} 已抵达`, `灵火回复 ${heal} · 加时 ${event.timeBonus} 秒 · 停顿 ${event.pauseSeconds} 秒`, COLORS.teal, 1.9, false);
        this.ui.pushFeed(`检查点奖励 · 加时 +${event.timeBonus} 秒 · 回复 ${Math.round(event.healPct * 100)}% 灵火`, COLORS.teal);
        const pool: EnemyType[] = ['brute', 'assassin', 'shaman'];
        for (let index = 0; index < event.elites; index += 1) this.openPortal(pool[index % pool.length], true);
        this.audio.play('boon');
        this.spawnRingFx(flame.x, flame.y, COLORS.teal, 30, 200, 8, 0.5);
        this.redrawEscortRoute();
      } else if (event.type === 'boss') {
        this.spawnBoss(ep.bossKind as BossKind, { hpScale: ep.bossHpScale });
      } else if (event.type === 'overtime') {
        this.ui.showAnnounce('灵火加时', `玩家守在灵火旁 · 加时 ${Math.round(event.seconds)} 秒`, 0xffb35c, 1.8, true);
        this.flashScreen(0.1, 0xffb35c);
      } else if (event.type === 'win') {
        this.waveActive = false;
        this.endRun(true);
        return;
      } else if (event.type === 'fail') {
        this.waveActive = false;
        this.ui.showAnnounce(event.reason === 'flame' ? '灵火熄灭' : '护送超时', event.reason === 'flame' ? '灵火生命归零' : '未能在时限内抵达下一检查点', COLORS.crimson, 1.6, true);
        this.defeatCause = event.reason === 'flame' ? '灵火生命归零，护火失败' : '护送超时，未在时限内抵达下一检查点';
        this.endRun(false);
        return;
      }
    }
    if (this.state !== 'playing') return;
    if (playerNear && p.hp > 0) this.healPlayerHp(escortPlayerRegen(this.stats.maxHp, ep) * dt);
    // 余烬共鸣：灵火每秒按最大生命比例缓慢回复。
    const flameRegenPerSec = Math.max(0, this.ruleBonus.escortFlameRegenPerSec ?? 0);
    if (flameRegenPerSec > 0 && flame.hp > 0) flame.hp = Math.min(flame.maxHp, flame.hp + flame.maxHp * flameRegenPerSec * dt);
    flame.progress = state.progress;
    const pos = this.flamePathAt(flame.progress);
    flame.x = pos.x;
    flame.y = pos.y;
    this.advanceModeWave(this.progressTierWave(flame.progress));
    flame.view.position.set(pos.x, pos.y);
    flame.body.y = Math.sin(this.elapsed * 3.6) * 4;
    flame.body.scale.set(1 + 0.05 * Math.sin(this.elapsed * 6.2), 1 + 0.07 * Math.sin(this.elapsed * 5.1 + 1));
    flame.glow.alpha = (state.moving ? 0.45 : 0.22) + 0.12 * Math.sin(this.elapsed * 4.2);
    flame.fill.scale.x = Math.max(0.001, flame.hp / Math.max(1, flame.maxHp));
    this.escortSpawnT -= dt;
    const cap = 28;
    if (this.escortSpawnT <= 0) {
      const interval = Math.max(0.45, rules.escortSpawnInterval * (1 - flame.progress * 0.2));
      this.escortSpawnT = interval;
      const batch = Math.max(1, Math.round(rules.escortSpawnBatch + flame.progress));
      for (let index = 0; index < batch && this.aliveEnemyCount() + this.portals.length < cap; index += 1) {
        this.escortSpawnTick += 1;
        const type = this.pickModeEnemy(flame.progress);
        const elite = this.rng.chance(0.05 + flame.progress * 0.14) || (flame.progress > 0.25 && this.escortSpawnTick % 14 === 0);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 判断据点分数是否生效（capture 模式 + captureScore 规则组开启）。
  private isCaptureScoreActive(): boolean {
    return this.config.rules.mode === 'capture' && isRuleGroupActive(this.config.rules, 'captureScore');
  }

  // 持旗手选择目标据点：优先未被占领的最近据点，全部已占领时返回最近的已占据点。
  private nearestCaptureZone(x: number, y: number): CaptureZone | null {
    let best: CaptureZone | null = null;
    let bestScore = Infinity;
    for (const zone of this.zones) {
      const score = dist(x, y, zone.x, zone.y) + (zone.captured ? 100000 : 0);
      if (score < bestScore) {
        bestScore = score;
        best = zone;
      }
    }
    return best;
  }

  // 据点分数版占点主循环：双据点读条、每秒得分、双阵加成、加时赛、占点奖励与反扑、首领登场。
  private updateCaptureScore(dt: number): void {
    const rules = this.config.rules;
    const cs = rules.captureScore;
    const total = Math.max(1, rules.captureTimeLimit);
    if (!this.captureState) this.captureState = createCaptureScoreState(Math.max(1, this.zones.length), total);
    const state = this.captureState;
    const p = this.player;
    const occupancy: CaptureOccupancy[] = [];
    const bannermanInside: boolean[] = [];
    for (const zone of this.zones) {
      const playerInside = dist(p.x, p.y, zone.x, zone.y) <= zone.r;
      let enemyInside = false;
      let flag = false;
      for (const enemy of this.enemies) {
        if (!enemy.alive) continue;
        if (dist(enemy.x, enemy.y, zone.x, zone.y) <= zone.r + enemy.r * 0.4) {
          enemyInside = true;
          if (enemy.type === 'bannerman') flag = true;
        }
      }
      occupancy.push(playerInside && enemyInside ? 'both' : playerInside ? 'player' : enemyInside ? 'enemy' : 'none');
      bannermanInside.push(flag);
    }
    // 据点疾步 / 回响据点：玩家进出据点时刷新属性，使攻速与移速加成即时生效。
    const playerInZone = occupancy.some((item) => item === 'player' || item === 'both');
    if (playerInZone !== this.capturePlayerInZone) {
      this.capturePlayerInZone = playerInZone;
      this.refreshStats();
    }
    // 寸步不让：按 ruleBonus.captureDecayPct 调整占点进度衰减速率（负值降低衰减）后再推进占点逻辑。
    const decayPct = this.ruleBonus.captureDecayPct ?? 0;
    const captureTickRules = decayPct !== 0 ? { ...cs, decayRate: Math.max(0, cs.decayRate * Math.max(0, 1 + decayPct)) } : cs;
    const events = tickCaptureScore(state, dt, {
      rules: captureTickRules,
      occupancy,
      bannermanInside,
      wave: Math.max(1, this.wave),
      captureSeconds: rules.captureSeconds,
      goldMul: (1 + this.stats.goldGain) * this.config.loot.goldMultiplier * this.goldMult(),
    });
    this.captureElapsed = state.elapsed;
    this.captureTimeLeft = state.overtime ? Math.max(0, state.overtimeLeft) : Math.max(0, total - state.elapsed);
    for (let index = 0; index < this.zones.length; index += 1) {
      const zone = this.zones[index];
      const logic = state.zones[index];
      zone.progress = logic.progress * rules.captureSeconds;
      zone.captured = logic.captured;
      zone.contested = logic.contested;
    }
    this.advanceModeWave(state.overtime ? 4 : this.progressTierWave(clamp(state.elapsed / total, 0, 1)));
    for (const event of events) {
      if (event.type === 'captured') {
        const zone = this.zones[event.index];
        p.gold += event.reward.gold;
        const heal = Math.round(this.stats.maxHp * event.reward.healPct);
        let healed = 0;
        if (heal > 0) {
          healed = this.healPlayerHp(heal);
          this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
        }
        this.addFloatText(p.x, p.y - 62, `占点金币 +${event.reward.gold}`, 'heal');
        this.ui.showAnnounce(`据点 ${event.index + 1} 已占领`, `金币 +${event.reward.gold} · 回复 ${healed} 生命 · 开始每秒得分`, 0x62d8c8, 1.6, false);
        this.spawnRingFx(zone.x, zone.y, COLORS.teal, 30, event.reward.shockRadius, 10, 0.5);
        this.emitBurst(zone.x, zone.y, 20, COLORS.teal, { speedMin: 80, speedMax: 260, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.4, lifeMax: 0.7 });
        if (event.reward.shockRadius > 0) this.applyPlayerAreaDamage(zone.x, zone.y, event.reward.shockRadius, 1, { skill: false });
        this.audio.play('boon');
        if (cs.captureWaveOnCapture) {
          // 反扑波：占领后立刻从据点四周刷出 3 名敌人（首名为精英）。
          const pool: EnemyType[] = ['crawler', 'assassin', 'archer'];
          for (let index = 0; index < 3; index += 1) this.openPortal(pool[(event.index + index) % pool.length], index === 0);
        }
        if (captureShouldSpawnBoss(state.captures, cs) && !this.captureBossSpawned) {
          this.captureBossSpawned = true;
          this.spawnBoss(cs.bossKind as BossKind, { hpScale: cs.bossHpScale });
        }
      } else if (event.type === 'double-start') {
        this.refreshStats();
        this.ui.pushFeed(`双阵齐鸣 · 每秒 ${(cs.scorePerSecond * 2 * cs.doubleZoneBonus).toFixed(1)} 分 · 攻击 +${Math.round(cs.zoneBuffPct * 100)}%`, 0xffd166);
        this.audio.play('rare');
      } else if (event.type === 'double-end') {
        this.refreshStats();
        this.ui.pushFeed('双阵中断 · 得分回落至单阵', COLORS.muted);
      } else if (event.type === 'overtime') {
        this.ui.showAnnounce('加时赛', `时限已到未达标 · 加时 ${event.seconds} 秒`, 0xffb35c, 1.8, true);
        this.flashScreen(0.1, 0xffb35c);
      } else if (event.type === 'win') {
        this.waveActive = false;
        this.endRun(true);
        return;
      } else if (event.type === 'lose') {
        this.waveActive = false;
        this.defeatCause = event.reason === 'time'
          ? '据点争夺超时，未能在时限内达到目标分'
          : event.reason === 'gap'
            ? `据点争夺超时，剩余分差超过加时阈值 ${cs.overtimeTriggerGap} 分`
            : '加时赛结束，仍未达到目标分';
        this.endRun(false);
        return;
      }
    }
    if (this.state !== 'playing') return;
    for (let index = 0; index < this.zones.length; index += 1) this.redrawCaptureZone(this.zones[index], index);
    const progress = clamp(state.elapsed / total, 0, 1);
    this.captureSpawnT -= dt;
    const cap = 26;
    if (this.captureSpawnT <= 0) {
      const interval = Math.max(0.55, rules.captureSpawnInterval * (1 - progress * 0.3));
      this.captureSpawnT = interval;
      const batch = Math.max(1, Math.round(2 + progress * 2));
      for (let index = 0; index < batch && this.aliveEnemyCount() + this.portals.length < cap; index += 1) {
        this.captureSpawnTick += 1;
        const type = this.pickModeEnemy(progress);
        const elite = this.rng.chance(0.04 + progress * 0.14) || (progress > 0.3 && this.captureSpawnTick % 14 === 0);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 判断双王同场是否生效（twinBoss 规则组开启；bossrush 走遭遇表，其余适用玩法在双王波次触发同场简版）。
  private isTwinBossActive(): boolean {
    const rules = this.config.rules;
    if (isRuleGroupActive(rules, 'twinBoss')) return true;
    // 攻城终局双王：defense 玩法不在 twinBoss 规则组适用范围内，攻城规则组的终局双王开关单独启用简版同场双王。
    return this.isSiegeMode() && rules.siege.dualBossFinaleEnabled;
  }

  // 判断连战祝福规则组是否生效（bossrush 模式 + bossRush 规则组开启）。
  private isBossRushGroupActive(): boolean {
    return this.config.rules.mode === 'bossrush' && isRuleGroupActive(this.config.rules, 'bossRush');
  }

  // 连战模式击杀首领的总回血比例：基础 bossRushHealPct + 开启连战祝福时的额外回血 blessingHealOnKillPct，供击杀结算、HUD 与开场播报共用。
  private bossRushKillHealPct(): number {
    const br = this.config.rules.bossRush;
    const extra = this.isBossRushGroupActive() && br.blessingEnabled ? Math.max(0, br.blessingHealOnKillPct) : 0;
    return Math.max(0, this.config.rules.bossRushHealPct + extra);
  }

  // 获取当前波次按出场时间稳定升序排列的原始首领条目，供非连战双王配对与触发顺序判定共用。
  private twinRawBossEntries() {
    return resolveWaveDef(this.config, this.wave).entries
      .filter((entry) => bossKindOf(entry.type) !== null)
      .sort((a, b) => Math.max(0, a.at) - Math.max(0, b.at));
  }

  // 双王同场：bossrush 按场次遭遇表生成两位首领与护卫；其余模式取当前波次定义的前两位首领同场且不追加护卫。
  // pairOverride 用于非连战模式按触发时的实际队列配对生成两位首领，避免精英之王等追加首领打乱原始条目配对。
  private spawnTwinEncounter(pairOverride?: readonly [BossKind, BossKind]): void {
    const rules = this.config.rules;
    let first: BossKind;
    let second: BossKind;
    let guards = 0;
    if (rules.mode === 'bossrush') {
      const enc = twinEncounterAt(this.twinEncounterIndex, rules);
      first = enc.bosses[0] as BossKind;
      second = enc.bosses[1] as BossKind;
      guards = enc.guards;
    } else {
      // 与 buildWave 同口径按出场时间稳定升序取前两位首领，避免编排顺序与 at 顺序不一致时配对错位。
      const kinds = pairOverride
        ? [...pairOverride]
        : this.twinRawBossEntries().map((entry) => bossKindOf(entry.type) as BossKind);
      first = kinds[0];
      second = kinds[1] ?? kinds[0];
    }
    this.twinEncounterIndex += 1;
    this.twinToken = createTwinTokenState(rules);
    this.twinEnraged = false;
    this.twinInherited = [];
    this.twinInheritT = 0;
    this.twinGimmickT = 1.5;
    this.twinGimmickCastT = 0;
    this.spawnBoss(first);
    this.spawnBoss(second, { partner: true, hpScale: rules.twinBoss.partnerHpMul });
    for (let index = 0; index < guards; index += 1) this.openPortal(this.pickModeEnemy(0.5), false);
    if (rules.mode === 'bossrush') {
      this.ui.pushFeed(`第 ${this.twinEncounterIndex} 场 · 双王同场 · 护卫 ${guards}`, COLORS.goldBright);
    } else {
      this.ui.pushFeed('双王同场 · 两位首领同时现身', COLORS.goldBright);
    }
    if (this.isTowerMode()) {
      // 塔防终局双王简版：两王同时沿路径攻城，不轮换令牌。
      this.ui.pushFeed('两位首领同时沿路径进攻 · 倒下一王后另一位继续攻城', COLORS.gold);
    } else {
      this.ui.pushFeed(`只有持令牌的王会进攻 · 令牌每 ${rules.twinBoss.tokenInterval} 秒轮换`, COLORS.gold);
    }
  }

  // 创建双王令牌场地标记（仅一次）：外层菱形令牌 + 「令」字，添加到 fxLayer 悬停在持令牌首领头顶。
  private ensureTwinTokenMarker(): void {
    if (this.twinTokenMarker) return;
    const container = new Container();
    const g = new Graphics();
    const label = makeText('令', { size: 14, font: 'display', weight: 'bold', color: COLORS.goldBright, anchor: 0.5 });
    container.addChild(g, label);
    this.fxLayer.addChild(container);
    this.twinTokenMarker = container;
    this.twinTokenMarkerG = g;
    this.twinTokenMarkerLabel = label;
  }

  // 每帧刷新双王令牌标记：跟随持令牌首领，倒计时弧随剩余时间缩短，预警阶段转红并加速旋转。
  private updateTwinTokenMarker(dt: number): void {
    const twinActive = this.isTwinBossActive() && !this.isTowerMode() && this.twinPartner !== null && this.boss !== null;
    const holder = twinActive ? (this.twinToken.holder === 0 ? this.boss : this.twinPartner) : null;
    if (!twinActive || !holder || holder.hp <= 0) {
      if (this.twinTokenMarker) this.twinTokenMarker.visible = false;
      return;
    }
    this.ensureTwinTokenMarker();
    const container = this.twinTokenMarker;
    const g = this.twinTokenMarkerG;
    const label = this.twinTokenMarkerLabel;
    if (!container || !g || !label) return;
    const tb = this.config.rules.twinBoss;
    const ratio = clamp(this.twinToken.timer / Math.max(0.5, tb.tokenInterval), 0, 1);
    const warned = this.twinToken.warned;
    const bob = Math.sin(this.elapsed * 4.4) * 4;
    container.visible = true;
    container.position.set(holder.x, holder.y - holder.r - 48 + bob);
    const pulse = 1 + (warned ? 0.12 * Math.abs(Math.sin(this.elapsed * 12)) : 0.04 * Math.sin(this.elapsed * 5));
    container.scale.set(pulse);
    const color = warned ? 0xff7a5c : COLORS.goldBright;
    g.clear();
    // 底层光晕与轮换倒计时弧：弧长随令牌剩余时间收缩，预警时闪烁。
    g.circle(0, 0, 25).fill({ color, alpha: warned ? 0.16 + 0.08 * Math.abs(Math.sin(this.elapsed * 12)) : 0.1 });
    g.circle(0, 0, 20).stroke({ width: 2, color: 0x0a0c14, alpha: 0.55 });
    g.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + TAU * ratio).stroke({ width: 3.4, color, alpha: 0.95, cap: 'round' });
    // 旋转刻度（四枚小三角）：随令牌缓转，预警时加速。
    for (let k = 0; k < 4; k += 1) {
      const ang = this.elapsed * (warned ? 4.2 : 1.5) + (k * TAU) / 4;
      const cx = Math.cos(ang) * 29;
      const cy = Math.sin(ang) * 29;
      g.circle(cx, cy, 2.6).fill({ color, alpha: warned ? 0.95 : 0.7 });
    }
    // 令牌本体：菱形牌面 + 内框。
    g.poly([0, -14, 12, 0, 0, 14, -12, 0]).fill({ color: 0x2a1f0a, alpha: 0.94 }).stroke({ width: 2.2, color, alpha: 0.95 });
    g.poly([0, -8, 7, 0, 0, 8, -7, 0]).stroke({ width: 1.2, color: 0xfff3cf, alpha: 0.5 });
    const fill = hexColorText(color);
    if (label.style.fill !== fill) label.style.fill = fill;
  }

  // 首领更新总入口：单王沿用原逻辑并叠加连战阶段 2 攻速/移速；双王同场按令牌轮换决定谁出主招，并处理狂暴继承与连战转场。
  private updateBosses(dt: number): void {
    const rules = this.config.rules;
    const twinActive = this.isTwinBossActive() && this.twinPartner !== null && this.boss !== null;
    // 塔防终局双王为简版同场：不轮换令牌，两王始终同时沿路径推进。
    const towerTwin = twinActive && this.isTowerMode();
    if (twinActive && !towerTwin) {
      const tick = twinTokenTick(this.twinToken, dt, rules);
      if (tick.warning) {
        const nextHolder = this.twinToken.holder === 0 ? this.twinPartner : this.boss;
        this.flashScreen(0.06, COLORS.goldBright);
        this.audio.play('select');
        this.ui.pushFeed(`令牌轮换预警 · ${nextHolder?.name ?? '下一位首领'} 即将获得令牌`, COLORS.goldBright);
      }
      if (tick.rotate) {
        const holderBoss = this.twinToken.holder === 0 ? this.boss : this.twinPartner;
        if (holderBoss) holderBoss.cd = Math.max(holderBoss.cd, 0.8);
        this.ui.pushFeed(`令牌易主 · ${holderBoss?.name ?? ''} 开始进攻`, COLORS.goldBright);
        if (holderBoss) this.spawnRingFx(holderBoss.x, holderBoss.y, COLORS.goldBright, 20, 180, 6, 0.4);
      }
    }
    const list: Array<{ boss: BossState; partner: boolean }> = [];
    if (this.boss) list.push({ boss: this.boss, partner: false });
    if (this.twinPartner) list.push({ boss: this.twinPartner, partner: true });
    for (const entry of list) {
      const boss = entry.boss;
      if (boss !== this.boss && boss !== this.twinPartner) continue;
      if (boss.hp <= 0) continue;
      if (boss.exposeT && boss.exposeT > 0) boss.exposeT = Math.max(0, boss.exposeT - dt);
      const holder = !twinActive || towerTwin || this.twinToken.holder === (entry.partner ? 1 : 0);
      if (holder) {
        const prevScale = this.bossDmgScaleOverride;
        this.bossDmgScaleOverride = entry.partner ? rules.twinBoss.partnerDmgMul : 1;
        // 双王同场且当前由持令牌首领出招：标记令牌出招期间，供令牌恩赐减免主角承受的伤害。
        // 上下文必须在阶段 2 判定与变招之前设置，否则阶段变招生成的弹幕/陷阱会漏乘令牌与伙伴倍率。
        const prevHolderActing = this.twinHolderActing;
        this.twinHolderActing = twinActive && !towerTwin;
        // 记录当前出招首领，供狂怒词缀在阶段变招、弹幕、陷阱与直接伤害结算时按出招者生效。
        const prevSource = this.bossAttackSource;
        this.bossAttackSource = boss;
        // 连战规则组：阶段 2 按 phase2AtPct 触发（不依赖各首领内置阶段阈值）。
        if (this.isBossRushGroupActive() && rules.bossRush.phase2Enabled && boss.hp > 0 && bossRushShouldEnterPhase2(boss.hp / Math.max(1, boss.maxHp), boss.phase, rules.bossRush)) {
          this.beginBossPhase(boss, 2, `${boss.name} · 阶段 2`, '首领进入阶段 2 · 攻速与移速提升');
        }
        // 阶段 2 攻速/移速加成只在连战规则组生效且开启阶段 2 时提供，避免其他玩法或关闭开关后仍套用。
        const phaseBonus =
          this.isBossRushGroupActive() && rules.bossRush.phase2Enabled ? bossRushPhase2Bonus(rules, boss.phase) : { haste: 0, move: 0 };
        if (phaseBonus.haste > 0) boss.cd = Math.max(0, boss.cd - dt * phaseBonus.haste);
        // 双王狂暴攻速加成：非塔防双王幸存者狂暴期间按 enrageHaste 持续缩减出招冷却，而非只在倒下瞬间扣一次。
        const enrageHaste = this.isTwinBossActive() && this.twinEnraged && !this.isTowerMode() ? Math.max(0, twinEnrageBonus(rules).haste) : 0;
        if (enrageHaste > 0) boss.cd = Math.max(0, boss.cd - dt * enrageHaste);
        // 迅捷词缀：首领全部招式计时与冷却加快 20%（传入缩放后的时间步长）。
        this.updateBoss(boss, dt * (boss.affixes?.includes('swift') ? 1.2 : 1));
        this.bossAttackSource = prevSource;
        this.twinHolderActing = prevHolderActing;
        this.bossDmgScaleOverride = prevScale;
        // 连战阶段 2 移速加成：沿玩家方向额外漂移。
        if (phaseBonus.move > 0 && this.state === 'playing' && (boss === this.boss || boss === this.twinPartner)) {
          const dx = this.player.x - boss.x;
          const dy = this.player.y - boss.y;
          const d = Math.hypot(dx, dy) || 1;
          boss.x = clamp(boss.x + (dx / d) * 80 * phaseBonus.move * dt, FIELD.left + boss.r + 36, FIELD.right - boss.r - 36);
          boss.y = clamp(boss.y + (dy / d) * 80 * phaseBonus.move * dt, FIELD.top + boss.r + 44, FIELD.bottom - boss.r - 30);
        }
      } else {
        const prevIdleSource = this.bossAttackSource;
        const prevIdleScale = this.bossDmgScaleOverride;
        // 待机伙伴的周期词缀陷阱与干扰弹同样按伙伴伤害倍率缩放，与持令牌出招口径一致。
        this.bossAttackSource = boss;
        this.bossDmgScaleOverride = entry.partner ? rules.twinBoss.partnerDmgMul : 1;
        // 迅捷词缀与持令牌分支保持同一时间步长缩放，待机词缀计时与走位同步加快 20%。
        const idleDt = dt * (boss.affixes?.includes('swift') ? 1.2 : 1);
        if (this.isTowerMode()) {
          // 塔防/攻城终局双王：待机首领同样沿路径推进与攻城，不绕玩家游走或发射干扰弹。
          this.updateBossAffixes(boss, idleDt);
          this.updateLaneBoss(boss, idleDt);
        } else {
          this.updateTwinIdle(boss, entry.partner, idleDt);
        }
        this.bossAttackSource = prevIdleSource;
        this.bossDmgScaleOverride = prevIdleScale;
      }
      if (this.state !== 'playing') return;
    }
    if (!this.isTowerMode() && this.boss && this.twinPartner) {
      const clamped = twinClampSeparation(this.boss.x, this.boss.y, this.twinPartner.x, this.twinPartner.y, rules.twinBoss.maxSeparation);
      this.boss.x = clamped.ax;
      this.boss.y = clamped.ay;
      this.twinPartner.x = clamped.bx;
      this.twinPartner.y = clamped.by;
    }
    // 狂暴继承招式在狂暴状态解除、未开启继承招式、塔防简版或首领全部倒下后停止；塔防首领不释放玩家向招式。
    if (!this.isTowerMode() && this.twinEnraged && rules.twinBoss.inheritMove && this.twinInherited.length > 0 && (this.boss || this.twinPartner)) {
      this.twinInheritT -= dt;
      if (this.twinInheritT <= 0) {
        this.twinInheritT = 7;
        // 狂暴继承招式由存活首领释放，同样记录出招首领上下文以应用狂怒词缀等倍率。
        const prevInheritSource = this.bossAttackSource;
        this.bossAttackSource = this.boss ?? this.twinPartner;
        this.fireInheritedMove();
        this.bossAttackSource = prevInheritSource;
      }
    }
    if (this.bossTransitionT > 0) {
      this.bossTransitionT = Math.max(0, this.bossTransitionT - dt);
      if (this.bossTransitionT <= 0 && !this.boss && !this.twinPartner && this.bossQueue.length > 0 && this.state === 'playing') {
        const next = this.bossQueue.shift();
        if (next) this.spawnBoss(next);
      }
    }
    this.updateTwinTokenMarker(dt);
  }

  // 非持令牌首领的待机走位：绕到玩家侧方保持距离并避开另一位首领，不发动主招；伙伴按前摇周期发射干扰弹。
  private updateTwinIdle(boss: BossState, partner: boolean, dt: number): void {
    const rules = this.config.rules;
    // 待机首领的词缀周期效果持续推进（护盾再生、再生回血、冰环与迫击计时），避免非持令牌期间冻结。
    this.updateBossAffixes(boss, dt);
    boss.bob += dt;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    const p = this.player;
    const other = partner ? this.boss : this.twinPartner;
    const dx = p.x - boss.x;
    const dy = p.y - boss.y;
    const baseAngle = Math.atan2(dy, dx);
    const ang = baseAngle + (partner ? 1.2 : -1.2);
    const tx = p.x + Math.cos(ang) * 300;
    const ty = p.y + Math.sin(ang) * 300;
    const mx = tx - boss.x;
    const my = ty - boss.y;
    const md = Math.hypot(mx, my) || 1;
    boss.x += (mx / md) * 85 * dt;
    boss.y += (my / md) * 85 * dt;
    if (other) {
      const dxo = boss.x - other.x;
      const dyo = boss.y - other.y;
      const d2 = Math.hypot(dxo, dyo) || 1;
      if (d2 < 150) {
        boss.x += (dxo / d2) * 70 * dt;
        boss.y += (dyo / d2) * 70 * dt;
      }
    }
    boss.x = clamp(boss.x, FIELD.left + boss.r + 36, FIELD.right - boss.r - 36);
    boss.y = clamp(boss.y, FIELD.top + boss.r + 44, FIELD.bottom - boss.r - 30);
    this.updateBossVisual(boss, dt);
    if (partner && rules.twinBoss.partnerGimmickEnabled) {
      if (this.twinGimmickCastT > 0) {
        this.twinGimmickCastT = Math.max(0, this.twinGimmickCastT - dt);
        if (this.twinGimmickCastT <= 0) {
          const count = clamp(Math.round(rules.twinBoss.partnerGimmickMaxActive), 1, 4);
          const aim = Math.atan2(p.y - boss.y, p.x - boss.x);
          for (let index = 0; index < count; index += 1) {
            const angle = aim + (index - (count - 1) / 2) * 0.25;
            // 伤害保持未缩放基础值，由 fireEnemyBullet 统一乘 bossDmgScaleOverride（伙伴倍率只生效一次）。
            this.fireEnemyBullet(boss.x, boss.y - 10, angle, 190, Math.round(10 + this.wave * 1.5), 'orb', 0xc58bff, 8);
          }
          this.twinGimmickT = 2.6;
        }
      } else {
        this.twinGimmickT -= dt;
        if (this.twinGimmickT <= 0) {
          this.twinGimmickCastT = Math.max(0.1, rules.twinBoss.partnerGimmickWindup);
          this.spawnRingFx(boss.x, boss.y, 0xc58bff, 24, 110, 5, this.twinGimmickCastT);
          this.ui.pushFeed(`${boss.name} 正在准备干扰弹`, 0xc58bff);
        }
      }
    }
  }

  // 狂暴继承招式：按倒下首领的招牌招式周期性释放（环形弹幕/召唤/落点/护盾/减速/AOE 等简化实现）。
  private fireInheritedMove(): void {
    const survivor = this.boss ?? this.twinPartner;
    if (!survivor) return;
    const kinds = this.twinInherited.length > 0 ? this.twinInherited : [survivor.kind];
    const kind = kinds[this.rng.int(0, kinds.length - 1)];
    const move = INHERIT_MOVES[kind];
    if (!move) return;
    const p = this.player;
    const level = Math.max(1, this.wave);
    this.ui.pushFeed(`狂暴继承 · ${move.name}（${move.desc}）`, 0xc58bff);
    const dmg = Math.round(12 + level * 2);
    const e = move.effect;
    if (e.ringBullets) {
      const offset = this.rng.range(0, TAU);
      for (let index = 0; index < e.ringBullets; index += 1) {
        this.fireEnemyBullet(survivor.x, survivor.y, offset + (index * TAU) / e.ringBullets, 210, dmg, 'orb', 0xff8a5c, 8);
      }
    }
    if (e.slowSeconds) {
      this.applyPlayerSlow(0.75, e.slowSeconds);
      this.ui.pushFeed(`霜狱脉冲 · 主角减速 ${e.slowSeconds} 秒`, COLORS.ice);
    }
    if (e.summonCount) {
      for (let index = 0; index < e.summonCount; index += 1) {
        this.spawnAdd((e.summonType as EnemyType) ?? 'splitter', false, survivor.x + this.rng.range(-80, 80), survivor.y + this.rng.range(-70, 70));
      }
    }
    if (e.homingBullets) {
      const aim = Math.atan2(p.y - survivor.y, p.x - survivor.x);
      for (let index = 0; index < e.homingBullets; index += 1) {
        this.fireEnemyBullet(survivor.x, survivor.y, aim + (index - (e.homingBullets - 1) / 2) * 0.3, 170, dmg, 'ember', 0xc58bff, 8);
      }
    }
    if (e.shieldPct) survivor.hp = Math.min(survivor.maxHp, survivor.hp + Math.round(survivor.maxHp * e.shieldPct));
    const meteorCount = (e.meteors ?? 0) + (e.warnCircles ?? 0);
    for (let index = 0; index < meteorCount; index += 1) {
      this.addHazard({ mode: 'explode', sub: 'meteor', x: p.x + this.rng.range(-110, 110), y: p.y + this.rng.range(-110, 110), r: 72, delay: 0.9, damage: dmg, color: 0xff8a5c, sourceId: -1 });
    }
    if (e.frostRingRadius) {
      this.spawnRingFx(survivor.x, survivor.y, COLORS.ice, 20, e.frostRingRadius, 8, 0.6);
      if (dist(p.x, p.y, survivor.x, survivor.y) <= e.frostRingRadius) this.applyPlayerSlow(0.8, 1.2);
    }
    if (e.aoeDamage) this.damagePlayer(e.aoeDamage, 'boss');
    if (e.strikeDamage && dist(p.x, p.y, survivor.x, survivor.y) <= survivor.r + 120) this.damagePlayer(e.strikeDamage, 'boss');
    if (e.chargeDamage && dist(p.x, p.y, survivor.x, survivor.y) <= 380) {
      const angle = Math.atan2(p.y - survivor.y, p.x - survivor.x);
      this.fireEnemyBullet(survivor.x, survivor.y, angle, 420, e.chargeDamage, 'orb', 0xffd166, 10);
    }
    this.audio.play('bossRoar');
  }

  // 对主角施加减速：在 updatePlayer 的移动计算中按 playerSlowPct 折减，持续 playerSlowT 秒。
  private applyPlayerSlow(pct: number, seconds: number): void {
    this.playerSlowPct = Math.max(this.playerSlowPct, clamp(pct, 0, 0.95));
    this.playerSlowT = Math.max(this.playerSlowT, Math.max(0.1, seconds));
  }

  // 连战祝福：击杀首领后打开祝福三选一弹窗。
  private openBossRushBlessing(choices: BossRushBlessingDef[]): void {
    const ids = choices.map((item) => item.id);
    this.openPendingChoice('bossRushBlessing', ids, {
      tag: '连战祝福',
      title: `第 ${this.bossRushStreak} 连胜 · 选择一项连战祝福`,
      subtitle: `${choices.length} 选 1 · 效果持续整局并可在后续连胜中叠层`,
      accent: COLORS.goldBright,
      choices: choices.map((item) => ({
        key: item.id,
        name: item.name,
        glyph: item.glyph,
        color: item.color,
        desc: item.desc,
        flavor: `已叠层 ${this.bossRushBlessings[item.id] ?? 0}`,
        tag: '连战祝福',
      })),
      footer: '方向键选择 · 回车确认 · 数字键直接选择',
    });
  }

  // 构建玩法专属 HUD 状态条：疾风连杀层数、搜刮携行量、灵火生命与连战祝福层数，其余玩法不显示。
  private buildModeMeter(): HudState['modeMeter'] {
    const rules = this.config.rules;
    if (this.isTowerMode()) return undefined;
    if (rules.mode === 'deck' && this.isDeckMode()) return undefined;
    if (rules.mode === 'gamble' && this.isGambleMode()) return undefined;
    if (this.isKillRushActive()) {
      const kr = rules.killRush;
      const max = Math.max(1, Math.round(kr.maxStacks));
      const stacks = Math.max(0, Math.round(this.killRushState.stacks));
      const tier = killRushTier(stacks, rules);
      const decay = stacks > 0 ? ` · 断连 ${Math.max(0, this.killRushState.decayT).toFixed(1)}s` : '';
      const musouActive = this.musouT > 0;
      const musouReady = this.isMusouReady();
      return {
        label: '疾风连杀',
        value: `${stacks} / ${max} 层 · ${killRushTierName(tier)}${decay}`,
        ratio: clamp(stacks / max, 0, 1),
        color: COLORS.goldBright,
        extraLabel: '无双槽',
        extraValue: musouActive
          ? `无双乱舞 ${this.musouT.toFixed(1)}s`
          : musouReady
            ? `${MUSOU_MAX_CHARGE} / ${MUSOU_MAX_CHARGE} · 按 Q 释放无双乱舞`
            : `${Math.round(this.musouCharge)} / ${MUSOU_MAX_CHARGE}`,
        extraRatio: clamp(musouActive ? this.musouT / MUSOU_MAX_DURATION : this.musouCharge / MUSOU_MAX_CHARGE, 0, 1),
        extraColor: musouActive ? 0xfff3cf : musouReady ? COLORS.crimson : COLORS.emberBright,
      };
    }
    if (this.isSurvivalTimelineActive()) {
      const ready = this.grazeCharge >= SURVIVAL_GRAZE_MAX;
      return {
        label: '破晓充能',
        value: ready ? '破晓就绪 · 下次闪避觉醒' : `${this.grazeCharge} / ${SURVIVAL_GRAZE_MAX} 擦弹 · 贴近敌弹充能`,
        ratio: clamp(this.grazeCharge / SURVIVAL_GRAZE_MAX, 0, 1),
        color: ready ? COLORS.goldBright : COLORS.ice,
      };
    }
    if (this.isExtractionMode()) {
      const bagCap = Math.max(1, this.extractionBagCap());
      const safeCap = Math.max(1, this.extractionSafeCap());
      return {
        label: '搜刮撤离',
        value: `包 ${this.extractionBag.length}/${bagCap} · 箱 ${this.extractionSafe.length}/${safeCap} · 估值 ${extractionBagValue(this.extractionBag)}`,
        ratio: clamp(this.extractionBag.length / bagCap, 0, 1),
        color: COLORS.goldBright,
      };
    }
    if (rules.mode === 'capture' && this.zones.length > 0) {
      const captured = this.zones.filter((zone) => zone.captured).length;
      const avg =
        this.zones.reduce((sum, zone) => sum + (zone.captured ? 1 : clamp(zone.progress / Math.max(0.01, rules.captureSeconds), 0, 1)), 0) /
        this.zones.length;
      const doubleOn = this.isCaptureScoreActive() && Boolean(this.captureState?.doubleActive);
      return {
        label: '据点进度',
        value: `${captured} / ${this.zones.length} 已占 · 平均 ${Math.round(avg * 100)}%${doubleOn ? ' · 双阵加成' : ''}`,
        ratio: clamp(avg, 0, 1),
        color: doubleOn ? COLORS.goldBright : captured > 0 ? COLORS.teal : 0xb48cff,
      };
    }
    if (rules.mode === 'escort' && this.flame) {
      const hp = Math.max(0, this.flame.hp);
      const maxHp = Math.max(1, this.flame.maxHp);
      const ratio = clamp(hp / maxHp, 0, 1);
      return {
        label: '灵火生命',
        value: `${Math.ceil(hp)} / ${Math.round(maxHp)} · 路程 ${Math.round(clamp(this.flame.progress, 0, 1) * 100)}%`,
        ratio,
        color: ratio <= 0.35 ? COLORS.crimson : 0xffb35c,
      };
    }
    if (rules.mode === 'bossrush' && this.isBossRushGroupActive() && rules.bossRush.blessingEnabled) {
      const stacks = Object.values(this.bossRushBlessings).reduce((sum, count) => sum + count, 0);
      return {
        label: '连战祝福',
        value: `${stacks} 层祝福`,
        ratio: clamp(stacks / 6, 0, 1),
        color: COLORS.emberBright,
      };
    }
    return undefined;
  }

  private buildObjective(): Partial<Pick<HudState, 'objectiveTitle' | 'objectiveSub' | 'objectiveCompact' | 'objectiveRatio' | 'objectiveColor'>> {
    const rules = this.config.rules;
    if (rules.mode === 'deck' && this.isDeckMode()) return this.buildDeckObjective();
    if (rules.mode === 'gamble' && this.isGambleMode()) return this.buildGambleObjective();
    if (rules.mode === 'survival') {
      const total = Math.max(1, rules.survivalSeconds);
      const remain = Math.max(0, this.survivalLeft);
      if (this.isSurvivalTimelineActive()) {
        // 生存时间轴：按进度预告下一节点（补给 / 精英潮 / 弹幕 / 终幕），并展示护盾与强化剩余时间。
        const st = rules.survivalTimeline;
        const elapsed = total - remain;
        const nodes: Array<{ t: number; label: string }> = [];
        if (st.supplyChoiceCount > 0) {
          const nextSupply = st.supplyAtPct.map((v) => v * total).find((t) => t > elapsed + 0.05);
          if (nextSupply !== undefined) nodes.push({ t: nextSupply, label: '补给' });
        }
        if (elapsed < st.eliteSurgeAtPct * total) nodes.push({ t: st.eliteSurgeAtPct * total, label: '精英潮' });
        if (elapsed < st.barrageStartPct * total) nodes.push({ t: st.barrageStartPct * total, label: '弹幕' });
        const finaleT = total - st.finaleSeconds;
        if (elapsed < finaleT) nodes.push({ t: finaleT, label: '终幕' });
        nodes.sort((a, b) => a.t - b.t);
        const nextLabel = this.survivalCleanup
          ? `清场结算 · 剩余 ${this.aliveEnemyCount()} 敌`
          : nodes.length > 0
            ? `${nodes[0].label} @${formatCountdown(Math.max(0, nodes[0].t - elapsed))}`
            : st.clearOnTimer
              ? '清场在望'
              : '归零后清场';
        const shieldText = this.survivalShield > 0 ? ` · 护盾 ${Math.round(this.survivalShield)}` : '';
        const buffText = this.survivalBuffT > 0 ? ` · 强化 ${Math.ceil(this.survivalBuffT)}s` : '';
        return {
          objectiveTitle: `限时生存 ${formatCountdown(remain)}`,
          objectiveSub: `已坚持 ${formatTime(this.survivalElapsed)} · 下一节点 ${nextLabel}${shieldText}${buffText}`,
          objectiveCompact: `生存 ${formatCountdown(remain)} · ${nextLabel}`,
          objectiveRatio: clamp(elapsed / total, 0, 1),
          objectiveColor: remain <= 15 ? COLORS.crimson : COLORS.ice,
        };
      }
      return {
        objectiveTitle: `限时生存 ${formatCountdown(remain)}`,
        objectiveSub: `已坚持 ${formatTime(this.survivalElapsed)} · 场上敌人 ${this.aliveEnemyCount()} / ${Math.round(rules.survivalEnemyCap)}`,
        objectiveRatio: 1 - remain / total,
        objectiveColor: COLORS.ice,
      };
    }
    if (rules.mode === 'bounty') {
      // 搜打撤模式使用突袭倒计时/背包估值目标，关闭 extraction 规则组时沿用旧悬赏契约目标。
      if (this.isExtractionMode()) return this.buildExtractionObjective();
      const remain = Math.max(0, this.bountyLeft);
      const modifier = this.bountyModifier;
      const modOn = rules.bountyModifierEnabled;
      if (this.bountyPhase === 'intermission') {
        return {
          objectiveTitle: `悬赏契约 ${this.bountyRound} / ${rules.bountyContracts}`,
          objectiveSub: `${modOn ? `${modifier.short} · ` : ''}下一份 ${Math.max(0, this.bountyIntermission).toFixed(1)} 秒后发布`,
          objectiveRatio: 1 - clamp(this.bountyIntermission / 2, 0, 1),
          objectiveColor: modOn ? modifier.color : COLORS.gold,
        };
      }
      if (this.bountyPhase === 'cleared') {
        return {
          objectiveTitle: '悬赏契约全部完成',
          objectiveSub: '所有悬赏目标均已伏诛',
          objectiveRatio: 1,
          objectiveColor: COLORS.goldBright,
        };
      }
      return {
        objectiveTitle: `悬赏契约 ${this.bountyRound} / ${rules.bountyContracts}`,
        objectiveSub: `${modOn ? `${modifier.short} · ` : ''}倒计时 ${formatCountdown(remain)} · 目标 ${this.bountyTargetsLeft}`,
        objectiveRatio: 1 - remain / Math.max(1, rules.bountySeconds),
        objectiveColor: modOn ? modifier.color : COLORS.gold,
      };
    }
    if (rules.mode === 'escort' && this.flame) {
      const flame = this.flame;
      const ratio = flame.hp / Math.max(1, flame.maxHp);
      if (this.isEscortPushActive() && this.escortPush) {
        // 灵火推车：展示检查点进度、推车状态与剩余/加时时间。
        const ep = this.escortPush;
        const epRules = rules.escortPush;
        const stateText = ep.finished ? '已抵达' : ep.moving ? '行进中' : ep.contested ? '争夺中' : '待推车';
        const timeText = ep.timeLeft > 0 ? `剩余 ${formatCountdown(ep.timeLeft)}` : ep.overtimeBudget > 0 ? `加时 ${formatCountdown(ep.overtimeBudget)}` : '超时';
        return {
          objectiveTitle: `护送灵火 · 检查点 ${ep.checkpointsHit} / ${epRules.checkpoints}`,
          objectiveSub: `进度 ${Math.round(ep.progress * 100)}% · ${timeText} · ${stateText} · 贴火击杀添薪 ${this.escortKindleKills}/${ESCORT_KINDLE_NEED}（+${Math.round(ESCORT_KINDLE_PROGRESS * 1000) / 10}%）`,
          objectiveCompact: `推车 ${Math.round(ep.progress * 100)}% · ${stateText} · ${timeText}`,
          objectiveRatio: clamp(ep.progress, 0, 1),
          objectiveColor: ep.contested || ratio <= 0.35 ? COLORS.crimson : COLORS.teal,
        };
      }
      return {
        objectiveTitle: '护送灵火',
        objectiveSub: `灵火 ${Math.max(0, Math.ceil(flame.hp))} / ${Math.round(flame.maxHp)} · 路程 ${Math.round(flame.progress * 100)}% · 第 ${this.wave} / ${this.progressTierCount()} 波`,
        objectiveRatio: flame.progress,
        objectiveColor: ratio <= 0.35 ? COLORS.crimson : 0xffb35c,
      };
    }
    if (rules.mode === 'capture') {
      if (this.isCaptureScoreActive() && this.captureState) {
        // 据点分数：展示目标分数、各据点进度、双阵与加时状态。
        const cs = this.captureState;
        const cr = rules.captureScore;
        const zoneText = cs.zones.map((zone, index) => `${String.fromCharCode(65 + index)} ${zone.captured ? '已占' : `${Math.round(clamp(zone.progress, 0, 1) * 100)}%`}`).join(' · ');
        const timeText = cs.overtime ? `加时 ${formatCountdown(cs.overtimeLeft)}` : `剩余 ${formatCountdown(Math.max(0, cs.timeLimit - cs.elapsed))}`;
        return {
          objectiveTitle: `据点分数 ${cs.score.toFixed(1)} / ${cr.targetScore}`,
          objectiveSub: `${timeText} · ${zoneText}${cs.doubleActive ? ' · 双阵加成' : ''}`,
          objectiveCompact: `分数 ${Math.round(cs.score)}/${cr.targetScore} · 占点 ${cs.captures}${cs.doubleActive ? ' · 双阵' : ''}`,
          objectiveRatio: clamp(cs.score / Math.max(1, cr.targetScore), 0, 1),
          objectiveColor: cs.doubleActive ? COLORS.goldBright : 0xb48cff,
        };
      }
      const captured = this.zones.filter((zone) => zone.captured).length;
      const avg =
        this.zones.length > 0
          ? this.zones.reduce((sum, zone) => sum + (zone.captured ? 1 : clamp(zone.progress / Math.max(0.01, rules.captureSeconds), 0, 1)), 0) /
            this.zones.length
          : 0;
      const contested = this.zones.filter((zone) => zone.contested && !zone.captured).length;
      const remain = Math.max(0, this.captureTimeLeft);
      return {
        objectiveTitle: `占领据点 ${captured} / ${this.zones.length}`,
        objectiveSub: `剩余 ${formatCountdown(remain)} · 占领进度 ${Math.round(avg * 100)}%${contested > 0 ? ` · 争夺中 ${contested} 处` : ''}`,
        objectiveRatio: avg,
        objectiveColor: remain <= 20 ? COLORS.crimson : 0xb48cff,
      };
    }
    if (rules.mode === 'defense' && this.core) {
      const core = this.core;
      const ratio = core.hp / Math.max(1, core.maxHp);
      if (this.isTowerMode()) {
        const aliveTowers = this.defTowers.filter((tower) => tower.alive).length;
        const hint = this.towerSelectionHint();
        // 攻城终局双王：首领面板只展示主王，这里在目标行补充伙伴血量百分比，避免玩家看不到伙伴状态。
        const partnerPct =
          this.twinPartner && this.boss ? Math.max(0, Math.round((this.twinPartner.hp / Math.max(1, this.twinPartner.maxHp)) * 100)) : null;
        const partnerText = partnerPct !== null ? `·伙伴${partnerPct}%` : '';
        return {
          objectiveTitle: '守护核心 · 塔防',
          objectiveSub: hint || `核心 ${Math.round(core.hp)} / ${Math.round(core.maxHp)} · 防御塔 ${aliveTowers} / ${this.towerSpotList.length} · 第 ${this.wave} / ${this.totalWaves()} 波`,
          // 首领面板宽 200px：去掉分隔空格并压缩伙伴血量，满场 12 塔与伙伴 100% 仍能完整显示。
          objectiveCompact: `第${this.wave}/${this.totalWaves()}波·核心${Math.round(ratio * 100)}%·塔${aliveTowers}${partnerText}`,
          objectiveRatio: ratio,
          objectiveColor: ratio <= 0.35 ? COLORS.crimson : COLORS.teal,
        };
      }
      return {
        objectiveTitle: '守护核心',
        objectiveSub: `核心 ${Math.round(core.hp)} / ${Math.round(core.maxHp)} · 第 ${this.wave} / ${this.totalWaves()} 波`,
        // 首领血条面板空间有限：使用紧凑目标，避免默认目标文本超宽导致首领称号被裁掉阶段信息。
        objectiveCompact: `第 ${this.wave} / ${this.totalWaves()} 波 · 核心 ${Math.round(ratio * 100)}%`,
        objectiveRatio: ratio,
        objectiveColor: ratio <= 0.35 ? COLORS.crimson : COLORS.teal,
      };
    }
    if (rules.mode === 'bossrush') {
      const healPct = Math.round(this.bossRushKillHealPct() * 100);
      if (this.isTwinBossActive() && this.twinPartner && this.boss) {
        // 双王同场：展示令牌持有者、两位首领生命百分比、狂暴继承与场次。
        const holder = this.twinToken.holder === 0 ? this.boss.name : this.twinPartner.name;
        const pctA = Math.max(0, Math.round((this.boss.hp / Math.max(1, this.boss.maxHp)) * 100));
        const pctB = Math.max(0, Math.round((this.twinPartner.hp / Math.max(1, this.twinPartner.maxHp)) * 100));
        // 遭遇表实际只有 TWIN_BOSS_ENCOUNTERS.length 组，显示场次上限同步钳制，避免出现不存在的第 7～12 场。
        const encounterCount = Math.min(TWIN_BOSS_ENCOUNTERS.length, Math.max(1, Math.round(rules.twinBoss.encounters)));
        return {
          objectiveTitle: `双王同场 · 令牌 ${holder}`,
          objectiveSub: `${this.boss.name} ${pctA}% · ${this.twinPartner.name} ${pctB}% · 令牌每 ${rules.twinBoss.tokenInterval} 秒轮换 · 第 ${Math.min(this.twinEncounterIndex, encounterCount)} / ${encounterCount} 场`,
          // 首领面板宽 200px：紧凑目标压缩为双王血量，避免长首领名令牌前缀截断伙伴血量。
          objectiveCompact: `双王 ${pctA}%/${pctB}%`,
          objectiveRatio: (pctA + pctB) / 200,
          objectiveColor: COLORS.goldBright,
        };
      }
      const blessingGroup = this.isBossRushGroupActive();
      const blessingStacks = Object.values(this.bossRushBlessings).reduce((sum, count) => sum + count, 0);
      const blessingOn = blessingGroup ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled;
      const blessingLine = blessingGroup ? `祝福 ${blessingStacks} 层 · 阶段 2 于 ${Math.round(rules.bossRush.phase2AtPct * 100)}% 触发` : `连胜 ${this.bossRushStreak}`;
      // 与默认分支和赌坊分支同口径：双王幸存者狂暴标识按 inheritMove 取「狂暴继承/狂暴」。
      const twinEnrageLabel = rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';
      const twinEnrageTag = this.twinEnraged ? ` · ${twinEnrageLabel}` : '';
      return {
        objectiveTitle: `首领连战 ${this.wave} / ${this.totalWaves()}${twinEnrageTag}`,
        objectiveSub: `${blessingOn ? `${blessingLine} · 击杀回血 ${healPct}%` : `击杀回血 ${healPct}%`}${twinEnrageTag}`,
        // 首领血条面板空间有限：按祝福开关决定是否展示连胜/祝福层数，关闭时不再显示无意义的「连胜 0」；双王幸存者狂暴时追加标识。
        objectiveCompact: `第${this.wave}/${this.totalWaves()}波 · ${blessingOn ? `${blessingGroup ? `祝福${blessingStacks}` : `连胜${this.bossRushStreak}`} · ` : ''}回血${healPct}%${twinEnrageTag}`,
        objectiveRatio: this.waveTotal > 0 ? 1 - this.remainingInWave() / this.waveTotal : 0,
        objectiveColor: COLORS.emberBright,
      };
    }
    if (rules.mode === 'endless') {
      const nextBoss = this.nextBossWave(this.wave);
      const best = Math.max(this.record.bestWave, this.wave);
      const remaining = this.remainingInWave();
      const meta = endlessWaveMeta(this.config, this.wave);
      const cycleSuffix = meta.cycle > 1 ? ` · 第 ${meta.cycle} 轮` : '';
      // 无尽轮回：展示当前轮换词缀名称，并提示下一词缀生效轮次。
      const cycleMod = this.isEndlessCycleActive() ? getEndlessModifierDef(this.endlessState.modifierId ?? undefined) : undefined;
      const rawTheme = waveTheme(this.config, this.wave);
      // 轮次移入标题后，副标题里的主题去掉重复的轮次后缀，避免同屏出现两次「第 N 轮」。
      const theme = cycleSuffix && rawTheme.endsWith(cycleSuffix) ? rawTheme.slice(0, -cycleSuffix.length) : rawTheme;
      const modText = cycleMod ? ` · 轮回词缀 ${cycleMod.name}` : '';
      return {
        // 标题去掉「第/」单位字与多余空格，保证 KaiTi 18px 回退字体下三位数波次与 4 字词缀名仍不超 330px。
        objectiveTitle: `无尽 · ${this.wave}波${meta.cycle > 1 ? ` · ${meta.cycle}轮` : ''}${cycleMod ? ` · ${cycleMod.name}` : ''}`,
        // 关键数值前置、主题后置：主题过长被 330px 截断时只裁掉末尾主题，不会丢失残余、首领预告与最佳纪录。
        objectiveSub: `残余 ${remaining}${nextBoss > 0 ? ` · 首领 @${nextBoss}` : ''} · 最佳 ${best}${this.waveEvent ? ` · ${getWaveEvent(this.waveEvent)?.name ?? ''}` : ''}${modText} · ${theme}`,
        // 首领血条面板空间有限：紧凑目标去掉分隔点与「第」字，三位数波次时仍保留完整 4 字轮回词缀名。
        objectiveCompact: `第${this.wave}波 余${remaining} 最佳${best}${cycleMod ? ` ${cycleMod.name}` : ''}`,
        objectiveRatio: this.waveTotal > 0 ? 1 - remaining / this.waveTotal : 0,
        objectiveColor: 0x7fe3a8,
      };
    }
    if (rules.mode === 'challenge') {
      const total = Math.max(1, rules.challengeSeconds);
      const left = Math.max(0, this.challengeLeft);
      const cleared = this.challengeCleared;
      // 综合评分开启时，未清空前不按剩余时间预估 S/A/B/C 评级（结算按四项综合分评定），仅显示倒计时与「评分中」。
      const csActive = this.isCompositeChallengeScoreActive();
      const rank = cleared ? this.challengeRank : csActive ? 0 : evaluateChallengeRank(left / total);
      const rankDef = getChallengeRankDef(rank);
      const modIds = this.activeModifierIds();
      const modText = formatModifierList(modIds);
      // 综合评分模式把连击倍率与承伤等关键数值前置；词缀仅显示条数（完整列表在暂停面板与结算页展示），确保 330px 副标题可完整显示。
      const modLine = csActive
        ? modText ? `·词缀×${modIds.length}` : ''
        : modText ? (modIds.length > 2 ? ` · 词缀 ${modIds.length} 条` : ` · 词缀 ${modText}`) : '';
      const remaining = this.remainingInWave();
      // 沙漏评分：展示当前连击倍率与承伤比例，便于玩家向 S 级各项目标靠拢。
      const comboMul = csActive ? comboMultiplier(this.comboState.tier, rules.challengeScore, this.ruleBonus.comboMaxBonus ?? 0) : 1;
      const hurtPct = csActive ? Math.round(clamp(this.challengeDamageTaken / Math.max(1, this.stats.maxHp), 0, 1) * 100) : 0;
      // 综合评分副标题去掉分隔空格并把「残余」缩为「余」，四位数残余与四位连击时仍能完整保留词缀条数。
      const objectiveSub = csActive
        ? `第${this.wave}/${this.totalWaves()}波·连击×${this.comboState.combo}(×${comboMul.toFixed(2)})·承伤${hurtPct}%·余${remaining}${modLine}`
        : `第 ${this.wave} / ${this.totalWaves()} 波 · 残余 ${remaining}${modLine}`;
      return {
        objectiveTitle: cleared
          ? `挑战完成 · ${rankDef?.key ?? (this.challengeBreakdown ? 'D' : '—')} 级`
          : `限时挑战 ${formatCountdown(left)}${rankDef ? ` · ${rankDef.key} 级` : csActive ? ' · 评分中' : ''}`,
        objectiveSub,
        // 首领血条面板空间有限：综合评分模式只保留倒计时、连击与承伤；纯时间模式保留倒计时、评级与残余敌人。
        objectiveCompact: cleared
          ? `挑战完成 · ${rankDef?.key ?? (this.challengeBreakdown ? 'D' : '—')} 级 · 残余 ${remaining}`
          : csActive
            ? `${formatCountdown(left)}·连击×${this.comboState.combo}·承伤${hurtPct}%`
            : `限时挑战 ${formatCountdown(left)}${rankDef ? ` · ${rankDef.key} 级` : ''} · 残余 ${remaining}`,
        objectiveRatio: cleared ? 1 : 1 - left / total,
        objectiveColor: cleared ? (rankDef?.color ?? COLORS.goldBright) : left <= 30 ? COLORS.crimson : 0xff6b8a,
      };
    }
    const nextBoss = this.nextBossWave(this.wave);
    // 普通玩法（含命运之门）在机制开启时追加连杀层数或诅咒试炼进度到副标题。
    const krActive = this.isKillRushActive();
    const ctActive = this.isCurseTrialActive();
    let mechLine = '';
    if (krActive) {
      const krRules = rules.killRush;
      const stacks = this.killRushState.stacks;
      const tier = killRushTier(stacks, rules);
      mechLine += ` · 连杀 ${stacks} / ${Math.round(krRules.maxStacks)} 层（${killRushTierName(tier)}）`;
    }
    if (ctActive) {
      const summary = curseTrialSummary(this.curseTrialState, rules);
      mechLine += ` · 试炼 Lv.${summary.level} 奖励 ×${summary.multiplier.toFixed(2)} · 诅咒 ${summary.curses.length} 条`;
    }
    // 仅在规则允许继承招式时写「狂暴继承」，否则与播报及连战紧凑目标一致写「狂暴」。
    const twinEnrageLabel = rules.twinBoss.inheritMove ? '狂暴继承' : '狂暴';
    if (this.twinEnraged) mechLine += ` · ${twinEnrageLabel}`;
    const remaining = this.remainingInWave();
    const eventName = this.waveEvent ? getWaveEvent(this.waveEvent)?.name ?? '' : '';
    // 紧凑目标在 200px 首领面板内显示：狂暴标识时省略事件名并去掉空格，按是否继承招式取词。
    const compactEventText = this.twinEnraged ? '' : eventName ? `·${eventName}` : '';
    const compactTwinText = this.twinEnraged ? `·${twinEnrageLabel}` : '';
    return {
      objectiveTitle: rules.mode === 'gate' ? `命运之门 ${this.wave} / ${this.totalWaves()}` : `第 ${this.wave} / ${this.totalWaves()} 波`,
      // 关键数值前置、主题与事件后置：副标题被 330px 截断时优先保留残余、首领预告与连杀/试炼机制数值。
      objectiveSub: `残余 ${remaining}${nextBoss > 0 ? ` · 首领 @${nextBoss}` : ''}${mechLine} · ${waveTheme(this.config, Math.max(1, this.wave))}${eventName ? ` · ${eventName}` : ''}`,
      // 首领面板只显示紧凑目标：双王幸存者狂暴时在此显式暴露「狂暴继承/狂暴」，避免副标题在首领战期间不可见。
      objectiveCompact: `第${this.wave}/${this.totalWaves()}波·余${remaining}${compactEventText}${compactTwinText}`,
      objectiveRatio: this.waveTotal > 0 ? 1 - this.remainingInWave() / this.waveTotal : 0,
      objectiveColor: rules.mode === 'gate' ? 0xd68cff : COLORS.gold,
    };
  }

  // 搭建世界图层、竞技场背景、粒子暗角与屏幕闪白层。
  private setupStage(): void {
    this.entityLayer.sortableChildren = true;
    this.world.addChild(
      this.bgLayer,
      this.decalLayer,
      this.modeLayer,
      this.lootLayer,
      this.entityLayer,
      this.bulletLayer,
      this.fxLayer,
      this.textLayer,
    );
    this.arena = buildArena(this.textures);
    this.bgLayer.addChild(this.arena.container);

    const vignette = new Sprite(this.textures.vignette);
    vignette.anchor.set(0.5);
    vignette.position.set(W / 2, H / 2);
    vignette.width = W;
    vignette.height = H;
    vignette.alpha = 0.95;
    this.stage.addChild(this.world, vignette);

    // 无光契约（诅咒试炼）视野压暗遮罩：位于场景之上、界面之下，由 updateCurseDarken 平滑控制透明度。
    this.darkenOverlay = new Graphics();
    this.darkenOverlay.rect(0, 0, W, H).fill({ color: 0x02030a, alpha: 1 });
    this.darkenOverlay.alpha = 0;
    this.stage.addChild(this.darkenOverlay);

    this.flashSprite = new Sprite(Texture.WHITE);
    this.flashSprite.width = W;
    this.flashSprite.height = H;
    this.flashSprite.alpha = 0;
    this.flashSprite.blendMode = 'add';
    this.stage.addChild(this.flashSprite);
  }

  // 绑定键盘、鼠标与触控事件，实现移动、瞄准、技能与界面操作。
  private bindInput(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('mouseup', this.onWindowMouseUp);
    window.addEventListener('gamepadconnected', this.onGamepadConnected);
    window.addEventListener('ember-control-dock', this.onControlDock);
    window.addEventListener('ember-guide-open', this.onGuideOpen);
    this.app.canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    this.stage.eventMode = 'static';
    this.stage.hitArea = new Rectangle(0, 0, W, H);
    this.stage.on('pointermove', this.onPointerMove);
    this.stage.on('pointerdown', this.onPointerDown);
    this.stage.on('pointerup', this.onPointerUp);
    this.stage.on('pointerupoutside', this.onPointerUp);
    this.stage.on('pointercancel', this.onPointerUp);
  }

  // 采集运行环境信号判断设备是否以触控为主要输入：手机与平板显示虚拟操控，电脑端与触屏笔记本不显示。
  private detectTouchPrimary(): boolean {
    const win = typeof window !== 'undefined' ? window : undefined;
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    const mediaSupported = Boolean(win && typeof win.matchMedia === 'function');
    const query = (text: string): boolean => {
      if (!mediaSupported || !win) return false;
      try {
        return win.matchMedia(text).matches;
      } catch {
        return false;
      }
    };
    return prefersTouchControls({
      desktopApp: hasDesktopStorage(),
      userAgent: nav?.userAgent ?? '',
      mediaSupported,
      coarsePointer: query('(pointer: coarse)'),
      finePointer: query('(pointer: fine)'),
      noHover: query('(hover: none)'),
      maxTouchPoints: nav?.maxTouchPoints ?? 0,
    });
  }

  // 构建移动端触控界面：左下虚拟摇杆与右下攻击、技能、闪避按钮。
  private initTouchControls(): void {
    this.touchMode = this.detectTouchPrimary();
    this.touchLayer.eventMode = 'none';
    this.touchLayer.visible = false;
    this.stage.addChild(this.touchLayer);

    const base = this.touchJoystickBase;
    base.circle(0, 0, 86).fill({ color: 0x08101e, alpha: 0.36 });
    base.circle(0, 0, 86).stroke({ width: 2, color: COLORS.gold, alpha: 0.52 });
    base.circle(0, 0, 52).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * Math.PI) / 2;
      base.circle(Math.cos(angle) * 74, Math.sin(angle) * 74, 2.5).fill({ color: COLORS.gold, alpha: 0.55 });
    }
    const knob = this.touchJoystickKnob;
    knob.circle(0, 0, 38).fill({ color: COLORS.teal, alpha: 0.3 });
    knob.circle(0, 0, 38).stroke({ width: 2, color: COLORS.teal, alpha: 0.85 });
    knob.circle(0, 0, 10).fill({ color: 0xffffff, alpha: 0.5 });
    this.touchJoystickHint = makeText('拖动移动', { size: 13, color: COLORS.muted, anchor: 0.5 });
    this.touchJoystickHint.position.set(0, 108);
    this.touchJoystickView.addChild(this.touchJoystickBase, this.touchJoystickKnob, this.touchJoystickHint);
    this.touchLayer.addChild(this.touchJoystickView);

    const defs: Array<{ role: TouchButtonRole; x: number; y: number; r: number; glyph: string; label: string; color: number }> = [
      { role: 'attack', x: 1272, y: 646, r: 54, glyph: '攻', label: '按住', color: COLORS.ember },
      { role: 'q', x: 1118, y: 678, r: 42, glyph: '旋', label: '裂空', color: COLORS.teal },
      { role: 'e', x: 1204, y: 574, r: 42, glyph: '焰', label: '焚天', color: COLORS.emberBright },
      { role: 'dash', x: 1332, y: 538, r: 42, glyph: '闪', label: '闪避', color: COLORS.ice },
      // 搜打撤专用按钮：仅在突袭中显示，分别等同 F 搜刮与 G 存入安全箱。
      { role: 'loot', x: 1060, y: 560, r: 42, glyph: '搜', label: '搜刮', color: COLORS.gold },
      { role: 'safe', x: 1040, y: 460, r: 42, glyph: '箱', label: '安全箱', color: COLORS.teal },
    ];
    for (const def of defs) {
      const view = new Container();
      view.position.set(def.x, def.y);
      // 搜打撤按钮默认隐藏，由 updateTouchVisuals 按是否处于突袭玩法切换显隐。
      if (def.role === 'loot' || def.role === 'safe') view.visible = false;
      const bg = new Graphics();
      bg.circle(0, 0, def.r).fill({ color: 0x08101e, alpha: 0.46 });
      bg.circle(0, 0, def.r).stroke({ width: 2, color: def.color, alpha: 0.82 });
      bg.circle(0, 0, def.r - 6).stroke({ width: 1, color: def.color, alpha: 0.24 });
      const glyphText = makeText(def.glyph, {
        size: def.role === 'attack' ? 28 : 20,
        font: 'display',
        color: def.color,
        weight: 'bold',
        anchor: 0.5,
      });
      glyphText.position.set(0, def.role === 'attack' ? -6 : -4);
      const labelText = makeText(def.label, { size: 11, color: COLORS.muted, anchor: 0.5 });
      labelText.position.set(0, def.role === 'attack' ? 24 : 19);
      const cdText = makeText('', { size: 16, color: 0xffffff, weight: 'bold', anchor: 0.5 });
      cdText.visible = false;
      view.addChild(bg, glyphText, labelText, cdText);
      this.touchLayer.addChild(view);
      this.touchButtons.push({ ...def, baseX: def.x, baseY: def.y, view, bg, glyphText, labelText, cdText, pressed: false });
    }
    this.resetTouchInputs(false);
  }

  // 按操控偏好重排触控按钮与摇杆：以角落为锚点保持固定间距（≥96px），支持左右手镜像布局。
  private applyTouchLayout(): void {
    const mirror = this.controlPrefs.touchLayout === 'left';
    const home = touchJoystickLayout(W, H, mirror);
    this.touchHome = { x: home.x, y: home.y };
    const layout = touchButtonLayout(W, H, mirror);
    // 搜打撤专用按钮复用同一角落锚点，随左右手布局一起镜像。
    const extractionLayout = extractionTouchButtonLayout(W, H, mirror);
    for (const btn of this.touchButtons) {
      const slot =
        layout.find((item) => item.role === btn.role) ??
        extractionLayout.find((item) => (item.role as string) === btn.role);
      if (!slot) continue;
      btn.x = slot.x;
      btn.y = slot.y;
      btn.baseX = slot.x;
      btn.baseY = slot.y;
      btn.view.position.set(btn.x, btn.y);
    }
    if (!this.touchJoystick.active) this.touchJoystickView.position.set(this.touchHome.x, this.touchHome.y);
  }

  // 触控轻触反馈（渐进增强）：开启 touchHaptic 且设备支持时触发短震动，30ms 内的连续触发合并。
  private vibrateTouch(durationMs: number): void {
    if (!this.controlPrefs.touchHaptic) return;
    try {
      if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
      if (this.lastTouchVibrateAt >= 0 && this.elapsed - this.lastTouchVibrateAt < 0.03) return;
      this.lastTouchVibrateAt = this.elapsed;
      navigator.vibrate(Math.max(1, Math.round(durationMs)));
    } catch {
      // 不支持触屏震动的浏览器静默跳过。
    }
  }

  // 响应设置面板的操控偏好变更并即时应用到触控布局与音频音量。
  private onControlsChange = (): void => {
    this.controlPrefs = loadControlPrefs();
    this.applyTouchLayout();
    this.audio.setSfxVolume(this.controlPrefs.sfxVolume);
    this.audio.setMusicVolume(this.controlPrefs.musicVolume);
    this.ui.refreshControlLabels(this.controlPrefs);
    if (!this.shouldShowTouchUi()) {
      this.touchLayer.visible = false;
      if (this.touchPointers.size > 0 || this.touchJoystick.active || this.touchButtons.some((btn) => btn.pressed)) {
        this.resetTouchInputs(true);
      }
    }
  };

  // 判断当前是否应显示虚拟触控按钮：自动模式只对手机、平板等触屏主设备显示，电脑端不显示。
  private shouldShowTouchUi(): boolean {
    const mode = this.controlPrefs.showTouchControls;
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return this.touchMode;
  }

  // 按操控偏好触发一次手柄震动：强度乘以震动强度系数并在 100ms 冷却内合并；关闭震动、强度为 0 或未连接手柄时跳过。
  private vibrateGamepad(strength: number, durationMs: number): void {
    if (!this.controlPrefs.gamepadVibrate) return;
    const scale = clamp(this.controlPrefs.gamepadVibrateStrength, 0, 1);
    const power = clamp(strength, 0, 1) * scale;
    if (power <= 0) return;
    if (this.lastVibrateAt >= 0 && this.elapsed - this.lastVibrateAt < 0.1) return;
    this.lastVibrateAt = this.elapsed;
    try {
      const pads = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
        ? (navigator.getGamepads() as unknown as ArrayLike<GamepadLike | null>)
        : null;
      pulseGamepad(pads, power, durationMs);
    } catch {
      // 浏览器不支持震动时静默跳过。
    }
  }

  // 清空触控按压状态与摇杆偏移，用于退出战斗或失焦时复位。
  private resetTouchInputs(clearAttack: boolean): void {
    if (clearAttack) this.attackHeld = false;
    this.touchPointers.clear();
    this.touchMove.x = 0;
    this.touchMove.y = 0;
    this.touchJoystick.active = false;
    this.touchJoystick.pointerId = -1;
    this.touchJoystick.knobX = 0;
    this.touchJoystick.knobY = 0;
    for (const btn of this.touchButtons) btn.pressed = false;
  }

  // 处理触控按下：左半区启动虚拟摇杆，右下角按钮触发攻击与技能。
  private handleTouchDown(pointerId: number, x: number, y: number): boolean {
    if (this.state !== 'playing' || !this.shouldShowTouchUi()) return false;
    // 塔防模式不显示摇杆与技能键：触控点按只用于建造菜单、选中建塔点或防御塔。
    if (this.isTowerMode()) return this.handleTowerMenuPointer(x, y) || this.handleTowerPointer(x, y);
    const layoutLeft = this.controlPrefs.touchLayout === 'left';
    const joystickZone = layoutLeft ? x >= W * 0.54 : x <= W * 0.46;
    const fixed = this.controlPrefs.touchJoystickMode === 'fixed';
    // 浮动摇杆原点夹取范围：激活区与此范围保持一致，避免在上下边缘带按下时首次移动跳变为高速位移。
    const floatMinX = layoutLeft ? W * 0.55 : 96;
    const floatMaxX = layoutLeft ? W - 96 : W * 0.45;
    const floatMinY = H * 0.32 + 40;
    const floatMaxY = H - 110;
    // 固定模式仅在底座热区内按下才启动摇杆，浮动模式仅在原点夹取范围内按下才启动。
    const fixedHit = fixed && dist(x, y, this.touchHome.x, this.touchHome.y) <= TOUCH_JOYSTICK_BASE_RADIUS * this.controlPrefs.touchScale + 14;
    const floatHit = !fixed && x >= floatMinX && x <= floatMaxX && y >= floatMinY && y <= floatMaxY;
    if (!this.touchJoystick.active && joystickZone && y >= H * 0.28 && (fixedHit || floatHit)) {
      this.touchJoystick.active = true;
      this.touchJoystick.pointerId = pointerId;
      this.touchJoystick.originX = fixed ? this.touchHome.x : clamp(x, floatMinX, floatMaxX);
      this.touchJoystick.originY = fixed ? this.touchHome.y : clamp(y, floatMinY, floatMaxY);
      this.touchJoystick.knobX = 0;
      this.touchJoystick.knobY = 0;
      this.touchMove.x = 0;
      this.touchMove.y = 0;
      this.touchPointers.set(pointerId, 'joystick');
      // 触控摇杆接管瞄准：记录触控输入源并停用残留的鼠标瞄准，避免鼠标位置抢走触控辅助瞄准。
      this.lastAimInput = 'touch';
      this.mouse.active = false;
      return true;
    }
    let activeBtn: TouchControlButton | null = null;
    let nearest = Infinity;
    for (const btn of this.touchButtons) {
      // 隐藏的搜打撤按钮不响应点击，避免占用普通玩法的点按。
      if (!btn.view.visible) continue;
      const d = dist(x, y, btn.x, btn.y);
      if (d > btn.r * this.controlPrefs.touchScale + 14) continue;
      if (d < nearest) {
        nearest = d;
        activeBtn = btn;
      }
    }
    if (!activeBtn) return false;
    this.touchPointers.set(pointerId, activeBtn.role);
    activeBtn.pressed = true;
    // 触控按钮同样视为触控输入源，避免残留鼠标瞄准状态覆盖触控瞄准。
    this.lastAimInput = 'touch';
    this.mouse.active = false;
    this.vibrateTouch(10);
    if (activeBtn.role === 'attack') this.attackHeld = true;
    else if (activeBtn.role === 'q') this.castQ();
    else if (activeBtn.role === 'e') this.castE();
    else if (activeBtn.role === 'dash') this.castDash();
    else if (activeBtn.role === 'loot') this.toggleExtractionLootChannel();
    else if (activeBtn.role === 'safe') this.handleExtractionKey('KeyG');
    return true;
  }

  // 处理触控拖动：实时换算摇杆偏移与角色移动向量；摇杆输出经径向死区重映射（touchDeadzone，默认 0.1）。
  private handleTouchMove(pointerId: number, x: number, y: number): boolean {
    if (this.touchPointers.get(pointerId) !== 'joystick') return this.touchPointers.has(pointerId);
    const dx = x - this.touchJoystick.originX;
    const dy = y - this.touchJoystick.originY;
    const len = Math.hypot(dx, dy);
    const maxR = TOUCH_JOYSTICK_KNOB_TRAVEL;
    const scale = len > maxR ? maxR / len : 1;
    this.touchJoystick.knobX = dx * scale;
    this.touchJoystick.knobY = dy * scale;
    const sample = applyJoystickDeadzone(dx / maxR, dy / maxR, this.controlPrefs.touchDeadzone);
    this.touchMove.x = sample.x;
    this.touchMove.y = sample.y;
    if (sample.mag > 0) this.touchJoystickUsed = true;
    return true;
  }

  // 处理触控抬起：释放对应摇杆或按钮，并停止按住攻击。
  private handleTouchUp(pointerId: number): boolean {
    const role = this.touchPointers.get(pointerId);
    if (!role) return false;
    this.touchPointers.delete(pointerId);
    if (role === 'joystick') {
      this.touchJoystick.active = false;
      this.touchJoystick.pointerId = -1;
      this.touchJoystick.knobX = 0;
      this.touchJoystick.knobY = 0;
      this.touchMove.x = 0;
      this.touchMove.y = 0;
    } else {
      const btn = this.touchButtons.find((item) => item.role === role);
      if (btn) btn.pressed = false;
      if (role === 'attack') this.attackHeld = false;
    }
    return true;
  }

  // 每帧刷新触控摇杆位置与技能按钮冷却显示。
  private updateTouchVisuals(): void {
    const joystick = this.touchJoystick;
    const scale = this.controlPrefs.touchScale;
    const opacity = this.controlPrefs.touchOpacity;
    if (joystick.active) {
      this.touchJoystickView.position.set(joystick.originX, joystick.originY);
      this.touchJoystickKnob.position.set(joystick.knobX, joystick.knobY);
      this.touchJoystickView.alpha = opacity;
      this.touchJoystickHint.visible = false;
    } else {
      this.touchJoystickView.position.set(this.touchHome.x, this.touchHome.y);
      this.touchJoystickKnob.position.set(0, 0);
      this.touchJoystickView.alpha = 0.55 * opacity;
      // 摇杆提示在首次拖动后不再出现。
      this.touchJoystickHint.visible = !this.touchJoystickUsed;
    }
    const p = this.player;
    const extraction = this.isExtractionMode();
    for (const btn of this.touchButtons) {
      // 搜刮 / 安全箱按钮只在搜打撤突袭中显示。
      if (btn.role === 'loot' || btn.role === 'safe') btn.view.visible = extraction;
      let cd = 0;
      if (btn.role === 'q') cd = p.qCd;
      else if (btn.role === 'e') cd = p.eCd;
      else if (btn.role === 'dash') cd = p.dashCd;
      const busy = cd > 0.02;
      btn.glyphText.visible = !busy;
      btn.labelText.visible = !busy;
      btn.cdText.visible = busy;
      if (busy) btn.cdText.text = cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1);
      btn.view.alpha = (btn.pressed ? 1 : busy ? 0.62 : 0.94) * opacity;
      const targetScale = (btn.pressed ? 0.92 : 1) * scale;
      const nextScale = btn.view.scale.x + (targetScale - btn.view.scale.x) * 0.35;
      btn.view.scale.set(nextScale);
    }
  }

  // 将指针事件坐标换算为 1440×810 的逻辑坐标。
  private pointerPos(event: FederatedPointerEvent): { x: number; y: number } {
    const local = event.getLocalPosition(this.stage);
    return { x: local.x, y: local.y };
  }

  // 指针移动时记录瞄准位置并标记鼠标已激活，触控拖动则更新虚拟摇杆；显示触控按钮时鼠标/触控笔也可操作摇杆。
  // 自动模式的触控判定在启动时按设备类型完成，这里不再因单次触控事件切换触控层，避免电脑端误显示。
  private onPointerMove = (event: FederatedPointerEvent): void => {
    const pos = this.pointerPos(event);
    const isTouch = event.pointerType === 'touch';
    if (this.state === 'playing' && (isTouch || this.shouldShowTouchUi()) && this.handleTouchMove(event.pointerId, pos.x, pos.y)) return;
    if (isTouch) return;
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;
    this.mouse.active = true;
    this.lastAimInput = 'mouse';
  };

  // 指针按下时触发普通攻击或右键闪避，触控按下则交由虚拟摇杆与按钮处理；显示触控按钮时鼠标/触控笔同样可点击触控控件。
  private onPointerDown = (event: FederatedPointerEvent): void => {
    this.audio.unlock();
    const pos = this.pointerPos(event);
    const isTouch = event.pointerType === 'touch';
    if (this.state === 'playing' && (isTouch || this.shouldShowTouchUi()) && this.handleTouchDown(event.pointerId, pos.x, pos.y)) return;
    // 塔防建造菜单同样接受鼠标点击（含面板空白处，避免点穿到地图取消选中）。
    if (this.state === 'playing' && this.isTowerMode() && this.handleTowerMenuPointer(pos.x, pos.y)) return;
    if (isTouch && this.state === 'playing') {
      // 触控点按未被摇杆/按钮消费时，塔防模式下用于选中建塔点或防御塔。
      if (this.isTowerMode()) this.handleTowerPointer(pos.x, pos.y);
      return;
    }
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;
    this.mouse.active = true;
    this.lastAimInput = 'mouse';
    if (this.state !== 'playing') return;
    const button = (event as unknown as { button?: number }).button ?? 0;
    // 塔防模式左键/轻点用于建塔、选塔与确认，命中建塔点或防御塔时不触发普通攻击。
    if (button === 0 && this.isTowerMode() && this.handleTowerPointer(pos.x, pos.y)) return;
    if (button === 2) {
      this.castDash();
      return;
    }
    if (button === 0 || event.pointerType === 'touch') {
      this.attackHeld = true;
    }
  };

  // 指针抬起时停止持续普通攻击，并释放对应的触控摇杆或按钮。
  private onPointerUp = (event: FederatedPointerEvent): void => {
    const isTouch = event.pointerType === 'touch';
    if (this.handleTouchUp(event.pointerId)) return;
    const button = (event as unknown as { button?: number }).button ?? 0;
    if (button === 0 || isTouch) {
      if (!isTouch || this.touchPointers.size === 0) this.attackHeld = false;
    }
  };

  // 窗口鼠标抬起时兜底清除按住攻击状态。
  private onWindowMouseUp = (): void => {
    if (!this.touchMode) this.attackHeld = false;
  };

  // 窗口失焦时清空按键与触控状态，避免移动或攻击状态卡住。
  private onWindowBlur = (): void => {
    this.keysDown.clear();
    this.resetTouchInputs(true);
    // 窗口失焦时自动暂停战斗，避免后台继续受伤或推进波次。
    if (this.state === 'playing' || this.state === 'deck') this.openPause();
  };

  // 页面隐藏（切到后台标签或最小化）时自动暂停战斗。
  private onVisibilityChange = (): void => {
    if (!document.hidden) return;
    this.keysDown.clear();
    this.resetTouchInputs(true);
    if (this.state === 'playing' || this.state === 'deck') this.openPause();
  };

  // 收到手柄连接事件后立即重新轮询，避免等待降频检测间隔。
  private onGamepadConnected = (): void => {
    this.gamepadPollCooldown = 0;
  };

  // 打开悬浮操控面板时自动暂停战斗，避免调整设置期间继续受伤。
  private onControlDock = (event: Event): void => {
    const detail = (event as CustomEvent<{ open?: boolean }>).detail;
    if (detail?.open && (this.state === 'playing' || this.state === 'deck')) this.openPause();
  };

  // 打开导出页操作说明时同步暂停战斗，避免阅读期间挑战倒计时与敌人在面板遮挡下继续推进。
  private onGuideOpen = (): void => {
    if (this.state === 'playing' || this.state === 'deck') this.openPause();
  };

  // 键盘按键按下：处理各状态下的快捷键与技能释放。
  private onKeyDown = (event: KeyboardEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target) {
      const tagName = target.tagName;
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target.isContentEditable) return;
      // 焦点位于 DOM 按钮、链接或悬浮面板时交还浏览器默认键盘行为，避免空格/回车误触战斗操作。
      if (target.closest && target.closest('button, a, [role="button"], .control-dock, .export-guide, .px-prompt, .boot-action')) return;
    }
    const code = event.code;
    const prefs = this.controlPrefs;
    if (code === 'F3') {
      event.preventDefault();
      this.togglePerfOverlay();
      return;
    }
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      event.preventDefault();
    }
    this.keysDown.add(code);
    if (event.repeat) return;
    if (matchesActionKey(code, 'mute', prefs)) {
      this.toggleMute();
      return;
    }
    if (this.state === 'intro') {
      if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        this.dismissIntro();
      }
      return;
    }
    if (this.state === 'altar' || this.state === 'gate') {
      // 命运之门强化版：R 刷新 / B 放逐 / S 跳过由强化版处理器接管，其余按键沿用通用选择逻辑。
      if (this.state === 'gate' && this.isGateDraftActive() && this.handleGateDraftKey(code)) {
        event.preventDefault();
        return;
      }
      const count = this.ui.getChoiceCount();
      const digit = code.startsWith('Digit') ? Number(code.slice(5)) : code.startsWith('Numpad') ? Number(code.slice(6)) : 0;
      if (digit >= 1 && digit <= count) {
        event.preventDefault();
        if (this.state === 'altar') this.chooseAltar(digit - 1);
        else this.chooseGate(digit - 1);
      } else if (code === 'ArrowLeft' || code === 'KeyA') {
        event.preventDefault();
        this.moveChoiceSelection(-1);
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        event.preventDefault();
        this.moveChoiceSelection(1);
      } else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        if (this.state === 'altar') this.chooseAltar(this.choiceIndex);
        else this.chooseGate(this.choiceIndex);
      }
      return;
    }
    if (this.state === 'camp') {
      // 猎人营地：数字键 / 方向键选择消费或出发，回车确认，Esc 直接出发。
      const count = this.ui.getChoiceCount();
      const digit = code.startsWith('Digit') ? Number(code.slice(5)) : code.startsWith('Numpad') ? Number(code.slice(6)) : 0;
      if (digit >= 1 && digit <= count) {
        event.preventDefault();
        this.chooseCamp(digit - 1);
      } else if (code === 'ArrowLeft' || code === 'KeyA') {
        event.preventDefault();
        this.moveChoiceSelection(-1);
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        event.preventDefault();
        this.moveChoiceSelection(1);
      } else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        this.chooseCamp(this.choiceIndex);
      } else if (code === 'Escape') {
        event.preventDefault();
        this.chooseCamp(count - 1);
      }
      return;
    }
    if (this.state === 'gamble') {
      // 赌桌界面：全部按键交给赌桌处理（押注换档、发牌、要牌 / 停牌 / 翻倍 / 收手、结果选项确认）。
      if (this.handleGambleKey(code)) event.preventDefault();
      else if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'Space') event.preventDefault();
      return;
    }
    if (this.state === 'deck') {
      // 牌组界面：暂停键统一打开暂停菜单，其余按键交给牌组处理（出牌 / 换目标 / 结束回合 / 奖励选牌 / 营地休息或升级）。
      const prefs = this.controlPrefs;
      if (matchesActionKey(code, 'pause', prefs)) {
        event.preventDefault();
        this.openPause();
        return;
      }
      const handled = this.handleDeckKey(code);
      if (handled || code === 'Tab' || code === 'Space' || code === 'Enter' || code === 'NumpadEnter' || code.startsWith('Arrow')) event.preventDefault();
      return;
    }
    if (this.state === 'codex') {
      const tabs: CodexTab[] = ['enemy', 'boss', 'boon', 'gear', 'achievement'];
      const index = tabs.indexOf(this.codexTab);
      if (code === 'Escape' || code === 'KeyB' || code === 'KeyC') {
        event.preventDefault();
        this.closeCodex();
      } else if (code === 'ArrowLeft' || code === 'KeyA' || code === 'KeyQ') {
        event.preventDefault();
        this.selectCodexTab(tabs[(index - 1 + tabs.length) % tabs.length]);
      } else if (code === 'ArrowRight' || code === 'KeyD' || code === 'KeyE') {
        event.preventDefault();
        this.selectCodexTab(tabs[(index + 1) % tabs.length]);
      } else if (code.startsWith('Digit')) {
        const digit = Number(code.slice(5));
        if (digit >= 1 && digit <= tabs.length) this.selectCodexTab(tabs[digit - 1]);
      }
      return;
    }
    if (this.state === 'title') {
      if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        this.audio.unlock();
        this.audio.play('click');
        this.startRun();
      } else if (code === 'KeyC') {
        event.preventDefault();
        this.openCodex();
      }
      return;
    }
    if (this.state === 'playing') {
      // 玩家自定义改键优先于塔防 / 搜打撤固定热键：改到 F / G / 数字键等的技能与背包仍能正常释放，默认键位保持原有优先级。
      if (!matchesCustomActionKey(code, prefs)) {
        // 塔防模式快捷键：数字键选塔种、U 升级、X 出售、T 切索敌、Z 撤销出售、Esc 取消选中。
        if (this.isTowerMode() && this.handleTowerKey(code)) {
          event.preventDefault();
          return;
        }
        // 搜打撤快捷键：F 开始/取消搜刮读条，G 把估值最高的物品存入安全箱。
        if (this.isExtractionMode() && this.handleExtractionKey(code)) {
          event.preventDefault();
          return;
        }
      }
      // 休整期按 N 提前开波（奖励金币按提前开波比例结算）；若 N 被自定义改键占用则让位给改键动作。
      if (!matchesCustomActionKey(code, prefs) && code === 'KeyN' && this.callNextWaveEarly()) {
        event.preventDefault();
        return;
      }
      if (matchesActionKey(code, 'q', prefs)) this.castQ();
      else if (matchesActionKey(code, 'e', prefs)) this.castE();
      else if (matchesActionKey(code, 'dash', prefs)) {
        event.preventDefault();
        this.castDash();
      } else if (matchesActionKey(code, 'inventory', prefs)) {
        event.preventDefault();
        this.openInventory();
      } else if (matchesActionKey(code, 'pause', prefs)) {
        event.preventDefault();
        this.openPause();
      }
      return;
    }
    if (this.state === 'levelup') {
      const digit = code.startsWith('Digit') ? Number(code.slice(5)) : code.startsWith('Numpad') ? Number(code.slice(6)) : 0;
      if (digit >= 1 && digit <= 3) {
        event.preventDefault();
        this.chooseBoon(digit - 1);
      } else if (code === 'ArrowLeft' || code === 'KeyA') {
        event.preventDefault();
        this.moveLevelUpSelection(-1);
      } else if (code === 'ArrowRight' || code === 'KeyD') {
        event.preventDefault();
        this.moveLevelUpSelection(1);
      } else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        this.chooseBoon(this.levelupIndex);
      }
      return;
    }
    if (this.state === 'inventory') {
      if (matchesActionKey(code, 'inventory', prefs) || matchesActionKey(code, 'pause', prefs)) {
        event.preventDefault();
        this.closeInventory();
      } else if (code === 'Enter' || code === 'NumpadEnter') {
        this.equipSelected();
      } else if (code === 'Delete' || code === 'Backspace') {
        event.preventDefault();
        this.salvageSelected();
      } else if (code === 'KeyF') {
        this.equipBest();
      } else if (code === 'KeyR') {
        // 背包内按 R 触发铁匠重铸，重掷选中背包装备的词条。
        this.reforgeSelected();
      } else if (code === 'KeyT') {
        // 背包内按 T 循环切换定向套装目标（自动 / 烬火 / 霜息 / 雷鸣）。
        this.cycleTargetSet();
      } else if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'ArrowUp' || code === 'ArrowDown') {
        event.preventDefault();
        this.moveBagSelection(code);
      }
      return;
    }
    if (this.state === 'paused') {
      if (matchesActionKey(code, 'pause', prefs)) {
        event.preventDefault();
        this.resumeGame();
      } else if (code === 'KeyC') {
        event.preventDefault();
        this.openCodex();
      }
      return;
    }
    if (this.state === 'gameover' || this.state === 'victory') {
      if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        event.preventDefault();
        this.audio.play('click');
        this.restartRun();
      } else if (matchesActionKey(code, 'pause', prefs)) {
        this.audio.play('click');
        this.returnToTitle();
      }
    }
  };

  // 键盘按键抬起：从按键集合中移除对应键码。
  private onKeyUp = (event: KeyboardEvent): void => {
    this.keysDown.delete(event.code);
  };

  // 清空所有战斗实体与特效图层，保留主角外观对象供新一局复用。
  private clearRunEntities(): void {
    if (this.heroVis.view.parent) this.heroVis.view.parent.removeChild(this.heroVis.view);
    const layers = [this.decalLayer, this.modeLayer, this.lootLayer, this.entityLayer, this.bulletLayer, this.fxLayer, this.textLayer];
    for (const layer of layers) {
      layer.removeChildren().forEach((child) => child.destroy({ children: true }));
    }
    this.enemies = [];
    this.boss = null;
    this.bullets = [];
    this.hazards = [];
    this.portals = [];
    this.pickups = [];
    this.particles = [];
    this.effects = [];
    this.floats = [];
    this.destroyRenderPools();
    this.spawnQueue = [];
    this.core = null;
    this.towers = [];
    // 塔防状态随图层一同清空，新一局由 prepareMode 重新构建建塔点与已建塔。
    this.defTowers = [];
    this.towerTrackData = null;
    this.towerSpotList = [];
    this.towerBoardG = null;
    this.towerSelectedSpot = -1;
    this.towerSelectedTower = -1;
    this.towerFirstArrow = false;
    this.towerSellUndo = null;
    this.towerFirstWavePending = false;
    this.obstacles = [];
    this.nextObstacleId = 1;
    this.survivalLeft = 0;
    this.survivalElapsed = 0;
    this.survivalSpawnT = 0;
    this.survivalPulseT = 0;
    this.survivalMilestone = Math.max(1, this.config.rules.survivalSupplyInterval);
    this.survivalBarrageAlt = false;
    this.survivalSpawnTick = 0;
    this.survivalEliteSurge = false;
    this.survivalCleanup = false;
    this.bountyRound = 1;
    this.bountyLeft = 0;
    this.bountyPhase = 'active';
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.bountyModifier = BOUNTY_MODIFIERS[0];
    // 搜打撤视图随 modeLayer 一并销毁，这里只清空引用与读条/结算状态。
    this.extractionLoot = [];
    this.extractionExits = [];
    this.extractionChannel = null;
    this.extractionSettlement = null;
    this.extractionHint = '';
    this.extractionHintT = 0;
    this.extractionSettlementView = null;
    this.resetGambleState();
    this.resetDeckState();
    this.resetRuleMechanicState();
    if (this.darkenOverlay) this.darkenOverlay.alpha = 0;
    this.bossRushStreak = 0;
    this.killStreak = 0;
    this.bossQueue = [];
    this.mirageClones = [];
    this.flame = null;
    this.escortKindleKills = 0;
    this.escortRouteLayer = null;
    this.escortRouteG = null;
    this.escortRouteLabels = [];
    this.twinTokenMarker = null;
    this.twinTokenMarkerG = null;
    this.twinTokenMarkerLabel = null;
    this.zones = [];
    this.fireTrails = [];
    this.pendingPulses = [];
    this.waveEvent = null;
    this.waveCurseActive = false;
    this.trialNextWave = false;
    this.curseNextWave = false;
    this.choiceIndex = 0;
    this.altarChoices = [];
    this.gateChoices = [];
    this.dashHitIds.clear();
    this.dashHitBossList = [];
    this.trauma = 0;
    this.shakeClock = 0;
    this.hitStopT = 0;
    this.world.position.set(0, 0);
    this.flashSprite.alpha = 0;
  }

  // 开始新一局征战：支持普通随机、指定种子与每日挑战固定种子，并隔离每日战绩。
  startRun(options: StartRunOptions = {}): void {
    this.audio.unlock();
    this.clearRunEntities();
    this.ui.clearTransient();
    let seed = ((Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0) || 1;
    this.dailyChallenge = Boolean(options.daily);
    this.dailyKey = this.dailyChallenge ? localDateKey() : '';
    const hasSeed = options.seed !== undefined && options.seed !== null && String(options.seed).trim() !== '';
    this.seededRun = !this.dailyChallenge && hasSeed;
    if (this.dailyChallenge) {
      seed = normalizeRunSeed(`daily|${this.config.meta.id}|${this.dailyKey}`);
    } else if (hasSeed) {
      seed = normalizeRunSeed(options.seed as string | number);
    }
    this.runSeed = seed;
    this.rng = createRng(seed);
    this.recordKey = this.dailyChallenge ? `${this.baseRecordKey}:daily:${this.dailyKey}` : this.baseRecordKey;
    this.record = this.loadRecord();
    this.dailyModifiers = this.dailyChallenge ? this.dailyModifierIdsFor(this.dailyKey) : [];
    // 余烬援助：预览模式不读写连败记录；自动模式按连败次数逐级提升，手动开启至少 2 级。
    const assistMode = this.controlPrefs.assistMode ?? 'auto';
    this.assistStreak = this.previewMode ? 0 : loadDefeatStreak(this.recordKey);
    this.assistLevel = resolveAssistLevel(assistMode, this.assistStreak, options.assistLevel);
    // 余烬印记：预览与每日挑战固定为 0，其余按通关记录读取；显式选项用于调试与测试。
    this.emberMarkLevel =
      options.emberMark !== undefined && Number.isFinite(options.emberMark)
        ? clampEmberMark(options.emberMark)
        : this.previewMode || this.dailyChallenge
          ? 0
          : loadEmberMark(this.recordKey);
    // 挑战模式词缀在本局内与每日词缀并行生效，开始新局时重置为当前配置。
    this.challengeModifiers = this.config.rules.mode === 'challenge' ? [...this.config.rules.challengeModifierIds] : [];
    this.runAttackMult = 1;
    this.runHpMult = 1;
    this.thunderCount = 0;
    this.explosionDepth = 0;
    this.trialNextWave = false;
    this.curseNextWave = false;
    this.altarsTaken = 0;
    const modText = formatModifierList(this.dailyModifiers);
    if (this.dailyChallenge) {
      // 每日挑战横幅由各玩法开局的首个播报合并展示（见 showOpeningAnnounce），此处只写入掉落消息列表。
      this.ui.pushFeed(`每日挑战 ${this.dailyKey} · 固定种子 ${seed} · 词缀 ${modText || '无'}`, COLORS.goldBright);
    } else if (options.seed !== undefined && options.seed !== null && String(options.seed).trim() !== '') {
      this.ui.pushFeed(`种子开局 ${seed} · 掉落与词条可复现`, COLORS.teal);
    }
    if (this.assistLevel > 0) {
      const reason = assistMode === 'on' ? '（操控设置手动开启）' : this.assistStreak > 0 ? `（连续失败 ${this.assistStreak} 次自动启用）` : '';
      this.ui.pushFeed(`${formatAssistSummary(this.assistLevel, this.isDeckMode())}${reason}`, COLORS.goldBright);
    }
    if (this.emberMarkLevel > 0) {
      this.ui.pushFeed(`${formatEmberMarkSummary(this.emberMarkLevel)}（通关后继续提升）`, 0xffb347);
    }

    const p = this.player;
    p.x = W / 2;
    p.y = 440;
    p.r = 16;
    p.level = 1;
    p.xp = 0;
    p.xpNext = xpForLevel(1, this.config);
    p.gold = 0;
    p.kills = 0;
    p.time = 0;
    p.aim = 0;
    p.attackCd = 0;
    p.attackAnimT = 0;
    p.attackAnimDur = 0.2;
    p.attackAngle = 0;
    p.attackSide = 1;
    p.attackStep = 0;
    p.comboTimer = 0;
    p.qCd = 0;
    p.eCd = 0;
    p.dashCd = 0;
    p.qMax = 1;
    p.eMax = 1;
    p.dashMax = 1;
    p.dashTime = 0;
    p.invuln = 0;
    p.hurtFlash = 0;
    p.knockX = 0;
    p.knockY = 0;
    p.moveVX = 0;
    p.moveVY = 0;
    p.walkPhase = 0;

    this.equipped = { weapon: generateStarterWeapon() };
    this.bag = [];
    this.slotLocks = {};
    this.boons = {};
    // 圣遗物模板开局携带圣遗物，写入恩赐表后由 ruleBonus 统一结算。
    this.grantStartingRelic();
    this.stats = computeStats(1, this.equipped, this.boons, this.config, this.activeResonanceBoons());
    this.applyRunModifierStats();
    this.resetFeedbackState();
    this.syncRuleBonus();
    p.hp = this.stats.maxHp;

    this.pendingLevelUps = 0;
    this.levelUpChoices = [];
    this.inventorySelected = -1;
    this.inventoryPage = 0;
    this.nextEnemyId = 1;
    this.runTime = 0;
    this.wave = 1;
    this.waveActive = false;
    this.waveTime = 0;
    this.waveTotal = 0;
    this.intermission = 0;
    this.clearDelay = 0;
    this.victoryTimer = 0;
    this.invincible = false;
    this.attackHeld = false;
    this.keysDown.clear();
    this.mouse.active = false;
    this.lastAimInput = null;
    this.ambientTimer = 0.2;
    this.state = 'playing';

    this.prepareMode();
    // 独立赌局没有竞技场战斗，不生成障碍物，避免遮挡赌桌背景或浪费绘制。
    if (!this.isGambleMode()) this.spawnObstacles();
    this.entityLayer.addChild(this.heroVis.view);
    this.heroVis.view.visible = !this.isGambleMode();
    this.ui.showHud();
    this.updateHeroVisual(0);
    // 作品配置了序章独白时先展示遮罩，玩家确认后再真正开始首波。
    const introText = this.config.meta.intro.trim();
    if (introText && !options.skipIntro) {
      const mode = this.config.rules.mode;
      const cta =
        mode === 'escort'
          ? '护送灵火'
          : mode === 'capture'
            ? '占领据点'
            : mode === 'gate'
              ? '推开命门'
              : mode === 'challenge'
                ? '接受挑战'
                : mode === 'endless'
                  ? '踏入轮回'
                  : this.config.meta.id === 'ember-rift'
                    ? '踏入裂隙'
                    : '踏入征程';
      this.state = 'intro';
      this.ui.showIntro({ overline: this.config.meta.overline, title: this.config.meta.title, lines: introText, cta });
      return;
    }
    this.beginMode();
  }

  // 序章遮罩确认后关闭遮罩并启动对应玩法。
  private dismissIntro(): void {
    if (this.state !== 'intro') return;
    this.audio.unlock();
    this.audio.play('click');
    this.ui.hideIntro();
    this.state = 'playing';
    this.beginMode();
  }

  // 角色生命归零时的默认败因文案：按玩法补充更具体的描述。
  private playerDeathCause(): string {
    const rules = this.config.rules;
    if (rules.mode === 'bossrush') return rules.twinBoss.enabled ? '角色生命归零，双王挑战中止' : '角色生命归零，首领连战中止';
    if (rules.mode === 'endless') return '角色生命归零，无尽征程终止';
    if (rules.mode === 'gamble') return '筹码未达目标或手数用尽，本局赌局结束';
    if (rules.mode === 'deck') return '角色生命归零，牌组战斗失败';
    return '角色生命归零';
  }

  // 按玩法生成失败结算时的改进建议，帮助玩家下一局针对性调整构筑与操作。
  private buildDefeatTip(): string {
    const mode = this.config.rules.mode;
    if (this.isDeckMode()) return '营地血量偏低时先休息，优先升级核心攻击牌并删去状态牌，注意按敌人意图分配格挡。';
    if (mode === 'defense') return '优先升级路径中段的主力塔并保留金币重建被摧毁的塔，首领波前补足减速与重炮。';
    if (mode === 'survival') return '优先拾取空投补给，保留闪避应对精英潮与环形弹幕，残血时先拉开距离再拾取血包。';
    if (mode === 'bounty') return '先清掉近身敌人再开始搜刮读条，背包优先装高价值物品，血量不足时提前前往撤离点。';
    if (mode === 'escort') return '保持在灵火旁清怪并利用检查点回血，倒计时结束前留在灵火附近可触发加时。';
    if (mode === 'capture') return '圈内先清敌再站桩读条，尽早拿首占奖励并寻找双阵同时占领的得分窗口。';
    if (mode === 'challenge') return '优先快速清波保持连击，减少承伤以抬高综合评分，必要时利用暂停面板确认剩余时间。';
    if (mode === 'bossrush') return '利用连战祝福回血与阶段 2 预警，优先处理继承招式的伙伴，残血时用闪避穿过弹幕。';
    if (mode === 'endless') return '在轮回宝箱处及时存分撤离，轮换词缀不利时不要强行深入。';
    if (mode === 'gate') return '优先凑齐共鸣恩赐的前置条件，遇到诅咒门时根据当前血量决定跳过换金币或回血。';
    if (mode === 'gamble') return '牌面不利时及时收手保住筹码，避免倍率被骷髅削减；教学局后再逐步提高押注。';
    return '优先补齐生命、减伤或吸血等生存恩赐，精英波前保留技能冷却；连续失败时余烬援助会自动逐级启用。';
  }

  // 结束当前征战（胜利或失败），更新历史战绩并展示结算界面。
  private endRun(victory: boolean): void {
    if (this.state === 'gameover' || this.state === 'victory') return;
    this.state = victory ? 'victory' : 'gameover';
    this.attackHeld = false;
    // 余烬援助连败计数：正式对局失败累加、胜利清零，预览沙盒不写入。
    if (!this.previewMode) {
      if (victory) clearDefeatStreak(this.recordKey);
      else this.assistStreak = recordDefeatStreak(this.recordKey);
    }
    const totalWaves = this.totalWaves();
    const rules = this.config.rules;
    const isEndless = rules.mode === 'endless';
    const isChallenge = rules.mode === 'challenge';
    // 挑战模式综合评分：角色倒下等未清场失败路径此前未结算，这里补结算一次，使结算页能展示分项与封顶评级。
    if (isChallenge && !victory && !this.challengeBreakdown && this.isCompositeChallengeScoreActive()) this.settleChallengeScore(false);
    // 牌组模式：进度口径为攀塔层数（通关为总层数，失败为倒下所在层）；独立赌局口径为完成手数。
    const deckRun = this.isDeckMode() ? this.deckRun : null;
    const gambleRun = this.isGambleMode();
    const reachedWave = gambleRun
      ? Math.max(1, this.gambleHands)
      : deckRun
        ? victory
          ? deckRun.plan.length
          : Math.min(deckRun.plan.length, Math.max(1, deckRun.floor))
        : isEndless
          ? Math.max(1, this.wave)
          : victory
            ? rules.mode === 'survival'
              ? this.wave
              : rules.mode === 'bounty'
                ? this.isExtractionMode()
                  ? Math.max(1, rules.extraction.raidsToWin)
                  : rules.bountyContracts
                : totalWaves
            : Math.max(1, this.wave);
    // 挑战模式评级：清波瞬间已结算的综合评分（含 D 级 0）原样沿用，只有尚未结算时才按剩余时间评定。
    const challengeRemaining = isChallenge && victory
      ? Math.max(0, this.challengeCleared ? this.challengeRemaining : this.challengeLeft)
      : 0;
    const challengeRank = isChallenge && victory
      ? this.challengeCleared
        ? this.challengeRank
        : evaluateChallengeRank(challengeRemaining / Math.max(1, rules.challengeSeconds))
      : 0;
    // 挑战模式通关用时取终局清空瞬间，不含清场延迟与胜利倒计时。
    const resultTime = isChallenge && victory && this.challengeClearTime > 0 ? this.challengeClearTime : this.runTime;
    const result = {
      victory,
      wave: reachedWave,
      level: this.player.level,
      kills: this.player.kills,
      gold: this.player.gold,
      power: calcPower(this.stats),
      time: resultTime,
    };
    const rankBonus = isChallenge ? challengeRankScoreBonus(challengeRank) : 0;
    // 余烬印记：通关评分按印记等级放大，鼓励在高印记下继续挑战。
    const markBonus = emberMarkBonus(this.emberMarkLevel);
    const score = Math.max(
      0,
      Math.round(
        (result.power +
          reachedWave * 40 +
          result.level * 20 +
          result.kills * 2 +
          (victory ? 600 : 0) +
          Math.min(result.gold, 4000) * 0.05 +
          rankBonus) *
          markBonus.scoreMul,
      ),
    );
    const historyEntry: RunRecordEntry = {
      at: Date.now(),
      score,
      victory,
      wave: reachedWave,
      level: result.level,
      kills: result.kills,
      gold: result.gold,
      power: result.power,
      time: result.time,
    };
    const previous = { ...this.record };
    // 每日挑战使用独立战绩键：同样写入该键下的历史最佳与挑战纪录，但不触发新纪录提示。
    let newRecord = false;
    let rank = 0;
    if (!this.previewMode) {
      const historyKey = this.dailyChallenge ? `${this.config.meta.id}:daily:${this.dailyKey}` : this.config.meta.id;
      rank = addRunHistory(historyKey, historyEntry).rank;
    }
    if (!this.previewMode) {
      // 预览模式为沙盒试玩：不更新历史最佳、挑战纪录与新纪录提示，避免与「不写入战绩」的预览说明矛盾。
      let improved = false;
      if (score > previous.bestScore) {
        this.record.bestScore = score;
        improved = true;
      }
      if (reachedWave > previous.bestWave) {
        this.record.bestWave = reachedWave;
        improved = true;
      }
      if (result.level > previous.bestLevel) {
        this.record.bestLevel = result.level;
        improved = true;
      }
      if (result.kills > previous.bestKills) {
        this.record.bestKills = result.kills;
        improved = true;
      }
      if (result.gold > previous.bestGold) {
        this.record.bestGold = result.gold;
        improved = true;
      }
      // 通关即记录最高评级与最快用时：综合评分 D 档（challengeRank 0）同样属于通关，不能被跳过。
      if (isChallenge && victory) {
        if (challengeRank > previous.bestChallengeRank) {
          this.record.bestChallengeRank = challengeRank;
          improved = true;
        }
        if (previous.bestChallengeTime <= 0 || result.time < previous.bestChallengeTime) {
          this.record.bestChallengeTime = result.time;
          improved = true;
        }
        // 沙漏分项 PB：开启「记录分项 PB」时把各分项与总分的单局最高值写入记录。
        const cs = rules.challengeScore;
        if (this.isCompositeChallengeScoreActive() && cs.pbBreakdownEnabled && this.challengeBreakdown) {
          const bd = this.challengeBreakdown;
          const prevPb = previous.challengeBest;
          this.record.challengeBest = {
            total: Math.max(prevPb?.total ?? 0, bd.total),
            time: Math.max(prevPb?.time ?? 0, bd.time.score),
            survival: Math.max(prevPb?.survival ?? 0, bd.survival.score),
            combo: Math.max(prevPb?.combo ?? 0, bd.combo.score),
            noHit: Math.max(prevPb?.noHit ?? 0, bd.noHit.score),
          };
        }
      }
      if (victory && previous.victories === 0) improved = true;
      if (improved && !this.dailyChallenge) newRecord = true;
      this.record.totalKills += result.kills;
      this.record.victories += victory ? 1 : 0;
      this.record.runs += 1;
      this.saveRecord();
    }
    // 余烬印记：正式通关且非每日挑战时提升一级；提升结果同时写入图鉴成就进度与结算摘要。
    const markPromotion = victory && !this.previewMode && !this.dailyChallenge ? recordEmberVictory(this.recordKey) : null;
    // 结算时新解锁的成就收集后交给结算面板展示，避免只在战斗状态下播报而静默丢失。
    let newAchievements: AchievementDef[] = [];
    if (!this.previewMode) {
      const progress = this.metaProgress;
      progress.runs += 1;
      if (victory) progress.victories += 1;
      if (!progress.modesPlayed.includes(rules.mode)) progress.modesPlayed.push(rules.mode);
      if (this.dailyChallenge && victory) progress.dailyClears += 1;
      if (isEndless) progress.endlessBestWave = Math.max(progress.endlessBestWave, reachedWave);
      if (isChallenge && victory) {
        progress.challengeBestRank = Math.max(progress.challengeBestRank, challengeRank);
      }
      if (markPromotion?.promoted) progress.emberMarkBest = Math.max(progress.emberMarkBest, markPromotion.after);
      if (victory && this.assistLevel > 0) progress.assistClears += 1;
      // 累计击杀已在每次击杀时计入 metaProgress.totalKills，这里不再重复累加。
      newAchievements = this.checkAchievements();
      this.persistMeta();
    }
    this.audio.play(victory ? 'victory' : 'gameover');
    // 余烬援助与连续失败提示：让玩家知道失败后下一局会自动获得哪些保底增益。
    const assistParts: string[] = [];
    if (this.assistLevel > 0) assistParts.push(formatAssistSummary(this.assistLevel, this.isDeckMode()));
    if (!victory && !this.previewMode && this.assistStreak > 0) {
      const nextAssist = resolveAssistLevel(this.controlPrefs.assistMode ?? 'auto', this.assistStreak);
      assistParts.push(`连续失败 ${this.assistStreak} 次${nextAssist > 0 ? ` · 下局自动启用余烬援助 Lv.${nextAssist}` : ''}`);
    }
    // 余烬印记：结算展示当前印记，正式通关后提升一级并提示下一局加成。
    const markParts: string[] = [];
    if (this.emberMarkLevel > 0) markParts.push(formatEmberMarkSummary(this.emberMarkLevel));
    if (markPromotion?.promoted) markParts.push(`余烬印记提升至 Lv.${markPromotion.after} · 下局敌人更强，评分加成更高`);
    const view: EndView = {
      ...result,
      score,
      rank,
      bestScore: this.record.bestScore,
      newRecord,
      record: { ...this.record },
      seed: String(this.runSeed),
      daily: this.dailyChallenge ? this.dailyKey : '',
      dailyModifiers: this.dailyChallenge ? formatModifierList(this.dailyModifiers) : '',
      // 无尽模式没有胜利结算，角色倒下时同样展示作品结局文案。
      ending: victory || isEndless ? this.config.meta.ending.trim() : '',
      challengeRank,
      challengeRankKey: isChallenge && this.challengeBreakdown ? this.challengeBreakdown.rankKey : undefined,
      // 综合评分明细（含未通关封顶评级）：结算页在失败时展示分项得分与封顶结果。
      challengeScore: isChallenge && this.challengeBreakdown ? this.challengeBreakdown : undefined,
      challengePb: isChallenge && victory && this.isCompositeChallengeScoreActive() && rules.challengeScore.pbBreakdownEnabled && this.challengeBreakdown ? this.record.challengeBest ?? undefined : undefined,
      challengeRemaining,
      // 已包含在每日词缀里的挑战词缀不再重复列出，避免结算页同一词缀出现两次。
      challengeModifiers: isChallenge ? formatModifierList(this.challengeModifiers.filter((id) => !this.dailyModifiers.includes(id))) : '',
      challengeTimeout: isChallenge && !victory && this.challengeTimedOut,
      bestChallengeRank: this.record.bestChallengeRank,
      bestChallengeTime: this.record.bestChallengeTime,
      newAchievements,
      // 失败结算时展示具体败因；胜利或无败因时不显示。
      defeatReason: victory ? undefined : (this.defeatCause || (gambleRun ? '赌局结束' : '角色生命归零')),
      defeatTip: victory ? undefined : this.buildDefeatTip(),
      assistSummary: assistParts.join(' · '),
      markSummary: markParts.join(' · '),
      // 搜打撤：结算页首项改为成功撤离次数，并在面板内展示最近一次突袭的带出/流失/保留三栏明细。
      extractionDone: this.isExtractionMode() ? this.extractionDone : undefined,
      extractionTotal: this.isExtractionMode() ? Math.max(1, rules.extraction.raidsToWin) : undefined,
      extraction: this.isExtractionMode() && this.extractionSettlementView ? this.extractionSettlementView : undefined,
      // 赌坊：结算页按独立赌局口径展示手数、胜场、目标与最终筹码，摘要行补充净收益与最终倍率。
      gambleHands: gambleRun ? this.gambleHands : undefined,
      gambleMaxHands: gambleRun ? casinoMaxHands(rules.gamble) : undefined,
      gambleWins: gambleRun ? this.gambleWins : undefined,
      gambleGoal: gambleRun ? casinoGoalChips(rules.gamble) : undefined,
      gambleMult: gambleRun ? this.gambleMult : undefined,
      gambleSummary: gambleRun
        ? `命运赌坊 · 完成 ${this.gambleHands} / ${casinoMaxHands(rules.gamble)} 手 · 胜场 ${this.gambleWins} · 净收益 ${this.gambleNet >= 0 ? '+' : ''}${this.gambleNet} · 最终筹码 ${this.player.gold} / 目标 ${casinoGoalChips(rules.gamble)} · 倍率 ×${this.gambleMult.toFixed(1)}`
        : undefined,
      // 牌组：结算页摘要行展示攀登层数、胜场、金币与牌组张数，并把等级/战力两列换成牌组张数/遗物层数。
      deckSummary: deckRun ? formatDeckSummary(deckRun) : undefined,
      deckSize: deckRun ? deckRun.deck.length : undefined,
      deckRelics: deckRun ? Object.values(deckRun.relics).reduce((sum, stacks) => sum + stacks, 0) : undefined,
    };
    this.ui.showEnd(view);
  }

  // 返回标题页并清理本次征战的全部战斗实体，同时恢复常规战绩展示。
  returnToTitle(): void {
    this.persistMeta();
    this.clearRunEntities();
    this.ui.clearTransient();
    this.state = 'title';
    this.attackHeld = false;
    this.keysDown.clear();
    this.recordKey = this.baseRecordKey;
    this.record = this.loadRecord();
    this.dailyChallenge = false;
    this.refreshTitle();
  }

  // 暂停当前战斗并显示暂停面板。
  openPause(): void {
    if (this.state !== 'playing' && this.state !== 'deck') return;
    this.pauseReturnState = this.state;
    this.state = 'paused';
    this.attackHeld = false;
    this.audio.play('click');
    this.ui.showPause(this.buildPauseView());
  }

  // 从暂停状态恢复战斗。
  resumeGame(): void {
    if (this.state !== 'paused') return;
    const target = this.pauseReturnState;
    this.pauseReturnState = 'playing';
    this.state = target;
    this.attackHeld = false;
    this.audio.play('click');
    this.ui.hidePause();
    // 从暂停返回牌组界面时重建面板，确保暂停期间的外部状态变化得到刷新。
    if (target === 'deck') this.refreshDeckView();
  }

  // 界面展示用时：挑战模式通关后冻结在清空瞬间，与播报、结算界面和最快通关纪录保持一致。
  private displayTime(): number {
    return this.config.rules.mode === 'challenge' && this.challengeClearTime > 0 ? this.challengeClearTime : this.runTime;
  }

  // 组装暂停面板所需的当前战局数据。
  private buildPauseView(): PauseView {
    return {
      wave: this.wave,
      level: this.player.level,
      kills: this.player.kills,
      gold: this.player.gold,
      power: calcPower(this.stats),
      time: this.displayTime(),
      muted: this.muted,
      challengeLeft: this.challengeLeft,
      challengeModifiers: this.config.rules.mode === 'challenge' ? formatModifierList(this.activeModifierIds()) : '',
      assistText: this.assistLevel > 0 ? formatAssistSummary(this.assistLevel, this.isDeckMode()) : '',
      markText: this.emberMarkLevel > 0 ? formatEmberMarkSummary(this.emberMarkLevel) : '',
      towerEquipText: this.isTowerMode() ? towerEquipmentSummary(this.equipped) : undefined,
    };
  }

  // 切换静音开关并持久化设置。
  toggleMute(): void {
    this.muted = !this.muted;
    this.audio.setMuted(this.muted);
    saveMutedSetting(this.muted);
    if (this.state === 'paused') {
      this.ui.showPause(this.buildPauseView());
    }
    if (!this.muted) this.audio.play('click');
  }

  // 打开背包并暂停战斗，默认选中当前可提升战力最多的装备；塔防模式无需背包，改为提示建塔操作。
  openInventory(): void {
    if (this.state !== 'playing') return;
    if (this.isTowerMode()) {
      this.ui.pushFeed('塔防模式无需背包：点击建塔点建造，选中防御塔按 U 升级 / X 出售', COLORS.teal);
      this.audio.play('click');
      return;
    }
    this.state = 'inventory';
    this.attackHeld = false;
    this.audio.play('click');
    let bestIndex = -1;
    let bestDiff = 0;
    this.bag.forEach((item, index) => {
      const current = this.equipped[item.slot];
      const diff = item.score - (current?.score ?? 0);
      if (diff > bestDiff) {
        bestDiff = diff;
        bestIndex = index;
      }
    });
    this.inventorySelected = bestIndex >= 0 ? bestIndex : this.bag.length > 0 ? 0 : -1;
    this.inventoryPage = this.inventorySelected >= 0 ? Math.floor(this.inventorySelected / ITEMS_PER_PAGE) : 0;
    this.normalizeInventory();
    this.ui.showInventory(this.buildInventoryView());
  }

  // 关闭背包并恢复战斗。
  closeInventory(): void {
    if (this.state !== 'inventory') return;
    this.state = 'playing';
    this.attackHeld = false;
    this.audio.play('click');
    this.ui.hideInventory();
  }

  // 打开图鉴与成就面板：可在标题页或暂停时进入，关闭后回到原界面。
  openCodex(): void {
    if (this.state !== 'title' && this.state !== 'paused') return;
    this.codexReturn = this.state === 'paused' ? 'paused' : 'title';
    this.audio.play('click');
    this.state = 'codex';
    this.attackHeld = false;
    this.ui.showCodex(this.buildCodexView(this.codexTab));
  }

  // 关闭图鉴并恢复打开前的标题页或暂停界面。
  closeCodex(): void {
    if (this.state !== 'codex') return;
    this.audio.play('click');
    this.ui.hideCodex();
    if (this.codexReturn === 'paused') {
      this.state = 'paused';
      this.ui.showPause(this.buildPauseView());
    } else {
      this.state = 'title';
      this.refreshTitle();
    }
  }

  // 切换图鉴分页并重绘内容。
  selectCodexTab(tab: CodexTab): void {
    if (this.state !== 'codex' || !isCodexTab(tab)) return;
    if (tab === this.codexTab) return;
    this.codexTab = tab;
    this.audio.play('select');
    this.ui.updateCodex(this.buildCodexView(tab));
  }

  // 按当前分页与本地进度组装图鉴视图。
  private buildCodexView(tab: CodexTab): CodexView {
    return buildCodexView(tab, this.config, this.metaProgress);
  }

  // 整理背包分页与选中索引，保证二者始终指向有效范围内。
  private normalizeInventory(): void {
    const pageCount = Math.max(1, Math.ceil(this.bag.length / ITEMS_PER_PAGE));
    this.inventoryPage = clamp(this.inventoryPage, 0, pageCount - 1);
    if (this.bag.length === 0) {
      this.inventorySelected = -1;
      this.inventoryPage = 0;
      return;
    }
    if (this.inventorySelected < 0 || this.inventorySelected >= this.bag.length) {
      this.inventorySelected = Math.min(this.bag.length - 1, this.inventoryPage * ITEMS_PER_PAGE);
    }
    this.inventoryPage = Math.floor(this.inventorySelected / ITEMS_PER_PAGE);
  }

  // 读取掉落实例筛选与自动分解偏好，非法值回退为关闭；自动穿戴缺省跟随作品配置，预览沙盒不读取本地偏好。
  private loadLootPrefs(): LootPrefs {
    if (this.previewMode) return { ...DEFAULT_LOOT_PREFS };
    try {
      const raw = appStorage.getItem(LOOT_PREFS_KEY);
      if (!raw) return { ...DEFAULT_LOOT_PREFS };
      const data = JSON.parse(raw) as Partial<LootPrefs> & { autoEquipByWork?: unknown };
      const maxRarity = Math.max(0, this.config.loot.rarities.length - 1);
      const auto = Number(data.autoSalvageBelow);
      const filter = Number(data.filterRarity);
      // 自动穿戴覆盖值按作品 id 保存，避免一个作品的游玩切换覆盖其他作品的默认开关。
      const overrides = data.autoEquipByWork && typeof data.autoEquipByWork === 'object' ? data.autoEquipByWork as Record<string, unknown> : {};
      const autoEquipOverride = overrides[this.baseRecordKey];
      const minRarity = Number(data.autoEquipMinRarity);
      return {
        autoSalvageBelow: Number.isInteger(auto) && auto >= -1 && auto <= maxRarity ? auto : -1,
        filterRarity: Number.isInteger(filter) && filter >= -1 && filter <= maxRarity ? filter : -1,
        filterSlot: data.filterSlot && (data.filterSlot === 'all' || SLOT_ORDER.includes(data.filterSlot)) ? data.filterSlot : 'all',
        autoEquip: typeof autoEquipOverride === 'boolean' ? autoEquipOverride : null,
        autoEquipGuardSet: typeof data.autoEquipGuardSet === 'boolean' ? data.autoEquipGuardSet : true,
        autoEquipMinRarity: Number.isInteger(minRarity) && minRarity >= -1 && minRarity <= maxRarity ? minRarity : -1,
      };
    } catch {
      return { ...DEFAULT_LOOT_PREFS };
    }
  }

  // 保存掉落筛选与自动分解偏好；自动穿戴覆盖值按作品 id 存入覆盖表，编辑器预览不写入本地。
  private saveLootPrefs(): void {
    if (this.previewMode) return;
    try {
      let overrides: Record<string, boolean> = {};
      const raw = appStorage.getItem(LOOT_PREFS_KEY);
      if (raw) {
        try {
          const prev = JSON.parse(raw) as { autoEquipByWork?: unknown };
          if (prev.autoEquipByWork && typeof prev.autoEquipByWork === 'object') {
            for (const [key, value] of Object.entries(prev.autoEquipByWork as Record<string, unknown>)) {
              if (typeof value === 'boolean') overrides[key] = value;
            }
          }
        } catch {
          // 旧存储内容损坏时按空覆盖表重建。
        }
      }
      if (typeof this.lootPrefs.autoEquip === 'boolean') overrides[this.baseRecordKey] = this.lootPrefs.autoEquip;
      else delete overrides[this.baseRecordKey];
      appStorage.setItem(
        LOOT_PREFS_KEY,
        JSON.stringify({
          autoSalvageBelow: this.lootPrefs.autoSalvageBelow,
          filterRarity: this.lootPrefs.filterRarity,
          filterSlot: this.lootPrefs.filterSlot,
          autoEquipGuardSet: this.lootPrefs.autoEquipGuardSet,
          autoEquipMinRarity: this.lootPrefs.autoEquipMinRarity,
          autoEquipByWork: overrides,
        }),
      );
    } catch {
      // 存储不可用时仅在本次对局生效。
    }
  }

  // 判断当前是否自动穿戴：塔防建造模式固定开启，其他模式由玩家手动覆盖优先于作品配置默认值。
  private isAutoEquipEnabled(): boolean {
    return resolveAutoEquipEnabled(this.config.rules.autoEquipEnabled !== false, this.lootPrefs.autoEquip, this.isTowerMode());
  }

  // 切换自动穿戴开关并写入掉落偏好：开启时立即换上背包中各部位战力最高的装备；塔防模式固定自动穿戴，不写入覆盖值。
  private toggleAutoEquip(): void {
    if (this.isTowerMode()) return;
    const next = !this.isAutoEquipEnabled();
    this.lootPrefs.autoEquip = next;
    this.saveLootPrefs();
    const changed = next ? this.equipBestFromBag() : 0;
    if (changed > 0) {
      this.refreshStats();
      if (this.state === 'inventory') {
        this.inventorySelected = this.bag.length > 0 ? 0 : -1;
        this.inventoryPage = 0;
      }
      this.normalizeInventory();
    }
    this.audio.play('select');
    if (this.state === 'inventory') {
      this.ui.updateInventory(this.buildInventoryView());
    } else if (this.state === 'playing') {
      this.ui.pushFeed(next ? '自动穿戴已开启：拾取更高战力装备会自动换上' : '自动穿戴已关闭：拾取装备将先收入背包', next ? COLORS.green : COLORS.muted);
    }
  }

  // 组装当前自动穿戴策略：塔防模式固定自动穿戴并跳过保护，其他模式套用玩家覆盖开关、部位锁定、稀有度阈值与套装保护。
  private autoEquipPolicy(slot: SlotId): AutoEquipPolicy {
    if (this.isTowerMode()) return { enabled: true, locked: false, guardSet: false, minRarity: -1 };
    return {
      enabled: this.isAutoEquipEnabled(),
      locked: Boolean(this.slotLocks[slot]),
      guardSet: this.lootPrefs.autoEquipGuardSet,
      minRarity: this.lootPrefs.autoEquipMinRarity,
    };
  }

  // 将自动穿戴跳过原因转成提示文案：not-upgrade 与 null 返回空串表示无需提示。
  private autoEquipSkipHint(reason: AutoEquipSkipReason, short = false): string {
    switch (reason) {
      case 'disabled':
        return short ? '自动穿戴已关闭' : '自动穿戴已关闭，待手动穿戴';
      case 'locked':
        return short ? '部位已锁定' : '部位已锁定，待手动穿戴';
      case 'min-rarity':
        return short ? '低于自动穿戴稀有度' : '低于自动穿戴稀有度，待手动穿戴';
      case 'guard-set':
        return short ? '套装保护' : '套装保护，未自动替换';
      default:
        return '';
    }
  }

  // 自动穿戴最低稀有度当前档位的显示名称：-1 显示“不限”，其余取配置中的稀有度名称。
  private autoEquipMinRarityLabel(): string {
    if (this.lootPrefs.autoEquipMinRarity < 0) return '不限';
    return this.config.loot.rarities[this.lootPrefs.autoEquipMinRarity]?.name ?? '不限';
  }

  // 取消当前作品的自动穿戴覆盖值，恢复跟随作品默认；若因此重新开启自动穿戴则立即换上背包中的最优装备。
  private resetAutoEquipOverride(): void {
    if (this.isTowerMode() || this.lootPrefs.autoEquip === null) return;
    const before = this.isAutoEquipEnabled();
    this.lootPrefs.autoEquip = null;
    this.saveLootPrefs();
    const after = this.isAutoEquipEnabled();
    // 仅当自动穿戴由关转开时才补换装；覆盖值恰好等于作品默认时仅清除覆盖，不改变装备。
    if (after && before !== after) {
      const changed = this.equipBestFromBag();
      if (changed > 0) {
        this.refreshStats();
        if (this.state === 'inventory') {
          this.inventorySelected = this.bag.length > 0 ? 0 : -1;
          this.inventoryPage = 0;
        }
        this.normalizeInventory();
      }
    }
    this.audio.play('select');
    if (this.state === 'inventory') {
      this.ui.updateInventory(this.buildInventoryView());
    } else if (this.state === 'playing' && before !== after) {
      this.ui.pushFeed(after ? '已跟随作品默认：自动穿戴开启' : '已跟随作品默认：自动穿戴关闭', after ? COLORS.green : COLORS.muted);
    }
  }

  // 切换套装保护：开启后自动换装不会拆散已激活的套装档位；塔防模式不提供该设置。
  private toggleAutoEquipGuard(): void {
    if (this.isTowerMode()) return;
    this.lootPrefs.autoEquipGuardSet = !this.lootPrefs.autoEquipGuardSet;
    this.saveLootPrefs();
    this.audio.play('click');
    if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
  }

  // 循环切换自动穿戴最低稀有度：不限 → 1 档…… → 最高档 → 不限；稀有度不足的升级装备只入包不自动穿戴。
  private cycleAutoEquipMinRarity(): void {
    if (this.isTowerMode()) return;
    const maxRarity = Math.max(0, this.config.loot.rarities.length - 1);
    if (maxRarity < 1) {
      this.lootPrefs.autoEquipMinRarity = -1;
    } else {
      const current = this.lootPrefs.autoEquipMinRarity;
      this.lootPrefs.autoEquipMinRarity = current < 0 ? 1 : current >= maxRarity ? -1 : current + 1;
    }
    this.saveLootPrefs();
    this.audio.play('click');
    if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
  }

  // 切换指定装备部位的锁定状态：锁定后自动穿戴不会替换该部位，手动穿戴与一键换装仍可选其他未锁部位。
  private toggleSlotLock(slot: SlotId): void {
    if (this.isTowerMode()) return;
    this.slotLocks[slot] = !this.slotLocks[slot];
    this.audio.play('click');
    if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
  }

  // 统计背包中可提升未锁定部位的升级件所在部位数，用于 HUD 背包待升级角标。
  private countPendingBagUpgrades(): number {
    if (this.isTowerMode()) return 0;
    let slots = 0;
    for (const slot of SLOT_ORDER) {
      if (this.slotLocks[slot]) continue;
      const current = this.equipped[slot]?.score ?? -1;
      if (this.bag.some((item) => item.slot === slot && item.score > current)) slots += 1;
    }
    return slots;
  }

  // 循环切换自动分解阈值、稀有度筛选或部位筛选，并刷新背包界面。
  private cycleLootSetting(kind: 'autoSalvage' | 'filterRarity' | 'filterSlot'): void {
    const maxRarity = Math.max(0, this.config.loot.rarities.length - 1);
    if (kind === 'autoSalvage') {
      this.lootPrefs.autoSalvageBelow = this.lootPrefs.autoSalvageBelow >= maxRarity ? -1 : this.lootPrefs.autoSalvageBelow + 1;
    } else if (kind === 'filterRarity') {
      this.lootPrefs.filterRarity = this.lootPrefs.filterRarity >= maxRarity ? -1 : this.lootPrefs.filterRarity + 1;
    } else {
      const order: Array<SlotId | 'all'> = ['all', ...SLOT_ORDER];
      const index = order.indexOf(this.lootPrefs.filterSlot);
      this.lootPrefs.filterSlot = order[(index + 1) % order.length];
    }
    this.saveLootPrefs();
    this.audio.play('click');
    if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
  }

  // 构建背包界面所需的属性、装备与分页视图数据。
  private buildInventoryView(): InventoryView {
    const lootRules = activeLootRules(this.config.rules);
    const reforgeEnabled = Boolean(lootRules && canReforge(this.reforgeUsed, lootRules));
    const reforgeLeft = lootRules ? Math.max(0, Math.round(lootRules.forgeReforgeMax) - this.reforgeUsed) : 0;
    const currentReforgeCost = lootRules ? reforgeCost(this.wave, lootRules) : 0;
    return {
      stats: this.stats,
      power: calcPower(this.stats),
      level: this.player.level,
      hp: this.player.hp,
      maxHp: this.stats.maxHp,
      gold: this.player.gold,
      equipped: this.equipped,
      bag: this.bag,
      selectedIndex: this.inventorySelected,
      page: this.inventoryPage,
      pageCount: Math.max(1, Math.ceil(this.bag.length / ITEMS_PER_PAGE)),
      autoSalvageBelow: this.lootPrefs.autoSalvageBelow,
      filterRarity: this.lootPrefs.filterRarity,
      filterSlot: this.lootPrefs.filterSlot,
      autoEquipEnabled: this.isAutoEquipEnabled(),
      autoEquipDefault: this.config.rules.autoEquipEnabled !== false,
      autoEquipOverride: this.lootPrefs.autoEquip,
      autoEquipGuardSet: this.lootPrefs.autoEquipGuardSet,
      autoEquipMinRarity: this.lootPrefs.autoEquipMinRarity,
      autoEquipMinRarityLabel: this.autoEquipMinRarityLabel(),
      lockedSlots: SLOT_ORDER.filter((slot) => Boolean(this.slotLocks[slot])),
      reforgeCost: currentReforgeCost,
      reforgeLeft,
      reforgeEnabled,
      targetFarmEnabled: Boolean(lootRules && lootRules.targetFarmEnabled),
      targetSetLabel: this.targetSetDisplayLabel(),
    };
  }

  // 定向套装当前选择的显示文本：未启用时为空串；未指定时显示自动（并将偏向当前已装备套装）。
  private targetSetDisplayLabel(): string {
    const lootRules = activeLootRules(this.config.rules);
    if (!lootRules || !lootRules.targetFarmEnabled) return '';
    if (this.targetSetId) return getItemSet(this.targetSetId)?.name ?? this.targetSetId;
    const auto = this.preferredSetForLoot();
    return auto ? `自动·${getItemSet(auto)?.name ?? auto}` : '自动';
  }

  // 循环切换本局定向套装目标：自动 → 烬火 → 霜息 → 雷鸣 → 自动；仅在掉落强化启用目标 farming 时可用。
  private cycleTargetSet(): void {
    const lootRules = activeLootRules(this.config.rules);
    if (!lootRules || !lootRules.targetFarmEnabled) {
      this.ui.pushFeed('未启用定向套装掉落规则', COLORS.muted);
      return;
    }
    const order: Array<ItemSetId | undefined> = [undefined, 'ember', 'frost', 'storm'];
    const current = order.indexOf(this.targetSetId);
    this.targetSetId = order[(current + 1) % order.length];
    this.audio.play('select');
    const label = this.targetSetDisplayLabel();
    this.ui.pushFeed(`定向套装 · ${this.targetSetId ? label : `自动${label.includes('·') ? `（${label.slice(3)}）` : ''}`}`, COLORS.goldBright);
    if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
  }

  // 选中背包中的指定装备并刷新界面。
  selectBagItem(index: number): void {
    if (this.state !== 'inventory' || index < 0 || index >= this.bag.length) return;
    this.inventorySelected = index;
    this.inventoryPage = Math.floor(index / ITEMS_PER_PAGE);
    this.audio.play('select');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 翻动背包分页并自动选中新页第一件装备。
  private changeBagPage(delta: number): void {
    if (this.state !== 'inventory') return;
    const pageCount = Math.max(1, Math.ceil(this.bag.length / ITEMS_PER_PAGE));
    const nextPage = clamp(this.inventoryPage + delta, 0, pageCount - 1);
    if (nextPage === this.inventoryPage) return;
    this.inventoryPage = nextPage;
    const firstIndex = nextPage * ITEMS_PER_PAGE;
    this.inventorySelected = firstIndex < this.bag.length ? firstIndex : -1;
    this.audio.play('select');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 使用方向键在背包列表中移动选中项。
  private moveBagSelection(code: string): void {
    if (this.bag.length === 0) return;
    let index = this.inventorySelected < 0 ? 0 : this.inventorySelected;
    if (code === 'ArrowLeft') index -= 1;
    else if (code === 'ArrowRight') index += 1;
    else if (code === 'ArrowUp') index -= 2;
    else if (code === 'ArrowDown') index += 2;
    index = clamp(index, 0, this.bag.length - 1);
    this.inventorySelected = index;
    this.inventoryPage = Math.floor(index / ITEMS_PER_PAGE);
    this.audio.play('select');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 拖拽穿戴入口：按背包索引选中对应装备后复用 equipSelected 的互换、属性刷新与音效流程。
  private equipBagIndex(index: number): void {
    if (this.state !== 'inventory' || index < 0 || index >= this.bag.length) return;
    this.inventorySelected = index;
    this.inventoryPage = Math.floor(index / ITEMS_PER_PAGE);
    this.equipSelected();
  }

  // 将背包中选中的装备与当前装备互换。
  private equipSelected(): void {
    if (this.state !== 'inventory') return;
    const index = this.inventorySelected;
    const item = this.bag[index];
    if (!item) return;
    const current = this.equipped[item.slot];
    this.equipped[item.slot] = item;
    if (current) {
      this.bag[index] = current;
    } else {
      this.bag.splice(index, 1);
      this.inventorySelected = Math.min(index, this.bag.length - 1);
    }
    this.refreshStats();
    this.normalizeInventory();
    this.audio.play(item.rarity >= 2 ? 'rare' : 'select');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 铁匠重铸：消耗金币重掷选中背包装备的词条（保留名称、部位、稀有度与等级），受 forgeReforgeMax 次数限制。
  private reforgeSelected(): void {
    if (this.state !== 'inventory') return;
    const index = this.inventorySelected;
    const item = this.bag[index];
    if (!item) return;
    const lootRules = activeLootRules(this.config.rules);
    if (!lootRules) {
      this.ui.pushFeed('未启用掉落强化规则，铁匠重铸不可用', COLORS.muted);
      return;
    }
    if (!canReforge(this.reforgeUsed, lootRules)) {
      this.ui.pushFeed(`本局重铸次数已用尽（上限 ${Math.round(lootRules.forgeReforgeMax)} 次）`, COLORS.muted);
      return;
    }
    const cost = reforgeCost(this.wave, lootRules);
    if (this.player.gold < cost) {
      this.ui.pushFeed(`金币不足 · 重铸需要 ${cost} 金币`, COLORS.crimson);
      return;
    }
    this.player.gold -= cost;
    this.reforgeUsed += 1;
    // 同部位、稀有度与等级重新生成装备，再把重掷后的属性与词缀写回原装备，保留名称与实例标识。
    const rerolled = generateItem(this.rng, item.level, item.rarity, this.config, item.slot, this.lootGenOptions());
    this.bag[index] = {
      ...item,
      stats: rerolled.stats,
      score: rerolled.score,
      affixId: rerolled.affixId,
      setId: rerolled.setId,
    };
    this.audio.play('rare');
    const rarity = this.config.loot.rarities[item.rarity] ?? this.config.loot.rarities[0];
    this.ui.pushFeed(`铁匠重铸 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 金币 -${cost} · 战力 ${rerolled.score}`, rarity.color);
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 分解选中的背包装备以换取金币。
  private salvageSelected(): void {
    if (this.state !== 'inventory') return;
    const index = this.inventorySelected;
    const item = this.bag[index];
    if (!item) return;
    this.bag.splice(index, 1);
    const gold = salvageValue(item);
    this.player.gold += gold;
    this.inventorySelected = Math.min(index, this.bag.length - 1);
    this.normalizeInventory();
    this.audio.play('gold');
    const rarity = this.config.loot.rarities[item.rarity] ?? this.config.loot.rarities[0];
    this.ui.pushFeed(`分解 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 金币 +${gold}`, rarity.color);
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 将背包中每个未锁定部位战力高于当前装备的物品换上，开启套装保护时跳过会拆散已激活套装档位的候选；
  // 重复遍历至没有新的可替换装备，确保后换入的同套装件能解锁先前部位，返回实际换装件数。
  private equipBestFromBag(): number {
    let changed = 0;
    // 每次换装都会把更低战力的旧装备换回背包且不会再次回到该部位，轮数上限取背包与部位总数即可保证收敛。
    for (let pass = 0; pass <= this.bag.length + SLOT_ORDER.length; pass += 1) {
      let passChanged = 0;
      for (const slot of SLOT_ORDER) {
        if (this.slotLocks[slot]) continue;
        const current = this.equipped[slot];
        const floor = current?.score ?? -1;
        let bestIndex = -1;
        let bestScore = floor;
        // 按战力从高到低收集候选，逐件检查套装保护，命中第一件可安全替换的装备即停。
        const candidates = this.bag
          .map((item, index) => ({ item, index }))
          .filter((entry) => entry.item.slot === slot && entry.item.score > floor)
          .sort((a, b) => b.item.score - a.item.score);
        for (const entry of candidates) {
          if (this.lootPrefs.autoEquipGuardSet && breaksActiveSet(this.equipped, slot, entry.item)) continue;
          bestIndex = entry.index;
          bestScore = entry.item.score;
          break;
        }
        if (bestIndex < 0 || bestScore <= floor) continue;
        const item = this.bag[bestIndex];
        this.equipped[slot] = item;
        if (current) this.bag[bestIndex] = current;
        else this.bag.splice(bestIndex, 1);
        passChanged += 1;
      }
      changed += passChanged;
      if (passChanged === 0) break;
    }
    return changed;
  }

  // 一键将背包中每个未锁定部位战力更高的装备换上，并在保护策略阻止换装时给出说明。
  private equipBest(): void {
    if (this.state !== 'inventory') return;
    const changed = this.equipBestFromBag();
    if (changed === 0) {
      this.audio.play('click');
      const lockedPending = SLOT_ORDER.some((slot) => this.slotLocks[slot] && this.bag.some((item) => item.slot === slot && item.score > (this.equipped[slot]?.score ?? -1)));
      // 未锁定部位仍存在更高战力装备却没有换装，说明候选均被套装保护拦截。
      const guardBlocked = !lockedPending && SLOT_ORDER.some((slot) => !this.slotLocks[slot] && this.bag.some((item) => item.slot === slot && item.score > (this.equipped[slot]?.score ?? -1)));
      this.ui.pushFeed(
        lockedPending
          ? '可提升部位已锁定，解除锁定后可一键换装'
          : guardBlocked && this.lootPrefs.autoEquipGuardSet
            ? '升级装备会拆散已激活套装，套装保护已拦截'
            : '背包中没有可自动换上的更高战力装备',
        COLORS.muted,
      );
      return;
    }
    this.refreshStats();
    this.inventorySelected = this.bag.length > 0 ? 0 : -1;
    this.inventoryPage = 0;
    this.normalizeInventory();
    this.audio.play('rare');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 计算塔防建造模式守护核心生命上限：基础核心生命叠加余烬援助与装备战力换算的核心加成。
  private towerCoreMaxHp(): number {
    const rules = this.config.rules;
    const assistPct = assistBonusForLevel(this.assistLevel).maxHpPct;
    const equipPct = this.isTowerMode() ? towerEquipmentBonus(this.equipped).coreHpPct : 0;
    return Math.max(1, Math.round(rules.coreHp * (1 + assistPct) * (1 + equipPct)));
  }

  // 塔防建造模式装备提供的防御塔伤害加成百分比：射程预览、炮塔结算与指挥官号令共用同一口径。
  private towerEquipPowerPct(): number {
    return this.isTowerMode() ? towerEquipmentBonus(this.equipped).powerPct : 0;
  }

  // 装备变化后同步守护核心生命上限：上限提高时按差值补足当前核心生命。
  private syncTowerCoreMaxHp(): void {
    if (!this.isTowerMode() || !this.core) return;
    const nextMax = this.towerCoreMaxHp();
    if (nextMax === this.core.maxHp) return;
    const delta = nextMax - this.core.maxHp;
    this.core.maxHp = nextMax;
    if (delta > 0 && this.core.alive) this.core.hp += delta;
    this.core.hp = Math.min(nextMax, this.core.hp);
  }

  // 重新计算角色属性，并在生命上限提高时同步增加当前生命。
  private refreshStats(): void {
    const oldMax = this.stats.maxHp;
    // 共鸣恩赐随配置外的固定列表参与属性结算，满足前置条件时自动激活。
    // 先同步规则恩赐表再应用动态加成，确保本次新获得或叠加的规则恩赐立即参与本次属性结算。
    this.syncRuleBonus();
    this.stats = computeStats(this.player.level, this.equipped, this.boons, this.config, this.activeResonanceBoons());
    this.applyRunModifierStats();
    const delta = this.stats.maxHp - oldMax;
    if (delta > 0) this.player.hp += delta;
    this.player.hp = Math.min(this.player.hp, this.stats.maxHp);
    this.player.hp = Math.max(0, this.player.hp);
    this.syncTowerCoreMaxHp();
    this.syncEquipmentProgress();
    this.checkAchievements();
  }

  // 开局圣遗物：按模板配置把开局圣遗物写入恩赐表（牌组模式在 beginDeckRun 中自行写入初始遗物）。
  private grantStartingRelic(): void {
    const relic = getTemplateStartingRelic(this.config.meta.templateId);
    if (!relic) return;
    const boon = this.config.boons.find((item) => item.id === relic.id.toLowerCase());
    if (!boon) return;
    this.boons[boon.id] = Math.max(1, this.boons[boon.id] ?? 0);
  }

  // 局内获得圣遗物：从模板遗物池按顺序取下一枚未满层的圣遗物写入恩赐表并播报，全部满层时返回 undefined。
  private grantTemplateRelic(): BoonDef | undefined {
    const config = getTemplateRelics(this.config.meta.templateId);
    if (!config) return undefined;
    let picked: BoonDef | undefined;
    for (const relic of config.pool) {
      const boon = this.config.boons.find((item) => item.id === relic.id.toLowerCase());
      if (!boon) continue;
      if ((this.boons[boon.id] ?? 0) < Math.max(1, boon.maxStacks)) {
        picked = boon;
        break;
      }
    }
    if (!picked) return undefined;
    this.boons[picked.id] = (this.boons[picked.id] ?? 0) + 1;
    this.refreshStats();
    this.ui.pushFeed(`获得圣遗物 · ${picked.name} ×${this.boons[picked.id]}（${picked.desc}）`, picked.color);
    this.ui.showAnnounce(`获得圣遗物 · ${picked.name}`, picked.desc, picked.color, 1.7, false);
    this.addFloatText(this.player.x, this.player.y - 54, `圣遗物 ${picked.name}`, 'heal');
    this.audio.play('boon');
    return picked;
  }

  // 汇总规则类恩赐加成与自动激活的共鸣恩赐；新激活的共鸣恩赐推送消息提示。
  private syncRuleBonus(): void {
    // 牌组模式下把 10 枚专属圣遗物并入规则恩赐表，使遗物与规则恩赐共用同一套 ruleBonus 结算。
    const resonancePool = this.activeResonanceBoons();
    const allBoons = [...this.config.boons, ...resonancePool, ...(this.isDeckMode() ? DECK_RELICS : [])];
    this.ruleBonus = computeRuleBonus(allBoons, this.boons);
    // 综合幸运（luck）同步折算为掉落幸运：非牌组玩法沿用既有 lootLuck 判定装备掉落稀有度。
    if ((this.ruleBonus.luck ?? 0) > 0) {
      this.ruleBonus.lootLuck = Math.round(((this.ruleBonus.lootLuck ?? 0) + (this.ruleBonus.luck ?? 0)) * 1e6) / 1e6;
    }
    const resonance = resonancePool.filter((boon) => {
      if ((this.boons[boon.id] ?? 0) > 0) return true;
      const [first, second] = boon.requires ?? [];
      return Boolean(first && second && (this.boons[first] ?? 0) > 0 && (this.boons[second] ?? 0) > 0);
    }).map((boon) => boon.id);
    const newly = resonance.filter((id) => !this.activeResonance.includes(id));
    this.activeResonance = resonance;
    for (const id of newly) {
      const boon = resonancePool.find((item) => item.id === id);
      if (boon) this.ui.pushFeed(`共鸣激活 · ${boon.name}：${boon.desc}`, boon.color);
    }
    this.syncBonusTime();
  }

  // 同步挑战时间类规则恩赐（bonusTimeSec）的倒计时增量：新获得或叠加时只把差值追加到剩余时间。
  private syncBonusTime(): void {
    const total = Math.max(0, this.ruleBonus.bonusTimeSec ?? 0);
    const delta = total - this.bonusTimeApplied;
    if (delta === 0) return;
    this.bonusTimeApplied = total;
    if (this.config.rules.mode !== 'challenge') return;
    if (this.state !== 'playing' && this.state !== 'levelup' && this.state !== 'altar' && this.state !== 'gate' && this.state !== 'inventory' && this.state !== 'paused') return;
    this.challengeLeft = Math.max(0, this.challengeLeft + delta);
    if (delta > 0) this.ui.pushFeed(`沙漏碎片 · 挑战剩余时间 +${delta} 秒`, COLORS.goldBright);
  }

  // 塔防下一波预告：列出波次、首领名、精英数量与敌人总数（仅用于 HUD 与休整期提示）。
  private towerWavePreviewText(wave: number): string {
    const def = resolveWaveDef(this.config, wave);
    let total = 0;
    let elite = 0;
    const bossNames: string[] = [];
    for (const entry of def.entries) {
      const count = Math.max(0, Math.round(entry.count));
      const bossKind = bossKindOf(entry.type);
      if (bossKind) {
        const bossDef = this.config.bosses[bossKind];
        const name = bossDef ? bossDef.name : bossKind;
        if (!bossNames.includes(name)) bossNames.push(name);
        total += Math.max(1, count);
        continue;
      }
      total += count;
      if (entry.elite) elite += count;
    }
    // 敌人总数前置，330px 截断时优先保留敌人数；多首领波列出全部首领名（双王以 + 连接）。
    const parts = [`第 ${wave} 波`, `敌人 ×${total}`];
    if (elite > 0) parts.push(`精英 ×${elite}`);
    if (bossNames.length > 0) parts.push(`${bossNames.length >= 2 ? '双王' : '首领'} ${bossNames.join(' + ')}`);
    return parts.join(' · ');
  }

  // 应用每日挑战词缀与本局永久增益对角色属性的修正：攻击力、生命上限、攻速，以及 WP8 各机制的动态加成。
  private applyRunModifierStats(): void {
    const s = this.stats;
    const rules = this.config.rules;
    const tuning = this.config.player;
    const assist = assistBonusForLevel(this.assistLevel);
    const mark = emberMarkBonus(this.emberMarkLevel);
    const attackMult = this.runAttackMult * (1 + assist.attackPct) * (this.hasDailyModifier('glass_cannon') ? 1.25 : 1);
    // 塔防模式：主角伤害按 tower.playerDamageScale 缩放（防御默认 0.6，攻城默认 0.5）。
    const towerScale = this.isTowerMode() ? clamp(rules.tower.playerDamageScale, 0.1, 1) : 1;
    const speedMult = this.hasDailyModifier('frenzy') ? 1.2 : 1;
    // 每日词缀「轻装疾行」：移动速度 +15%（敌人生命 +10% 在 spawnEnemy 中生效）。
    const dailyMoveAdd = this.hasDailyModifier('swift_stride') ? 0.15 : 0;
    // 赌坊：剑两连（限时）提供攻击与攻速 +10%，剑三连提供本波攻击 +25%。
    const gambleSword = this.isGambleMode() && this.gambleAttackBuffT > 0 ? GAMBLE_SWORD_PAIR_PCT : 0;
    const gambleAtk = this.isGambleMode() ? 1 + gambleSword + this.gambleWaveAttackPct : 1;
    const gambleSpd = 1 + gambleSword;
    let atk = attackMult * towerScale * gambleAtk;
    let atkSpd = speedMult * gambleSpd;
    let hpMul = this.runHpMult * (1 + assist.maxHpPct);
    let moveAdd = dailyMoveAdd + assist.moveSpeedPct;
    // 余烬援助：金币与经验获取加成直接叠加到角色属性，帮助连续失败后的玩家更快形成构筑。
    s.goldGain += assist.goldGainPct + mark.goldGainPct;
    s.xpGain += assist.xpGainPct;
    s.damageReduction = Math.min(tuning.damageReductionCap, s.damageReduction + assist.damageReduction);
    // 疾风连杀：连杀层数提供攻速与移速加成，连击行家额外提高每层攻速。
    if (this.isKillRushActive()) {
      atkSpd *= 1 + killRushAttackSpeedBonus(this.killRushState.stacks, rules, Math.max(0, this.ruleBonus.killRushAttackPerStackBonus ?? 0));
      moveAdd += killRushMoveBonus(this.killRushState.stacks, rules);
    }
    // 连战祝福：按已选祝福层数叠加攻击、攻速、减伤、暴击、技能伤害与冷却缩减。
    if (this.isBossRushGroupActive()) {
      const br = sumBossRushBlessings(this.bossRushBlessings);
      atk *= 1 + br.attackMult;
      atkSpd *= 1 + br.attackSpeedAdd;
      s.damageReduction = Math.min(tuning.damageReductionCap, s.damageReduction + br.damageTakenReduce);
      s.crit += br.critAdd;
      s.skillPower *= 1 + br.skillPowerMult;
      s.cooldown -= br.cooldownReduce;
    }
    // 王血：击杀首领后短时间提升攻击力。
    if (this.bossKillAttackBuffT > 0 && this.bossKillAttackBuffPct > 0) atk *= 1 + this.bossKillAttackBuffPct;
    // 逆鳞：双王一方陨落、伙伴狂暴期间提升攻速。
    if (this.twinEnraged) atkSpd *= 1 + Math.max(0, this.ruleBonus.enrageAttackSpeedPct ?? 0);
    // 诅咒试炼：契约诅咒同时改写最大生命、冷却与暴击等角色属性，并结算试炼专属恩赐。
    if (this.isCurseTrialActive()) {
      const summary = curseTrialSummary(this.curseTrialState, rules);
      const totals = summary.totals;
      hpMul *= 1 + totals.maxHpPct;
      s.cooldown -= totals.cooldownReductionPct;
      s.crit += totals.critPct;
      // 受咒者：每层诅咒提升攻击力。
      const perCurseAtk = Math.max(0, this.ruleBonus.trialAttackPerCursePct ?? 0);
      if (perCurseAtk > 0) atk *= 1 + summary.level * perCurseAtk;
      // 试炼之心：试炼等级 ≥3 时减伤（值为负表示降低承伤）。
      const heartValue = this.ruleBonus.trialLevelDamageTakenPct ?? 0;
      if (summary.level >= 3 && heartValue !== 0) s.damageReduction = Math.min(tuning.damageReductionCap, Math.max(0, s.damageReduction - heartValue));
      // 余烬赌徒：试炼等级 ≥5 时提升暴击伤害。
      const trialCrit = Math.max(0, this.ruleBonus.trialCritDamagePct ?? 0);
      if (summary.level >= 5 && trialCrit > 0) s.critDamage += trialCrit;
    }
    // 无尽轮回：轮回行者按已通过的轮次提升移动速度。
    if (this.isEndlessCycleActive()) {
      const passedCycles = Math.max(0, Math.round(this.endlessState.cycle) - 1);
      if (passedCycles > 0) moveAdd += passedCycles * Math.max(0, this.ruleBonus.endlessMovePerCyclePct ?? 0);
    }
    // 千军割草：无双乱舞期间移动速度提升。
    if (this.musouT > 0) moveAdd += MUSOU_SPEED_ADD;
    // 生存时间轴：补给增益期间提升攻击力与攻速。
    if (this.survivalBuffT > 0) {
      atk *= 1 + this.survivalBuffPct;
      atkSpd *= 1 + this.survivalBuffPct;
    }
    // 灵火推车：在灵火光环半径内获得攻速加成。
    if (this.isEscortPushActive() && this.flame && dist(this.player.x, this.player.y, this.flame.x, this.flame.y) <= rules.escortPush.hasteAuraRadius) {
      atkSpd *= 1 + escortAuraBonus(rules.escortPush);
    }
    // 据点分数：双阵期间获得攻击力加成；站在据点内时获得回响据点攻速与据点疾步移速加成。
    if (this.isCaptureScoreActive()) {
      if (this.captureState?.doubleActive) atk *= 1 + captureAttackBonusPct(this.captureState, rules.captureScore);
      const inZone = this.zones.some((zone) => dist(this.player.x, this.player.y, zone.x, zone.y) <= zone.r);
      if (inZone) {
        atkSpd *= 1 + Math.max(0, this.ruleBonus.captureZoneAttackSpeedPct ?? 0);
        moveAdd += Math.max(0, this.ruleBonus.captureZoneMovePct ?? 0);
      }
    }
    s.attack = Math.max(1, Math.round(s.attack * atk));
    s.maxHp = Math.max(1, Math.round(s.maxHp * hpMul));
    s.attackSpeed = Math.min(tuning.attackSpeedCap, Math.max(0.2, s.attackSpeed * atkSpd));
    s.crit = Math.min(tuning.critCap, Math.max(0, s.crit));
    s.cooldown = Math.min(tuning.cooldownCap, Math.max(0, s.cooldown));
    s.moveSpeed = Math.min(tuning.moveSpeedCap, Math.max(0.2, s.moveSpeed + moveAdd));
  }

  // 规则恩赐对主角造成伤害的通用倍率：双王追击、灵火旁增伤、双阵增伤与生存终幕增伤。
  private ruleDamageMult(): number {
    let mult = 1;
    const rb = this.ruleBonus;
    if (this.twinEnraged) mult *= 1 + Math.max(0, rb.postKillDamagePct ?? 0);
    if (this.isEscortPushActive() && this.flame) {
      const ep = this.config.rules.escortPush;
      const radius = ep.pushRadius * (1 + Math.max(0, rb.escortPushRadiusPct ?? 0));
      if (dist(this.player.x, this.player.y, this.flame.x, this.flame.y) <= radius) mult *= 1 + Math.max(0, rb.escortGuardDamagePct ?? 0);
    }
    if (this.isCaptureScoreActive() && this.captureState?.doubleActive) mult *= 1 + Math.max(0, rb.doubleZoneDamagePct ?? 0);
    if (this.config.rules.mode === 'survival' && this.survivalLeft > 0 && this.survivalLeft <= 15) mult *= 1 + Math.max(0, rb.finalWindowDamagePct ?? 0);
    return mult;
  }

  // 双王同场：持令牌首领出招期间对主角造成的伤害倍率（令牌恩赐通常为负值减伤）。
  private twinHolderDamageMult(): number {
    if (!this.twinHolderActing) return 1;
    return clamp(1 + (this.ruleBonus.tokenHolderDamageTakenPct ?? 0), 0.1, 3);
  }

  // 弹幕专家：弹幕类伤害的承伤倍率（barrageDamageTakenPct 通常为负值减伤）。
  private barrageDamageMult(): number {
    return clamp(1 + (this.ruleBonus.barrageDamageTakenPct ?? 0), 0.1, 3);
  }

  // 求生本能：低血（生命 ≤30%）时的移速倍率。
  private lowHpMoveMult(): number {
    const bonus = Math.max(0, this.ruleBonus.lowHpMovePct ?? 0);
    if (bonus <= 0) return 1;
    const p = this.player;
    if (p.hp <= 0 || p.hp / Math.max(1, this.stats.maxHp) > 0.3) return 1;
    return 1 + bonus;
  }

  // 技能命中减速（共鸣恩赐）：对命中目标延长减速时间并按比例减速，路径怪写入 laneSlowPct。
  private applySkillSlow(enemy: Enemy): void {
    const pct = Math.min(0.9, Math.max(0, this.ruleBonus.skillSlowPct ?? 0));
    if (pct <= 0) return;
    enemy.slowT = Math.max(enemy.slowT, 2);
    if (enemy.laneKind && this.isTowerMode()) enemy.laneSlowPct = Math.max(enemy.laneSlowPct ?? 0, pct);
    else enemy.slowPct = Math.max(enemy.slowPct ?? 0, pct);
  }

  // 暴击溅射（共鸣恩赐）：暴击时对目标周围其他敌人与首领造成一定比例伤害，受递归深度保护。
  private triggerCritSplash(x: number, y: number, amount: number, excludeEnemyId?: number, excludeBoss?: BossState): void {
    const pct = Math.max(0, this.ruleBonus.critSplashPct ?? 0);
    if (pct <= 0 || this.critSplashDepth >= 1) return;
    const dmg = Math.max(1, Math.round(amount * pct));
    const radius = 110;
    this.critSplashDepth += 1;
    try {
      this.spawnRingFx(x, y, 0xffe066, 10, radius, 5, 0.28);
      for (const other of [...this.enemies]) {
        if (!other.alive || other.id === excludeEnemyId) continue;
        if (dist(other.x, other.y, x, y) > radius + other.r) continue;
        this.hitEnemy(other, { amount: dmg, crit: false }, { from: 'other' });
      }
      for (const b of this.activeBosses()) {
        if (b === excludeBoss) continue;
        if (dist(b.x, b.y, x, y) > radius + b.r) continue;
        this.hitBoss(b, { amount: dmg, crit: false }, { from: 'other' });
      }
    } finally {
      this.critSplashDepth -= 1;
    }
  }

  // 噬魂护盾（共鸣恩赐）：获得护盾时按最大生命比例回复生命。
  private onPlayerShieldGained(amount: number): void {
    if (amount <= 0) return;
    const pct = Math.max(0, this.ruleBonus.shieldGainHealPct ?? 0);
    if (pct <= 0) return;
    const p = this.player;
    if (p.hp <= 0) return;
    const heal = Math.max(1, Math.round(this.stats.maxHp * pct));
    const healed = this.healPlayerHp(heal);
    this.addFloatText(p.x, p.y - 62, `+${healed}`, 'heal');
    this.ui.pushFeed(`噬魂护盾 · 回复 ${healed} 生命`, 0x6fe08a);
  }

  // 判断当前每日挑战或挑战模式词缀中是否包含指定词缀。
  private hasDailyModifier(id: DailyModifierId): boolean {
    return this.dailyModifiers.includes(id) || this.challengeModifiers.includes(id);
  }

  // 返回本局实际生效的词缀列表：每日词缀在前、挑战词缀在后并去除重复项，用于界面展示避免同一词缀出现两次。
  private activeModifierIds(): DailyModifierId[] {
    const seen = new Set<DailyModifierId>();
    const list: DailyModifierId[] = [];
    for (const id of [...this.dailyModifiers, ...this.challengeModifiers]) {
      if (seen.has(id)) continue;
      seen.add(id);
      list.push(id);
    }
    return list;
  }

  // 计算当前金币获取倍率：每日词缀、诅咒效果与波次事件叠加。
  private goldMult(): number {
    let mult = 1;
    if (this.hasDailyModifier('enemy_haste')) mult *= 1.25;
    if (this.hasDailyModifier('gold_rush')) mult *= 2;
    if (this.hasDailyModifier('blood_tax')) mult *= 1.25;
    if (this.waveCurseActive) mult *= 1 + WAVE_CURSE.goldPct;
    if (this.waveEvent === 'bloodmoon') mult *= 1.3;
    if (this.waveEvent === 'goldrain') mult *= 1.6;
    // 赌坊·骷髅三连厄运：本波金币 +50%。
    if (this.isGambleMode() && this.gambleCurseWave) mult *= 1 + GAMBLE_SKULL_TRIPLE_CURSE_GOLD_PCT;
    // 诅咒试炼：金币类诅咒（goldPct）与试炼等级奖励倍率。
    if (this.isCurseTrialActive()) {
      const summary = curseTrialSummary(this.curseTrialState, this.config.rules);
      mult *= Math.max(0.1, 1 + summary.totals.goldPct) * Math.max(0.1, summary.multiplier);
    }
    // 无尽轮回：轮回词缀（goldPct）提供的金币倍率。
    if (this.isEndlessCycleActive()) {
      mult *= Math.max(0.1, endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, this.config.rules).goldMul);
    }
    return mult;
  }

  // 判断指定传奇词缀是否由当前已装备的任意装备提供。
  private hasAffix(id: string): boolean {
    for (const item of Object.values(this.equipped)) {
      if (item?.affixId === id) return true;
    }
    return false;
  }

  // 读取指定套装当前激活的最高档位（0 表示不足 2 件）。
  private setTier(id: ItemSetId): 0 | 2 | 3 | 5 {
    return activeSetTier(this.equipped, id);
  }

  // 同步装备套装件数的成就与图鉴进度。
  private syncEquipmentProgress(): void {
    if (this.previewMode) return;
    const counts = countSetPieces(this.equipped);
    const maxPieces = Math.max(counts.ember, counts.frost, counts.storm);
    if (maxPieces > this.metaProgress.maxSetPieces) this.metaProgress.maxSetPieces = maxPieces;
  }

  // 检查全部成就条件，为新达成的成就推送播报与音效，并返回本次新解锁的成就定义供结算页展示。
  private checkAchievements(): AchievementDef[] {
    if (this.previewMode) return [];
    const satisfied = evaluateAchievements(this.metaProgress);
    const unlocked: AchievementDef[] = [];
    for (const id of satisfied) {
      const def = this.unlockAchievement(id);
      if (def) unlocked.push(def);
    }
    return unlocked;
  }

  // 解锁单项成就并记录到本地进度，仅战斗中弹出横幅与音效，返回新解锁的成就定义。
  private unlockAchievement(id: string): AchievementDef | undefined {
    if (this.metaProgress.achievements.includes(id)) return undefined;
    this.metaProgress.achievements.push(id);
    this.persistMeta();
    const def = getAchievement(id);
    if (!def) return undefined;
    this.ui.pushFeed(`成就达成 · ${def.name}（${def.desc}）`, def.color);
    if (this.state === 'playing') {
      this.ui.showAnnounce(`成就达成 · ${def.name}`, def.desc, def.color, 1.7, false);
      this.audio.play('rare');
      this.spawnRingFx(this.player.x, this.player.y, def.color, 18, 140, 5, 0.5);
    }
    return def;
  }

  // 持久化图鉴与成就进度，预览模式不写入本地存储。
  private persistMeta(): void {
    if (this.previewMode) return;
    saveMetaProgress(this.metaProgress);
  }

  // 根据当前已装备的套装件数推断偏好的套装，帮助玩家凑齐 3 件与 5 件档位。
  private preferredSetForLoot(): ItemSetId | undefined {
    const counts = countSetPieces(this.equipped);
    let best: ItemSetId | undefined;
    let bestCount = 0;
    for (const id of ['ember', 'frost', 'storm'] as ItemSetId[]) {
      if (counts[id] > bestCount && counts[id] < 5) {
        best = id;
        bestCount = counts[id];
      }
    }
    return best;
  }

  // 根据当前状态与首领阶段同步程序化音乐场景。
  private syncMusicScene(): void {
    let scene: MusicScene = 'title';
    let intensity = 1;
    if (this.state === 'title' || this.state === 'intro') {
      scene = 'title';
    } else if (this.state === 'codex') {
      scene = this.codexReturn === 'paused' ? (this.boss ? 'boss' : 'battle') : 'title';
    } else if (this.state === 'victory') {
      scene = 'victory';
    } else if (this.state === 'gameover') {
      scene = 'defeat';
    } else if (this.state === 'playing' || this.state === 'paused' || this.state === 'levelup' || this.state === 'inventory' || this.state === 'altar' || this.state === 'gate' || this.state === 'camp' || this.state === 'gamble' || this.state === 'deck') {
      if (this.boss) {
        scene = 'boss';
        intensity = this.boss.phase >= 2 ? 2 : 1;
      } else if (this.runTime > 0 || this.waveActive || this.enemies.length > 0) {
        scene = 'battle';
      }
    }
    this.musicScene = scene;
    this.audio.setMusicScene(scene, intensity);
  }

  // 增加经验并在达到阈值时升级、提升基础属性与回复生命；诅咒试炼的经验增减与奖励倍率一并结算。
  private addXp(amount: number): void {
    const p = this.player;
    let xpMult = 1 + this.stats.xpGain;
    if (this.isCurseTrialActive()) {
      const summary = curseTrialSummary(this.curseTrialState, this.config.rules);
      xpMult *= Math.max(0.1, 1 + summary.totals.xpPct) * Math.max(0.1, summary.multiplier);
    }
    p.xp += amount * xpMult;
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level += 1;
      p.xpNext = xpForLevel(p.level, this.config);
      this.pendingLevelUps += 1;
      this.refreshStats();
      this.healPlayerHp(Math.round(this.stats.maxHp * this.config.player.levelHealPct));
    }
  }

  // 打开升级三选一界面并暂停战斗。
  private openLevelUp(): void {
    // 升级三选一池放开模板专属恩赐与赌坊专属恩赐（共鸣等带前置条件的恩赐不进入常规三选一）。
    const choices = drawBoons(this.rng, this.config, this.boons, 3, this.levelUpExclusiveIds());
    if (choices.length === 0) {
      // 恩赐已全部叠满时不再停在三选一，直接恢复战斗并把升级转化为少量治疗。
      this.pendingLevelUps = 0;
      this.state = 'playing';
      this.attackHeld = false;
      this.levelUpChoices = [];
      this.ui.hideLevelUp();
      const heal = Math.max(1, Math.round(this.stats.maxHp * this.config.player.levelHealPct));
      const healed = this.healPlayerHp(heal);
      this.ui.pushFeed(`恩赐已满 · 余烬回复 ${healed} 生命`, COLORS.goldBright);
      this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
      return;
    }
    this.levelUpChoices = choices;
    this.levelupIndex = 0;
    this.padNavX = 0;
    this.padNavY = 0;
    this.state = 'levelup';
    this.attackHeld = false;
    this.audio.play('levelup');
    this.ui.showLevelUp({
      level: this.player.level,
      choices,
      stacks: { ...this.boons },
      hpGain: Math.round(this.config.player.hpGrowth),
      attackGain: Math.round(this.config.player.attackGrowth),
    });
    this.spawnRingFx(this.player.x, this.player.y, COLORS.goldBright, 18, 150, 6, 0.55);
    this.emitBurst(this.player.x, this.player.y, 22, COLORS.goldBright, { speedMin: 80, speedMax: 260, sizeMin: 0.18, sizeMax: 0.45, lifeMin: 0.5, lifeMax: 0.9 });
  }

  // 在升级三选一中移动焦点并同步高亮卡片。
  private moveLevelUpSelection(delta: number): void {
    const count = this.levelUpChoices.length;
    if (count <= 0) return;
    this.levelupIndex = (this.levelupIndex + delta + count) % count;
    this.ui.setLevelUpSelection(this.levelupIndex);
    this.audio.play('select');
  }

  // 选择升级恩赐，应用加成并继续战斗或进入下一次选择。
  chooseBoon(index: number): void {
    if (this.state !== 'levelup') return;
    const boon = this.levelUpChoices[index];
    if (!boon) return;
    addBoon(this.boons, boon.id);
    this.pendingLevelUps = Math.max(0, this.pendingLevelUps - 1);
    this.refreshStats();
    this.audio.play('boon');
    this.ui.hideLevelUp();
    this.spawnRingFx(this.player.x, this.player.y, boon.color, 20, 150, 5, 0.45);
    this.emitBurst(this.player.x, this.player.y, 20, boon.color, { speedMin: 70, speedMax: 240, sizeMin: 0.18, sizeMax: 0.42, lifeMin: 0.45, lifeMax: 0.8 });
    this.levelUpChoices = [];
    if (this.pendingLevelUps > 0) {
      this.openLevelUp();
    } else {
      this.state = 'playing';
      this.attackHeld = false;
    }
  }

  // 组装 HUD 所需的实时战斗数据；恩赐徽记按层数签名缓存，避免每帧重建对象。
  private buildHudState(): HudState {
    const p = this.player;
    const b = this.boss;
    // 牌组模式下 HUD 的生命、层数与金币改读牌组整局状态，保持进度面板与牌组面板口径一致。
    const deckRun = this.isDeckMode() ? this.deckRun : null;
    const boonKey = Object.keys(this.boons)
      .sort()
      .map((id) => `${id}:${this.boons[id]}`)
      .join('|');
    if (boonKey !== this.boonChipKey) {
      this.boonChipKey = boonKey;
      this.boonChipCache = this.config.boons
        .filter((boon) => (this.boons[boon.id] ?? 0) > 0)
        .map((boon) => ({
          id: boon.id,
          name: boon.name,
          glyph: boon.glyph,
          color: boon.color,
          stacks: this.boons[boon.id],
          desc: boon.desc,
          relic: boon.relic === true,
        }));
    }
    const boonChips = this.boonChipCache;
    // 波次预告：休整期且开启节奏预览时给出下一波构成提示（首领/精英/喘息波）。
    const previewPacing = activePacingRules(this.config.rules);
    const canPreviewNext =
      previewPacing !== null &&
      previewPacing.previewEnabled &&
      !this.waveActive &&
      !this.towerFirstWavePending &&
      this.state === 'playing' &&
      (this.config.rules.mode === 'endless' || this.wave < this.totalWaves());
    const nextWaveAvailable = this.config.rules.mode === 'endless' || this.wave < this.totalWaves();
    // 攻城规则组的 previewEnabled 可在塔防波次预告关闭时单独开启预告；waves 限制可预告的最大波次，节奏预告同样受限。
    const siegePreview = this.isSiegeMode() && this.config.rules.siege.previewEnabled;
    const previewWaveCapOk = !this.isSiegeMode() || this.wave + 1 <= Math.max(1, Math.round(this.config.rules.siege.waves));
    const pacingPreview = canPreviewNext && previewPacing && previewWaveCapOk ? wavePreviewText(this.wave + 1, previewPacing) : undefined;
    // 布防阶段尚未出怪，塔防预告展示即将开始的第 1 波，而不是误显示第 2 波。
    const towerPreviewWave = this.towerFirstWavePending ? 1 : this.wave + 1;
    const towerPreviewCapOk = !this.isSiegeMode() || towerPreviewWave <= Math.max(1, Math.round(this.config.rules.siege.waves));
    const towerPreview =
      this.isTowerMode() &&
      (this.config.rules.tower.previewEnabled || siegePreview) &&
      towerPreviewCapOk &&
      !this.waveActive &&
      this.state === 'playing' &&
      nextWaveAvailable
        ? this.towerWavePreviewText(towerPreviewWave)
        : undefined;
    // 塔防/攻城模式详细构成预告优先于节奏概览预告，避免默认同时开启时塔防详情永远不显示。
    const towerPreviewText = (this.isTowerMode() ? towerPreview : undefined) ?? pacingPreview;
    // 仅在真正选中了防御塔或建塔点时隐藏休整期预告；未选中的默认建塔提示不占用预告位置，
    // 避免恒非空的提示导致塔防下一波预告永久不显示。
    const towerSelecting = this.isTowerMode() && (this.selectedDefenseTower() !== null || this.towerSelectedSpot >= 0);
    const wavePreview = towerSelecting ? undefined : towerPreviewText;
    return {
      level: p.level,
      hp: Math.max(0, deckRun ? deckRun.hp : p.hp),
      maxHp: deckRun ? deckRun.maxHp : this.stats.maxHp,
      xp: p.xp,
      xpNext: p.xpNext,
      wave: deckRun ? deckRun.floor : this.wave,
      totalWaves: deckRun ? deckRun.plan.length : this.totalWaves(),
      theme: waveTheme(this.config, Math.max(1, this.wave)),
      remaining: this.remainingInWave(),
      waveTotal: this.waveTotal,
      ...this.buildObjective(),
      ...(wavePreview ? { wavePreview } : {}),
      gold: deckRun ? deckRun.gold : p.gold,
      kills: deckRun ? deckRun.stats.battlesWon : p.kills,
      power: calcPower(this.stats),
      time: this.displayTime(),
      skills: {
        q: Math.max(0, p.qCd),
        e: Math.max(0, p.eCd),
        dash: Math.max(0, p.dashCd),
        qMax: p.qMax || 1,
        eMax: p.eMax || 1,
        dashMax: p.dashMax || 1,
      },
      boss: b
        ? {
            name: b.name,
            title: b.title,
            hp: Math.max(0, b.hp),
            maxHp: b.maxHp,
            phase: b.phase,
            color: b.accent,
            exposeT: b.exposeT && b.exposeT > 0 ? Number(b.exposeT.toFixed(2)) : 0,
          }
        : null,
      muted: this.muted,
      seedText: this.dailyChallenge ? `每日 ${this.dailyKey} · 种子 ${this.runSeed}` : `种子 ${this.runSeed}`,
      dailyChallenge: this.dailyChallenge,
      boons: boonChips,
      slot: this.buildSlotSpinView(),
      coachTip: this.coach.remaining > 0 && this.coach.currentText ? this.coach.currentText : undefined,
      assistLevel: this.assistLevel,
      emberMarkLevel: this.emberMarkLevel,
      // 玩法专属状态条（疾风连杀 / 搜刮撤离 / 灵火生命 / 连战祝福）。
      modeMeter: this.buildModeMeter(),
      // 背包中可提升未锁定部位的升级件数量，用于 HUD 背包按钮的待升级角标。
      pendingUpgrades: this.countPendingBagUpgrades(),
      // 塔防建造模式：向左上角指挥面板提供核心生命与防御塔数量。
      towerHud:
        this.isTowerMode() && this.core
          ? {
              coreHp: Math.max(0, this.core.hp),
              coreMaxHp: this.core.maxHp,
              towers: this.defTowers.filter((tower) => tower.alive).length,
              spots: this.towerSpotList.length,
              waiting: this.towerFirstWavePending,
              gold: Math.round(this.player.gold),
              orderHint: this.towerOrderHint(),
              equipText: towerEquipmentSummary(this.equipped),
            }
          : undefined,
    };
  }

  // 计算当前波次仍未清除的敌人总数（含未出场、传送门与排队首领）。
  private remainingInWave(): number {
    let alive = 0;
    for (const enemy of this.enemies) if (enemy.alive) alive += 1;
    return this.spawnQueue.length + this.portals.length + alive + (this.boss ? 1 : 0) + (this.twinPartner ? 1 : 0) + this.bossQueue.length;
  }

  // 计算同屏允许存在的最大普通怪物数量。
  private maxAlive(): number {
    // 疾风连杀与无尽轮回允许更高的同屏敌人上限，其余玩法沿用按波次递增的默认上限。
    if (this.isKillRushActive()) return Math.max(20, Math.round(this.config.rules.killRush.enemyCap));
    if (this.isEndlessCycleActive()) return Math.max(20, Math.round(this.config.rules.endlessCycle.enemyCap));
    return Math.min(20, 12 + Math.floor(this.wave / 2));
  }

  // 开始指定波次，播放波次播报并生成出怪时间表，同时结算波次事件、旁白与祭坛遗留效果。
  private startWave(wave: number): void {
    // 任何正式开波都视为布防阶段结束，避免调试跳波或提前开波后仍残留开始按钮。
    this.towerFirstWavePending = false;
    this.wave = wave;
    this.waveActive = true;
    this.waveTime = 0;
    this.waveTotal = 0;
    this.clearDelay = 0;
    this.victoryTimer = 0;
    this.spawnQueue = buildWave(this.config, wave);
    // 双王同场按波次只触发一次遭遇，新一波开始时重置标记。
    this.twinWaveSpawned = false;
    this.twinSkipBossEntries = 0;
    const rules = this.config.rules;
    // 无尽轮回：每轮第一波开始时推进轮次、掷出轮换词缀并结算轮初回血。
    if (this.isEndlessCycleActive()) {
      const cycleMeta = endlessWaveMeta(this.config, wave);
      if (cycleMeta.index === 0) this.beginEndlessCycle(cycleMeta.cycle);
    }
    // 波次节奏规则：喘息波按 breatherBudgetMul 削减后续普通出怪（保留首领）；精英波追加 1–2 名带词缀精英。
    const pacing = activePacingRules(rules);
    if (pacing) {
      const scale = breatherSpawnScale(wave, pacing);
      if (scale < 1) {
        const bosses = this.spawnQueue.filter((entry) => Boolean(bossKindOf(entry.type)));
        const normal = this.spawnQueue.filter((entry) => !bossKindOf(entry.type));
        const keep = Math.max(1, Math.round(normal.length * scale));
        this.spawnQueue = [...normal.slice(0, keep), ...bosses].sort((a, b) => a.at - b.at);
      }
      if (isPacingEliteWave(wave, pacing) && !isPacingBossWave(wave, pacing)) {
        const elitePool: EnemyType[] = ['brute', 'assassin', 'shaman'];
        const count = wave >= 7 ? 2 : 1;
        for (let index = 0; index < count; index += 1) {
          this.spawnQueue.push({ type: elitePool[(wave + index) % elitePool.length], elite: true, at: 0.8 + index * 0.5 });
        }
        this.spawnQueue.sort((a, b) => a.at - b.at);
      }
    }
    // 精英试炼：在祭坛选择后为下一波追加两名精英敌人。
    if (this.trialNextWave) {
      const pool: EnemyType[] = ['brute', 'assassin', 'shaman'];
      this.spawnQueue.push({ type: pool[wave % pool.length], elite: true, at: 0.9 });
      this.spawnQueue.push({ type: 'archer', elite: true, at: 1.4 });
      this.spawnQueue.sort((a, b) => a.at - b.at);
      this.trialNextWave = false;
    }
    // 疾风连杀：按 densityMul 加密普通出怪（追加部分同类出怪，首领与精英不参与）。
    if (this.isKillRushActive()) {
      const density = Math.max(1, rules.killRush.densityMul);
      const normals = this.spawnQueue.filter((entry) => !bossKindOf(entry.type) && !entry.elite);
      const extraCount = Math.max(0, Math.floor(normals.length * (density - 1)));
      for (let index = 0; index < extraCount && normals.length > 0; index += 1) {
        const src = normals[Math.floor((index * normals.length) / extraCount) % normals.length];
        this.spawnQueue.push({ type: src.type, elite: false, at: src.at + 0.22 + (index % 4) * 0.12 });
      }
      this.spawnQueue.sort((a, b) => a.at - b.at);
    }
    // 诅咒试炼：按已契约诅咒追加精英（extraElites）、按比例追加普通敌人（enemyCountPct）。
    if (this.isCurseTrialActive()) {
      const totals = curseTrialSummary(this.curseTrialState, rules).totals;
      const extraElites = Math.max(0, Math.round(totals.extraElites));
      const elitePool: EnemyType[] = ['brute', 'assassin', 'shaman'];
      for (let index = 0; index < extraElites; index += 1) {
        this.spawnQueue.push({ type: elitePool[(wave + index) % elitePool.length], elite: true, at: 0.9 + index * 0.5 });
      }
      const countPct = Math.max(0, totals.enemyCountPct);
      if (countPct > 0) {
        const normals = this.spawnQueue.filter((entry) => !bossKindOf(entry.type) && !entry.elite);
        const add = Math.floor(normals.length * countPct);
        for (let index = 0; index < add && normals.length > 0; index += 1) {
          const src = normals[index % normals.length];
          this.spawnQueue.push({ type: src.type, elite: false, at: src.at + 0.3 });
        }
      }
      this.spawnQueue.sort((a, b) => a.at - b.at);
    }
    // 精英狂欢：精英之王波次追加精英之王（3 词缀 · 血量 ×3 由击杀奖励与词缀体现）。
    if (this.isEliteCarnivalActive() && eliteCarnivalKingWave(wave, rules)) {
      this.spawnQueue.push({ type: 'boss-eliteking', elite: false, at: 1.4 });
      this.spawnQueue.sort((a, b) => a.at - b.at);
      this.ui.pushFeed('精英之王降临 · 本波追加精英之王', COLORS.goldBright);
    }
    // 无尽轮回：按轮回系数与轮换词缀追加出怪（horde 数量加成）或双倍精英（elite）。
    if (this.isEndlessCycleActive()) {
      const adj = endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, rules);
      const normals = this.spawnQueue.filter((entry) => !bossKindOf(entry.type) && !entry.elite);
      if (adj.countMul > 1 && normals.length > 0) {
        const add = Math.floor(normals.length * (adj.countMul - 1));
        for (let index = 0; index < add; index += 1) {
          const src = normals[index % normals.length];
          this.spawnQueue.push({ type: src.type, elite: false, at: src.at + 0.3 });
        }
      }
      if (adj.eliteDouble) {
        const elites = this.spawnQueue.filter((entry) => entry.elite && !bossKindOf(entry.type));
        for (const src of elites) this.spawnQueue.push({ ...src, at: src.at + 0.4 });
      }
      this.spawnQueue.sort((a, b) => a.at - b.at);
    }
    this.waveTotal = this.spawnQueue.length;
    this.intermission = 0;
    // 诅咒效果只在下一波生效，波次开始时立即结算并清除。
    this.waveCurseActive = this.curseNextWave;
    this.curseNextWave = false;
    // 赌坊：本波限时增益（剑三连攻击、盾三连减伤、厄运金币）在进入新一波时清空；上一波留下的厄运标记转为本波敌伤加成。
    if (this.isGambleMode()) {
      const hadWaveAttack = this.gambleWaveAttackPct > 0;
      this.gambleWaveAttackPct = 0;
      this.gambleWaveDrPct = 0;
      this.gambleCurseWave = false;
      this.gambleCurseActive = this.gambleCurseNext;
      this.gambleCurseNext = false;
      if (this.gambleCurseActive) this.ui.pushFeed('厄运笼罩本波 · 敌人伤害 +15%', 0xff5e6c);
      if (hadWaveAttack) this.refreshStats();
    }
    const waveDef = resolveWaveDef(this.config, wave);
    let eventId: WaveEventId | null = null;
    if (waveDef.event) eventId = waveDef.event;
    else if (rules.waveEventsEnabled && wave > 1) {
      // 无尽模式轮次越深，随机波次事件与强大敌潮同时降临的概率越高；轮回词缀「余烬风暴」翻倍触发频率。
      let chance = rules.mode === 'endless' ? Math.min(0.65, 0.28 + (endlessWaveMeta(this.config, wave).cycle - 1) * 0.06) : 0.28;
      if (this.isEndlessCycleActive()) chance = Math.min(0.95, chance * endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, rules).eventRateMul);
      if (this.rng.chance(chance)) eventId = rollWaveEvent(this.rng);
    }
    this.waveEvent = eventId;
    const total = this.totalWaves();
    const theme = waveTheme(this.config, wave);
    const bossWave = isBossWave(this.config, wave);
    const nextBoss = this.nextBossWave(wave);
    let sub = bossWave
      ? wave >= total
        ? '最终决战 · 击败它，终结裂隙'
        : '强敌正在逼近'
      : nextBoss > 0
        ? `挺过此波，第 ${nextBoss} 波首领即将苏醒`
        : `共 ${total} 波 · 击败全部来敌`;
    if (rules.mode === 'defense') {
      sub = bossWave ? '首领来袭 · 守住核心并击败它' : '敌人正扑向核心 · 守住核心，清空来敌';
    } else if (rules.mode === 'bossrush') {
      sub = `首领连战 · 击败首领回复 ${Math.round(this.bossRushKillHealPct() * 100)}% 生命`;
    } else if (rules.mode === 'endless') {
      const meta = endlessWaveMeta(this.config, wave);
      sub = meta.cycle > 1
        ? `无尽轮回 · 第 ${meta.cycle} 轮 · 敌人与精英逐轮增强`
        : '无尽轮回 · 击败全部来敌并坚持更久';
    } else if (rules.mode === 'challenge') {
      sub = `限时挑战 · 剩余 ${formatCountdown(this.challengeLeft)} · 击败全部来敌`;
    }
    // 每日挑战时把当日日期与词缀并入首个播报，后续波次仍使用普通播报。
    if (wave === 1) {
      this.showOpeningAnnounce(`第 ${wave} 波 · ${theme}`, sub, COLORS.goldBright, bossWave ? 1.25 : 1.75, false);
    } else {
      this.ui.showAnnounce(`第 ${wave} 波 · ${theme}`, sub, COLORS.goldBright, bossWave ? 1.25 : 1.75, false);
    }
    this.audio.play('wave');
    // 波次事件播报：提示词条效果并闪屏强调。
    const eventDef = getWaveEvent(eventId);
    if (eventDef) {
      this.ui.pushFeed(`波次事件 · ${eventDef.name}：${eventDef.desc}`, eventDef.color);
      this.flashScreen(0.12, eventDef.color);
    }
    // 波次旁白：波次配置优先；首领波使用通用台词，普通波按波次序轮换旁白池。
    let narrator = waveDef?.narrator?.trim() ?? '';
    if (!narrator) {
      if (bossWave) narrator = BOSS_NARRATOR_LINE;
      else narrator = pickPoolNarrator(wave - 1 + (this.config.meta.id.length % 5));
    }
    if (narrator) this.ui.pushFeed(`「${narrator}」`, COLORS.muted);
    // 诅咒试炼：第 1 波（开局）起每 choiceInterval 波在进入战斗后弹出试炼祭坛。
    if (this.isCurseTrialActive() && curseTrialShouldOffer(wave, rules)) this.curseTrialOpenPending = true;
  }

  // 查找指定波次之后最近的首领波，没有则返回 0。
  private nextBossWave(from: number): number {
    const rules = this.config.rules;
    if (rules.mode === 'endless') {
      // 无尽模式按轮次循环，最多向后搜索两轮范围，避免无限循环或返回过远波次。
      const limit = from + Math.max(8, this.config.waves.length * 2);
      for (let wave = from + 1; wave <= limit; wave += 1) {
        if (isBossWave(this.config, wave)) return wave;
      }
      return 0;
    }
    for (let wave = from + 1; wave <= this.totalWaves(); wave += 1) {
      if (isBossWave(this.config, wave)) return wave;
    }
    return 0;
  }

  // 当前波次清空后进入休整，或触发最终胜利倒计时；命运之门玩法选门，其余玩法按间隔开启余烬祭坛。
  private completeWave(): void {
    const rules = this.config.rules;
    // 清波后咒痕消散，下一波重新累计。
    this.curseMarks = 0;
    // 挑战模式在最后一波清空时结算评级并进入胜利倒计时；无尽模式永不终局，继续循环下一波。
    if (rules.mode !== 'endless' && this.wave >= this.totalWaves()) {
      this.waveActive = false;
      if (rules.mode === 'challenge') {
        // 直接清空（无首领清场延迟）时以本帧为通关用时；首领清场时沿用倒计时冻结瞬间记下的用时。
        if (this.challengeClearTime <= 0) this.challengeClearTime = this.runTime;
        this.challengeCleared = true;
        this.challengeRemaining = Math.max(0, this.challengeLeft);
        // 综合评分开启时用四项加权结算评级，否则（含纯时间评分模式）沿用剩余时间评级。
        if (this.isCompositeChallengeScoreActive()) this.settleChallengeScore(true);
        else this.challengeRank = evaluateChallengeRank(this.challengeRemaining / Math.max(1, rules.challengeSeconds));
        const rankDef = getChallengeRankDef(this.challengeRank);
        // 综合评分通关可能落在 D 档（0 分）：仍算通关，展示 D 级未达标而非无评级。
        const rankKey = rankDef?.key ?? (this.challengeBreakdown ? 'D' : '—');
        this.victoryTimer = 1.6;
        this.audio.play('rare');
        this.ui.showAnnounce(
          `挑战完成 · ${rankKey} 级`,
          `${rankDef ? `${rankDef.name}评级` : this.challengeBreakdown ? '未达标评级' : '挑战通关'} · 剩余 ${formatCountdown(this.challengeRemaining)} · 用时 ${formatTime(this.challengeClearTime)}`,
          rankDef?.color ?? this.challengeBreakdown?.rankColor ?? COLORS.goldBright,
          1.8,
          true,
        );
      } else {
        this.victoryTimer = 1.25;
        this.ui.showAnnounce('终焉已尽', '裂隙的哀嚎归于沉寂', COLORS.goldBright, 1.5, true);
      }
      // 终局清场后进入胜利倒计时：清除敌方弹幕并让主角与核心在倒计时内无敌，避免残留箭矢或爆裂陷阱把已完成的胜利改写为失败。
      this.clearEnemyBullets();
      this.player.invuln = Math.max(this.player.invuln, this.victoryTimer + 0.4);
      this.invincible = true;
      return;
    }
    this.waveActive = false;
    this.intermission = 2.3;
    // 清波奖励每波只结算一次：重复进入结算（暂停/读档/重开等异常路径）不会重复发金币、回血或保底掉落。
    let heal = Math.round(this.stats.maxHp * this.config.player.waveHealPct);
    if (this.lastRewardedWave !== this.wave) {
      this.lastRewardedWave = this.wave;
      const curseTotals = this.isCurseTrialActive() ? curseTrialSummary(this.curseTrialState, rules).totals : null;
      // 余烬之心 / 噬咒者：清波额外回复最大生命；清波回血统一经 healPlayerHp 叠加枯竭契约的回复惩罚。
      const clearHealPct = Math.max(0, this.ruleBonus.healOnWaveClearPct ?? 0);
      if (clearHealPct > 0) heal += Math.round(this.stats.maxHp * clearHealPct);
      heal = this.healPlayerHp(heal);
      if (curseTotals) {
        // 诅咒试炼：饥荒诅咒每波追加恩赐（bonusBoonPerWave），天罚诅咒清波保底掉落史诗装备（epicDropOnClear）。
        const bonusBoons = Math.max(0, Math.round(curseTotals.bonusBoonPerWave));
        if (bonusBoons > 0) this.pendingLevelUps += bonusBoons;
        const epicDrops = Math.max(0, Math.round(curseTotals.epicDropOnClear));
        for (let index = 0; index < epicDrops; index += 1) {
          const item = generateLootItem(this.rng, Math.max(1, this.wave), 0, 4, undefined, this.config, this.lootGenOptions());
          this.spawnItemPickup(item, this.player.x + (index - (epicDrops - 1) / 2) * 34, this.player.y + 30);
        }
      }
      const pacingReward = activePacingRules(rules);
      if (pacingReward) {
        // 塔防模式下清波金币以 tower.clearBonus* 为准，节奏规则的清波金币不参与，避免重复发放。
        if (!this.isTowerMode()) {
          const clearGold = waveClearGold(this.wave, pacingReward);
          if (clearGold > 0) {
            this.player.gold += clearGold;
            this.addFloatText(this.player.x, this.player.y - 44, `清波金币 +${clearGold}`, 'heal');
          }
        }
        if (!this.isTowerMode()) {
          const clearHeal = waveClearHeal(this.stats.maxHp, pacingReward);
          if (clearHeal > 0) {
            // 节奏回血同样经 healPlayerHp 叠加回复惩罚，返回值用于汇总播报中的余烬回复量；
            // 塔防模式下节奏清波回血只按下方的核心回复口径叠加 clearHealPct，不再额外回复主角生命。
            heal += this.healPlayerHp(clearHeal);
          }
        }
      }
      if (this.isTowerMode()) {
        // 塔防清波赏金：base + growth × 波次，喘息波额外乘金币倍率，并叠加 clearGoldPct 恩赐。
        const tr = rules.tower;
        let towerGold = tr.clearBonusBase + tr.clearBonusGrowth * this.wave;
        if (pacingReward && isBreatherWave(this.wave, pacingReward)) towerGold *= pacingReward.breatherGoldMul;
        towerGold = Math.round(towerGold * (1 + Math.max(0, this.ruleBonus.clearGoldPct ?? 0)));
        if (towerGold > 0) {
          this.player.gold += towerGold;
          this.addFloatText(this.player.x, this.player.y - 44, `清波金币 +${towerGold}`, 'heal');
        }
        // 塔防规则允许按比例回复核心（coreHealOnClearPct 与节奏规则 clearHealPct 叠加）。
        const coreHealPct = Math.max(0, tr.coreHealOnClearPct) + (pacingReward ? Math.max(0, pacingReward.clearHealPct) : 0);
        if (coreHealPct > 0 && this.core && this.core.alive) {
          const healCore = Math.round(this.core.maxHp * coreHealPct);
          if (healCore > 0) {
            this.core.hp = Math.min(this.core.maxHp, this.core.hp + healCore);
            this.addFloatText(this.core.x, this.core.y - this.core.r - 26, `+${healCore}`, 'heal');
          }
        }
        // 塔防圣遗物：每清 3 波从模板遗物池获得下一枚圣遗物，为长局提供构筑成长。
        if (this.wave % 3 === 0) this.grantTemplateRelic();
      }
      const loot = activeLootRules(rules);
      if (loot) this.grantWaveLootGuarantee(loot, pacingReward);
    }
    let coreLine = '';
    if (rules.mode === 'defense' && !this.isTowerMode() && rules.coreRepairEnabled && this.core && this.core.alive) {
      const coreHeal = Math.round(this.core.maxHp * 0.1);
      this.core.hp = Math.min(this.core.maxHp, this.core.hp + coreHeal);
      this.addFloatText(this.core.x, this.core.y - this.core.r - 26, `+${coreHeal}`, 'heal');
      coreLine = ` · 核心回复 ${coreHeal}`;
    }
    this.ui.showAnnounce(
      `第 ${this.wave} 波清除`,
      `下一波：${waveTheme(this.config, this.wave + 1)}  ·  余烬回复 ${heal} 生命${coreLine}`,
      COLORS.teal,
      1.9,
      false,
    );
    // 波次预告：塔防/攻城详细预告优先于节奏概览预告，两者统一受攻城预告波次上限约束。
    const previewPacing = activePacingRules(rules);
    const previewWaveCapOk = !this.isSiegeMode() || this.wave + 1 <= Math.max(1, Math.round(rules.siege.waves));
    if (previewWaveCapOk) {
      const towerPreviewOn =
        this.isTowerMode() && (rules.tower.previewEnabled || (this.isSiegeMode() && rules.siege.previewEnabled));
      const nextPreview = towerPreviewOn
        ? this.towerWavePreviewText(this.wave + 1)
        : previewPacing && previewPacing.previewEnabled
          ? wavePreviewText(this.wave + 1, previewPacing)
          : '';
      if (nextPreview) this.ui.pushFeed(`下一波预告 · ${nextPreview}`, COLORS.muted);
    }
    const altarInterval = Math.max(2, Math.round(rules.altarInterval));
    const altarDue = rules.altarEnabled && this.wave % altarInterval === 0;
    // 无尽轮回：每完成一轮全部波次，开启轮回宝箱（继续下一轮或落袋结算）；关闭宝箱开关时直接进入下一轮。
    if (this.isEndlessCycleActive()) {
      const cycleMeta = endlessWaveMeta(this.config, this.wave);
      if (cycleMeta.index === cycleMeta.total - 1) {
        if (rules.endlessCycle.chestEnabled) {
          // 同波满足祭坛条件时挂起，选择继续深入并结算宝箱后补开，避免祭坛被提前 return 吞掉。
          if (altarDue) this.altarPendingAfterChest = true;
          this.openEndlessChest(cycleMeta.cycle);
          return;
        }
        this.ui.pushFeed(`第 ${cycleMeta.cycle} 轮通过 · 轮回宝箱已关闭，继续下一轮`, COLORS.teal);
      }
    }
    if (rules.mode === 'gate') {
      this.openGateChoice();
      return;
    }
    if (altarDue) {
      this.openAltar();
    }
    // 休整期提示：可提前开波时明确给出按键与奖励数额。
    const earlyQuote = this.earlyCallQuote();
    if (earlyQuote) this.ui.pushFeed(`休整期按 N 提前开波 · 奖励金币 +${earlyQuote.bonus}`, COLORS.gold);
  }

  // 计算提前开波报价：返回下一波编号与奖励金币，不满足条件时返回 null。
  // 塔防模式优先读取 tower.earlyCallBonus（未配置非零时沿用节奏规则的比例），其余玩法沿用节奏规则的开关与比例。
  private earlyCallQuote(): { nextWave: number; bonus: number } | null {
    const rules = this.config.rules;
    const pacing = activePacingRules(rules);
    const tower = this.isTowerMode() ? rules.tower : null;
    let rate = -1;
    if (tower) {
      if (tower.earlyCallBonus > 0) rate = tower.earlyCallBonus;
      else if (pacing && pacing.earlyCallEnabled) rate = pacing.earlyCallBonus;
    } else if (pacing && pacing.earlyCallEnabled) {
      rate = pacing.earlyCallBonus;
    }
    if (rate < 0) return null;
    if (this.state !== 'playing' || this.waveActive || this.intermission <= 0) return null;
    if (rules.mode !== 'endless' && this.wave >= this.totalWaves()) return null;
    const nextWave = this.wave + 1;
    let baseClearGold = pacing ? waveClearGold(nextWave, pacing) : 0;
    // 塔防模式下提前开波奖励以下一波的塔防清波金币为基数（喘息波乘金币倍率）。
    if (tower) {
      baseClearGold = tower.clearBonusBase + tower.clearBonusGrowth * nextWave;
      if (pacing && isBreatherWave(nextWave, pacing)) baseClearGold *= pacing.breatherGoldMul;
    }
    return { nextWave, bonus: Math.max(0, Math.round(baseClearGold * Math.max(0, Math.min(1, rate)))) };
  }

  /**
   * 提前开波：休整期内调用时立即开始下一波，并按下一波清波金币 × earlyCallBonus 发放奖励。
   * 仅当节奏规则（或塔防提前开波比例）开启、当前处于休整期且不是终局波之后时生效。
   */
  callNextWaveEarly(): boolean {
    const quote = this.earlyCallQuote();
    if (!quote) return false;
    this.intermission = 0;
    this.startWave(quote.nextWave);
    if (quote.bonus > 0) {
      this.player.gold += quote.bonus;
      this.addFloatText(this.player.x, this.player.y - 44, `提前开波 +${quote.bonus}`, 'heal');
      this.ui.pushFeed(`提前开波 · 奖励金币 +${quote.bonus}`, COLORS.gold);
    }
    return true;
  }

  // 掉落强化：每波清场保底判定一次（35% 出装备，否则补充金币），精英波额外固定掉落装备。
  private grantWaveLootGuarantee(loot: LootRules, pacing: PacingRules | null): void {
    const eliteWave = pacing ? isPacingEliteWave(this.wave, pacing) : false;
    const plan = waveDropPlan(loot, eliteWave);
    const px = this.player.x;
    const py = this.player.y;
    // 装备幸运恩赐（lootLuck）同样作用于清波保底掉落。
    const luckBonus = Math.max(0, this.ruleBonus.lootLuck ?? 0);
    for (let index = 0; index < plan.guaranteeRolls; index += 1) {
      if (this.rng.chance(WAVE_GUARANTEE_ITEM_CHANCE)) {
        const item = generateLootItem(this.rng, Math.max(1, this.wave), luckBonus, 0, undefined, this.config, this.lootGenOptions());
        this.spawnItemPickup(item, px + this.rng.range(-36, 36), py + this.rng.range(-28, 28));
      } else {
        const gold = Math.max(1, Math.round((loot.forgeReforgeCostBase / 3) * this.rng.range(0.6, 1)));
        this.spawnGoldPickup(px + this.rng.range(-30, 30), py + this.rng.range(-24, 24), gold);
      }
    }
    for (let index = 0; index < plan.guaranteedItems; index += 1) {
      const item = generateLootItem(this.rng, Math.max(1, this.wave), 10 + luckBonus, 1, undefined, this.config, this.lootGenOptions());
      this.spawnItemPickup(item, px + this.rng.range(-44, 44), py + this.rng.range(-32, 32));
    }
  }

  // 定向掉落偏好的套装：仅在掉落强化启用且 targetFarmEnabled 开启时生效，优先本局指定的目标套装，否则偏向当前已装备套装。
  private lootFarmPreferredSet(): ItemSetId | undefined {
    if (activeLootRules(this.config.rules)?.targetFarmEnabled !== true) return undefined;
    return this.targetSetId ?? this.preferredSetForLoot();
  }

  // 组装装备生成选项：带上当前波次（词缀档位）、传奇词缀保底计数器与偏好套装（目标 farming）。
  private lootGenOptions(): ItemGenOptions {
    const preferred = this.lootFarmPreferredSet();
    const options: ItemGenOptions = { wave: Math.max(1, this.wave), pity: this.pity };
    if (preferred) options.preferredSetId = preferred;
    return options;
  }

  // 打开余烬祭坛：从祭品池抽取三项供玩家抉择。
  private openAltar(): void {
    if (this.state !== 'playing') return;
    this.altarChoices = rollAltarEvents(this.rng, 3);
    this.choiceIndex = 0;
    this.padNavX = 0;
    this.state = 'altar';
    this.attackHeld = false;
    this.intermission = 0;
    this.audio.play('portal');
    this.ui.showChoice(
      {
        tag: '余烬祭坛',
        title: '在祭坛前做出抉择',
        subtitle: '三选其一 · 祭品效果立即生效且不可撤回',
        accent: COLORS.emberBright,
        choices: this.altarChoices.map((event) => ({
          key: event.id,
          name: event.name,
          glyph: event.glyph,
          color: event.color,
          desc: event.desc,
          flavor: event.flavor,
          tag: '祭品',
        })),
        footer: '方向键选择 · 回车确认 · 数字键直接选择',
      },
      (index) => this.chooseAltar(index),
    );
  }

  // 在祭坛或命运之门的三选一中移动焦点。
  private moveChoiceSelection(delta: number): void {
    const count = this.ui.getChoiceCount();
    if (count <= 0) return;
    this.choiceIndex = (this.choiceIndex + delta + count) % count;
    this.ui.setChoiceSelection(this.choiceIndex);
    this.audio.play('select');
  }

  // 选择一项祭坛祭品：关闭抉择界面、结算效果并记录祭坛次数与成就；若当前为通用弹窗则转交弹窗结算。
  chooseAltar(index: number): void {
    if (this.state !== 'altar') return;
    if (this.pendingChoice) {
      this.resolvePendingChoice(index);
      return;
    }
    const event = this.altarChoices[index];
    if (!event) return;
    this.ui.hideChoice();
    this.state = 'playing';
    this.attackHeld = false;
    this.intermission = 1.8;
    this.choiceIndex = index;
    this.applyAltarEvent(event);
    this.altarsTaken += 1;
    if (!this.previewMode) this.metaProgress.altarsTaken += 1;
    this.ui.pushFeed(`祭坛抉择 · ${event.name}：${event.desc}`, event.color);
    this.checkAchievements();
    this.persistMeta();
  }

  // 结算祭坛祭品效果：血祭、试炼、赌徒、诅咒、净化、熔炉、回响与血誓。
  private applyAltarEvent(event: AltarEventDef): void {
    const p = this.player;
    const healPct = (pct: number): number => {
      const amount = Math.max(1, Math.round(this.stats.maxHp * pct));
      const healed = this.healPlayerHp(amount);
      this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
      return healed;
    };
    switch (event.id) {
      case 'sacrifice': {
        const cost = Math.max(1, Math.round(p.hp * 0.18));
        p.hp = Math.max(1, p.hp - cost);
        this.addFloatText(p.x, p.y - 38, `-${cost}`, 'player');
        const [boon] = drawBoons(this.rng, this.config, this.boons, 1);
        if (boon) {
          addBoon(this.boons, boon.id);
          this.refreshStats();
          this.ui.showAnnounce(`血祭得赐 · ${boon.name}`, boon.desc, boon.color, 1.7, false);
          this.spawnRingFx(p.x, p.y, boon.color, 18, 140, 5, 0.5);
          this.audio.play('boon');
        } else {
          p.hp = Math.min(this.stats.maxHp, p.hp + cost);
          this.ui.pushFeed('恩赐已满 · 血祭代价被返还', COLORS.muted);
        }
        break;
      }
      case 'trial':
        this.trialNextWave = true;
        this.ui.showAnnounce('精英试炼', '下一波将额外出现 2 名精英敌人', event.color, 1.6, false);
        break;
      case 'gambler': {
        const base = Math.max(1, Math.round((30 + this.wave * 12) * (1 + this.stats.goldGain) * this.config.loot.goldMultiplier * this.goldMult()));
        if (this.rng.chance(0.5)) {
          p.gold += base;
          this.ui.showAnnounce('赌徒宝箱 · 赢得彩金', `金币 +${base}`, COLORS.goldBright, 1.7, false);
        } else {
          const loss = Math.min(p.gold, Math.round(base * 0.4));
          p.gold = Math.max(0, p.gold - loss);
          this.ui.showAnnounce('赌徒宝箱 · 空无一物', loss > 0 ? `金币 -${loss}` : '囊中羞涩，无金可失', COLORS.muted, 1.7, false);
        }
        this.audio.play('gold');
        break;
      }
      case 'curse':
        this.curseNextWave = true;
        this.ui.showAnnounce('诅咒契约', waveCurseDesc(), event.color, 1.7, false);
        break;
      case 'purify': {
        const amount = healPct(0.4);
        this.ui.showAnnounce('净化余烬', `余烬回复 ${amount} 生命`, COLORS.green, 1.6, false);
        this.audio.play('heal');
        break;
      }
      case 'forge': {
        const rarity: Rarity = this.rng.chance(0.45) ? 4 : 3;
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, undefined, this.lootGenOptions());
        this.acquireItem(item);
        this.audio.play('rare');
        break;
      }
      case 'echo':
        this.pendingLevelUps += 1;
        break;
      case 'bloodpact':
        this.runHpMult *= 0.9;
        this.runAttackMult *= 1.12;
        this.refreshStats();
        this.ui.showAnnounce('血誓已成', '最大生命 -10% · 攻击力 +12%（仅本局）', event.color, 1.7, false);
        this.audio.play('boon');
        break;
    }
  }

  // 打开命运之门：清场后从门池抽取若干扇门供玩家选择。
  private openGateChoice(): void {
    if (this.state !== 'playing') return;
    // 命运之门强化版（gateDraft 规则组）改走带稀有度、跳过、刷新与放逐的选门流程。
    if (this.isGateDraftActive()) {
      this.openGateDraftChoice();
      return;
    }
    const rules = this.config.rules;
    const count = clamp(Math.round(rules.gateChoices), 2, 4);
    this.gateChoices = rollGates(this.rng, count, rules.gateCurseEnabled);
    this.choiceIndex = 0;
    this.padNavX = 0;
    this.state = 'gate';
    this.attackHeld = false;
    this.intermission = 0;
    this.audio.play('portal');
    this.ui.showChoice(
      {
        tag: '命运之门',
        title: `第 ${this.wave} 波已清除 · 推开一扇命门`,
        subtitle: `共 ${this.gateChoices.length} 扇门 · 馈赠与代价仅在本局生效`,
        accent: 0xd68cff,
        choices: this.gateChoices.map((gate) => ({
          key: gate.id,
          name: gate.name,
          glyph: gate.glyph,
          color: gate.color,
          desc: gate.desc,
          flavor: gate.flavor,
          tag: '命门',
        })),
        footer: '方向键选择 · 回车确认 · 数字键直接选择',
      },
      (index) => this.chooseGate(index),
    );
  }

  // 选择一扇命运之门：关闭抉择界面并结算对应馈赠或诅咒。
  chooseGate(index: number): void {
    if (this.state !== 'gate') return;
    const gate = this.gateChoices[index];
    if (!gate) return;
    this.ui.hideChoice();
    this.state = 'playing';
    this.attackHeld = false;
    this.intermission = 1.8;
    this.choiceIndex = index;
    // 强化版命门按稀有度倍率放大本扇门的数值效果（普通 ×1 / 稀有 ×1.5 / 史诗 ×2）。
    const effectMul = this.gateDraftChoices[index]?.effectMul ?? 1;
    this.applyGateEffect(gate, effectMul);
    this.ui.pushFeed(`命运之门 · ${gate.name}：${gate.desc}`, gate.color);
    this.audio.play('boon');
  }

  // 结算命运之门效果：恩赐、金币、治疗、装备、攻击、生命或下一波的诅咒；effectMul 为强化版稀有度倍率。
  private applyGateEffect(gate: GateDef, effectMul = 1): void {
    const p = this.player;
    const mul = Math.max(0.1, effectMul);
    // 守门人：门内获得的金币按 gateGoldPct 放大。
    const gateGoldMult = 1 + Math.max(0, this.ruleBonus.gateGoldPct ?? 0);
    switch (gate.id) {
      case 'boon':
        // 恩赐门不叠加倍率，改为按倍率折算额外金币。
        this.pendingLevelUps += 1;
        if (mul > 1) {
          const extra = Math.round((mul - 1) * 40 * (1 + this.stats.goldGain) * gateGoldMult);
          p.gold += extra;
          this.addFloatText(p.x, p.y - 46, `+${extra}`, 'heal');
        }
        break;
      case 'wealth': {
        const gold = Math.max(1, Math.round((22 + this.wave * 10) * (1 + this.stats.goldGain) * this.config.loot.goldMultiplier * this.goldMult() * mul * gateGoldMult));
        p.gold += gold;
        this.ui.showAnnounce('财富之门', `金币 +${gold}`, gate.color, 1.6, false);
        this.audio.play('gold');
        break;
      }
      case 'heal': {
        const amount = Math.max(1, Math.round(this.stats.maxHp * 0.35 * mul));
        const healed = this.healPlayerHp(amount);
        this.addFloatText(p.x, p.y - 46, `+${healed}`, 'heal');
        this.audio.play('heal');
        break;
      }
      case 'armory': {
        const rarity: Rarity = this.rng.chance(0.35) ? 4 : 3;
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, undefined, this.lootGenOptions());
        this.acquireItem(item);
        this.audio.play('rare');
        break;
      }
      case 'power':
        this.runAttackMult *= 1 + 0.12 * mul;
        this.refreshStats();
        this.ui.showAnnounce('力量之门', `攻击力 +${Math.round(12 * mul)}%（仅本局）`, gate.color, 1.6, false);
        break;
      case 'vitality':
        this.runHpMult *= 1 + 0.12 * mul;
        this.refreshStats();
        this.ui.showAnnounce('生机之门', `最大生命 +${Math.round(12 * mul)}%（仅本局）`, gate.color, 1.6, false);
        break;
      case 'curse':
        this.curseNextWave = true;
        this.ui.showAnnounce('血誓之门', waveCurseDesc(), gate.color, 1.6, false);
        break;
    }
  }

  // 挑选远离玩家与首领的怪物传送门落点。
  private pickSpawnPosition(): { x: number; y: number } {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const x = this.rng.range(FIELD.left + 80, FIELD.right - 80);
      const y = this.rng.range(FIELD.top + 70, FIELD.bottom - 70);
      if (dist(x, y, this.player.x, this.player.y) < 250) continue;
      if (this.boss && dist(x, y, this.boss.x, this.boss.y) < 150) continue;
      if (this.obstacles.some((obstacle) => obstacle.alive && dist(x, y, obstacle.x, obstacle.y) < obstacle.r + 68)) continue;
      return { x, y };
    }
    return {
      x: this.rng.range(FIELD.left + 80, FIELD.right - 80),
      y: this.rng.range(FIELD.top + 70, FIELD.bottom - 70),
    };
  }

  // 在指定落点开启传送门，短暂预警后生成怪物；精英入侵词缀与猎杀令事件会让普通传送门概率升级为精英。
  private openPortal(type: EnemyType, elite: boolean): void {
    let isElite = elite;
    if (!isElite && type !== 'totem') {
      const chance = (this.hasDailyModifier('elite_invasion') ? 0.25 : 0) + (this.waveEvent === 'hunt' ? 0.25 : 0);
      if (chance > 0 && this.rng.chance(chance)) isElite = true;
    }
    const pos = this.pickSpawnPosition();
    const def = this.config.enemies[type];
    const radius = def.radius * 1.6 + (isElite ? 22 : 14);
    const color = isElite ? COLORS.gold : def.color;
    const view = new Container();
    view.position.set(pos.x, pos.y);
    const glow = makeGlowSprite(this.textures.glow, color, radius / 34, 0.4);
    const g = new Graphics();
    view.addChild(glow, g);
    drawPortal(g, radius, color, 0);
    this.decalLayer.addChild(view);
    this.portals.push({ x: pos.x, y: pos.y, type, elite: isElite, t: 0, delay: 0.62, radius, color, view, g, glow });
    this.audio.play('portal');
  }

  // 在指定位置生成怪物，并按波次、精英标记、精英词缀、每日词缀与波次事件缩放属性。
  private spawnEnemy(type: EnemyType, elite: boolean, x: number, y: number, withFx: boolean, spawnDelay = 0.3, opts: { splitChild?: boolean } = {}): Enemy {
    const def = this.config.enemies[type];
    const scaling = this.config.scaling;
    const wave = Math.max(1, this.wave);
    const hpScale = 1 + (wave - 1) * scaling.enemyHpPerWave;
    const dmgScale = 1 + (wave - 1) * scaling.enemyDamagePerWave;
    // 波次节奏规则（可选）：按波次成长倍率放大生命/伤害/移速，并应用基础生命倍率；规则组关闭时三个倍率均为 1。
    const pacing = activePacingRules(this.config.rules);
    const growth = pacing ? waveGrowth(wave, pacing) : null;
    const pacingHp = pacing ? Math.max(0.05, pacing.enemyHpBaseMul) * (growth?.hpMul ?? 1) : 1;
    const pacingDmg = growth?.dmgMul ?? 1;
    const pacingSpeed = growth?.speedMul ?? 1;
    let hpMult = elite ? scaling.eliteHpMult * (1 + Math.max(0, this.ruleBonus.eliteHpPct ?? 0)) : 1;
    let speedMult = elite ? scaling.eliteSpeedMult : 1;
    let damageMult = elite ? scaling.eliteDamageMult : 1;
    let xpMult = elite ? scaling.eliteXpMult : 1;
    // 余烬印记：敌人生命、伤害与移速随印记等级提升。
    const mark = emberMarkBonus(this.emberMarkLevel);
    hpMult *= mark.enemyHpMul;
    damageMult *= mark.enemyDamageMul;
    speedMult *= mark.enemySpeedMul;
    // 每日挑战词缀与波次事件对怪物属性的修正。
    if (this.hasDailyModifier('enemy_haste')) speedMult *= 1.15;
    if (this.hasDailyModifier('gold_rush')) hpMult *= 1.12;
    if (this.hasDailyModifier('swift_stride')) hpMult *= 1.1;
    if (this.waveEvent === 'bloodmoon') {
      speedMult *= 1.15;
      damageMult *= 1.15;
    } else if (this.waveEvent === 'swift') {
      speedMult *= 1.25;
      xpMult *= 1.2;
    }
    if (this.waveCurseActive) {
      speedMult *= 1 + WAVE_CURSE.speedPct;
      damageMult *= 1 + WAVE_CURSE.damagePct;
      hpMult *= 1 + WAVE_CURSE.hpPct;
    }
    // 赌坊·骷髅三连厄运：本波敌人伤害 +15%。
    if (this.isGambleMode() && this.gambleCurseActive) damageMult *= 1 + GAMBLE_SKULL_TRIPLE_CURSE_ENEMY_DMG_PCT;
    const rules = this.config.rules;
    // 诅咒试炼：按已契约诅咒放大敌人伤害与移速。
    const cursed = this.isCurseTrialActive() ? curseTrialSummary(this.curseTrialState, rules).totals : null;
    if (cursed) {
      damageMult *= 1 + Math.max(0, cursed.enemyDamagePct);
      speedMult *= 1 + Math.max(0, cursed.enemySpeedPct);
    }
    // 无尽轮回：按轮次成长系数与轮换词缀修正生命、伤害、移速与攻击频率。
    const endlessAdj = this.isEndlessCycleActive() ? endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, rules) : null;
    if (endlessAdj) {
      hpMult *= endlessAdj.hpMul;
      damageMult *= endlessAdj.dmgMul;
      speedMult *= endlessAdj.speedMul;
    }
    const attackSpeedMult = endlessAdj ? Math.max(0.2, endlessAdj.attackSpeedMul) : 1;
    const hp = Math.max(1, Math.round(def.hp * hpScale * hpMult * pacingHp));
    const vis = buildEnemyVisual(type, elite, this.textures, def);
    // 精英词缀：精英狂欢组启用时按类别上限算法一次抽多条；否则沿用单条词缀随机的既有逻辑。
    const extraAffix = cursed ? Math.max(0, Math.round(cursed.extraAffix)) : 0;
    let affixes: EliteAffixId[] = [];
    if (!opts.splitChild) {
      if (elite) {
        if (this.isEliteCarnivalActive()) affixes = eliteCarnivalRoll(this.rng, rules, wave, extraAffix);
        else if (rules.eliteAffixEnabled || extraAffix > 0) {
          affixes = [rollEliteAffix(this.rng)];
          for (let index = 0; index < extraAffix; index += 1) affixes.push(rollEliteAffix(this.rng));
        }
      } else if (endlessAdj && endlessIsEndgame(this.endlessState.cycle, rules)) {
        // 无尽终末回廊：普通怪物也携带一条随机词缀。
        affixes = [rollEliteAffix(this.rng)];
      }
    }
    // 塔防模式英雄退场，投石词缀会隔空误伤核心，统一替换为狂暴词缀保留威胁强度。
    if (this.isTowerMode() && affixes.includes('mortar')) {
      affixes = [...new Set(affixes.map((id) => (id === 'mortar' ? 'brutal' : id)))];
    }
    for (const id of affixes) {
      if (id === 'swift') speedMult *= 1.3;
      else if (id === 'brutal') damageMult *= 1.3;
    }
    const affix: EliteAffixId | undefined = affixes[0];
    const enemy: Enemy = {
      id: this.nextEnemyId,
      type,
      elite,
      x,
      y,
      r: def.radius,
      hp,
      maxHp: hp,
      damage: Math.round(def.damage * dmgScale * damageMult * pacingDmg),
      speed: def.speed * speedMult * this.rng.range(0.94, 1.06) * pacingSpeed,
      xp: Math.round(def.xp * xpMult * (1 + (wave - 1) * scaling.enemyXpPerWave)),
      alive: true,
      state: spawnDelay > 0 ? 'spawn' : 'chase',
      stateT: 0,
      stateDur: Math.max(0.01, spawnDelay),
      attackCd: (0.35 + this.rng.range(0, 0.55)) / attackSpeedMult,
      face: x <= this.player.x ? 1 : -1,
      knockX: 0,
      knockY: 0,
      hitFlash: 0,
      bob: this.rng.range(0, TAU),
      aimAngle: 0,
      strafeDir: this.rng.chance(0.5) ? 1 : -1,
      strafeT: this.rng.range(1.1, 2.9),
      sparkT: 0,
      fuseT: 0,
      slowT: 0,
      affix,
      affixes: affixes.length > 0 ? affixes : undefined,
      affixT: this.rng.range(2.4, 5),
      affixCastT: 0,
      frostT: this.rng.range(2.5, 5),
      frostCastT: 0,
      mortarT: this.rng.range(3.5, 6.5),
      regenHitT: 0,
      shield: 0,
      shieldMax: 0,
      shieldT: 0,
      armor: Math.max(0, def.armor ?? 0),
      exposedT: 0,
      splitChild: opts.splitChild,
      // 骰子小鬼掷骰频繁（第 1 次 1.6–2.6 秒后）、跃击者首跳与熄灯者首次惊退较早，其余怪物沿用 5.5–7.5 秒特殊技能冷却。
      specialCd: (
        type === 'chipImp'
          ? this.rng.range(1.6, 2.6)
          : type === 'leaper'
            ? this.rng.range(1.2, 2.0)
            : type === 'lampkiller'
              ? this.rng.range(0.4, 1.0)
              : this.rng.range(5.5, 7.5)
      ) / attackSpeedMult,
      castHeal: false,
      vis,
    };
    if (affixes.includes('shielded')) {
      enemy.shieldMax = Math.max(1, Math.round(hp * 0.35));
      enemy.shield = enemy.shieldMax;
    }
    // 持盾卫等自带护盾的怪物：按配置的 shieldPct 获得开局护盾（无护盾词缀时不自动回复）。
    if (typeof def.shieldPct === 'number' && def.shieldPct > 0) {
      const shieldPct = clamp(def.shieldPct, 0, 1);
      enemy.shieldMax = Math.max(enemy.shieldMax, Math.round(hp * shieldPct), 1);
      enemy.shield = Math.max(enemy.shield, enemy.shieldMax);
    }
    // 塔防模式：地面怪物落到路径起点并标记为路径怪（飞行怪保留出生点，直线飞向核心）。
    if (this.isTowerMode()) this.initLaneEnemy(enemy);
    this.nextEnemyId += 1;
    vis.view.position.set(enemy.x, enemy.y);
    vis.view.zIndex = enemy.y;
    this.entityLayer.addChild(vis.view);
    this.enemies.push(enemy);
    if (withFx) {
      this.spawnRingFx(enemy.x, enemy.y, elite ? COLORS.gold : 0xa26bff, 8, def.radius * 2.2, 4, 0.3);
      this.emitSparks(enemy.x, enemy.y, 10, elite ? COLORS.gold : 0xc39bff, 220);
    }
    // 逐条播报精英携带的词缀名称与说明。
    for (const affixId of affixes) {
      const affixDef = getEliteAffix(affixId);
      if (affixDef) this.ui.pushFeed(`精英词缀 · ${def.name}（${affixDef.name}）：${affixDef.desc}`, affixDef.color);
    }
    return enemy;
  }

  // 塔防路径怪初始化：标记 laneKind 并把位置对齐到路径起点与独立横向错位，飞行怪只做标记。
  private initLaneEnemy(enemy: Enemy): void {
    const track = this.towerTrackData;
    if (!track) return;
    enemy.laneKind = true;
    enemy.laneProgress = 0;
    enemy.laneLateral = this.rng.range(-16, 16);
    enemy.poisonStacks = 0;
    enemy.poisonT = 0;
    enemy.poisonDps = 0;
    enemy.laneFuseT = 0;
    // 不预置 laneSlowPct，让主角霜冻等非塔防来源的减速走默认 40% 强度；冰霜塔命中时再写入实际减速幅度。
    enemy.laneSlowPct = undefined;
    if (enemy.type === 'flyer') {
      // 飞行怪从路径起点上空出发，沿直线飞向核心。
      const spawn = trackPosition(track, 0);
      enemy.x = clamp(spawn.x + this.rng.range(-20, 24), FIELD.left + 30, FIELD.right - 30);
      enemy.y = clamp(spawn.y - 110 + this.rng.range(-16, 16), FIELD.top + 30, FIELD.bottom - 30);
      return;
    }
    const pos = trackPosition(track, 0, enemy.laneLateral);
    enemy.x = pos.x;
    enemy.y = pos.y;
    enemy.state = 'spawn';
    enemy.stateT = 0;
    enemy.stateDur = Math.max(0.01, enemy.stateDur);
  }

  // 生成首领：创建外观、血条数据并播放登场播报、登场台词与怒吼；`options.partner` 生成双王伙伴（写入 twinPartner，不覆盖主王）。
  private spawnBoss(kind: BossKind, options: { hpScale?: number; partner?: boolean } = {}): void {
    const def = this.config.bosses[kind];
    const hpMult = Math.max(0.2, this.config.scaling.bossHpMult);
    // 无尽模式首领生命随全局波次同步成长，并叠加轮回成长与轮回词缀（twin）的首领生命加成。
    const waveScale =
      this.config.rules.mode === 'endless'
        ? 1 + Math.max(0, this.wave - 1) * Math.max(0, this.config.scaling.enemyHpPerWave)
        : 1;
    const endlessAdj = this.isEndlessCycleActive() ? endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, this.config.rules) : null;
    const endlessMul = endlessAdj ? endlessAdj.hpMul * endlessAdj.bossHpMul : 1;
    const bossHp = Math.max(1, Math.round(def.hp * hpMult * waveScale * endlessMul * Math.max(0.05, options.hpScale ?? 1) * emberMarkBonus(this.emberMarkLevel).enemyHpMul));
    // 塔防模式下首领从路径起点入场，其余玩法沿用场地中心登场。
    const laneStart = this.isTowerMode() && this.towerTrackData ? trackPosition(this.towerTrackData, 0) : null;
    const x = laneStart ? laneStart.x : W / 2;
    const y = laneStart ? laneStart.y : 400;
    const visual = buildBossVisual(kind, this.textures, def);
    visual.view.position.set(x, y);
    visual.view.zIndex = y;
    this.entityLayer.addChild(visual.view);
    // 精英词缀：精英之王固定携带 3 条（爆裂/护盾/冰环）；诅咒试炼达到 bossAffixAtTrialLevel 后，其余首领从通用词缀池随机携带 1 条。
    // 精英狂欢规则组生效时尊重冰环/投石/再生子开关，关闭对应词缀后首领同样不再携带。
    const affixes: EliteAffixId[] = [];
    const ecAffixRules = this.config.rules.eliteCarnival;
    const carnivalAffixOn = this.isEliteCarnivalActive();
    const affixAllowedBySwitch = (id: EliteAffixId): boolean => {
      if (!carnivalAffixOn) return true;
      if (id === 'frostRing') return ecAffixRules.frostRingEnabled;
      if (id === 'mortar') return ecAffixRules.mortarEnabled;
      if (id === 'regen') return ecAffixRules.regenEnabled;
      return true;
    };
    if (kind === 'eliteking') {
      affixes.push(...kingEliteAffixes().filter(affixAllowedBySwitch));
    } else if (this.isCurseTrialActive()) {
      const trialSummary = curseTrialSummary(this.curseTrialState, this.config.rules);
      if (trialSummary.bossAffixCount > 0) {
        const pool: EliteAffixId[] = (['swift', 'shielded', 'brutal', 'volatile', 'frostRing', 'mortar', 'regen'] as EliteAffixId[]).filter(affixAllowedBySwitch);
        for (let index = 0; index < Math.min(trialSummary.bossAffixCount, pool.length); index += 1) {
          const at = this.rng.int(0, pool.length - 1);
          affixes.push(pool.splice(at, 1)[0]);
        }
      }
    }
    // 塔防模式首领同样不带投石词缀，避免落点围绕隐藏主角隔空轰击核心。
    if (this.isTowerMode() && affixes.includes('mortar')) {
      const replaced = [...new Set(affixes.map((id) => (id === 'mortar' ? 'brutal' : id)))];
      affixes.length = 0;
      affixes.push(...replaced);
    }
    const state: BossState = {
      uid: options.partner ? -3 : -2,
      kind,
      name: def.name,
      title: def.title,
      accent: def.accent,
      x,
      y,
      r: def.radius,
      hp: bossHp,
      maxHp: bossHp,
      phase: 1,
      action: 'idle',
      actT: 0,
      actDur: 0,
      cd: 1.8,
      patternIndex: 0,
      fired: false,
      fired2: false,
      fired3: false,
      face: 1,
      hitFlash: 0,
      bob: 0,
      chargeDirX: 0,
      chargeDirY: 0,
      chargeHit: false,
      trailTimer: 0,
      spiralTimer: 0,
      spiralAngle: 0,
      patternStep: 0,
      telegraph: null,
      visual,
      ...(affixes.length > 0 ? { affixes } : {}),
      ...(laneStart ? { laneProgress: 0, laneLateral: 0, atCore: false, siegeTower: -1, siegeCd: 0, coreAttackCd: 0 } : {}),
    };
    // 护盾词缀：按最大生命 20% 建立护盾池，受击 4 秒后按每秒 25% 恢复。
    if (affixes.includes('shielded')) {
      state.shieldMax = Math.max(1, Math.round(bossHp * 0.2));
      state.shield = state.shieldMax;
      state.shieldT = 0;
    }
    if (affixes.length > 0) {
      const names = affixes.map((id) => getEliteAffix(id)?.name ?? id).join(' · ');
      this.ui.pushFeed(`${options.partner ? '伙伴词缀' : '首领词缀'} · ${names}`, 0xc58bff);
    }
    if (options.partner) {
      // 双王伙伴：塔防路径模式下沿路径右侧错开并同样取路径坐标落位，避免首帧被路径同步覆盖导致两王重叠。
      let partnerX = clamp(x + (this.boss ? 220 : -220), FIELD.left + state.r + 40, FIELD.right - state.r - 40);
      let partnerY = y;
      if (this.isTowerMode() && laneStart && this.towerTrackData) {
        state.laneLateral = 46;
        const partnerPos = trackPosition(this.towerTrackData, 0, state.laneLateral);
        partnerX = partnerPos.x;
        partnerY = partnerPos.y;
      }
      state.x = partnerX;
      state.y = partnerY;
      state.cd = 1.2;
      visual.view.position.set(state.x, state.y);
      this.twinPartner = state;
      this.ui.pushFeed(`双王伙伴 · ${def.name}（${def.title}）登场`, def.accent);
      this.spawnRingFx(state.x, state.y, def.accent, 50, 240, 7, 0.6);
      this.audio.play('bossRoar');
      return;
    }
    this.boss = state;
    if (kind === 'arbiter') this.arbiterMechCd = 2.4;
    this.ui.showAnnounce(def.name, `${def.title}  ·  ${def.lore}`, def.accent, 2.6, true);
    const entrance = def.entrance?.trim();
    if (entrance) this.ui.pushFeed(`「${entrance}」`, def.accent);
    this.audio.play('bossRoar');
    this.addShake(16, 0.45);
    this.flashScreen(0.24, def.accent);
    this.spawnRingFx(x, y, def.accent, 70, 340, 9, 0.75);
    this.emitBurst(x, y, 30, def.accent, { speedMin: 120, speedMax: 420, sizeMin: 0.25, sizeMax: 0.6, lifeMin: 0.5, lifeMax: 0.9 });
  }

  // 分裂词缀与裂殖软泥死亡时，在附近生成两个缩小版子体；子体不再继续分裂。
  private spawnSplitChildren(enemy: Enemy, count = 2, scale = 0.48): void {
    if (enemy.splitChild) return;
    if (this.aliveEnemyCount() >= 44) return;
    const childType: EnemyType = enemy.type === 'totem' || enemy.type === 'flyer' ? 'crawler' : enemy.type;
    for (let index = 0; index < count; index += 1) {
      const angle = this.rng.range(0, TAU);
      const offset = this.rng.range(26, 44);
      const cx = clamp(enemy.x + Math.cos(angle) * offset, FIELD.left + 30, FIELD.right - 30);
      const cy = clamp(enemy.y + Math.sin(angle) * offset, FIELD.top + 30, FIELD.bottom - 30);
      const child = this.spawnEnemy(childType, false, cx, cy, false, 0.18, { splitChild: true });
      child.hp = Math.max(1, Math.round(enemy.maxHp * scale * 0.55));
      child.maxHp = child.hp;
      child.xp = Math.max(1, Math.round(enemy.xp * 0.35));
      child.r = Math.max(10, Math.round(enemy.r * 0.68));
      child.damage = Math.max(1, Math.round(enemy.damage * 0.6));
      child.vis.view.scale.set(0.74);
      this.spawnRingFx(cx, cy, 0xc58bff, 6, 34, 3, 0.28);
    }
  }

  // 生成首领召唤的增援怪物。
  private spawnAdd(type: EnemyType, elite: boolean, x: number, y: number): void {
    const cx = clamp(x, FIELD.left + 46, FIELD.right - 46);
    const cy = clamp(y, FIELD.top + 46, FIELD.bottom - 46);
    this.spawnEnemy(type, elite, cx, cy, true, 0.36);
  }

  // 推进首分钟引导提示：满足条件时推送顶部引导消息，并同步到 HUD 的引导文本；牌组模式在提示出现或消失时重建面板提示行。
  private updateCoach(dt: number): void {
    const deckRun = this.isDeckMode() ? this.deckRun : null;
    const wasVisible = this.coach.remaining > 0;
    const snap: CoachSnapshot = {
      time: this.runTime,
      wave: deckRun ? deckRun.floor : this.wave,
      kills: deckRun ? deckRun.stats.battlesWon : this.player.kills,
      intermission: !deckRun && !this.waveActive && !this.towerFirstWavePending,
    };
    const tip = coachTick(this.coach, dt, this.coachTips, snap);
    if (tip) this.ui.pushFeed(`引导 · ${tip.text}`, COLORS.goldBright);
    const nowVisible = this.coach.remaining > 0;
    if (this.state === 'deck' && wasVisible !== nowVisible) this.refreshDeckView();
  }

  // 处理本帧所有输入、怪物、首领、弹幕、陷阱与掉落物的推进。
  private simulate(dt: number): void {
    this.runTime += dt;
    this.player.time = this.runTime;
    this.updateCoach(dt);
    // 诅咒试炼开局/每 2 波的祭坛弹窗：进入战斗后第一帧弹出（保证状态已切到 playing）。
    if (this.curseTrialOpenPending) {
      this.curseTrialOpenPending = false;
      this.openCurseTrial();
      return;
    }
    this.updateKillRush(dt);
    this.updateMusou(dt);
    if (this.grazeCdT > 0) this.grazeCdT = Math.max(0, this.grazeCdT - dt);
    if (this.perfectDodgeCdT > 0) this.perfectDodgeCdT = Math.max(0, this.perfectDodgeCdT - dt);
    this.updateChallengeCombo(dt);
    slayerTick(this.slayerState, dt);
    // 生存时间轴：余烬强化倒计时归零后恢复原属性（全模式统一在此扣减一次）。
    if (this.survivalBuffT > 0) {
      this.survivalBuffT = Math.max(0, this.survivalBuffT - dt);
      if (this.survivalBuffT <= 0) {
        this.survivalBuffPct = 0;
        this.refreshStats();
      }
    }
    // 王血：击杀首领后的限时攻击加成倒计时归零后恢复属性。
    if (this.bossKillAttackBuffT > 0) {
      this.bossKillAttackBuffT = Math.max(0, this.bossKillAttackBuffT - dt);
      if (this.bossKillAttackBuffT <= 0) {
        this.bossKillAttackBuffPct = 0;
        this.refreshStats();
      }
    }
    const mode = this.config.rules.mode;
    if (mode === 'survival') this.updateSurvival(dt);
    else if (mode === 'bounty') this.updateBounty(dt);
    else if (mode === 'escort') this.updateEscort(dt);
    else if (mode === 'capture') this.updateCapture(dt);
    else {
      if (mode === 'challenge') this.updateChallengeTimer(dt);
      if (this.state === 'playing') this.updateWave(dt);
    }
    if (this.state !== 'playing') return;
    this.updateModeDecor(dt);
    this.updateObstacles(dt);
    this.updatePlayer(dt);
    if (this.state !== 'playing') return;
    this.updateTowers(dt);
    if (this.state !== 'playing') return;
    for (const enemy of [...this.enemies]) {
      if (enemy.alive) this.updateEnemy(enemy, dt);
    }
    this.separateEnemies();
    this.resolveObstacleCollisions();
    if (this.state !== 'playing') return;
    // 无存活首领但处于连战转场计时时仍需推进 updateBosses，否则转场计时永不归零会卡住后续首领登场。
    if (this.boss || this.twinPartner || this.bossTransitionT > 0) this.updateBosses(dt);
    if (this.state !== 'playing') return;
    // 镜影分身独立于当前持令牌首领推进：令牌轮转期间仍需按自身归属继续计时与开火。
    this.updateMirageClones(dt);
    this.updateAffixEffects(dt);
    if (this.state !== 'playing') return;
    this.updateBullets(dt);
    if (this.state !== 'playing') return;
    this.updateHazards(dt);
    if (this.state !== 'playing') return;
    this.updatePickups(dt);
    this.enemies = this.enemies.filter((enemy) => enemy.alive);
    this.checkWaveClear();
  }

  // 推进挑战模式倒计时：归零即判定超时失败，剩余 30 / 10 秒时给出预警提示。
  private updateChallengeTimer(dt: number): void {
    if (this.state !== 'playing' || this.challengeCleared || this.challengeLeft <= 0) return;
    // 终局已清空但仍在清场延迟中：冻结倒计时并记下清空瞬间，避免延迟期间被误判超时或拉低评级。
    if (this.waveActive && this.wave >= this.totalWaves() && this.remainingInWave() === 0) {
      if (this.challengeClearTime <= 0) this.challengeClearTime = this.runTime;
      return;
    }
    const before = this.challengeLeft;
    this.challengeLeft = Math.max(0, before - dt);
    if (before > 30 && this.challengeLeft <= 30) {
      this.ui.pushFeed('挑战倒计时仅剩 30 秒', 0xffb347);
      this.flashScreen(0.08, 0xffb347);
    }
    if (before > 10 && this.challengeLeft <= 10) {
      this.ui.pushFeed('挑战倒计时仅剩 10 秒！', COLORS.crimson);
      this.flashScreen(0.12, COLORS.crimson);
    }
    if (this.challengeLeft <= 0) {
      this.waveActive = false;
      this.challengeTimedOut = true;
      // 沙漏评分：超时未清场同样结算综合评分（未通关按 failRankCap 封顶并写入结算明细）。
      if (this.isCompositeChallengeScoreActive()) this.settleChallengeScore(false);
      // 同一帧内会进入结算界面，超时提示由结算页的大标题与结果行承担，避免被结算遮罩覆盖的播报调用。
      this.defeatCause = '挑战倒计时归零，未在时限内清空全部波次';
      this.endRun(false);
    }
  }

  // 推进波次倒计时、出怪队列与传送门，并处理波次切换与胜利结算。
  private updateWave(dt: number): void {
    if (!this.waveActive) {
      // 塔防布防阶段：首波由玩家点击开始或按 Enter 触发，等待期间不推进波间倒计时，也不自动开波。
      if (this.towerFirstWavePending) return;
      // 无尽模式没有终局倒计时，休整结束后继续进入下一轮循环。
      if (this.config.rules.mode !== 'endless' && this.wave >= this.totalWaves()) {
        this.victoryTimer -= dt;
        if (this.victoryTimer <= 0) this.endRun(true);
        return;
      }
      this.intermission -= dt;
      if (this.intermission <= 0) this.startWave(this.wave + 1);
      return;
    }
    this.waveTime += dt;
    if (this.clearDelay > 0) this.clearDelay = Math.max(0, this.clearDelay - dt);
    let alive = this.portals.length + (this.boss ? 1 : 0) + (this.twinPartner ? 1 : 0);
    for (const enemy of this.enemies) if (enemy.alive) alive += 1;
    const cap = this.maxAlive();
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].at <= this.waveTime) {
      const entry = this.spawnQueue[0];
      const bossKind = bossKindOf(entry.type);
      if (!bossKind && alive >= cap) break;
      this.spawnQueue.shift();
      if (bossKind) {
        // 双王同场：bossrush 遇到首领条目即触发遭遇；其余模式仅当本波定义含两位及以上首领时触发同场简版。
        // 攻城规则组启用时还需 dualBossFinaleEnabled 开关，关闭后末波双王改为按队列单独登场。
        // 攻城终局双王仅在末波且末波配置两位及以上首领时同场；其他 twinBoss 适用玩法保持任意双首领波次触发。
        const rules = this.config.rules;
        const siegeTwinAllowed = !this.isSiegeMode() || (this.wave >= this.totalWaves() && rules.siege.dualBossFinaleEnabled);
        // 非连战模式只在原始首领条目中的首位出场时触发同场，避免精英之王等追加首领在更早时刻抢占双王配对。
        const rawTwinEntries = rules.mode === 'bossrush' ? [] : this.twinRawBossEntries();
        const firstRawBoss = rawTwinEntries[0];
        const isTwinFirstRawBoss = firstRawBoss !== undefined
          && bossKindOf(firstRawBoss.type) === bossKind
          && Math.abs(Math.max(0, firstRawBoss.at) - Math.max(0, entry.at)) < 1e-6;
        const waveWillTwin = this.isTwinBossActive() && rules.mode !== 'bossrush' && rawTwinEntries.length >= 2 && siegeTwinAllowed;
        const twinPair = this.isTwinBossActive()
          && (rules.mode === 'bossrush' || (waveWillTwin && isTwinFirstRawBoss));
        if (twinPair) {
          if (!this.twinWaveSpawned) {
            this.twinWaveSpawned = true;
            // 同场双王已一次生成两位首领：立即移除队列中对应的第二位原始首领条目，
            // 避免双王提前阵亡后残余数仍多 1、清波与胜利被拖到其原定出场时间；队列中无对应条目时退回逐条跳过。
            // 非连战按原始条目类型与出场时间精确匹配第二位首领，保留同波追加的精英之王等其他首领条目；
            // 两位首领仍由两条队列条目对应生成，waveTotal 保持为该波全部条目数不变。
            let pairOverride: [BossKind, BossKind] | undefined;
            let pairedIndex = -1;
            if (rules.mode === 'bossrush') {
              pairedIndex = this.spawnQueue.findIndex((item) => bossKindOf(item.type) !== null);
            } else {
              const secondRaw = rawTwinEntries[1];
              const secondKind = secondRaw ? bossKindOf(secondRaw.type) : null;
              if (secondRaw && secondKind) {
                pairOverride = [bossKind, secondKind];
                pairedIndex = this.spawnQueue.findIndex((item) =>
                  bossKindOf(item.type) === secondKind
                  && Math.abs(Math.max(0, item.at) - Math.max(0, secondRaw.at)) < 1e-6);
              }
            }
            if (pairedIndex >= 0) {
              this.spawnQueue.splice(pairedIndex, 1);
              alive += 2;
            } else {
              this.twinSkipBossEntries = 1;
              alive += 1;
            }
            this.spawnTwinEncounter(pairOverride);
          } else if (this.twinSkipBossEntries > 0) {
            this.twinSkipBossEntries -= 1;
          } else {
            this.bossQueue.push(bossKind);
            alive += 1;
          }
        } else if (waveWillTwin && !this.twinWaveSpawned) {
          // 追加首领（如精英之王）早于原始双王首位出场时先排队，待双王遭遇生成后再由首领队列补出，
          // 避免它占据主王位置并在双王生成时被覆盖导致精灵残留。
          this.bossQueue.push(bossKind);
        } else if (this.boss) this.bossQueue.push(bossKind);
        else this.spawnBoss(bossKind);
        if (!twinPair) alive += 1;
      } else if (this.isTowerMode()) {
        // 塔防模式：沿路径起点直接出怪（不走随机传送门），由 spawnEnemy 的塔防钩子定位到路径起点。
        const startPos = this.towerTrackData ? trackPosition(this.towerTrackData, 0) : { x: FIELD.left + 40, y: 400 };
        this.spawnEnemy(entry.type as EnemyType, entry.elite, startPos.x, startPos.y, false, 0.28);
        alive += 1;
      } else {
        this.openPortal(entry.type as EnemyType, entry.elite);
        alive += 1;
      }
    }
    this.updatePortals(dt);
    // 兜底：上一任首领倒下时若处于升级/背包等界面，恢复战斗后补出排队中的下一位首领（连战转场计时中不提前补出）。
    if (!this.boss && !this.twinPartner && this.bossQueue.length > 0 && this.bossTransitionT <= 0) {
      const queued = this.bossQueue.shift();
      if (queued) this.spawnBoss(queued);
    }
  }

  // 计算进度驱动玩法（护送、占点）的难度档位总数：最多四档，与作品波次总数解耦，避免多波次作品后期怪物属性被放大到不可通关。
  private progressTierCount(): number {
    return clamp(this.totalWaves(), 1, 4);
  }

  // 按玩法进度映射当前难度档位（1 到档位总数），供怪物属性成长与界面展示共用。
  private progressTierWave(progress: number): number {
    const tiers = this.progressTierCount();
    return clamp(1 + Math.floor(clamp(progress, 0, 1) * tiers), 1, tiers);
  }

  // 护送灵火玩法：推进灵火路程、持续刷怪（目标直扑灵火）、维持浮空动画并在抵达终点时通关。
  private updateEscort(dt: number): void {
    if (this.isEscortPushActive()) {
      this.updateEscortPush(dt);
      return;
    }
    const flame = this.flame;
    if (!flame) return;
    const rules = this.config.rules;
    const total = Math.max(1, rules.escortDuration);
    this.escortElapsed = Math.min(total, this.escortElapsed + dt);
    flame.progress = clamp(this.escortElapsed / total, 0, 1);
    const pos = this.flamePathAt(flame.progress);
    flame.x = pos.x;
    flame.y = pos.y;
    this.advanceModeWave(this.progressTierWave(flame.progress));
    // 灵火视觉：浮动、呼吸与血条。
    flame.view.position.set(pos.x, pos.y);
    flame.body.y = Math.sin(this.elapsed * 3.6) * 4;
    flame.body.scale.set(1 + 0.05 * Math.sin(this.elapsed * 6.2), 1 + 0.07 * Math.sin(this.elapsed * 5.1 + 1));
    flame.glow.alpha = 0.3 + 0.12 * Math.sin(this.elapsed * 4.2);
    flame.fill.scale.x = Math.max(0.001, flame.hp / Math.max(1, flame.maxHp));
    if (flame.progress >= 1) {
      this.waveActive = false;
      this.endRun(true);
      return;
    }
    // 出怪节奏随路程温和加快（约 1.7 倍），同屏数量受限避免卡顿，也避免后期远程怪堆积把灵火瞬间打空。
    this.escortSpawnT -= dt;
    const cap = 28;
    if (this.escortSpawnT <= 0) {
      const interval = Math.max(0.45, rules.escortSpawnInterval * (1 - flame.progress * 0.2));
      this.escortSpawnT = interval;
      const batch = Math.max(1, Math.round(rules.escortSpawnBatch + flame.progress));
      for (let index = 0; index < batch && this.aliveEnemyCount() + this.portals.length < cap; index += 1) {
        this.escortSpawnTick += 1;
        const type = this.pickModeEnemy(flame.progress);
        const elite = this.rng.chance(0.05 + flame.progress * 0.14) || (flame.progress > 0.25 && this.escortSpawnTick % 14 === 0);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 占领据点玩法：推进倒计时与持续刷怪，结算每个据点的占领/争夺进度并在全部占领后通关。
  private updateCapture(dt: number): void {
    if (this.isCaptureScoreActive()) {
      this.updateCaptureScore(dt);
      return;
    }
    const rules = this.config.rules;
    const total = Math.max(1, rules.captureTimeLimit);
    this.captureElapsed += dt;
    this.captureTimeLeft = Math.max(0, total - this.captureElapsed);
    const progress = clamp(this.captureElapsed / total, 0, 1);
    this.advanceModeWave(this.progressTierWave(progress));
    if (this.captureTimeLeft <= 0) {
      this.waveActive = false;
      this.defeatCause = '据点争夺超时，未能占领全部据点';
      this.endRun(false);
      return;
    }
    const p = this.player;
    const seconds = Math.max(2, rules.captureSeconds);
    for (let index = 0; index < this.zones.length; index += 1) {
      const zone = this.zones[index];
      if (!zone.captured) {
        const playerInside = dist(p.x, p.y, zone.x, zone.y) <= zone.r;
        let enemyInside = false;
        for (const enemy of this.enemies) {
          if (enemy.alive && dist(enemy.x, enemy.y, zone.x, zone.y) <= zone.r + enemy.r * 0.4) {
            enemyInside = true;
            break;
          }
        }
        const wasContested = zone.contested;
        zone.contested = enemyInside;
        if (playerInside && !enemyInside) {
          zone.progress = Math.min(seconds, zone.progress + dt);
        } else if (!playerInside) {
          zone.progress = Math.max(0, zone.progress - dt * 0.6);
        }
        if (zone.progress >= seconds) {
          zone.captured = true;
          zone.contested = false;
          this.audio.play('boon');
          const capturedCount = this.zones.filter((item) => item.captured).length;
          this.ui.showAnnounce(`据点 ${index + 1} 已占领`, `已占领 ${capturedCount} / ${this.zones.length} 处阵眼`, 0x62d8c8, 1.5, false);
          this.spawnRingFx(zone.x, zone.y, COLORS.teal, 30, zone.r + 30, 8, 0.5);
          this.emitBurst(zone.x, zone.y, 20, COLORS.teal, { speedMin: 80, speedMax: 260, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.4, lifeMax: 0.7 });
        } else if (zone.contested && !wasContested) {
          this.ui.pushFeed(`据点 ${index + 1} 争夺中 · 先清除范围内的敌人`, COLORS.crimson);
        }
      }
      this.redrawCaptureZone(zone, index);
    }
    if (this.zones.length > 0 && this.zones.every((zone) => zone.captured)) {
      this.waveActive = false;
      this.endRun(true);
      return;
    }
    this.captureSpawnT -= dt;
    const cap = 26;
    if (this.captureSpawnT <= 0) {
      const interval = Math.max(0.55, rules.captureSpawnInterval * (1 - progress * 0.3));
      this.captureSpawnT = interval;
      const batch = Math.max(1, Math.round(2 + progress * 2));
      for (let index = 0; index < batch && this.aliveEnemyCount() + this.portals.length < cap; index += 1) {
        this.captureSpawnTick += 1;
        const type = this.pickModeEnemy(progress);
        const elite = this.rng.chance(0.04 + progress * 0.14) || (progress > 0.3 && this.captureSpawnTick % 14 === 0);
        this.openPortal(type, elite);
      }
    }
    this.updatePortals(dt);
  }

  // 按路程/占点进度从作品波次配置中抽取当前可出现的普通怪物，后期逐步解锁更多敌人类型。
  private pickModeEnemy(progress: number): EnemyType {
    const waveCount = Math.max(1, this.config.waves.length);
    // 仅按难度档位解锁前几波怪物（最多四档），避免多波次作品切换成该玩法后把后期重装怪物提前灌入。
    const unlocked = clamp(1 + Math.floor(clamp(progress, 0, 1) * this.progressTierCount()), 1, waveCount);
    const weights = new Map<EnemyType, number>();
    for (let index = 0; index < unlocked; index += 1) {
      const wave = this.config.waves[index];
      if (!wave) continue;
      const waveWeight = 0.5 + index / waveCount;
      for (const entry of wave.entries) {
        if (entry.type.startsWith('boss-')) continue;
        const type = entry.type as EnemyType;
        weights.set(type, (weights.get(type) ?? 0) + waveWeight);
      }
    }
    if (weights.size === 0) {
      weights.set('crawler', 5);
      weights.set('archer', 3);
      if (progress > 0.25) weights.set('flyer', 2.5);
      if (progress > 0.4) weights.set('splitter', 2.5);
      if (progress > 0.55) weights.set('totem', 1.4);
    }
    let total = 0;
    for (const weight of weights.values()) total += weight;
    let roll = this.rng.range(0, total);
    let fallback: EnemyType = 'crawler';
    for (const [type, weight] of weights) {
      fallback = type;
      roll -= weight;
      if (roll <= 0) return type;
    }
    return fallback;
  }

  // 推进所有传送门的开启动画并在完成后生成对应怪物。
  private updatePortals(dt: number): void {
    for (let index = this.portals.length - 1; index >= 0; index -= 1) {
      const portal = this.portals[index];
      portal.t += dt;
      const progress = clamp(portal.t / portal.delay, 0, 1);
      drawPortal(portal.g, portal.radius, portal.color, progress);
      portal.view.rotation += dt * 0.9;
      portal.glow.alpha = 0.32 + 0.24 * Math.sin(portal.t * 12);
      if (portal.t >= portal.delay) {
        this.decalLayer.removeChild(portal.view);
        portal.view.destroy({ children: true });
        this.portals.splice(index, 1);
        this.spawnEnemy(portal.type, portal.elite, portal.x, portal.y, true, 0.3);
      }
    }
  }

  // 当出怪队列、传送门、普通怪物与首领全部清空时结算波次。
  private checkWaveClear(): void {
    if (this.state !== 'playing' || !this.waveActive) return;
    // 生存、悬赏、护送与占点玩法由各自计时器/目标流程接管，不参与波次清场结算。
    const mode = this.config.rules.mode;
    if (mode === 'survival' || mode === 'bounty' || mode === 'escort' || mode === 'capture') return;
    if (this.clearDelay > 0) return;
    if (this.remainingInWave() === 0) this.completeWave();
  }

  // 根据键盘输入更新主角移动、闪避、瞄准与持续普攻；塔防模式主角退场，只做指挥与建塔。
  private updatePlayer(dt: number): void {
    const p = this.player;
    if (this.isTowerMode()) {
      p.moveVX = 0;
      p.moveVY = 0;
      this.attackHeld = false;
      if (this.heroVis.view.visible) this.heroVis.view.visible = false;
      return;
    }
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.qCd = Math.max(0, p.qCd - dt);
    p.eCd = Math.max(0, p.eCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.comboTimer = Math.max(0, p.comboTimer - dt);
    if (p.comboTimer <= 0) p.attackStep = 0;
    p.attackAnimT = Math.max(0, p.attackAnimT - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    // 首领减速（霜狱脉冲等）：playerSlowT 递减，归零时清除减速比例。
    if (this.playerSlowT > 0) {
      this.playerSlowT = Math.max(0, this.playerSlowT - dt);
      if (this.playerSlowT <= 0) this.playerSlowPct = 0;
    }

    let ix = 0;
    let iy = 0;
    const keys = this.keysDown;
    if (keys.has('KeyW') || keys.has('ArrowUp')) iy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) iy += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
    ix += this.touchMove.x;
    iy += this.touchMove.y;
    if (this.gamepad.connected) {
      ix += this.gamepad.moveX;
      iy += this.gamepad.moveY;
    }
    const inputLen = Math.hypot(ix, iy);
    if (inputLen > 1) {
      ix /= inputLen;
      iy /= inputLen;
    }
    // 搜打撤搜刮读条期间主角站定不动（按 F 取消读条或受击打断后恢复移动）。
    if (this.extractionChannel?.kind === 'loot') {
      ix = 0;
      iy = 0;
    }

    this.aimSinceSwitch += dt;
    const aimAssist = clamp(this.controlPrefs.aimAssist, 0, 1);
    if (this.gamepad.connected && this.gamepad.aimActive) {
      // 手柄右摇杆：±10° 锥内摩擦式辅助（降低转向速度），偏离 > 60° 取消辅助目标；灵敏度作用于瞄准角速度。
      const inputAngle = Math.atan2(this.gamepad.aimY, this.gamepad.aimX);
      let aimOverride: number | null = null;
      if (aimAssist > 0) {
        const target = this.pickAimTargetForPlayer(p.x, p.y, this.gamepad.aimX, this.gamepad.aimY);
        if (target) {
          const targetAngle = Math.atan2(target.y - p.y, target.x - p.x);
          const cone = gamepadAimAssist(inputAngle, targetAngle, aimAssist);
          if (cone.cancel) {
            this.aimTargetId = null;
            this.aimTargetScore = 0;
            this.aimTargetPos = null;
          } else if (cone.assisted) {
            aimOverride = targetAngle;
            p.aim = stepAimAngle(p.aim, targetAngle, dt, aimAssist, clamp(this.controlPrefs.gamepadSensitivity, 0.5, 1.5) * cone.turnMul);
          }
        }
      }
      if (aimOverride === null) p.aim = inputAngle;
    } else if (this.lastAimInput === 'gamepad') {
      // 手柄只推左摇杆（未推右摇杆）时沿移动方向瞄准，不再沿用上一次鼠标停放的位置。
      if (inputLen > 0.15) p.aim = Math.atan2(iy, ix);
    } else if (this.lastAimInput === 'touch' || (this.lastAimInput === null && this.shouldShowTouchUi())) {
      // 触控：辅助瞄准按评分（距离 × 方向加权 × 首领优先）选目标并平滑转向；aimAssist=0 时退回纯移动方向。
      const dirX = inputLen > 0.15 ? ix : Math.cos(p.aim);
      const dirY = inputLen > 0.15 ? iy : Math.sin(p.aim);
      const target = aimAssist > 0 ? this.pickAimTargetForPlayer(p.x, p.y, dirX, dirY) : null;
      if (target) p.aim = stepAimAngle(p.aim, Math.atan2(target.y - p.y, target.x - p.x), dt, aimAssist);
      else if (inputLen > 0.15) p.aim = Math.atan2(iy, ix);
    } else if (this.mouse.active) {
      p.aim = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
    } else if (inputLen > 0) {
      p.aim = Math.atan2(iy, ix);
    }

    if (p.dashTime > 0) {
      const step = this.config.player.dashSpeed * dt;
      p.dashTime = Math.max(0, p.dashTime - dt);
      p.x += p.dashDirX * step;
      p.y += p.dashDirY * step;
      p.moveVX = p.dashDirX * 600;
      p.moveVY = p.dashDirY * 600;
      this.addParticle({
        x: p.x - p.dashDirX * 18 + randomRange(-6, 6),
        y: p.y + 4 - p.dashDirY * 10 + randomRange(-4, 4),
        vx: -p.dashDirX * 70,
        vy: -24,
        life: 0.32,
        size: 0.55,
        endScale: 0.15,
        alpha: 0.42,
        color: COLORS.ember,
        drag: 2,
      });
      // 影刃流派：冲刺穿过敌人时造成伤害并留下破绽标记。
      if (this.config.rules.combatStyle === 'shadow') this.applyShadowDashDamage();
    } else {
      const slowFactor = this.playerSlowT > 0 ? 1 - this.playerSlowPct : 1;
      // 求生本能（低血移速）按当前生命动态结算，无需等待属性刷新。
      const speed = this.config.player.moveSpeed * this.stats.moveSpeed * slowFactor * this.lowHpMoveMult();
      p.x += ix * speed * dt;
      p.y += iy * speed * dt;
      p.moveVX = ix * speed;
      p.moveVY = iy * speed;
    }

    p.x += p.knockX * dt;
    p.y += p.knockY * dt;
    const decay = Math.exp(-9 * dt);
    p.knockX *= decay;
    p.knockY *= decay;
    p.x = clamp(p.x, FIELD.left + 26, FIELD.right - 26);
    p.y = clamp(p.y, FIELD.top + 26, FIELD.bottom - 26);

    const wantAttack = this.attackHeld || keys.has('KeyJ') || (this.gamepad.connected && this.gamepad.attack);
    if (wantAttack && p.dashTime <= 0 && p.attackCd <= 0) {
      this.performBasicAttack();
    } else {
      // 自动普攻玩法（生存 / 割草连杀 / 灵火旁 / 未占阵眼内）：未手动攻击时自动锁定最近目标开火，玩家专注走位与技能。
      const autoKind = autoCombatMode(this.config.rules);
      // 无双乱舞期间由独立旋斩循环接管输出，暂停自动普攻避免重复触发。
      if (autoKind && p.dashTime <= 0 && p.attackCd <= 0 && this.musouT <= 0 && this.shouldAutoCombat(autoKind)) {
        const target = this.nearestAimTarget(p.x, p.y);
        if (target) {
          const bowMode = this.config.rules.combatStyle === 'bow' && !this.hasDailyModifier('melee_only');
          // 绝境求生的永夜视野限制自动索敌距离（300），灵弓手动瞄准仍可覆盖 720；其余弓系自动索敌保持全射程。
          const range = bowMode ? (autoKind === 'survival' ? 300 : 720) : 168;
          if (dist(p.x, p.y, target.x, target.y) <= range) {
            p.aim = Math.atan2(target.y - p.y, target.x - p.x);
            this.performBasicAttack();
          }
        }
      }
    }
    this.updateHeroVisual(dt);
  }

  // 判断当前站位是否满足自动普攻条件：护送需在灵火护持圈内，占点需站在未占领的阵眼内。
  private shouldAutoCombat(kind: AutoCombatKind): boolean {
    const p = this.player;
    if (kind === 'survival' || kind === 'horde') return true;
    if (kind === 'escort') {
      if (!this.flame) return false;
      const baseRadius = this.isEscortPushActive() ? this.config.rules.escortPush.pushRadius : 190;
      const radius = baseRadius * (1 + Math.max(0, this.ruleBonus.escortPushRadiusPct ?? 0)) + 18;
      return dist(p.x, p.y, this.flame.x, this.flame.y) <= radius;
    }
    if (kind === 'capture') {
      const uncaptured = this.zones.filter((zone) => !zone.captured);
      // 全部据点占领后进入守分与首领阶段，自动射击保持开启，避免完成目标后反而失去自卫火力。
      if (uncaptured.length === 0) return true;
      return uncaptured.some((zone) => dist(p.x, p.y, zone.x, zone.y) <= zone.r + 14);
    }
    return false;
  }

  // 触控模式下自动选取距离主角最近的怪物或首领作为瞄准方向。
  private nearestAimTarget(px: number, py: number): { x: number; y: number } | null {
    let best = Infinity;
    let found: { x: number; y: number } | null = null;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const d = dist(px, py, enemy.x, enemy.y);
      if (d < best) {
        best = d;
        found = { x: enemy.x, y: enemy.y };
      }
    }
    // 双王同场：主王与伙伴都参与最近目标判定，避免灵弓普攻忽略伙伴。
    for (const b of this.activeBosses()) {
      const d = dist(px, py, b.x, b.y);
      if (d < best) {
        best = d;
        found = { x: b.x, y: b.y };
      }
    }
    return found;
  }

  // 收集当前可被自动瞄准选中的候选目标（存活普通怪与首领）。
  private aimCandidates(): AimCandidate[] {
    const list: AimCandidate[] = [];
    for (const enemy of this.enemies) {
      if (enemy.alive) list.push({ id: enemy.id, x: enemy.x, y: enemy.y, alive: true });
    }
    if (this.boss) list.push({ id: -2, x: this.boss.x, y: this.boss.y, alive: true, boss: true });
    if (this.twinPartner) list.push({ id: -3, x: this.twinPartner.x, y: this.twinPartner.y, alive: true, boss: true });
    return list;
  }

  // 以当前瞄准目标 id/评分/切换冷却为迟滞输入，选出最佳自动瞄准目标并更新内部状态；无目标时清空。
  private pickAimTargetForPlayer(px: number, py: number, dirX: number, dirY: number): AimTargetSelection | null {
    const selection = pickAimTarget(this.aimCandidates(), px, py, dirX, dirY, {
      aimAssist: this.controlPrefs.aimAssist,
      currentId: this.aimTargetId,
      currentScore: this.aimTargetScore,
      sinceSwitch: this.aimSinceSwitch,
    });
    if (!selection) {
      this.aimTargetId = null;
      this.aimTargetScore = 0;
      this.aimTargetPos = null;
      return null;
    }
    if (selection.id !== this.aimTargetId) {
      this.aimTargetId = selection.id;
      this.aimSinceSwitch = 0;
    }
    this.aimTargetScore = selection.score;
    this.aimTargetPos = { x: selection.x, y: selection.y };
    return selection;
  }

  // 根据移动、挥砍与受击状态更新主角外观动画。
  private updateHeroVisual(dt: number): void {
    const p = this.player;
    const v = this.heroVis;
    v.view.position.set(p.x, p.y);
    v.view.zIndex = p.y;
    const vel = Math.hypot(p.moveVX, p.moveVY);
    const moving = vel > 20;
    p.walkPhase += dt * (moving ? 11 : 3);
    const bob = moving ? -Math.abs(Math.sin(p.walkPhase)) * 2.6 : Math.sin(p.walkPhase) * 1.2;
    v.body.y = bob;
    v.head.y = Math.sin(p.walkPhase * 0.9) * 0.8;
    v.cape.scale.x = 1 + clamp(Math.abs(p.moveVX) / 270, 0, 1) * 0.28 + Math.sin(p.walkPhase * 0.9) * 0.05;
    v.cape.rotation = clamp(p.moveVX / 270, -1, 1) * -0.12;
    v.cape.scale.y = 1 + clamp(Math.abs(p.moveVY) / 270, 0, 1) * 0.1;

    let weaponAngle = p.aim + 0.3;
    if (p.attackAnimT > 0 && p.attackAnimDur > 0) {
      const k = clamp(1 - p.attackAnimT / p.attackAnimDur, 0, 1);
      const offset = lerp(-1.2, 1.25, easeOutCubic(k)) * p.attackSide;
      weaponAngle = p.attackAngle + offset;
    } else if (p.dashTime > 0) {
      weaponAngle = p.aim + 0.85;
    }
    v.weapon.rotation = weaponAngle;
    v.weapon.y = 2 + bob;

    v.flash.alpha = clamp(p.hurtFlash / 0.25, 0, 1) * 0.55;
    if (p.dashTime > 0) {
      v.body.alpha = 0.6;
      v.aura.alpha = 0.36;
    } else if (p.invuln > 0 && p.hurtFlash > 0) {
      v.body.alpha = 0.78 + 0.22 * Math.sin(this.elapsed * 48);
      v.aura.alpha = 0.2;
    } else {
      v.body.alpha = 1 - clamp(p.invuln / 0.45, 0, 1) * 0.18;
      v.aura.alpha = 0.16 + 0.03 * Math.sin(p.walkPhase * 0.5);
    }
  }

  // 执行一次基础攻击：三段连击递增倍率、范围与击退，并附带流派特效、落雷、远程箭矢与障碍物破坏。
  private performBasicAttack(): void {
    if (this.isTowerMode()) return;
    const p = this.player;
    if (p.hp <= 0) return;
    const style = this.config.rules.combatStyle;
    const colors = this.styleColors();
    const step = p.comboTimer > 0 ? p.attackStep % 3 : 0;
    const heavy = step === 2;
    // 千军割草：普攻改为 360° 旋风斩，命中身周全部敌人，形成被怪潮包围也能持续割草的手感。
    const hordeWhirl = autoCombatMode(this.config.rules) === 'horde';
    const range = hordeWhirl ? (heavy ? 170 : 148) : heavy ? 150 : 126;
    const halfArc = hordeWhirl ? Math.PI : heavy ? 1.32 : 1.05;
    const mult = heavy ? 1.55 : 1.0;
    const meleeOnly = this.hasDailyModifier('melee_only');
    const bowMode = style === 'bow' && !meleeOnly;
    const meleeBonus = meleeOnly ? 1.25 : 1;
    const speedScale = bowMode ? 1.08 : style === 'storm' ? 0.88 : style === 'shadow' ? 0.92 : 1;
    const interval = (this.config.player.attackInterval * speedScale) / Math.max(0.2, this.stats.attackSpeed);
    p.attackStep = (step + 1) % 3;
    p.comboTimer = this.config.player.comboWindow;
    p.attackAngle = p.aim;
    p.attackSide = step === 1 ? -1 : 1;
    p.attackCd = heavy ? interval * 1.24 : interval;
    p.attackAnimDur = bowMode ? 0.16 : heavy ? 0.27 : 0.21;
    p.attackAnimT = p.attackAnimDur;

    // 落雷计数：雷鸣五件套每第 4 次普攻、落雷词缀每第 5 次普攻各触发一次。
    this.thunderCount += 1;
    let thunderFired = false;
    if (this.setTier('storm') >= 5 && this.thunderCount % 4 === 0) {
      this.triggerThunderStrike(1.6, 80, COLORS.goldBright);
      thunderFired = true;
    }
    if (!thunderFired && this.hasAffix('thunder') && this.thunderCount % 5 === 0) {
      this.triggerThunderStrike(1.2, 0, 0xffe066);
    }

    // 灵弓流派：自动瞄准最近目标发射追击箭矢（近战禁令词缀下退化为普通近战）。
    if (bowMode) {
      let angle = p.aim;
      const target = this.nearestAimTarget(p.x, p.y);
      if (target && dist(p.x, p.y, target.x, target.y) <= 720) {
        angle = Math.atan2(target.y - p.y, target.x - p.x);
      }
      p.aim = angle;
      p.attackAngle = angle;
      const x = p.x + Math.cos(angle) * 26;
      const y = p.y - 2 + Math.sin(angle) * 26;
      const view = this.buildPlayerArrowVisual(colors.primary);
      view.position.set(x, y);
      view.rotation = angle;
      view.scale.set(heavy ? 1.32 : 1.1);
      this.bulletLayer.addChild(view);
      this.bullets.push({
        source: 'player',
        kind: 'arrow',
        x,
        y,
        vx: Math.cos(angle) * 980,
        vy: Math.sin(angle) * 980,
        r: 12,
        damage: 0,
        mult,
        skill: false,
        color: colors.primary,
        view,
        life: 1.15,
        age: 0,
        angle,
        hitIds: new Set<number>(),
        hitBoss: false,
        trailT: 0,
        rot: angle,
        stamp: 0,
      });
      this.audio.play('shoot');
      this.emitSparks(x, y, 4, colors.secondary, 200, angle, 0.7);
      return;
    }

    const frostTier = this.setTier('frost');
    let hitAny = false;
    let critAny = false;
    const hitEnemyIds = new Set<number>();
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
      const d = dist(p.x, p.y, enemy.x, enemy.y);
      if (d > range + enemy.r) continue;
      const angle = Math.atan2(enemy.y - p.y, enemy.x - p.x);
      if (!hordeWhirl && Math.abs(angleDelta(p.aim, angle)) > halfArc + 0.12) continue;
      // 影刃对破绽标记目标、霜息五件套对减速目标提供额外暴击率。
      let critBonus = 0;
      if (style === 'shadow' && enemy.exposedT > 0) critBonus += 0.3;
      if (enemy.slowT > 0 && frostTier >= 5) critBonus += 0.2;
      const roll = rollDamage(this.rng, this.stats, mult * meleeBonus, { critBonus });
      this.hitEnemy(enemy, roll, { knockback: heavy ? 340 : 150, angle: p.aim, from: 'attack' });
      hitEnemyIds.add(enemy.id);
      hitAny = true;
      if (roll.crit) critAny = true;
    }
    for (const b of this.activeBosses()) {
      const d = dist(p.x, p.y, b.x, b.y);
      if (d <= range + b.r) {
        const angle = Math.atan2(b.y - p.y, b.x - p.x);
        if (hordeWhirl || Math.abs(angleDelta(p.aim, angle)) <= halfArc + 0.12) {
          const roll = rollDamage(this.rng, this.stats, mult * meleeBonus, { boss: true });
          this.hitBoss(b, roll, { from: 'attack' });
          hitAny = true;
          if (roll.crit) critAny = true;
        }
      }
    }
    for (const obstacle of [...this.obstacles]) {
      if (!obstacle.alive) continue;
      const d = dist(p.x, p.y, obstacle.x, obstacle.y);
      if (d > range + obstacle.r) continue;
      const angle = Math.atan2(obstacle.y - p.y, obstacle.x - p.x);
      if (!hordeWhirl && Math.abs(angleDelta(p.aim, angle)) > halfArc + 0.15) continue;
      const roll = rollDamage(this.rng, this.stats, mult * meleeBonus);
      this.damageObstacle(obstacle, roll.amount);
      hitAny = true;
    }
    if (style === 'storm' && hitAny) {
      let chain: Enemy | null = null;
      let best = 260;
      for (const enemy of this.enemies) {
        if (!enemy.alive || hitEnemyIds.has(enemy.id)) continue;
        const d = dist(p.x, p.y, enemy.x, enemy.y);
        if (d < best) {
          best = d;
          chain = enemy;
        }
      }
      if (chain) {
        const roll = rollDamage(this.rng, this.stats, 0.45);
        this.spawnBeamFx(p.x, p.y - 6, chain.x, chain.y - 6, COLORS.goldBright, 4, 0.18);
        this.hitEnemy(chain, roll, { from: 'other' });
        this.emitSparks(chain.x, chain.y, 5, COLORS.teal, 200);
        this.addShake(2.5, 0.06);
      }
    }

    this.audio.play('swing');
    if (hordeWhirl) {
      // 旋风斩：两圈错位环形刀光 + 四向火星，强化割草清群反馈。
      this.spawnSlashFx(p.x, p.y, p.aim, range + 4, TAU, heavy ? colors.secondary : colors.primary, p.attackSide, heavy, true);
      this.spawnSlashFx(p.x, p.y, p.aim + Math.PI / 2, range - 8, TAU, colors.secondary, -p.attackSide, false, true);
      for (let spark = 0; spark < 4; spark += 1) {
        const ang = p.aim + (spark / 4) * TAU;
        this.emitSparks(p.x + Math.cos(ang) * range * 0.7, p.y + Math.sin(ang) * range * 0.7, 3, colors.primary, 220, ang, 0.9);
      }
    } else {
      this.spawnSlashFx(p.x, p.y, p.aim, range + 6, heavy ? 2.7 : 2.15, heavy ? colors.secondary : colors.primary, p.attackSide, heavy, false);
      const tipX = p.x + Math.cos(p.aim) * range * 0.72;
      const tipY = p.y + Math.sin(p.aim) * range * 0.72;
      this.emitSparks(tipX, tipY, heavy ? 8 : 4, heavy ? colors.secondary : colors.primary, 220, p.aim, 1.1);
    }
    if (heavy) this.addShake(4, 0.1);
    if (hitAny) {
      this.addShake(critAny ? 5 : 2.5, 0.08);
    }
  }

  // 构建灵弓流派玩家箭矢外观：细长光矢与拖尾光晕。
  private buildPlayerArrowVisual(color: number): Container {
    const view = new Container();
    const glow = makeGlowSprite(this.textures.glow, color, 1.15, 0.5);
    view.addChild(glow);
    const g = new Graphics();
    g.poly([16, 0, -6, -5, -12, 0, -6, 5]).fill(0xfff4d6);
    g.poly([16, 0, -6, -5, -6, 5]).fill(color);
    g.moveTo(-16, 0).lineTo(-8, 0).stroke({ width: 2, color, alpha: 0.55 });
    view.addChild(g);
    return view;
  }

  // 计算对指定目标出手时的额外暴击率：影刃破绽标记与霜息五件套。
  private critBonusFor(enemy: Enemy, isBasic: boolean): number {
    let bonus = 0;
    if (isBasic && this.config.rules.combatStyle === 'shadow' && enemy.exposedT > 0) bonus += 0.3;
    if (enemy.slowT > 0 && this.setTier('frost') >= 5) bonus += 0.2;
    return bonus;
  }

  // 落雷：对最近的敌人或首领造成伤害，天罚落雷还会对落点周围造成溅射。
  private triggerThunderStrike(mult: number, splashRadius: number, color: number): void {
    const p = this.player;
    let targetX = p.x + Math.cos(p.aim) * 160;
    let targetY = p.y + Math.sin(p.aim) * 160;
    let targetEnemy: Enemy | null = null;
    let targetBoss: BossState | null = null;
    let best = 540;
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const d = dist(p.x, p.y, enemy.x, enemy.y);
      if (d < best) {
        best = d;
        targetEnemy = enemy;
        targetBoss = null;
        targetX = enemy.x;
        targetY = enemy.y;
      }
    }
    for (const b of this.activeBosses()) {
      const d = dist(p.x, p.y, b.x, b.y);
      if (d < best) {
        // 选中更近的首领后同步收紧距离上限，避免双王同场时总落到循环末尾的伙伴身上。
        best = d;
        targetEnemy = null;
        targetBoss = b;
        targetX = b.x;
        targetY = b.y;
      }
    }
    this.spawnBeamFx(targetX + randomRange(-8, 8), targetY - 240, targetX, targetY, color, 5, 0.22);
    this.spawnRingFx(targetX, targetY, color, 8, splashRadius > 0 ? splashRadius : 48, 5, 0.3);
    this.emitSparks(targetX, targetY, 12, color, 300);
    this.addShake(4, 0.1);
    this.audio.play('crit');
    if (targetEnemy) {
      const roll = rollDamage(this.rng, this.stats, mult, { critBonus: this.critBonusFor(targetEnemy, true) });
      this.hitEnemy(targetEnemy, roll, { from: 'attack' });
    } else if (targetBoss) {
      const roll = rollDamage(this.rng, this.stats, mult, { boss: true });
      this.hitBoss(targetBoss, roll, { from: 'attack' });
    }
    // 天罚落雷溅射：对落点周围敌人与首领结算 50% 伤害，并排除已被主目标直击的那位首领。
    if (splashRadius > 0) {
      this.applyPlayerAreaDamage(targetX, targetY, splashRadius, mult * 0.5, {
        skill: false,
        excludeId: targetEnemy?.id,
        boss: this.activeBosses().length > 0,
        excludeBoss: targetBoss ?? undefined,
      });
    }
  }

  // 影刃影步：冲刺路径上的敌人与首领各受一次伤害，被命中的敌人附加破绽标记提升后续暴击率。
  private applyShadowDashDamage(): void {
    const p = this.player;
    const reach = 54 + p.r;
    const angle = Math.atan2(p.dashDirY, p.dashDirX);
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive || this.dashHitIds.has(enemy.id)) continue;
      if (dist(p.x, p.y, enemy.x, enemy.y) > reach + enemy.r) continue;
      this.dashHitIds.add(enemy.id);
      enemy.exposedT = 2.2;
      const roll = rollDamage(this.rng, this.stats, 1.35, { skill: true });
      this.spawnBeamFx(p.x, p.y - 4, enemy.x, enemy.y - 4, 0xc58bff, 3, 0.14);
      this.hitEnemy(enemy, roll, { knockback: 150, angle, from: 'attack' });
    }
    // 双王同场：冲刺路径上的每位首领各受一次伤害（按首领引用记录避免重复命中）。
    for (const b of this.activeBosses()) {
      if (this.dashHitBossList.includes(b)) continue;
      if (dist(p.x, p.y, b.x, b.y) > reach + b.r) continue;
      this.dashHitBossList.push(b);
      const roll = rollDamage(this.rng, this.stats, 1.35, { skill: true, boss: true });
      this.spawnBeamFx(p.x, p.y - 4, b.x, b.y - 4, 0xc58bff, 4, 0.16);
      this.hitBoss(b, roll, { from: 'attack' });
    }
  }

  // 炎途词缀：沿冲刺方向布置 5 段烈焰轨迹，持续灼烧经过的敌人。
  private spawnDashFireTrails(sx: number, sy: number, dx: number, dy: number): void {
    const dashLen = this.config.player.dashSpeed * this.config.player.dashDuration;
    const color = 0xffb35c;
    for (let index = 1; index <= 5; index += 1) {
      const k = index / 5;
      const x = clamp(sx + dx * dashLen * k, FIELD.left + 30, FIELD.right - 30);
      const y = clamp(sy + dy * dashLen * k, FIELD.top + 30, FIELD.bottom - 30);
      const view = new Container();
      view.position.set(x, y);
      const g = new Graphics();
      g.circle(0, 0, 34).fill({ color, alpha: 0.18 });
      g.circle(0, 0, 34).stroke({ width: 1.6, color, alpha: 0.45 });
      g.circle(0, 0, 16).fill({ color: 0xffe0a0, alpha: 0.22 });
      view.addChild(g);
      this.decalLayer.addChild(view);
      this.fireTrails.push({ x, y, r: 34, life: 2.4, maxLife: 2.4, tickT: 0.1, view, g });
    }
  }

  // 推进词缀与套装留下的持续效果：烈焰轨迹灼烧与裂空回响余波；精英狂欢词缀（再生/冰环/迫击）的周期行为。
  private updateAffixEffects(dt: number): void {
    {
      const ec = this.config.rules.eliteCarnival;
      // 非精英狂欢模式（旧版精英词缀 / 诅咒试炼等）同样会抽到再生、冰环、迫击，周期效果无条件推进；
      // 仅在精英狂欢规则组实际生效时尊重其子开关（关闭对应词缀则不再生效）。
      const carnivalActive = this.isEliteCarnivalActive();
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive) continue;
        const list = enemy.affixes;
        if (!list || list.length === 0) continue;
        // 再生词缀：未被命中的中断窗口内持续回复最大生命百分比。
        if (enemy.regenHitT !== undefined && enemy.regenHitT > 0) enemy.regenHitT = Math.max(0, enemy.regenHitT - dt);
        if (list.includes('regen') && (!carnivalActive || ec.regenEnabled) && (enemy.regenHitT ?? 0) <= 0 && enemy.hp < enemy.maxHp) {
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.maxHp * Math.max(0, ec.regenPctPerSec) * dt);
        }
        // 冰环词缀：冷却结束进入预警，预警结束时若主角仍在半径内则施加减速。
        if (list.includes('frostRing') && (!carnivalActive || ec.frostRingEnabled)) {
          const radius = Math.max(24, ec.frostRingRadius);
          const prevCast = enemy.frostCastT ?? 0;
          if (prevCast > 0) {
            const nextCast = Math.max(0, prevCast - dt);
            enemy.frostCastT = nextCast;
            if (nextCast <= 0) {
              this.spawnRingFx(enemy.x, enemy.y, 0x9fe8ff, radius * 0.4, radius * 1.12, 7, 0.32);
              if (dist(this.player.x, this.player.y, enemy.x, enemy.y) <= radius + 16) {
                this.applyPlayerSlow(0.85, Math.max(0.2, ec.frostRingFreeze));
                this.addFloatText(this.player.x, this.player.y - 50, '冰环减速', 'info');
              }
            }
          } else {
            enemy.frostT = Math.max(0, (enemy.frostT ?? 0) - dt);
            if (enemy.frostT <= 0) {
              const warn = Math.max(0.05, ec.frostRingWarn);
              enemy.frostCastT = warn;
              // 冷却在预警期间暂停递减，只设冷却本身，使两次预警起点间隔等于 cooldown + warn。
              enemy.frostT = Math.max(1, ec.frostRingCooldown);
              this.spawnRingFx(enemy.x, enemy.y, COLORS.ice, 12, radius, 5, warn);
            }
          }
        }
        // 迫击词缀：冷却结束后在主角周围落点召唤延迟爆炸的迫击圈。
        if (list.includes('mortar') && (!carnivalActive || ec.mortarEnabled)) {
          enemy.mortarT = Math.max(0, (enemy.mortarT ?? 0) - dt);
          if (enemy.mortarT <= 0) {
            enemy.mortarT = Math.max(0.5, ec.mortarCooldown);
            const count = clamp(Math.round(ec.mortarCount), 1, 8);
            const radius = Math.max(24, ec.mortarRadius);
            const dmg = Math.max(1, Math.round(enemy.damage * Math.max(0.1, ec.mortarDamageMul)));
            const base = this.rng.range(0, TAU);
            for (let index = 0; index < count; index += 1) {
              const ang = base + (index / count) * TAU + this.rng.range(-0.25, 0.25);
              const off = count === 1 ? 0 : this.rng.range(radius * 0.5, radius * 1.6);
              this.addHazard({
                mode: 'explode',
                sub: 'meteor',
                x: clamp(this.player.x + Math.cos(ang) * off, FIELD.left + 30, FIELD.right - 30),
                y: clamp(this.player.y + Math.sin(ang) * off, FIELD.top + 30, FIELD.bottom - 30),
                r: radius,
                delay: Math.max(0.2, ec.mortarWarn),
                damage: dmg,
                color: 0xff8a5c,
                sourceId: enemy.id,
              });
            }
          }
        }
      }
    }
    for (let index = this.fireTrails.length - 1; index >= 0; index -= 1) {
      const trail = this.fireTrails[index];
      trail.life -= dt;
      trail.tickT -= dt;
      if (trail.tickT <= 0) {
        trail.tickT = 0.4;
        const amount = Math.max(1, Math.round(this.stats.attack * 0.5));
        for (const enemy of [...this.enemies]) {
          if (!enemy.alive) continue;
          if (dist(trail.x, trail.y, enemy.x, enemy.y) > trail.r + enemy.r) continue;
          this.hitEnemy(enemy, { amount, crit: false }, { from: 'other' });
        }
        for (const b of this.activeBosses()) {
          if (dist(trail.x, trail.y, b.x, b.y) <= trail.r + b.r) this.hitBoss(b, { amount, crit: false }, { from: 'other' });
        }
      }
      const fade = clamp(trail.life / trail.maxLife, 0, 1);
      trail.g.alpha = 0.35 + 0.65 * fade;
      trail.g.rotation += dt * 0.8;
      if (trail.life <= 0) {
        if (trail.view.parent) trail.view.parent.removeChild(trail.view);
        trail.view.destroy({ children: true });
        this.fireTrails.splice(index, 1);
      }
    }
    for (let index = this.pendingPulses.length - 1; index >= 0; index -= 1) {
      const pulse = this.pendingPulses[index];
      pulse.t -= dt;
      if (pulse.t > 0) continue;
      this.pendingPulses.splice(index, 1);
      this.spawnRingFx(pulse.x, pulse.y, pulse.color, 24, pulse.radius + 16, 8, 0.4);
      this.spawnSlashFx(pulse.x, pulse.y, this.player.aim, pulse.radius, TAU, pulse.color, 1, false, true);
      this.addShake(5, 0.12);
      this.audio.play('skillQ');
      this.applyPlayerAreaDamage(pulse.x, pulse.y, pulse.radius, pulse.mult, { skill: true });
      if (this.state !== 'playing') return;
    }
  }

  // 对指定圆形范围内的敌人与首领结算玩家范围伤害，可排除造成伤害的来源。
  private applyPlayerAreaDamage(
    x: number,
    y: number,
    radius: number,
    mult: number,
    options: { skill?: boolean; boss?: boolean; excludeId?: number; excludeBoss?: BossState } = {},
  ): number {
    let hits = 0;
    const skill = options.skill ?? true;
    // 双王猎手：范围技能伤害按 aoeDamagePct 放大。
    const aoeMult = 1 + Math.max(0, this.ruleBonus.aoeDamagePct ?? 0);
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive || enemy.id === options.excludeId) continue;
      if (dist(x, y, enemy.x, enemy.y) > radius + enemy.r) continue;
      const roll = rollDamage(this.rng, this.stats, mult * aoeMult, { skill });
      if (skill) this.applySkillSlow(enemy);
      this.hitEnemy(enemy, roll, { from: 'other' });
      hits += 1;
    }
    if (options.boss !== false) {
      for (const b of this.activeBosses()) {
        // 已作为主目标被直击的首领不再吃溅射，但双王中的另一位仍正常结算。
        if (b === options.excludeBoss) continue;
        if (dist(x, y, b.x, b.y) > radius + b.r) continue;
        const roll = rollDamage(this.rng, this.stats, mult * aoeMult, { skill, boss: true });
        this.hitBoss(b, roll, { from: 'other' });
        hits += 1;
      }
    }
    return hits;
  }

  // 击杀爆炸：烬爆词缀与烬火两/三/五件套的爆炸范围、伤害倍率与连锁层数。
  private triggerKillExplosion(source: Enemy): void {
    const emberTier = this.setTier('ember');
    const hasKillExplode = this.hasAffix('kill_explode');
    if (emberTier < 2 && !hasKillExplode) return;
    const maxDepth = emberTier >= 5 ? 3 : 1;
    if (this.explosionDepth >= maxDepth) return;
    let radius = 0;
    let mult = 0;
    const color = 0xff9b4a;
    if (emberTier >= 2) {
      radius = emberTier >= 3 ? 150 : 100;
      mult = emberTier >= 3 ? 0.85 : 0.55;
      if (emberTier >= 5) radius *= 1.2;
    } else {
      radius = 110;
      mult = 0.4;
    }
    this.explosionDepth += 1;
    try {
      this.applyPlayerAreaDamage(source.x, source.y, radius, mult, { skill: true, excludeId: source.id });
      this.spawnRingFx(source.x, source.y, color, 14, radius, 7, 0.34);
      this.emitBurst(source.x, source.y, 14, color, { speedMin: 80, speedMax: 300, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.3, lifeMax: 0.55 });
      this.audio.play('explode');
      this.addShake(3, 0.08);
    } finally {
      this.explosionDepth -= 1;
    }
  }

  // 读取当前塔防玩法对应的指挥官 Q/E 号令定义。
  private towerOrders() {
    return towerOrderDefs(this.isSiegeMode());
  }

  // 生成塔防指挥面板的号令冷却提示：显示 Q/E 名称、就绪或剩余秒数，以及生效中的战鼓/加固计时。
  private towerOrderHint(): string {
    const orders = this.towerOrders();
    const fmt = (kind: 'q' | 'e'): string => {
      const def = orders[kind];
      const left = kind === 'q' ? this.towerOrderQCd : this.towerOrderECd;
      return left > 0 ? `${def.name} ${Math.ceil(left)}s` : `${def.name} 就绪`;
    };
    const buff = this.isSiegeMode()
      ? this.towerOrderHasteT > 0
        ? ` · 战鼓 ${Math.ceil(this.towerOrderHasteT)}s`
        : this.towerOrderGuardT > 0
          ? ` · 加固 ${Math.ceil(this.towerOrderGuardT)}s`
          : ''
      : '';
    return `Q ${fmt('q')} · E ${fmt('e')}${buff}`;
  }

  // 选出场上最适合号令作用的敌群中心：统计每个存活目标周围 120 像素内目标数，取最密集的一处。
  private towerOrderTargetPoint(): { x: number; y: number } | null {
    const points: Array<{ x: number; y: number }> = [];
    for (const enemy of this.enemies) if (enemy.alive) points.push({ x: enemy.x, y: enemy.y });
    for (const b of this.activeBosses()) if (b.hp > 0) points.push({ x: b.x, y: b.y });
    if (points.length === 0) return null;
    let best = points[0];
    let bestScore = -1;
    for (const p of points) {
      let score = 0;
      for (const q of points) if (dist(p.x, p.y, q.x, q.y) <= 120) score += 1;
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    return { x: best.x, y: best.y };
  }

  // 释放塔防指挥官号令（Q/E）：核心守卫使用落雷令与禁行符控场，攻城塔防使用战鼓令与加固令增援。
  private castTowerOrder(kind: 'q' | 'e'): void {
    if (this.state !== 'playing' || !this.isTowerMode()) return;
    const orders = this.towerOrders();
    const def = orders[kind];
    const cdKey = kind === 'q' ? 'towerOrderQCd' : 'towerOrderECd';
    if (this[cdKey] > 0) {
      this.ui.pushFeed(`${def.name}冷却中（${Math.ceil(this[cdKey])} 秒）`, COLORS.muted);
      return;
    }
    if (this.isSiegeMode()) {
      this[cdKey] = def.cooldown;
      if (kind === 'q') {
        this.towerOrderHasteT = TOWER_ORDER_HASTE_SECONDS;
        this.ui.showAnnounce(def.name, `全体防御塔攻速 +${Math.round((TOWER_ORDER_HASTE_MULT - 1) * 100)}% · 持续 ${TOWER_ORDER_HASTE_SECONDS} 秒`, COLORS.goldBright, 1.4, false);
        this.ui.pushFeed(`${def.name} · 战鼓齐鸣，防御塔全面提速`, COLORS.goldBright);
        for (const tower of this.defTowers) if (tower.alive) this.spawnRingFx(tower.x, tower.y, COLORS.goldBright, 8, 60, 4, 0.32);
        this.audio.play('skillQ');
        this.flashScreen(0.06, COLORS.goldBright);
      } else {
        this.towerOrderGuardT = TOWER_ORDER_GUARD_SECONDS;
        const core = this.core;
        let healed = 0;
        if (core && core.alive) {
          healed = Math.round(core.maxHp * TOWER_ORDER_CORE_HEAL_PCT);
          core.hp = Math.min(core.maxHp, core.hp + healed);
          this.spawnRingFx(core.x, core.y, COLORS.teal, 18, 130, 7, 0.5);
          this.addFloatText(core.x, core.y - core.r - 20, `+${healed}`, 'heal');
        }
        this.ui.showAnnounce(def.name, `核心回复 ${healed} · 减伤 ${Math.round((1 - TOWER_ORDER_GUARD_MULT) * 100)}% 持续 ${TOWER_ORDER_GUARD_SECONDS} 秒`, COLORS.teal, 1.4, false);
        this.ui.pushFeed(`${def.name} · 城墙加固，核心稳固`, COLORS.teal);
        this.audio.play('heal');
      }
      return;
    }
    const target = this.towerOrderTargetPoint();
    if (!target) {
      this.ui.pushFeed(`${def.name} · 场上暂无目标`, COLORS.muted);
      return;
    }
    this[cdKey] = def.cooldown;
    if (kind === 'q') {
      const radius = TOWER_ORDER_THUNDER_RADIUS;
      const power = 1 + Math.max(0, this.stats.towerPower) + Math.max(0, this.ruleBonus.towerDamagePct ?? 0) + this.towerEquipPowerPct();
      const damage = towerOrderDamage(this.wave, power);
      let hits = 0;
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive || dist(enemy.x, enemy.y, target.x, target.y) > radius + enemy.r) continue;
        enemy.slowT = Math.max(enemy.slowT, 1.2);
        if (enemy.laneKind) enemy.laneSlowPct = Math.max(enemy.laneSlowPct ?? 0, 0.4);
        this.damageLaneEnemy(enemy, damage);
        hits += 1;
      }
      for (const b of this.activeBosses()) {
        if (b.hp > 0 && dist(b.x, b.y, target.x, target.y) <= radius + b.r) {
          this.damageBossByTower(b, damage);
          hits += 1;
        }
      }
      for (let i = 0; i < 3; i += 1) {
        const ox = target.x + this.rng.range(-54, 54);
        const oy = target.y + this.rng.range(-54, 54);
        this.spawnBeamFx(ox, oy - 240, ox, oy, COLORS.goldBright, 6, 0.24);
      }
      this.spawnRingFx(target.x, target.y, COLORS.goldBright, 16, radius, 8, 0.42);
      this.emitSparks(target.x, target.y, 22, COLORS.goldBright, 340);
      this.addShake(9, 0.2);
      this.audio.play('skillQ');
      this.ui.showAnnounce(def.name, `落雷轰击 · ${hits} 个目标受到 ${damage} 点伤害`, COLORS.goldBright, 1.2, false);
      this.ui.pushFeed(`${def.name} · 命中 ${hits} 个目标，减速 1.2 秒`, COLORS.goldBright);
    } else {
      const radius = TOWER_ORDER_BLOCK_RADIUS;
      let hits = 0;
      for (const enemy of this.enemies) {
        if (!enemy.alive || dist(enemy.x, enemy.y, target.x, target.y) > radius + enemy.r) continue;
        enemy.slowT = Math.max(enemy.slowT, TOWER_ORDER_BLOCK_SECONDS);
        if (enemy.laneKind) enemy.laneSlowPct = Math.max(enemy.laneSlowPct ?? 0, TOWER_ORDER_BLOCK_PCT);
        this.addFloatText(enemy.x, enemy.y - enemy.r - 16, '禁行', 'info');
        hits += 1;
      }
      this.spawnRingFx(target.x, target.y, 0xb48cff, 24, radius, 9, 0.55);
      this.spawnRingFx(target.x, target.y, COLORS.teal, 14, radius * 0.6, 6, 0.7);
      this.flashScreen(0.06, 0xb48cff);
      this.audio.play('skillE');
      this.ui.showAnnounce(def.name, `禁行符展开 · ${hits} 个目标减速 ${Math.round(TOWER_ORDER_BLOCK_PCT * 100)}% 持续 ${TOWER_ORDER_BLOCK_SECONDS} 秒`, 0xb48cff, 1.2, false);
      this.ui.pushFeed(`${def.name} · 敌群减速 ${TOWER_ORDER_BLOCK_SECONDS} 秒`, 0xb48cff);
    }
  }

  // 释放 Q 技能裂空斩：以自身为中心的环形范围伤害并强力击退，可击碎附近障碍物；塔防模式禁用主角技能。
  castQ(): void {
    if (this.isTowerMode()) {
      this.castTowerOrder('q');
      return;
    }
    // 千军割草：无双槽满时 Q 改为释放无双乱舞，爆发期间不再消耗普通技能冷却。
    if (this.state === 'playing' && this.isKillRushActive() && this.player.hp > 0) {
      if (this.musouT > 0) return;
      if (this.isMusouReady()) {
        this.startMusou();
        return;
      }
    }
    const p = this.player;
    if (this.state !== 'playing' || p.qCd > 0 || p.hp <= 0) return;
    const colors = this.styleColors();
    p.qCd = p.qMax = cooldownOf(this.config.player.qCooldown, this.stats.cooldown);
    p.attackAngle = p.aim;
    const radius = this.config.player.qRadius;
    // 双王猎手：范围技能伤害按 aoeDamagePct 放大。
    const mult = this.config.player.qMult * (1 + Math.max(0, this.ruleBonus.aoeDamagePct ?? 0));
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
      if (dist(p.x, p.y, enemy.x, enemy.y) <= radius + enemy.r) {
        const roll = rollDamage(this.rng, this.stats, mult, { skill: true, critBonus: this.critBonusFor(enemy, false) });
        this.hitEnemy(enemy, roll, { knockback: 560, from: 'skill' });
      }
    }
    for (const b of this.activeBosses()) {
      if (dist(p.x, p.y, b.x, b.y) <= radius + b.r) {
        const roll = rollDamage(this.rng, this.stats, mult, { skill: true, boss: true });
        this.hitBoss(b, roll, { from: 'skill' });
      }
    }
    for (const obstacle of [...this.obstacles]) {
      if (!obstacle.alive) continue;
      if (dist(p.x, p.y, obstacle.x, obstacle.y) <= radius + obstacle.r) {
        const roll = rollDamage(this.rng, this.stats, mult, { skill: true });
        this.damageObstacle(obstacle, roll.amount);
      }
    }
    // 裂空回响词缀：0.35 秒后在原地追加一次 60% 伤害的余波。
    if (this.hasAffix('rift_slash')) {
      this.pendingPulses.push({ t: 0.35, x: p.x, y: p.y, radius, mult: mult * 0.6, color: colors.primary });
    }
    this.audio.play('skillQ');
    this.addShake(10, 0.22);
    this.spawnRingFx(p.x, p.y, colors.secondary, 30, radius + 24, 10, 0.44);
    this.spawnRingFx(p.x, p.y, colors.primary, 20, radius - 16, 5, 0.52);
    this.spawnSlashFx(p.x, p.y, p.aim, radius, TAU, colors.secondary, 1, true, true);
    this.spawnSlashFx(p.x, p.y, p.aim + Math.PI / 2, radius - 18, TAU, colors.primary, -1, false, true);
    this.emitSparks(p.x, p.y, 20, colors.secondary, 440);
  }

  // 当前是否处于触控或手柄右摇杆瞄准：仅这两种输入源启用自动瞄准与技能弹道偏折，键鼠瞄准不受「辅助瞄准」影响。
  private isAssistedAimInput(): boolean {
    if (this.gamepad.connected && this.gamepad.aimActive) return true;
    if (this.lastAimInput === 'touch') return true;
    if (this.lastAimInput === null) return this.shouldShowTouchUi();
    return false;
  }

  // 释放 E 技能焚天斩：发射可穿透敌人的巨型剑气；雷刃流派散射为三道剑气，其余流派按配色着色；塔防模式禁用。
  castE(): void {
    if (this.isTowerMode()) {
      this.castTowerOrder('e');
      return;
    }
    const p = this.player;
    if (this.state !== 'playing' || p.eCd > 0 || p.hp <= 0) return;
    const style = this.config.rules.combatStyle;
    const colors = this.styleColors();
    p.eCd = p.eMax = cooldownOf(this.config.player.eCooldown, this.stats.cooldown);
    // 弹道偏折：仅触控或手柄右摇杆瞄准且开启辅助瞄准时生效，把剑气方向朝前方锥内目标偏折最多 4° × aimAssist（不改变伤害与射程）。
    const eAssist = this.isAssistedAimInput() ? clamp(this.controlPrefs.aimAssist, 0, 1) : 0;
    let baseAim = p.aim;
    if (eAssist > 0) {
      const eTarget = this.pickAimTargetForPlayer(p.x, p.y, Math.cos(p.aim), Math.sin(p.aim));
      if (eTarget) {
        const targetAngle = Math.atan2(eTarget.y - p.y, eTarget.x - p.x);
        // 仅对瞄准方向前方 ±60° 锥内的目标偏折，避免身后目标把剑气拉偏。
        if (Math.abs(angleDelta(p.aim, targetAngle)) <= Math.PI / 3) baseAim = deflectAngle(p.aim, targetAngle, eAssist);
      }
    }
    const angles = style === 'storm' ? [baseAim - 0.24, baseAim, baseAim + 0.24] : [baseAim];
    const mult = style === 'storm' ? this.config.player.eMult * 0.62 : this.config.player.eMult;
    const color = style === 'frost' ? COLORS.ice : style === 'storm' ? COLORS.goldBright : style === 'shadow' ? 0xc58bff : style === 'bow' ? 0x9be37a : COLORS.ember;
    for (const angle of angles) {
      const x = p.x + Math.cos(angle) * 34;
      const y = p.y + Math.sin(angle) * 34;
      const view = this.buildWaveBulletVisual(color);
      view.position.set(x, y);
      view.rotation = angle;
      this.bulletLayer.addChild(view);
      this.bullets.push({
        source: 'player',
        kind: 'wave',
        x,
        y,
        vx: Math.cos(angle) * this.config.player.eSpeed,
        vy: Math.sin(angle) * this.config.player.eSpeed,
        r: 56,
        damage: 0,
        mult,
        skill: true,
        color,
        view,
        life: 1.08,
        age: 0,
        angle,
        hitIds: new Set<number>(),
        hitBoss: false,
        trailT: 0,
        rot: angle,
        stamp: 0,
      });
    }
    this.audio.play('skillE');
    this.addShake(6, 0.18);
    this.vibrateGamepad(0.25, 80);
    const tipX = p.x + Math.cos(p.aim) * 34;
    const tipY = p.y + Math.sin(p.aim) * 34;
    this.emitSparks(tipX, tipY, 16, colors.primary, 320, p.aim, style === 'storm' ? 1.15 : 0.9);
    this.spawnRingFx(tipX, tipY, color, 10, 64, 5, 0.25);
  }

  // 释放 Space 技能影步：沿移动或瞄准方向瞬移突进并获得短暂无敌；塔防模式禁用主角冲刺。
  castDash(): void {
    if (this.isTowerMode()) return;
    const p = this.player;
    if (this.state !== 'playing' || p.dashCd > 0 || p.hp <= 0) return;
    // 破晓闪避：永夜求生擦弹满槽时下一次闪避升级为清弹凝时闪避。
    const dawn = this.isDawnDashReady();
    let dx = 0;
    let dy = 0;
    const keys = this.keysDown;
    if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) dy += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) dx += 1;
    dx += this.touchMove.x;
    dy += this.touchMove.y;
    if (this.gamepad.connected) {
      dx += this.gamepad.moveX;
      dy += this.gamepad.moveY;
    }
    if (Math.hypot(dx, dy) < 0.2) {
      dx = Math.cos(p.aim);
      dy = Math.sin(p.aim);
    }
    const len = Math.hypot(dx, dy) || 1;
    p.dashDirX = dx / len;
    p.dashDirY = dy / len;
    p.dashCd = p.dashMax = cooldownOf(this.config.player.dashCooldown, this.stats.cooldown);
    // 破晓闪避：闪避距离 +20%，无敌延长至抵达后约 0.3 秒，并在起手时触发凝时与净化敌弹。
    p.dashTime = this.config.player.dashDuration * (dawn ? 1.2 : 1);
    p.invuln = Math.max(p.invuln, dawn ? 0.55 : 0.3);
    if (dawn) this.triggerDawnDash();
    // 影刃冲刺记录本次命中集合；炎途词缀在路径上留下烈焰轨迹。
    this.dashHitIds.clear();
    this.dashHitBossList = [];
    if (this.hasAffix('dash_flame')) this.spawnDashFireTrails(p.x, p.y, p.dashDirX, p.dashDirY);
    this.audio.play('dash');
    this.vibrateGamepad(0.35, 70);
    const back = Math.atan2(-p.dashDirY, -p.dashDirX);
    this.emitSparks(p.x, p.y, 12, COLORS.ice, 240, back, 0.9);
  }

  // 判断破晓闪避是否就绪（永夜求生擦弹充能满槽）。
  private isDawnDashReady(): boolean {
    return this.isSurvivalTimelineActive() && this.grazeCharge >= SURVIVAL_GRAZE_MAX;
  }

  // 触发破晓闪避：清空擦弹充能，慢动作凝时并净化 140px 内全部敌弹，每颗敌弹转化为余烬经验。
  private triggerDawnDash(): void {
    const p = this.player;
    this.grazeCharge = 0;
    this.slowMoT = Math.max(this.slowMoT, SURVIVAL_DAWN_SLOWMO);
    this.slowMoScale = SURVIVAL_DAWN_SLOW_SCALE;
    let purified = 0;
    for (let index = this.bullets.length - 1; index >= 0; index -= 1) {
      const bullet = this.bullets[index];
      if (!bullet || bullet.source !== 'enemy') continue;
      if (dist(bullet.x, bullet.y, p.x, p.y) > SURVIVAL_DAWN_RADIUS) continue;
      this.emitSparks(bullet.x, bullet.y, 4, COLORS.goldBright, 180);
      this.removeBulletAt(index);
      purified += 1;
    }
    if (purified > 0) this.addXp(purified * 2);
    this.spawnRingFx(p.x, p.y, COLORS.goldBright, 24, SURVIVAL_DAWN_RADIUS + 16, 10, 0.45);
    this.spawnSlashFx(p.x, p.y, p.aim, SURVIVAL_DAWN_RADIUS + 10, TAU, 0xfff3cf, 1, true, true);
    this.flashScreen(0.16, 0xfff3cf);
    this.addShake(8, 0.2);
    this.audio.play('skillQ');
    this.ui.showAnnounce('破晓闪避', purified > 0 ? `净化 ${purified} 发敌弹 · 凝时反击` : '凝时闪避 · 无弹可净', COLORS.goldBright, 1.3, false);
    this.ui.pushFeed(purified > 0 ? `破晓闪避 · 净化 ${purified} 发敌弹 · 余烬 +${purified * 2}` : '破晓闪避 · 凝时闪避', COLORS.goldBright);
    this.addFloatText(p.x, p.y - 58, '破晓', 'heal');
  }

  // 完美闪避：首领战中用闪避位移穿过攻击时触发，短慢动作并让在场首领暴露破绽（期间承伤 +40%）。
  private onPerfectDodge(_source: string): void {
    if (this.perfectDodgeCdT > 0 || this.state !== 'playing') return;
    const bosses = this.activeBosses().filter((boss) => boss.hp > 0);
    if (bosses.length === 0) return;
    this.perfectDodgeCdT = PERFECT_DODGE_COOLDOWN;
    this.slowMoT = Math.max(this.slowMoT, PERFECT_DODGE_SLOWMO);
    this.slowMoScale = SURVIVAL_DAWN_SLOW_SCALE;
    for (const boss of bosses) {
      boss.exposeT = Math.max(boss.exposeT ?? 0, PERFECT_DODGE_EXPOSE);
      this.spawnRingFx(boss.x, boss.y, 0xfff3cf, boss.r + 20, boss.r + 70, 6, 0.4);
      this.addFloatText(boss.x, boss.y - boss.r - 22, '破绽', 'player');
    }
    this.addFloatText(this.player.x, this.player.y - 58, '完美闪避', 'heal');
    this.ui.pushFeed(`完美闪避 · 凝时 ${PERFECT_DODGE_EXPOSE.toFixed(1)} 秒 · 破绽期间首领承伤提升`, COLORS.goldBright);
    this.ui.showAnnounce('完美闪避', '凝时反击 · 首领露出破绽', COLORS.goldBright, 1.2, false);
    this.flashScreen(0.1, 0xfff3cf);
    this.audio.play('dash');
  }

  // 对单只怪物结算伤害：霜冻、套装增伤、精英词缀护盾、吸血、连锁、击退、飘字与死亡。
  private hitEnemy(
    enemy: Enemy,
    roll: { amount: number; crit: boolean },
    options: { knockback?: number; angle?: number; from?: HitSource } = {},
  ): void {
    if (!enemy.alive) return;
    // 再生词缀：受击后重置回复中断计时，需持续命中才能压制回血。
    if (this.enemyHasAffix(enemy, 'regen')) enemy.regenHitT = Math.max(0, this.config.rules.eliteCarnival.regenInterruptSec);
    const wasSlowed = enemy.slowT > 0;
    const frostTier = this.setTier('frost');
    // 霜刃流派、永冻词缀与霜息两件套都会施加霜冻减速；五件套延长至 3 秒。
    const frostDuration = frostTier >= 5 ? 3 : 2;
    if (this.config.rules.combatStyle === 'frost') {
      enemy.slowT = Math.max(enemy.slowT, 1.8);
    }
    if (this.hasAffix('frostbite') || frostTier >= 2) {
      enemy.slowT = Math.max(enemy.slowT, frostDuration);
    }
    // 技能命中减速（共鸣恩赐）：Q 与 E 等技能命中时施加减速。
    if (options.from === 'skill') this.applySkillSlow(enemy);
    let amount = applyExecute(this.stats, enemy.hp / enemy.maxHp, roll.amount, 0.3 + Math.max(0, this.ruleBonus.executeThresholdBonus ?? 0));
    // 霜噬恩赐与霜息两件套：对已被减速的目标追加伤害。
    if (wasSlowed) {
      const amp = this.stats.frostAmplify + (frostTier >= 2 ? 0.15 : 0);
      if (amp > 0) amount = Math.max(1, Math.round(amount * (1 + amp)));
    }
    // 弑王者词缀：对精英敌人造成的伤害 +15%。
    if (enemy.elite && this.hasAffix('boss_bane')) amount = Math.max(1, Math.round(amount * 1.15));
    // 规则恩赐增伤：通用增伤（双王追击/灵火旁/双阵/生存终幕）、精英猎手与高压猎场、破盾专家。
    const ruleMult = this.ruleDamageMult();
    if (ruleMult !== 1) amount = Math.max(1, Math.round(amount * ruleMult));
    if (enemy.elite) {
      const eliteAmp = 1 + Math.max(0, this.ruleBonus.eliteDamagePct ?? 0) + Math.max(0, this.ruleBonus.eliteDamageTakenPct ?? 0);
      if (eliteAmp !== 1) amount = Math.max(1, Math.round(amount * eliteAmp));
    }
    const antiShieldPct = Math.max(0, this.ruleBonus.antiShieldDamagePct ?? 0);
    if (antiShieldPct > 0 && (enemy.shield > 0 || this.enemyHasAffix(enemy, 'shielded') || this.enemyHasAffix(enemy, 'regen'))) {
      amount = Math.max(1, Math.round(amount * (1 + antiShieldPct)));
    }
    // 护盾词缀优先吸收伤害并重置脱战回复计时。
    if (enemy.shield > 0) {
      enemy.shieldT = 3;
      const absorbed = Math.min(enemy.shield, amount);
      enemy.shield -= absorbed;
      amount -= absorbed;
      this.addFloatText(enemy.x + randomRange(-8, 8), enemy.y - enemy.r - 24, `护盾 -${absorbed}`, 'info');
      if (enemy.shield <= 0) {
        enemy.shield = 0;
        this.spawnRingFx(enemy.x, enemy.y, 0x9be37a, 10, 70, 5, 0.3);
        this.emitSparks(enemy.x, enemy.y, 10, 0x9be37a, 240);
      }
      if (amount <= 0) {
        enemy.hitFlash = 0.1;
        this.audio.play('hit');
        return;
      }
    }
    const willKill = enemy.hp - amount <= 0;
    const ratio = amount / Math.max(1, enemy.maxHp);
    enemy.hp -= amount;
    enemy.hitFlash = 0.15;
    this.spawnDamageNumber(enemy.x + randomRange(-8, 8), enemy.y - enemy.r - 14 + randomRange(-6, 6), amount, roll.crit, enemy.id);
    // 命中停顿：击杀/重击（技能）/暴击/高比例单次伤害按档位触发，同帧多次命中取最大值。
    this.addHitStop(hitStopForHit({ crit: roll.crit, kill: willKill, heavy: options.from === 'skill', ratio }));
    this.applyLifesteal(amount);
    // 雷霆余烬（共鸣恩赐）：暴击时向周围溅射伤害。
    if (roll.crit) this.triggerCritSplash(enemy.x, enemy.y, amount, enemy.id);
    // 饮血词缀：暴击时回复 1% 最大生命。
    if (roll.crit && this.hasAffix('leech_strike') && this.player.hp > 0) {
      const heal = Math.max(1, Math.round(this.stats.maxHp * 0.01));
      this.healPlayerHp(heal);
    }
    const knock = (options.knockback ?? 0) * (enemy.elite ? 0.65 : 1);
    if (knock > 0) {
      const angle = options.angle ?? Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x);
      enemy.knockX += Math.cos(angle) * knock;
      enemy.knockY += Math.sin(angle) * knock;
    }
    this.emitSparks(
      enemy.x,
      enemy.y - 2,
      roll.crit ? 9 : 5,
      roll.crit ? 0xffe08a : 0xfff1d6,
      roll.crit ? 320 : 240,
      options.angle,
      options.angle !== undefined ? 1.4 : Math.PI,
    );
    if (roll.crit) this.spawnRingFx(enemy.x, enemy.y, 0xffe08a, 6, 34, 3, 0.22);
    this.audio.play(roll.crit ? 'crit' : 'hit');
    const hitX = enemy.x;
    const hitY = enemy.y;
    if (enemy.hp <= 0) {
      enemy.hp = 0;
      this.dieEnemy(enemy);
    }
    // 雷鸣两件套与连锁奥术词缀：普攻/技能命中后概率向附近敌人弹射闪电。
    this.rollChainOnHit(hitX, hitY, options.from, enemy.id);
  }

  // 返回当前场上存活的首领列表（主王在前，双王伙伴在后），供攻击、技能与子弹逐个判定命中。
  private activeBosses(): BossState[] {
    const out: BossState[] = [];
    if (this.boss) out.push(this.boss);
    if (this.twinPartner) out.push(this.twinPartner);
    return out;
  }

  // 判断敌人是否携带指定精英词缀（兼容单条 affix 字段与多条 affixes 字段）。
  private enemyHasAffix(enemy: Enemy, id: EliteAffixId): boolean {
    if (enemy.affixes) return enemy.affixes.includes(id);
    return enemy.affix === id;
  }

  // 对首领结算伤害、受击反馈、弑王者增伤、饮血回复、连锁与击杀处理。
  // 首领护盾词缀：按最大生命 20% 建立的护盾池优先吸收伤害，受击后进入 4 秒再生延迟；返回护盾吸收后剩余伤害。
  private applyBossShield(boss: BossState, amount: number): number {
    if (!boss.affixes?.includes('shielded') || amount <= 0) return amount;
    if (boss.shieldMax === undefined) {
      boss.shieldMax = Math.max(1, Math.round(boss.maxHp * 0.2));
      boss.shield = boss.shieldMax;
    }
    const shield = Math.max(0, boss.shield ?? 0);
    if (shield <= 0) return amount;
    const absorbed = Math.min(shield, amount);
    boss.shield = shield - absorbed;
    boss.shieldT = 4;
    if (absorbed > 0) {
      boss.shieldMax = boss.shieldMax ?? Math.max(1, Math.round(boss.maxHp * 0.2));
      boss.hitFlash = Math.max(boss.hitFlash, 0.08);
    }
    return Math.max(0, amount - absorbed);
  }

  // 首领精英词缀的周期效果：护盾再生、再生回血、冰环预警与迫击落点；仅对携带对应词缀的首领生效。
  private updateBossAffixes(boss: BossState, dt: number): void {
    const list = boss.affixes;
    if (!list || list.length === 0) return;
    const ec = this.config.rules.eliteCarnival;
    // 精英狂欢规则组激活时按子开关门控周期词缀；其他玩法/旧词缀来源保持无条件推进。
    const carnivalOn = this.isEliteCarnivalActive();
    const regenOn = !carnivalOn || ec.regenEnabled;
    const frostOn = !carnivalOn || ec.frostRingEnabled;
    const mortarOn = !carnivalOn || ec.mortarEnabled;
    if (list.includes('shielded') && boss.shieldMax !== undefined && (boss.shield ?? 0) < boss.shieldMax) {
      boss.shieldT = Math.max(0, (boss.shieldT ?? 0) - dt);
      if (boss.shieldT <= 0) boss.shield = Math.min(boss.shieldMax, (boss.shield ?? 0) + boss.shieldMax * 0.25 * dt);
    }
    if (list.includes('regen') && regenOn && boss.hp > 0 && boss.hp < boss.maxHp) {
      boss.regenHitT = Math.max(0, (boss.regenHitT ?? 0) - dt);
      if ((boss.regenHitT ?? 0) <= 0) boss.hp = Math.min(boss.maxHp, boss.hp + boss.maxHp * Math.max(0, ec.regenPctPerSec) * dt);
    }
    if (list.includes('frostRing') && frostOn) {
      const radius = Math.max(24, ec.frostRingRadius);
      const prevCast = boss.affixFrostCastT ?? 0;
      if (prevCast > 0) {
        const nextCast = Math.max(0, prevCast - dt);
        boss.affixFrostCastT = nextCast;
        if (nextCast <= 0) {
          this.spawnRingFx(boss.x, boss.y, 0x9fe8ff, radius * 0.4, radius * 1.12, 7, 0.32);
          if (dist(this.player.x, this.player.y, boss.x, boss.y) <= radius + 16) {
            this.applyPlayerSlow(0.85, Math.max(0.2, ec.frostRingFreeze));
            this.addFloatText(this.player.x, this.player.y - 50, '冰环减速', 'info');
          }
        }
      } else {
        boss.affixFrostT = Math.max(0, (boss.affixFrostT ?? 0) - dt);
        if (boss.affixFrostT <= 0) {
          const warn = Math.max(0.05, ec.frostRingWarn);
          boss.affixFrostCastT = warn;
          // 冷却在预警期间暂停递减，因此只设冷却本身，使两次预警起点间隔等于 cooldown + warn。
          boss.affixFrostT = Math.max(1, ec.frostRingCooldown);
          this.spawnRingFx(boss.x, boss.y, COLORS.ice, 12, radius, 5, warn);
        }
      }
    }
    if (list.includes('mortar') && mortarOn) {
      boss.affixMortarT = Math.max(0, (boss.affixMortarT ?? 0) - dt);
      if (boss.affixMortarT <= 0) {
        boss.affixMortarT = Math.max(0.5, ec.mortarCooldown);
        const count = clamp(Math.round(ec.mortarCount), 1, 8);
        const radius = Math.max(24, ec.mortarRadius);
        const dmg = Math.max(1, Math.round(this.stats.maxHp * 0.08 * Math.max(0.1, ec.mortarDamageMul)));
        const base = this.rng.range(0, TAU);
        for (let index = 0; index < count; index += 1) {
          const ang = base + (index / count) * TAU + this.rng.range(-0.25, 0.25);
          const off = count === 1 ? 0 : this.rng.range(radius * 0.5, radius * 1.6);
          this.addHazard({
            mode: 'explode',
            sub: 'meteor',
            x: clamp(this.player.x + Math.cos(ang) * off, FIELD.left + 30, FIELD.right - 30),
            y: clamp(this.player.y + Math.sin(ang) * off, FIELD.top + 30, FIELD.bottom - 30),
            r: radius,
            delay: Math.max(0.2, ec.mortarWarn),
            damage: dmg,
            color: 0xff8a5c,
            sourceId: -900,
          });
        }
      }
    }
  }

  private hitBoss(boss: BossState, roll: { amount: number; crit: boolean }, options: { from?: HitSource } = {}): void {
    // 双王同场时主王与伙伴都可受击。
    if ((this.boss !== boss && this.twinPartner !== boss) || boss.hp <= 0) return;
    const bossHpRatio = boss.hp / Math.max(1, boss.maxHp);
    let amount = applyExecute(this.stats, bossHpRatio, roll.amount, 0.3 + Math.max(0, this.ruleBonus.executeThresholdBonus ?? 0));
    // 弑王者词缀：对首领造成的伤害 +15%。
    if (this.hasAffix('boss_bane')) amount = Math.max(1, Math.round(amount * 1.15));
    // 规则恩赐增伤：通用增伤（双王追击/灵火旁/双阵/生存终幕）与行刑者（残血首领增伤）。
    const ruleMult = this.ruleDamageMult();
    if (ruleMult !== 1) amount = Math.max(1, Math.round(amount * ruleMult));
    // 完美闪避破绽：暴露期间首领受到额外 40% 伤害。
    if ((boss.exposeT ?? 0) > 0) amount = Math.max(1, Math.round(amount * 1.4));
    const bossExec = Math.max(0, this.ruleBonus.bossExecuteDamagePct ?? 0);
    if (bossExec > 0 && bossHpRatio <= 0.3) amount = Math.max(1, Math.round(amount * (1 + bossExec)));
    // 首领精英词缀：护盾先吸收伤害，再生词缀受击后重新计时中断窗口。
    if (boss.affixes?.includes('regen')) boss.regenHitT = Math.max(0, this.config.rules.eliteCarnival.regenInterruptSec);
    const beforeShield = amount;
    amount = Math.max(0, Math.round(this.applyBossShield(boss, amount)));
    if (amount <= 0 && beforeShield > 0) {
      boss.hitFlash = 0.14;
      const sx = boss.x + randomRange(-boss.r * 0.5, boss.r * 0.5);
      const sy = boss.y - boss.r * 0.35 + randomRange(-18, 18);
      this.spawnDamageNumber(sx, sy, Math.max(1, Math.round(beforeShield)), false, boss.uid);
      this.emitSparks(sx, sy, 6, 0x9fe8ff, 220);
      return;
    }
    const willKill = boss.hp - amount <= 0;
    const ratio = amount / Math.max(1, boss.maxHp);
    boss.hp -= amount;
    boss.hitFlash = 0.16;
    const hx = boss.x + randomRange(-boss.r * 0.5, boss.r * 0.5);
    const hy = boss.y - boss.r * 0.35 + randomRange(-18, 18);
    // 双王同场时主王与伙伴使用不同飘字聚合键（uid -2 / -3，伙伴晋升后保持原编号），避免同帧命中合并到同一位置。
    this.spawnDamageNumber(hx, hy, amount, roll.crit, boss.uid);
    // 命中停顿：击杀首领走最长的 0.2 秒慢动作档位。
    this.addHitStop(hitStopForHit({ crit: roll.crit, kill: willKill, bossKill: willKill, heavy: options.from === 'skill', ratio }));
    this.applyLifesteal(amount);
    // 雷霆余烬（共鸣恩赐）：暴击时向周围溅射伤害（不重复命中被暴击的首领自身）。
    if (roll.crit) this.triggerCritSplash(boss.x, boss.y, amount, undefined, boss);
    // 饮血词缀：暴击时回复 1% 最大生命。
    if (roll.crit && this.hasAffix('leech_strike') && this.player.hp > 0) {
      const heal = Math.max(1, Math.round(this.stats.maxHp * 0.01));
      this.healPlayerHp(heal);
    }
    this.emitSparks(hx, hy, roll.crit ? 12 : 6, roll.crit ? 0xffe08a : 0xfff1d6, 280);
    this.audio.play(roll.crit ? 'crit' : 'hit');
    const hitX = boss.x;
    const hitY = boss.y;
    if (boss.hp <= 0) {
      boss.hp = 0;
      this.killBoss(boss);
    }
    this.rollChainOnHit(hitX, hitY, options.from);
  }

  // 命中后结算连锁类效果：雷鸣两件套（普攻与技能）与连锁奥术词缀（技能）。
  private rollChainOnHit(fromX: number, fromY: number, source: HitSource | undefined, excludeId?: number): void {
    if (!source || source === 'other') return;
    if (this.state !== 'playing') return;
    const stormTier = this.setTier('storm');
    const stormChain = stormTier >= 2 && this.rng.chance(0.35);
    const castChain = source === 'skill' && this.hasAffix('chain_cast') && this.rng.chance(0.3);
    if (!stormChain && !castChain) return;
    const count = stormChain && stormTier >= 3 ? 3 : 2;
    this.chainLightning(fromX, fromY, count, source === 'skill' ? 0x8fdcff : COLORS.goldBright, excludeId);
  }

  // 向附近最近的若干名敌人弹射闪电，每个目标承受 50% 攻击力伤害。
  private chainLightning(fromX: number, fromY: number, count: number, color: number, excludeId?: number): void {
    const pool = this.enemies
      .filter((enemy) => enemy.alive && enemy.id !== excludeId && dist(fromX, fromY, enemy.x, enemy.y) <= 320)
      .sort((a, b) => dist(fromX, fromY, a.x, a.y) - dist(fromX, fromY, b.x, b.y))
      .slice(0, count);
    for (const enemy of pool) {
      const roll = rollDamage(this.rng, this.stats, 0.5);
      this.spawnBeamFx(fromX, fromY - 4, enemy.x, enemy.y - 4, color, 3.5, 0.16);
      this.hitEnemy(enemy, roll, { from: 'other' });
      this.emitSparks(enemy.x, enemy.y, 4, color, 180);
    }
  }

  // 按吸血比例回复主角生命；疾风连杀 ≥10 层时叠加血刃（lifestealAtStacksPct）额外吸血。
  private applyLifesteal(damage: number): void {
    const p = this.player;
    if (p.hp <= 0) return;
    let rate = this.stats.lifesteal;
    if (this.isKillRushActive() && this.killRushState.stacks >= 10) rate += Math.max(0, this.ruleBonus.lifestealAtStacksPct ?? 0);
    if (rate <= 0) return;
    this.healPlayerHp(damage * rate);
  }

  // 怪物死亡：触发分裂/爆裂词缀，清理陷阱、播放特效、结算经验、图鉴与掉落物。
  private dieEnemy(enemy: Enemy, options: { preserveHazards?: boolean; noRewards?: boolean } = {}): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    if (!options.preserveHazards) this.removeHazardsBySource(enemy.id);
    const color = enemy.elite ? COLORS.gold : this.config.enemies[enemy.type].color;
    // 裂殖软泥与分裂词缀死亡时留下子体；爆裂词缀在 0.35 秒后引爆；清场类击杀不触发。
    if (!options.noRewards) {
      if (!enemy.splitChild && (this.enemyHasAffix(enemy, 'split') || enemy.type === 'splitter')) {
        this.spawnSplitChildren(enemy, 2, enemy.type === 'splitter' ? 0.55 : 0.48);
      }
      if (this.enemyHasAffix(enemy, 'volatile')) {
        this.addHazard({
          mode: 'explode',
          sub: 'bomb',
          x: enemy.x,
          y: enemy.y,
          r: 92,
          delay: 0.35,
          damage: Math.max(1, Math.round(enemy.damage * 0.9)),
          color: 0xff8a5c,
          sourceId: enemy.id,
        });
      }
    }
    if (enemy.vis.view.parent) {
      enemy.vis.view.parent.removeChild(enemy.vis.view);
      enemy.vis.view.destroy({ children: true });
    }
    this.emitBurst(enemy.x, enemy.y, enemy.elite ? 24 : 12, color, {
      speedMin: 70,
      speedMax: enemy.elite ? 320 : 230,
      sizeMin: 0.18,
      sizeMax: 0.45,
      lifeMin: 0.35,
      lifeMax: 0.65,
    });
    this.emitSparks(enemy.x, enemy.y, enemy.elite ? 16 : 8, enemy.elite ? COLORS.gold : 0xffe1c4, enemy.elite ? 340 : 250);
    if (enemy.elite) this.spawnRingFx(enemy.x, enemy.y, COLORS.gold, 12, 88, 5, 0.4);
    this.audio.play('enemyDie');
    // 图鉴与成就进度：按怪物类型累计击杀数并同步累计总击杀，使百人斩 / 千军辟易等成就能在当杀即时解锁。
    if (!this.previewMode) {
      this.metaProgress.enemyKills[enemy.type] = (this.metaProgress.enemyKills[enemy.type] ?? 0) + 1;
      this.metaProgress.totalKills += 1;
    }
    // 精英狂欢：携带词缀的精英提供额外经验倍率。
    let xpGain = enemy.xp;
    if (this.isEliteCarnivalActive() && enemy.elite) {
      const affixCount = enemy.affixes?.length ?? (enemy.affix ? 1 : 0);
      xpGain = Math.round(xpGain * eliteCarnivalReward(affixCount, this.config.rules).xpMul);
    }
    this.addXp(xpGain);
    this.player.kills += 1;
    this.registerKillStreak();
    this.registerGambleKill();
    // WP8 机制击杀钩子：疾风连杀层数、沙漏评分连击、精英狂欢精英猎手回馈。
    if (!options.noRewards) {
      this.onKillRushKill(enemy.elite ? 'elite' : 'normal', enemy.x, enemy.y);
      this.onEscortKindleKill(enemy.x, enemy.y, enemy.elite);
      this.onChallengeKill();
      this.onEliteCarnivalKill(enemy);
    }
    if (this.config.rules.mode === 'bounty' && this.bountyTargetIds.has(enemy.id)) {
      this.bountyTargetIds.delete(enemy.id);
      this.bountyTargetsLeft = Math.max(0, this.bountyTargetsLeft - 1);
      // 搜打撤：伏诛的悬赏目标改为掉落高稀有度装备与金币；旧悬赏玩法目标清零即完成契约。
      if (this.isExtractionMode()) this.onExtractionTargetKilled(enemy);
      else if (this.bountyTargetsLeft <= 0) this.completeBountyContract();
    }
    if (this.stats.healOnKill > 0 && this.player.hp > 0) {
      const heal = Math.round(this.stats.maxHp * this.stats.healOnKill);
      if (heal > 0) this.healPlayerHp(heal);
    }
    // 浴血：击杀精英额外回复最大生命。
    if (enemy.elite && this.player.hp > 0) {
      const eliteHealPct = Math.max(0, this.ruleBonus.eliteKillHealPct ?? 0);
      if (eliteHealPct > 0) {
        const heal = Math.round(this.stats.maxHp * eliteHealPct);
        if (heal > 0) {
          const healed = this.healPlayerHp(heal);
          this.addFloatText(this.player.x, this.player.y - 48, `浴血 +${healed}`, 'heal');
        }
      }
    }
    if (!options.noRewards) {
      // 生存时间轴精英潮：开启 eliteSurgeDropSupply 时，精英潮窗口内击杀精英必定掉落一份生命补给。
      if (
        enemy.elite &&
        this.isSurvivalTimelineActive() &&
        this.config.rules.survivalTimeline.eliteSurgeDropSupply &&
        this.survivalElapsed < this.survivalSurgeUntil &&
        this.player.hp > 0
      ) {
        const heal = Math.max(1, Math.round(this.stats.maxHp * this.config.loot.healthHealPct));
        this.spawnHealthPickup(enemy.x, enemy.y, heal);
        this.addFloatText(enemy.x, enemy.y - 30, '精英补给', 'heal');
      }
      this.dropRewards(enemy);
      this.triggerKillExplosion(enemy);
    }
    this.checkAchievements();
  }

  // 累计连杀并在达到设定间隔时发放额外赏金，可通过规则开关关闭。
  private registerKillStreak(): void {
    const rules = this.config.rules;
    if (!rules.killStreakEnabled) return;
    const step = Math.max(1, Math.round(rules.killStreakStep));
    this.killStreak += 1;
    if (!this.previewMode && this.killStreak > this.metaProgress.maxCombo) {
      this.metaProgress.maxCombo = this.killStreak;
    }
    if (this.killStreak % step !== 0) return;
    const tier = Math.floor(this.killStreak / step);
    const bonus = Math.round((rules.killStreakReward + this.wave * 2 + tier * 3) * (1 + this.stats.goldGain) * this.config.loot.goldMultiplier * this.goldMult());
    this.player.gold += bonus;
    this.addFloatText(this.player.x, this.player.y - 50, `连杀赏金 +${bonus}`, 'heal');
    this.ui.pushFeed(`连杀 ${this.killStreak} · 赏金 +${bonus}`, COLORS.gold);
    this.spawnRingFx(this.player.x, this.player.y, COLORS.gold, 14, 84, 4, 0.42);
    this.audio.play('gold');
  }

  // 按怪物类型、精英标记、波次事件与当前波次掉落金币、生命余烬与装备。
  private dropRewards(enemy: Enemy): void {
    const w = Math.max(1, this.wave);
    const loot = this.config.loot;
    // 精英狂欢：按精英携带词缀数放大金币掉落倍率（luck 在装备掉落判定处叠加）。
    const carnival = this.isEliteCarnivalActive() && enemy.elite ? eliteCarnivalReward(enemy.affixes?.length ?? (enemy.affix ? 1 : 0), this.config.rules) : null;
    const baseGold = this.rng.range(loot.baseGoldMin, loot.baseGoldMax);
    const goldMult = loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult() * (carnival ? carnival.goldMul : 1);
    const totalGold = Math.max(
      1,
      Math.round(
        baseGold *
          (1 + w * loot.goldPerWave) *
          (enemy.elite ? loot.eliteGoldMult : 1) *
          (enemy.type === 'brute' ? loot.bruteGoldMult : 1) *
          goldMult,
      ),
    );
    if (this.isTowerMode()) {
      // 塔防模式：击杀赏金直接入账（不再掉落金币拾取物），精英赏金叠加 eliteGoldPct 恩赐。
      const eliteBonus = enemy.elite ? 1 + Math.max(0, this.ruleBonus.eliteGoldPct ?? 0) : 1;
      this.player.gold += Math.round(totalGold * eliteBonus);
    } else {
      const coinCount = enemy.elite ? 5 : this.rng.int(1, 3);
      let remaining = totalGold;
      for (let index = 0; index < coinCount; index += 1) {
        const value = index === coinCount - 1 ? Math.max(1, remaining) : Math.max(1, Math.round((totalGold / coinCount) * this.rng.range(0.75, 1.2)));
        remaining = Math.max(1, remaining - value);
        this.spawnGoldPickup(enemy.x, enemy.y, value);
      }
    }
    // 金雨之夜：血包掉率翻倍。
    const healthChance =
      (loot.healthDropChance + (enemy.elite ? loot.eliteHealthBonus : 0) + (enemy.type === 'brute' ? loot.bruteHealthBonus : 0)) *
      (this.waveEvent === 'goldrain' ? 2 : 1);
    if (this.rng.chance(healthChance)) {
      this.spawnHealthPickup(enemy.x, enemy.y, Math.round(this.stats.maxHp * loot.healthHealPct));
    }
    // 双生契约诅咒：eliteDropPct 放大精英的装备掉落概率（上限 100%）。
    const trial = this.isCurseTrialActive() ? curseTrialSummary(this.curseTrialState, this.config.rules) : null;
    let itemChance = enemy.elite ? loot.eliteItemChance : enemy.type === 'brute' ? loot.bruteItemChance : loot.itemDropChance;
    if (enemy.elite && trial && trial.totals.eliteDropPct !== 0) itemChance = Math.min(1, itemChance * Math.max(0, 1 + trial.totals.eliteDropPct));
    if (this.rng.chance(itemChance)) {
      // 规则恩赐「收藏家」等提供的装备幸运（lootLuck）与玩法幸运一并计入，经 rollRarity 的软上限口径折算。
      const luckBonus =
        Math.max(0, this.ruleBonus.lootLuck ?? 0) +
        (this.hasDailyModifier('elite_invasion') || this.waveEvent === 'hunt' ? 15 : 0) +
        (this.waveCurseActive ? WAVE_CURSE.luck : 0) +
        (carnival ? carnival.luck : 0) +
        (trial ? trial.luck + trial.totals.luckFlat : 0);
      let luck = (enemy.elite ? loot.eliteLuck : 0) + luckBonus;
      // 赌坊·骷髅三连厄运：本波幸运 +50%。
      if (this.isGambleMode() && this.gambleCurseWave) luck = Math.round(luck * (1 + GAMBLE_SKULL_TRIPLE_CURSE_GOLD_PCT));
      const item = generateLootItem(this.rng, w, luck, enemy.elite ? 1 : 0, undefined, this.config, this.lootGenOptions());
      this.spawnItemPickup(item, enemy.x, enemy.y);
    }
    // 赌坊·牌桌恶棍：被击杀时额外掉落 12 金币（直接入账并飘字）。
    if (this.isGambleMode() && enemy.type === 'cardShark') {
      this.player.gold += GAMBLE_CARDSHARK_EXTRA_GOLD;
      this.addFloatText(enemy.x, enemy.y - 26, `+${GAMBLE_CARDSHARK_EXTRA_GOLD}`, 'heal');
    }
    // 搜打撤：击倒叼着战利品的拾荒鼠时，它偷走的装备与金币原样掉回地面。
    if (enemy.carriedItem) {
      this.spawnItemPickup(enemy.carriedItem, enemy.x, enemy.y);
      enemy.carriedItem = undefined;
    }
    if ((enemy.carriedGold ?? 0) > 0) {
      this.spawnGoldPickup(enemy.x, enemy.y, enemy.carriedGold ?? 0);
      enemy.carriedGold = 0;
    }
  }

  // 首领陨落：清理残余怪物、幻象分身与弹幕，给予经验、治疗与高稀有度装备奖励，并让队列中的下一位首领登场。
  private killBoss(boss: BossState): void {
    // 双王同场时伙伴也可被击杀；主王与伙伴都不是则忽略。
    const isPartner = boss === this.twinPartner;
    if (this.boss !== boss && !isPartner) return;
    const bx = boss.x;
    const by = boss.y;
    const rules = this.config.rules;
    // 王血：击杀首领后 6 秒内提升攻击力（立即刷新属性使加成生效）。
    const killAtkPct = Math.max(0, this.ruleBonus.bossKillAttackPct ?? 0);
    if (killAtkPct > 0) {
      this.bossKillAttackBuffT = 6;
      this.bossKillAttackBuffPct = killAtkPct;
      this.refreshStats();
    }
    if (isPartner) this.twinPartner = null;
    else this.boss = null;
    this.clearMirageClones();
    if (boss.telegraph) {
      boss.telegraph.destroy();
      boss.telegraph = null;
    }
    if (boss.visual.view.parent) {
      boss.visual.view.parent.removeChild(boss.visual.view);
      boss.visual.view.destroy({ children: true });
    }
    this.addShake(26, 0.7);
    this.flashScreen(0.42, boss.accent);
    this.audio.play('bossDie');
    this.spawnRingFx(bx, by, boss.accent, 40, 460, 14, 0.95);
    this.spawnRingFx(bx, by, COLORS.goldBright, 20, 320, 7, 0.7);
    this.emitBurst(bx, by, 64, boss.accent, { speedMin: 120, speedMax: 560, sizeMin: 0.3, sizeMax: 0.8, lifeMin: 0.5, lifeMax: 1.0 });
    this.emitBurst(bx, by, 36, COLORS.emberHot, { speedMin: 80, speedMax: 360, sizeMin: 0.2, sizeMax: 0.55, lifeMin: 0.4, lifeMax: 0.8 });
    this.emitSparks(bx, by, 42, COLORS.goldBright, 580);
    // 爆裂词缀：首领陨落时在原地留下 0.45 秒后引爆的爆裂圈，惩罚贴身贪刀。
    if (boss.affixes?.includes('volatile')) {
      this.addHazard({
        mode: 'explode',
        sub: 'bomb',
        x: bx,
        y: by,
        r: 150,
        delay: 0.45,
        damage: Math.max(1, Math.round(this.stats.maxHp * 0.15)),
        color: 0xff8a5c,
        sourceId: -900,
      });
    }

    // 双王同场：一方倒下后另一方治愈并狂暴，继承倒下首领的招式；主王倒下时伙伴晋升为主王。
    let twinFallenAnnounced = false;
    if (this.isTwinBossActive() && (this.boss || this.twinPartner)) {
      const survivor = this.boss ?? this.twinPartner;
      if (survivor) {
        if (!this.boss) {
          this.boss = survivor;
          this.twinPartner = null;
        }
        if (this.isTowerMode()) {
          // 攻城终局双王简版：不回血、不继承玩家向招式，倒下一王后幸存者继续沿路径攻城并被晋升为主王。
          this.twinEnraged = false;
          this.twinInherited = [];
          this.twinInheritT = 0;
          this.ui.showAnnounce('双王其一陨落', `${survivor.name} 继续沿路径进攻`, 0xc58bff, 1.6, true);
          this.ui.pushFeed(`双王其一陨落 · ${survivor.name} 继续进攻`, 0xc58bff);
          twinFallenAnnounced = true;
          this.audio.play('bossRoar');
          this.flashScreen(0.18, 0xc58bff);
        } else {
          const enrage = twinEnrageBonus(rules);
          const enrageHeal = Math.round(survivor.maxHp * enrage.healPct);
          survivor.hp = Math.min(survivor.maxHp, survivor.hp + enrageHeal);
          // 仅当狂暴攻速大于 0 时立即压缩一次冷却，且不再用下限抬高冷却；持续攻速由 updateBosses 每帧叠加。
          if (enrage.haste > 0) survivor.cd = Math.max(0, survivor.cd - Math.max(0.5, enrage.haste * 6));
          this.twinEnraged = true;
          // 逆鳞：伙伴狂暴期间提升攻速，立即刷新属性使加成生效。
          this.refreshStats();
          // 仅当规则组开启狂暴继承招式时记录倒下首领的招式，否则只保留治愈与攻速狂暴。
          const inherits = rules.twinBoss.inheritMove;
          if (inherits) {
            this.twinInherited.push(boss.kind);
            this.twinInheritT = 2;
          }
          // 按实际非零效果拼装狂暴播报，避免零回血/零攻速时仍显示「回复 0 生命」或承诺不存在的强化。
          const enrageEffectBits: string[] = [];
          if (inherits) enrageEffectBits.push(`继承 ${boss.name} 的招式`);
          if (enrageHeal > 0) enrageEffectBits.push(`回复 ${enrageHeal} 生命`);
          if (enrage.haste > 0) enrageEffectBits.push('提升攻速');
          const enrageEffectText = enrageEffectBits.length > 0 ? enrageEffectBits.join('、') : '无额外强化';
          const enrageTitle = inherits ? '狂暴继承' : '狂暴';
          this.ui.showAnnounce(enrageTitle, `${survivor.name} 进入狂暴 · ${enrageEffectText}`, 0xc58bff, 1.9, true);
          this.ui.pushFeed(`${enrageTitle} · ${survivor.name} ${enrageEffectText}`, 0xc58bff);
          twinFallenAnnounced = true;
          this.audio.play('bossRoar');
          this.flashScreen(0.25, 0xc58bff);
          this.spawnRingFx(survivor.x, survivor.y, 0xc58bff, 30, 260, 8, 0.6);
        }
      }
    } else if (isPartner || this.isTwinBossActive()) {
      // 双王均已陨落：清空狂暴继承状态并刷新攻击/攻速类恩赐。
      const wasEnraged = this.twinEnraged;
      this.twinEnraged = false;
      this.twinInherited = [];
      this.twinInheritT = 0;
      if (wasEnraged) this.refreshStats();
    }

    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
      // 搜打撤：猎场主陨落只清散场上增援，悬赏目标不受波及仍需玩家追猎。
      if (this.isExtractionMode() && this.bountyTargetIds.has(enemy.id)) continue;
      enemy.alive = false;
      this.removeHazardsBySource(enemy.id);
      this.emitBurst(enemy.x, enemy.y, 10, boss.accent, { speedMin: 60, speedMax: 220, sizeMin: 0.18, sizeMax: 0.4, lifeMin: 0.3, lifeMax: 0.55 });
      if (enemy.vis.view.parent) {
        enemy.vis.view.parent.removeChild(enemy.vis.view);
        enemy.vis.view.destroy({ children: true });
      }
    }
    this.removeHazardsBySource(-1);
    this.clearEnemyBullets();

    const scaling = this.config.scaling;
    const bossXp = Math.round(this.config.bosses[boss.kind].xp * (1 + Math.max(0, this.wave - 1) * scaling.enemyXpPerWave * 0.5));
    this.addXp(bossXp);
    this.player.kills += 1;
    this.registerKillStreak();
    this.registerGambleKill();
    // WP8 机制击杀钩子：疾风连杀首领层数、沙漏评分连击。
    this.onKillRushKill('boss', bx, by);
    this.onChallengeKill();
    // 赌坊·庄家加注：5 秒限时内击杀庄家可连本带利取回双倍被偷筹码。
    if (this.isGambleMode() && boss.kind === 'dealerking' && this.gambleStolenGold > 0 && this.runTime <= this.gambleStealDeadline) {
      const recovered = this.gambleStolenGold * 2;
      this.player.gold += recovered;
      this.gambleStolenGold = 0;
      this.gambleStealDeadline = 0;
      this.addFloatText(bx, by - 40, `+${recovered}`, 'heal');
      this.ui.pushFeed(`连本带利取回 ${recovered} 筹码`, COLORS.goldBright);
      this.audio.play('gold');
    }
    this.dropBossLoot(bx, by, boss.kind);
    // 连战规则组：开启连战祝福时，击杀回血叠加 blessingHealOnKillPct（与 HUD、开场播报共用 bossRushKillHealPct）。
    const healPct = this.config.rules.mode === 'bossrush' ? this.bossRushKillHealPct() : this.config.player.bossHealPct;
    // 战心：击杀首领额外回复最大生命。
    const extraHealPct = Math.max(0, this.ruleBonus.bossKillHealExtraPct ?? 0);
    const healed = this.healPlayerHp(Math.round(this.stats.maxHp * (healPct + extraHealPct)));
    this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
    // 余烬护盾：击杀首领获得按最大生命比例计算的护盾（噬魂护盾共鸣可在获得护盾时回血）。
    const killShieldPct = Math.max(0, this.ruleBonus.bossKillShieldPct ?? 0);
    if (killShieldPct > 0) {
      const shieldGain = Math.round(this.stats.maxHp * killShieldPct);
      if (shieldGain > 0) {
        this.ruleShield += shieldGain;
        this.addFloatText(this.player.x, this.player.y - 58, `护盾 +${shieldGain}`, 'info');
        this.ui.pushFeed(`余烬护盾 · 获得 ${shieldGain} 点护盾`, COLORS.ice);
        this.onPlayerShieldGained(shieldGain);
      }
    }
    let extraLine = '';
    if (this.config.rules.mode === 'defense' && !this.isTowerMode() && this.config.rules.coreRepairEnabled && this.core && this.core.alive) {
      const coreHeal = Math.round(this.core.maxHp * 0.18);
      this.core.hp = Math.min(this.core.maxHp, this.core.hp + coreHeal);
      this.addFloatText(this.core.x, this.core.y - this.core.r - 26, `+${coreHeal}`, 'heal');
      extraLine += ` · 核心回复 ${coreHeal}`;
    }
    if (this.config.rules.mode === 'bossrush' && (this.isBossRushGroupActive() ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled)) {
      this.bossRushStreak += 1;
      if (this.isBossRushGroupActive()) {
        // 连战祝福强化版：从 6 种祝福中不重复抽取，弹出三选一弹窗；阶段 2 攻速与移速提升在 updateBosses 中生效。
        const count = clamp(Math.round(rules.bossRush.blessingChoiceCount), 1, BOSS_RUSH_BLESSINGS.length);
        const choices = rollBossRushBlessings(this.rng, count);
        // 本帧已显示双王陨落/狂暴播报时保留该播报，不再被通用「首领已陨落」覆盖。
        if (!twinFallenAnnounced) {
          this.ui.showAnnounce(
            `第 ${this.bossRushStreak} 连胜 · 首领已陨落`,
            `${boss.name} 已被击败 · 回复 ${healed} 生命${extraLine}`,
            COLORS.goldBright,
            2.0,
            true,
          );
        }
        // 同一帧内先后击杀双王时第一组候选仍在等待选择，后续候选先入队，待前一项结算后再弹出。
        if (this.pendingChoice?.kind === 'bossRushBlessing') {
          this.pendingBlessingQueue.push(choices);
        } else {
          this.openBossRushBlessing(choices);
        }
      } else {
        const [blessing] = drawBoons(this.rng, this.config, this.boons, 1);
        if (blessing) {
          addBoon(this.boons, blessing.id);
          this.refreshStats();
          extraLine += ` · 连战祝福「${blessing.name}」`;
          this.ui.pushFeed(`连战祝福 · ${blessing.name}（${blessing.desc}）`, blessing.color);
          this.spawnRingFx(this.player.x, this.player.y, blessing.color, 16, 140, 5, 0.55);
        }
        if (!twinFallenAnnounced) {
          this.ui.showAnnounce(
            `第 ${this.bossRushStreak} 连胜 · 首领已陨落`,
            `${boss.name} 已被击败 · 回复 ${healed} 生命${extraLine}`,
            COLORS.goldBright,
            2.0,
            true,
          );
        }
      }
    } else if (!twinFallenAnnounced) {
      this.ui.showAnnounce('首领已陨落', `${boss.name} 已被击败  ·  余烬回复 ${healed} 生命${extraLine}`, COLORS.goldBright, 1.9, true);
    }
    // 精英狂欢：精英之王陨落开启宝箱，额外给予金币、恩赐与史诗装备。
    if (boss.kind === 'eliteking' && this.isEliteCarnivalActive() && rules.eliteCarnival.kingEnabled) {
      const chestGold = Math.round((80 + this.wave * 16) * (1 + this.stats.goldGain) * this.goldMult());
      this.player.gold += chestGold;
      this.pendingLevelUps += 1;
      const chestItem = generateLootItem(this.rng, Math.max(1, this.wave + 1), 0, 4, undefined, this.config, this.lootGenOptions());
      this.spawnItemPickup(chestItem, bx + 30, by + 20);
      this.ui.pushFeed(`精英之王宝箱 · 金币 +${chestGold} · 恩赐 +1 · 史诗装备 ×1`, COLORS.goldBright);
      this.audio.play('rare');
    }
    // 灵火推车：推车首领伏诛后额外推进进度并回复灵火。
    if (this.isEscortPushActive() && this.escortPush && boss.kind === rules.escortPush.bossKind && !this.escortPush.bossKilled) {
      const bonus = escortOnBossKilled(this.escortPush, rules.escortPush);
      this.escortPush.progress = Math.min(1, this.escortPush.progress + bonus.progressBonus);
      if (this.flame) this.flame.hp = Math.min(this.flame.maxHp, this.flame.hp + Math.round(this.flame.maxHp * bonus.flameHealPct));
      this.ui.pushFeed(`推车首领伏诛 · 进度 +${Math.round(bonus.progressBonus * 100)}% · 灵火回复 ${Math.round(bonus.flameHealPct * 100)}%`, COLORS.teal);
    }
    // 搜打撤：猎场主伏诛额外授予高稀有度装备与金币，并把一处未搜刮点升格为传说宝箱。
    if (this.isExtractionMode() && boss.kind === 'houndmaster') this.onExtractionHoundmasterKilled(boss);
    this.clearDelay = 1.6;
    // 图鉴与成就：记录已讨伐首领种类，并同步累计总击杀以即时判定累计击杀类成就。
    if (!this.previewMode) {
      this.metaProgress.bossKills[boss.kind] = (this.metaProgress.bossKills[boss.kind] ?? 0) + 1;
      this.metaProgress.totalKills += 1;
    }
    this.checkAchievements();
    // 双王车轮战：队列中的下一位首领在双王均已陨落后登场；连战规则组开启时按转场延时登场，否则立即登场。
    if (!this.boss && !this.twinPartner && this.bossQueue.length > 0 && this.state !== 'victory' && this.state !== 'gameover' && this.state !== 'title') {
      if (this.isBossRushGroupActive()) {
        this.bossTransitionT = Math.max(0.1, rules.bossRush.bossRushTransitionSeconds);
        this.ui.pushFeed('下一场首领即将登场 · 利用间隙调整站位', COLORS.gold);
      } else {
        const next = this.bossQueue.shift();
        if (next) this.spawnBoss(next);
      }
    }
  }

  // 掉落首领战利品：覆盖多个部位的高品质装备与大量金币，并偏向当前套装以帮助凑齐五件。
  private dropBossLoot(x: number, y: number, kind: BossKind): void {
    const loot = this.config.loot;
    const def = this.config.bosses[kind];
    const slots = this.rng.shuffle([...SLOT_ORDER]);
    const count = clamp(Math.round(loot.bossItemCount), 1, 12);
    // 掉落强化：首领第一件战利品的最稀有度按 bossMinRarity / finalBossMinRarity 抬升（旧路径 bossFloor 为 0）。
    const lootRules = activeLootRules(this.config.rules);
    const isFinalBoss = this.config.rules.mode !== 'endless' && this.wave >= this.totalWaves();
    const bossFloor = lootRules ? bossMinRarity(isFinalBoss, lootRules) : 0;
    for (let index = 0; index < count; index += 1) {
      // 掉落强化生效时，首件战利品稀有度直接取小首领/终局首领最低稀有度，其余件沿用逐件递减曲线。
      let minRarity = index === 0 && lootRules ? bossFloor : (clamp(Math.floor(4 - index * 0.6), 0, 4) as Rarity);
      const slot = index < slots.length ? slots[index] : undefined;
      const item = generateLootItem(this.rng, Math.min(24, this.wave + 1), loot.bossLuck + Math.max(0, this.ruleBonus.lootLuck ?? 0), minRarity, slot, this.config, this.lootGenOptions());
      this.spawnItemPickup(item, x + this.rng.range(-34, 34), y + this.rng.range(-26, 26));
    }
    const total = Math.round((def.xp * 1.15 + 20) * loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult());
    const coins = 10;
    for (let index = 0; index < coins; index += 1) {
      this.spawnGoldPickup(x + this.rng.range(-40, 40), y + this.rng.range(-30, 30), Math.max(1, Math.round(total / coins)));
    }
  }

  // 从场景与数组中移除指定怪物留下的地面陷阱。
  private removeHazardsBySource(sourceId: number): void {
    for (let index = this.hazards.length - 1; index >= 0; index -= 1) {
      const hazard = this.hazards[index];
      if (hazard.sourceId !== sourceId) continue;
      this.destroyHazardAt(index);
    }
  }

  // 摧毁指定下标的地面陷阱及其显示对象。
  private destroyHazardAt(index: number): void {
    const hazard = this.hazards[index];
    if (!hazard) return;
    if (hazard.view.parent) hazard.view.parent.removeChild(hazard.view);
    hazard.view.destroy({ children: true });
    this.hazards.splice(index, 1);
  }

  // 销毁所有敌方弹幕，首领陨落时用于清场。
  private clearEnemyBullets(): void {
    for (let index = this.bullets.length - 1; index >= 0; index -= 1) {
      const bullet = this.bullets[index];
      if (!bullet || bullet.source !== 'enemy') continue;
      this.removeBulletAt(index);
    }
  }

  // 更新单只怪物的AI状态机：追击、蓄力、攻击与恢复。
  private updateEnemy(enemy: Enemy, dt: number): void {
    if (!enemy.alive) return;
    // 塔防路径怪：走专用路径推进逻辑，不进入通用追击/攻击状态机。
    if (enemy.laneKind && this.isTowerMode()) {
      this.updateLaneEnemy(enemy, dt);
      return;
    }
    enemy.bob += dt;
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.attackCd = Math.max(0, enemy.attackCd - dt * this.enemyAttackSpeedFactor());
    enemy.specialCd = Math.max(0, enemy.specialCd - dt);
    enemy.strafeT -= dt;
    enemy.x += enemy.knockX * dt;
    enemy.y += enemy.knockY * dt;
    const decay = Math.exp(-9 * dt);
    enemy.knockX *= decay;
    enemy.knockY *= decay;
    enemy.slowT = Math.max(0, enemy.slowT - dt);
    enemy.exposedT = Math.max(0, enemy.exposedT - dt);
    enemy.hasteT = Math.max(0, (enemy.hasteT ?? 0) - dt);
    // 护盾词缀：脱战计时结束后缓慢回复护盾。
    if (this.enemyHasAffix(enemy, 'shielded') && enemy.shieldMax > 0 && enemy.shield < enemy.shieldMax) {
      enemy.shieldT = Math.max(0, enemy.shieldT - dt);
      if (enemy.shieldT <= 0) enemy.shield = Math.min(enemy.shieldMax, enemy.shield + enemy.shieldMax * 0.25 * dt);
    }
    // 霜息五件套：霜冻减速幅度提升，移速降至 40%；技能减速（slowPct）可与霜冻叠加取更慢者。
    const frostSlowFactor = this.setTier('frost') >= 5 ? 0.4 : 0.55;
    const slowFactor = enemy.slowPct !== undefined ? Math.min(frostSlowFactor, 1 - enemy.slowPct) : frostSlowFactor;
    const hasteFactor = (enemy.hasteT ?? 0) > 0 ? 1.5 : 1;
    const moveSpeed = enemy.speed * (enemy.slowT > 0 ? slowFactor : 1) * hasteFactor;

    const p = this.getEnemyTarget();
    const dx = p.x - enemy.x;
    const dy = p.y - enemy.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = dy / d;
    // 蓄力期间锁定瞄准方向，确保地面预警线、武器朝向与最终弹道一致。
    if (enemy.state !== 'windup') {
      enemy.aimAngle = Math.atan2(dy, dx);
    }

    if (enemy.state === 'spawn') {
      enemy.stateT += dt;
      if (enemy.stateT >= enemy.stateDur) {
        enemy.state = 'chase';
        enemy.stateT = 0;
      }
    } else if (enemy.state === 'windup') {
      enemy.stateT += dt;
      if (enemy.type === 'bomber') {
        enemy.fuseT += dt;
        // 用固定节拍替代逐帧概率判定，保证同种子在不同帧率下消耗相同的随机数。
        enemy.sparkT -= dt;
        if (enemy.sparkT <= 0) {
          enemy.sparkT = 0.075;
          this.emitSparks(enemy.x + randomRange(-12, 12), enemy.y + randomRange(-12, 12), 1, COLORS.emberHot, 120);
        }
      }
      if (enemy.stateT >= enemy.stateDur) {
        this.executeEnemyAttack(enemy);
        if (!enemy.alive) return;
      }
    } else if (enemy.state === 'recover') {
      enemy.stateT += dt;
      if (enemy.stateT >= enemy.stateDur) {
        enemy.state = 'chase';
        enemy.stateT = 0;
      }
    } else {
      switch (enemy.type) {
        case 'crawler': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 72 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.34);
            break;
          }
          const backoff = enemy.attackCd > 0 && d < 56 ? -0.45 : 1;
          enemy.x += nx * moveSpeed * backoff * dt;
          enemy.y += ny * moveSpeed * backoff * dt;
          break;
        }
        case 'runner': {
          // 疾行蛛：高速贴身追击，近身后快速啄咬一次。
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 62 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.22);
            break;
          }
          const backoff = enemy.attackCd > 0 && d < 46 ? -0.35 : 1;
          enemy.x += nx * moveSpeed * backoff * dt;
          enemy.y += ny * moveSpeed * backoff * dt;
          break;
        }
        case 'shieldbearer': {
          // 持盾卫：举盾稳步压近，近身后盾击造成伤害与击退。
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 74 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.42);
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'swarmling': {
          // 虫群幼体：成群高速贴脸，单次伤害低但出手频繁。
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 54 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.2);
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'leaper': {
          // 跃击者：普通追击，特殊冷却归零后蓄力并朝目标方向跃出 120 像素。
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.specialCd <= 0 && d <= 320 && p.alive) {
            enemy.specialCd = 3.0;
            this.startEnemyWindup(enemy, 0.42);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * 128,
              enemy.y + Math.sin(enemy.aimAngle) * 128,
              0x6fe0a8,
              0.42,
            );
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'sapper': {
          // 非塔防玩法中的爆破工：只抱着炸药追向主角，不发动常规攻击。
          enemy.face = dx >= 0 ? 1 : -1;
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'lampkiller': {
          // 熄灯者：在射程内向灵火喷出灯焰弹；玩家进入 120px 内时朝反方向跃开 90px 并逃跑 1.2 秒。
          const lampRange = this.config.enemies.lampkiller?.attackRange ?? 260;
          const px = this.player.x - enemy.x;
          const py = this.player.y - enemy.y;
          const pd = Math.hypot(px, py) || 1;
          enemy.face = dx >= 0 ? 1 : -1;
          if (pd <= 120 && enemy.specialCd <= 0) {
            enemy.x = clamp(enemy.x - (px / pd) * 90, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
            enemy.y = clamp(enemy.y - (py / pd) * 90, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
            enemy.fleeT = 1.2;
            enemy.specialCd = 2.2;
            this.addFloatText(enemy.x, enemy.y - enemy.r - 14, '惊退', 'info');
            this.emitSparks(enemy.x, enemy.y, 6, 0x8fb8ff, 160);
            break;
          }
          if ((enemy.fleeT ?? 0) > 0) {
            enemy.fleeT = Math.max(0, (enemy.fleeT ?? 0) - dt);
            enemy.x -= (px / pd) * moveSpeed * 1.15 * dt;
            enemy.y -= (py / pd) * moveSpeed * 1.15 * dt;
            break;
          }
          if (enemy.attackCd <= 0 && d <= lampRange && p.alive) {
            const windup = 0.42;
            this.startEnemyWindup(enemy, windup);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * (lampRange + 20),
              enemy.y + Math.sin(enemy.aimAngle) * (lampRange + 20),
              0x8fb8ff,
              windup,
            );
            break;
          }
          if (d > lampRange * 0.9) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else if (d < 150) {
            enemy.x -= nx * moveSpeed * 0.85 * dt;
            enemy.y -= ny * moveSpeed * 0.85 * dt;
          }
          break;
        }
        case 'bannerman': {
          // 持旗手：优先冲向最近的未占据点插旗驻守，玩家贴近时挥旗近战。
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 70 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.4);
            break;
          }
          const zoneTarget = this.config.rules.mode === 'capture' ? this.nearestCaptureZone(enemy.x, enemy.y) : null;
          if (zoneTarget) {
            const zx = zoneTarget.x - enemy.x;
            const zy = zoneTarget.y - enemy.y;
            const zd = Math.hypot(zx, zy) || 1;
            if (zd > zoneTarget.r * 0.55) {
              enemy.face = zx >= 0 ? 1 : -1;
              enemy.x += (zx / zd) * moveSpeed * 1.1 * dt;
              enemy.y += (zy / zd) * moveSpeed * 1.1 * dt;
            } else {
              // 已在据点圈内驻守：缓慢贴近主角保持压力。
              enemy.x += nx * moveSpeed * 0.25 * dt;
              enemy.y += ny * moveSpeed * 0.25 * dt;
            }
          } else {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          }
          break;
        }
        case 'hexpriest': {
          // 咒术祭司：保持中远距离念咒，蓄力后朝主角射出附带咒痕的咒弹。
          enemy.face = dx >= 0 ? 1 : -1;
          const hexRange = this.config.enemies.hexpriest?.attackRange ?? 300;
          if (enemy.attackCd <= 0 && d <= hexRange && p.alive) {
            const windup = 0.5;
            this.startEnemyWindup(enemy, windup);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * (hexRange + 20),
              enemy.y + Math.sin(enemy.aimAngle) * (hexRange + 20),
              0xb45cff,
              windup,
            );
            break;
          }
          if (d < 180) {
            enemy.x -= nx * moveSpeed * 1.05 * dt;
            enemy.y -= ny * moveSpeed * 1.05 * dt;
          } else if (d > hexRange * 0.9) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else {
            enemy.x += -ny * enemy.strafeDir * moveSpeed * 0.45 * dt;
            enemy.y += nx * enemy.strafeDir * moveSpeed * 0.45 * dt;
            if (enemy.strafeT <= 0) {
              enemy.strafeT = this.rng.range(1.2, 2.8);
              enemy.strafeDir *= -1;
            }
          }
          break;
        }
        case 'archer': {
          enemy.face = Math.cos(enemy.aimAngle) >= 0 ? 1 : -1;
          if (enemy.attackCd <= 0 && d <= 540) {
            this.startEnemyWindup(enemy, 0.52);
            this.spawnTelegraphLine(enemy.x, enemy.y - 4, enemy.x + Math.cos(enemy.aimAngle) * 660, enemy.y + Math.sin(enemy.aimAngle) * 660, 0xffcf8f, 0.52);
            break;
          }
          if (d < 260) {
            enemy.x -= nx * moveSpeed * 1.1 * dt;
            enemy.y -= ny * moveSpeed * 1.1 * dt;
          } else if (d > 440) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else {
            enemy.x += -ny * enemy.strafeDir * moveSpeed * 0.58 * dt;
            enemy.y += nx * enemy.strafeDir * moveSpeed * 0.58 * dt;
            if (enemy.strafeT <= 0) {
              enemy.strafeT = this.rng.range(1.1, 2.9);
              enemy.strafeDir *= -1;
            }
          }
          break;
        }
        case 'brute': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 160 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.85);
            this.addHazard({
              mode: 'explode',
              sub: 'slam',
              x: enemy.x,
              y: enemy.y + 8,
              r: 124,
              delay: 0.85,
              damage: enemy.damage,
              color: COLORS.ember,
              sourceId: enemy.id,
            });
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'bomber': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 86 && enemy.attackCd <= 0) {
            enemy.fuseT = 0;
            this.startEnemyWindup(enemy, 0.62);
            this.addHazard({
              mode: 'explode',
              sub: 'bomb',
              x: enemy.x,
              y: enemy.y,
              r: 106,
              delay: 0.62,
              damage: enemy.damage,
              color: COLORS.ember,
              sourceId: enemy.id,
            });
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'assassin': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.attackCd <= 0 && d <= 330 && p.alive) {
            this.startEnemyWindup(enemy, 0.42);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * 210,
              enemy.y + Math.sin(enemy.aimAngle) * 210,
              0x5fe3d4,
              0.42,
            );
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'shaman': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.specialCd <= 0 && p.alive) {
            this.castShamanHeal(enemy);
            break;
          }
          if (enemy.attackCd <= 0 && d <= 540 && p.alive) {
            this.startEnemyWindup(enemy, 0.58);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * 560,
              enemy.y + Math.sin(enemy.aimAngle) * 560,
              0xb45cff,
              0.58,
            );
            break;
          }
          if (d < 250) {
            enemy.x -= nx * moveSpeed * 1.05 * dt;
            enemy.y -= ny * moveSpeed * 1.05 * dt;
          } else if (d > 430) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else {
            enemy.x += -ny * enemy.strafeDir * moveSpeed * 0.5 * dt;
            enemy.y += nx * enemy.strafeDir * moveSpeed * 0.5 * dt;
            if (enemy.strafeT <= 0) {
              enemy.strafeT = this.rng.range(1.1, 2.9);
              enemy.strafeDir *= -1;
            }
          }
          break;
        }
        case 'flyer': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.attackCd <= 0 && d <= 520) {
            this.startEnemyWindup(enemy, 0.4);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * 560,
              enemy.y + Math.sin(enemy.aimAngle) * 560,
              0x8fb8ff,
              0.4,
            );
            break;
          }
          if (d < 240) {
            enemy.x -= nx * moveSpeed * 1.15 * dt;
            enemy.y -= ny * moveSpeed * 1.15 * dt;
          } else if (d > 420) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else {
            enemy.x += -ny * enemy.strafeDir * moveSpeed * 0.75 * dt;
            enemy.y += nx * enemy.strafeDir * moveSpeed * 0.75 * dt;
            if (enemy.strafeT <= 0) {
              enemy.strafeT = this.rng.range(0.9, 2.2);
              enemy.strafeDir *= -1;
            }
          }
          break;
        }
        case 'totem': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.specialCd <= 0) this.castTotemSummon(enemy);
          break;
        }
        case 'chipImp': {
          // 骰子小鬼：贴身追击，靠近主角且掷骰冷却归零时掷骰决定行动（爪击 / 加速 / 偷金币 / 自爆）。
          enemy.face = dx >= 0 ? 1 : -1;
          if (enemy.specialCd <= 0 && d <= 96) {
            this.rollChipImpDie(enemy);
            break;
          }
          enemy.x += nx * moveSpeed * dt;
          enemy.y += ny * moveSpeed * dt;
          break;
        }
        case 'cardShark': {
          // 牌桌恶棍：射程内蓄力掷出飞牌，过远前压、贴近后撤、中距横向游走。
          enemy.face = dx >= 0 ? 1 : -1;
          const cardRange = this.config.enemies.cardShark?.attackRange ?? 320;
          if (enemy.attackCd <= 0 && d <= cardRange && p.alive) {
            const windup = 0.45;
            this.startEnemyWindup(enemy, windup);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * (cardRange + 30),
              enemy.y + Math.sin(enemy.aimAngle) * (cardRange + 30),
              0xd68cff,
              windup,
            );
            break;
          }
          if (d < 180) {
            enemy.x -= nx * moveSpeed * dt;
            enemy.y -= ny * moveSpeed * dt;
          } else if (d > cardRange * 0.9) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else {
            enemy.x += -ny * enemy.strafeDir * moveSpeed * 0.5 * dt;
            enemy.y += nx * enemy.strafeDir * moveSpeed * 0.5 * dt;
            if (enemy.strafeT <= 0) {
              enemy.strafeT = this.rng.range(1.1, 2.6);
              enemy.strafeDir *= -1;
            }
          }
          break;
        }
        case 'splitter': {
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 80 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.42);
            break;
          }
          const hop = 1 + 0.18 * Math.pow(Math.abs(Math.sin(enemy.bob * 5.2)), 2);
          enemy.x += nx * moveSpeed * hop * dt;
          enemy.y += ny * moveSpeed * hop * dt;
          break;
        }
        case 'hound': {
          // 猎犬：高速直扑主角；主角正在搜刮读条时扑击更凶，逼近后蓄力扑咬。
          enemy.face = dx >= 0 ? 1 : -1;
          if (d <= 76 && enemy.attackCd <= 0) {
            this.startEnemyWindup(enemy, 0.3);
            break;
          }
          const lunge = this.extractionChannel?.kind === 'loot' ? 1.25 : 1;
          enemy.x += nx * moveSpeed * lunge * dt;
          enemy.y += ny * moveSpeed * lunge * dt;
          break;
        }
        case 'gunner': {
          // 枪手：在射程内架枪瞄准并沿预警线开枪，过远前压、贴近后撤，射程中段原地站桩。
          enemy.face = dx >= 0 ? 1 : -1;
          const gunRange = this.config.enemies.gunner?.attackRange ?? 360;
          if (enemy.attackCd <= 0 && d <= gunRange && p.alive) {
            const windup = 0.55;
            this.startEnemyWindup(enemy, windup);
            this.spawnTelegraphLine(
              enemy.x,
              enemy.y - 4,
              enemy.x + Math.cos(enemy.aimAngle) * gunRange * 1.06,
              enemy.y + Math.sin(enemy.aimAngle) * gunRange * 1.06,
              0xffc36b,
              windup,
            );
            break;
          }
          if (d > gunRange * 0.92) {
            enemy.x += nx * moveSpeed * dt;
            enemy.y += ny * moveSpeed * dt;
          } else if (d < 150) {
            enemy.x -= nx * moveSpeed * 0.8 * dt;
            enemy.y -= ny * moveSpeed * 0.8 * dt;
          }
          break;
        }
        case 'scavenger': {
          // 拾荒鼠：先叼走场上最近的装备或金币掉落，得手后直奔最近场地边缘逃窜；无物可偷时游荡。
          const haul = Boolean(enemy.carriedItem) || (enemy.carriedGold ?? 0) > 0;
          if (!haul) {
            let target: Pickup | null = null;
            let bestDist = Infinity;
            for (const pickup of this.pickups) {
              if (pickup.dead || (pickup.kind !== 'item' && pickup.kind !== 'gold')) continue;
              const pd = dist(enemy.x, enemy.y, pickup.x, pickup.y);
              if (pd < bestDist) {
                bestDist = pd;
                target = pickup;
              }
            }
            if (target) {
              const tx = target.x - enemy.x;
              const ty = target.y - enemy.y;
              const td = Math.hypot(tx, ty) || 1;
              enemy.face = tx >= 0 ? 1 : -1;
              enemy.x += (tx / td) * moveSpeed * dt;
              enemy.y += (ty / td) * moveSpeed * dt;
              if (td <= 24) {
                const pickupIndex = this.pickups.indexOf(target);
                if (pickupIndex >= 0) {
                  if (target.kind === 'item' && target.item) enemy.carriedItem = target.item;
                  else enemy.carriedGold = target.value;
                  this.removePickupAt(pickupIndex);
                  this.addFloatText(enemy.x, enemy.y - 26, '偷到了！', 'info');
                  this.audio.play('pickup');
                }
              }
            } else if (d > 240) {
              // 没有可偷的掉落时缓慢朝主角游荡，保持在场内制造压力。
              enemy.face = dx >= 0 ? 1 : -1;
              enemy.x += nx * moveSpeed * 0.35 * dt;
              enemy.y += ny * moveSpeed * 0.35 * dt;
            }
            break;
          }
          // 叼着战利品逃向最近的场地边缘，抵达边界即带着东西逃走。
          const edges = [
            { d: enemy.x - FIELD.left, tx: FIELD.left - 20, ty: enemy.y },
            { d: FIELD.right - enemy.x, tx: FIELD.right + 20, ty: enemy.y },
            { d: enemy.y - FIELD.top, tx: enemy.x, ty: FIELD.top - 20 },
            { d: FIELD.bottom - enemy.y, tx: enemy.x, ty: FIELD.bottom + 20 },
          ];
          edges.sort((a, b) => a.d - b.d);
          const edge = edges[0];
          const ex = edge.tx - enemy.x;
          const ey = edge.ty - enemy.y;
          const ed = Math.hypot(ex, ey) || 1;
          enemy.face = ex >= 0 ? 1 : -1;
          enemy.x += (ex / ed) * moveSpeed * 1.2 * dt;
          enemy.y += (ey / ed) * moveSpeed * 1.2 * dt;
          if (edge.d <= enemy.r + 8) this.escapeScavenger(enemy);
          break;
        }
      }
    }
    enemy.x = clamp(enemy.x, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
    enemy.y = clamp(enemy.y, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
    this.updateEnemyVisual(enemy, dt);
  }

  // 让怪物进入蓄力前摇状态。
  private startEnemyWindup(enemy: Enemy, duration: number): void {
    enemy.state = 'windup';
    enemy.stateT = 0;
    enemy.stateDur = duration;
    enemy.castHeal = false;
  }

  // 怪物蓄力结束后执行对应攻击或自爆。
  private executeEnemyAttack(enemy: Enemy): void {
    const p = this.getEnemyTarget();
    if (enemy.type === 'crawler') {
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;
      enemy.x += nx * 16;
      enemy.y += ny * 16;
      const nx2 = p.x - enemy.x;
      const ny2 = p.y - enemy.y;
      const d2 = Math.hypot(nx2, ny2) || 1;
      if (d2 <= 60 + enemy.r) {
        const hit = this.damageEnemyTarget(enemy.damage);
        if (hit && !this.isDefendingCore()) {
          this.player.knockX += (nx2 / d2) * 230;
          this.player.knockY += (ny2 / d2) * 230;
        }
      }
      this.spawnSlashFx(enemy.x, enemy.y, Math.atan2(ny2, nx2), 54, 1.5, 0xff8a7a, enemy.face, false, false);
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.24;
      enemy.attackCd = 1.0 * this.rng.range(0.9, 1.15);
    } else if (enemy.type === 'archer') {
      const x = enemy.x + Math.cos(enemy.aimAngle) * 24;
      const y = enemy.y - 4 + Math.sin(enemy.aimAngle) * 24;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 330, enemy.damage, 'arrow', 0xffe0a8, 7);
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.22;
      enemy.attackCd = 1.85 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'brute') {
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.35;
      enemy.attackCd = 3.0 * this.rng.range(0.92, 1.1);
    } else if (enemy.type === 'assassin') {
      const angle = enemy.aimAngle;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const dashLen = 190;
      const sx = enemy.x;
      const sy = enemy.y;
      const ex = clamp(sx + ux * dashLen, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
      const ey = clamp(sy + uy * dashLen, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
      // 计算主角到突刺路径的最短距离，命中则造成伤害与击退。
      const segX = ex - sx;
      const segY = ey - sy;
      const segLen = Math.hypot(segX, segY) || 1;
      const proj = clamp(((p.x - sx) * segX + (p.y - sy) * segY) / (segLen * segLen), 0, 1);
      const cx = sx + segX * proj;
      const cy = sy + segY * proj;
      const hitDist = Math.hypot(p.x - cx, p.y - cy);
      this.spawnSlashFx(cx, cy, angle, 46, TAU, 0x5fe3d4, 1, false, true);
      this.emitSparks(ex, ey, 8, 0x5fe3d4, 220, angle, 1.2);
      enemy.x = ex;
      enemy.y = ey;
      if (hitDist <= enemy.r + 20) {
        const hit = this.damageEnemyTarget(enemy.damage);
        if (hit && !this.isDefendingCore()) {
          this.player.knockX += ux * 260;
          this.player.knockY += uy * 260;
        }
      }
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.32;
      enemy.attackCd = 2.4 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'shaman') {
      const x = enemy.x + Math.cos(enemy.aimAngle) * 26;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 26;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 250, enemy.damage, 'orb', 0xb45cff, 10);
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.3;
      enemy.attackCd = 2.25 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'flyer') {
      const x = enemy.x + Math.cos(enemy.aimAngle) * 22;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 22;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 360, enemy.damage, 'arrow', 0x8fb8ff, 7);
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.2;
      enemy.attackCd = 1.65 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'splitter') {
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;
      enemy.x += nx * 14;
      enemy.y += ny * 14;
      const nx2 = p.x - enemy.x;
      const ny2 = p.y - enemy.y;
      const d2 = Math.hypot(nx2, ny2) || 1;
      if (d2 <= 64 + enemy.r) {
        const hit = this.damageEnemyTarget(enemy.damage);
        if (hit && !this.isDefendingCore()) {
          this.player.knockX += (nx2 / d2) * 200;
          this.player.knockY += (ny2 / d2) * 200;
        }
      }
      this.spawnSlashFx(enemy.x, enemy.y, Math.atan2(ny2, nx2), 56, 1.6, 0x9b7bff, enemy.face, false, false);
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.28;
      enemy.attackCd = 1.15 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'totem') {
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.3;
      enemy.attackCd = 1.2;
    } else if (enemy.type === 'hound') {
      // 猎犬扑咬：向前扑出一小段距离，命中则造成伤害并击退主角。
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;
      enemy.x += nx * 20;
      enemy.y += ny * 20;
      const nx2 = p.x - enemy.x;
      const ny2 = p.y - enemy.y;
      const d2 = Math.hypot(nx2, ny2) || 1;
      if (d2 <= 62 + enemy.r) {
        const hit = this.damageEnemyTarget(enemy.damage);
        if (hit && !this.isDefendingCore()) {
          this.player.knockX += (nx2 / d2) * 240;
          this.player.knockY += (ny2 / d2) * 240;
        }
      }
      this.spawnSlashFx(enemy.x, enemy.y, Math.atan2(ny2, nx2), 50, 1.4, 0xb5651d, enemy.face, false, false);
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.22;
      enemy.attackCd = 1.1 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'gunner') {
      // 枪手开火：沿蓄力期间锁定的瞄准方向发射高速弹丸。
      const gunRange = this.config.enemies.gunner?.attackRange ?? 360;
      const x = enemy.x + Math.cos(enemy.aimAngle) * 26;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 26;
      this.fireEnemyBullet(x, y, enemy.aimAngle, Math.max(420, gunRange * 1.25), enemy.damage, 'arrow', 0xffc36b, 6);
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.24;
      enemy.attackCd = (this.config.enemies.gunner?.attackInterval || 1.4) * this.rng.range(0.92, 1.1);
    } else if (enemy.type === 'cardShark') {
      // 牌桌恶棍掷出飞牌：沿蓄力期间锁定的方向抛出紫色光牌。
      const x = enemy.x + Math.cos(enemy.aimAngle) * 24;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 24;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 360, enemy.damage, 'arrow', 0xd68cff, 8);
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.24;
      enemy.attackCd = (this.config.enemies.cardShark?.attackInterval || 1.5) * this.rng.range(0.92, 1.1);
    } else if (enemy.type === 'runner' || enemy.type === 'swarmling' || enemy.type === 'shieldbearer' || enemy.type === 'bannerman') {
      // 近战快攻/重击型（疾行蛛 / 虫群幼体 / 持盾卫 / 持旗手）：小幅前冲后按各自范围判定命中并击退。
      const melee =
        enemy.type === 'runner'
          ? { lunge: 14, reach: 56, knock: 170, recover: 0.18, cd: 0.85, color: 0x8fd16b }
          : enemy.type === 'swarmling'
            ? { lunge: 10, reach: 48, knock: 120, recover: 0.16, cd: 0.9, color: 0x9be37a }
            : enemy.type === 'shieldbearer'
              ? { lunge: 16, reach: 68, knock: 240, recover: 0.3, cd: 1.3, color: 0x9aa7b8 }
              : { lunge: 14, reach: 64, knock: 200, recover: 0.28, cd: 1.15, color: 0xe8c35a };
      const dx = p.x - enemy.x;
      const dy = p.y - enemy.y;
      const d = Math.hypot(dx, dy) || 1;
      const nx = dx / d;
      const ny = dy / d;
      enemy.x += nx * melee.lunge;
      enemy.y += ny * melee.lunge;
      const nx2 = p.x - enemy.x;
      const ny2 = p.y - enemy.y;
      const d2 = Math.hypot(nx2, ny2) || 1;
      if (d2 <= melee.reach + enemy.r) {
        const hit = this.damageEnemyTarget(enemy.damage);
        if (hit && !this.isDefendingCore() && !this.isEscorting()) {
          this.player.knockX += (nx2 / d2) * melee.knock;
          this.player.knockY += (ny2 / d2) * melee.knock;
        }
      }
      this.spawnSlashFx(enemy.x, enemy.y, Math.atan2(ny2, nx2), 54, 1.5, melee.color, enemy.face, false, false);
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = melee.recover;
      enemy.attackCd = melee.cd * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'leaper') {
      // 跃击者：沿蓄力锁定方向跃出 120px，对路径附近的当前目标造成伤害。
      const angle = enemy.aimAngle;
      const sx = enemy.x;
      const sy = enemy.y;
      const ex = clamp(sx + Math.cos(angle) * 120, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
      const ey = clamp(sy + Math.sin(angle) * 120, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
      const segX = ex - sx;
      const segY = ey - sy;
      const segLen = Math.hypot(segX, segY) || 1;
      const proj = clamp(((p.x - sx) * segX + (p.y - sy) * segY) / (segLen * segLen), 0, 1);
      const cx = sx + segX * proj;
      const cy = sy + segY * proj;
      const hitDist = Math.hypot(p.x - cx, p.y - cy);
      this.spawnRingFx(ex, ey, 0x6fe0a8, 10, 38, 4, 0.26);
      this.emitSparks(ex, ey, 8, 0x6fe0a8, 220, angle, 1.2);
      enemy.x = ex;
      enemy.y = ey;
      if (hitDist <= enemy.r + 24) this.damageEnemyTarget(enemy.damage);
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.28;
      enemy.attackCd = 0.9 * this.rng.range(0.9, 1.12);
    } else if (enemy.type === 'sapper') {
      // 非塔防爆破工不会进入攻击分支；兜底回到追击状态避免误触发死亡结算。
      enemy.state = 'chase';
      enemy.stateT = 0;
    } else if (enemy.type === 'lampkiller') {
      // 熄灯者向灵火喷出灯焰弹：护送玩法中只与灵火结算碰撞，不伤害挡在途中的主角。
      const x = enemy.x + Math.cos(enemy.aimAngle) * 22;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 22;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 300, enemy.damage, 'ember', 0x8fb8ff, 8, { targetFlame: this.isEscorting() });
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.24;
      enemy.attackCd = (this.config.enemies.lampkiller?.attackInterval || 2) * this.rng.range(0.92, 1.1);
    } else if (enemy.type === 'hexpriest') {
      // 咒术祭司射出咒弹：命中主角时叠加一层咒痕。
      const x = enemy.x + Math.cos(enemy.aimAngle) * 24;
      const y = enemy.y - 6 + Math.sin(enemy.aimAngle) * 24;
      this.fireEnemyBullet(x, y, enemy.aimAngle, 280, enemy.damage, 'orb', 0xb45cff, 9, { curseMark: true });
      this.audio.play('shoot');
      enemy.state = 'recover';
      enemy.stateT = 0;
      enemy.stateDur = 0.26;
      enemy.attackCd = (this.config.enemies.hexpriest?.attackInterval || 1.6) * this.rng.range(0.92, 1.1);
    } else {
      this.dieEnemy(enemy, { preserveHazards: true });
    }
  }

  // 拾荒鼠叼着战利品逃出场地：不结算击杀奖励，直接移除并提示丢失。
  private escapeScavenger(enemy: Enemy): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    if (enemy.vis.view.parent) {
      enemy.vis.view.parent.removeChild(enemy.vis.view);
      enemy.vis.view.destroy({ children: true });
    }
    this.emitSparks(enemy.x, enemy.y, 8, 0xc9a86a, 180);
    const lost = enemy.carriedItem ? `${enemy.carriedItem.name}` : `金币 ${enemy.carriedGold ?? 0}`;
    this.ui.pushFeed(`拾荒鼠叼着 ${lost} 逃出了猎场`, COLORS.muted);
  }

  // 骰子小鬼掷骰（1–6）：1–2 近身爪击、3–4 自身加速 2 秒、5 偷 5 金币、6 自爆（14 伤并掉 10 金币）。
  private rollChipImpDie(enemy: Enemy): void {
    const p = this.player;
    const roll = this.rng.int(1, 6);
    enemy.specialCd = GAMBLE_CHIPIMP_ROLL_INTERVAL;
    enemy.attackCd = Math.max(enemy.attackCd, 0.5);
    const label = (text: string): void => {
      this.addFloatText(enemy.x, enemy.y - enemy.r - 16, `骰 ${roll} · ${text}`, 'info');
    };
    if (roll <= 2) {
      // 1–2：近身爪击（贴近时造成一次普攻伤害）。
      label('爪击');
      const hit = dist(enemy.x, enemy.y, p.x, p.y) <= 78 + enemy.r ? this.damageEnemyTarget(enemy.damage) : false;
      this.spawnSlashFx(enemy.x, enemy.y, enemy.aimAngle, 46, 1.4, 0xffb36b, enemy.face, false, false);
      if (hit && !this.isDefendingCore() && !this.isEscorting()) {
        const dx = p.x - enemy.x;
        const dy = p.y - enemy.y;
        const d = Math.hypot(dx, dy) || 1;
        this.player.knockX += (dx / d) * 160;
        this.player.knockY += (dy / d) * 160;
      }
      return;
    }
    if (roll <= 4) {
      // 3–4：自身加速 2 秒（移速 ×1.5）。
      enemy.hasteT = 2;
      label('加速');
      this.spawnRingFx(enemy.x, enemy.y, 0xc58bff, 10, 56, 3, 0.3);
      return;
    }
    if (roll === 5) {
      // 5：偷 5 金币，记在身上，击杀后掉回地面。
      const steal = Math.min(Math.max(0, p.gold), 5);
      if (steal > 0) {
        p.gold -= steal;
        enemy.carriedGold = (enemy.carriedGold ?? 0) + steal;
        label(`偷走 ${steal} 金币`);
        this.addFloatText(p.x, p.y - 42, `-${steal}`, 'player');
      } else {
        label('没偷到金币');
      }
      return;
    }
    // 6：自爆——0.35 秒后 92 半径爆炸（14 伤 × 波次成长），原地掉 10 金币；自身不结算击杀奖励。
    label('自爆');
    this.addHazard({
      mode: 'explode',
      sub: 'bomb',
      x: enemy.x,
      y: enemy.y,
      r: 92,
      delay: 0.35,
      damage: Math.max(1, Math.round(enemy.damage * GAMBLE_CHIPIMP_SELF_DESTRUCT_DMG_RATIO)),
      color: 0xff8a5c,
      sourceId: enemy.id,
    });
    this.spawnGoldPickup(enemy.x, enemy.y, GAMBLE_CHIPIMP_SELF_DESTRUCT_GOLD);
    const carried = enemy.carriedGold ?? 0;
    if (carried > 0) {
      this.spawnGoldPickup(enemy.x, enemy.y, carried);
      enemy.carriedGold = 0;
    }
    this.dieEnemy(enemy, { preserveHazards: true, noRewards: true });
  }

  // 唤魔图腾吟唱召唤：在自身周围召出爪牙，同屏怪物过多时顺延下一次召唤。
  private castTotemSummon(enemy: Enemy): void {
    enemy.specialCd = 6.2 * this.rng.range(0.9, 1.12);
    if (this.aliveEnemyCount() >= 30) return;
    this.spawnRingFx(enemy.x, enemy.y, 0xb45cff, 18, 120, 4, 0.45);
    this.audio.play('portal');
    const types: EnemyType[] = ['crawler', 'crawler', 'bomber'];
    const count = this.wave >= 5 ? 3 : 2;
    for (let index = 0; index < count; index += 1) {
      const angle = this.rng.range(0, TAU);
      const cx = clamp(enemy.x + Math.cos(angle) * 46, FIELD.left + 30, FIELD.right - 30);
      const cy = clamp(enemy.y + Math.sin(angle) * 46, FIELD.top + 30, FIELD.bottom - 30);
      this.spawnEnemy(types[index % types.length], false, cx, cy, true, 0.35);
    }
    this.addFloatText(enemy.x, enemy.y - enemy.r - 18, '召唤', 'info');
  }

  // 腐化祭司吟唱治疗：为周围存活的怪物回复生命并触发治疗环特效。
  private castShamanHeal(enemy: Enemy): void {
    enemy.specialCd = 7.2 * this.rng.range(0.9, 1.1);
    enemy.castHeal = true;
    this.audio.play('heal');
    this.spawnRingFx(enemy.x, enemy.y, 0x8dff9a, 16, 230, 5, 0.55);
    this.emitSparks(enemy.x, enemy.y, 12, 0xb45cff, 200);
    for (const other of this.enemies) {
      if (!other.alive) continue;
      if (dist(enemy.x, enemy.y, other.x, other.y) > 230) continue;
      const heal = Math.round(other.maxHp * 0.06);
      if (heal <= 0 || other.hp >= other.maxHp) continue;
      other.hp = Math.min(other.maxHp, other.hp + heal);
      this.addFloatText(other.x, other.y - other.r - 16, `+${heal}`, 'heal');
    }
  }

  // 根据怪物类型与当前状态更新外观：朝向、弹跳、蓄力抖动与血条。
  private updateEnemyVisual(enemy: Enemy, dt: number): void {
    if (!enemy.alive) return;
    const vis = enemy.vis;
    vis.view.position.set(enemy.x, enemy.y);
    vis.view.zIndex = enemy.y;
    const base = vis.baseScale;
    const face = enemy.face;
    let scaleX = face * base;
    let scaleY = base;
    let offsetX = 0;
    let offsetY = 0;

    if (enemy.state === 'spawn') {
      const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
      const s = base * (0.35 + 0.65 * easeOutBack(k));
      scaleX = face * s;
      scaleY = s;
    } else if (enemy.type === 'crawler') {
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetX = -face * 6 * k + Math.sin(enemy.stateT * 52) * 1.8;
        scaleX = face * base * (1 - 0.05 * k);
        scaleY = base * (1 + 0.08 * k);
      } else if (enemy.state === 'recover') {
        offsetX = face * 12 * (1 - clamp(enemy.stateT / enemy.stateDur, 0, 1));
        offsetY = Math.sin(enemy.bob * 7) * 1.5;
      } else {
        offsetY = Math.sin(enemy.bob * 7) * 2.2;
      }
    } else if (enemy.type === 'archer') {
      if (vis.aim) vis.aim.rotation = enemy.aimAngle;
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        scaleX = face * base * (1 - 0.04 * k);
        scaleY = base * (1 + 0.05 * k);
      } else {
        offsetY = Math.sin(enemy.bob * 5) * 1.6;
      }
    } else if (enemy.type === 'brute') {
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetX = Math.sin(enemy.stateT * 48) * 1.6;
        scaleX = face * base * (1 + 0.05 * k);
        scaleY = base * (1 + 0.08 * Math.sin(k * Math.PI * 0.5));
      } else if (enemy.state === 'recover') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        scaleX = face * base * (1.03 - 0.03 * k);
        scaleY = base * (0.94 + 0.06 * k);
      } else {
        offsetY = Math.sin(enemy.bob * 4.2) * 1.6;
      }
    } else if (enemy.type === 'assassin') {
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetX = -face * 8 * k;
        scaleX = face * base * (1 - 0.12 * k);
        scaleY = base * (1 + 0.1 * k);
      } else if (enemy.state === 'recover') {
        offsetY = Math.sin(enemy.bob * 6) * 1.5;
      } else {
        offsetY = Math.sin(enemy.bob * 9) * 2.4;
        scaleX = face * base * (1 + 0.04 * Math.sin(enemy.bob * 9));
      }
    } else if (enemy.type === 'shaman') {
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetY = -Math.sin(k * Math.PI) * 5;
        scaleX = face * base * (1 + 0.08 * k);
        scaleY = base * (1 + 0.08 * k);
      } else if (enemy.castHeal) {
        offsetY = -Math.sin(clamp(enemy.stateT / 0.5, 0, 1) * Math.PI) * 6;
      } else {
        offsetY = Math.sin(enemy.bob * 4) * 2.6;
      }
    } else if (enemy.type === 'flyer') {
      if (vis.aim) vis.aim.rotation = enemy.aimAngle;
      offsetY = -12 + Math.sin(enemy.bob * 5.4) * 4.2;
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetX = -face * 4 * k;
        scaleX = face * base * (1 - 0.05 * k);
        scaleY = base * (1 + 0.07 * k);
      } else {
        scaleX = face * base * (1 + 0.05 * Math.sin(enemy.bob * 9));
      }
    } else if (enemy.type === 'totem') {
      if (enemy.specialCd <= 0.8) {
        const k = 1 - clamp(enemy.specialCd / 0.8, 0, 1);
        scaleX = base * (1 + 0.1 * k);
        scaleY = base * (1 + 0.1 * k);
      } else {
        offsetY = Math.sin(enemy.bob * 2.6) * 1.2;
        scaleX = base * (1 + 0.03 * Math.sin(enemy.bob * 3.1));
      }
    } else if (enemy.type === 'splitter') {
      if (enemy.state === 'windup') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        offsetX = -face * 5 * k;
        scaleX = face * base * (1 - 0.08 * k);
        scaleY = base * (1 + 0.14 * k);
      } else if (enemy.state === 'recover') {
        const k = clamp(enemy.stateT / enemy.stateDur, 0, 1);
        scaleX = face * base * (1 + 0.12 * (1 - k));
        scaleY = base * (1 - 0.08 * (1 - k));
      } else {
        const wob = Math.sin(enemy.bob * 5.2);
        offsetY = wob * 2.6;
        scaleX = face * base * (1 + 0.08 * wob);
        scaleY = base * (1 - 0.08 * wob);
      }
    } else {
      if (enemy.state === 'windup') {
        const pulse = 1 + 0.22 * Math.sin(enemy.stateT * 42);
        scaleX = face * base * pulse;
        scaleY = base * pulse;
        offsetX = Math.sin(enemy.stateT * 70) * 2;
      } else {
        offsetY = Math.sin(enemy.bob * 8) * 2;
      }
    }

    vis.flip.position.set(offsetX, offsetY);
    vis.flip.scale.set(scaleX, scaleY);
    vis.flash.alpha = clamp(enemy.hitFlash * 4, 0, 0.62);
    if (vis.aura) {
      vis.aura.alpha = 0.3 + 0.1 * Math.sin(enemy.bob * 4);
      // 精英词缀用光环颜色区分：护盾绿、爆裂橙、分裂紫、迅捷蓝、狂怒红。
      if (enemy.shield > 0) {
        vis.aura.tint = 0x9be37a;
        vis.aura.alpha = 0.62 + 0.16 * Math.sin(enemy.bob * 7);
      } else if (enemy.affix === 'volatile') vis.aura.tint = 0xff8a5c;
      else if (enemy.affix === 'split') vis.aura.tint = 0xc58bff;
      else if (enemy.affix === 'swift') vis.aura.tint = 0x8fdcff;
      else if (enemy.affix === 'brutal') vis.aura.tint = 0xff6b6b;
      else vis.aura.tint = 0xffffff;
    }
    vis.hpFill.scale.x = clamp(enemy.hp / Math.max(1, enemy.maxHp), 0.001, 1);
    vis.hpBar.visible = enemy.elite || enemy.hp < enemy.maxHp;
    vis.view.alpha = enemy.slowT > 0 ? 0.84 : 1;
    void dt;
  }

  // 切换性能统计悬浮层（F3），展示帧率、帧耗时、模拟耗时与碰撞检测规模。
  private togglePerfOverlay(): void {
    this.perfVisible = !this.perfVisible;
    if (this.perfVisible) {
      if (!this.perfEl) {
        const el = document.createElement('div');
        el.className = 'perf-overlay';
        el.style.position = 'fixed';
        el.style.left = '12px';
        el.style.bottom = '12px';
        el.style.zIndex = '70';
        el.style.padding = '8px 12px';
        el.style.border = '1px solid rgba(237, 191, 112, 0.45)';
        el.style.borderRadius = '8px';
        el.style.background = 'rgba(8, 12, 20, 0.9)';
        el.style.color = '#d9d2c3';
        el.style.font = '12px/1.6 Consolas, "Microsoft YaHei", monospace';
        el.style.whiteSpace = 'pre';
        el.style.pointerEvents = 'none';
        document.body.appendChild(el);
        this.perfEl = el;
      }
      this.perfEl.style.display = 'block';
      this.updatePerfOverlay(true);
    } else if (this.perfEl) {
      this.perfEl.style.display = 'none';
    }
  }

  // 刷新性能统计悬浮层文本，限制刷新频率避免频繁排版。
  private updatePerfOverlay(force = false): void {
    if (!this.perfVisible || !this.perfEl) return;
    const now = Date.now();
    if (!force && now - this.perfElUpdateAt < 200) return;
    this.perfElUpdateAt = now;
    const alive = this.enemies.filter((enemy) => enemy.alive).length;
    this.perfEl.textContent = [
      `FPS ${this.perfFps.toFixed(1)} · 帧耗时 ${this.perfFrameMs.toFixed(2)}ms · 模拟 ${this.perfSimMs.toFixed(2)}ms`,
      `敌人 ${alive} · 弹幕 ${this.bullets.length} · 掉落 ${this.pickups.length} · 粒子 ${this.particles.length}`,
      `分离碰撞检查 ${this.perfGridPairs} 对（网格宽相位）· 种子 ${this.runSeed}`,
    ].join('\n');
  }

  // 轻微推开相互重叠的怪物，使用空间网格宽相位降低高怪量时的碰撞检查量。
  private separateEnemies(): void {
    const alive = this.enemies.filter((enemy) => enemy.alive);
    if (alive.length === 0) {
      this.perfGridPairs = 0;
      return;
    }
    let maxR = 16;
    for (const enemy of alive) if (enemy.r > maxR) maxR = enemy.r;
    const cellSize = Math.max(48, maxR * 2 + 8);
    const grid = new Map<string, number[]>();
    for (let index = 0; index < alive.length; index += 1) {
      const enemy = alive[index];
      const cx = Math.floor(enemy.x / cellSize);
      const cy = Math.floor(enemy.y / cellSize);
      const key = `${cx},${cy}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(index);
      else grid.set(key, [index]);
    }
    let checks = 0;
    for (let i = 0; i < alive.length; i += 1) {
      const a = alive[i];
      const cx = Math.floor(a.x / cellSize);
      const cy = Math.floor(a.y / cellSize);
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          const bucket = grid.get(`${cx + ox},${cy + oy}`);
          if (!bucket) continue;
          for (const j of bucket) {
            if (j <= i) continue;
            checks += 1;
            const b = alive[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d2 = dx * dx + dy * dy;
            const min = a.r + b.r - 6;
            if (d2 >= min * min || d2 < 0.0001) continue;
            const d = Math.sqrt(d2);
            const push = ((min - d) / d) * 0.25;
            a.x -= dx * push;
            a.y -= dy * push;
            b.x += dx * push;
            b.y += dy * push;
          }
        }
      }
    }
    this.perfGridPairs = checks;
    for (const enemy of alive) {
      enemy.x = clamp(enemy.x, FIELD.left + enemy.r + 4, FIELD.right - enemy.r - 4);
      enemy.y = clamp(enemy.y, FIELD.top + enemy.r + 4, FIELD.bottom - enemy.r - 4);
    }
  }

  // 霜息三件套：受到伤害时概率释放霜环，减速周围 200 范围内敌人 2.5 秒。
  private triggerFrostRing(): void {
    const p = this.player;
    const radius = 200;
    this.spawnRingFx(p.x, p.y, COLORS.ice, 20, radius, 8, 0.45);
    this.emitSparks(p.x, p.y, 16, COLORS.ice, 320);
    this.audio.play('skillQ');
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      if (dist(p.x, p.y, enemy.x, enemy.y) <= radius + enemy.r) enemy.slowT = Math.max(enemy.slowT, 2.5);
    }
  }

  // 主角承受伤害：计算防御减伤、每日词缀增伤、霜甲反制、短暂无敌、屏幕反馈，并处理死亡。
  // 无光契约视野压暗：按诅咒试炼汇总的 darken 标记平滑调整暗幕透明度（0.42 明显变暗但保留可读性）。
  private updateCurseDarken(dt: number): void {
    if (!this.darkenOverlay) return;
    const darken = this.isCurseTrialActive() && curseTrialSummary(this.curseTrialState, this.config.rules).totals.darken;
    const target = darken ? 0.42 : 0;
    this.darkenOverlay.alpha += (target - this.darkenOverlay.alpha) * Math.min(1, dt * 6);
    this.darkenOverlay.visible = this.darkenOverlay.alpha > 0.005;
  }

  // 诅咒试炼「疾风」等提供的敌人攻速倍率：攻击冷却按该倍率加速流逝（1 表示无加成）。
  private enemyAttackSpeedFactor(): number {
    if (!this.isCurseTrialActive()) return 1;
    return 1 + Math.max(0, curseTrialSummary(this.curseTrialState, this.config.rules).totals.enemyAttackSpeedPct);
  }

  // 玩家受到的治疗量（回复类）：叠加诅咒试炼「枯竭」等回复惩罚（healPct 为负值）后写入生命值，返回实际回复量。
  // 所有直接回血入口（血包、祭坛、试炼跳过、清波、击杀、吸血、升级、护盾转治疗等）统一走这里。
  private healPlayerHp(rawAmount: number): number {
    const p = this.player;
    if (p.hp <= 0 || !(rawAmount > 0)) return 0;
    let mult = this.isCurseTrialActive() ? Math.max(0, 1 + curseTrialSummary(this.curseTrialState, this.config.rules).totals.healPct) : 1;
    // 每日词缀「枯血税」：受到的治疗效果 -30%。
    if (this.hasDailyModifier('blood_tax')) mult *= 0.7;
    const amount = Math.max(0, Math.round(rawAmount * mult * 100) / 100);
    if (amount <= 0) return 0;
    const before = p.hp;
    p.hp = Math.min(this.stats.maxHp, p.hp + amount);
    return Math.round((p.hp - before) * 100) / 100;
  }

  private damagePlayer(rawDamage: number, source: string, hitInvuln = 0.42): boolean {
    if (this.state !== 'playing') return false;
    // 塔防模式主角退场，由核心承受全部来袭伤害；隐藏的主角不参与受伤与阵亡结算。
    if (this.isTowerMode()) return false;
    const p = this.player;
    if (p.hp <= 0) return false;
    // 首领战中用闪避位移穿过攻击判定为完美闪避，触发凝时与破绽。
    if (p.dashTime > 0) {
      this.onPerfectDodge(source);
      return false;
    }
    if (p.invuln > 0) return false;
    if (this.invincible) {
      p.invuln = 0.15;
      return false;
    }
    // 受击后的无敌帧由来源决定：普通受击默认 0.42 秒，生存时间轴弹幕读取 barrageHitIFrames。
    const invulnFrames = Math.max(0, hitInvuln);
    // 每日词缀：狂热战意与琉璃之刃会让主角承受更多伤害。
    let raw = rawDamage;
    // 首领词缀「狂怒」：出招首领直接结算的伤害 +30%（弹幕与陷阱在生成时已按出招者烘焙同一倍率）。
    if (this.bossAttackSource && this.bossAttackSource.hp > 0 && this.bossAttackSource.affixes?.includes('brutal')) raw *= 1.3;
    if (this.hasDailyModifier('frenzy')) raw *= 1.15;
    if (this.hasDailyModifier('glass_cannon')) raw *= 1.2;
    // 余烬印记：敌人造成的直接伤害随印记等级提高。
    if (this.emberMarkLevel > 0) raw *= emberMarkBonus(this.emberMarkLevel).enemyDamageMul;
    // 双王同场：持令牌的伙伴造成的直接伤害按 partnerDmgMul 缩放。
    if (this.bossDmgScaleOverride !== 1) raw *= this.bossDmgScaleOverride;
    // 双王同场：持令牌首领出招期间按令牌恩赐（tokenHolderDamageTakenPct）调整承伤；连战壁垒减伤统一在 stats.damageReduction 中结算一次。
    raw *= this.twinHolderDamageMult();
    // 无尽轮回：轮回词缀的承伤倍率（playerDmgTakenMul）。
    if (this.isEndlessCycleActive()) raw *= Math.max(0.1, endlessSpawnAdjust(this.endlessState.cycle, this.endlessState.modifierId, this.config.rules).playerDmgTakenMul);
    // 咒痕：每层使主角受到的伤害 +2%，清波后清零（开局复位在 resetRun 中完成）。
    raw *= curseMarkDamageMultiplier(this.curseMarks);
    let damage = mitigateDamage(raw, this.stats.defense, this.stats.damageReduction);
    // 规则恩赐护盾（余烬护盾）：先于生存护盾与生命吸收伤害。
    let absorbedByRuleShield = false;
    if (this.ruleShield > 0 && damage > 0) {
      const absorbed = Math.min(this.ruleShield, damage);
      this.ruleShield -= absorbed;
      damage -= absorbed;
      absorbedByRuleShield = absorbed > 0;
      this.addFloatText(p.x - 14, p.y - 54, `护盾 -${absorbed}`, 'info');
      if (this.ruleShield <= 0) {
        this.ruleShield = 0;
        this.ui.pushFeed('余烬护盾破碎', COLORS.ice);
      }
    }
    // 生存时间轴：空投护盾吸收池优先于生命承受伤害。
    let absorbedBySurvival = false;
    if (this.survivalShield > 0 && damage > 0) {
      const absorbed = Math.min(this.survivalShield, damage);
      this.survivalShield -= absorbed;
      damage -= absorbed;
      absorbedBySurvival = absorbed > 0;
      this.addFloatText(p.x - 14, p.y - 54, `护盾 -${absorbed}`, 'info');
      if (this.survivalShield <= 0) {
        this.survivalShield = 0;
        this.ui.pushFeed('余烬护盾破碎', COLORS.ice);
      }
    }
    // 赌坊：盾三连本波受伤减免，护盾吸收池先于生命承受伤害。
    if (this.isGambleMode()) {
      if (this.gambleWaveDrPct > 0) damage = Math.max(1, Math.round(damage * (1 - Math.min(0.75, this.gambleWaveDrPct))));
      if (this.gambleShield > 0 && damage > 0) {
        const absorbed = Math.min(this.gambleShield, damage);
        this.gambleShield -= absorbed;
        damage -= absorbed;
        this.addFloatText(p.x - 14, p.y - 54, `护盾 -${absorbed}`, 'info');
        if (this.gambleShield <= 0) this.ui.pushFeed('护盾破碎', COLORS.ice);
      }
      if (damage <= 0) {
        // 护盾完全吸收：给予短暂无敌帧与轻量受击反馈，不扣生命、不触发阵亡。
        p.invuln = invulnFrames;
        p.hurtFlash = 0.18;
        this.addShake(5, 0.16);
        this.flashScreen(0.08, COLORS.ice);
        this.emitSparks(p.x, p.y, 6, 0x9fe8ff, 220);
        this.audio.play('hit');
        if (this.extractionChannel) this.interruptExtractionChannel('受击');
        return true;
      }
    }
    if (damage <= 0 && (absorbedBySurvival || absorbedByRuleShield)) {
      // 余烬护盾完全吸收：与赌坊护盾一致的受击反馈，不扣生命、不触发阵亡。
      p.invuln = invulnFrames;
      p.hurtFlash = 0.18;
      this.addShake(5, 0.16);
      this.flashScreen(0.08, COLORS.ice);
      this.emitSparks(p.x, p.y, 6, 0x9fe8ff, 220);
      this.audio.play('hit');
      if (this.extractionChannel) this.interruptExtractionChannel('受击');
      return true;
    }
    p.hp = Math.max(0, p.hp - damage);
    p.invuln = invulnFrames;
    p.hurtFlash = 0.25;
    this.addShake(9, 0.22);
    this.flashScreen(0.16, 0xff3a2a);
    this.vibrateGamepad(0.7, 130);
    this.addFloatText(p.x + randomRange(-6, 6), p.y - 38, `-${damage}`, 'player');
    this.emitSparks(p.x, p.y, 9, 0xff6b5e, 240);
    this.audio.play('playerHurt');
    // 受击钩子：疾风连杀重置掉层宽限计时、沙漏评分累计承伤并掉连击档位。
    this.onKillRushHurt();
    this.onChallengeHurt(damage);
    // 搜打撤：受击会按规则回退当前搜刮/撤离读条进度。
    if (this.extractionChannel) this.interruptExtractionChannel('受击');
    // 霜息三件套：受击时 25% 概率释放霜环减速周围敌人。
    if (this.setTier('frost') >= 3 && this.rng.chance(0.25)) this.triggerFrostRing();
    if (p.hp <= 0) {
      this.emitBurst(p.x, p.y, 30, COLORS.ember, { speedMin: 80, speedMax: 360, sizeMin: 0.2, sizeMax: 0.6, lifeMin: 0.5, lifeMax: 0.9 });
      this.spawnRingFx(p.x, p.y, COLORS.crimson, 20, 160, 6, 0.5);
      // 搜打撤阵亡走撤离结算（保留安全箱、流失背包、扣金币并计算保险返还）。
      if (this.isExtractionMode()) {
        this.defeatCause = '在突袭中阵亡，未能撤离';
        this.finishExtractionRaid(false);
      } else {
        this.defeatCause = this.playerDeathCause();
        this.endRun(false);
      }
    }
    return true;
  }

  // 根据首领动作、阶段与受击状态更新肢体、光环、核心与瞬移显隐动画。
  private updateBossVisual(boss: BossState, dt: number): void {
    const vis = boss.visual;
    vis.view.position.set(boss.x, boss.y);
    vis.view.zIndex = boss.y + 8;
    vis.flash.alpha = clamp(boss.hitFlash * 3.4, 0, 0.55);

    if (boss.kind === 'golem' || boss.kind === 'warden' || boss.kind === 'arbiter') {
      const body = vis.body;
      let armL = Math.sin(boss.bob * 1.7) * 0.05;
      let armR = -Math.sin(boss.bob * 1.7) * 0.05;
      let offsetX = 0;
      let bodyScale = 1 + (boss.phase >= 2 ? 0.03 : 0) + Math.sin(boss.bob * 2.1) * 0.012;
      if (boss.action === 'slam') {
        if (boss.actT < 0.86) {
          const wind = clamp(boss.actT / 0.78, 0, 1);
          armL = wind * 1.25;
          armR = -wind * 1.25;
          bodyScale += 0.04 * wind;
        } else {
          const fall = clamp((boss.actT - 0.86) / 0.16, 0, 1);
          armL = lerp(1.25, -0.28, fall);
          armR = -lerp(1.25, -0.28, fall);
          offsetX = (1 - fall) * -6;
        }
      } else if (boss.action === 'meteor') {
        const wind = boss.actT < 0.86 ? clamp(boss.actT / 0.55, 0, 1) : clamp(1 - (boss.actT - 0.9) / 0.45, 0, 1);
        armL = Math.max(0, wind) * 0.95;
        armR = -Math.max(0, wind) * 0.95;
        offsetX = Math.sin(boss.actT * 34) * 1.6 * Math.max(0, wind);
      } else if (boss.action === 'charge') {
        const dash = boss.fired ? 1 : 0;
        armL = lerp(-0.38, -0.85, dash);
        armR = -armL;
        bodyScale += dash * 0.03;
      } else if (boss.action === 'phase') {
        armL = 1.45;
        armR = -1.45;
        offsetX = Math.sin(boss.actT * 56) * 4;
        bodyScale += 0.05 * Math.sin(clamp(boss.actT / 0.4, 0, 1) * Math.PI);
      }
      if (vis.armL) vis.armL.rotation = armL;
      if (vis.armR) vis.armR.rotation = armR;
      body.x = offsetX;
      body.y = Math.sin(boss.bob * 2.1) * 2.5;
      body.rotation = boss.action === 'charge' && boss.fired ? (boss.chargeDirX >= 0 ? 0.13 : -0.13) : Math.sin(boss.bob * 1.1) * 0.012;
      body.scale.set(bodyScale, bodyScale);
      if (vis.coreGlow) {
        const pulse = 1.45 + 0.25 * Math.sin(boss.bob * 5) + (boss.phase - 1) * 0.2;
        vis.coreGlow.scale.set(pulse);
        vis.coreGlow.alpha = 0.8 + 0.12 * Math.sin(boss.bob * 7);
        if (boss.kind === 'warden') {
          vis.coreGlow.tint = boss.phase >= 3 ? 0xd8f6ff : boss.phase >= 2 ? 0xa8ecff : boss.accent;
        } else if (boss.kind === 'arbiter') {
          vis.coreGlow.tint = boss.phase >= 3 ? 0xfff2b0 : boss.phase >= 2 ? 0xffe28a : boss.accent;
        } else {
          vis.coreGlow.tint = boss.phase >= 3 ? 0xff5533 : boss.phase >= 2 ? 0xff7a3a : COLORS.emberHot;
        }
      }
      vis.aura.tint =
        boss.kind === 'warden'
          ? boss.phase >= 3
            ? 0x6fd6ff
            : boss.phase >= 2
              ? 0x8fe0ff
              : boss.accent
          : boss.kind === 'arbiter'
            ? boss.phase >= 3
              ? 0xffd166
              : boss.phase >= 2
                ? 0xffe28a
                : boss.accent
            : boss.phase >= 3
              ? 0xff4a2a
              : boss.phase >= 2
                ? 0xff7a2f
                : COLORS.ember;
      vis.aura.alpha = 0.28 + 0.07 * Math.sin(boss.bob * 3) + (boss.phase - 1) * 0.04;
      vis.aura.scale.set(6.1 + 0.25 * Math.sin(boss.bob * 3.6) + (boss.phase - 1) * 0.3);
      return;
    }

    const body = vis.body;
    let alpha = 1;
    if (boss.action === 'blink') {
      if (boss.actT < 0.42) alpha = clamp(1 - boss.actT / 0.36, 0.08, 1);
      else if (boss.actT < 0.68) alpha = clamp((boss.actT - 0.42) / 0.2, 0.2, 1);
    }
    body.alpha = alpha;
    if (vis.orbit) vis.orbit.alpha = alpha;
    const phaseShake = boss.action === 'phase' ? Math.sin(boss.actT * 48) * 4 : 0;
    body.x = phaseShake;
    body.y = Math.sin(boss.bob * 1.8) * 3 - (boss.action === 'spiral' ? 8 : 0);
    body.rotation = Math.sin(boss.bob * 1.2) * 0.02 + (boss.action === 'phase' ? Math.sin(boss.actT * 25) * 0.03 : 0);
    const bodyScale =
      1 +
      0.03 * Math.sin(boss.bob * 2.4) +
      (boss.phase >= 2 ? 0.04 : 0) +
      (boss.action === 'barrage' && boss.fired ? 0.04 * (1 - clamp((boss.actT - 0.5) / 0.3, 0, 1)) : 0);
    body.scale.set(bodyScale, bodyScale);
    if (vis.halo) {
      vis.halo.rotation += dt * (0.42 + boss.phase * 0.14);
      vis.halo.alpha = 0.8 + 0.2 * Math.sin(boss.bob * 2.6);
    }
    if (vis.orbit) {
      vis.orbit.rotation -= dt * (1.1 + boss.phase * 0.25 + (boss.action === 'spiral' ? 1.8 : 0));
      vis.orbit.y = -8 + Math.sin(boss.bob * 2.2) * 4;
      const orbitScale = 1 + (boss.phase >= 2 ? 0.06 : 0) + (boss.action === 'spiral' ? 0.08 * Math.sin(boss.bob * 9) : 0);
      vis.orbit.scale.set(orbitScale);
    }
    vis.aura.tint =
      boss.kind === 'overlord'
        ? boss.accent
        : boss.kind === 'mirage'
          ? boss.phase >= 2
            ? 0x8fe8ff
            : boss.accent
          : boss.phase >= 3
            ? 0xd05cff
            : boss.phase >= 2
              ? 0xae6cff
              : COLORS.violet;
    vis.aura.alpha = 0.28 + 0.07 * Math.sin(boss.bob * 3.1) + (boss.phase - 1) * 0.04;
    vis.aura.scale.set(6.2 + 0.3 * Math.sin(boss.bob * 3.8) + (boss.phase - 1) * 0.3);
  }

  // 更新首领状态：检测阶段切换并分发到对应首领AI与外观更新。
  // 读取首领当前已解锁的阶段移速/攻速倍率（未配置 phases 的旧首领返回 1 倍）。
  private bossPhaseScaling(boss: BossState): { speedMul: number; hasteMul: number } {
    const phases = this.config.bosses[boss.kind]?.phases;
    if (!phases || phases.length === 0) return { speedMul: 1, hasteMul: 1 };
    const evaluation = evaluateBossPhases(boss.hp / Math.max(1, boss.maxHp), phases);
    return { speedMul: evaluation.speedMul, hasteMul: evaluation.hasteMul };
  }

  // 读取首领当前已解锁的阶段额外招式列表（如精英之王的冰环、破城之王的锤震）。
  private bossPhaseMoves(boss: BossState): string[] {
    const phases = this.config.bosses[boss.kind]?.phases;
    if (!phases || phases.length === 0) return [];
    return bossPhaseExtraMoves(boss.hp / Math.max(1, boss.maxHp), phases);
  }

  // 推进非塔防首领的阶段额外招式：冰环预警冻结与锤震范围落锤。
  private updateBossExtraMoves(boss: BossState, dt: number): void {
    if (boss.action === 'phase') return;
    const moves = this.bossPhaseMoves(boss);
    if (moves.length === 0) return;
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    // 冰环：冷却结束后先环形预警，预警结束时若主角仍在半径内则施加减速；精英狂欢关闭冰环词缀时阶段冰环同样停用。
    const phaseFrostAllowed = !this.isEliteCarnivalActive() || this.config.rules.eliteCarnival.frostRingEnabled;
    if (moves.includes('frostRing') && phaseFrostAllowed) {
      const ec = this.config.rules.eliteCarnival;
      const radius = Math.max(24, ec.frostRingRadius);
      if ((boss.phaseCastT ?? 0) > 0) {
        boss.phaseCastT = Math.max(0, (boss.phaseCastT ?? 0) - dt);
        if ((boss.phaseCastT ?? 0) <= 0) {
          this.spawnRingFx(boss.x, boss.y, 0x9fe8ff, radius * 0.4, radius * 1.12, 7, 0.32);
          if (dist(this.player.x, this.player.y, boss.x, boss.y) <= radius + boss.r) {
            this.applyPlayerSlow(0.85, Math.max(0.2, ec.frostRingFreeze));
            this.addFloatText(this.player.x, this.player.y - 50, '冰环减速', 'info');
          }
        }
      } else {
        boss.phaseMoveCd = Math.max(0, (boss.phaseMoveCd ?? 0) - dt);
        if (boss.phaseMoveCd <= 0) {
          const warn = Math.max(0.05, ec.frostRingWarn);
          boss.phaseCastT = warn;
          boss.phaseMoveCd = Math.max(1, ec.frostRingCooldown);
          this.spawnRingFx(boss.x, boss.y, COLORS.ice, 12, radius, 5, warn);
          this.addFloatText(boss.x, boss.y - boss.r - 24, '冰环', 'info');
        }
      }
    }
    // 锤震：非塔防玩法中周期在首领脚下布置延迟爆炸的震荡圈。
    if (moves.includes('splashHammer')) {
      boss.phaseMoveCd = Math.max(0, (boss.phaseMoveCd ?? 0) - dt);
      if (boss.phaseMoveCd <= 0) {
        boss.phaseMoveCd = 3.4;
        this.addHazard({
          mode: 'explode',
          sub: 'slam',
          x: boss.x,
          y: boss.y,
          r: 168,
          delay: 0.9,
          damage: 22 * dmgScale,
          color: boss.accent,
          sourceId: -1,
        });
        this.addFloatText(boss.x, boss.y - boss.r - 24, '锤震', 'info');
        this.audio.play('slam');
      }
    }
  }

  private updateBoss(boss: BossState, dt: number): void {
    const rules = this.config.rules;
    this.updateBossAffixes(boss, dt);
    // 塔防模式首领：沿路径推进与攻城逻辑，跳过通用 AI 与弹幕招式。
    if (this.isTowerMode()) {
      this.updateLaneBoss(boss, dt);
      return;
    }
    boss.bob += dt;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    const ratio = boss.hp / boss.maxHp;
    // 连战规则组下首领阶段由 bossRush 统一控制：关闭阶段 2 开关时不触发任何内置阶段；开启时阶段 2 仅按 phase2AtPct 触发，内置 50% 阈值只保留阶段 3。
    const bossRushMode = this.isBossRushGroupActive();
    const bossRushPhase2 = bossRushMode && rules.bossRush.phase2Enabled;
    const builtInPhase2Allowed = !bossRushMode && ratio <= 0.5;
    if (bossRushMode && !rules.bossRush.phase2Enabled) {
      // 关闭阶段 2：跳过全部内置与配置阶段切换。
    } else if (boss.kind === 'golem' || boss.kind === 'warden' || boss.kind === 'arbiter') {
      const warden = boss.kind === 'warden';
      const arbiter = boss.kind === 'arbiter';
      if (boss.action !== 'phase' && boss.phase === 1 && builtInPhase2Allowed) {
        this.beginBossPhase(
          boss,
          2,
          warden ? '霜狱解封' : arbiter ? '机关全开' : '熔核暴走',
          warden ? '冰晶甲胄碎裂，寒潮倾泻而出' : arbiter ? '圣所的每一道机关同时苏醒' : '巨像胸腔中的熔核彻底解放',
        );
      } else if (boss.action !== 'phase' && boss.phase === 2 && ratio <= 0.25) {
        this.beginBossPhase(
          boss,
          3,
          warden ? '绝对零度' : arbiter ? '圣所裁决' : '熔核超载',
          warden ? '永冻领域降临，小心连续冲锋' : arbiter ? '万箭齐发，裁决无处可逃' : '大地在烈焰中哀鸣，小心连续冲锋',
        );
      }
    } else if (boss.kind === 'overlord' || boss.kind === 'mirage' || boss.kind === 'matriarch') {
      const overlord = boss.kind === 'overlord';
      const mirage = boss.kind === 'mirage';
      if (boss.action !== 'phase' && boss.phase === 1 && builtInPhase2Allowed) {
        this.beginBossPhase(
          boss,
          2,
          overlord ? '深渊觉醒' : mirage ? '镜影分身' : '主母震怒',
          overlord ? '沉睡的深渊睁开巨眼' : mirage ? '镜面碎裂，幻影从四面八方涌来' : '虚空的潮汐开始翻涌',
        );
      } else if (boss.action !== 'phase' && boss.phase === 2 && ratio <= 0.25) {
        this.beginBossPhase(
          boss,
          3,
          overlord ? '烬灭降临' : mirage ? '千面崩解' : '虚空崩解',
          overlord ? '一切归于深渊，弹幕将更加密集' : mirage ? '千万张面孔同时露出杀意' : '她不再保留，弹幕将更加密集',
        );
      }
    }
    // 通用首领阶段：配置了 phases 的新首领按生命比例触发阶段切换（旧 6 位首领保留各自的三段式阶段逻辑）。
    const legacyBoss =
      boss.kind === 'golem' ||
      boss.kind === 'warden' ||
      boss.kind === 'arbiter' ||
      boss.kind === 'overlord' ||
      boss.kind === 'mirage' ||
      boss.kind === 'matriarch';
    const bossDef = this.config.bosses[boss.kind];
    if (!legacyBoss && bossDef.phases && bossDef.phases.length > 0 && !(bossRushMode && !rules.bossRush.phase2Enabled)) {
      const evaluation = evaluateBossPhases(ratio, bossDef.phases);
      // 转场动作期间不再重复触发阶段切换；单帧最多提升一个阶段，避免同帧把阶段 2 直接覆盖成阶段 3。
      if (boss.action !== 'phase') {
        let targetPhase = Math.min(1 + evaluation.triggered, boss.phase + 1);
        // 连战阶段 2 仅按 phase2AtPct 由 updateBosses 触发，内置配置的阶段 2 阈值在此让位。
        if (bossRushPhase2 && boss.phase < 2 && targetPhase >= 2 && ratio > rules.bossRush.phase2AtPct) targetPhase = 1;
        if (targetPhase > boss.phase) {
          this.beginBossPhase(boss, targetPhase, evaluation.label || '阶段转换', `${boss.name} 进入第 ${targetPhase} 阶段`);
        }
      }
    }
    // 阶段解锁的额外招式（精英之王冰环、破城之王锤震等）按周期触发。
    this.updateBossExtraMoves(boss, dt);
    const dx = this.player.x - boss.x;
    const dy = this.player.y - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    if (boss.kind === 'golem' || boss.kind === 'warden') this.updateGolem(boss, dt, dx, dy, d);
    else if (boss.kind === 'arbiter') this.updateArbiter(boss, dt, dx, dy, d);
    else if (boss.kind === 'houndmaster') this.updateHoundmaster(boss, dt, dx, dy, d);
    else if (boss.kind === 'dealerking') this.updateDealerKing(boss, dt, dx, dy, d);
    else this.updateMatriarch(boss, dt, dx, dy, d);
    const padX = boss.r + 36;
    const padTop = boss.r + 44;
    const padBottom = boss.r + 30;
    boss.x = clamp(boss.x, FIELD.left + padX, FIELD.right - padX);
    boss.y = clamp(boss.y, FIELD.top + padTop, FIELD.bottom - padBottom);
    this.updateBossVisual(boss, dt);
  }

  // 首领进入新阶段：打断当前动作、回复冷却、触发阶段变招并播放阶段播报与冲击波。
  private beginBossPhase(boss: BossState, phase: number, title: string, sub: string): void {
    boss.phase = phase;
    if (boss.telegraph) {
      boss.telegraph.destroy();
      boss.telegraph = null;
    }
    boss.action = 'phase';
    boss.actT = 0;
    // 连战规则组：仅阶段 2 且开启阶段 2 开关时读取 phase2TransitionSeconds（兼作转场后的初始冷却），其他情况保持 1 秒。
    const phaseTransition =
      this.isBossRushGroupActive() && this.config.rules.bossRush.phase2Enabled && phase === 2
        ? Math.max(0.2, this.config.rules.bossRush.phase2TransitionSeconds)
        : 1.0;
    boss.actDur = phaseTransition;
    boss.fired = false;
    boss.fired2 = false;
    boss.fired3 = false;
    boss.patternStep = 0;
    boss.spiralTimer = 0;
    boss.cd = phaseTransition;
    this.ui.showAnnounce(title, sub, boss.accent, 1.7, false);
    this.audio.play('bossRoar');
    this.addShake(14, 0.35);
    this.flashScreen(0.2, boss.accent, true);
    this.spawnRingFx(boss.x, boss.y, boss.accent, 50, 270, 9, 0.55);
    this.emitSparks(boss.x, boss.y, 28, boss.accent, 400);
    // 阶段变招：不同首领在切入新阶段时释放各自的招牌招式；塔防模式只保留阶段转换不释放玩家向招式。
    if (!this.isTowerMode()) this.triggerPhaseMove(boss);
  }

  // 首领阶段变招：巨像型落陨火、法系首领放新星与环弹、千面幻后召分身、机关裁决者布机关。
  private triggerPhaseMove(boss: BossState): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    // 庄家·无面荷官：阶段二起由 AI 内的 8 秒周期加注计时器接管，阶段切换本身不额外出招。
    if (boss.kind === 'dealerking') return;
    if (boss.kind === 'mirage') {
      this.spawnMirageClones(boss.phase >= 3 ? 3 : 2);
      return;
    }
    if (boss.kind === 'arbiter') {
      this.fireArbiterMechRing(boss, dmgScale);
      return;
    }
    // 猎场主进入新阶段：立刻召出两只猎犬，并打断主角当前读条。
    if (boss.kind === 'houndmaster') {
      for (let index = 0; index < EXTRACTION_HOUNDMASTER_SUMMON_COUNT; index += 1) {
        const angle = this.rng.range(0, TAU);
        this.spawnAdd('hound', false, boss.x + Math.cos(angle) * 96, boss.y + Math.sin(angle) * 84);
      }
      if (this.extractionChannel) {
        this.extractionChannel = null;
        this.clearExtractionChannelRings();
        this.setExtractionHint('犬王咆哮 · 读条被打断', 2.6);
        this.ui.pushFeed('犬王进入狂暴 · 咆哮打断了读条！', COLORS.crimson);
      }
      return;
    }
    if (boss.kind === 'golem' || boss.kind === 'warden') {
      const count = boss.phase >= 3 ? 6 : 4;
      for (let index = 0; index < count; index += 1) {
        let cx = this.player.x;
        let cy = this.player.y;
        if (index > 0) {
          const ang = (index / (count - 1)) * TAU + 0.4;
          cx = clamp(boss.x + Math.cos(ang) * 190, FIELD.left + 70, FIELD.right - 70);
          cy = clamp(boss.y + Math.sin(ang) * 150, FIELD.top + 70, FIELD.bottom - 70);
        }
        this.addHazard({
          mode: 'explode',
          sub: 'meteor',
          x: cx,
          y: cy,
          r: 86,
          delay: 1.15 + index * 0.1,
          damage: 24 * dmgScale,
          color: boss.accent,
          sourceId: -1,
        });
      }
      return;
    }
    // 主母与深渊君王：以自身为中心的新星与一圈环形弹幕。
    this.addHazard({ mode: 'explode', sub: 'nova', x: boss.x, y: boss.y, r: 250, delay: 1.2, damage: 28 * dmgScale, color: boss.accent, sourceId: -1 });
    this.fireRing(boss, boss.phase >= 3 ? 20 : 16, 190, this.rng.range(0, TAU), boss.accent, 16 * dmgScale, 8);
    this.audio.play('shoot');
  }

  // 庄家·无面荷官 AI：与主角保持中距离，循环 洗牌飞牌（扇形 5 张 × 8 伤）/ 加注（偷 10% 金币，5 秒内击杀双倍取回）/ 爆牌（3 处圆形预警 18 伤）；阶段 2 起每 8 秒额外加注一次。
  private updateDealerKing(boss: BossState, dt: number, dx: number, dy: number, d: number): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    // 阶段强化：庄家进入阶段 2 后按 phases 配置提升移速与出招频率。
    const { speedMul, hasteMul } = this.bossPhaseScaling(boss);
    // 阶段 2 周期加注：独立计时，正在加注或阶段切换时不重复触发。
    if (boss.phase >= 2 && boss.action !== 'phase') {
      boss.spiralTimer += dt * hasteMul;
      if (boss.spiralTimer >= GAMBLE_DEALERKING_RAISE_INTERVAL && boss.action !== 'raise') {
        this.startDealerKingAction(boss, 'raise');
        return;
      }
    }
    if (boss.action === 'idle') {
      boss.face = dx >= 0 ? 1 : -1;
      const speed = (boss.phase >= 2 ? 92 : 76) * speedMul;
      // 与主角保持 280–420 的中距离：过远前压、过近后撤、中距绕行。
      if (d > 420) {
        boss.x += (dx / d) * speed * dt;
        boss.y += (dy / d) * speed * dt;
      } else if (d < 280) {
        boss.x -= (dx / d) * speed * dt;
        boss.y -= (dy / d) * speed * dt;
      } else {
        boss.x += (-dy / d) * speed * 0.6 * dt * boss.face;
        boss.y += (dx / d) * speed * 0.6 * dt * boss.face;
      }
      boss.cd -= dt * hasteMul;
      if (boss.cd <= 0) {
        // 阶段 1 轮换 洗牌飞牌 → 加注 → 爆牌；阶段 2 加注交给 8 秒周期计时器，轮换只剩 洗牌飞牌 → 爆牌。
        const patterns = boss.phase >= 2 ? ['fan', 'bust'] : ['fan', 'raise', 'bust'];
        const pattern = patterns[boss.patternIndex % patterns.length];
        boss.patternIndex += 1;
        this.startDealerKingAction(boss, pattern);
      }
      return;
    }
    boss.actT += dt * (boss.action === 'phase' ? 1 : hasteMul);
    if (boss.action === 'fan') {
      // 洗牌飞牌：0.55 秒蓄力后向主角方向扇形射出 5 张飞牌，每张 8 伤。
      if (!boss.fired && boss.actT >= 0.55) {
        boss.fired = true;
        const aim = Math.atan2(this.player.y - boss.y, this.player.x - boss.x);
        const count = 5;
        for (let index = 0; index < count; index += 1) {
          const angle = aim + (index - (count - 1) / 2) * 0.16;
          this.fireEnemyBullet(
            boss.x + Math.cos(angle) * (boss.r * 0.6 + 12),
            boss.y + Math.sin(angle) * (boss.r * 0.6 + 12),
            angle,
            320,
            8 * dmgScale,
            'arrow',
            boss.accent,
            7,
          );
        }
        this.audio.play('shoot');
        this.spawnRingFx(boss.x, boss.y, boss.accent, 24, 120, 5, 0.35);
        this.addFloatText(boss.x, boss.y - boss.r - 28, '洗牌飞牌', 'info');
      }
      if (boss.actT >= boss.actDur) this.finishDealerKingAction(boss, boss.phase >= 2 ? 1.2 : 1.6);
      return;
    }
    if (boss.action === 'raise') {
      // 加注：0.45 秒后偷走主角 10% 筹码，5 秒内击杀庄家可双倍取回。
      if (!boss.fired && boss.actT >= 0.45) {
        boss.fired = true;
        const gold = Math.max(0, Math.floor(this.player.gold));
        const steal = Math.min(gold, Math.round(gold * GAMBLE_DEALERKING_RAISE_STEAL_PCT));
        if (steal > 0) {
          this.player.gold -= steal;
          this.gambleStolenGold += steal;
          this.gambleStealDeadline = this.runTime + GAMBLE_DEALERKING_RAISE_RECOVER_SECONDS;
          this.addFloatText(this.player.x, this.player.y - 54, `加注 -${steal}`, 'player');
          this.ui.pushFeed(`庄家加注 · 偷走 ${steal} 筹码（5 秒内击杀庄家双倍取回）`, boss.accent);
        } else {
          this.ui.pushFeed('庄家加注 · 你已没有可偷的筹码', COLORS.muted);
        }
        this.audio.play('portal');
        this.spawnRingFx(boss.x, boss.y, boss.accent, 20, 170, 6, 0.4);
        this.addFloatText(boss.x, boss.y - boss.r - 28, '加注', 'info');
      }
      if (boss.actT >= boss.actDur) this.finishDealerKingAction(boss, boss.phase >= 2 ? 1.2 : 1.8);
      return;
    }
    if (boss.action === 'bust') {
      // 爆牌：0.35 秒后在主角脚下与周围布下 3 处圆形预警，1.8 秒后爆炸 18 伤。
      if (!boss.fired && boss.actT >= 0.35) {
        boss.fired = true;
        const px = this.player.x;
        const py = this.player.y;
        for (let index = 0; index < 3; index += 1) {
          let cx = px;
          let cy = py;
          if (index > 0) {
            const angle = this.rng.range(0, TAU);
            const rad = this.rng.range(140, 220);
            cx = clamp(px + Math.cos(angle) * rad, FIELD.left + 60, FIELD.right - 60);
            cy = clamp(py + Math.sin(angle) * rad, FIELD.top + 60, FIELD.bottom - 60);
          }
          this.addHazard({
            mode: 'explode',
            sub: 'bomb',
            x: cx,
            y: cy,
            r: 82,
            delay: 1.8,
            damage: 18 * dmgScale,
            color: boss.accent,
            sourceId: -1,
          });
        }
        this.audio.play('slam');
        this.addFloatText(boss.x, boss.y - boss.r - 28, '爆牌', 'info');
      }
      if (boss.actT >= boss.actDur) this.finishDealerKingAction(boss, boss.phase >= 2 ? 1.3 : 1.7);
      return;
    }
    // 阶段切换等其余动作：到时后回到待机。
    if (boss.actT >= boss.actDur) this.finishDealerKingAction(boss, 1.1);
  }

  // 庄家开始一个招式动作：重置动作计时与已触发标记，并清空阶段 2 的加注定时器。
  private startDealerKingAction(boss: BossState, action: string): void {
    boss.action = action;
    boss.actT = 0;
    boss.fired = false;
    boss.fired2 = false;
    boss.fired3 = false;
    boss.actDur = action === 'fan' ? 1.0 : action === 'raise' ? 0.9 : action === 'bust' ? 1.1 : 0.8;
    if (action === 'raise') boss.spiralTimer = 0;
  }

  // 庄家招式动作结束：回到待机并按模式设置下一次出招冷却。
  private finishDealerKingAction(boss: BossState, cooldown: number): void {
    boss.action = 'idle';
    boss.actT = 0;
    boss.cd = cooldown;
  }

  // 机关裁决者 AI：沿用巨像型招式模板，并周期性布置机关轰击圈。
  private updateArbiter(boss: BossState, dt: number, dx: number, dy: number, d: number): void {
    this.updateGolem(boss, dt, dx, dy, d);
    if (boss.action === 'phase') return;
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    this.arbiterMechCd -= dt;
    if (this.arbiterMechCd <= 0) {
      this.arbiterMechCd = boss.phase >= 3 ? 2.6 : boss.phase >= 2 ? 3.4 : 4.4;
      this.fireArbiterMechRing(boss, dmgScale);
    }
  }

  // 机关轰击：以首领为中心在玩家附近与场地四周布置多枚延迟爆炸机关。
  private fireArbiterMechRing(boss: BossState, dmgScale: number): void {
    const p = this.player;
    const count = boss.phase >= 3 ? 7 : boss.phase >= 2 ? 5 : 4;
    for (let index = 0; index < count; index += 1) {
      let cx = p.x;
      let cy = p.y;
      if (index > 0) {
        const ang = (index / (count - 1)) * TAU + 0.35;
        const rad = 120 + (index % 2) * 46;
        cx = clamp(boss.x + Math.cos(ang) * rad, FIELD.left + 60, FIELD.right - 60);
        cy = clamp(boss.y + Math.sin(ang) * rad, FIELD.top + 60, FIELD.bottom - 60);
      }
      this.addHazard({
        mode: 'explode',
        sub: 'meteor',
        x: cx,
        y: cy,
        r: 84,
        delay: 0.95 + index * 0.09,
        damage: Math.round(22 * dmgScale),
        color: boss.accent,
        sourceId: -1,
      });
    }
    this.spawnRingFx(boss.x, boss.y, boss.accent, 30, 200, 6, 0.35);
    this.audio.play('portal');
    this.addFloatText(boss.x, boss.y - boss.r - 40, '机关轰击', 'info');
  }

  // 千面幻后生成镜影分身：每个分身短暂存活并在延迟后发射环形弹幕。
  private spawnMirageClones(count: number): void {
    const def = this.config.bosses.mirage;
    const limit = 4;
    for (let index = 0; index < count && this.mirageClones.length < limit; index += 1) {
      const ang = this.rng.range(0, TAU);
      const cx = clamp(this.player.x + Math.cos(ang) * 230, FIELD.left + 90, FIELD.right - 90);
      const cy = clamp(this.player.y + Math.sin(ang) * 190, FIELD.top + 90, FIELD.bottom - 90);
      const vis = buildBossVisual('mirage', this.textures, def);
      vis.view.scale.set(0.5);
      vis.view.position.set(cx, cy);
      vis.view.alpha = 0.82;
      vis.view.zIndex = cy + 6;
      this.entityLayer.addChild(vis.view);
      this.spawnRingFx(cx, cy, 0x6fe0ff, 10, 90, 4, 0.35);
      const cloneOwner = this.bossAttackSource ?? this.boss;
      this.mirageClones.push({
        x: cx,
        y: cy,
        life: 5.5,
        maxLife: 5.5,
        fired: false,
        bob: this.rng.range(0, TAU),
        ownerUid: cloneOwner?.uid ?? -2,
        ownerScale: this.bossDmgScaleOverride,
        view: vis.view,
        body: vis.body,
        aura: vis.aura,
      });
    }
    this.ui.pushFeed('镜影分身 · 躲开幻象发射的环形弹幕', 0x6fe0ff);
  }

  // 推进镜影分身：漂浮呼吸、延迟发射环形弹幕并在寿命结束后消散。
  private updateMirageClones(dt: number): void {
    if (this.mirageClones.length === 0) return;
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    for (let index = this.mirageClones.length - 1; index >= 0; index -= 1) {
      const clone = this.mirageClones[index];
      clone.life -= dt;
      clone.bob += dt;
      const age = clone.maxLife - clone.life;
      clone.view.position.y = clone.y + Math.sin(clone.bob * 2.4) * 6;
      clone.body.scale.set(1 + 0.04 * Math.sin(clone.bob * 4));
      clone.aura.alpha = 0.3 + 0.12 * Math.sin(clone.bob * 5);
      if (!clone.fired && age >= 1.2) {
        clone.fired = true;
        const count = 8;
        const offset = this.rng.range(0, TAU);
        // 按分身归属的幻后恢复出招上下文：伤害缩放、狂怒词缀与令牌减伤都与生成该分身的首领一致。
        const owner = [this.boss, this.twinPartner].find((item): item is BossState => item !== null && item.uid === clone.ownerUid) ?? null;
        const prevSource = this.bossAttackSource;
        const prevScale = this.bossDmgScaleOverride;
        const prevHolderActing = this.twinHolderActing;
        this.bossAttackSource = owner;
        this.bossDmgScaleOverride = clone.ownerScale;
        const twinOn = this.isTwinBossActive() && this.twinPartner !== null && this.boss !== null;
        this.twinHolderActing = twinOn && this.twinToken.holder === (clone.ownerUid === -3 ? 1 : 0);
        for (let k = 0; k < count; k += 1) {
          const angle = offset + (k / count) * TAU;
          this.fireEnemyBullet(clone.x + Math.cos(angle) * 22, clone.y + Math.sin(angle) * 22, angle, 170, 14 * dmgScale, 'orb', 0x6fe0ff, 7);
        }
        this.bossAttackSource = prevSource;
        this.bossDmgScaleOverride = prevScale;
        this.twinHolderActing = prevHolderActing;
        this.spawnRingFx(clone.x, clone.y, 0x6fe0ff, 14, 90, 4, 0.3);
        this.audio.play('shoot');
      }
      const fade = clone.life < 0.6 ? clamp(clone.life / 0.6, 0, 1) : 1;
      clone.view.alpha = 0.82 * fade;
      if (clone.life <= 0) {
        if (clone.view.parent) clone.view.parent.removeChild(clone.view);
        clone.view.destroy({ children: true });
        this.mirageClones.splice(index, 1);
      }
    }
  }

  // 清理全部镜影分身及其显示对象。
  private clearMirageClones(): void {
    for (const clone of this.mirageClones) {
      if (clone.view.parent) clone.view.parent.removeChild(clone.view);
      clone.view.destroy({ children: true });
    }
    this.mirageClones = [];
  }

  // 绘制首领冲锋的直线预警区域。
  private createChargeTelegraph(boss: BossState): void {
    const length = 560;
    const halfWidth = 66;
    const sx = boss.x;
    const sy = boss.y;
    const ex = sx + boss.chargeDirX * length;
    const ey = sy + boss.chargeDirY * length;
    const nx = -boss.chargeDirY * halfWidth;
    const ny = boss.chargeDirX * halfWidth;
    const g = new Graphics();
    const polygon = [sx + nx, sy + ny, sx - nx, sy - ny, ex - nx, ey - ny, ex + nx, ey + ny];
    g.poly(polygon).fill({ color: COLORS.ember, alpha: 0.1 });
    g.poly(polygon).stroke({ width: 2.5, color: COLORS.ember, alpha: 0.68 });
    for (let step = 0; step < 4; step += 1) {
      const baseX = sx + boss.chargeDirX * (150 + step * 100);
      const baseY = sy + boss.chargeDirY * (150 + step * 100);
      const tipX = baseX + boss.chargeDirX * 28;
      const tipY = baseY + boss.chargeDirY * 28;
      g.moveTo(baseX - boss.chargeDirY * 26, baseY + boss.chargeDirX * 26)
        .lineTo(tipX, tipY)
        .lineTo(baseX + boss.chargeDirY * 26, baseY - boss.chargeDirX * 26)
        .stroke({ width: 3, color: COLORS.emberBright, alpha: 0.55, join: 'miter' });
    }
    g.alpha = 0;
    this.decalLayer.addChild(g);
    boss.telegraph = g;
  }

  // 移除首领冲锋预警图形。
  private removeChargeTelegraph(boss: BossState): void {
    if (boss.telegraph) {
      boss.telegraph.destroy();
      boss.telegraph = null;
    }
  }

  // 熔核巨像 AI：近身震击、陨火轰击、直线冲锋与阶段召唤。
  private updateGolem(boss: BossState, dt: number, dx: number, dy: number, d: number): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    if (boss.action === 'idle') {
      boss.face = dx >= 0 ? 1 : -1;
      const speed = boss.phase >= 2 ? 66 : 50;
      if (d > 230) {
        boss.x += (dx / d) * speed * dt;
        boss.y += (dy / d) * speed * dt;
      }
      boss.cd -= dt;
      if (boss.cd <= 0) {
        const patterns = ['slam', 'meteor', 'charge', 'slam', 'meteor', 'charge'];
        const pattern = patterns[boss.patternIndex % patterns.length];
        boss.patternIndex += 1;
        boss.action = pattern;
        boss.actT = 0;
        boss.fired = false;
        boss.fired2 = false;
        boss.fired3 = false;
        boss.chargeHit = false;
        boss.trailTimer = 0;
        boss.patternStep = 0;
        if (pattern === 'slam') {
          boss.actDur = 1.45;
          this.addHazard({
            mode: 'explode',
            sub: 'slam',
            x: boss.x,
            y: boss.y + 8,
            r: 180,
            delay: 0.86,
            damage: 30 * dmgScale,
            color: COLORS.ember,
            sourceId: -1,
          });
        } else if (pattern === 'meteor') {
          boss.actDur = 1.7;
          const count = boss.phase >= 2 ? 5 : 3;
          const baseX = this.player.x;
          const baseY = this.player.y;
          for (let index = 0; index < count; index += 1) {
            let cx = baseX;
            let cy = baseY;
            if (index > 0) {
              const ang = this.rng.range(0, TAU);
              const off = this.rng.range(80, 175);
              cx = clamp(baseX + Math.cos(ang) * off, FIELD.left + 70, FIELD.right - 70);
              cy = clamp(baseY + Math.sin(ang) * off, FIELD.top + 70, FIELD.bottom - 70);
            }
            this.addHazard({
              mode: 'explode',
              sub: 'meteor',
              x: cx,
              y: cy,
              r: index === 0 ? 92 : 82,
              delay: 0.95 + index * 0.14,
              damage: 26 * dmgScale,
              color: COLORS.emberBright,
              sourceId: -1,
            });
          }
        } else {
          boss.actDur = 1.4;
          boss.chargeDirX = dx / d;
          boss.chargeDirY = dy / d;
          this.createChargeTelegraph(boss);
        }
      }
      return;
    }

    boss.actT += dt;
    if (boss.action === 'phase') {
      if (!boss.fired && boss.actT >= 0.36) {
        boss.fired = true;
        const second = boss.phase >= 3;
        const types: EnemyType[] = second ? ['archer', 'archer', 'brute'] : ['crawler', 'crawler', 'bomber', 'bomber'];
        types.forEach((type, index) => {
          const ang = this.rng.range(0, TAU);
          this.spawnAdd(type, !second && index === 0, boss.x + Math.cos(ang) * 118, boss.y + Math.sin(ang) * 92);
        });
        this.audio.play('bossRoar');
        this.addShake(12, 0.3);
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 0.95 : 1.35;
      }
      return;
    }

    if (boss.action === 'slam') {
      if (!boss.fired && boss.actT >= 0.86) {
        boss.fired = true;
        this.audio.play('slam');
        this.addShake(15, 0.3);
        this.spawnRingFx(boss.x, boss.y + 8, COLORS.ember, 60, 230, 10, 0.45);
        this.emitBurst(boss.x, boss.y + 10, 26, COLORS.ember, { speedMin: 100, speedMax: 360, sizeMin: 0.2, sizeMax: 0.55, lifeMin: 0.4, lifeMax: 0.65 });
        this.emitSparks(boss.x, boss.y + 12, 20, COLORS.emberHot, 420);
        const count = boss.phase >= 2 ? 14 : 10;
        const speed = boss.phase >= 2 ? 225 : 195;
        for (let index = 0; index < count; index += 1) {
          const angle = (index / count) * TAU + 0.2;
          this.fireEnemyBullet(
            boss.x + Math.cos(angle) * 34,
            boss.y + Math.sin(angle) * 34,
            angle,
            speed,
            18 * dmgScale,
            'ember',
            COLORS.ember,
            9,
          );
        }
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 1.05 : boss.phase >= 2 ? 1.35 : 1.7;
      }
      return;
    }

    if (boss.action === 'meteor') {
      if (!boss.fired && boss.actT >= 0.55) {
        boss.fired = true;
        this.audio.play('slam');
        this.addShake(6, 0.22);
        this.spawnRingFx(boss.x, boss.y, COLORS.ember, 20, 150, 6, 0.35);
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 1.1 : boss.phase >= 2 ? 1.45 : 1.85;
      }
      return;
    }

    if (boss.action === 'charge') {
      if (boss.actT < 0.72) {
        if (boss.telegraph) boss.telegraph.alpha = clamp(boss.actT / 0.72, 0, 1) * 0.92;
        return;
      }
      if (!boss.fired) {
        boss.fired = true;
        this.removeChargeTelegraph(boss);
        this.audio.play('slam');
        this.addShake(8, 0.25);
      }
      const step = 960 * dt;
      boss.x += boss.chargeDirX * step;
      boss.y += boss.chargeDirY * step;
      if (!boss.chargeHit) {
        const pd = dist(boss.x, boss.y, this.player.x, this.player.y);
        if (pd < boss.r + this.player.r + 8) {
          boss.chargeHit = true;
          const hit = this.damagePlayer(36 * dmgScale, 'boss');
          if (hit) {
            this.player.knockX += boss.chargeDirX * 430;
            this.player.knockY += boss.chargeDirY * 430;
          }
          this.emitBurst(this.player.x, this.player.y, 14, COLORS.ember, { speedMin: 80, speedMax: 300, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.3, lifeMax: 0.55 });
        }
      }
      boss.trailTimer -= dt;
      if (boss.trailTimer <= 0) {
        boss.trailTimer = 0.085;
        this.addHazard({
          mode: 'burn',
          sub: 'burn',
          x: boss.x - boss.chargeDirX * 22,
          y: boss.y - boss.chargeDirY * 22 + 8,
          r: 46,
          delay: 0,
          life: 2.6,
          damage: 9 * dmgScale,
          color: COLORS.ember,
          sourceId: -1,
          tick: 0.55,
        });
      }
      this.emitBurst(boss.x, boss.y + 8, 2, COLORS.ember, { speedMin: 20, speedMax: 90, sizeMin: 0.3, sizeMax: 0.55, lifeMin: 0.25, lifeMax: 0.45 });
      const hitWall =
        boss.x <= FIELD.left + boss.r || boss.x >= FIELD.right - boss.r || boss.y <= FIELD.top + boss.r || boss.y >= FIELD.bottom - boss.r;
      if (hitWall || boss.actT >= boss.actDur) {
        if (hitWall) {
          this.addShake(12, 0.25);
          this.emitBurst(boss.x, boss.y, 18, COLORS.emberBright, { speedMin: 80, speedMax: 300, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.3, lifeMax: 0.55 });
        }
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 2 ? 1.2 : 1.6;
      }
    }
  }

  // 虚空主母 AI：环形弹幕、新星轰击、螺旋弹幕、相位跃迁与阶段召唤。
  private updateMatriarch(boss: BossState, dt: number, dx: number, dy: number, d: number): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    // 阶段强化：按 BossDef.phases 已触发的 speedMul / hasteMul 放大移动与出招节奏。
    const { speedMul, hasteMul } = this.bossPhaseScaling(boss);
    if (boss.action === 'idle') {
      boss.face = dx >= 0 ? 1 : -1;
      const speed = (boss.phase >= 2 ? 92 : 72) * speedMul;
      let mx = 0;
      let my = 0;
      if (d < 320) {
        mx -= dx / d;
        my -= dy / d;
      } else if (d > 480) {
        mx += dx / d;
        my += dy / d;
      }
      const orbit = Math.sin(boss.bob * 0.7) * 0.7;
      mx += (-dy / d) * orbit;
      my += (dx / d) * orbit;
      mx += ((W / 2 - boss.x) / W) * 0.45;
      my += ((430 - boss.y) / H) * 0.45;
      const len = Math.hypot(mx, my) || 1;
      boss.x += (mx / len) * speed * dt;
      boss.y += (my / len) * speed * dt;
      boss.cd -= dt * hasteMul;
      if (boss.cd <= 0) {
        const patterns = ['barrage', 'nova', 'spiral', 'blink', 'nova', 'barrage', 'spiral'];
        const pattern = patterns[boss.patternIndex % patterns.length];
        boss.patternIndex += 1;
        boss.action = pattern;
        boss.actT = 0;
        boss.fired = false;
        boss.fired2 = false;
        boss.fired3 = false;
        boss.patternStep = 0;
        if (pattern === 'barrage') {
          boss.actDur = boss.phase >= 3 ? 1.4 : 1.15;
        } else if (pattern === 'nova') {
          boss.actDur = 1.6;
          this.addHazard({
            mode: 'explode',
            sub: 'nova',
            x: boss.x,
            y: boss.y,
            r: 250,
            delay: 1.15,
            damage: 32 * dmgScale,
            color: COLORS.violet,
            sourceId: -1,
          });
          const count = boss.phase >= 2 ? 5 : 3;
          const baseX = this.player.x;
          const baseY = this.player.y;
          for (let index = 0; index < count; index += 1) {
            let cx = baseX;
            let cy = baseY;
            if (index > 0) {
              const ang = this.rng.range(0, TAU);
              const off = this.rng.range(120, 240);
              cx = clamp(baseX + Math.cos(ang) * off, FIELD.left + 70, FIELD.right - 70);
              cy = clamp(baseY + Math.sin(ang) * off, FIELD.top + 70, FIELD.bottom - 70);
            }
            this.addHazard({
              mode: 'explode',
              sub: 'nova',
              x: cx,
              y: cy,
              r: index === 0 ? 88 : 82,
              delay: 1.0 + index * 0.12,
              damage: 26 * dmgScale,
              color: index % 2 === 0 ? COLORS.violet : COLORS.teal,
              sourceId: -1,
            });
          }
        } else if (pattern === 'spiral') {
          boss.actDur = boss.phase >= 2 ? 2.6 : 2.25;
          boss.spiralTimer = 0;
          boss.spiralAngle = this.rng.range(0, TAU);
        } else {
          boss.actDur = 1.15;
        }
      }
      return;
    }

    boss.actT += dt * (boss.action === 'phase' ? 1 : hasteMul);
    if (boss.action === 'phase') {
      if (!boss.fired && boss.actT >= 0.36) {
        boss.fired = true;
        const second = boss.phase >= 3;
        const adds: Array<[EnemyType, boolean]> = second
          ? [['archer', true], ['archer', false], ['bomber', false]]
          : [['crawler', false], ['crawler', false], ['archer', false]];
        adds.forEach(([type, elite]) => {
          const ang = this.rng.range(0, TAU);
          this.spawnAdd(type, elite, boss.x + Math.cos(ang) * 112, boss.y + Math.sin(ang) * 86);
        });
        this.audio.play('bossRoar');
        this.addShake(12, 0.3);
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 0.85 : 1.0;
      }
      return;
    }

    if (boss.action === 'barrage') {
      const count = boss.phase >= 2 ? 16 : 13;
      if (!boss.fired && boss.actT >= 0.5) {
        boss.fired = true;
        this.fireRing(boss, count, 165, 0, COLORS.violet, 18 * dmgScale, 8);
        this.audio.play('shoot');
        this.addShake(4, 0.15);
        this.spawnRingFx(boss.x, boss.y, COLORS.violet, 30, 150, 6, 0.3);
      }
      if (!boss.fired2 && boss.actT >= 0.8) {
        boss.fired2 = true;
        this.fireRing(boss, count, 195, Math.PI / count, COLORS.teal, 18 * dmgScale, 8);
        this.audio.play('shoot');
        this.spawnRingFx(boss.x, boss.y, COLORS.teal, 30, 170, 5, 0.3);
      }
      if (boss.phase >= 3 && !boss.fired3 && boss.actT >= 1.08) {
        boss.fired3 = true;
        this.fireRing(boss, count + 2, 215, 0, COLORS.violet, 18 * dmgScale, 8);
        this.audio.play('shoot');
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 0.85 : boss.phase >= 2 ? 1.1 : 1.45;
      }
      return;
    }

    if (boss.action === 'nova') {
      if (!boss.fired && boss.actT >= 0.4) {
        boss.fired = true;
        this.audio.play('portal');
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 1.1 : boss.phase >= 2 ? 1.4 : 1.8;
      }
      return;
    }

    if (boss.action === 'spiral') {
      boss.x += ((W / 2 - boss.x) / W) * 90 * speedMul * dt;
      boss.y += ((430 - boss.y) / H) * 90 * speedMul * dt;
      boss.spiralTimer -= dt * hasteMul;
      const arms = boss.phase >= 2 ? 3 : 2;
      let guard = 0;
      while (boss.spiralTimer <= 0 && guard < 4) {
        boss.spiralTimer += 0.105;
        guard += 1;
        const base = boss.spiralAngle;
        for (let k = 0; k < arms; k += 1) {
          this.fireEnemyBullet(
            boss.x + Math.cos(base + (k * TAU) / arms) * (boss.r * 0.55),
            boss.y + Math.sin(base + (k * TAU) / arms) * (boss.r * 0.55),
            base + (k * TAU) / arms,
            boss.phase >= 3 ? 200 : 178,
            15 * dmgScale,
            'orb',
            k % 2 === 0 ? COLORS.violet : COLORS.teal,
            7,
          );
        }
        boss.spiralAngle += 0.17;
        boss.patternStep += 1;
        if (boss.patternStep % 7 === 0) {
          this.spawnRingFx(boss.x, boss.y, COLORS.violet, 30, 110, 3, 0.25);
        }
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 0.8 : boss.phase >= 2 ? 1.0 : 1.25;
      }
      return;
    }

    if (boss.action === 'blink') {
      if (!boss.fired && boss.actT >= 0.42) {
        boss.fired = true;
        const oldX = boss.x;
        const oldY = boss.y;
        this.spawnRingFx(oldX, oldY, COLORS.violet, 20, 130, 5, 0.35);
        this.emitBurst(oldX, oldY, 18, COLORS.violet, { speedMin: 60, speedMax: 260, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.3, lifeMax: 0.55 });
        const p = this.player;
        const baseAngle = Math.atan2(oldY - p.y, oldX - p.x);
        let nx = oldX;
        let ny = oldY;
        for (let attempt = 0; attempt < 8; attempt += 1) {
          const ang = baseAngle + this.rng.range(-1.4, 1.4);
          const candX = clamp(p.x + Math.cos(ang) * 420, FIELD.left + 110, FIELD.right - 110);
          const candY = clamp(p.y + Math.sin(ang) * 420, FIELD.top + 110, FIELD.bottom - 110);
          if (dist(candX, candY, p.x, p.y) > 260) {
            nx = candX;
            ny = candY;
            break;
          }
        }
        boss.x = nx;
        boss.y = ny;
        this.audio.play('dash');
        this.addShake(6, 0.18);
        this.spawnRingFx(boss.x, boss.y, COLORS.teal, 20, 150, 6, 0.35);
        this.emitBurst(boss.x, boss.y, 18, COLORS.teal, { speedMin: 60, speedMax: 280, sizeMin: 0.2, sizeMax: 0.5, lifeMin: 0.3, lifeMax: 0.55 });
      }
      const count = boss.phase >= 2 ? 12 : 10;
      if (!boss.fired2 && boss.actT >= 0.68) {
        boss.fired2 = true;
        this.fireRing(boss, count, 185, this.rng.range(0, TAU), COLORS.teal, 17 * dmgScale, 8);
        this.audio.play('shoot');
      }
      if (boss.phase >= 3 && !boss.fired3 && boss.actT >= 0.84) {
        boss.fired3 = true;
        this.fireRing(boss, count, 210, this.rng.range(0, TAU), COLORS.violet, 17 * dmgScale, 8);
        this.audio.play('shoot');
      }
      if (boss.actT >= boss.actDur) {
        boss.action = 'idle';
        boss.actT = 0;
        boss.cd = boss.phase >= 3 ? 0.85 : boss.phase >= 2 ? 1.05 : 1.3;
      }
    }
  }

  // 从首领位置向四周发射一圈弹幕。
  private fireRing(boss: BossState, count: number, speed: number, offset: number, color: number, damage: number, radius: number): void {
    const kind = boss.kind === 'golem' || boss.kind === 'arbiter' ? 'ember' : 'orb';
    for (let index = 0; index < count; index += 1) {
      const angle = offset + (index / count) * TAU;
      this.fireEnemyBullet(
        boss.x + Math.cos(angle) * (boss.r * 0.6 + 14),
        boss.y + Math.sin(angle) * (boss.r * 0.6 + 14),
        angle,
        speed,
        damage,
        kind,
        color,
        radius,
      );
    }
  }

  // 发射一枚敌方弹幕（箭矢、熔火、虚空法球）。
  private fireEnemyBullet(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    kind: 'arrow' | 'ember' | 'orb',
    color: number,
    radius: number,
    options: { targetFlame?: boolean; curseMark?: boolean; barrage?: boolean } = {},
  ): void {
    if (this.bullets.length > 230) return;
    // 双王同场：持令牌伙伴发射的弹幕按 bossDmgScaleOverride（partnerDmgMul）缩放伤害，并叠加令牌恩赐的承伤倍率；狂怒词缀按出招首领烘焙 +30%。
    const brutalMul = this.bossAttackSource?.affixes?.includes('brutal') ? 1.3 : 1;
    const scaledDamage = Math.max(1, Math.round(damage * brutalMul * this.bossDmgScaleOverride * this.twinHolderDamageMult()));
    const view = this.buildEnemyBulletVisual(kind, color, radius);
    view.position.set(x, y);
    view.rotation = angle;
    this.bulletLayer.addChild(view);
    this.bullets.push({
      source: 'enemy',
      kind,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: radius,
      damage: scaledDamage,
      mult: 0,
      skill: false,
      color,
      view,
      life: 6,
      age: 0,
      angle,
      hitIds: new Set<number>(),
      hitBoss: false,
      trailT: this.rng.range(0, 0.08),
      rot: this.rng.range(0, TAU),
      stamp: 0,
      curseMark: options.curseMark,
      targetFlame: options.targetFlame,
      barrage: options.barrage,
    });
  }

  // 构建敌方弹幕外观：箭矢为细长光矢，法球为发光核心。
  private buildEnemyBulletVisual(kind: 'arrow' | 'ember' | 'orb', color: number, radius: number): Container {
    const view = new Container();
    const glow = makeGlowSprite(this.textures.glow, color, radius * 0.12, 0.7);
    view.addChild(glow);
    const g = new Graphics();
    if (kind === 'arrow') {
      g.poly([12, 0, -4, -4, -9, 0, -4, 4]).fill(0xffe9bd);
      g.poly([12, 0, -4, -4, -4, 4]).fill(color);
      g.moveTo(-12, 0).lineTo(-6, 0).stroke({ width: 1.5, color, alpha: 0.5 });
    } else if (kind === 'ember') {
      g.circle(0, 0, radius).fill(color);
      g.circle(-radius * 0.2, -radius * 0.2, radius * 0.55).fill(COLORS.emberHot);
      g.circle(0, 0, radius + 3).stroke({ width: 1.5, color: 0xffe9bd, alpha: 0.45 });
    } else {
      g.circle(0, 0, radius).fill(color);
      g.poly([0, -radius * 0.55, radius * 0.55, 0, 0, radius * 0.55, -radius * 0.55, 0]).fill(0xf1ebff);
      g.circle(0, 0, radius + 3).stroke({ width: 1.5, color: COLORS.teal, alpha: 0.5 });
    }
    view.addChild(g);
    return view;
  }

  // 构建玩家焚天斩的月牙剑气外观，支持按流派着色。
  private buildWaveBulletVisual(color = COLORS.ember): Container {
    const view = new Container();
    const glow = makeGlowSprite(this.textures.glow, color, 1.5, 0.55);
    view.addChild(glow);
    const g = new Graphics();
    g.arc(0, 0, 54, -0.72, 0.72).stroke({ width: 22, color, alpha: 0.32, cap: 'round' });
    g.arc(0, 0, 52, -0.68, 0.68).stroke({ width: 12, color, alpha: 0.95, cap: 'round' });
    g.arc(0, 0, 48, -0.6, 0.6).stroke({ width: 5, color: 0xfff3cf, alpha: 0.95, cap: 'round' });
    g.arc(0, 0, 37, -0.5, 0.5).stroke({ width: 3, color: 0xfff3cf, alpha: 0.85, cap: 'round' });
    view.addChild(g);
    view.blendMode = 'add';
    return view;
  }

  // 推进所有弹幕：移动、碰撞检测、拖尾与越界清理。
  private updateBullets(dt: number): void {
    this.bulletTick += 1;
    const tick = this.bulletTick;
    for (let index = this.bullets.length - 1; index >= 0; index -= 1) {
      if (index >= this.bullets.length) continue;
      const bullet = this.bullets[index];
      if (!bullet || bullet.stamp === tick) continue;
      bullet.stamp = tick;
      bullet.age += dt;
      bullet.life -= dt;
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      bullet.view.position.set(bullet.x, bullet.y);

      if (bullet.source === 'enemy') {
        bullet.view.rotation = bullet.kind === 'arrow' ? Math.atan2(bullet.vy, bullet.vx) : bullet.rot + bullet.age * 2.4;
        if (bullet.kind !== 'arrow') {
          const pulse = 1 + 0.1 * Math.sin(bullet.age * 14 + bullet.rot);
          bullet.view.scale.set(pulse);
          bullet.trailT -= dt;
          if (bullet.trailT <= 0) {
            bullet.trailT = 0.075;
            this.addParticle({
              x: bullet.x + randomRange(-3, 3),
              y: bullet.y + randomRange(-3, 3),
              vx: -bullet.vx * 0.08,
              vy: -bullet.vy * 0.08,
              life: 0.28,
              size: bullet.kind === 'ember' ? 0.32 : 0.28,
              endScale: 0.1,
              alpha: 0.5,
              color: bullet.color,
            });
          }
        }
        const p = this.player;
        // 灯焰弹只朝灵火飞行，不伤害挡在弹道上的主角；其余弹幕命中主角时结算伤害，咒弹额外叠加咒痕。
        if (!bullet.targetFlame && p.hp > 0 && p.invuln <= 0 && p.dashTime <= 0 && dist(bullet.x, bullet.y, p.x, p.y) < bullet.r + PLAYER_BODY_RADIUS) {
          // 生存时间轴环形弹幕命中时使用规则组配置的受击无敌帧，其余弹幕保持默认 0.42 秒。
          const hitInvuln = bullet.barrage && this.isSurvivalTimelineActive() ? this.config.rules.survivalTimeline.barrageHitIFrames : 0.42;
          if (this.damagePlayer(bullet.damage, 'projectile', hitInvuln)) {
            this.emitBurst(bullet.x, bullet.y, 8, bullet.color, { speedMin: 50, speedMax: 190, sizeMin: 0.18, sizeMax: 0.4, lifeMin: 0.25, lifeMax: 0.45 });
          }
          if (bullet.curseMark && this.state === 'playing') {
            this.curseMarks = addCurseMark(this.curseMarks);
            this.addFloatText(p.x + 12, p.y - 56, `咒痕 ${this.curseMarks}`, 'player');
            this.ui.pushFeed(`咒痕 ${this.curseMarks} 层 · 受到伤害 +${this.curseMarks * 2}%`, 0xb45cff);
          }
          // 弹幕命中主角后立即销毁，避免同一发弹幕在无敌结束后重复结算伤害。
          this.destroyBullet(bullet);
          if (this.state !== 'playing') return;
          continue;
        }
        // 永夜求生擦弹：敌弹贴近主角判定圈外沿擦过时累积破晓充能，每发敌弹只结算一次。
        if (this.isSurvivalTimelineActive() && !bullet.targetFlame && p.hp > 0 && !bullet.grazed && this.grazeCdT <= 0) {
          const grazeDist = dist(bullet.x, bullet.y, p.x, p.y);
          const hitRadius = bullet.r + PLAYER_BODY_RADIUS;
          if (grazeDist > hitRadius && grazeDist <= hitRadius + SURVIVAL_GRAZE_RANGE) {
            bullet.grazed = true;
            this.grazeCdT = SURVIVAL_GRAZE_COOLDOWN;
            const before = this.grazeCharge;
            this.grazeCharge = Math.min(SURVIVAL_GRAZE_MAX, this.grazeCharge + 1);
            this.emitSparks(bullet.x, bullet.y, 3, 0xffffff, 120);
            this.spawnRingFx(p.x, p.y, COLORS.ice, 18, 30, 2, 0.16);
            if (before < SURVIVAL_GRAZE_MAX && this.grazeCharge >= SURVIVAL_GRAZE_MAX) {
              this.ui.showAnnounce('破晓就绪', '下一次闪避升级为破晓闪避 · 清弹并触发凝时', COLORS.goldBright, 1.4, false);
              this.ui.pushFeed('擦弹充能已满 · 下次闪避触发破晓闪避', COLORS.goldBright);
              this.audio.play('boon');
            }
          }
        }
        if (this.isDefendingCore() && this.core && dist(bullet.x, bullet.y, this.core.x, this.core.y) < bullet.r + this.core.r) {
          this.damageCore(bullet.damage);
          this.emitBurst(bullet.x, bullet.y, 8, bullet.color, { speedMin: 50, speedMax: 190, sizeMin: 0.18, sizeMax: 0.4, lifeMin: 0.25, lifeMax: 0.45 });
          this.destroyBullet(bullet);
          if (this.state !== 'playing') return;
          continue;
        }
        if (this.isEscorting() && this.flame && dist(bullet.x, bullet.y, this.flame.x, this.flame.y) < bullet.r + this.flame.r) {
          this.damageFlame(bullet.damage);
          this.emitBurst(bullet.x, bullet.y, 8, bullet.color, { speedMin: 50, speedMax: 190, sizeMin: 0.18, sizeMax: 0.4, lifeMin: 0.25, lifeMax: 0.45 });
          this.destroyBullet(bullet);
          if (this.state !== 'playing') return;
          continue;
        }
        const out = bullet.x < -30 || bullet.x > W + 30 || bullet.y < -30 || bullet.y > H + 30;
        if (bullet.life <= 0 || out) {
          this.destroyBullet(bullet);
        }
        if (this.state !== 'playing') return;
        continue;
      }

      // 玩家灵弓箭矢：直线飞行，命中首个敌人、首领或障碍物后销毁。
      if (bullet.kind === 'arrow') {
        bullet.view.rotation = bullet.angle;
        bullet.trailT -= dt;
        if (bullet.trailT <= 0) {
          bullet.trailT = 0.045;
          this.addParticle({
            x: bullet.x - Math.cos(bullet.angle) * 14 + randomRange(-4, 4),
            y: bullet.y - Math.sin(bullet.angle) * 14 + randomRange(-4, 4),
            vx: -bullet.vx * 0.06,
            vy: -bullet.vy * 0.06,
            life: 0.22,
            size: 0.22,
            endScale: 0.08,
            alpha: 0.55,
            color: bullet.color,
            drag: 2,
          });
        }
        let hit = false;
        for (const enemy of [...this.enemies]) {
          if (!enemy.alive) continue;
          if (dist(bullet.x, bullet.y, enemy.x, enemy.y) > bullet.r + enemy.r + 10) continue;
          const roll = rollDamage(this.rng, this.stats, bullet.mult, { critBonus: this.critBonusFor(enemy, true) });
          this.hitEnemy(enemy, roll, { knockback: 140, angle: bullet.angle, from: 'attack' });
          this.emitBurst(enemy.x, enemy.y, 6, bullet.color, { speedMin: 60, speedMax: 230, sizeMin: 0.18, sizeMax: 0.42, lifeMin: 0.25, lifeMax: 0.45 });
          hit = true;
          break;
        }
        // 双王同场：收集命中半径内距离最近的一位首领结算并停止，不再按数组顺序总优先主王。
        if (!hit) {
          let nearestBoss: BossState | null = null;
          let nearestDist = Infinity;
          for (const b of this.activeBosses()) {
            const d = dist(bullet.x, bullet.y, b.x, b.y);
            if (d <= bullet.r + b.r + 10 && d < nearestDist) {
              nearestDist = d;
              nearestBoss = b;
            }
          }
          if (nearestBoss) {
            const roll = rollDamage(this.rng, this.stats, bullet.mult, { boss: true });
            this.hitBoss(nearestBoss, roll, { from: 'attack' });
            hit = true;
          }
        }
        if (!hit) {
          for (const obstacle of [...this.obstacles]) {
            if (!obstacle.alive) continue;
            if (dist(bullet.x, bullet.y, obstacle.x, obstacle.y) > bullet.r + obstacle.r + 8) continue;
            const roll = rollDamage(this.rng, this.stats, bullet.mult);
            this.damageObstacle(obstacle, roll.amount);
            hit = true;
            break;
          }
        }
        const arrowOut = bullet.x < -40 || bullet.x > W + 40 || bullet.y < -40 || bullet.y > H + 40;
        if (hit || bullet.life <= 0 || arrowOut) {
          this.destroyBullet(bullet);
        }
        if (this.state !== 'playing') return;
        continue;
      }

      // 玩家焚天斩剑气
      bullet.view.rotation = bullet.angle + Math.sin(bullet.age * 20) * 0.035;
      const grow = 1 + bullet.age * 0.3;
      bullet.view.scale.set(grow, 1 + bullet.age * 0.45);
      bullet.trailT -= dt;
      if (bullet.trailT <= 0) {
        bullet.trailT = 0.04;
        this.addParticle({
          x: bullet.x + Math.cos(bullet.angle) * 20 + randomRange(-14, 14),
          y: bullet.y + Math.sin(bullet.angle) * 20 + randomRange(-14, 14),
          vx: -bullet.vx * 0.12,
          vy: -bullet.vy * 0.12 - 20,
          life: 0.36,
          size: randomRange(0.22, 0.48),
          endScale: 0.1,
          alpha: 0.62,
          color: bullet.color,
          drag: 2,
        });
      }
      for (const obstacle of [...this.obstacles]) {
        if (!obstacle.alive) continue;
        const hitKey = 1000000000 + obstacle.id;
        if (bullet.hitIds.has(hitKey)) continue;
        if (dist(bullet.x, bullet.y, obstacle.x, obstacle.y) > bullet.r + obstacle.r + 10) continue;
        bullet.hitIds.add(hitKey);
        const roll = rollDamage(this.rng, this.stats, bullet.mult, { skill: true });
        this.damageObstacle(obstacle, roll.amount);
      }
      for (const enemy of [...this.enemies]) {
        if (!enemy.alive || bullet.hitIds.has(enemy.id)) continue;
        if (dist(bullet.x, bullet.y, enemy.x, enemy.y) > bullet.r + enemy.r + 14) continue;
        bullet.hitIds.add(enemy.id);
        const isSkill = bullet.skill;
        const roll = rollDamage(this.rng, this.stats, bullet.mult, { skill: isSkill, critBonus: this.critBonusFor(enemy, !isSkill) });
        this.hitEnemy(enemy, roll, { knockback: 240, angle: bullet.angle, from: isSkill ? 'skill' : 'attack' });
        this.emitBurst(enemy.x, enemy.y, 6, bullet.color, { speedMin: 60, speedMax: 230, sizeMin: 0.18, sizeMax: 0.42, lifeMin: 0.25, lifeMax: 0.45 });
      }
      // 双王同场：每位首领按稳定 uid 独立记录命中（主王 -2 / 伙伴 -3，晋升后不改变），剑气可先后命中两位首领。
      const piercingBosses = this.activeBosses();
      for (let bi = 0; bi < piercingBosses.length; bi += 1) {
        const b = piercingBosses[bi];
        const hitKey = b.uid;
        if (bullet.hitIds.has(hitKey)) continue;
        if (dist(bullet.x, bullet.y, b.x, b.y) > bullet.r + b.r + 14) continue;
        bullet.hitIds.add(hitKey);
        bullet.hitBoss = true;
        const roll = rollDamage(this.rng, this.stats, bullet.mult, { skill: bullet.skill, boss: true });
        this.hitBoss(b, roll, { from: bullet.skill ? 'skill' : 'attack' });
      }
      const out = bullet.x < -80 || bullet.x > W + 80 || bullet.y < -80 || bullet.y > H + 80;
      if (bullet.life <= 0 || out) {
        this.destroyBullet(bullet);
      }
      if (this.state !== 'playing') return;
    }
  }

  // 按对象引用安全移除弹幕，兼容遍历期间其他逻辑批量清理弹幕导致的下标偏移。
  private destroyBullet(bullet: Bullet): void {
    const index = this.bullets.indexOf(bullet);
    if (index < 0) return;
    if (bullet.view.parent) bullet.view.parent.removeChild(bullet.view);
    bullet.view.destroy({ children: true });
    this.bullets.splice(index, 1);
  }

  // 移除指定下标的弹幕及其显示对象。
  private removeBulletAt(index: number): void {
    const bullet = this.bullets[index];
    if (!bullet) return;
    if (bullet.view.parent) bullet.view.parent.removeChild(bullet.view);
    bullet.view.destroy({ children: true });
    this.bullets.splice(index, 1);
  }

  // 添加一个地面陷阱（延迟爆炸圈或持续燃烧区）。
  private addHazard(options: {
    mode: 'explode' | 'burn';
    sub: Hazard['sub'];
    x: number;
    y: number;
    r: number;
    delay?: number;
    life?: number;
    damage: number;
    color: number;
    sourceId: number;
    tick?: number;
  }): void {
    const view = new Container();
    view.position.set(options.x, options.y);
    const g = new Graphics();
    view.addChild(g);
    this.decalLayer.addChild(view);
    const hazard: Hazard = {
      mode: options.mode,
      sub: options.sub,
      x: options.x,
      y: options.y,
      r: options.r,
      delay: options.delay ?? 0,
      delayMax: Math.max(0.01, options.delay ?? 0.01),
      age: 0,
      life: options.life ?? 0,
      lifeMax: Math.max(0.01, options.life ?? 0.01),
      // 双王同场：持令牌伙伴生成的陷阱按 bossDmgScaleOverride（partnerDmgMul）与令牌恩赐承伤倍率缩放伤害；狂怒词缀按出招首领烘焙 +30%。
      damage: Math.max(1, Math.round(options.damage * (this.bossAttackSource?.affixes?.includes('brutal') ? 1.3 : 1) * this.bossDmgScaleOverride * this.twinHolderDamageMult())),
      color: options.color,
      tick: options.tick ?? 0.6,
      tickT: 0.05,
      sourceId: options.sourceId,
      view,
      g,
      spin: this.rng.range(0, TAU),
      dead: false,
    };
    this.hazards.push(hazard);
    this.drawHazard(hazard);
  }

  // 重绘地面陷阱的预警范围、倒计时填充或燃烧区域。
  private drawHazard(hazard: Hazard): void {
    const g = hazard.g;
    g.clear();
    if (hazard.mode === 'explode') {
      const progress = clamp(1 - Math.max(0, hazard.delay) / hazard.delayMax, 0, 1);
      g.circle(0, 0, hazard.r).fill({ color: hazard.color, alpha: 0.06 + 0.08 * progress });
      g.circle(0, 0, hazard.r).stroke({ width: 2.5, color: hazard.color, alpha: 0.55 + 0.35 * Math.sin(hazard.age * 14) });
      if (progress > 0.02) {
        g.circle(0, 0, hazard.r * progress).fill({ color: hazard.color, alpha: 0.16 });
        g.circle(0, 0, hazard.r * progress).stroke({ width: 1.5, color: 0xffffff, alpha: 0.35 });
      }
      if (hazard.sub === 'slam' || hazard.sub === 'nova') {
        g.circle(0, 0, hazard.r * 0.56).stroke({ width: 1.2, color: hazard.color, alpha: 0.34 });
        g.poly([0, -hazard.r * 0.2, hazard.r * 0.2, 0, 0, hazard.r * 0.2, -hazard.r * 0.2, 0]).stroke({ width: 1.2, color: hazard.color, alpha: 0.4 });
      }
      for (let index = 0; index < 4; index += 1) {
        const angle = hazard.spin + hazard.age * 0.8 + (index * Math.PI) / 2;
        g.moveTo(Math.cos(angle) * hazard.r * 0.86, Math.sin(angle) * hazard.r * 0.86)
          .lineTo(Math.cos(angle) * hazard.r * 1.02, Math.sin(angle) * hazard.r * 1.02)
          .stroke({ width: 2.5, color: hazard.color, alpha: 0.7 });
      }
    } else {
      const fade = clamp(hazard.life / 0.8, 0, 1);
      const pulse = 0.15 + 0.05 * Math.sin(hazard.age * 8 + hazard.spin);
      g.circle(0, 0, hazard.r).fill({ color: hazard.color, alpha: pulse * fade });
      g.circle(0, 0, hazard.r).stroke({ width: 1.6, color: hazard.color, alpha: 0.5 * fade });
      for (let index = 0; index < 4; index += 1) {
        const angle = hazard.spin + hazard.age * 1.4 + (index * Math.PI) / 2;
        g.circle(Math.cos(angle) * hazard.r * 0.45, Math.sin(angle) * hazard.r * 0.45, 4.5 + 1.8 * Math.sin(hazard.age * 10 + index))
          .fill({ color: COLORS.emberHot, alpha: 0.5 * fade });
      }
    }
  }

  // 推进所有地面陷阱的倒计时、爆炸结算或持续灼烧。
  private updateHazards(dt: number): void {
    for (let index = this.hazards.length - 1; index >= 0; index -= 1) {
      const hazard = this.hazards[index];
      hazard.age += dt;
      if (hazard.mode === 'explode') {
        hazard.delay -= dt;
        if (hazard.delay <= 0) {
          this.resolveExplosion(hazard);
          this.destroyHazardAt(index);
          if (this.state !== 'playing') return;
          continue;
        }
        this.drawHazard(hazard);
      } else {
        hazard.life -= dt;
        hazard.tickT -= dt;
        if (hazard.tickT <= 0) {
          hazard.tickT = hazard.tick;
          if (dist(hazard.x, hazard.y, this.player.x, this.player.y) < hazard.r + 6) {
            this.damagePlayer(hazard.damage, 'hazard');
            if (this.state !== 'playing') return;
          }
        }
        if (hazard.life <= 0) {
          this.destroyHazardAt(index);
          continue;
        }
        this.drawHazard(hazard);
      }
    }
  }

  // 结算爆炸陷阱：命中范围内的玩家并播放冲击波、音效与粒子。
  private resolveExplosion(hazard: Hazard): void {
    const p = this.player;
    const hit = dist(hazard.x, hazard.y, p.x, p.y) <= hazard.r + 4;
    if (hit) this.damagePlayer(hazard.damage, hazard.sub);
    if (this.isDefendingCore() && this.core && dist(hazard.x, hazard.y, this.core.x, this.core.y) <= hazard.r + this.core.r * 0.6) {
      this.damageCore(hazard.damage);
    }
    if (this.isEscorting() && this.flame && dist(hazard.x, hazard.y, this.flame.x, this.flame.y) <= hazard.r + this.flame.r * 0.6) {
      this.damageFlame(hazard.damage);
    }
    const isBoss = hazard.sub === 'slam' || hazard.sub === 'nova';
    this.addShake(hazard.sub === 'slam' ? 12 : hazard.sub === 'bomb' ? 9 : hazard.sub === 'nova' ? 7 : 5, 0.25);
    this.audio.play(hazard.sub === 'slam' || hazard.sub === 'nova' ? 'slam' : 'explode');
    this.spawnRingFx(hazard.x, hazard.y, hazard.color, hazard.r * 0.35, hazard.r * 1.12, isBoss ? 8 : 6, 0.38);
    this.emitBurst(hazard.x, hazard.y, Math.round(10 + hazard.r / 12), hazard.color, {
      speedMin: 60,
      speedMax: 260 + hazard.r,
      sizeMin: 0.2,
      sizeMax: 0.5,
      lifeMin: 0.3,
      lifeMax: 0.6,
    });
    this.emitSparks(hazard.x, hazard.y, 12, COLORS.emberHot, 300);
  }

  // 更新地面掉落物：散射、吸附、自动拾取与外观动画。
  private updatePickups(dt: number): void {
    // 疾风连杀第一档起扩大生命与装备拾取物的自动吸附范围（tier5PickupPct）。
    const magnetMul = this.isKillRushActive() ? 1 + killRushPickupBonus(this.killRushState.stacks, this.config.rules) : 1;
    for (let index = this.pickups.length - 1; index >= 0; index -= 1) {
      const pickup = this.pickups[index];
      if (pickup.dead) continue;
      pickup.age += dt;
      pickup.bob += dt;
      const p = this.player;
      if (!pickup.magnet) {
        pickup.x = clamp(pickup.x + pickup.vx * dt, FIELD.left + 24, FIELD.right - 24);
        pickup.y = clamp(pickup.y + pickup.vy * dt, FIELD.top + 24, FIELD.bottom - 24);
        const damping = Math.exp(-4 * dt);
        pickup.vx *= damping;
        pickup.vy *= damping;
        const dPlayer = dist(pickup.x, pickup.y, p.x, p.y);
        // 搜打撤：装备掉落不会自动飞向主角，需靠近拾取，否则可能被拾荒鼠叼走。
        const auto = pickup.kind === 'gold' ? pickup.age > 0.55 : pickup.kind === 'item' ? pickup.age > 0.85 && !this.isExtractionMode() : false;
        if (auto || (pickup.kind === 'health' && pickup.age > 0.25 && dPlayer < 190 * magnetMul) || (pickup.kind === 'item' && dPlayer < 110 * magnetMul)) {
          pickup.magnet = true;
        }
      } else {
        const dx = p.x - pickup.x;
        const dy = p.y - pickup.y;
        const d = Math.hypot(dx, dy) || 1;
        const speed = Math.min(1500, 300 + pickup.age * 620);
        pickup.x += (dx / d) * speed * dt;
        pickup.y += (dy / d) * speed * dt;
        if (d < 30) {
          this.collectPickup(pickup);
          this.removePickupAt(index);
          continue;
        }
      }
      pickup.view.position.set(pickup.x, pickup.y);
      if (pickup.kind === 'item' && pickup.seal) {
        pickup.seal.y = -26 + Math.sin(pickup.age * 3.6 + pickup.bob) * 4;
        if (pickup.glow) pickup.glow.alpha = 0.68 + 0.2 * Math.sin(pickup.age * 4.5 + pickup.bob);
        pickup.view.scale.set(pickup.magnet ? 0.85 : 1);
      } else if (pickup.kind === 'gold') {
        pickup.view.rotation += dt * 2.2;
        pickup.view.y = pickup.y + Math.sin(pickup.age * 5 + pickup.bob) * 2;
      } else if (pickup.kind === 'health') {
        pickup.life += dt;
        pickup.view.y = pickup.y - 4 - Math.sin(pickup.age * 4 + pickup.bob) * 3;
        pickup.view.scale.set(1 + Math.sin(pickup.age * 6) * 0.08);
        if (pickup.life > 22) {
          this.removePickupAt(index);
        }
      }
    }
  }

  // 拾取掉落物并结算金币、生命余烬或装备入包；搜打撤模式下装备战利品先收入搜刮背包。
  private collectPickup(pickup: Pickup): void {
    if (pickup.kind === 'item' && pickup.item) {
      if (this.isExtractionMode()) this.storeExtractionLoot(pickup.item, '拾取');
      else this.acquireItem(pickup.item);
    } else if (pickup.kind === 'gold') {
      this.player.gold += pickup.value;
      this.audio.play('gold');
      this.emitSparks(pickup.x, pickup.y, 3, COLORS.goldBright, 140);
    } else if (pickup.kind === 'health') {
      const p = this.player;
      // 血包回复直接把原始回复量交给 healPlayerHp（内部先叠加诅咒回复惩罚，再按缺失生命封顶），避免先截断导致重复扣减。
      const heal = this.healPlayerHp(pickup.value);
      if (heal > 0) {
        this.addFloatText(p.x + randomRange(-6, 6), p.y - 42, `+${heal}`, 'heal');
        this.audio.play('heal');
        this.emitSparks(p.x, p.y, 8, COLORS.green, 180);
      } else {
        this.player.gold += 3;
        this.audio.play('gold');
      }
    }
  }

  // 移除指定下标的掉落物及其显示对象。
  private removePickupAt(index: number): void {
    const pickup = this.pickups[index];
    if (!pickup) return;
    pickup.dead = true;
    if (pickup.view.parent) pickup.view.parent.removeChild(pickup.view);
    pickup.view.destroy({ children: true });
    this.pickups.splice(index, 1);
  }

  // 按自动分解阈值与掉落筛选规则处理一件战利品，被过滤时折算金币并返回 true。
  private shouldAutoSalvageDrop(item: Item, current: Item | undefined): string | null {
    if (this.lootPrefs.filterSlot !== 'all' && item.slot !== this.lootPrefs.filterSlot) return '掉落筛选';
    if (this.lootPrefs.filterRarity >= 0 && item.rarity < this.lootPrefs.filterRarity) return '掉落筛选';
    if (this.lootPrefs.autoSalvageBelow >= 0 && item.rarity <= this.lootPrefs.autoSalvageBelow && current && item.score <= current.score) {
      return '自动分解';
    }
    return null;
  }

  // 获得装备：命中筛选或自动分解规则时直接折算金币；开启自动穿戴且新装备战力更高时自动换上，否则收入背包。
  private acquireItem(item: Item): void {
    if (!this.previewMode && item.rarity >= 4) this.metaProgress.legendFound += 1;
    const current = this.equipped[item.slot];
    const rarity = this.config.loot.rarities[item.rarity] ?? this.config.loot.rarities[0];
    const reason = this.shouldAutoSalvageDrop(item, current);
    if (reason) {
      const gold = salvageValue(item);
      this.player.gold += gold;
      this.ui.pushFeed(
        `${reason} [${rarityLabel(item.rarity, this.config)}] ${item.name} · 金币 +${gold}`,
        COLORS.muted,
      );
      this.audio.play('gold');
      this.checkAchievements();
      return;
    }
    // 自动穿戴裁决：关闭开关、部位锁定、最低稀有度与套装保护均会让升级装备只入包不自动穿戴。
    const policy = this.autoEquipPolicy(item.slot);
    const decision = evaluateAutoEquip(item, current, this.equipped, policy);
    if (decision.equip) {
      this.equipped[item.slot] = item;
      this.refreshStats();
      if (current) this.pushToBag(current);
      const diff = item.score - (current?.score ?? 0);
      this.ui.pushFeed(
        `已装备 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 战力 +${diff}`,
        rarity.color,
      );
      this.audio.play(item.rarity >= 2 ? 'rare' : 'pickup');
      this.announceRareDrop(item, rarity);
      this.pushAffixNotice(item);
    } else {
      const stored = this.pushToBag(item);
      if (stored) {
        const hint = decision.isUpgrade ? this.autoEquipSkipHint(decision.reason) : '';
        this.ui.pushFeed(
          `获得 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 战力 ${item.score}${hint ? ` · ${hint}` : ''}`,
          rarity.color,
        );
        // 升级装备被关闭开关或保护策略拦下、或史诗以上掉落入包时，在屏幕边缘弹出非阻塞掉落提示，不占用首领与中心公告位置。
        if (decision.isUpgrade || item.rarity >= 3) {
          const sub = decision.isUpgrade
            ? `${current ? `战力 +${item.score - current.score}` : '新部位'} · ${this.autoEquipSkipHint(decision.reason, true) || '待穿戴'}`
            : `战力 ${item.score} · 已收入背包`;
          this.ui.showLootNotice(`${rarity.name} · ${item.name}`, sub, rarity.color);
        }
      }
      this.audio.play('pickup');
      this.pushAffixNotice(item);
    }
    this.syncEquipmentProgress();
    this.checkAchievements();
  }

  // 史诗以上装备获得时弹出全屏公告，提示装备名称与战力。
  private announceRareDrop(item: Item, rarity: { name: string; color: number }): void {
    if (item.rarity < 3) return;
    this.ui.showAnnounce(
      `${rarity.name}装备现世`,
      `${item.name}  ·  战力 ${item.score}`,
      rarity.color,
      2.0,
      false,
    );
  }

  // 史诗以上装备附带传奇词缀或套装时，推送一条简短提示并检查新激活的套装档位。
  private pushAffixNotice(item: Item): void {
    if (item.affixId) {
      this.ui.pushFeed(`传奇词缀 · ${item.name}：${getLegendaryAffix(item.affixId)?.name ?? item.affixId}`, 0xffd166);
    }
    if (item.setId) {
      const set = getItemSet(item.setId);
      const tier = this.setTier(item.setId as ItemSetId);
      if (set) {
        const tierName = tier > 0 ? set.tiers.find((t) => t.pieces === tier)?.name : '';
        this.ui.pushFeed(
          `套装 · ${set.name} ${Math.min(5, countSetPieces(this.equipped)[item.setId as ItemSetId])}/5${tierName ? ` · 已激活「${tierName}」` : ''}`,
          set.color,
        );
      }
    }
  }

  // 将装备放入背包；背包已满时只在评分更高时替换最低装备，否则直接分解新装备并返还金币。
  private pushToBag(item: Item): boolean {
    const cap = Math.max(1, this.config.loot.bagCap);
    if (this.bag.length >= cap) {
      let worstIndex = 0;
      for (let index = 1; index < this.bag.length; index += 1) {
        if (this.bag[index].score < this.bag[worstIndex].score) worstIndex = index;
      }
      const worst = this.bag[worstIndex];
      if (item.score <= worst.score) {
        const gold = salvageValue(item);
        this.player.gold += gold;
        this.ui.pushFeed(`背包已满，分解 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 金币 +${gold}`, COLORS.muted);
        return false;
      }
      const removed = this.bag.splice(worstIndex, 1)[0];
      const gold = salvageValue(removed);
      this.player.gold += gold;
      this.ui.pushFeed(`背包已满，分解 [${rarityLabel(removed.rarity, this.config)}] ${removed.name} · 金币 +${gold}`, COLORS.muted);
    }
    this.bag.push(item);
    return true;
  }

  // 在场景中生成装备掉落物。
  private spawnItemPickup(item: Item, x: number, y: number): void {
    const visual: LootVisual = buildLootVisual(item.rarity, item.slot, this.textures, this.config);
    const angle = this.rng.range(0, TAU);
    const speed = this.rng.range(50, 150);
    visual.view.position.set(x, y);
    this.lootLayer.addChild(visual.view);
    this.pickups.push({
      kind: 'item',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      magnet: false,
      value: 0,
      item,
      view: visual.view,
      glow: visual.glow,
      seal: visual.seal,
      bob: this.rng.range(0, TAU),
      life: 0,
      dead: false,
    });
  }

  // 在场景中生成金币掉落物。
  private spawnGoldPickup(x: number, y: number, value: number): void {
    const view = buildGoldVisual(this.textures);
    const angle = this.rng.range(0, TAU);
    const speed = this.rng.range(70, 200);
    view.position.set(x, y);
    this.lootLayer.addChild(view);
    this.pickups.push({
      kind: 'gold',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      magnet: false,
      value,
      view,
      bob: this.rng.range(0, TAU),
      life: 0,
      dead: false,
    });
  }

  // 在场景中生成回复生命的余烬掉落物。
  private spawnHealthPickup(x: number, y: number, value: number): void {
    const view = buildHealthVisual(this.textures);
    const angle = this.rng.range(0, TAU);
    const speed = this.rng.range(40, 110);
    view.position.set(x, y);
    this.lootLayer.addChild(view);
    this.pickups.push({
      kind: 'health',
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      magnet: false,
      value,
      view,
      bob: this.rng.range(0, TAU),
      life: 0,
      dead: false,
    });
  }

  // 从对象池获取或新建粒子精灵，避免密集弹幕场景频繁创建与销毁节点。
  private acquireParticleSprite(tex: 'glow' | 'dot'): Sprite {
    const reused = this.particlePool.pop();
    if (reused) {
      reused.texture = tex === 'dot' ? this.textures.dot : this.textures.glow;
      reused.visible = true;
      reused.rotation = 0;
      reused.blendMode = 'add';
      return reused;
    }
    const sprite = new Sprite(tex === 'dot' ? this.textures.dot : this.textures.glow);
    sprite.blendMode = 'add';
    return sprite;
  }

  // 回收粒子精灵到对象池，超过上限时再真正销毁。
  private releaseParticleSprite(sprite: Sprite): void {
    if (sprite.parent) sprite.parent.removeChild(sprite);
    sprite.visible = false;
    if (this.particlePool.length < 220) this.particlePool.push(sprite);
    else sprite.destroy();
  }

  // 从飘字对象池获取或创建指定风格的文本节点。
  private acquireFloatText(kind: FloatKind, content: string): ReturnType<typeof makeText> {
    const pool = this.floatPool.get(kind) ?? [];
    const reused = pool.pop();
    if (reused) {
      reused.text = content;
      reused.visible = true;
      reused.alpha = 1;
      reused.rotation = 0;
      reused.scale.set(1);
      return reused;
    }
    const cfg = FLOAT_STYLES[kind];
    return makeText(content, {
      size: cfg.size,
      font: kind === 'crit' ? 'body' : 'num',
      weight: 'bold',
      color: cfg.color,
      anchor: 0.5,
      stroke: 0x08060c,
      strokeWidth: 4,
    });
  }

  // 回收飘字文本节点到对应风格的对象池。
  private releaseFloatText(kind: FloatKind, text: ReturnType<typeof makeText>): void {
    if (text.parent) text.parent.removeChild(text);
    text.visible = false;
    const pool = this.floatPool.get(kind) ?? [];
    if (pool.length < 36) {
      pool.push(text);
      this.floatPool.set(kind, pool);
    } else {
      text.destroy();
    }
  }

  // 清空并销毁全部渲染对象池，通常在开始新局或离开战斗时调用。
  private destroyRenderPools(): void {
    for (const list of this.floatPool.values()) {
      for (const text of list) text.destroy();
    }
    this.floatPool.clear();
    for (const sprite of this.particlePool) sprite.destroy();
    this.particlePool = [];
  }

  // 添加单个粒子精灵并维护粒子总量上限，优先复用池中节点。
  private addParticle(options: ParticleOptions): void {
    if (this.particles.length >= 680) {
      const oldest = this.particles.shift();
      if (oldest) this.releaseParticleSprite(oldest.sprite);
    }
    const tex = options.tex === 'dot' ? 'dot' : 'glow';
    const sprite = this.acquireParticleSprite(tex);
    sprite.anchor.set(0.5);
    sprite.tint = options.color;
    sprite.position.set(options.x, options.y);
    sprite.scale.set(options.size);
    sprite.alpha = options.alpha ?? 1;
    this.fxLayer.addChild(sprite);
    this.particles.push({
      sprite,
      vx: options.vx,
      vy: options.vy,
      life: options.life,
      maxLife: options.life,
      size: options.size,
      endScale: options.endScale ?? 0.25,
      alpha: options.alpha ?? 1,
      gravity: options.gravity ?? 0,
      drag: options.drag ?? 0,
      spin: options.spin ?? 0,
      rotation: 0,
    });
  }

  // 向四周或指定方向发射一组柔和光团粒子（仅使用视觉随机源，避免消耗玩法随机数影响种子复现）。
  private emitBurst(x: number, y: number, count: number, color: number, options: BurstOptions = {}): void {
    const speedMin = options.speedMin ?? 60;
    const speedMax = options.speedMax ?? 260;
    const sizeMin = options.sizeMin ?? 0.18;
    const sizeMax = options.sizeMax ?? 0.45;
    const lifeMin = options.lifeMin ?? 0.35;
    const lifeMax = options.lifeMax ?? 0.65;
    const baseAngle = options.angle ?? 0;
    const spread = options.spread ?? TAU;
    for (let index = 0; index < count; index += 1) {
      const angle = options.angle !== undefined ? baseAngle + randomRange(-spread / 2, spread / 2) : randomRange(0, TAU);
      const speed = randomRange(speedMin, speedMax);
      this.addParticle({
        x: x + randomRange(-8, 8),
        y: y + randomRange(-8, 8),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: randomRange(lifeMin, lifeMax),
        size: randomRange(sizeMin, sizeMax),
        endScale: 0.15,
        alpha: 0.9,
        color,
        gravity: options.gravity ?? 0,
        drag: options.drag ?? 2.6,
        tex: options.tex ?? 'glow',
      });
    }
  }

  // 发射明亮锐利的火花粒子，用于命中与暴击反馈（仅使用视觉随机源，避免消耗玩法随机数）。
  private emitSparks(x: number, y: number, count: number, color: number, speed = 260, angle?: number, spread = Math.PI): void {
    for (let index = 0; index < count; index += 1) {
      const dir = angle !== undefined ? angle + randomRange(-spread, spread) : randomRange(0, TAU);
      const v = randomRange(speed * 0.35, speed);
      this.addParticle({
        x,
        y,
        vx: Math.cos(dir) * v,
        vy: Math.sin(dir) * v,
        life: randomRange(0.22, 0.48),
        size: randomRange(0.2, 0.46),
        endScale: 0.05,
        alpha: 1,
        color,
        drag: 4.2,
        gravity: 40,
        tex: 'dot',
      });
    }
  }

  // 生成一段沿地面扩张的扩散圆环特效。
  private spawnRingFx(x: number, y: number, color: number, startR: number, endR: number, width: number, dur: number): void {
    const view = new Container();
    view.position.set(x, y);
    view.blendMode = 'add';
    const g = new Graphics();
    view.addChild(g);
    this.fxLayer.addChild(view);
    this.effects.push({
      view,
      t: 0,
      dur,
      update: (k: number) => {
        const r = lerp(startR, endR, easeOutCubic(k));
        g.clear();
        g.circle(0, 0, r).stroke({ width: Math.max(1, width * (1 - k * 0.65)), color, alpha: (1 - k) * 0.92 });
        if (k > 0.12) {
          g.circle(0, 0, r * 0.84).stroke({ width: 1.2, color: 0xffffff, alpha: (1 - k) * 0.28 });
        }
      },
    });
  }

  // 绘制一条短暂消散的直线光束，用于自动防御塔射击反馈。
  private spawnBeamFx(x1: number, y1: number, x2: number, y2: number, color: number, width: number, dur: number): void {
    const view = new Container();
    view.blendMode = 'add';
    const g = new Graphics();
    view.addChild(g);
    this.fxLayer.addChild(view);
    this.effects.push({
      view,
      t: 0,
      dur,
      update: (k: number) => {
        g.clear();
        const alpha = Math.max(0, 1 - k);
        g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: Math.max(1, width * (1 - k * 0.5)), color, alpha: alpha * 0.9 });
        g.moveTo(x1, y1).lineTo(x2, y2).stroke({ width: Math.max(1, width * 0.4), color: 0xffffff, alpha: alpha * 0.65 });
      },
    });
  }

  // 生成弧形挥砍光效，可表现普通三连斩、爪击与环形斩。
  private spawnSlashFx(
    x: number,
    y: number,
    angle: number,
    radius: number,
    arc: number,
    color: number,
    dir: number,
    heavy: boolean,
    fullCircle: boolean,
  ): void {
    const view = new Container();
    view.position.set(x, y);
    view.blendMode = 'add';
    const g = new Graphics();
    const full = fullCircle || arc >= TAU - 0.05;
    const start = full ? 0.1 : -arc / 2;
    const end = full ? TAU - 0.15 : arc / 2;
    g.arc(0, 0, radius - 10, start, end).stroke({ width: heavy ? 22 : 15, color, alpha: 0.26, cap: 'round' });
    g.arc(0, 0, radius, start * 0.96, end * 0.96).stroke({ width: heavy ? 12 : 8, color, alpha: 0.95, cap: 'round' });
    g.arc(0, 0, radius - 2, start * 0.9, end * 0.9).stroke({ width: heavy ? 5 : 3, color: 0xffffff, alpha: 0.9, cap: 'round' });
    view.addChild(g);
    const baseRotation = full ? angle : angle - dir * 0.45;
    view.rotation = baseRotation;
    this.fxLayer.addChild(view);
    this.effects.push({
      view,
      t: 0,
      dur: heavy ? 0.3 : 0.24,
      update: (k: number) => {
        const e = easeOutCubic(k);
        view.rotation = baseRotation + dir * (full ? 4.4 : 1.1) * e;
        view.alpha = Math.pow(1 - k, 1.6);
        const s = 0.76 + 0.36 * e;
        view.scale.set(s);
      },
    });
  }

  // 生成弓箭手蓄力瞄准时的虚线预警。
  private spawnTelegraphLine(x1: number, y1: number, x2: number, y2: number, color: number, dur: number): void {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const view = new Container();
    view.position.set(x1, y1);
    view.rotation = Math.atan2(y2 - y1, x2 - x1);
    const g = new Graphics();
    for (let d = 0; d < length; d += 28) {
      g.moveTo(d, 0).lineTo(Math.min(d + 15, length), 0).stroke({ width: 2, color, alpha: 0.7 });
    }
    g.circle(length, 0, 5).fill({ color, alpha: 0.85 });
    g.circle(length, 0, 12).stroke({ width: 1.5, color, alpha: 0.6 });
    view.addChild(g);
    this.decalLayer.addChild(view);
    this.effects.push({
      view,
      t: 0,
      dur,
      update: (k: number) => {
        view.alpha = k > 0.72 ? clamp((1 - k) / 0.28, 0, 1) : 0.85 + 0.15 * Math.sin(k * 40);
      },
    });
  }

  // 生成一条带描边的飘动伤害/回复数字，文本节点优先从对象池复用。
  private addFloatText(x: number, y: number, content: string, kind: FloatKind): void {
    if (this.floats.length >= MAX_FLOAT_TEXTS) {
      const oldest = this.floats.shift();
      if (oldest) {
        if (oldest.targetId !== undefined && this.damageFloatByTarget.get(oldest.targetId) === oldest) this.damageFloatByTarget.delete(oldest.targetId);
        this.releaseFloatText(oldest.kind, oldest.text);
      }
    }
    const cfg = FLOAT_STYLES[kind];
    const text = this.acquireFloatText(kind, content);
    text.position.set(x, y);
    this.textLayer.addChild(text);
    this.floats.push({
      text,
      kind,
      startX: x,
      startY: y,
      vx: randomRange(-16, 16),
      rise: cfg.rise,
      t: 0,
      dur: cfg.dur,
      crit: cfg.crit,
    });
  }

  // 生成伤害数字：按偏好（全部/仅暴击/关闭）过滤，同一目标 0.18 秒内的普通伤害合并累加，暴击单独显示。
  private spawnDamageNumber(x: number, y: number, amount: number, crit: boolean, targetId = -1): void {
    const decision = this.damageAggregator.record(targetId, amount, crit, this.runTime, this.controlPrefs.damageNumbers);
    if (decision.action === 'skip') return;
    if (decision.action === 'merge') {
      const existing = this.damageFloatByTarget.get(targetId);
      if (existing && this.floats.includes(existing)) {
        existing.text.text = `${decision.total}`;
        existing.t = 0;
        return;
      }
    }
    this.addFloatText(x, y, crit ? `暴击 ${decision.total}` : `${decision.total}`, crit ? 'crit' : 'enemy');
    const created = this.floats[this.floats.length - 1];
    if (created) {
      created.targetId = targetId;
      this.damageFloatByTarget.set(targetId, created);
    }
  }

  // 触发命中停顿：秒数按档位传入，同帧多次命中取最大值且不超过上限；关闭打击停顿或减少动效时跳过。
  private addHitStop(seconds: number): void {
    if (seconds <= 0 || !hitStopEnabled(this.controlPrefs)) return;
    // 停顿强度为 0–1.5 倍率：0 时不触发，1 保持档位原值，大于 1 时延长档位时长但仍受 HITSTOP_MAX 上限约束。
    const scale = clamp(this.controlPrefs.hitStopScale ?? 1, 0, 1.5);
    const scaled = seconds * scale;
    if (scaled <= 0) return;
    this.hitStopT = mergeHitStop(this.hitStopT, scaled);
  }

  // 更新所有粒子：位移、阻力、重力、缩放与淡出。
  private updateParticles(dt: number): void {
    for (let index = this.particles.length - 1; index >= 0; index -= 1) {
      const particle = this.particles[index];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.releaseParticleSprite(particle.sprite);
        this.particles.splice(index, 1);
        continue;
      }
      const damping = particle.drag > 0 ? Math.exp(-particle.drag * dt) : 1;
      particle.vx *= damping;
      particle.vy = particle.vy * damping + particle.gravity * dt;
      particle.sprite.x += particle.vx * dt;
      particle.sprite.y += particle.vy * dt;
      particle.rotation += particle.spin * dt;
      particle.sprite.rotation = particle.rotation;
      const k = particle.life / particle.maxLife;
      const age = 1 - k;
      const scale = particle.size * lerp(1, particle.endScale, age);
      particle.sprite.scale.set(scale);
      particle.sprite.alpha = particle.alpha * clamp(k / 0.45, 0, 1);
    }
  }

  // 更新所有自定义图形特效，生命周期结束后自动移除。
  private updateEffects(dt: number): void {
    for (let index = this.effects.length - 1; index >= 0; index -= 1) {
      const effect = this.effects[index];
      effect.t += dt;
      const k = clamp(effect.t / effect.dur, 0, 1);
      effect.update(k);
      if (effect.t >= effect.dur) {
        if (effect.view.parent) effect.view.parent.removeChild(effect.view);
        effect.view.destroy({ children: true });
        this.effects.splice(index, 1);
      }
    }
  }

  // 更新所有飘动文字的位置、缩放与淡出。
  private updateFloats(dt: number): void {
    for (let index = this.floats.length - 1; index >= 0; index -= 1) {
      const float = this.floats[index];
      float.t += dt;
      const k = float.t / float.dur;
      if (k >= 1) {
        this.releaseFloatText(float.kind, float.text);
        // 飘字结束时同步移除聚合表条目（仅当表内仍指向该飘字），避免长局内按受击目标数无界累积。
        if (float.targetId !== undefined && this.damageFloatByTarget.get(float.targetId) === float) this.damageFloatByTarget.delete(float.targetId);
        this.floats.splice(index, 1);
        continue;
      }
      float.text.x = float.startX + float.vx * float.t;
      float.text.y = float.startY - float.rise * easeOutCubic(k);
      float.text.alpha = k > 0.65 ? clamp((1 - k) / 0.35, 0, 1) : 1;
      const base = float.crit ? 1.14 : 1;
      const pop = k < 0.16 ? 0.55 + easeOutBack(k / 0.16) * 0.55 : 1.1 - 0.1 * clamp((k - 0.16) / 0.22, 0, 1);
      float.text.scale.set(base * pop);
    }
  }

  // 持续生成环境余烬粒子与火盆火星，让场景保持呼吸感；使用纯视觉随机源，不消耗玩法随机数。
  private updateAmbient(dt: number): void {
    this.ambientTimer -= dt;
    while (this.ambientTimer <= 0) {
      this.ambientTimer += 0.11;
      if (this.particles.length > 560) break;
      const fromBrazier = this.arena.braziers.length > 0 && Math.random() < 0.3;
      let x = randomRange(FIELD.left + 20, FIELD.right - 20);
      let y = randomRange(FIELD.top + 30, FIELD.bottom);
      if (fromBrazier) {
        const brazier = this.arena.braziers[Math.floor(Math.random() * this.arena.braziers.length)];
        x = brazier.x + randomRange(-9, 9);
        y = brazier.y - 38;
      }
      const roll = Math.random();
      const color = roll < 0.28 ? COLORS.gold : roll < 0.36 ? COLORS.teal : COLORS.ember;
      const big = Math.random() < 0.16;
      this.addParticle({
        x,
        y,
        vx: randomRange(-16, 16),
        vy: randomRange(-54, -24),
        life: randomRange(2.0, 4.2),
        size: big ? randomRange(0.14, 0.24) : randomRange(0.06, 0.14),
        endScale: 0.2,
        alpha: big ? 0.55 : 0.42,
        color,
        gravity: -8,
        drag: 0.22,
      });
    }
    this.arena.sigil.rotation += dt * 0.022;
  }

  // 更新摄像机震动：trauma 模型按 trauma² 计算确定性正弦叠加偏移；关闭屏幕震动或减少动效时归零。
  private updateCamera(dt: number): void {
    this.shakeClock += dt;
    if (!this.controlPrefs.screenShake || this.controlPrefs.reducedMotion) {
      this.trauma = 0;
      if (this.world.position.x !== 0 || this.world.position.y !== 0) this.world.position.set(0, 0);
      return;
    }
    this.trauma = decayTrauma(this.trauma, dt);
    const offset = traumaShakeOffset(this.trauma, this.shakeClock, TRAUMA_MAX_SHAKE_PX, this.controlPrefs.shakeScale);
    this.world.position.set(offset.x, offset.y);
  }

  // 触发一次摄像机震动：沿用原有力度参数，换算为 trauma 增量（magnitude / 12，封顶 1）；关闭震动或减少动效时跳过。
  private addShake(magnitude: number, _duration = 0.3): void {
    if (!this.controlPrefs.screenShake || this.controlPrefs.reducedMotion) return;
    this.trauma = addTrauma(this.trauma, magnitude / 12);
  }

  // 触发全屏闪光：经闪光闸门限制（0.34 秒最小间隔、透明度上限 0.35、减少动效缩放）；exempt 用于首领阶段切换等关键事件。
  private flashScreen(alpha: number, color: number, exempt = false): void {
    const gate = gateFlash(this.flashGate, this.elapsed, alpha, {
      reducedMotion: this.controlPrefs.reducedMotion,
      exempt,
    });
    if (!gate.allowed) return;
    this.flashSprite.tint = color;
    this.flashSprite.alpha = Math.max(this.flashSprite.alpha, gate.alpha);
    this.flashRate = Math.max(0.5, this.flashSprite.alpha / 0.22);
  }

  // 每帧递减全屏闪光透明度直至消失。
  private updateScreenFlash(dt: number): void {
    if (this.flashSprite.alpha > 0) {
      this.flashSprite.alpha = Math.max(0, this.flashSprite.alpha - dt * this.flashRate);
    }
  }

  // 判断操控面板是否正打开或处于手柄按键捕获中，用于屏蔽手柄操作避免面板内按键误触游戏界面。
  private isControlDockBlocking(): boolean {
    if (typeof document === 'undefined') return false;
    const dock = document.querySelector('.control-dock');
    if (!dock) return false;
    return dock.classList.contains('control-dock-open') || Boolean(dock.querySelector('.control-binding-capturing'));
  }

  // 轮询标准手柄输入：处理移动/瞄准持续量、动作键边沿触发与各界面快捷操作。
  private pollGamepad(): void {
    let pad: GamepadLike | null = null;
    try {
      const pads = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
        ? (navigator.getGamepads() as unknown as ArrayLike<GamepadLike | null>)
        : null;
      pad = findActiveGamepad(pads);
    } catch {
      pad = null;
    }
    // 未连接手柄时跳过读取对象分配，仅在连接事件或降频检测触发时进入。
    if (!pad && !this.gamepadConnected) return;
    const reading = readGamepad(pad, {
      bindings: this.controlPrefs.gamepadBindings,
      deadzone: this.controlPrefs.gamepadDeadzone,
      innerDeadzone: this.controlPrefs.gamepadInnerDeadzone,
      sensitivity: this.controlPrefs.gamepadSensitivity,
    });
    this.gamepad = reading;
    if (reading.connected !== this.gamepadConnected || reading.id !== this.gamepadId) {
      this.gamepadConnected = reading.connected;
      this.gamepadId = reading.id;
      window.dispatchEvent(new CustomEvent('ember-gamepad-status', { detail: { connected: reading.connected, id: reading.id } }));
    }
    const edges = gamepadPressedEdges(reading, this.gamepadPrev);
    this.gamepadPrev = reading.connected ? reading : null;
    if (!reading.connected) return;
    // 操控面板打开或正在捕获手柄按键时只更新连接状态，不把面板内的按键传给被遮挡的标题页 / 暂停页 / 战斗。
    if (this.isControlDockBlocking()) return;
    // 手柄摇杆过阈值或右摇杆瞄准时记录手柄为最近瞄准输入源，左摇杆单独移动时不再被残留鼠标位置抢占瞄准。
    if (reading.aimActive || Math.hypot(reading.moveX, reading.moveY) > 0.3) this.lastAimInput = 'gamepad';
    const dirX = reading.moveX > 0.55 || reading.aimX > 0.55 ? 1 : reading.moveX < -0.55 || reading.aimX < -0.55 ? -1 : 0;
    const dirY = reading.moveY > 0.55 ? 1 : reading.moveY < -0.55 ? -1 : 0;
    // 玩法进行中仅塔防与搜打撤需要持续记录方向输入（切换建塔点 / 塔种、存入安全箱），其余状态每帧清零。
    const padNavActive =
      this.state === 'levelup' ||
      this.state === 'inventory' ||
      this.state === 'altar' ||
      this.state === 'gate' ||
      this.state === 'camp' ||
      this.state === 'codex' ||
      this.state === 'gamble' ||
      this.state === 'deck' ||
      (this.state === 'playing' && (this.isTowerMode() || this.isExtractionMode()));
    if (!padNavActive) {
      this.padNavX = 0;
      this.padNavY = 0;
    }
    if (this.state === 'title') {
      if (edges.confirm) {
        this.audio.unlock();
        this.audio.play('click');
        this.startRun();
      }
      return;
    }
    if (this.state === 'intro') {
      if (edges.confirm) this.dismissIntro();
      return;
    }
    if (this.state === 'altar' || this.state === 'gate') {
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX !== 0) this.moveChoiceSelection(dirX);
      }
      if (edges.confirm) {
        if (this.state === 'altar') this.chooseAltar(this.choiceIndex);
        else this.chooseGate(this.choiceIndex);
      }
      return;
    }
    if (this.state === 'camp') {
      // 营地手柄操作：左右切换卡片，确认购买，返回键直接出发。
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX !== 0) this.moveChoiceSelection(dirX);
      }
      if (edges.confirm) this.chooseCamp(this.choiceIndex);
      else if (edges.pause) this.chooseCamp(this.ui.getChoiceCount() - 1);
      return;
    }
    if (this.state === 'gamble') {
      // 赌桌手柄操作：左右切换押注档位或结果选项；确认键发牌 / 停牌 / 确认选项；Q 要牌、E 翻倍、冲刺键收手、返回键跳过或离开。
      const table = this.gambleTable;
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX !== 0) {
          if (!table) this.moveGambleBet(dirX);
          else if (table.phase === 'result') {
            const count = Math.max(1, this.gambleResultOptions().length);
            this.gambleResultIndex = (this.gambleResultIndex + dirX + count) % count;
            this.audio.play('select');
            this.showGambleTable();
          }
        }
      }
      if (edges.confirm) {
        if (!table) this.handleGambleCommand('deal');
        else if (table.phase === 'player') this.handleGambleCommand('stand');
        else {
          const options = this.gambleResultOptions();
          const option = options[clamp(this.gambleResultIndex, 0, Math.max(0, options.length - 1))];
          if (option) this.handleGambleCommand(option.id);
        }
      } else if (edges.q) this.handleGambleCommand('hit');
      else if (edges.e) this.handleGambleCommand('double');
      else if (edges.dash) this.handleGambleCommand('surrender');
      else if (edges.pause) {
        // 玩家阶段按 Start 视作收手并走完整结算流程；结果阶段不直接离场，避免误触放弃已有筹码。
        if (!table) this.handleGambleCommand('skip');
        else if (table.phase === 'player') this.handleGambleCommand('surrender');
        else if (table.teaching) this.handleGambleCommand('continue');
      }
      return;
    }
    if (this.state === 'deck') {
      // 牌组手柄操作：战斗时左右切手牌、上下切目标、确认键出牌、Q 结束回合；奖励/营地左右切选项、确认选择、返回键跳过或休息。
      const run = this.deckRun;
      if (!run) return;
      if (run.phase === 'battle' && run.battle) {
        const hand = run.battle.hand;
        if (dirX !== this.padNavX) {
          this.padNavX = dirX;
          if (dirX !== 0 && hand.length > 0) {
            this.deckPadIndex = (clamp(this.deckPadIndex, 0, hand.length - 1) + dirX + hand.length) % hand.length;
            this.audio.play('select');
            this.refreshDeckView();
          }
        }
        if (dirY !== this.padNavY) {
          this.padNavY = dirY;
          if (dirY !== 0) this.cycleDeckTarget(dirY);
        }
        if (edges.pause) {
          this.openPause();
          return;
        }
        if (edges.confirm && hand.length > 0) {
          const card = hand[clamp(this.deckPadIndex, 0, hand.length - 1)];
          if (card) this.playDeckCard(card.uid);
        } else if (edges.q) this.endDeckTurn();
        else if (edges.e) this.cycleDeckTarget(1);
        return;
      }
      if (run.phase === 'reward' && run.reward) {
        const count = run.reward.choices.length + 1;
        if (dirX !== this.padNavX) {
          this.padNavX = dirX;
          if (dirX !== 0) {
            this.deckPadIndex = (clamp(this.deckPadIndex, 0, count - 1) + dirX + count) % count;
            this.audio.play('select');
            this.refreshDeckView();
          }
        }
        if (edges.pause) {
          this.openPause();
          return;
        }
        if (edges.confirm) {
          const index = clamp(this.deckPadIndex, 0, count - 1);
          if (index >= run.reward.choices.length) this.skipDeckReward();
          else this.chooseDeckReward(index);
        } else if (edges.dash) this.skipDeckReward();
        return;
      }
      if (run.phase === 'camp' && run.camp) {
        const candidates = this.deckUpgradeCandidates();
        const count = candidates.length + 1;
        if (dirX !== this.padNavX) {
          this.padNavX = dirX;
          if (dirX !== 0) {
            this.deckPadIndex = (clamp(this.deckPadIndex, 0, count - 1) + dirX + count) % count;
            this.audio.play('select');
            this.refreshDeckView();
          }
        }
        if (edges.pause) {
          this.openPause();
          return;
        }
        if (edges.confirm) {
          const index = clamp(this.deckPadIndex, 0, count - 1);
          if (index === 0) this.restDeckCamp();
          else {
            const target = candidates[index - 1];
            if (target) this.upgradeDeckCamp(target.uid);
          }
        }
        return;
      }
      return;
    }
    if (this.state === 'codex') {
      const tabs: CodexTab[] = ['enemy', 'boss', 'boon', 'gear', 'achievement'];
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX !== 0) {
          const index = tabs.indexOf(this.codexTab);
          this.selectCodexTab(tabs[(index + dirX + tabs.length) % tabs.length]);
        }
      }
      if (edges.pause || edges.inventory) this.closeCodex();
      return;
    }
    if (this.state === 'playing') {
      if (edges.pause) {
        this.openPause();
        return;
      }
      if (edges.inventory) {
        this.openInventory();
        return;
      }
      // 塔防手柄：左摇杆左右切换建塔点/防御塔、上下切换塔种；A 建造 / 重建 / 升级，B 取消选中（未选中时仍为闪避）。
      if (this.isTowerMode() && this.pollTowerGamepad(dirX, dirY, edges)) return;
      // 搜打撤手柄：A 开始 / 取消搜刮读条，摇杆向上把背包中估值最高的物品存入安全箱。
      if (this.isExtractionMode()) {
        if (edges.confirm) {
          this.toggleExtractionLootChannel();
          return;
        }
        if (dirY !== this.padNavY) {
          this.padNavY = dirY;
          if (dirY < 0) {
            this.handleExtractionKey('KeyG');
            return;
          }
        }
      }
      if (edges.q) this.castQ();
      if (edges.e) this.castE();
      if (edges.dash) this.castDash();
      return;
    }
    if (this.state === 'paused') {
      if (edges.pause || edges.confirm) this.resumeGame();
      else if (edges.inventory) this.openCodex();
      return;
    }
    if (this.state === 'inventory') {
      if (dirY !== this.padNavY) {
        this.padNavY = dirY;
        if (dirY < 0) this.moveBagSelection('ArrowUp');
        else if (dirY > 0) this.moveBagSelection('ArrowDown');
      }
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX < 0) this.moveBagSelection('ArrowLeft');
        else if (dirX > 0) this.moveBagSelection('ArrowRight');
      }
      if (edges.inventory || edges.pause) this.closeInventory();
      else if (edges.confirm) this.equipSelected();
      else if (edges.q) this.salvageSelected();
      else if (edges.e) this.equipBest();
      else if (edges.dash) this.reforgeSelected();
      return;
    }
    if (this.state === 'levelup') {
      if (dirX !== this.padNavX) {
        this.padNavX = dirX;
        if (dirX !== 0) this.moveLevelUpSelection(dirX);
      }
      if (edges.confirm) this.chooseBoon(this.levelupIndex);
      return;
    }
    if (this.state === 'gameover' || this.state === 'victory') {
      if (edges.confirm) {
        this.audio.play('click');
        this.restartRun();
      } else if (edges.pause || edges.inventory) {
        this.audio.play('click');
        this.returnToTitle();
      }
    }
  }

  // 主循环入口：统计帧率与模拟耗时，更新界面并在战斗状态下推进模拟。
  frame(deltaMs: number): void {
    this.perfAccumMs += deltaMs;
    this.perfAccumFrames += 1;
    if (this.perfAccumFrames >= 30) {
      this.perfFrameMs = this.perfAccumMs / this.perfAccumFrames;
      this.perfFps = this.perfFrameMs > 0 ? 1000 / this.perfFrameMs : 0;
      this.perfAccumMs = 0;
      this.perfAccumFrames = 0;
    }
    // 手柄已连接时每帧轮询；未连接时降频到约 7Hz 检测新连接，减少空轮询开销。
    this.gamepadPollCooldown -= deltaMs;
    if (this.gamepadConnected || this.gamepadPollCooldown <= 0) {
      this.gamepadPollCooldown = this.gamepadConnected ? 0 : 150;
      this.pollGamepad();
    }
    const dt = Math.min(0.05, Math.max(0.001, deltaMs / 1000));
    this.elapsed += dt;
    // 标题页停留跨过本地零点时自动刷新，避免今日词缀/今日最佳与重新开始每日挑战后的实际日期不一致。
    if (this.state === 'title' && localDateKey() !== this.titleDayKey) this.refreshTitle();
    // 命中停顿：真实时间（elapsed、界面、镜头、闪光）照常推进，世界模拟与战斗特效使用缩放后的 simDt；
    // 暂停、背包、升级等非战斗状态立即清零剩余停顿，避免恢复后卡顿。
    if (this.state !== 'playing') {
      this.hitStopT = 0;
      this.slowMoT = 0;
    }
    // 慢动作（完美闪避 / 破晓闪避）：真实时间照常推进，世界模拟按 slowMoScale 减速。
    const slowFactor = this.slowMoT > 0 ? this.slowMoScale : 1;
    const simDt = dt * hitStopSimScale(this.hitStopT) * slowFactor;
    this.hitStopT = tickHitStop(this.hitStopT, dt);
    if (this.slowMoT > 0) this.slowMoT = Math.max(0, this.slowMoT - dt);
    // 暂停、背包、升级弹窗、祭坛/选门/图鉴/序章与页面隐藏时跳过环境粒子生成，降低后台开销。
    if (
      !document.hidden &&
      this.state !== 'paused' &&
      this.state !== 'inventory' &&
      this.state !== 'levelup' &&
      this.state !== 'altar' &&
      this.state !== 'gate' &&
      this.state !== 'camp' &&
      this.state !== 'gamble' &&
      this.state !== 'deck' &&
      this.state !== 'codex' &&
      this.state !== 'intro'
    ) {
      this.updateAmbient(simDt);
    }
    this.updateParticles(simDt);
    this.updateEffects(simDt);
    this.updateFloats(simDt);
    this.updateCurseDarken(dt);
    if (this.damageAggregator.size > 64) this.damageAggregator.prune(this.runTime);
    if (this.state === 'playing') {
      const simStart = typeof performance !== 'undefined' ? performance.now() : 0;
      this.simulate(simDt);
      if (typeof performance !== 'undefined') {
        this.perfSimMs = this.perfSimMs * 0.88 + (performance.now() - simStart) * 0.12;
      }
      if (this.state === 'playing' && this.pendingLevelUps > 0) {
        this.openLevelUp();
      }
    } else if (this.state === 'deck') {
      // 牌组模式不跑实时模拟，只累计本局用时并推进引导提示。
      this.runTime += dt;
      this.updateCoach(dt);
    } else if (this.state === 'gamble') {
      // 独立 21 点赌局不跑战斗模拟，只累计赌局用时并推进引导提示。
      this.runTime += dt;
      this.updateCoach(dt);
    }
    // 赌坊计时器：老虎机滚动 / 结算停留、剑两连限时增益与庄家加注取回时限；战斗中用模拟时间，赌桌界面用真实时间。
    if (!document.hidden && (this.state === 'playing' || this.state === 'gamble')) {
      this.updateGambleTimers(this.state === 'playing' ? simDt : dt);
    }
    if (this.state !== 'title') {
      this.ui.updateHud(this.buildHudState());
    }
    this.ui.update(dt);
    const showTouchUi = this.shouldShowTouchUi();
    if (showTouchUi) {
      // 塔防模式隐藏虚拟摇杆与技能键，仅保留地图点按建塔交互。
      const touchVisible = this.state === 'playing' && !this.isTowerMode();
      this.touchLayer.visible = touchVisible;
      if (touchVisible) {
        this.updateTouchVisuals();
      } else if (this.touchPointers.size > 0 || this.touchJoystick.active || this.touchButtons.some((btn) => btn.pressed)) {
        this.resetTouchInputs(true);
      }
    } else {
      this.touchLayer.visible = false;
      if (this.touchPointers.size > 0 || this.touchJoystick.active || this.touchButtons.some((btn) => btn.pressed)) {
        this.resetTouchInputs(true);
      }
    }
    // 塔防菜单随选中状态与金币变化刷新（内部按状态键去重，未变化时直接跳过）。
    if (this.isTowerMode() || this.towerMenuLayer.visible) this.refreshTowerMenu();
    this.updateCamera(dt);
    this.updateScreenFlash(dt);
    // 每帧同步程序化音乐场景并推进序列器。
    this.syncMusicScene();
    if (!document.hidden) this.audio.updateMusic(dt);
    if (this.perfVisible) this.updatePerfOverlay();
  }

  // 清理首领、怪物、弹幕、陷阱、传送门与掉落物，供调试跳关复用。
  private clearCombatEntities(): void {
    for (const enemy of this.enemies) {
      if (enemy.vis.view.parent) enemy.vis.view.parent.removeChild(enemy.vis.view);
      enemy.vis.view.destroy({ children: true });
    }
    this.enemies = [];
    if (this.boss) {
      if (this.boss.telegraph) this.boss.telegraph.destroy();
      if (this.boss.visual.view.parent) this.boss.visual.view.parent.removeChild(this.boss.visual.view);
      this.boss.visual.view.destroy({ children: true });
      this.boss = null;
    }
    if (this.twinPartner) {
      if (this.twinPartner.telegraph) this.twinPartner.telegraph.destroy();
      if (this.twinPartner.visual.view.parent) this.twinPartner.visual.view.parent.removeChild(this.twinPartner.visual.view);
      this.twinPartner.visual.view.destroy({ children: true });
      this.twinPartner = null;
    }
    for (const hazard of this.hazards) {
      if (hazard.view.parent) hazard.view.parent.removeChild(hazard.view);
      hazard.view.destroy({ children: true });
    }
    this.hazards = [];
    for (const portal of this.portals) {
      if (portal.view.parent) portal.view.parent.removeChild(portal.view);
      portal.view.destroy({ children: true });
    }
    this.portals = [];
    for (const bullet of this.bullets) {
      if (bullet.view.parent) bullet.view.parent.removeChild(bullet.view);
      bullet.view.destroy({ children: true });
    }
    this.bullets = [];
    this.spawnQueue = [];
    this.bossQueue = [];
    this.clearMirageClones();
    // 强制清场/跳波后同步清理双王运行态，避免残留的狂暴继承或令牌状态泄漏到后续波次。
    this.twinEnraged = false;
    this.twinInherited = [];
    this.twinInheritT = 0;
    this.twinGimmickT = 0;
    this.twinGimmickCastT = 0;
    this.twinToken = createTwinTokenState(this.config.rules);
    this.twinEncounterIndex = 0;
    this.twinWaveSpawned = false;
    this.twinSkipBossEntries = 0;
    this.twinHolderActing = false;
    this.bossAttackSource = null;
    this.bossDmgScaleOverride = 1;
    this.clearDelay = 0;
    this.victoryTimer = 0;
  }

  // 在开发模式下暴露调试接口，便于自动化验证波次、首领、掉落与界面状态。
  private exposeDebugApi(): void {
    const enabled = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) || window.location.search.includes('debug');
    if (!enabled) return;
    const api = {
      getState: () => ({
        state: this.state,
        gameId: this.config.meta.id,
        title: this.config.meta.title,
        mode: this.config.rules.mode,
        combatStyle: this.config.rules.combatStyle,
        combatStyleName: getCombatStyle(this.config.rules.combatStyle).name,
        obstacles: this.obstacles.filter((obstacle) => obstacle.alive).map((obstacle) => ({
          kind: obstacle.kind,
          hp: Math.round(obstacle.hp),
          maxHp: obstacle.maxHp,
          x: Math.round(obstacle.x),
          y: Math.round(obstacle.y),
          r: obstacle.r,
        })),
        totalWaves: this.totalWaves(),
        wave: this.wave,
        waveActive: this.waveActive,
        remaining: this.remainingInWave(),
        cycle: this.config.rules.mode === 'endless' ? endlessWaveMeta(this.config, this.wave).cycle : 0,
        challengeLeft: Number(this.challengeLeft.toFixed(1)),
        challengeRank: this.challengeRank,
        challengeCleared: this.challengeCleared,
        challengeRemaining: Number(this.challengeRemaining.toFixed(1)),
        challengeModifiers: [...this.challengeModifiers],
        // 首分钟引导与失败原因调试快照：供自动化验证提示触发与败因文案。
        coach: {
          fired: [...this.coach.fired],
          currentId: this.coach.currentId,
          currentText: this.coach.currentText,
          remaining: Number(this.coach.remaining.toFixed(1)),
          total: this.coachTips.length,
        },
        defeatReason: this.state === 'gameover' ? this.defeatCause : '',
        core: this.core ? { hp: Math.round(this.core.hp), maxHp: Math.round(this.core.maxHp), alive: this.core.alive } : null,
        towers: this.towers.map((tower) => tower.kind),
        defenseTowers: this.defTowers.map((tower) => ({
          spot: tower.spot,
          kind: tower.kind,
          level: tower.level,
          alive: tower.alive,
          hp: Math.round(tower.hp),
          maxHp: tower.maxHp,
          targetMode: tower.targetMode,
          invested: tower.invested,
          x: tower.x,
          y: tower.y,
        })),
        towerSpots: this.towerSpotList.map((spot) => ({ x: spot.x, y: spot.y, coverage: spot.coverage, bonus: spot.bonus ?? null })),
        towerTrackLength: this.towerTrackData ? Number(this.towerTrackData.total.toFixed(2)) : 0,
        towerSelectedSpot: this.towerSelectedSpot,
        towerSelectedTower: this.towerSelectedTower,
        towerSelectedKind: this.towerSelectedKind,
        towerFirstArrow: this.towerFirstArrow,
        // 塔防布防阶段标记：true 表示首波等待玩家点击「开始第 1 波」或按 Enter。
        towerFirstWavePending: this.towerFirstWavePending,
        survivalLeft: Number(this.survivalLeft.toFixed(1)),
        surge: this.survivalEliteSurge,
        playerPos: { x: Math.round(this.player.x), y: Math.round(this.player.y) },
        cooldowns: { q: Number(this.player.qCd.toFixed(2)), e: Number(this.player.eCd.toFixed(2)), dash: Number(this.player.dashCd.toFixed(2)) },
        bounty: this.config.rules.mode === 'bounty' ? { round: this.bountyRound, phase: this.bountyPhase, left: Number(this.bountyLeft.toFixed(1)), targetsLeft: this.bountyTargetsLeft, modifier: this.bountyModifier.id } : null,
        // 搜打撤调试状态：突袭时钟、背包/安全箱、读条、点位、悬赏目标、猎场主与最近一次结算。
        extraction: this.config.rules.mode === 'bounty' ? this.buildExtractionDebugState() : null,
        // 赌坊调试状态：倍率、击杀 / 下一转、护盾与增益、牌面对局、老虎机滚动与赌桌焦点。
        gamble: this.config.rules.mode === 'gamble' ? this.buildGambleDebugState() : null,
        // 牌组调试状态：整局进度、牌组/遗物、当前阶段与战斗手牌/敌人意图、奖励与营地。
        deck: this.config.rules.mode === 'deck' ? this.buildDeckDebugState() : null,
        streak: { kill: this.killStreak, bossRush: this.bossRushStreak },
        // 咒术祭司叠加的易伤层数（清波清零），供自动化验证命中叠层与受伤倍率。
        curseMarks: this.curseMarks,
        pickups: this.pickups.length,
        enemyBullets: this.bullets.filter((bullet) => bullet.source === 'enemy').length,
        level: this.player.level,
        hp: Math.round(this.player.hp),
        maxHp: Math.round(this.stats.maxHp),
        xp: Math.round(this.player.xp),
        xpNext: this.player.xpNext,
        gold: this.player.gold,
        kills: this.player.kills,
        power: calcPower(this.stats),
        enemies: this.enemies.filter((enemy) => enemy.alive).length,
        boss: this.boss
          ? {
              kind: this.boss.kind,
              name: this.boss.name,
              hp: Math.round(this.boss.hp),
              maxHp: this.boss.maxHp,
              phase: this.boss.phase,
              action: this.boss.action,
              x: Math.round(this.boss.x),
              y: Math.round(this.boss.y),
              r: this.boss.r,
              exposeT: Number((this.boss.exposeT ?? 0).toFixed(2)),
            }
          : null,
        boons: { ...this.boons },
        // 暴露当前升级面板的恩赐编号，供自动化巡检测试按构筑策略选择恩赐。
        levelUpChoices: this.levelUpChoices.map((boon) => boon.id),
        equipped: Object.fromEntries(Object.entries(this.equipped).map(([slot, item]) => [slot, item ? `${item.name} (${item.score})` : null])),
        bag: this.bag.map((item) => `${item.name} (${item.score})`),
        pendingLevelUps: this.pendingLevelUps,
        time: Number(this.runTime.toFixed(1)),
        // 实际界面展示用时：挑战通关后冻结在清空瞬间，供自动化校验与 HUD 一致。
        displayTime: Number(this.displayTime().toFixed(1)),
        touchMode: this.touchMode,
        touchUiVisible: this.touchLayer.visible,
        showTouchUi: this.shouldShowTouchUi(),
        joystick: { x: Number(this.touchMove.x.toFixed(2)), y: Number(this.touchMove.y.toFixed(2)) },
        touchPrefs: { ...this.controlPrefs },
        seed: this.runSeed,
        dailyChallenge: this.dailyChallenge,
        dailyKey: this.dailyKey,
        dailyModifiers: [...this.dailyModifiers],
        waveEvent: this.waveEvent,
        altarChoices: this.altarChoices.map((item) => item.id),
        gateChoices: this.gateChoices.map((item) => item.id),
        altarsTaken: this.altarsTaken,
        trialNextWave: this.trialNextWave,
        curseNextWave: this.curseNextWave,
        waveCurseActive: this.waveCurseActive,
        chosenIndex: this.choiceIndex,
        flame: this.flame
          ? {
              hp: Math.round(this.flame.hp),
              maxHp: Math.round(this.flame.maxHp),
              progress: Number(this.flame.progress.toFixed(3)),
              x: Math.round(this.flame.x),
              y: Math.round(this.flame.y),
            }
          : null,
        zones: this.zones.map((zone) => ({
          x: zone.x,
          y: zone.y,
          r: zone.r,
          progress: Number(zone.progress.toFixed(2)),
          captured: zone.captured,
          contested: zone.contested,
        })),
        captureLeft: Number(this.captureTimeLeft.toFixed(1)),
        bossQueue: [...this.bossQueue],
        mirageClones: this.mirageClones.length,
        fireTrails: this.fireTrails.length,
        pendingPulses: this.pendingPulses.length,
        setTier: { ember: this.setTier('ember'), frost: this.setTier('frost'), storm: this.setTier('storm') },
        affixes: Object.values(this.equipped)
          .filter((item): item is Item => Boolean(item?.affixId))
          .map((item) => item.affixId as string),
        enemyAffixes: this.enemies
          .filter((enemy) => enemy.alive && enemy.affix)
          .map((enemy) => ({ type: enemy.type, affix: enemy.affix, shield: Math.round(enemy.shield) })),
        musicScene: this.audio.getMusicScene(),
        musicProfile: this.audio.getMusicProfileName(),
        musicProfileId: this.audio.getMusicProfileId(),
        codexTab: this.codexTab,
        codexReturn: this.codexReturn,
        meta: {
          achievements: [...this.metaProgress.achievements],
          altarsTaken: this.metaProgress.altarsTaken,
          maxSetPieces: this.metaProgress.maxSetPieces,
          legendFound: this.metaProgress.legendFound,
          runs: this.metaProgress.runs,
          victories: this.metaProgress.victories,
          totalKills: this.metaProgress.totalKills,
          dailyClears: this.metaProgress.dailyClears,
          enemyKills: { ...this.metaProgress.enemyKills },
          bossKills: { ...this.metaProgress.bossKills },
          modesPlayed: [...this.metaProgress.modesPlayed],
          endlessBestWave: this.metaProgress.endlessBestWave,
          challengeBestRank: this.metaProgress.challengeBestRank,
          emberMarkBest: this.metaProgress.emberMarkBest,
          assistClears: this.metaProgress.assistClears,
        },
        lootPrefs: { ...this.lootPrefs },
        autoEquipEnabled: this.isAutoEquipEnabled(),
        autoEquip: {
          override: this.lootPrefs.autoEquip,
          guardSet: this.lootPrefs.autoEquipGuardSet,
          minRarity: this.lootPrefs.autoEquipMinRarity,
          lockedSlots: SLOT_ORDER.filter((slot) => Boolean(this.slotLocks[slot])),
          pendingUpgrades: this.countPendingBagUpgrades(),
          towerBonus: this.isTowerMode() ? towerEquipmentBonus(this.equipped) : null,
          towerSummary: this.isTowerMode() ? towerEquipmentSummary(this.equipped) : '',
        },
        perf: {
          fps: Number(this.perfFps.toFixed(1)),
          frameMs: Number(this.perfFrameMs.toFixed(2)),
          simMs: Number(this.perfSimMs.toFixed(2)),
          gridPairs: this.perfGridPairs,
          perfOverlay: this.perfVisible,
        },
        gamepad: {
          connected: this.gamepad.connected,
          id: this.gamepad.id,
          moveX: Number(this.gamepad.moveX.toFixed(2)),
          moveY: Number(this.gamepad.moveY.toFixed(2)),
          aimActive: this.gamepad.aimActive,
          attack: this.gamepad.attack,
        },
        // WP8 十一组模板专有机制的调试快照：供预览巡检与自动化验证读取各机制即时状态。
        wp8: {
          pendingChoice: this.pendingChoice ? { kind: this.pendingChoice.kind, ids: [...(this.pendingChoice.ids ?? [])] } : null,
          killRush: this.isKillRushActive() ? { stacks: this.killRushState.stacks, tier: killRushTier(this.killRushState.stacks, this.config.rules) } : null,
          musou: this.isKillRushActive()
            ? { charge: Math.round(this.musouCharge), active: this.musouT > 0, t: Number(this.musouT.toFixed(2)), ready: this.isMusouReady() }
            : null,
          graze: this.isSurvivalTimelineActive()
            ? { charge: this.grazeCharge, max: SURVIVAL_GRAZE_MAX, ready: this.grazeCharge >= SURVIVAL_GRAZE_MAX, slowMoT: Number(this.slowMoT.toFixed(2)) }
            : null,
          curseTrial: this.isCurseTrialActive() ? { curses: [...this.curseTrialState.curses], openPending: this.curseTrialOpenPending } : null,
          slayer: this.isEliteCarnivalActive() ? { chain: this.slayerState.chain, kills: this.slayerState.kills } : null,
          gateDraft: this.gateDraftChoices.length > 0
            ? {
                choices: this.gateDraftChoices.map((choice) => ({ id: choice.gate.id, rarity: choice.rarity, mul: choice.effectMul })),
                refreshes: this.gateDraftState.refreshes,
                banishesLeft: this.gateDraftState.banishesLeft,
                skips: this.gateDraftState.skips,
              }
            : null,
          combo: this.isCompositeChallengeScoreActive()
            ? { combo: this.comboState.combo, tier: this.comboState.tier, max: this.comboState.maxCombo, damageTaken: Math.round(this.challengeDamageTaken) }
            : null,
          challengeBreakdown: this.challengeBreakdown,
          endless: this.isEndlessCycleActive()
            ? { cycle: this.endlessState.cycle, modifier: this.endlessState.modifierId, chests: this.endlessState.chests, banked: this.endlessState.banked }
            : null,
          survival: this.isSurvivalTimelineActive()
            ? { shield: Math.round(this.survivalShield), buffT: Number(this.survivalBuffT.toFixed(1)), surgeUntil: Number(this.survivalSurgeUntil.toFixed(1)), rangedPauseT: Number(this.survivalRangedPauseT.toFixed(1)) }
            : null,
          escort: this.isEscortPushActive() && this.escortPush
            ? {
                progress: Number(this.escortPush.progress.toFixed(3)),
                timeLeft: Number(this.escortPush.timeLeft.toFixed(1)),
                moving: this.escortPush.moving,
                contested: this.escortPush.contested,
                checkpoints: this.escortPush.checkpointsHit,
                bossSpawned: this.escortPush.bossSpawned,
                bossKilled: this.escortPush.bossKilled,
                overtime: Number(this.escortPush.overtimeBudget.toFixed(1)),
                kindle: { points: this.escortKindleKills, need: ESCORT_KINDLE_NEED, radius: ESCORT_KINDLE_RADIUS, progressPct: ESCORT_KINDLE_PROGRESS },
              }
            : null,
          capture: this.isCaptureScoreActive() && this.captureState
            ? {
                score: Number(this.captureState.score.toFixed(1)),
                captures: this.captureState.captures,
                doubleActive: this.captureState.doubleActive,
                overtime: this.captureState.overtime,
                zones: this.captureState.zones.map((zone) => ({ p: Number(zone.progress.toFixed(2)), c: zone.captured, contested: zone.contested })),
              }
            : null,
          twin: this.isTwinBossActive()
            ? {
                partner: this.twinPartner ? { kind: this.twinPartner.kind, hp: Math.round(this.twinPartner.hp), maxHp: this.twinPartner.maxHp } : null,
                holder: this.twinToken.holder,
                timer: Number(this.twinToken.timer.toFixed(2)),
                enraged: this.twinEnraged,
                inherited: [...this.twinInherited],
                encounter: this.twinEncounterIndex,
                transitionT: Number(this.bossTransitionT.toFixed(2)),
                markerVisible: Boolean(this.twinTokenMarker?.visible),
              }
            : null,
          bossRush: this.isBossRushGroupActive() ? { blessings: { ...this.bossRushBlessings }, transitionT: Number(this.bossTransitionT.toFixed(2)) } : null,
          // 规则恩赐护盾、王血攻击加成剩余时间与赌桌后挂起祭坛标记，供自动化验证读取。
          ruleShield: Math.round(this.ruleShield),
          bossKillAttackBuffT: Number(this.bossKillAttackBuffT.toFixed(1)),
          altarPendingAfterGamble: this.altarPendingAfterGamble,
        },
        record: { ...this.record },
        runHistory: this.previewMode ? [] : loadRunHistory(this.config.meta.id).slice(0, 5),
      }),
      start: (options?: StartRunOptions) => this.startRun({ skipIntro: true, ...(options ?? {}) }),
      startWithSeed: (seed: string | number) => this.startRun({ seed, skipIntro: true }),
      startDaily: () => this.startRun({ daily: true, skipIntro: true }),
      togglePerfOverlay: () => this.togglePerfOverlay(),
      step: (ms: number) => {
        const frameMs = 1000 / 60;
        const frames = Math.max(1, Math.round(ms / frameMs));
        // 调试步进前重置手柄轮询冷却，确保测试注入的手柄状态当帧生效。
        this.gamepadPollCooldown = 0;
        for (let index = 0; index < frames; index += 1) this.frame(frameMs);
        return frames;
      },
      returnToTitle: () => this.returnToTitle(),
      pause: () => this.openPause(),
      resume: () => this.resumeGame(),
      openInventory: () => this.openInventory(),
      closeInventory: () => this.closeInventory(),
      chooseBoon: (index: number) => this.chooseBoon(index),
      grantXp: (amount: number) => this.addXp(amount),
      grantLoot: (rarity: Rarity = 2, slot?: SlotId) => {
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, slot);
        this.spawnItemPickup(item, this.player.x + 70, this.player.y + 30);
        return item.name;
      },
      dropBagLoot: (rarity: Rarity = 2, slot?: SlotId) => {
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, slot);
        this.pushToBag(item);
        return { name: item.name, score: item.score };
      },
      grantGold: (amount: number) => {
        this.player.gold += amount;
      },
      spawnEnemy: (type: EnemyType, x: number, y: number, elite = false) => {
        this.spawnEnemy(type, elite, x, y, false, 0);
      },
      killAll: () => {
        for (const enemy of [...this.enemies]) {
          if (enemy.alive) {
            enemy.hp = 0;
            this.dieEnemy(enemy, { noRewards: true });
          }
        }
      },
      damageBoss: (amount: number) => {
        if (this.boss) this.hitBoss(this.boss, { amount, crit: false });
      },
      gotoWave: (wave: number) => {
        if (this.state === 'levelup' || this.state === 'inventory' || this.state === 'paused') {
          this.ui.hideLevelUp();
          this.ui.hideInventory();
          this.ui.hidePause();
          this.state = 'playing';
        }
        if (this.state !== 'playing') return;
        this.pendingLevelUps = 0;
        this.clearCombatEntities();
        for (let index = this.pickups.length - 1; index >= 0; index -= 1) this.removePickupAt(index);
        this.player.hp = Math.min(this.player.hp, this.stats.maxHp);
        this.wave = Math.max(1, wave) - 1;
        this.startWave(Math.max(1, wave));
      },
      skipWave: () => {
        if (this.state !== 'playing') return;
        for (const enemy of [...this.enemies]) {
          if (enemy.alive) {
            enemy.alive = false;
            this.removeHazardsBySource(enemy.id);
            if (enemy.vis.view.parent) {
              enemy.vis.view.parent.removeChild(enemy.vis.view);
              enemy.vis.view.destroy({ children: true });
            }
          }
        }
        // 主王与双王伙伴都要销毁，并清理狂暴继承、令牌与出招上下文，避免伙伴残留导致无法清波。
        for (const b of [this.boss, this.twinPartner]) {
          if (!b) continue;
          if (b.telegraph) b.telegraph.destroy();
          if (b.visual.view.parent) {
            b.visual.view.parent.removeChild(b.visual.view);
            b.visual.view.destroy({ children: true });
          }
        }
        this.boss = null;
        this.twinPartner = null;
        this.twinEnraged = false;
        this.twinInherited = [];
        this.twinInheritT = 0;
        this.twinGimmickT = 0;
        this.twinGimmickCastT = 0;
        this.twinToken = createTwinTokenState(this.config.rules);
        this.twinEncounterIndex = 0;
        this.twinWaveSpawned = false;
    this.twinSkipBossEntries = 0;
        this.twinHolderActing = false;
        this.bossAttackSource = null;
        this.bossDmgScaleOverride = 1;
        this.spawnQueue = [];
        this.bossQueue = [];
        this.clearMirageClones();
        for (const portal of this.portals) {
          if (portal.view.parent) portal.view.parent.removeChild(portal.view);
          portal.view.destroy({ children: true });
        }
        this.portals = [];
        this.removeHazardsBySource(-1);
        // 首领词缀迫击陷阱与爆裂炸弹的来源为 -900，跳波清场时一并移除避免残留爆炸伤到主角。
        this.removeHazardsBySource(-900);
        this.clearEnemyBullets();
        this.bossTransitionT = 0;
        this.clearDelay = 0;
      },
      setInvincible: (value: boolean) => {
        this.invincible = value;
      },
      // 调试入口：直接设置无双槽 / 擦弹充能，供自动化验证满槽释放与破晓闪避。
      setMusouCharge: (charge: number) => {
        this.musouCharge = clamp(charge, 0, MUSOU_MAX_CHARGE);
      },
      setGrazeCharge: (charge: number) => {
        this.grazeCharge = clamp(Math.round(charge), 0, SURVIVAL_GRAZE_MAX);
      },
      damageCore: (amount: number) => {
        this.damageCore(amount);
      },
      damageObstacles: (amount: number) => {
        for (const obstacle of [...this.obstacles]) {
          if (obstacle.alive) this.damageObstacle(obstacle, amount);
        }
      },
      setSurvivalLeft: (seconds: number) => {
        const remaining = Math.max(0, seconds);
        this.survivalLeft = remaining;
        // 生存时间轴启用时同步内部时间轴：快进到剩余秒数并跳过途中已到点的里程碑，只保留归零清场结算。
        if (this.isSurvivalTimelineActive()) {
          const st = this.config.rules.survivalTimeline;
          const total = Math.max(1, this.config.rules.survivalSeconds);
          const elapsed = Math.max(0, total - remaining);
          this.survivalElapsed = elapsed;
          this.survivalTimeline.elapsed = elapsed;
          this.survivalTimeline.supplyIdx = st.supplyAtPct.length;
          this.survivalTimeline.eliteAdvance = true;
          this.survivalTimeline.eliteWarnStarted = true;
          this.survivalTimeline.eliteSurgeDone = true;
          this.survivalTimeline.surgeWarnT = 0;
          this.survivalTimeline.barrageActive = true;
          this.survivalTimeline.barrageWarnPending = false;
          this.survivalTimeline.barrageCd = Math.max(999, st.barrageInterval);
          this.survivalTimeline.finaleAnnounced = true;
        }
      },
      setChallengeLeft: (seconds: number) => {
        // 保留极小的正数余量，让下一帧倒计时正常走到超时结算而不被提前早退跳过。
        this.challengeLeft = Math.max(0.001, seconds);
      },
      // 调试设置沙漏连击：同步当前连击、倍率档位与历史最大连击，供导出冒烟验证综合评分评级。
      setChallengeCombo: (combo: number) => {
        const value = Math.max(0, Math.round(combo));
        const rules = this.config.rules.challengeScore;
        const stepKills = Math.max(1, Math.round(rules.comboStepKills));
        this.comboState.combo = value;
        this.comboState.maxCombo = Math.max(this.comboState.maxCombo, value);
        this.comboState.tier = Math.min(comboMaxTier(rules), Math.floor(value / stepKills));
        this.comboState.idleT = 0;
        this.comboState.decayT = 0;
        this.challengeMaxCombo = Math.max(this.challengeMaxCombo, value);
      },
      setPlayerHp: (value: number) => {
        this.player.hp = clamp(value, 1, this.stats.maxHp);
      },
      killPlayer: () => {
        this.player.invuln = 0;
        this.player.dashTime = 0;
        this.invincible = false;
        this.player.hp = 1;
        this.damagePlayer(999999, 'debug');
      },
      forceVictory: () => {
        if (this.state === 'playing') this.endRun(true);
      },
      getBagSelection: () => ({ selected: this.inventorySelected, page: this.inventoryPage, bagSize: this.bag.length }),
      cycleLootSetting: (kind: 'autoSalvage' | 'filterRarity' | 'filterSlot') => {
        this.cycleLootSetting(kind);
        return { ...this.lootPrefs };
      },
      setLootPrefs: (patch: Partial<LootPrefs>) => {
        this.lootPrefs = {
          autoSalvageBelow: patch.autoSalvageBelow ?? this.lootPrefs.autoSalvageBelow,
          filterRarity: patch.filterRarity ?? this.lootPrefs.filterRarity,
          filterSlot: patch.filterSlot ?? this.lootPrefs.filterSlot,
          autoEquip: patch.autoEquip === undefined
            ? this.lootPrefs.autoEquip
            : typeof patch.autoEquip === 'boolean'
              ? patch.autoEquip
              : null,
          autoEquipGuardSet: patch.autoEquipGuardSet ?? this.lootPrefs.autoEquipGuardSet,
          autoEquipMinRarity: patch.autoEquipMinRarity ?? this.lootPrefs.autoEquipMinRarity,
        };
        this.saveLootPrefs();
        if (!this.previewMode) this.lootPrefs = this.loadLootPrefs();
        if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
        return { ...this.lootPrefs };
      },
      toggleAutoEquip: () => {
        this.toggleAutoEquip();
        return { ...this.lootPrefs, enabled: this.isAutoEquipEnabled() };
      },
      resetAutoEquipOverride: () => {
        this.resetAutoEquipOverride();
        return { ...this.lootPrefs, enabled: this.isAutoEquipEnabled() };
      },
      toggleAutoEquipGuard: () => {
        this.toggleAutoEquipGuard();
        return { ...this.lootPrefs };
      },
      cycleAutoEquipMinRarity: () => {
        this.cycleAutoEquipMinRarity();
        return { ...this.lootPrefs };
      },
      toggleSlotLock: (slot: SlotId) => {
        this.toggleSlotLock(slot);
        return { lockedSlots: SLOT_ORDER.filter((item) => Boolean(this.slotLocks[item])) };
      },
      equipBestFromBag: () => {
        const changed = this.equipBestFromBag();
        if (changed > 0) {
          this.refreshStats();
          this.normalizeInventory();
          if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
        }
        return changed;
      },
      acquireItem: (item: Item) => {
        this.acquireItem(item);
        return { bag: this.bag.length, gold: this.player.gold, equipped: this.equipped[item.slot]?.name ?? null };
      },
      generateItem: (rarity: Rarity = 0, slot?: SlotId) =>
        generateItem(this.rng, Math.max(1, this.wave), rarity, this.config, slot),
      selectBag: (index: number) => this.selectBagItem(index),
      equipSelected: () => this.equipSelected(),
      salvageSelected: () => this.salvageSelected(),
      equipBest: () => this.equipBest(),
      setAim: (angle: number) => {
        this.mouse.active = false;
        this.player.aim = angle;
      },
      touchDown: (x: number, y: number, pointerId = 77) => {
        this.touchMode = true;
        return this.handleTouchDown(pointerId, x, y);
      },
      touchMove: (x: number, y: number, pointerId = 77) => this.handleTouchMove(pointerId, x, y),
      touchUp: (pointerId = 77) => this.handleTouchUp(pointerId),
      basicAttack: () => this.performBasicAttack(),
      castQ: () => this.castQ(),
      castE: () => this.castE(),
      castDash: () => this.castDash(),
      spawnAllTypes: (elite = false) => {
        const types: EnemyType[] = ['crawler', 'archer', 'brute', 'bomber', 'assassin', 'shaman', 'flyer', 'totem', 'splitter'];
        types.forEach((type, index) => {
          this.spawnEnemy(type, elite, 260 + (index % 5) * 220, 250 + Math.floor(index / 5) * 150, false, 0);
        });
      },
      getEnemies: () =>
        this.enemies
          .filter((enemy) => enemy.alive)
          .map((enemy) => ({
            id: enemy.id,
            type: enemy.type,
            elite: enemy.elite,
            affix: enemy.affix ?? null,
            hp: Math.round(enemy.hp),
            maxHp: enemy.maxHp,
            shield: Math.round(enemy.shield),
            exposedT: Number(enemy.exposedT.toFixed(2)),
            slowT: Number(enemy.slowT.toFixed(2)),
            state: enemy.state,
            // 暴露位置、半径与悬赏目标标记，供自动化巡检测试驱动走位、校验怪物卡位与悬赏目标。
            x: Math.round(enemy.x),
            y: Math.round(enemy.y),
            r: enemy.r,
            target: this.bountyTargetIds.has(enemy.id),
          })),
      dismissIntro: () => this.dismissIntro(),
      openCodex: () => this.openCodex(),
      closeCodex: () => this.closeCodex(),
      selectCodexTab: (tab: CodexTab) => this.selectCodexTab(tab),
      openAltar: () => this.openAltar(),
      chooseAltar: (index: number) => this.chooseAltar(index),
      moveChoice: (delta: number) => this.moveChoiceSelection(delta),
      openGateChoice: () => this.openGateChoice(),
      chooseGate: (index: number) => this.chooseGate(index),
      triggerWaveEvent: (id: WaveEventId | null) => {
        this.waveEvent = id;
      },
      setWaveCurse: (value: boolean) => {
        this.waveCurseActive = value;
      },
      setTrialNextWave: (value: boolean) => {
        this.trialNextWave = value;
      },
      damageFlame: (amount: number) => this.damageFlame(amount),
      setEscortProgress: (progress: number) => {
        const clamped = clamp(progress, 0, 1);
        const duration = Math.max(1, this.config.rules.escortDuration);
        this.escortElapsed = clamped * duration;
        // 灵火推车启用时同步推车状态：快进到指定进度并跳过途中检查点与首领守门，同时把玩家放到灵火旁继续推车。
        if (this.isEscortPushActive() && this.flame) {
          const ep = this.config.rules.escortPush;
          if (!this.escortPush) this.escortPush = createEscortPushState(ep, duration);
          const state = this.escortPush;
          state.progress = clamped;
          state.checkpointsHit = Math.max(0, Math.round(ep.checkpoints));
          state.lastCheckpoint = clamped;
          state.pauseT = 0;
          state.awayT = 0;
          state.bossSpawned = true;
          state.bossKilled = true;
          const pos = this.flamePathAt(clamped);
          this.flame.progress = clamped;
          this.flame.x = pos.x;
          this.flame.y = pos.y;
          this.flame.view.position.set(pos.x, pos.y);
          this.player.x = pos.x + 12;
          this.player.y = pos.y;
        }
      },
      setCaptureLeft: (seconds: number) => {
        const total = Math.max(1, this.config.rules.captureTimeLimit);
        this.captureElapsed = clamp(total - seconds, 0, total);
        this.captureTimeLeft = clamp(seconds, 0, total);
      },
      setZoneProgress: (index: number, progress: number) => {
        const zone = this.zones[index];
        if (zone) zone.progress = clamp(progress, 0, this.config.rules.captureSeconds);
      },
      setZoneCaptured: (index: number, captured: boolean) => {
        const zone = this.zones[index];
        if (zone) {
          zone.captured = captured;
          if (captured) zone.progress = this.config.rules.captureSeconds;
        }
        // 据点分数启用时同步逻辑占点状态与占领次数，保证调试占点后能按双阵速率累积分数。
        if (zone && this.isCaptureScoreActive()) {
          if (!this.captureState) {
            this.captureState = createCaptureScoreState(Math.max(1, this.zones.length), Math.max(1, this.config.rules.captureTimeLimit));
          }
          const logic = this.captureState.zones[index];
          if (logic) {
            const wasCaptured = logic.captured;
            logic.captured = captured;
            logic.progress = captured ? 1 : 0;
            logic.contested = false;
            if (captured && !wasCaptured) {
              logic.captureCount += 1;
              this.captureState.captures += 1;
            } else if (!captured && wasCaptured) {
              this.captureState.captures = Math.max(0, this.captureState.captures - 1);
            }
          }
        }
      },
      teleportPlayer: (x: number, y: number) => {
        this.player.x = clamp(x, FIELD.left + 26, FIELD.right - 26);
        this.player.y = clamp(y, FIELD.top + 26, FIELD.bottom - 26);
      },
      spawnBoss: (kind: BossKind) => {
        if (this.boss) this.bossQueue.push(kind);
        else this.spawnBoss(kind);
      },
      setBossHp: (ratio: number) => {
        if (this.boss) this.boss.hp = clamp(ratio, 0.01, 1) * this.boss.maxHp;
      },
      forceEquip: (options: { affixId?: LegendaryAffixId; setId?: ItemSetId; slot?: SlotId; rarity?: Rarity } = {}) => {
        const slot = options.slot ?? 'weapon';
        const item = generateItem(this.rng, Math.max(1, this.wave), options.rarity ?? 4, this.config, slot, {
          affixId: options.affixId,
          setId: options.setId,
        });
        this.equipped[slot] = item;
        this.refreshStats();
        return {
          name: item.name,
          slot: item.slot,
          rarity: item.rarity,
          affixId: item.affixId ?? null,
          setId: item.setId ?? null,
          setTier: this.setTier('ember') || this.setTier('frost') || this.setTier('storm'),
        };
      },
      forceEquipSet: (setId: ItemSetId, count: number, affixId?: LegendaryAffixId) => {
        const slots: SlotId[] = ['weapon', 'helm', 'armor', 'ring', 'relic', 'boots'];
        for (let index = 0; index < Math.min(count, slots.length); index += 1) {
          this.equipped[slots[index]] = generateItem(this.rng, Math.max(1, this.wave), 4, this.config, slots[index], {
            setId,
            affixId: index === 0 ? affixId : undefined,
          });
        }
        this.refreshStats();
        return this.setTier(setId);
      },
      getMetaProgress: () => JSON.parse(JSON.stringify(this.metaProgress)) as MetaProgress,
      resetMetaProgress: () => {
        this.metaProgress = emptyMetaProgress();
        this.persistMeta();
      },
      // 余烬援助调试：读取连败与生效等级、切换援助模式与清空当前记录键连败。
      getAssistState: () => ({
        ...buildAssistSnapshot(this.controlPrefs.assistMode ?? 'auto', this.previewMode ? 0 : loadDefeatStreak(this.recordKey)),
        activeLevel: clampAssistLevel(this.assistLevel),
        maxLevel: ASSIST_MAX_LEVEL,
        runStreak: this.assistStreak,
      }),
      setAssistMode: (mode: 'auto' | 'on' | 'off') => {
        const next = mode === 'on' || mode === 'off' ? mode : 'auto';
        this.controlPrefs = saveControlPrefs({ assistMode: next });
        this.ui.refreshControlLabels(this.controlPrefs);
        return this.controlPrefs.assistMode;
      },
      clearAssistStreak: () => {
        clearDefeatStreak(this.recordKey);
        clearDefeatStreak(this.baseRecordKey);
        return loadDefeatStreak(this.recordKey);
      },
      // 余烬印记调试：读取当前生效与存储等级、设置本局印记并清空持久化印记。
      getEmberMarkState: () => ({
        activeLevel: this.emberMarkLevel,
        stored: this.previewMode ? 0 : loadEmberMark(this.recordKey),
        max: EMBER_MARK_MAX,
        bonus: emberMarkBonus(this.emberMarkLevel),
      }),
      setEmberMark: (level: number) => {
        this.emberMarkLevel = clampEmberMark(level);
        return this.emberMarkLevel;
      },
      clearEmberMarks: () => {
        clearEmberMarks();
        return loadEmberMark(this.recordKey);
      },
      // 瞄准与手感调试：供自动化验证自动瞄准目标、命中停顿、震屏与规则/共鸣状态。
      getAimTarget: () =>
        this.aimTargetId !== null && this.aimTargetPos
          ? { id: this.aimTargetId, x: Math.round(this.aimTargetPos.x), y: Math.round(this.aimTargetPos.y), score: Number(this.aimTargetScore.toFixed(3)) }
          : null,
      setAimAssist: (value: number) => {
        this.controlPrefs = { ...this.controlPrefs, aimAssist: clamp(value, 0, 1) };
      },
      getFeedback: () => ({
        hitStopT: Number(this.hitStopT.toFixed(3)),
        trauma: Number(this.trauma.toFixed(3)),
        worldOffset: { x: Number(this.world.position.x.toFixed(2)), y: Number(this.world.position.y.toFixed(2)) },
        damageNumbers: this.controlPrefs.damageNumbers,
        floats: this.floats.length,
      }),
      addHitStop: (seconds: number) => this.addHitStop(clamp(seconds, 0, 0.2)),
      triggerShake: (magnitude: number) => this.addShake(magnitude),
      getRuleBonus: () => ({ ...this.ruleBonus }),
      getActiveResonance: () => [...this.activeResonance],
      getLootRuleState: () => ({ pity: this.pity.count, reforgeUsed: this.reforgeUsed, targetSetId: this.targetSetId ?? null, lastRewardedWave: this.lastRewardedWave }),
      callNextWaveEarly: () => this.callNextWaveEarly(),
      grantBoon: (id: string) => {
        const def = [...this.config.boons, ...this.activeResonanceBoons()].find((boon) => boon.id === id);
        if (!def) return false;
        addBoon(this.boons, id);
        this.refreshStats();
        return true;
      },
      // 塔防调试：模拟点击建塔点/防御塔、快捷键、直接伤害防御塔与读取塔防状态。
      towerClick: (x: number, y: number) => this.handleTowerPointer(x, y),
      towerKey: (code: string) => this.handleTowerKey(code),
      // 调试入口：塔防布防阶段直接开始首波，等价于点击「开始第 1 波」按钮或按 Enter。
      startFirstWave: () => this.startTowerFirstWave(),
      getTowerState: () => ({
        mode: this.isTowerMode(),
        siege: this.isSiegeMode(),
        path: this.towerPathId,
        trackLength: this.towerTrackData ? Number(this.towerTrackData.total.toFixed(2)) : 0,
        spots: this.towerSpotList.map((spot, index) => ({ index, x: spot.x, y: spot.y, coverage: Number(spot.coverage.toFixed(1)), bonus: spot.bonus ?? null })),
        towers: this.defTowers.map((tower) => ({
          spot: tower.spot,
          kind: tower.kind,
          level: tower.level,
          alive: tower.alive,
          hp: Math.round(tower.hp),
          maxHp: tower.maxHp,
          targetMode: tower.targetMode,
          invested: tower.invested,
          x: tower.x,
          y: tower.y,
        })),
        selectedSpot: this.towerSelectedSpot,
        selectedTower: this.towerSelectedTower,
        selectedKind: this.towerSelectedKind,
        firstArrow: this.towerFirstArrow,
        firstWavePending: this.towerFirstWavePending,
        orders: {
          q: { ...this.towerOrders().q, remaining: Number(this.towerOrderQCd.toFixed(2)) },
          e: { ...this.towerOrders().e, remaining: Number(this.towerOrderECd.toFixed(2)) },
          hasteT: Number(this.towerOrderHasteT.toFixed(2)),
          guardT: Number(this.towerOrderGuardT.toFixed(2)),
        },
        sellUndo: this.towerSellUndo
          ? { spot: this.towerSellUndo.spot, kind: this.towerSellUndo.kind, refund: this.towerSellUndo.refund, expiresAt: Number(this.towerSellUndo.expiresAt.toFixed(2)) }
          : null,
        hint: this.towerSelectionHint(),
      }),
      towerOrder: (kind: string) => {
        this.castTowerOrder(kind === 'e' ? 'e' : 'q');
      },
      damageDefenseTower: (spot: number, amount: number) => {
        const tower = this.defTowers.find((item) => item.spot === spot && item.alive);
        if (tower) this.damageDefenseTower(tower, amount);
      },
      // 搜打撤调试：读取状态、触发快捷键与读条、调整突袭时钟、营地消费、猎场主登场与直接结算。
      getExtractionState: () => this.buildExtractionDebugState(),
      extractionKey: (code: string) => (this.state === 'playing' ? this.handleExtractionKey(code) : false),
      extractionStartLoot: (index: number) => this.startExtractionLootChannel(index),
      extractionCancelChannel: () => {
        this.extractionChannel = null;
        this.clearExtractionChannelRings();
      },
      extractionInterrupt: () => this.interruptExtractionChannel('调试'),
      extractionSetElapsed: (seconds: number) => {
        this.extractionRaidElapsed = Math.max(0, seconds);
        this.extractionRaidLeft = Math.max(0, this.config.rules.extraction.raidSeconds - this.extractionRaidElapsed);
      },
      extractionChooseCamp: (index: number) => this.chooseCamp(index),
      extractionCampAction: (id: CampActionId) => {
        // 直接按营地购买规则结算一次消费并同步回运行时状态（供自动化测试四类营地项目）。
        const result = campPurchase(this.config.rules.extraction, this.extractionCampState(), id);
        if (result.ok) {
          this.player.gold = result.state.gold;
          if (id === 'heal') this.player.hp = Math.min(this.stats.maxHp, result.state.hp);
          if (id === 'bagUpgrade') this.extractionBagUpgrade = result.state.bagUpgradeLevel;
          if (id === 'safeUpgrade') this.extractionSafeUpgrade = result.state.safeUpgradeLevel;
          if (id === 'insure') this.extractionInsured = result.state.insured;
          if (this.state === 'camp') this.showExtractionCampPanel();
        }
        return { ok: result.ok, cost: result.cost, message: result.message, state: this.extractionCampState() };
      },
      extractionSpawnHoundmaster: () => {
        if (this.state === 'playing' && this.isExtractionMode() && !this.boss) {
          this.extractionHoundSpawned = true;
          this.spawnExtractionHoundmaster();
          return true;
        }
        return false;
      },
      extractionAddItem: (rarity: Rarity = 2) => {
        // 生成一件指定稀有度的装备并直接收入搜刮背包或安全箱（返回是否入库与入库位置）。
        const item = generateItem(this.rng, Math.max(1, this.extractionRaid + 1), rarity, this.config);
        const before = this.extractionBag.length;
        const stored = this.storeExtractionLoot(item, '调试');
        return {
          stored,
          name: item.name,
          value: extractionItemValue(item),
          slot: this.extractionBag.length > before ? 'bag' : stored ? 'safe' : 'full',
          bag: this.extractionBag.length,
          safe: this.extractionSafe.length,
        };
      },
      extractionFinish: (success: boolean) => this.finishExtractionRaid(success),
      // 赌坊调试：读取状态、模拟赌桌按键 / 命令、开关赌桌、调整筹码 / 倍率 / 胜场数、强制老虎机与按指定符号结算。
      getGambleState: () => this.buildGambleDebugState(),
      gambleKey: (code: string) => (this.state === 'gamble' ? this.handleGambleKey(code) : false),
      gambleCommand: (cmd: string) => this.handleGambleCommand(cmd),
      gambleOpenTable: (kind: 'run' | 'interval' | 'teaching' = 'run') => {
        if (this.state !== 'playing' && this.state !== 'gamble') return false;
        this.openGambleTable(kind);
        return true;
      },
      gambleCloseTable: () => this.closeGambleTable(),
      gambleCashout: () => this.handleGambleCommand('cashout'),
      gambleLeave: () => this.leaveCasinoRun(),
      gambleSetGold: (value: number) => {
        this.player.gold = Math.max(0, Math.floor(value));
        if (this.state === 'gamble') this.showGambleTable();
      },
      gambleSetMult: (value: number) => {
        const rules = this.config.rules.gamble;
        const low = Math.min(rules.multStart, rules.multMax);
        const high = Math.max(rules.multStart, rules.multMax);
        this.gambleMult = Math.min(high, Math.max(low, value));
        if (this.state === 'gamble') this.showGambleTable();
      },
      gambleSetKills: (kills: number) => {
        this.gambleKills = Math.max(0, Math.floor(kills));
      },
      gambleSetWins: (wins: number) => {
        this.gambleWins = Math.max(0, Math.floor(wins));
        if (this.state === 'gamble') this.showGambleTable();
      },
      gambleForceSpin: () => {
        if (!this.isGambleMode()) return null;
        this.triggerGambleSlot();
        return this.buildGambleDebugState().slotSpin;
      },
      gambleFinishSpin: () => {
        const spin = this.gambleSlotSpin;
        if (!spin) return false;
        spin.t = spin.duration;
        return true;
      },
      gambleSimulateSymbols: (symbols: GambleSymbolId[]) => {
        if (!this.isGambleMode()) return null;
        const result = resolveCasinoSlot(
          symbols,
          {
            rules: this.config.rules.gamble,
            hand: Math.max(1, this.gambleHands),
            wins: this.gambleWins,
            chips: Math.max(0, this.player.gold),
            mult: this.gambleMult,
            bonus: this.ruleBonus,
          },
          this.rng,
        );
        this.applyGambleSlotResult(result);
        return result;
      },
      // 牌组调试：读取状态、模拟键盘/操作、直接出牌与回合流转、自动战斗/自动通关与数值注入。
      getDeckState: () => this.buildDeckDebugState(),
      deckKey: (code: string) => (this.state === 'deck' ? this.handleDeckKey(code) : false),
      deckAction: (action: string) => this.handleDeckAction(action),
      deckPlay: (uid: string, targetUid?: string) => this.playDeckCard(uid, targetUid),
      deckEndTurn: () => this.endDeckTurn(),
      deckChooseReward: (index: number) => this.chooseDeckReward(index),
      deckSkipReward: () => this.skipDeckReward(),
      deckCampRest: () => this.restDeckCamp(),
      deckCampUpgrade: (uid: string) => this.upgradeDeckCamp(uid),
      deckSelectTarget: (uid: string) => this.selectDeckTarget(uid),
      deckAutoTurn: () => this.autoPlayDeckTurn(),
      deckAutoResolve: () => this.autoResolveDeck(),
      deckSetHp: (value: number) => this.debugSetDeckHp(value),
      deckSetEnergy: (value: number) => this.debugSetDeckEnergy(value),
      deckAddRelic: (id: string) => this.debugAddDeckRelic(id),
      formatTime,
    };
    (window as unknown as { __EMBER_RIFT__?: typeof api }).__EMBER_RIFT__ = api;
  }
}
