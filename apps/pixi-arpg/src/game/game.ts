import { Container, Graphics, Rectangle, Sprite, Text, Texture, type FederatedPointerEvent } from 'pixi.js';
import { COLORS, FIELD, H, ITEMS_PER_PAGE, SLOT_ORDER, W } from './config.ts';
import type {
  BoonCounts,
  BoonDef,
  BossKind,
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
  computeStats,
  drawBoons,
  mitigateDamage,
  rollDamage,
  xpForLevel,
} from './progression.ts';
import { bossKindOf, buildWave, endlessWaveMeta, isBossWave, resolveWaveDef, waveTheme, type SpawnEntry } from './waves.ts';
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
  type EliteAffixId,
  type ItemSetId,
  type LegendaryAffixId,
} from './affixes.ts';
import {
  getWaveEvent,
  rollAltarEvents,
  rollGates,
  rollWaveEvent,
  type AltarEventDef,
  type AltarEventId,
  type GateDef,
  type GateId,
} from './events.ts';
import { formatModifierList, getDailyModifiers, type DailyModifierId } from './daily.ts';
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
import { appStorage, loadControlPrefs, matchesActionKey, type ControlPrefs } from './prefs.ts';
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
import { getCombatStyle } from './modes.ts';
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
import { GameUI, type BoonChip, type ChoiceView, type EndView, type HudState, type IntroView, type InventoryView, type PauseView, type UIActions } from './ui.ts';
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
  /** 护盾词缀剩余护盾与回复延迟计时。 */
  shield: number;
  shieldMax: number;
  shieldT: number;
  /** 影刃破绽标记剩余时间，期间受到普攻暴击率提升。 */
  exposedT: number;
  /** 是否为分裂产生的子体，子体不再继续分裂。 */
  splitChild?: boolean;
  vis: EnemyVisual;
}

interface BossState {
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

// 命中来源：用于区分普攻、技能与其他伤害（陷阱、爆炸、连锁、防御塔），决定连锁类效果是否触发。
type HitSource = 'attack' | 'skill' | 'other';

type TowerKind = 'basic' | 'rapid' | 'cannon' | 'frost';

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

type TouchRole = 'joystick' | 'attack' | 'q' | 'e' | 'dash';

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
}

interface LootPrefs {
  autoSalvageBelow: number;
  filterRarity: number;
  filterSlot: SlotId | 'all';
}

const LOOT_PREFS_KEY = 'ember-rift-loot-prefs-v1';

// 余烬裂隙主控制器：管理战斗循环、波次、首领、掉落、背包与界面状态。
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
  private bountyRound = 1;
  private bountyLeft = 0;
  private bountyPhase: 'active' | 'intermission' | 'cleared' = 'active';
  private bountyIntermission = 0;
  private bountyTargetIds = new Set<number>();
  private bountyTargetsLeft = 0;
  private bountyModifier: BountyModifier = BOUNTY_MODIFIERS[0];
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
  private codexTab: CodexTab = 'enemy';
  private codexReturn: 'title' | 'paused' = 'title';
  private bossQueue: BossKind[] = [];
  private mirageClones: MirageClone[] = [];
  private arbiterMechCd = 0;
  private flame: EscortFlame | null = null;
  private escortElapsed = 0;
  private escortSpawnT = 0;
  private escortSpawnTick = 0;
  private zones: CaptureZone[] = [];
  private captureElapsed = 0;
  private captureTimeLeft = 0;
  private captureSpawnT = 0;
  private captureSpawnTick = 0;
  private dashHitIds = new Set<number>();
  private dashHitBoss = false;
  private fireTrails: FireTrail[] = [];
  private pendingPulses: PendingPulse[] = [];
  private thunderCount = 0;
  private explosionDepth = 0;
  private musicScene: MusicScene = 'title';

  private pendingLevelUps = 0;
  private levelUpChoices: BoonDef[] = [];

  private inventorySelected = -1;
  private inventoryPage = 0;
  private lootPrefs: LootPrefs = { autoSalvageBelow: -1, filterRarity: -1, filterSlot: 'all' };

  private record: RecordData;
  private muted = false;
  private invincible = false;

  private keysDown = new Set<string>();
  private mouse = { x: W / 2, y: H / 2, active: false };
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
  private coarsePointer = false;
  private touchCapable = false;
  private touchLayer = new Container();
  private touchJoystickView = new Container();
  private touchJoystickBase = new Graphics();
  private touchJoystickKnob = new Graphics();
  private touchJoystickHint!: Text;
  private touchButtons: TouchControlButton[] = [];
  private touchPointers = new Map<number, TouchRole>();
  private touchMove = { x: 0, y: 0 };
  private touchJoystick = { active: false, pointerId: -1, originX: 176, originY: 642, knobX: 0, knobY: 0 };

  private ambientTimer = 0;
  private shakeMag = 0;
  private shakeDur = 0;
  private shakeT = 0;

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
    this.audio.configureMusic(this.config.theme);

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
      onSalvageSelected: () => {
        this.salvageSelected();
      },
      onEquipBest: () => {
        this.equipBest();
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
      onDismissIntro: () => {
        this.dismissIntro();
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

  // 刷新标题页战绩与挑战榜，同时附带今日每日挑战最佳与今日词缀。
  private refreshTitle(): void {
    this.ui.showTitle(
      this.record,
      this.previewMode ? [] : loadRunHistory(this.config.meta.id),
      this.todayDailySummary(),
      formatModifierList(getDailyModifiers(localDateKey())),
    );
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

  // 按玩法类型准备新一局的开场状态与专属场景对象。
  private prepareMode(): void {
    const rules = this.config.rules;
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
    this.bountyRound = 1;
    this.bountyLeft = 0;
    this.bountyPhase = 'active';
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.bountyModifier = BOUNTY_MODIFIERS[0];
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
    this.dashHitBoss = false;
    this.fireTrails = [];
    this.pendingPulses = [];
    this.thunderCount = 0;
    this.explosionDepth = 0;
    this.flame = null;
    this.escortElapsed = 0;
    this.escortSpawnT = 0;
    this.escortSpawnTick = 0;
    this.zones = [];
    this.captureElapsed = 0;
    this.captureTimeLeft = 0;
    this.captureSpawnT = 0;
    this.captureSpawnTick = 0;
    this.challengeLeft = rules.mode === 'challenge' ? Math.max(1, rules.challengeSeconds) : 0;
    this.challengeCleared = false;
    this.challengeRemaining = 0;
    this.challengeRank = 0;
    this.challengeTimedOut = false;
    this.challengeClearTime = 0;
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
    this.core = {
      x,
      y,
      r: 44,
      hp: rules.coreHp,
      maxHp: rules.coreHp,
      alive: true,
      view: visual.view,
      body: visual.body,
      fill: visual.fill,
      glow: visual.glow,
    };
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

  // 构建护送玩法的灵火视觉：外焰、内焰、光晕与上方生命条。
  private buildEscortFlame(): void {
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
    const maxHp = Math.max(1, Math.round(this.config.rules.escortFlameHp));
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

  // 重绘单个据点的外环、占领进度弧与中心编号。
  private redrawCaptureZone(zone: CaptureZone, index: number): void {
    const g = zone.g;
    const color = zone.captured ? COLORS.teal : zone.contested ? COLORS.crimson : 0xb48cff;
    g.clear();
    g.circle(0, 0, zone.r).fill({ color, alpha: zone.captured ? 0.16 : 0.07 });
    g.circle(0, 0, zone.r).stroke({ width: 2.5, color, alpha: zone.contested ? 0.5 : 0.75 });
    g.circle(0, 0, Math.max(16, zone.r * 0.32)).stroke({ width: 1.2, color, alpha: 0.35 });
    const ratio = clamp(zone.progress, 0, 1);
    if (ratio > 0.001) {
      g.arc(0, 0, zone.r - 7, -Math.PI / 2, -Math.PI / 2 + TAU * ratio).stroke({ width: 8, color, alpha: 0.9, cap: 'round' });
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
    let created = 0;
    for (let attempt = 0; attempt < count * 30 && created < count; attempt += 1) {
      const x = this.rng.range(FIELD.left + 120, FIELD.right - 120);
      const y = this.rng.range(FIELD.top + 110, FIELD.bottom - 110);
      if (avoid.some((zone) => dist(x, y, zone.x, zone.y) < zone.r + 24)) continue;
      if (this.obstacles.some((item) => item.alive && dist(x, y, item.x, item.y) < 128)) continue;
      const r = this.rng.range(24, 34);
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
      this.startBountyContract(1);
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
    this.startWave(1);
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
    if (flame.hp <= 0) {
      this.emitBurst(flame.x, flame.y, 40, 0xffb35c, { speedMin: 100, speedMax: 400, sizeMin: 0.24, sizeMax: 0.68, lifeMin: 0.5, lifeMax: 1 });
      this.spawnRingFx(flame.x, flame.y, COLORS.crimson, 24, 260, 8, 0.6);
      this.ui.showAnnounce('灵火熄灭', '护火失败，长夜重新合拢', COLORS.crimson, 1.4, true);
      this.endRun(false);
    }
  }

  // 对守护核心造成伤害，处理受击反馈、飘字与核心崩毁失败结算。
  private damageCore(rawDamage: number): void {
    const core = this.core;
    if (this.state !== 'playing' || !core || !core.alive) return;
    if (this.invincible) return;
    const damage = Math.max(1, Math.round(rawDamage));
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

  // 推进守护核心玩法中的自动防御塔：索敌、按塔种开火、溅射与减速。
  private updateTowers(dt: number): void {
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

  // 限时生存玩法：推进倒计时、持续刷怪、定时空投补给、精英潮与交替弹幕压制。
  private updateSurvival(dt: number): void {
    const rules = this.config.rules;
    const total = Math.max(1, rules.survivalSeconds);
    this.survivalElapsed += dt;
    this.survivalLeft = Math.max(0, this.survivalLeft - dt);
    const progress = clamp(1 - this.survivalLeft / total, 0, 1);
    this.wave = Math.min(30, 1 + Math.floor(this.survivalElapsed / Math.max(6, total / 8)));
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
    const heal = Math.round(this.stats.maxHp * clamp(rules.survivalSupplyHealPct, 0, 0.5));
    if (heal > 0) {
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
      this.addFloatText(this.player.x, this.player.y - 46, `+${heal}`, 'heal');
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
      heal > 0 ? `余烬回复 ${heal} 生命 · 空投补给已投放` : '空投补给已投放',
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

  // 从场地边缘释放一圈向四周扩散的弹幕，增加限时生存的走位压力。
  private fireSurvivalBarrage(progress: number): void {
    const origin = this.pickEdgePoint();
    const count = 10 + Math.floor(progress * 8);
    const offset = this.rng.range(0, TAU);
    const speed = 165 + progress * 80;
    const damage = Math.round(8 + progress * 14);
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
    const damage = Math.round(9 + progress * 13);
    this.spawnRingFx(origin.x, origin.y, COLORS.ember, 10, 58, 4, 0.32);
    for (let index = 0; index < count; index += 1) {
      const angle = aim + (index - (count - 1) / 2) * spread;
      this.fireEnemyBullet(origin.x, origin.y, angle, speed, damage, 'ember', COLORS.ember, 8);
    }
  }

  // 悬赏猎杀玩法：推进契约倒计时、发布下一份契约并处理超时失败。
  private updateBounty(dt: number): void {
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
    this.wave = this.bountyRound;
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
    this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
    this.addFloatText(this.player.x, this.player.y - 46, `+${heal}`, 'heal');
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
      const bonusItem = generateLootItem(this.rng, this.bountyRound + 2, this.config.loot.eliteLuck, 1, undefined, this.config);
      this.spawnItemPickup(bonusItem, clamp(this.player.x + 74, FIELD.left + 60, FIELD.right - 60), clamp(this.player.y + 30, FIELD.top + 60, FIELD.bottom - 60));
      this.ui.pushFeed(`契约奖励 · ${bonusItem.name} 与金币 +${rewardGold}${modifier.id === 'gold' ? '（重金加倍）' : ''}`, modifier.color);
    }
    const lootLine = lootEnabled ? ' · 战利品已掉落' : '';
    if (this.bountyRound >= rules.bountyContracts) {
      this.bountyPhase = 'cleared';
      this.victoryTimer = 1.6;
      this.ui.showAnnounce('最后一份契约完成', `余烬回复 ${heal} 生命${lootLine} · 所有悬赏目标均已伏诛`, COLORS.goldBright, 1.9, true);
      return;
    }
    this.bountyPhase = 'intermission';
    this.bountyIntermission = 2.0;
    this.ui.showAnnounce(
      `契约 ${this.bountyRound} 完成`,
      `余烬回复 ${heal} 生命${lootLine} · 下一份契约即将发布`,
      COLORS.teal,
      1.7,
      false,
    );
  }

  // 统计当前仍存活并已退出出生状态的怪物数量。
  private aliveEnemyCount(): number {
    let total = 0;
    for (const enemy of this.enemies) if (enemy.alive) total += 1;
    return total;
  }

  // 按玩法类型生成顶部目标面板所需的标题、副标题、紧凑目标文本、进度比例与主题色。
  private buildObjective(): Partial<Pick<HudState, 'objectiveTitle' | 'objectiveSub' | 'objectiveCompact' | 'objectiveRatio' | 'objectiveColor'>> {
    const rules = this.config.rules;
    if (rules.mode === 'survival') {
      const total = Math.max(1, rules.survivalSeconds);
      const remain = Math.max(0, this.survivalLeft);
      return {
        objectiveTitle: `限时生存 ${formatCountdown(remain)}`,
        objectiveSub: `已坚持 ${formatTime(this.survivalElapsed)} · 场上敌人 ${this.aliveEnemyCount()} / ${Math.round(rules.survivalEnemyCap)}`,
        objectiveRatio: 1 - remain / total,
        objectiveColor: COLORS.ice,
      };
    }
    if (rules.mode === 'bounty') {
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
      return {
        objectiveTitle: '护送灵火',
        objectiveSub: `灵火 ${Math.max(0, Math.ceil(flame.hp))} / ${Math.round(flame.maxHp)} · 路程 ${Math.round(flame.progress * 100)}% · 第 ${this.wave} / ${this.progressTierCount()} 波`,
        objectiveRatio: flame.progress,
        objectiveColor: ratio <= 0.35 ? COLORS.crimson : 0xffb35c,
      };
    }
    if (rules.mode === 'capture') {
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
      const healPct = Math.round(rules.bossRushHealPct * 100);
      return {
        objectiveTitle: `首领连战 ${this.wave} / ${this.totalWaves()}`,
        objectiveSub: rules.bossRushBlessingEnabled ? `连胜 ${this.bossRushStreak} · 击杀回血 ${healPct}%` : `击杀回血 ${healPct}%`,
        // 首领血条面板空间有限：按祝福开关决定是否展示连胜，关闭时不再显示无意义的「连胜 0」。
        objectiveCompact: `第 ${this.wave} / ${this.totalWaves()} 波 · ${rules.bossRushBlessingEnabled ? `连胜 ${this.bossRushStreak} · ` : ''}回血 ${healPct}%`,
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
      const rawTheme = waveTheme(this.config, this.wave);
      // 轮次移入标题后，副标题里的主题去掉重复的轮次后缀，避免同屏出现两次「第 N 轮」。
      const theme = cycleSuffix && rawTheme.endsWith(cycleSuffix) ? rawTheme.slice(0, -cycleSuffix.length) : rawTheme;
      return {
        objectiveTitle: `无尽模式 · 第 ${this.wave} 波${meta.cycle > 1 ? ` · 第 ${meta.cycle} 轮` : ''}`,
        // 关键数值前置、主题后置：主题过长被 330px 截断时只裁掉末尾主题，不会丢失残余、首领预告与最佳纪录。
        objectiveSub: `残余 ${remaining}${nextBoss > 0 ? ` · 首领 @${nextBoss}` : ''} · 最佳 ${best}${this.waveEvent ? ` · ${getWaveEvent(this.waveEvent)?.name ?? ''}` : ''} · ${theme}`,
        // 首领血条面板空间有限：省略主题、轮次与首领预告，只保留波次、残余与最佳纪录。
        objectiveCompact: `第 ${this.wave} 波 · 残余 ${remaining} · 最佳 ${best}`,
        objectiveRatio: this.waveTotal > 0 ? 1 - remaining / this.waveTotal : 0,
        objectiveColor: 0x7fe3a8,
      };
    }
    if (rules.mode === 'challenge') {
      const total = Math.max(1, rules.challengeSeconds);
      const left = Math.max(0, this.challengeLeft);
      const cleared = this.challengeCleared;
      const rank = cleared ? this.challengeRank : evaluateChallengeRank(left / total);
      const rankDef = getChallengeRankDef(rank);
      const modIds = this.activeModifierIds();
      const modText = formatModifierList(modIds);
      // 生效词缀超过两条时只显示条数，避免 330px 副标题截断末尾词缀；完整列表在暂停面板与结算页展示。
      const modLine = modText ? (modIds.length > 2 ? ` · 词缀 ${modIds.length} 条` : ` · 词缀 ${modText}`) : '';
      const remaining = this.remainingInWave();
      return {
        objectiveTitle: cleared
          ? `挑战完成 · ${rankDef?.key ?? '—'} 级`
          : `限时挑战 ${formatCountdown(left)}${rankDef ? ` · ${rankDef.key} 级` : ''}`,
        objectiveSub: `第 ${this.wave} / ${this.totalWaves()} 波 · 残余 ${remaining}${modLine}`,
        // 首领血条面板空间有限：保留倒计时、当前评级与残余敌人，省略波次进度与词缀列表。
        objectiveCompact: cleared
          ? `挑战完成 · ${rankDef?.key ?? '—'} 级 · 残余 ${remaining}`
          : `限时挑战 ${formatCountdown(left)}${rankDef ? ` · ${rankDef.key} 级` : ''} · 残余 ${remaining}`,
        objectiveRatio: cleared ? 1 : 1 - left / total,
        objectiveColor: cleared ? (rankDef?.color ?? COLORS.goldBright) : left <= 30 ? COLORS.crimson : 0xff6b8a,
      };
    }
    const nextBoss = this.nextBossWave(this.wave);
    return {
      objectiveTitle: rules.mode === 'gate' ? `命运之门 ${this.wave} / ${this.totalWaves()}` : `第 ${this.wave} / ${this.totalWaves()} 波`,
      objectiveSub: `${waveTheme(this.config, Math.max(1, this.wave))}${this.waveEvent ? ` · ${getWaveEvent(this.waveEvent)?.name ?? ''}` : ''} · 残余 ${this.remainingInWave()}${nextBoss > 0 ? ` · 首领 @${nextBoss}` : ''}`,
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

  // 构建移动端触控界面：左下虚拟摇杆与右下攻击、技能、闪避按钮。
  private initTouchControls(): void {
    this.coarsePointer =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    this.touchCapable = typeof navigator !== 'undefined' && (navigator.maxTouchPoints || 0) > 0;
    this.touchMode = this.coarsePointer || this.touchCapable;
    this.touchLayer.eventMode = 'none';
    this.touchLayer.visible = false;
    this.stage.addChild(this.touchLayer);

    const base = this.touchJoystickBase;
    base.circle(0, 0, 74).fill({ color: 0x08101e, alpha: 0.36 });
    base.circle(0, 0, 74).stroke({ width: 2, color: COLORS.gold, alpha: 0.52 });
    base.circle(0, 0, 46).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
    for (let index = 0; index < 4; index += 1) {
      const angle = (index * Math.PI) / 2;
      base.circle(Math.cos(angle) * 64, Math.sin(angle) * 64, 2.5).fill({ color: COLORS.gold, alpha: 0.55 });
    }
    const knob = this.touchJoystickKnob;
    knob.circle(0, 0, 28).fill({ color: COLORS.teal, alpha: 0.3 });
    knob.circle(0, 0, 28).stroke({ width: 2, color: COLORS.teal, alpha: 0.85 });
    knob.circle(0, 0, 8).fill({ color: 0xffffff, alpha: 0.5 });
    this.touchJoystickHint = makeText('拖动移动', { size: 13, color: COLORS.muted, anchor: 0.5 });
    this.touchJoystickHint.position.set(0, 96);
    this.touchJoystickView.addChild(this.touchJoystickBase, this.touchJoystickKnob, this.touchJoystickHint);
    this.touchLayer.addChild(this.touchJoystickView);

    const defs: Array<{ role: TouchButtonRole; x: number; y: number; r: number; glyph: string; label: string; color: number }> = [
      { role: 'attack', x: 1272, y: 646, r: 54, glyph: '攻', label: '按住', color: COLORS.ember },
      { role: 'q', x: 1118, y: 678, r: 34, glyph: '旋', label: '裂空', color: COLORS.teal },
      { role: 'e', x: 1204, y: 574, r: 34, glyph: '焰', label: '焚天', color: COLORS.emberBright },
      { role: 'dash', x: 1332, y: 538, r: 32, glyph: '闪', label: '闪避', color: COLORS.ice },
    ];
    for (const def of defs) {
      const view = new Container();
      view.position.set(def.x, def.y);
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

  // 按操控偏好重排触控按钮与摇杆：支持左右手镜像布局。
  private applyTouchLayout(): void {
    const mirror = this.controlPrefs.touchLayout === 'left';
    this.touchHome = { x: mirror ? W - 176 : 176, y: 642 };
    for (const btn of this.touchButtons) {
      btn.x = mirror ? W - btn.baseX : btn.baseX;
      btn.y = btn.baseY;
      btn.view.position.set(btn.x, btn.y);
    }
    if (!this.touchJoystick.active) this.touchJoystickView.position.set(this.touchHome.x, this.touchHome.y);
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

  // 判断当前是否应显示虚拟触控按钮：自动模式依据设备触控能力，使用缓存的指针能力检测结果。
  private shouldShowTouchUi(): boolean {
    const mode = this.controlPrefs.showTouchControls;
    if (mode === 'always') return true;
    if (mode === 'never') return false;
    return this.touchMode || this.coarsePointer || this.touchCapable;
  }

  // 按操控偏好触发一次手柄震动，关闭震动或未连接手柄时跳过。
  private vibrateGamepad(strength: number, durationMs: number): void {
    if (!this.controlPrefs.gamepadVibrate) return;
    try {
      const pads = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
        ? (navigator.getGamepads() as unknown as ArrayLike<GamepadLike | null>)
        : null;
      pulseGamepad(pads, strength, durationMs);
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
    const layoutLeft = this.controlPrefs.touchLayout === 'left';
    const joystickZone = layoutLeft ? x >= W * 0.54 : x <= W * 0.46;
    if (!this.touchJoystick.active && joystickZone && y >= H * 0.28) {
      this.touchJoystick.active = true;
      this.touchJoystick.pointerId = pointerId;
      this.touchJoystick.originX = clamp(x, layoutLeft ? W * 0.55 : 96, layoutLeft ? W - 96 : W * 0.45);
      this.touchJoystick.originY = clamp(y, H * 0.32 + 40, H - 110);
      this.touchJoystick.knobX = 0;
      this.touchJoystick.knobY = 0;
      this.touchMove.x = 0;
      this.touchMove.y = 0;
      this.touchPointers.set(pointerId, 'joystick');
      return true;
    }
    let activeBtn: TouchControlButton | null = null;
    let nearest = Infinity;
    for (const btn of this.touchButtons) {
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
    if (activeBtn.role === 'attack') this.attackHeld = true;
    else if (activeBtn.role === 'q') this.castQ();
    else if (activeBtn.role === 'e') this.castE();
    else if (activeBtn.role === 'dash') this.castDash();
    return true;
  }

  // 处理触控拖动：实时换算摇杆偏移与角色移动向量。
  private handleTouchMove(pointerId: number, x: number, y: number): boolean {
    if (this.touchPointers.get(pointerId) !== 'joystick') return this.touchPointers.has(pointerId);
    const dx = x - this.touchJoystick.originX;
    const dy = y - this.touchJoystick.originY;
    const len = Math.hypot(dx, dy);
    const maxR = 64;
    const scale = len > maxR ? maxR / len : 1;
    this.touchJoystick.knobX = dx * scale;
    this.touchJoystick.knobY = dy * scale;
    const mag = Math.min(1, len / maxR);
    if (len > 5) {
      this.touchMove.x = (dx / len) * mag;
      this.touchMove.y = (dy / len) * mag;
    } else {
      this.touchMove.x = 0;
      this.touchMove.y = 0;
    }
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
      this.touchJoystickHint.visible = true;
    }
    const p = this.player;
    for (const btn of this.touchButtons) {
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
  private onPointerMove = (event: FederatedPointerEvent): void => {
    const pos = this.pointerPos(event);
    const isTouch = event.pointerType === 'touch';
    if (isTouch) this.touchMode = true;
    if (this.state === 'playing' && (isTouch || this.shouldShowTouchUi()) && this.handleTouchMove(event.pointerId, pos.x, pos.y)) return;
    if (isTouch) return;
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;
    this.mouse.active = true;
  };

  // 指针按下时触发普通攻击或右键闪避，触控按下则交由虚拟摇杆与按钮处理；显示触控按钮时鼠标/触控笔同样可点击触控控件。
  private onPointerDown = (event: FederatedPointerEvent): void => {
    this.audio.unlock();
    const pos = this.pointerPos(event);
    const isTouch = event.pointerType === 'touch';
    if (isTouch) this.touchMode = true;
    if (this.state === 'playing' && (isTouch || this.shouldShowTouchUi()) && this.handleTouchDown(event.pointerId, pos.x, pos.y)) return;
    if (isTouch && this.state === 'playing') return;
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;
    this.mouse.active = true;
    if (this.state !== 'playing') return;
    const button = (event as unknown as { button?: number }).button ?? 0;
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
    if (isTouch) this.touchMode = true;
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
    if (this.state === 'playing') this.openPause();
  };

  // 页面隐藏（切到后台标签或最小化）时自动暂停战斗。
  private onVisibilityChange = (): void => {
    if (!document.hidden) return;
    this.keysDown.clear();
    this.resetTouchInputs(true);
    if (this.state === 'playing') this.openPause();
  };

  // 收到手柄连接事件后立即重新轮询，避免等待降频检测间隔。
  private onGamepadConnected = (): void => {
    this.gamepadPollCooldown = 0;
  };

  // 打开悬浮操控面板时自动暂停战斗，避免调整设置期间继续受伤。
  private onControlDock = (event: Event): void => {
    const detail = (event as CustomEvent<{ open?: boolean }>).detail;
    if (detail?.open && this.state === 'playing') this.openPause();
  };

  // 打开导出页操作说明时同步暂停战斗，避免阅读期间挑战倒计时与敌人在面板遮挡下继续推进。
  private onGuideOpen = (): void => {
    if (this.state === 'playing') this.openPause();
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
    this.bountyRound = 1;
    this.bountyLeft = 0;
    this.bountyPhase = 'active';
    this.bountyIntermission = 0;
    this.bountyTargetIds.clear();
    this.bountyTargetsLeft = 0;
    this.bountyModifier = BOUNTY_MODIFIERS[0];
    this.bossRushStreak = 0;
    this.killStreak = 0;
    this.bossQueue = [];
    this.mirageClones = [];
    this.flame = null;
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
    this.dashHitBoss = false;
    this.shakeT = 0;
    this.shakeMag = 0;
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
    this.dailyModifiers = this.dailyChallenge ? getDailyModifiers(this.dailyKey) : [];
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
    this.boons = {};
    this.stats = computeStats(1, this.equipped, this.boons, this.config);
    this.applyRunModifierStats();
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
    this.ambientTimer = 0.2;
    this.state = 'playing';

    this.prepareMode();
    this.spawnObstacles();
    this.entityLayer.addChild(this.heroVis.view);
    this.heroVis.view.visible = true;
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

  // 结束当前征战（胜利或失败），更新历史战绩并展示结算界面。
  private endRun(victory: boolean): void {
    if (this.state === 'gameover' || this.state === 'victory') return;
    this.state = victory ? 'victory' : 'gameover';
    this.attackHeld = false;
    const totalWaves = this.totalWaves();
    const rules = this.config.rules;
    const isEndless = rules.mode === 'endless';
    const isChallenge = rules.mode === 'challenge';
    const reachedWave = isEndless
      ? Math.max(1, this.wave)
      : victory
        ? rules.mode === 'survival'
          ? this.wave
          : rules.mode === 'bounty'
            ? rules.bountyContracts
            : totalWaves
        : Math.max(1, this.wave);
    // 挑战模式评级：通关时按剩余时间比例评定，未通关时保持未评级。
    const challengeRemaining = isChallenge && victory
      ? Math.max(0, this.challengeCleared ? this.challengeRemaining : this.challengeLeft)
      : 0;
    const challengeRank = isChallenge && victory
      ? this.challengeRank || evaluateChallengeRank(challengeRemaining / Math.max(1, rules.challengeSeconds))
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
    const score = Math.max(
      0,
      Math.round(
        result.power +
          reachedWave * 40 +
          result.level * 20 +
          result.kills * 2 +
          (victory ? 600 : 0) +
          Math.min(result.gold, 4000) * 0.05 +
          rankBonus,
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
      if (isChallenge && victory && challengeRank > 0) {
        if (challengeRank > previous.bestChallengeRank) {
          this.record.bestChallengeRank = challengeRank;
          improved = true;
        }
        if (previous.bestChallengeTime <= 0 || result.time < previous.bestChallengeTime) {
          this.record.bestChallengeTime = result.time;
          improved = true;
        }
      }
      if (victory && previous.victories === 0) improved = true;
      if (improved && !this.dailyChallenge) newRecord = true;
      this.record.totalKills += result.kills;
      this.record.victories += victory ? 1 : 0;
      this.record.runs += 1;
      this.saveRecord();
    }
    // 结算时新解锁的成就收集后交给结算面板展示，避免只在战斗状态下播报而静默丢失。
    let newAchievements: AchievementDef[] = [];
    if (!this.previewMode) {
      const progress = this.metaProgress;
      progress.runs += 1;
      if (victory) progress.victories += 1;
      if (!progress.modesPlayed.includes(rules.mode)) progress.modesPlayed.push(rules.mode);
      if (this.dailyChallenge && victory) progress.dailyClears += 1;
      if (isEndless) progress.endlessBestWave = Math.max(progress.endlessBestWave, reachedWave);
      if (isChallenge && victory && challengeRank > 0) {
        progress.challengeBestRank = Math.max(progress.challengeBestRank, challengeRank);
      }
      // 累计击杀已在每次击杀时计入 metaProgress.totalKills，这里不再重复累加。
      newAchievements = this.checkAchievements();
      this.persistMeta();
    }
    this.audio.play(victory ? 'victory' : 'gameover');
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
      challengeRemaining,
      // 已包含在每日词缀里的挑战词缀不再重复列出，避免结算页同一词缀出现两次。
      challengeModifiers: isChallenge ? formatModifierList(this.challengeModifiers.filter((id) => !this.dailyModifiers.includes(id))) : '',
      challengeTimeout: isChallenge && !victory && this.challengeTimedOut,
      bestChallengeRank: this.record.bestChallengeRank,
      bestChallengeTime: this.record.bestChallengeTime,
      newAchievements,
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
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.attackHeld = false;
    this.audio.play('click');
    this.ui.showPause(this.buildPauseView());
  }

  // 从暂停状态恢复战斗。
  resumeGame(): void {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.attackHeld = false;
    this.audio.play('click');
    this.ui.hidePause();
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

  // 打开背包并暂停战斗，默认选中当前可提升战力最多的装备。
  openInventory(): void {
    if (this.state !== 'playing') return;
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

  // 读取掉落实例筛选与自动分解偏好，非法值回退为关闭。
  private loadLootPrefs(): LootPrefs {
    try {
      const raw = appStorage.getItem(LOOT_PREFS_KEY);
      if (!raw) return { autoSalvageBelow: -1, filterRarity: -1, filterSlot: 'all' };
      const data = JSON.parse(raw) as Partial<LootPrefs>;
      const maxRarity = Math.max(0, this.config.loot.rarities.length - 1);
      const auto = Number(data.autoSalvageBelow);
      const filter = Number(data.filterRarity);
      return {
        autoSalvageBelow: Number.isInteger(auto) && auto >= -1 && auto <= maxRarity ? auto : -1,
        filterRarity: Number.isInteger(filter) && filter >= -1 && filter <= maxRarity ? filter : -1,
        filterSlot: data.filterSlot && (data.filterSlot === 'all' || SLOT_ORDER.includes(data.filterSlot)) ? data.filterSlot : 'all',
      };
    } catch {
      return { autoSalvageBelow: -1, filterRarity: -1, filterSlot: 'all' };
    }
  }

  // 保存掉落筛选与自动分解偏好。
  private saveLootPrefs(): void {
    try {
      appStorage.setItem(LOOT_PREFS_KEY, JSON.stringify(this.lootPrefs));
    } catch {
      // 存储不可用时仅在本次对局生效。
    }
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
    };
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

  // 一键将背包中每个部位战力更高的装备换上。
  private equipBest(): void {
    if (this.state !== 'inventory') return;
    let changed = 0;
    for (const slot of SLOT_ORDER) {
      let bestIndex = -1;
      let bestScore = this.equipped[slot]?.score ?? -1;
      this.bag.forEach((item, index) => {
        if (item.slot === slot && item.score > bestScore) {
          bestScore = item.score;
          bestIndex = index;
        }
      });
      if (bestIndex < 0) continue;
      const item = this.bag[bestIndex];
      const current = this.equipped[slot];
      this.equipped[slot] = item;
      if (current) this.bag[bestIndex] = current;
      else this.bag.splice(bestIndex, 1);
      changed += 1;
    }
    if (changed === 0) {
      this.audio.play('click');
      this.ui.pushFeed('背包中没有战力更高的装备', COLORS.muted);
      return;
    }
    this.refreshStats();
    this.inventorySelected = this.bag.length > 0 ? 0 : -1;
    this.inventoryPage = 0;
    this.normalizeInventory();
    this.audio.play('rare');
    this.ui.updateInventory(this.buildInventoryView());
  }

  // 重新计算角色属性，并在生命上限提高时同步增加当前生命。
  private refreshStats(): void {
    const oldMax = this.stats.maxHp;
    this.stats = computeStats(this.player.level, this.equipped, this.boons, this.config);
    this.applyRunModifierStats();
    const delta = this.stats.maxHp - oldMax;
    if (delta > 0) this.player.hp += delta;
    this.player.hp = Math.min(this.player.hp, this.stats.maxHp);
    this.player.hp = Math.max(0, this.player.hp);
    this.syncEquipmentProgress();
    this.checkAchievements();
  }

  // 应用每日挑战词缀与本局永久增益对角色属性的修正：攻击力、生命上限与攻速。
  private applyRunModifierStats(): void {
    const s = this.stats;
    const attackMult = this.runAttackMult * (this.hasDailyModifier('glass_cannon') ? 1.25 : 1);
    const speedMult = this.hasDailyModifier('frenzy') ? 1.2 : 1;
    s.attack = Math.max(1, Math.round(s.attack * attackMult));
    s.maxHp = Math.max(1, Math.round(s.maxHp * this.runHpMult));
    s.attackSpeed = Math.max(0.2, s.attackSpeed * speedMult);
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
    if (this.waveCurseActive) mult *= 1.6;
    if (this.waveEvent === 'bloodmoon') mult *= 1.3;
    if (this.waveEvent === 'goldrain') mult *= 1.6;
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
    } else if (this.state === 'playing' || this.state === 'paused' || this.state === 'levelup' || this.state === 'inventory' || this.state === 'altar' || this.state === 'gate') {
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

  // 增加经验并在达到阈值时升级、提升基础属性与回复生命。
  private addXp(amount: number): void {
    const p = this.player;
    p.xp += amount * (1 + this.stats.xpGain);
    while (p.xp >= p.xpNext) {
      p.xp -= p.xpNext;
      p.level += 1;
      p.xpNext = xpForLevel(p.level, this.config);
      this.pendingLevelUps += 1;
      this.refreshStats();
      p.hp = Math.min(this.stats.maxHp, p.hp + Math.round(this.stats.maxHp * this.config.player.levelHealPct));
    }
  }

  // 打开升级三选一界面并暂停战斗。
  private openLevelUp(): void {
    const choices = drawBoons(this.rng, this.config, this.boons, 3);
    if (choices.length === 0) {
      // 恩赐已全部叠满时不再停在三选一，直接恢复战斗并把升级转化为少量治疗。
      this.pendingLevelUps = 0;
      this.state = 'playing';
      this.attackHeld = false;
      this.levelUpChoices = [];
      this.ui.hideLevelUp();
      const heal = Math.max(1, Math.round(this.stats.maxHp * this.config.player.levelHealPct));
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
      this.ui.pushFeed(`恩赐已满 · 余烬回复 ${heal} 生命`, COLORS.goldBright);
      this.addFloatText(this.player.x, this.player.y - 46, `+${heal}`, 'heal');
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
        }));
    }
    const boonChips = this.boonChipCache;
    return {
      level: p.level,
      hp: Math.max(0, p.hp),
      maxHp: this.stats.maxHp,
      xp: p.xp,
      xpNext: p.xpNext,
      wave: this.wave,
      totalWaves: this.totalWaves(),
      theme: waveTheme(this.config, Math.max(1, this.wave)),
      remaining: this.remainingInWave(),
      waveTotal: this.waveTotal,
      ...this.buildObjective(),
      gold: p.gold,
      kills: p.kills,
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
        ? { name: b.name, title: b.title, hp: Math.max(0, b.hp), maxHp: b.maxHp, phase: b.phase, color: b.accent }
        : null,
      muted: this.muted,
      seedText: this.dailyChallenge ? `每日 ${this.dailyKey} · 种子 ${this.runSeed}` : `种子 ${this.runSeed}`,
      dailyChallenge: this.dailyChallenge,
      boons: boonChips,
    };
  }

  // 计算当前波次仍未清除的敌人总数（含未出场、传送门与排队首领）。
  private remainingInWave(): number {
    let alive = 0;
    for (const enemy of this.enemies) if (enemy.alive) alive += 1;
    return this.spawnQueue.length + this.portals.length + alive + (this.boss ? 1 : 0) + this.bossQueue.length;
  }

  // 计算同屏允许存在的最大普通怪物数量。
  private maxAlive(): number {
    return Math.min(20, 12 + Math.floor(this.wave / 2));
  }

  // 开始指定波次，播放波次播报并生成出怪时间表，同时结算波次事件、旁白与祭坛遗留效果。
  private startWave(wave: number): void {
    this.wave = wave;
    this.waveActive = true;
    this.waveTime = 0;
    this.waveTotal = 0;
    this.clearDelay = 0;
    this.victoryTimer = 0;
    this.spawnQueue = buildWave(this.config, wave);
    const rules = this.config.rules;
    // 精英试炼：在祭坛选择后为下一波追加两名精英敌人。
    if (this.trialNextWave) {
      const pool: EnemyType[] = ['brute', 'assassin', 'shaman'];
      this.spawnQueue.push({ type: pool[wave % pool.length], elite: true, at: 0.9 });
      this.spawnQueue.push({ type: 'archer', elite: true, at: 1.4 });
      this.spawnQueue.sort((a, b) => a.at - b.at);
      this.trialNextWave = false;
    }
    this.waveTotal = this.spawnQueue.length;
    this.intermission = 0;
    // 诅咒效果只在下一波生效，波次开始时立即结算并清除。
    this.waveCurseActive = this.curseNextWave;
    this.curseNextWave = false;
    const waveDef = resolveWaveDef(this.config, wave);
    let eventId: WaveEventId | null = null;
    if (waveDef.event) eventId = waveDef.event;
    else if (rules.waveEventsEnabled && wave > 1) {
      // 无尽模式轮次越深，随机波次事件与强大敌潮同时降临的概率越高。
      const chance = rules.mode === 'endless' ? Math.min(0.65, 0.28 + (endlessWaveMeta(this.config, wave).cycle - 1) * 0.06) : 0.28;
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
      sub = `首领连战 · 击败首领回复 ${Math.round(rules.bossRushHealPct * 100)}% 生命`;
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
    // 挑战模式在最后一波清空时结算评级并进入胜利倒计时；无尽模式永不终局，继续循环下一波。
    if (rules.mode !== 'endless' && this.wave >= this.totalWaves()) {
      this.waveActive = false;
      if (rules.mode === 'challenge') {
        // 直接清空（无首领清场延迟）时以本帧为通关用时；首领清场时沿用倒计时冻结瞬间记下的用时。
        if (this.challengeClearTime <= 0) this.challengeClearTime = this.runTime;
        this.challengeCleared = true;
        this.challengeRemaining = Math.max(0, this.challengeLeft);
        this.challengeRank = evaluateChallengeRank(this.challengeRemaining / Math.max(1, rules.challengeSeconds));
        const rankDef = getChallengeRankDef(this.challengeRank);
        this.victoryTimer = 1.6;
        this.audio.play('rare');
        this.ui.showAnnounce(
          `挑战完成 · ${rankDef?.key ?? '—'} 级`,
          `${rankDef ? `${rankDef.name}评级` : '挑战通关'} · 剩余 ${formatCountdown(this.challengeRemaining)} · 用时 ${formatTime(this.challengeClearTime)}`,
          rankDef?.color ?? COLORS.goldBright,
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
    const heal = Math.round(this.stats.maxHp * this.config.player.waveHealPct);
    this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
    let coreLine = '';
    if (rules.mode === 'defense' && rules.coreRepairEnabled && this.core && this.core.alive) {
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
    if (rules.mode === 'gate') {
      this.openGateChoice();
      return;
    }
    const interval = Math.max(2, Math.round(rules.altarInterval));
    if (rules.altarEnabled && this.wave % interval === 0) {
      this.openAltar();
    }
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

  // 选择一项祭坛祭品：关闭抉择界面、结算效果并记录祭坛次数与成就。
  chooseAltar(index: number): void {
    if (this.state !== 'altar') return;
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
      p.hp = Math.min(this.stats.maxHp, p.hp + amount);
      this.addFloatText(p.x, p.y - 46, `+${amount}`, 'heal');
      return amount;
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
        this.ui.showAnnounce('诅咒契约', '下一波敌人移速 +25%、伤害 +15%，但金币获取 +60%', event.color, 1.7, false);
        break;
      case 'purify': {
        const amount = healPct(0.4);
        this.ui.showAnnounce('净化余烬', `余烬回复 ${amount} 生命`, COLORS.green, 1.6, false);
        this.audio.play('heal');
        break;
      }
      case 'forge': {
        const rarity: Rarity = this.rng.chance(0.45) ? 4 : 3;
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, undefined, { preferredSetId: this.preferredSetForLoot() });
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
    this.applyGateEffect(gate);
    this.ui.pushFeed(`命运之门 · ${gate.name}：${gate.desc}`, gate.color);
    this.audio.play('boon');
  }

  // 结算命运之门效果：恩赐、金币、治疗、装备、攻击、生命或下一波的诅咒。
  private applyGateEffect(gate: GateDef): void {
    const p = this.player;
    switch (gate.id) {
      case 'boon':
        this.pendingLevelUps += 1;
        break;
      case 'wealth': {
        const gold = Math.max(1, Math.round((22 + this.wave * 10) * (1 + this.stats.goldGain) * this.config.loot.goldMultiplier * this.goldMult()));
        p.gold += gold;
        this.ui.showAnnounce('财富之门', `金币 +${gold}`, gate.color, 1.6, false);
        this.audio.play('gold');
        break;
      }
      case 'heal': {
        const amount = Math.max(1, Math.round(this.stats.maxHp * 0.35));
        p.hp = Math.min(this.stats.maxHp, p.hp + amount);
        this.addFloatText(p.x, p.y - 46, `+${amount}`, 'heal');
        this.audio.play('heal');
        break;
      }
      case 'armory': {
        const rarity: Rarity = this.rng.chance(0.35) ? 4 : 3;
        const item = generateItem(this.rng, Math.max(1, this.wave + 1), rarity, this.config, undefined, { preferredSetId: this.preferredSetForLoot() });
        this.acquireItem(item);
        this.audio.play('rare');
        break;
      }
      case 'power':
        this.runAttackMult *= 1.12;
        this.refreshStats();
        this.ui.showAnnounce('力量之门', '攻击力 +12%（仅本局）', gate.color, 1.6, false);
        break;
      case 'vitality':
        this.runHpMult *= 1.12;
        this.refreshStats();
        this.ui.showAnnounce('生机之门', '最大生命 +12%（仅本局）', gate.color, 1.6, false);
        break;
      case 'curse':
        this.curseNextWave = true;
        this.ui.showAnnounce('血誓之门', '下一波敌人更强，但金币与幸运提升', gate.color, 1.6, false);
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
    let hpMult = elite ? scaling.eliteHpMult : 1;
    let speedMult = elite ? scaling.eliteSpeedMult : 1;
    let damageMult = elite ? scaling.eliteDamageMult : 1;
    let xpMult = elite ? scaling.eliteXpMult : 1;
    // 每日挑战词缀与波次事件对怪物属性的修正。
    if (this.hasDailyModifier('enemy_haste')) speedMult *= 1.15;
    if (this.hasDailyModifier('gold_rush')) hpMult *= 1.12;
    if (this.waveEvent === 'bloodmoon') {
      speedMult *= 1.15;
      damageMult *= 1.15;
    } else if (this.waveEvent === 'swift') {
      speedMult *= 1.25;
      xpMult *= 1.2;
    }
    if (this.waveCurseActive) {
      speedMult *= 1.25;
      damageMult *= 1.15;
      hpMult *= 1.25;
    }
    const hp = Math.max(1, Math.round(def.hp * hpScale * hpMult));
    const vis = buildEnemyVisual(type, elite, this.textures, def);
    // 精英词缀：为精英怪物随机附加一种词缀并应用对应属性修正。
    let affix: EliteAffixId | undefined;
    if (elite && this.config.rules.eliteAffixEnabled && !opts.splitChild) {
      affix = rollEliteAffix(this.rng);
      if (affix === 'swift') speedMult *= 1.3;
      else if (affix === 'brutal') damageMult *= 1.3;
    }
    const enemy: Enemy = {
      id: this.nextEnemyId,
      type,
      elite,
      x,
      y,
      r: def.radius,
      hp,
      maxHp: hp,
      damage: Math.round(def.damage * dmgScale * damageMult),
      speed: def.speed * speedMult * this.rng.range(0.94, 1.06),
      xp: Math.round(def.xp * xpMult * (1 + (wave - 1) * scaling.enemyXpPerWave)),
      alive: true,
      state: spawnDelay > 0 ? 'spawn' : 'chase',
      stateT: 0,
      stateDur: Math.max(0.01, spawnDelay),
      attackCd: 0.35 + this.rng.range(0, 0.55),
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
      shield: 0,
      shieldMax: 0,
      shieldT: 0,
      exposedT: 0,
      splitChild: opts.splitChild,
      specialCd: this.rng.range(5.5, 7.5),
      castHeal: false,
      vis,
    };
    if (affix === 'shielded') {
      enemy.shieldMax = Math.max(1, Math.round(hp * 0.35));
      enemy.shield = enemy.shieldMax;
    }
    this.nextEnemyId += 1;
    vis.view.position.set(x, y);
    vis.view.zIndex = y;
    this.entityLayer.addChild(vis.view);
    this.enemies.push(enemy);
    if (withFx) {
      this.spawnRingFx(x, y, elite ? COLORS.gold : 0xa26bff, 8, def.radius * 2.2, 4, 0.3);
      this.emitSparks(x, y, 10, elite ? COLORS.gold : 0xc39bff, 220);
    }
    if (affix) {
      const affixDef = getEliteAffix(affix);
      if (affixDef) this.ui.pushFeed(`精英词缀 · ${def.name}（${affixDef.name}）：${affixDef.desc}`, affixDef.color);
    }
    return enemy;
  }

  // 生成首领：创建外观、血条数据并播放登场播报、登场台词与怒吼。
  private spawnBoss(kind: BossKind): void {
    const def = this.config.bosses[kind];
    const hpMult = Math.max(0.2, this.config.scaling.bossHpMult);
    // 无尽模式首领生命随全局波次同步成长，与普通敌人的波次生命曲线保持一致。
    const waveScale =
      this.config.rules.mode === 'endless'
        ? 1 + Math.max(0, this.wave - 1) * Math.max(0, this.config.scaling.enemyHpPerWave)
        : 1;
    const bossHp = Math.max(1, Math.round(def.hp * hpMult * waveScale));
    const x = W / 2;
    const y = 400;
    const visual = buildBossVisual(kind, this.textures, def);
    visual.view.position.set(x, y);
    visual.view.zIndex = y;
    this.entityLayer.addChild(visual.view);
    this.boss = {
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
    };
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

  // 处理本帧所有输入、怪物、首领、弹幕、陷阱与掉落物的推进。
  private simulate(dt: number): void {
    this.runTime += dt;
    this.player.time = this.runTime;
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
    if (this.boss) this.updateBoss(this.boss, dt);
    if (this.state !== 'playing') return;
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
      // 同一帧内会进入结算界面，超时提示由结算页的大标题与结果行承担，避免被结算遮罩覆盖的播报调用。
      this.endRun(false);
    }
  }

  // 推进波次倒计时、出怪队列与传送门，并处理波次切换与胜利结算。
  private updateWave(dt: number): void {
    if (!this.waveActive) {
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
    let alive = this.portals.length + (this.boss ? 1 : 0);
    for (const enemy of this.enemies) if (enemy.alive) alive += 1;
    const cap = this.maxAlive();
    while (this.spawnQueue.length > 0 && this.spawnQueue[0].at <= this.waveTime) {
      const entry = this.spawnQueue[0];
      const bossKind = bossKindOf(entry.type);
      if (!bossKind && alive >= cap) break;
      this.spawnQueue.shift();
      if (bossKind) {
        if (this.boss) this.bossQueue.push(bossKind);
        else this.spawnBoss(bossKind);
        alive += 1;
      } else {
        this.openPortal(entry.type as EnemyType, entry.elite);
        alive += 1;
      }
    }
    this.updatePortals(dt);
    // 兜底：上一任首领倒下时若处于升级/背包等界面，恢复战斗后补出排队中的下一位首领。
    if (!this.boss && this.bossQueue.length > 0) {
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
    const flame = this.flame;
    if (!flame) return;
    const rules = this.config.rules;
    const total = Math.max(1, rules.escortDuration);
    this.escortElapsed = Math.min(total, this.escortElapsed + dt);
    flame.progress = clamp(this.escortElapsed / total, 0, 1);
    const pos = this.flamePathAt(flame.progress);
    flame.x = pos.x;
    flame.y = pos.y;
    this.wave = this.progressTierWave(flame.progress);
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
    const rules = this.config.rules;
    const total = Math.max(1, rules.captureTimeLimit);
    this.captureElapsed += dt;
    this.captureTimeLeft = Math.max(0, total - this.captureElapsed);
    const progress = clamp(this.captureElapsed / total, 0, 1);
    this.wave = this.progressTierWave(progress);
    if (this.captureTimeLeft <= 0) {
      this.waveActive = false;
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

  // 根据键盘输入更新主角移动、闪避、瞄准与持续普攻。
  private updatePlayer(dt: number): void {
    const p = this.player;
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.qCd = Math.max(0, p.qCd - dt);
    p.eCd = Math.max(0, p.eCd - dt);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.comboTimer = Math.max(0, p.comboTimer - dt);
    if (p.comboTimer <= 0) p.attackStep = 0;
    p.attackAnimT = Math.max(0, p.attackAnimT - dt);
    p.invuln = Math.max(0, p.invuln - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);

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

    if (this.gamepad.connected && this.gamepad.aimActive) {
      p.aim = Math.atan2(this.gamepad.aimY, this.gamepad.aimX);
    } else if (this.shouldShowTouchUi()) {
      const target = this.nearestAimTarget(p.x, p.y);
      if (target) p.aim = Math.atan2(target.y - p.y, target.x - p.x);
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
      const speed = this.config.player.moveSpeed * this.stats.moveSpeed;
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
    }
    this.updateHeroVisual(dt);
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
    if (this.boss) {
      const d = dist(px, py, this.boss.x, this.boss.y);
      if (d < best) found = { x: this.boss.x, y: this.boss.y };
    }
    return found;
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
    const p = this.player;
    if (p.hp <= 0) return;
    const style = this.config.rules.combatStyle;
    const colors = this.styleColors();
    const step = p.comboTimer > 0 ? p.attackStep % 3 : 0;
    const heavy = step === 2;
    const range = heavy ? 150 : 126;
    const halfArc = heavy ? 1.32 : 1.05;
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
      if (Math.abs(angleDelta(p.aim, angle)) > halfArc + 0.12) continue;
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
    if (this.boss) {
      const b = this.boss;
      const d = dist(p.x, p.y, b.x, b.y);
      if (d <= range + b.r) {
        const angle = Math.atan2(b.y - p.y, b.x - p.x);
        if (Math.abs(angleDelta(p.aim, angle)) <= halfArc + 0.12) {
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
      if (Math.abs(angleDelta(p.aim, angle)) > halfArc + 0.15) continue;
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
    this.spawnSlashFx(p.x, p.y, p.aim, range + 6, heavy ? 2.7 : 2.15, heavy ? colors.secondary : colors.primary, p.attackSide, heavy, false);
    if (heavy) this.addShake(4, 0.1);
    const tipX = p.x + Math.cos(p.aim) * range * 0.72;
    const tipY = p.y + Math.sin(p.aim) * range * 0.72;
    this.emitSparks(tipX, tipY, heavy ? 8 : 4, heavy ? colors.secondary : colors.primary, 220, p.aim, 1.1);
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
    if (this.boss) {
      const d = dist(p.x, p.y, this.boss.x, this.boss.y);
      if (d < best) {
        targetEnemy = null;
        targetBoss = this.boss;
        targetX = this.boss.x;
        targetY = this.boss.y;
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
    // 天罚落雷溅射：对落点周围敌人与未作为主目标的敌人结算 50% 伤害。
    if (splashRadius > 0) {
      this.applyPlayerAreaDamage(targetX, targetY, splashRadius, mult * 0.5, {
        skill: false,
        excludeId: targetEnemy?.id,
        boss: targetBoss === null && this.boss !== null,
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
    if (this.boss && !this.dashHitBoss && dist(p.x, p.y, this.boss.x, this.boss.y) <= reach + this.boss.r) {
      this.dashHitBoss = true;
      const roll = rollDamage(this.rng, this.stats, 1.35, { skill: true, boss: true });
      this.spawnBeamFx(p.x, p.y - 4, this.boss.x, this.boss.y - 4, 0xc58bff, 4, 0.16);
      this.hitBoss(this.boss, roll, { from: 'attack' });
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

  // 推进词缀与套装留下的持续效果：烈焰轨迹灼烧与裂空回响余波。
  private updateAffixEffects(dt: number): void {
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
        if (this.boss && dist(trail.x, trail.y, this.boss.x, this.boss.y) <= trail.r + this.boss.r) {
          this.hitBoss(this.boss, { amount, crit: false }, { from: 'other' });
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
    options: { skill?: boolean; boss?: boolean; excludeId?: number } = {},
  ): number {
    let hits = 0;
    const skill = options.skill ?? true;
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive || enemy.id === options.excludeId) continue;
      if (dist(x, y, enemy.x, enemy.y) > radius + enemy.r) continue;
      const roll = rollDamage(this.rng, this.stats, mult, { skill });
      this.hitEnemy(enemy, roll, { from: 'other' });
      hits += 1;
    }
    if (this.boss && options.boss !== false && dist(x, y, this.boss.x, this.boss.y) <= radius + this.boss.r) {
      const roll = rollDamage(this.rng, this.stats, mult, { skill, boss: true });
      this.hitBoss(this.boss, roll, { from: 'other' });
      hits += 1;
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

  // 释放 Q 技能裂空斩：以自身为中心的环形范围伤害并强力击退，可击碎附近障碍物。
  castQ(): void {
    const p = this.player;
    if (this.state !== 'playing' || p.qCd > 0 || p.hp <= 0) return;
    const colors = this.styleColors();
    p.qCd = p.qMax = cooldownOf(this.config.player.qCooldown, this.stats.cooldown);
    p.attackAngle = p.aim;
    const radius = this.config.player.qRadius;
    const mult = this.config.player.qMult;
    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
      if (dist(p.x, p.y, enemy.x, enemy.y) <= radius + enemy.r) {
        const roll = rollDamage(this.rng, this.stats, mult, { skill: true, critBonus: this.critBonusFor(enemy, false) });
        this.hitEnemy(enemy, roll, { knockback: 560, from: 'skill' });
      }
    }
    if (this.boss && dist(p.x, p.y, this.boss.x, this.boss.y) <= radius + this.boss.r) {
      const roll = rollDamage(this.rng, this.stats, mult, { skill: true, boss: true });
      this.hitBoss(this.boss, roll, { from: 'skill' });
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

  // 释放 E 技能焚天斩：发射可穿透敌人的巨型剑气；雷刃流派散射为三道剑气，其余流派按配色着色。
  castE(): void {
    const p = this.player;
    if (this.state !== 'playing' || p.eCd > 0 || p.hp <= 0) return;
    const style = this.config.rules.combatStyle;
    const colors = this.styleColors();
    p.eCd = p.eMax = cooldownOf(this.config.player.eCooldown, this.stats.cooldown);
    const angles = style === 'storm' ? [p.aim - 0.24, p.aim, p.aim + 0.24] : [p.aim];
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

  // 释放 Space 技能影步：沿移动或瞄准方向瞬移突进并获得短暂无敌。
  castDash(): void {
    const p = this.player;
    if (this.state !== 'playing' || p.dashCd > 0 || p.hp <= 0) return;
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
    p.dashTime = this.config.player.dashDuration;
    p.invuln = Math.max(p.invuln, 0.3);
    // 影刃冲刺记录本次命中集合；炎途词缀在路径上留下烈焰轨迹。
    this.dashHitIds.clear();
    this.dashHitBoss = false;
    if (this.hasAffix('dash_flame')) this.spawnDashFireTrails(p.x, p.y, p.dashDirX, p.dashDirY);
    this.audio.play('dash');
    this.vibrateGamepad(0.35, 70);
    const back = Math.atan2(-p.dashDirY, -p.dashDirX);
    this.emitSparks(p.x, p.y, 12, COLORS.ice, 240, back, 0.9);
  }

  // 对单只怪物结算伤害：霜冻、套装增伤、精英词缀护盾、吸血、连锁、击退、飘字与死亡。
  private hitEnemy(
    enemy: Enemy,
    roll: { amount: number; crit: boolean },
    options: { knockback?: number; angle?: number; from?: HitSource } = {},
  ): void {
    if (!enemy.alive) return;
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
    let amount = applyExecute(this.stats, enemy.hp / enemy.maxHp, roll.amount);
    // 霜噬恩赐与霜息两件套：对已被减速的目标追加伤害。
    if (wasSlowed) {
      const amp = this.stats.frostAmplify + (frostTier >= 2 ? 0.15 : 0);
      if (amp > 0) amount = Math.max(1, Math.round(amount * (1 + amp)));
    }
    // 弑王者词缀：对精英敌人造成的伤害 +15%。
    if (enemy.elite && this.hasAffix('boss_bane')) amount = Math.max(1, Math.round(amount * 1.15));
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
    enemy.hp -= amount;
    enemy.hitFlash = 0.15;
    this.spawnDamageNumber(enemy.x + randomRange(-8, 8), enemy.y - enemy.r - 14 + randomRange(-6, 6), amount, roll.crit);
    this.applyLifesteal(amount);
    // 饮血词缀：暴击时回复 1% 最大生命。
    if (roll.crit && this.hasAffix('leech_strike') && this.player.hp > 0) {
      const heal = Math.max(1, Math.round(this.stats.maxHp * 0.01));
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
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

  // 对首领结算伤害、受击反馈、弑王者增伤、饮血回复、连锁与击杀处理。
  private hitBoss(boss: BossState, roll: { amount: number; crit: boolean }, options: { from?: HitSource } = {}): void {
    if (this.boss !== boss || boss.hp <= 0) return;
    let amount = applyExecute(this.stats, boss.hp / boss.maxHp, roll.amount);
    // 弑王者词缀：对首领造成的伤害 +15%。
    if (this.hasAffix('boss_bane')) amount = Math.max(1, Math.round(amount * 1.15));
    boss.hp -= amount;
    boss.hitFlash = 0.16;
    const hx = boss.x + randomRange(-boss.r * 0.5, boss.r * 0.5);
    const hy = boss.y - boss.r * 0.35 + randomRange(-18, 18);
    this.spawnDamageNumber(hx, hy, amount, roll.crit);
    this.applyLifesteal(amount);
    // 饮血词缀：暴击时回复 1% 最大生命。
    if (roll.crit && this.hasAffix('leech_strike') && this.player.hp > 0) {
      const heal = Math.max(1, Math.round(this.stats.maxHp * 0.01));
      this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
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

  // 按吸血比例回复主角生命。
  private applyLifesteal(damage: number): void {
    const p = this.player;
    if (this.stats.lifesteal <= 0 || p.hp <= 0) return;
    p.hp = Math.min(this.stats.maxHp, p.hp + damage * this.stats.lifesteal);
  }

  // 怪物死亡：触发分裂/爆裂词缀，清理陷阱、播放特效、结算经验、图鉴与掉落物。
  private dieEnemy(enemy: Enemy, options: { preserveHazards?: boolean; noRewards?: boolean } = {}): void {
    if (!enemy.alive) return;
    enemy.alive = false;
    if (!options.preserveHazards) this.removeHazardsBySource(enemy.id);
    const color = enemy.elite ? COLORS.gold : this.config.enemies[enemy.type].color;
    // 裂殖软泥与分裂词缀死亡时留下子体；爆裂词缀在 0.35 秒后引爆；清场类击杀不触发。
    if (!options.noRewards) {
      if (!enemy.splitChild && (enemy.affix === 'split' || enemy.type === 'splitter')) {
        this.spawnSplitChildren(enemy, 2, enemy.type === 'splitter' ? 0.55 : 0.48);
      }
      if (enemy.affix === 'volatile') {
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
    this.addXp(enemy.xp);
    this.player.kills += 1;
    this.registerKillStreak();
    if (this.config.rules.mode === 'bounty' && this.bountyTargetIds.has(enemy.id)) {
      this.bountyTargetIds.delete(enemy.id);
      this.bountyTargetsLeft = Math.max(0, this.bountyTargetsLeft - 1);
      if (this.bountyTargetsLeft <= 0) this.completeBountyContract();
    }
    if (this.stats.healOnKill > 0 && this.player.hp > 0) {
      const heal = Math.round(this.stats.maxHp * this.stats.healOnKill);
      if (heal > 0) this.player.hp = Math.min(this.stats.maxHp, this.player.hp + heal);
    }
    if (!options.noRewards) {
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
    const baseGold = this.rng.range(loot.baseGoldMin, loot.baseGoldMax);
    const goldMult = loot.goldMultiplier * (1 + this.stats.goldGain) * this.goldMult();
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
    const coinCount = enemy.elite ? 5 : this.rng.int(1, 3);
    let remaining = totalGold;
    for (let index = 0; index < coinCount; index += 1) {
      const value = index === coinCount - 1 ? Math.max(1, remaining) : Math.max(1, Math.round((totalGold / coinCount) * this.rng.range(0.75, 1.2)));
      remaining = Math.max(1, remaining - value);
      this.spawnGoldPickup(enemy.x, enemy.y, value);
    }
    // 金雨之夜：血包掉率翻倍。
    const healthChance =
      (loot.healthDropChance + (enemy.elite ? loot.eliteHealthBonus : 0) + (enemy.type === 'brute' ? loot.bruteHealthBonus : 0)) *
      (this.waveEvent === 'goldrain' ? 2 : 1);
    if (this.rng.chance(healthChance)) {
      this.spawnHealthPickup(enemy.x, enemy.y, Math.round(this.stats.maxHp * loot.healthHealPct));
    }
    const itemChance = enemy.elite ? loot.eliteItemChance : enemy.type === 'brute' ? loot.bruteItemChance : loot.itemDropChance;
    if (this.rng.chance(itemChance)) {
      const luckBonus = (this.hasDailyModifier('elite_invasion') || this.waveEvent === 'hunt' ? 15 : 0) + (this.waveCurseActive ? 15 : 0);
      const item = generateLootItem(this.rng, w, (enemy.elite ? loot.eliteLuck : 0) + luckBonus, enemy.elite ? 1 : 0, undefined, this.config, {
        preferredSetId: this.preferredSetForLoot(),
      });
      this.spawnItemPickup(item, enemy.x, enemy.y);
    }
  }

  // 首领陨落：清理残余怪物、幻象分身与弹幕，给予经验、治疗与高稀有度装备奖励，并让队列中的下一位首领登场。
  private killBoss(boss: BossState): void {
    if (this.boss !== boss) return;
    const bx = boss.x;
    const by = boss.y;
    this.boss = null;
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

    for (const enemy of [...this.enemies]) {
      if (!enemy.alive) continue;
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
    this.dropBossLoot(bx, by, boss.kind);
    const healPct = this.config.rules.mode === 'bossrush' ? this.config.rules.bossRushHealPct : this.config.player.bossHealPct;
    const healed = Math.round(this.stats.maxHp * healPct);
    this.player.hp = Math.min(this.stats.maxHp, this.player.hp + healed);
    this.addFloatText(this.player.x, this.player.y - 46, `+${healed}`, 'heal');
    let extraLine = '';
    if (this.config.rules.mode === 'defense' && this.config.rules.coreRepairEnabled && this.core && this.core.alive) {
      const coreHeal = Math.round(this.core.maxHp * 0.18);
      this.core.hp = Math.min(this.core.maxHp, this.core.hp + coreHeal);
      this.addFloatText(this.core.x, this.core.y - this.core.r - 26, `+${coreHeal}`, 'heal');
      extraLine += ` · 核心回复 ${coreHeal}`;
    }
    if (this.config.rules.mode === 'bossrush' && this.config.rules.bossRushBlessingEnabled) {
      this.bossRushStreak += 1;
      const [blessing] = drawBoons(this.rng, this.config, this.boons, 1);
      if (blessing) {
        addBoon(this.boons, blessing.id);
        this.refreshStats();
        extraLine += ` · 连战祝福「${blessing.name}」`;
        this.ui.pushFeed(`连战祝福 · ${blessing.name}（${blessing.desc}）`, blessing.color);
        this.spawnRingFx(this.player.x, this.player.y, blessing.color, 16, 140, 5, 0.55);
      }
      this.ui.showAnnounce(
        `第 ${this.bossRushStreak} 连胜 · 首领已陨落`,
        `${boss.name} 已被击败 · 回复 ${healed} 生命${extraLine}`,
        COLORS.goldBright,
        2.0,
        true,
      );
    } else {
      this.ui.showAnnounce('首领已陨落', `${boss.name} 已被击败  ·  余烬回复 ${healed} 生命${extraLine}`, COLORS.goldBright, 1.9, true);
    }
    this.clearDelay = 1.6;
    // 图鉴与成就：记录已讨伐首领种类，并同步累计总击杀以即时判定累计击杀类成就。
    if (!this.previewMode) {
      this.metaProgress.bossKills[boss.kind] = (this.metaProgress.bossKills[boss.kind] ?? 0) + 1;
      this.metaProgress.totalKills += 1;
    }
    this.checkAchievements();
    // 双王车轮战：队列中的下一位首领立即登场，升级或背包界面打开时也先落位等待恢复战斗。
    if (this.bossQueue.length > 0 && this.state !== 'victory' && this.state !== 'gameover' && this.state !== 'title') {
      const next = this.bossQueue.shift();
      if (next) this.spawnBoss(next);
    }
  }

  // 掉落首领战利品：覆盖多个部位的高品质装备与大量金币，并偏向当前套装以帮助凑齐五件。
  private dropBossLoot(x: number, y: number, kind: BossKind): void {
    const loot = this.config.loot;
    const def = this.config.bosses[kind];
    const slots = this.rng.shuffle([...SLOT_ORDER]);
    const count = clamp(Math.round(loot.bossItemCount), 1, 12);
    for (let index = 0; index < count; index += 1) {
      const minRarity = clamp(Math.floor(4 - index * 0.6), 0, 4) as Rarity;
      const slot = index < slots.length ? slots[index] : undefined;
      const item = generateLootItem(this.rng, Math.min(24, this.wave + 1), loot.bossLuck, minRarity, slot, this.config, {
        preferredSetId: this.preferredSetForLoot(),
      });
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
    enemy.bob += dt;
    enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
    enemy.attackCd = Math.max(0, enemy.attackCd - dt);
    enemy.specialCd = Math.max(0, enemy.specialCd - dt);
    enemy.strafeT -= dt;
    enemy.x += enemy.knockX * dt;
    enemy.y += enemy.knockY * dt;
    const decay = Math.exp(-9 * dt);
    enemy.knockX *= decay;
    enemy.knockY *= decay;
    enemy.slowT = Math.max(0, enemy.slowT - dt);
    enemy.exposedT = Math.max(0, enemy.exposedT - dt);
    // 护盾词缀：脱战计时结束后缓慢回复护盾。
    if (enemy.affix === 'shielded' && enemy.shieldMax > 0 && enemy.shield < enemy.shieldMax) {
      enemy.shieldT = Math.max(0, enemy.shieldT - dt);
      if (enemy.shieldT <= 0) enemy.shield = Math.min(enemy.shieldMax, enemy.shield + enemy.shieldMax * 0.25 * dt);
    }
    // 霜息五件套：霜冻减速幅度提升，移速降至 40%。
    const slowFactor = this.setTier('frost') >= 5 ? 0.4 : 0.55;
    const moveSpeed = enemy.speed * (enemy.slowT > 0 ? slowFactor : 1);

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
    } else {
      this.dieEnemy(enemy, { preserveHazards: true });
    }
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
  private damagePlayer(rawDamage: number, _source: string): boolean {
    if (this.state !== 'playing') return false;
    const p = this.player;
    if (p.hp <= 0) return false;
    if (p.invuln > 0 || p.dashTime > 0) return false;
    if (this.invincible) {
      p.invuln = 0.15;
      return false;
    }
    // 每日词缀：狂热战意与琉璃之刃会让主角承受更多伤害。
    let raw = rawDamage;
    if (this.hasDailyModifier('frenzy')) raw *= 1.15;
    if (this.hasDailyModifier('glass_cannon')) raw *= 1.2;
    const damage = mitigateDamage(raw, this.stats.defense, this.stats.damageReduction);
    p.hp = Math.max(0, p.hp - damage);
    p.invuln = 0.42;
    p.hurtFlash = 0.25;
    this.addShake(9, 0.22);
    this.flashScreen(0.16, 0xff3a2a);
    this.vibrateGamepad(0.7, 130);
    this.addFloatText(p.x + randomRange(-6, 6), p.y - 38, `-${damage}`, 'player');
    this.emitSparks(p.x, p.y, 9, 0xff6b5e, 240);
    this.audio.play('playerHurt');
    // 霜息三件套：受击时 25% 概率释放霜环减速周围敌人。
    if (this.setTier('frost') >= 3 && this.rng.chance(0.25)) this.triggerFrostRing();
    if (p.hp <= 0) {
      this.emitBurst(p.x, p.y, 30, COLORS.ember, { speedMin: 80, speedMax: 360, sizeMin: 0.2, sizeMax: 0.6, lifeMin: 0.5, lifeMax: 0.9 });
      this.spawnRingFx(p.x, p.y, COLORS.crimson, 20, 160, 6, 0.5);
      this.endRun(false);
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
  private updateBoss(boss: BossState, dt: number): void {
    boss.bob += dt;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    const ratio = boss.hp / boss.maxHp;
    if (boss.kind === 'golem' || boss.kind === 'warden' || boss.kind === 'arbiter') {
      const warden = boss.kind === 'warden';
      const arbiter = boss.kind === 'arbiter';
      if (boss.phase === 1 && ratio <= 0.5) {
        this.beginBossPhase(
          boss,
          2,
          warden ? '霜狱解封' : arbiter ? '机关全开' : '熔核暴走',
          warden ? '冰晶甲胄碎裂，寒潮倾泻而出' : arbiter ? '圣所的每一道机关同时苏醒' : '巨像胸腔中的熔核彻底解放',
        );
      } else if (boss.phase === 2 && ratio <= 0.25) {
        this.beginBossPhase(
          boss,
          3,
          warden ? '绝对零度' : arbiter ? '圣所裁决' : '熔核超载',
          warden ? '永冻领域降临，小心连续冲锋' : arbiter ? '万箭齐发，裁决无处可逃' : '大地在烈焰中哀鸣，小心连续冲锋',
        );
      }
    } else {
      const overlord = boss.kind === 'overlord';
      const mirage = boss.kind === 'mirage';
      if (boss.phase === 1 && ratio <= 0.5) {
        this.beginBossPhase(
          boss,
          2,
          overlord ? '深渊觉醒' : mirage ? '镜影分身' : '主母震怒',
          overlord ? '沉睡的深渊睁开巨眼' : mirage ? '镜面碎裂，幻影从四面八方涌来' : '虚空的潮汐开始翻涌',
        );
      } else if (boss.phase === 2 && ratio <= 0.25) {
        this.beginBossPhase(
          boss,
          3,
          overlord ? '烬灭降临' : mirage ? '千面崩解' : '虚空崩解',
          overlord ? '一切归于深渊，弹幕将更加密集' : mirage ? '千万张面孔同时露出杀意' : '她不再保留，弹幕将更加密集',
        );
      }
    }
    const dx = this.player.x - boss.x;
    const dy = this.player.y - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    if (boss.kind === 'golem' || boss.kind === 'warden') this.updateGolem(boss, dt, dx, dy, d);
    else if (boss.kind === 'arbiter') this.updateArbiter(boss, dt, dx, dy, d);
    else this.updateMatriarch(boss, dt, dx, dy, d);
    // 千面幻后的镜影分身独立推进。
    this.updateMirageClones(dt);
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
    boss.actDur = 1.0;
    boss.fired = false;
    boss.fired2 = false;
    boss.fired3 = false;
    boss.patternStep = 0;
    boss.spiralTimer = 0;
    boss.cd = 1.0;
    this.ui.showAnnounce(title, sub, boss.accent, 1.7, false);
    this.audio.play('bossRoar');
    this.addShake(14, 0.35);
    this.flashScreen(0.2, boss.accent);
    this.spawnRingFx(boss.x, boss.y, boss.accent, 50, 270, 9, 0.55);
    this.emitSparks(boss.x, boss.y, 28, boss.accent, 400);
    // 阶段变招：不同首领在切入新阶段时释放各自的招牌招式。
    this.triggerPhaseMove(boss);
  }

  // 首领阶段变招：巨像型落陨火、法系首领放新星与环弹、千面幻后召分身、机关裁决者布机关。
  private triggerPhaseMove(boss: BossState): void {
    const dmgScale = 1 + (this.wave - 1) * this.config.scaling.enemyDamagePerWave * this.config.scaling.bossDamageMult;
    if (boss.kind === 'mirage') {
      this.spawnMirageClones(boss.phase >= 3 ? 3 : 2);
      return;
    }
    if (boss.kind === 'arbiter') {
      this.fireArbiterMechRing(boss, dmgScale);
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
      this.mirageClones.push({ x: cx, y: cy, life: 5.5, maxLife: 5.5, fired: false, bob: this.rng.range(0, TAU), view: vis.view, body: vis.body, aura: vis.aura });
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
        for (let k = 0; k < count; k += 1) {
          const angle = offset + (k / count) * TAU;
          this.fireEnemyBullet(clone.x + Math.cos(angle) * 22, clone.y + Math.sin(angle) * 22, angle, 170, 14 * dmgScale, 'orb', 0x6fe0ff, 7);
        }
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
    if (boss.action === 'idle') {
      boss.face = dx >= 0 ? 1 : -1;
      const speed = boss.phase >= 2 ? 92 : 72;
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
      boss.cd -= dt;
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

    boss.actT += dt;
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
      boss.x += ((W / 2 - boss.x) / W) * 90 * dt;
      boss.y += ((430 - boss.y) / H) * 90 * dt;
      boss.spiralTimer -= dt;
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
  ): void {
    if (this.bullets.length > 230) return;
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
      damage,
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
        if (p.hp > 0 && p.invuln <= 0 && p.dashTime <= 0 && dist(bullet.x, bullet.y, p.x, p.y) < bullet.r + PLAYER_BODY_RADIUS) {
          if (this.damagePlayer(bullet.damage, 'projectile')) {
            this.emitBurst(bullet.x, bullet.y, 8, bullet.color, { speedMin: 50, speedMax: 190, sizeMin: 0.18, sizeMax: 0.4, lifeMin: 0.25, lifeMax: 0.45 });
          }
          // 弹幕命中主角后立即销毁，避免同一发弹幕在无敌结束后重复结算伤害。
          this.destroyBullet(bullet);
          if (this.state !== 'playing') return;
          continue;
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
        if (!hit && this.boss && dist(bullet.x, bullet.y, this.boss.x, this.boss.y) <= bullet.r + this.boss.r + 10) {
          const roll = rollDamage(this.rng, this.stats, bullet.mult, { boss: true });
          this.hitBoss(this.boss, roll, { from: 'attack' });
          hit = true;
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
      if (this.boss && !bullet.hitBoss) {
        const b = this.boss;
        if (dist(bullet.x, bullet.y, b.x, b.y) <= bullet.r + b.r + 14) {
          bullet.hitBoss = true;
          const roll = rollDamage(this.rng, this.stats, bullet.mult, { skill: bullet.skill, boss: true });
          this.hitBoss(b, roll, { from: bullet.skill ? 'skill' : 'attack' });
        }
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
      damage: options.damage,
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
        const auto = pickup.kind === 'gold' ? pickup.age > 0.55 : pickup.kind === 'item' ? pickup.age > 0.85 : false;
        if (auto || (pickup.kind === 'health' && pickup.age > 0.25 && dPlayer < 190) || (pickup.kind === 'item' && dPlayer < 110)) {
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

  // 拾取掉落物并结算金币、生命余烬或装备入包。
  private collectPickup(pickup: Pickup): void {
    if (pickup.kind === 'item' && pickup.item) {
      this.acquireItem(pickup.item);
    } else if (pickup.kind === 'gold') {
      this.player.gold += pickup.value;
      this.audio.play('gold');
      this.emitSparks(pickup.x, pickup.y, 3, COLORS.goldBright, 140);
    } else if (pickup.kind === 'health') {
      const p = this.player;
      const heal = Math.min(Math.max(0, this.stats.maxHp - p.hp), pickup.value);
      if (heal > 0) {
        p.hp += heal;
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

  // 获得装备：命中筛选或自动分解规则时直接折算金币，否则比当前装备战力更高时自动换上。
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
    if (!current || item.score > current.score) {
      this.equipped[item.slot] = item;
      this.refreshStats();
      if (current) this.pushToBag(current);
      const diff = item.score - (current?.score ?? 0);
      this.ui.pushFeed(
        `已装备 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 战力 +${diff}`,
        rarity.color,
      );
      this.audio.play(item.rarity >= 2 ? 'rare' : 'pickup');
      if (item.rarity >= 3) {
        this.ui.showAnnounce(
          item.rarity >= 4 ? `${rarity.name}装备现世` : `${rarity.name}装备现世`,
          `${item.name}  ·  战力 ${item.score}`,
          rarity.color,
          2.0,
          false,
        );
      }
      this.pushAffixNotice(item);
    } else {
      const stored = this.pushToBag(item);
      if (stored) {
        this.ui.pushFeed(`获得 [${rarityLabel(item.rarity, this.config)}] ${item.name} · 战力 ${item.score}`, rarity.color);
      }
      this.audio.play('pickup');
      this.pushAffixNotice(item);
    }
    this.syncEquipmentProgress();
    this.checkAchievements();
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
    if (this.floats.length > 72) {
      const oldest = this.floats.shift();
      if (oldest) this.releaseFloatText(oldest.kind, oldest.text);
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

  // 生成伤害数字，暴击使用更大字号与金色强调。
  private spawnDamageNumber(x: number, y: number, amount: number, crit: boolean): void {
    this.addFloatText(x, y, crit ? `暴击 ${amount}` : `${amount}`, crit ? 'crit' : 'enemy');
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

  // 更新摄像机震动偏移，震动结束后回到原位。
  private updateCamera(dt: number): void {
    if (this.shakeT > 0) {
      this.shakeT = Math.max(0, this.shakeT - dt);
      const k = this.shakeDur > 0 ? this.shakeT / this.shakeDur : 0;
      const magnitude = this.shakeMag * k;
      this.world.position.set((Math.random() * 2 - 1) * magnitude, (Math.random() * 2 - 1) * magnitude);
      if (this.shakeT <= 0) {
        this.world.position.set(0, 0);
        this.shakeMag = 0;
      }
    } else if (this.world.position.x !== 0 || this.world.position.y !== 0) {
      this.world.position.set(0, 0);
    }
  }

  // 触发一次指定力度与持续时间的摄像机震动；关闭屏幕震动或减少动效时跳过。
  private addShake(magnitude: number, duration: number): void {
    if (!this.controlPrefs.screenShake || this.controlPrefs.reducedMotion) return;
    const current = this.shakeDur > 0 ? this.shakeMag * (this.shakeT / this.shakeDur) : 0;
    if (magnitude >= current) {
      this.shakeMag = magnitude;
      this.shakeDur = duration;
      this.shakeT = duration;
    }
  }

  // 触发全屏闪光，用于首领登场、重击与阶段切换；减少动效时显著减弱。
  private flashScreen(alpha: number, color: number): void {
    this.flashSprite.tint = color;
    const scaled = this.controlPrefs.reducedMotion ? alpha * 0.35 : alpha;
    this.flashSprite.alpha = Math.max(this.flashSprite.alpha, scaled);
    this.flashRate = Math.max(0.5, this.flashSprite.alpha / 0.22);
  }

  // 每帧递减全屏闪光透明度直至消失。
  private updateScreenFlash(dt: number): void {
    if (this.flashSprite.alpha > 0) {
      this.flashSprite.alpha = Math.max(0, this.flashSprite.alpha - dt * this.flashRate);
    }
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
    const dirX = reading.moveX > 0.55 || reading.aimX > 0.55 ? 1 : reading.moveX < -0.55 || reading.aimX < -0.55 ? -1 : 0;
    const dirY = reading.moveY > 0.55 ? 1 : reading.moveY < -0.55 ? -1 : 0;
    if (this.state !== 'levelup' && this.state !== 'inventory' && this.state !== 'altar' && this.state !== 'gate' && this.state !== 'codex') {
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
    // 暂停、背包、升级弹窗、祭坛/选门/图鉴/序章与页面隐藏时跳过环境粒子生成，降低后台开销。
    if (
      !document.hidden &&
      this.state !== 'paused' &&
      this.state !== 'inventory' &&
      this.state !== 'levelup' &&
      this.state !== 'altar' &&
      this.state !== 'gate' &&
      this.state !== 'codex' &&
      this.state !== 'intro'
    ) {
      this.updateAmbient(dt);
    }
    this.updateParticles(dt);
    this.updateEffects(dt);
    this.updateFloats(dt);
    if (this.state === 'playing') {
      const simStart = typeof performance !== 'undefined' ? performance.now() : 0;
      this.simulate(dt);
      if (typeof performance !== 'undefined') {
        this.perfSimMs = this.perfSimMs * 0.88 + (performance.now() - simStart) * 0.12;
      }
      if (this.state === 'playing' && this.pendingLevelUps > 0) {
        this.openLevelUp();
      }
    }
    if (this.state !== 'title') {
      this.ui.updateHud(this.buildHudState());
    }
    this.ui.update(dt);
    const showTouchUi = this.shouldShowTouchUi();
    if (showTouchUi) {
      const touchVisible = this.state === 'playing';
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
        core: this.core ? { hp: Math.round(this.core.hp), maxHp: Math.round(this.core.maxHp), alive: this.core.alive } : null,
        towers: this.towers.map((tower) => tower.kind),
        survivalLeft: Number(this.survivalLeft.toFixed(1)),
        surge: this.survivalEliteSurge,
        playerPos: { x: Math.round(this.player.x), y: Math.round(this.player.y) },
        cooldowns: { q: Number(this.player.qCd.toFixed(2)), e: Number(this.player.eCd.toFixed(2)), dash: Number(this.player.dashCd.toFixed(2)) },
        bounty: this.config.rules.mode === 'bounty' ? { round: this.bountyRound, phase: this.bountyPhase, left: Number(this.bountyLeft.toFixed(1)), targetsLeft: this.bountyTargetsLeft, modifier: this.bountyModifier.id } : null,
        streak: { kill: this.killStreak, bossRush: this.bossRushStreak },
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
        },
        lootPrefs: { ...this.lootPrefs },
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
        if (this.boss) {
          const b = this.boss;
          this.boss = null;
          if (b.telegraph) b.telegraph.destroy();
          if (b.visual.view.parent) {
            b.visual.view.parent.removeChild(b.visual.view);
            b.visual.view.destroy({ children: true });
          }
        }
        this.spawnQueue = [];
        this.bossQueue = [];
        this.clearMirageClones();
        for (const portal of this.portals) {
          if (portal.view.parent) portal.view.parent.removeChild(portal.view);
          portal.view.destroy({ children: true });
        }
        this.portals = [];
        this.removeHazardsBySource(-1);
        this.clearEnemyBullets();
        this.clearDelay = 0;
      },
      setInvincible: (value: boolean) => {
        this.invincible = value;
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
        this.survivalLeft = Math.max(0, seconds);
      },
      setChallengeLeft: (seconds: number) => {
        this.challengeLeft = Math.max(0, seconds);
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
        };
        this.saveLootPrefs();
        this.lootPrefs = this.loadLootPrefs();
        if (this.state === 'inventory') this.ui.updateInventory(this.buildInventoryView());
        return { ...this.lootPrefs };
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
        this.escortElapsed = clamp(progress, 0, 1) * Math.max(1, this.config.rules.escortDuration);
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
      formatTime,
    };
    (window as unknown as { __EMBER_RIFT__?: typeof api }).__EMBER_RIFT__ = api;
  }
}
