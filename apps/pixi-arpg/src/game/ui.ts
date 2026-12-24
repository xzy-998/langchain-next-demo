import { Container, FillGradient, Graphics, Text, TextStyle } from 'pixi.js';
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
import type { BoonDef, GameConfig, Item, PlayerStats, RecordData, RunResult, SlotId } from './types.ts';
import { getGameplayMode } from './modes.ts';
import type { GlowTextures } from './art.ts';
import { itemStatLines, itemSummary, salvageValue } from './items.ts';
import { calcPower, formatPlayerStat } from './progression.ts';
import { clamp, formatNumber, formatTime } from './utils.ts';
import {
  drawChamferPanel,
  drawCornerOrnaments,
  drawDivider,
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
  objectiveTitle?: string;
  objectiveSub?: string;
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
}

export interface PauseView {
  wave: number;
  level: number;
  kills: number;
  gold: number;
  power: number;
  time: number;
  muted: boolean;
}

export interface EndView extends RunResult {
  record: RecordData;
}

export interface UIActions {
  onStart(): void;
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
  private config: GameConfig;
  private elapsed = 0;

  private hudRoot = new Container();
  private titleRoot = new Container();
  private levelupRoot = new Container();
  private inventoryRoot = new Container();
  private pauseRoot = new Container();
  private endRoot = new Container();

  // 标题页引用
  private titleOuter = new Container();
  private titleInner = new Container();
  private titleEmblemGlow!: ReturnType<typeof makeGlowSprite>;
  private titleSword = new Container();
  private titleRecordText!: ReturnType<typeof makeText>;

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
  private levelupSubtitle!: ReturnType<typeof makeText>;

  // 背包界面引用
  private inventoryBody = new Container();
  private titleRecordCache = '';

  // 暂停界面引用
  private pauseStats: ReturnType<typeof makeText>[] = [];
  private pauseSoundBtn!: UiButton;

  // 结算界面引用
  private endTitle!: ReturnType<typeof makeText>;
  private endSubtitle!: ReturnType<typeof makeText>;
  private endStats: ReturnType<typeof makeText>[] = [];
  private endRecordText!: ReturnType<typeof makeText>;
  private endNewRecord!: ReturnType<typeof makeText>;
  private endPrimary!: UiButton;
  private endSecondary!: UiButton;
  private endPrimaryLabel = '';

  constructor(textures: GlowTextures, actions: UIActions, config: GameConfig, options: { editorEnabled?: boolean } = {}) {
    this.textures = textures;
    this.actions = actions;
    this.config = config;
    this.editorEnabled = options.editorEnabled !== false;
    this.root = new Container();
    this.root.addChild(
      this.hudRoot,
      this.pauseRoot,
      this.levelupRoot,
      this.inventoryRoot,
      this.endRoot,
      this.titleRoot,
    );
    this.buildHud();
    this.buildTitle();
    this.buildLevelUp();
    this.buildInventory();
    this.buildPause();
    this.buildEnd();
    this.resetVisibility();
  }

  // 初始化时仅显示标题页，隐藏其余界面。
  private resetVisibility(): void {
    this.hudRoot.visible = false;
    this.titleRoot.visible = true;
    this.levelupRoot.visible = false;
    this.inventoryRoot.visible = false;
    this.pauseRoot.visible = false;
    this.endRoot.visible = false;
  }

  // 生成顶部目标面板的初始标题，首次更新 HUD 前占位使用。
  private objectiveTitleSeed(): string {
    const rules = this.config.rules;
    if (rules.mode === 'defense') return '守护核心';
    if (rules.mode === 'survival') return `限时生存 ${formatTime(rules.survivalSeconds)}`;
    if (rules.mode === 'bounty') return `悬赏契约 1 / ${rules.bountyContracts}`;
    if (rules.mode === 'bossrush') return `首领连战 1 / ${this.config.waves.length}`;
    return `第 1 / ${this.config.waves.length} 波`;
  }

  // 生成顶部目标面板的初始副标题。
  private objectiveSubSeed(): string {
    const rules = this.config.rules;
    if (rules.mode === 'defense') return `核心 ${rules.coreHp} / ${rules.coreHp} · 第 1 / ${this.config.waves.length} 波`;
    if (rules.mode === 'survival') return `已坚持 00:00 · 场上敌人 0`;
    if (rules.mode === 'bounty') return `倒计时 ${formatTime(rules.bountySeconds)} · 目标 ${rules.bountyTargets}`;
    if (rules.mode === 'bossrush') return `连胜 0 · 击杀回血 ${Math.round(rules.bossRushHealPct * 100)}%`;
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

    const nameText = makeText(this.config.meta.heroName, { size: 21, font: 'display', color: COLORS.bone, weight: 'bold', shadow: true });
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
    this.xpText = makeText('经验 0 / 28', { size: 11, color: COLORS.muted });
    this.xpText.position.set(92, 73);
    playerPanel.addChild(this.xpText);
    this.powerText = makeText('战力 0', { size: 12, color: COLORS.gold, anchor: [1, 0] });
    this.powerText.position.set(372, 72);
    playerPanel.addChild(this.powerText);
    hud.addChild(playerPanel);

    this.buffStrip.position.set(36, 126);
    hud.addChild(this.buffStrip);

    // 顶部中央目标面板：玩法徽记、目标标题、副标题与分段进度条
    this.wavePanel.position.set(570, 14);
    const mode = getGameplayMode(this.config.rules.mode);
    const wp = new Graphics();
    drawChamferPanel(wp, 300, 74, {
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
    wp.roundRect(66, 56, 216, 6, 3).fill({ color: 0x05070f, alpha: 0.95 });
    wp.roundRect(66, 56, 216, 6, 3).stroke({ width: 1, color: COLORS.gold, alpha: 0.24 });
    this.wavePanel.addChild(wp);
    this.waveFill = new Graphics();
    this.waveFillColor = COLORS.gold;
    this.waveFill.roundRect(0, 0, 210, 3, 1.5).fill(COLORS.gold);
    this.waveFill.position.set(69, 57.5);
    this.wavePanel.addChild(this.waveFill);
    this.waveBadgeGlyph = makeText(mode.glyph, { size: 22, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, shadow: true });
    this.waveBadgeGlyph.position.set(38, 36);
    this.waveTitle = makeText(this.objectiveTitleSeed(), { size: 18, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, shadow: true });
    this.waveTitle.position.set(176, 12);
    this.waveSub = makeText(this.objectiveSubSeed(), { size: 11.5, color: COLORS.muted, anchor: 0.5 });
    this.waveSub.position.set(176, 36);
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
    this.bossPanel.addChild(this.bossTitle, this.bossName, this.bossHpText);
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

    const bagBtn = makeMiniButton('背包 B', 86, 32, () => this.actions.onOpenInventory(), { fontSize: 12 });
    bagBtn.view.position.set(226, 27);
    this.soundBtn = makeMiniButton('音效 开', 70, 32, () => this.actions.onToggleMute(), { fontSize: 12 });
    this.soundBtn.view.position.set(306, 27);
    const pauseBtn = makeMiniButton('暂停', 62, 32, () => this.actions.onPause(), { fontSize: 12 });
    pauseBtn.view.position.set(377, 27);
    resPanel.addChild(bagBtn.view, this.soundBtn.view, pauseBtn.view);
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

    const hint = makeText('WASD 移动  ·  鼠标瞄准  ·  左键 普攻  ·  Q 裂空斩  ·  E 焚天斩  ·  Space 闪避  ·  B 背包', {
      size: 12,
      color: COLORS.muted,
      anchor: [0, 0.5],
    });
    hint.position.set(28, 790);
    hud.addChild(hint);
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

    const div = new Graphics();
    div.moveTo(112, 360).lineTo(618, 360).stroke({ width: 1, color: COLORS.gold, alpha: 0.34 });
    div.poly([112, 360, 117, 355, 122, 360, 117, 365]).fill(COLORS.gold);
    root.addChild(div);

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
      const y = 392 + row * 54;
      const seal = makeGlyphSeal(glyph, color, 34);
      seal.position.set(x + 17, y + 17);
      root.addChild(seal);
      const nameText = makeText(name, { size: 17, font: 'serif', color: COLORS.bone, weight: 'bold' });
      nameText.position.set(x + 44, y - 1);
      const descText = makeText(desc, { size: 12, color: COLORS.muted });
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
    if (this.editorEnabled) {
      const editorBtn = makeButton({
        label: '后台配置',
        width: 132,
        height: 62,
        fontSize: 17,
        onClick: () => this.actions.onOpenEditor(),
      });
      editorBtn.view.position.set(400, 552);
      const studioBtn = makeButton({
        label: '游戏工坊',
        width: 132,
        height: 62,
        fontSize: 17,
        onClick: () => this.actions.onOpenStudio(),
      });
      studioBtn.view.position.set(544, 552);
      root.addChild(editorBtn.view, studioBtn.view);
    }
    const startHint = makeText(
      this.editorEnabled
        ? `${mode.name} · 点击按钮或按 Enter 开始 · 后台配置改规则，游戏工坊做新作`
        : `${mode.name} · 点击按钮或按 Enter 开始 · ${mode.goal}`,
      { size: 13, color: COLORS.muted },
    );
    startHint.position.set(112, 622);
    root.addChild(startHint);

    const hints: Array<[string, string]> = [
      ['WASD', '移动'],
      ['鼠标', '瞄准'],
      ['左键', '普攻'],
      ['Q', '裂空斩'],
      ['E', '焚天斩'],
      ['Space', '闪避'],
      ['B', '背包'],
      ['Esc', '暂停'],
      ['M', '静音'],
    ];
    let hx = 112;
    let hy = 648;
    for (const [key, label] of hints) {
      const hint = makeKeyHint(key, label);
      if (hx + hint.width > 652 && hx > 112) {
        hx = 112;
        hy += 38;
      }
      hint.position.set(hx, hy);
      root.addChild(hint);
      hx += hint.width + 18;
    }

    const recordLine = new Graphics();
    recordLine.moveTo(112, 768).lineTo(700, 768).stroke({ width: 1, color: COLORS.gold, alpha: 0.18 });
    root.addChild(recordLine);
    const recordLabel = makeText('最佳战绩', { size: 13, color: COLORS.gold, letterSpacing: 2 });
    recordLabel.position.set(112, 764);
    root.addChild(recordLabel);
    this.titleRecordText = makeText('尚无征战记录', { size: 14, color: COLORS.bone });
    this.titleRecordText.position.set(208, 763);
    root.addChild(this.titleRecordText);

    const footer = makeText(`PixiJS 8 渲染  ·  ${mode.name}  ·  数据驱动  ·  本地战绩存档`, { size: 12, color: COLORS.dim, anchor: [1, 0] });
    footer.position.set(1404, 764);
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

    const footer = makeText('按 1 / 2 / 3 快速选择  ·  恩赐仅在本局征战中生效  ·  升级同时回复 15% 生命', {
      size: 13,
      color: COLORS.muted,
      anchor: 0.5,
      letterSpacing: 1,
    });
    footer.position.set(720, 684);
    root.addChild(footer);
  }

  // 重建升级卡片，展示恩赐名称、说明、当前层数与快捷键。
  private rebuildLevelUpCards(view: LevelUpView): void {
    this.levelupCards.removeChildren().forEach((child) => child.destroy({ children: true }));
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
      root.on('pointerover', () => {
        hovered = true;
        root.y = top - 8;
        drawCard(true);
        chooseText.alpha = 1;
      });
      root.on('pointerout', () => {
        hovered = false;
        root.y = top;
        drawCard(false);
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
        if (hovered) this.actions.onChooseBoon(index);
      });
      this.levelupCards.addChild(root);
    });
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
    const closeBtn = makeMiniButton('关闭  B', 92, 34, () => this.actions.onCloseInventory(), { fontSize: 13 });
    closeBtn.view.position.set(1188, 34);
    panel.addChild(bestBtn.view, closeBtn.view);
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
      const y = statsY + 52 + index * 41;
      const label = makeText(STAT_META[key].label, { size: 14, color: COLORS.muted });
      label.position.set(statsX + 18, y);
      const value = makeText(formatPlayerStat(key, view.stats), { size: 15, color: COLORS.bone, weight: 'bold', anchor: [1, 0] });
      value.position.set(statsX + 282, y - 1);
      lineG.moveTo(statsX + 18, y + 29).lineTo(statsX + 282, y + 29).stroke({ width: 1, color: COLORS.line, alpha: 0.5 });
      body.addChild(label, value);
    });
    body.addChild(lineG);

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
      const nameText = makeText(item ? item.name : '未装备', { size: 15, font: 'display', color: item ? rarityColor : COLORS.dim, weight: 'bold' });
      nameText.position.set(58, 20);
      card.addChild(nameText);
      if (item) {
        const scoreText = makeText(`战力 ${item.score}`, { size: 11, color: COLORS.gold, anchor: [1, 0] });
        scoreText.position.set(322, 10);
        const summary = makeText(itemSummary(item, 2), { size: 11, color: COLORS.bone });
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
      const nameText = makeText(item.name, { size: 13, color: rarity.color, weight: 'bold' });
      nameText.position.set(48, 11);
      card.addChild(nameText);
      const infoText = makeText(`Lv.${item.level}  ·  战力 ${item.score}`, { size: 11, color: COLORS.muted });
      infoText.position.set(48, 31);
      card.addChild(infoText);
      if (isUpgrade) {
        const badge = makeText(equipped ? `↑ ${item.score - equipped.score}` : '可装备', {
          size: 12,
          color: COLORS.green,
          weight: 'bold',
          anchor: [1, 0],
        });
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
      const head = makeText(`[${rarity.name}] ${selectedItem.name}  ·  ${slotMeta.label} Lv.${selectedItem.level}`, {
        size: 14,
        color: rarity.color,
        weight: 'bold',
      });
      head.position.set(bagX + 16, detailY + 10);
      body.addChild(head);
      const compareText = makeText(
        !equipped ? '当前未装备' : diff > 0 ? `战力 +${diff}` : diff === 0 ? '战力持平' : `战力 ${diff}`,
        { size: 12, color: !equipped || diff > 0 ? COLORS.green : diff === 0 ? COLORS.gold : COLORS.muted, anchor: [1, 0] },
      );
      compareText.position.set(bagX + 510, detailY + 12);
      body.addChild(compareText);
      const lines = itemStatLines(selectedItem);
      const statsText = makeText(lines.join('  ·  '), { size: 12, color: COLORS.bone, wrap: 286, lineHeight: 17 });
      statsText.position.set(bagX + 16, detailY + 32);
      body.addChild(statsText);

      const equipBtn = makeMiniButton('装备 Enter', 90, 34, () => this.actions.onEquipSelected(), { fontSize: 12 });
      equipBtn.view.position.set(bagX + 374, detailY + 44);
      const salvageBtn = makeMiniButton(`分解 +${salvageValue(selectedItem)}`, 90, 34, () => this.actions.onSalvageSelected(), {
        fontSize: 12,
        color: 0xffc1b8,
      });
      salvageBtn.view.position.set(bagX + 468, detailY + 44);
      body.addChild(equipBtn.view, salvageBtn.view);
    } else {
      const hint = makeText('选择一件背包装备即可查看属性对比；按 F 可一键换上每个部位战力最高的装备。', {
        size: 12,
        color: COLORS.muted,
      });
      hint.position.set(bagX + 16, detailY + 26);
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
    const pg = new Graphics();
    drawChamferPanel(pg, 520, 526, {
      cut: 20,
      fill: 0x0b1120,
      fillAlpha: 0.97,
      line: COLORS.gold,
      lineAlpha: 0.45,
      accent: COLORS.gold,
      accentAlpha: 0.8,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 12, 12, 496, 502, COLORS.gold, 0.55, 16);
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
    });

    const resume = makeButton({ label: '继续战斗', width: 360, height: 54, primary: true, subLabel: 'Esc', onClick: () => this.actions.onResume() });
    resume.view.position.set(80, 318);
    const restart = makeButton({ label: '重新开始', width: 360, height: 46, fontSize: 18, onClick: () => this.actions.onRestart() });
    restart.view.position.set(80, 384);
    const toTitle = makeButton({ label: '返回标题', width: 360, height: 46, fontSize: 18, onClick: () => this.actions.onReturnTitle() });
    toTitle.view.position.set(80, 442);
    this.pauseSoundBtn = makeButton({ label: '音效：开启  [M]', width: 360, height: 42, fontSize: 16, onClick: () => this.actions.onToggleMute() });
    this.pauseSoundBtn.view.position.set(80, 498);
    this.pauseSoundBtn.view.scale.set(1, 0.92);
    panel.addChild(resume.view, restart.view, toTitle.view, this.pauseSoundBtn.view);
    root.addChild(panel);
  }

  // 构建胜利与失败共用的结算界面。
  private buildEnd(): void {
    const root = this.endRoot;
    const back = new Graphics();
    back.rect(0, 0, W, H).fill({ color: 0x04060d, alpha: 0.8 });
    root.addChild(back);

    const panel = new Container();
    panel.position.set(340, 110);
    const pg = new Graphics();
    drawChamferPanel(pg, 760, 590, {
      cut: 24,
      fill: 0x0b1120,
      fillAlpha: 0.975,
      line: COLORS.gold,
      lineAlpha: 0.48,
      accent: COLORS.gold,
      accentAlpha: 0.85,
      innerLine: true,
    });
    drawCornerOrnaments(pg, 14, 14, 732, 562, COLORS.gold, 0.6, 20);
    panel.addChild(pg);

    this.endTitle = makeText('', { size: 56, font: 'display', color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 8, stroke: 0x0b0704, strokeWidth: 6, shadow: true });
    this.endTitle.position.set(380, 64);
    this.endSubtitle = makeText('', { size: 15, font: 'serif', color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
    this.endSubtitle.position.set(380, 122);
    const divider = new Graphics();
    drawDivider(divider, 380, 148, 480, COLORS.gold, 0.5);
    panel.addChild(this.endTitle, this.endSubtitle, divider);

    const labels = ['到达波次', '最终等级', '击杀怪物', '获得金币', '装备战力', '征战用时'];
    labels.forEach((label, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const cx = 160 + col * 230;
      const cy = 178 + row * 82;
      const labelText = makeText(label, { size: 12, color: COLORS.muted, anchor: 0.5, letterSpacing: 1 });
      labelText.position.set(cx, cy);
      const valueText = makeText('-', { size: 26, font: 'display', color: COLORS.bone, weight: 'bold', anchor: 0.5 });
      valueText.position.set(cx, cy + 28);
      panel.addChild(labelText, valueText);
      this.endStats.push(valueText);
    });

    this.endRecordText = makeText('', { size: 14, color: COLORS.gold, anchor: 0.5 });
    this.endRecordText.position.set(380, 352);
    this.endNewRecord = makeText('◆ 新的最佳战绩 ◆', { size: 15, color: COLORS.goldBright, weight: 'bold', anchor: 0.5, letterSpacing: 2 });
    this.endNewRecord.position.set(380, 380);
    panel.addChild(this.endRecordText, this.endNewRecord);

    this.endPrimary = makeButton({ label: '再度启程', width: 292, height: 58, primary: true, fontSize: 21, subLabel: 'Enter', onClick: () => this.actions.onRestart() });
    this.endPrimary.view.position.set(80, 446);
    this.endSecondary = makeButton({ label: '返回标题', width: 260, height: 58, fontSize: 19, subLabel: 'Esc', onClick: () => this.actions.onReturnTitle() });
    this.endSecondary.view.position.set(414, 446);
    panel.addChild(this.endPrimary.view, this.endSecondary.view);
    root.addChild(panel);
  }

  // 显示标题页并刷新历史最佳战绩。
  showTitle(record: RecordData): void {
    this.resetVisibility();
    const recordText =
      record.runs > 0
        ? `第 ${record.bestWave} 波  ·  Lv.${record.bestLevel}  ·  单局击杀 ${record.bestKills}  ·  金币 ${formatNumber(record.bestGold)}  ·  通关 ${record.victories} 次`
        : '尚无征战记录，裂隙等待第一位挑战者';
    setText(this.titleRecordText, recordText);
    this.titleRecordCache = recordText;
  }

  // 进入战斗时隐藏标题页并显示 HUD。
  showHud(): void {
    this.titleRoot.visible = false;
    this.hudRoot.visible = true;
    this.pauseRoot.visible = false;
    this.levelupRoot.visible = false;
    this.inventoryRoot.visible = false;
    this.endRoot.visible = false;
  }

  // 打开升级三选一界面并重建卡片。
  showLevelUp(view: LevelUpView): void {
    this.levelupRoot.visible = true;
    this.levelupSubtitle.text = `选择一份余烬恩赐  ·  当前等级 Lv.${view.level}  ·  基础成长：攻击 +${view.attackGain}、生命上限 +${view.hpGain}`;
    this.rebuildLevelUpCards(view);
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

  // 显示暂停界面并填充本局统计。
  showPause(view: PauseView): void {
    this.pauseRoot.visible = true;
    const values = [
      `第 ${view.wave} 波`,
      `Lv.${view.level}`,
      formatNumber(view.kills),
      formatNumber(view.gold),
      formatNumber(view.power),
      formatTime(view.time),
    ];
    values.forEach((value, index) => setText(this.pauseStats[index], value));
    this.pauseSoundBtn.setLabel(view.muted ? '音效：关闭  [M]' : '音效：开启  [M]');
  }

  // 关闭暂停界面。
  hidePause(): void {
    this.pauseRoot.visible = false;
  }

  // 显示结算界面，区分胜利与失败并展示新纪录提示。
  showEnd(view: EndView): void {
    this.endRoot.visible = true;
    const meta = this.config.meta;
    const endTitleText = view.victory ? meta.victoryTitle : meta.defeatTitle;
    const endTitleChars = Array.from(endTitleText).length;
    setText(this.endTitle, endTitleText);
    this.endTitle.style.fill = hex(view.victory ? COLORS.goldBright : 0xff8a7a);
    this.endTitle.style.fontSize = endTitleChars <= 6 ? 56 : Math.max(28, Math.min(46, Math.floor(520 / endTitleChars)));
    this.endTitle.style.letterSpacing = endTitleChars <= 6 ? 8 : 2;
    const endSubText = view.victory ? meta.victorySub : meta.defeatSub;
    setText(this.endSubtitle, endSubText);
    this.endSubtitle.style.fontSize = Array.from(endSubText).length > 36 ? 12 : 15;
    const values = [
      view.victory ? `${this.config.waves.length} / ${this.config.waves.length}` : `第 ${view.wave} 波`,
      `Lv.${view.level}`,
      formatNumber(view.kills),
      formatNumber(view.gold),
      formatNumber(view.power),
      formatTime(view.time),
    ];
    values.forEach((value, index) => setText(this.endStats[index], value));
    setText(
      this.endRecordText,
      `历史最佳：第 ${view.record.bestWave} 波  ·  Lv.${view.record.bestLevel}  ·  单局击杀 ${view.record.bestKills}  ·  通关 ${view.record.victories} 次`,
    );
    this.endNewRecord.visible = view.newRecord;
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
    this.announceTitle.text = title;
    this.announceTitle.style.fill = hex(color);
    this.announceTitle.style.fontSize = big ? 56 : 44;
    this.announceSub.text = sub;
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
    this.inventoryRoot.visible = false;
    this.pauseRoot.visible = false;
    this.endRoot.visible = false;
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
    this.soundBtn.setLabel(state.muted ? '音效 关' : '音效 开');

    const boss = state.boss;
    if (boss) {
      this.bossPanel.visible = true;
      this.wavePanel.visible = false;
      const key = `${boss.name}-${boss.color}`;
      if (this.bossKey !== key) {
        this.bossKey = key;
        setText(this.bossName, boss.name);
        this.bossFill.clear();
        this.bossFill.roundRect(0, 0, 504, 14, 4).fill(boss.color);
        this.bossFill.roundRect(0, 0, 504, 5, 3).fill({ color: 0xffffff, alpha: 0.25 });
      }
      const roman = boss.phase >= 3 ? 'III' : boss.phase === 2 ? 'II' : 'I';
      setText(this.bossTitle, `${boss.title}  ·  阶段 ${roman}`);
      setText(this.bossHpText, `${formatNumber(Math.max(0, boss.hp))} / ${formatNumber(boss.maxHp)}`);
      this.bossFill.scale.x = clamp(boss.hp / Math.max(1, boss.maxHp), 0.001, 1);
    } else {
      this.bossPanel.visible = false;
      this.bossKey = '';
      this.wavePanel.visible = true;
      const objectiveColor = state.objectiveColor ?? COLORS.gold;
      const mode = getGameplayMode(this.config.rules.mode);
      if (this.waveBadgeGlyph.text !== mode.glyph) setText(this.waveBadgeGlyph, mode.glyph);
      if (objectiveColor !== this.waveFillColor) {
        this.waveFillColor = objectiveColor;
        this.waveFill.clear();
        this.waveFill.roundRect(0, 0, 210, 3, 1.5).fill(objectiveColor);
      }
      this.waveSub.tint = objectiveColor === COLORS.crimson ? 0xffb7ad : 0xffffff;
      if (state.objectiveTitle) {
        setText(this.waveTitle, state.objectiveTitle);
        setText(this.waveSub, state.objectiveSub ?? '');
        this.waveFill.scale.x = clamp(state.objectiveRatio ?? 0.001, 0.001, 1);
      } else {
        setText(this.waveTitle, `第 ${state.wave} / ${state.totalWaves} 波`);
        setText(this.waveSub, `${state.theme} · 残余 ${state.remaining}`);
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
      this.buffStrip.removeChildren().forEach((child) => child.destroy({ children: true }));
      state.boons.forEach((boon, index) => {
        const seal = makeGlyphSeal(boon.glyph, boon.color, 28);
        seal.position.set(index * 32 + 14, 14);
        this.buffStrip.addChild(seal);
        const stack = makeText(String(boon.stacks), {
          size: 10,
          weight: 'bold',
          color: COLORS.white,
          anchor: 0.5,
          stroke: 0x05070f,
          strokeWidth: 3,
        });
        stack.position.set(index * 32 + 24, 23);
        this.buffStrip.addChild(stack);
      });
    }

    const low = state.hp / Math.max(1, state.maxHp) < 0.3 ? 0.5 + 0.5 * Math.sin(this.elapsed * 7) : 0;
    this.lowHpFill = low;
  }

  // 每帧更新标题徽记、播报横幅、掉落消息与低血量警示动画。
  update(dt: number): void {
    this.elapsed += dt;
    if (this.titleRoot.visible) {
      this.titleOuter.rotation += dt * 0.075;
      this.titleInner.rotation -= dt * 0.12;
      this.titleEmblemGlow.alpha = 0.16 + 0.05 * Math.sin(this.elapsed * 1.8);
      this.titleSword.y = 6 + Math.sin(this.elapsed * 1.35) * 6;
      this.titleSword.rotation = Math.sin(this.elapsed * 0.7) * 0.035;
    }

    if (this.announceRoot.visible) {
      this.announceTime += dt;
      const t = this.announceTime;
      const fadeIn = clamp(t / 0.28, 0, 1);
      const fadeOut = clamp((this.announceDuration - t) / 0.45, 0, 1);
      this.announceRoot.alpha = Math.min(fadeIn, fadeOut);
      const pop = 1 + 0.1 * (1 - clamp(t / 0.34, 0, 1));
      this.announceRoot.scale.set(pop);
      this.announceRoot.y = 196 - 10 * clamp(t / 0.34, 0, 1);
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
      entry.text.alpha = fade * clamp(entry.life / 0.16, 0, 1);
      const targetX = 1424;
      entry.text.x = index === 0 && entry.life < 0.2 ? targetX + 30 * (1 - entry.life / 0.2) : entry.text.x + (targetX - entry.text.x) * Math.min(1, dt * 14);
      entry.text.y = index * 25;
    }

    if (this.hurtOverlay) {
      const target = this.hudRoot.visible ? this.lowHpFill * 0.14 : 0;
      this.hurtOverlay.alpha += (target - this.hurtOverlay.alpha) * Math.min(1, dt * 10);
    }
  }
}
