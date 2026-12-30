import './editor.css';
import type {
  BoonDef,
  BoonEffect,
  BossKind,
  DeckBossDef,
  DeckCardDef,
  DeckEnemyDef,
  DeckIntent,
  GameConfig,
  GameplayMode,
  ModeRules,
  RuleGroupId,
  SlotWeights,
  SpawnType,
  TowerKindMode,
  WaveDef,
  WaveEntry,
  WaveEventId,
} from '../game/types.ts';
import { SLOT_ORDER } from '../game/config.ts';
import { COMBAT_STYLES, GAMEPLAY_MODES, getCombatStyle, getGameplayMode, modeLabel } from '../game/modes.ts';
import { isTowerBuildPath } from '../game/towers.ts';
import { RULE_PRESETS, applyRulePreset, randomizeGameplay, type RulePresetId } from '../game/presets.ts';
import { RULE_FIELDS_BY_GROUP, RULE_GROUPS, enabledRuleGroupIds, isRuleGroupActive, normalizeRuleListValue, type RuleFieldMeta } from '../game/rule-meta.ts';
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
import { ELITE_AFFIXES, ITEM_SETS, LEGENDARY_AFFIXES, eliteAffixEffectiveMax } from '../game/affixes.ts';
import { DAILY_MODIFIERS } from '../game/daily.ts';
import { CURSE_DEFS } from '../game/curse.ts';
import { ENDLESS_CYCLE_MODIFIERS } from '../game/run-modifiers.ts';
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
  recordDraftSnapshotToHistory,
  rollbackHistoryMemory,
  saveActiveConfig,
  saveDraftConfig,
  saveDraftConfigDetailed,
  saveProjectDraft,
  saveProjectDraftDetailed,
  saveRecoveryDraft,
  updateDraftHistoryEntry,
  updateProjectHistoryEntry,
  type ConfigHistoryEntry,
  type DraftSaveOutcome,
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

type SectionId = 'meta' | 'rules' | 'deck' | 'player' | 'scaling' | 'enemies' | 'bosses' | 'waves' | 'story' | 'boons' | 'library' | 'loot' | 'transfer';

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
  { id: 'rules', glyph: '则', label: '玩法规则', caption: '选择玩法类型，并配置该玩法的胜利条件、核心参数与 18 组规则组。' },
  { id: 'deck', glyph: '牌', label: '牌组内容', caption: '尖塔牌组玩法的卡池、起始牌组、意图敌人与首领。' },
  { id: 'player', glyph: '刃', label: '主角与成长', caption: '基础属性、技能参数、升级曲线与各项属性上限。' },
  { id: 'scaling', glyph: '势', label: '难度曲线', caption: '怪物随波次成长幅度与精英词缀倍率。' },
  { id: 'enemies', glyph: '兽', label: '怪物图鉴', caption: '全部怪物的名称、属性、体型、主色与背景故事。' },
  { id: 'bosses', glyph: '王', label: '首领设计', caption: '全部首领的属性、配色、背景故事与登场台词。' },
  { id: 'waves', glyph: '阵', label: '波次编排', caption: '自由增删波次与出怪组，并为波次指定事件与开场旁白。' },
  { id: 'story', glyph: '文', label: '故事与提示', caption: '开场独白、结局文案、首领登场台词与逐波旁白。' },
  { id: 'boons', glyph: '赐', label: '恩赐构筑', caption: '升级三选一的恩赐池：名称、效果与文案。' },
  { id: 'library', glyph: '库', label: '内容库', caption: '恩赐组合、剧情预设、祭坛与命运之门、词缀与套装的参考与一键套用。' },
  { id: 'loot', glyph: '宝', label: '掉落与装备', caption: '金币与掉落概率、五档稀有度、六个装备部位。' },
  { id: 'transfer', glyph: '匣', label: '导入与导出', caption: '导出备份、导入配置、发布作品或重置模板。' },
];

/** 规则组枚举值的中文标签：仅覆盖编辑器常见下拉项，其余回退原值。 */
const RULE_OPTION_LABELS: Record<string, string> = {
  direct: '径直冲刺',
  lane: '折线道路',
  snake: '蛇形长路',
  spiral: '回环迷径',
  fortress: '要塞环廊',
  maze: '迷宫路径',
  arrow: '箭塔',
  rapid: '速射塔',
  cannon: '重炮塔',
  frost: '冰霜塔',
  poison: '毒雾塔',
  thunder: '雷电塔',
  composite: '综合评分',
  time: '纯时间评级',
  normal: '常规权重',
  epic: '必出史诗',
  rare: '稀有及以上',
  standard: '普通',
  elite: '精英',
  boss: '首领',
  first: '最前',
  strongest: '最强',
  nearest: '最近',
  mostHp: '血量最高',
  golem: '熔核巨像',
  warden: '霜狱守卫',
  matriarch: '蛛后主母',
  overlord: '深渊领主',
  mirage: '镜影术士',
  arbiter: '机关裁决者',
  eliteking: '精英之王',
  houndmaster: '犬王',
  dealerking: '庄家之王',
  archivist: '典藏长',
  bellkeeper: '钟楼夫人',
  spirelord: '尖塔之主',
  ramking: '攻城巨兽',
  bloodmoon: '血月',
  gale: '疾风',
  thinarmor: '薄甲',
  barren: '荒芜',
  twin: '双子',
  surge: '涌动',
  drought: '旱魃',
  unlight: '无光',
  swift: '迅捷',
  eliteAffix: '精英',
  armament: '军备',
  storm: '风暴',
  horde: '虫潮',
  curse: '诅咒',
};

// 将规则下拉选项值转换为中文标签，未知值保留原标签与值。
// 诅咒契约名称以运行时 CURSE_DEFS 为准，避免共享标签表被轮换词缀等复用 id 时显示旧名。
const CURSE_NAME_LABELS: Record<string, string> = Object.fromEntries(CURSE_DEFS.map((item) => [item.id, item.name]));
// 无尽轮回轮换词缀名称以运行期 ENDLESS_CYCLE_MODIFIERS 为准，避免与其它枚举共用 id 时显示旧标签。
const ENDLESS_NAME_LABELS: Record<string, string> = Object.fromEntries(ENDLESS_CYCLE_MODIFIERS.map((item) => [item.id, item.name]));

function ruleOptionLabel(value: string, fallback?: string): string {
  const mapped = RULE_OPTION_LABELS[value];
  if (mapped) return mapped;
  return fallback && fallback !== value ? fallback : value;
}

// 按玩法类型补启运行期硬依赖的规则组（尖塔牌组 → deck、命运赌坊 → gamble），供玩法切换与空白模板重置共用。
function ensureModeRuleGroups(config: GameConfig): void {
  if (config.rules.mode === 'deck' && !config.rules.deck.enabled) config.rules.deck.enabled = true;
  if (config.rules.mode === 'gamble' && !config.rules.gamble.enabled) config.rules.gamble.enabled = true;
}

// 将牌组意图列表压缩为编辑器只读摘要文本，便于核对卡组敌人与首领的行动循环。
function formatDeckIntents(intents: DeckIntent[]): string {
  if (!intents || intents.length === 0) return '无意图';
  const kindNames: Record<string, string> = {
    attack: '攻击',
    attackMulti: '连击',
    block: '格挡',
    buff: '增益',
    debuff: '减益',
    addStatus: '塞牌',
    charge: '蓄力',
    unknown: '未知',
  };
  return intents
    .map((intent) => {
      const name = kindNames[intent.kind] ?? intent.kind;
      const parts: string[] = [name];
      if (intent.value !== undefined) parts.push(`+${intent.value}`);
      if (intent.times !== undefined) parts.push(`×${intent.times}`);
      if (intent.status) parts.push(String(intent.status));
      if (intent.count !== undefined) parts.push(`(${intent.count})`);
      if (intent.aoe) parts.push('全体');
      return parts.join('');
    })
    .join(' → ');
}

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
  // 记录最近一次内容变化保存时历史/索引失败；同文重复保存不清除，发布/试玩继续合并提示直到后续内容变化保存成功。
  private pendingHistoryWarn = false;
  private pendingIndexWarn = false;
  // 玩法规则说明节点引用：规则字段或特色开关改动后原地刷新文案，无需重建整个规则分区。
  private modeTipEl: HTMLElement | null = null;
  private modeDescEl: HTMLElement | null = null;

  constructor(host: HTMLElement, options: { projectId?: string } = {}) {
    this.host = host;
    // 空字符串或纯空白标识视为未传作品编号，避免进入半作品半本体的错乱状态。
    const rawProjectId = options.projectId?.trim() ?? '';
    this.projectId = rawProjectId ? rawProjectId : null;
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
    // 恢复整体替换草稿：强制记录被覆盖的已保存草稿并透传历史/快照异常提示，避免静默丢失上一版。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong, historyRecorded } = this.persistDraftWithRecovery(true);
    // 只有写入成功才删除唯一恢复快照；写入失败时保留快照并明确提示，避免恢复内容丢失。
    if (saved) clearRecoveryDraft(this.projectId);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    if (saved) {
      const healthy = historyRecorded && !recoveryNote;
      this.setStatus(
        recoveryNote ? `已恢复异常退出前草稿 · ${recoveryNote} · ${clockText()}` : `已恢复异常退出前草稿${historyRecorded ? '' : ' · 历史快照写入失败'} · ${clockText()}`,
        healthy ? 'saved' : 'error',
      );
      if (healthy) this.toast('已恢复上次未保存的修改');
      else this.toast(`已恢复上次未保存的修改，但${recoveryNoteLong}`, 3600);
    } else {
      this.setStatus(`恢复草稿写入失败 · ${recoveryNote}`, 'error');
      this.toast(`恢复失败：无法写入草稿，${recoveryNoteLong}`, 3600);
    }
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
    const { saved, note: recoveryNote } = this.persistDraftWithRecovery();
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.updateUndoUi();
    this.setStatus(
      saved
        ? `${actionLabel}${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}`
        : `${actionLabel} · 草稿保存失败，${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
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

  // 草稿落盘并在失败时尝试写恢复快照；未落盘、历史快照未写入或快照清理失败时返回不同提示，避免界面误报已保留快照或历史。
  private persistDraftWithRecovery(
    forceHistory = false,
  ): { saved: boolean; note: string; noteLong: string; historyRecorded: boolean; recordUpdated: boolean; changed: boolean } {
    const outcome = this.persistDraftOutcome(this.config, forceHistory);
    if (outcome.saved) {
      const cleanupFailed = !clearRecoveryDraft(this.projectId);
      // 草稿已保存时合并历史、作品索引与恢复快照清理的并存失败，避免提前返回吞掉其他异常提示。
      const issues: string[] = [];
      const issueLongs: string[] = [];
      if (!outcome.historyRecorded) {
        issues.push('历史快照写入失败');
        issueLongs.push('上一版本未能记入历史');
      }
      if (outcome.recordUpdated === false) {
        issues.push('作品索引更新失败');
        issueLongs.push('作品索引更新时间戳失败');
      }
      if (cleanupFailed) {
        issues.push('快照清理失败');
        issueLongs.push('清理恢复快照失败');
      }
      if (issues.length === 0) return { saved: true, note: '', noteLong: '', historyRecorded: true, recordUpdated: true, changed: outcome.changed === true };
      const suffix = cleanupFailed ? '，下次打开可能提示恢复旧草稿' : '';
      return {
        saved: true,
        note: issues.join('；'),
        noteLong: `草稿已保存，但${issueLongs.join('、')}${suffix}，请先导出备份并检查存储空间`,
        historyRecorded: outcome.historyRecorded,
        recordUpdated: outcome.recordUpdated ?? true,
        changed: outcome.changed === true,
      };
    }
    const kept = saveRecoveryDraft(this.projectId, this.config);
    return kept
      ? { saved: false, note: '已保留恢复快照', noteLong: '已保留恢复快照，请检查存储空间或数据目录权限', historyRecorded: true, recordUpdated: true, changed: false }
      : {
          saved: false,
          note: '恢复快照同样写入失败，请立即导出',
          noteLong: '恢复快照同样写入失败，请立即导出并检查存储空间或数据目录权限',
          historyRecorded: true,
          recordUpdated: true,
          changed: false,
        };
  }

  // 将草稿写入当前模式对应的存储位置并返回草稿与历史快照的落盘结果。
  private persistDraftOutcome(config: GameConfig, forceHistory = false): DraftSaveOutcome {
    const projectId = this.projectId;
    return projectId
      ? saveProjectDraftDetailed(projectId, config, { forceHistory })
      : saveDraftConfigDetailed(config, { forceHistory });
  }

  // 将草稿写入当前模式对应的存储位置：作品模式写作品草稿，本体模式写本体草稿，返回是否写入成功。
  private persistDraft(config: GameConfig, forceHistory = false): boolean {
    const projectId = this.projectId;
    return projectId ? saveProjectDraft(projectId, config, { forceHistory }) : saveDraftConfig(config, { forceHistory });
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
      if (!this.saveTimer) return;
      // 关闭页面时立即落盘草稿；只有写入成功才清理恢复快照，写入失败时保留快照供下次打开恢复。
      window.clearTimeout(this.saveTimer);
      this.saveTimer = 0;
      window.clearTimeout(this.recoveryTimer);
      this.recoveryTimer = 0;
      if (this.persistDraft(this.config)) clearRecoveryDraft(this.projectId);
      else saveRecoveryDraft(this.projectId, this.config);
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
    // 分区重建会替换规则说明节点，先清空旧引用，避免后续刷新写入已脱离文档的节点。
    this.modeTipEl = null;
    this.modeDescEl = null;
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
      // 只有确实能减少错误项时才显示一键修复按钮，避免仅有归一化差异时出现空修复。
      if (fixProbe.changed && fixProbe.fixed > 0) {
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
    if (!result.changed || result.fixed <= 0) {
      this.toast('当前配置没有可自动修复的错误');
      return;
    }
    if (this.projectId) result.config.meta.id = this.projectId;
    this.replaceConfig(result.config);
    this.openWaves = new Set<number>([0]);
    // 自动修复会整体替换配置：强制记录被替换的当前草稿，避免冷却期内无法找回修复前版本。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    const autoFixNote = recoveryNote ? `（${recoveryNote}）` : '';
    this.setStatus(
      saved ? `已自动修复 ${result.fixed} 项配置问题${autoFixNote} · ${clockText()}` : `已自动修复 ${result.fixed} 项配置问题 · 草稿保存失败，${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
    const remainingErrors = result.remaining.filter((issue) => issue.severity === 'error').length;
    const remainingWarnings = result.remaining.length - remainingErrors;
    const autoFixToastNote = recoveryNote ? `（${recoveryNoteLong}）` : '';
    this.toast(
      saved
        ? remainingErrors > 0
          ? `已自动修复 ${result.fixed} 项错误，仍有 ${remainingErrors} 项错误需手动处理${remainingWarnings > 0 ? `与 ${remainingWarnings} 项提醒` : ''}${autoFixToastNote}`
          : remainingWarnings > 0
            ? `已自动修复 ${result.fixed} 项错误，仍有 ${remainingWarnings} 项提醒可按需调整${autoFixToastNote}`
            : `已自动修复 ${result.fixed} 项错误，当前配置通过体检${autoFixToastNote}`
        : `已自动修复 ${result.fixed} 项错误，但草稿保存失败，${recoveryNoteLong}`,
      saved ? (recoveryNote ? 3600 : 3200) : 3600,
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

  // 更新顶栏的作品标题与标识，同时同步浏览器标签页标题与牌组分区入口显隐。
  private updateTopMeta(): void {
    const id = this.config.meta.id || '未命名';
    this.topTitleEl.textContent = this.config.meta.title || '未命名作品';
    this.topIdEl.textContent = `#${id} · ${modeLabel(this.config.rules.mode)}`;
    document.title = `${this.config.meta.title || '未命名作品'} · ${this.isProjectMode ? '游戏创作工坊' : '示例作品配置'}`;
    const deckNav = this.navButtons.get('deck');
    if (deckNav) deckNav.style.display = this.config.rules.mode === 'deck' ? '' : 'none';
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
      // 优先按启用中的 v6 规则组生成摘要；未启用时回退到旧平铺字段摘要，保证兼容旧配置。
      // 牌组/赌坊摘要同样要求对应规则组启用，关闭时落到末尾的普通波次说明，与运行期退化行为一致。
      if (rules.mode === 'deck' && rules.deck.enabled) {
        const startTotal = this.config.deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
        summary.textContent = `尖塔牌组：共 ${rules.deck.floors} 层 · 起始牌组 ${startTotal} 张（规则设定 ${rules.deck.startingDeckSize} 张）· 手牌 ${rules.deck.handSize} / 能量 ${rules.deck.energy} · 卡池 ${this.config.deck.cards.length} 张 / 敌人 ${this.config.deck.enemies.length} 名 / 首领 ${this.config.deck.bosses.length} 位 · 进阶 A${rules.deck.ascension}`;
      } else if (rules.mode === 'gamble' && rules.gamble.enabled) {
        summary.textContent = `命运赌坊：每 ${rules.gamble.tableInterval} 波开桌 · 押注 ${rules.gamble.betMin}–${rules.gamble.betMax} 金币 · 庄家 ${rules.gamble.dealerStandsOn} 点停牌 · 每 ${rules.gamble.slotEveryKills} 击杀转老虎机 · 倍率 ${rules.gamble.multStart}–${rules.gamble.multMax} 倍${rules.gamble.bankruptProtection ? ' · 破产保护' : ''}`;
      } else if (rules.mode === 'bounty' && rules.extraction.enabled) {
        summary.textContent = `搜打撤：突袭时限 ${rules.extraction.raidSeconds} 秒 · 背包 ${rules.extraction.bagCap} 格 / 安全箱 ${rules.extraction.safeSlots} 格 · 搜刮点 ${rules.extraction.lootPoints} 个 · 撤离点 ${rules.extraction.points} 个（读条 ${rules.extraction.channelSeconds} 秒）· 累计撤离 ${rules.extraction.raidsToWin} 次通关${rules.extraction.campEnabled ? ' · 营地商店' : ''}`;
      } else if (rules.mode === 'defense' && rules.tower.enabled && isTowerBuildPath(rules.tower.path)) {
        // 与运行期 isTowerMode 一致：四条建塔路径走自由建塔，径直冲刺沿用旧炮塔摘要。
        const kindNames = rules.tower.enabledKinds.map((kind) => ruleOptionLabel(kind)).join(' / ');
        const siegeOn = rules.siege.enabled;
        const finalBosses = this.config.waves[this.config.waves.length - 1]?.entries.filter((entry) => entry.type.startsWith('boss-')).length ?? 0;
        // 攻城生效时运行期对塔防与节奏预告统一应用 waves 上限，任一预告开启即显示上限说明。
        const previewCapOn =
          rules.tower.previewEnabled ||
          rules.siege.previewEnabled ||
          (isRuleGroupActive(rules, 'pacing') && rules.pacing.previewEnabled);
        const siegeBits = siegeOn
          ? ` · 攻城机制${previewCapOn ? ` · 攻城预告至第 ${rules.siege.waves} 波` : ''}${rules.siege.dualBossFinaleEnabled && finalBosses >= 2 ? ' · 终局双王同场' : finalBosses >= 2 ? ' · 终局双王同场已关闭' : ''}`
          : '';
        summary.textContent = `塔防建造：${ruleOptionLabel(rules.tower.path)} · 共 ${this.config.waves.length} 波 / 预计出怪 ${total} 只 · 核心 ${rules.coreHp} 生命 · 建塔点 ${rules.tower.spotCount} 个 · 塔种 ${kindNames} · 起始金币 ${rules.tower.startGold}${siegeBits}`;
      } else if (rules.mode === 'escort' && rules.escortPush.enabled) {
        summary.textContent = `灵火推车：目标 ${rules.escortDuration} 秒 · 灵火 ${rules.escortFlameHp} 生命 · 检查点 ${rules.escortPush.checkpoints} 个 · 拦截首领第 ${rules.escortPush.bossAtSegment} 段（${ruleOptionLabel(rules.escortPush.bossKind)}）· 推车半径 ${rules.escortPush.pushRadius}${rules.escortPush.overtimeEnabled ? ` · 超时加时 ${rules.escortPush.overtimeSeconds} 秒` : ''}`;
      } else if (rules.mode === 'capture' && rules.captureScore.enabled) {
        summary.textContent = `据点分数：目标 ${rules.captureScore.targetScore} 分 · 每据点每秒 ${rules.captureScore.scorePerSecond} 分 · 双阵得分 ×${rules.captureScore.doubleZoneBonus} · 第 ${rules.captureScore.bossAtCaptures} 次占点首领登场（${ruleOptionLabel(rules.captureScore.bossKind)}）${rules.captureScore.overtimeEnabled ? ` · 加时 ${rules.captureScore.overtimeSeconds} 秒（分差 ≤ ${rules.captureScore.overtimeTriggerGap}）` : ''}`;
      } else if (rules.mode === 'survival' && rules.survivalTimeline.enabled) {
        const tl = rules.survivalTimeline;
        summary.textContent = `生存时间轴：持续 ${rules.survivalSeconds} 秒 · 每 ${rules.survivalInterval} 秒出怪 ${rules.survivalBatch} 只 · 补给 ${tl.supplyAtPct.length} 次 · 精英潮 ${Math.round(tl.eliteSurgeAtPct * 100)}% · 弹幕自 ${Math.round(tl.barrageStartPct * 100)}%${tl.clearOnTimer ? ' · 倒计时归零清场获胜' : ' · 倒计时归零后清空剩余敌人获胜'}`;
      } else if (rules.mode === 'endless' && rules.endlessCycle.enabled) {
        const ec = rules.endlessCycle;
        const modText = ec.modifierEnabled ? (ec.modifierStartCycle > 1 ? ` · 第 ${ec.modifierStartCycle} 轮起轮换词缀` : ' · 每轮轮换词缀') : '';
        const bankText = ec.bankEnabled ? (ec.chestEnabled ? ' · 可主动撤离存分' : ' · 存分不可用（宝箱关闭）') : '';
        summary.textContent = `无尽轮回：每轮 ${this.config.waves.length} 波 · 单轮出怪 ${total} 只 · 每轮生命 ×${ec.hpMul} / 伤害 ×${ec.dmgMul} · 同屏上限 ${ec.enemyCap} 只${modText}${ec.chestEnabled ? ' · 轮回宝箱' : ''}${bankText}`;
      } else if (rules.mode === 'challenge' && rules.challengeScore.enabled) {
        const cs = rules.challengeScore;
        const challengeBits =
          cs.mode === 'time'
            ? '纯时间评级 · S 需剩余 50% / A 30% / B 15% / C'
            : `时间 / 生存 / 连击 / 无伤全清综合评分 · S/A/B/C/D 阈值 ${cs.rankS}/${cs.rankA}/${cs.rankB}/${cs.rankC}${cs.comboEnabled ? ` · 连击倍率上限 ×${cs.comboMax}` : ''}`;
        summary.textContent = `沙漏评分：限时 ${rules.challengeSeconds} 秒 · 共 ${this.config.waves.length} 波 / 预计出怪 ${total} 只 · ${challengeBits}`;
      } else if (rules.mode === 'gate') {
        // 选门草案下诅咒门仅在总开关开启且替换概率大于 0 时出现；旧版门池只看总开关。
        const gateCurseOn = rules.gateCurseEnabled && (!rules.gateDraft.enabled || rules.gateDraft.curseGateChance > 0);
        const gateParts = [`每次 ${rules.gateChoices} 选 1`, gateCurseOn ? '含诅咒之门' : '无诅咒之门'];
        if (rules.gateDraft.enabled) {
          gateParts.push(`跳过${rules.gateDraft.skipEnabled ? '可用' : '不可用'}`, `刷新${rules.gateDraft.refreshEnabled ? '可用' : '不可用'}`, `放逐 ${rules.gateDraft.banishCount} 次`, `共鸣恩赐${rules.gateDraft.resonanceEnabled ? '开启' : '关闭'}`);
        }
        summary.textContent = `命运之门：共 ${this.config.waves.length} 波 / 预计出怪 ${total} 只 · ${gateParts.join(' · ')}`;
      } else if (rules.mode === 'bossrush') {
        // 连战回血与祝福状态按运行期口径：规则组生效时由组内开关接管，并叠加祝福额外回血。
        const brGroup = rules.bossRush.enabled;
        const brBlessingOn = brGroup ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled;
        const brExtra = brGroup && rules.bossRush.blessingEnabled ? Math.max(0, rules.bossRush.blessingHealOnKillPct) : 0;
        const rushParts = [`击败首领回复 ${Math.round(Math.max(0, rules.bossRushHealPct + brExtra) * 100)}% 生命`];
        if (brGroup) {
          rushParts.push(`连战祝福${rules.bossRush.blessingEnabled ? ` ${rules.bossRush.blessingChoiceCount} 选 1` : '关闭'}`);
          if (rules.bossRush.phase2Enabled) rushParts.push(`阶段 2 于 ${Math.round(rules.bossRush.phase2AtPct * 100)}% 触发`);
        } else if (rules.bossRushBlessingEnabled) {
          rushParts.push('连战祝福开启（旧版平铺）');
        }
        if (rules.twinBoss.enabled) rushParts.push('同波双王同场');
        summary.textContent = `首领连战：共 ${this.config.waves.length} 波 / 预计出怪 ${total} 只 · ${rushParts.join(' · ')}`;
      } else if (rules.mode === 'standard') {
        const extras: string[] = [];
        if (rules.pacing.enabled) extras.push(`生命成长 ×${rules.pacing.hpGrowthPerWave}/波 · 清波金币 ${rules.pacing.clearGoldBase}+${rules.pacing.clearGoldGrowth}×波`);
        if (rules.killRush.enabled) extras.push(`疾风连杀 ${rules.killRush.maxStacks} 层`);
        if (rules.curseTrial.enabled) extras.push(`每 ${rules.curseTrial.choiceInterval} 波诅咒试炼`);
        if (rules.eliteCarnival.enabled) {
          // 词缀条数按词缀池可用性、各类别上限与 minWaveFor3 收敛：全部波次早于 minWaveFor3 时按 2 封顶；
          // 限定为常规精英词缀，双生契约额外词缀与精英之王固定词缀不受此上限约束。
          const eliteMax = eliteAffixEffectiveMax(rules);
          const earlyOnly = this.config.waves.length > 0 && this.config.waves.length < rules.eliteCarnival.minWaveFor3;
          const runMax = earlyOnly ? Math.min(2, eliteMax) : eliteMax;
          extras.push(runMax > 0 ? `常规精英最高 ${runMax} 词缀` : '常规精英不携带词缀');
        }
        if (rules.twinBoss.enabled) extras.push('双王同场');
        summary.textContent = extras.length > 0
          ? `共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · ${extras.join(' · ')}`
          : `共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 最后一波清空后获胜`;
      } else if (rules.mode === 'survival') {
        summary.textContent = `限时生存：怪物池 ${this.config.waves.length} 组 · 持续 ${rules.survivalSeconds} 秒 · 每 ${rules.survivalInterval} 秒出怪 ${rules.survivalBatch} 只`;
      } else if (rules.mode === 'bounty') {
        summary.textContent = `悬赏契约：共 ${rules.bountyContracts} 份 · 每份 ${rules.bountyTargets} 个精英目标 / ${rules.bountySeconds} 秒 · 各波出怪作为目标怪物池`;
      } else if (rules.mode === 'defense') {
        summary.textContent = `守护核心：共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · 核心 ${rules.coreHp} 生命 · 防御塔 ${rules.towerCount} 座 · 清空全部波次并守住核心即获胜`;
      } else if (rules.mode === 'challenge') {
        summary.textContent = `限时挑战：限时 ${rules.challengeSeconds} 秒 · 共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · ${rules.challengeScore.enabled && rules.challengeScore.mode === 'composite' ? '综合评分评定 S / A / B / C / D 评级' : '通关按剩余时间评定 S / A / B / C 评级'}`;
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
      } else if (rules.mode === 'escort') {
        summary.textContent = `护送灵火沿路径前行 ${rules.escortDuration} 秒抵达终点即获胜 · 灵火 ${rules.escortFlameHp} 生命 · 每 ${rules.escortSpawnInterval} 秒补充一批敌潮 · 灵火生命归零即失败`;
      } else if (rules.mode === 'capture') {
        summary.textContent = `限时占领：在 ${rules.captureTimeLimit} 秒内占领全部 ${rules.captureZones} 处据点即获胜 · 每处读条 ${rules.captureSeconds} 秒（半径 ${Math.round(rules.captureRadius)}）· 阵内有敌人时进度暂停，离开后缓慢回落`;
      } else if ((rules.mode === 'deck' && !rules.deck.enabled) || (rules.mode === 'gamble' && !rules.gamble.enabled)) {
        summary.textContent = `共 ${this.config.waves.length} 波 · 预计出怪 ${total} 只 · ${rules.mode === 'deck' ? '牌组' : '赌坊'}规则组已关闭，按普通波次运行`;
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
    // 规则字段与特色开关改动后原地刷新模式说明，避免静态文本停留在旧口径（如关闭诅咒门后仍写血誓诅咒）。
    this.refreshModeTip();
    this.setStatus('正在编辑 · 草稿自动保存中…', 'editing');
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = 0;
      this.saveDraft(false);
    }, 400);
    this.scheduleRecovery();
    this.schedulePreview();
  }

  // 若已排定保存定时器则立即保存草稿，并返回本次保存结果供发布/试玩合并失败提示。
  private flushSave(): DraftSaveOutcome | null {
    if (!this.saveTimer) return null;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    return this.saveDraft(false);
  }

  // 将当前草稿写入本地存储并更新状态提示，写入成功后才清理崩溃恢复快照；返回保存结果供调用方合并提示。
  private saveDraft(manual: boolean): DraftSaveOutcome {
    window.clearTimeout(this.saveTimer);
    this.saveTimer = 0;
    window.clearTimeout(this.recoveryTimer);
    this.recoveryTimer = 0;
    const result = this.persistDraftWithRecovery();
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = result;
    const outcome: DraftSaveOutcome = { saved: result.saved, historyRecorded: result.historyRecorded, recordUpdated: result.recordUpdated, changed: result.changed };
    if (saved) {
      // 仅在内容真正变化并成功保存后按本次结果更新待提示标记；同文重复保存保留之前未解决的历史/索引失败。
      if (outcome.changed) {
        this.pendingHistoryWarn = !outcome.historyRecorded;
        this.pendingIndexWarn = outcome.recordUpdated === false;
      } else {
        if (!outcome.historyRecorded) this.pendingHistoryWarn = true;
        if (outcome.recordUpdated === false) this.pendingIndexWarn = true;
      }
    }
    if (!saved) {
      this.setStatus(`草稿保存失败 · ${recoveryNote}`, 'error');
      if (manual) this.toast(`草稿保存失败，${recoveryNoteLong}`, 4000);
      return outcome;
    }
    const pendingParts: string[] = [];
    if (this.pendingHistoryWarn) pendingParts.push('历史快照写入失败');
    if (this.pendingIndexWarn) pendingParts.push('作品索引更新失败');
    const combinedNote = [...new Set([...recoveryNote.split('；').filter(Boolean), ...pendingParts])].join('；');
    if (combinedNote) {
      // 草稿已落盘但历史快照/作品索引/恢复快照清理存在失败：状态栏与手动保存提示明确告知，避免后续同文保存覆盖警告。
      this.setStatus(`草稿已保存 · ${combinedNote}`, 'saved');
      if (manual) this.toast(`${recoveryNoteLong || `草稿已保存，但${pendingParts.join('、')}`}（Ctrl+S）`, 3600);
      return outcome;
    }
    this.setStatus(`草稿已保存 · ${clockText()}`, 'saved');
    if (manual) this.toast('草稿已保存到本地（Ctrl+S）');
    return outcome;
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
    writePreviewPayload(normalizeGameConfig(this.config), this.projectId ?? null);
    this.frame.src = this.buildGameUrl({ preview: true, cacheBust: true });
  }

  // 保存草稿并在新标签页以试玩模式打开：先写入预览负载，避免新标签页消费到其他预览残留的旧负载。
  private playDraft(): void {
    const flushed = this.flushSave();
    // 试玩前再落盘一次；写入失败时补写恢复快照并检查结果，合并自动保存与本次保存的历史/索引失败提示。
    const outcome = this.persistDraftOutcome(this.config);
    if (!outcome.saved) {
      const kept = saveRecoveryDraft(this.projectId, this.config);
      this.toast(
        kept ? '试玩草稿写入失败，已保留恢复快照' : '试玩草稿写入失败，恢复快照也未能保存，请立即导出并检查存储空间',
        kept ? 3200 : 4000,
      );
    } else {
      // 同文二次保存不会重新写历史：先依据是否实际写入新内容更新待提示标记，再合并之前未解决的历史/索引失败。
      if (outcome.changed) {
        this.pendingHistoryWarn = !outcome.historyRecorded;
        this.pendingIndexWarn = outcome.recordUpdated === false;
      } else {
        if (!outcome.historyRecorded) this.pendingHistoryWarn = true;
        if (outcome.recordUpdated === false) this.pendingIndexWarn = true;
      }
      const warns: string[] = [];
      if (flushed?.saved && !flushed.historyRecorded) warns.push('上一版本未能记入历史（存储空间可能不足）');
      if (flushed?.saved && flushed.recordUpdated === false) warns.push('作品索引更新时间戳失败');
      if (!outcome.historyRecorded) warns.push('上一版本未能记入历史（存储空间可能不足）');
      if (outcome.recordUpdated === false) warns.push('作品索引更新时间戳失败');
      if (this.pendingHistoryWarn) warns.push('上一版本未能记入历史（存储空间可能不足）');
      if (this.pendingIndexWarn) warns.push('作品索引更新时间戳失败');
      const uniqueWarns = [...new Set(warns)];
      if (uniqueWarns.length > 0) this.toast(`试玩草稿已保存，但${uniqueWarns.join('；')}`, 3200);
    }
    writePreviewPayload(normalizeGameConfig(this.config), this.projectId ?? null);
    window.open(this.buildGameUrl({ preview: true, cacheBust: true }), '_blank');
  }

  // 归一化当前草稿后：作品模式发布作品，本体模式应用到示例游戏；存在阻断错误时禁止发布或应用。
  private applyDraft(): void {
    this.captureWaveOpen();
    const flushed = this.flushSave();
    const projectId = this.projectId;
    if (this.blockOnErrors(projectId ? '发布' : '应用')) return;
    const normalized = normalizeGameConfig(this.config, projectId ?? undefined);
    if (projectId) normalized.meta.id = projectId;
    const idFixed = normalized.meta.id !== this.config.meta.id;
    // 应用/发布前保存草稿并合并自动保存与本次保存的详细结果：避免第二次空写把历史/索引失败标成成功而覆盖提示。
    const draftOutcome = this.persistDraftOutcome(normalized);
    const draftSaved = draftOutcome.saved;
    const draftWarns: string[] = [];
    if (flushed?.saved) {
      if (!flushed.historyRecorded) draftWarns.push('上一版本未能记入历史，请检查存储空间');
      if (flushed.recordUpdated === false) draftWarns.push('作品索引更新时间戳失败，请检查存储空间');
    }
    if (!draftSaved) draftWarns.push('草稿未能保存，请检查存储空间');
    else {
      if (!draftOutcome.historyRecorded) draftWarns.push('上一版本未能记入历史，请检查存储空间');
      if (draftOutcome.recordUpdated === false) draftWarns.push('作品索引更新时间戳失败，请检查存储空间');
      if (draftOutcome.changed) {
        this.pendingHistoryWarn = !draftOutcome.historyRecorded;
        this.pendingIndexWarn = draftOutcome.recordUpdated === false;
      } else {
        if (!draftOutcome.historyRecorded) this.pendingHistoryWarn = true;
        if (draftOutcome.recordUpdated === false) this.pendingIndexWarn = true;
      }
      if (this.pendingHistoryWarn) draftWarns.push('上一版本未能记入历史，请检查存储空间');
      if (this.pendingIndexWarn) draftWarns.push('作品索引更新时间戳失败，请检查存储空间');
    }
    const draftWarn = [...new Set(draftWarns)].join('；');
    if (projectId) {
      const published = publishProject(projectId, normalized);
      if (!published) {
        // 发布失败时保留原编辑对象，并重建分区让表单继续绑定未归一化的当前配置，避免后续编辑丢失。
        this.setStatus('作品发布失败 · 请检查存储空间', 'error');
        this.toast('发布失败：无法写入已发布配置，请检查存储空间或数据目录权限', 3600);
        this.refreshStats();
        this.renderSection(true);
        return;
      }
      // 仅在写入成功后切换为归一化配置，撤销基准同步更新。
      this.config = normalized;
      this.committedConfig = this.cloneConfig(normalized);
      this.lastTouchAt = 0;
      this.updateUndoUi();
      this.setStatus(`作品已发布 · ${clockText()}`, 'applied');
      this.updateTopMeta();
      this.refreshStats();
      this.toast(
        draftWarn
          ? `已发布《${normalized.meta.title}》，但${draftWarn}`
          : `已发布《${normalized.meta.title}》，可在游戏工坊开始游玩`,
        3200,
      );
    } else {
      const applied = saveActiveConfig(normalized);
      if (!applied) {
        // 应用失败时同样保留原编辑对象并重建分区，确保表单闭包与 this.config 保持同一对象。
        this.setStatus('应用失败 · 请检查存储空间', 'error');
        this.toast('应用失败：无法写入正式配置，请检查存储空间或数据目录权限', 3600);
        this.refreshStats();
        this.renderSection(true);
        return;
      }
      this.config = normalized;
      this.committedConfig = this.cloneConfig(normalized);
      this.lastTouchAt = 0;
      this.updateUndoUi();
      this.setStatus(`已应用到示例游戏 · ${clockText()}`, 'applied');
      this.updateTopMeta();
      this.refreshStats();
      this.toast(
        draftWarn
          ? `已应用到示例游戏：${normalized.meta.title}（${draftWarn}）`
          : idFixed
            ? `作品标识不合法，已回退为 ${normalized.meta.id} 并应用`
            : `已应用到示例游戏：${normalized.meta.title}`,
        draftWarn ? 3200 : undefined,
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
      // 空白模板保留牌组/赌坊玩法时补启对应规则组，避免重置后退化为普通波次战斗。
      ensureModeRuleGroups(next);
      this.replaceConfig(next);
      // 重置会整体替换配置：强制把被覆盖的当前草稿记入历史，并透传历史/快照异常提示。
      const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
      this.openWaves = new Set([0]);
      this.setStatus(
        saved
          ? `已恢复「${template.name}」模板默认配置${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}`
          : `已恢复「${template.name}」模板默认配置 · 草稿保存失败，${recoveryNote}`,
        saved ? 'saved' : 'error',
      );
      this.updateTopMeta();
      this.refreshStats();
      this.renderSection(false);
      this.refreshPreview();
      this.toast(
        saved
          ? `${known ? `已恢复「${template.name}」模板默认配置` : `已恢复为「${template.name}」模板默认配置`}${recoveryNote ? `（${recoveryNoteLong}）` : ''}`
          : `已重置为模板配置，但草稿保存失败，${recoveryNoteLong}`,
        saved ? (recoveryNote ? 3600 : undefined) : 3600,
      );
      return;
    }
    if (!window.confirm('将放弃当前草稿并恢复为默认基板模板，确定继续？')) return;
    this.replaceConfig(createDefaultGameConfig());
    // 重置会整体替换配置：强制把被覆盖的当前草稿记入历史，并透传历史/快照异常提示。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
    this.openWaves = new Set([0]);
    this.setStatus(
      saved ? `已恢复基板模板${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}` : `已恢复基板模板 · 草稿保存失败，${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(false);
    this.refreshPreview();
    this.toast(
      saved ? `已恢复默认基板模板${recoveryNote ? `（${recoveryNoteLong}）` : ''}` : `已重置为默认基板，但草稿保存失败，${recoveryNoteLong}`,
      saved ? (recoveryNote ? 3600 : undefined) : 3600,
    );
  }

  // 构建当前分区的全部卡片内容。
  private buildSection(id: SectionId): HTMLElement {
    switch (id) {
      case 'meta':
        return this.buildMetaSection();
      case 'rules':
        return this.buildRulesSection();
      case 'deck':
        return this.buildDeckSection();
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
        const needsGroup = (mode.id === 'deck' && !rules.deck.enabled) || (mode.id === 'gamble' && !rules.gamble.enabled);
        if (rules.mode === mode.id && !needsGroup) return;
        rules.mode = mode.id;
        // 尖塔牌组与命运赌坊的运行时依赖各自规则组；切换或重新点击该玩法时一并启用，避免退化为普通波次战斗。
        ensureModeRuleGroups(this.config);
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
        numberField({ label: '玩法时限', value: rules.captureTimeLimit, min: 10, max: 600, step: 5, unit: 's', hint: '限时内未占领全部据点即失败', onChange: (v) => { rules.captureTimeLimit = v; this.touch(); } }),
        numberField({ label: '出怪间隔', value: rules.captureSpawnInterval, min: 0.25, max: 5, step: 0.05, unit: 's', onChange: (v) => { rules.captureSpawnInterval = v; this.touch(); } }),
      );
    } else if (rules.mode === 'gate') {
      fields.push(
        numberField({ label: '每波门数', value: rules.gateChoices, min: 2, max: 4, step: 1, unit: '扇', hint: '清波后从命运之门池抽取的选项数量', onChange: (v) => { rules.gateChoices = Math.round(v); this.touch(); } }),
      );
    } else if (rules.mode === 'challenge') {
      fields.push(
        numberField({ label: '挑战时限', value: rules.challengeSeconds, min: 30, max: 1800, step: 5, unit: 's', hint: '倒计时归零即判定失败；开启沙漏评分时可选择综合评分或纯时间评级，未开启时按剩余时间比例评定 S / A / B / C 评级', onChange: (v) => { rules.challengeSeconds = Math.round(v); this.touch(); } }),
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
    // 保存说明节点引用：规则字段或特色开关变化时由 refreshModeTip 实时更新，无需重建整个分区。
    this.modeDescEl = el('p', 'lc-mode-desc', this.modeDescription(current));
    this.modeTipEl = el('p', 'lc-mode-tip', this.modeRuleTip());
    modeNote.append(this.modeDescEl, this.modeTipEl);
    detailBody.push(modeNote);
    if (rules.mode === 'bossrush') {
      const waveWarn = this.buildBossRushWarning();
      if (waveWarn) detailBody.push(waveWarn);
    }
    if (rules.mode === 'challenge') detailBody.push(this.buildChallengeModifierPicker(rules));
    if (fields.length > 0) detailBody.push(this.grid(...fields));
    wrap.append(this.card(`${current.name}规则`, `当前目标：${current.goal}`, detailBody));

    // 18 组 v6 规则组：按元数据渲染组卡片、启用开关、字段与折叠高级参数。
    wrap.append(this.buildRuleGroupsSection(rules));

    const featureGrid = el('div', 'lc-feature-grid');
    for (const def of this.ruleFeatureDefs(rules)) {
      featureGrid.append(this.buildFeatureSwitch(def, rules));
    }
    wrap.append(
      this.card(
        '特色功能开关',
        '逐项开启或关闭该玩法的特色机制；关闭后对应机制不再生效（启用对应规则组时由规则组内开关接管），相关数值仍会保留，重新开启即可恢复。',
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

  // 构建 18 组规则组卡片：每组展示适用玩法、启用开关、元数据字段与折叠的高级参数。
  private buildRuleGroupsSection(rules: ModeRules): HTMLElement {
    const enabledIds = enabledRuleGroupIds(rules);
    const activeCount = RULE_GROUPS.filter((group) => enabledIds.includes(group.id) && group.modes.includes(rules.mode)).length;
    const wrap = el('div', 'lc-rule-groups');
    for (const group of RULE_GROUPS) {
      const groupValue = rules[group.id] as unknown as Record<string, unknown>;
      const enabled = groupValue.enabled === true;
      const applicable = group.modes.includes(rules.mode);
      const fields = RULE_FIELDS_BY_GROUP[group.id].filter((meta) => meta.path !== 'enabled');
      const normalFields = fields.filter((meta) => !meta.advanced);
      const advancedFields = fields.filter((meta) => meta.advanced);
      const box = el('section', `lc-rule-group${enabled ? ' lc-rule-group-active' : ''}${applicable ? '' : ' lc-rule-group-offmode'}`);
      box.dataset.group = group.id;
      const head = el('div', 'lc-rule-group-head');
      const info = el('div', 'lc-rule-group-info');
      const titleLine = el('div', 'lc-rule-group-title');
      titleLine.append(
        el('h4', 'lc-rule-group-name', group.name),
        el('span', `lc-rule-group-badge${enabled ? ' lc-rule-group-badge-on' : ''}`, enabled ? '已启用' : '未启用'),
        el('span', 'lc-rule-group-mode', applicable ? modeLabel(rules.mode) : `当前玩法不生效 · 适用：${group.modes.map((mode) => modeLabel(mode)).join(' / ')}`),
      );
      info.append(titleLine, el('p', 'lc-rule-group-desc', group.desc));
      const toggle = el('label', 'lc-rule-toggle');
      const check = el('input', 'lc-rule-toggle-input');
      check.type = 'checkbox';
      check.checked = enabled;
      check.setAttribute('aria-label', `启用${group.name}`);
      check.addEventListener('change', () => {
        groupValue.enabled = check.checked;
        this.touch();
        this.renderSection(true);
        this.toast(check.checked ? `已启用规则组「${group.name}」` : `已关闭规则组「${group.name}」`);
      });
      toggle.append(check, el('span', 'lc-rule-toggle-label', '启用'));
      head.append(info, toggle);
      box.append(head);

      const renderField = (meta: RuleFieldMeta): HTMLElement => this.buildRuleField(rules, group.id, meta);
      if (enabled) {
        const body = el('div', 'lc-rule-group-body');
        if (normalFields.length > 0) {
          const grid = el('div', 'lc-grid');
          grid.append(...normalFields.map(renderField));
          body.append(grid);
        }
        if (advancedFields.length > 0) {
          const details = el('details', 'lc-rule-advanced');
          details.append(el('summary', 'lc-rule-advanced-summary', `高级参数（${advancedFields.length} 项）`));
          const grid = el('div', 'lc-grid lc-rule-advanced-grid');
          grid.append(...advancedFields.map(renderField));
          details.append(grid);
          body.append(details);
        }
        if (normalFields.length === 0 && advancedFields.length === 0) {
          body.append(el('p', 'lc-rule-group-empty', '该规则组仅由启用开关控制，无额外数值参数。'));
        }
        box.append(body);
      } else {
        // 未启用组：折叠展示预填参数，允许提前编辑但需启用后才会在游戏中生效。
        const details = el('details', 'lc-rule-advanced lc-rule-disabled');
        details.append(el('summary', 'lc-rule-advanced-summary', `已关闭 · 查看或预填参数（${fields.length} 项）`));
        const grid = el('div', 'lc-grid lc-rule-advanced-grid');
        for (const meta of fields) grid.append(renderField(meta));
        details.append(grid);
        box.append(details);
      }
      wrap.append(box);
    }
    return this.card(
      '规则组（v6）',
      `共 ${RULE_GROUPS.length} 组，当前玩法生效 ${activeCount} 组、全部已启用 ${enabledIds.length} 组。规则组默认关闭；关闭时按旧平铺字段运行，启用后按组内数值接管对应机制。`,
      wrap,
    );
  }

  // 按字段元数据渲染单个规则组字段控件：支持布尔、数值、百分比、下拉、多选、数值列表、稀有度列表与四档权重。
  private buildRuleField(rules: ModeRules, groupId: RuleGroupId, meta: RuleFieldMeta): HTMLElement {
    const groupValue = rules[groupId] as unknown as Record<string, unknown>;
    const raw = groupValue[meta.path];
    const setValue = (value: unknown): void => {
      groupValue[meta.path] = value;
      this.touch();
      // 塔防出怪路径会改变自动穿戴关闭项是否可用，重绘规则分区保持面板与运行期一致。
      if (groupId === 'tower' && meta.path === 'path') this.renderSection(true);
    };
    // 诅咒池、首条诅咒与无尽轮换词缀池使用运行期定义名称，其余字段沿用共享选项标签。
    const optionLabel = (value: string, fallback?: string): string => {
      if (groupId === 'curseTrial' && (meta.path === 'poolIds' || meta.path === 'firstCurseId')) {
        return CURSE_NAME_LABELS[value] ?? fallback ?? value;
      }
      if (groupId === 'endlessCycle' && meta.path === 'modifierPool') {
        return ENDLESS_NAME_LABELS[value] ?? fallback ?? value;
      }
      return ruleOptionLabel(value, fallback);
    };
    if (meta.type === 'bool') {
      return checkboxField({ label: meta.label, checked: raw === true, hint: meta.hint, onChange: (checked) => setValue(checked) });
    }
    if (meta.type === 'number') {
      return numberField({
        label: meta.label,
        value: typeof raw === 'number' && Number.isFinite(raw) ? raw : meta.min ?? 0,
        min: meta.min,
        max: meta.max,
        step: meta.step ?? 1,
        hint: meta.hint,
        onChange: (value) => setValue(value),
      });
    }
    if (meta.type === 'percent') {
      return percentField({
        label: meta.label,
        value: typeof raw === 'number' && Number.isFinite(raw) ? raw : meta.min ?? 0,
        min: (meta.min ?? 0) * 100,
        max: (meta.max ?? 1) * 100,
        step: (meta.step ?? 0.05) * 100,
        hint: meta.hint,
        onChange: (value) => setValue(value),
      });
    }
    if (meta.type === 'select') {
      const options = (meta.options ?? []).map((option) => ({ value: option.value, label: optionLabel(option.value, option.label) }));
      return selectField({
        label: meta.label,
        value: String(raw ?? ''),
        options,
        hint: meta.hint,
        onChange: (value) => setValue(value),
      });
    }
    if (meta.type === 'multiSelect') {
      const selected = new Set<string>(Array.isArray(raw) ? raw.map((item) => String(item)) : []);
      const minItems = meta.minItems ?? 0;
      const wrap = el('div', 'lc-field lc-field-wide');
      wrap.append(el('div', 'lc-field-label', meta.label));
      const row = el('div', 'lc-rule-multi');
      const buttons: Array<{ value: string; btn: HTMLButtonElement }> = [];
      const sync = (): void => {
        for (const item of buttons) {
          const on = selected.has(item.value);
          item.btn.classList.toggle('lc-multi-btn-on', on);
          item.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      };
      for (const option of meta.options ?? []) {
        const btn = el('button', 'lc-multi-btn');
        btn.type = 'button';
        btn.dataset.value = option.value;
        btn.textContent = optionLabel(option.value, option.label);
        btn.addEventListener('click', () => {
          if (selected.has(option.value)) {
            if (selected.size <= minItems) {
              this.toast(`至少保留 ${minItems} 项`);
              return;
            }
            selected.delete(option.value);
          } else {
            selected.add(option.value);
          }
          // 按选项声明顺序写回，保证配置输出稳定。
          const next = (meta.options ?? []).map((item) => item.value).filter((value) => selected.has(value));
          setValue(next);
          sync();
        });
        buttons.push({ value: option.value, btn });
        row.append(btn);
      }
      sync();
      wrap.append(row);
      if (meta.hint) wrap.append(el('span', 'lc-field-hint', meta.hint));
      return wrap;
    }
    if (meta.type === 'weights4') {
      const keys: Array<{ key: keyof SlotWeights; label: string }> = [
        { key: 'common', label: '普通' },
        { key: 'rare', label: '稀有' },
        { key: 'epic', label: '史诗' },
        { key: 'legendary', label: '传说' },
      ];
      const current = raw && typeof raw === 'object' ? { ...(raw as SlotWeights) } : { common: 1, rare: 0, epic: 0, legendary: 0 };
      const wrap = el('div', 'lc-field lc-field-wide');
      wrap.append(el('div', 'lc-field-label', meta.label));
      const grid = el('div', 'lc-grid lc-rule-weights');
      for (const item of keys) {
        grid.append(
          numberField({
            label: item.label,
            value: Number(current[item.key] ?? 0),
            min: 0,
            max: 10000,
            step: 1,
            onChange: (value) => {
              current[item.key] = value;
              setValue({ ...current });
            },
          }),
        );
      }
      wrap.append(grid);
      if (meta.hint) wrap.append(el('span', 'lc-field-hint', meta.hint));
      return wrap;
    }
    // 数值列表与稀有度词缀数列表：共用行内数值输入、增删与恢复默认交互。
    const isRare = meta.type === 'rareList';
    const wrap = el('div', 'lc-field lc-field-wide');
    wrap.append(el('div', 'lc-field-label', meta.label));
    const row = el('div', 'lc-rule-list');
    const minItems = meta.minItems ?? 0;
    const maxItems = meta.maxItems ?? meta.exactLength ?? 12;
    const itemMin = meta.itemMin ?? 0;
    const itemMax = meta.itemMax ?? 100;
    // 夹取到字段范围并保留最多 4 位小数，避免百分比/权重类小数列表被取整破坏。
    const normalizeList = (list: number[]): number[] => normalizeRuleListValue(meta, list);
    const render = (): void => {
      row.replaceChildren();
      const currentRaw = groupValue[meta.path];
      if (isRare && currentRaw === null) {
        row.append(el('span', 'lc-rule-list-note', '当前使用默认规则（按稀有度档位递增）'));
        const enableBtn = button('启用自定义词缀数', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
          setValue([0, 1, 2, 3, 4]);
          render();
        });
        row.append(enableBtn);
        return;
      }
      const fallbackList = meta.exactLength
        ? Array.from({ length: meta.exactLength }, (_, itemIndex) => Math.min(itemMax, itemMin + itemIndex))
        : [itemMin];
      const list = Array.isArray(currentRaw) ? currentRaw.map((value) => Number(value) || 0) : fallbackList;
      const fixed = meta.exactLength !== undefined;
      list.forEach((value, index) => {
        const item = el('div', 'lc-rule-list-item');
        const input = el('input', 'lc-input lc-input-num lc-rule-list-input');
        input.type = 'number';
        input.value = String(value);
        input.min = String(itemMin);
        input.max = String(itemMax);
        // 列表含小数（百分比/倍率等）时允许任意小数步进，纯整数列表保持步进 1。
        input.step = list.some((entry) => !Number.isInteger(entry)) || !Number.isInteger(itemMin) || !Number.isInteger(itemMax) ? 'any' : '1';
        input.setAttribute('aria-label', `${meta.label} 第 ${index + 1} 项`);
        input.addEventListener('change', () => {
          const parsed = Number(input.value);
          if (!Number.isFinite(parsed)) {
            input.value = String(value);
            return;
          }
          const next = [...list];
          next[index] = parsed;
          const normalized = normalizeList(next);
          setValue(normalized);
          render();
        });
        item.append(input);
        if (!fixed) {
          const remove = button('删', 'lc-icon-btn lc-icon-btn-danger', () => {
            if (list.length <= minItems) {
              this.toast(`至少保留 ${minItems} 项`);
              return;
            }
            const next = list.filter((_, itemIndex) => itemIndex !== index);
            setValue(normalizeList(next));
            render();
          });
          remove.title = '删除该项';
          item.append(remove);
        }
        row.append(item);
      });
      if (!fixed) {
        const add = button('添加一项', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
          if (list.length >= maxItems) {
            this.toast(`最多 ${maxItems} 项`);
            return;
          }
          const last = list.length > 0 ? list[list.length - 1] : itemMin;
          const nextValue = meta.ascending ? Math.min(itemMax, Math.max(itemMin, last + 1)) : Math.min(itemMax, Math.max(itemMin, last));
          setValue(normalizeList([...list, nextValue]));
          render();
        });
        row.append(add);
      }
      if (isRare) {
        const resetBtn = button('恢复默认', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
          setValue(null);
          render();
        });
        resetBtn.title = '恢复为按稀有度档位自动计算词缀数';
        row.append(resetBtn);
      }
      // 空列表且不可添加时提供兜底提示，避免用户误以为控件缺失。
      if (row.childElementCount === 0) row.append(el('span', 'lc-rule-list-note', '暂无数值项'));
    };
    render();
    wrap.append(row);
    if (meta.hint) wrap.append(el('span', 'lc-field-hint', meta.hint));
    return wrap;
  }

  // 套用规则预设并立即写回草稿、刷新界面与预览；作品模式按所属模板的默认调校计算基准。
  private applyRulesPreset(presetId: RulePresetId): void {
    this.flushSave();
    const preset = RULE_PRESETS.find((item) => item.id === presetId);
    this.replaceConfig(applyRulePreset(this.config, presetId, this.projectId ? this.projectTemplateId : undefined));
    // 套用预设会整体替换规则配置：强制把被覆盖的当前草稿记入历史，并透传历史/快照异常提示。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.setStatus(
      saved
        ? `已套用「${preset?.name ?? '预设'}」${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}`
        : `已套用「${preset?.name ?? '预设'}」· 草稿保存失败，${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
    this.toast(
      saved
        ? `已套用「${preset?.name ?? '预设'}」，草稿与预览已更新${recoveryNote ? `（${recoveryNoteLong}）` : ''}`
        : `已套用规则预设，但草稿保存失败，${recoveryNoteLong}`,
      saved ? (recoveryNote ? 3600 : undefined) : 3600,
    );
  }

  // 随机生成一套玩法与成长参数，保留内容编排并刷新草稿。
  private randomizeRules(): void {
    this.flushSave();
    this.replaceConfig(randomizeGameplay(this.config));
    // 随机生成会整体替换玩法与成长参数：强制把被覆盖的当前草稿记入历史，并透传历史/快照异常提示。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
    this.updateTopMeta();
    this.refreshStats();
    this.renderSection(true);
    this.refreshPreview();
    this.setStatus(
      saved ? `已随机生成玩法参数${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}` : `已随机生成玩法参数 · 草稿保存失败，${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
    this.toast(
      saved
        ? `已随机生成流派、障碍物与数值，可在右侧预览效果${recoveryNote ? `（${recoveryNoteLong}）` : ''}`
        : `已随机生成玩法参数，但草稿保存失败，${recoveryNoteLong}`,
      saved ? (recoveryNote ? 3600 : undefined) : 3600,
    );
  }

  // 返回当前玩法的全部特色开关：末尾追加通用的自动穿戴开关；塔防建造与独立牌组、赌坊玩法不开放背包装备流程，不提供关闭项。
  private ruleFeatureDefs(rules: ModeRules): FeatureToggleDef[] {
    const defs = this.modeFeatureDefs(rules.mode);
    const noGearFlow =
      (isRuleGroupActive(rules, 'tower') && isTowerBuildPath(rules.tower.path)) ||
      isRuleGroupActive(rules, 'deck') ||
      isRuleGroupActive(rules, 'gamble');
    if (noGearFlow) return defs;
    return [
      ...defs,
      {
        key: 'autoEquipEnabled',
        label: '自动穿戴装备',
        desc: '默认在拾取到更高战力装备时自动换上；关闭后装备先进入背包，由玩家手动穿戴或按 F 一键最优，游玩时仍可在背包界面切换。',
      },
    ];
  }

  // 按玩法列出各自特有的特色功能项：连杀赏金通用，祭坛、精英词缀、传奇词缀与波次事件按玩法启用。
  private modeFeatureDefs(mode: GameplayMode): FeatureToggleDef[] {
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
      desc: `精英怪物随机携带 ${ELITE_AFFIXES.map((affix) => affix.name).join('、')} 之一，改变战斗特性。`,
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
          { key: 'coreRepairEnabled', label: '核心修复', desc: '仅旧版炮塔防御生效：每清空一波恢复 10% 核心生命，击败首领恢复 18% 核心生命；塔防建造模式的清波回复由塔防规则「清波回复核心比例」控制。' },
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
      el('p', 'lc-field-hint', `词缀对整局持续生效（攻速、金币、精英概率与近战限制等）；同一词缀只能启用一次，最多四条，与每日挑战共用这 ${DAILY_MODIFIERS.length} 条词缀池。`),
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

  // 生成玩法规则概况描述：命运之门按血誓诅咒开关动态生成，避免关闭诅咒门后仍宣称可选血誓诅咒。
  private modeDescription(current: { description: string }): string {
    const rules = this.config.rules;
    if (rules.mode === 'gate') {
      // 与运行期诅咒门生效条件一致：草案模式下还需 curseGateChance > 0 才会混入血誓诅咒门。
      const curseGateOn = rules.gateCurseEnabled && (!rules.gateDraft.enabled || rules.gateDraft.curseGateChance > 0);
      return `每清空一波便开启一组命运之门：恩赐、财富、复苏、武装、力量与生机任你挑选${curseGateOn ? '，也可能出现血誓诅咒门' : ''}；选项数量与诅咒之门开关可配置。`;
    }
    return current.description;
  }

  // 刷新当前展示中的玩法规则说明与命运之门动态描述；节点已被分区重建移除时跳过。
  private refreshModeTip(): void {
    if (this.modeTipEl) this.modeTipEl.textContent = this.modeRuleTip();
    if (this.modeDescEl) this.modeDescEl.textContent = this.modeDescription(getGameplayMode(this.config.rules.mode));
  }

  // 返回各玩法类型在内容编排上的读取规则说明（与运行期规则组门槛保持一致）。
  private modeRuleTip(): string {
    const rules = this.config.rules;
    const mode = rules.mode;
    switch (mode) {
      case 'deck':
        return rules.deck.enabled
          ? '读取「牌组内容」：按楼层计划逐层攀塔（普通战 / 首领 / 营地），战斗为回合制卡牌；卡池、起始牌组、意图敌人与首领均在牌组分区配置，「波次编排」仅作楼层骨架参考，不读取逐波出怪。'
          : '读取「波次编排」逐波出怪；「牌组」规则组当前关闭，不会进入回合制卡牌战斗，按普通波次玩法运行，可在规则组中开启以使用牌组内容。';
      case 'gamble':
        return rules.gamble.enabled
          ? '读取「波次编排」逐波出怪，波间与每满击杀数会弹出赌桌：进行 21 点押注与老虎机倍率累积；开桌间隔、押注上下限、倍率与专属恩赐在规则组「命运赌坊」中配置。'
          : '读取「波次编排」逐波出怪；「命运赌坊」规则组当前关闭，不会开放赌桌与老虎机，按普通波次玩法运行，可在规则组中开启。';
      case 'bossrush': {
        const brGroup = rules.bossRush.enabled;
        const brBlessing = brGroup ? rules.bossRush.blessingEnabled : rules.bossRushBlessingEnabled;
        return brBlessing
          ? '与波次远征一致逐波推进，但每一波都应安排首领；若当前波次与首领连战不匹配，可在上方一键生成四波首领连战编排。击败首领按比例回复生命并必得随机连战祝福，HUD 会记录连胜层数。'
          : '与波次远征一致逐波推进，但每一波都应安排首领；若当前波次与首领连战不匹配，可在上方一键生成四波首领连战编排。击败首领按比例回复生命（连战祝福已关闭，不再弹出祝福或显示连胜层数）。';
      }
      case 'defense': {
        // 塔防建造模式击杀首领永不修复核心，清波回复只看塔防清波回复与节奏规则清波回复的叠加；旧炮塔防御才受核心修复开关控制。
        if (rules.tower.enabled && isTowerBuildPath(rules.tower.path)) {
          const healOnClear =
            rules.tower.coreHealOnClearPct > 0 || (isRuleGroupActive(rules, 'pacing') && rules.pacing.clearHealPct > 0);
          // 按实际启用塔种动态列出可建防御塔，默认四种或自定义数量不再写死为六种。
          const towerKinds = rules.tower.enabledKinds.map((kind) => ruleOptionLabel(kind)).join(' / ');
          const buildText = towerKinds ? `选用 ${towerKinds}（共 ${rules.tower.enabledKinds.length} 种）自由布防` : '自由布防';
          return healOnClear
            ? `读取「波次编排」：敌人沿路径冲向中央核心，核心生命归零或主角倒下都会失败；在发光建塔点${buildText}，清波会按配置比例回复核心。`
            : `读取「波次编排」：敌人沿路径冲向中央核心，核心生命归零或主角倒下都会失败；在发光建塔点${buildText}，核心不会通过清波自动回复。`;
        }
        // 旧炮塔防御：核心修复关闭时若配置了核心每秒回复，仍会按该比例自然恢复，不能笼统称核心不会自动回复。
        // 使用一位小数展示比例，避免 0.5% 被取整成 1% 或小于 0.5% 被误判为不会回复。
        const regen = Math.max(0, rules.coreRegen);
        const regenPct = Math.round(regen * 1000) / 10;
        if (rules.coreRepairEnabled) {
          return regen > 0
            ? `读取「波次编排」：敌人会优先冲向中央核心，核心生命归零或主角倒下都会失败；按「防御塔数量」自动布置防御塔协防，清波与击杀首领可修复核心，另按每秒 ${regenPct}% 上限持续回复核心。`
            : '读取「波次编排」：敌人会优先冲向中央核心，核心生命归零或主角倒下都会失败；按「防御塔数量」自动布置防御塔协防，清波与击杀首领可修复核心。';
        }
        return regen > 0
          ? `读取「波次编排」：敌人会优先冲向中央核心，核心生命归零或主角倒下都会失败；按「防御塔数量」自动布置防御塔协防，核心修复已关闭，仅按核心每秒回复 ${regenPct}% 生命恢复。`
          : '读取「波次编排」：敌人会优先冲向中央核心，核心生命归零或主角倒下都会失败；按「防御塔数量」自动布置防御塔协防，核心修复已关闭，核心受损后不会自动回复。';
      }
      case 'survival':
        return rules.survivalTimeline.enabled
          ? '不按波次推进：从「波次编排」中提取全部普通怪物作为怪物池并按进度持续强化；时间轴开启后按进度点触发空投补给（可选回复、护盾或强化）、精英潮预警与带缺口的环形弹幕，具体进度点与数值在「生存时间轴」规则组中配置。'
          : '不按波次推进：从「波次编排」中提取全部普通怪物作为怪物池，按生存进度随机抽取并持续强化；空投补给间隔、血包数量、精英潮进度与同屏上限均可配置，环形弹幕与扇形齐射交替压制。';
      case 'bounty':
        return rules.extraction.enabled
          ? '搜打撤：读取「波次编排」普通怪物作为突袭怪物池；在突袭时限内搜刮物资、击杀悬赏目标并抵达撤离点读条撤离，累计成功撤离达到目标次数通关，阵亡或超时按背包估值结算失败。'
          : '按契约轮次读取「波次编排」对应波次的出怪类型作为怪物池；契约词缀池数量与词缀强度可配置，击杀全部目标后掉落金币与高稀有装备，目标全灭后进入下一份契约。';
      case 'escort':
        return '不逐波清场：灵火沿固定路线前进，敌人会绕过主角直扑灵火；出怪种类从「波次编排」的普通怪物中按路程进度解锁，护送时长、灵火生命与出怪节奏可配置，灵火走完全程即获胜。';
      case 'capture':
        return rules.captureScore.enabled
          ? '据点分数：在「波次编排」出怪基础上按据点计分推进——站进阵眼读条占领，已占据点每秒得分，达到目标分即获胜；时限到达按规则进入加时或判负，双阵加成与首领登场按规则组参数结算。'
          : '限时占领：站进阵眼读条占领，范围内有存活敌人时进入争夺状态暂停读条，离开则进度缓慢回落；出怪种类从「波次编排」的普通怪物中按进度解锁，限时内占领全部据点即获胜。';
      case 'gate':
        return rules.gateDraft.enabled
          ? `与波次远征一致逐波出怪，但每清完一波都会开启命运之门 ${rules.gateChoices} 选一，并可在波次编排中为各波指定事件与旁白；规则组「命运之门强化」可配置跳过、刷新、放逐、必出恩赐与共鸣恩赐。`
          : `与波次远征一致逐波出怪，但每清完一波都会从命运之门池中 ${rules.gateChoices} 选一（恩赐、金币、治疗、装备、攻击、生命${rules.gateCurseEnabled ? '或血誓诅咒' : ''}），并可在波次编排中为各波指定事件与旁白。`;
      case 'challenge':
        return rules.challengeScore.enabled
          ? '读取「波次编排」：倒计时内逐波清怪，清空最后一波即通关；规则组「沙漏评分」默认按时间、生存、连击、无伤全清综合评定 S / A / B / C / D 评级（可切换纯时间评级），连击倍率与里程碑按规则组参数生效。'
          : '读取「波次编排」：倒计时内逐波清怪，清空最后一波即通关并按剩余时间比例评定 S / A / B / C 评级；倒计时归零或角色倒下即失败。在每日挑战中，挑战词缀会与当日每日词缀叠加生效；普通挑战仅启用所选挑战词缀。最高评级与最快通关用时写入本地战绩。';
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

  // 构建「首领设计」分区，覆盖全部首领及其行为模型、故事与登场台词。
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
    wrap.append(this.card(`精英词缀（${ELITE_AFFIXES.length} 种）`, '精英怪物随机携带，可用「精英词缀」开关整体关闭。', eliteBox));
    wrap.append(
      this.card(
        `每日挑战词缀（${DAILY_MODIFIERS.length} 条）`,
        `每日挑战每天按日期固定抽取若干条词缀（非挑战玩法固定抽取 2 条；挑战模式开启沙漏评分后按规则组数量抽取，默认 3 条），标题页与结算页会展示当日词缀；这 ${DAILY_MODIFIERS.length} 条同时也是「挑战」玩法可选的挑战词缀池（最多同时启用 ${CHALLENGE_MODIFIER_LIMIT} 条），每日挑战中两类词缀叠加生效。`,
        dailyBox,
      ),
    );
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
        : effect.kind === 'rule'
          ? { kind: 'rule', key: effect.key, value }
          : { kind: 'special', key: effect.key, value };
    this.touch();
  }

  // 汇总恩赐主效果与附加效果（extraEffects）的展示文案，供编辑卡片与「同步说明」共用。
  private boonEffectSummary(boon: Pick<BoonDef, 'effect' | 'extraEffects'>): string {
    const parts = [defaultEffectText(boon.effect)];
    for (const extra of boon.extraEffects ?? []) parts.push(defaultEffectText(extra));
    return parts.join('；');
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
      // 规则型恩赐（effect.kind === 'rule'）来自模板专属恩赐与共鸣恩赐，效果键不在平铺预设表中，改为只读展示。
      const isRuleEffect = boon.effect.kind === 'rule';
      const fullEffectText = this.boonEffectSummary(boon);
      const extraEffects = boon.extraEffects ?? [];
      const preset = isRuleEffect ? null : BOON_EFFECT_PRESETS.find((item) => item.id === effectPresetId(boon.effect)) ?? BOON_EFFECT_PRESETS[0];
      const presetOptions = BOON_EFFECT_PRESETS.map((item) => ({ value: item.id, label: item.label }));
      const bigStat = boon.effect.kind === 'stat' && (boon.effect.key === 'maxHp' || boon.effect.key === 'attack' || boon.effect.key === 'defense');
      const valueField = preset
        ? preset.unit === 'percent'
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
            })
        : null;
      // 规则型恩赐以只读信息块替代效果下拉与数值输入，避免误把规则键写回平铺预设表。
      const ruleInfo = el('div', 'lc-field lc-field-wide lc-rule-boon-info');
      ruleInfo.append(
        el('div', 'lc-field-label', '恩赐效果（规则型 · 只读）'),
        el('div', 'lc-rule-boon-text', defaultEffectText(boon.effect)),
        el('div', 'lc-rule-boon-key', `规则键：${boon.effect.kind === 'rule' ? boon.effect.key : ''} · 数值：${boon.effect.value}`),
        el('span', 'lc-field-hint', '规则型恩赐效果由模板专属机制定义，可在「玩法规则」分区调整对应规则组参数；此处仅可编辑名称、文案与叠加上限。'),
      );
      // 附加效果来自共鸣恩赐或模板专属恩赐的 extraEffects，只读展示并参与「同步说明」。
      const extraInfo = (() => {
        if (extraEffects.length === 0) return null;
        const wrap = el('div', 'lc-field lc-field-wide lc-rule-boon-info');
        wrap.append(
          el('div', 'lc-field-label', '附加效果（只读）'),
          el('div', 'lc-rule-boon-text', extraEffects.map((extra) => defaultEffectText(extra)).join('；')),
          el('span', 'lc-field-hint', '附加效果随主效果一同生效，此处仅作展示。'),
        );
        return wrap;
      })();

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
          boon.desc = this.boonEffectSummary(boon);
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

      const basicFields: HTMLElement[] = [
        textField({ label: '名称', value: boon.name, maxLength: 16, onInput: (v) => { boon.name = v; this.touch(); } }),
        textField({ label: '字形', value: boon.glyph, maxLength: 2, hint: '升级卡片上的单字徽记', onInput: (v) => { boon.glyph = v; this.touch(); } }),
        colorField({ label: '主题色', value: boon.color, onChange: (v) => { boon.color = v; this.touch(); } }),
        numberField({ label: '最大叠加', value: boon.maxStacks, min: 1, max: 20, step: 1, unit: '层', onChange: (v) => { boon.maxStacks = Math.round(v); this.touch(); } }),
      ];
      if (isRuleEffect) {
        basicFields.push(ruleInfo);
      } else if (preset && valueField) {
        basicFields.push(
          selectField({
            label: '恩赐效果',
            value: preset.id,
            options: presetOptions,
            wide: true,
            onChange: (value) => {
              const next = BOON_EFFECT_PRESETS.find((item) => item.id === value) ?? BOON_EFFECT_PRESETS[0];
              const oldDesc = boon.desc;
              const oldDefault = this.boonEffectSummary(boon);
              const effect = next.make(next.defaultValue);
              boon.effect = effect;
              if (!oldDesc || oldDesc === oldDefault) boon.desc = this.boonEffectSummary(boon);
              this.touch();
              this.renderSection(true);
            },
          }),
          valueField,
        );
      }
      if (extraInfo) basicFields.push(extraInfo);
      basicFields.push(
        textField({
          label: '效果说明',
          value: boon.desc,
          maxLength: 160,
          wide: true,
          hint: isRuleEffect ? '显示在升级三选一卡片上，可点击卡片右上角「同步说明」按规则效果重写' : '显示在升级三选一卡片上，可点击卡片右上角「同步说明」按效果重写',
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
      );

      const card = this.card(
        `恩赐 ${index + 1} · ${boon.name || '未命名'}`,
        `编号：${boon.id} · 当前效果：${fullEffectText}${isRuleEffect ? ' · 规则型（只读效果）' : ''}`,
        this.grid(...basicFields),
        actions,
      );
      wrap.append(card);
    });
    return wrap;
  }

  // 构建「牌组内容」分区：编辑尖塔牌组玩法的卡池、起始牌组、意图敌人与首领；非牌组玩法下给出提示。
  private buildDeckSection(): HTMLElement {
    const wrap = el('div', 'lc-cards');
    if (this.config.rules.mode !== 'deck') {
      wrap.append(
        this.card(
          '牌组内容',
          '当前玩法类型不是「尖塔牌组」，此分区配置不会在运行期生效。',
          el('p', 'lc-deck-offmode', '前往「玩法规则」将玩法类型切换为「尖塔牌组」后，即可编辑卡池、起始牌组、意图敌人与首领。'),
        ),
      );
      return wrap;
    }
    const deck = this.config.deck;
    const rarityLabels: Record<DeckCardDef['rarity'], string> = { 0: '普通', 1: '稀有', 2: '史诗' };
    const typeLabels: Record<DeckCardDef['type'], string> = { attack: '攻击', skill: '技能', power: '能力', status: '状态', curse: '诅咒' };
    const targetLabels: Record<DeckCardDef['target'], string> = { enemy: '单体敌人', all: '全体敌人', self: '自身', none: '无目标' };

    // 起始牌组条目编辑：选择卡牌编号与张数，删除行；每次改动同步统计与规则张数提示。
    const startingCardBody = el('div', 'lc-deck-starting');
    const totalEl = el('div', 'lc-deck-total');
    // 规则起始牌组张数允许 1–1200，与规则元数据范围保持一致，避免小/大起始牌组无法同步。
    const clampStartingDeckTotal = (value: number): number => Math.min(1200, Math.max(1, value));
    const syncSizeBtn = button('同步起始张数', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      const total = deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
      this.config.rules.deck.startingDeckSize = clampStartingDeckTotal(total);
      this.touch();
      refreshStartingMeta();
      this.toast(`已将规则起始牌组张数同步为 ${this.config.rules.deck.startingDeckSize} 张`);
    });
    const startingHead = el('div', 'lc-deck-starting-head');
    startingHead.append(totalEl, syncSizeBtn);
    startingCardBody.append(startingHead);
    const refreshStartingMeta = (): void => {
      const total = deck.startingDeck.reduce((sum, entry) => sum + entry.count, 0);
      const target = this.config.rules.deck.startingDeckSize;
      totalEl.textContent = `起始牌组共 ${total} 张 · 规则设定起始张数 ${target} 张${total === target ? '（一致）' : '（不一致，建议同步）'}`;
      totalEl.classList.toggle('lc-deck-mismatch', total !== target);
      syncSizeBtn.style.display = total === target ? 'none' : '';
      syncSizeBtn.textContent = `同步为 ${clampStartingDeckTotal(total)} 张`;
    };
    deck.startingDeck.forEach((entry, index) => {
      const row = el('div', 'lc-deck-start-row');
      row.dataset.index = String(index);
      const cardSelect = selectField({
        label: `起始条目 ${index + 1} · 卡牌`,
        value: entry.cardId,
        options: deck.cards.map((card) => ({ value: card.id, label: `${card.name || '未命名'}（${card.id}）` })),
        onChange: (value) => {
          entry.cardId = value;
          this.touch();
        },
      });
      cardSelect.classList.add('lc-deck-start-select');
      const countField = numberField({
        label: '张数',
        value: entry.count,
        min: 1,
        max: 30,
        step: 1,
        unit: '张',
        onChange: (value) => {
          entry.count = Math.round(value);
          this.touch();
          refreshStartingMeta();
        },
      });
      countField.classList.add('lc-deck-start-count');
      const removeBtn = button('删除', 'lc-icon-btn lc-icon-btn-danger', () => {
        if (deck.startingDeck.length <= 1) {
          this.toast('至少保留一条起始牌组条目');
          return;
        }
        deck.startingDeck.splice(index, 1);
        this.touch();
        this.renderSection(true);
      });
      row.append(cardSelect, countField, removeBtn);
      startingCardBody.append(row);
    });
    const addEntryBtn = button('添加条目', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      if (deck.startingDeck.length >= 40) {
        this.toast('起始牌组最多 40 条条目');
        return;
      }
      const used = new Set(deck.startingDeck.map((entry) => entry.cardId));
      const pick = deck.cards.find((card) => !used.has(card.id)) ?? deck.cards[0];
      deck.startingDeck.push({ cardId: pick.id, count: 1 });
      this.touch();
      this.renderSection(true);
    });
    refreshStartingMeta();
    wrap.append(
      this.card(
        '起始牌组',
        '开局抽牌堆由起始牌组按条目展开；总张数建议与「玩法规则 → 规则组 → 牌组战斗 → 起始牌组张数」保持一致，体检会自动提示或修复。',
        startingCardBody,
        [addEntryBtn],
      ),
    );

    // 卡池编辑：每张卡牌折叠为一行，展开后可编辑基础信息、数值与文案；升级增量只读展示。
    // 卡牌数值编辑项：只列出牌组引擎实际读取的数值键（values.wound 仅保留在类型与归一化白名单中，不在编辑器暴露）。
    const deckValueDefs: Array<{ key: 'damage' | 'hits' | 'block' | 'draw' | 'energy' | 'heal' | 'strength' | 'vulnerable' | 'weak' | 'burn' | 'special'; label: string }> = [
      { key: 'damage', label: '伤害' },
      { key: 'hits', label: '攻击次数' },
      { key: 'block', label: '格挡' },
      { key: 'draw', label: '抽牌' },
      { key: 'energy', label: '能量' },
      { key: 'heal', label: '回复' },
      { key: 'strength', label: '力量' },
      { key: 'vulnerable', label: '易伤' },
      { key: 'weak', label: '虚弱' },
      { key: 'burn', label: '灼烧' },
      { key: 'special', label: '特殊值' },
    ];
    const deltaLabels: Record<string, string> = {
      cost: '费用',
      damage: '伤害',
      hits: '攻击次数',
      block: '格挡',
      draw: '抽牌',
      energy: '能量',
      heal: '回复',
      strength: '力量',
      vulnerable: '易伤',
      weak: '虚弱',
      burn: '灼烧',
      special: '特殊值',
    };
    const cardsWrap = el('div', 'lc-deck-cards');
    deck.cards.forEach((card, index) => {
      const details = el('details', 'lc-deck-card-editor');
      details.dataset.cardId = card.id;
      const summary = el('summary', 'lc-deck-card-summary');
      const dot = el('span', 'lc-deck-card-dot');
      dot.style.background = hexColor(card.color);
      const nameSpan = el('span', 'lc-deck-card-name', card.name || '未命名');
      const metaSpan = el('span', 'lc-deck-card-meta');
      const refreshMeta = (): void => {
        metaSpan.textContent = `${rarityLabels[card.rarity]} · ${typeLabels[card.type]} · ${targetLabels[card.target]} · 费用 ${card.cost === 'X' ? 'X' : card.cost}`;
        dot.style.background = hexColor(card.color);
      };
      refreshMeta();
      summary.append(dot, nameSpan, metaSpan, el('span', 'lc-deck-card-id', card.id));
      details.append(summary);

      const fields: HTMLElement[] = [
        textField({
          label: '编号（只读）',
          value: card.id,
          readOnly: true,
          mono: true,
          onInput: () => {},
        }),
        colorField({
          label: '主色',
          value: card.color,
          onChange: (value) => {
            card.color = value;
            refreshMeta();
            this.touch();
          },
        }),
        textField({
          label: '名称',
          value: card.name,
          maxLength: 16,
          onInput: (value) => {
            card.name = value;
            nameSpan.textContent = value || '未命名';
            this.touch();
          },
        }),
        textField({
          label: '字形',
          value: card.glyph,
          maxLength: 2,
          hint: '卡面中央单字徽记',
          onInput: (value) => {
            card.glyph = value;
            this.touch();
          },
        }),
        selectField({
          label: '稀有度',
          value: String(card.rarity),
          options: [0, 1, 2].map((value) => ({ value: String(value), label: rarityLabels[value as DeckCardDef['rarity']] })),
          onChange: (value) => {
            card.rarity = Math.min(2, Math.max(0, Math.round(Number(value)))) as DeckCardDef['rarity'];
            refreshMeta();
            this.touch();
          },
        }),
        selectField({
          label: '类型',
          value: card.type,
          options: (Object.keys(typeLabels) as DeckCardDef['type'][]).map((value) => ({ value, label: typeLabels[value] })),
          onChange: (value) => {
            card.type = value as DeckCardDef['type'];
            refreshMeta();
            this.touch();
          },
        }),
        selectField({
          label: '目标',
          value: card.target,
          options: (Object.keys(targetLabels) as DeckCardDef['target'][]).map((value) => ({ value, label: targetLabels[value] })),
          onChange: (value) => {
            card.target = value as DeckCardDef['target'];
            refreshMeta();
            this.touch();
          },
        }),
        selectField({
          label: '费用',
          value: String(card.cost),
          options: ['0', '1', '2', '3', '4', '5', 'X'].map((value) => ({ value, label: value === 'X' ? 'X（本回合耗尽）' : `${value} 费` })),
          onChange: (value) => {
            card.cost = value === 'X' ? 'X' : Number(value);
            refreshMeta();
            this.touch();
          },
        }),
        textAreaField({
          label: '卡牌说明',
          value: card.desc,
          rows: 2,
          maxLength: 160,
          wide: true,
          onInput: (value) => {
            card.desc = value;
            this.touch();
          },
        }),
        textField({
          label: '风味文案',
          value: card.flavor,
          maxLength: 120,
          wide: true,
          onInput: (value) => {
            card.flavor = value;
            this.touch();
          },
        }),
      ];
      const values = card.values as unknown as Record<string, number | undefined>;
      for (const def of deckValueDefs) {
        fields.push(
          numberField({
            label: def.label,
            value: typeof values[def.key] === 'number' ? (values[def.key] as number) : 0,
            min: 0,
            max: 9999,
            step: 1,
            onChange: (value) => {
              values[def.key] = Math.round(value);
              this.touch();
            },
          }),
        );
      }
      const delta = card.values.upgradeDelta;
      if (delta && Object.keys(delta).length > 0) {
        const parts = Object.entries(delta)
          .filter(([, value]) => typeof value === 'number')
          .map(([key, value]) => `${deltaLabels[key] ?? key} ${(value as number) >= 0 ? '+' : ''}${value}`);
        if (parts.length > 0) {
          fields.push(el('div', 'lc-field lc-field-wide lc-deck-delta', `升级增量（只读）：${parts.join(' · ')}`));
        }
      }
      details.append(this.grid(...fields));
      const actionsRow = el('div', 'lc-deck-card-actions');
      const deleteCardBtn = button('删除卡牌', 'lc-btn lc-btn-ghost lc-btn-mini lc-deck-delete', () => {
        if (deck.cards.length <= 1) {
          this.toast('至少保留一张卡牌');
          return;
        }
        deck.cards.splice(index, 1);
        // 清理起始牌组对已删除卡牌的引用，若因此清空则补回第一张卡牌 5 张。
        const kept = deck.startingDeck.filter((entry) => entry.cardId !== card.id);
        deck.startingDeck = kept.length > 0 ? kept : [{ cardId: deck.cards[0].id, count: 5 }];
        this.touch();
        this.renderSection(true);
        this.toast(`已删除卡牌「${card.name || card.id}」`);
      });
      actionsRow.append(deleteCardBtn);
      details.append(actionsRow);
      cardsWrap.append(details);
    });
    const addCardBtn = button('新增卡牌', 'lc-btn lc-btn-primary lc-btn-mini', () => {
      if (deck.cards.length >= 80) {
        this.toast('卡池最多 80 张卡牌');
        return;
      }
      const baseId = `card-${Date.now().toString(36)}`;
      let id = baseId;
      let suffix = 2;
      while (deck.cards.some((card) => card.id === id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }
      deck.cards.push({
        id,
        name: '新卡牌',
        glyph: '牌',
        color: 0xd9a441,
        rarity: 0,
        type: 'attack',
        cost: 1,
        target: 'enemy',
        values: { damage: 6 },
        desc: '造成 6 点伤害。',
        flavor: '',
      });
      this.touch();
      this.renderSection(true);
      this.toast('已新增卡牌，展开后可编辑数值与说明');
    });
    wrap.append(
      this.card(
        '卡池',
        `共 ${deck.cards.length} 张卡牌（上限 80 张）。展开卡牌可编辑名称、稀有度、类型、费用、目标、文案与 12 项扩展数值；升级增量由引擎按卡牌类型推导，这里只读展示。`,
        cardsWrap,
        [addCardBtn],
      ),
    );

    // 意图敌人与首领：名称、生命、阶段阈值可编辑，意图循环以只读摘要展示。
    const enemyGrid = el('div', 'lc-subgrid');
    deck.enemies.forEach((enemy) => {
      enemyGrid.append(
        this.subcard(
          `敌人 · ${enemy.name || enemy.id}`,
          textField({ label: '编号（只读）', value: enemy.id, readOnly: true, mono: true, onInput: () => {} }),
          textField({ label: '名称', value: enemy.name, maxLength: 16, onInput: (value) => { enemy.name = value; this.touch(); } }),
          numberField({ label: '生命', value: enemy.hp, min: 1, max: 99999, step: 1, unit: '点', onChange: (value) => { enemy.hp = Math.round(value); this.touch(); } }),
          textField({ label: '意图循环（只读）', value: formatDeckIntents(enemy.intents), readOnly: true, wide: true, onInput: () => {} }),
        ),
      );
    });
    wrap.append(
      this.card(
        '意图敌人',
        `共 ${deck.enemies.length} 名普通敌人（上限 40 名）。意图循环决定每回合的攻防行动序列，当前以只读摘要展示，可在 JSON 配置中精细调整。`,
        enemyGrid,
      ),
    );

    const bossGrid = el('div', 'lc-subgrid');
    deck.bosses.forEach((boss) => {
      bossGrid.append(
        this.subcard(
          `首领 · ${boss.name || boss.id}`,
          textField({ label: '编号（只读）', value: boss.id, readOnly: true, mono: true, onInput: () => {} }),
          textField({ label: '名称', value: boss.name, maxLength: 20, onInput: (value) => { boss.name = value; this.touch(); } }),
          numberField({ label: '生命', value: boss.hp, min: 1, max: 99999, step: 1, unit: '点', onChange: (value) => { boss.hp = Math.round(value); this.touch(); } }),
          percentField({
            label: '阶段 2 触发血量',
            value: boss.phase2AtPct,
            min: 10,
            max: 90,
            step: 5,
            hint: '生命降至该比例时切换至阶段 2 意图',
            onChange: (value) => {
              boss.phase2AtPct = value;
              this.touch();
            },
          }),
          textField({ label: '阶段 1 意图（只读）', value: formatDeckIntents(boss.phase1), readOnly: true, wide: true, onInput: () => {} }),
          textField({ label: '阶段 2 意图（只读）', value: formatDeckIntents(boss.phase2), readOnly: true, wide: true, onInput: () => {} }),
        ),
      );
    });
    wrap.append(
      this.card(
        '意图首领',
        `共 ${deck.bosses.length} 位首领（上限 20 位）。阶段 2 触发血量按百分比填写，阶段意图以只读摘要展示。`,
        bossGrid,
      ),
    );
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
    // 导入会整体替换配置：强制把被覆盖的当前草稿记入历史，并透传历史/快照异常提示。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong } = this.persistDraftWithRecovery(true);
    this.updateTopMeta();
    this.refreshStats();
    this.refreshValidation();
    if (this.exportArea) this.exportArea.value = this.exportText();
    setMessage(
      saved
        ? `导入成功：${this.config.meta.title}（${this.config.meta.id}） · ${this.config.waves.length} 波 · ${this.config.boons.length} 项恩赐${recoveryNote ? `（${recoveryNote}）` : ''}`
        : `已读取配置：${this.config.meta.title}（${this.config.meta.id}），但草稿保存失败，${recoveryNote}`,
      saved,
    );
    this.setStatus(
      saved ? `草稿已更新${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}` : `导入配置写入失败 · ${recoveryNote}`,
      saved ? 'saved' : 'error',
    );
    this.toast(
      saved
        ? `导入成功，草稿与预览已更新${recoveryNote ? `（${recoveryNoteLong}）` : ''}`
        : `已导入配置，但草稿保存失败，${recoveryNoteLong}`,
      saved ? (recoveryNote ? 3600 : undefined) : 3600,
    );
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
    const saved = this.projectId
      ? updateProjectHistoryEntry(this.projectId, entry.at, patch)
      : updateDraftHistoryEntry(entry.at, patch);
    // 写入失败时先回滚内存兜底再重绘，避免界面显示未落盘的备注/固定状态与失败提示矛盾。
    if (!saved) {
      rollbackHistoryMemory(this.projectId);
      this.renderSection(true);
      this.toast('历史版本更新失败，可能存储空间不足或该版本已不存在', 3600);
      return;
    }
    this.renderSection(true);
    if (patch.pinned !== undefined) this.toast(patch.pinned ? '已固定该版本，不会被自动清理' : '已取消固定');
    else this.toast(patch.note ? '已保存版本备注' : '已清除版本备注');
  }

  // 将选中的历史快照恢复为当前草稿，先落盘当前草稿使其进入历史。
  private restoreHistory(entry: ConfigHistoryEntry): void {
    this.flushSave();
    const title = entry.config.meta.title || '未命名作品';
    if (!window.confirm(`恢复到「${title}」的历史版本？当前草稿会先记入历史，之后仍可找回。`)) return;
    // 替换前显式把当前草稿记入历史（跳过冷却）：写入失败则中止恢复并保留当前草稿，兑现确认框中的可找回承诺。
    if (!recordDraftSnapshotToHistory(this.config, this.projectId)) {
      this.setStatus('恢复历史版本失败 · 当前草稿未能记入历史', 'error');
      this.toast('当前草稿未能记入历史，已取消恢复；请检查存储空间后重试', 3600);
      return;
    }
    this.replaceConfig(normalizeGameConfig(entry.config, this.projectId ?? undefined));
    this.openWaves = new Set<number>([0]);
    // 恢复后的草稿强制写入并记录上一版本（正常情况下与预记录内容相同，去重不会产生重复快照）。
    const { saved, note: recoveryNote, noteLong: recoveryNoteLong, historyRecorded } = this.persistDraftWithRecovery(true);
    this.updateTopMeta();
    this.refreshStats();
    this.setStatus(
      saved
        ? historyRecorded
          ? `已恢复历史版本${recoveryNote ? `（${recoveryNote}）` : ''} · ${clockText()}`
          : '已恢复历史版本 · 历史快照写入失败'
        : `已恢复历史版本 · 草稿保存失败，${recoveryNote}`,
      saved && historyRecorded ? 'saved' : 'error',
    );
    this.renderSection(true);
    this.refreshPreview();
    this.toast(
      saved
        ? !historyRecorded
          ? `已恢复历史版本，当前草稿已预记入历史，但恢复后的草稿未能再入历史（${recoveryNoteLong}）；可用 Ctrl+Z 撤销找回上一版后立即导出`
          : recoveryNote
            ? `已恢复历史版本，当前草稿已记入历史（${recoveryNoteLong}）`
            : '已恢复历史版本，当前草稿已记入历史'
        : `已恢复历史版本，但草稿保存失败，${recoveryNoteLong}`,
      saved && historyRecorded && !recoveryNote ? undefined : 3600,
    );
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
        ? rules.tower.enabled && isTowerBuildPath(rules.tower.path)
          ? `核心 ${rules.coreHp} · 建塔点 ${rules.tower.spotCount} 个`
          : `核心 ${rules.coreHp} · 防御塔 ${rules.towerCount} 座`
        : rules.mode === 'survival'
          ? `生存 ${rules.survivalSeconds} 秒`
          : rules.mode === 'bounty'
            ? rules.extraction.enabled
              ? `撤离目标 ${rules.extraction.raidsToWin} 次`
              : `${rules.bountyContracts} 份契约`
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
