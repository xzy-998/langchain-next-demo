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
} from '../game/types.ts';
import { SLOT_ORDER } from '../game/config.ts';
import { GAMEPLAY_MODES, getGameplayMode, modeLabel } from '../game/modes.ts';
import {
  BOON_EFFECT_PRESETS,
  BOSS_BEHAVIOR_LABELS,
  BOSS_DEFAULT_RADIUS,
  BOSS_KINDS,
  ENEMY_BEHAVIOR_LABELS,
  ENEMY_DEFAULT_RADII,
  ENEMY_TYPES,
  createDefaultGameConfig,
  defaultEffectText,
  effectPresetId,
  isValidGameId,
  normalizeGameConfig,
  parseGameConfig,
  stringifyGameConfig,
} from '../game/schema.ts';
import {
  hasActiveConfig,
  loadActiveConfig,
  loadDraftConfig,
  loadProjectDraft,
  loadProjectIndex,
  publishProject,
  saveActiveConfig,
  saveDraftConfig,
  saveProjectDraft,
} from '../game/storage.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { exportGameHtml } from '../game/html-export.ts';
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

type SectionId = 'meta' | 'rules' | 'player' | 'scaling' | 'enemies' | 'bosses' | 'waves' | 'boons' | 'loot' | 'transfer';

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
  { id: 'enemies', glyph: '兽', label: '怪物图鉴', caption: '六类怪物的名称、属性、体型与主色。' },
  { id: 'bosses', glyph: '王', label: '首领设计', caption: '四位首领的属性、配色与登场台词。' },
  { id: 'waves', glyph: '阵', label: '波次编排', caption: '自由增删波次与出怪组；不同玩法会按规则读取波次或怪物池。' },
  { id: 'boons', glyph: '赐', label: '恩赐构筑', caption: '升级三选一的恩赐池：名称、效果与文案。' },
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

// 深拷贝单个波次定义，避免复制波次时共享出怪条目引用。
function cloneWave(wave: WaveDef): WaveDef {
  return { theme: wave.theme, entries: wave.entries.map((entry) => ({ ...entry })) };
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
  private resizeObserver: ResizeObserver | null = null;

  constructor(host: HTMLElement, options: { projectId?: string } = {}) {
    this.host = host;
    this.projectId = options.projectId ?? null;
    const projectId = this.projectId;
    if (projectId) {
      const meta = loadProjectIndex().find((item) => item.id === projectId);
      this.projectTemplateId = meta?.templateId ?? 'standard';
      this.config = loadProjectDraft(projectId);
    } else {
      this.config = loadDraftConfig();
    }
    this.host.classList.add('lc-host');
    this.buildShell();
    this.bindShellEvents();
    this.selectSection('meta');
    this.updateTopMeta();
    this.refreshStats();
    this.setStatus('已载入草稿 · 可继续编辑', 'saved');
    this.refreshPreview();
  }

  // 判断当前是否处于单部小游戏的作品配置模式。
  private get isProjectMode(): boolean {
    return this.projectId !== null;
  }

  // 将草稿写入当前模式对应的存储位置：作品模式写作品草稿，本体模式写本体草稿。
  private persistDraft(config: GameConfig): void {
    const projectId = this.projectId;
    if (projectId) saveProjectDraft(projectId, config);
    else saveDraftConfig(config);
  }

  // 生成当前模式下的游戏页面地址：作品模式携带作品参数，本体模式沿用根地址。
  private buildGameUrl(options: { preview?: boolean; cacheBust?: boolean } = {}): string {
    const url = new URL('./', window.location.href);
    if (this.projectId) url.searchParams.set('project', this.projectId);
    if (options.preview) url.searchParams.set('preview', '1');
    if (options.cacheBust) url.searchParams.set('t', String(Date.now()));
    return url.toString();
  }

  // 保存草稿后返回小游戏工坊的作品列表。
  private goStudio(): void {
    window.location.href = new URL('./?studio=1', window.location.href).toString();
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
          window.location.href = './';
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
    window.addEventListener('beforeunload', () => {
      if (this.saveTimer) this.flushSave();
    });
    this.fitPreview();
  }

  // 将 1440×810 的预览画布等比缩放并居中放入预览舞台。
  private fitPreview(): void {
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
      btn.classList.toggle('lc-nav-item-active', key === id);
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
    wrap.append(header);
    wrap.append(this.buildSection(this.activeSection.id));
    this.main.replaceChildren(wrap);
    this.main.scrollTop = keepScroll ? prevScroll : 0;
    this.refreshStats();
    this.fitPreview();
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

  // 在右下角弹出短暂的操作提示。
  private toast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('lc-toast-show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('lc-toast-show');
    }, 2400);
  }

  // 任意字段改动后的统一处理：标记编辑中、安排草稿保存与预览刷新。
  private touch(): void {
    this.updateTopMeta();
    this.refreshStats();
    this.setStatus('正在编辑 · 草稿自动保存中…', 'editing');
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = 0;
      this.saveDraft(false);
    }, 400);
    this.schedulePreview();
  }

  // 若已排定保存定时器则立即保存草稿。
  private flushSave(): void {
    if (!this.saveTimer) return;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.saveDraft(false);
  }

  // 将当前草稿写入本地存储并更新状态提示。
  private saveDraft(manual: boolean): void {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    this.persistDraft(this.config);
    this.setStatus(`草稿已保存 · ${clockText()}`, 'saved');
    if (manual) this.toast('草稿已保存到本地');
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

  // 重新加载预览画布，使其读取最新保存的草稿配置。
  private refreshPreview(): void {
    this.stageMask.classList.remove('lc-stage-mask-hidden');
    this.stageMask.textContent = '预览加载中…';
    this.frame.src = this.buildGameUrl({ preview: true, cacheBust: true });
  }

  // 保存草稿并在新标签页以试玩模式打开。
  private playDraft(): void {
    this.flushSave();
    this.persistDraft(this.config);
    window.open(this.buildGameUrl({ preview: true, cacheBust: true }), '_blank');
  }

  // 归一化当前草稿后：作品模式发布作品，本体模式应用到示例游戏。
  private applyDraft(): void {
    this.captureWaveOpen();
    const normalized = normalizeGameConfig(this.config);
    const idFixed = normalized.meta.id !== this.config.meta.id;
    this.config = normalized;
    this.persistDraft(normalized);
    const projectId = this.projectId;
    if (projectId) {
      publishProject(projectId, normalized);
      this.setStatus(`作品已发布 · ${clockText()}`, 'applied');
      this.updateTopMeta();
      this.refreshStats();
      this.toast(
        idFixed
          ? `作品标识不合法，已回退为 ${normalized.meta.id} 并发布`
          : `已发布《${normalized.meta.title}》，可在游戏工坊开始游玩`,
      );
    } else {
      saveActiveConfig(normalized);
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

  // 确认后将草稿恢复为默认配置：作品模式恢复所属模板，本体模式恢复默认基板。
  private resetToBase(): void {
    const projectId = this.projectId;
    if (projectId) {
      const template = getGameTemplate(this.projectTemplateId);
      if (!window.confirm(`将放弃当前草稿并恢复为「${template.name}」模板默认配置，确定继续？`)) return;
      this.config = template.build({ id: projectId, title: defaultTitleForTemplate(this.projectTemplateId) });
      this.persistDraft(this.config);
      this.openWaves = new Set([0]);
      this.setStatus(`已恢复模板默认配置 · ${clockText()}`, 'saved');
      this.updateTopMeta();
      this.renderSection(false);
      this.refreshPreview();
      this.toast(`已恢复「${template.name}」模板默认配置`);
      return;
    }
    if (!window.confirm('将放弃当前草稿并恢复为默认基板模板，确定继续？')) return;
    this.config = createDefaultGameConfig();
    this.persistDraft(this.config);
    this.openWaves = new Set([0]);
    this.setStatus(`已恢复基板模板 · ${clockText()}`, 'saved');
    this.updateTopMeta();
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
      case 'boons':
        return this.buildBoonsSection();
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
        textField({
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
    }
    fields.push(
      numberField({ label: '连杀赏金间隔', value: rules.killStreakStep, min: 5, max: 100, step: 1, unit: '杀', hint: '每累计该击杀数触发一次，仅在开启连杀赏金后生效', onChange: (v) => { rules.killStreakStep = v; this.touch(); } }),
      numberField({ label: '连杀赏金基础值', value: rules.killStreakReward, min: 0, max: 200, step: 1, hint: '实际赏金随波次与连杀档位递增', onChange: (v) => { rules.killStreakReward = v; this.touch(); } }),
    );

    const detailBody: HTMLElement[] = [];
    const modeNote = el('div', 'lc-mode-note');
    modeNote.append(el('p', 'lc-mode-desc', current.description), el('p', 'lc-mode-tip', this.modeRuleTip(rules.mode)));
    detailBody.push(modeNote);
    if (rules.mode === 'bossrush') {
      const waveWarn = this.buildBossRushWarning();
      if (waveWarn) detailBody.push(waveWarn);
    }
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
    return wrap;
  }

  // 按玩法列出可开关的特色功能项，连杀赏金为所有玩法通用。
  private ruleFeatureDefs(mode: GameplayMode): FeatureToggleDef[] {
    const killStreak: FeatureToggleDef = {
      key: 'killStreakEnabled',
      label: '连杀赏金',
      desc: '按设定间隔累计击杀后额外发放金币，并在飘字与播报中提示连杀进度。',
    };
    switch (mode) {
      case 'defense':
        return [
          { key: 'towerKindsEnabled', label: '三系防御塔', desc: '自动塔按快速（高频）/ 重炮（溅射）/ 冰霜（减速）循环；关闭后全部为基础单发炮塔。' },
          { key: 'coreRepairEnabled', label: '核心修复', desc: '每清空一波恢复 10% 核心生命，击败首领恢复 18% 核心生命。' },
          killStreak,
        ];
      case 'survival':
        return [
          { key: 'survivalSupplyEnabled', label: '定时空投补给', desc: '按补给间隔回复生命，并投放血包与金币补给。' },
          { key: 'survivalEliteSurgeEnabled', label: '精英潮', desc: '生存进度达到设定比例后额外派遣两名强化精英入场。' },
          { key: 'survivalBarrageEnabled', label: '边缘弹幕压制', desc: '从场地边缘交替释放环形弹幕与扇形齐射；关闭后仅保留怪潮。' },
          killStreak,
        ];
      case 'bounty':
        return [
          { key: 'bountyModifierEnabled', label: '契约词缀', desc: '按词缀池数量轮换迅捷、铁壁、狂怒、重金词缀，词缀强度可调。' },
          { key: 'bountyLootEnabled', label: '契约战利品', desc: '完成每份契约掉落额外金币与一件高稀有度装备。' },
          killStreak,
        ];
      case 'bossrush':
        return [
          { key: 'bossRushBlessingEnabled', label: '连战祝福与连胜', desc: '击败首领必得一个随机恩赐祝福，并记录连胜层数；关闭后仅保留回血与首领掉落。' },
          killStreak,
        ];
      default:
        return [killStreak];
    }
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
      default:
        return '读取「波次编排」：逐波出怪，清空最后一波即胜利；首领可安排在第一波到最后任意位置。连杀赏金间隔与基础赏金可在下方调整。';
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
        ),
      );
      wrap.append(card);
    }
    return wrap;
  }

  // 构建「首领设计」分区，覆盖四类首领及其行为模型。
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
          textAreaField({ label: '登场台词', value: def.lore, maxLength: 100, rows: 2, wide: true, onInput: (v) => { def.lore = v; this.touch(); } }),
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
        theme: `第 ${index + 1} 波 · 新战线`,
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
      const meta = el('span', 'lc-wave-meta', `${wave.entries.length} 组 · ${waveSpawnCount(wave)} 只${bossKind ? ` · 首领 ${this.config.bosses[bossKind].name}` : ''}`);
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
      waveBody.append(themeField, entryBar);

      wave.entries.forEach((entry, entryIndex) => {
        waveBody.append(this.buildWaveEntry(wave, entry, entryIndex, waveIndex, typeOptions));
      });
      details.append(waveBody);
      wrap.append(details);
    });
    return wrap;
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

  // 打包独立运行 HTML 并触发浏览器下载。
  private async exportHtmlFile(): Promise<void> {
    this.flushSave();
    this.setStatus('正在打包可运行 HTML…', 'editing');
    try {
      const result = await exportGameHtml(this.config);
      this.setStatus(`HTML 已导出 · ${clockText()}`, 'saved');
      this.toast(`已导出 ${result.fileName}，双击即可离线运行`);
    } catch (error) {
      console.error(error);
      this.setStatus('导出 HTML 失败 · 请重试', 'error');
      this.toast('导出 HTML 失败，请重试或查看控制台');
    }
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

  // 校验并导入 JSON 文本为草稿配置。
  private importFromText(text: string): void {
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
    this.config = result.config;
    this.openWaves = new Set<number>([0]);
    this.persistDraft(this.config);
    this.updateTopMeta();
    this.refreshStats();
    if (this.exportArea) this.exportArea.value = this.exportText();
    setMessage(
      `导入成功：${this.config.meta.title}（${this.config.meta.id}） · ${this.config.waves.length} 波 · ${this.config.boons.length} 项恩赐`,
      true,
    );
    this.setStatus(`草稿已更新 · ${clockText()}`, 'saved');
    this.toast('导入成功，草稿与预览已更新');
    this.refreshPreview();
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
    exportArea.rows = 10;
    exportArea.readOnly = true;
    exportArea.spellcheck = false;
    exportArea.value = this.exportText();
    this.exportArea = exportArea;
    const exportField = el('div', 'lc-field lc-field-wide');
    exportField.append(el('span', 'lc-field-label', '配置 JSON（只读）'), exportArea);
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
    importArea.rows = 6;
    importArea.placeholder = '在此粘贴游戏配置 JSON…';
    importArea.spellcheck = false;
    this.importArea = importArea;
    this.importMsg = el('div', 'lc-import-msg');
    const importField = el('div', 'lc-field lc-field-wide');
    importField.append(el('span', 'lc-field-label', '配置 JSON 文本或文件'), importArea, this.importMsg);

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
            : `${this.config.waves.length} 波`;
    const chips = [
      `玩法：${modeChip}`,
      modeDetail,
      `内嵌 ${this.config.boons.length} 项恩赐`,
      '离线单文件',
    ];
    for (const text of chips) htmlChips.append(el('span', 'lc-html-chip', text));
    htmlInfo.append(
      htmlChips,
      el('p', 'lc-html-note', '导出的 HTML 不引用外部脚本、样式或网络资源，双击即可在浏览器离线运行；页面内会隐藏后台配置与工坊入口，浏览器允许时战绩同样保存在本地。'),
    );
    wrap.append(
      this.card(
        '导出可运行 HTML',
        '将当前草稿与完整游戏引擎一起打包为单个 HTML 文件，可直接发送给他人或保存为离线作品。',
        htmlInfo,
        [button('导出 HTML 文件', 'lc-btn lc-btn-primary lc-btn-mini', () => void this.exportHtmlFile())],
        'lc-card-html',
      ),
    );

    const pair = el('div', 'lc-transfer-grid');
    append(pair, exportCard, importCard);
    wrap.append(pair);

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
