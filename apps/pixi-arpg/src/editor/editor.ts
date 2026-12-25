import './editor.css';
import type {
  BoonDef,
  BoonEffect,
  BossKind,
  GameConfig,
  GameplayMode,
  ModeRules,
  SpawnType,
  TowerKindMode,
  WaveDef,
  WaveEntry,
  WaveEventId,
} from '../game/types.ts';
import { SLOT_ORDER } from '../game/config.ts';
import { COMBAT_STYLES, GAMEPLAY_MODES, getCombatStyle, getGameplayMode, modeLabel } from '../game/modes.ts';
import { RULE_PRESETS, applyRulePreset, randomizeGameplay, type RulePresetId } from '../game/presets.ts';
import { autoFixGameConfig, summarizeIssues, validateGameConfig, type ConfigIssue } from '../game/validate.ts';
import {
  BOON_EFFECT_PRESETS,
  BOON_PACKS,
  BOSS_BEHAVIOR_LABELS,
  BOSS_DEFAULT_RADIUS,
  BOSS_KINDS,
  ENEMY_BEHAVIOR_LABELS,
  ENEMY_DEFAULT_RADII,
  ENEMY_TYPES,
  applyBoonPackToConfig,
  createDefaultGameConfig,
  defaultEffectText,
  effectPresetId,
  isValidGameId,
  normalizeGameConfig,
  parseGameConfig,
  randomBoonPackId,
  stringifyGameConfig,
} from '../game/schema.ts';
import { ALTAR_EVENTS, GATE_POOL, WAVE_EVENTS, WAVE_EVENT_IDS } from '../game/events.ts';
import { ELITE_AFFIXES, ITEM_SETS, LEGENDARY_AFFIXES } from '../game/affixes.ts';
import { DAILY_MODIFIERS } from '../game/daily.ts';
import { CHALLENGE_MODIFIER_LIMIT } from '../game/challenge.ts';
import { STORY_PACKS, pickPoolNarrator } from '../game/story.ts';
import {
  clearRecoveryDraft,
  hasActiveConfig,
  loadActiveConfig,
  loadDraftConfig,
  loadDraftHistory,
  loadProjectDraft,
  loadProjectHistory,
  loadProjectIndex,
  loadRecoveryDraft,
  publishProject,
  saveActiveConfig,
  saveDraftConfig,
  saveProjectDraft,
  saveRecoveryDraft,
  updateDraftHistoryEntry,
  updateProjectHistoryEntry,
  type ConfigHistoryEntry,
} from '../game/storage.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { buildCoverSvg, exportGameHtml, formatFileSize } from '../game/html-export.ts';
import { saveTextFile } from '../game/prefs.ts';
import { promptText } from '../game/prompt.ts';
import { resolveAppQuery, resolveAppUrl } from '../game/routes.ts';
import { writePreviewPayload } from '../game/preview-payload.ts';
import { buildBossRushWaveDefs, defaultTitleForTemplate, getGameTemplate } from '../studio/templates.ts';
import {
  append,
  button,
  checkboxField,
  colorField,
  el,
  hexColor,
  numberField,
  percentField,
  selectField,
  textAreaField,
  textField,
} from './dom.ts';

type SectionId = 'meta' | 'rules' | 'player' | 'scaling' | 'enemies' | 'bosses' | 'waves' | 'story' | 'boons' | 'library' | 'loot' | 'transfer';

type BooleanRuleKey = {
  [K in keyof ModeRules]: ModeRules[K] extends boolean ? K : never;
}[keyof ModeRules];

interface FeatureToggleDef {
  key: BooleanRuleKey;
  label: string;
  desc: string;
}

interface SectionDef {
  id: SectionId;
  glyph: string;
  label: string;
  caption: string;
}

const SECTIONS: SectionDef[] = [
  { id: 'meta', glyph: '卷', label: '世界与主题', caption: '作品名称、标题页文案、主角称号与整体配色。' },
  { id: 'rules', glyph: '则', label: '玩法规则', caption: '选择玩法类型，并配置该玩法的胜利条件、核心与目标参数。' },
  { id: 'player', glyph: '刃', label: '主角与成长', caption: '基础属性、技能参数、升级曲线与各项属性上限。' },
  { id: 'scaling', glyph: '势', label: '难度曲线', caption: '怪物随波次成长幅度与精英词缀倍率。' },
  { id: 'enemies', glyph: '兽', label: '怪物图鉴', caption: '九类怪物的名称、属性、体型、主色与背景故事。' },
  { id: 'bosses', glyph: '王', label: '首领设计', caption: '六位首领的属性、配色、背景故事与登场台词。' },
  { id: 'waves', glyph: '阵', label: '波次编排', caption: '自由增删波次与出怪组，并为波次指定事件与开场旁白。' },
  { id: 'story', glyph: '文', label: '故事与提示', caption: '开场独白、结局文案、首领登场台词与逐波旁白。' },
  { id: 'boons', glyph: '赐', label: '恩赐构筑', caption: '升级三选一的恩赐池：名称、效果与文案。' },
  { id: 'library', glyph: '库', label: '内容库', caption: '恩赐组合、剧情预设、祭坛与命运之门、词缀与套装的参考与一键套用。' },
  { id: 'loot', glyph: '宝', label: '掉落与装备', caption: '金币与掉落概率、五档稀有度、六个装备部位。' },
  { id: 'transfer', glyph: '匣', label: '导入与导出', caption: '导出备份、导入配置、发布作品或重置模板。' },
];

// 生成两位补零的时间文本。
function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

// 格式化当前时刻用于保存状态提示。
function clockText(date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

// 深拷贝单个波次定义，避免复制波次时共享出怪条目引用，同时保留波次事件与旁白。
function cloneWave(wave: WaveDef): WaveDef {
  const copy: WaveDef = { theme: wave.theme, entries: wave.entries.map((entry) => ({ ...entry })) };
  if (wave.event) copy.event = wave.event;
  if (wave.narrator) copy.narrator = wave.narrator;
  return copy;
}

// 计算单个波次的出怪总数，首领条目按一只计算。
function waveSpawnCount(wave: WaveDef): number {
  return wave.entries.reduce((sum, entry) => sum + (entry.type.startsWith('boss-') ? 1 : Math.max(1, entry.count)), 0);
}

// 低代码后台配置控制器：维护草稿配置、表单渲染、草稿保存与实时预览。
// 支持本体后台配置与单部小游戏的作品配置两种模式。
class EditorStudio {
  private readonly host: HTMLElement;
  private readonly projectId: string | null;
  private projectTemplateId = 'standard';
  private config: GameConfig;
  private section: SectionId = 'meta';
  private activeSection: SectionDef = SECTIONS[0];
  private main!: HTMLElement;
  private navButtons = new Map<SectionId, HTMLButtonElement>();
  private statusEl!: HTMLElement;
  private statusText!: HTMLElement;
  private topTitleEl!: HTMLElement;
  private topIdEl!: HTMLElement;
  private frame!: HTMLIFrameElement;
  private stageWrap!: HTMLElement;
  private stageMask!: HTMLElement;
  private previewClock!: HTMLElement;
  private autoToggle!: HTMLInputElement;
  private previewNote!: HTMLElement;
  private statEls: Record<string, HTMLElement> = {};
  private toastEl!: HTMLElement;
  private autoPreview = true;
  private openWaves = new Set<number>([0]);
  private saveTimer = 0;
  private previewTimer = 0;
  private toastTimer = 0;
  private exportArea: HTMLTextAreaElement | null = null;
  private importArea: HTMLTextAreaElement | null = null;
  private importMsg: HTMLElement | null = null;
  private validationEl: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private undoStack: GameConfig[] = [];
  private redoStack: GameConfig[] = [];
  private committedConfig!: GameConfig;
  private lastTouchKey = '';
  private lastTouchAt = 0;
  private undoBtn!: HTMLButtonElement;
  private redoBtn!: HTMLButtonElement;
  private recoveryTimer = 0;

  constructor(host: HTMLElement, options: { projectId?: string } = {}) {
    this.host = host;
    this.projectId = options.projectId ?? null;
    const projectId = this.projectId;
    if (projectId) {
      const meta = loadProjectIndex().find((item) => item.id === projectId);
      this.projectTemplateId = meta?.templateId ?? 'standard';
      this.config = loadProjectDraft(projectId);
      this.config.meta.id = projectId;
    } else {
      this.config = loadDraftConfig();
    }
    this.committedConfig = this.cloneConfig(this.config);
    this.host.classList.add('lc-host');
    this.buildShell();
    this.bindShellEvents();
    this.updateUndoUi();
    this.selectSection('meta');
    this.updateTopMeta();
    this.refreshStats();
    this.setStatus('已载入草稿 · 可继续编辑', 'saved');
    this.checkRecoveryDraft();
    this.refreshPreview();
  }

  // 判断当前是否处于单部小游戏的作品配置模式。
  private get isProjectMode(): boolean {
    return this.projectId !== null;
  }

  // 深拷贝配置对象，用于撤销栈与历史回退，避免后续编辑修改快照。
  private cloneConfig(config: GameConfig): GameConfig {
    return JSON.parse(JSON.stringify(config)) as GameConfig;
  }

  // 刷新顶栏撤销/重做按钮的可用状态与提示。
  private updateUndoUi(): void {
    if (!this.undoBtn || !this.redoBtn) return;
    this.undoBtn.disabled = this.undoStack.length === 0;
    this.redoBtn.disabled = this.redoStack.length === 0;
    this.undoBtn.title = this.undoStack.length > 0 ? `撤销上一步修改（Ctrl+Z，可撤销 ${this.undoStack.length} 步）` : '暂无可撤销的修改';
    this.redoBtn.title = this.redoStack.length > 0 ? `重做修改（Ctrl+Shift+Z / Ctrl+Y，可重做 ${this.redoStack.length} 步）` : '暂无可重做的修改';
  }

  // 启动异常退出恢复检查：发现比已保存草稿更新的恢复快照时询问是否恢复。
  private checkRecoveryDraft(): void {
    const recovery = loadRecoveryDraft(this.projectId);
    if (!recovery) return;
    if (JSON.stringify(recovery.config) === JSON.stringify(this.config)) {
      clearRecoveryDraft(this.projectId);
      return;
    }
    const when = this.formatHistoryTime(recovery.at);
    const restore = window.confirm(`检测到上次未正常保存的草稿（${when}），是否恢复到该版本？`);
    if (!restore) {
      clearRecoveryDraft(this.projectId);
      return;
    }
    this.replaceConfig(recovery.config);
    this.persistDraft(this.config);
    clearRecoveryDraft(this.projectId);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.setStatus(`已恢复异常退出前草稿 · ${clockText()}`, 'saved');
    this.toast('已恢复上次未保存的修改');
  }

  // 安排一次恢复快照写入，防抖避免连续输入时频繁写磁盘。
  private scheduleRecovery(): void {
    window.clearTimeout(this.recoveryTimer);
    this.recoveryTimer = window.setTimeout(() => {
      this.recoveryTimer = 0;
      saveRecoveryDraft(this.projectId, this.config);
    }, 120);
  }

  // 将当前提交前的配置压入撤销栈，并清空重做栈；与栈顶相同的快照不重复入栈。
  private pushUndoBaseline(snapshot: GameConfig): void {
    const serialized = JSON.stringify(snapshot);
    const top = this.undoStack[this.undoStack.length - 1];
    if (!top || JSON.stringify(top) !== serialized) {
      this.undoStack.push(this.cloneConfig(snapshot));
      if (this.undoStack.length > 60) this.undoStack.shift();
    }
    this.redoStack = [];
    this.lastTouchKey = '';
    this.lastTouchAt = 0;
    this.updateUndoUi();
  }

  // 用一份新配置整体替换当前草稿（预设、随机、导入、恢复模板等），同时记录撤销点；作品模式强制绑定内部作品标识。
  private replaceConfig(next: GameConfig): void {
    const bound = this.cloneConfig(next);
    if (this.projectId) bound.meta.id = this.projectId;
    if (JSON.stringify(this.committedConfig) !== JSON.stringify(bound)) {
      this.pushUndoBaseline(this.committedConfig);
    }
    this.config = this.cloneConfig(bound);
    this.committedConfig = this.cloneConfig(bound);
    this.updateUndoUi();
  }

  // 将撤销/重做栈顶配置应用到草稿、预览与表单。
  private applyUndoState(next: GameConfig, actionLabel: string): void {
    this.config = this.cloneConfig(next);
    this.committedConfig = this.cloneConfig(next);
    this.lastTouchAt = 0;
    this.lastTouchKey = '';
    this.openWaves = new Set<number>([0]);
    this.persistDraft(this.config);
    clearRecoveryDraft(this.projectId);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.updateUndoUi();
    this.setStatus(`${actionLabel} · ${clockText()}`, 'saved');
  }

  // 撤销上一步字段或整体配置修改。
  private undo(): void {
    this.flushSave();
    const previous = this.undoStack.pop();
    if (!previous) {
      this.toast('没有可撤销的修改');
      return;
    }
    this.redoStack.push(this.cloneConfig(this.config));
    if (this.redoStack.length > 60) this.redoStack.shift();
    this.applyUndoState(previous, '已撤销上一步修改');
    this.toast('已撤销上一步修改');
  }

  // 重做最近一次被撤销的修改。
  private redo(): void {
    this.flushSave();
    const next = this.redoStack.pop();
    if (!next) {
      this.toast('没有可重做的修改');
      return;
    }
    this.undoStack.push(this.cloneConfig(this.config));
    if (this.undoStack.length > 60) this.undoStack.shift();
    this.applyUndoState(next, '已重做修改');
    this.toast('已重做修改');
  }

  // 判断事件目标是否为支持原生文本撤销的输入控件。
  private isNativeTextControl(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    if (target.isContentEditable || target.tagName === 'TEXTAREA') return true;
    if (target.tagName !== 'INPUT') return false;
    const type = (target as HTMLInputElement).type;
    return type !== 'checkbox' && type !== 'radio' && type !== 'color' && type !== 'range' && type !== 'file' && type !== 'button' && type !== 'submit';
  }

  // 拦截全局撤销/重做与手动保存快捷键：文本输入保留原生撤销，下拉/开关/取色等控件统一走配置撤销。
  private onUndoKeyDown = (event: KeyboardEvent): void => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 's') {
      event.preventDefault();
      this.saveDraft(true);
      return;
    }
    if (key !== 'z' && key !== 'y') return;
    if (this.isNativeTextControl(event.target)) return;
    event.preventDefault();
    if (key === 'y' || event.shiftKey) this.redo();
    else this.undo();
  };

  // 将草稿写入当前模式对应的存储位置：作品模式写作品草稿，本体模式写本体草稿，返回是否写入成功。
  private persistDraft(config: GameConfig): boolean {
    const projectId = this.projectId;
    return projectId ? saveProjectDraft(projectId, config) : saveDraftConfig(config);
  }

  // 生成当前模式下的游戏页面地址：作品模式携带作品参数，本体模式沿用根地址。
  private buildGameUrl(options: { preview?: boolean; cacheBust?: boolean } = {}): string {
    const query: Record<string, string | undefined> = {};
    if (this.projectId) query.project = this.projectId;
    if (options.preview) query.preview = '1';
    if (options.cacheBust) query.t = String(Date.now());
    return resolveAppQuery(query);
  }

  // 保存草稿后返回小游戏工坊的作品列表。
  private goStudio(): void {
    window.location.href = resolveAppQuery({ studio: '1' });
  }

  // 构建顶栏、侧边导航、内容区、预览区与提示条等固定外壳。
  private buildShell(): void {
    const root = el('div', 'lc-root');

    const topbar = el('header', 'lc-topbar');
    const brand = el('div', 'lc-brand');
    const seal = el('span', 'lc-brand-seal', this.isProjectMode ? '创' : '烬');
    const brandText = el('div', 'lc-brand-text');
    brandText.append(
      el('div', 'lc-brand-name', this.isProjectMode ? '游戏工坊' : '余烬工坊'),
      el('div', 'lc-brand-sub', this.isProjectMode ? '独立通用创作器 · 作品配置' : '示例作品配置'),
    );
    brand.append(seal, brandText);

    const topMeta = el('div', 'lc-top-meta');
    const statusWrap = el('div', 'lc-status');
    const dot = el('span', 'lc-status-dot');
    this.statusText = el('span', 'lc-status-text', '草稿已就绪');
    statusWrap.append(dot, this.statusText);
    this.statusEl = statusWrap;
    const divider = el('span', 'lc-top-divider');
    const gameMeta = el('div', 'lc-game-meta');
    this.topTitleEl = el('span', 'lc-game-title', '');
    this.topIdEl = el('span', 'lc-game-id', '');
    gameMeta.append(this.topTitleEl, this.topIdEl);
    topMeta.append(statusWrap, divider, gameMeta);

    const actions = el('div', 'lc-top-actions');
    this.undoBtn = button('撤销', 'lc-btn lc-btn-ghost lc-btn-mini lc-undo-btn', () => this.undo());
    this.redoBtn = button('重做', 'lc-btn lc-btn-ghost lc-btn-mini lc-undo-btn', () => this.redo());
    this.undoBtn.setAttribute('aria-keyshortcuts', 'Control+Z');
    this.redoBtn.setAttribute('aria-keyshortcuts', 'Control+Y Control+Shift+Z');
    // 收起窄屏预览浮层，按需把焦点交还给顶栏预览开关。
    const closePreview = (returnFocus = false): void => {
      root.classList.remove('lc-preview-open');
      previewToggleBtn.setAttribute('aria-expanded', 'false');
      if (returnFocus) previewToggleBtn.focus();
    };
    const previewToggleBtn = button('实时预览', 'lc-btn lc-btn-ghost lc-btn-mini lc-preview-toggle', () => {
      const open = root.classList.toggle('lc-preview-open');
      previewToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) requestAnimationFrame(() => this.fitPreview());
    });
    previewToggleBtn.setAttribute('aria-expanded', 'false');
    previewToggleBtn.setAttribute('aria-controls', 'lc-preview-pane');
    previewToggleBtn.title = '窄屏下展开或收起实时预览';
    // 预览浮层展开时支持按 Esc 收起并还原焦点。
    window.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !root.classList.contains('lc-preview-open')) return;
      event.preventDefault();
      closePreview(true);
    });
    actions.append(this.undoBtn, this.redoBtn, previewToggleBtn);
    const playBtn = button('试玩草稿', 'lc-btn lc-btn-ghost', () => this.playDraft());
    playBtn.title = '在新标签页以草稿配置试玩（不写入正式战绩）';
    if (this.isProjectMode) {
      actions.append(
        button('返回工坊', 'lc-btn lc-btn-ghost', () => {
          this.flushSave();
          this.goStudio();
        }),
        playBtn,
        button('发布作品', 'lc-btn lc-btn-primary', () => this.applyDraft()),
      );
    } else {
      actions.append(
        button('游戏工坊', 'lc-btn lc-btn-ghost', () => {
          this.flushSave();
          this.goStudio();
        }),
        playBtn,
        button('应用到游戏', 'lc-btn lc-btn-primary', () => this.applyDraft()),
        button('返回游戏', 'lc-btn lc-btn-ghost', () => {
          this.flushSave();
          window.location.href = resolveAppUrl();
        }),
      );
    }
    append(topbar, brand, topMeta, actions);

    const body = el('div', 'lc-body');

    const sidebar = el('aside', 'lc-sidebar');
    const nav = el('nav', 'lc-nav');
    nav.setAttribute('aria-label', '后台配置分区');
    for (const section of SECTIONS) {
      const btn = el('button', 'lc-nav-item');
      btn.type = 'button';
      const glyph = el('span', 'lc-nav-glyph', section.glyph);
      const text = el('span', 'lc-nav-text');
      text.append(el('span', 'lc-nav-label', section.label), el('span', 'lc-nav-caption', section.caption));
      append(btn, glyph, text);
      btn.addEventListener('click', () => this.selectSection(section.id));
      this.navButtons.set(section.id, btn);
      nav.append(btn);
    }
    const sideFoot = el('div', 'lc-side-foot');
    const stats = el('div', 'lc-side-stats');
    const statDefs: Array<[string, string]> = [
      ['waves', '波次'],
      ['boons', '恩赐'],
      ['enemies', '怪物'],
      ['bosses', '首领'],
    ];
    for (const [key, label] of statDefs) {
      const item = el('div', 'lc-side-stat');
      const num = el('span', 'lc-side-stat-num', '0');
      item.append(num, el('span', 'lc-side-stat-label', label));
      this.statEls[key] = num;
      stats.append(item);
    }
    sideFoot.append(
      stats,
      el(
        'p',
        'lc-side-tip',
        this.isProjectMode
          ? '所有改动自动保存为作品草稿，发布作品后才会更新正式版本。'
          : '所有改动自动保存为草稿，应用到示例游戏后才会替换正式配置。',
      ),
    );
    append(sidebar, nav, sideFoot);

    this.main = el('main', 'lc-main');
    this.main.id = 'lc-main';

    const preview = el('aside', 'lc-preview');
    preview.id = 'lc-preview-pane';
    const previewHead = el('div', 'lc-preview-head');
    const previewTitles = el('div', 'lc-preview-titles');
    previewTitles.append(el('div', 'lc-preview-title', '实时预览'), el('div', 'lc-preview-sub', '草稿配置 · 沙盒模式不写入战绩'));
    const previewHeadActions = el('div', 'lc-preview-actions');
    const autoLabel = el('label', 'lc-switch');
    this.autoToggle = el('input', 'lc-switch-input');
    this.autoToggle.type = 'checkbox';
    this.autoToggle.checked = true;
    autoLabel.append(this.autoToggle, el('span', 'lc-switch-label', '自动刷新'));
    const refreshBtn = button('刷新', 'lc-btn lc-btn-mini lc-btn-ghost', () => {
      this.flushSave();
      this.refreshPreview();
    });
    const popBtn = button('新窗口', 'lc-btn lc-btn-mini lc-btn-ghost', () => {
      this.playDraft();
    });
    append(previewHeadActions, autoLabel, refreshBtn, popBtn);
    append(previewHead, previewTitles, previewHeadActions);

    this.stageWrap = el('div', 'lc-stage');
    this.frame = document.createElement('iframe');
    this.frame.className = 'lc-frame';
    this.frame.title = '游戏实时预览';
    this.frame.setAttribute('allow', 'autoplay');
    this.stageMask = el('div', 'lc-stage-mask', '预览加载中…');
    append(this.stageWrap, this.frame, this.stageMask);

    const previewFoot = el('div', 'lc-preview-foot');
    const footLine = el('div', 'lc-preview-footline');
    this.previewClock = el('span', 'lc-preview-clock', '等待首次刷新');
    this.previewNote = el('span', 'lc-preview-note', '自动刷新已开启');
    append(footLine, this.previewClock, this.previewNote);
    previewFoot.append(
      footLine,
      el('p', 'lc-preview-tip', '预览画布内可直接点击开始游玩；表单修改后会先保存草稿，再自动刷新预览。'),
    );
    append(preview, previewHead, this.stageWrap, previewFoot);

    append(body, sidebar, this.main, preview);
    this.toastEl = el('div', 'lc-toast');
    this.toastEl.setAttribute('role', 'status');
    append(root, topbar, body, this.toastEl);
    this.host.replaceChildren(root);
  }

  // 绑定预览自动刷新、缩放观察与页面关闭前的草稿落盘。
  private bindShellEvents(): void {
    this.autoToggle.addEventListener('change', () => {
      this.autoPreview = this.autoToggle.checked;
      this.previewNote.textContent = this.autoPreview ? '自动刷新已开启' : '自动刷新已关闭';
      this.previewNote.classList.toggle('lc-preview-note-off', !this.autoPreview);
      if (this.autoPreview) this.schedulePreview();
    });

    this.frame.addEventListener('load', () => {
      if (!this.frame.src || this.frame.src === 'about:blank') return;
      this.stageMask.classList.add('lc-stage-mask-hidden');
      this.previewClock.textContent = `已同步草稿 · ${clockText()}`;
    });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.fitPreview());
      this.resizeObserver.observe(this.stageWrap);
    }
    window.addEventListener('resize', () => this.fitPreview());
    window.addEventListener('keydown', this.onUndoKeyDown);
    window.addEventListener('beforeunload', () => {
      if (this.saveTimer) this.flushSave();
      else clearRecoveryDraft(this.projectId);
    });
    this.fitPreview();
  }

  // 将 1440×810 的预览画布等比缩放并居中放入预览舞台。
  private fitPreview(): void {
    // 记录顶栏实际高度，供窄屏预览浮层紧贴顶栏下沿，避免换行后的按钮区被遮挡。
    const topbar = this.host.querySelector<HTMLElement>('.lc-topbar');
    if (topbar) {
      const topHeight = Math.round(topbar.getBoundingClientRect().height);
      if (topHeight > 0) this.host.style.setProperty('--lc-topbar-h', `${topHeight}px`);
    }
    const width = this.stageWrap.clientWidth;
    const height = this.stageWrap.clientHeight;
    if (width <= 0 || height <= 0) return;
    const scale = Math.min(width / 1440, height / 810);
    const offsetX = Math.round((width - 1440 * scale) / 2);
    const offsetY = Math.round((height - 810 * scale) / 2);
    this.frame.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  }

  // 切换侧边栏分区并重新渲染对应表单。
  private selectSection(id: SectionId): void {
    this.captureWaveOpen();
    this.section = id;
    this.activeSection = SECTIONS.find((item) => item.id === id) ?? SECTIONS[0];
    for (const [key, btn] of this.navButtons) {
      const active = key === id;
      btn.classList.toggle('lc-nav-item-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
    this.renderSection(false);
  }

  // 记录当前波次折叠面板的展开状态，供重绘后恢复。
  private captureWaveOpen(): void {
    const nodes = this.main.querySelectorAll<HTMLDetailsElement>('details[data-wave-index]');
    if (nodes.length === 0) return;
    this.openWaves = new Set<number>();
    nodes.forEach((node) => {
      const index = Number(node.dataset.waveIndex);
      if (Number.isFinite(index) && node.open) this.openWaves.add(index);
    });
  }

  // 渲染当前分区内容，可选择保留滚动位置。
  private renderSection(keepScroll: boolean): void {
    const prevScroll = this.main.scrollTop;
    const wrap = el('div', 'lc-section');
    const header = el('div', 'lc-section-head');
    const seal = el('span', 'lc-section-seal', this.activeSection.glyph);
    const titles = el('div', 'lc-section-titles');
    titles.append(el('h2', 'lc-section-title', this.activeSection.label), el('p', 'lc-section-caption', this.activeSection.caption));
    append(header, seal, titles);
    this.validationEl = el('div', 'lc-validation');
    wrap.append(header, this.validationEl);
    this.refreshValidation();
    wrap.append(this.buildSection(this.activeSection.id));
    this.main.replaceChildren(wrap);
    this.main.scrollTop = keepScroll ? prevScroll : 0;
    this.refreshStats();
    this.fitPreview();
  }

  // 重新校验当前草稿并渲染统一的配置体检面板，错误与提醒可点击跳转到对应分区。
  private refreshValidation(): void {
    const host = this.validationEl;
    if (!host) return;
    const issues = validateGameConfig(this.config);
    const summary = summarizeIssues(issues);
    host.replaceChildren();
    host.classList.toggle('lc-validation-ok', issues.length === 0);
    host.classList.toggle('lc-validation-warn', issues.length > 0 && summary.errors === 0);
    host.classList.toggle('lc-validation-error', summary.errors > 0);
    const head = el('div', 'lc-validation-head');
    const badge = el(
      'span',
      'lc-validation-badge',
      issues.length === 0 ? '通过' : summary.errors > 0 ? `${summary.errors} 项错误` : `${summary.warnings} 项提醒`,
    );
    const title = el('span', 'lc-validation-title', '配置体检');
    const desc = el(
      'span',
      'lc-validation-summary',
      issues.length === 0
        ? '没有发现阻断问题，可以继续编辑、发布或导出。'
        : summary.errors > 0
          ? `发现 ${summary.errors} 项错误与 ${summary.warnings} 项提醒，需先修复错误后才能发布或导出。`
          : `发现 ${summary.warnings} 项提醒，不影响发布与导出，可按需调整。`,
    );
    append(head, title, badge, desc);
    if (summary.errors > 0) {
      const fixProbe = autoFixGameConfig(this.config);
      if (fixProbe.changed) {
        const fixBtn = button(`一键修复 ${fixProbe.fixed} 项错误`, 'lc-btn lc-btn-primary lc-btn-mini lc-validation-fix', () => this.applyAutoFix());
        fixBtn.title = '自动补全空标题与主角名、无效数值、空波次、缺失首领与掉落池等错误项，不会改动仅属于提醒的平衡设定';
        head.append(fixBtn);
      }
    }
    host.append(head);
    if (issues.length === 0) return;
    const list = el('div', 'lc-validation-list');
    for (const issue of issues.slice(0, 6)) {
      const row = el('button', `lc-validation-item${issue.severity === 'error' ? ' lc-validation-item-error' : ''}`);
      row.type = 'button';
      const tag = el('span', 'lc-validation-tag', issue.severity === 'error' ? '错误' : '提醒');
      const msg = el('span', 'lc-validation-msg', issue.message);
      const sectionName = SECTIONS.find((item) => item.id === issue.section)?.label ?? issue.section;
      const area = el('span', 'lc-validation-area', `前往${sectionName}`);
      append(row, tag, msg, area);
      row.addEventListener('click', () => {
        this.flushSave();
        this.selectSection(issue.section as SectionId);
      });
      list.append(row);
    }
    host.append(list);
    if (issues.length > 6) host.append(el('div', 'lc-validation-more', `另有 ${issues.length - 6} 项问题，修复后将自动刷新。`));
  }

  // 应用自动修复结果：记录撤销点、写回草稿并刷新预览，保留仍需手动处理的条目。
  private applyAutoFix(): void {
    this.flushSave();
    const result = autoFixGameConfig(this.config);
    if (!result.changed) {
      this.toast('当前配置没有可自动修复的错误');
      return;
    }
    if (this.projectId) result.config.meta.id = this.projectId;
    this.replaceConfig(result.config);
    this.openWaves = new Set<number>([0]);
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.setStatus(`已自动修复 ${result.fixed} 项配置问题 · ${clockText()}`, 'saved');
    this.toast(
      result.remaining.length > 0
        ? `已自动修复 ${result.fixed} 项错误，仍有 ${result.remaining.length} 项提醒可按需调整`
        : `已自动修复 ${result.fixed} 项错误，当前配置通过体检`,
      3200,
    );
  }

  // 发布、应用或导出前检查阻断性错误：存在错误时提示并跳转到首个问题分区。
  private blockOnErrors(actionLabel: string): boolean {
    const errors = validateGameConfig(this.config).filter((issue) => issue.severity === 'error');
    if (errors.length === 0) return false;
    const first = errors[0];
    this.setStatus(`${actionLabel}失败 · 有 ${errors.length} 项错误需先修复`, 'error');
    this.toast(`存在 ${errors.length} 项配置错误，无法${actionLabel}；请先按体检提示修复`, 3400);
    this.selectSection(first.section as SectionId);
    return true;
  }

  // 格式化历史快照时间为本地日期与时分。
  private formatHistoryTime(timestamp: number): string {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return '未知时间';
    return `${date.getMonth() + 1}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  // 更新顶栏的作品标题与标识，同时同步浏览器标签页标题。
  private updateTopMeta(): void {
    const id = this.config.meta.id || '未命名';
    this.topTitleEl.textContent = this.config.meta.title || '未命名作品';
    this.topIdEl.textContent = `#${id} · ${modeLabel(this.config.rules.mode)}`;
    document.title = `${this.config.meta.title || '未命名作品'} · ${this.isProjectMode ? '游戏创作工坊' : '示例作品配置'}`;
  }

  // 刷新侧边栏与实际预览数据的最新统计。
  private refreshStats(): void {
    this.statEls.waves.textContent = String(this.config.waves.length);
    this.statEls.boons.textContent = String(this.config.boons.length);
    this.statEls.enemies.textContent = String(ENEMY_TYPES.length);
    this.statEls.bosses.textContent = String(BOSS_KINDS.length);
    const summary = document.getElementById('lc-wave-summary');
    if (summary) {
      const rules = this.config.rules;
      const total = this.config.waves.reduce((sum, wave) => sum + waveSpawnCount(wave), 0);
      if (rules.mode === 'survival') {
        summary.textContent = `限时生存：怪物池 ${this.config.waves.length} 组 · 持续 ${rules.survivalSeconds} 秒 · 每 ${rules.survivalInterval} 秒出怪 ${rules.survivalBatch} 只`;
      } else if (rules.mode === 'bounty') {
        summary.textContent = `悬赏契约：共 ${rules.bountyContracts} 份 · 每份 ${rules.bountyTargets} 个精英目标 / ${rules.bountySeconds} 秒 · 各波出怪作为目标怪物池`;
      } else if (rules.mode === 'defense') {
        summary.textContent = `守护核心：共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 核心 ${rules.coreHp} 生命 · 防御塔 ${rules.towerCount} 座 · 清空全部波次并守住核心即获胜`;
      } else if (rules.mode === 'bossrush') {
        summary.textContent = `首领连战：共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 击败首领回复 ${Math.round(rules.bossRushHealPct * 100)}% 生命 · 击败全部首领即获胜`;
      } else if (rules.mode === 'challenge') {
        summary.textContent = `限时挑战：限时 ${rules.challengeSeconds} 秒 · 共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 通关按剩余时间评定 S / A / B / C 评级`;
      } else if (rules.mode === 'endless') {
        // 逐轮追加只在配置了额外敌人或精英时描述；轮换首领单独注明，避免零增量时忽略首领逐轮登场。
        const parts: string[] = [];
        const growthParts: string[] = [];
        if (rules.endlessExtraPerCycle > 0) growthParts.push(`每组 +${rules.endlessExtraPerCycle} 敌`);
        if (rules.endlessElitePerCycle > 0) growthParts.push(`每波 +${rules.endlessElitePerCycle} 精英`);
        if (growthParts.length > 0) parts.push(`第 2 轮起${growthParts.join('、')}`);
        if (rules.endlessBossEnabled) {
          const lastWave = this.config.waves[this.config.waves.length - 1];
          const lastWaveHasBoss = Boolean(lastWave && lastWave.entries.some((entry) => entry.type.startsWith('boss-')));
          parts.push(lastWaveHasBoss ? '第 2 轮起末波同场追加轮换首领' : '每轮末波追加轮换首领');
        }
        if (parts.length === 0) parts.push('第 2 轮起不再追加额外敌人');
        summary.textContent = `无尽轮回：每轮 ${this.config.waves.length} 波 · 单轮编排出怪 ${total} 只 · ${parts.join(' · ')} · 永不终结`;
      } else {
        summary.textContent = `共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 最后一波清空后获胜`;
      }
    }
  }

  // 更新顶栏保存状态与颜色指示点。
  private setStatus(text: string, state: 'saved' | 'editing' | 'applied' | 'error' = 'saved'): void {
    this.statusText.textContent = text;
    this.statusEl.dataset.state = state;
  }

  // 在右下角弹出短暂的操作提示，可指定展示时长。
  private toast(message: string, duration = 2400): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('lc-toast-show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('lc-toast-show');
    }, duration);
  }

  // 任意字段改动后的统一处理：记录撤销点、刷新体检、安排草稿保存、恢复快照与预览刷新。
  private touch(): void {
    const serialized = JSON.stringify(this.config);
    if (serialized !== JSON.stringify(this.committedConfig)) {
      const now = Date.now();
      if (now - this.lastTouchAt > 700) this.pushUndoBaseline(this.committedConfig);
      this.committedConfig = this.cloneConfig(this.config);
      this.lastTouchAt = now;
      this.updateUndoUi();
    }
    this.updateTopMeta();
    this.refreshStats();
    this.refreshValidation();
    this.setStatus('正在编辑 · 草稿自动保存中…', 'editing');
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = 0;
      this.saveDraft(false);
    }, 400);
    this.scheduleRecovery();
    this.schedulePreview();
  }

  // 若已排定保存定时器则立即保存草稿。
  private flushSave(): void {
    if (!this.saveTimer) return;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.saveDraft(false);
  }

  // 将当前草稿写入本地存储并更新状态提示，写入成功后才清理崩溃恢复快照。
  private saveDraft(manual: boolean): void {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    window.clearTimeout(this.recoveryTimer);
    this.recoveryTimer = 0;
    const saved = this.persistDraft(this.config);
    if (!saved) {
      saveRecoveryDraft(this.projectId, this.config);
      this.setStatus('草稿保存失败 · 保留恢复快照', 'error');
      if (manual) this.toast('草稿保存失败，请检查存储空间或数据目录权限', 3600);
      return;
    }
    clearRecoveryDraft(this.projectId);
    this.setStatus(`草稿已保存 · ${clockText()}`, 'saved');
    if (manual) this.toast('草稿已保存到本地（Ctrl+S）');
  }

  // 按自动刷新开关与防抖间隔安排一次预览重载。
  private schedulePreview(): void {
    if (!this.autoPreview) return;
    window.clearTimeout(this.previewTimer);
    this.previewTimer = window.setTimeout(() => {
      this.previewTimer = 0;
      this.saveDraft(false);
      this.refreshPreview();
    }, 850);
  }

  // 重新加载预览画布：先把当前草稿写入预览负载，再让 iframe 读取最新配置。
  private refreshPreview(): void {
    this.stageMask.classList.remove('lc-stage-mask-hidden');
    this.stageMask.textContent = '预览加载中…';
    writePreviewPayload(normalizeGameConfig(this.config));
    this.frame.src = this.buildGameUrl({ preview: true, cacheBust: true });
  }

  // 保存草稿并在新标签页以试玩模式打开。
  private playDraft(): void {
    this.flushSave();
    this.persistDraft(this.config);
    window.open(this.buildGameUrl({ preview: true, cacheBust: true }), '_blank');
  }

  // 归一化当前草稿后：作品模式发布作品，本体模式应用到示例游戏；存在阻断错误时禁止发布或应用。
  private applyDraft(): void {
    this.captureWaveOpen();
    this.flushSave();
    const projectId = this.projectId;
    if (this.blockOnErrors(projectId ? '发布' : '应用')) return;
    const normalized = normalizeGameConfig(this.config, projectId ?? undefined);
    if (projectId) normalized.meta.id = projectId;
    const idFixed = normalized.meta.id !== this.config.meta.id;
    this.config = normalized;
    this.committedConfig = this.cloneConfig(normalized);
    this.lastTouchAt = 0;
    this.updateUndoUi();
    const draftSaved = this.persistDraft(normalized);
    if (projectId) {
      const published = publishProject(projectId, normalized);
      if (!published) {
        this.setStatus('作品发布失败 · 请检查存储空间', 'error');
        this.toast('发布失败：无法写入已发布配置，请检查存储空间或数据目录权限', 3600);
        return;
      }
      this.setStatus(`作品已发布 · ${clockText()}`, 'applied');
      this.updateTopMeta();
      this.refreshStats();
      this.toast(
        draftSaved
          ? `已发布《${normalized.meta.title}》，可在游戏工坊开始游玩`
          : `已发布《${normalized.meta.title}》，但草稿未能保存，请检查存储空间`,
        3200,
      );
    } else {
      const applied = saveActiveConfig(normalized);
      if (!applied) {
        this.setStatus('应用失败 · 请检查存储空间', 'error');
        this.toast('应用失败：无法写入正式配置，请检查存储空间或数据目录权限', 3600);
        return;
      }
      this.setStatus(`已应用到示例游戏 · ${clockText()}`, 'applied');
      this.updateTopMeta();
      this.refreshStats();
      this.toast(
        idFixed
          ? `作品标识不合法，已回退为 ${normalized.meta.id} 并应用`
          : `已应用到示例游戏：${normalized.meta.title}`,
      );
    }
    this.renderSection(true);
    this.refreshPreview();
  }

  // 确认后将草稿恢复为默认配置：作品模式按模板生成（空白保留当前玩法，导入作品回退标准模板），本体模式恢复默认基板。
  private resetToBase(): void {
    this.captureWaveOpen();
    this.flushSave();
    const projectId = this.projectId;
    if (projectId) {
      const resolved = getGameTemplate(this.projectTemplateId);
      const isImported = this.projectTemplateId === 'imported';
      const known = !isImported && resolved.id === this.projectTemplateId;
      const templateId = known ? resolved.id : 'standard';
      const template = getGameTemplate(templateId);
      const currentTitle = this.config.meta.title.trim();
      const title = currentTitle || defaultTitleForTemplate(templateId);
      const mode = this.config.rules.mode;
      const modeNote = templateId === 'blank' ? `（保留当前玩法「${modeLabel(mode)}」）` : '';
      const confirmText = known
        ? `将放弃当前草稿并恢复为「${template.name}」模板默认配置${modeNote}，并保留当前作品标题，确定继续？`
        : isImported
          ? `该作品通过 JSON 导入，没有保存原始模板；重置将恢复为「${template.name}」模板默认配置并保留当前标题，确定继续？`
          : `未找到原模板「${this.projectTemplateId}」，重置将恢复为「${template.name}」模板默认配置并保留当前标题，确定继续？`;
      if (!window.confirm(confirmText)) return;
      const next = template.build({ id: projectId, title, mode });
      next.meta.id = projectId;
      this.replaceConfig(next);
      this.persistDraft(this.config);
      this.openWaves = new Set([0]);
      this.setStatus(`已恢复「${template.name}」模板默认配置 · ${clockText()}`, 'saved');
      this.updateTopMeta();
      this.refreshStats();
      this.renderSection(false);
      this.refreshPreview();
      this.toast(known ? `已恢复「${template.name}」模板默认配置` : `已恢复为「${template.name}」模板默认配置`);
      return;
    }
    if (!window.confirm('将放弃当前草稿并恢复为默认基板模板，确定继续？')) return;
    this.replaceConfig(createDefaultGameConfig());
    this.persistDraft(this.config);
    this.openWaves = new Set([0]);
    this.setStatus(`已恢复基板模板 · ${clockText()}`, 'saved');
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(false);
    this.refreshPreview();
    this.toast('已恢复默认基板模板');
  }

  // 构建当前分区的全部卡片内容。
  private buildSection(id: SectionId): HTMLElement {
    switch (id) {
      case 'meta':
        return this.buildMetaSection();
      case 'rules':
        return this.buildRulesSection();
      case 'player':
        return this.buildPlayerSection();
      case 'scaling':
        return this.buildScalingSection();
      case 'enemies':
        return this.buildEnemiesSection();
      case 'bosses':
        return this.buildBossesSection();
      case 'waves':
        return this.buildWavesSection();
      case 'story':
        return this.buildStorySection();
      case 'boons':
        return this.buildBoonsSection();
      case 'library':
        return this.buildLibrarySection();
      case 'loot':
        return this.buildLootSection();
      case 'transfer':
        return this.buildTransferSection();
      default:
        return el('div', 'lc-empty', '未知分区');
    }
  }

  // 创建通用卡片容器。
  private card(title: string, caption: string, content: HTMLElement | HTMLElement[], actions: HTMLElement[] = [], extraClass = ''): HTMLElement {
    const card = el('section', `lc-card${extraClass ? ` ${extraClass}` : ''}`);
    const head = el('div', 'lc-card-head');
    const titles = el('div', 'lc-card-titles');
    titles.append(el('h3', 'lc-card-title', title));
    if (caption) titles.append(el('p', 'lc-card-caption', caption));
    head.append(titles);
    if (actions.length > 0) {
      const actWrap = el('div', 'lc-card-actions');
      actWrap.append(...actions);
      head.append(actWrap);
    }
    const body = el('div', 'lc-card-body');
    if (Array.isArray(content)) body.append(...content);
    else body.append(content);
    card.append(head, body);
    return card;
  }

  // 创建自适应换行的字段网格容器。
  private grid(...children: HTMLElement[]): HTMLElement {
    const wrap = el('div', 'lc-grid');
    wrap.append(...children);
    return wrap;
  }

  // 创建次级小卡片，用于稀有度、装备部位等嵌套分组。
  private subcard(title: string, ...children: HTMLElement[]): HTMLElement {
    const box = el('div', 'lc-subcard');
    box.append(el('div', 'lc-subcard-title', title));
    if (children.length > 0) {
      const inner = el('div', 'lc-grid');
      inner.append(...children);
      box.append(inner);
    }
    return box;
  }

  // 构建图片外观无关的「世界与主题」分区。
  private buildMetaSection(): HTMLElement {
    const meta = this.config.meta;
    const infoCard = this.card(
      '作品信息',
      '决定标题页与顶部信息，作品标识同时用于隔离本地战绩存档。',
      this.grid(
        this.isProjectMode
          ? textField({
              label: '作品标识',
              value: meta.id,
              mono: true,
              readOnly: true,
              hint: '作品标识由创作器分配并固定，用于隔离本地战绩、挑战榜与每日挑战存档',
              onInput: () => undefined,
            })
          : textField({
              label: '作品标识',
              value: meta.id,
              mono: true,
              maxLength: 32,
              hint: '仅小写字母、数字与连字符，2–32 位',
              validate: (value) => (isValidGameId(value) ? null : '格式不合法：需以字母或数字开头，且仅含小写字母、数字与连字符'),
              onInput: (value) => {
                meta.id = value;
                this.touch();
              },
            }),
        textField({ label: '作品标题', value: meta.title, maxLength: 16, onInput: (value) => { meta.title = value; this.touch(); } }),
        textField({ label: '副标题 / 类型', value: meta.tagline, maxLength: 30, onInput: (value) => { meta.tagline = value; this.touch(); } }),
        textField({ label: '标题页眉标', value: meta.overline, maxLength: 40, onInput: (value) => { meta.overline = value; this.touch(); } }),
        textField({ label: '主角名', value: meta.heroName, maxLength: 14, onInput: (value) => { meta.heroName = value; this.touch(); } }),
        textField({ label: '主角称号', value: meta.heroRole, maxLength: 14, onInput: (value) => { meta.heroRole = value; this.touch(); } }),
        textAreaField({
          label: '标题页引言',
          value: meta.subtitle,
          maxLength: 90,
          rows: 2,
          wide: true,
          onInput: (value) => {
            meta.subtitle = value;
            this.touch();
          },
        }),
      ),
    );

    const copyCard = this.card(
      '结算文案',
      '通关与阵亡时显示的大标题与副文案。',
      this.grid(
        textField({ label: '胜利标题', value: meta.victoryTitle, maxLength: 20, onInput: (value) => { meta.victoryTitle = value; this.touch(); } }),
        textField({ label: '失败标题', value: meta.defeatTitle, maxLength: 20, onInput: (value) => { meta.defeatTitle = value; this.touch(); } }),
        textField({ label: '胜利副文案', value: meta.victorySub, maxLength: 58, wide: true, onInput: (value) => { meta.victorySub = value; this.touch(); } }),
        textField({ label: '失败副文案', value: meta.defeatSub, maxLength: 58, wide: true, onInput: (value) => { meta.defeatSub = value; this.touch(); } }),
      ),
    );

    const theme = this.config.theme;
    const presetRow = el('div', 'lc-palette-row');
    for (const preset of THEME_PRESETS) {
      const btn = el('button', 'lc-palette-btn');
      btn.type = 'button';
      const swatch = el('span', 'lc-palette-swatch');
      swatch.style.background = `linear-gradient(135deg, ${hexColor(preset.theme.accentBright)}, ${hexColor(preset.theme.accent)} 46%, ${hexColor(preset.theme.ember)})`;
      btn.append(swatch, el('span', 'lc-palette-name', preset.name));
      btn.addEventListener('click', () => {
        Object.assign(this.config.theme, preset.theme);
        this.touch();
        this.renderSection(true);
        this.toast(`已切换配色：${preset.name}`);
      });
      presetRow.append(btn);
    }
    const themeCard = this.card(
      '主题配色',
      '所有界面、场景与特效的颜色都会随主题同步变化，切换后可立即在右侧预览。',
      [
        presetRow,
        this.grid(
          colorField({ label: '主强调色', value: theme.accent, hint: '标题、按钮与强调描边', onChange: (value) => { theme.accent = value; this.touch(); } }),
          colorField({ label: '高亮强调色', value: theme.accentBright, hint: '高光与选中态', onChange: (value) => { theme.accentBright = value; this.touch(); } }),
          colorField({ label: '余烬橙', value: theme.ember, hint: '火焰、挥砍与技能', onChange: (value) => { theme.ember = value; this.touch(); } }),
          colorField({ label: '亮余烬', value: theme.emberBright, hint: '技能核心与火花', onChange: (value) => { theme.emberBright = value; this.touch(); } }),
          colorField({ label: '辅色青', value: theme.teal, hint: '治疗、提示与次级元素', onChange: (value) => { theme.teal = value; this.touch(); } }),
          colorField({ label: '背景底色', value: theme.background, hint: '场景底色与画布背景', onChange: (value) => { theme.background = value; this.touch(); } }),
        ),
      ],
    );

    const wrap = el('div', 'lc-cards');
    wrap.append(infoCard, copyCard, themeCard);
    return wrap;
  }

  // 构建「玩法规则」分区：切换玩法类型并编辑该玩法的专属规则参数。
  private buildRulesSection(): HTMLElement {
    const rules = this.config.rules;
    const current = getGameplayMode(rules.mode);
    const wrap = el('div', 'lc-cards');

    const modeGrid = el('div', 'lc-mode-grid');
    for (const mode of GAMEPLAY_MODES) {
      const active = mode.id === rules.mode;
      const card = el('button', `lc-mode-card${active ? ' lc-mode-card-active' : ''}`);
      card.type = 'button';
      card.dataset.mode = mode.id;
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
      const head = el('span', 'lc-mode-head');
      head.append(el('span', 'lc-mode-glyph', mode.glyph), el('span', 'lc-mode-name', mode.name));
      card.append(head, el('span', 'lc-mode-tagline', mode.tagline), el('span', 'lc-mode-goal', `目标：${mode.goal}`));
      card.addEventListener('click', () => {
        if (rules.mode === mode.id) return;
        rules.mode = mode.id;
        this.touch();
        this.renderSection(true);
        this.toast(`已切换玩法类型为「${mode.name}」`);
      });
      modeGrid.append(card);
    }
    wrap.append(
      this.card(
        '玩法类型',
        '选择这部作品的核心玩法：不同玩法拥有各自的胜负条件、敌人行为与顶部目标面板；切换后仍可继续用波次与怪物池编排内容。',
        modeGrid,
      ),
    );

    const style = getCombatStyle(rules.combatStyle);
    const styleGrid = el('div', 'lc-style-grid');
    for (const item of COMBAT_STYLES) {
      const active = item.id === rules.combatStyle;
      const card = el('button', `lc-style-card${active ? ' lc-style-card-active' : ''}`);
      card.type = 'button';
      card.dataset.style = item.id;
      card.style.setProperty('--style-accent', item.accent);
      card.setAttribute('aria-pressed', active ? 'true' : 'false');
      const head = el('span', 'lc-style-head');
      head.append(el('span', 'lc-style-glyph', item.glyph), el('span', 'lc-style-name', item.name));
      card.append(head, el('span', 'lc-style-tagline', item.tagline), el('span', 'lc-style-desc', item.description));
      card.addEventListener('click', () => {
        if (rules.combatStyle === item.id) return;
        rules.combatStyle = item.id;
        this.touch();
        this.renderSection(true);
        this.toast(`已切换战斗流派：${item.name}`);
      });
      styleGrid.append(card);
    }
    wrap.append(
      this.card(
        '战斗流派',
        `当前流派：${style.name} · ${style.tagline}。流派会改变普攻、技能特效与附带效果，并随配置导出到独立 HTML。`,
        styleGrid,
      ),
    );

    const fields: HTMLElement[] = [];
    if (rules.mode === 'defense') {
      fields.push(
        numberField({ label: '核心生命', value: rules.coreHp, min: 100, max: 500000, step: 50, onChange: (v) => { rules.coreHp = v; this.touch(); } }),
        percentField({ label: '核心每秒回复', value: rules.coreRegen, min: 0, max: 10, step: 0.5, hint: '按核心生命上限计算，每秒恢复比例', onChange: (v) => { rules.coreRegen = v; this.touch(); } }),
        numberField({ label: '防御塔数量', value: rules.towerCount, min: 0, max: 6, step: 1, hint: '按塔型分配策略布置，最多 6 座', onChange: (v) => { rules.towerCount = v; this.touch(); } }),
        numberField({ label: '防御塔伤害', value: rules.towerDamage, min: 1, max: 5000, step: 1, hint: '重炮塔带范围溅射，冰霜塔可减速目标', onChange: (v) => { rules.towerDamage = v; this.touch(); } }),
        numberField({ label: '防御塔射击间隔', value: rules.towerInterval, min: 0.15, max: 5, step: 0.05, unit: 's', onChange: (v) => { rules.towerInterval = v; this.touch(); } }),
        numberField({ label: '防御塔射程', value: rules.towerRange, min: 120, max: 700, step: 10, unit: 'px', onChange: (v) => { rules.towerRange = v; this.touch(); } }),
        numberField({ label: '防御塔布置半径', value: rules.towerRadius, min: 100, max: 300, step: 4, unit: 'px', hint: '防御塔围绕核心的摆放半径', onChange: (v) => { rules.towerRadius = v; this.touch(); } }),
        selectField({
          label: '塔型分配策略',
          value: rules.towerKindMode,
          options: [
            { value: 'cycle', label: '三系轮换（快速 / 重炮 / 冰霜）' },
            { value: 'rapid', label: '全部快速塔（高频低伤）' },
            { value: 'cannon', label: '全部重炮塔（慢速溅射）' },
            { value: 'frost', label: '全部冰霜塔（减速目标）' },
          ],
          hint: '仅在开启「三系防御塔」开关后生效',
          onChange: (v) => { rules.towerKindMode = v as TowerKindMode; this.touch(); },
        }),
      );
    } else if (rules.mode === 'survival') {
      fields.push(
        numberField({ label: '生存时长', value: rules.survivalSeconds, min: 15, max: 900, step: 5, unit: 's', hint: '倒计时归零即获胜', onChange: (v) => { rules.survivalSeconds = v; this.touch(); } }),
        numberField({ label: '出怪间隔', value: rules.survivalInterval, min: 0.25, max: 5, step: 0.05, unit: 's', hint: '随时间推移会自动加快', onChange: (v) => { rules.survivalInterval = v; this.touch(); } }),
        numberField({ label: '每轮出怪数量', value: rules.survivalBatch, min: 1, max: 15, step: 1, hint: '后期自动追加 2 只，受同屏上限约束', onChange: (v) => { rules.survivalBatch = v; this.touch(); } }),
        numberField({ label: '同屏敌人上限', value: rules.survivalEnemyCap, min: 10, max: 80, step: 2, hint: '降低可减轻后期画面拥挤与性能压力', onChange: (v) => { rules.survivalEnemyCap = v; this.touch(); } }),
        numberField({ label: '空投补给间隔', value: rules.survivalSupplyInterval, min: 5, max: 120, step: 1, unit: 's', hint: '开启空投补给时每轮间隔', onChange: (v) => { rules.survivalSupplyInterval = v; this.touch(); } }),
        numberField({ label: '每次血包数量', value: rules.survivalSupplyPacks, min: 1, max: 8, step: 1, hint: '同时投放等量 +2 的金币补给', onChange: (v) => { rules.survivalSupplyPacks = v; this.touch(); } }),
        percentField({ label: '补给回复比例', value: rules.survivalSupplyHealPct, min: 0, max: 50, step: 1, hint: '按生命上限回复，0 表示只投放血包', onChange: (v) => { rules.survivalSupplyHealPct = v; this.touch(); } }),
        percentField({ label: '精英潮触发进度', value: rules.survivalEliteAtPct, min: 20, max: 80, step: 5, hint: '生存进度达到该比例后派遣两名强化精英', onChange: (v) => { rules.survivalEliteAtPct = v; this.touch(); } }),
      );
    } else if (rules.mode === 'bounty') {
      fields.push(
        numberField({ label: '契约总数', value: rules.bountyContracts, min: 1, max: 12, step: 1, hint: '完成全部契约即通关', onChange: (v) => { rules.bountyContracts = v; this.touch(); } }),
        numberField({ label: '每份契约目标数量', value: rules.bountyTargets, min: 1, max: 8, step: 1, hint: '精英悬赏目标，击杀后计数', onChange: (v) => { rules.bountyTargets = v; this.touch(); } }),
        numberField({ label: '每份契约时限', value: rules.bountySeconds, min: 10, max: 300, step: 5, unit: 's', hint: '超时即判定失败', onChange: (v) => { rules.bountySeconds = v; this.touch(); } }),
        numberField({ label: '契约词缀池数量', value: rules.bountyModifierCount, min: 1, max: 4, step: 1, hint: '按迅捷 → 铁壁 → 狂怒 → 重金顺序启用前 N 种', onChange: (v) => { rules.bountyModifierCount = v; this.touch(); } }),
        percentField({ label: '契约词缀强度', value: rules.bountyModifierStrength, min: 0, max: 200, step: 5, hint: '缩放词缀的属性加成与奖励倍率，100% 为标准强度', onChange: (v) => { rules.bountyModifierStrength = v; this.touch(); } }),
      );
    } else if (rules.mode === 'bossrush') {
      fields.push(
        percentField({ label: '击杀首领回复生命', value: rules.bossRushHealPct, min: 0, max: 100, step: 5, hint: '每次击败首领按生命上限回复', onChange: (v) => { rules.bossRushHealPct = v; this.touch(); } }),
      );
    } else if (rules.mode === 'escort') {
      fields.push(
        numberField({ label: '护送时长', value: rules.escortDuration, min: 15, max: 600, step: 5, unit: 's', hint: '灵火走完全程即获胜', onChange: (v) => { rules.escortDuration = v; this.touch(); } }),
        numberField({ label: '灵火生命', value: rules.escortFlameHp, min: 50, max: 200000, step: 20, unit: 'HP', hint: '灵火生命归零即失败', onChange: (v) => { rules.escortFlameHp = v; this.touch(); } }),
        numberField({ label: '出怪间隔', value: rules.escortSpawnInterval, min: 0.25, max: 5, step: 0.05, unit: 's', hint: '随护送进度自动加快', onChange: (v) => { rules.escortSpawnInterval = v; this.touch(); } }),
        numberField({ label: '每轮出怪数量', value: rules.escortSpawnBatch, min: 1, max: 15, step: 1, hint: '随护送进度自动追加', onChange: (v) => { rules.escortSpawnBatch = v; this.touch(); } }),
      );
    } else if (rules.mode === 'capture') {
      fields.push(
        numberField({ label: '据点数量', value: rules.captureZones, min: 1, max: 4, step: 1, unit: '处', onChange: (v) => { rules.captureZones = Math.round(v); this.touch(); } }),
        numberField({ label: '占领所需秒数', value: rules.captureSeconds, min: 2, max: 60, step: 1, unit: 's', hint: '独占阵眼读条所需时间', onChange: (v) => { rules.captureSeconds = v; this.touch(); } }),
        numberField({ label: '据点半径', value: rules.captureRadius, min: 70, max: 260, step: 2, unit: 'px', onChange: (v) => { rules.captureRadius = v; this.touch(); } }),
        numberField({ label: '玩法时限', value: rules.captureTimeLimit, min: 10, max: 900, step: 5, unit: 's', hint: '限时内未占领全部据点即失败', onChange: (v) => { rules.captureTimeLimit = v; this.touch(); } }),
        numberField({ label: '出怪间隔', value: rules.captureSpawnInterval, min: 0.25, max: 5, step: 0.05, unit: 's', onChange: (v) => { rules.captureSpawnInterval = v; this.touch(); } }),
      );
    } else if (rules.mode === 'gate') {
      fields.push(
        numberField({ label: '每波门数', value: rules.gateChoices, min: 2, max: 4, step: 1, unit: '扇', hint: '清波后从命运之门池抽取的选项数量', onChange: (v) => { rules.gateChoices = Math.round(v); this.touch(); } }),
      );
    } else if (rules.mode === 'challenge') {
      fields.push(
        numberField({ label: '挑战时限', value: rules.challengeSeconds, min: 30, max: 1800, step: 5, unit: 's', hint: '倒计时归零即判定失败；通关时按剩余时间比例评定 S / A / B / C 评级', onChange: (v) => { rules.challengeSeconds = Math.round(v); this.touch(); } }),
      );
    } else if (rules.mode === 'endless') {
      fields.push(
        numberField({ label: '每轮额外敌人', value: rules.endlessExtraPerCycle, min: 0, max: 10, step: 1, unit: '只', hint: '第 2 轮起，每轮循环为每个普通出怪组追加的数量（单组最多累计 +18）', onChange: (v) => { rules.endlessExtraPerCycle = Math.round(v); this.touch(); } }),
        numberField({ label: '每轮额外精英', value: rules.endlessElitePerCycle, min: 0, max: 3, step: 1, unit: '名', hint: '第 2 轮起，每轮循环追加的精英数量（单波最多累计 +8，按怪物池轮换）', onChange: (v) => { rules.endlessElitePerCycle = Math.round(v); this.touch(); } }),
      );
    }
    fields.push(
      numberField({ label: '余烬祭坛间隔', value: rules.altarInterval, min: 2, max: 10, step: 1, unit: '波', hint: '波次玩法中每 N 波清场后开启祭坛三选一，仅在开启余烬祭坛时生效', onChange: (v) => { rules.altarInterval = Math.round(v); this.touch(); } }),
      numberField({ label: '连杀赏金间隔', value: rules.killStreakStep, min: 5, max: 100, step: 1, unit: '杀', hint: '每累计该击杀数触发一次，仅在开启连杀赏金后生效', onChange: (v) => { rules.killStreakStep = v; this.touch(); } }),
      numberField({ label: '连杀赏金基础值', value: rules.killStreakReward, min: 0, max: 200, step: 1, hint: '实际赏金随波次与连杀档位递增', onChange: (v) => { rules.killStreakReward = v; this.touch(); } }),
      numberField({ label: '场景障碍物数量', value: rules.obstacleCount, min: 0, max: 8, step: 1, unit: '个', hint: '生成可破坏的木箱、石柱与晶簇，击碎掉落金币并可能回复生命；0 为关闭', onChange: (v) => { rules.obstacleCount = Math.round(v); this.touch(); } }),
    );

    const detailBody: HTMLElement[] = [];
    const modeNote = el('div', 'lc-mode-note');
    modeNote.append(el('p', 'lc-mode-desc', current.description), el('p', 'lc-mode-tip', this.modeRuleTip(rules.mode)));
    detailBody.push(modeNote);
    if (rules.mode === 'bossrush') {
      const waveWarn = this.buildBossRushWarning();
      if (waveWarn) detailBody.push(waveWarn);
    }
    if (rules.mode === 'challenge') detailBody.push(this.buildChallengeModifierPicker(rules));
    if (fields.length > 0) detailBody.push(this.grid(...fields));
    wrap.append(this.card(`${current.name}规则`, `当前目标：${current.goal}`, detailBody));

    const featureGrid = el('div', 'lc-feature-grid');
    for (const def of this.ruleFeatureDefs(rules.mode)) {
      featureGrid.append(this.buildFeatureSwitch(def, rules));
    }
    wrap.append(
      this.card(
        '特色功能开关',
        '逐项开启或关闭该玩法的特色机制；关闭后对应机制不再生效，相关数值仍会保留，重新开启即可恢复。',
        featureGrid,
      ),
    );

    const presetRow = el('div', 'lc-preset-row');
    for (const preset of RULE_PRESETS) {
      const btn = button(`${preset.glyph} ${preset.name}`, 'lc-preset-btn', () => this.applyRulesPreset(preset.id));
      btn.title = `${preset.tagline}：${preset.description}`;
      presetRow.append(btn);
    }
    const randomBtn = button('随机构筑', 'lc-preset-btn lc-preset-btn-random', () => this.randomizeRules());
    randomBtn.title = '随机生成战斗流派、障碍物、玩法数值、主角属性与难度成长，保留标题、主题、波次与恩赐；挑战模式下会随机重抽 1–3 条挑战词缀。';
    presetRow.append(randomBtn);
    wrap.append(
      this.card(
        '规则预设与随机',
        '一键重置或缩放玩法规则、主角属性与难度成长；按当前模板默认调校计算基准，保留特色开关、塔型策略、作品标题、主题、波次、怪物、首领、恩赐与掉落内容。',
        [
          presetRow,
          el(
            'p',
            'lc-preset-note',
            '预设只调整数值与流派参数，可作为平衡测试的起点；挑战模式下轻松 / 硬核预设保留当前词缀，均衡默认恢复为模板默认词缀，随机构筑会重抽 1–3 条；套用前会先保存当前草稿，上一版本保留在「导入与导出 · 历史版本」中可随时恢复。',
          ),
        ],
      ),
    );
    return wrap;
  }

  // 套用规则预设并立即写回草稿、刷新界面与预览；作品模式按所属模板的默认调校计算基准。
  private applyRulesPreset(presetId: RulePresetId): void {
    this.flushSave();
    const preset = RULE_PRESETS.find((item) => item.id === presetId);
    this.replaceConfig(applyRulePreset(this.config, presetId, this.projectId ? this.projectTemplateId : undefined));
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.setStatus(`已套用「${preset?.name ?? '预设'}」· ${clockText()}`, 'saved');
    this.toast(`已套用「${preset?.name ?? '预设'}」，草稿与预览已更新`);
  }

  // 随机生成一套玩法与成长参数，保留内容编排并刷新草稿。
  private randomizeRules(): void {
    this.flushSave();
    this.replaceConfig(randomizeGameplay(this.config));
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.setStatus(`已随机生成玩法参数 · ${clockText()}`, 'saved');
    this.toast('已随机生成流派、障碍物与数值，可在右侧预览效果');
  }

  // 按玩法列出可开关的特色功能项：连杀赏金通用，祭坛、精英词缀、传奇词缀与波次事件按玩法启用。
  private ruleFeatureDefs(mode: GameplayMode): FeatureToggleDef[] {
    const killStreak: FeatureToggleDef = {
      key: 'killStreakEnabled',
      label: '连杀赏金',
      desc: '按设定间隔累计击杀后额外发放金币，并在飘字与播报中提示连杀进度。',
    };
    const altar: FeatureToggleDef = {
      key: 'altarEnabled',
      label: '余烬祭坛',
      desc: '每 N 波清场后出现三选一祭坛：血祭换恩赐、精英试炼、赌徒宝箱、诅咒契约等。',
    };
    const eliteAffix: FeatureToggleDef = {
      key: 'eliteAffixEnabled',
      label: '精英词缀',
      desc: '精英怪物随机携带迅捷、护盾、分裂、爆裂、狂怒之一，改变战斗特性。',
    };
    const legendary: FeatureToggleDef = {
      key: 'legendaryAffixEnabled',
      label: '传奇词缀与套装',
      desc: '史诗以上装备有概率附带传奇词缀与 2/3/5 件套效果；关闭后只保留基础属性。',
    };
    const waveEvents: FeatureToggleDef = {
      key: 'waveEventsEnabled',
      label: '波次事件',
      desc: '非首领波次有概率触发血月、金雨、猎杀令或疾风之夜；波次编排中手动指定的事件始终生效。',
    };
    switch (mode) {
      case 'defense':
        return [
          { key: 'towerKindsEnabled', label: '三系防御塔', desc: '自动塔按快速（高频）/ 重炮（溅射）/ 冰霜（减速）循环；关闭后全部为基础单发炮塔。' },
          { key: 'coreRepairEnabled', label: '核心修复', desc: '每清空一波恢复 10% 核心生命，击败首领恢复 18% 核心生命。' },
          altar,
          eliteAffix,
          legendary,
          waveEvents,
          killStreak,
        ];
      case 'survival':
        return [
          { key: 'survivalSupplyEnabled', label: '定时空投补给', desc: '按补给间隔回复生命，并投放血包与金币补给。' },
          { key: 'survivalEliteSurgeEnabled', label: '精英潮', desc: '生存进度达到设定比例后额外派遣两名强化精英入场。' },
          { key: 'survivalBarrageEnabled', label: '边缘弹幕压制', desc: '从场地边缘交替释放环形弹幕与扇形齐射；关闭后仅保留怪潮。' },
          eliteAffix,
          legendary,
          killStreak,
        ];
      case 'bounty':
        return [
          { key: 'bountyModifierEnabled', label: '契约词缀', desc: '按词缀池数量轮换迅捷、铁壁、狂怒、重金词缀，词缀强度可调。' },
          { key: 'bountyLootEnabled', label: '契约战利品', desc: '完成每份契约掉落额外金币与一件高稀有度装备。' },
          eliteAffix,
          legendary,
          killStreak,
        ];
      case 'bossrush':
        return [
          { key: 'bossRushBlessingEnabled', label: '连战祝福与连胜', desc: '击败首领必得一个随机恩赐祝福，并记录连胜层数；关闭后仅保留回血与首领掉落。' },
          altar,
          eliteAffix,
          legendary,
          killStreak,
        ];
      case 'escort':
      case 'capture':
        return [eliteAffix, legendary, killStreak];
      case 'gate':
        return [
          { key: 'gateCurseEnabled', label: '血誓之门', desc: '命运之门池中包含以“下一波更强”为代价换取金币与幸运的诅咒之门。' },
          eliteAffix,
          legendary,
          waveEvents,
          killStreak,
        ];
      case 'challenge':
        return [altar, eliteAffix, legendary, waveEvents, killStreak];
      case 'endless':
        return [
          { key: 'endlessBossEnabled', label: '轮换首领', desc: '每轮末波追加一位轮换首领（六位首领按固定顺序逐轮轮换）；若编排末波已有首领，则从第 2 轮起与轮换首领同场。' },
          altar,
          eliteAffix,
          legendary,
          waveEvents,
          killStreak,
        ];
      default:
        return [altar, eliteAffix, legendary, waveEvents, killStreak];
    }
  }

  // 构建挑战词缀多选面板：最多同时启用四条词缀，点击后立即写回规则并重绘当前分区。
  private buildChallengeModifierPicker(rules: ModeRules): HTMLElement {
    const wrap = el('div', 'lc-modifier-picker');
    const atLimit = rules.challengeModifierIds.length >= CHALLENGE_MODIFIER_LIMIT;
    const head = el('div', 'lc-modifier-head');
    head.append(
      el('span', 'lc-field-label', '挑战词缀'),
      el('span', 'lc-modifier-count', `已启用 ${rules.challengeModifierIds.length} / ${CHALLENGE_MODIFIER_LIMIT}${atLimit ? ' · 已达上限' : ''}`),
    );
    const grid = el('div', 'lc-modifier-grid');
    for (const modifier of DAILY_MODIFIERS) {
      const active = rules.challengeModifierIds.includes(modifier.id);
      const locked = atLimit && !active;
      const btn = el('button', `lc-modifier-btn${active ? ' lc-modifier-btn-on' : ''}${locked ? ' lc-modifier-btn-locked' : ''}`);
      btn.type = 'button';
      btn.dataset.modifier = modifier.id;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      // 达到上限后未选中的词缀标记为不可添加，保留点击处理以便弹出说明提示。
      btn.setAttribute('aria-disabled', locked ? 'true' : 'false');
      if (locked) btn.title = '已达上限，先移除一条词缀';
      btn.append(
        el('span', 'lc-modifier-glyph', modifier.glyph),
        el('span', 'lc-modifier-name', modifier.name),
        el('span', 'lc-modifier-desc', modifier.desc),
      );
      btn.addEventListener('click', () => {
        const current = [...rules.challengeModifierIds];
        const index = current.indexOf(modifier.id);
        if (index >= 0) {
          current.splice(index, 1);
        } else {
          if (current.length >= CHALLENGE_MODIFIER_LIMIT) {
            this.toast(`挑战词缀最多同时启用 ${CHALLENGE_MODIFIER_LIMIT} 条`);
            return;
          }
          current.push(modifier.id);
        }
        rules.challengeModifierIds = current;
        this.touch();
        this.renderSection(true);
        this.toast(index >= 0 ? `已移除词缀「${modifier.name}」` : `已添加词缀「${modifier.name}」`);
      });
      grid.append(btn);
    }
    wrap.append(
      head,
      grid,
      el('p', 'lc-field-hint', '词缀对整局持续生效（攻速、金币、精英概率与近战限制等）；同一词缀只能启用一次，最多四条，与每日挑战共用这 6 条词缀池。'),
    );
    return wrap;
  }

  // 构建单个特色功能开关按钮，点击后立即写回规则并触发草稿保存与预览刷新。
  private buildFeatureSwitch(def: FeatureToggleDef, rules: ModeRules): HTMLElement {
    const btn = el('button', 'lc-feature');
    btn.type = 'button';
    btn.setAttribute('role', 'switch');
    const track = el('span', 'lc-feature-track');
    track.append(el('span', 'lc-feature-knob'));
    const text = el('span', 'lc-feature-text');
    text.append(el('span', 'lc-feature-name', def.label), el('span', 'lc-feature-desc', def.desc));
    btn.append(track, text);
    const sync = () => {
      const on = rules[def.key];
      btn.classList.toggle('lc-feature-on', on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
    };
    sync();
    btn.addEventListener('click', () => {
      rules[def.key] = !rules[def.key];
      sync();
      this.touch();
    });
    return btn;
  }

  // 首领连战波次校验：若现有波次并非每波都包含首领，返回提示与一键生成入口。
  private buildBossRushWarning(): HTMLElement | null {
    const waves = this.config.waves;
    const bossWaves = waves.filter((wave) => wave.entries.some((entry) => entry.type.startsWith('boss-'))).length;
    if (waves.length > 0 && bossWaves >= waves.length) return null;
    const box = el('div', 'lc-mode-warn');
    const text = el('div', 'lc-mode-warn-text');
    text.append(
      el('strong', 'lc-mode-warn-title', '波次编排与首领连战不匹配'),
      el(
        'span',
        'lc-mode-warn-desc',
        `当前 ${waves.length} 波中仅 ${bossWaves} 波安排了首领；首领连战建议每一波都由首领坐镇，否则其余波次仍会按普通清怪推进。`,
      ),
    );
    const fixBtn = button('生成首领连战波次', 'lc-btn lc-btn-primary lc-btn-mini lc-mode-warn-btn', () => {
      this.config.waves = buildBossRushWaveDefs();
      this.touch();
      this.renderSection(true);
      this.toast('已生成四波首领连战编排');
    });
    box.append(text, fixBtn);
    return box;
  }

  // 返回各玩法类型在内容编排上的读取规则说明。
  private modeRuleTip(mode: GameplayMode): string {
    switch (mode) {
      case 'bossrush':
        return '与波次远征一致逐波推进，但每一波都应安排首领；若当前波次与首领连战不匹配，可在上方一键生成四波首领连战编排。击败首领按比例回复生命并必得随机连战祝福，HUD 会记录连胜层数。';
      case 'defense':
        return '读取「波次编排」：敌人会优先冲向中央核心，核心生命归零或主角倒下都会失败；防御塔按塔型分配策略布置（三系轮换或指定单系），布置半径可调；清波与击杀首领可修复核心。';
      case 'survival':
        return '不按波次推进：从「波次编排」中提取全部普通怪物作为怪物池，按生存进度随机抽取并持续强化；空投补给间隔、血包数量、精英潮进度与同屏上限均可配置，环形弹幕与扇形齐射交替压制。';
      case 'bounty':
        return '按契约轮次读取「波次编排」对应波次的出怪类型作为怪物池；契约词缀池数量与词缀强度可配置，击杀全部目标后掉落金币与高稀有装备，目标全灭后进入下一份契约。';
      case 'escort':
        return '不逐波清场：灵火沿固定路线前进，敌人会绕过主角直扑灵火；出怪种类从「波次编排」的普通怪物中按路程进度解锁，护送时长、灵火生命与出怪节奏可配置，灵火走完全程即获胜。';
      case 'capture':
        return '限时占领：站进阵眼读条占领，范围内有存活敌人时进入争夺状态暂停读条，离开则进度缓慢回落；出怪种类从「波次编排」的普通怪物中按进度解锁，限时内占领全部据点即获胜。';
      case 'gate':
        return '与波次远征一致逐波逐出怪，但每清完一波都会从命运之门池中三选一（恩赐、金币、治疗、装备、攻击、生命或血誓诅咒），并可在波次编排中为各波指定事件与旁白。';
      case 'challenge':
        return '读取「波次编排」：倒计时内逐波清怪，清空最后一波即通关并按剩余时间比例评定 S / A / B / C 评级；倒计时归零或角色倒下即失败。在每日挑战中，挑战词缀会与当日每日词缀叠加生效；普通挑战仅启用所选挑战词缀。最高评级与最快通关用时写入本地战绩。';
      case 'endless':
        return '读取「波次编排」作为一轮循环：清完最后一波后从第 1 波重新开始下一轮，不会结算通关；第 2 轮起每波按规则在普通出怪组追加敌人并追加精英；开启轮换首领后，末波没有首领时首轮末波即登场，末波已有首领时从第 2 轮起同场追加，逐轮轮换六位首领（首领生命随波次成长）；角色倒下即按到达波次结算。';
      default:
        return '读取「波次编排」：逐波出怪，清空最后一波即胜利；首领可安排在第一波到最后任意位置。每波可指定波次事件（血月、金雨、猎杀令、疾风之夜）与开场旁白；开启余烬祭坛后每 N 波清场可三选一祭品。';
    }
  }

  // 构建「主角与成长」分区，包含四个参数子卡片。
  private buildPlayerSection(): HTMLElement {
    const p = this.config.player;
    const baseCard = this.card(
      '基础属性',
      '角色一级时的基础面板与升级成长值；攻击间隔越小挥砍越快。',
      this.grid(
        numberField({ label: '基础攻击', value: p.baseAttack, min: 1, max: 10000, step: 1, onChange: (v) => { p.baseAttack = v; this.touch(); } }),
        numberField({ label: '基础生命', value: p.baseHp, min: 10, max: 100000, step: 10, onChange: (v) => { p.baseHp = v; this.touch(); } }),
        numberField({ label: '基础防御', value: p.baseDefense, min: 0, max: 5000, step: 1, onChange: (v) => { p.baseDefense = v; this.touch(); } }),
        percentField({ label: '基础暴击率', value: p.baseCrit, min: 0, max: 100, step: 0.5, onChange: (v) => { p.baseCrit = v; this.touch(); } }),
        numberField({ label: '基础暴击伤害', value: p.baseCritDamage, min: 1, max: 20, step: 0.05, unit: '×', onChange: (v) => { p.baseCritDamage = v; this.touch(); } }),
        numberField({ label: '每级攻击成长', value: p.attackGrowth, min: 0, max: 500, step: 0.1, onChange: (v) => { p.attackGrowth = v; this.touch(); } }),
        numberField({ label: '每级生命成长', value: p.hpGrowth, min: 0, max: 5000, step: 1, onChange: (v) => { p.hpGrowth = v; this.touch(); } }),
        numberField({ label: '每级防御成长', value: p.defenseGrowth, min: 0, max: 200, step: 0.1, onChange: (v) => { p.defenseGrowth = v; this.touch(); } }),
        numberField({ label: '基础攻击间隔', value: p.attackInterval, min: 0.08, max: 3, step: 0.01, unit: 's', onChange: (v) => { p.attackInterval = v; this.touch(); } }),
        numberField({ label: '基础移动速度', value: p.moveSpeed, min: 60, max: 600, step: 5, unit: 'px/s', onChange: (v) => { p.moveSpeed = v; this.touch(); } }),
        numberField({ label: '连击保持窗口', value: p.comboWindow, min: 0.1, max: 5, step: 0.05, unit: 's', hint: '三段连击的衔接时间', onChange: (v) => { p.comboWindow = v; this.touch(); } }),
      ),
    );

    const skillCard = this.card(
      '技能与影步',
      'Q 裂空斩与 E 焚天斩的冷却、倍率、射程；Space 影步提供短暂无敌位移。',
      this.grid(
        numberField({ label: 'Q 冷却', value: p.qCooldown, min: 0.5, max: 60, step: 0.1, unit: 's', onChange: (v) => { p.qCooldown = v; this.touch(); } }),
        numberField({ label: 'Q 伤害倍率', value: p.qMult, min: 0.1, max: 50, step: 0.1, unit: '×', onChange: (v) => { p.qMult = v; this.touch(); } }),
        numberField({ label: 'Q 范围半径', value: p.qRadius, min: 60, max: 600, step: 2, unit: 'px', onChange: (v) => { p.qRadius = v; this.touch(); } }),
        numberField({ label: 'E 冷却', value: p.eCooldown, min: 0.5, max: 60, step: 0.1, unit: 's', onChange: (v) => { p.eCooldown = v; this.touch(); } }),
        numberField({ label: 'E 伤害倍率', value: p.eMult, min: 0.1, max: 50, step: 0.1, unit: '×', onChange: (v) => { p.eMult = v; this.touch(); } }),
        numberField({ label: 'E 剑气速度', value: p.eSpeed, min: 200, max: 2000, step: 10, unit: 'px/s', onChange: (v) => { p.eSpeed = v; this.touch(); } }),
        numberField({ label: '影步冷却', value: p.dashCooldown, min: 0.3, max: 30, step: 0.1, unit: 's', onChange: (v) => { p.dashCooldown = v; this.touch(); } }),
        numberField({ label: '影步持续', value: p.dashDuration, min: 0.05, max: 1, step: 0.01, unit: 's', onChange: (v) => { p.dashDuration = v; this.touch(); } }),
        numberField({ label: '影步速度', value: p.dashSpeed, min: 200, max: 3000, step: 20, unit: 'px/s', onChange: (v) => { p.dashSpeed = v; this.touch(); } }),
      ),
    );

    const growthCard = this.card(
      '成长与回复',
      '经验曲线决定升级节奏，三处回复比例分别对应升级、清波与击败首领。',
      this.grid(
        numberField({ label: '经验基础值', value: p.xpBase, min: 1, max: 10000, step: 1, onChange: (v) => { p.xpBase = v; this.touch(); } }),
        numberField({ label: '经验成长指数', value: p.xpExponent, min: 1, max: 3, step: 0.01, unit: '幂', hint: '升级所需经验 = 基础值 × 等级 ^ 指数', onChange: (v) => { p.xpExponent = v; this.touch(); } }),
        percentField({ label: '升级回复', value: p.levelHealPct, min: 0, max: 100, step: 1, onChange: (v) => { p.levelHealPct = v; this.touch(); } }),
        percentField({ label: '清波回复', value: p.waveHealPct, min: 0, max: 100, step: 1, onChange: (v) => { p.waveHealPct = v; this.touch(); } }),
        percentField({ label: '首领击杀回复', value: p.bossHealPct, min: 0, max: 100, step: 1, onChange: (v) => { p.bossHealPct = v; this.touch(); } }),
      ),
    );

    const capsCard = this.card(
      '属性上限',
      '防止恩赐叠加后数值失控；暴击、冷却与减伤等均按比例上限裁剪。',
      this.grid(
        percentField({ label: '暴击率上限', value: p.critCap, min: 5, max: 100, step: 1, onChange: (v) => { p.critCap = v; this.touch(); } }),
        numberField({ label: '攻速上限', value: p.attackSpeedCap, min: 0.5, max: 10, step: 0.1, unit: '×', onChange: (v) => { p.attackSpeedCap = v; this.touch(); } }),
        numberField({ label: '移速上限', value: p.moveSpeedCap, min: 0.5, max: 5, step: 0.05, unit: '×', onChange: (v) => { p.moveSpeedCap = v; this.touch(); } }),
        percentField({ label: '冷却缩减上限', value: p.cooldownCap, min: 0, max: 90, step: 1, onChange: (v) => { p.cooldownCap = v; this.touch(); } }),
        percentField({ label: '吸血上限', value: p.lifestealCap, min: 0, max: 100, step: 1, onChange: (v) => { p.lifestealCap = v; this.touch(); } }),
        percentField({ label: '减伤上限', value: p.damageReductionCap, min: 0, max: 95, step: 1, onChange: (v) => { p.damageReductionCap = v; this.touch(); } }),
      ),
    );

    const wrap = el('div', 'lc-cards');
    wrap.append(baseCard, skillCard, growthCard, capsCard);
    return wrap;
  }

  // 构建「难度曲线」分区，控制每波成长与精英倍率。
  private buildScalingSection(): HTMLElement {
    const s = this.config.scaling;
    const waveCard = this.card(
      '每波成长',
      '以第一波为基准线性叠加：第 N 波倍率 = 1 + (N - 1) × 每波成长。',
      this.grid(
        percentField({ label: '怪物生命成长 / 波', value: s.enemyHpPerWave, min: 0, max: 200, step: 0.5, onChange: (v) => { s.enemyHpPerWave = v; this.touch(); } }),
        percentField({ label: '怪物伤害成长 / 波', value: s.enemyDamagePerWave, min: 0, max: 200, step: 0.5, onChange: (v) => { s.enemyDamagePerWave = v; this.touch(); } }),
        percentField({ label: '怪物经验成长 / 波', value: s.enemyXpPerWave, min: 0, max: 200, step: 0.5, onChange: (v) => { s.enemyXpPerWave = v; this.touch(); } }),
      ),
    );
    const eliteCard = this.card(
      '精英词缀',
      '带精英标记的怪物会同时提升体型、生命、伤害与经验奖励。',
      this.grid(
        numberField({ label: '精英生命倍率', value: s.eliteHpMult, min: 0.5, max: 50, step: 0.1, unit: '×', onChange: (v) => { s.eliteHpMult = v; this.touch(); } }),
        numberField({ label: '精英伤害倍率', value: s.eliteDamageMult, min: 0.5, max: 50, step: 0.05, unit: '×', onChange: (v) => { s.eliteDamageMult = v; this.touch(); } }),
        numberField({ label: '精英经验倍率', value: s.eliteXpMult, min: 0.5, max: 50, step: 0.1, unit: '×', onChange: (v) => { s.eliteXpMult = v; this.touch(); } }),
        numberField({ label: '精英速度倍率', value: s.eliteSpeedMult, min: 0.2, max: 5, step: 0.02, unit: '×', onChange: (v) => { s.eliteSpeedMult = v; this.touch(); } }),
      ),
    );
    const wrap = el('div', 'lc-cards');
    wrap.append(waveCard, eliteCard);
    return wrap;
  }

  // 构建「怪物图鉴」分区，为六类怪物提供属性表单。
  private buildEnemiesSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    for (const type of ENEMY_TYPES) {
      const def = this.config.enemies[type];
      const card = this.card(
        `${def.name || '未命名怪物'} · ${ENEMY_BEHAVIOR_LABELS[type]}`,
        `类型编号：${type} · 默认体型半径 ${ENEMY_DEFAULT_RADII[type]}px`,
        this.grid(
          textField({ label: '名称', value: def.name, maxLength: 18, onInput: (v) => { def.name = v; this.touch(); } }),
          numberField({ label: '生命', value: def.hp, min: 1, max: 10000000, step: 1, unit: 'HP', onChange: (v) => { def.hp = v; this.touch(); } }),
          numberField({ label: '伤害', value: def.damage, min: 0, max: 100000, step: 1, onChange: (v) => { def.damage = v; this.touch(); } }),
          numberField({ label: '移动速度', value: def.speed, min: 10, max: 600, step: 2, unit: 'px/s', onChange: (v) => { def.speed = v; this.touch(); } }),
          numberField({ label: '碰撞半径', value: def.radius, min: 6, max: 120, step: 1, unit: 'px', onChange: (v) => { def.radius = v; this.touch(); } }),
          numberField({ label: '经验奖励', value: def.xp, min: 0, max: 100000, step: 1, unit: 'XP', onChange: (v) => { def.xp = v; this.touch(); } }),
          numberField({ label: '外观缩放', value: def.scale, min: 0.3, max: 4, step: 0.05, unit: '×', onChange: (v) => { def.scale = v; this.touch(); } }),
          colorField({ label: '主题色', value: def.color, hint: '外观与死亡特效主色', onChange: (v) => { def.color = v; this.touch(); } }),
          textAreaField({ label: '背景故事', value: def.lore ?? '', maxLength: 120, rows: 2, wide: true, hint: '在游戏内图鉴中击败该怪物后解锁展示', onInput: (v) => { def.lore = v; this.touch(); } }),
        ),
      );
      wrap.append(card);
    }
    return wrap;
  }

  // 构建「首领设计」分区，覆盖六位首领及其行为模型、故事与登场台词。
  private buildBossesSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    for (const kind of BOSS_KINDS) {
      const def = this.config.bosses[kind];
      const card = this.card(
        `${def.name || '未命名首领'} · ${def.title || '无称号'}`,
        `行为模型：${BOSS_BEHAVIOR_LABELS[kind]} · 波次引用类型：boss-${kind} · 默认半径 ${BOSS_DEFAULT_RADIUS[kind]}px`,
        this.grid(
          textField({ label: '首领名称', value: def.name, maxLength: 24, onInput: (v) => { def.name = v; this.touch(); } }),
          textField({ label: '首领称号', value: def.title, maxLength: 16, onInput: (v) => { def.title = v; this.touch(); } }),
          numberField({ label: '生命', value: def.hp, min: 10, max: 100000000, step: 50, unit: 'HP', onChange: (v) => { def.hp = v; this.touch(); } }),
          numberField({ label: '碰撞半径', value: def.radius, min: 20, max: 160, step: 1, unit: 'px', onChange: (v) => { def.radius = v; this.touch(); } }),
          numberField({ label: '经验奖励', value: def.xp, min: 0, max: 1000000, step: 10, unit: 'XP', onChange: (v) => { def.xp = v; this.touch(); } }),
          colorField({ label: '本体主色', value: def.color, onChange: (v) => { def.color = v; this.touch(); } }),
          colorField({ label: '特效与弹幕色', value: def.accent, onChange: (v) => { def.accent = v; this.touch(); } }),
          textAreaField({ label: '背景故事', value: def.lore, maxLength: 100, rows: 2, wide: true, hint: '首领登场播报与图鉴中展示', onInput: (v) => { def.lore = v; this.touch(); } }),
          textField({ label: '登场台词', value: def.entrance ?? '', maxLength: 90, wide: true, hint: '首领登场时在消息区以「」台词形式提示，并收录进图鉴', onInput: (v) => { def.entrance = v; this.touch(); } }),
        ),
      );
      wrap.append(card);
    }
    return wrap;
  }

  // 汇总可选的出怪类型选项，首领与怪物按名称展示。
  private spawnTypeOptions(): Array<{ value: string; label: string }> {
    const options: Array<{ value: string; label: string }> = [];
    for (const type of ENEMY_TYPES) {
      options.push({ value: type, label: `怪物 · ${this.config.enemies[type].name}（${type}）` });
    }
    for (const kind of BOSS_KINDS) {
      options.push({ value: `boss-${kind}`, label: `首领 · ${this.config.bosses[kind].name}（${kind}）` });
    }
    return options;
  }

  // 构建「波次编排」分区，支持波次增删、复制、排序与出怪组编辑。
  private buildWavesSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    const waves = this.config.waves;
    const overview = el('div', 'lc-wave-overview');
    const summary = el('div', 'lc-wave-summary-text');
    summary.id = 'lc-wave-summary';
    const addWaveBtn = button('新增波次', 'lc-btn lc-btn-primary lc-btn-mini', () => {
      if (waves.length >= 60) {
        this.toast('波次数量已达上限 60');
        return;
      }
      this.captureWaveOpen();
      const index = waves.length;
      waves.push({
        // 波次卡片头部已单独显示「第 N 波」徽章，主题不再重复带波次号，避免播报与 HUD 出现重复波次。
        theme: '新战线',
        entries: [{ type: 'crawler', count: 5, at: 0.8, spacing: 0.5, elite: false }],
      });
      this.openWaves.add(index);
      this.touch();
      this.renderSection(true);
      this.toast(`已新增第 ${index + 1} 波`);
    });
    const collapseBtn = button('折叠全部', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      this.openWaves = new Set<number>();
      this.renderSection(true);
    });
    append(overview, summary, addWaveBtn, collapseBtn);
    wrap.append(overview);

    const typeOptions = this.spawnTypeOptions();
    waves.forEach((wave, waveIndex) => {
      const details = el('details', 'lc-wave');
      details.dataset.waveIndex = String(waveIndex);
      details.open = this.openWaves.has(waveIndex);
      const bossEntry = wave.entries.find((entry) => entry.type.startsWith('boss-'));
      const bossKind = bossEntry ? (bossEntry.type.slice(5) as BossKind) : null;
      if (bossKind) details.classList.add('lc-wave-boss');

      const head = el('summary', 'lc-wave-head');
      const badge = el('span', 'lc-wave-badge', `第 ${waveIndex + 1} 波`);
      const name = el('span', 'lc-wave-name', wave.theme || '未命名波次');
      // 无尽模式开启轮换首领时，在末波卡片上单独标注追加的轮换首领，不计入编排条目与出怪数。
      const rotationNote = this.config.rules.mode === 'endless' && this.config.rules.endlessBossEnabled && waveIndex === waves.length - 1 ? ' · 末波轮换首领' : '';
      const meta = el('span', 'lc-wave-meta', `${wave.entries.length} 组 · ${waveSpawnCount(wave)} 只${bossKind ? ` · 首领 ${this.config.bosses[bossKind].name}` : ''}${rotationNote}`);
      const waveActions = el('span', 'lc-wave-actions');
      const stop = (event: MouseEvent): void => {
        event.preventDefault();
        event.stopPropagation();
      };
      const upBtn = button('上移', 'lc-icon-btn', (event) => {
        stop(event);
        if (waveIndex <= 0) return;
        this.swapWaves(waveIndex, waveIndex - 1);
      });
      const downBtn = button('下移', 'lc-icon-btn', (event) => {
        stop(event);
        if (waveIndex >= waves.length - 1) return;
        this.swapWaves(waveIndex, waveIndex + 1);
      });
      const copyBtn = button('复制', 'lc-icon-btn', (event) => {
        stop(event);
        if (waves.length >= 60) {
          this.toast('波次数量已达上限 60');
          return;
        }
        this.captureWaveOpen();
        waves.splice(waveIndex + 1, 0, cloneWave(wave));
        this.shiftOpenWaves(waveIndex + 1, 1);
        this.openWaves.add(waveIndex + 1);
        this.touch();
        this.renderSection(true);
        this.toast(`已复制为第 ${waveIndex + 2} 波`);
      });
      const delBtn = button('删除', 'lc-icon-btn lc-icon-btn-danger', (event) => {
        stop(event);
        if (waves.length <= 1) {
          this.toast('至少保留一个波次');
          return;
        }
        this.captureWaveOpen();
        waves.splice(waveIndex, 1);
        this.shiftOpenWaves(waveIndex + 1, -1);
        this.openWaves.delete(waveIndex);
        this.touch();
        this.renderSection(true);
        this.toast(`已删除第 ${waveIndex + 1} 波`);
      });
      append(waveActions, upBtn, downBtn, copyBtn, delBtn);
      append(head, badge, name, meta, waveActions);
      details.append(head);

      const waveBody = el('div', 'lc-wave-body');
      const themeField = textField({
        label: '波次主题',
        value: wave.theme,
        maxLength: 40,
        wide: true,
        hint: '显示在波次播报与顶部波次信息中',
        onInput: (value) => {
          wave.theme = value;
          name.textContent = value || '未命名波次';
          this.touch();
        },
      });
      const entryBar = el('div', 'lc-entry-bar');
      entryBar.append(el('div', 'lc-entry-title', `出怪编排（${wave.entries.length} 组）`));
      const addEntryBtn = button('添加出怪组', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
        if (wave.entries.length >= 80) {
          this.toast('单波出怪组已达上限 80');
          return;
        }
        this.captureWaveOpen();
        wave.entries.push({ type: 'crawler', count: 3, at: 1.5, spacing: 0.5, elite: false });
        this.touch();
        this.renderSection(true);
      });
      entryBar.append(addEntryBtn);
      const eventField = selectField({
        label: '波次事件',
        value: wave.event ?? '',
        options: [
          { value: '', label: '自动（按规则概率随机触发）' },
          ...WAVE_EVENT_IDS.map((id) => ({
            value: id,
            label: `${WAVE_EVENTS[id].glyph} ${WAVE_EVENTS[id].name} — ${WAVE_EVENTS[id].desc}`,
          })),
        ],
        hint: '开局触发的全局事件；留空时仅在开启「波次事件」开关且非第一波时概率触发',
        onChange: (value) => {
          if (value && value in WAVE_EVENTS) wave.event = value as WaveEventId;
          else delete wave.event;
          this.touch();
        },
      });
      const narratorField = textField({
        label: '开场旁白',
        value: wave.narrator ?? '',
        maxLength: 120,
        wide: true,
        placeholder: '留空则按波次轮换默认旁白；首领波默认使用通用预警台词',
        hint: '波次开始时以「」台词形式显示在右侧消息区',
        onInput: (value) => {
          const trimmed = value.trim();
          if (trimmed) wave.narrator = trimmed;
          else delete wave.narrator;
          this.touch();
        },
      });
      const eventRow = el('div', 'lc-grid');
      eventRow.append(eventField, narratorField);
      waveBody.append(themeField, eventRow, entryBar);

      wave.entries.forEach((entry, entryIndex) => {
        waveBody.append(this.buildWaveEntry(wave, entry, entryIndex, waveIndex, typeOptions));
      });
      details.append(waveBody);
      wrap.append(details);
    });
    return wrap;
  }

  // 构建「故事与提示」分区：开场独白、结局文案、首领登场台词与逐波旁白。
  private buildStorySection(): HTMLElement {
    const meta = this.config.meta;
    const wrap = el('div', 'lc-cards');
    const introCard = this.card(
      '开场与结局',
      '开场独白会在开局前以序章遮罩展示（留空则直接开始）；结局文案在通关结算时显示，无尽模式会在每次结算时显示结局文案。',
      this.grid(
        textAreaField({
          label: '开场独白',
          value: meta.intro,
          maxLength: 420,
          rows: 4,
          wide: true,
          hint: '支持换行；可在「内容库 · 剧情预设库」中一键套用整套故事',
          onInput: (value) => {
            meta.intro = value;
            this.touch();
          },
        }),
        textAreaField({
          label: '结局文案',
          value: meta.ending,
          maxLength: 420,
          rows: 4,
          wide: true,
          onInput: (value) => {
            meta.ending = value;
            this.touch();
          },
        }),
      ),
    );
    wrap.append(introCard);

    const bossFields: HTMLElement[] = [];
    for (const kind of BOSS_KINDS) {
      const def = this.config.bosses[kind];
      bossFields.push(
        textField({
          label: `${def.name || '未命名首领'} · 登场台词`,
          value: def.entrance ?? '',
          maxLength: 90,
          wide: true,
          onInput: (value) => {
            def.entrance = value;
            this.touch();
          },
        }),
      );
    }
    wrap.append(
      this.card(
        '首领登场台词',
        '首领登场时在消息区显示，并在图鉴中与背景故事一同展示；逐位首领的完整内容可在「首领设计」中编辑。',
        this.grid(...bossFields),
      ),
    );

    const waveFields: HTMLElement[] = [];
    this.config.waves.forEach((wave, index) => {
      waveFields.push(
        textField({
          label: `第 ${index + 1} 波 · ${wave.theme || '未命名波次'}`,
          value: wave.narrator ?? '',
          maxLength: 120,
          wide: true,
          placeholder: '留空则按波次轮换默认旁白；首领波默认使用通用预警台词',
          onInput: (value) => {
            const trimmed = value.trim();
            if (trimmed) wave.narrator = trimmed;
            else delete wave.narrator;
            this.touch();
          },
        }),
      );
    });
    const fillBtn = button('轮换填充默认旁白', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      this.config.waves.forEach((wave, index) => {
        wave.narrator = pickPoolNarrator(index);
      });
      this.touch();
      this.renderSection(true);
      this.toast('已按波次轮换填充默认旁白');
    });
    const clearBtn = button('清空全部旁白', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      for (const wave of this.config.waves) delete wave.narrator;
      this.touch();
      this.renderSection(true);
      this.toast('已清空全部波次旁白');
    });
    wrap.append(
      this.card(
        '波次旁白',
        '每波开场时以「」台词形式显示；逐波旁白也可在「波次编排」中与波次事件一起编辑。',
        this.grid(...waveFields),
        [fillBtn, clearBtn],
      ),
    );
    return wrap;
  }

  // 构建「内容库」分区：恩赐组合、剧情预设、祭坛与命运之门、词缀与套装及每日词缀。
  private buildLibrarySection(): HTMLElement {
    const wrap = el('div', 'lc-cards');

    const boonPackRow = el('div', 'lc-preset-row');
    for (const pack of BOON_PACKS) {
      const btn = button(`${pack.glyph} ${pack.name}`, 'lc-preset-btn', () => {
        const added = applyBoonPackToConfig(this.config, pack.id);
        this.touch();
        this.renderSection(true);
        this.toast(added > 0 ? `已套用恩赐组合「${pack.name}」 · 新增 ${added} 项恩赐` : `恩赐组合「${pack.name}」已全部在恩赐池中`);
      });
      btn.title = `${pack.description}（${pack.boonIds.join(' / ')}）`;
      boonPackRow.append(btn);
    }
    boonPackRow.append(
      button('随机套用组合', 'lc-preset-btn lc-preset-btn-random', () => {
        const packId = randomBoonPackId();
        const added = applyBoonPackToConfig(this.config, packId);
        const pack = BOON_PACKS.find((item) => item.id === packId);
        this.touch();
        this.renderSection(true);
        this.toast(`随机恩赐组合「${pack?.name ?? packId}」 · 新增 ${added} 项`);
      }),
    );
    const boonNotes = el('div', 'lc-subcard');
    boonNotes.append(el('div', 'lc-subcard-title', '组合说明'));
    for (const pack of BOON_PACKS) {
      const names = pack.boonIds.map((id) => this.config.boons.find((boon) => boon.id === id)?.name ?? id).join('、');
      boonNotes.append(el('p', 'lc-mode-desc', `${pack.glyph} ${pack.name}：${pack.description} → ${names}`));
    }
    wrap.append(
      this.card(
        '恩赐组合库',
        '一键把整套恩赐组合补入当前恩赐池（已存在的恩赐会跳过），再前往「恩赐构筑」调整顺序或效果。',
        [boonPackRow, boonNotes],
      ),
    );

    const storyRow = el('div', 'lc-preset-row');
    for (const pack of STORY_PACKS) {
      const btn = button(`${pack.glyph} ${pack.name}`, 'lc-preset-btn', () => this.applyStoryPack(pack.id));
      btn.title = pack.description;
      storyRow.append(btn);
    }
    const storyDesc = el('div', 'lc-subcard');
    storyDesc.append(el('div', 'lc-subcard-title', '剧情预设说明'));
    for (const pack of STORY_PACKS) storyDesc.append(el('p', 'lc-mode-desc', `${pack.glyph} ${pack.name}：${pack.description}`));
    wrap.append(
      this.card(
        '剧情预设库',
        '一键套用整套故事：开场独白、结局文案、全部首领登场台词，并按波次轮换写入旁白台词。',
        [storyRow, storyDesc],
      ),
    );

    const altarBox = el('div', 'lc-grid');
    for (const event of ALTAR_EVENTS) {
      const box = el('div', 'lc-subcard');
      box.append(
        el('div', 'lc-subcard-title', `${event.glyph} ${event.name}`),
        el('p', 'lc-mode-desc', event.desc),
        el('p', 'lc-mode-tip', event.flavor),
      );
      altarBox.append(box);
    }
    const gateBox = el('div', 'lc-grid');
    for (const gate of GATE_POOL) {
      const box = el('div', 'lc-subcard');
      box.append(
        el('div', 'lc-subcard-title', `${gate.glyph} ${gate.name}`),
        el('p', 'lc-mode-desc', gate.desc),
        el('p', 'lc-mode-tip', gate.flavor),
      );
      gateBox.append(box);
    }
    wrap.append(this.card('余烬祭坛事件（8 项）', '开启「余烬祭坛」后每 N 波清场三选其一，效果立即生效且不可撤回。', altarBox));
    wrap.append(this.card('命运之门（7 项）', '「命运之门」玩法清波后按「每波门数」随机抽取；关闭「血誓之门」开关后不再出现诅咒之门。', gateBox));

    const setBox = el('div', 'lc-grid');
    for (const set of ITEM_SETS) {
      const box = el('div', 'lc-subcard');
      box.append(el('div', 'lc-subcard-title', `${set.glyph} ${set.name} · 2 / 3 / 5 件三档效果`));
      for (const tier of set.tiers) box.append(el('p', 'lc-mode-desc', `${tier.pieces} 件 · ${tier.name}：${tier.desc}`));
      setBox.append(box);
    }
    const affixBox = el('div', 'lc-grid');
    for (const affix of LEGENDARY_AFFIXES) {
      const box = el('div', 'lc-subcard');
      box.append(el('div', 'lc-subcard-title', `${affix.glyph} ${affix.name}（传奇词缀）`), el('p', 'lc-mode-desc', affix.desc));
      affixBox.append(box);
    }
    const eliteBox = el('div', 'lc-grid');
    for (const affix of ELITE_AFFIXES) {
      const box = el('div', 'lc-subcard');
      box.append(el('div', 'lc-subcard-title', `${affix.glyph} ${affix.name}（精英词缀）`), el('p', 'lc-mode-desc', affix.desc));
      eliteBox.append(box);
    }
    const dailyBox = el('div', 'lc-grid');
    for (const mod of DAILY_MODIFIERS) {
      const box = el('div', 'lc-subcard');
      box.append(el('div', 'lc-subcard-title', `${mod.glyph} ${mod.name}（每日词缀）`), el('p', 'lc-mode-desc', mod.desc));
      dailyBox.append(box);
    }
    wrap.append(this.card('装备套装（三套 · 每套三档）', '史诗以上装备在开启「传奇词缀与套装」时有概率附带；同时装备 2 / 3 / 5 件同套装装备逐档激活。', setBox));
    wrap.append(this.card('传奇词缀（8 条）', '史诗装备 50% 概率附词缀、55% 概率附套装；传说装备必定同时附带词缀与套装。', affixBox));
    wrap.append(this.card('精英词缀（5 种）', '精英怪物随机携带，可用「精英词缀」开关整体关闭。', eliteBox));
    wrap.append(this.card('每日挑战词缀（6 条）', '每日挑战每天按日期固定抽取两条词缀，标题页与结算页会展示当日词缀；这 6 条同时也是「挑战」玩法可选的挑战词缀池（最多同时启用 4 条），每日挑战中两类词缀叠加生效。', dailyBox));
    return wrap;
  }

  // 套用整套剧情预设：写入开场与结局文案、首领登场台词，并按波次轮换写入旁白。
  private applyStoryPack(packId: string): void {
    const pack = STORY_PACKS.find((item) => item.id === packId);
    if (!pack) return;
    this.flushSave();
    this.config.meta.intro = pack.intro;
    this.config.meta.ending = pack.ending;
    for (const kind of BOSS_KINDS) {
      const line = pack.bossEntrances[kind];
      if (line) this.config.bosses[kind].entrance = line;
    }
    if (pack.waveLines.length > 0) {
      this.config.waves.forEach((wave, index) => {
        wave.narrator = pack.waveLines[index % pack.waveLines.length];
      });
    }
    this.touch();
    this.renderSection(true);
    this.toast(`已套用剧情预设「${pack.name}」`);
  }

  // 调整展开状态集合中的波次下标，用于复制或删除波次后保持折叠状态正确。
  private shiftOpenWaves(fromIndex: number, delta: number): void {
    const next = new Set<number>();
    for (const index of this.openWaves) {
      if (index >= fromIndex) next.add(Math.max(0, index + delta));
      else next.add(index);
    }
    this.openWaves = next;
  }

  // 交换两个波次的位置并同步展开状态与预览。
  private swapWaves(a: number, b: number): void {
    const waves = this.config.waves;
    if (a < 0 || b < 0 || a >= waves.length || b >= waves.length) return;
    this.captureWaveOpen();
    const temp = waves[a];
    waves[a] = waves[b];
    waves[b] = temp;
    const aOpen = this.openWaves.has(a);
    const bOpen = this.openWaves.has(b);
    if (bOpen) this.openWaves.add(a);
    else this.openWaves.delete(a);
    if (aOpen) this.openWaves.add(b);
    else this.openWaves.delete(b);
    this.touch();
    this.renderSection(true);
  }

  // 构建单个出怪组编辑行，支持类型切换、数量、出场时间、间隔、精英与排序删除。
  private buildWaveEntry(
    wave: WaveDef,
    entry: WaveEntry,
    entryIndex: number,
    waveIndex: number,
    typeOptions: Array<{ value: string; label: string }>,
  ): HTMLElement {
    const isBoss = entry.type.startsWith('boss-');
    const row = el('div', `lc-entry${isBoss ? ' lc-entry-boss' : ''}`);
    const fields = el('div', 'lc-entry-fields');

    const typeSelect = selectField({
      label: '出怪类型',
      value: entry.type,
      options: typeOptions,
      onChange: (value) => {
        entry.type = value as SpawnType;
        if (entry.type.startsWith('boss-')) {
          entry.count = 1;
          entry.spacing = 0;
          entry.elite = false;
        } else {
          if (entry.count < 1) entry.count = 1;
          if (entry.spacing < 0.05) entry.spacing = 0.5;
        }
        this.captureWaveOpen();
        this.touch();
        this.renderSection(true);
      },
    });
    fields.append(typeSelect);

    if (isBoss) {
      fields.append(
        numberField({
          label: '出场时间',
          value: entry.at,
          min: 0,
          max: 180,
          step: 0.1,
          unit: 's',
          onChange: (v) => {
            entry.at = v;
            this.touch();
          },
        }),
        el('div', 'lc-entry-note', '首领条目固定只生成 1 只，忽略数量、间隔与精英标记。'),
      );
    } else {
      fields.append(
        numberField({
          label: '数量',
          value: entry.count,
          min: 1,
          max: 60,
          step: 1,
          onChange: (v) => {
            entry.count = Math.round(v);
            this.touch();
          },
        }),
        numberField({
          label: '出场时间',
          value: entry.at,
          min: 0,
          max: 180,
          step: 0.1,
          unit: 's',
          onChange: (v) => {
            entry.at = v;
            this.touch();
          },
        }),
        numberField({
          label: '出怪间隔',
          value: entry.spacing,
          min: 0.05,
          max: 10,
          step: 0.05,
          unit: 's',
          onChange: (v) => {
            entry.spacing = v;
            this.touch();
          },
        }),
        checkboxField({
          label: '精英',
          checked: entry.elite,
          onChange: (checked) => {
            entry.elite = checked;
            this.touch();
          },
        }),
      );
    }

    const controls = el('div', 'lc-entry-controls');
    controls.append(
      button('上移', 'lc-icon-btn', () => {
        if (entryIndex <= 0) return;
        this.captureWaveOpen();
        const list = wave.entries;
        const temp = list[entryIndex - 1];
        list[entryIndex - 1] = list[entryIndex];
        list[entryIndex] = temp;
        this.touch();
        this.renderSection(true);
      }),
      button('下移', 'lc-icon-btn', () => {
        const list = wave.entries;
        if (entryIndex >= list.length - 1) return;
        this.captureWaveOpen();
        const temp = list[entryIndex + 1];
        list[entryIndex + 1] = list[entryIndex];
        list[entryIndex] = temp;
        this.touch();
        this.renderSection(true);
      }),
      button('删除', 'lc-icon-btn lc-icon-btn-danger', () => {
        if (wave.entries.length <= 1) {
          this.toast('每个波次至少保留一个出怪组');
          return;
        }
        this.captureWaveOpen();
        wave.entries.splice(entryIndex, 1);
        this.touch();
        this.renderSection(true);
      }),
    );
    row.dataset.wave = String(waveIndex);
    append(row, fields, controls);
    return row;
  }

  // 更新指定恩赐的效果数值，并保持效果对象的结构完整。
  private setBoonValue(boon: BoonDef, value: number): void {
    const effect = boon.effect;
    boon.effect =
      effect.kind === 'stat'
        ? { kind: 'stat', key: effect.key, mode: effect.mode, value }
        : { kind: 'special', key: effect.key, value };
    this.touch();
  }

  // 构建「恩赐构筑」分区，支持新增、排序、更换效果与同步说明。
  private buildBoonsSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    const boons = this.config.boons;
    const overview = el('div', 'lc-wave-overview');
    const summary = el('div', 'lc-wave-summary-text', `当前恩赐池共 ${boons.length} 项 · 升级时随机抽取 3 项不重复的恩赐`);
    const addBtn = button('新增恩赐', 'lc-btn lc-btn-primary lc-btn-mini', () => {
      if (boons.length >= 40) {
        this.toast('恩赐数量已达上限 40');
        return;
      }
      const id = `boon-${Date.now().toString(36)}`;
      const effect: BoonEffect = { kind: 'stat', key: 'attack', mode: 'multiply', value: 0.12 };
      boons.push({
        id,
        name: '新恩赐',
        glyph: '赐',
        color: 0xffb347,
        desc: defaultEffectText(effect),
        flavor: '在裂隙深处拾得的一缕力量。',
        maxStacks: 5,
        effect,
      });
      this.touch();
      this.renderSection(true);
      this.main.scrollTo({ top: this.main.scrollHeight, behavior: 'smooth' });
      this.toast(`已新增恩赐，共 ${boons.length} 项`);
    });
    overview.append(summary, addBtn);
    wrap.append(overview);

    boons.forEach((boon, index) => {
      const preset = BOON_EFFECT_PRESETS.find((item) => item.id === effectPresetId(boon.effect)) ?? BOON_EFFECT_PRESETS[0];
      const presetOptions = BOON_EFFECT_PRESETS.map((item) => ({ value: item.id, label: item.label }));
      const bigStat = boon.effect.kind === 'stat' && (boon.effect.key === 'maxHp' || boon.effect.key === 'attack' || boon.effect.key === 'defense');
      const valueField =
        preset.unit === 'percent'
          ? percentField({
              label: '效果数值',
              value: boon.effect.value,
              min: 0,
              max: boon.effect.kind === 'stat' && boon.effect.mode === 'multiply' ? 500 : 100,
              step: 0.1,
              hint: preset.describe(boon.effect.value),
              onChange: (value) => this.setBoonValue(boon, value),
            })
          : numberField({
              label: '效果数值',
              value: boon.effect.value,
              min: 0.0001,
              max: bigStat ? 100000 : 5,
              step: 0.1,
              hint: preset.describe(boon.effect.value),
              onChange: (value) => this.setBoonValue(boon, value),
            });

      const actions: HTMLElement[] = [
        button('上移', 'lc-icon-btn', () => {
          if (index <= 0) return;
          const temp = boons[index - 1];
          boons[index - 1] = boons[index];
          boons[index] = temp;
          this.touch();
          this.renderSection(true);
        }),
        button('下移', 'lc-icon-btn', () => {
          if (index >= boons.length - 1) return;
          const temp = boons[index + 1];
          boons[index + 1] = boons[index];
          boons[index] = temp;
          this.touch();
          this.renderSection(true);
        }),
        button('同步说明', 'lc-icon-btn', () => {
          boon.desc = defaultEffectText(boon.effect);
          this.touch();
          this.renderSection(true);
          this.toast('已按当前效果生成说明');
        }),
        button('删除', 'lc-icon-btn lc-icon-btn-danger', () => {
          if (boons.length <= 1) {
            this.toast('至少保留一项恩赐');
            return;
          }
          boons.splice(index, 1);
          this.touch();
          this.renderSection(true);
          this.toast(`已删除恩赐「${boon.name}」`);
        }),
      ];

      const card = this.card(
        `恩赐 ${index + 1} · ${boon.name || '未命名'}`,
        `编号：${boon.id} · 当前效果：${defaultEffectText(boon.effect)}`,
        this.grid(
          textField({ label: '名称', value: boon.name, maxLength: 16, onInput: (v) => { boon.name = v; this.touch(); } }),
          textField({ label: '字形', value: boon.glyph, maxLength: 2, hint: '升级卡片上的单字徽记', onInput: (v) => { boon.glyph = v; this.touch(); } }),
          colorField({ label: '主题色', value: boon.color, onChange: (v) => { boon.color = v; this.touch(); } }),
          numberField({ label: '最大叠加', value: boon.maxStacks, min: 1, max: 20, step: 1, unit: '层', onChange: (v) => { boon.maxStacks = Math.round(v); this.touch(); } }),
          selectField({
            label: '恩赐效果',
            value: preset.id,
            options: presetOptions,
            wide: true,
            onChange: (value) => {
              const next = BOON_EFFECT_PRESETS.find((item) => item.id === value) ?? BOON_EFFECT_PRESETS[0];
              const oldDesc = boon.desc;
              const oldDefault = defaultEffectText(boon.effect);
              const effect = next.make(next.defaultValue);
              boon.effect = effect;
              if (!oldDesc || oldDesc === oldDefault) boon.desc = defaultEffectText(effect);
              this.touch();
              this.renderSection(true);
            },
          }),
          valueField,
          textField({
            label: '效果说明',
            value: boon.desc,
            maxLength: 160,
            wide: true,
            hint: '显示在升级三选一卡片上，可点击卡片右上角「同步说明」按效果重写',
            onInput: (v) => {
              boon.desc = v;
              this.touch();
            },
          }),
          textField({
            label: '风味文案',
            value: boon.flavor,
            maxLength: 120,
            wide: true,
            onInput: (v) => {
              boon.flavor = v;
              this.touch();
            },
          }),
        ),
        actions,
      );
      wrap.append(card);
    });
    return wrap;
  }

  // 构建「掉落与装备」分区，包含经济参数、五档稀有度与六个装备部位。
  private buildLootSection(): HTMLElement {
    const loot = this.config.loot;
    const wrap = el('div', 'lc-cards');

    const economyCard = this.card(
      '掉落与经济',
      '概率类数值以百分比填写；幸运值会提升掉落装备的稀有度判定。',
      this.grid(
        numberField({ label: '背包容量', value: loot.bagCap, min: 6, max: 120, step: 1, unit: '格', hint: '满背包自动分解最弱装备', onChange: (v) => { loot.bagCap = Math.round(v); this.touch(); } }),
        numberField({ label: '金币总倍率', value: loot.goldMultiplier, min: 0.1, max: 20, step: 0.05, unit: '×', onChange: (v) => { loot.goldMultiplier = v; this.touch(); } }),
        numberField({ label: '单只基础金币下限', value: loot.baseGoldMin, min: 0, max: 1000, step: 1, onChange: (v) => { loot.baseGoldMin = v; this.touch(); } }),
        numberField({ label: '单只基础金币上限', value: loot.baseGoldMax, min: 0, max: 1000, step: 1, onChange: (v) => { loot.baseGoldMax = v; this.touch(); } }),
        percentField({ label: '金币每波加成', value: loot.goldPerWave, min: 0, max: 500, step: 1, hint: '第 N 波金币倍率 = 1 + (N - 1) × 加成', onChange: (v) => { loot.goldPerWave = v; this.touch(); } }),
        numberField({ label: '精英金币倍率', value: loot.eliteGoldMult, min: 0.5, max: 100, step: 0.1, unit: '×', onChange: (v) => { loot.eliteGoldMult = v; this.touch(); } }),
        numberField({ label: '重甲怪金币倍率', value: loot.bruteGoldMult, min: 0.5, max: 50, step: 0.05, unit: '×', onChange: (v) => { loot.bruteGoldMult = v; this.touch(); } }),
        percentField({ label: '普通怪掉落装备', value: loot.itemDropChance, min: 0, max: 100, step: 1, onChange: (v) => { loot.itemDropChance = v; this.touch(); } }),
        percentField({ label: '重甲怪掉落装备', value: loot.bruteItemChance, min: 0, max: 100, step: 1, onChange: (v) => { loot.bruteItemChance = v; this.touch(); } }),
        percentField({ label: '精英必掉率', value: loot.eliteItemChance, min: 0, max: 100, step: 1, onChange: (v) => { loot.eliteItemChance = v; this.touch(); } }),
        percentField({ label: '生命余烬掉率', value: loot.healthDropChance, min: 0, max: 100, step: 1, onChange: (v) => { loot.healthDropChance = v; this.touch(); } }),
        percentField({ label: '精英额外余烬掉率', value: loot.eliteHealthBonus, min: 0, max: 100, step: 1, onChange: (v) => { loot.eliteHealthBonus = v; this.touch(); } }),
        percentField({ label: '重甲怪额外余烬掉率', value: loot.bruteHealthBonus, min: 0, max: 100, step: 1, onChange: (v) => { loot.bruteHealthBonus = v; this.touch(); } }),
        percentField({ label: '余烬回复生命', value: loot.healthHealPct, min: 0, max: 100, step: 1, onChange: (v) => { loot.healthHealPct = v; this.touch(); } }),
        numberField({ label: '精英幸运值', value: loot.eliteLuck, min: 0, max: 500, step: 1, onChange: (v) => { loot.eliteLuck = v; this.touch(); } }),
        numberField({ label: '首领幸运值', value: loot.bossLuck, min: 0, max: 500, step: 1, onChange: (v) => { loot.bossLuck = v; this.touch(); } }),
        numberField({ label: '首领掉落装备数', value: loot.bossItemCount, min: 1, max: 12, step: 1, unit: '件', onChange: (v) => { loot.bossItemCount = Math.round(v); this.touch(); } }),
      ),
    );
    wrap.append(economyCard);

    const rarityParts: HTMLElement[] = [];
    loot.rarities.forEach((rarity, index) => {
      rarityParts.push(
        this.subcard(
          `稀有度 ${index} · ${rarity.name || '未命名'}`,
          textField({ label: '名称', value: rarity.name, maxLength: 8, onInput: (v) => { rarity.name = v; this.touch(); } }),
          textField({ label: '名称前缀', value: rarity.prefix, maxLength: 8, hint: '生成装备名时拼接在前', onInput: (v) => { rarity.prefix = v; this.touch(); } }),
          numberField({ label: '属性倍率', value: rarity.mult, min: 0.1, max: 20, step: 0.05, unit: '×', onChange: (v) => { rarity.mult = v; this.touch(); } }),
          colorField({ label: '主色', value: rarity.color, onChange: (v) => { rarity.color = v; this.touch(); } }),
          colorField({ label: '光晕色', value: rarity.glow, onChange: (v) => { rarity.glow = v; this.touch(); } }),
        ),
      );
    });
    const rarityGrid = el('div', 'lc-subgrid');
    rarityGrid.append(...rarityParts);
    wrap.append(this.card('稀有度档位', '从低到高共五档，决定装备属性倍率、名称前缀与光效颜色。', rarityGrid));

    const slotParts: HTMLElement[] = [];
    for (const slot of SLOT_ORDER) {
      const def = loot.slots[slot];
      slotParts.push(
        this.subcard(
          `部位 · ${def.label}`,
          textField({ label: '显示名称', value: def.label, maxLength: 8, onInput: (v) => { def.label = v; this.touch(); } }),
          textField({ label: '部位字形', value: def.glyph, maxLength: 2, onInput: (v) => { def.glyph = v; this.touch(); } }),
          colorField({ label: '部位主色', value: def.color, onChange: (v) => { def.color = v; this.touch(); } }),
          textAreaField({
            label: '装备名称池',
            value: def.names.join('\n'),
            rows: 4,
            wide: true,
            hint: '每行一个名称，生成该部位装备时随机抽取',
            onInput: (v) => {
              def.names = v
                .split('\n')
                .map((line) => line.trim())
                .filter((line) => line.length > 0)
                .slice(0, 30);
              this.touch();
            },
          }),
        ),
      );
    }
    const slotGrid = el('div', 'lc-subgrid lc-subgrid-three');
    slotGrid.append(...slotParts);
    wrap.append(this.card('装备部位', '六个可装备部位：每个部位拥有独立主属性、字形与名称池。', slotGrid));

    return wrap;
  }

  // 生成当前草稿归一化后的 JSON 文本。
  private exportText(): string {
    return stringifyGameConfig(normalizeGameConfig(this.config));
  }

  // 尝试从同源预览画布截取当前画面作为导出封面，缩小到 1280×720 内并以 JPEG 压缩，失败时返回 null。
  private capturePreviewCover(): string | null {
    try {
      if (!this.frame.src || this.frame.src === 'about:blank') return null;
      const doc = this.frame.contentDocument;
      const canvas = doc?.querySelector('canvas');
      if (!canvas || canvas.width < 2 || canvas.height < 2) return null;
      const scale = Math.min(1, 1280 / canvas.width, 720 / canvas.height);
      const targetW = Math.max(1, Math.round(canvas.width * scale));
      const targetH = Math.max(1, Math.round(canvas.height * scale));
      const offscreen = document.createElement('canvas');
      offscreen.width = targetW;
      offscreen.height = targetH;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(canvas, 0, 0, targetW, targetH);
      const url = offscreen.toDataURL('image/jpeg', 0.7);
      return url.startsWith('data:image/jpeg') && url.length > 4096 ? url : null;
    } catch {
      return null;
    }
  }

  // 打包独立运行 HTML 并触发保存：轻量模式 gzip 引擎减压加载，完整模式直接内联。
  private async exportHtmlFile(mode: 'full' | 'lite' = 'full'): Promise<void> {
    this.flushSave();
    if (this.blockOnErrors('导出')) return;
    this.setStatus(mode === 'lite' ? '正在压缩并打包轻量 HTML…' : '正在打包完整 HTML…', 'editing');
    try {
      const cover = this.capturePreviewCover();
      const result = await exportGameHtml(this.config, { coverDataUrl: cover, mode });
      if (result.canceled) {
        this.setStatus(`已取消导出 · ${clockText()}`, 'saved');
        this.toast('已取消导出 HTML');
        return;
      }
      const gzip = result.gzipBytes ? ` · gzip ${formatFileSize(result.gzipBytes)}` : '';
      const target = result.path ? ` · 已保存到 ${result.path}` : '';
      const label = result.mode === 'lite' ? '轻量 HTML' : '完整 HTML';
      this.setStatus(`${label} 已导出 · ${formatFileSize(result.bytes)} · ${clockText()}`, 'saved');
      this.toast(
        `已导出 ${result.fileName}（${formatFileSize(result.bytes)}${gzip}）· 已附带${cover ? '封面截图' : '程序化封面'}与操作说明${target}`,
        4200,
      );
    } catch (error) {
      console.error(error);
      const detail = error instanceof Error && error.message ? error.message : '';
      this.setStatus('导出 HTML 失败 · 请重试', 'error');
      this.toast(detail ? `导出 HTML 失败：${detail}` : '导出 HTML 失败，请重试或查看控制台', 3600);
    }
  }

  // 下载当前配置生成的主题 SVG 封面。
  private downloadCover(): void {
    this.flushSave();
    const svg = buildCoverSvg(this.config);
    const safeId = isValidGameId(this.config.meta.id) ? this.config.meta.id : 'game';
    const saved = saveTextFile(`${safeId}-cover.svg`, svg, 'image/svg+xml');
    if (!saved.ok) {
      if (!saved.canceled) this.toast('封面保存失败，请重试');
      return;
    }
    this.toast(saved.path ? `封面已保存：${saved.path}` : '已下载 SVG 封面', 3200);
  }

  // 下载当前草稿 JSON 文件。
  private downloadDraft(): void {
    const text = this.exportText();
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeId = isValidGameId(this.config.meta.id) ? this.config.meta.id : 'game';
    link.href = url;
    link.download = `${safeId}.game.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    this.toast('已导出配置文件');
  }

  // 复制当前草稿 JSON 到剪贴板。
  private async copyDraft(): Promise<void> {
    const text = this.exportText();
    try {
      await navigator.clipboard.writeText(text);
      this.toast('已复制 JSON 到剪贴板');
    } catch {
      if (this.exportArea) {
        this.exportArea.focus();
        this.exportArea.select();
        const ok = document.execCommand('copy');
        this.toast(ok ? '已复制 JSON 到剪贴板' : '复制失败，请手动全选复制');
      }
    }
  }

  // 校验并导入 JSON 文本为草稿配置；替换前先落盘当前草稿，让上一版本进入历史。
  private importFromText(text: string): void {
    this.flushSave();
    const setMessage = (message: string, ok: boolean): void => {
      if (!this.importMsg) return;
      this.importMsg.textContent = message;
      this.importMsg.classList.toggle('lc-import-msg-ok', ok);
      this.importMsg.classList.toggle('lc-import-msg-error', !ok);
    };
    if (!text.trim()) {
      setMessage('请先粘贴 JSON 或选择配置文件。', false);
      return;
    }
    const result = parseGameConfig(text);
    if (!result.ok) {
      setMessage(`导入失败：${result.error}`, false);
      this.setStatus('导入失败 · 请检查 JSON 内容', 'error');
      return;
    }
    this.replaceConfig(result.config);
    this.openWaves = new Set<number>([0]);
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    this.refreshValidation();
    if (this.exportArea) this.exportArea.value = this.exportText();
    setMessage(
      `导入成功：${this.config.meta.title}（${this.config.meta.id}） · ${this.config.waves.length} 波 · ${this.config.boons.length} 项恩赐`,
      true,
    );
    this.setStatus(`草稿已更新 · ${clockText()}`, 'saved');
    this.toast('导入成功，草稿与预览已更新');
    this.refreshPreview();
  }

  // 构建草稿历史版本列表，展示快照时间、标题与规模，并提供恢复按钮。
  private buildHistoryView(): HTMLElement {
    const entries = this.projectId ? loadProjectHistory(this.projectId) : loadDraftHistory();
    const wrap = el('div', 'lc-history');
    wrap.append(
      el(
        'p',
        'lc-history-hint',
        entries.length > 0
          ? `已保留 ${entries.length} 个历史版本；可固定重要版本（固定项不会被自动清理）并添加备注，恢复前会把当前草稿继续记入历史。`
          : '每次修改并保存草稿前，会自动把上一版本收进历史；继续编辑后即可在此恢复。',
      ),
    );
    if (entries.length === 0) return wrap;
    const list = el('div', 'lc-history-list');
    entries.forEach((entry) => {
      const config = entry.config;
      const row = el('div', `lc-history-item${entry.pinned ? ' lc-history-item-pinned' : ''}`);
      const info = el('div', 'lc-history-info');
      const title = `${config.meta.title || '未命名作品'} · ${modeLabel(config.rules.mode)} · ${getCombatStyle(config.rules.combatStyle).name}`;
      const titleRow = el('div', 'lc-history-title-row');
      titleRow.append(el('div', 'lc-history-title', title));
      if (entry.pinned) titleRow.append(el('span', 'lc-history-pin-badge', '已固定'));
      info.append(
        titleRow,
        el('div', 'lc-history-meta', `${this.formatHistoryTime(entry.at)} · ${config.waves.length} 波 · ${config.boons.length} 项恩赐`),
      );
      if (entry.note) info.append(el('div', 'lc-history-note', `备注：${entry.note}`));
      const tools = el('div', 'lc-history-tools');
      tools.append(
        button(entry.pinned ? '取消固定' : '固定保留', 'lc-btn lc-btn-ghost lc-btn-mini', () =>
          this.updateHistoryEntry(entry, { pinned: !entry.pinned }),
        ),
        button('备注', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
          void (async () => {
            const note = await promptText({
              title: '历史版本备注',
              message: '为这个历史版本添加简短备注，留空可清除已有备注。',
              initial: entry.note ?? '',
              placeholder: '例如：难度调整前快照',
              maxLength: 80,
              confirmLabel: '保存备注',
              allowEmpty: true,
            });
            if (note === null) return;
            this.updateHistoryEntry(entry, { note: note.slice(0, 80) });
          })();
        }),
        button('恢复此版本', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.restoreHistory(entry)),
      );
      row.append(info, tools);
      list.append(row);
    });
    wrap.append(list);
    return wrap;
  }

  // 更新历史版本的备注或固定状态并刷新列表：固定版本不参与自动淘汰。
  private updateHistoryEntry(entry: ConfigHistoryEntry, patch: { note?: string; pinned?: boolean }): void {
    if (this.projectId) updateProjectHistoryEntry(this.projectId, entry.at, patch);
    else updateDraftHistoryEntry(entry.at, patch);
    this.renderSection(true);
    if (patch.pinned !== undefined) this.toast(patch.pinned ? '已固定该版本，不会被自动清理' : '已取消固定');
    else this.toast(patch.note ? '已保存版本备注' : '已清除版本备注');
  }

  // 将选中的历史快照恢复为当前草稿，先落盘当前草稿使其进入历史。
  private restoreHistory(entry: ConfigHistoryEntry): void {
    this.flushSave();
    const title = entry.config.meta.title || '未命名作品';
    if (!window.confirm(`恢复到「${title}」的历史版本？当前草稿会先记入历史，之后仍可找回。`)) return;
    this.replaceConfig(normalizeGameConfig(entry.config, this.projectId ?? undefined));
    this.openWaves = new Set<number>([0]);
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    this.setStatus(`已恢复历史版本 · ${clockText()}`, 'saved');
    this.renderSection(true);
    this.refreshPreview();
    this.toast('已恢复历史版本，当前草稿已记入历史');
  }

  // 构建「导入与导出」分区。
  private buildTransferSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    const projectId = this.projectId;
    const isProject = projectId !== null;
    const projectMeta = projectId ? loadProjectIndex().find((item) => item.id === projectId) : undefined;
    const active = isProject ? null : loadActiveConfig();
    const customActive = isProject ? false : hasActiveConfig();

    const exportArea = document.createElement('textarea');
    exportArea.className = 'lc-input lc-textarea lc-json-area';
    exportArea.id = 'lc-export-json';
    exportArea.rows = 10;
    exportArea.readOnly = true;
    exportArea.spellcheck = false;
    exportArea.value = this.exportText();
    this.exportArea = exportArea;
    const exportField = el('div', 'lc-field lc-field-wide');
    const exportLabel = el('label', 'lc-field-label', '配置 JSON（只读）');
    exportLabel.htmlFor = exportArea.id;
    exportField.append(exportLabel, exportArea);
    const exportCard = this.card(
      '导出草稿',
      '导出的 JSON 包含全部玩法配置，可用于备份、分享或在其他设备导入。',
      exportField,
      [
        button('复制 JSON', 'lc-btn lc-btn-ghost lc-btn-mini', () => void this.copyDraft()),
        button('下载 .json', 'lc-btn lc-btn-primary lc-btn-mini', () => this.downloadDraft()),
      ],
      'lc-card-transfer',
    );

    const importArea = document.createElement('textarea');
    importArea.className = 'lc-input lc-textarea lc-json-area';
    importArea.id = 'lc-import-json';
    importArea.rows = 6;
    importArea.placeholder = '在此粘贴游戏配置 JSON…';
    importArea.spellcheck = false;
    this.importArea = importArea;
    this.importMsg = el('div', 'lc-import-msg');
    const importField = el('div', 'lc-field lc-field-wide');
    const importLabel = el('label', 'lc-field-label', '配置 JSON 文本或文件');
    importLabel.htmlFor = importArea.id;
    importField.append(importLabel, importArea, this.importMsg);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.className = 'lc-file-input';
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      file
        .text()
        .then((text) => {
          if (this.importArea) this.importArea.value = text;
          this.importFromText(text);
          fileInput.value = '';
        })
        .catch(() => {
          if (this.importMsg) {
            this.importMsg.textContent = '读取文件失败，请重试。';
            this.importMsg.classList.add('lc-import-msg-error');
          }
        });
    });
    const pickBtn = button('选择文件', 'lc-btn lc-btn-ghost lc-btn-mini', () => fileInput.click());
    pickBtn.append(fileInput);
    const importCard = this.card(
      '导入 JSON',
      '粘贴配置文本或选择 .json 文件；校验通过后会覆盖当前草稿并刷新预览。',
      importField,
      [
        pickBtn,
        button('导入到草稿', 'lc-btn lc-btn-primary lc-btn-mini', () => {
          this.importFromText(this.importArea?.value ?? '');
        }),
      ],
      'lc-card-transfer',
    );

    const htmlInfo = el('div', 'lc-html-info');
    const htmlChips = el('div', 'lc-html-chips');
    const rules = this.config.rules;
    const modeChip = modeLabel(rules.mode);
    const modeDetail =
      rules.mode === 'defense'
        ? `核心 ${rules.coreHp} · 防御塔 ${rules.towerCount} 座`
        : rules.mode === 'survival'
          ? `生存 ${rules.survivalSeconds} 秒`
          : rules.mode === 'bounty'
            ? `${rules.bountyContracts} 份契约`
            : rules.mode === 'challenge'
              ? `限时 ${rules.challengeSeconds} 秒 · 词缀 ${rules.challengeModifierIds.length} 条`
              : rules.mode === 'endless'
                ? (() => {
                  // 压缩摘要：有逐轮追加时标注从第 2 轮生效，轮换首领单独注明，零值时只保留循环说明。
                  const growthParts: string[] = [];
                  if (rules.endlessExtraPerCycle > 0) growthParts.push(`每组 +${rules.endlessExtraPerCycle} 敌`);
                  if (rules.endlessElitePerCycle > 0) growthParts.push(`每波 +${rules.endlessElitePerCycle} 精英`);
                  const growth = growthParts.length > 0 ? `第 2 轮起${growthParts.join(' / ')}` : '永不终结';
                  return `每轮 ${this.config.waves.length} 波 · ${growth}${rules.endlessBossEnabled ? ' · 轮换首领' : ''}`;
                })()
                : `${this.config.waves.length} 波`;
    const chips = [
      `玩法：${modeChip}`,
      `流派：${getCombatStyle(rules.combatStyle).name}`,
      modeDetail,
      `内嵌 ${this.config.boons.length} 项恩赐`,
      '自动封面与操作说明',
      '离线单文件',
    ];
    for (const text of chips) htmlChips.append(el('span', 'lc-html-chip', text));
    htmlInfo.append(
      htmlChips,
      el(
        'p',
        'lc-html-note',
        '导出的 HTML 不引用外部脚本、样式或网络资源，双击即可在浏览器离线运行；页面会隐藏后台配置与工坊入口，并自动附带标题、玩法说明、键鼠/触控/手柄操作指南与封面图（优先截取预览画面并作为启动页背景，截取失败时生成主题 SVG 封面）。「轻量导出」将引擎 gzip 压缩后内嵌并在启动时解压，体积更小，适合分享；「完整导出」直接内联引擎源码，兼容性最好。导出完成后会提示文件体积与 gzip 体积。',
      ),
    );
    wrap.append(
      this.card(
        '导出可运行 HTML',
        '将当前草稿与完整游戏引擎一起打包为单个 HTML 文件，可直接发送给他人或保存为离线作品。',
        htmlInfo,
        [
          button('轻量导出 HTML', 'lc-btn lc-btn-primary lc-btn-mini', () => void this.exportHtmlFile('lite')),
          button('完整导出 HTML', 'lc-btn lc-btn-ghost lc-btn-mini', () => void this.exportHtmlFile('full')),
          button('下载封面 SVG', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.downloadCover()),
        ],
        'lc-card-html',
      ),
    );

    const pair = el('div', 'lc-transfer-grid');
    append(pair, exportCard, importCard);
    wrap.append(pair);
    wrap.append(
      this.card(
        '历史版本',
        '草稿保存前自动保留上一版本（普通版本最多 10 条，已固定版本始终保留），适合在尝试预设、随机生成或大改配置后回退。',
        this.buildHistoryView(),
      ),
    );

    const actionRow = el('div', 'lc-transfer-actions');
    if (isProject) {
      const publishedAt = projectMeta?.publishedAt ?? null;
      const published = publishedAt !== null;
      const stale = publishedAt !== null && projectMeta !== undefined && projectMeta.updatedAt > publishedAt;
      append(
        actionRow,
        button('发布作品', 'lc-btn lc-btn-primary', () => this.applyDraft()),
        button('试玩草稿', 'lc-btn lc-btn-ghost', () => this.playDraft()),
      );
      if (published) {
        actionRow.append(
          button('游玩正式版', 'lc-btn lc-btn-ghost', () => {
            window.open(this.buildGameUrl(), '_blank');
          }),
        );
      }
      actionRow.append(button('恢复模板默认配置', 'lc-btn lc-btn-danger', () => this.resetToBase()));
      const publishCaption = published
        ? stale
          ? '作品已发布，但当前草稿有新的改动；点击「发布作品」后正式版才会更新。'
          : '作品已发布，可在游戏工坊点击「开始游玩」进入正式版。'
        : '当前作品尚未发布。点击「发布作品」后，即可在游戏工坊开始游玩或分享链接。';
      wrap.append(this.card('发布作品', publishCaption, actionRow));
    } else {
      append(
        actionRow,
        button('应用到游戏', 'lc-btn lc-btn-primary', () => this.applyDraft()),
        button('试玩草稿', 'lc-btn lc-btn-ghost', () => this.playDraft()),
        button('恢复基板模板', 'lc-btn lc-btn-danger', () => this.resetToBase()),
      );
      wrap.append(
        this.card(
          '应用到正式游戏',
          customActive && active
            ? `当前正式游戏使用自定义配置：${active.meta.title}（${active.meta.id}） · ${active.waves.length} 波。`
            : '当前正式游戏仍使用默认基板模板，应用草稿后将立即替换。',
          actionRow,
        ),
      );
    }

    const list = el('ol', 'lc-guide');
    const steps = isProject
      ? [
          '在左侧各分区调整世界观、数值、怪物、首领、波次、恩赐与掉落；右侧预览会同步刷新。',
          '所有修改自动保存为作品草稿，可随时点击「试玩草稿」在新标签页完整游玩。',
          '确认满意后点击「发布作品」，正式版即更新，可在游戏工坊点击「开始游玩」进入，并以作品标识隔离战绩。',
          '通过「导出草稿」保存 JSON 备份，或直接「导出可运行 HTML」把成品打包为单文件，离线游玩或发送给他人。',
        ]
      : [
          '在左侧各分区调整世界观、数值、怪物、首领、波次、恩赐与掉落；右侧预览会同步刷新。',
          '所有修改自动保存为草稿，可随时点击「试玩草稿」在新标签页完整游玩。',
          '确认满意后点击「应用到游戏」，正式游戏即切换为当前配置，并以作品标识隔离战绩。',
          '通过「导出草稿」保存 JSON 备份，或直接「导出可运行 HTML」把成品打包为单文件，离线游玩或发送给他人。',
        ];
    for (const step of steps) list.append(el('li', 'lc-guide-item', step));
    wrap.append(this.card('使用流程', isProject ? '从草稿到可玩小游戏只需四步。' : '从基板到完整作品只需四步。', list));
    return wrap;
  }
}

export interface EditorMountOptions {
  projectId?: string;
}

// 挂载后台配置到指定宿主元素：传入作品标识时编辑对应小游戏，否则编辑示例游戏本体。
export function mountEditor(host: HTMLElement, options: EditorMountOptions = {}): void {
  new EditorStudio(host, options);
}
