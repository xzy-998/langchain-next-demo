import { Container, FillGradient, Graphics, Rectangle, Text, TextStyle } from 'pixi.js';
import {
  COLORS,
  FONT,
  H,
  ITEMS_PER_PAGE,
  SLOT_ORDER,
  STAT_META,
  STAT_ORDER,
  W,
  mixColor,
} from './config.ts';
import type { BoonDef, ChallengePbSnapshot, GameConfig, Item, PlayerStats, RecordData, RunRecordEntry, RunResult, SlotId } from './types.ts';
import type { ChallengeScoreBreakdown } from './rule-mechanics.ts';
import { isRuleGroupActive } from './rule-meta.ts';
import { autoCombatMode, getCombatStyle, getGameplayMode } from './modes.ts';
import type { GlowTextures } from './art.ts';
import { itemStatLines, itemSummary, rarityLabel, salvageValue } from './items.ts';
import { activeSetTier, countSetPieces, getItemSet, getLegendaryAffix } from './affixes.ts';
import type { AchievementDef, CodexTab, CodexView } from './achievements.ts';
import { calcPower, formatPlayerStat } from './progression.ts';
import { formatModifierList } from './daily.ts';
import { evaluateChallengeRank, getChallengeRankDef } from './challenge.ts';
import { clamp, formatCountdown, formatNumber, formatTime } from './utils.ts';
import { keyLabel, loadControlPrefs, type ControlPrefs } from './prefs.ts';
import {
  drawChamferPanel,
  drawCornerOrnaments,
  drawDivider,
  fitTextHeight,
  hex,
  makeButton,
  makeGlyphSeal,
  makeKeyHint,
  makeText,
  setText,
  type FontKey,
  type UiButton,
} from './ui-kit.ts';
import { makeGlowSprite } from './art.ts';
import { TOWER_PATH_LABELS, isTowerBuildPath } from './towers.ts';
import { buildTitleScene, type TitleScene } from './title-scenes.ts';
import { buildDeckEnemy, buildDeckHero, type DeckActor } from './deck-art.ts';

export interface BoonChip {
  id: string;
  name: string;
  glyph: string;
  color: number;
  stacks: number;
  desc?: string;
  /** 是否为圣遗物（HUD 徽记按圣遗物样式加金环并加前缀说明）。 */
  relic?: boolean;
}

export interface HudSkillState {
  q: number;
  e: number;
  dash: number;
  qMax: number;
  eMax: number;
  dashMax: number;
}

export interface HudBossState {
  name: string;
  title: string;
  hp: number;
  maxHp: number;
  phase: number;
  color: number;
  /** 完美闪避后的破绽剩余秒数：大于 0 时首领承伤提升，血条数值旁显示倒计时。 */
  exposeT?: number;
}

export interface HudState {
  level: number;
  hp: number;
  maxHp: number;
  xp: number;
  xpNext: number;
  wave: number;
  totalWaves: number;
  theme: string;
  remaining: number;
  waveTotal: number;
  gold: number;
  kills: number;
  power: number;
  time: number;
  skills: HudSkillState;
  boss: HudBossState | null;
  muted: boolean;
  boons: BoonChip[];
  seedText: string;
  dailyChallenge: boolean;
  objectiveTitle?: string;
  objectiveSub?: string;
  /** 首领血条面板里使用的紧凑目标文本，避免长副标题被截断。 */
  objectiveCompact?: string;
  objectiveRatio?: number;
  objectiveColor?: number;
  /** 波次节奏规则的下一波预告文本（休整期且开启 previewEnabled 时提供）。 */
  wavePreview?: string;
  /** 赌坊老虎机浮动面板视图（滚动中或结算停留期间提供，其余为 null/缺省）。 */
  slot?: SlotSpinView | null;
  /** 首分钟引导提示文本：仅在引导展示期间提供，HUD 底部左侧显示。 */
  coachTip?: string;
  /** 本局生效的余烬援助等级（0 表示未启用），用于在 HUD 底部种子行展示援助标记。 */
  assistLevel?: number;
  /** 本局生效的余烬印记等级（0 表示未启用），用于在 HUD 底部种子行展示印记标记。 */
  emberMarkLevel?: number;
  /** 塔防建造模式的专属指挥面板数据（核心生命、已建塔数与建塔点总数）；非塔防模式缺省。 */
  towerHud?: { coreHp: number; coreMaxHp: number; towers: number; spots: number; waiting?: boolean; gold?: number; orderHint?: string; equipText?: string };
  /** 背包中可提升的未锁定部位数量，用于背包按钮的待升级角标。 */
  pendingUpgrades?: number;
  /** 玩法专属状态条（疾风连杀层数 / 搜刮撤离携行量 / 灵火生命 / 连战祝福层数）；其余玩法缺省。 */
  modeMeter?: { label: string; value: string; ratio: number; color: number; extraLabel?: string; extraValue?: string; extraRatio?: number; extraColor?: number };
}

/** 老虎机单格符号视图。 */
export interface SlotReelView {
  glyph: string;
  color: number;
  spinning: boolean;
}

/** 老虎机顶部浮动面板视图：三格符号、标题、效果摘要与滚动进度。 */
export interface SlotSpinView {
  reels: SlotReelView[];
  title: string;
  detail: string;
  spinning: boolean;
  first: boolean;
  progress: number;
}

/** 赌桌单张牌面视图：hidden 为庄家暗牌（盖牌）。 */
export interface GambleCardView {
  rank: string;
  suit: string;
  red: boolean;
  hidden?: boolean;
}

/** 赌桌结果阶段选项视图（下一手 / 离开 / 继续）。 */
export interface GambleOptionView {
  id: string;
  label: string;
}

/** 命运赌坊 21 点赌桌视图：押注阶段、玩家出牌阶段或结果阶段（独立赌局含目标与手数进度）。 */
export interface GambleTableView {
  phase: 'bet' | 'player' | 'result';
  teaching: boolean;
  gold: number;
  mult: number;
  wave: number;
  /** 赌局目标筹码。 */
  goal: number;
  /** 已完成正式手数。 */
  hands: number;
  /** 赌局最多手数。 */
  maxHands: number;
  /** 正式赌局累计胜场。 */
  wins: number;
  /** 每几场胜利触发老虎机。 */
  slotEvery: number;
  /** 距下一场老虎机还差几场胜利。 */
  winsToSlot: number;
  nextWinBonusPct: number;
  lossShieldPct: number;
  doubleNextWin: boolean;
  /** 下一手加成摘要行（无加成时为空）。 */
  bonusLine: string;
  betOptions: number[];
  betIndex: number;
  bet: number;
  stake: number;
  playerCards: GambleCardView[];
  dealerCards: GambleCardView[];
  playerValue: number;
  dealerValue: number;
  dealerHidden: boolean;
  outcome: string | null;
  resultTitle: string;
  resultDetail: string;
  payout: number;
  net: number;
  canHit: boolean;
  canDouble: boolean;
  canSurrender: boolean;
  surrenderRate: number;
  options: GambleOptionView[];
  optionIndex: number;
  hint: string;
  introLine: string;
}

/** 牌组单张卡牌视图（手牌与奖励候选共用）。 */
export interface DeckCardView {
  uid: string;
  cardId: string;
  name: string;
  glyph: string;
  color: number;
  typeName: string;
  rarityName: string;
  /** 稀有度 0 普通 / 1 稀有 / 2 史诗。 */
  rarity: number;
  costText: string;
  desc: string;
  /** 当前能量下是否可打出（奖励候选恒为 true）。 */
  playable: boolean;
  upgraded: boolean;
  target: 'enemy' | 'all' | 'self' | 'none';
}

/** 牌组敌人视图：生命/格挡、当前意图预告与状态层数。 */
export interface DeckEnemyView {
  uid: string;
  /** 敌人/首领图鉴编号，用于战斗立绘与动作映射。 */
  defId?: string;
  name: string;
  glyph: string;
  hp: number;
  maxHp: number;
  block: number;
  strength: number;
  vulnerable: number;
  weak: number;
  burn: number;
  intentLabel: string;
  intentKind: string;
  /** 意图精确数值：攻击伤害、攻击段数与格挡/增益数值，供意图徽标直接显示。 */
  intentDamage?: number;
  intentHits?: number;
  intentValue?: number;
  /** 单体意图是否足以在计入现有格挡后致命，用于意图徽标转红警示。 */
  intentLethal?: boolean;
  isBoss: boolean;
  isElite: boolean;
  phase: number;
  alive: boolean;
  targeted: boolean;
}

/** 牌组遗物视图。 */
export interface DeckRelicView {
  id: string;
  name: string;
  glyph: string;
  color: number;
  stacks: number;
  desc: string;
}

/** 牌组奖励中的圣遗物展示信息。 */
export interface DeckRewardRelicView {
  name: string;
  glyph: string;
  color: number;
  desc: string;
  stacks: number;
}

/** 牌组奖励阶段视图：来源、金币/遗物奖励与三选一候选。 */
export interface DeckRewardView {
  source: 'normal' | 'elite' | 'boss';
  sourceLabel: string;
  goldGained: number;
  skipGold: number;
  relic?: DeckRewardRelicView;
  /** 幸运触发的额外圣遗物掉落。 */
  extraRelic?: DeckRewardRelicView;
  choices: DeckCardView[];
  focusIndex: number;
}

/** 牌组战斗上一帧快照：用于比较状态差异并触发攻击、受击、施法、阵亡等小动画。 */
interface DeckBattleSnapshot {
  floor: number;
  turn: number;
  playerHp: number;
  playerBlock: number;
  energy: number;
  strength: number;
  powersKey: string;
  enemies: Record<string, { hp: number; block: number; alive: boolean; phase: number; strength: number; intentKind: string }>;
}

/** 牌组战斗待播放的动作触发项。 */
interface DeckCombatTrigger {
  kind: 'heroAttack' | 'heroCast' | 'heroHit' | 'enemyHit' | 'enemyAttack' | 'enemyCast' | 'enemyDead';
  uid?: string;
  amount?: number;
  text?: string;
  color?: number;
}

/** 牌组战斗短时特效条目：浮动文字、粒子、扩散光环与斩击残影。 */
interface DeckFxEntry {
  node: Container;
  kind: 'float' | 'particle' | 'ring' | 'slash';
  vx: number;
  vy: number;
  gravity: number;
  life: number;
  max: number;
  spin: number;
  scaleFrom: number;
  scaleTo: number;
  alpha: number;
}

/** 牌组营地阶段视图：休息回复量与可选升级牌列表。 */
export interface DeckCampView {
  healAmount: number;
  hp: number;
  maxHp: number;
  afterHealHp: number;
  candidates: Array<{ uid: string; name: string; glyph: string; color: number; descBefore: string; descAfter: string }>;
  focusIndex: number;
}

/** 尖塔牌组面板视图：战斗、奖励、营地或终局阶段。 */
export interface DeckView {
  phase: 'battle' | 'reward' | 'camp' | 'victory' | 'defeat';
  title: string;
  floor: number;
  totalFloors: number;
  floorKind: 'normal' | 'elite' | 'boss' | 'camp';
  floorKindLabel: string;
  ascension: number;
  hp: number;
  maxHp: number;
  gold: number;
  relics: DeckRelicView[];
  summary: string;
  turn: number;
  energy: number;
  maxEnergy: number;
  block: number;
  strength: number;
  vulnerable: number;
  weak: number;
  incoming: number;
  drawCount: number;
  discardCount: number;
  exhaustCount: number;
  hand: DeckCardView[];
  enemies: DeckEnemyView[];
  powers: string[];
  focusIndex: number;
  /** 操作失败原因提示（空串表示无错误）。 */
  hint: string;
  /** 首分钟引导提示文本（无引导时为空）。 */
  coachTip?: string;
  /** 最近一条战斗日志。 */
  lastLog: string;
  /** 底部键位提示行。 */
  footer: string;
  reward?: DeckRewardView;
  camp?: DeckCampView;
}

export interface LevelUpView {
  level: number;
  choices: BoonDef[];
  stacks: Record<string, number>;
  hpGain: number;
  attackGain: number;
}

export interface InventoryView {
  stats: PlayerStats;
  power: number;
  level: number;
  hp: number;
  maxHp: number;
  gold: number;
  equipped: Partial<Record<SlotId, Item>>;
  bag: Item[];
  selectedIndex: number;
  page: number;
  pageCount: number;
  autoSalvageBelow: number;
  filterRarity: number;
  filterSlot: SlotId | 'all';
  /** 当前生效的自动穿戴开关：跟随作品配置或玩家在背包顶部的切换。 */
  autoEquipEnabled: boolean;
  /** 作品配置中的自动穿戴默认开关，用于展示“跟随默认”状态。 */
  autoEquipDefault: boolean;
  /** 玩家为当前作品设置的自动穿戴覆盖值：null 表示跟随作品默认。 */
  autoEquipOverride: boolean | null;
  /** 套装保护开关：开启时自动换装不会拆散已激活套装档位。 */
  autoEquipGuardSet: boolean;
  /** 自动穿戴最低稀有度档位：-1 表示不限制。 */
  autoEquipMinRarity: number;
  /** 自动穿戴最低稀有度的显示名称（不限或稀有度名）。 */
  autoEquipMinRarityLabel: string;
  /** 已锁定的装备部位列表：锁定部位不会被自动穿戴替换。 */
  lockedSlots: SlotId[];
  /** 铁匠重铸费用：按当前波次计算，仅掉落强化开启时有效。 */
  reforgeCost: number;
  /** 本局剩余可重铸次数。 */
  reforgeLeft: number;
  /** 当前是否可以重铸（规则开启且次数未用尽）。 */
  reforgeEnabled: boolean;
  /** 是否开启定向套装掉落规则（开启时在属性列显示定向套装切换按钮）。 */
  targetFarmEnabled: boolean;
  /** 当前定向套装选择显示文本（自动或套装名）。 */
  targetSetLabel: string;
}

export interface PauseView {
  wave: number;
  level: number;
  kills: number;
  gold: number;
  power: number;
  time: number;
  muted: boolean;
  /** 挑战模式暂停时剩余的倒计时秒数。 */
  challengeLeft?: number;
  /** 挑战模式暂停时实际生效的词缀名称串（含每日与挑战词缀去重后的合并结果）。 */
  challengeModifiers?: string;
  /** 本局生效的余烬援助说明；未启用时为空。 */
  assistText?: string;
  /** 本局生效的余烬印记说明；未启用时为空。 */
  markText?: string;
  /** 塔防建造模式的只读装备摘要（件数、战力与塔/核心加成）；非塔防模式缺省。 */
  towerEquipText?: string;
}

export interface EndView extends RunResult {
  score: number;
  rank: number;
  bestScore: number;
  record: RecordData;
  seed?: string;
  daily?: string;
  /** 每日挑战词缀名称串。 */
  dailyModifiers?: string;
  /** 取胜或无尽模式结算时展示的结局文案。 */
  ending?: string;
  /** 挑战模式本局评级（0 表示未通关或非挑战模式，1–4 对应 C / B / A / S）。 */
  challengeRank?: number;
  /** 挑战模式综合评级的字母档位（含 D 档 0 分未达标，仅综合评分开启时提供）。 */
  challengeRankKey?: 'S' | 'A' | 'B' | 'C' | 'D';
  /** 挑战模式综合评分明细（含未通关封顶评级）：失败结算页用于展示分项与封顶结果。 */
  challengeScore?: ChallengeScoreBreakdown;
  /** 挑战模式通关后的分项 PB 快照（仅开启「记录分项 PB」且为综合评分时提供）。 */
  challengePb?: ChallengePbSnapshot;
  /** 挑战模式通关时的剩余秒数。 */
  challengeRemaining?: number;
  /** 挑战模式本局启用的词缀名称串（已剔除与每日词缀重复的条目）。 */
  challengeModifiers?: string;
  /** 挑战模式是否因倒计时归零而失败（否则为角色倒下等其他原因）。 */
  challengeTimeout?: boolean;
  /** 挑战模式历史最高评级。 */
  bestChallengeRank?: number;
  /** 挑战模式历史最快通关用时（秒）。 */
  bestChallengeTime?: number;
  /** 本局结算时新解锁的成就，结算面板会列出名称。 */
  newAchievements?: AchievementDef[];
  /** 搜打撤模式：已成功撤离次数。 */
  extractionDone?: number;
  /** 搜打撤模式：通关所需成功撤离次数。 */
  extractionTotal?: number;
  /** 搜打撤模式：最近一次撤离或阵亡结算的三栏明细。 */
  extraction?: ExtractionSettlementView;
  /** 赌坊模式：结算页摘要行（牌局手数、胜场、目标与最终倍率）。 */
  gambleSummary?: string;
  /** 赌坊独立赌局：完成手数、最多手数、胜场、目标筹码与最终倍率（替换结算页左侧四列口径）。 */
  gambleHands?: number;
  gambleMaxHands?: number;
  gambleWins?: number;
  gambleGoal?: number;
  gambleMult?: number;
  /** 牌组模式：结算页摘要行（攀登层数、胜场、金币与牌组张数）。 */
  deckSummary?: string;
  /** 牌组模式：结算时牌组张数（替换结算页的「最终等级」列）。 */
  deckSize?: number;
  /** 牌组模式：结算时遗物总层数（替换结算页的「装备战力」列）。 */
  deckRelics?: number;
  /** 失败结算的具体败因（显示在结算页副标题下方，如「灵火生命归零，护火失败」）。 */
  defeatReason?: string;
  /** 失败结算的改进建议（按玩法自动生成，并入结算摘要行）。 */
  defeatTip?: string;
  /** 余烬援助与本局连败说明（显示在结算摘要行）。 */
  assistSummary?: string;
  /** 余烬印记等级、加成与通关提升说明（显示在结算摘要行）。 */
  markSummary?: string;
}

/** 搜打撤结算页的单栏明细（带出 / 流失 / 保留）。 */
export interface ExtractionSettlementColumn {
  title: string;
  color: number;
  lines: string[];
}

/** 搜打撤结算页视图：撤离成功或阵亡后的三栏明细与摘要行。 */
export interface ExtractionSettlementView {
  outcome: 'extracted' | 'dead';
  columns: ExtractionSettlementColumn[];
  summary: string;
}

export interface ChoiceCard {
  key: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
  tag?: string;
  /** 卡片底部操作提示文案，缺省显示「确认选择」。 */
  actionLabel?: string;
}

export interface ChoiceView {
  tag: string;
  title: string;
  subtitle: string;
  accent: number;
  choices: ChoiceCard[];
  footer: string;
}

export interface IntroView {
  overline: string;
  title: string;
  lines: string;
  cta: string;
}

export interface UIActions {
  onStart(): void;
  onStartDaily(): void;
  onStartSeed(): void;
  onCopySeed(): void;
  onResume(): void;
  onPause(): void;
  onOpenInventory(): void;
  onCloseInventory(): void;
  onReturnTitle(): void;
  onRestart(): void;
  onOpenEditor(): void;
  onOpenStudio(): void;
  onToggleMute(): void;
  onChooseBoon(index: number): void;
  onBagSelect(index: number): void;
  onBagPage(delta: number): void;
  onEquipSelected(): void;
  /** 拖拽背包装备落到装备栏时按背包索引直接穿戴。 */
  onEquipIndex(index: number): void;
  onSalvageSelected(): void;
  onReforgeSelected(): void;
  onEquipBest(): void;
  /** 背包顶部切换自动穿戴开关：关闭后拾取装备先收入背包。 */
  onToggleAutoEquip(): void;
  /** 取消当前作品的自动穿戴覆盖值，恢复跟随作品默认。 */
  onResetAutoEquip(): void;
  /** 切换套装保护：开启后自动换装不会拆散已激活套装档位。 */
  onToggleAutoEquipGuard(): void;
  /** 循环切换自动穿戴最低稀有度阈值。 */
  onCycleAutoEquipMinRarity(): void;
  /** 切换指定装备部位的锁定状态。 */
  onToggleSlotLock(slot: SlotId): void;
  onCycleAutoSalvage(): void;
  onCycleFilterRarity(): void;
  onCycleFilterSlot(): void;
  onCycleTargetSet(): void;
  onDismissIntro(): void;
  /** 塔防布防阶段点击「开始第 1 波」按钮时触发。 */
  onStartTowerWave(): void;
  onOpenCodex(): void;
  onCloseCodex(): void;
  onSelectCodexTab(tab: CodexTab): void;
}

interface MiniButton {
  view: Container;
  setLabel(label: string): void;
  setEnabled(enabled: boolean): void;
}

// 创建 HUD 与背包内使用的小型圆角按钮。
function makeMiniButton(
  label: string,
  width: number,
  height: number,
  onClick: () => void,
  options: { fontSize?: number; color?: number; active?: boolean; disabled?: boolean } = {},
): MiniButton {
  const root = new Container();
  root.eventMode = 'static';
  const bg = new Graphics();
  const text = makeText(label, {
    size: options.fontSize ?? 13,
    weight: 'bold',
    color: options.disabled ? COLORS.dim : (options.color ?? COLORS.goldBright),
    anchor: 0.5,
  });
  let enabled = !options.disabled;
  let hovered = false;
  let active = Boolean(options.active);

  // 根据悬停、激活与禁用状态重绘小按钮背景。
  const redraw = (): void => {
    bg.clear();
    bg.roundRect(-width / 2, -height / 2, width, height, 5).fill({
      color: hovered && enabled ? 0x25365a : active ? 0x2a3656 : 0x121a2e,
      alpha: 0.95,
    });
    bg.roundRect(-width / 2, -height / 2, width, height, 5).stroke({
      width: 1.2,
      color: options.color ?? COLORS.gold,
      alpha: !enabled ? 0.2 : hovered ? 0.95 : active ? 0.8 : 0.42,
    });
    text.alpha = enabled ? 1 : 0.42;
    root.cursor = enabled ? 'pointer' : 'default';
  };

  root.on('pointerover', () => {
    hovered = true;
    redraw();
  });
  root.on('pointerout', () => {
    hovered = false;
    redraw();
  });
  root.on('pointerdown', (event) => {
    event.stopPropagation();
  });
  root.on('pointertap', (event) => {
    event.stopPropagation();
    if (enabled) onClick();
  });
  root.addChild(bg, text);
  redraw();
  return {
    view: root,
    setLabel(next: string) {
      setText(text, next);
    },
    setEnabled(next: boolean) {
      enabled = next;
      redraw();
    },
  };
}

interface SkillSlotRefs {
  root: Container;
  glyph: Text;
  overlay: Graphics;
  cdText: Text;
}

interface FeedEntry {
  text: Text;
  life: number;
  maxLife: number;
}

/** 边缘掉落提示条目：非阻塞展示被保护策略拦下或史诗以上的入包掉落。 */
interface LootNoticeEntry {
  title: string;
  sub: string;
  color: number;
}

// 管理全部 PixiJS 界面：标题页、HUD、升级三选一、背包、暂停与结算。
export class GameUI {
  readonly root: Container;
  private actions: UIActions;
  private textures: GlowTextures;
  private editorEnabled: boolean;
  private workspace: boolean;
  private previewMode: boolean;
  private reducedMotion = false;
  private config: GameConfig;
  private elapsed = 0;

  private hudRoot = new Container();
  private titleRoot = new Container();
  private levelupRoot = new Container();
  private choiceRoot = new Container();
  private gambleRoot = new Container();
  private gambleContent = new Container();
  private gamblePick: ((cmd: string) => void) | null = null;
  // 21 点牌桌动效状态：记录发牌/翻牌入场动画、结果横幅弹出动画与上一帧牌面快照（用于只给新增牌做动画）。
  private gambleAnimT = 0;
  private gambleCardAnims: Array<{ node: Container; baseX: number; baseY: number; delay: number; mode: 'deal' | 'reveal' }> = [];
  private gambleBannerAnim: { node: Text; baseY: number } | null = null;
  private gambleLastSig: { phase: GambleTableView['phase']; playerCount: number; dealerCount: number; dealerHidden: boolean } | null = null;
  private gambleAnimPlan = { playerFrom: 0, dealerFrom: 0, dealerReveal: false, bannerPop: false };
  private deckRoot = new Container();
  private deckContent = new Container();
  // 牌组战斗特效层位于内容之上，用于浮动伤害数字、粒子与斩击残影。
  private deckFxLayer = new Container();
  private deckPick: ((action: string) => void) | null = null;
  // 牌组战斗角色与动画状态：记录当前帧角色句柄、上一帧战斗快照与在播特效。
  private deckActors: DeckActor[] = [];  // 手牌扇形与悬停物理：记录每张手牌的基础扇形位置、倾角与当前悬停索引。
  private deckHandLayer?: Container;
  private deckHandCards: Array<{ view: Container; index: number; baseX: number; baseY: number; baseRotation: number }> = [];
  private deckHandHoverIndex = -1;

  private deckHeroActor: DeckActor | null = null;
  private deckEnemyActorMap = new Map<string, DeckActor>();
  private deckEnemyCenters: Record<string, { x: number; y: number }> = {};
  private deckFx: DeckFxEntry[] = [];
  private deckFxSeed = 20261229;
  private deckPrevBattle: DeckBattleSnapshot | null = null;
  private slotRoot = new Container();
  private slotTitle?: ReturnType<typeof makeText>;
  private slotDetail?: ReturnType<typeof makeText>;
  private slotProgressG = new Graphics();
  private slotReelBoxes: Graphics[] = [];
  private slotReelGlyphs: Array<ReturnType<typeof makeText>> = [];
  private slotSignature = '';
  private inventoryRoot = new Container();
  // 背包拖拽穿戴状态：拖拽层位于面板之上，用于显示跟随指针的装备幽灵与目标槽位高亮。
  private inventoryDragLayer = new Container();
  private inventoryDrag: { index: number; item: Item; startX: number; startY: number; active: boolean } | null = null;
  private inventorySlotRects: Array<{ slot: SlotId; x: number; y: number; w: number; h: number }> = [];
  private inventoryGhost: Container | null = null;
  private inventoryDropGlow: Graphics | null = null;
  private pauseRoot = new Container();
  private endRoot = new Container();
  private codexRoot = new Container();
  private introRoot = new Container();

  // 标题页引用：场景由 title-scenes 按模板构建，记录与词缀文本的可用宽度随模板排版变化。
  private titleScene: TitleScene | null = null;
  private titleRecordText!: ReturnType<typeof makeText>;
  private titleRecordWidth = 720;
  private titleBoardWidth = 588;
  private titleLeaderboardText!: ReturnType<typeof makeText>;
  private titleDailyText!: ReturnType<typeof makeText>;

  // HUD 引用
  private levelText!: ReturnType<typeof makeText>;
  private hpText!: ReturnType<typeof makeText>;
  private hpFill!: Graphics;
  private xpText!: ReturnType<typeof makeText>;
  private xpFill!: Graphics;
  private powerText!: ReturnType<typeof makeText>;
  private timerText!: ReturnType<typeof makeText>;
  private wavePanel = new Container();
  private waveTitle!: ReturnType<typeof makeText>;
  private waveSub!: ReturnType<typeof makeText>;
  private waveFill!: Graphics;
  private waveBadgeGlyph!: ReturnType<typeof makeText>;
  private waveFillColor = 0;
  private bossPanel = new Container();
  private bossTitle!: ReturnType<typeof makeText>;
  private bossName!: ReturnType<typeof makeText>;
  private bossHpText!: ReturnType<typeof makeText>;
  private bossFill!: Graphics;
  private bossKey = '';
  private goldText!: ReturnType<typeof makeText>;
  private killText!: ReturnType<typeof makeText>;
  private soundBtn!: MiniButton;
  private skillSlots: SkillSlotRefs[] = [];
  // 塔防模式的专属指挥面板：替代主角血条 / 技能栏，只展示核心、防御塔数量与建塔快捷键。
  private playerPanel: Container | null = null;
  private skillBar: Container | null = null;
  private towerPanel = new Container();
  private tdCoreFill?: Graphics;
  private tdCoreText?: Text;
  private tdTowerText?: Text;
  private tdEquipText?: Text;
  private tdHintText?: Text;
  // 塔防布防阶段的「开始第 1 波」按钮：仅在首波等待开始时显示。
  private towerStartBtn!: UiButton;
  // 玩法专属状态条（位于主角面板下方，按玩法显示连杀层数、携行估值、灵火生命或祝福层数）。
  private modeMeterPanel = new Container();
  private modeMeterBg?: Graphics;
  private modeMeterLabel?: Text;
  private modeMeterValue?: Text;
  private modeMeterFill?: Graphics;
  private modeMeterFillColor = 0;
  private modeMeterHasExtra = false;
  private modeMeterExtraLabel?: Text;
  private modeMeterExtraValue?: Text;
  private modeMeterExtraFill?: Graphics;
  private modeMeterExtraFillColor = 0;
  private buffStrip = new Container();
  private buffSeals = new Container();
  private buffTipLines: string[] = [];
  private buffSignature = '';
  private hurtOverlay!: Graphics;
  private lowHpFill = 0;
  private feedLayer = new Container();
  private feed: FeedEntry[] = [];
  // 边缘掉落提示：独立于中央播报横幅，排队逐条展示，不覆盖首领与中心公告。
  private lootNoticeRoot = new Container();
  private lootNoticeBg?: Graphics;
  private lootNoticeTitle?: Text;
  private lootNoticeSub?: Text;
  private lootNoticeQueue: LootNoticeEntry[] = [];
  private lootNoticeTime = 0;
  private lootNoticeDuration = 2.8;
  private lootNoticeActive = false;
  private announceRoot = new Container();
  private announceTitle!: ReturnType<typeof makeText>;
  private announceSub!: ReturnType<typeof makeText>;
  private announceLines!: Graphics;
  private announceTime = 0;
  private announceDuration = 0;

  // 升级界面引用
  private levelupCards = new Container();
  private levelupSelectors: Array<(selected: boolean) => void> = [];
  private levelupSubtitle!: ReturnType<typeof makeText>;

  // 通用抉择界面（余烬祭坛 / 命运之门）引用
  private choiceTag!: ReturnType<typeof makeText>;
  private choiceTitle!: ReturnType<typeof makeText>;
  private choiceSubtitle!: ReturnType<typeof makeText>;
  private choiceFooter!: ReturnType<typeof makeText>;
  private choiceGlow!: ReturnType<typeof makeGlowSprite>;
  private choiceCards = new Container();
  private choiceSelectors: Array<(selected: boolean) => void> = [];
  private choicePick: ((index: number) => void) | null = null;
  private choiceCount = 0;

  // 图鉴与成就界面引用
  private codexTitle!: ReturnType<typeof makeText>;
  private codexSubtitle!: ReturnType<typeof makeText>;
  private codexTabs = new Container();
  private codexBody = new Container();

  // 序章遮罩引用
  private introOverline!: ReturnType<typeof makeText>;
  private introTitle!: ReturnType<typeof makeText>;
  private introLines!: ReturnType<typeof makeText>;
  private introBtn!: UiButton;

  // 背包界面引用
  private inventoryBody = new Container();
  private titleRecordCache = '';
  private seedText!: ReturnType<typeof makeText>;
  private hudHintText!: ReturnType<typeof makeText>;
  private coachText!: ReturnType<typeof makeText>;
  private skillKeyTexts: Array<ReturnType<typeof makeText>> = [];
  private hudBagBtn!: MiniButton;
  // 背包待升级角标：展示可提升的未锁定部位数量，数量增加时轻微脉冲。
  private pendingBadge?: Container;
  private pendingBadgeText?: Text;
  private pendingBadgeCount = 0;
  private pendingBadgePulse = 0;
  private inventoryCloseBtn!: MiniButton;
  private inventorySubtitle!: ReturnType<typeof makeText>;
  private titleHintsRoot = new Container();
  private buffTip!: ReturnType<typeof makeText>;
  private bossObjectiveText!: ReturnType<typeof makeText>;

  // 暂停界面引用
  private pauseStats: ReturnType<typeof makeText>[] = [];
  private pauseStatLabels: Array<ReturnType<typeof makeText>> = [];
  private pauseSoundBtn!: UiButton;
  private pauseResumeBtn!: UiButton;
  private pauseMuted = false;
  private pauseKeyLabel = 'Esc';
  private muteKeyLabel = 'M';
  private pauseStudioBtn: UiButton | null = null;
  private pauseModifiersText!: ReturnType<typeof makeText>;
  private endScoreText!: ReturnType<typeof makeText>;
  private endModifiersText!: ReturnType<typeof makeText>;
  private endStoryText!: ReturnType<typeof makeText>;
  private endAchievementText!: ReturnType<typeof makeText>;
  /** 搜打撤结算三栏明细容器（带出 / 流失 / 保留），非搜打撤局隐藏。 */
  private endExtractRoot = new Container();

  // 结算界面引用
  private endTitle!: ReturnType<typeof makeText>;
  private endSubtitle!: ReturnType<typeof makeText>;
  private endCauseText!: ReturnType<typeof makeText>;
  private endStats: ReturnType<typeof makeText>[] = [];
  private endStatLabels: Array<ReturnType<typeof makeText>> = [];
  private endRecordText!: ReturnType<typeof makeText>;
  private endNewRecord!: ReturnType<typeof makeText>;
  private endPrimary!: UiButton;
  private endSecondary!: UiButton;
  private endPrimaryLabel = '';

  constructor(
    textures: GlowTextures,
    actions: UIActions,
    config: GameConfig,
    options: { editorEnabled?: boolean; workspace?: boolean; preview?: boolean } = {},
  ) {
    this.textures = textures;
    this.actions = actions;
    this.config = config;
    this.editorEnabled = options.editorEnabled !== false;
    this.workspace = Boolean(options.workspace);
    this.previewMode = Boolean(options.preview);
    this.root = new Container();
    // 暂停面板必须位于牌组、赌桌与背包等全屏面板之上，否则在牌组战斗中按 Esc 会被牌组遮罩盖住而看不见菜单；
    // 同时保留在结算、标题、图鉴与开场面板之下，确保从暂停打开的图鉴仍显示在暂停面板上层。
    this.root.addChild(
      this.hudRoot,
      this.levelupRoot,
      this.choiceRoot,
      this.gambleRoot,
      this.deckRoot,
      this.inventoryRoot,
      this.pauseRoot,
      this.endRoot,
      this.titleRoot,
      this.codexRoot,
      this.introRoot,
    );
    this.buildHud();
    this.buildSlotOverlay();
    this.buildTitle();
    this.buildLevelUp();
    this.buildChoice();
    this.buildGamble();
    this.buildDeck();
    this.buildInventory();
    this.buildPause();
    this.buildEnd();
    this.buildCodex();
    this.buildIntro();
    const prefs = loadControlPrefs();
    this.reducedMotion = prefs.reducedMotion;
    this.refreshControlLabels(prefs);
    this.resetVisibility();
  }

  // 根据当前键位偏好刷新 HUD 技能键帽、背包/暂停/结算按钮、标题提示与底部操作文本。
  refreshControlLabels(prefs: ControlPrefs): void {
    this.reducedMotion = prefs.reducedMotion;
    const autoKind = autoCombatMode(this.config.rules);
    const labels = [autoKind ? '自动' : '左键', keyLabel(prefs.keyBindings.q), keyLabel(prefs.keyBindings.e), keyLabel(prefs.keyBindings.dash)];
    this.skillKeyTexts.forEach((text, index) => setText(text, labels[index] ?? ''));
    this.pauseKeyLabel = keyLabel(prefs.keyBindings.pause);
    this.muteKeyLabel = keyLabel(prefs.keyBindings.mute);
    if (this.hudBagBtn) this.hudBagBtn.setLabel(`背包 ${keyLabel(prefs.keyBindings.inventory)}`);
    if (this.inventoryCloseBtn) this.inventoryCloseBtn.setLabel(`关闭 ${keyLabel(prefs.keyBindings.inventory)}`);
    if (this.pauseResumeBtn) this.pauseResumeBtn.setSubLabel(this.pauseKeyLabel);
    if (this.pauseSoundBtn) this.pauseSoundBtn.setLabel(`${this.pauseMuted ? '音效：关闭' : '音效：开启'}  [${this.muteKeyLabel}]`);
    if (this.endSecondary) this.endSecondary.setSubLabel(this.pauseKeyLabel);
    if (this.hudHintText) {
      setText(this.hudHintText, this.hudHintTextByMode(prefs));
    }
    this.rebuildTitleHints(prefs);
  }

  // 根据当前键位重建标题页底部的快捷键提示。
  private rebuildTitleHints(prefs: ControlPrefs): void {
    this.titleHintsRoot.removeChildren().forEach((child) => child.destroy({ children: true }));
    const rules = this.config.rules;
    const autoKind = autoCombatMode(rules);
    const pause = keyLabel(prefs.keyBindings.pause);
    const inventory = keyLabel(prefs.keyBindings.inventory);
    const q = keyLabel(prefs.keyBindings.q);
    const e = keyLabel(prefs.keyBindings.e);
    const dash = keyLabel(prefs.keyBindings.dash);
    let hints: Array<[string, string]>;
    if (this.isTowerDefenseMode()) {
      hints = [
        ['点击', '建塔'],
        ['1-6', '切塔种'],
        ['U', '升级'],
        ['X', '出售'],
        ['T', '索敌'],
        ['N', '提前开波'],
        ['Esc', '取消'],
        [pause, '暂停'],
      ];
    } else if (this.isStandaloneGamble()) {
      hints = [
        ['← →', '选注'],
        ['Enter', '发牌 / 确认'],
        ['A', '要牌'],
        ['D', '停牌'],
        ['F', '翻倍'],
        ['S', '收手'],
        ['Esc', '兑现 / 离场'],
      ];
    } else if (rules.mode === 'deck' && isRuleGroupActive(rules, 'deck')) {
      hints = [
        ['点击 / 1-9', '出牌'],
        ['A D', '切目标'],
        ['空格', '结束回合'],
        ['1-3', '选牌 / 升级'],
        ['S', '跳过'],
        ['R', '营地休息'],
        [pause, '暂停'],
      ];
    } else if (rules.mode === 'bounty' && isRuleGroupActive(rules, 'extraction')) {
      hints = [
        ['WASD', '走位'],
        ['左键', '普攻'],
        ['F', '搜刮'],
        ['G', '安全箱'],
        [inventory, '背包'],
        [pause, '暂停'],
      ];
    } else if (autoKind === 'survival') {
      hints = [
        ['WASD', '走位'],
        ['自动', '射击'],
        [q, '裂空斩'],
        [e, '焚天斩'],
        [dash, '闪避'],
        [inventory, '背包'],
        [pause, '暂停'],
      ];
    } else if (autoKind === 'horde') {
      hints = [
        ['WASD', '走位'],
        ['自动', '挥砍'],
        [q, '裂空斩 · 满槽无双'],
        [e, '焚天斩'],
        [dash, '闪避'],
        [inventory, '背包'],
        [pause, '暂停'],
      ];
    } else if (autoKind === 'escort') {
      hints = [
        ['WASD', '走位'],
        ['贴近灵火', '自动射击'],
        [q, '裂空斩'],
        [e, '焚天斩'],
        [dash, '闪避'],
        [pause, '暂停'],
      ];
    } else if (autoKind === 'capture') {
      hints = [
        ['WASD', '走位'],
        ['站进阵眼', '自动射击'],
        [q, '裂空斩'],
        [e, '焚天斩'],
        [dash, '闪避'],
        [pause, '暂停'],
      ];
    } else {
      hints = [
        ['WASD', '移动'],
        ['鼠标', '瞄准'],
        ['左键', '普攻'],
        [q, '裂空斩'],
        [e, '焚天斩'],
        [dash, '闪避'],
        [inventory, '背包'],
        [pause, '暂停'],
        [keyLabel(prefs.keyBindings.mute), '静音'],
      ];
    }
    let hx = 0;
    let hy = 0;
    const hintsMaxWidth = this.titleScene?.layout.hints.maxWidth ?? 540;
    for (const [key, label] of hints) {
      const hint = makeKeyHint(key, label);
      if (hx + hint.width > hintsMaxWidth && hx > 0) {
        hx = 0;
        hy += 38;
      }
      hint.position.set(hx, hy);
      this.titleHintsRoot.addChild(hint);
      hx += hint.width + 18;
    }
  }

  // 按玩法口径格式化战绩进度：生存不展示伪波次，悬赏以契约份数表示，牌组按层数，独立赌局按完成手数，其余按波次。
  private formatProgress(wave: number): string {
    const mode = this.config.rules.mode;
    if (mode === 'survival') return '';
    if (mode === 'bounty') return `第 ${wave} 份契约`;
    if (mode === 'deck') return `第 ${wave} 层`;
    if (mode === 'gamble' && isRuleGroupActive(this.config.rules, 'gamble')) return `完成 ${wave} 手`;
    return `第 ${wave} 波`;
  }

  // 初始化时仅显示标题页，隐藏其余界面。
  private resetVisibility(): void {
    this.hudRoot.visible = false;
    this.titleRoot.visible = true;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
    this.gambleRoot.visible = false;
    this.slotRoot.visible = false;
    this.slotSignature = '';
    this.deckRoot.visible = false;
    this.inventoryRoot.visible = false;
    this.pauseRoot.visible = false;
    this.endRoot.visible = false;
    this.codexRoot.visible = false;
    this.introRoot.visible = false;
  }

  // 生成顶部目标面板的初始标题，首次更新 HUD 前占位使用。
  private objectiveTitleSeed(): string {
    const rules = this.config.rules;
    if (rules.mode === 'defense') return '守护核心';
    if (rules.mode === 'survival') return `限时生存 ${formatTime(rules.survivalSeconds)}`;
    if (rules.mode === 'bounty') return `悬赏契约 1 / ${rules.bountyContracts}`;
    if (rules.mode === 'bossrush') return `首领连战 1 / ${this.config.waves.length}`;
    if (rules.mode === 'escort') return '护送灵火';
    if (rules.mode === 'capture') return `占领据点 0 / ${rules.captureZones}`;
    if (rules.mode === 'gate') return `命运之门 1 / ${this.config.waves.length}`;
    if (rules.mode === 'challenge') return `限时挑战 ${formatTime(rules.challengeSeconds)}`;
    if (rules.mode === 'endless') return '无尽模式 · 第 1 波';
    if (rules.mode === 'deck') return `尖塔牌组 · 第 1 / ${Math.max(1, rules.deck.floors)} 层`;
    return `第 1 / ${this.config.waves.length} 波`;
  }

  // 生成顶部目标面板的初始副标题。
  private objectiveSubSeed(): string {
    const rules = this.config.rules;
    if (rules.mode === 'defense') return `核心 ${rules.coreHp} / ${rules.coreHp} · 第 1 / ${this.config.waves.length} 波`;
    if (rules.mode === 'survival') return `已坚持 00:00 · 场上敌人 0`;
    if (rules.mode === 'bounty') return `倒计时 ${formatTime(rules.bountySeconds)} · 目标 ${rules.bountyTargets}`;
    if (rules.mode === 'bossrush') {
      // 与战斗内连战击杀回血口径一致：基础回血 + 连战规则组生效且开启祝福时的额外回血。
      const groupActive = isRuleGroupActive(rules, 'bossRush');
      const extra = groupActive && rules.bossRush.blessingEnabled ? Math.max(0, rules.bossRush.blessingHealOnKillPct) : 0;
      return `连胜 0 · 击杀回血 ${Math.round(Math.max(0, rules.bossRushHealPct + extra) * 100)}%`;
    }
    if (rules.mode === 'escort') return `灵火 ${Math.round(rules.escortFlameHp)} / ${Math.round(rules.escortFlameHp)} · 路程 0%`;
    if (rules.mode === 'capture') return `剩余 ${formatTime(rules.captureTimeLimit)} · 占领进度 0%`;
    if (rules.mode === 'challenge') {
      const modIds = rules.challengeModifierIds;
      const mods = formatModifierList(modIds);
      // 词缀超过两条时只显示条数，避免 330px 副标题截断末尾词缀，与 buildObjective 的展示规则保持一致。
      const modLine = mods ? (modIds.length > 2 ? ` · 词缀 ${modIds.length} 条` : ` · 词缀 ${mods}`) : '';
      return `第 1 / ${this.config.waves.length} 波 · 残余 0${modLine}`;
    }
    if (rules.mode === 'endless') return `残余 0 · ${this.config.waves[0]?.theme ?? ''}`;
    if (rules.mode === 'gate') return `${this.config.waves[0]?.theme ?? ''} · 残余 0`;
    if (rules.mode === 'deck') return '生命 100 / 100 · 金币 0 · 牌组 10 张';
    return `${this.config.waves[0]?.theme ?? ''} · 残余 0`;
  }

  // 按玩法生成底部操作提示：塔防、赌局、牌组、搜打撤与自动普攻玩法各自展示专属操作，其余沿用战斗操作提示。
  private hudHintTextByMode(prefs?: ControlPrefs): string {
    const rules = this.config.rules;
    const q = prefs ? keyLabel(prefs.keyBindings.q) : 'Q';
    const e = prefs ? keyLabel(prefs.keyBindings.e) : 'E';
    const dash = prefs ? keyLabel(prefs.keyBindings.dash) : '空格';
    const inventory = prefs ? keyLabel(prefs.keyBindings.inventory) : 'B';
    const pause = prefs ? keyLabel(prefs.keyBindings.pause) : 'Esc';
    if (this.isTowerDefenseMode()) {
      return '点空位建塔  ·  数字 1-6 切塔种  ·  U 升级  ·  X 出售  ·  T 索敌  ·  N 提前开波  ·  Esc 取消';
    }
    if (this.isStandaloneGamble()) {
      return '← → 选注  ·  Enter 发牌 / 确认  ·  A 要牌（21 点锁定）  ·  D 停牌  ·  F 翻倍  ·  S 收手  ·  Esc 离场';
    }
    if (rules.mode === 'deck' && isRuleGroupActive(rules, 'deck')) {
      return '点击 / 1-9 出牌  ·  A D 切目标  ·  空格 结束回合  ·  1-3 选牌  ·  S 跳过  ·  R 营地休息';
    }
    if (rules.mode === 'bounty' && isRuleGroupActive(rules, 'extraction')) {
      return `WASD 移动  ·  左键 普攻  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避  ·  F 搜刮  ·  G 安全箱  ·  ${inventory} 背包`;
    }
    if (rules.mode === 'survival') {
      return `自动射击  ·  WASD 走位  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避  ·  吃补给 / 躲弹幕  ·  ${pause} 暂停`;
    }
    if (rules.mode === 'standard' && isRuleGroupActive(rules, 'killRush')) {
      return `WASD 走位自动挥砍  ·  按住左键可手动瞄准  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避  ·  保持连杀层数`;
    }
    if (rules.mode === 'escort') {
      return `贴近灵火推车并自动射击  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避  ·  清掉近身敌人`;
    }
    if (rules.mode === 'capture') {
      return `站进阵眼自动射击  ·  清空圈内敌人读条占领  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避`;
    }
    if (rules.mode === 'bossrush') {
      return `WASD 走位  ·  左键 普攻  ·  ${q} / ${e} 技能  ·  ${dash} 闪避首领招式  ·  击杀首领后三选一祝福`;
    }
    if (rules.mode === 'gate') {
      return `WASD 走位  ·  左键 普攻  ·  ${q} / ${e} 技能  ·  ${dash} 闪避  ·  清波后三选一命运之门`;
    }
    if (rules.mode === 'challenge') {
      return `限时清波  ·  左键 普攻  ·  ${q} / ${e} 技能  ·  ${dash} 闪避  ·  保持连击少受伤冲击 S 级`;
    }
    if (rules.mode === 'endless') {
      return `WASD 走位  ·  左键 普攻  ·  ${q} / ${e} 技能  ·  ${dash} 闪避  ·  轮回宝箱选择继续或撤离`;
    }
    return `WASD 移动  ·  鼠标瞄准  ·  左键 普攻  ·  ${q} 裂空斩  ·  ${e} 焚天斩  ·  ${dash} 闪避  ·  ${inventory} 背包  ·  ${pause} 暂停`;
  }

  // 是否塔防建造模式：守护核心玩法且启用自由建塔规则组与四条可建塔路径之一。
  private isTowerDefenseMode(): boolean {
    const rules = this.config.rules;
    if (rules.mode !== 'defense' || !isRuleGroupActive(rules, 'tower')) return false;
    return isTowerBuildPath(rules.tower.path);
  }

  // 构建塔防指挥面板：塔形徽记、核心生命条、防御塔数量与建塔快捷键提示，平时隐藏由 updateHud 按模式显隐。
  private buildTowerHudPanel(hud: Container): void {
    const panel = this.towerPanel;
    panel.position.set(24, 16);
    panel.visible = false;
    const bg = new Graphics();
    drawChamferPanel(bg, 388, 114, {
      cut: 14,
      fill: 0x08161a,
      fillAlpha: 0.94,
      line: COLORS.teal,
      lineAlpha: 0.55,
      accent: COLORS.gold,
      accentAlpha: 0.85,
    });
    bg.circle(48, 47, 30).fill({ color: 0x071216, alpha: 0.96 });
    bg.circle(48, 47, 30).stroke({ width: 2, color: COLORS.teal, alpha: 0.85 });
    bg.circle(48, 47, 25).stroke({ width: 1, color: COLORS.gold, alpha: 0.28 });
    panel.addChild(bg);
    const emblem = makeText('塔', { size: 26, font: 'display', weight: 'bold', color: COLORS.teal, anchor: 0.5, shadow: true });
    emblem.position.set(48, 47);
    const title = makeText('塔防指挥所', { size: 19, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true });
    title.position.set(92, 7);
    const role = makeText('自由建塔 · 路径防守', { size: 11.5, color: COLORS.muted });
    role.position.set(240, 13);
    panel.addChild(emblem, title, role);
    const coreBg = new Graphics();
    coreBg.roundRect(92, 34, 280, 14, 4).fill({ color: 0x05070f, alpha: 0.92 });
    coreBg.roundRect(92, 34, 280, 14, 4).stroke({ width: 1, color: COLORS.teal, alpha: 0.42 });
    panel.addChild(coreBg);
    this.tdCoreFill = new Graphics();
    this.tdCoreFill.roundRect(0, 0, 276, 10, 3).fill(COLORS.teal);
    this.tdCoreFill.position.set(94, 36);
    panel.addChild(this.tdCoreFill);
    this.tdCoreText = makeText('核心 0 / 0', { size: 11.5, weight: 'bold', color: COLORS.white, anchor: 0.5, stroke: 0x061012, strokeWidth: 3 });
    this.tdCoreText.position.set(232, 41);
    this.tdTowerText = makeText('防御塔 0 / 0', { size: 12, color: COLORS.bone });
    this.tdTowerText.position.set(92, 52);
    // 只读装备摘要行：展示当前装备件数、战力以及换算后的塔伤与核心生命加成。
    this.tdEquipText = makeText('', { size: 10.5, color: COLORS.gold });
    this.tdEquipText.position.set(32, 70);
    this.tdHintText = makeText('先占住第一个弯道，再逐步升级主力塔；N 可提前开波拿奖励', { size: 10.5, color: COLORS.muted });
    this.tdHintText.position.set(32, 90);
    setText(this.tdHintText, '先占住第一个弯道，再逐步升级主力塔；N 可提前开波拿奖励', 358);
    panel.addChild(this.tdCoreText, this.tdTowerText, this.tdEquipText, this.tdHintText);
    hud.addChild(panel);
  }

  // 构建塔防布防阶段的开始按钮：位于顶部目标面板下方，点击或按 Enter 后开始第 1 波出怪。
  private buildTowerStartButton(hud: Container): void {
    this.towerStartBtn = makeButton({
      label: '开始第 1 波',
      width: 232,
      height: 46,
      fontSize: 18,
      primary: true,
      subLabel: 'Enter',
      onClick: () => this.actions.onStartTowerWave(),
    });
    this.towerStartBtn.view.position.set(604, 94);
    this.towerStartBtn.view.visible = false;
    hud.addChild(this.towerStartBtn.view);
  }

  // 构建顶部状态栏、技能栏、提示、播报与掉落消息列表。
  private buildHud(): void {
    const hud = this.hudRoot;
    const chrome = new Graphics();
    chrome.rect(0, 0, W, 110).fill({ color: 0x05070f, alpha: 0.66 });
    chrome.rect(0, H - 68, W, 68).fill({ color: 0x05070f, alpha: 0.68 });
    hud.addChild(chrome);

    this.hurtOverlay = new Graphics();
    this.hurtOverlay.rect(0, 0, W, H).fill({ color: 0xff3a2a, alpha: 0.55 });
    this.hurtOverlay.blendMode = 'add';
    this.hurtOverlay.alpha = 0;
    hud.addChild(this.hurtOverlay);

    // 左上角角色面板（塔防模式隐藏，改由下方塔防指挥面板接管同一位置）
    const playerPanel = new Container();
    this.playerPanel = playerPanel;
    playerPanel.position.set(24, 16);
    const pp = new Graphics();
    drawChamferPanel(pp, 388, 94, {
      cut: 14,
      fill: 0x0a101e,
      fillAlpha: 0.92,
      line: COLORS.gold,
      lineAlpha: 0.38,
      accent: COLORS.ember,
      accentAlpha: 0.8,
    });
    pp.circle(48, 47, 30).fill({ color: 0x080c16, alpha: 0.96 });
    pp.circle(48, 47, 30).stroke({ width: 2, color: COLORS.gold, alpha: 0.85 });
    pp.circle(48, 47, 25).stroke({ width: 1, color: COLORS.gold, alpha: 0.28 });
    pp.circle(48, 47, 33).stroke({ width: 1, color: COLORS.ember, alpha: 0.35 });
    playerPanel.addChild(pp);

    const levelTag = makeText('LV', { size: 10, font: 'num', color: COLORS.goldDim, anchor: 0.5, letterSpacing: 1 });
    levelTag.position.set(48, 31);
    playerPanel.addChild(levelTag);
    this.levelText = makeText('1', { size: 27, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, shadow: true });
    this.levelText.position.set(48, 51);
    playerPanel.addChild(this.levelText);

    const nameText = makeText('', { size: 21, font: 'display', color: COLORS.bone, weight: 'bold', shadow: true });
    setText(nameText, this.config.meta.heroName, 210);
    nameText.position.set(92, 9);
    playerPanel.addChild(nameText);
    const roleText = makeText(this.config.meta.heroRole, { size: 12, color: COLORS.muted });
    roleText.position.set(Math.min(368, 100 + nameText.width), 16);
    playerPanel.addChild(roleText);

    const hpBg = new Graphics();
    hpBg.roundRect(92, 38, 280, 16, 5).fill({ color: 0x05070f, alpha: 0.92 });
    hpBg.roundRect(92, 38, 280, 16, 5).stroke({ width: 1, color: COLORS.gold, alpha: 0.32 });
    hpBg.roundRect(92, 62, 280, 6, 3).fill({ color: 0x05070f, alpha: 0.92 });
    hpBg.roundRect(92, 62, 280, 6, 3).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
    playerPanel.addChild(hpBg);

    this.hpFill = new Graphics();
    this.hpFill.roundRect(0, 0, 276, 12, 3).fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0, y: 1 },
        colorStops: [
          { offset: 0, color: 0xffb347 },
          { offset: 0.55, color: 0xff6a3d },
          { offset: 1, color: 0xd8453a },
        ],
        textureSpace: 'local',
      }),
    );
    this.hpFill.position.set(94, 40);
    playerPanel.addChild(this.hpFill);
    this.hpText = makeText('230 / 230', { size: 12, weight: 'bold', color: COLORS.white, anchor: 0.5, stroke: 0x1a0806, strokeWidth: 3 });
    this.hpText.position.set(232, 46);
    playerPanel.addChild(this.hpText);

    this.xpFill = new Graphics();
    this.xpFill.roundRect(0, 0, 278, 4, 2).fill(COLORS.gold);
    this.xpFill.position.set(93, 63);
    playerPanel.addChild(this.xpFill);
    this.xpText = makeText('经验 0 / 28', { size: 12, color: COLORS.muted });
    this.xpText.position.set(92, 73);
    playerPanel.addChild(this.xpText);
    this.powerText = makeText('战力 0', { size: 12, color: COLORS.gold, anchor: [1, 0] });
    this.powerText.position.set(372, 72);
    playerPanel.addChild(this.powerText);
    hud.addChild(playerPanel);
    this.buildTowerHudPanel(hud);
    this.buildTowerStartButton(hud);
    // 玩法专属状态条：放在主角面板下方，用于展示连杀层数、携行估值、灵火生命或祝福层数。
    const meter = this.modeMeterPanel;
    meter.position.set(24, 118);
    meter.visible = false;
    const mbg = new Graphics();
    this.modeMeterBg = mbg;
    this.redrawModeMeterBg(false);
    meter.addChild(mbg);
    this.modeMeterLabel = makeText('状态', { size: 11.5, color: COLORS.gold, weight: 'bold' });
    this.modeMeterLabel.position.set(18, 5);
    this.modeMeterValue = makeText('', { size: 11.5, color: COLORS.bone, weight: 'bold', anchor: [1, 0] });
    this.modeMeterValue.position.set(370, 5);
    meter.addChild(this.modeMeterLabel, this.modeMeterValue);
    this.modeMeterFill = new Graphics();
    this.modeMeterFill.roundRect(0, 0, 346, 3, 1.5).fill(COLORS.goldBright);
    this.modeMeterFill.position.set(21, 29);
    meter.addChild(this.modeMeterFill);
    // 第二行状态条（千军割草无双槽）：默认隐藏，出现时面板同步增高。
    this.modeMeterExtraLabel = makeText('无双槽', { size: 11.5, color: COLORS.emberBright, weight: 'bold' });
    this.modeMeterExtraLabel.position.set(18, 31);
    this.modeMeterExtraLabel.visible = false;
    this.modeMeterExtraValue = makeText('', { size: 11.5, color: COLORS.bone, weight: 'bold', anchor: [1, 0] });
    this.modeMeterExtraValue.position.set(370, 31);
    this.modeMeterExtraValue.visible = false;
    meter.addChild(this.modeMeterExtraLabel, this.modeMeterExtraValue);
    this.modeMeterExtraFill = new Graphics();
    this.modeMeterExtraFill.roundRect(0, 0, 346, 3, 1.5).fill(COLORS.emberBright);
    this.modeMeterExtraFill.position.set(21, 53);
    this.modeMeterExtraFill.visible = false;
    meter.addChild(this.modeMeterExtraFill);
    hud.addChild(meter);

    this.buffStrip.position.set(36, 126);
    this.buffStrip.eventMode = 'static';
    this.buffStrip.cursor = 'help';
    this.buffTip = makeText('', {
      size: 12,
      color: COLORS.bone,
      lineHeight: 18,
      wrap: 380,
      stroke: 0x05070f,
      strokeWidth: 4,
    });
    this.buffTip.visible = false;
    this.buffStrip.addChild(this.buffSeals, this.buffTip);
    this.buffStrip.on('pointerover', () => this.showBuffTip());
    this.buffStrip.on('pointertap', (event) => {
      event.stopPropagation();
      this.showBuffTip();
    });
    this.buffStrip.on('pointerout', () => {
      this.buffTip.visible = false;
    });
    hud.addChild(this.buffStrip);

    // 顶部中央目标面板：玩法徽记、目标标题、副标题与分段进度条（加宽以容纳挑战词缀与无尽轮次等信息）
    this.wavePanel.position.set(510, 14);
    const mode = getGameplayMode(this.config.rules.mode);
    const wp = new Graphics();
    drawChamferPanel(wp, 420, 74, {
      cut: 12,
      fill: 0x0a101e,
      fillAlpha: 0.92,
      line: COLORS.gold,
      lineAlpha: 0.36,
      accent: COLORS.teal,
      accentAlpha: 0.58,
    });
    wp.roundRect(16, 15, 44, 44, 12).fill({ color: 0x0c1526, alpha: 0.96 });
    wp.roundRect(16, 15, 44, 44, 12).stroke({ width: 1.4, color: COLORS.gold, alpha: 0.55 });
    wp.roundRect(21, 20, 34, 34, 9).stroke({ width: 1, color: COLORS.teal, alpha: 0.32 });
    wp.roundRect(66, 56, 336, 6, 3).fill({ color: 0x05070f, alpha: 0.95 });
    wp.roundRect(66, 56, 336, 6, 3).stroke({ width: 1, color: COLORS.gold, alpha: 0.24 });
    this.wavePanel.addChild(wp);
    this.waveFill = new Graphics();
    this.waveFillColor = COLORS.gold;
    this.waveFill.roundRect(0, 0, 330, 3, 1.5).fill(COLORS.gold);
    this.waveFill.position.set(69, 57.5);
    this.wavePanel.addChild(this.waveFill);
    // 顶部徽记使用各玩法主题色，快速区分波次远征、生存、占点、赌坊与牌组等玩法。
    const modeAccent = /^#[0-9a-fA-F]{6}$/.test(mode.accent) ? Number.parseInt(mode.accent.slice(1), 16) : COLORS.goldBright;
    this.waveBadgeGlyph = makeText(mode.glyph, { size: 22, font: 'display', color: modeAccent, weight: 'bold', anchor: 0.5, shadow: true });
    this.waveBadgeGlyph.position.set(38, 36);
    this.waveTitle = makeText(this.objectiveTitleSeed(), { size: 18, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, shadow: true });
    this.waveTitle.position.set(234, 12);
    this.waveSub = makeText(this.objectiveSubSeed(), { size: 11.5, color: COLORS.muted, anchor: 0.5 });
    this.waveSub.position.set(234, 36);
    this.wavePanel.addChild(this.waveBadgeGlyph, this.waveTitle, this.waveSub);
    hud.addChild(this.wavePanel);

    // 首领血条面板
    this.bossPanel.position.set(446, 14);
    this.bossPanel.visible = false;
    const bp = new Graphics();
    drawChamferPanel(bp, 548, 80, {
      cut: 12,
      fill: 0x0a0c18,
      fillAlpha: 0.94,
      line: COLORS.gold,
      lineAlpha: 0.42,
      accent: COLORS.crimson,
      accentAlpha: 0.85,
    });
    bp.roundRect(20, 48, 508, 18, 5).fill({ color: 0x05070f, alpha: 0.95 });
    bp.roundRect(20, 48, 508, 18, 5).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.48 });
    for (const ratio of [0.25, 0.5, 0.75]) {
      bp.moveTo(22 + 504 * ratio, 49).lineTo(22 + 504 * ratio, 65).stroke({ width: 1.5, color: 0x05070f, alpha: 0.7 });
    }
    this.bossPanel.addChild(bp);
    this.bossFill = new Graphics();
    this.bossFill.position.set(22, 50);
    this.bossPanel.addChild(this.bossFill);
    this.bossTitle = makeText('深渊守卫 · 阶段 I', { size: 12, color: COLORS.gold, anchor: 0.5, letterSpacing: 4 });
    this.bossTitle.position.set(274, 12);
    this.bossName = makeText('熔核巨像 · 卡戎', { size: 21, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5, shadow: true });
    this.bossName.position.set(274, 29);
    this.bossHpText = makeText('0 / 0', { size: 12, weight: 'bold', color: COLORS.white, anchor: 0.5, stroke: 0x0a0508, strokeWidth: 3 });
    this.bossHpText.position.set(274, 57);
    this.bossObjectiveText = makeText('', { size: 11, color: COLORS.muted, anchor: [1, 0] });
    this.bossObjectiveText.position.set(530, 12);
    this.bossObjectiveText.visible = false;
    this.bossPanel.addChild(this.bossTitle, this.bossName, this.bossHpText, this.bossObjectiveText);
    hud.addChild(this.bossPanel);

    // 右上角资源与功能按钮
    const resPanel = new Container();
    resPanel.position.set(1000, 20);
    const rp = new Graphics();
    drawChamferPanel(rp, 416, 54, {
      cut: 10,
      fill: 0x0a101e,
      fillAlpha: 0.9,
      line: COLORS.gold,
      lineAlpha: 0.34,
    });
    rp.poly([24, 20, 31, 27, 24, 34, 17, 27]).fill(COLORS.gold);
    rp.poly([24, 23, 28, 27, 24, 31, 20, 27]).fill(0xfff1cf);
    rp.moveTo(101, 21).lineTo(113, 33).stroke({ width: 2.2, color: 0xff8d7f, alpha: 0.85, cap: 'round' });
    rp.moveTo(113, 21).lineTo(101, 33).stroke({ width: 2.2, color: 0xff8d7f, alpha: 0.85, cap: 'round' });
    rp.moveTo(178, 12).lineTo(178, 42).stroke({ width: 1, color: COLORS.line, alpha: 0.7 });
    resPanel.addChild(rp);
    this.goldText = makeText('0', { size: 15, font: 'num', color: COLORS.goldBright, anchor: [0, 0.5], weight: 'bold' });
    this.goldText.position.set(40, 27);
    this.killText = makeText('0', { size: 15, font: 'num', color: COLORS.bone, anchor: [0, 0.5], weight: 'bold' });
    this.killText.position.set(122, 27);
    resPanel.addChild(this.goldText, this.killText);

    this.hudBagBtn = makeMiniButton('背包 B', 86, 32, () => this.actions.onOpenInventory(), { fontSize: 12 });
    this.hudBagBtn.view.position.set(226, 27);
    // 背包按钮右上角的待升级角标：有可提升装备时亮起，不阻挡按钮点击。
    const badge = new Container();
    badge.eventMode = 'none';
    badge.visible = false;
    const badgeBg = new Graphics();
    badgeBg.circle(0, 0, 9.5).fill({ color: 0xc0392b, alpha: 0.98 });
    badgeBg.circle(0, 0, 9.5).stroke({ width: 1.6, color: COLORS.goldBright, alpha: 0.95 });
    const badgeText = makeText('1', { size: 11, font: 'num', weight: 'bold', color: COLORS.white, anchor: 0.5 });
    badge.addChild(badgeBg, badgeText);
    badge.position.set(38, -12);
    this.hudBagBtn.view.addChild(badge);
    this.pendingBadge = badge;
    this.pendingBadgeText = badgeText;
    this.soundBtn = makeMiniButton('音效 开', 70, 32, () => this.actions.onToggleMute(), { fontSize: 12 });
    this.soundBtn.view.position.set(306, 27);
    const pauseBtn = makeMiniButton('暂停', 62, 32, () => this.actions.onPause(), { fontSize: 12 });
    pauseBtn.view.position.set(377, 27);
    resPanel.addChild(this.hudBagBtn.view, this.soundBtn.view, pauseBtn.view);
    hud.addChild(resPanel);

    // 底部技能栏（塔防模式隐藏）
    const skillBar = new Container();
    this.skillBar = skillBar;
    skillBar.position.set(720, 754);
    const slotDefs = [
      { glyph: '斩', color: COLORS.emberBright, key: autoCombatMode(this.config.rules) ? '自动' : '左键', cd: false },
      { glyph: '旋', color: COLORS.goldBright, key: 'Q', cd: true },
      { glyph: '焰', color: COLORS.ember, key: 'E', cd: true },
      { glyph: '闪', color: COLORS.ice, key: '空格', cd: true },
    ];
    const slotXs = [-117, -39, 39, 117];
    slotDefs.forEach((def, index) => {
      const slot = new Container();
      slot.position.set(slotXs[index], 0);
      const frame = new Graphics();
      frame.roundRect(-32, -32, 64, 64, 9).fill({ color: 0x0b1120, alpha: 0.95 });
      frame.roundRect(-32, -32, 64, 64, 9).stroke({ width: 1.6, color: COLORS.gold, alpha: 0.42 });
      frame.roundRect(-27, -27, 54, 54, 6).stroke({ width: 1, color: COLORS.line, alpha: 0.7 });
      frame.roundRect(6, 12, 25, 17, 4).fill({ color: 0x05070f, alpha: 0.86 });
      frame.roundRect(6, 12, 25, 17, 4).stroke({ width: 1, color: COLORS.gold, alpha: 0.28 });
      slot.addChild(frame);
      const glyph = makeText(def.glyph, { size: 27, font: 'display', color: def.color, weight: 'bold', anchor: 0.5, shadow: true });
      glyph.position.set(-4, -5);
      slot.addChild(glyph);
      const keyText = makeText(def.key, { size: 10, color: COLORS.bone, anchor: 0.5 });
      keyText.position.set(18.5, 20.5);
      slot.addChild(keyText);
      this.skillKeyTexts.push(keyText);
      let overlay: Graphics;
      let cdText: Text;
      if (def.cd) {
        overlay = new Graphics();
        overlay.roundRect(0, 0, 60, 60, 7).fill({ color: 0x05070f, alpha: 0.7 });
        overlay.position.set(-30, -30);
        slot.addChild(overlay);
        cdText = makeText('', { size: 18, font: 'num', weight: 'bold', color: COLORS.white, anchor: 0.5, stroke: 0x05070f, strokeWidth: 3 });
        cdText.position.set(-4, -4);
        slot.addChild(cdText);
      } else {
        overlay = new Graphics();
        overlay.visible = false;
        slot.addChild(overlay);
        cdText = makeText('', { size: 1, color: COLORS.white, anchor: 0.5 });
        cdText.visible = false;
        slot.addChild(cdText);
      }
      skillBar.addChild(slot);
      this.skillSlots.push({ root: slot, glyph, overlay, cdText });
    });
    hud.addChild(skillBar);

    this.hudHintText = makeText(this.hudHintTextByMode(), {
      size: 12,
      color: COLORS.muted,
      anchor: [0, 0.5],
    });
    this.hudHintText.position.set(28, 790);
    hud.addChild(this.hudHintText);
    // 首分钟引导提示：显示在底部操作提示上方，获得提示期间常亮，其余时间隐藏。
    this.coachText = makeText('', { size: 13, color: COLORS.goldBright, weight: 'bold', anchor: [0, 0.5], stroke: 0x0b0704, strokeWidth: 3 });
    this.coachText.position.set(28, 764);
    this.coachText.visible = false;
    hud.addChild(this.coachText);
    this.seedText = makeText('种子 1', { size: 12, color: COLORS.muted, anchor: 0.5 });
    this.seedText.position.set(760, 790);
    this.seedText.eventMode = 'static';
    this.seedText.cursor = 'pointer';
    this.seedText.on('pointerdown', (event) => event.stopPropagation());
    this.seedText.on('pointertap', (event) => {
      event.stopPropagation();
      this.actions.onCopySeed();
    });
    hud.addChild(this.seedText);
    this.timerText = makeText('用时 00:00', { size: 12, color: COLORS.muted, anchor: [1, 0.5] });
    this.timerText.position.set(1414, 790);
    hud.addChild(this.timerText);

    this.feedLayer.position.set(0, 96);
    hud.addChild(this.feedLayer);

    // 右下角边缘掉落提示：位于播报层之下，抬高到底部操控按钮上方，不使用中央公告位置。
    this.lootNoticeRoot.position.set(1040, 620);
    this.lootNoticeRoot.visible = false;
    this.lootNoticeBg = new Graphics();
    this.lootNoticeTitle = makeText('', { size: 13.5, weight: 'bold', color: COLORS.goldBright, stroke: 0x05070f, strokeWidth: 3 });
    this.lootNoticeTitle.position.set(24, 9);
    this.lootNoticeSub = makeText('', { size: 11, color: COLORS.muted });
    this.lootNoticeSub.position.set(24, 31);
    this.lootNoticeRoot.addChild(this.lootNoticeBg, this.lootNoticeTitle, this.lootNoticeSub);
    hud.addChild(this.lootNoticeRoot);

    // 中央播报横幅
    this.announceRoot.position.set(720, 196);
    this.announceRoot.visible = false;
    this.announceLines = new Graphics();
    this.announceRoot.addChild(this.announceLines);
    this.announceTitle = makeText('', { size: 46, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 6, stroke: 0x080b14, strokeWidth: 7, shadow: true });
    this.announceTitle.position.set(0, 0);
    this.announceSub = makeText('', { size: 16, color: COLORS.muted, anchor: 0.5, letterSpacing: 2, stroke: 0x080b14, strokeWidth: 4 });
    this.announceSub.position.set(0, 44);
    this.announceRoot.addChild(this.announceTitle, this.announceSub);
    hud.addChild(this.announceRoot);
  }

  // 构建标题页：背景暗幕、主标题、玩法概览、开始按钮与旋转裂隙徽记。
  private buildTitle(): void {
    const root = this.titleRoot;
    // 按模板构建独立标题场景（专属背景、徽记与排版），不同模板拥有各自的标题页界面。
    const secondaryButtons = (this.editorEnabled ? 1 : 0) + (this.editorEnabled || this.workspace ? 1 : 0);
    const scene = buildTitleScene({
      config: this.config,
      width: W,
      height: H,
      editorEnabled: this.editorEnabled,
      workspace: this.workspace,
      buttons: 1 + secondaryButtons,
      reducedMotion: this.reducedMotion,
    });
    this.titleScene = scene;
    const layout = scene.layout;
    root.addChild(scene.backdrop, scene.emblem);

    // 强调线、眉题与玩法标签按模板排版定位（右侧布局的装饰线向右延展）。
    const accentLine = new Graphics();
    accentLine.moveTo(layout.accentLine.x, layout.accentLine.y).lineTo(layout.accentLine.x + 56, layout.accentLine.y).stroke({ width: 2, color: COLORS.ember, alpha: 0.85 });
    accentLine.poly([layout.accentLine.x + 68, layout.accentLine.y, layout.accentLine.x + 73, layout.accentLine.y - 5, layout.accentLine.x + 78, layout.accentLine.y, layout.accentLine.x + 73, layout.accentLine.y + 5]).fill(COLORS.gold);
    root.addChild(accentLine);
    const overline = makeText(this.config.meta.overline, { size: 14, color: COLORS.gold, letterSpacing: 4, anchor: [layout.overline.anchor, 0], stroke: 0x05070f, strokeWidth: 3, shadow: true });
    overline.position.set(layout.overline.x, layout.overline.y);
    root.addChild(overline);

    // 玩法标签：在标题页直接标明当前玩法类型
    const mode = getGameplayMode(this.config.rules.mode);
    const modePill = new Graphics();
    modePill.roundRect(0, 0, 158, 32, 16).fill({ color: 0x0a101e, alpha: 0.9 });
    modePill.roundRect(0, 0, 158, 32, 16).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.45 });
    modePill.position.set(layout.modePill.x, layout.modePill.y);
    root.addChild(modePill);
    const modeSeal = makeGlyphSeal(mode.glyph, COLORS.goldBright, 22);
    modeSeal.position.set(layout.modePill.x + 17, layout.modePill.y + 16);
    root.addChild(modeSeal);
    const modePillText = makeText(`玩法 · ${mode.name}`, { size: 12, color: COLORS.goldBright, anchor: [0, 0.5] });
    modePillText.position.set(layout.modePill.x + 34, layout.modePill.y + 16);
    root.addChild(modePillText);

    const dailyBtn = makeMiniButton('每日挑战', 92, 28, () => this.actions.onStartDaily(), { fontSize: 12 });
    dailyBtn.view.position.set(layout.dailyRow.x, layout.dailyRow.y);
    const seedBtn = makeMiniButton('种子开局', 92, 28, () => this.actions.onStartSeed(), { fontSize: 12 });
    seedBtn.view.position.set(layout.dailyRow.x + 100, layout.dailyRow.y);
    const codexBtn = makeMiniButton('图鉴成就', 92, 28, () => this.actions.onOpenCodex(), { fontSize: 12 });
    codexBtn.view.position.set(layout.dailyRow.x + 200, layout.dailyRow.y);
    root.addChild(dailyBtn.view, seedBtn.view, codexBtn.view);
    this.titleDailyText = makeText('今日词缀：—', {
      size: layout.align === 'left' ? 11 : 10.5,
      color: COLORS.goldDim,
      wrap: layout.align === 'left' ? 256 : 296,
      lineHeight: layout.align === 'left' ? 16 : 14,
      stroke: 0x05070f,
      strokeWidth: 2.5,
    });
    this.titleDailyText.position.set(layout.dailyText.x, layout.dailyText.y);
    root.addChild(this.titleDailyText);

    const titleText = this.config.meta.title;
    const titleChars = Math.max(1, Array.from(titleText).length);
    const baseTitleSize = titleChars <= 4 ? 118 : Math.max(40, Math.min(96, Math.floor(600 / titleChars)));
    const titleSize = Math.max(32, Math.round(baseTitleSize * layout.title.sizeMul));
    const titleSpacing = titleChars <= 4 ? 8 : titleChars <= 6 ? 3 : 1;
    const titleStyle = new TextStyle({
      fontFamily: FONT.display,
      fontSize: titleSize,
      fontWeight: 'bold',
      letterSpacing: titleSpacing,
      padding: 8,
      fill: new FillGradient({
        type: 'linear',
        start: { x: 0, y: 0 },
        end: { x: 0.15, y: 1 },
        colorStops: [
          { offset: 0, color: 0xfff4d8 },
          { offset: 0.42, color: COLORS.gold },
          { offset: 0.78, color: mixColor(COLORS.gold, COLORS.ember, 0.45) },
          { offset: 1, color: mixColor(COLORS.goldDim, 0x000000, 0.25) },
        ],
        textureSpace: 'local',
      }),
      stroke: { color: '#100a05', width: titleChars <= 6 ? 8 : 5, join: 'round' },
      dropShadow: { color: 0x000000, alpha: 0.8, blur: 12, distance: 6, angle: Math.PI / 2 },
    });
    const title = new Text({ text: titleText, style: titleStyle });
    title.anchor.set(layout.title.anchor, 0);
    title.position.set(layout.title.x, layout.title.y + Math.max(0, (118 - titleSize) * 0.3));
    root.addChild(title);

    const subtitleText = this.config.meta.subtitle;
    const subtitleChars = Array.from(subtitleText).length;
    const subtitleSize = subtitleChars > 32 ? 15 : subtitleChars > 22 ? 18 : 21;
    const subtitleAlign = layout.align === 'right' ? 'right' : layout.align === 'center' ? 'center' : 'left';
    const subtitle = makeText(subtitleText, {
      size: subtitleSize,
      font: 'serif',
      color: 0xd9d2c3,
      letterSpacing: 2,
      shadow: true,
      wrap: layout.subtitle.wrap,
      lineHeight: subtitleSize + 8,
      align: subtitleAlign,
      anchor: [layout.subtitle.anchor, 0],
    });
    subtitle.position.set(layout.subtitle.x, layout.subtitle.y);
    root.addChild(subtitle);

    // 副标题最多保留三行，超出时从尾部截断并补省略号，避免压住下方分隔线与特性区。
    const subtitleLineH = subtitleSize + 8;
    const subtitleCharList = Array.from(subtitleText);
    let subtitleRaw = subtitleCharList.join('');
    while (subtitleCharList.length > 1 && subtitle.height > subtitleLineH * 3 + 2) {
      subtitleCharList.pop();
      subtitleRaw = subtitleCharList.join('');
      subtitle.text = `${subtitleRaw}…`;
    }
    // 分隔线与特性区随副标题实际高度下移，保持模板内分隔线到特性区的相对间距。
    const dividerY = Math.max(layout.divider.y, Math.ceil(subtitle.y + subtitle.height) + 8);
    const div = new Graphics();
    div.moveTo(layout.divider.x, dividerY).lineTo(layout.divider.x + layout.divider.width, dividerY).stroke({ width: 1, color: COLORS.gold, alpha: 0.34 });
    div.poly([layout.divider.x, dividerY, layout.divider.x + 5, dividerY - 5, layout.divider.x + 10, dividerY, layout.divider.x + 5, dividerY + 5]).fill(COLORS.gold);
    root.addChild(div);
    const featuresTop = layout.features.y + (dividerY - layout.divider.y);

    const rules = this.config.rules;
    const waveCount = this.config.waves.length;
    const enemyKinds = Object.keys(this.config.enemies).length;
    let features: Array<[string, string, string, number]>;
    if (rules.mode === 'defense') {
      const towerStyle =
        rules.towerKindMode === 'cycle'
          ? '快速/重炮/冰霜'
          : rules.towerKindMode === 'rapid'
            ? '全快速塔'
            : rules.towerKindMode === 'cannon'
              ? '全重炮塔'
              : '全冰霜塔';
      // 塔防建造模式（四条建塔路径）由玩家手动建塔，不再生成自动防御塔，特性卡需与引擎 isTowerMode 口径一致。
      const towerBuildMode = rules.tower.enabled && isTowerBuildPath(rules.tower.path);
      // 攻城规则未开启时防御塔不会受损，标题卡不再宣称可重建；开启时按配置的重建费用比例显示。
      const siegeActive = towerBuildMode && isRuleGroupActive(rules, 'siege');
      const pathLabel = isTowerBuildPath(rules.tower.path) ? TOWER_PATH_LABELS[rules.tower.path] : '折线走廊';
      const towerFeature: [string, string, string, number] = towerBuildMode
        ? ['塔', '自由建塔', `沿${pathLabel}布防 · 初始金币 ${rules.tower.startGold} · 最高 ${Math.round(rules.tower.maxLevel)} 级`, COLORS.goldBright]
        : ['塔', '炮塔协防', rules.towerKindsEnabled ? `${rules.towerCount} 座自动防御塔 · ${towerStyle}` : `${rules.towerCount} 座基础防御塔 · 单发炮击`, COLORS.goldBright];
      features = [
        ['核', '守护核心', `核心 ${rules.coreHp} 生命${rules.coreRegen > 0 ? ` · 每秒回复 ${Math.round(rules.coreRegen * 1000) / 10}%` : ''}`, COLORS.teal],
        towerFeature,
        ['潮', `${waveCount} 波围攻`, `${enemyKinds} 类怪物直扑核心`, COLORS.emberBright],
        ['守', '守住核心', towerBuildMode ? (siegeActive ? `塔被毁可按 ${Math.round(rules.siege.rebuildCostPct * 100)}% 费用重建，漏怪会扣减核心` : '漏怪会扣减核心') : rules.coreRepairEnabled ? '清波与击杀首领可修复核心' : '核心不会自动修复', COLORS.ice],
      ];
    } else if (rules.mode === 'survival') {
      const supplyLine: [string, string, string, number] = rules.survivalSupplyEnabled
        ? [
            '补',
            '空投补给',
            rules.survivalEliteSurgeEnabled
              ? `每 ${rules.survivalSupplyInterval} 秒补给 · 进度 ${Math.round(rules.survivalEliteAtPct * 100)}% 精英潮`
              : `每 ${rules.survivalSupplyInterval} 秒空投 ${rules.survivalSupplyPacks} 个血包`,
            COLORS.green,
          ]
        : rules.survivalEliteSurgeEnabled
          ? ['潮', '中段精英潮', `生存进度 ${Math.round(rules.survivalEliteAtPct * 100)}% 时强敌压境`, COLORS.emberBright]
          : ['静', '纯粹生存', '无补给与精英潮 · 仅靠走位撑满', COLORS.ice];
      features = [
        ['时', '限时生存', `坚持 ${rules.survivalSeconds} 秒倒计时`, COLORS.ice],
        ['潮', '递增敌潮', `每 ${rules.survivalInterval} 秒刷新 ${rules.survivalBatch} 只 · 上限 ${rules.survivalEnemyCap}`, COLORS.violet],
        ['幕', rules.survivalBarrageEnabled ? '双重弹幕' : '常规敌潮', rules.survivalBarrageEnabled ? '环形弹幕与扇形齐射交替来袭' : '不释放边缘弹幕', COLORS.emberBright],
        supplyLine,
      ];
    } else if (rules.mode === 'bounty') {
      const modDesc =
        rules.bountyModifierCount >= 4 && Math.abs(rules.bountyModifierStrength - 1) < 0.001
          ? '迅捷 · 铁壁 · 狂怒 · 重金轮换'
          : `词缀池 ${rules.bountyModifierCount} 种 · 强度 ${Math.round(rules.bountyModifierStrength * 100)}%`;
      features = [
        ['契', `${rules.bountyContracts} 份契约`, `每轮限时 ${rules.bountySeconds} 秒`, COLORS.goldBright],
        ['标', `${rules.bountyTargets} 个悬赏目标`, '击杀全部精英目标即进入下一份', COLORS.emberBright],
        ['词', rules.bountyModifierEnabled ? '契约词缀' : '无契约词缀', rules.bountyModifierEnabled ? modDesc : '悬赏目标保持基础属性', COLORS.violet],
        ['金', rules.bountyLootEnabled ? '悬赏奖励' : '无额外战利品', rules.bountyLootEnabled ? '每份契约掉落金币与高稀有装备' : '契约完成仅回复生命并推进', COLORS.teal],
      ];
    } else if (rules.mode === 'bossrush') {
      // 连战祝福是否生效取决于连战规则组开关，回血同步叠加祝福额外回血，避免规则组覆盖旧字段时标题卡口径失真。
      const brGroupActive = isRuleGroupActive(rules, 'bossRush');
      const brBlessingOn = brGroupActive ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled;
      const brExtraHeal = brGroupActive && rules.bossRush.blessingEnabled ? Math.max(0, rules.bossRush.blessingHealOnKillPct) : 0;
      const brHealPct = Math.round(Math.max(0, rules.bossRushHealPct + brExtraHeal) * 100);
      features = [
        ['王', `${waveCount} 王连战`, `击败首领回复 ${brHealPct}% 生命`, COLORS.emberBright],
        ['祝', brBlessingOn ? '连战祝福' : '无连战祝福', brBlessingOn ? '每位首领必掉随机恩赐祝福' : '击败首领不再赠送额外恩赐', COLORS.violet],
        ['宝', '丰厚战利品', `${this.config.loot.bossItemCount} 件首领装备与大量金币`, COLORS.goldBright],
        ['连', brBlessingOn ? '连胜追踪' : '首领连战', brBlessingOn ? '连胜层数实时显示 · 越战越强' : '逐波击败首领即可通关', COLORS.teal],
      ];
    } else if (rules.mode === 'escort') {
      features = [
        ['护', '护送灵火', `灵火 ${Math.round(rules.escortFlameHp)} 生命 · 路程 ${rules.escortDuration} 秒`, COLORS.emberBright],
        ['潮', '持续敌潮', `每 ${rules.escortSpawnInterval} 秒刷新约 ${rules.escortSpawnBatch} 只 · 直扑灵火`, COLORS.violet],
        ['弓', '灵弓流派', '普攻自动瞄准最近敌人射出灵箭', COLORS.goldBright],
        ['烬', '余烬构筑', rules.legendaryAffixEnabled ? '装备可带传奇词缀与套装 2/3/5 件档' : '升级三选一与装备成长', COLORS.teal],
      ];
    } else if (rules.mode === 'capture') {
      features = [
        ['占', `占领 ${rules.captureZones} 处据点`, `限时 ${rules.captureTimeLimit} 秒 · 单点 ${rules.captureSeconds} 秒`, COLORS.violet],
        ['争', '争夺读条', '阵内有敌人时进度暂停 · 离开后缓慢回落', COLORS.emberBright],
        ['影', '影刃流派', '冲刺穿敌造成伤害并标记破绽 · 暴击率提升', COLORS.goldBright],
        ['烬', '余烬构筑', rules.legendaryAffixEnabled ? '装备可带传奇词缀与套装 2/3/5 件档' : '升级三选一与装备成长', COLORS.teal],
      ];
    } else if (rules.mode === 'challenge') {
      const modIds = rules.challengeModifierIds;
      const mods = formatModifierList(modIds);
      // 名称行标明启用条数，完整词缀串交给说明行按 212px 像素省略，避免被硬截断时丢失条数信息。
      const modLine: [string, string, string, number] = mods
        ? ['词', `挑战词缀 · 已启用 ${modIds.length} 条`, mods, COLORS.violet]
        : ['净', '纯净挑战', '未附加额外词缀 · 仅以时限定胜负', COLORS.violet];
      // 综合评分开启时特性卡改述四项加权与 S–D 评级，纯时间模式仍按剩余时间阈值定档。
      const cs = rules.challengeScore;
      const compositeMode = cs.enabled && cs.mode === 'composite';
      // 权重允许合法小数，最多保留两位小数并使用与暂停面板一致的短标签，确保说明在 212px 列宽内完整显示。
      const fmtWeight = (value: number): string => String(Math.round((Number.isFinite(value) ? value : 0) * 100) / 100);
      const rateFeature: [string, string, string, number] = compositeMode
        ? ['评', 'S–D 综合评分', `时${fmtWeight(cs.weightTime)}/生${fmtWeight(cs.weightSurvival)}/连${fmtWeight(cs.weightCombo)}/伤${fmtWeight(cs.weightNoHit)}`, COLORS.goldBright]
        : ['评', 'S / A / B / C 评级', '剩余 50% / 30% / 15% 时间定档', COLORS.goldBright];
      features = [
        ['时', '限时通关', `倒计时 ${formatTime(rules.challengeSeconds)} · 清空 ${waveCount} 波`, 0xff6b8a],
        rateFeature,
        modLine,
        ['录', '战绩留档', '最高评级与最快通关用时', COLORS.teal],
      ];
    } else if (rules.mode === 'endless') {
      const growthParts: string[] = [];
      if (rules.endlessExtraPerCycle > 0) growthParts.push(`每组 +${rules.endlessExtraPerCycle} 敌`);
      if (rules.endlessElitePerCycle > 0) growthParts.push(`每波 +${rules.endlessElitePerCycle} 精英`);
      // 零值兜底只在作品确实存在首领（开启轮换首领或波次编排含首领）时才提及首领增强。
      const hasAnyBoss = rules.endlessBossEnabled || this.config.waves.some((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-')));
      const growthDesc = growthParts.length > 0
        ? `第 2 轮起${growthParts.join(' · ')}`
        : hasAnyBoss ? '第 2 轮起敌人与首领随波次增强' : '第 2 轮起敌人随波次增强';
      features = [
        ['尽', '无尽轮回', `每轮 ${waveCount} 波循环 · 永不终结`, 0x7fe3a8],
        ['强', '逐轮强化', growthDesc, COLORS.emberBright],
        ['王', rules.endlessBossEnabled ? '轮换首领' : '编排首领', rules.endlessBossEnabled ? '末波轮换六位首领 · 生命随波次成长' : '首领只来自作品波次编排', COLORS.violet],
        ['榜', '波次纪录', '倒下即结算 · 刷新最高波次纪录', COLORS.teal],
      ];
    } else if (rules.mode === 'gate') {
      // 选门草案下诅咒门只在总开关开启且替换概率大于 0 时出现，标题卡门数随之在六/七种间切换。
      const curseGatesActive = rules.gateCurseEnabled && (!rules.gateDraft.enabled || rules.gateDraft.curseGateChance > 0);
      features = [
        ['门', `${waveCount} 波选门`, `每波清场后 ${rules.gateChoices} 选 1 命运之门`, COLORS.violet],
        ['择', curseGatesActive ? '七种门扉' : '六种门扉', curseGatesActive ? '恩赐·财富·复苏·武装·力量·生机·诅咒' : '恩赐·财富·复苏·武装·力量·生机', COLORS.goldBright],
        ['刃', '流派开局', `${getCombatStyle(rules.combatStyle).name} · 恩赐构筑逐波累积`, COLORS.emberBright],
        ['变', '波次事件', rules.waveEventsEnabled ? '血月 / 金雨 / 猎杀令 / 疾风随机降临' : `${enemyKinds} 类怪物 · 连杀赏金`, COLORS.teal],
      ];
    } else {
      features = [
        ['升', '升级觉醒', `每级三选一 · ${this.config.boons.length} 种恩赐`, COLORS.emberBright],
        ['刃', '刷怪爆装', `${SLOT_ORDER.length} 部位 · ${this.config.loot.rarities.length} 档稀有度`, COLORS.ember],
        ['王', `${waveCount} 波试炼`, `${enemyKinds} 类怪物${rules.killStreakEnabled ? ` · 每 ${rules.killStreakStep} 杀连杀赏金` : ''}`, COLORS.emberBright],
        ['烬', '极限挑战', rules.autoEquipEnabled === false ? '战利品整理与战绩存档' : '自动拾取换装与战绩存档', COLORS.teal],
      ];
    }
    // 特性区按模板列数、列宽与列间距排布，文字宽度随单项宽度收缩。
    const featureCols = layout.features.cols;
    const featureTextWidth = Math.max(80, layout.features.itemWidth - 44);
    features.forEach(([glyph, name, desc, color], index) => {
      const col = index % featureCols;
      const row = Math.floor(index / featureCols);
      const x = layout.features.x + col * (layout.features.itemWidth + layout.features.colGap);
      const y = featuresTop + row * layout.features.rowHeight;
      const seal = makeGlyphSeal(glyph, color, 34);
      seal.position.set(x + 17, y + 17);
      root.addChild(seal);
      const nameText = makeText('', { size: 17, font: 'serif', color: COLORS.bone, weight: 'bold' });
      setText(nameText, name, featureTextWidth);
      nameText.position.set(x + 44, y - 1);
      const descText = makeText('', { size: 12, color: COLORS.muted });
      setText(descText, desc, featureTextWidth);
      descText.position.set(x + 44, y + 22);
      root.addChild(nameText, descText);
    });

    const startLabel =
      this.config.meta.id === 'ember-rift'
        ? '踏入裂隙'
        : rules.mode === 'defense'
          ? '守住核心'
          : rules.mode === 'survival'
            ? '迎接弹幕'
            : rules.mode === 'bounty'
              ? '接受悬赏'
              : rules.mode === 'bossrush'
                ? '挑战首领'
                : rules.mode === 'escort'
                  ? '护送灵火'
                  : rules.mode === 'capture'
                    ? '占领据点'
                    : rules.mode === 'gate'
                      ? '推开命门'
                      : rules.mode === 'challenge'
                        ? '接受挑战'
                        : rules.mode === 'endless'
                          ? '踏入轮回'
                          : '开始冒险';
    const startBtn = makeButton({
      label: startLabel,
      width: 276,
      height: 62,
      fontSize: 23,
      primary: true,
      subLabel: 'Enter',
      onClick: () => this.actions.onStart(),
    });
    startBtn.view.position.set(layout.startButton.x, layout.startButton.y);
    root.addChild(startBtn.view);
    if (this.editorEnabled || this.workspace) {
      if (this.editorEnabled) {
        const editorBtn = makeButton({
          label: '后台配置',
          width: 132,
          height: 62,
          fontSize: 17,
          onClick: () => this.actions.onOpenEditor(),
        });
        editorBtn.view.position.set(layout.startButton.x + 288, layout.startButton.y);
        root.addChild(editorBtn.view);
      }
      const studioBtn = makeButton({
        label: this.workspace && !this.editorEnabled ? '返回工坊' : '游戏工坊',
        width: 132,
        height: 62,
        fontSize: 17,
        onClick: () => this.actions.onOpenStudio(),
      });
      studioBtn.view.position.set(layout.startButton.x + (this.editorEnabled ? 432 : 288), layout.startButton.y);
      root.addChild(studioBtn.view);
    }
    const styleDef = getCombatStyle(rules.combatStyle);
    const startHint = makeText('', { size: 13, color: COLORS.muted });
    setText(
      startHint,
      this.editorEnabled
        ? `${mode.name} · ${styleDef.name} · 点击按钮或按 Enter 开始 · 后台配置改规则，游戏工坊做新作`
        : this.workspace
          ? `${mode.name} · ${styleDef.name} · 点击按钮或按 Enter 开始 · 可随时返回工坊继续创作`
          : `${mode.name} · ${styleDef.name} · 点击按钮或按 Enter 开始 · ${mode.goal}`,
      layout.hints.maxWidth,
    );
    startHint.position.set(layout.startHint.x, layout.startHint.y);
    root.addChild(startHint);

    this.titleHintsRoot = new Container();
    this.titleHintsRoot.position.set(layout.hints.x, layout.hints.y);
    root.addChild(this.titleHintsRoot);

    const record = layout.record;
    const recordLine = new Graphics();
    recordLine.moveTo(record.x, record.y).lineTo(record.x + record.width, record.y).stroke({ width: 1, color: COLORS.gold, alpha: 0.18 });
    root.addChild(recordLine);
    const recordLabel = makeText('最佳战绩', { size: 13, color: COLORS.gold, letterSpacing: 2 });
    recordLabel.position.set(record.x, record.y - 4);
    root.addChild(recordLabel);
    this.titleRecordText = makeText('尚无征战记录', { size: 14, color: COLORS.bone });
    this.titleRecordText.position.set(record.x + 96, record.y - 5);
    this.titleRecordWidth = Math.max(120, Math.min(720, 1408 - (record.x + 96)));
    this.titleBoardWidth = record.width;
    root.addChild(this.titleRecordText);
    this.titleLeaderboardText = makeText('本地挑战榜：暂无记录', { size: 12, color: COLORS.dim });
    this.titleLeaderboardText.position.set(record.x, record.y - 46);
    root.addChild(this.titleLeaderboardText);

    // 页脚按模板排版贴左或贴右，避开右下角固定控制区与战绩栏。
    const footer = makeText(
      this.previewMode
        ? `PixiJS 8 渲染  ·  ${mode.name}  ·  预览模式 · 战绩不会保存`
        : `PixiJS 8 渲染  ·  ${mode.name}  ·  键鼠 / 触控 / 手柄  ·  本地战绩存档`,
      { size: 12, color: COLORS.dim, anchor: [layout.footer.anchor, 0] },
    );
    footer.position.set(layout.footer.x, layout.footer.y);
    root.addChild(footer);
  }

  // 构建升级三选一界面的固定外壳，卡片在每次升级时重建。
  private buildLevelUp(): void {
    const root = this.levelupRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.76 });
    root.addChild(back);
    const glow = makeGlowSprite(this.textures.glow, COLORS.gold, 8, 0.1);
    glow.position.set(720, 420);
    root.addChild(glow);

    const tag = makeText('等 级 提 升', { size: 16, color: COLORS.gold, anchor: 0.5, letterSpacing: 8 });
    tag.position.set(720, 132);
    const title = makeText('余烬觉醒', { size: 52, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 6, stroke: 0x0b0704, strokeWidth: 6, shadow: true });
    title.position.set(720, 180);
    this.levelupSubtitle = makeText('', { size: 15, color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
    this.levelupSubtitle.position.set(720, 228);
    const lines = new Graphics();
    drawDivider(lines, 720, 248, 420, COLORS.gold, 0.5);
    root.addChild(tag, title, this.levelupSubtitle, lines);
    root.addChild(this.levelupCards);

    const healPct = Math.round(clamp(this.config.player.levelHealPct, 0, 1) * 100);
    const footer = makeText(
      `按 1 / 2 / 3 或 ← → 选择 · Enter 确认  ·  恩赐仅在本局征战中生效${healPct > 0 ? `  ·  升级同时回复 ${healPct}% 生命` : ''}`,
      {
        size: 13,
        color: COLORS.muted,
        anchor: 0.5,
        letterSpacing: 1,
      },
    );
    footer.position.set(720, 684);
    root.addChild(footer);
  }

  // 重建升级卡片，展示恩赐名称、说明、当前层数与快捷键。
  private rebuildLevelUpCards(view: LevelUpView): void {
    this.levelupCards.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.levelupSelectors = [];
    const cardW = 284;
    const cardH = 352;
    const cardGap = 28;
    const choiceCount = view.choices.length;
    const totalWidth = choiceCount * cardW + Math.max(0, choiceCount - 1) * cardGap;
    const startCenter = 720 - totalWidth / 2 + cardW / 2;
    const top = 276;
    view.choices.forEach((boon, index) => {
      const centerX = startCenter + index * (cardW + cardGap);
      const root = new Container();
      root.position.set(centerX - cardW / 2, top);
      root.eventMode = 'static';
      root.cursor = 'pointer';
      const bg = new Graphics();
      const glow = new Graphics();
      const drawCard = (hovered: boolean): void => {
        bg.clear();
        glow.clear();
        drawChamferPanel(bg, cardW, cardH, {
          cut: 20,
          fill: hovered ? 0x16203a : 0x0c1324,
          fillAlpha: 0.97,
          line: boon.color,
          lineAlpha: hovered ? 1 : 0.55,
          accent: boon.color,
          accentAlpha: hovered ? 1 : 0.75,
          innerLine: true,
        });
        if (hovered) glow.poly([20, 0, cardW - 20, 0, cardW, 20, cardW, cardH - 20, cardW - 20, cardH, 20, cardH, 0, cardH - 20, 0, 20]).stroke({ width: 6, color: boon.color, alpha: 0.25 });
      };
      drawCard(false);
      root.addChild(glow, bg);

      const keyBadge = new Container();
      const kb = new Graphics();
      kb.roundRect(0, 0, 34, 26, 6).fill({ color: 0x060912, alpha: 0.85 });
      kb.roundRect(0, 0, 34, 26, 6).stroke({ width: 1.2, color: boon.color, alpha: 0.65 });
      const keyText = makeText(String(index + 1), { size: 14, font: 'num', weight: 'bold', color: boon.color, anchor: 0.5 });
      keyText.position.set(17, 13);
      keyBadge.addChild(kb, keyText);
      keyBadge.position.set(22, 22);
      root.addChild(keyBadge);

      const stack = view.stacks[boon.id] ?? 0;
      const stackText = makeText(stack > 0 ? `已拥有 ${stack} 层` : '尚未拥有', { size: 12, color: stack > 0 ? boon.color : COLORS.dim, anchor: [1, 0.5] });
      stackText.position.set(cardW - 24, 35);
      root.addChild(stackText);

      const sealGlow = makeGlowSprite(this.textures.glow, boon.color, 1.5, 0.35);
      sealGlow.position.set(cardW / 2, 92);
      const seal = makeGlyphSeal(boon.glyph, boon.color, 76);
      seal.position.set(cardW / 2, 92);
      root.addChild(sealGlow, seal);

      const name = makeText(boon.name, { size: 30, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5, letterSpacing: 4, shadow: true });
      name.position.set(cardW / 2, 160);
      root.addChild(name);
      const stackLine = makeText(`${stack} / ${boon.maxStacks} 层`, { size: 12, color: COLORS.dim, anchor: 0.5 });
      stackLine.position.set(cardW / 2, 190);
      root.addChild(stackLine);

      const sep = new Graphics();
      drawDivider(sep, cardW / 2, 208, 200, boon.color, 0.4);
      root.addChild(sep);

      const desc = makeText(boon.desc, { size: 19, color: COLORS.bone, anchor: [0.5, 0], align: 'center', wrap: 220, lineHeight: 28 });
      desc.position.set(cardW / 2, 224);
      root.addChild(desc);
      const flavor = makeText(`「${boon.flavor}」`, { size: 13, font: 'serif', color: COLORS.muted, anchor: [0.5, 0], align: 'center', wrap: 224, lineHeight: 20 });
      flavor.position.set(cardW / 2, 286);
      root.addChild(flavor);

      const chooseText = makeText('选择此恩赐', { size: 14, color: boon.color, weight: 'bold', anchor: 0.5, letterSpacing: 2 });
      chooseText.position.set(cardW / 2, 334);
      root.addChild(chooseText);

      let hovered = false;
      let selected = false;
      // 悬停或键盘/手柄焦点命中时抬升卡片并强化描边。
      const applyCardVisual = (): void => {
        const active = hovered || selected;
        root.y = active ? top - 8 : top;
        drawCard(active);
        chooseText.alpha = active ? 1 : 0.78;
      };
      root.on('pointerover', () => {
        hovered = true;
        applyCardVisual();
      });
      root.on('pointerout', () => {
        hovered = false;
        applyCardVisual();
      });
      root.on('pointerdown', (event) => {
        event.stopPropagation();
        root.scale.set(0.985);
      });
      root.on('pointerup', () => {
        root.scale.set(1);
      });
      root.on('pointerupoutside', () => {
        root.scale.set(1);
      });
      root.on('pointertap', (event) => {
        event.stopPropagation();
        this.actions.onChooseBoon(index);
      });
      this.levelupSelectors.push((on) => {
        selected = on;
        applyCardVisual();
      });
      applyCardVisual();
      this.levelupCards.addChild(root);
    });
  }

  // 设置升级卡片的键盘/手柄焦点并高亮对应卡片。
  setLevelUpSelection(index: number): void {
    this.levelupSelectors.forEach((apply, current) => apply(current === index));
  }

  // 构建通用抉择界面外壳，供余烬祭坛与命运之门共用，卡片每次打开时重建。
  private buildChoice(): void {
    const root = this.choiceRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.82 });
    root.addChild(back);
    this.choiceGlow = makeGlowSprite(this.textures.glow, COLORS.gold, 8, 0.1);
    this.choiceGlow.position.set(720, 420);
    root.addChild(this.choiceGlow);

    this.choiceTag = makeText('', { size: 16, color: COLORS.gold, anchor: 0.5, letterSpacing: 8 });
    this.choiceTag.position.set(720, 108);
    this.choiceTitle = makeText('', {
      size: 46,
      font: 'display',
      color: COLORS.goldBright,
      weight: 'bold',
      anchor: 0.5,
      letterSpacing: 6,
      stroke: 0x0b0704,
      strokeWidth: 6,
      shadow: true,
    });
    this.choiceTitle.position.set(720, 152);
    this.choiceSubtitle = makeText('', { size: 14, color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
    this.choiceSubtitle.position.set(720, 196);
    const lines = new Graphics();
    drawDivider(lines, 720, 216, 420, COLORS.gold, 0.5);
    this.choiceFooter = makeText('', { size: 13, color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
    this.choiceFooter.position.set(720, 670);
    root.addChild(this.choiceTag, this.choiceTitle, this.choiceSubtitle, lines, this.choiceCards, this.choiceFooter);
  }

  // 重建抉择卡片列表，展示选项名称、说明、氛围文案与快捷键；选项达到 5 张时切换为紧凑排布。
  private rebuildChoiceCards(view: ChoiceView): void {
    this.choiceCards.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.choiceSelectors = [];
    const count = view.choices.length;
    // 5 张及以上（营地 5 项、多选恩赐等）收窄卡片宽度与间距，保证整排不超出 1440 宽度。
    const compact = count >= 5;
    const cardW = compact ? 240 : 300;
    const cardH = 386;
    const cardGap = compact ? 16 : 24;
    const totalWidth = count * cardW + Math.max(0, count - 1) * cardGap;
    const startCenter = 720 - totalWidth / 2 + cardW / 2;
    const top = 242;
    view.choices.forEach((card, index) => {
      const centerX = startCenter + index * (cardW + cardGap);
      const root = new Container();
      root.position.set(centerX - cardW / 2, top);
      root.eventMode = 'static';
      root.cursor = 'pointer';
      const bg = new Graphics();
      const glow = new Graphics();
      // 根据悬停或焦点状态重绘卡片背景与高亮描边。
      const drawCard = (hovered: boolean): void => {
        bg.clear();
        glow.clear();
        drawChamferPanel(bg, cardW, cardH, {
          cut: 20,
          fill: hovered ? 0x16203a : 0x0c1324,
          fillAlpha: 0.97,
          line: card.color,
          lineAlpha: hovered ? 1 : 0.55,
          accent: card.color,
          accentAlpha: hovered ? 1 : 0.75,
          innerLine: true,
        });
        if (hovered) {
          glow
            .poly([20, 0, cardW - 20, 0, cardW, 20, cardW, cardH - 20, cardW - 20, cardH, 20, cardH, 0, cardH - 20, 0, 20])
            .stroke({ width: 6, color: card.color, alpha: 0.25 });
        }
      };
      drawCard(false);
      root.addChild(glow, bg);

      const keyBadge = new Container();
      const kb = new Graphics();
      kb.roundRect(0, 0, 34, 26, 6).fill({ color: 0x060912, alpha: 0.85 });
      kb.roundRect(0, 0, 34, 26, 6).stroke({ width: 1.2, color: card.color, alpha: 0.65 });
      const keyText = makeText(String(index + 1), { size: 14, font: 'num', weight: 'bold', color: card.color, anchor: 0.5 });
      keyText.position.set(17, 13);
      keyBadge.addChild(kb, keyText);
      keyBadge.position.set(22, 22);
      root.addChild(keyBadge);
      if (card.tag) {
        const tagText = makeText(card.tag, { size: 11, color: card.color, anchor: [1, 0.5] });
        tagText.position.set(cardW - 24, 35);
        root.addChild(tagText);
      }

      const sealGlow = makeGlowSprite(this.textures.glow, card.color, compact ? 1.2 : 1.5, 0.35);
      sealGlow.position.set(cardW / 2, 96);
      const seal = makeGlyphSeal(card.glyph, card.color, compact ? 62 : 74);
      seal.position.set(cardW / 2, 96);
      root.addChild(sealGlow, seal);

      const name = makeText(card.name, {
        size: compact ? 22 : 28,
        font: 'display',
        color: COLORS.bone,
        weight: 'bold',
        anchor: 0.5,
        letterSpacing: compact ? 2 : 3,
        shadow: true,
      });
      name.position.set(cardW / 2, compact ? 156 : 164);
      root.addChild(name);
      const sep = new Graphics();
      drawDivider(sep, cardW / 2, compact ? 182 : 192, compact ? 170 : 210, card.color, 0.4);
      root.addChild(sep);
      const desc = makeText(card.desc, {
        size: compact ? 14.5 : 16.5,
        color: COLORS.bone,
        anchor: [0.5, 0],
        align: 'center',
        wrap: compact ? 196 : 240,
        lineHeight: compact ? 21 : 24,
      });
      desc.position.set(cardW / 2, compact ? 196 : 208);
      root.addChild(desc);
      const flavor = makeText(card.flavor, {
        size: compact ? 11.5 : 12.5,
        font: 'serif',
        color: COLORS.muted,
        anchor: [0.5, 0],
        align: 'center',
        wrap: compact ? 198 : 244,
        lineHeight: compact ? 17 : 19,
      });
      flavor.position.set(cardW / 2, compact ? 306 : 316);
      root.addChild(flavor);
      const chooseText = makeText(card.actionLabel ?? '确认选择', {
        size: compact ? 13 : 14,
        color: card.color,
        weight: 'bold',
        anchor: 0.5,
        letterSpacing: compact ? 1 : 2,
      });
      chooseText.position.set(cardW / 2, 364);
      root.addChild(chooseText);

      let hovered = false;
      let selected = false;
      // 悬停或键盘/手柄焦点命中时抬升卡片并强化描边。
      const applyCardVisual = (): void => {
        const active = hovered || selected;
        root.y = active ? top - 8 : top;
        drawCard(active);
        chooseText.alpha = active ? 1 : 0.78;
      };
      root.on('pointerover', () => {
        hovered = true;
        applyCardVisual();
      });
      root.on('pointerout', () => {
        hovered = false;
        applyCardVisual();
      });
      root.on('pointerdown', (event) => {
        event.stopPropagation();
        root.scale.set(0.985);
      });
      root.on('pointerup', () => {
        root.scale.set(1);
      });
      root.on('pointerupoutside', () => {
        root.scale.set(1);
      });
      root.on('pointertap', (event) => {
        event.stopPropagation();
        this.choicePick?.(index);
      });
      this.choiceSelectors.push((on) => {
        selected = on;
        applyCardVisual();
      });
      applyCardVisual();
      this.choiceCards.addChild(root);
    });
  }

  // 显示通用抉择界面并绑定选中回调。
  showChoice(view: ChoiceView, onPick: (index: number) => void): void {
    this.choicePick = onPick;
    this.choiceCount = view.choices.length;
    this.choiceTag.style.fill = hex(view.accent);
    setText(this.choiceTag, view.tag);
    setText(this.choiceTitle, view.title);
    this.choiceTitle.style.fill = hex(mixColor(view.accent, 0xffffff, 0.4));
    this.choiceSubtitle.text = view.subtitle;
    this.choiceFooter.text = view.footer;
    this.choiceGlow.tint = view.accent;
    this.rebuildChoiceCards(view);
    this.setChoiceSelection(0);
    // 抉择界面出现时收起中央播报，避免与抉择标题重叠。
    this.announceRoot.visible = false;
    this.choiceRoot.visible = true;
  }

  // 设置抉择卡片焦点并高亮对应卡片。
  setChoiceSelection(index: number): void {
    this.choiceSelectors.forEach((apply, current) => apply(current === index));
  }

  // 读取当前抉择选项数量。
  getChoiceCount(): number {
    return this.choiceCount;
  }

  // 关闭通用抉择界面。
  hideChoice(): void {
    this.choiceRoot.visible = false;
    this.choicePick = null;
  }

  // 构建顶部中央的老虎机浮动面板（三格符号、标题、摘要与滚动进度条），默认隐藏。
  private buildSlotOverlay(): void {
    const root = this.slotRoot;
    root.position.set(720 - 260, 14);
    root.visible = false;
    const bg = new Graphics();
    drawChamferPanel(bg, 520, 64, {
      cut: 10,
      fill: 0x140f0a,
      fillAlpha: 0.94,
      line: 0xffcf5c,
      lineAlpha: 0.75,
      accent: COLORS.ember,
      accentAlpha: 0.9,
    });
    root.addChild(bg);
    for (let index = 0; index < 3; index += 1) {
      const reel = new Container();
      reel.position.set(16 + index * 52, 9);
      const box = new Graphics();
      const glyph = makeText('?', { size: 22, font: 'display', weight: 'bold', color: COLORS.goldBright, anchor: 0.5, shadow: true });
      glyph.position.set(23, 23);
      reel.addChild(box, glyph);
      root.addChild(reel);
      this.slotReelBoxes.push(box);
      this.slotReelGlyphs.push(glyph);
    }
    this.slotTitle = makeText('', { size: 15, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true });
    this.slotTitle.position.set(184, 8);
    this.slotDetail = makeText('', { size: 11.5, color: COLORS.bone });
    this.slotDetail.position.set(184, 30);
    this.slotProgressG.position.set(16, 57);
    root.addChild(this.slotTitle, this.slotDetail, this.slotProgressG);
    // 老虎机浮层挂在赌桌之上、其余弹窗之下，独立赌局隐藏 HUD 时仍能显示滚动与结算结果。
    this.root.addChildAt(root, this.root.getChildIndex(this.gambleRoot) + 1);
  }

  // 更新老虎机浮动面板：滚动时轮换符号并显示进度条，定格后展示最终符号、标题与效果摘要。
  private updateSlotOverlay(view: SlotSpinView | null): void {
    if (!view) {
      if (this.slotRoot.visible) this.slotRoot.visible = false;
      this.slotSignature = '';
      return;
    }
    const title = this.slotTitle;
    const detail = this.slotDetail;
    if (!title || !detail) return;
    this.slotRoot.visible = true;
    const signature = `${view.reels.map((reel) => reel.glyph).join('|')}|${view.title}|${view.detail}|${view.spinning ? 's' : 'd'}|${view.first ? 'f' : ''}`;
    if (signature !== this.slotSignature) {
      this.slotSignature = signature;
      view.reels.forEach((reel, index) => {
        const box = this.slotReelBoxes[index];
        const glyph = this.slotReelGlyphs[index];
        if (!box || !glyph) return;
        setText(glyph, reel.glyph);
        glyph.style.fill = hex(reel.color);
        box.clear();
        box.roundRect(0, 0, 46, 46, 8).fill({ color: reel.spinning ? 0x1a1410 : 0x0e1220, alpha: 0.95 });
        box.roundRect(0, 0, 46, 46, 8).stroke({ width: 1.6, color: reel.spinning ? 0x8a6a3a : 0xffcf5c, alpha: reel.spinning ? 0.6 : 0.9 });
        if (!reel.spinning) box.roundRect(4, 4, 38, 38, 6).stroke({ width: 1, color: reel.color, alpha: 0.35 });
      });
      setText(title, view.title, 330);
      title.style.fill = hex(view.spinning ? 0xffe6a8 : view.first ? 0xffe066 : COLORS.goldBright);
      setText(detail, view.detail, 330);
    }
    this.slotProgressG.clear();
    if (view.spinning) {
      this.slotProgressG.roundRect(0, 0, 150, 4, 2).fill({ color: 0x2a2018, alpha: 0.9 });
      this.slotProgressG.roundRect(0, 0, Math.max(4, 150 * clamp(view.progress, 0, 1)), 4, 2).fill(0xffcf5c);
    }
  }

  // 是否独立 21 点赌局（玩法为 gamble 且赌坊规则组启用）：隐藏竞技场 HUD，由全屏赌桌界面独占。
  private isStandaloneGamble(): boolean {
    return this.config.rules.mode === 'gamble' && isRuleGroupActive(this.config.rules, 'gamble');
  }

  // 构建命运赌坊赌桌外壳（全屏深色背景与桌面柔光），内容区在每次状态变化时重建。
  private buildGamble(): void {
    const root = this.gambleRoot;
    const back = new Graphics();
    // 独立赌局使用不透明幕布彻底遮住竞技场；旧版赌坊关闭规则组时退化为波次战斗，不会走到该界面。
    back.rect(0, 0, W, H).fill({ color: 0x05090a, alpha: 1 });
    // 赌场桌外环境：深绿墙面顶光与两侧暗角，避免纯黑大屏单调。
    back.rect(0, 0, W, 118).fill({ color: 0x0b1a16, alpha: 0.9 });
    back.rect(0, H - 70, W, 70).fill({ color: 0x08120f, alpha: 0.95 });
    back.rect(0, 118, 18, H - 188).fill({ color: 0x020504, alpha: 0.65 });
    back.rect(W - 18, 118, 18, H - 188).fill({ color: 0x020504, alpha: 0.65 });
    root.addChild(back);
    const glow = makeGlowSprite(this.textures.glow, 0xffcf5c, 10, 0.075);
    glow.position.set(720, 450);
    root.addChild(glow);
    root.addChild(this.gambleContent);
  }

  // 显示 21 点赌桌：按视图重建牌面、目标进度、点数、结果与操作按钮，并绑定命令回调。
  showGambleTable(view: GambleTableView, onAction: (cmd: string) => void): void {
    this.gamblePick = onAction;
    // 根据上一帧牌面快照决定哪些牌需要入场动画：只给新摸的牌或刚翻开的暗牌做动效，避免每次重建整手牌重播。
    const prev = this.gambleLastSig;
    const samePhase = prev !== null && prev.phase === view.phase;
    const dealerReveal = prev !== null && prev.dealerHidden && !view.dealerHidden && view.dealerCards.length >= prev.dealerCount;
    this.gambleAnimPlan = {
      playerFrom: samePhase ? prev.playerCount : 0,
      dealerFrom: samePhase && !dealerReveal ? prev.dealerCount : dealerReveal ? view.dealerCards.length - 1 : 0,
      dealerReveal,
      bannerPop: view.phase === 'result' && (!prev || prev.phase !== 'result'),
    };
    this.gambleLastSig = {
      phase: view.phase,
      playerCount: view.playerCards.length,
      dealerCount: view.dealerCards.length,
      dealerHidden: view.dealerHidden,
    };
    this.gambleAnimT = 0;
    this.gambleCardAnims = [];
    this.gambleBannerAnim = null;
    this.gambleContent.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.rebuildGambleTable(view);
    // 赌桌出现时收起中央播报并隐藏竞技场 HUD，避免与牌桌标题、资源行重叠。
    this.announceRoot.visible = false;
    if (this.isStandaloneGamble()) this.hudRoot.visible = false;
    this.gambleRoot.visible = true;
  }

  // 关闭 21 点赌桌：隐藏全屏赌桌与老虎机浮层；独立赌局随后由结算页 / 标题页接管显隐。
  hideGambleTable(): void {
    this.gambleRoot.visible = false;
    this.gamblePick = null;
    this.gambleAnimT = 0;
    this.gambleCardAnims = [];
    this.gambleBannerAnim = null;
    this.gambleLastSig = null;
    this.slotRoot.visible = false;
    this.slotSignature = '';
    if (this.isStandaloneGamble() && !this.endRoot.visible && !this.titleRoot.visible) {
      this.hudRoot.visible = true;
    }
  }

  // 重建独立赌桌内容：全屏赌场顶栏、目标进度条、墨绿台呢上的庄家 / 玩家牌面、结果横幅、操作按钮与规则提示。
  private rebuildGambleTable(view: GambleTableView): void {
    const content = this.gambleContent;
    const pick = (cmd: string): void => {
      this.gamblePick?.(cmd);
    };
    const panelLeft = 160;
    const panelTop = 112;
    const panelW = 1120;
    const panelH = 552;

    // 顶栏左侧：赌桌名与副标题；右侧：筹码 / 目标与手数 / 胜场 / 倍率。
    const title = makeText('命运赌坊 · 二十一点', { size: 30, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true, letterSpacing: 3 });
    title.position.set(56, 24);
    content.addChild(title);
    const subTitle = makeText(view.teaching ? '新手教学桌 · 免费演示' : '独立 21 点赌局 · 筹码达标即可兑现离场', { size: 13, color: COLORS.muted });
    subTitle.position.set(58, 66);
    content.addChild(subTitle);
    if (view.teaching) {
      const badge = new Graphics();
      badge.roundRect(386, 30, 76, 26, 8).fill({ color: 0xffcf5c, alpha: 0.18 });
      badge.roundRect(386, 30, 76, 26, 8).stroke({ width: 1.2, color: 0xffcf5c, alpha: 0.75 });
      const badgeText = makeText('教学局', { size: 13, weight: 'bold', color: 0xffe6a8, anchor: 0.5 });
      badgeText.position.set(424, 43);
      content.addChild(badge, badgeText);
    }
    const bankroll = makeText(`筹码 ${formatNumber(view.gold)} / 目标 ${formatNumber(view.goal)}`, {
      size: 22,
      font: 'display',
      weight: 'bold',
      color: view.gold >= view.goal ? 0x9be36b : COLORS.goldBright,
      anchor: [1, 0],
      shadow: true,
    });
    bankroll.position.set(1384, 22);
    content.addChild(bankroll);
    const statLine = makeText(`第 ${Math.min(view.maxHands, view.hands + 1)} / ${view.maxHands} 手 · 胜场 ${view.wins} · 倍率 ×${view.mult.toFixed(1)}`, {
      size: 14,
      weight: 'bold',
      color: COLORS.gold,
      anchor: [1, 0],
    });
    statLine.position.set(1384, 60);
    content.addChild(statLine);

    // 主牌桌面板：金色切角外框 + 墨绿台呢 + 内层金线。
    const panel = new Graphics();
    drawChamferPanel(panel, panelW, panelH, {
      cut: 20,
      fill: 0x081712,
      fillAlpha: 0.98,
      line: 0xffcf5c,
      lineAlpha: 0.72,
      accent: 0x2f8f6f,
      accentAlpha: 0.9,
      innerLine: true,
    });
    panel.position.set(panelLeft, panelTop);
    content.addChild(panel);
    const feltTop = panelTop + 68;
    const feltH = 346;
    const felt = new Graphics();
    felt.roundRect(panelLeft + 18, feltTop, panelW - 36, feltH, 18).fill({ color: 0x0b2f27, alpha: 0.96 });
    felt.roundRect(panelLeft + 18, feltTop, panelW - 36, feltH, 18).stroke({ width: 1.6, color: 0x2f8f6f, alpha: 0.6 });
    felt.roundRect(panelLeft + 27, feltTop + 9, panelW - 54, feltH - 18, 12).stroke({ width: 1, color: 0xffcf5c, alpha: 0.16 });
    // 台呢中央淡金圆环装饰，强调赌桌桌面感。
    felt.circle(720, feltTop + feltH / 2, 150).stroke({ width: 1.2, color: 0xffcf5c, alpha: 0.06 });
    felt.circle(720, feltTop + feltH / 2, 108).stroke({ width: 1, color: 0xffcf5c, alpha: 0.05 });
    content.addChild(felt);

    // 说明行、目标进度条与老虎机胜场进度。
    const intro = makeText(view.introLine, { size: 13, color: COLORS.bone });
    intro.position.set(panelLeft + 26, panelTop + 13);
    setText(intro, view.introLine, panelW - 52);
    content.addChild(intro);
    const progressX = panelLeft + 26;
    const progressY = panelTop + 42;
    const barW = 520;
    const ratio = clamp(view.gold / Math.max(1, view.goal), 0, 1);
    const bar = new Graphics();
    bar.roundRect(progressX, progressY, barW, 10, 5).fill({ color: 0x12271f, alpha: 0.95 });
    if (ratio > 0) {
      bar.roundRect(progressX, progressY, Math.max(10, barW * ratio), 10, 5).fill({ color: ratio >= 1 ? 0x6fe08a : 0xffcf5c, alpha: 0.95 });
    }
    bar.roundRect(progressX, progressY, barW, 10, 5).stroke({ width: 1, color: 0xffcf5c, alpha: 0.35 });
    content.addChild(bar);
    const goalLabel = makeText(ratio >= 1 ? '已达成目标 · 结算后可兑现离场' : `目标进度 ${Math.round(ratio * 100)}%`, {
      size: 12,
      weight: 'bold',
      color: ratio >= 1 ? 0x9be36b : COLORS.gold,
    });
    goalLabel.position.set(progressX + barW + 12, progressY - 2);
    content.addChild(goalLabel);
    const slotLine = makeText(`老虎机 ${view.teaching ? '—' : `${view.wins} 胜 · 再胜 ${view.winsToSlot} 场触发`}`, {
      size: 12,
      weight: 'bold',
      color: 0xc58bff,
      anchor: [1, 0],
    });
    slotLine.position.set(panelLeft + panelW - 26, progressY - 2);
    content.addChild(slotLine);

    // 牌面绘制：明牌为象牙白底 + 点数花色，暗牌为墨绿底金色「赌」字。
    const cardW = 74;
    const cardH = 104;
    const cardGap = 10;
    const drawCard = (card: GambleCardView, x: number, y: number): Container => {
      const root = new Container();
      root.position.set(x, y);
      const g = new Graphics();
      if (card.hidden) {
        g.roundRect(0, 0, cardW, cardH, 10).fill(0x10241d);
        g.roundRect(0, 0, cardW, cardH, 10).stroke({ width: 2, color: 0xffcf5c, alpha: 0.75 });
        g.roundRect(6, 6, cardW - 12, cardH - 12, 7).stroke({ width: 1, color: 0xffcf5c, alpha: 0.35 });
        root.addChild(g);
        const mark = makeText('赌', { size: 28, font: 'display', weight: 'bold', color: 0xffcf5c, anchor: 0.5 });
        mark.position.set(cardW / 2, cardH / 2);
        mark.alpha = 0.8;
        root.addChild(mark);
      } else {
        const ink = card.red ? 0xd6453a : 0x23252e;
        g.roundRect(0, 0, cardW, cardH, 10).fill(0xf7f0e2);
        g.roundRect(0, 0, cardW, cardH, 10).stroke({ width: 2, color: 0xffcf5c, alpha: 0.6 });
        root.addChild(g);
        const rank = makeText(card.rank, { size: 21, weight: 'bold', color: ink });
        rank.position.set(8, 5);
        const suit = makeText(card.suit, { size: 32, color: ink, anchor: 0.5 });
        suit.position.set(cardW / 2, cardH / 2 + 4);
        const suitSmall = makeText(card.suit, { size: 14, color: ink, anchor: [1, 1] });
        suitSmall.position.set(cardW - 8, cardH - 6);
        root.addChild(rank, suit, suitSmall);
      }
      content.addChild(root);
      return root;
    };
    // 发牌动画：只对 fromIndex 起的新增牌做入场动画（可选把最后一张作为翻牌动画），其余牌保持静止。
    const drawHand = (cards: GambleCardView[], y: number, fromIndex: number, delayBase: number, revealLast = false): void => {
      if (cards.length === 0) return;
      const total = cards.length * cardW + (cards.length - 1) * cardGap;
      const startX = 720 - total / 2;
      cards.forEach((card, index) => {
        const x = startX + index * (cardW + cardGap);
        const node = drawCard(card, x, y);
        const isReveal = revealLast && index === cards.length - 1;
        if (index < fromIndex && !isReveal) return;
        if (isReveal) {
          node.scale.x = 0.25;
          node.alpha = 0.45;
          this.gambleCardAnims.push({ node, baseX: x, baseY: y, delay: delayBase + index * 0.05, mode: 'reveal' });
        } else {
          node.y = y - 42;
          node.alpha = 0;
          node.scale.set(0.92);
          this.gambleCardAnims.push({ node, baseX: x, baseY: y, delay: delayBase + index * 0.06, mode: 'deal' });
        }
      });
    };

    // 庄家区：未发牌显示等待，玩家阶段只亮明牌点数。
    const dealerLabel = makeText(
      view.dealerCards.length === 0
        ? '庄家 · 等待发牌'
        : view.dealerHidden
          ? `庄家 · 明牌 ${view.dealerValue} 点`
          : `庄家 · ${view.dealerValue} 点${view.dealerCards.length > 2 ? '（补牌后）' : ''}`,
      { size: 14, weight: 'bold', color: COLORS.gold },
    );
    dealerLabel.position.set(panelLeft + 40, feltTop + 10);
    content.addChild(dealerLabel);
    drawHand(view.dealerCards, feltTop + 26, this.gambleAnimPlan.dealerFrom, 0, this.gambleAnimPlan.dealerReveal);

    // 中央信息区：押注提示 / 出牌提示 / 结果标题与说明。
    let bannerTitle = '';
    let bannerSub = '';
    let bannerColor: number = COLORS.goldBright;
    if (view.phase === 'bet') {
      bannerTitle = '请选择押注档位';
      bannerSub = `第 ${Math.min(view.maxHands, view.hands + 1)} 手 · 庄家 17 点停牌 · 黑杰克 3× · 普通胜 2× · 平局退注 · 落败或爆牌失去押注`;
    } else if (view.phase === 'player') {
      bannerTitle = view.canHit ? '要牌，还是停牌？' : '21 点！要牌已锁定，停牌赢面最大';
      bannerSub = view.canHit
        ? `你 ${view.playerValue} 点 · 庄家明牌 ${view.dealerValue} 点 · 本手押注 ${view.stake} · 当前倍率 ×${view.mult.toFixed(1)}`
        : `你 ${view.playerValue} 点 · 庄家明牌 ${view.dealerValue} 点 · 已达 21 点无法继续要牌 · 本手押注 ${view.stake}`;
    } else {
      bannerTitle = view.resultTitle;
      bannerSub = view.resultDetail;
      bannerColor =
        view.outcome === 'blackjack' || view.outcome === 'win'
          ? COLORS.goldBright
          : view.outcome === 'push' || view.outcome === 'surrender'
            ? COLORS.ice
            : 0xff8a7a;
    }
    const banner = makeText(bannerTitle, {
      size: view.phase === 'result' ? 34 : 25,
      font: 'display',
      weight: 'bold',
      color: bannerColor,
      anchor: 0.5,
      shadow: true,
      stroke: 0x06110d,
      strokeWidth: 5,
    });
    banner.position.set(720, feltTop + 172);
    const bannerDetail = makeText(bannerSub, { size: 13, color: COLORS.bone, anchor: 0.5 });
    bannerDetail.position.set(720, feltTop + 206);
    setText(bannerDetail, bannerSub, 900);
    content.addChild(banner, bannerDetail);
    // 结果阶段横幅弹出：从缩小状态带轻微回弹放大，胜负揭晓更有仪式感。
    if (this.gambleAnimPlan.bannerPop && bannerTitle.length > 0) {
      banner.scale.set(0.72);
      banner.alpha = 0;
      this.gambleBannerAnim = { node: banner, baseY: banner.y };
    }

    // 玩家区。
    const playerLabel = makeText(
      view.playerCards.length === 0
        ? '你 · 等待发牌'
        : `你 · ${view.playerValue} 点 · 押注 ${view.stake}${view.phase === 'player' && !view.canHit ? ' · 已封顶' : ''}`,
      {
        size: 14,
        weight: 'bold',
        color: 0x9be36b,
      },
    );
    playerLabel.position.set(panelLeft + 40, feltTop + 232);
    content.addChild(playerLabel);
    drawHand(view.playerCards, feltTop + 248, this.gambleAnimPlan.playerFrom, 0.12);

    // 控制区：按阶段生成按钮（押注档位 + 发牌 + 离场 / 要牌 · 停牌 · 翻倍 · 收手 / 结果选项）。
    const buttons: Array<{ button: ReturnType<typeof makeButton>; width: number }> = [];
    const addButton = (
      label: string,
      width: number,
      onClick: () => void,
      options: { primary?: boolean; subLabel?: string; disabled?: boolean } = {},
    ): void => {
      const button = makeButton({ label, width, height: 46, fontSize: 15, primary: options.primary, subLabel: options.subLabel, onClick });
      if (options.disabled) button.setEnabled(false);
      buttons.push({ button, width });
    };
    if (view.phase === 'bet') {
      view.betOptions.forEach((amount, index) => {
        addButton(`押 ${amount}`, 108, () => pick(`bet:${index}`), { primary: index === view.betIndex });
      });
      addButton(`发牌 · 押 ${view.bet}`, 168, () => pick('deal'), { primary: true, subLabel: 'Enter', disabled: view.betOptions.length === 0 });
      addButton(view.gold >= view.goal ? '兑现离场' : '提前离场', 140, () => pick('leave'), { subLabel: 'Esc' });
    } else if (view.phase === 'player') {
      addButton('要牌', 140, () => pick('hit'), { primary: view.canHit, subLabel: view.canHit ? 'A' : '已锁定', disabled: !view.canHit });
      addButton('停牌', 140, () => pick('stand'), { primary: !view.canHit, subLabel: 'D' });
      addButton('翻倍', 150, () => pick('double'), { subLabel: 'F', disabled: !view.canDouble });
      addButton(`收手 ×${view.surrenderRate.toFixed(2)}`, 180, () => pick('surrender'), { subLabel: 'S', disabled: !view.canSurrender });
    } else {
      view.options.forEach((option, index) => {
        const focused = index === view.optionIndex;
        const width = option.id === 'continue' || option.id === 'cashout' ? 280 : 180;
        addButton(option.label, width, () => pick(option.id), { primary: focused, subLabel: focused ? 'Enter' : undefined });
      });
    }
    const gap = 12;
    const totalWidth = buttons.reduce((sum, item) => sum + item.width, 0) + Math.max(0, buttons.length - 1) * gap;
    let cursorX = 720 - totalWidth / 2;
    for (const item of buttons) {
      item.button.view.position.set(cursorX, panelTop + 438);
      content.addChild(item.button.view);
      cursorX += item.width + gap;
    }
    const hint = makeText(view.hint, { size: 12, color: COLORS.muted, anchor: 0.5 });
    hint.position.set(720, panelTop + 510);
    content.addChild(hint);

    // 面板外底部固定规则提示，便于玩家随时确认庄家停牌线与 21 点锁定规则。
    const footer = makeText('庄家 17 点停牌 · 黑杰克 3× · 普通胜 2× · 平局退注 · 收手按点数分档返还 · 21 点后自动锁定要牌 · 每场胜利推进老虎机', {
      size: 12,
      color: COLORS.dim,
      anchor: 0.5,
    });
    footer.position.set(720, panelTop + panelH + 28);
    content.addChild(footer);
  }

  // 构建尖塔牌组面板的静态外壳（深色暗幕与暖金柔光），内容区在每次状态变化时重建。
  private buildDeck(): void {
    const root = this.deckRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.93 });
    root.addChild(back);
    const glow = makeGlowSprite(this.textures.glow, 0xffb347, 9, 0.07);
    glow.position.set(720, 280);
    root.addChild(glow);
    root.addChild(this.deckContent);
    root.addChild(this.deckFxLayer);
  }

  // 显示牌组面板：按视图重建战斗/奖励/营地/终局面板并绑定操作回调。
  showDeck(view: DeckView, onAction: (action: string) => void): void {
    this.deckPick = onAction;
    // 重建前清空上一帧角色引用与特效，避免引用已销毁节点。
    this.deckActors = [];
    this.deckHeroActor = null;
    this.deckEnemyActorMap.clear();
    this.deckEnemyCenters = {};
    this.deckHandLayer = undefined;
    this.deckHandCards = [];
    this.deckHandHoverIndex = -1;
    this.clearDeckFx();
    this.deckContent.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.rebuildDeck(view);
    this.announceRoot.visible = false;
    this.deckRoot.visible = true;
  }

  // 关闭牌组面板。
  hideDeck(): void {
    this.deckRoot.visible = false;
    this.deckPick = null;
    this.deckActors = [];
    this.deckHeroActor = null;
    this.deckEnemyActorMap.clear();
    this.clearDeckFx();
    this.deckPrevBattle = null;
  }

  // 按阶段分发牌组面板绘制：战斗、奖励、营地或终局。
  private rebuildDeck(view: DeckView): void {
    if (view.phase === 'battle') {
      this.rebuildDeckBattle(view);
    } else if (view.phase === 'reward' && view.reward) {
      // 非战斗阶段清空战斗快照，下一层战斗重新建立基线，避免跨层误触发受击或击杀动画。
      this.deckPrevBattle = null;
      this.rebuildDeckReward(view);
    } else if (view.phase === 'camp' && view.camp) {
      this.deckPrevBattle = null;
      this.rebuildDeckCamp(view);
    } else {
      this.deckPrevBattle = null;
      this.rebuildDeckOutcome(view);
    }
  }

  // 绘制牌组面板顶栏：标题、难度与层类型徽标、生命条、金币、遗物栏与底部装饰线。
  private drawDeckTopBar(view: DeckView): void {
    const content = this.deckContent;
    const title = makeText(view.title, { size: 22, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true, letterSpacing: 1 });
    title.position.set(40, 18);
    content.addChild(title);
    // 难度徽标：A0 显示「标准难度」，其余显示进阶等级。
    const ascText = view.ascension > 0 ? `进阶 A${view.ascension}` : '标准难度';
    const ascColor = view.ascension > 0 ? 0xff8a5c : COLORS.muted;
    const ascBadge = new Graphics();
    ascBadge.roundRect(40, 56, 88, 24, 7).fill({ color: ascColor, alpha: 0.16 });
    ascBadge.roundRect(40, 56, 88, 24, 7).stroke({ width: 1.1, color: ascColor, alpha: 0.7 });
    const ascLabel = makeText(ascText, { size: 12, weight: 'bold', color: ascColor, anchor: 0.5 });
    ascLabel.position.set(84, 68);
    content.addChild(ascBadge, ascLabel);
    // 层类型徽标：战斗 / 精英战 / 首领战 / 营地。
    const kindColor = view.floorKind === 'boss' ? 0xff8a5c : view.floorKind === 'elite' ? 0x9b7bff : view.floorKind === 'camp' ? 0x6fe08a : 0xffb347;
    const kindBadge = new Graphics();
    kindBadge.roundRect(136, 56, 72, 24, 7).fill({ color: kindColor, alpha: 0.16 });
    kindBadge.roundRect(136, 56, 72, 24, 7).stroke({ width: 1.1, color: kindColor, alpha: 0.7 });
    const kindLabel = makeText(view.floorKindLabel, { size: 12, weight: 'bold', color: kindColor, anchor: 0.5 });
    kindLabel.position.set(172, 68);
    content.addChild(kindBadge, kindLabel);

    // 生命条与数值
    const hpX = 476;
    const hpY = 30;
    const hpW = 264;
    const hpRatio = clamp(view.hp / Math.max(1, view.maxHp), 0, 1);
    const hpLabel = makeText(`生命 ${Math.max(0, view.hp)} / ${Math.round(view.maxHp)}`, { size: 13.5, weight: 'bold', color: 0xff9c8a });
    hpLabel.position.set(hpX, hpY - 24);
    const hpBg = new Graphics();
    hpBg.roundRect(hpX, hpY, hpW, 16, 8).fill({ color: 0x1a1016, alpha: 0.95 });
    hpBg.roundRect(hpX, hpY, Math.max(6, hpW * hpRatio), 16, 8).fill(view.hp / Math.max(1, view.maxHp) <= 0.3 ? 0xff5548 : 0xc94b4b);
    hpBg.roundRect(hpX, hpY, hpW, 16, 8).stroke({ width: 1.2, color: 0xff8a7a, alpha: 0.45 });
    content.addChild(hpLabel, hpBg);

    const goldText = makeText(`金币 ${formatNumber(view.gold)}`, { size: 15, weight: 'bold', color: COLORS.gold });
    goldText.position.set(hpX + hpW + 22, hpY - 5);
    content.addChild(goldText);

    // 圣遗物栏：菱形印章 + 名称（多层时附层数）；7 枚以上收紧间距与字号，保证 10 枚也能单行排开。
    const relicLabel = makeText('圣遗物', { size: 12, color: COLORS.muted });
    relicLabel.position.set(914, 22);
    content.addChild(relicLabel);
    if (view.relics.length === 0) {
      const empty = makeText('暂无圣遗物', { size: 12, color: COLORS.dim });
      empty.position.set(930, 56);
      content.addChild(empty);
    }
    const relicCount = view.relics.length;
    const relicSpacing = relicCount > 7 ? 49 : 70;
    const relicSize = relicCount > 7 ? 26 : 30;
    view.relics.forEach((relic, index) => {
      const cx = 932 + index * relicSpacing;
      const seal = makeGlyphSeal(relic.glyph, relic.color, relicSize);
      seal.position.set(cx, 62);
      content.addChild(seal);
      const label = relic.stacks > 1 ? `${relic.name} ×${relic.stacks}` : relic.name;
      const name = makeText(label, { size: relicCount > 7 ? 9.5 : 10.5, color: COLORS.bone, anchor: [0.5, 0] });
      setText(name, label, relicSpacing - 2);
      name.position.set(cx, 80);
      content.addChild(name);
    });

    // 顶栏底部分隔线
    const line = new Graphics();
    line.moveTo(32, 106).lineTo(W - 32, 106).stroke({ width: 1.2, color: 0xffb347, alpha: 0.22 });
    content.addChild(line);
  }

  // 意图类型对应的展示颜色：攻击红、格挡冰蓝、增益橙、减益紫、状态琥珀、未知灰。
  private deckIntentColor(kind: string): number {
    if (kind === 'attack' || kind === 'attackMulti') return 0xff8a7a;
    if (kind === 'block') return COLORS.ice;
    if (kind === 'buff' || kind === 'charge') return 0xffb347;
    if (kind === 'debuff' || kind === 'discard') return 0xc58bff;
    if (kind === 'addStatus') return 0xffd27a;
    return COLORS.muted;
  }

  // 意图图标字符：按意图类型映射固定语义徽记，玩家无需阅读长文本即可分辨敌人下一步。
  private deckIntentGlyph(kind: string): string {
    if (kind === 'attack') return '攻';
    if (kind === 'attackMulti') return '连';
    if (kind === 'block') return '挡';
    if (kind === 'buff') return '强';
    if (kind === 'debuff') return '弱';
    if (kind === 'addStatus') return '塞';
    if (kind === 'charge') return '蓄';
    return '？';
  }

  // 创建牌组卡牌视觉：费用圆标、纹章、名称、类型/稀有度行、描述与快捷键角标；支持悬停抬升与点击。
  private makeDeckCard(
    card: DeckCardView,
    cardW: number,
    cardH: number,
    opts: { keyLabel?: string; onClick?: () => void; highlight?: boolean; onHover?: (hovered: boolean) => void } = {},
  ): Container {
    const root = new Container();
    const rarityColor = card.rarity >= 2 ? 0xffcf5c : card.rarity === 1 ? 0x5cb8ff : 0x9aa7bd;
    const edge = card.upgraded ? 0xffe2a1 : rarityColor;
    const neutral = card.typeName === '状态' || card.typeName === '诅咒';
    const fill = mixColor(0x121a2e, card.color, neutral ? 0.04 : 0.16);
    const frame = new Graphics();
    // 重绘卡框：默认细描边，悬停或手柄焦点时加粗并加亮。
    const drawFrame = (hovered: boolean): void => {
      frame.clear();
      frame.roundRect(0, 0, cardW, cardH, 10).fill({ color: fill, alpha: 0.98 });
      frame.roundRect(0, 0, cardW, cardH, 10).stroke({ width: hovered ? 2.6 : 1.8, color: edge, alpha: hovered || opts.highlight ? 1 : 0.72 });
      frame.roundRect(5, 5, cardW - 10, cardH - 10, 7).stroke({ width: 1, color: card.color, alpha: 0.24 });
      if (opts.highlight) frame.roundRect(-4, -4, cardW + 8, cardH + 8, 13).stroke({ width: 2, color: COLORS.goldBright, alpha: 0.8 });
    };
    drawFrame(false);
    root.addChild(frame);

    // 费用圆标：可出为暖金、不可出为暗红、状态/诅咒为灰。
    const orbColor = neutral ? 0x4a5468 : card.playable ? 0xffb347 : 0x5a2222;
    const orbTextColor = neutral ? COLORS.bone : card.playable ? 0x241206 : 0xff9c8a;
    const orb = new Graphics();
    orb.circle(20, 20, 17).fill({ color: orbColor, alpha: 0.98 });
    orb.circle(20, 20, 17).stroke({ width: 1.6, color: 0x0a0e1a, alpha: 0.55 });
    root.addChild(orb);
    const cost = makeText(card.costText, { size: 17, font: 'num', weight: 'bold', color: orbTextColor, anchor: 0.5 });
    cost.position.set(20, 20);
    root.addChild(cost);

    // 右上角快捷键角标
    if (opts.keyLabel) {
      const key = makeText(opts.keyLabel, { size: 11, font: 'num', weight: 'bold', color: COLORS.muted, anchor: [1, 0] });
      key.position.set(cardW - 9, 7);
      root.addChild(key);
    }

    // 纹章、名称与类型/稀有度行
    const wide = cardW >= 132;
    const sealSize = wide ? 44 : 36;
    const sealY = wide ? 56 : 50;
    const seal = makeGlyphSeal(card.glyph, card.color, sealSize);
    seal.position.set(cardW / 2, sealY);
    root.addChild(seal);
    const nameY = sealY + sealSize / 2 + 12;
    const name = makeText(card.name, { size: wide ? 15 : 13.5, font: 'display', weight: 'bold', color: COLORS.bone, anchor: 0.5 });
    setText(name, card.name, cardW - 14);
    name.position.set(cardW / 2, nameY);
    root.addChild(name);
    const sep = new Graphics();
    drawDivider(sep, cardW / 2, nameY + 17, cardW - 34, edge, 0.35);
    root.addChild(sep);
    const meta = makeText(card.rarityName ? `${card.typeName} · ${card.rarityName}` : card.typeName, { size: 10.5, color: rarityColor, anchor: 0.5 });
    meta.position.set(cardW / 2, nameY + 31);
    root.addChild(meta);
    const desc = makeText(card.desc, {
      size: wide ? 12 : 10.5,
      color: card.playable ? COLORS.bone : 0xb9c0cf,
      anchor: [0.5, 0],
      align: 'center',
      wrap: cardW - 16,
      lineHeight: wide ? 16 : 14,
    });
    desc.position.set(cardW / 2, nameY + 47);
    root.addChild(desc);
    if (!neutral && !card.playable) root.alpha = 0.74;

    if (opts.onClick) {
      let restY: number | null = null;
      root.eventMode = 'static';
      root.cursor = 'pointer';
      root.hitArea = new Rectangle(0, 0, cardW, cardH);
      root.on('pointerover', () => {
        if (opts.onHover) {
          opts.onHover(true);
        } else {
          if (restY === null) restY = root.y;
          root.y = restY - 8;
        }
        drawFrame(true);
      });
      root.on('pointerout', () => {
        if (opts.onHover) {
          opts.onHover(false);
        } else if (restY !== null) {
          root.y = restY;
          restY = null;
        }
        drawFrame(false);
      });
      root.on('pointertap', (event) => {
        event.stopPropagation();
        opts.onClick?.();
      });
    }
    return root;
  }

  // 解析牌组面板提示行：错误提示优先，其次为首分钟引导提示，最后回退键位页脚。
  private deckHintLine(view: DeckView): { line: string; color: number; weight: 'bold' | 'normal' } {
    if (view.hint) return { line: view.hint, color: 0xff8a7a, weight: 'bold' };
    if (view.coachTip) return { line: `引导 · ${view.coachTip}`, color: COLORS.goldBright, weight: 'bold' };
    return { line: view.footer, color: COLORS.muted, weight: 'normal' };
  }

  // 清空牌组战斗特效层并发起销毁，供重建牌组视图与关闭面板时调用。
  private clearDeckFx(): void {
    this.deckFx = [];
    this.deckFxLayer.removeChildren().forEach((child) => child.destroy({ children: true }));
  }

  // 生成确定性的特效随机数，避免视觉粒子使用全局随机导致不可复现。
  private nextDeckFxRand(): number {
    this.deckFxSeed = (Math.imul(this.deckFxSeed, 1664525) + 1013904223) >>> 0;
    return this.deckFxSeed / 4294967296;
  }

  // 在牌组战斗指定坐标生成上浮淡出的浮动文字（伤害、格挡、回复、击败等）。
  private spawnDeckFloat(x: number, y: number, text: string, color: number, size = 18): void {
    if (this.reducedMotion) return;
    const label = makeText(text, { size, font: 'display', weight: 'bold', color, anchor: 0.5, stroke: 0x05070f, strokeWidth: 4 });
    label.position.set(x, y);
    this.deckFxLayer.addChild(label);
    this.deckFx.push({
      node: label,
      kind: 'float',
      vx: (this.nextDeckFxRand() - 0.5) * 16,
      vy: -58,
      gravity: 70,
      life: 0,
      max: 0.85,
      spin: 0,
      scaleFrom: 0.8,
      scaleTo: 1.12,
      alpha: 1,
    });
  }

  // 在指定坐标生成一圈向四周飞散的菱形命中粒子。
  private spawnDeckBurst(x: number, y: number, color: number, count = 10): void {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + this.nextDeckFxRand() * 0.5;
      const speed = 70 + this.nextDeckFxRand() * 130;
      const size = 3 + this.nextDeckFxRand() * 3.5;
      const particle = new Graphics();
      particle.poly([0, -size, size, 0, 0, size, -size, 0]).fill({ color, alpha: 0.95 });
      particle.position.set(x, y);
      this.deckFxLayer.addChild(particle);
      this.deckFx.push({
        node: particle,
        kind: 'particle',
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        gravity: 260,
        life: 0,
        max: 0.42 + this.nextDeckFxRand() * 0.22,
        spin: (this.nextDeckFxRand() - 0.5) * 8,
        scaleFrom: 1,
        scaleTo: 0.4,
        alpha: 0.95,
      });
    }
  }

  // 在指定坐标生成扩散并淡出的施法/格挡光环。
  private spawnDeckRing(x: number, y: number, color: number): void {
    if (this.reducedMotion) return;
    const ring = new Graphics();
    ring.circle(0, 0, 22).stroke({ width: 3, color, alpha: 0.9 });
    ring.circle(0, 0, 12).stroke({ width: 1.4, color, alpha: 0.55 });
    ring.position.set(x, y);
    this.deckFxLayer.addChild(ring);
    this.deckFx.push({ node: ring, kind: 'ring', vx: 0, vy: 0, gravity: 0, life: 0, max: 0.34, spin: 1.6, scaleFrom: 0.6, scaleTo: 1.9, alpha: 0.9 });
  }

  // 在敌人立绘处生成弧光斩击残影，模拟英雄攻击命中。
  private spawnDeckSlash(x: number, y: number, color: number): void {
    if (this.reducedMotion) return;
    const slash = new Graphics();
    slash.arc(0, 0, 52, -1.25, 0.55).stroke({ width: 9, color, alpha: 0.9, cap: 'round' });
    slash.arc(0, 0, 44, -1.05, 0.35).stroke({ width: 3.5, color: 0xfff2d0, alpha: 0.85, cap: 'round' });
    slash.position.set(x - 12, y);
    this.deckFxLayer.addChild(slash);
    this.deckFx.push({ node: slash, kind: 'slash', vx: 34, vy: 0, gravity: 0, life: 0, max: 0.24, spin: 0.9, scaleFrom: 0.72, scaleTo: 1.18, alpha: 0.95 });
  }

  // 每帧驱动牌组角色待机与动作并推进短时特效；减少动效开启时保持静态画面。
  // 推进 21 点牌桌动效：发牌从上方滑入淡入、翻牌横向展开、结果横幅回弹放大；减少动效开启时直接落到终态。
  private updateGambleAnimations(dt: number): void {
    if (!this.gambleRoot.visible || (this.gambleCardAnims.length === 0 && !this.gambleBannerAnim)) return;
    this.gambleAnimT += dt;
    const reduced = this.reducedMotion;
    for (const anim of this.gambleCardAnims) {
      const dur = anim.mode === 'reveal' ? 0.18 : 0.24;
      const raw = reduced ? 1 : clamp((this.gambleAnimT - anim.delay) / dur, 0, 1);
      const ease = 1 - Math.pow(1 - raw, 3);
      if (anim.mode === 'reveal') {
        anim.node.scale.x = 0.25 + 0.75 * ease;
        anim.node.alpha = 0.45 + 0.55 * ease;
      } else {
        anim.node.y = anim.baseY - 42 * (1 - ease);
        anim.node.alpha = ease;
        const scale = 0.92 + 0.08 * ease;
        anim.node.scale.set(scale);
      }
    }
    if (this.gambleBannerAnim) {
      const raw = reduced ? 1 : clamp(this.gambleAnimT / 0.28, 0, 1);
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const ease = 1 + c3 * Math.pow(raw - 1, 3) + c1 * Math.pow(raw - 1, 2);
      this.gambleBannerAnim.node.scale.set(0.72 + 0.28 * ease);
      this.gambleBannerAnim.node.alpha = clamp(raw * 1.6, 0, 1);
    }
  }

  private updateDeckAnimations(dt: number): void {
    this.updateDeckHand(dt);
    if (this.reducedMotion) return;
    const time = this.elapsed;
    for (const actor of this.deckActors) actor.update(dt, time);
    for (let i = this.deckFx.length - 1; i >= 0; i -= 1) {
      const fx = this.deckFx[i];
      fx.life += dt;
      const p = clamp(fx.life / Math.max(0.001, fx.max), 0, 1);
      fx.node.x += fx.vx * dt;
      fx.node.y += fx.vy * dt;
      fx.vy += fx.gravity * dt;
      fx.node.rotation += fx.spin * dt;
      const eased = 1 - (1 - p) * (1 - p);
      const scale = fx.scaleFrom + (fx.scaleTo - fx.scaleFrom) * eased;
      fx.node.scale.set(scale);
      fx.node.alpha = fx.alpha * (p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.45));
      if (p >= 1) {
        fx.node.parent?.removeChild(fx.node);
        fx.node.destroy({ children: true });
        this.deckFx.splice(i, 1);
      }
    }
  }

  // 手牌扇形与悬停物理：悬停牌上浮 34px、放大 1.12 倍并转正，左右邻牌各让位 14px，其余牌保持扇形倾角。
  private updateDeckHand(dt: number): void {
    const cards = this.deckHandCards;
    if (cards.length === 0) return;
    const k = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 18);
    const hovered = this.deckHandHoverIndex;
    for (const entry of cards) {
      const isHovered = entry.index === hovered;
      let dx = 0;
      if (hovered >= 0 && !isHovered) {
        if (entry.index === hovered - 1) dx = -14;
        else if (entry.index === hovered + 1) dx = 14;
      }
      const tx = entry.baseX + dx;
      const ty = entry.baseY + (isHovered ? -34 : 0);
      const ts = isHovered ? 1.12 : 1;
      const tr = isHovered ? 0 : entry.baseRotation;
      entry.view.x += (tx - entry.view.x) * k;
      entry.view.y += (ty - entry.view.y) * k;
      const s = entry.view.scale.x + (ts - entry.view.scale.x) * k;
      entry.view.scale.set(s);
      entry.view.rotation += (tr - entry.view.rotation) * k;
    }
  }

  // 计算本帧相对上一帧的牌组战斗动作触发项，涵盖玩家出牌、回合交替、反伤、阵亡与阶段切换。
  private buildDeckTriggers(view: DeckView, prev: DeckBattleSnapshot): DeckCombatTrigger[] {
    const triggers: DeckCombatTrigger[] = [];
    if (prev.floor !== view.floor) return triggers;
    const turnChanged = prev.turn !== view.turn;
    const powersChanged = prev.powersKey !== view.powers.join('|');
    if (turnChanged) {
      // 回合交替：存活敌人依次出手；敌方生命/格挡下降视为反伤命中，阶段提升播放施法；玩家掉血触发受击，获得格挡/回血/能力触发施法。
      for (const enemy of view.enemies) {
        const old = prev.enemies[enemy.uid];
        if (!old) continue;
        const lost = old.hp + old.block - (enemy.hp + enemy.block);
        if (lost > 0) triggers.push({ kind: 'enemyHit', uid: enemy.uid, amount: Math.max(old.hp - enemy.hp, lost), color: 0xffcf5c });
        if (old.alive && !enemy.alive) triggers.push({ kind: 'enemyDead', uid: enemy.uid });
        if (enemy.phase > old.phase) triggers.push({ kind: 'enemyCast', uid: enemy.uid, text: '阶段 II', color: 0xff8a5c });
        if (enemy.alive) {
          // 上回合意图为攻击时播放前冲，增益/格挡/减益类意图改播施法动作。
          if (old.intentKind === 'attack' || old.intentKind === 'attackMulti') triggers.push({ kind: 'enemyAttack', uid: enemy.uid });
          else triggers.push({ kind: 'enemyCast', uid: enemy.uid, color: 0xffb347 });
        }
      }
      const lostHp = prev.playerHp - view.hp;
      if (lostHp > 0) triggers.push({ kind: 'heroHit', amount: lostHp, color: 0xff6b6b });
      const gainedBlock = view.block - prev.playerBlock;
      if (gainedBlock > 0) triggers.push({ kind: 'heroCast', text: `格挡 +${gainedBlock}`, color: 0x8fdcff });
      if (view.hp > prev.playerHp) triggers.push({ kind: 'heroCast', text: `回复 +${view.hp - prev.playerHp}`, color: 0x6fe08a });
      if (view.strength > prev.strength) triggers.push({ kind: 'heroCast', text: `力量 +${view.strength - prev.strength}`, color: 0xffb347 });
      if (powersChanged && view.strength <= prev.strength) triggers.push({ kind: 'heroCast', color: 0xc58bff });
    } else {
      // 同一回合内玩家出牌：敌人生命/格挡下降判定攻击命中，玩家格挡/回血/力量或能力变化播放施法。
      let attacked = false;
      for (const enemy of view.enemies) {
        const old = prev.enemies[enemy.uid];
        if (!old) continue;
        const lost = old.hp + old.block - (enemy.hp + enemy.block);
        if (lost > 0) {
          if (!attacked) {
            triggers.push({ kind: 'heroAttack' });
            attacked = true;
          }
          triggers.push({ kind: 'enemyHit', uid: enemy.uid, amount: Math.max(old.hp - enemy.hp, lost), color: 0xffd27a });
        }
        if (old.alive && !enemy.alive) triggers.push({ kind: 'enemyDead', uid: enemy.uid });
        if (enemy.phase > old.phase) triggers.push({ kind: 'enemyCast', uid: enemy.uid, text: '阶段 II', color: 0xff8a5c });
        if (enemy.strength > old.strength) triggers.push({ kind: 'enemyCast', uid: enemy.uid, text: `力量 +${enemy.strength - old.strength}`, color: 0xffb347 });
      }
      const gainedBlock = view.block - prev.playerBlock;
      if (gainedBlock > 0) triggers.push({ kind: 'heroCast', text: `格挡 +${gainedBlock}`, color: 0x8fdcff });
      if (view.hp > prev.playerHp) triggers.push({ kind: 'heroCast', text: `回复 +${view.hp - prev.playerHp}`, color: 0x6fe08a });
      if (view.strength > prev.strength) triggers.push({ kind: 'heroCast', text: `力量 +${view.strength - prev.strength}`, color: 0xffb347 });
      if (powersChanged) triggers.push({ kind: 'heroCast', color: 0xc58bff });
      // 能量消耗但没有任何伤害、格挡、回复或增益变化（过牌/消耗牌）：统一补一次施法动作。
      if (view.energy < prev.energy && !attacked && gainedBlock <= 0 && view.hp <= prev.playerHp && view.strength <= prev.strength && !powersChanged) {
        triggers.push({ kind: 'heroCast' });
      }
    }
    return triggers;
  }

  // 把本帧战斗触发项落到角色与特效上：攻击前冲、受击闪白、施法光环、阵亡倾倒及伤害/格挡浮字。
  private applyDeckTriggers(triggers: readonly DeckCombatTrigger[]): void {
    const heroX = 106;
    const heroY = 242;
    for (const trigger of triggers) {
      if (trigger.kind === 'heroAttack') {
        this.deckHeroActor?.playAttack();
        continue;
      }
      if (trigger.kind === 'heroCast') {
        this.deckHeroActor?.playCast();
        const color = trigger.color ?? 0x8fdcff;
        this.spawnDeckRing(heroX, heroY, color);
        if (trigger.text) this.spawnDeckFloat(heroX, heroY - 58, trigger.text, color, 16);
        continue;
      }
      if (trigger.kind === 'heroHit') {
        this.deckHeroActor?.playHit();
        this.spawnDeckBurst(heroX, heroY - 6, 0xff6b6b, 9);
        if (trigger.amount) this.spawnDeckFloat(heroX, heroY - 62, `-${Math.round(trigger.amount)}`, 0xff6b6b, 21);
        continue;
      }
      const actor = trigger.uid ? this.deckEnemyActorMap.get(trigger.uid) : undefined;
      const pos = trigger.uid ? this.deckEnemyCenters[trigger.uid] : undefined;
      if (trigger.kind === 'enemyHit') {
        actor?.playHit();
        const color = trigger.color ?? 0xffd27a;
        if (pos) {
          this.spawnDeckSlash(pos.x, pos.y, 0xfff0cf);
          this.spawnDeckBurst(pos.x, pos.y, color, 11);
          if (trigger.amount) this.spawnDeckFloat(pos.x, pos.y - 42, `-${Math.round(trigger.amount)}`, color, 23);
        }
        continue;
      }
      if (trigger.kind === 'enemyDead') {
        actor?.setDead(true);
        if (pos) {
          this.spawnDeckBurst(pos.x, pos.y, 0xc58bff, 18);
          this.spawnDeckRing(pos.x, pos.y, 0xffd27a);
          this.spawnDeckFloat(pos.x, pos.y - 44, '击败', COLORS.goldBright, 20);
        }
        continue;
      }
      if (trigger.kind === 'enemyAttack') {
        actor?.playAttack();
        continue;
      }
      if (trigger.kind === 'enemyCast') {
        actor?.playCast();
        if (pos) {
          this.spawnDeckRing(pos.x, pos.y, trigger.color ?? 0xffb347);
          if (trigger.text) this.spawnDeckFloat(pos.x, pos.y - 48, trigger.text, trigger.color ?? 0xffb347, 16);
        }
      }
    }
  }

  // 绘制牌组战斗阶段：顶栏、角色立绘与敌人区、玩家状态条、操作行、手牌行与底部提示。
  private rebuildDeckBattle(view: DeckView): void {
    const content = this.deckContent;
    const pick = (action: string): void => {
      this.deckPick?.(action);
    };
    this.drawDeckTopBar(view);

    // 记录当前视图快照并与上一帧比较，生成角色动作触发列表。
    const snapshot: DeckBattleSnapshot = {
      floor: view.floor,
      turn: view.turn,
      playerHp: view.hp,
      playerBlock: view.block,
      energy: view.energy,
      strength: view.strength,
      powersKey: view.powers.join('|'),
      enemies: {},
    };
    for (const enemy of view.enemies) {
      snapshot.enemies[enemy.uid] = { hp: enemy.hp, block: enemy.block, alive: enemy.alive, phase: enemy.phase, strength: enemy.strength, intentKind: enemy.intentKind };
    }
    const prev = this.deckPrevBattle;
    const triggers = prev && prev.floor === view.floor ? this.buildDeckTriggers(view, prev) : [];
    this.deckPrevBattle = snapshot;

    // ---- 英雄立绘：站在战斗区左侧，随每次出牌/回合交替播放前冲、施法、受击动作 ----
    const hero = buildDeckHero({ style: this.config.rules.combatStyle, scale: 1.05 });
    hero.view.position.set(106, 242);
    hero.view.eventMode = 'none';
    content.addChild(hero.view);
    this.deckHeroActor = hero;
    this.deckActors.push(hero);
    if (this.reducedMotion) hero.update(0, 0);

    // ---- 敌人区：居中一排，最多 4 只，每只 236×208，上方信息、中部立绘、下方血条/意图/状态 ----
    const enemyW = 236;
    const enemyH = 208;
    const enemyGap = 18;
    const enemies = view.enemies;
    const totalEnemyW = enemies.length * enemyW + Math.max(0, enemies.length - 1) * enemyGap;
    const enemyStartX = 720 - totalEnemyW / 2;
    const enemyTop = 109;
    const aliveCount = enemies.filter((enemy) => enemy.alive).length;
    enemies.forEach((enemy, index) => {
      const card = new Container();
      const cardX = enemyStartX + index * (enemyW + enemyGap);
      card.position.set(cardX, enemyTop);
      const color = enemy.isBoss ? 0xff8a5c : enemy.isElite ? 0x9b7bff : 0x9aa7bd;
      const bg = new Graphics();
      // 重绘敌人面板：存活时按选中目标高亮描边，阵亡时整体变暗。
      const drawEnemy = (hovered: boolean): void => {
        bg.clear();
        if (!enemy.alive) {
          bg.roundRect(0, 0, enemyW, enemyH, 12).fill({ color: 0x0c101a, alpha: 0.62 });
          bg.roundRect(0, 0, enemyW, enemyH, 12).stroke({ width: 1.2, color: COLORS.dim, alpha: 0.3 });
          return;
        }
        bg.roundRect(0, 0, enemyW, enemyH, 12).fill({ color: enemy.targeted ? 0x1a172c : 0x0e1526, alpha: 0.97 });
        bg.roundRect(0, 0, enemyW, enemyH, 12).stroke({
          width: enemy.targeted ? 2.6 : hovered ? 2 : 1.4,
          color: enemy.targeted ? COLORS.goldBright : color,
          alpha: enemy.targeted ? 1 : hovered ? 0.95 : 0.55,
        });
        if (enemy.targeted) bg.roundRect(4, 4, enemyW - 8, enemyH - 8, 9).stroke({ width: 1, color: COLORS.goldBright, alpha: 0.35 });
      };
      drawEnemy(false);
      card.addChild(bg);

      // 敌人立绘：按图鉴编号映射专属形象，单/双敌时适当放大；阵亡时直接倾倒压暗。
      const baseScale = enemy.isBoss ? 0.74 : enemy.isElite ? 0.7 : 0.68;
      const enemyScale = enemies.length <= 2 ? baseScale * 1.04 : baseScale;
      const actor = buildDeckEnemy({
        ...(enemy.defId ? { defId: enemy.defId } : {}),
        isBoss: enemy.isBoss,
        isElite: enemy.isElite,
        color,
        scale: enemyScale,
        phase: enemy.phase,
      });
      actor.view.position.set(enemyW / 2, 93);
      actor.view.eventMode = 'none';
      card.addChild(actor.view);
      this.deckActors.push(actor);
      this.deckEnemyActorMap.set(enemy.uid, actor);
      this.deckEnemyCenters[enemy.uid] = { x: cardX + enemyW / 2, y: enemyTop + 93 };
      if (!enemy.alive) actor.setDead(true);
      if (this.reducedMotion) actor.update(0, 0);

      const seal = makeGlyphSeal(enemy.glyph, color, 30, { dim: !enemy.alive });
      seal.position.set(24, 24);
      card.addChild(seal);
      const name = makeText(enemy.name, { size: 14.5, font: 'display', weight: 'bold', color: enemy.alive ? COLORS.bone : COLORS.dim, anchor: [0, 0.5] });
      setText(name, enemy.name, enemyW - 104);
      name.position.set(44, 16);
      card.addChild(name);
      const tag = enemy.isBoss ? (enemy.phase >= 2 ? '首领 · 阶段 II' : '首领') : enemy.isElite ? '精英' : '';
      if (tag) {
        const tagText = makeText(tag, { size: 10, weight: 'bold', color, anchor: [0, 0.5] });
        tagText.position.set(44, 34);
        card.addChild(tagText);
      }
      if (enemy.alive) {
        if (enemy.targeted) {
          const tagBg = new Graphics();
          tagBg.roundRect(enemyW - 52, 8, 42, 18, 6).fill({ color: COLORS.goldBright, alpha: 0.95 });
          const targetTag = makeText('目标', { size: 10.5, weight: 'bold', color: 0x241206, anchor: 0.5 });
          targetTag.position.set(enemyW - 31, 17);
          card.addChild(tagBg, targetTag);
        } else if (aliveCount > 1) {
          const tip = makeText('点选', { size: 10, color: COLORS.dim, anchor: [1, 0.5] });
          tip.position.set(enemyW - 12, 17);
          card.addChild(tip);
        }
      }

      if (enemy.alive) {
        // 生命条与数值（位于立绘脚下）
        const barX = 14;
        const barY = 155;
        const barW = enemyW - 28;
        const hpRatio = clamp(enemy.hp / Math.max(1, enemy.maxHp), 0, 1);
        const hpG = new Graphics();
        hpG.roundRect(barX, barY, barW, 13, 6.5).fill({ color: 0x1a1016, alpha: 0.95 });
        hpG.roundRect(barX, barY, Math.max(4, barW * hpRatio), 13, 6.5).fill(enemy.isBoss ? 0xd8583f : 0xc94b4b);
        hpG.roundRect(barX, barY, barW, 13, 6.5).stroke({ width: 1, color: 0xff8a7a, alpha: 0.4 });
        card.addChild(hpG);
        const hpText = makeText(`${Math.max(0, enemy.hp)} / ${enemy.maxHp}`, { size: 10.5, font: 'num', weight: 'bold', color: COLORS.bone, anchor: 0.5, stroke: 0x05070f, strokeWidth: 3 });
        hpText.position.set(enemyW / 2, barY + 6.5);
        card.addChild(hpText);
        // 意图徽标：固定语义图标 + 精确数值；致命时转红加粗并标注「致命」，与格挡徽标同一行。
        const intentColor = enemy.intentLethal ? 0xff5548 : this.deckIntentColor(enemy.intentKind);
        const intentW = enemy.block > 0 ? enemyW - 86 : enemyW - 28;
        const intentBg = new Graphics();
        intentBg.roundRect(14, 171, intentW, 22, 6).fill({ color: intentColor, alpha: enemy.intentLethal ? 0.28 : 0.14 });
        intentBg.roundRect(14, 171, intentW, 22, 6).stroke({ width: enemy.intentLethal ? 1.5 : 1, color: intentColor, alpha: enemy.intentLethal ? 0.95 : 0.6 });
        const glyphBox = new Graphics();
        glyphBox.roundRect(17, 174, 16, 16, 4).fill({ color: intentColor, alpha: 0.92 });
        const glyphText = makeText(this.deckIntentGlyph(enemy.intentKind), { size: 11, weight: 'bold', color: 0x140a08, anchor: 0.5 });
        glyphText.position.set(25, 182);
        const isAttackIntent = enemy.intentKind === 'attack' || enemy.intentKind === 'attackMulti';
        const intentHits = Math.max(1, Math.round(enemy.intentHits ?? 1));
        const intentMain = isAttackIntent
          ? `${Math.max(0, Math.round(enemy.intentDamage ?? 0))}${intentHits > 1 ? `×${intentHits}` : ''}`
          : enemy.intentLabel;
        const intentText = makeText(intentMain, {
          size: isAttackIntent ? 14.5 : 11,
          ...(isAttackIntent ? { font: 'num' as const } : {}),
          weight: 'bold',
          color: intentColor,
          anchor: [0, 0.5] as [number, number],
        });
        setText(intentText, intentMain, intentW - (isAttackIntent ? 56 : 34));
        intentText.position.set(39, 182);
        card.addChild(intentBg, glyphBox, glyphText, intentText);
        const intentSuffix = isAttackIntent ? (enemy.intentLethal ? '致命' : '伤害') : enemy.intentLethal ? '致命' : '';
        if (intentSuffix) {
          const suffixText = makeText(intentSuffix, { size: 10, weight: 'bold', color: enemy.intentLethal ? 0xff8a8a : COLORS.muted, anchor: [1, 0.5] });
          suffixText.position.set(14 + intentW - 8, 182);
          card.addChild(suffixText);
        }
        if (enemy.block > 0) {
          const blockG = new Graphics();
          blockG.roundRect(enemyW - 64, 172, 50, 20, 6).fill({ color: 0x12314a, alpha: 0.95 });
          blockG.roundRect(enemyW - 64, 172, 50, 20, 6).stroke({ width: 1, color: COLORS.ice, alpha: 0.7 });
          const blockText = makeText(`挡 ${enemy.block}`, { size: 10.5, weight: 'bold', color: COLORS.ice, anchor: 0.5 });
          blockText.position.set(enemyW - 39, 182);
          card.addChild(blockG, blockText);
        }
        // 状态层数行
        const status: string[] = [];
        if (enemy.strength > 0) status.push(`力量+${enemy.strength}`);
        if (enemy.vulnerable > 0) status.push(`易伤${enemy.vulnerable}`);
        if (enemy.weak > 0) status.push(`虚弱${enemy.weak}`);
        if (enemy.burn > 0) status.push(`灼伤${enemy.burn}`);
        const statusLine = status.length > 0 ? status.join(' · ') : '无状态';
        const statusText = makeText(statusLine, { size: 9.5, color: status.length > 0 ? COLORS.bone : COLORS.dim, anchor: 0.5 });
        setText(statusText, statusLine, enemyW - 20);
        statusText.position.set(enemyW / 2, 196);
        card.addChild(statusText);
        card.eventMode = 'static';
        card.cursor = 'pointer';
        card.hitArea = new Rectangle(0, 0, enemyW, enemyH);
        card.on('pointerover', () => drawEnemy(true));
        card.on('pointerout', () => drawEnemy(false));
        card.on('pointertap', (event) => {
          event.stopPropagation();
          pick(`target:${enemy.uid}`);
        });
      } else {
        const dead = makeText('已击败', { size: 15, font: 'display', weight: 'bold', color: COLORS.dim, anchor: 0.5 });
        dead.position.set(enemyW / 2, 178);
        card.addChild(dead);
      }
      content.addChild(card);
    });

    // 角色与特效就绪后播放本帧动作（英雄前冲、敌方受击/施法、阵亡倾倒、伤害与格挡浮字）。
    if (!this.reducedMotion) this.applyDeckTriggers(triggers);

    // ---- 玩家状态条：能量珠、格挡与增益、来袭伤害与能力、牌堆计数与回合数 ----
    const panelX = 180;
    const panelY = 320;
    const panelW = 1080;
    const panelH = 104;
    const panel = new Graphics();
    drawChamferPanel(panel, panelW, panelH, { cut: 14, fill: 0x0b1120, fillAlpha: 0.95, line: 0xffb347, lineAlpha: 0.35, accent: 0xffb347, accentAlpha: 0.5, innerLine: false });
    panel.position.set(panelX, panelY);
    content.addChild(panel);

    const orbG = new Graphics();
    const orbStep = 30;
    for (let i = 0; i < view.maxEnergy; i += 1) {
      const cx = 208 + i * orbStep;
      orbG.circle(cx, 350, 13).fill({ color: i < view.energy ? 0xffb347 : 0x1d2437, alpha: 0.98 });
      orbG.circle(cx, 350, 13).stroke({ width: 1.4, color: i < view.energy ? 0xffe2a1 : 0x3a4766, alpha: 0.85 });
    }
    content.addChild(orbG);
    const energyText = makeText(`能量 ${view.energy} / ${view.maxEnergy}`, { size: 11.5, weight: 'bold', color: COLORS.gold });
    energyText.position.set(208, 372);
    content.addChild(energyText);

    const blockText = makeText(`格挡 ${view.block}`, { size: 15.5, weight: 'bold', color: view.block > 0 ? COLORS.ice : COLORS.dim });
    blockText.position.set(404, 334);
    content.addChild(blockText);
    const buffParts: string[] = [];
    if (view.strength > 0) buffParts.push(`力量 +${view.strength}`);
    if (view.vulnerable > 0) buffParts.push(`易伤 ${view.vulnerable}`);
    if (view.weak > 0) buffParts.push(`虚弱 ${view.weak}`);
    const buffText = makeText(buffParts.length > 0 ? buffParts.join(' · ') : '无增益 / 减益', { size: 11.5, color: buffParts.length > 0 ? COLORS.bone : COLORS.dim });
    setText(buffText, buffParts.length > 0 ? buffParts.join(' · ') : '无增益 / 减益', 190);
    buffText.position.set(404, 364);
    content.addChild(buffText);

    const hpAfter = Math.max(0, view.hp - Math.max(0, view.incoming - view.block));
    const lethal = view.incoming > 0 && hpAfter <= 0;
    const incomingColor = view.incoming <= 0 ? 0x9be36b : lethal ? 0xff5548 : 0xffb347;
    const incomingLine =
      view.incoming <= 0
        ? '本回合没有来袭伤害'
        : `本回合来袭 ${view.incoming} 点${view.block > 0 ? ` · 格挡后掉血 ${Math.max(0, view.incoming - view.block)}` : ''}${lethal ? ' · 致命！' : ''}`;
    const incomingText = makeText(incomingLine, { size: 15, weight: 'bold', color: incomingColor });
    setText(incomingText, incomingLine, 380);
    incomingText.position.set(612, 334);
    content.addChild(incomingText);
    if (view.powers.length > 0) {
      const powerLine = `能力：${view.powers.join(' · ')}`;
      const powersText = makeText(powerLine, { size: 11, color: 0xc58bff, wrap: 370, lineHeight: 15 });
      powersText.position.set(612, 358);
      content.addChild(powersText);
    }

    const pileDraw = makeText(`抽牌堆 ${view.drawCount}`, { size: 12.5, weight: 'bold', color: COLORS.bone, anchor: [1, 0] });
    pileDraw.position.set(1244, 332);
    const pileRest = makeText(`弃牌堆 ${view.discardCount} · 消耗 ${view.exhaustCount}`, { size: 12, color: COLORS.muted, anchor: [1, 0] });
    pileRest.position.set(1244, 354);
    const turnText = makeText(`第 ${Math.max(1, view.turn)} 回合`, { size: 12, color: COLORS.gold, anchor: [1, 0] });
    turnText.position.set(1244, 376);
    content.addChild(pileDraw, pileRest, turnText);

    // ---- 操作行：左侧提示、右侧切换目标与结束回合按钮 ----
    const battleHint = this.deckHintLine(view);
    const hintText = makeText(battleHint.line, { size: 13, weight: battleHint.weight, color: battleHint.color, anchor: [0, 0.5] });
    setText(hintText, battleHint.line, 640);
    hintText.position.set(40, 462);
    content.addChild(hintText);

    const targetBtn = makeButton({ label: '切换目标', width: 132, height: 44, fontSize: 14, subLabel: 'Tab', onClick: () => pick('targetNext') });
    targetBtn.view.position.set(924, 440);
    content.addChild(targetBtn.view);
    const endBtn = makeButton({ label: '结束回合', width: 168, height: 44, fontSize: 16, primary: true, subLabel: '空格', onClick: () => pick('endTurn') });
    endBtn.view.position.set(1076, 440);
    content.addChild(endBtn.view);

    // ---- 手牌行：扇形排布 + 悬停抬升放大、邻牌让位；按张数自适应卡宽（5 张 164，10 张收窄到 112 仍不超出 1440） ----
    const hand = view.hand;
    const n = hand.length;
    const cardGap = 12;
    const cardH = 250;
    const cardW = clamp(Math.floor((1360 - cardGap * Math.max(0, n - 1)) / Math.max(1, n)), 112, 164);
    const handTotalW = n * cardW + Math.max(0, n - 1) * cardGap;
    const handStartX = 720 - handTotalW / 2;
    const handTop = 506;
    const handLayer = new Container();
    handLayer.eventMode = 'passive';
    content.addChild(handLayer);
    this.deckHandLayer = handLayer;
    this.deckHandCards = [];
    this.deckHandHoverIndex = -1;
    if (n === 0) {
      const empty = makeText('手牌已空 · 按空格或点击「结束回合」', { size: 16, color: COLORS.muted, anchor: 0.5 });
      empty.position.set(720, handTop + cardH / 2);
      content.addChild(empty);
    }
    hand.forEach((card, index) => {
      const fanT = n > 1 ? (index - (n - 1) / 2) / ((n - 1) / 2) : 0;
      const baseX = handStartX + index * (cardW + cardGap);
      const baseY = handTop + fanT * fanT * 10;
      const baseRotation = fanT * 0.045;
      const cardView = this.makeDeckCard(card, cardW, cardH, {
        keyLabel: index < 9 ? String(index + 1) : undefined,
        highlight: index === view.focusIndex,
        onHover: (hovered) => {
          if (hovered) {
            this.deckHandHoverIndex = index;
            // 悬停牌置顶，避免放大后被相邻卡面遮挡。
            if (this.deckHandLayer && cardView.parent === this.deckHandLayer) this.deckHandLayer.addChild(cardView);
          } else if (this.deckHandHoverIndex === index) {
            this.deckHandHoverIndex = -1;
          }
        },
        onClick: () => pick(`play:${card.uid}`),
      });
      cardView.pivot.set(cardW / 2, cardH / 2);
      cardView.position.set(baseX + cardW / 2, baseY + cardH / 2);
      cardView.rotation = baseRotation;
      handLayer.addChild(cardView);
      this.deckHandCards.push({ view: cardView, index, baseX: baseX + cardW / 2, baseY: baseY + cardH / 2, baseRotation });
    });

    // ---- 底部：键位提示与最近一条战斗日志 ----
    const footer = makeText(view.footer, { size: 11.5, color: COLORS.muted, anchor: 0.5 });
    footer.position.set(720, 780);
    content.addChild(footer);
    if (view.lastLog) {
      const log = makeText(view.lastLog, { size: 12, color: 0xc3ccdd, anchor: 0.5 });
      setText(log, view.lastLog, 1100);
      log.position.set(720, 806);
      content.addChild(log);
    }
  }

  // 绘制牌组奖励阶段：战斗胜利标题、金币/遗物奖励、三选一卡牌与跳过按钮。
  private rebuildDeckReward(view: DeckView): void {
    const reward = view.reward;
    if (!reward) return;
    const content = this.deckContent;
    const pick = (action: string): void => {
      this.deckPick?.(action);
    };
    this.drawDeckTopBar(view);
    const px = 220;
    const py = 120;
    const pw = 1000;
    const ph = 660;
    const panel = new Graphics();
    drawChamferPanel(panel, pw, ph, { cut: 18, fill: 0x0a1120, fillAlpha: 0.98, line: 0xffb347, lineAlpha: 0.6, accent: 0xffb347, accentAlpha: 0.85, innerLine: true });
    panel.position.set(px, py);
    content.addChild(panel);

    const title = makeText(`${reward.sourceLabel} · 三选一牌奖励`, { size: 26, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true, letterSpacing: 2 });
    title.position.set(px + 36, py + 18);
    content.addChild(title);
    const goldNote = reward.goldGained > 0 ? ` · 获得金币 +${reward.goldGained}` : '';
    const subLine = `第 ${view.floor} / ${view.totalFloors} 层 · 选择一张牌加入牌组${goldNote}`;
    const sub = makeText(subLine, { size: 13, color: COLORS.muted });
    setText(sub, subLine, pw - 72);
    sub.position.set(px + 38, py + 58);
    content.addChild(sub);

    let cardsTop = py + 92;
    // 奖励区圣遗物行：常规首掉与幸运额外掉落按行纵向排列，再根据行数下移卡牌区。
    const relicRows: Array<{ relic: DeckRewardRelicView; label: string }> = [];
    if (reward.relic) relicRows.push({ relic: reward.relic, label: '获得圣遗物' });
    if (reward.extraRelic) relicRows.push({ relic: reward.extraRelic, label: '幸运额外掉落' });
    relicRows.forEach((row, index) => {
      const relic = row.relic;
      const rowY = py + 92 + index * 50;
      const seal = makeGlyphSeal(relic.glyph, relic.color, 30);
      seal.position.set(px + 56, rowY + 20);
      content.addChild(seal);
      const relicName = makeText(`${row.label} · ${relic.name}${relic.stacks > 1 ? ` ×${relic.stacks}` : ''}`, { size: 15, weight: 'bold', color: relic.color });
      relicName.position.set(px + 82, rowY - 2);
      const relicDesc = makeText(relic.desc, { size: 12, color: COLORS.bone });
      setText(relicDesc, relic.desc, pw - 140);
      relicDesc.position.set(px + 82, rowY + 20);
      content.addChild(relicName, relicDesc);
    });
    if (relicRows.length > 0) cardsTop = py + 92 + relicRows.length * 50 + 4;

    const cardW = 180;
    const cardH = 272;
    const cardGap = 42;
    const total = reward.choices.length;
    const startX = 720 - (total * cardW + Math.max(0, total - 1) * cardGap) / 2;
    reward.choices.forEach((choice, index) => {
      const cardView = this.makeDeckCard(choice, cardW, cardH, {
        keyLabel: String(index + 1),
        highlight: index === reward.focusIndex,
        onClick: () => pick(`reward:${index}`),
      });
      cardView.position.set(startX + index * (cardW + cardGap), cardsTop);
      content.addChild(cardView);
    });

    const skipLabel = `跳过 · 获得 ${reward.skipGold} 金币`;
    // 手柄焦点移到「跳过」时同步高亮按钮，保证焦点位置与确认后的行为一致。
    const skipBtn = makeButton({
      label: skipLabel,
      width: 300,
      height: 46,
      fontSize: 15,
      primary: reward.focusIndex === reward.choices.length,
      subLabel: 'S',
      onClick: () => pick('skip'),
    });
    skipBtn.view.position.set(720 - 150, cardsTop + cardH + 18);
    content.addChild(skipBtn.view);

    const rewardHint = this.deckHintLine(view);
    const hintText = makeText(rewardHint.line, { size: 13, weight: rewardHint.weight, color: rewardHint.color, anchor: 0.5 });
    setText(hintText, rewardHint.line, pw - 80);
    hintText.position.set(720, py + ph - 36);
    content.addChild(hintText);
  }

  // 绘制牌组营地阶段：左侧休息块、右侧可升级牌列表（两列自适应行高）与底部提示。
  private rebuildDeckCamp(view: DeckView): void {
    const camp = view.camp;
    if (!camp) return;
    const content = this.deckContent;
    const pick = (action: string): void => {
      this.deckPick?.(action);
    };
    this.drawDeckTopBar(view);
    const px = 190;
    const py = 126;
    const pw = 1060;
    const ph = 648;
    const panel = new Graphics();
    drawChamferPanel(panel, pw, ph, { cut: 18, fill: 0x0a1120, fillAlpha: 0.98, line: 0x6fe08a, lineAlpha: 0.55, accent: 0x6fe08a, accentAlpha: 0.8, innerLine: true });
    panel.position.set(px, py);
    content.addChild(panel);

    const title = makeText(`营地 · 第 ${view.floor} / ${view.totalFloors} 层`, { size: 26, font: 'display', weight: 'bold', color: COLORS.goldBright, shadow: true, letterSpacing: 2 });
    title.position.set(px + 36, py + 18);
    content.addChild(title);
    const subLine = '篝火噼啪作响：休息回复生命，或磨砺一张牌——二选一，随后前往下一层。';
    const sub = makeText(subLine, { size: 13, color: COLORS.muted });
    setText(sub, subLine, pw - 72);
    sub.position.set(px + 38, py + 58);
    content.addChild(sub);

    // 左侧休息块
    const restX = px + 32;
    const restY = py + 92;
    const restW = 264;
    const restH = 300;
    const restPanel = new Graphics();
    drawChamferPanel(restPanel, restW, restH, { cut: 14, fill: 0x0c1c18, fillAlpha: 0.95, line: 0x6fe08a, lineAlpha: 0.5, accent: 0x6fe08a, accentAlpha: 0.7, innerLine: false });
    restPanel.position.set(restX, restY);
    content.addChild(restPanel);
    const restTitle = makeText('休息', { size: 22, font: 'display', weight: 'bold', color: 0x9be36b, letterSpacing: 2 });
    restTitle.position.set(restX + 24, restY + 14);
    content.addChild(restTitle);
    const restLine1 = makeText(`回复 ${camp.healAmount} 点生命`, { size: 14.5, weight: 'bold', color: COLORS.bone });
    restLine1.position.set(restX + 24, restY + 58);
    const restLine2 = makeText(`当前 ${camp.hp} / ${camp.maxHp}  →  休息后 ${camp.afterHealHp} / ${camp.maxHp}`, { size: 12, color: 0x9be36b });
    setText(restLine2, `当前 ${camp.hp} / ${camp.maxHp}  →  休息后 ${camp.afterHealHp} / ${camp.maxHp}`, restW - 40);
    restLine2.position.set(restX + 24, restY + 86);
    content.addChild(restLine1, restLine2);
    const restNote = makeText(
      camp.hp >= camp.maxHp ? '生命已满，休息不会溢出。' : camp.healAmount <= 0 ? '进阶压制了营地回复量。' : '休息会消耗本次营地机会。',
      { size: 11.5, color: COLORS.dim },
    );
    restNote.position.set(restX + 24, restY + 112);
    content.addChild(restNote);
    const restBtn = makeButton({ label: '休息', width: 210, height: 46, fontSize: 16, primary: camp.focusIndex === 0, subLabel: 'R', onClick: () => pick('rest') });
    restBtn.view.position.set(restX + 27, restY + 224);
    content.addChild(restBtn.view);

    // 右侧升级牌列表
    const listX = px + 320;
    const listW = pw - 320 - 30;
    const headerText = camp.candidates.length > 0 ? `升级一张牌（${camp.candidates.length} 张可选）` : '升级一张牌';
    const header = makeText(headerText, { size: 15, weight: 'bold', color: COLORS.gold });
    header.position.set(listX, py + 92);
    content.addChild(header);
    const candidates = camp.candidates;
    if (candidates.length === 0) {
      const none = makeText('牌组中没有可升级的牌，只能休息。', { size: 14, color: COLORS.muted });
      none.position.set(listX, py + 136);
      content.addChild(none);
    } else {
      const colGap = 16;
      const colW = Math.floor((listW - colGap) / 2);
      const rows = Math.ceil(candidates.length / 2);
      const top = py + 122;
      const availH = py + ph - top - 36;
      const rowH = clamp(Math.floor(availH / Math.max(1, rows)) - 6, 30, 54);
      const twoLine = rowH >= 44;
      candidates.forEach((candidate, index) => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        const root = new Container();
        root.position.set(listX + col * (colW + colGap), top + row * (rowH + 6));
        const focused = camp.focusIndex - 1 === index;
        const bg = new Graphics();
        // 重绘升级候选行：悬停或手柄焦点时加亮描边。
        const drawRow = (hovered: boolean): void => {
          bg.clear();
          bg.roundRect(0, 0, colW, rowH, 8).fill({ color: hovered || focused ? 0x1a2440 : 0x101a2c, alpha: 0.96 });
          bg.roundRect(0, 0, colW, rowH, 8).stroke({ width: hovered || focused ? 2 : 1.2, color: focused ? COLORS.goldBright : COLORS.gold, alpha: hovered || focused ? 0.95 : 0.4 });
        };
        drawRow(false);
        root.addChild(bg);
        const sealSize = twoLine ? 30 : 22;
        const seal = makeGlyphSeal(candidate.glyph, candidate.color, sealSize);
        seal.position.set(16 + sealSize / 2, rowH / 2);
        root.addChild(seal);
        const textX = 16 + sealSize + 10;
        if (twoLine) {
          const nameText = makeText(`${index + 1}. ${candidate.name}`, { size: 13.5, font: 'display', weight: 'bold', color: COLORS.bone });
          setText(nameText, `${index + 1}. ${candidate.name}`, colW - textX - 12);
          nameText.position.set(textX, 4);
          const afterText = makeText(`→ ${candidate.descAfter}`, { size: 11.5, color: 0x9be36b });
          setText(afterText, `→ ${candidate.descAfter}`, colW - textX - 12);
          afterText.position.set(textX, 25);
          root.addChild(nameText, afterText);
        } else {
          const line = `${index + 1}. ${candidate.name} → ${candidate.descAfter}`;
          const lineText = makeText(line, { size: 11.5, color: COLORS.bone });
          setText(lineText, line, colW - textX - 12);
          lineText.position.set(textX, rowH / 2 - 9);
          root.addChild(lineText);
        }
        root.eventMode = 'static';
        root.cursor = 'pointer';
        root.hitArea = new Rectangle(0, 0, colW, rowH);
        root.on('pointerover', () => drawRow(true));
        root.on('pointerout', () => drawRow(false));
        root.on('pointertap', (event) => {
          event.stopPropagation();
          pick(`upgrade:${candidate.uid}`);
        });
        content.addChild(root);
      });
    }

    const campHint = this.deckHintLine(view);
    const hintText = makeText(campHint.line, { size: 13, weight: campHint.weight, color: campHint.color, anchor: 0.5 });
    setText(hintText, campHint.line, pw - 80);
    hintText.position.set(720, py + ph - 34);
    content.addChild(hintText);
  }

  // 绘制牌组终局占位（正常流程会直接进入结算页，这里仅作兜底展示）。
  private rebuildDeckOutcome(view: DeckView): void {
    const content = this.deckContent;
    this.drawDeckTopBar(view);
    const win = view.phase === 'victory';
    const title = makeText(win ? '尖塔已登顶' : '倒在攀登途中', { size: 40, font: 'display', weight: 'bold', color: win ? COLORS.goldBright : 0xff8a7a, anchor: 0.5, shadow: true });
    title.position.set(720, 420);
    const summary = makeText(view.summary, { size: 15, color: COLORS.bone, anchor: 0.5 });
    summary.position.set(720, 476);
    content.addChild(title, summary);
  }

  // 构建图鉴与成就面板的静态外壳，内容区在每次切页时重绘。
  private buildCodex(): void {
    const root = this.codexRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.86 });
    root.addChild(back);
    const panel = new Container();
    panel.position.set(90, 56);
    const panelW = 1260;
    const panelH = 690;
    const pg = new Graphics();
    drawChamferPanel(pg, panelW, panelH, {
      cut: 20,
      fill: 0x0b1120,
      fillAlpha: 0.975,
      line: COLORS.gold,
      lineAlpha: 0.45,
      accent: COLORS.gold,
      accentAlpha: 0.8,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 12, 12, panelW - 24, panelH - 24, COLORS.gold, 0.55, 16);
    panel.addChild(pg);
    this.codexTitle = makeText('图鉴与成就', { size: 30, font: 'display', color: COLORS.goldBright, weight: 'bold', letterSpacing: 4 });
    this.codexTitle.position.set(36, 18);
    this.codexSubtitle = makeText('', { size: 13, color: COLORS.muted });
    this.codexSubtitle.position.set(38, 58);
    const closeBtn = makeMiniButton('关闭 Esc', 96, 30, () => this.actions.onCloseCodex(), { fontSize: 12 });
    closeBtn.view.position.set(panelW - 62, 34);
    this.codexTabs.position.set(38, 86);
    this.codexBody.position.set(40, 128);
    panel.addChild(this.codexTitle, this.codexSubtitle, closeBtn.view, this.codexTabs, this.codexBody);
    root.addChild(panel);
  }

  // 渲染指定分页的图鉴与成就卡片，并刷新分页标签高亮。
  private renderCodex(view: CodexView): void {
    setText(this.codexTitle, `图鉴与成就 · ${view.title}`);
    this.codexSubtitle.text = view.subtitle;
    this.codexTabs.removeChildren().forEach((child) => child.destroy({ children: true }));
    view.tabs.forEach((tab, index) => {
      const active = tab.id === view.tab;
      const btn = makeMiniButton(`${tab.glyph} ${tab.label}`, 88, 30, () => this.actions.onSelectCodexTab(tab.id as CodexTab), {
        fontSize: 12,
        active,
        color: active ? COLORS.goldBright : COLORS.gold,
      });
      btn.view.position.set(46 + index * 96, 15);
      this.codexTabs.addChild(btn.view);
    });
    const body = this.codexBody;
    body.removeChildren().forEach((child) => child.destroy({ children: true }));
    const bodyW = 1180;
    const bodyH = 542;
    const cols = Math.max(1, view.columns);
    const gapX = 12;
    const gapY = 10;
    const rows = Math.max(1, Math.ceil(view.cards.length / cols));
    const cardW = (bodyW - gapX * (cols - 1)) / cols;
    const cardH = Math.min(150, (bodyH - gapY * (rows - 1)) / rows);
    view.cards.forEach((card, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const holder = new Container();
      holder.position.set(col * (cardW + gapX), row * (cardH + gapY));
      const g = new Graphics();
      drawChamferPanel(g, cardW, cardH, {
        cut: 10,
        fill: card.locked ? 0x0b101c : 0x10182b,
        fillAlpha: 0.95,
        line: card.locked ? COLORS.line : card.color,
        lineAlpha: card.locked ? 0.5 : 0.55,
        accent: card.locked ? COLORS.line : card.color,
        accentAlpha: card.locked ? 0.4 : 0.85,
      });
      holder.addChild(g);
      const seal = makeGlyphSeal(card.glyph, card.locked ? COLORS.dim : card.color, Math.min(38, cardH - 24), { dim: card.locked });
      seal.position.set(30, Math.min(34, cardH / 2));
      holder.addChild(seal);
      const titleColor = card.locked ? COLORS.muted : card.color;
      const title = makeText('', { size: 14, weight: 'bold', color: titleColor });
      setText(title, card.title, cardW - 58);
      title.position.set(52, 9);
      holder.addChild(title);
      const sub = makeText('', { size: 10, color: card.locked ? COLORS.dim : COLORS.muted });
      setText(sub, card.subtitle, cardW - 58);
      sub.position.set(52, 28);
      holder.addChild(sub);
      const bodyTop = 48;
      const footerH = card.footer && cardH >= 90 ? 16 : 0;
      const maxLines = Math.max(1, Math.floor((cardH - bodyTop - footerH - 4) / 13));
      const charsPerLine = Math.max(8, Math.floor((cardW - 24) / 11.5));
      const rawBody = card.body.replace(/\n+/g, ' ').trim();
      const maxChars = charsPerLine * maxLines;
      const clipped = rawBody.length > maxChars ? `${rawBody.slice(0, Math.max(1, maxChars - 1))}…` : rawBody;
      const bodyText = makeText(clipped, {
        size: 10.5,
        color: card.locked ? COLORS.dim : COLORS.bone,
        wrap: cardW - 24,
        lineHeight: 13,
      });
      bodyText.position.set(12, bodyTop);
      holder.addChild(bodyText);
      if (footerH > 0) {
        const footer = makeText('', { size: 9.5, color: card.locked ? COLORS.dim : COLORS.goldDim, anchor: [1, 0.5] });
        setText(footer, card.footer, cardW - 24);
        footer.position.set(cardW - 12, cardH - 10);
        holder.addChild(footer);
      }
      body.addChild(holder);
    });
  }

  // 显示或刷新图鉴与成就界面。
  showCodex(view: CodexView): void {
    this.codexRoot.visible = true;
    this.renderCodex(view);
  }

  // 刷新当前图鉴分页内容。
  updateCodex(view: CodexView): void {
    if (this.codexRoot.visible) this.renderCodex(view);
  }

  // 关闭图鉴与成就界面。
  hideCodex(): void {
    this.codexRoot.visible = false;
  }

  // 构建开局序章遮罩，用于展示作品的开场独白。
  private buildIntro(): void {
    const root = this.introRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.92 });
    root.addChild(back);
    const glow = makeGlowSprite(this.textures.glow, COLORS.gold, 8, 0.12);
    glow.position.set(720, 360);
    root.addChild(glow);
    this.introOverline = makeText('', { size: 15, color: COLORS.gold, anchor: 0.5, letterSpacing: 6 });
    this.introOverline.position.set(720, 156);
    this.introTitle = makeText('', {
      size: 56,
      font: 'display',
      color: COLORS.goldBright,
      weight: 'bold',
      anchor: 0.5,
      letterSpacing: 8,
      stroke: 0x0b0704,
      strokeWidth: 6,
      shadow: true,
    });
    this.introTitle.position.set(720, 204);
    const lines = new Graphics();
    drawDivider(lines, 720, 262, 460, COLORS.gold, 0.5);
    this.introLines = makeText('', {
      size: 19,
      font: 'serif',
      color: COLORS.bone,
      anchor: [0.5, 0],
      align: 'center',
      wrap: 760,
      lineHeight: 34,
      shadow: true,
    });
    this.introLines.position.set(720, 296);
    this.introBtn = makeButton({
      label: '踏入征程',
      width: 250,
      height: 58,
      fontSize: 21,
      primary: true,
      subLabel: 'Enter',
      onClick: () => this.actions.onDismissIntro(),
    });
    this.introBtn.view.position.set(595, 596);
    const hint = makeText('按 Enter / 空格 或点击按钮继续', { size: 12, color: COLORS.dim, anchor: 0.5 });
    hint.position.set(720, 680);
    root.addChild(this.introOverline, this.introTitle, lines, this.introLines, this.introBtn.view, hint);
  }

  // 显示序章遮罩并填充作品开场文案。
  showIntro(view: IntroView): void {
    this.introOverline.text = view.overline;
    this.introTitle.text = view.title;
    // 开场独白可含多行：限制总高度为按钮上方的安全区，超出时缩小字号或截断，避免压住按钮。
    fitTextHeight(this.introLines, view.lines, 292, 19, 34, 14);
    this.introBtn.setLabel(view.cta || '踏入征程');
    this.introRoot.visible = true;
  }

  // 关闭序章遮罩。
  hideIntro(): void {
    this.introRoot.visible = false;
  }

  // 构建背包装备界面的静态外壳，内容区域每次打开或变更时重绘。
  private buildInventory(): void {
    const root = this.inventoryRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.8 });
    root.addChild(back);

    const panel = new Container();
    panel.position.set(90, 86);
    const pg = new Graphics();
    drawChamferPanel(pg, 1260, 638, {
      cut: 22,
      fill: 0x0a1020,
      fillAlpha: 0.975,
      line: COLORS.gold,
      lineAlpha: 0.45,
      accent: COLORS.gold,
      accentAlpha: 0.85,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 12, 12, 1236, 614, COLORS.gold, 0.65, 18);
    pg.moveTo(26, 78).lineTo(1234, 78).stroke({ width: 1, color: COLORS.gold, alpha: 0.25 });
    panel.addChild(pg);

    const title = makeText('行囊与装备', { size: 32, font: 'display', color: COLORS.goldBright, weight: 'bold', letterSpacing: 3, shadow: true });
    title.position.set(34, 14);
    // 副标题随自动穿戴状态动态刷新，说明当前掉落装备的去向与手动操作入口。
    this.inventorySubtitle = makeText('', { size: 13, color: COLORS.muted });
    this.inventorySubtitle.position.set(34, 52);
    panel.addChild(title, this.inventorySubtitle);

    const bestBtn = makeMiniButton('一键最优  F', 120, 34, () => this.actions.onEquipBest(), { fontSize: 13 });
    bestBtn.view.position.set(1064, 34);
    this.inventoryCloseBtn = makeMiniButton('关闭  B', 92, 34, () => this.actions.onCloseInventory(), { fontSize: 13 });
    this.inventoryCloseBtn.view.position.set(1188, 34);
    panel.addChild(bestBtn.view, this.inventoryCloseBtn.view);
    panel.addChild(this.inventoryBody);
    root.addChild(panel);
    // 拖拽层置于面板之上且不参与命中测试，避免幽灵或高亮拦截指针事件。
    this.inventoryDragLayer.eventMode = 'none';
    root.addChild(this.inventoryDragLayer);
    // 全屏命中区让指针在面板任意位置移动/松开时都能冒泡到背包根节点，用于拖拽跟随与落点结算。
    root.eventMode = 'static';
    root.hitArea = new Rectangle(0, 0, W, H);
    // 指针坐标经背包根节点换算到 1440×810 逻辑坐标，避免画布缩放或留黑边时拖拽幽灵与落点偏移。
    root.on('pointermove', (event) => {
      const local = event.getLocalPosition(this.inventoryRoot);
      this.updateInventoryDrag(local.x, local.y);
    });
    root.on('pointerup', (event) => {
      const local = event.getLocalPosition(this.inventoryRoot);
      this.finishInventoryDrag(local.x, local.y);
    });
  }

  // 记录背包装备按下起点；指针移动超过阈值后才激活拖拽，避免与点击选中冲突。
  private beginInventoryDrag(index: number, item: Item, x: number, y: number): void {
    if (!this.inventoryRoot.visible) return;
    this.cancelInventoryDrag();
    this.inventoryDrag = { index, item, startX: x, startY: y, active: false };
  }

  // 拖拽激活后创建跟随指针的装备幽灵，并高亮该装备对应部位的装备槽。
  private ensureInventoryDragVisuals(item: Item): void {
    if (this.inventoryGhost || !this.inventoryDrag) return;
    const rarity = this.rarityInfo(item.rarity);
    const slotMeta = this.slotInfo(item.slot);
    const ghost = new Container();
    ghost.eventMode = 'none';
    const bg = new Graphics();
    bg.roundRect(-92, -26, 184, 52, 10).fill({ color: 0x101a2e, alpha: 0.96 });
    bg.roundRect(-92, -26, 184, 52, 10).stroke({ width: 2.2, color: rarity.color, alpha: 0.95 });
    ghost.addChild(bg);
    const seal = makeGlyphSeal(slotMeta.glyph, rarity.color, 32);
    seal.position.set(-68, 0);
    ghost.addChild(seal);
    const name = makeText('', { size: 13, weight: 'bold', color: rarity.color });
    setText(name, item.name, 112);
    name.position.set(-44, -14);
    ghost.addChild(name);
    const tip = makeText('松手穿戴', { size: 11, color: COLORS.muted });
    tip.position.set(-44, 6);
    ghost.addChild(tip);
    ghost.alpha = 0.92;
    this.inventoryGhost = ghost;
    this.inventoryDragLayer.addChild(ghost);
    // 目标槽高亮：只框出与拖拽装备部位一致的装备槽，提示可穿戴落点。
    const rect = this.inventorySlotRects.find((entry) => entry.slot === item.slot);
    const glow = new Graphics();
    if (rect) {
      glow.roundRect(rect.x - 4, rect.y - 4, rect.w + 8, rect.h + 8, 13).stroke({ width: 3, color: COLORS.goldBright, alpha: 0.95 });
      glow.roundRect(rect.x - 8, rect.y - 8, rect.w + 16, rect.h + 16, 16).stroke({ width: 6, color: COLORS.goldBright, alpha: 0.22 });
    }
    this.inventoryDropGlow = glow;
    this.inventoryDragLayer.addChild(glow);
  }

  // 指针在背包界面移动时更新拖拽：超过 6px 激活幽灵，并让幽灵跟随指针。
  private updateInventoryDrag(x: number, y: number): void {
    const drag = this.inventoryDrag;
    if (!drag || !this.inventoryRoot.visible) return;
    if (!drag.active) {
      if (Math.hypot(x - drag.startX, y - drag.startY) < 6) return;
      drag.active = true;
      this.ensureInventoryDragVisuals(drag.item);
    }
    if (this.inventoryGhost) this.inventoryGhost.position.set(x, y);
  }

  // 指针松开时结算拖拽：落点位于装备栏区域内则穿戴该背包装备，否则取消并清理幽灵。
  private finishInventoryDrag(x: number, y: number): void {
    const drag = this.inventoryDrag;
    if (!drag) return;
    const active = drag.active;
    const index = drag.index;
    // 装备栏安全区以面板内当前装备列为准，允许落在任意槽位附近，统一换到该装备自己的部位。
    const inEquipArea = this.inventorySlotRects.some((rect) => x >= rect.x - 10 && x <= rect.x + rect.w + 10 && y >= rect.y - 10 && y <= rect.y + rect.h + 10);
    this.cancelInventoryDrag();
    if (active && inEquipArea) this.actions.onEquipIndex(index);
  }

  // 取消当前拖拽并销毁幽灵、高亮与拖拽状态，供界面刷新、关闭或取消时复用。
  private cancelInventoryDrag(): void {
    this.inventoryDrag = null;
    if (this.inventoryGhost) {
      this.inventoryDragLayer.removeChild(this.inventoryGhost);
      this.inventoryGhost.destroy({ children: true });
      this.inventoryGhost = null;
    }
    if (this.inventoryDropGlow) {
      this.inventoryDragLayer.removeChild(this.inventoryDropGlow);
      this.inventoryDropGlow.destroy();
      this.inventoryDropGlow = null;
    }
  }

  // 读取当前配置中的稀有度信息，非法索引回退到最低档。
  private rarityInfo(rarity: number) {
    const list = this.config.loot.rarities;
    const index = Math.max(0, Math.min(list.length - 1, Math.floor(rarity)));
    return list[index] ?? list[0];
  }

  // 读取当前配置中的装备部位名称、图标与主题色。
  private slotInfo(slot: SlotId) {
    return this.config.loot.slots[slot];
  }

  // 重绘背包界面：角色属性、六个装备槽、背包分页与选中物品对比。
  private renderInventory(view: InventoryView): void {
    // 重绘前先撤销未完成的拖拽，避免幽灵引用被销毁后仍被指针事件访问。
    this.cancelInventoryDrag();
    this.inventorySlotRects = [];
    // 副标题同时说明自动穿戴开关来源、套装保护与最低稀有度阈值，方便确认当前策略。
    const overrideText = view.autoEquipOverride === null
      ? `跟随默认(${view.autoEquipDefault ? '开' : '关'})`
      : `玩家覆盖(${view.autoEquipOverride ? '开' : '关'})`;
    setText(
      this.inventorySubtitle,
      `${view.autoEquipEnabled ? '自动穿戴开启' : '自动穿戴关闭'} · ${overrideText} · 套装保护${view.autoEquipGuardSet ? '开' : '关'} · 最低稀有度 ${view.autoEquipMinRarityLabel} · 拖拽/Enter 手动穿戴`,
      560,
    );
    const body = this.inventoryBody;
    body.removeChildren().forEach((child) => child.destroy({ children: true }));

    // 左列：角色属性
    const statsX = 28;
    const statsY = 86;
    const statsBg = new Graphics();
    drawChamferPanel(statsBg, 300, 544, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
    statsBg.position.set(statsX, statsY);
    body.addChild(statsBg);
    const statsTitle = makeText('角色属性', { size: 17, font: 'display', color: COLORS.gold, weight: 'bold', letterSpacing: 2 });
    statsTitle.position.set(statsX + 16, statsY + 12);
    const statsMeta = makeText(`Lv.${view.level}  ·  战力 ${view.power}`, { size: 12, color: COLORS.muted, anchor: [1, 0] });
    statsMeta.position.set(statsX + 284, statsY + 16);
    body.addChild(statsTitle, statsMeta);
    const lineG = new Graphics();
    // 紧凑 34px 行距为底部三行策略按钮留出空间，避免按钮越出属性列边界。
    STAT_ORDER.forEach((key, index) => {
      const y = statsY + 44 + index * 34;
      const label = makeText(STAT_META[key].label, { size: 13.5, color: COLORS.muted });
      label.position.set(statsX + 18, y);
      const value = makeText(formatPlayerStat(key, view.stats), { size: 14.5, color: COLORS.bone, weight: 'bold', anchor: [1, 0] });
      value.position.set(statsX + 282, y - 1);
      lineG.moveTo(statsX + 18, y + 22).lineTo(statsX + 282, y + 22).stroke({ width: 1, color: COLORS.line, alpha: 0.5 });
      body.addChild(label, value);
    });
    body.addChild(lineG);

    const autoLabel = view.autoSalvageBelow < 0 ? '关闭' : `≤${rarityLabel(view.autoSalvageBelow, this.config)}`;
    const filterRarityText = view.filterRarity < 0 ? '全部' : `≥${rarityLabel(view.filterRarity, this.config)}`;
    const filterSlotText = view.filterSlot === 'all' ? '全部' : this.slotInfo(view.filterSlot).label;
    // 第一行：自动穿戴开关、恢复跟随作品默认、套装保护；三个按钮均收在属性列 300px 宽度内。
    const autoEquipBtn = makeMiniButton(`自动穿戴:${view.autoEquipEnabled ? '开' : '关'}`, 96, 24, () => this.actions.onToggleAutoEquip(), { fontSize: 10 });
    autoEquipBtn.view.position.set(statsX + 56, statsY + 424);
    const followDefault = view.autoEquipOverride === null;
    const resetBtn = makeMiniButton(followDefault ? '已跟随默认' : '跟随默认', 72, 24, () => this.actions.onResetAutoEquip(), { fontSize: 10, disabled: followDefault, active: followDefault });
    resetBtn.view.position.set(statsX + 144, statsY + 424);
    const guardBtn = makeMiniButton(`套装保护:${view.autoEquipGuardSet ? '开' : '关'}`, 112, 24, () => this.actions.onToggleAutoEquipGuard(), { fontSize: 10, active: view.autoEquipGuardSet });
    guardBtn.view.position.set(statsX + 240, statsY + 424);
    // 第二行：自动分解、稀有度筛选与部位筛选。
    const autoBtn = makeMiniButton(`分解:${autoLabel}`, 92, 24, () => this.actions.onCycleAutoSalvage(), { fontSize: 10 });
    autoBtn.view.position.set(statsX + 54, statsY + 458);
    const rarityFilterBtn = makeMiniButton(`稀有:${filterRarityText}`, 92, 24, () => this.actions.onCycleFilterRarity(), { fontSize: 10 });
    rarityFilterBtn.view.position.set(statsX + 150, statsY + 458);
    const slotFilterBtn = makeMiniButton(`部位:${filterSlotText}`, 92, 24, () => this.actions.onCycleFilterSlot(), { fontSize: 10 });
    slotFilterBtn.view.position.set(statsX + 246, statsY + 458);
    // 第三行：自动穿戴最低稀有度阈值；启用定向套装时与定向套装切换并列。
    const minRarityBtn = makeMiniButton(`自动穿≥${view.autoEquipMinRarityLabel}`, view.targetFarmEnabled ? 108 : 132, 24, () => this.actions.onCycleAutoEquipMinRarity(), { fontSize: 10, active: view.autoEquipMinRarity >= 0 });
    if (view.targetFarmEnabled) {
      const targetBtn = makeMiniButton(`定向套装:${view.targetSetLabel}  T`, 172, 24, () => this.actions.onCycleTargetSet(), { fontSize: 10 });
      targetBtn.view.position.set(statsX + 94, statsY + 492);
      minRarityBtn.view.position.set(statsX + 238, statsY + 492);
      body.addChild(targetBtn.view, minRarityBtn.view);
    } else {
      minRarityBtn.view.position.set(statsX + 150, statsY + 492);
      body.addChild(minRarityBtn.view);
    }
    body.addChild(autoEquipBtn.view, resetBtn.view, guardBtn.view, autoBtn.view, rarityFilterBtn.view, slotFilterBtn.view);

    // 中列：当前装备
    const eqX = 344;
    const eqBg = new Graphics();
    drawChamferPanel(eqBg, 360, 544, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
    eqBg.position.set(eqX, statsY);
    body.addChild(eqBg);
    const eqTitle = makeText('当前装备', { size: 17, font: 'display', color: COLORS.gold, weight: 'bold', letterSpacing: 2 });
    eqTitle.position.set(eqX + 16, statsY + 12);
    body.addChild(eqTitle);
    const slotStartY = statsY + 44;
    const slotStep = 79;
    const slotCardH = 73;
    SLOT_ORDER.forEach((slot, index) => {
      const item = view.equipped[slot] ?? null;
      const slotMeta = this.slotInfo(slot);
      const card = new Container();
      card.position.set(eqX + 12, slotStartY + index * slotStep);
      // 记录装备槽在界面根坐标中的矩形，供拖拽背包装备时判定落点与高亮。
      this.inventorySlotRects.push({
        slot,
        x: 90 + eqX + 12,
        y: 86 + statsY + 44 + index * slotStep,
        w: 336,
        h: slotCardH,
      });
      const cg = new Graphics();
      const rarityColor = item ? this.rarityInfo(item.rarity).color : COLORS.dim;
      drawChamferPanel(cg, 336, slotCardH, {
        cut: 10,
        fill: 0x10182b,
        fillAlpha: 0.94,
        line: item ? rarityColor : COLORS.line,
        lineAlpha: item ? 0.55 : 0.45,
        accent: item ? rarityColor : COLORS.line,
        accentAlpha: item ? 0.8 : 0.4,
      });
      card.addChild(cg);
      const seal = makeGlyphSeal(slotMeta.glyph, item ? rarityColor : slotMeta.color, 42, { dim: !item });
      seal.position.set(30, 37);
      card.addChild(seal);
      const slotText = makeText(`${slotMeta.label}${item ? ` · Lv.${item.level}` : ''}`, { size: 10, color: COLORS.muted });
      slotText.position.set(58, 6);
      card.addChild(slotText);
      // 部位锁定按钮：位于卡片右上角，锁定后自动穿戴不会替换该部位。
      const locked = view.lockedSlots.includes(slot);
      const lockBtn = makeMiniButton(locked ? '已锁' : '锁定', 42, 22, () => this.actions.onToggleSlotLock(slot), {
        fontSize: 10,
        active: locked,
        color: locked ? COLORS.goldBright : COLORS.muted,
      });
      lockBtn.view.position.set(310, 19);
      card.addChild(lockBtn.view);
      const scoreText = item ? makeText(`战力 ${item.score}`, { size: 11, color: COLORS.gold, anchor: [1, 0] }) : null;
      const nameText = makeText('', { size: 15, font: 'display', color: item ? rarityColor : COLORS.dim, weight: 'bold' });
      // 名称右侧为战力与锁定按钮留出空间，超长装备名自动截断。
      setText(nameText, item ? item.name : '未装备', scoreText ? 284 - 58 - scoreText.width - 8 : 226);
      nameText.position.set(58, 20);
      card.addChild(nameText);
      if (item && scoreText) {
        scoreText.position.set(284, 10);
        const summary = makeText('', { size: 11, color: COLORS.bone });
        setText(summary, itemSummary(item, 2), 252);
        summary.alpha = 0.85;
        summary.position.set(58, 45);
        card.addChild(scoreText, summary);
      } else {
        const empty = makeText('前往背包挑选一件装备', { size: 11, color: COLORS.dim });
        empty.position.set(58, 44);
        card.addChild(empty);
      }
      body.addChild(card);
    });

    // 右列：背包
    const bagX = 720;
    const bagBg = new Graphics();
    drawChamferPanel(bagBg, 528, 544, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
    bagBg.position.set(bagX, statsY);
    body.addChild(bagBg);
    const bagTitle = makeText('背包', { size: 17, font: 'display', color: COLORS.gold, weight: 'bold', letterSpacing: 2 });
    bagTitle.position.set(bagX + 16, statsY + 12);
    const bagCount = makeText(`${view.bag.length} / ${this.config.loot.bagCap}`, { size: 13, color: COLORS.muted });
    bagCount.position.set(bagX + 68, statsY + 16);
    body.addChild(bagTitle, bagCount);

    if (view.pageCount > 1) {
      const prev = makeMiniButton('‹', 28, 24, () => this.actions.onBagPage(-1), { fontSize: 16, disabled: view.page <= 0 });
      prev.view.position.set(bagX + 386, statsY + 22);
      const next = makeMiniButton('›', 28, 24, () => this.actions.onBagPage(1), { fontSize: 16, disabled: view.page >= view.pageCount - 1 });
      next.view.position.set(bagX + 500, statsY + 22);
      const pageText = makeText(`${view.page + 1} / ${view.pageCount}`, { size: 12, color: COLORS.bone, anchor: 0.5 });
      pageText.position.set(bagX + 443, statsY + 22);
      body.addChild(prev.view, next.view, pageText);
    }

    const gridX = bagX + 14;
    const gridY = statsY + 42;
    const cardW = 244;
    const cardH = 56;
    const rowStep = 62;
    const startIndex = view.page * ITEMS_PER_PAGE;
    const visibleItems = view.bag.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    if (view.bag.length === 0) {
      const emptySeal = makeGlyphSeal('空', COLORS.dim, 58, { dim: true });
      emptySeal.position.set(bagX + 264, statsY + 224);
      body.addChild(emptySeal);
      const emptyTitle = makeText('背包空空如也', { size: 20, font: 'display', color: COLORS.muted, anchor: 0.5 });
      emptyTitle.position.set(bagX + 264, statsY + 280);
      const emptySub = makeText('击败怪物，掉落的战利品会收进这里。', { size: 13, color: COLORS.dim, anchor: 0.5 });
      emptySub.position.set(bagX + 264, statsY + 310);
      body.addChild(emptyTitle, emptySub);
    }

    visibleItems.forEach((item, localIndex) => {
      const globalIndex = startIndex + localIndex;
      const col = localIndex % 2;
      const row = Math.floor(localIndex / 2);
      const selected = globalIndex === view.selectedIndex;
      const rarity = this.rarityInfo(item.rarity);
      const slotMeta = this.slotInfo(item.slot);
      const equipped = view.equipped[item.slot] ?? null;
      const isUpgrade = !equipped || item.score > equipped.score;
      const card = new Container();
      card.position.set(gridX + col * (cardW + 12), gridY + row * rowStep);
      card.eventMode = 'static';
      card.cursor = 'pointer';
      const cg = new Graphics();
      drawChamferPanel(cg, cardW, cardH, {
        cut: 8,
        fill: selected ? 0x1b2944 : 0x10182b,
        fillAlpha: 0.96,
        line: selected ? COLORS.goldBright : rarity.color,
        lineAlpha: selected ? 1 : 0.42,
        accent: rarity.color,
        accentAlpha: selected ? 1 : 0.7,
      });
      card.addChild(cg);
      const seal = makeGlyphSeal(slotMeta.glyph, rarity.color, 32);
      seal.position.set(26, 28);
      card.addChild(seal);
      const badge = isUpgrade
        ? makeText(equipped ? `↑ ${item.score - equipped.score}` : '可装备', { size: 12, color: COLORS.green, weight: 'bold', anchor: [1, 0] })
        : null;
      const nameText = makeText('', { size: 13, color: rarity.color, weight: 'bold' });
      setText(nameText, item.name, badge ? cardW - 10 - 48 - badge.width - 6 : cardW - 58);
      nameText.position.set(48, 11);
      card.addChild(nameText);
      const infoText = makeText(`Lv.${item.level}  ·  战力 ${item.score}`, { size: 12, color: COLORS.muted });
      infoText.position.set(48, 31);
      card.addChild(infoText);
      if (badge) {
        badge.position.set(cardW - 10, 9);
        card.addChild(badge);
      }
      card.on('pointerover', () => {
        if (!selected) {
          cg.clear();
          drawChamferPanel(cg, cardW, cardH, {
            cut: 8,
            fill: 0x1a2742,
            fillAlpha: 0.98,
            line: rarity.color,
            lineAlpha: 0.95,
            accent: rarity.color,
            accentAlpha: 1,
          });
        }
      });
      card.on('pointerout', () => {
        if (!selected) {
          cg.clear();
          drawChamferPanel(cg, cardW, cardH, {
            cut: 8,
            fill: 0x10182b,
            fillAlpha: 0.96,
            line: rarity.color,
            lineAlpha: 0.42,
            accent: rarity.color,
            accentAlpha: 0.7,
          });
        }
      });
      card.on('pointerdown', (event) => {
        event.stopPropagation();
        const local = event.getLocalPosition(this.inventoryRoot);
        this.beginInventoryDrag(globalIndex, item, local.x, local.y);
      });
      card.on('pointertap', (event) => {
        event.stopPropagation();
        this.actions.onBagSelect(globalIndex);
      });
      body.addChild(card);
    });

    // 底部选中物品详情与操作按钮
    const detailY = statsY + 418;
    const sep = new Graphics();
    sep.moveTo(bagX + 14, detailY).lineTo(bagX + 514, detailY).stroke({ width: 1, color: COLORS.line, alpha: 0.7 });
    body.addChild(sep);

    const selectedItem = view.selectedIndex >= 0 && view.selectedIndex < view.bag.length ? view.bag[view.selectedIndex] : null;
    if (selectedItem) {
      const rarity = this.rarityInfo(selectedItem.rarity);
      const slotMeta = this.slotInfo(selectedItem.slot);
      const equipped = view.equipped[selectedItem.slot] ?? null;
      const diff = selectedItem.score - (equipped?.score ?? 0);
      const compareRaw = !equipped
        ? `当前：未装备 · 战力 +${selectedItem.score}`
        : `当前：${equipped.name}(战力 ${equipped.score}) → 选中 ${selectedItem.score} · ${diff > 0 ? `战力 +${diff}` : diff === 0 ? '战力持平' : `战力 ${diff}`}`;
      const compareText = makeText('', { size: 11, color: !equipped || diff > 0 ? COLORS.green : diff === 0 ? COLORS.gold : COLORS.muted, anchor: [1, 0] });
      setText(compareText, compareRaw, 300);
      compareText.position.set(bagX + 510, detailY + 9);
      body.addChild(compareText);
      const head = makeText('', { size: 13, color: rarity.color, weight: 'bold' });
      setText(head, `选中 [${rarity.name}] ${selectedItem.name} · ${slotMeta.label} Lv.${selectedItem.level}`, Math.max(150, 484 - compareText.width));
      head.position.set(bagX + 16, detailY + 8);
      body.addChild(head);
      const diffParts: string[] = [];
      for (const key of STAT_ORDER) {
        const nextValue = selectedItem.stats[key] ?? 0;
        const currentValue = equipped?.stats[key] ?? 0;
        const delta = nextValue - currentValue;
        if (Math.abs(delta) < 0.00001) continue;
        const meta = STAT_META[key];
        const deltaText = meta.percent
          ? `${delta > 0 ? '+' : ''}${(delta * 100).toFixed(1)}%`
          : `${delta > 0 ? '+' : ''}${Math.round(delta)}`;
        diffParts.push(`${meta.label} ${deltaText}`);
      }
      const diffText = makeText(
        equipped
          ? diffParts.length > 0
            ? `属性差：${diffParts.slice(0, 6).join(' · ')}${diffParts.length > 6 ? ` 等 ${diffParts.length} 项` : ''}`
            : '属性差：与当前装备完全一致'
          : '当前部位尚未装备，选中后即可获得全部属性。',
        { size: 11, color: diffParts.some((part) => !part.endsWith('-')) ? COLORS.bone : COLORS.muted, wrap: 500, lineHeight: 15 },
      );
      diffText.position.set(bagX + 16, detailY + 25);
      body.addChild(diffText);
      const lines = itemStatLines(selectedItem);
      // 传奇词缀与套装进度随选中装备展示，完整效果说明收录在图鉴·装备页。
      const extraParts: string[] = [];
      const affixDef = getLegendaryAffix(selectedItem.affixId);
      if (affixDef) extraParts.push(`词缀「${affixDef.name}」`);
      const setDef = getItemSet(selectedItem.setId);
      if (setDef) {
        const pieces = countSetPieces(view.equipped)[setDef.id];
        const tier = activeSetTier(view.equipped, setDef.id);
        const activeTierDef = setDef.tiers.find((item) => item.pieces === tier);
        const nextTierDef = setDef.tiers.find((item) => item.pieces > pieces);
        let setLine = `套装「${setDef.name}」${Math.min(pieces, 5)}/5`;
        if (activeTierDef) setLine += ` · 已激活「${activeTierDef.name}」`;
        if (nextTierDef) setLine += ` · 下一档 ${nextTierDef.pieces} 件「${nextTierDef.name}」`;
        extraParts.push(setLine);
      }
      // 铁匠重铸信息随选中装备展示：费用、本局剩余次数与开启状态。
      const reforgeLine = view.reforgeEnabled
        ? `铁匠重铸：${view.reforgeCost} 金（本局剩余 ${view.reforgeLeft} 次，按 R 重掷词条）`
        : '铁匠重铸：未开启或本局次数已用尽';
      const statsRaw = `选中属性：${lines.join('  ·  ')}${extraParts.length > 0 ? `\n${extraParts.join('\n')}` : ''}\n${reforgeLine}`;
      const statsText = makeText(statsRaw, { size: 11, color: extraParts.length > 0 ? COLORS.bone : COLORS.muted, wrap: 496, lineHeight: 13 });
      // 属性差文本行数会随词条数量变化，属性摘要紧随其后避免长文本重叠；说明区采用整列宽度，避免与操作按钮互相遮挡。
      statsText.position.set(bagX + 16, detailY + 25 + diffText.height + 2);
      body.addChild(statsText);

      // 选中装备的操作按钮固定在面板顶部操作栏（标题与一键最优之间），详情区全部留给属性与词缀说明。
      const equipBtn = makeMiniButton('装备 Enter', 84, 32, () => this.actions.onEquipSelected(), { fontSize: 11 });
      equipBtn.view.position.set(650, 51);
      const reforgeBtn = makeMiniButton('重铸 R', 82, 32, () => this.actions.onReforgeSelected(), {
        fontSize: 11,
        color: 0xffe2a1,
        disabled: !view.reforgeEnabled || view.gold < view.reforgeCost,
      });
      reforgeBtn.view.position.set(746, 51);
      const salvageBtn = makeMiniButton(`分解 +${salvageValue(selectedItem)}`, 90, 32, () => this.actions.onSalvageSelected(), {
        fontSize: 11,
        color: 0xffc1b8,
      });
      salvageBtn.view.position.set(856, 51);
      body.addChild(equipBtn.view, reforgeBtn.view, salvageBtn.view);
    } else {
      const hint = makeText('选择一件背包装备即可查看当前装备对比与属性差；按 F 一键换上各部位最高战力，左下角可切换自动穿戴、自动分解与掉落筛选。', {
        size: 12,
        color: COLORS.muted,
        wrap: 500,
        lineHeight: 17,
      });
      hint.position.set(bagX + 16, detailY + 20);
      body.addChild(hint);
    }
  }

  // 构建暂停界面与操作按钮。
  private buildPause(): void {
    const root = this.pauseRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.76 });
    root.addChild(back);

    const panel = new Container();
    panel.position.set(460, 146);
    // 作品试玩模式额外提供返回工坊按钮，面板相应加高以留出底部安全边距。
    const pausePanelH = this.workspace ? 574 : 560;
    const pg = new Graphics();
    drawChamferPanel(pg, 520, pausePanelH, {
      cut: 20,
      fill: 0x0b1120,
      fillAlpha: 0.97,
      line: COLORS.gold,
      lineAlpha: 0.45,
      accent: COLORS.gold,
      accentAlpha: 0.8,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 12, 12, 496, pausePanelH - 24, COLORS.gold, 0.55, 16);
    panel.addChild(pg);

    const title = makeText('征战暂停', { size: 40, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 6, shadow: true });
    title.position.set(260, 50);
    const sub = makeText('余烬未熄，深渊仍在等待。', { size: 14, font: 'serif', color: COLORS.muted, anchor: 0.5, letterSpacing: 2 });
    sub.position.set(260, 96);
    const line = new Graphics();
    drawDivider(line, 260, 124, 380, COLORS.gold, 0.45);
    panel.addChild(title, sub, line);

    const labels = ['当前波次', '等级', '击杀', '金币', '战力', '用时'];
    labels.forEach((label, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const cx = 110 + col * 150;
      const cy = 152 + row * 72;
      const labelText = makeText(label, { size: 12, color: COLORS.muted, anchor: 0.5 });
      labelText.position.set(cx, cy);
      const valueText = makeText('-', { size: 22, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5 });
      valueText.position.set(cx, cy + 26);
      panel.addChild(labelText, valueText);
      this.pauseStats.push(valueText);
      this.pauseStatLabels.push(labelText);
    });

    // 挑战模式暂停时在统计区与按钮之间展示当前生效词缀与评级，其他玩法隐藏该行。
    this.pauseModifiersText = makeText('', { size: 11, color: COLORS.muted, anchor: 0.5 });
    this.pauseModifiersText.position.set(260, 276);
    this.pauseModifiersText.visible = false;
    panel.addChild(this.pauseModifiersText);

    this.pauseResumeBtn = makeButton({ label: '继续战斗', width: 360, height: 46, primary: true, subLabel: 'Esc', onClick: () => this.actions.onResume() });
    this.pauseResumeBtn.view.position.set(80, 292);
    const restart = makeButton({ label: '重新开始', width: 360, height: 38, fontSize: 17, onClick: () => this.actions.onRestart() });
    restart.view.position.set(80, 346);
    const codexBtn = makeButton({ label: '图鉴与成就', width: 360, height: 38, fontSize: 17, onClick: () => this.actions.onOpenCodex() });
    codexBtn.view.position.set(80, 390);
    const toTitle = makeButton({ label: '返回标题', width: 360, height: 38, fontSize: 17, onClick: () => this.actions.onReturnTitle() });
    toTitle.view.position.set(80, 434);
    this.pauseSoundBtn = makeButton({ label: '音效：开启  [M]', width: 360, height: 36, fontSize: 15, onClick: () => this.actions.onToggleMute() });
    this.pauseSoundBtn.view.position.set(80, 478);
    this.pauseSoundBtn.view.scale.set(1, 0.92);
    panel.addChild(this.pauseResumeBtn.view, restart.view, codexBtn.view, toTitle.view, this.pauseSoundBtn.view);
    if (this.workspace) {
      this.pauseStudioBtn = makeButton({ label: '返回工坊', width: 360, height: 30, fontSize: 13, onClick: () => this.actions.onOpenStudio() });
      this.pauseStudioBtn.view.position.set(80, 520);
      this.pauseStudioBtn.view.scale.set(1, 0.9);
      panel.addChild(this.pauseStudioBtn.view);
    }
    root.addChild(panel);
  }

  // 构建胜利与失败共用的结算界面。
  private buildEnd(): void {
    const root = this.endRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.8 });
    root.addChild(back);

    const panel = new Container();
    panel.position.set(340, 100);
    const pg = new Graphics();
    drawChamferPanel(pg, 760, 604, {
      cut: 24,
      fill: 0x0b1120,
      fillAlpha: 0.975,
      line: COLORS.gold,
      lineAlpha: 0.48,
      accent: COLORS.gold,
      accentAlpha: 0.85,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 14, 14, 732, 576, COLORS.gold, 0.6, 20);
    panel.addChild(pg);

    this.endTitle = makeText('', { size: 56, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 8, stroke: 0x0b0704, strokeWidth: 6, shadow: true });
    this.endTitle.position.set(380, 58);
    this.endSubtitle = makeText('', { size: 15, font: 'serif', color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
    this.endSubtitle.position.set(380, 108);
    // 失败败因行：位于副标题与分割线之间，胜利时隐藏。
    this.endCauseText = makeText('', { size: 12.5, color: 0xffb3a6, weight: 'bold', anchor: 0.5, letterSpacing: 0.5 });
    this.endCauseText.position.set(380, 126);
    this.endCauseText.visible = false;
    const divider = new Graphics();
    drawDivider(divider, 380, 136, 480, COLORS.gold, 0.5);
    panel.addChild(this.endTitle, this.endSubtitle, this.endCauseText, divider);

    const labels = ['到达波次', '最终等级', '击杀怪物', '获得金币', '装备战力', '征战用时'];
    labels.forEach((label, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const cx = 160 + col * 230;
      const cy = 166 + row * 80;
      const labelText = makeText(label, { size: 12, color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
      labelText.position.set(cx, cy);
      const valueText = makeText('-', { size: 25, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5 });
      valueText.position.set(cx, cy + 27);
      panel.addChild(labelText, valueText);
      this.endStats.push(valueText);
      this.endStatLabels.push(labelText);
    });

    this.endRecordText = makeText('', { size: 14, color: COLORS.gold, anchor: 0.5 });
    this.endRecordText.position.set(380, 352);
    this.endScoreText = makeText('', { size: 14, color: COLORS.bone, anchor: 0.5 });
    this.endScoreText.position.set(380, 328);
    // 摘要行改为顶部对齐并限宽换行：词缀 + 分项 PB 较长时自动折成两行，不再溢出 760 宽结算面板。
    this.endModifiersText = makeText('', { size: 12, color: COLORS.goldDim, anchor: [0.5, 0], align: 'center', wrap: 700, lineHeight: 16 });
    this.endModifiersText.position.set(380, 366);
    // 结算时新解锁的成就：放在属性统计与评分行之间的空白带中，避免与词缀行、新纪录徽标重叠。
    this.endAchievementText = makeText('', { size: 12, color: COLORS.goldBright, weight: 'bold', anchor: 0.5 });
    this.endAchievementText.position.set(380, 303);
    this.endAchievementText.visible = false;
    this.endStoryText = makeText('', {
      size: 14,
      font: 'serif',
      color: COLORS.bone,
      anchor: [0.5, 0],
      align: 'center',
      wrap: 640,
      lineHeight: 20,
    });
    this.endStoryText.position.set(380, 392);
    this.endNewRecord = makeText('◆ 新的最佳战绩 ◆', { size: 15, color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 2 });
    this.endNewRecord.position.set(380, 462);
    // 搜打撤三栏结算区：位于词缀/摘要行下方、新纪录徽标上方，内容在 showEnd 中按结算视图重建。
    // 三列结算列以 380 为水平中心（cx = 150 + index * 230），根容器不再额外偏移，避免整体右移 40px。
    this.endExtractRoot.position.set(0, 392);
    this.endExtractRoot.visible = false;
    panel.addChild(this.endScoreText, this.endRecordText, this.endModifiersText, this.endAchievementText, this.endStoryText, this.endExtractRoot, this.endNewRecord);

    this.endPrimary = makeButton({ label: '再度启程', width: 292, height: 56, primary: true, fontSize: 21, subLabel: 'Enter', onClick: () => this.actions.onRestart() });
    this.endPrimary.view.position.set(80, 486);
    this.endSecondary = makeButton({ label: '返回标题', width: 260, height: 56, fontSize: 19, subLabel: 'Esc', onClick: () => this.actions.onReturnTitle() });
    this.endSecondary.view.position.set(414, 486);
    panel.addChild(this.endPrimary.view, this.endSecondary.view);
    root.addChild(panel);
  }

  // 显示标题页并刷新历史最佳战绩与本地挑战榜，按玩法口径展示进度并附带今日最佳与今日词缀。
  showTitle(record: RecordData, runs: RunRecordEntry[] = [], daily: { date: string; runs: number; score: number } | null = null, dailyModifiers = '', assistInfo = ''): void {
    this.resetVisibility();
    const dailyLine = `今日词缀：${dailyModifiers || '无'}`;
    const titleLayout = this.titleScene?.layout;
    // 居中/右侧排版的词缀区贴近眉题：援助信息并到同一段并收紧行高，过长时按高度截断避免压住下方文字。
    const compactDaily = Boolean(titleLayout && titleLayout.align !== 'left');
    const assistText = assistInfo ? (compactDaily ? ` · 余烬援助：${assistInfo}` : `\n余烬援助：${assistInfo}`) : '';
    const dailyFull = `${dailyLine}${assistText}`;
    setText(this.titleDailyText, dailyFull);
    const maxDailyH = compactDaily ? 36 : 50;
    if (this.titleDailyText.height > maxDailyH) {
      const dailyChars = Array.from(dailyFull);
      while (dailyChars.length > 1 && this.titleDailyText.height > maxDailyH) {
        dailyChars.pop();
        setText(this.titleDailyText, `${dailyChars.join('')}…`);
      }
    }
    // 预览模式为沙盒试玩：不展示历史战绩与挑战榜，改为提示战绩不会保存。
    if (this.previewMode) {
      setText(this.titleRecordText, '预览模式 · 战绩不会保存', this.titleRecordWidth);
      this.titleRecordCache = '预览模式 · 战绩不会保存';
      setText(this.titleLeaderboardText, '沙盒预览 · 本地挑战榜不记录', this.titleBoardWidth);
      return;
    }
    const progress = this.formatProgress(record.bestWave);
    const mode = this.config.rules.mode;
    const hasDaily = Boolean(daily && daily.runs > 0);
    // 只玩过每日挑战时常规记录仍为空：单独说明每日挑战独立留档，避免与「尚无征战记录」同时出现。
    let recordText =
      record.runs > 0
        ? `${progress ? `${progress}  ·  ` : ''}Lv.${record.bestLevel}  ·  击杀 ${record.bestKills}  ·  最高分 ${formatNumber(record.bestScore)}  ·  通关 ${record.victories} 次`
        : hasDaily
          ? `今日最佳 ${formatNumber(daily!.score)} 分（每日挑战独立留档）  ·  常规战绩尚无记录`
          : '尚无征战记录，裂隙等待第一位挑战者';
    if (mode === 'challenge' && record.runs > 0) {
      const bestRank = getChallengeRankDef(record.bestChallengeRank);
      if (bestRank) recordText += `  ·  最高评级 ${bestRank.key}`;
      if (record.bestChallengeTime > 0) recordText += `  ·  最快 ${formatTime(record.bestChallengeTime)}`;
    }
    if (hasDaily && record.runs > 0) recordText += `  ·  今日最佳 ${formatNumber(daily!.score)} 分`;
    setText(this.titleRecordText, recordText, this.titleRecordWidth);
    this.titleRecordCache = recordText;
    const ranking = runs
      .slice(0, 3)
      .map((run, index) => {
        const runProgress = this.formatProgress(run.wave);
        return `${index + 1}. ${formatNumber(run.score)} 分 · ${run.victory ? '通关' : runProgress || '未通关'}`;
      })
      .join('   ');
    const emptyBoard = hasDaily ? '本地挑战榜：常规战绩暂无记录 · 今日每日挑战已单独留档' : '本地挑战榜：暂无记录，完成一局后自动上榜';
    setText(this.titleLeaderboardText, ranking ? `本地挑战榜：${ranking}` : emptyBoard, this.titleBoardWidth);
  }

  // 进入战斗时隐藏标题页并显示 HUD。
  showHud(): void {
    this.titleRoot.visible = false;
    this.hudRoot.visible = true;
    this.pauseRoot.visible = false;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
    this.gambleRoot.visible = false;
    this.deckRoot.visible = false;
    this.inventoryRoot.visible = false;
    this.endRoot.visible = false;
    this.codexRoot.visible = false;
    this.introRoot.visible = false;
  }

  // 打开升级三选一界面并重建卡片。
  showLevelUp(view: LevelUpView): void {
    this.levelupRoot.visible = true;
    this.levelupSubtitle.text = `选择一份余烬恩赐  ·  当前等级 Lv.${view.level}  ·  基础成长：攻击 +${view.attackGain}、生命上限 +${view.hpGain}`;
    this.rebuildLevelUpCards(view);
    this.setLevelUpSelection(0);
  }

  // 关闭升级界面。
  hideLevelUp(): void {
    this.levelupRoot.visible = false;
  }

  // 打开背包界面并渲染当前装备与背包内容。
  showInventory(view: InventoryView): void {
    this.inventoryRoot.visible = true;
    this.renderInventory(view);
  }

  // 刷新背包界面内容，用于选择、换装或分页后的重绘。
  updateInventory(view: InventoryView): void {
    if (this.inventoryRoot.visible) this.renderInventory(view);
  }

  // 关闭背包界面。
  hideInventory(): void {
    this.cancelInventoryDrag();
    this.inventoryRoot.visible = false;
  }

  // 显示暂停界面并填充本局统计，首项按玩法口径展示进度。
  showPause(view: PauseView): void {
    this.pauseRoot.visible = true;
    const mode = this.config.rules.mode;
    const rules = this.config.rules;
    // 暂停面板底部的说明行统一承载挑战词缀/评级与余烬援助状态，任意一项存在即可见。
    const pauseInfoParts: string[] = [];
    if (mode === 'survival') {
      setText(this.pauseStatLabels[0], '已坚持');
      setText(this.pauseStats[0], formatTime(view.time));
    } else if (mode === 'bounty') {
      if (rules.extraction?.enabled) {
        // 搜打撤模式按突袭次数口径展示进度，与 HUD 与结算页保持一致。
        const raidsToWin = Math.max(1, rules.extraction.raidsToWin);
        setText(this.pauseStatLabels[0], '突袭进度');
        setText(this.pauseStats[0], `第 ${Math.min(view.wave, raidsToWin)} / ${raidsToWin} 次`);
      } else {
        setText(this.pauseStatLabels[0], '当前契约');
        setText(this.pauseStats[0], `第 ${Math.min(view.wave, rules.bountyContracts)} / ${rules.bountyContracts} 份`);
      }
    } else if (mode === 'challenge') {
      setText(this.pauseStatLabels[0], '挑战剩余');
      setText(this.pauseStats[0], formatCountdown(view.challengeLeft ?? 0));
      // 暂停面板补充展示当前生效词缀与按剩余时间估算的评级，弥补 HUD 首领战与可读宽度限制下缺失的信息。
      const mods = view.challengeModifiers ?? formatModifierList(rules.challengeModifierIds);
      const cs = rules.challengeScore;
      const compositeMode = cs.enabled && cs.mode === 'composite';
      const rankDef = compositeMode
        ? undefined
        : getChallengeRankDef(evaluateChallengeRank((view.challengeLeft ?? 0) / Math.max(1, rules.challengeSeconds)));
      // 综合评分模式下评级取决于时间/生存/连击/无伤四项，不再用剩余时间单独估算当前评级。
      // 提示信息放在词缀串之前，避免词缀达到 7 条以上时尾部截断丢失评分/评级提示。
      const hint = compositeMode ? '综合评分中（时/生/连/伤）' : rankDef ? `当前评级 ${rankDef.key} 级` : '';
      const info = [hint, mods ? `词缀：${mods}` : '无附加词缀'].filter(Boolean);
      pauseInfoParts.push(info.join('  ·  '));
    } else if (mode === 'endless') {
      setText(this.pauseStatLabels[0], '无尽波次');
      setText(this.pauseStats[0], `第 ${view.wave} 波`);
    } else {
      setText(
        this.pauseStatLabels[0],
        mode === 'bossrush' ? '首领进度' : mode === 'defense' ? '守护波次' : mode === 'escort' ? '护送进度' : mode === 'capture' ? '据点进度' : mode === 'gate' ? '命运波次' : '当前波次',
      );
      setText(this.pauseStats[0], `第 ${view.wave} / ${this.config.waves.length} 波`);
    }
    // 词缀与评级说明行仅挑战模式显示，其余玩法在切换至此状态时隐藏；塔防装备摘要与挑战提示一样放在前面，避免长文本尾部被截断。
    if (view.towerEquipText) pauseInfoParts.push(view.towerEquipText);
    if (view.assistText) pauseInfoParts.push(view.assistText);
    if (view.markText) pauseInfoParts.push(view.markText);
    setText(this.pauseModifiersText, pauseInfoParts.join('  ·  '), 500);
    this.pauseModifiersText.visible = pauseInfoParts.length > 0;
    const rest = [`Lv.${view.level}`, formatNumber(view.kills), formatNumber(view.gold), formatNumber(view.power), formatTime(view.time)];
    rest.forEach((value, index) => setText(this.pauseStats[index + 1], value));
    this.pauseMuted = view.muted;
    this.pauseSoundBtn.setLabel(view.muted ? `音效：关闭  [${this.muteKeyLabel}]` : `音效：开启  [${this.muteKeyLabel}]`);
  }

  // 关闭暂停界面。
  hidePause(): void {
    this.pauseRoot.visible = false;
  }

  // 显示结算界面，区分胜利与失败并展示新纪录提示。
  showEnd(view: EndView): void {
    this.endRoot.visible = true;
    // 独立赌局结算时保持竞技场 HUD 隐藏，避免结算面板下方透出波次与技能栏。
    if (this.isStandaloneGamble()) {
      this.hudRoot.visible = false;
      this.slotRoot.visible = false;
      this.slotSignature = '';
    }
    const meta = this.config.meta;
    // 挑战超时使用专用标题与副标题，让超时与角色倒下在结算页一眼可辨。
    const timeout = Boolean(view.challengeTimeout);
    const endTitleText = timeout ? '挑战超时' : view.victory ? meta.victoryTitle : meta.defeatTitle;
    const endTitleChars = Array.from(endTitleText).length;
    setText(this.endTitle, endTitleText);
    this.endTitle.style.fill = hex(view.victory ? COLORS.goldBright : 0xff8a7a);
    this.endTitle.style.fontSize = endTitleChars <= 6 ? 56 : Math.max(28, Math.min(46, Math.floor(520 / endTitleChars)));
    this.endTitle.style.letterSpacing = endTitleChars <= 6 ? 8 : 2;
    const endSubText = timeout ? '倒计时归零，未在时限内清空全部波次' : view.victory ? meta.victorySub : meta.defeatSub;
    setText(this.endSubtitle, endSubText);
    this.endSubtitle.style.fontSize = Array.from(endSubText).length > 36 ? 12 : 15;
    const causeText = !view.victory && view.defeatReason ? `败因：${view.defeatReason}` : '';
    setText(this.endCauseText, causeText, 660);
    this.endCauseText.visible = causeText.length > 0;
    const mode = this.config.rules.mode;
    const rules = this.config.rules;
    let firstLabel = '到达波次';
    let firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    if (mode === 'survival') {
      firstLabel = '生存时长';
      firstValue = formatTime(view.time);
    } else if (mode === 'bounty' && rules.extraction?.enabled) {
      // 搜打撤：首项统计改为成功撤离次数；关闭规则组时仍显示旧的完成契约口径。
      firstLabel = '成功撤离';
      const total = view.extractionTotal ?? rules.extraction.raidsToWin;
      const done = view.extractionDone ?? (view.victory ? total : 0);
      firstValue = `${done} / ${total}`;
    } else if (mode === 'bounty') {
      firstLabel = '完成契约';
      const done = view.victory ? rules.bountyContracts : clamp(view.wave - 1, 0, rules.bountyContracts);
      firstValue = `${done} / ${rules.bountyContracts}`;
    } else if (mode === 'bossrush') {
      firstLabel = '首领进度';
      firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} / ${this.config.waves.length} 波`;
    } else if (mode === 'defense') {
      firstLabel = '守护波次';
      firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    } else if (mode === 'escort') {
      firstLabel = '护送波次';
      firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    } else if (mode === 'capture') {
      firstLabel = '据点争夺';
      firstValue = view.victory ? `${rules.captureZones} / ${rules.captureZones}` : `第 ${view.wave} 波`;
    } else if (mode === 'gate') {
      firstLabel = '命运波次';
      firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    } else if (mode === 'challenge') {
      firstLabel = '挑战波次';
      firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    } else if (mode === 'endless') {
      firstLabel = '坚持波次';
      firstValue = `第 ${view.wave} 波`;
    } else if (mode === 'deck') {
      // 牌组：首项统计为攀登层数（通关为总层数 / 总层数，失败为倒下所在层）。
      firstLabel = '攀登层数';
      const deckTotal = Math.max(1, Math.round(rules.deck.floors));
      firstValue = view.victory ? `${deckTotal} / ${deckTotal}` : `第 ${Math.min(view.wave, deckTotal)} / ${deckTotal} 层`;
    } else if (mode === 'gamble' && view.gambleHands !== undefined) {
      // 独立赌局：首项统计为完成手数，其余列改为胜场、目标筹码、最终筹码与最终倍率。
      firstLabel = '完成手数';
      const gambleMax = Math.max(1, view.gambleMaxHands ?? rules.gamble.runMaxHands);
      firstValue = `${view.gambleHands} / ${gambleMax} 手`;
    }
    // 牌组模式把「最终等级 / 击杀 / 装备战力」换成牌组张数 / 战斗胜场 / 遗物层数；独立赌局换成胜场 / 目标 / 最终筹码 / 倍率。
    const deckMode = mode === 'deck';
    const gambleMode = mode === 'gamble' && view.gambleHands !== undefined;
    const statLabels = gambleMode
      ? [firstLabel, '胜场', '目标筹码', '最终筹码', '最终倍率', '赌局用时']
      : deckMode
        ? [firstLabel, '牌组张数', '战斗胜场', '获得金币', '遗物层数', '征战用时']
        : [firstLabel, '最终等级', '击杀怪物', '获得金币', '装备战力', '征战用时'];
    statLabels.forEach((label, index) => {
      if (this.endStatLabels[index]) setText(this.endStatLabels[index], label);
    });
    const values = gambleMode
      ? [
          firstValue,
          `${view.gambleWins ?? 0} 场`,
          formatNumber(view.gambleGoal ?? Math.max(1, rules.gamble.runGoalChips)),
          formatNumber(view.gold),
          `×${(view.gambleMult ?? 1).toFixed(1)}`,
          formatTime(view.time),
        ]
      : [
          firstValue,
          deckMode ? `${view.deckSize ?? 0} 张` : `Lv.${view.level}`,
          formatNumber(view.kills),
          formatNumber(view.gold),
          deckMode ? `${view.deckRelics ?? 0} 层` : formatNumber(view.power),
          formatTime(view.time),
        ];
    values.forEach((value, index) => setText(this.endStats[index], value));
    const seedLine = view.daily ? `每日挑战 ${view.daily} · 种子 ${view.seed ?? ''}` : view.seed ? `种子 ${view.seed}` : '';
    const isDaily = Boolean(view.daily);
    // 每日挑战使用独立榜单与当日纪录：对应文案改为「今日」口径，避免与常规历史战绩混淆。
    setText(
      this.endScoreText,
      this.previewMode
        ? `本局评分 ${formatNumber(view.score)} · 沙盒预览不记录战绩`
        : `本局评分 ${formatNumber(view.score)}${view.rank > 0 ? ` · ${isDaily ? '今日挑战榜第' : '本地挑战榜第'} ${view.rank} 名` : ''} · ${isDaily ? '今日最高分' : '历史最高分'} ${formatNumber(view.bestScore)}${seedLine ? ` · ${seedLine}` : ''}`,
    );
    const bestProgress = this.formatProgress(view.record.bestWave);
    let recordLine = `${isDaily ? '今日最佳' : '历史最佳'}：${bestProgress ? `${bestProgress}  ·  ` : ''}Lv.${view.record.bestLevel}  ·  单局击杀 ${view.record.bestKills}  ·  ${isDaily ? '今日通关' : '通关'} ${view.record.victories} 次`;
    if (mode === 'challenge') {
      const bestRank = getChallengeRankDef(view.record.bestChallengeRank);
      if (bestRank) recordLine += `  ·  ${isDaily ? '今日最高评级' : '最高评级'} ${bestRank.key}`;
      if (view.record.bestChallengeTime > 0) recordLine += `  ·  ${isDaily ? '今日最快通关' : '最快通关'} ${formatTime(view.record.bestChallengeTime)}`;
    }
    // 预览模式为沙盒试玩：不展示历史最佳，改为提示不写入历史战绩。
    setText(this.endRecordText, this.previewMode ? '沙盒预览 · 不写入历史战绩' : recordLine, 700);
    this.endNewRecord.visible = !this.previewMode && view.newRecord;
    const modifierParts: string[] = [];
    // 合并每日词缀与挑战词缀（已去重），只保留一个「词缀：」前缀，避免同一词缀重复出现。
    const modText = [view.dailyModifiers, view.challengeModifiers].filter(Boolean).join(' · ');
    if (modText) modifierParts.push(`词缀：${modText}`);
    let rankColor: number | undefined;
    if (mode === 'challenge') {
      const rankDef = view.victory ? getChallengeRankDef(view.challengeRank ?? 0) : undefined;
      if (rankDef) {
        rankColor = rankDef.color;
        modifierParts.push(`挑战评级 ${rankDef.key} 级（${rankDef.name}） · 剩余 ${formatCountdown(view.challengeRemaining ?? 0)}`);
      } else if (view.victory && view.challengeRankKey === 'D') {
        // 综合评分 D 档同样属于通关：展示 D 级未达标与剩余时间，不再套用「角色倒下 · 未获得评级」。
        rankColor = 0x9aa7bd;
        modifierParts.push(`挑战评级 D 级（未达标） · 剩余 ${formatCountdown(view.challengeRemaining ?? 0)}`);
      } else if (!view.victory && view.challengeScore) {
        // 未通关失败：展示综合评分总分、封顶后的评级与四项分项，让 failRankCap 封顶结果可见。
        const bd = view.challengeScore;
        rankColor = bd.rankColor;
        modifierParts.push(
          `综合评分 ${bd.total.toFixed(1)} · 评级 ${bd.rankKey} 级${bd.capped ? '（未通关封顶）' : `（${bd.rankName}）`} · 时间 ${bd.time.score} / 生存 ${bd.survival.score} / 连击 ${bd.combo.score} / 无伤 ${bd.noHit.score}`,
        );
        modifierParts.push(`${timeout ? '倒计时归零' : '角色倒下'} · 未通关`);
      } else {
        rankColor = 0xff8a7a;
        modifierParts.push(`${timeout ? '倒计时归零' : '角色倒下'} · 未获得评级`);
      }
      // 分项 PB：开启「记录分项 PB」且通关后展示历史各分项最高得分。
      if (view.challengePb) {
        const pb = view.challengePb;
        modifierParts.push(`分项 PB：总分 ${pb.total}（时间 ${pb.time} / 生存 ${pb.survival} / 连击 ${pb.combo} / 无伤 ${pb.noHit}）`);
      }
    }
    const extractionView = view.extraction;
    // 赌坊：摘要行并入牌局手数、净收益与最终倍率；牌组：摘要行并入攀登层数、胜场、金币与牌组张数。
    if (view.gambleSummary) modifierParts.push(view.gambleSummary);
    if (view.deckSummary) modifierParts.push(view.deckSummary);
    // 余烬援助与失败建议：帮助连续失败或卡关的玩家明确下一局改进方向。
    if (view.assistSummary) modifierParts.push(view.assistSummary);
    if (view.markSummary) modifierParts.push(view.markSummary);
    // 搜打撤结算下方固定显示三栏明细，失败建议改由撤离摘要与三栏承载，避免摘要折行挤压三栏空间。
    if (!view.victory && view.defeatTip && !extractionView) modifierParts.push(`建议：${view.defeatTip}`);
    // 搜打撤：词缀行位置改为显示本次撤离/阵亡摘要，并在下方三栏列出带出、流失与保留。
    const modifiersLine = (extractionView ? [extractionView.summary, ...modifierParts] : modifierParts).filter(Boolean).join('  ·  ');
    this.endModifiersText.text = modifiersLine;
    // 挑战结果行使用评级色或失败红，提高与暗色面板的对比度；搜打撤成功用青绿，其他玩法保留原暗金色。
    const modifiersColor =
      mode === 'challenge'
        ? (rankColor ?? COLORS.goldDim)
        : extractionView
          ? (extractionView.outcome === 'extracted' ? 0x5fe3a0 : 0xff8a7a)
          : COLORS.goldDim;
    this.endModifiersText.style.fill = hex(modifiersColor);
    this.endModifiersText.visible = modifiersLine.length > 0;
    // 重建搜打撤三栏结算区；非搜打撤局清空并隐藏，避免残留上一局内容。
    this.endExtractRoot.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.endExtractRoot.visible = false;
    let extractBodyHeight = 0;
    if (extractionView) {
      extractionView.columns.forEach((column, index) => {
        const cx = 150 + index * 230;
        const header = makeText(column.title, { size: 13, font: 'display', weight: 'bold', color: column.color, anchor: 0.5, letterSpacing: 2 });
        header.position.set(cx, 0);
        const body = makeText(column.lines.join('\n'), {
          size: 11.5,
          color: COLORS.bone,
          anchor: [0.5, 0],
          align: 'center',
          wrap: 208,
          lineHeight: 16,
        });
        body.position.set(cx, 15);
        this.endExtractRoot.addChild(header, body);
        extractBodyHeight = Math.max(extractBodyHeight, 15 + body.height);
      });
      this.endExtractRoot.visible = true;
    }
    // 结算时新解锁的成就：列出名称，避免只在战斗状态播报而在结算页缺失。
    const achLine = view.newAchievements?.length ? `新成就：${view.newAchievements.map((item) => item.name).join('、')}` : '';
    setText(this.endAchievementText, achLine, 700);
    this.endAchievementText.visible = achLine.length > 0;
    // 摘要行折行后其底边可能下探：搜打撤三栏与故事文案按摘要底边动态下移，避免互相重叠。
    const modifierBottom = this.endModifiersText.visible ? 366 + this.endModifiersText.height + 8 : 392;
    this.endExtractRoot.position.y = Math.max(392, modifierBottom + 4);
    if (extractionView) {
      const columnsBottom = this.endExtractRoot.position.y + extractBodyHeight;
      const recordY = Math.max(462, columnsBottom + 12);
      this.endNewRecord.position.y = Math.min(474, recordY);
      // 摘要折行把三栏推低后，若剩余空间不足以容纳新纪录徽标则隐藏，避免压住三栏明细或底部按钮。
      if (recordY > 474) this.endNewRecord.visible = false;
    } else {
      this.endNewRecord.position.y = 462;
    }
    this.endStoryText.position.y = Math.max(392, modifierBottom);
    // 搜打撤结算占用故事文案区域，此时不再显示结局文案。
    const endingText = extractionView ? '' : (view.ending ?? '');
    // 结局文案可含多行：按剩余可用高度限制总高度，超出时缩小字号或截断，避免压住徽标与按钮。
    const storyBaseMax = this.endNewRecord.visible ? 60 : 88;
    const storyAvailable = Math.max(20, (this.endNewRecord.visible ? 456 : 478) - this.endStoryText.position.y);
    const storyMaxHeight = Math.min(storyBaseMax, storyAvailable);
    if (endingText.length > 0) {
      fitTextHeight(this.endStoryText, endingText, storyMaxHeight, 14, 20, 11);
    } else {
      // 恢复默认字号与行高，避免上一局缩小的样式残留到下一局。
      this.endStoryText.style.fontSize = 14;
      this.endStoryText.style.lineHeight = 20;
      this.endStoryText.text = '';
    }
    this.endStoryText.visible = endingText.length > 0;
    const primaryLabel = view.victory ? '再度启程' : '一键重试';
    if (this.endPrimaryLabel !== primaryLabel) {
      this.endPrimaryLabel = primaryLabel;
      this.endPrimary.setLabel(primaryLabel);
    }
    this.endSecondary.setLabel('返回标题');
  }

  // 关闭结算界面。
  hideEnd(): void {
    this.endRoot.visible = false;
  }

  // 在屏幕中央显示一条带装饰线的播报横幅。
  showAnnounce(title: string, sub: string, color: number, duration = 2.2, big = false): void {
    const baseSize = big ? 56 : 44;
    this.announceTitle.style.fill = hex(color);
    this.announceTitle.style.fontSize = baseSize;
    this.announceTitle.text = title;
    // 超长标题（如长波次主题或长首领名）先按可用宽度等比缩小字号，仍超出时截断并补省略号，避免冲出画布。
    if (this.announceTitle.width > 1320) {
      this.announceTitle.style.fontSize = Math.max(24, Math.floor((baseSize * 1320) / this.announceTitle.width));
      if (this.announceTitle.width > 1320) {
        let trimmed = Array.from(title);
        while (trimmed.length > 1 && this.announceTitle.width > 1320) {
          trimmed.pop();
          this.announceTitle.text = `${trimmed.join('')}…`;
        }
      }
    }
    // 副标题保持单行并限制宽度，防止长首领背景故事或长开场副标题冲出画布。
    setText(this.announceSub, sub, 1300);
    this.announceDuration = duration;
    this.announceTime = 0;
    this.announceRoot.visible = true;
    this.announceRoot.alpha = 0;
    this.announceLines.clear();
    const width = Math.max(200, this.announceTitle.width * 0.72);
    drawDivider(this.announceLines, 0, -34, width, color, 0.55);
    drawDivider(this.announceLines, 0, 34, width, color, 0.3);
  }

  // 向右侧掉落消息列表添加一条新消息。
  pushFeed(message: string, color: number): void {
    const text = makeText(message, {
      size: 13,
      color,
      weight: 'bold',
      anchor: [1, 0.5],
      stroke: 0x05070f,
      strokeWidth: 3,
    });
    text.position.set(1440, 0);
    this.feedLayer.addChild(text);
    this.feed.push({ text, life: 0, maxLife: 5 });
    if (this.feed.length > 6) {
      const removed = this.feed.shift();
      if (removed) {
        this.feedLayer.removeChild(removed.text);
        removed.text.destroy();
      }
    }
  }

  // 在右下角边缘显示一条非阻塞掉落提示；多条依次排队展示，不占用中央播报横幅。
  showLootNotice(title: string, sub: string, color: number): void {
    this.lootNoticeQueue.push({ title, sub, color });
    // 队列最多保留 3 条，连续掉落时丢弃最早的提示，避免提示长期滞留。
    if (this.lootNoticeQueue.length > 3) this.lootNoticeQueue.splice(0, this.lootNoticeQueue.length - 3);
    if (!this.lootNoticeActive) this.advanceLootNotice();
  }

  // 从队列取出下一条掉落提示并刷新文字与主题色；队列为空时隐藏提示层。
  private advanceLootNotice(): void {
    const next = this.lootNoticeQueue.shift();
    if (!next) {
      this.lootNoticeActive = false;
      this.lootNoticeRoot.visible = false;
      return;
    }
    this.lootNoticeActive = true;
    this.lootNoticeTime = 0;
    this.lootNoticeRoot.visible = true;
    this.lootNoticeRoot.alpha = this.reducedMotion ? 1 : 0;
    this.redrawLootNoticeBg(next.color);
    if (this.lootNoticeTitle) {
      this.lootNoticeTitle.style.fill = hex(next.color);
      setText(this.lootNoticeTitle, next.title, 336);
    }
    if (this.lootNoticeSub) setText(this.lootNoticeSub, next.sub, 336);
  }

  // 按掉落稀有度色重绘边缘提示底板：切角面板、左侧色条与右上角菱形标记。
  private redrawLootNoticeBg(color: number): void {
    const g = this.lootNoticeBg;
    if (!g) return;
    g.clear();
    drawChamferPanel(g, 376, 58, {
      cut: 10,
      fill: 0x0b1222,
      fillAlpha: 0.94,
      line: color,
      lineAlpha: 0.75,
      accent: color,
      accentAlpha: 0.95,
      innerLine: true,
    });
    g.roundRect(10, 12, 4, 34, 2).fill({ color, alpha: 0.95 });
    g.poly([354, 10, 359, 15, 354, 20, 349, 15]).fill({ color, alpha: 0.9 });
  }

  // 刷新背包待升级角标：数量大于 0 时显示并限制为 9+，数量增加时触发一次脉冲。
  private updatePendingBadge(count: number): void {
    const badge = this.pendingBadge;
    const text = this.pendingBadgeText;
    if (!badge || !text) return;
    const visible = count > 0;
    if (visible) setText(text, count > 9 ? '9+' : String(count));
    if (visible && count > this.pendingBadgeCount) this.pendingBadgePulse = 1;
    this.pendingBadgeCount = count;
    badge.visible = visible;
  }

  // 清空播报、掉落消息与临时界面状态，准备开始新一局。
  clearTransient(): void {
    this.announceRoot.visible = false;
    // 边缘掉落提示与待升级角标随新局一并复位。
    this.lootNoticeQueue = [];
    this.lootNoticeActive = false;
    this.lootNoticeRoot.visible = false;
    if (this.pendingBadge) {
      this.pendingBadge.visible = false;
      this.pendingBadge.scale.set(1);
    }
    this.pendingBadgeCount = 0;
    this.pendingBadgePulse = 0;
    for (const entry of this.feed) entry.text.destroy();
    this.feed = [];
    this.feedLayer.removeChildren();
    this.hurtOverlay.alpha = 0;
    this.lowHpFill = 0;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
    this.gambleRoot.visible = false;
    this.slotRoot.visible = false;
    this.slotSignature = '';
    this.gamblePick = null;
    this.deckRoot.visible = false;
    this.deckPick = null;
    this.inventoryRoot.visible = false;
    this.pauseRoot.visible = false;
    this.endRoot.visible = false;
    this.codexRoot.visible = false;
    this.introRoot.visible = false;
  }

  // 重绘玩法状态条底板：出现第二行（无双槽）时面板增高并补画第二条进度轨道。
  private redrawModeMeterBg(hasExtra: boolean): void {
    const bg = this.modeMeterBg;
    if (!bg) return;
    bg.clear();
    drawChamferPanel(bg, 388, hasExtra ? 60 : 40, {
      cut: 10,
      fill: 0x0a101e,
      fillAlpha: 0.9,
      line: COLORS.gold,
      lineAlpha: 0.3,
      accent: COLORS.teal,
      accentAlpha: 0.45,
    });
    bg.roundRect(18, 27, 352, 7, 3.5).fill({ color: 0x05070f, alpha: 0.94 });
    bg.roundRect(18, 27, 352, 7, 3.5).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
    if (hasExtra) {
      bg.roundRect(18, 51, 352, 7, 3.5).fill({ color: 0x05070f, alpha: 0.94 });
      bg.roundRect(18, 51, 352, 7, 3.5).stroke({ width: 1, color: COLORS.gold, alpha: 0.2 });
    }
  }

  // 根据每帧状态刷新 HUD 的数值、血条、技能冷却与首领血条。
  updateHud(state: HudState): void {
    // 塔防模式切换左上角面板与底部技能栏：隐藏主角血条 / 技能键，改为指挥面板展示核心与塔数。
    const towerMode = this.isTowerDefenseMode();
    if (this.playerPanel) this.playerPanel.visible = !towerMode;
    if (this.skillBar) this.skillBar.visible = !towerMode;
    if (this.hudBagBtn) this.hudBagBtn.view.visible = !towerMode;
    this.updatePendingBadge(towerMode ? 0 : Math.max(0, state.pendingUpgrades ?? 0));
    this.towerPanel.visible = towerMode;
    // 玩法状态条按需显示：有状态数据且非塔防模式时展示，并把恩赐条下移避免重叠。
    const meter = state.modeMeter;
    const showMeter = Boolean(meter) && !towerMode;
    this.modeMeterPanel.visible = showMeter;
    const hasExtra = showMeter && Boolean(meter && (meter.extraLabel || meter.extraValue));
    if (hasExtra !== this.modeMeterHasExtra) {
      this.modeMeterHasExtra = hasExtra;
      this.redrawModeMeterBg(hasExtra);
    }
    if (showMeter && meter) {
      if (this.modeMeterLabel) setText(this.modeMeterLabel, meter.label);
      if (this.modeMeterValue) setText(this.modeMeterValue, meter.value, 270);
      if (this.modeMeterFill) {
        if (this.modeMeterFillColor !== meter.color) {
          this.modeMeterFillColor = meter.color;
          this.modeMeterFill.clear();
          this.modeMeterFill.roundRect(0, 0, 346, 3, 1.5).fill(meter.color);
        }
        this.modeMeterFill.scale.x = clamp(meter.ratio, 0.001, 1);
      }
      const extraColor = meter.extraColor ?? meter.color;
      if (this.modeMeterExtraLabel) {
        this.modeMeterExtraLabel.visible = hasExtra;
        if (hasExtra) setText(this.modeMeterExtraLabel, meter.extraLabel ?? '');
      }
      if (this.modeMeterExtraValue) {
        this.modeMeterExtraValue.visible = hasExtra;
        if (hasExtra) setText(this.modeMeterExtraValue, meter.extraValue ?? '', 270);
      }
      if (this.modeMeterExtraFill) {
        this.modeMeterExtraFill.visible = hasExtra;
        if (hasExtra) {
          if (this.modeMeterExtraFillColor !== extraColor) {
            this.modeMeterExtraFillColor = extraColor;
            this.modeMeterExtraFill.clear();
            this.modeMeterExtraFill.roundRect(0, 0, 346, 3, 1.5).fill(extraColor);
          }
          this.modeMeterExtraFill.scale.x = clamp(meter.extraRatio ?? 0, 0.001, 1);
        }
      }
    }
    if (this.buffStrip) this.buffStrip.position.set(36, towerMode ? 138 : showMeter ? (hasExtra ? 190 : 166) : 126);
    if (towerMode) {
      const info = state.towerHud;
      if (info) {
        const ratio = clamp(info.coreHp / Math.max(1, info.coreMaxHp), 0, 1);
        if (this.tdCoreText) setText(this.tdCoreText, `核心 ${Math.ceil(info.coreHp)} / ${Math.round(info.coreMaxHp)}`);
        if (this.tdCoreFill) this.tdCoreFill.scale.x = clamp(ratio, 0.001, 1);
        const waiting = Boolean(info.waiting);
        if (this.tdTowerText) {
          const towerLine = waiting
            ? `防御塔 ${info.towers} / ${info.spots} · 金币 ${Math.round(info.gold ?? state.gold)} · 布防阶段 · 待开始`
            : `防御塔 ${info.towers} / ${info.spots} · 金币 ${Math.round(info.gold ?? state.gold)} · 第 ${state.wave} / ${state.totalWaves} 波 · 残余 ${state.remaining}`;
          setText(this.tdTowerText, towerLine);
        }
        if (this.tdEquipText) setText(this.tdEquipText, info.equipText ?? '', 358);
        if (this.tdHintText) {
          const hintLine = waiting
            ? '布防阶段 · 点「开始第 1 波」或按 Enter · Q/E 号令'
            : `${info.orderHint ?? 'Q/E 指挥官号令'} · N 提前开波`;
          setText(this.tdHintText, hintLine, 358);
        }
        this.towerStartBtn.view.visible = waiting;
      } else {
        if (this.tdEquipText) setText(this.tdEquipText, '');
        this.towerStartBtn.view.visible = false;
      }
    } else {
      this.towerStartBtn.view.visible = false;
    }
    setText(this.levelText, String(state.level));
    setText(this.hpText, `${Math.max(0, Math.ceil(state.hp))} / ${Math.round(state.maxHp)}`);
    this.hpFill.scale.x = clamp(state.hp / Math.max(1, state.maxHp), 0, 1);
    setText(this.xpText, `经验 ${Math.floor(state.xp)} / ${state.xpNext}`);
    this.xpFill.scale.x = clamp(state.xp / Math.max(1, state.xpNext), 0.001, 1);
    setText(this.powerText, `战力 ${formatNumber(state.power)}`);
    setText(this.goldText, formatNumber(state.gold));
    setText(this.killText, formatNumber(state.kills));
    setText(this.timerText, `用时 ${formatTime(state.time)}`);
    const assistTag = (state.assistLevel ?? 0) > 0 ? ` · 援助 Lv.${state.assistLevel}` : '';
    const markTag = (state.emberMarkLevel ?? 0) > 0 ? ` · 印记 Lv.${state.emberMarkLevel}` : '';
    setText(this.seedText, `${state.seedText}${assistTag}${markTag} · 点击复制`);
    this.seedText.tint = state.dailyChallenge
      ? COLORS.goldBright
      : (state.assistLevel ?? 0) > 0 || (state.emberMarkLevel ?? 0) > 0
        ? COLORS.gold
        : COLORS.muted;
    const coachLine = state.coachTip ? `引导 · ${state.coachTip}` : '';
    setText(this.coachText, coachLine);
    this.coachText.visible = coachLine.length > 0;
    this.soundBtn.setLabel(state.muted ? '音效 关' : '音效 开');

    const boss = state.boss;
    if (boss) {
      this.bossPanel.visible = true;
      this.wavePanel.visible = false;
      const key = `${boss.name}-${boss.color}`;
      if (this.bossKey !== key) {
        this.bossKey = key;
        this.bossFill.clear();
        this.bossFill.roundRect(0, 0, 504, 14, 4).fill(boss.color);
        this.bossFill.roundRect(0, 0, 504, 5, 3).fill({ color: 0xffffff, alpha: 0.25 });
      }
      const roman = boss.phase >= 3 ? 'III' : boss.phase === 2 ? 'II' : 'I';
      const exposeT = boss.exposeT && boss.exposeT > 0 ? boss.exposeT : 0;
      setText(
        this.bossHpText,
        `${formatNumber(Math.max(0, boss.hp))} / ${formatNumber(boss.maxHp)}${exposeT > 0 ? `  ·  破绽 ${exposeT.toFixed(1)}s（承伤 +40%）` : ''}`,
      );
      this.bossFill.scale.x = clamp(boss.hp / Math.max(1, boss.maxHp), 0.001, 1);
      // 首领血条占据目标面板位置时，为所有提供紧凑目标文本的玩法保留紧凑进度信息，
      // 避免标准/命运之门等玩法在首领战期间隐藏目标行导致狂暴继承等关键状态不可见。
      const bossMode = this.config.rules.mode;
      let objectiveWidth = 0;
      if (state.objectiveCompact || bossMode === 'defense' || bossMode === 'bossrush' || bossMode === 'challenge' || bossMode === 'endless' || bossMode === 'bounty') {
        const title = state.objectiveTitle ?? `第 ${state.wave} / ${state.totalWaves} 波`;
        const sub = state.objectiveSub ?? '';
        // 优先使用玩法提供的紧凑目标文本，避免长副标题在首领血条旁被截断。
        const compact = state.objectiveCompact ?? (sub ? `${title} · ${sub}` : title);
        setText(this.bossObjectiveText, compact, 200);
        this.bossObjectiveText.visible = true;
        objectiveWidth = this.bossObjectiveText.width;
      } else {
        this.bossObjectiveText.visible = false;
      }
      // 首领名随右侧目标信息收缩，避免与目标文本叠字；称号居中显示，按剩余空间继续收缩。
      const nameSpace = objectiveWidth > 0 ? 2 * (256 - objectiveWidth) - 4 : 500;
      setText(this.bossName, boss.name, Math.min(500, Math.max(120, nameSpace)));
      const titleSpace = objectiveWidth > 0 ? 2 * (256 - objectiveWidth) - 14 : 440;
      setText(this.bossTitle, `${boss.title}  ·  阶段 ${roman}`, Math.max(120, Math.min(440, titleSpace)));
    } else {
      this.bossPanel.visible = false;
      this.bossKey = '';
      this.bossObjectiveText.visible = false;
      this.wavePanel.visible = true;
      const objectiveColor = state.objectiveColor ?? COLORS.gold;
      const mode = getGameplayMode(this.config.rules.mode);
      if (this.waveBadgeGlyph.text !== mode.glyph) setText(this.waveBadgeGlyph, mode.glyph);
      if (objectiveColor !== this.waveFillColor) {
        this.waveFillColor = objectiveColor;
        this.waveFill.clear();
        this.waveFill.roundRect(0, 0, 330, 3, 1.5).fill(objectiveColor);
      }
      this.waveSub.tint = objectiveColor === COLORS.crimson ? 0xffb7ad : 0xffffff;
      if (state.objectiveTitle) {
        setText(this.waveTitle, state.objectiveTitle, 330);
        // 休整期存在下一波预告时优先写入副标题，避免 buildObjective 恒返回标题导致预告在运行期永不显示。
        setText(this.waveSub, state.wavePreview ? `下一波预告 · ${state.wavePreview}` : state.objectiveSub ?? '', 330);
        this.waveFill.scale.x = clamp(state.objectiveRatio ?? 0.001, 0.001, 1);
      } else {
        setText(this.waveTitle, `第 ${state.wave} / ${state.totalWaves} 波`, 330);
        // 波次预告（塔防下一波构成、节奏试炼下一阶段提示等）优先展示在副标题，没有预告时回退到主题与残余数。
        setText(this.waveSub, state.wavePreview ? `下一波预告 · ${state.wavePreview}` : `${state.theme} · 残余 ${state.remaining}`, 330);
        const ratio = state.waveTotal > 0 ? 1 - state.remaining / state.waveTotal : 0;
        this.waveFill.scale.x = clamp(ratio, 0.001, 1);
      }
    }

    const cds = [0, state.skills.q, state.skills.e, state.skills.dash];
    const maxes = [1, state.skills.qMax, state.skills.eMax, state.skills.dashMax];
    for (let index = 0; index < this.skillSlots.length; index += 1) {
      const slot = this.skillSlots[index];
      if (index === 0) continue;
      const cd = Math.max(0, cds[index]);
      const ratio = clamp(cd / Math.max(0.01, maxes[index]), 0, 1);
      slot.overlay.visible = ratio > 0.001;
      slot.overlay.scale.y = ratio;
      slot.glyph.alpha = ratio > 0.001 ? 0.42 : 1;
      slot.cdText.visible = cd > 0.04;
      setText(slot.cdText, cd > 0.04 ? (cd >= 1 ? cd.toFixed(1) : cd.toFixed(1)) : '');
    }

    const signature = state.boons.map((boon) => `${boon.id}:${boon.stacks}`).join('|');
    if (signature !== this.buffSignature) {
      this.buffSignature = signature;
      this.buffSeals.removeChildren().forEach((child) => child.destroy({ children: true }));
      this.buffTipLines = state.boons.map((boon) => `${boon.relic ? '圣遗物 · ' : ''}${boon.name} ×${boon.stacks}${boon.desc ? `：${boon.desc}` : ''}`);
      state.boons.forEach((boon, index) => {
        const seal = makeGlyphSeal(boon.glyph, boon.color, 28);
        seal.position.set(index * 32 + 14, 14);
        // 圣遗物徽记追加金色外环，与普通恩赐区分。
        if (boon.relic) {
          const ring = new Graphics();
          ring.circle(0, 0, 15).stroke({ width: 1.6, color: COLORS.goldBright, alpha: 0.85 });
          seal.addChild(ring);
        }
        this.buffSeals.addChild(seal);
        const stack = makeText(String(boon.stacks), {
          size: 10,
          weight: 'bold',
          color: COLORS.white,
          anchor: 0.5,
          stroke: 0x05070f,
          strokeWidth: 3,
        });
        stack.position.set(index * 32 + 24, 23);
        this.buffSeals.addChild(stack);
      });
      this.buffStrip.hitArea = state.boons.length > 0 ? new Rectangle(0, 0, state.boons.length * 32, 28) : null;
      if (this.buffTip.visible) this.showBuffTip();
    }

    const low = state.hp / Math.max(1, state.maxHp) < 0.3 ? (this.reducedMotion ? 0.42 : 0.5 + 0.5 * Math.sin(this.elapsed * 7)) : 0;
    this.lowHpFill = low;
    this.updateSlotOverlay(state.slot ?? null);
  }

  // 显示当前恩赐构筑提示，列出恩赐名称、层数与效果说明。
  private showBuffTip(): void {
    if (this.buffTipLines.length === 0) {
      this.buffTip.visible = false;
      return;
    }
    setText(this.buffTip, this.buffTipLines.join('\n'));
    this.buffTip.position.set(0, 34);
    this.buffTip.visible = true;
  }

  // 每帧更新标题徽记、播报横幅、掉落消息与低血量警示动画；减少动效开启时保持静止状态。
  update(dt: number): void {
    this.elapsed += dt;
    if (this.titleRoot.visible && this.titleScene) {
      // 标题场景逐帧动画由各模板自带的动画器驱动；减少动效开启时保持构建时的静态帧。
      if (!this.reducedMotion) this.titleScene.update(this.elapsed, dt);
    }
    // 牌组战斗角色待机与攻击/受击/施法小动画、伤害浮字与粒子特效。
    this.updateDeckAnimations(dt);
    this.updateGambleAnimations(dt);

    if (this.announceRoot.visible) {
      this.announceTime += dt;
      const t = this.announceTime;
      const fadeOut = clamp((this.announceDuration - t) / 0.45, 0, 1);
      if (this.reducedMotion) {
        this.announceRoot.alpha = Math.min(1, fadeOut);
        this.announceRoot.scale.set(1);
        this.announceRoot.y = 196;
      } else {
        const fadeIn = clamp(t / 0.28, 0, 1);
        this.announceRoot.alpha = Math.min(fadeIn, fadeOut);
        const pop = 1 + 0.1 * (1 - clamp(t / 0.34, 0, 1));
        this.announceRoot.scale.set(pop);
        this.announceRoot.y = 196 - 10 * clamp(t / 0.34, 0, 1);
      }
      if (t >= this.announceDuration) this.announceRoot.visible = false;
    }

    // 边缘掉落提示：滑入淡出并在停留结束后自动展示队列中的下一条。
    if (this.lootNoticeActive) {
      this.lootNoticeTime += dt;
      const t = this.lootNoticeTime;
      const fadeOut = clamp((this.lootNoticeDuration - t) / 0.35, 0, 1);
      if (this.reducedMotion) {
        this.lootNoticeRoot.alpha = Math.min(1, fadeOut);
        this.lootNoticeRoot.x = 1040;
      } else {
        const fadeIn = clamp(t / 0.22, 0, 1);
        const ease = 1 - (1 - fadeIn) * (1 - fadeIn);
        this.lootNoticeRoot.alpha = Math.min(1, fadeOut) * fadeIn;
        this.lootNoticeRoot.x = 1040 + 26 * (1 - ease);
      }
      if (t >= this.lootNoticeDuration) this.advanceLootNotice();
    }
    // 待升级角标：数量增加后的脉冲放大逐渐回落，减少动效开启时保持静止。
    if (this.pendingBadge && this.pendingBadge.visible) {
      if (this.pendingBadgePulse > 0 && !this.reducedMotion) {
        this.pendingBadgePulse = Math.max(0, this.pendingBadgePulse - dt * 2.6);
        this.pendingBadge.scale.set(1 + 0.38 * this.pendingBadgePulse);
      } else {
        this.pendingBadge.scale.set(1);
      }
    }

    for (let index = this.feed.length - 1; index >= 0; index -= 1) {
      const entry = this.feed[index];
      entry.life += dt;
      if (entry.life >= entry.maxLife) {
        this.feedLayer.removeChild(entry.text);
        entry.text.destroy();
        this.feed.splice(index, 1);
        continue;
      }
      const fade = clamp((entry.maxLife - entry.life) / 0.6, 0, 1);
      const targetX = 1424;
      if (this.reducedMotion) {
        entry.text.alpha = fade;
        entry.text.x = targetX;
      } else {
        entry.text.alpha = fade * clamp(entry.life / 0.16, 0, 1);
        entry.text.x = index === 0 && entry.life < 0.2 ? targetX + 30 * (1 - entry.life / 0.2) : entry.text.x + (targetX - entry.text.x) * Math.min(1, dt * 14);
      }
      entry.text.y = index * 25;
    }

    if (this.hurtOverlay) {
      const target = this.hudRoot.visible ? this.lowHpFill * (this.reducedMotion ? 0.08 : 0.14) : 0;
      this.hurtOverlay.alpha += (target - this.hurtOverlay.alpha) * Math.min(1, dt * 10);
    }
  }
}
