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
import type { BoonDef, GameConfig, Item, PlayerStats, RecordData, RunRecordEntry, RunResult, SlotId } from './types.ts';
import { getCombatStyle, getGameplayMode } from './modes.ts';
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

export interface BoonChip {
  id: string;
  name: string;
  glyph: string;
  color: number;
  stacks: number;
  desc?: string;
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
}

export interface ChoiceCard {
  key: string;
  name: string;
  glyph: string;
  color: number;
  desc: string;
  flavor: string;
  tag?: string;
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
  onSalvageSelected(): void;
  onEquipBest(): void;
  onCycleAutoSalvage(): void;
  onCycleFilterRarity(): void;
  onCycleFilterSlot(): void;
  onDismissIntro(): void;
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
  private inventoryRoot = new Container();
  private pauseRoot = new Container();
  private endRoot = new Container();
  private codexRoot = new Container();
  private introRoot = new Container();

  // 标题页引用
  private titleOuter = new Container();
  private titleInner = new Container();
  private titleEmblemGlow!: ReturnType<typeof makeGlowSprite>;
  private titleSword = new Container();
  private titleRecordText!: ReturnType<typeof makeText>;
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
  private buffStrip = new Container();
  private buffSeals = new Container();
  private buffTipLines: string[] = [];
  private buffSignature = '';
  private hurtOverlay!: Graphics;
  private lowHpFill = 0;
  private feedLayer = new Container();
  private feed: FeedEntry[] = [];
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
  private skillKeyTexts: Array<ReturnType<typeof makeText>> = [];
  private hudBagBtn!: MiniButton;
  private inventoryCloseBtn!: MiniButton;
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

  // 结算界面引用
  private endTitle!: ReturnType<typeof makeText>;
  private endSubtitle!: ReturnType<typeof makeText>;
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
    this.root.addChild(
      this.hudRoot,
      this.pauseRoot,
      this.levelupRoot,
      this.choiceRoot,
      this.inventoryRoot,
      this.endRoot,
      this.titleRoot,
      this.codexRoot,
      this.introRoot,
    );
    this.buildHud();
    this.buildTitle();
    this.buildLevelUp();
    this.buildChoice();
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
    const labels = ['左键', keyLabel(prefs.keyBindings.q), keyLabel(prefs.keyBindings.e), keyLabel(prefs.keyBindings.dash)];
    this.skillKeyTexts.forEach((text, index) => setText(text, labels[index] ?? ''));
    this.pauseKeyLabel = keyLabel(prefs.keyBindings.pause);
    this.muteKeyLabel = keyLabel(prefs.keyBindings.mute);
    if (this.hudBagBtn) this.hudBagBtn.setLabel(`背包 ${keyLabel(prefs.keyBindings.inventory)}`);
    if (this.inventoryCloseBtn) this.inventoryCloseBtn.setLabel(`关闭 ${keyLabel(prefs.keyBindings.inventory)}`);
    if (this.pauseResumeBtn) this.pauseResumeBtn.setSubLabel(this.pauseKeyLabel);
    if (this.pauseSoundBtn) this.pauseSoundBtn.setLabel(`${this.pauseMuted ? '音效：关闭' : '音效：开启'}  [${this.muteKeyLabel}]`);
    if (this.endSecondary) this.endSecondary.setSubLabel(this.pauseKeyLabel);
    if (this.hudHintText) {
      setText(
        this.hudHintText,
        `WASD 移动 · 鼠标或触控瞄准 · 左键 普攻 · ${keyLabel(prefs.keyBindings.q)} 裂空斩 · ${keyLabel(prefs.keyBindings.e)} 焚天斩 · ${keyLabel(prefs.keyBindings.dash)} 闪避 · ${keyLabel(prefs.keyBindings.inventory)} 背包 · ${keyLabel(prefs.keyBindings.pause)} 暂停`,
      );
    }
    this.rebuildTitleHints(prefs);
  }

  // 根据当前键位重建标题页底部的快捷键提示。
  private rebuildTitleHints(prefs: ControlPrefs): void {
    this.titleHintsRoot.removeChildren().forEach((child) => child.destroy({ children: true }));
    const hints: Array<[string, string]> = [
      ['WASD', '移动'],
      ['鼠标', '瞄准'],
      ['左键', '普攻'],
      [keyLabel(prefs.keyBindings.q), '裂空斩'],
      [keyLabel(prefs.keyBindings.e), '焚天斩'],
      [keyLabel(prefs.keyBindings.dash), '闪避'],
      [keyLabel(prefs.keyBindings.inventory), '背包'],
      [keyLabel(prefs.keyBindings.pause), '暂停'],
      [keyLabel(prefs.keyBindings.mute), '静音'],
    ];
    let hx = 0;
    let hy = 0;
    for (const [key, label] of hints) {
      const hint = makeKeyHint(key, label);
      if (hx + hint.width > 540 && hx > 0) {
        hx = 0;
        hy += 38;
      }
      hint.position.set(hx, hy);
      this.titleHintsRoot.addChild(hint);
      hx += hint.width + 18;
    }
  }

  // 按玩法口径格式化战绩进度：生存不展示伪波次，悬赏以契约份数表示，其余按波次。
  private formatProgress(wave: number): string {
    const mode = this.config.rules.mode;
    if (mode === 'survival') return '';
    if (mode === 'bounty') return `第 ${wave} 份契约`;
    return `第 ${wave} 波`;
  }

  // 初始化时仅显示标题页，隐藏其余界面。
  private resetVisibility(): void {
    this.hudRoot.visible = false;
    this.titleRoot.visible = true;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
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
    return `第 1 / ${this.config.waves.length} 波`;
  }

  // 生成顶部目标面板的初始副标题。
  private objectiveSubSeed(): string {
    const rules = this.config.rules;
    if (rules.mode === 'defense') return `核心 ${rules.coreHp} / ${rules.coreHp} · 第 1 / ${this.config.waves.length} 波`;
    if (rules.mode === 'survival') return `已坚持 00:00 · 场上敌人 0`;
    if (rules.mode === 'bounty') return `倒计时 ${formatTime(rules.bountySeconds)} · 目标 ${rules.bountyTargets}`;
    if (rules.mode === 'bossrush') return `连胜 0 · 击杀回血 ${Math.round(rules.bossRushHealPct * 100)}%`;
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
    return `${this.config.waves[0]?.theme ?? ''} · 残余 0`;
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

    // 左上角角色面板
    const playerPanel = new Container();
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
    this.waveBadgeGlyph = makeText(mode.glyph, { size: 22, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, shadow: true });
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
    this.soundBtn = makeMiniButton('音效 开', 70, 32, () => this.actions.onToggleMute(), { fontSize: 12 });
    this.soundBtn.view.position.set(306, 27);
    const pauseBtn = makeMiniButton('暂停', 62, 32, () => this.actions.onPause(), { fontSize: 12 });
    pauseBtn.view.position.set(377, 27);
    resPanel.addChild(this.hudBagBtn.view, this.soundBtn.view, pauseBtn.view);
    hud.addChild(resPanel);

    // 底部技能栏
    const skillBar = new Container();
    skillBar.position.set(720, 754);
    const slotDefs = [
      { glyph: '斩', color: COLORS.emberBright, key: '左键', cd: false },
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

    this.hudHintText = makeText('WASD 移动  ·  鼠标瞄准  ·  左键 普攻  ·  Q 裂空斩  ·  E 焚天斩  ·  Space 闪避  ·  B 背包', {
      size: 12,
      color: COLORS.muted,
      anchor: [0, 0.5],
    });
    this.hudHintText.position.set(28, 790);
    hud.addChild(this.hudHintText);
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
    const dim = new Graphics();
    dim.rect(0, 0, W, H).fill({ color: 0x05070f, alpha: 0.56 });
    root.addChild(dim);

    const accentLine = new Graphics();
    accentLine.moveTo(112, 136).lineTo(168, 136).stroke({ width: 2, color: COLORS.ember, alpha: 0.85 });
    accentLine.poly([180, 136, 185, 131, 190, 136, 185, 141]).fill(COLORS.gold);
    root.addChild(accentLine);
    const overline = makeText(this.config.meta.overline, { size: 14, color: COLORS.gold, letterSpacing: 4 });
    overline.position.set(202, 127);
    root.addChild(overline);

    // 玩法标签：在标题页直接标明当前玩法类型
    const mode = getGameplayMode(this.config.rules.mode);
    const modePill = new Graphics();
    modePill.roundRect(0, 0, 158, 32, 16).fill({ color: 0x0a101e, alpha: 0.9 });
    modePill.roundRect(0, 0, 158, 32, 16).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.45 });
    modePill.position.set(486, 119);
    root.addChild(modePill);
    const modeSeal = makeGlyphSeal(mode.glyph, COLORS.goldBright, 22);
    modeSeal.position.set(503, 135);
    root.addChild(modeSeal);
    const modePillText = makeText(`玩法 · ${mode.name}`, { size: 12, color: COLORS.goldBright, anchor: [0, 0.5] });
    modePillText.position.set(520, 135);
    root.addChild(modePillText);

    const dailyBtn = makeMiniButton('每日挑战', 92, 28, () => this.actions.onStartDaily(), { fontSize: 12 });
    dailyBtn.view.position.set(708, 135);
    const seedBtn = makeMiniButton('种子开局', 92, 28, () => this.actions.onStartSeed(), { fontSize: 12 });
    seedBtn.view.position.set(808, 135);
    const codexBtn = makeMiniButton('图鉴成就', 92, 28, () => this.actions.onOpenCodex(), { fontSize: 12 });
    codexBtn.view.position.set(908, 135);
    root.addChild(dailyBtn.view, seedBtn.view, codexBtn.view);
    this.titleDailyText = makeText('今日词缀：—', {
      size: 11,
      color: COLORS.goldDim,
      wrap: 256,
      lineHeight: 16,
    });
    this.titleDailyText.position.set(708, 164);
    root.addChild(this.titleDailyText);

    const titleText = this.config.meta.title;
    const titleChars = Math.max(1, Array.from(titleText).length);
    const titleSize = titleChars <= 4 ? 118 : Math.max(40, Math.min(96, Math.floor(600 / titleChars)));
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
    title.anchor.set(0, 0);
    title.position.set(106, 156 + Math.max(0, (118 - titleSize) * 0.44));
    root.addChild(title);

    const subtitleText = this.config.meta.subtitle;
    const subtitleChars = Array.from(subtitleText).length;
    const subtitleSize = subtitleChars > 32 ? 15 : subtitleChars > 22 ? 18 : 21;
    const subtitle = makeText(subtitleText, {
      size: subtitleSize,
      font: 'serif',
      color: 0xd9d2c3,
      letterSpacing: 2,
      shadow: true,
      wrap: 548,
      lineHeight: subtitleSize + 8,
    });
    subtitle.position.set(112, 314);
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
    // 分隔线与特性区起始位置随副标题实际高度下移，避免多行副标题被固定 y=360 的横线穿过。
    const dividerY = Math.max(360, Math.ceil(subtitle.y + subtitle.height) + 8);
    const div = new Graphics();
    div.moveTo(112, dividerY).lineTo(618, dividerY).stroke({ width: 1, color: COLORS.gold, alpha: 0.34 });
    div.poly([112, dividerY, 117, dividerY - 5, 122, dividerY, 117, dividerY + 5]).fill(COLORS.gold);
    root.addChild(div);
    const featuresTop = dividerY + 32;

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
      features = [
        ['核', '守护核心', `核心 ${rules.coreHp} 生命${rules.coreRegen > 0 ? ` · 每秒回复 ${Math.round(rules.coreRegen * 1000) / 10}%` : ''}`, COLORS.teal],
        ['塔', '炮塔协防', rules.towerKindsEnabled ? `${rules.towerCount} 座自动防御塔 · ${towerStyle}` : `${rules.towerCount} 座基础防御塔 · 单发炮击`, COLORS.goldBright],
        ['潮', `${waveCount} 波围攻`, `${enemyKinds} 类怪物直扑核心`, COLORS.emberBright],
        ['守', '守住核心', rules.coreRepairEnabled ? '清波与击杀首领可修复核心' : '核心不会自动修复', COLORS.ice],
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
      features = [
        ['王', `${waveCount} 王连战`, `击败首领回复 ${Math.round(rules.bossRushHealPct * 100)}% 生命`, COLORS.emberBright],
        ['祝', rules.bossRushBlessingEnabled ? '连战祝福' : '无连战祝福', rules.bossRushBlessingEnabled ? '每位首领必掉随机恩赐祝福' : '击败首领不再赠送额外恩赐', COLORS.violet],
        ['宝', '丰厚战利品', `${this.config.loot.bossItemCount} 件首领装备与大量金币`, COLORS.goldBright],
        ['连', rules.bossRushBlessingEnabled ? '连胜追踪' : '首领连战', rules.bossRushBlessingEnabled ? '连胜层数实时显示 · 越战越强' : '逐波击败首领即可通关', COLORS.teal],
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
      features = [
        ['时', '限时通关', `倒计时 ${formatTime(rules.challengeSeconds)} · 清空 ${waveCount} 波`, 0xff6b8a],
        ['评', 'S / A / B / C 评级', '剩余 50% / 30% / 15% 时间定档', COLORS.goldBright],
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
      features = [
        ['门', `${waveCount} 波选门`, `每波清场后 ${rules.gateChoices} 选 1 命运之门`, COLORS.violet],
        ['择', '七种门扉', rules.gateCurseEnabled ? '恩赐·财富·复苏·武装·力量·生机·诅咒' : '恩赐·财富·复苏·武装·力量·生机', COLORS.goldBright],
        ['刃', '流派开局', `${getCombatStyle(rules.combatStyle).name} · 恩赐构筑逐波累积`, COLORS.emberBright],
        ['变', '波次事件', rules.waveEventsEnabled ? '血月 / 金雨 / 猎杀令 / 疾风随机降临' : `${enemyKinds} 类怪物 · 连杀赏金`, COLORS.teal],
      ];
    } else {
      features = [
        ['升', '升级觉醒', `每级三选一 · ${this.config.boons.length} 种恩赐`, COLORS.emberBright],
        ['刃', '刷怪爆装', `${SLOT_ORDER.length} 部位 · ${this.config.loot.rarities.length} 档稀有度`, COLORS.ember],
        ['王', `${waveCount} 波试炼`, `${enemyKinds} 类怪物${rules.killStreakEnabled ? ` · 每 ${rules.killStreakStep} 杀连杀赏金` : ''}`, COLORS.emberBright],
        ['烬', '极限挑战', '自动拾取换装与战绩存档', COLORS.teal],
      ];
    }
    features.forEach(([glyph, name, desc, color], index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 112 + col * 262;
      const y = featuresTop + row * 54;
      const seal = makeGlyphSeal(glyph, color, 34);
      seal.position.set(x + 17, y + 17);
      root.addChild(seal);
      const nameText = makeText('', { size: 17, font: 'serif', color: COLORS.bone, weight: 'bold' });
      setText(nameText, name, 212);
      nameText.position.set(x + 44, y - 1);
      const descText = makeText('', { size: 12, color: COLORS.muted });
      setText(descText, desc, 212);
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
    startBtn.view.position.set(112, 552);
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
        editorBtn.view.position.set(400, 552);
        root.addChild(editorBtn.view);
      }
      const studioBtn = makeButton({
        label: this.workspace && !this.editorEnabled ? '返回工坊' : '游戏工坊',
        width: 132,
        height: 62,
        fontSize: 17,
        onClick: () => this.actions.onOpenStudio(),
      });
      studioBtn.view.position.set(this.editorEnabled ? 544 : 400, 552);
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
      588,
    );
    startHint.position.set(112, 622);
    root.addChild(startHint);

    this.titleHintsRoot = new Container();
    this.titleHintsRoot.position.set(112, 648);
    root.addChild(this.titleHintsRoot);

    const recordLine = new Graphics();
    recordLine.moveTo(112, 768).lineTo(700, 768).stroke({ width: 1, color: COLORS.gold, alpha: 0.18 });
    root.addChild(recordLine);
    const recordLabel = makeText('最佳战绩', { size: 13, color: COLORS.gold, letterSpacing: 2 });
    recordLabel.position.set(112, 764);
    root.addChild(recordLabel);
    this.titleRecordText = makeText('尚无征战记录', { size: 14, color: COLORS.bone });
    this.titleRecordText.position.set(208, 763);
    root.addChild(this.titleRecordText);
    this.titleLeaderboardText = makeText('本地挑战榜：暂无记录', { size: 12, color: COLORS.dim });
    this.titleLeaderboardText.position.set(112, 722);
    root.addChild(this.titleLeaderboardText);

    // 页脚右端预留约 90px 控制列，避免与右下角固定的操作说明 / 操控按钮重叠；预览模式提示战绩不会保存。
    const footer = makeText(
      this.previewMode
        ? `PixiJS 8 渲染  ·  ${mode.name}  ·  预览模式 · 战绩不会保存`
        : `PixiJS 8 渲染  ·  ${mode.name}  ·  键鼠 / 触控 / 手柄  ·  本地战绩存档`,
      { size: 12, color: COLORS.dim, anchor: [1, 0] },
    );
    footer.position.set(1314, 764);
    root.addChild(footer);

    this.buildTitleEmblem(root);
  }

  // 构建标题右侧的旋转裂隙徽记与中央长剑。
  private buildTitleEmblem(root: Container): void {
    const emblem = new Container();
    emblem.position.set(1046, 398);
    // 标题徽记仅作装饰，关闭交互避免大范围光晕包围盒拦截标题页按钮点击。
    emblem.eventMode = 'none';

    this.titleEmblemGlow = makeGlowSprite(this.textures.glow, COLORS.ember, 8.2, 0.18);
    emblem.addChild(this.titleEmblemGlow);

    const outerG = new Graphics();
    outerG.circle(0, 0, 214).stroke({ width: 2.4, color: COLORS.gold, alpha: 0.42 });
    outerG.circle(0, 0, 198).stroke({ width: 1, color: COLORS.gold, alpha: 0.24 });
    for (let index = 0; index < 24; index += 1) {
      const angle = (index / 24) * Math.PI * 2;
      const radius = index % 2 === 0 ? 228 : 222;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (index % 2 === 0) {
        outerG.poly([px, py - 6, px + 5, py, px, py + 6, px - 5, py]).fill({ color: COLORS.gold, alpha: 0.5 });
      } else {
        outerG.moveTo(Math.cos(angle) * 218, Math.sin(angle) * 218)
          .lineTo(Math.cos(angle) * 232, Math.sin(angle) * 232)
          .stroke({ width: 2, color: COLORS.teal, alpha: 0.42 });
      }
    }
    for (let index = 0; index < 8; index += 1) {
      const angle = (index / 8) * Math.PI * 2;
      outerG.arc(0, 0, 244, angle, angle + 0.42).stroke({ width: 3, color: COLORS.gold, alpha: 0.3 });
      outerG.arc(0, 0, 180, angle + 0.25, angle + 0.5).stroke({ width: 4, color: COLORS.ember, alpha: 0.28 });
    }
    this.titleOuter.addChild(outerG);

    const innerG = new Graphics();
    innerG.circle(0, 0, 150).stroke({ width: 1.8, color: COLORS.teal, alpha: 0.36 });
    innerG.poly([0, -150, 150, 0, 0, 150, -150, 0]).stroke({ width: 1.2, color: COLORS.gold, alpha: 0.32 });
    innerG.poly([0, -150, 0, 150]).stroke({ width: 1, color: COLORS.gold, alpha: 0.14 });
    innerG.poly([-150, 0, 150, 0]).stroke({ width: 1, color: COLORS.gold, alpha: 0.14 });
    for (let index = 0; index < 6; index += 1) {
      const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
      innerG.arc(0, 0, 128, angle, angle + 0.62).stroke({ width: 2.4, color: COLORS.gold, alpha: 0.35 });
    }
    this.titleInner.addChild(innerG);
    emblem.addChild(this.titleOuter, this.titleInner);

    const rift = new Graphics();
    rift.circle(0, 0, 142).fill({ color: 0x070a15, alpha: 0.94 });
    rift.circle(0, 0, 126).fill({ color: 0x0e1428, alpha: 0.95 });
    rift.circle(0, 0, 104).fill({ color: 0x151b36, alpha: 0.85 });
    rift.circle(0, 0, 142).stroke({ width: 2, color: COLORS.gold, alpha: 0.45 });
    rift.circle(0, 0, 118).stroke({ width: 1, color: COLORS.teal, alpha: 0.25 });
    for (let index = 0; index < 5; index += 1) {
      const angle = (index / 5) * Math.PI * 2 + 0.4;
      rift.moveTo(Math.cos(angle) * 20, Math.sin(angle) * 20)
        .lineTo(Math.cos(angle + 0.2) * 62, Math.sin(angle + 0.2) * 62)
        .lineTo(Math.cos(angle - 0.06) * 112, Math.sin(angle - 0.06) * 112)
        .stroke({ width: 1.6, color: index % 2 === 0 ? COLORS.ember : COLORS.violet, alpha: 0.35 });
    }
    emblem.addChild(rift);

    const swordGlow = makeGlowSprite(this.textures.glow, COLORS.ember, 2.8, 0.38);
    swordGlow.position.set(0, 8);
    emblem.addChild(swordGlow);

    this.titleSword = new Container();
    const sg = new Graphics();
    // 剑刃（剑尖朝下）
    sg.poly([-13, -88, 13, -88, 10, 68, 0, 112, -10, 68]).fill(0xdfe8f6);
    sg.poly([0, -88, 13, -88, 10, 68, 0, 112]).fill(0xffffff);
    sg.poly([-13, -88, 0, -88, 0, 112, -10, 68]).fill({ color: 0x9fb3d1, alpha: 0.55 });
    sg.moveTo(0, -86).lineTo(0, 104).stroke({ width: 2, color: 0x7f95b8, alpha: 0.7 });
    sg.moveTo(-9, -80).lineTo(-8, 62).stroke({ width: 2, color: COLORS.emberHot, alpha: 0.95 });
    sg.poly([-13, -88, 13, -88, 10, 68, 0, 112, -10, 68]).stroke({ width: 2, color: 0xffffff, alpha: 0.75 });
    for (const y of [-34, -6, 22]) {
      sg.poly([0, y - 9, 6, y, 0, y + 9, -6, y]).fill({ color: COLORS.ember, alpha: 0.85 });
    }
    // 护手
    sg.roundRect(-58, -106, 116, 16, 6).fill(COLORS.gold);
    sg.roundRect(-58, -106, 116, 16, 6).stroke({ width: 2, color: 0xfff0cf, alpha: 0.85 });
    sg.roundRect(-64, -110, 16, 24, 5).fill(0xc98a3c);
    sg.roundRect(48, -110, 16, 24, 5).fill(0xc98a3c);
    sg.poly([0, -108, 10, -98, 0, -88, -10, -98]).fill(COLORS.ember);
    sg.circle(0, -98, 3.5).fill(0xfff3cf);
    // 剑柄与配重球
    sg.roundRect(-7, -160, 14, 56, 4).fill(0x4a2528);
    for (let index = 0; index < 4; index += 1) {
      sg.moveTo(-7, -150 + index * 12).lineTo(7, -156 + index * 12).stroke({ width: 2, color: COLORS.gold, alpha: 0.7 });
    }
    sg.poly([0, -184, 15, -168, 0, -154, -15, -168]).fill(COLORS.gold);
    sg.poly([0, -184, 15, -168, 0, -154]).fill(0xffe9bd);
    sg.circle(0, -168, 4).fill(COLORS.ember);
    this.titleSword.addChild(sg);
    this.titleSword.position.set(0, 6);
    emblem.addChild(this.titleSword);

    root.addChild(emblem);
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

  // 重建抉择卡片列表，展示选项名称、说明、氛围文案与快捷键。
  private rebuildChoiceCards(view: ChoiceView): void {
    this.choiceCards.removeChildren().forEach((child) => child.destroy({ children: true }));
    this.choiceSelectors = [];
    const cardW = 300;
    const cardH = 386;
    const cardGap = 24;
    const count = view.choices.length;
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

      const sealGlow = makeGlowSprite(this.textures.glow, card.color, 1.5, 0.35);
      sealGlow.position.set(cardW / 2, 96);
      const seal = makeGlyphSeal(card.glyph, card.color, 74);
      seal.position.set(cardW / 2, 96);
      root.addChild(sealGlow, seal);

      const name = makeText(card.name, { size: 28, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5, letterSpacing: 3, shadow: true });
      name.position.set(cardW / 2, 164);
      root.addChild(name);
      const sep = new Graphics();
      drawDivider(sep, cardW / 2, 192, 210, card.color, 0.4);
      root.addChild(sep);
      const desc = makeText(card.desc, { size: 16.5, color: COLORS.bone, anchor: [0.5, 0], align: 'center', wrap: 240, lineHeight: 24 });
      desc.position.set(cardW / 2, 208);
      root.addChild(desc);
      const flavor = makeText(card.flavor, { size: 12.5, font: 'serif', color: COLORS.muted, anchor: [0.5, 0], align: 'center', wrap: 244, lineHeight: 19 });
      flavor.position.set(cardW / 2, 316);
      root.addChild(flavor);
      const chooseText = makeText('确认选择', { size: 14, color: card.color, weight: 'bold', anchor: 0.5, letterSpacing: 2 });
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
    const subtitle = makeText('拾取更高战力的装备会自动换上；也可在此对比、手动更换或分解换取金币。', { size: 13, color: COLORS.muted });
    subtitle.position.set(34, 52);
    panel.addChild(title, subtitle);

    const bestBtn = makeMiniButton('一键最优  F', 120, 34, () => this.actions.onEquipBest(), { fontSize: 13 });
    bestBtn.view.position.set(1064, 34);
    this.inventoryCloseBtn = makeMiniButton('关闭  B', 92, 34, () => this.actions.onCloseInventory(), { fontSize: 13 });
    this.inventoryCloseBtn.view.position.set(1188, 34);
    panel.addChild(bestBtn.view, this.inventoryCloseBtn.view);
    panel.addChild(this.inventoryBody);
    root.addChild(panel);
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
    const body = this.inventoryBody;
    body.removeChildren().forEach((child) => child.destroy({ children: true }));

    // 左列：角色属性
    const statsX = 28;
    const statsY = 86;
    const statsBg = new Graphics();
    drawChamferPanel(statsBg, 300, 524, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
    statsBg.position.set(statsX, statsY);
    body.addChild(statsBg);
    const statsTitle = makeText('角色属性', { size: 17, font: 'display', color: COLORS.gold, weight: 'bold', letterSpacing: 2 });
    statsTitle.position.set(statsX + 16, statsY + 12);
    const statsMeta = makeText(`Lv.${view.level}  ·  战力 ${view.power}`, { size: 12, color: COLORS.muted, anchor: [1, 0] });
    statsMeta.position.set(statsX + 284, statsY + 16);
    body.addChild(statsTitle, statsMeta);
    const lineG = new Graphics();
    STAT_ORDER.forEach((key, index) => {
      const y = statsY + 46 + index * 38;
      const label = makeText(STAT_META[key].label, { size: 13.5, color: COLORS.muted });
      label.position.set(statsX + 18, y);
      const value = makeText(formatPlayerStat(key, view.stats), { size: 14.5, color: COLORS.bone, weight: 'bold', anchor: [1, 0] });
      value.position.set(statsX + 282, y - 1);
      lineG.moveTo(statsX + 18, y + 28).lineTo(statsX + 282, y + 28).stroke({ width: 1, color: COLORS.line, alpha: 0.5 });
      body.addChild(label, value);
    });
    body.addChild(lineG);

    const autoLabel = view.autoSalvageBelow < 0 ? '关闭' : `≤${rarityLabel(view.autoSalvageBelow, this.config)}`;
    const filterRarityText = view.filterRarity < 0 ? '全部' : `≥${rarityLabel(view.filterRarity, this.config)}`;
    const filterSlotText = view.filterSlot === 'all' ? '全部' : this.slotInfo(view.filterSlot).label;
    const autoBtn = makeMiniButton(`分解:${autoLabel}`, 94, 24, () => this.actions.onCycleAutoSalvage(), { fontSize: 10 });
    autoBtn.view.position.set(statsX + 54, statsY + 506);
    const rarityFilterBtn = makeMiniButton(`稀有:${filterRarityText}`, 92, 24, () => this.actions.onCycleFilterRarity(), { fontSize: 10 });
    rarityFilterBtn.view.position.set(statsX + 153, statsY + 506);
    const slotFilterBtn = makeMiniButton(`部位:${filterSlotText}`, 92, 24, () => this.actions.onCycleFilterSlot(), { fontSize: 10 });
    slotFilterBtn.view.position.set(statsX + 249, statsY + 506);
    body.addChild(autoBtn.view, rarityFilterBtn.view, slotFilterBtn.view);

    // 中列：当前装备
    const eqX = 344;
    const eqBg = new Graphics();
    drawChamferPanel(eqBg, 360, 524, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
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
      const scoreText = item ? makeText(`战力 ${item.score}`, { size: 11, color: COLORS.gold, anchor: [1, 0] }) : null;
      const nameText = makeText('', { size: 15, font: 'display', color: item ? rarityColor : COLORS.dim, weight: 'bold' });
      setText(nameText, item ? item.name : '未装备', scoreText ? 322 - 58 - scoreText.width - 8 : 264);
      nameText.position.set(58, 20);
      card.addChild(nameText);
      if (item && scoreText) {
        scoreText.position.set(322, 10);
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
    drawChamferPanel(bagBg, 528, 524, { cut: 12, fill: 0x0d1424, fillAlpha: 0.82, line: COLORS.line, lineAlpha: 0.6 });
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
      const statsRaw = `选中属性：${lines.join('  ·  ')}${extraParts.length > 0 ? `\n${extraParts.join('\n')}` : ''}`;
      const statsText = makeText(statsRaw, { size: 11, color: extraParts.length > 0 ? COLORS.bone : COLORS.muted, wrap: 336, lineHeight: 14 });
      // 属性差文本行数会随词条数量变化，属性摘要紧随其后避免长文本重叠。
      statsText.position.set(bagX + 16, detailY + 25 + diffText.height + 2);
      body.addChild(statsText);

      const equipBtn = makeMiniButton('装备 Enter', 90, 32, () => this.actions.onEquipSelected(), { fontSize: 12 });
      equipBtn.view.position.set(bagX + 386, detailY + 62);
      const salvageBtn = makeMiniButton(`分解 +${salvageValue(selectedItem)}`, 90, 32, () => this.actions.onSalvageSelected(), {
        fontSize: 12,
        color: 0xffc1b8,
      });
      salvageBtn.view.position.set(bagX + 476, detailY + 62);
      body.addChild(equipBtn.view, salvageBtn.view);
    } else {
      const hint = makeText('选择一件背包装备即可查看当前装备对比与属性差；按 F 一键换上各部位最高战力，左侧可设置自动分解与掉落筛选。', {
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
    this.endSubtitle.position.set(380, 112);
    const divider = new Graphics();
    drawDivider(divider, 380, 136, 480, COLORS.gold, 0.5);
    panel.addChild(this.endTitle, this.endSubtitle, divider);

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
    this.endModifiersText = makeText('', { size: 12, color: COLORS.goldDim, anchor: 0.5 });
    this.endModifiersText.position.set(380, 374);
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
    panel.addChild(this.endScoreText, this.endRecordText, this.endModifiersText, this.endAchievementText, this.endStoryText, this.endNewRecord);

    this.endPrimary = makeButton({ label: '再度启程', width: 292, height: 56, primary: true, fontSize: 21, subLabel: 'Enter', onClick: () => this.actions.onRestart() });
    this.endPrimary.view.position.set(80, 486);
    this.endSecondary = makeButton({ label: '返回标题', width: 260, height: 56, fontSize: 19, subLabel: 'Esc', onClick: () => this.actions.onReturnTitle() });
    this.endSecondary.view.position.set(414, 486);
    panel.addChild(this.endPrimary.view, this.endSecondary.view);
    root.addChild(panel);
  }

  // 显示标题页并刷新历史最佳战绩与本地挑战榜，按玩法口径展示进度并附带今日最佳与今日词缀。
  showTitle(record: RecordData, runs: RunRecordEntry[] = [], daily: { date: string; runs: number; score: number } | null = null, dailyModifiers = ''): void {
    this.resetVisibility();
    setText(this.titleDailyText, `今日词缀：${dailyModifiers || '无'}`);
    // 预览模式为沙盒试玩：不展示历史战绩与挑战榜，改为提示战绩不会保存。
    if (this.previewMode) {
      setText(this.titleRecordText, '预览模式 · 战绩不会保存', 720);
      this.titleRecordCache = '预览模式 · 战绩不会保存';
      setText(this.titleLeaderboardText, '沙盒预览 · 本地挑战榜不记录', 588);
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
    setText(this.titleRecordText, recordText, 720);
    this.titleRecordCache = recordText;
    const ranking = runs
      .slice(0, 3)
      .map((run, index) => {
        const runProgress = this.formatProgress(run.wave);
        return `${index + 1}. ${formatNumber(run.score)} 分 · ${run.victory ? '通关' : runProgress || '未通关'}`;
      })
      .join('   ');
    const emptyBoard = hasDaily ? '本地挑战榜：常规战绩暂无记录 · 今日每日挑战已单独留档' : '本地挑战榜：暂无记录，完成一局后自动上榜';
    setText(this.titleLeaderboardText, ranking ? `本地挑战榜：${ranking}` : emptyBoard, 588);
  }

  // 进入战斗时隐藏标题页并显示 HUD。
  showHud(): void {
    this.titleRoot.visible = false;
    this.hudRoot.visible = true;
    this.pauseRoot.visible = false;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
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
    this.inventoryRoot.visible = false;
  }

  // 显示暂停界面并填充本局统计，首项按玩法口径展示进度。
  showPause(view: PauseView): void {
    this.pauseRoot.visible = true;
    const mode = this.config.rules.mode;
    const rules = this.config.rules;
    if (mode === 'survival') {
      setText(this.pauseStatLabels[0], '已坚持');
      setText(this.pauseStats[0], formatTime(view.time));
    } else if (mode === 'bounty') {
      setText(this.pauseStatLabels[0], '当前契约');
      setText(this.pauseStats[0], `第 ${Math.min(view.wave, rules.bountyContracts)} / ${rules.bountyContracts} 份`);
    } else if (mode === 'challenge') {
      setText(this.pauseStatLabels[0], '挑战剩余');
      setText(this.pauseStats[0], formatCountdown(view.challengeLeft ?? 0));
      // 暂停面板补充展示当前生效词缀与按剩余时间估算的评级，弥补 HUD 首领战与可读宽度限制下缺失的信息。
      const mods = view.challengeModifiers ?? formatModifierList(rules.challengeModifierIds);
      const rankDef = getChallengeRankDef(evaluateChallengeRank((view.challengeLeft ?? 0) / Math.max(1, rules.challengeSeconds)));
      const info = [mods ? `词缀：${mods}` : '无附加词缀'];
      if (rankDef) info.push(`当前评级 ${rankDef.key} 级`);
      setText(this.pauseModifiersText, info.join('  ·  '), 460);
      this.pauseModifiersText.visible = true;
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
    // 词缀与评级说明行仅挑战模式显示，其余玩法在切换至此状态时隐藏。
    this.pauseModifiersText.visible = mode === 'challenge';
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
    const mode = this.config.rules.mode;
    const rules = this.config.rules;
    let firstLabel = '到达波次';
    let firstValue = view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`;
    if (mode === 'survival') {
      firstLabel = '生存时长';
      firstValue = formatTime(view.time);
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
    }
    setText(this.endStatLabels[0], firstLabel);
    const values = [
      firstValue,
      `Lv.${view.level}`,
      formatNumber(view.kills),
      formatNumber(view.gold),
      formatNumber(view.power),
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
      rankColor = rankDef?.color ?? 0xff8a7a;
      if (rankDef) {
        modifierParts.push(`挑战评级 ${rankDef.key} 级（${rankDef.name}） · 剩余 ${formatCountdown(view.challengeRemaining ?? 0)}`);
      } else {
        modifierParts.push(`${timeout ? '倒计时归零' : '角色倒下'} · 未获得评级`);
      }
    }
    const modifiersLine = modifierParts.join('  ·  ');
    this.endModifiersText.text = modifiersLine;
    // 挑战结果行使用评级色或失败红，提高与暗色面板的对比度；其他玩法保留原暗金色。
    this.endModifiersText.style.fill = hex(mode === 'challenge' ? (rankColor ?? COLORS.goldDim) : COLORS.goldDim);
    this.endModifiersText.visible = modifiersLine.length > 0;
    // 结算时新解锁的成就：列出名称，避免只在战斗状态播报而在结算页缺失。
    const achLine = view.newAchievements?.length ? `新成就：${view.newAchievements.map((item) => item.name).join('、')}` : '';
    setText(this.endAchievementText, achLine, 700);
    this.endAchievementText.visible = achLine.length > 0;
    const endingText = view.ending ?? '';
    // 结局文案可含多行：按新纪录徽标是否显示限制总高度，超出时缩小字号或截断，避免压住徽标与按钮。
    const storyMaxHeight = this.endNewRecord.visible ? 60 : 88;
    if (endingText.length > 0) {
      fitTextHeight(this.endStoryText, endingText, storyMaxHeight, 14, 20, 11);
    } else {
      // 恢复默认字号与行高，避免上一局缩小的样式残留到下一局。
      this.endStoryText.style.fontSize = 14;
      this.endStoryText.style.lineHeight = 20;
      this.endStoryText.text = '';
    }
    this.endStoryText.visible = endingText.length > 0;
    const primaryLabel = view.victory ? '再度启程' : '再次挑战';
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

  // 清空播报、掉落消息与临时界面状态，准备开始新一局。
  clearTransient(): void {
    this.announceRoot.visible = false;
    for (const entry of this.feed) entry.text.destroy();
    this.feed = [];
    this.feedLayer.removeChildren();
    this.hurtOverlay.alpha = 0;
    this.lowHpFill = 0;
    this.levelupRoot.visible = false;
    this.choiceRoot.visible = false;
    this.inventoryRoot.visible = false;
    this.pauseRoot.visible = false;
    this.endRoot.visible = false;
    this.codexRoot.visible = false;
    this.introRoot.visible = false;
  }

  // 根据每帧状态刷新 HUD 的数值、血条、技能冷却与首领血条。
  updateHud(state: HudState): void {
    setText(this.levelText, String(state.level));
    setText(this.hpText, `${Math.max(0, Math.ceil(state.hp))} / ${Math.round(state.maxHp)}`);
    this.hpFill.scale.x = clamp(state.hp / Math.max(1, state.maxHp), 0, 1);
    setText(this.xpText, `经验 ${Math.floor(state.xp)} / ${state.xpNext}`);
    this.xpFill.scale.x = clamp(state.xp / Math.max(1, state.xpNext), 0.001, 1);
    setText(this.powerText, `战力 ${formatNumber(state.power)}`);
    setText(this.goldText, formatNumber(state.gold));
    setText(this.killText, formatNumber(state.kills));
    setText(this.timerText, `用时 ${formatTime(state.time)}`);
    setText(this.seedText, `${state.seedText} · 点击复制`);
    this.seedText.tint = state.dailyChallenge ? COLORS.goldBright : COLORS.muted;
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
      setText(this.bossHpText, `${formatNumber(Math.max(0, boss.hp))} / ${formatNumber(boss.maxHp)}`);
      this.bossFill.scale.x = clamp(boss.hp / Math.max(1, boss.maxHp), 0.001, 1);
      // 首领血条占据目标面板位置时，为守护核心、首领连战、挑战与无尽模式保留紧凑的目标进度信息。
      const bossMode = this.config.rules.mode;
      let objectiveWidth = 0;
      if (bossMode === 'defense' || bossMode === 'bossrush' || bossMode === 'challenge' || bossMode === 'endless') {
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
        setText(this.waveSub, state.objectiveSub ?? '', 330);
        this.waveFill.scale.x = clamp(state.objectiveRatio ?? 0.001, 0.001, 1);
      } else {
        setText(this.waveTitle, `第 ${state.wave} / ${state.totalWaves} 波`, 330);
        setText(this.waveSub, `${state.theme} · 残余 ${state.remaining}`, 330);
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
      this.buffTipLines = state.boons.map((boon) => `${boon.name} ×${boon.stacks}${boon.desc ? `：${boon.desc}` : ''}`);
      state.boons.forEach((boon, index) => {
        const seal = makeGlyphSeal(boon.glyph, boon.color, 28);
        seal.position.set(index * 32 + 14, 14);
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
    if (this.titleRoot.visible) {
      if (this.reducedMotion) {
        this.titleOuter.rotation = 0;
        this.titleInner.rotation = 0;
        this.titleEmblemGlow.alpha = 0.16;
        this.titleSword.y = 6;
        this.titleSword.rotation = 0;
      } else {
        this.titleOuter.rotation += dt * 0.075;
        this.titleInner.rotation -= dt * 0.12;
        this.titleEmblemGlow.alpha = 0.16 + 0.05 * Math.sin(this.elapsed * 1.8);
        this.titleSword.y = 6 + Math.sin(this.elapsed * 1.35) * 6;
        this.titleSword.rotation = Math.sin(this.elapsed * 0.7) * 0.035;
      }
    }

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
