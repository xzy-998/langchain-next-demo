import '../editor/editor.css';
import './studio.css';
import {
  GAME_TEMPLATES,
  buildGameFromTemplate,
  defaultTitleForTemplate,
  getGameTemplate,
} from './templates.ts';
import type { GameTemplate, TemplateFeatureId, TemplateId, TemplatePillar } from './templates.ts';
import { RULE_GROUPS, isRuleGroupActive } from '../game/rule-meta.ts';
import { isTowerBuildPath } from '../game/towers.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { BUILTIN_EXAMPLES, type BuiltinExample } from './examples.ts';
import { resolveAppQuery } from '../game/routes.ts';
import { GAMEPLAY_MODES, getGameplayMode, modeLabel } from '../game/modes.ts';
import { parseGameConfig, stringifyGameConfig } from '../game/schema.ts';
import {
  applyBackup,
  backupFileName,
  createBackup,
  lastAutoBackupAt,
  parseBackup,
  runAutoBackup,
  stringifyBackup,
} from '../game/backup.ts';
import { summarizeIssues, validateGameConfig } from '../game/validate.ts';
import {
  createProjectRecord,
  deleteProject,
  loadActiveConfig,
  loadProjectDraft,
  loadProjectIndex,
  publishProject,
  removeProjectIndexEntry,
  saveProjectDraft,
} from '../game/storage.ts';
import type { ProjectMeta } from '../game/storage.ts';
import type { GameConfig, GameplayMode, ThemeConfig } from '../game/types.ts';
import { exportGameHtml, formatFileSize } from '../game/html-export.ts';
import {
  DEFAULT_CONTROL_PREFS,
  getDesktopAppInfo,
  getDesktopStorageInfo,
  getStorageUsage,
  listDesktopBackups,
  openDesktopBackupDirAsync,
  openDesktopDataDirAsync,
  readDesktopBackup,
  resetDesktopDataDir,
  saveControlPrefs,
  saveTextFile,
  switchDesktopDataDir,
} from '../game/prefs.ts';
import { append, button, el, hexColor } from '../editor/dom.ts';

const TEMPLATE_THEME_INDEX: Record<TemplateId, number> = {
  standard: 0,
  endless: 3,
  bossrush: 1,
  horde: 2,
  defense: 0,
  survival: 2,
  bounty: 2,
  escort: 0,
  capture: 4,
  gate: 4,
  challenge: 2,
  twinboss: 1,
  elitecarnival: 4,
  cursetrial: 4,
  siege: 2,
  gamble: 3,
  deck: 4,
  blank: 0,
};

// 获取模板默认主题在预设列表中的下标。
function templateThemeIndex(id: TemplateId): number {
  return TEMPLATE_THEME_INDEX[id] ?? 0;
}

// 取模板默认主题的主强调色，用于模板卡片与向导选项的点缀色。
function templateAccent(template: GameTemplate): string {
  if (template.id === 'blank') return '#d8ccb5';
  const preset = THEME_PRESETS[templateThemeIndex(template.id)];
  return hexColor(preset.theme.accent);
}

// 生成作品卡片与向导中使用的模板来源标签。
function templateChipLabel(template: GameTemplate | undefined): string {
  if (!template) return '导入作品';
  return template.id === 'blank' ? '空白骨架' : `${template.name}模板`;
}

/** 模板支柱的中文短标签：用于模板卡片筛选与卡片上的分类标注。 */
const PILLAR_LABELS: Record<TemplatePillar, string> = {
  standard: '标准远征',
  endless: '无尽轮回',
  horde: '千军割草',
  bossrush: '首领连战',
  tower: '核心塔防',
  towerSiege: '攻城塔防',
  survival: '绝境求生',
  extraction: '搜打撤',
  escort: '灵火护送',
  capture: '据点争夺',
  draft: '命运之门',
  challenge: '沙漏试炼',
  twinboss: '双王轮影',
  elite: '精英狂欢',
  curse: '诅咒试炼',
  gamble: '命运赌坊',
  deck: '尖塔牌组',
  sandbox: '空白沙盒',
};

/** 模板推荐预设的中文标签。 */
const PRESET_LABELS: Record<GameTemplate['recommendedPreset'], string> = {
  balanced: '均衡推荐',
  relaxed: '轻松上手',
  hardcore: '硬核挑战',
};

// 由规则组元数据与三项非规则组能力拼出模板特征的中文标签，供卡片与向导展示。
const FEATURE_LABELS: Record<TemplateFeatureId, string> = (() => {
  const base = {} as Record<TemplateFeatureId, string>;
  for (const group of RULE_GROUPS) base[group.id] = group.name;
  base.bossPhase2 = '首领阶段 2';
  base.newEnemies = '专属怪物与首领';
  base.exclusiveBoons = '专属恩赐';
  return base;
})();

// 将模板特征编号转换为去重后的中文标签列表，保持模板声明的顺序。
function templateFeatureLabels(template: GameTemplate): string[] {
  const labels: string[] = [];
  for (const id of template.features) {
    const label = FEATURE_LABELS[id] ?? id;
    if (!labels.includes(label)) labels.push(label);
  }
  return labels;
}

// 将大数字压缩为便于海报与卡片展示的紧凑文本。
function compactNumber(value: number): string {
  if (value >= 100000) return `${Math.round(value / 1000) / 10}万`;
  if (value >= 10000) return `${Math.round(value / 1000) / 10}k`;
  return String(Math.round(value));
}

// 将主题色写入 CSS 变量，驱动作品海报与实时预览的渐变背景。
function paintPoster(node: HTMLElement, theme: ThemeConfig): void {
  node.style.setProperty('--poster-bg', hexColor(theme.background));
  node.style.setProperty('--poster-accent', hexColor(theme.accent));
  node.style.setProperty('--poster-bright', hexColor(theme.accentBright));
  node.style.setProperty('--poster-ember', hexColor(theme.ember));
}

// 取作品标题首字作为海报字形，标题为空时回退到模板字形。
function titleGlyph(title: string, fallback: string): string {
  const chars = Array.from(title.trim());
  return chars[0] ?? fallback;
}

// 按完整码点截断文本，使结果不超过 maxUnits 个 UTF-16 单元，避免把 emoji 等代理对切成孤立代理字符。
function truncateByCodePoint(text: string, maxUnits: number): string {
  let result = '';
  let units = 0;
  for (const ch of Array.from(text)) {
    if (units + ch.length > maxUnits) break;
    result += ch;
    units += ch.length;
  }
  return result;
}

// 统计配置中全部首领出场次数。
function countBossEntries(config: GameConfig): number {
  let total = 0;
  for (const wave of config.waves) {
    for (const entry of wave.entries) {
      if (entry.type.startsWith('boss-')) total += 1;
    }
  }
  return total;
}

// 根据玩法类型与配置生成海报、作品卡片与向导预览共用的四项核心指标。
function modeStats(config: GameConfig): Array<{ value: string; label: string }> {
  const rules = config.rules;
  if (rules.mode === 'defense') {
    // 塔防建造规则组启用时以建塔点数量作为核心指标，旧配置回退防御塔座数。
    return [
      { value: String(config.waves.length), label: '波次' },
      // 与运行期 isTowerMode 口径一致：仅四条建塔路径展示建塔点，径直冲刺回退旧防御塔座数。
      rules.tower.enabled && isTowerBuildPath(rules.tower.path)
        ? { value: String(rules.tower.spotCount), label: '建塔点' }
        : { value: String(rules.towerCount), label: '防御塔' },
      { value: compactNumber(rules.coreHp), label: '核心生命' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'survival') {
    if (rules.survivalTimeline.enabled) {
      return [
        { value: String(rules.survivalSeconds), label: '生存秒数' },
        { value: String(rules.survivalTimeline.supplyAtPct.length), label: '补给节点' },
        { value: String(rules.survivalTimeline.eliteSurgeCount), label: '精英潮' },
        { value: String(config.boons.length), label: '恩赐' },
      ];
    }
    return [
      { value: String(rules.survivalSeconds), label: '生存秒数' },
      { value: String(rules.survivalInterval), label: '出怪间隔' },
      { value: String(rules.survivalBatch), label: '每轮敌潮' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'bounty') {
    // 搜打撤规则组启用时改为展示撤离目标、搜刮点与突袭时限。
    if (rules.extraction.enabled) {
      return [
        { value: String(rules.extraction.raidsToWin), label: '撤离目标' },
        { value: String(rules.extraction.lootPoints), label: '搜刮点' },
        { value: String(rules.extraction.raidSeconds), label: '突袭秒数' },
        { value: String(config.boons.length), label: '恩赐' },
      ];
    }
    return [
      { value: String(rules.bountyContracts), label: '契约' },
      { value: String(rules.bountyTargets), label: '每轮目标' },
      { value: String(rules.bountySeconds), label: '单轮秒数' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'bossrush') {
    // 与运行期连战回血口径一致：连战规则组生效且开启祝福时叠加祝福额外回血。
    const brExtra =
      isRuleGroupActive(rules, 'bossRush') && rules.bossRush.blessingEnabled ? Math.max(0, rules.bossRush.blessingHealOnKillPct) : 0;
    return [
      { value: String(config.waves.length), label: '波次' },
      { value: String(countBossEntries(config)), label: '首领战' },
      { value: `${Math.round(Math.max(0, rules.bossRushHealPct + brExtra) * 100)}%`, label: '击杀回血' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'escort') {
    return [
      { value: String(rules.escortDuration), label: '护送秒数' },
      { value: compactNumber(rules.escortFlameHp), label: '灵火生命' },
      { value: String(config.waves.length), label: '怪物批次' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'capture') {
    // 据点分数规则组启用时展示目标分数与每秒得分，旧配置沿用占领与时限指标。
    if (rules.captureScore.enabled) {
      return [
        { value: String(rules.captureScore.targetScore), label: '目标分数' },
        { value: `${rules.captureScore.scorePerSecond}/s`, label: '每点得分' },
        { value: String(rules.captureTimeLimit), label: '时限秒数' },
        { value: String(config.boons.length), label: '恩赐' },
      ];
    }
    return [
      { value: String(rules.captureZones), label: '据点' },
      { value: `${rules.captureSeconds}s`, label: '单点占领' },
      { value: String(rules.captureTimeLimit), label: '时限秒数' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'gate') {
    return [
      { value: String(config.waves.length), label: '波次' },
      { value: String(rules.gateChoices), label: '每波门数' },
      { value: String(countBossEntries(config)), label: '首领战' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'challenge') {
    return [
      { value: String(rules.challengeSeconds), label: '限时秒数' },
      { value: String(config.waves.length), label: '波次' },
      { value: String(rules.challengeModifierIds.length), label: '挑战词缀' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'endless') {
    return [
      { value: '∞', label: '循环波次' },
      { value: String(config.waves.length), label: '每轮波数' },
      // 同时展示每轮追加的敌人与精英数量，避免只显示敌人增量时遗漏精英逐轮追加。
      { value: `${rules.endlessExtraPerCycle} / ${rules.endlessElitePerCycle}`, label: '每轮敌/精' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  // 牌组/赌坊规则组关闭后运行期退化为普通波次，卡片指标同步回退默认统计。
  if (rules.mode === 'gamble' && rules.gamble.enabled) {
    // 赌坊模式展示押注区间、赌桌开放间隔、老虎机节奏与倍率上限。
    return [
      { value: `${rules.gamble.betMin}–${rules.gamble.betMax}`, label: '押注金币' },
      { value: String(rules.gamble.tableInterval), label: '开桌间隔' },
      { value: String(rules.gamble.slotEveryKills), label: '老虎机击杀' },
      { value: `×${rules.gamble.multMax}`, label: '倍率上限' },
    ];
  }
  if (rules.mode === 'deck' && rules.deck.enabled) {
    // 牌组模式展示总层数、卡池规模、首领数量与当前进阶等级。
    return [
      { value: String(rules.deck.floors), label: '总层数' },
      { value: String(config.deck.cards.length), label: '卡池' },
      { value: String(config.deck.bosses.length), label: '首领' },
      { value: `A${rules.deck.ascension}`, label: '进阶等级' },
    ];
  }
  return [
    { value: String(config.waves.length), label: '波次' },
    { value: String(countBossEntries(config)), label: '首领战' },
    { value: String(config.boons.length), label: '恩赐' },
    { value: String(config.loot.rarities.length), label: '稀有度' },
  ];
}

// 将桌面端存储模式标识转换为中文说明。
function storageModeLabel(mode: string): string {
  if (mode === 'portable') return '绿色便携模式（安装目录 data）';
  if (mode === 'user') return '用户数据目录模式';
  if (mode === 'custom') return '自定义目录模式';
  return '浏览器本地存储模式';
}

// 将时间戳格式化为「年-月-日 时:分」的本地时间文本。
function formatWhen(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '—';
  const date = new Date(timestamp);
  // 超出 Date 表示范围的时间戳格式化为占位符，避免显示 NaN。
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 多作品游戏创作工坊：管理作品库、模板新建向导、发布、复制、删除与 JSON 导入。
class GameStudio {
  private readonly host: HTMLElement;
  private libraryEl!: HTMLElement;
  private libraryCountEl!: HTMLElement;
  private templatesEl!: HTMLElement;
  private templateGridEl!: HTMLElement;
  private templateFilterEl!: HTMLElement;
  private templateFilter: TemplatePillar | 'all' = 'all';
  private heroWorksEl!: HTMLElement;
  private heroPublishedEl!: HTMLElement;
  private modalHost!: HTMLElement;
  private toastEl!: HTMLElement;
  private toastTimer = 0;
  private activeDialog: HTMLElement | null = null;
  private lastFocusedBeforeModal: HTMLElement | null = null;

  constructor(host: HTMLElement) {
    this.host = host;
    this.host.classList.add('lc-host');
    document.title = '游戏工坊';
    this.buildShell();
    this.renderLibrary();
  }

  // 构建顶栏、创作首页、作品库与模板区外壳。
  private buildShell(): void {
    const root = el('div', 'lc-root st-root');

    const topbar = el('header', 'lc-topbar st-topbar');
    const brand = el('div', 'lc-brand');
    const seal = el('span', 'lc-brand-seal', '创');
    const brandText = el('div', 'lc-brand-text');
    brandText.append(
      el('div', 'lc-brand-name', '游戏工坊'),
      el('div', 'lc-brand-sub', '独立通用创作器 · 多玩法类型'),
    );
    brand.append(seal, brandText);
    const topActions = el('div', 'st-top-actions');
    topActions.append(
      button('新建作品', 'lc-btn lc-btn-primary lc-btn-mini', () => this.openWizard('blank')),
      button('导入作品 JSON', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.openImport()),
      button('备份全部', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.exportBackup()),
      button('恢复备份', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.openBackupImport()),
      button('设置', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.openSettings()),
      button('打开示例作品', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.go(this.gameUrl())),
    );
    append(topbar, brand, topActions);

    const main = el('main', 'st-main');
    main.append(this.buildHero());

    const library = el('section', 'st-section');
    const libraryHead = el('div', 'st-section-head');
    const libraryTitles = el('div', 'st-section-titles');
    libraryTitles.append(
      el('h2', 'st-section-title', '我的小游戏'),
      el('p', 'st-section-caption', '统一展示你生成的全部小游戏：可进入后台配置、试玩草稿、发布、导出运行 HTML 或删除。'),
    );
    this.libraryCountEl = el('div', 'st-section-side', '');
    append(libraryHead, libraryTitles, this.libraryCountEl);
    this.libraryEl = el('div', 'st-library');
    append(library, libraryHead, this.libraryEl);

    const examplesEl = el('section', 'st-section st-templates');
    const exampleHead = el('div', 'st-section-head');
    const exampleTitles = el('div', 'st-section-titles');
    exampleTitles.append(
      el('h2', 'st-section-title', '内置示例作品'),
      el('p', 'st-section-caption', `无需创建即可直接游玩的完整示例：覆盖全部 ${GAME_TEMPLATES.length} 套内置模板（${GAME_TEMPLATES.length - 1} 套主题模板与空白骨架）的玩法、专属规则与构筑路线，也可作为创作时的配置参考。`),
    );
    exampleHead.append(exampleTitles);
    const exampleGrid = el('div', 'st-template-grid');
    for (const example of BUILTIN_EXAMPLES) exampleGrid.append(this.buildExampleCard(example));
    append(examplesEl, exampleHead, exampleGrid);

    this.templatesEl = el('section', 'st-section st-templates');
    const templateHead = el('div', 'st-section-head');
    const templateTitles = el('div', 'st-section-titles');
    templateTitles.append(
      el('h2', 'st-section-title', '玩法模板库'),
      el('p', 'st-section-caption', '按玩法支柱挑选模板：标准远征、无尽轮回、千军割草、首领连战、塔防与攻城塔防、绝境求生、搜打撤、灵火护送、据点争夺、命运之门、沙漏试炼、双王轮影、精英狂欢、诅咒试炼、命运赌坊与尖塔牌组；也可以从「空白项目」起步，任选玩法自由搭建。'),
    );
    templateHead.append(templateTitles);
    this.templateFilterEl = el('div', 'st-template-filter');
    this.templateFilterEl.setAttribute('role', 'group');
    this.templateFilterEl.setAttribute('aria-label', '按玩法支柱筛选模板');
    this.templateGridEl = el('div', 'st-template-grid');
    append(this.templatesEl, templateHead, this.templateFilterEl, this.templateGridEl);
    this.renderTemplateCards();

    main.append(library, examplesEl, this.templatesEl);

    this.modalHost = el('div', 'st-modal-host');
    this.toastEl = el('div', 'lc-toast');
    this.toastEl.setAttribute('role', 'status');
    append(root, topbar, main, this.modalHost, this.toastEl);
    this.host.replaceChildren(root);
  }

  // 构建首页主视觉与本体作品入口卡片。
  private buildHero(): HTMLElement {
    const hero = el('section', 'st-hero');
    const copy = el('div', 'st-hero-copy');
    copy.append(el('div', 'st-kicker', '独立通用低代码创作器'));
    const heading = el('h1', 'st-hero-title');
    heading.append('挑一种玩法，', el('br'), '生成一款小游戏。');
    const desc = el(
      'p',
      'st-hero-desc',
      `创作器独立于内置示例游戏，不再局限单一玩法：从${GAMEPLAY_MODES.map((item) => item.name).join('、')}共 ${GAMEPLAY_MODES.length} 种玩法中任选规则，或从空白骨架出发，为小游戏起名、挑一套主题，就能生成一部拥有独立规则、首领、恩赐与掉落的新游戏。所有作品都汇总在这里，可试玩、发布、删除，或导出成可离线运行的单文件 HTML。`,
    );

    const stats = el('div', 'st-hero-stats');
    const makeStat = (value: HTMLElement | string, label: string): HTMLElement => {
      const item = el('div', 'st-hero-stat');
      if (typeof value === 'string') item.append(el('span', 'st-hero-stat-num', value));
      else item.append(value);
      item.append(el('span', 'st-hero-stat-label', label));
      return item;
    };
    this.heroWorksEl = el('span', 'st-hero-stat-num', '0');
    this.heroPublishedEl = el('span', 'st-hero-stat-num', '0');
    stats.append(
      makeStat(String(GAMEPLAY_MODES.length), '玩法类型'),
      makeStat(String(GAME_TEMPLATES.length), '可选模板'),
      makeStat(this.heroWorksEl, '我的小游戏'),
      makeStat(this.heroPublishedEl, '已发布'),
    );
    const modeStrip = el('div', 'st-mode-strip');
    for (const mode of GAMEPLAY_MODES) {
      const pill = el('span', 'st-mode-pill');
      pill.style.setProperty('--mode-accent', mode.accent);
      pill.title = `${mode.name}：${mode.tagline}`;
      pill.append(el('span', 'st-mode-pill-glyph', mode.glyph), el('span', 'st-mode-pill-name', mode.name));
      modeStrip.append(pill);
    }
    copy.append(heading, desc, modeStrip, stats);

    hero.append(copy, this.buildBaseCard());
    return hero;
  }

  // 构建示例游戏卡片：内置的《余烬裂隙》既作为示例展示，也保留后台配置入口。
  private buildBaseCard(): HTMLElement {
    const base = loadActiveConfig();
    const card = el('aside', 'st-base-card');
    card.style.setProperty('--base-accent', hexColor(base.theme.accent));
    card.style.setProperty('--base-bright', hexColor(base.theme.accentBright));
    card.style.setProperty('--base-ember', hexColor(base.theme.ember));
    card.append(el('span', 'st-base-glow'));

    const head = el('div', 'st-base-head');
    const emblem = el('span', 'st-base-emblem', titleGlyph(base.meta.title || '余烬裂隙', '烬'));
    const titles = el('div', 'st-base-headtext');
    const baseStats = modeStats(base);
    titles.append(
      el('div', 'st-base-kicker', '示例作品 · 可直接游玩'),
      el('h2', 'st-base-title', base.meta.title || '余烬裂隙'),
    );
    head.append(emblem, titles);
    const meta = el(
      'p',
      'st-base-meta',
      `当前示例配置：${modeLabel(base.rules.mode)} · ${baseStats[0].value} ${baseStats[0].label} · ${baseStats[1].value} ${baseStats[1].label}`,
    );
    const desc = el(
      'p',
      'st-base-desc',
      '创作器内置的一部完整示例作品，用来展示可玩效果。它不再限制创作范围：你可以在创作器里用任意玩法类型生成独立新作，也可以参考它的配置或直接改造。',
    );
    const actions = el('div', 'st-base-actions');
    actions.append(
      button('游玩示例', 'lc-btn lc-btn-primary', () => this.go(this.gameUrl())),
      button('后台配置', 'lc-btn lc-btn-ghost', () => this.go(this.editorUrl())),
      button('导出 HTML', 'lc-btn lc-btn-ghost', (event) => {
        const trigger = event.currentTarget as HTMLButtonElement;
        void this.runExport(() => loadActiveConfig(), trigger);
      }),
    );
    append(card, head, meta, desc, actions);
    return card;
  }

  // 构建单个内置示例作品卡片，点击后通过 ?example=<id> 直接进入游玩。
  private buildExampleCard(example: BuiltinExample): HTMLElement {
    const preset = THEME_PRESETS[example.themeIndex] ?? THEME_PRESETS[0];
    const template = GAME_TEMPLATES.find((item) => item.id === example.template);
    const card = el('article', 'st-template st-template-example');
    card.style.setProperty('--tpl-accent', hexColor(preset.theme.accent));
    const head = el('div', 'st-template-head');
    const glyph = el('span', 'st-template-glyph', example.glyph);
    const titles = el('div', 'st-template-titles');
    titles.append(el('h3', 'st-template-name', example.title), el('div', 'st-template-tagline', example.tagline));
    head.append(glyph, titles);
    // 示例卡片沿用对应模板的玩法类型标注；空白骨架示例标注其声明的演示玩法，便于与模板库区分玩法归属。
    const exampleMode = example.mode ?? (template && template.mode !== 'any' ? template.mode : null);
    const modeChip = el('div', 'st-template-mode', exampleMode ? `${modeLabel(exampleMode)} · 内置示例` : '内置示例 · 可直接游玩');
    const desc = el('p', 'st-template-desc', example.description);
    const chips = el('div', 'st-template-chips');
    for (const highlight of template?.highlights.slice(0, 4) ?? []) chips.append(el('span', 'st-chip', highlight));
    const btn = button('开始游玩', 'lc-btn lc-btn-primary lc-btn-mini st-template-btn', () => {
      this.go(this.exampleUrl(example.id));
    });
    append(card, head, modeChip, desc, chips, btn);
    return card;
  }

  // 按当前支柱筛选重新渲染模板筛选条与模板卡片网格，支持一键试玩模板绑定的示例。
  private renderTemplateCards(): void {
    const pillars: TemplatePillar[] = [];
    for (const template of GAME_TEMPLATES) {
      if (!pillars.includes(template.pillar)) pillars.push(template.pillar);
    }
    this.templateFilterEl.replaceChildren();
    const makeFilter = (value: TemplatePillar | 'all', label: string, count: number): void => {
      const active = this.templateFilter === value;
      const btn = button(`${label} ${count}`, `st-template-filter-btn${active ? ' st-template-filter-btn-active' : ''}`, () => {
        if (this.templateFilter === value) return;
        this.templateFilter = value;
        this.renderTemplateCards();
        // 重绘后把焦点还给当前筛选按钮，避免键盘用户按 Enter 切换筛选后焦点掉回页面顶部。
        this.templateFilterEl.querySelector<HTMLButtonElement>(`[data-pillar="${value}"]`)?.focus();
      });
      btn.dataset.pillar = value;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      this.templateFilterEl.append(btn);
    };
    makeFilter('all', '全部模板', GAME_TEMPLATES.length);
    for (const pillar of pillars) {
      const count = GAME_TEMPLATES.filter((item) => item.pillar === pillar).length;
      makeFilter(pillar, PILLAR_LABELS[pillar], count);
    }
    const visible = this.templateFilter === 'all' ? GAME_TEMPLATES : GAME_TEMPLATES.filter((item) => item.pillar === this.templateFilter);
    this.templateGridEl.replaceChildren();
    for (const template of visible) this.templateGridEl.append(this.buildTemplateCard(template));
  }

  // 构建单个玩法模板卡片：展示一句话签名、玩法标签、特征标签、亮点与试玩/创建入口。
  private buildTemplateCard(template: GameTemplate): HTMLElement {
    const card = el('article', template.id === 'blank' ? 'st-template st-template-blank' : 'st-template');
    card.dataset.templateId = template.id;
    card.dataset.pillar = template.pillar;
    card.style.setProperty('--tpl-accent', templateAccent(template));
    const head = el('div', 'st-template-head');
    const glyph = el('span', 'st-template-glyph', template.glyph);
    const titles = el('div', 'st-template-titles');
    titles.append(
      el('h3', 'st-template-name', template.name),
      el('div', 'st-template-tagline', template.tagline),
    );
    head.append(glyph, titles);
    const metaRow = el('div', 'st-template-meta');
    const modeChip = el('div', 'st-template-mode', template.mode === 'any' ? '全部玩法类型可选' : `${modeLabel(template.mode)} · ${PILLAR_LABELS[template.pillar]}`);
    const presetChip = el('span', `st-template-preset st-template-preset-${template.recommendedPreset}`, PRESET_LABELS[template.recommendedPreset]);
    metaRow.append(modeChip, presetChip);
    // 一句话签名是模板差异化的核心说明；空白模板使用自身的自由创作说明。
    const signature = el('p', 'st-template-signature', template.signature || '任选玩法类型，从空白骨架自由搭建规则、波次与内容。');
    const desc = el('p', 'st-template-desc', template.description);
    const featureLabels = templateFeatureLabels(template);
    const featureRow = el('div', 'st-template-chips st-template-features');
    for (const label of featureLabels) featureRow.append(el('span', 'st-chip st-chip-feature', label));
    if (featureLabels.length === 0) featureRow.append(el('span', 'st-chip st-chip-feature', '从零搭建'));
    const chips = el('div', 'st-template-chips');
    for (const highlight of template.highlights) chips.append(el('span', 'st-chip', highlight));
    const actions = el('div', 'st-template-actions');
    const example = template.example ? BUILTIN_EXAMPLES.find((item) => item.id === template.example) : undefined;
    if (example) {
      const playBtn = button('试玩示例', 'lc-btn lc-btn-primary lc-btn-mini st-template-btn', () => {
        this.go(this.exampleUrl(example.id));
      });
      playBtn.title = `无需创建，直接试玩内置示例「${example.title}」`;
      actions.append(playBtn);
    }
    const createBtn = button(
      template.id === 'blank' ? '从空白创建' : '用此模板创建',
      `${example ? 'lc-btn lc-btn-ghost' : 'lc-btn lc-btn-primary'} lc-btn-mini st-template-btn`,
      () => {
        this.openWizard(template.id);
      },
    );
    createBtn.title = template.id === 'blank'
      ? '新建空白作品并任选玩法类型'
      : example
        ? `以「${template.name}」为骨架新建一部作品，可继续配置规则与内容`
        : '新建空白作品并任选玩法类型';
    actions.append(createBtn);
    append(card, head, metaRow, signature, desc, featureRow, chips, actions);
    return card;
  }

  // 重新读取作品索引并渲染作品库、首页统计与空状态。
  private renderLibrary(): void {
    const index = loadProjectIndex()
      .slice()
      .sort((a, b) => b.updatedAt - a.updatedAt);
    const publishedCount = index.filter((item) => item.publishedAt !== null).length;
    this.heroWorksEl.textContent = String(index.length);
    this.heroPublishedEl.textContent = String(publishedCount);
    const usage = getStorageUsage();
    const usageText = `本地存储占用 ${formatFileSize(usage.bytes)} · ${usage.keys} 项数据`;
    this.libraryCountEl.textContent = index.length > 0 ? `${index.length} 款小游戏 · ${publishedCount} 款已发布 · ${usageText}` : `尚未创建小游戏 · ${usageText}`;
    if (index.length === 0) {
      this.libraryEl.replaceChildren(this.buildEmptyLibrary());
      return;
    }
    const grid = el('div', 'st-project-grid');
    for (const meta of index) grid.append(this.buildProjectCard(meta));
    this.libraryEl.replaceChildren(grid);
  }

  // 构建作品库为空时的引导面板。
  private buildEmptyLibrary(): HTMLElement {
    const box = el('div', 'st-empty');
    const glyph = el('span', 'st-empty-glyph', '创');
    const text = el('div', 'st-empty-text');
    text.append(
      el('h3', 'st-empty-title', '还没有生成小游戏'),
      el(
        'p',
        'st-empty-desc',
        '从下方挑选一种玩法模板，或从空白骨架任选玩法类型，为它起名、挑一套主题配色，就能生成一部完整的小游戏；右上方的「打开示例作品」可体验内置示例。',
      ),
    );
    const btn = button('浏览玩法模板', 'lc-btn lc-btn-primary', () => {
      this.templatesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    append(box, glyph, text, btn);
    return box;
  }

  // 将作品索引条目渲染为带主题海报的作品卡片。
  private buildProjectCard(meta: ProjectMeta): HTMLElement {
    const config = loadProjectDraft(meta.id);
    const template = GAME_TEMPLATES.find((item) => item.id === meta.templateId);
    const templateLabel = templateChipLabel(template);
    const modeName = modeLabel(config.rules.mode);
    const title = config.meta.title || '未命名作品';
    const tagline = config.meta.tagline || '尚未填写副标题';
    const stats = modeStats(config);
    const publishedAt = meta.publishedAt;
    const published = publishedAt !== null;
    const stale = publishedAt !== null && meta.updatedAt > publishedAt;

    const card = el('article', 'st-card');
    card.dataset.projectId = meta.id;

    const poster = el('div', 'st-poster');
    paintPoster(poster, config.theme);
    const posterTop = el('div', 'st-poster-top');
    const templateChip = el('span', 'st-poster-template', `${modeName} · ${templateLabel}`);
    const badgeState = published ? (stale ? 'st-poster-badge-stale' : 'st-poster-badge-live') : 'st-poster-badge-draft';
    const badge = el('span', `st-poster-badge ${badgeState}`, published ? (stale ? '有更新' : '已发布') : '草稿');
    append(posterTop, templateChip, badge);
    const glyph = el('span', 'st-poster-glyph', titleGlyph(title, template?.glyph ?? modeName.slice(0, 1)));
    const posterStats = el('div', 'st-poster-stats');
    posterStats.append(
      el('span', 'st-poster-stat', `${stats[0].value} ${stats[0].label}`),
      el('span', 'st-poster-stat', `${stats[1].value} ${stats[1].label}`),
    );
    append(poster, posterTop, glyph, posterStats);

    const body = el('div', 'st-card-body');
    const headline = el('div', 'st-card-headline');
    headline.append(el('h3', 'st-card-title', title), el('span', 'st-card-id', `#${config.meta.id}`));
    const taglineEl = el('p', 'st-card-tagline', tagline);

    const metrics = el('div', 'st-card-metrics');
    const makeMetric = (value: string, label: string): HTMLElement => {
      const item = el('div', 'st-card-metric');
      item.append(el('b', '', value), el('span', '', label));
      return item;
    };
    metrics.append(
      makeMetric(stats[0].value, stats[0].label),
      makeMetric(stats[1].value, stats[1].label),
      makeMetric(stats[2].value, stats[2].label),
    );

    const actions = el('div', 'st-card-actions');
    const exportBtn = button('轻量 HTML', 'lc-btn lc-btn-ghost lc-btn-mini', (event) => {
      const trigger = event.currentTarget as HTMLButtonElement;
      void this.runExport(() => loadProjectDraft(meta.id), trigger, 'lite');
    });
    if (published) {
      actions.append(
        button('开始游玩', 'lc-btn lc-btn-primary lc-btn-mini', () => this.go(this.projectUrl(meta.id, false))),
        button('进入配置', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.go(this.editorUrl(meta.id))),
        button('试玩草稿', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.go(this.projectUrl(meta.id, true))),
        exportBtn,
      );
    } else {
      actions.append(
        button('进入配置', 'lc-btn lc-btn-primary lc-btn-mini', () => this.go(this.editorUrl(meta.id))),
        button('试玩草稿', 'lc-btn lc-btn-ghost lc-btn-mini', () => this.go(this.projectUrl(meta.id, true))),
        button('发布草稿', 'lc-btn lc-btn-ghost lc-btn-mini st-btn-publish', () => this.publishProjectById(meta.id)),
        exportBtn,
      );
    }

    const foot = el('div', 'st-card-foot');
    const statusText = published
      ? stale
        ? `草稿有更新 · ${formatWhen(meta.updatedAt)}`
        : `已发布 · ${formatWhen(meta.publishedAt ?? meta.updatedAt)}`
      : `尚未发布 · ${formatWhen(meta.updatedAt)}`;
    const statusEl = el('span', `st-card-status${published && !stale ? ' st-card-status-live' : ''}`, statusText);
    const tools = el('span', 'st-card-tools');
    if (stale) {
      tools.append(button('更新发布', 'lc-icon-btn st-tool-strong', () => this.publishProjectById(meta.id)));
    }
    tools.append(
      button('导出 JSON', 'lc-icon-btn', () => this.exportProjectJson(meta.id)),
      button('完整 HTML', 'lc-icon-btn', (event) => {
        const trigger = event.currentTarget as HTMLButtonElement;
        void this.runExport(() => loadProjectDraft(meta.id), trigger, 'full');
      }),
      button('复制', 'lc-icon-btn', () => this.duplicateProject(meta.id)),
      button('删除', 'lc-icon-btn lc-icon-btn-danger', () => this.removeProject(meta.id)),
    );
    append(foot, statusEl, tools);

    append(body, headline, taglineEl, metrics, actions, foot);
    append(card, poster, body);
    return card;
  }

  // 将作品当前草稿发布为正式版本并刷新作品库；存在阻断性配置错误时禁止发布。
  private publishProjectById(projectId: string): void {
    const config = loadProjectDraft(projectId);
    const issues = validateGameConfig(config);
    const summary = summarizeIssues(issues);
    const firstError = issues.find((issue) => issue.severity === 'error');
    if (summary.errors > 0 && firstError) {
      const title = config.meta.title || '未命名作品';
      this.toast(`《${title}》存在 ${summary.errors} 项配置错误，无法发布：${firstError.message}`, 4000);
      return;
    }
    if (!publishProject(projectId, config)) {
      this.toast('发布失败：无法写入已发布配置，请检查存储空间或数据目录权限', 3600);
      return;
    }
    this.renderLibrary();
    this.toast(`已发布《${config.meta.title || '未命名作品'}》，可点击开始游玩`);
  }

  // 导出单部作品的完整 JSON 配置，便于独立备份、分享或重新导入为作品。
  private exportProjectJson(projectId: string): void {
    const config = loadProjectDraft(projectId);
    const text = stringifyGameConfig(config);
    const safeId = config.meta.id || projectId;
    const result = saveTextFile(`${safeId}.game.json`, text, 'application/json');
    if (result.canceled) {
      this.toast('已取消导出作品 JSON');
      return;
    }
    if (!result.ok) {
      this.toast(`导出作品 JSON 失败：${result.error ?? '未知错误'}`);
      return;
    }
    const size = new Blob([text]).size;
    this.toast(
      `已导出《${config.meta.title || '未命名作品'}》JSON（${formatFileSize(size)}）${result.path ? ` · ${result.path}` : ''}`,
      3400,
    );
  }

  // 导出指定配置为可运行 HTML：支持轻量与完整两种模式，按钮进入打包态并在完成后恢复。
  private async runExport(
    getConfig: () => GameConfig,
    trigger: HTMLButtonElement,
    mode: 'full' | 'lite' = 'lite',
  ): Promise<void> {
    const originalLabel = trigger.textContent ?? '导出 HTML';
    trigger.disabled = true;
    trigger.classList.add('st-btn-busy');
    trigger.textContent = mode === 'lite' ? '压缩中…' : '打包中…';
    try {
      const config = getConfig();
      const errors = validateGameConfig(config).filter((issue) => issue.severity === 'error');
      if (errors.length > 0) {
        this.toast(`存在 ${errors.length} 项配置错误，无法导出：${errors[0].message}`, 4000);
        return;
      }
      const result = await exportGameHtml(config, { mode });
      if (result.canceled) {
        this.toast('已取消导出 HTML');
        return;
      }
      const gzip = result.gzipBytes ? ` · gzip ${formatFileSize(result.gzipBytes)}` : '';
      const destination = result.path ? ` · 已保存到 ${result.path}` : '';
      const label = result.mode === 'lite' ? '轻量 HTML' : '完整 HTML';
      this.toast(
        `已导出${label} ${result.fileName}（${formatFileSize(result.bytes)}${gzip}）· 含封面与操作说明${destination}`,
        3800,
      );
    } catch (error) {
      console.error(error);
      const detail = error instanceof Error && error.message ? `：${error.message}` : '';
      this.toast(`导出 HTML 失败${detail}，请重试`, 3600);
    } finally {
      trigger.disabled = false;
      trigger.classList.remove('st-btn-busy');
      trigger.textContent = originalLabel;
    }
  }

  // 复制作品草稿为一部新的独立作品，并更新标题与作品标识。
  private duplicateProject(projectId: string): void {
    const sourceMeta = loadProjectIndex().find((item) => item.id === projectId);
    const source = loadProjectDraft(projectId);
    const record = createProjectRecord(sourceMeta?.templateId ?? 'standard');
    const baseTitle = source.meta.title || '未命名作品';
    source.meta.id = record.id;
    // 按完整码点截断标题并预留「 副本」后缀的 UTF-16 长度，避免切断 emoji 等代理对。
    source.meta.title = `${truncateByCodePoint(baseTitle, 16 - ' 副本'.length)} 副本`;
    if (!saveProjectDraft(record.id, source)) {
      // 写入失败时回滚刚创建的索引条目，避免留下打不开的孤儿作品。
      removeProjectIndexEntry(record.id);
      this.renderLibrary();
      this.toast('复制失败：存储空间不足或数据目录不可写，请清理后重试', 4000);
      return;
    }
    this.renderLibrary();
    this.toast(`已复制为《${source.meta.title}》`);
  }

  // 确认后删除作品及其草稿、已发布配置、历史版本与相关战绩存档。
  private removeProject(projectId: string): void {
    const config = loadProjectDraft(projectId);
    const title = config.meta.title || '未命名作品';
    if (!window.confirm(`确定删除《${title}》？草稿、已发布版本、历史版本与本地战绩/挑战榜/每日挑战存档都会移除，且无法恢复。`)) return;
    deleteProject(projectId);
    this.renderLibrary();
    this.toast(`已删除《${title}》`);
  }

  // 打开新建作品向导：选择玩法与模板、填写标题与副标题、选择主题并实时预览。
  private openWizard(initialTemplate: TemplateId): void {
    let templateId: TemplateId = initialTemplate;
    let blankMode: GameplayMode = 'standard';
    let themeIndex = templateThemeIndex(templateId);
    // 返回指定模板与玩法下的默认副标题，空白骨架跟随所选玩法。
    const defaultTaglineFor = (id: TemplateId, mode: GameplayMode): string =>
      id === 'blank' ? `自定义${getGameplayMode(mode).name}骨架` : getGameTemplate(id).tagline;
    let titleValue = defaultTitleForTemplate(templateId);
    let taglineValue = defaultTaglineFor(templateId, blankMode);

    const modal = el('div', 'st-modal st-modal-wide');
    modal.append(
      this.modalHead('创建新作', '选择玩法类型与骨架模板，为作品起名并挑一套主题。创建后会生成独立草稿，并直接进入作品配置。'),
    );

    const choiceGrid = el('div', 'st-choice-grid');
    const templateButtons: HTMLButtonElement[] = [];
    for (const template of GAME_TEMPLATES) {
      const btn = el('button', 'st-choice');
      btn.type = 'button';
      btn.dataset.templateId = template.id;
      btn.style.setProperty('--choice-accent', templateAccent(template));
      const glyph = el('span', 'st-choice-glyph', template.glyph);
      const text = el('span', 'st-choice-text');
      text.append(
        el('span', 'st-choice-name', template.name),
        el('span', 'st-choice-tag', template.tagline),
        el('span', 'st-choice-sign', template.id === 'blank' ? '任选玩法自由搭建' : template.signature),
      );
      btn.title = template.id === 'blank' ? '空白骨架：任选玩法从零编排' : `${template.name}：${template.signature}`;
      append(btn, glyph, text);
      templateButtons.push(btn);
      choiceGrid.append(btn);
    }
    const choiceLabel = el('div', 'st-wizard-label', '玩法类型与骨架模板');

    const blankModeField = el('div', 'st-blank-mode');
    blankModeField.append(el('span', 'st-wizard-label', '空白骨架的玩法类型'));
    const modeRow = el('div', 'st-mode-row');
    const modeButtons = new Map<GameplayMode, HTMLButtonElement>();
    for (const mode of GAMEPLAY_MODES) {
      const btn = el('button', 'st-mode-btn');
      btn.type = 'button';
      btn.dataset.mode = mode.id;
      btn.title = mode.tagline;
      btn.style.setProperty('--mode-accent', mode.accent);
      btn.append(el('span', 'st-mode-glyph', mode.glyph), el('span', 'st-mode-name', mode.name));
      btn.addEventListener('click', () => {
        if (blankMode === mode.id) return;
        const prevDefault = defaultTaglineFor('blank', blankMode);
        if (!taglineValue.trim() || taglineValue.trim() === prevDefault) {
          taglineValue = defaultTaglineFor('blank', mode.id);
          taglineInput.value = taglineValue;
        }
        blankMode = mode.id;
        syncModeButtons();
        refresh();
      });
      modeButtons.set(mode.id, btn);
      modeRow.append(btn);
    }
    blankModeField.append(
      modeRow,
      el('span', 'st-blank-mode-hint', '空白骨架只生成对应玩法的最小可玩内容，规则与数值都能在作品配置里继续调整。'),
    );

    const titleInput = el('input', 'lc-input st-text-input');
    titleInput.type = 'text';
    titleInput.maxLength = 16;
    titleInput.value = titleValue;
    titleInput.placeholder = '例如：霜狱远征';
    const titleError = el('span', 'st-field-error');
    titleError.hidden = true;
    const titleField = el('label', 'st-field');
    titleField.append(el('span', 'lc-field-label', '作品标题'), titleInput, titleError);

    const taglineInput = el('input', 'lc-input st-text-input');
    taglineInput.type = 'text';
    taglineInput.maxLength = 30;
    taglineInput.value = taglineValue;
    taglineInput.placeholder = '例如：冰原动作 RPG';
    const taglineField = el('label', 'st-field');
    taglineField.append(el('span', 'lc-field-label', '副标题 / 类型'), taglineInput);

    const themeRow = el('div', 'st-theme-row');
    const themeButtons: HTMLButtonElement[] = [];
    THEME_PRESETS.forEach((preset) => {
      const btn = el('button', 'st-theme-btn');
      btn.type = 'button';
      btn.style.setProperty('--swatch-bg', hexColor(preset.theme.background));
      btn.style.setProperty('--swatch-accent', hexColor(preset.theme.accent));
      btn.style.setProperty('--swatch-bright', hexColor(preset.theme.accentBright));
      btn.style.setProperty('--swatch-ember', hexColor(preset.theme.ember));
      btn.append(el('span', 'st-theme-dot'), el('span', 'st-theme-name', preset.name));
      themeButtons.push(btn);
      themeRow.append(btn);
    });
    const themeField = el('div', 'st-field');
    themeField.append(
      el('span', 'lc-field-label', '主题配色'),
      themeRow,
      el('span', 'lc-field-hint', '主题会同步改变游戏界面、场景与特效的主色，创建后仍可在后台配置里微调。'),
    );

    const form = el('div', 'st-wizard-form');
    form.append(titleField, taglineField, themeField);

    const live = el('div', 'st-live');
    const livePoster = el('div', 'st-live-poster');
    const liveTop = el('div', 'st-live-top');
    const liveTemplateChip = el('span', 'st-live-template', '');
    const liveStatus = el('span', 'st-live-status', '封面预览');
    append(liveTop, liveTemplateChip, liveStatus);
    const liveGlyph = el('span', 'st-live-glyph', '');
    append(livePoster, liveTop, liveGlyph);
    const liveInfo = el('div', 'st-live-info');
    const liveTitle = el('h3', 'st-live-title', '');
    const liveTagline = el('p', 'st-live-tagline', '');
    const liveSignature = el('p', 'st-live-signature', '');
    const liveFeatures = el('div', 'st-live-features', '');
    const liveStats = el('div', 'st-live-stats');
    const liveStatEls: Array<{ box: HTMLElement; value: HTMLElement; label: HTMLElement }> = [];
    for (let index = 0; index < 4; index += 1) {
      const box = el('div', 'st-live-stat');
      const value = el('b', '', '0');
      const label = el('span', '', '');
      box.append(value, label);
      liveStatEls.push({ box, value, label });
      liveStats.append(box);
    }
    const liveDesc = el('p', 'st-live-desc', '');
    append(liveInfo, liveTitle, liveTagline, liveSignature, liveFeatures, liveStats, liveDesc);
    append(live, livePoster, liveInfo);

    const body = el('div', 'st-wizard-body');
    body.append(form, live);

    // 根据当前表单状态刷新模板选项、玩法选项、主题选项与右侧封面预览。
    const refresh = (): void => {
      const template = getGameTemplate(templateId);
      const title = titleValue.trim() || defaultTitleForTemplate(templateId);
      const tagline = taglineValue.trim() || defaultTaglineFor(templateId, blankMode);
      const theme = THEME_PRESETS[themeIndex].theme;
      const config = buildGameFromTemplate(templateId, {
        id: 'game-preview',
        title,
        tagline,
        theme,
        mode: templateId === 'blank' ? blankMode : undefined,
      });
      const stats = modeStats(config);
      paintPoster(livePoster, config.theme);
      liveTemplateChip.textContent =
        template.id === 'blank' ? `空白骨架 · ${modeLabel(config.rules.mode)}` : `${modeLabel(config.rules.mode)} · ${templateChipLabel(template)}`;
      liveGlyph.textContent = titleGlyph(title, template.glyph);
      liveTitle.textContent = title;
      liveTagline.textContent = tagline;
      liveStatEls.forEach((item, index) => {
        item.value.textContent = stats[index]?.value ?? '0';
        item.label.textContent = stats[index]?.label ?? '';
      });
      liveDesc.textContent = template.id === 'blank' ? getGameplayMode(blankMode).description : template.description;
      liveSignature.textContent = template.signature || '任选玩法类型，从空白骨架自由搭建规则、波次与内容。';
      liveFeatures.replaceChildren();
      const featureLabels = templateFeatureLabels(template);
      for (const label of featureLabels.slice(0, 5)) liveFeatures.append(el('span', 'st-live-feature', label));
      liveFeatures.hidden = featureLabels.length === 0;
    };

    const syncModeButtons = (): void => {
      for (const [mode, btn] of modeButtons) {
        const active = mode === blankMode;
        btn.classList.toggle('st-mode-btn-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    };

    const syncTemplateButtons = (): void => {
      for (const btn of templateButtons) {
        const active = btn.dataset.templateId === templateId;
        btn.classList.toggle('st-choice-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
      blankModeField.hidden = templateId !== 'blank';
    };

    const syncThemeButtons = (): void => {
      themeButtons.forEach((btn, index) => {
        const active = index === themeIndex;
        btn.classList.toggle('st-theme-btn-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    };

    for (const btn of templateButtons) {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.templateId as TemplateId;
        if (nextId === templateId) return;
        const prevTaglineDefault = defaultTaglineFor(templateId, blankMode);
        if (!titleValue.trim() || titleValue.trim() === defaultTitleForTemplate(templateId)) {
          titleValue = defaultTitleForTemplate(nextId);
          titleInput.value = titleValue;
        }
        if (!taglineValue.trim() || taglineValue.trim() === prevTaglineDefault) {
          taglineValue = defaultTaglineFor(nextId, blankMode);
          taglineInput.value = taglineValue;
        }
        templateId = nextId;
        themeIndex = templateThemeIndex(nextId);
        titleError.hidden = true;
        syncTemplateButtons();
        syncModeButtons();
        syncThemeButtons();
        refresh();
      });
    }

    themeButtons.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        themeIndex = index;
        syncThemeButtons();
        refresh();
      });
    });

    titleInput.addEventListener('input', () => {
      titleValue = titleInput.value;
      titleError.hidden = true;
      refresh();
    });

    taglineInput.addEventListener('input', () => {
      taglineValue = taglineInput.value;
      refresh();
    });

    const createBtn = button('创建并进入配置', 'lc-btn lc-btn-primary', () => {
      const finalTitle = titleValue.trim();
      if (!finalTitle) {
        titleError.textContent = '请先填写作品标题。';
        titleError.hidden = false;
        titleInput.focus();
        return;
      }
      const record = createProjectRecord(templateId);
      const config = buildGameFromTemplate(templateId, {
        id: record.id,
        title: finalTitle,
        tagline: taglineValue.trim() || defaultTaglineFor(templateId, blankMode),
        theme: THEME_PRESETS[themeIndex].theme,
        mode: templateId === 'blank' ? blankMode : undefined,
      });
      if (!saveProjectDraft(record.id, config)) {
        // 保存失败时回滚索引并留在弹窗提示，避免跳转后进入默认配置或「小游戏不存在」。
        removeProjectIndexEntry(record.id);
        titleError.textContent = '保存草稿失败：存储空间不足或数据目录不可写，请清理后重试。';
        titleError.hidden = false;
        return;
      }
      this.closeModal();
      this.go(this.editorUrl(record.id));
    });

    modal.append(
      choiceLabel,
      choiceGrid,
      blankModeField,
      body,
      this.modalFoot('创建后会得到一份独立草稿：可继续改造玩法规则、数值与内容，发布后即可游玩，也可随时导出为单文件 HTML。', [
        button('取消', 'lc-btn lc-btn-ghost', () => this.closeModal()),
        createBtn,
      ]),
    );

    this.openModal(modal, '创建新作');
    syncTemplateButtons();
    syncModeButtons();
    syncThemeButtons();
    refresh();
    titleInput.focus();
    titleInput.select();
  }

  // 打开导入作品 JSON 弹窗，校验通过后生成新作品并进入其后台配置。
  private openImport(): void {
    const modal = el('div', 'st-modal st-modal-narrow');
    modal.append(
      this.modalHead('导入作品 JSON', '粘贴一份已有的游戏配置 JSON，或选择 .json 文件。校验通过后会生成一部独立作品，并打开它的后台配置。'),
    );

    const field = el('div', 'st-field');
    const area = el('textarea', 'lc-input lc-textarea st-import-area');
    area.rows = 10;
    area.placeholder = '在此粘贴游戏配置 JSON…';
    area.spellcheck = false;
    const msg = el('div', 'lc-import-msg');
    field.append(el('span', 'lc-field-label', '作品配置 JSON'), area, msg);

    const setMessage = (text: string, ok: boolean): void => {
      msg.textContent = text;
      msg.classList.toggle('lc-import-msg-ok', ok);
      msg.classList.toggle('lc-import-msg-error', !ok);
    };

    const tools = el('div', 'st-import-tools');
    const fileInput = el('input', 'lc-file-input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      file
        .text()
        .then((text) => {
          area.value = text;
          setMessage(`已读取文件：${file.name}，点击「导入并进入配置」完成导入。`, true);
          fileInput.value = '';
        })
        .catch(() => {
          setMessage('读取文件失败，请重试或直接粘贴 JSON 文本。', false);
        });
    });
    tools.append(
      button('选择 .json 文件', 'lc-btn lc-btn-ghost lc-btn-mini', () => fileInput.click()),
      fileInput,
    );

    const doImport = (): void => {
      const text = area.value;
      if (!text.trim()) {
        setMessage('请先粘贴配置 JSON 或选择配置文件。', false);
        return;
      }
      const result = parseGameConfig(text);
      if (!result.ok) {
        setMessage(`导入失败：${result.error}`, false);
        return;
      }
      const record = createProjectRecord('imported');
      const config = result.config;
      config.meta.id = record.id;
      if (!saveProjectDraft(record.id, config)) {
        // 保存失败时回滚索引并停留在导入弹窗，提示存储空间或目录权限问题。
        removeProjectIndexEntry(record.id);
        setMessage('导入失败：存储空间不足或数据目录不可写，无法写入草稿。', false);
        return;
      }
      this.closeModal();
      this.go(this.editorUrl(record.id));
    };

    modal.append(
      field,
      tools,
      this.modalFoot('导入会保留配置中的玩法、主题与文案；作品标识会重新生成，避免与已有作品共用战绩存档。', [
        button('取消', 'lc-btn lc-btn-ghost', () => this.closeModal()),
        button('导入并进入配置', 'lc-btn lc-btn-primary', doImport),
      ]),
    );

    this.openModal(modal, '导入作品 JSON');
    area.focus();
  }

  // 导出全部作品与示例配置为备份 JSON 文件。
  private exportBackup(): void {
    try {
      const backup = createBackup();
      const text = stringifyBackup(backup);
      const fileName = backupFileName();
      const result = saveTextFile(fileName, text, 'application/json');
      if (result.canceled) {
        this.toast('已取消导出备份');
        return;
      }
      if (!result.ok) {
        this.toast(`导出备份失败：${result.error ?? '未知错误'}`);
        return;
      }
      const size = new Blob([text]).size;
      const destination = result.path ? ` · 已保存到 ${result.path}` : '';
      this.toast(
        `已导出备份 ${fileName}（${backup.projects.length} 部作品，${formatFileSize(size)}）${destination}`,
        3600,
      );
    } catch (error) {
      console.error(error);
      this.toast('导出备份失败，请重试');
    }
  }

  // 打开恢复备份弹窗：粘贴或选择备份 JSON，按选项合并作品与示例配置。
  private openBackupImport(): void {
    const modal = el('div', 'st-modal st-modal-narrow');
    modal.append(
      this.modalHead('恢复备份', '粘贴或选择此前导出的备份 JSON。可合并恢复作品、草稿历史与已发布版本，并决定是否覆盖已有作品。'),
    );

    const field = el('div', 'st-field');
    const area = el('textarea', 'lc-input lc-textarea st-import-area');
    area.rows = 9;
    area.placeholder = '在此粘贴备份 JSON…';
    area.spellcheck = false;
    const msg = el('div', 'lc-import-msg');
    field.append(el('span', 'lc-field-label', '备份 JSON'), area, msg);

    const setMessage = (text: string, ok: boolean): void => {
      msg.textContent = text;
      msg.classList.toggle('lc-import-msg-ok', ok);
      msg.classList.toggle('lc-import-msg-error', !ok);
    };

    const fileInput = el('input', 'lc-file-input');
    fileInput.type = 'file';
    fileInput.accept = '.json,application/json';
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      file
        .text()
        .then((text) => {
          area.value = text;
          const parsed = parseBackup(text);
          if (parsed.ok) {
            const count = parsed.backup.projects.length;
            setMessage(`已读取备份：${file.name}，含 ${count} 部作品，确认后点击「恢复备份」。`, true);
          } else {
            setMessage(`已读取文件：${file.name}，但内容校验失败：${parsed.error}`, false);
          }
          fileInput.value = '';
        })
        .catch(() => {
          setMessage('读取文件失败，请重试或直接粘贴 JSON 文本。', false);
        });
    });
    const tools = el('div', 'st-import-tools');
    tools.append(
      button('选择备份文件', 'lc-btn lc-btn-ghost lc-btn-mini', () => fileInput.click()),
      fileInput,
    );

    const overwriteInput = el('input', 'st-check-input');
    overwriteInput.type = 'checkbox';
    overwriteInput.checked = true;
    const overwriteRow = el('label', 'st-check-row');
    overwriteRow.append(overwriteInput, el('span', 'st-check-text', '覆盖同标识的已有作品（取消勾选则跳过）'));

    const baseInput = el('input', 'st-check-input');
    baseInput.type = 'checkbox';
    baseInput.checked = true;
    const baseRow = el('label', 'st-check-row');
    baseRow.append(baseInput, el('span', 'st-check-text', '同时恢复示例游戏《余烬裂隙》的草稿与正式配置'));

    const options = el('div', 'st-check-group');
    options.append(overwriteRow, baseRow);

    const doRestore = (): void => {
      const text = area.value;
      if (!text.trim()) {
        setMessage('请先粘贴备份 JSON 或选择备份文件。', false);
        return;
      }
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        setMessage(`备份校验失败：${parsed.error}`, false);
        return;
      }
      const result = applyBackup(parsed.backup, {
        overwrite: overwriteInput.checked,
        restoreBase: baseInput.checked,
      });
      this.closeModal();
      this.renderLibrary();
      const parts = [`新增 ${result.added} 部`];
      if (result.updated > 0) parts.push(`更新 ${result.updated} 部`);
      if (result.skipped > 0) parts.push(`跳过 ${result.skipped} 部`);
      if (result.failed > 0) parts.push(`失败 ${result.failed} 部`);
      if (result.baseRestored) parts.push('已恢复示例配置');
      if (result.baseFailed) parts.push('示例配置恢复失败已回滚');
      const partial = result.failed > 0 || result.baseFailed === true;
      this.toast(
        partial ? `恢复备份部分完成：${parts.join('，')}；失败项未写入，请检查存储空间后重试` : `恢复备份完成：${parts.join('，')}`,
        3600,
      );
    };

    modal.append(
      field,
      tools,
      options,
      this.modalFoot('备份包含作品索引、草稿、历史版本与已发布配置；恢复后作品库会立即刷新。', [
        button('取消', 'lc-btn lc-btn-ghost', () => this.closeModal()),
        button('恢复备份', 'lc-btn lc-btn-primary', doRestore),
      ]),
    );

    this.openModal(modal, '恢复备份');
    area.focus();
  }

  // 打开设置与数据管理弹窗：数据目录、自动备份、存储占用、应用信息与默认操控设置。
  private openSettings(): void {
    const modal = el('div', 'st-modal st-modal-wide');
    modal.append(
      this.modalHead('设置与数据管理', '管理桌面端数据目录、自动备份轮换、本地存储占用、应用信息与操控默认值。'),
    );
    const body = el('div', 'st-settings-body');

    const storageInfo = getDesktopStorageInfo();
    const usage = getStorageUsage();
    const usageSize = formatFileSize(usage.bytes);
    const storageSection = el('section', 'st-settings-section');
    storageSection.append(el('h3', 'st-settings-title', '数据存储与目录'));
    storageSection.append(
      el(
        'p',
        'st-settings-desc',
        storageInfo
          ? `当前模式：${storageModeLabel(storageInfo.mode)} · 数据文件 storage.json，作品、备份与设置均写入该目录。${storageInfo.customDirUnavailable ? `此前设置的自定义目录不可写（${storageInfo.customDirUnavailable}），已临时回退到默认目录，可点击「恢复默认目录」清理失效设置。` : ''}`
          : '当前运行在浏览器网页模式，数据保存在站点 localStorage；安装桌面端后可使用独立数据目录、自动备份与便携模式。',
      ),
    );
    const pathBox = el('div', 'st-settings-path', storageInfo ? storageInfo.dataDir : '浏览器 localStorage（站点私有，清理站点数据会一并清空）');
    const usageRow = el(
      'div',
      'st-settings-meta',
      `存储占用：${usageSize} · ${usage.keys} 项数据${storageInfo ? '' : ' · 浏览器估算值'}`,
    );
    const storageActions = el('div', 'st-settings-actions');
    const openDirBtn = button('打开数据目录', 'lc-btn lc-btn-ghost lc-btn-mini', async () => {
      const result = await openDesktopDataDirAsync();
      this.toast(result.ok ? '已在系统文件管理器中打开数据目录' : `打开目录失败：${result.error ?? '仅桌面端支持'}`);
    });
    if (!storageInfo) openDirBtn.disabled = true;
    const switchBtn = button('切换数据目录…', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      const result = switchDesktopDataDir();
      if (result.canceled) {
        this.toast('已取消切换数据目录');
        return;
      }
      if (!result.ok) {
        this.toast(`切换数据目录失败：${result.error ?? '未知错误'}`);
        return;
      }
      this.renderLibrary();
      this.openSettings();
      const migratedBackups = result.migratedBackups ?? 0;
      this.toast(
        `已切换数据目录并迁移 ${result.migrated ?? 0} 项数据${migratedBackups > 0 ? `、${migratedBackups} 份备份` : ''}${result.info ? `：${result.info.dataDir}` : ''}`,
        4200,
      );
    });
    if (!storageInfo) switchBtn.disabled = true;
    const resetDirBtn = button('恢复默认目录', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      if (!window.confirm('将数据迁移回默认目录并清除自定义目录设置，确定继续？')) return;
      const result = resetDesktopDataDir();
      if (!result.ok) {
        this.toast(`恢复默认目录失败：${result.error ?? '未知错误'}`);
        return;
      }
      this.renderLibrary();
      this.openSettings();
      const migratedBackups = result.migratedBackups ?? 0;
      this.toast(
        `已恢复默认数据目录并迁移 ${result.migrated ?? 0} 项数据${migratedBackups > 0 ? `、${migratedBackups} 份备份` : ''}`,
        3600,
      );
    });
    // 自定义目录失效回退默认目录时同样允许「恢复默认目录」，用于清理失效配置；浏览器模式仍禁用。
    if (!storageInfo || (storageInfo.mode !== 'custom' && !storageInfo.customDirUnavailable)) resetDirBtn.disabled = true;
    storageActions.append(openDirBtn, switchBtn, resetDirBtn);
    storageSection.append(pathBox, usageRow, storageActions);

    const backupSection = el('section', 'st-settings-section');
    backupSection.append(el('h3', 'st-settings-title', '自动备份与恢复'));
    const backups = listDesktopBackups();
    const latest = backups[0];
    const lastAt = lastAutoBackupAt();
    const lastText = lastAt > 0 ? `；最近自动备份：${formatWhen(lastAt)}` : '';
    backupSection.append(
      el(
        'p',
        'st-settings-desc',
        storageInfo
          ? `桌面端每 15 分钟自动将作品与示例配置（草稿、历史版本与已发布版本，不含操控偏好与本地战绩）写入 backups 目录并轮换，最多保留最近 5 份；当前共 ${backups.length} 份${latest ? `，最新：${latest.name}（${formatFileSize(latest.size)} · ${formatWhen(latest.mtime)}）` : '。'}${lastText}`
          : '自动备份轮换仅在桌面端可用；浏览器模式可使用顶部「备份全部」手动导出 JSON。',
      ),
    );
    const backupActions = el('div', 'st-settings-actions');
    const backupNowBtn = button('立即备份', 'lc-btn lc-btn-primary lc-btn-mini', () => {
      if (!storageInfo) {
        this.toast('仅桌面端支持自动备份目录');
        return;
      }
      // 立即备份复用自动备份流程，写入文件的同时更新最近自动备份时间戳，避免随后轮询重复写一份。
      const result = runAutoBackup(true);
      if (!result.ok) {
        this.toast(`立即备份失败：${result.error ?? '未知错误'}`);
        return;
      }
      if (result.skipped) {
        this.toast('当前没有可备份的作品或示例配置改动，已跳过备份');
        return;
      }
      this.openSettings();
      this.toast(`已保存自动备份${result.path ? `：${result.path}` : ''}（当前保留 ${result.count ?? 5} 份）`, 3800);
    });
    if (!storageInfo) backupNowBtn.disabled = true;
    const openBackupBtn = button('打开备份目录', 'lc-btn lc-btn-ghost lc-btn-mini', async () => {
      const result = await openDesktopBackupDirAsync();
      this.toast(result.ok ? '已打开备份目录' : `打开备份目录失败：${result.error ?? '仅桌面端支持'}`);
    });
    if (!storageInfo) openBackupBtn.disabled = true;
    backupActions.append(backupNowBtn, openBackupBtn);
    backupSection.append(backupActions);
    if (storageInfo && backups.length > 0) {
      const backupList = el('div', 'st-backup-list');
      for (const item of backups.slice(0, 5)) {
        const row = el('div', 'st-backup-item');
        const info = el('div', 'st-backup-info');
        info.append(
          el('span', 'st-backup-name', item.name),
          el('span', 'st-backup-meta', `${formatWhen(item.mtime)} · ${formatFileSize(item.size)}`),
        );
        const restoreBtn = button('恢复', 'lc-btn lc-btn-primary lc-btn-mini', () => this.restoreDesktopBackup(item.name, item.mtime));
        restoreBtn.title = `恢复此自动备份（${item.name}）`;
        row.append(info, restoreBtn);
        backupList.append(row);
      }
      backupSection.append(backupList);
    }

    const info = getDesktopAppInfo();
    const appSection = el('section', 'st-settings-section');
    appSection.append(el('h3', 'st-settings-title', '应用信息与操控默认值'));
    const infoLines = info
      ? [
          `应用：${info.name} · 版本 ${info.version} · 作者 ${info.author || '未填写'}`,
          `运行环境：Electron ${info.electron} · Chromium ${info.chrome} · Node ${info.node} · ${info.platform} · ${info.isPackaged ? '打包正式版' : '开发模式'}`,
        ]
      : ['应用：余烬裂隙 · 小游戏工坊 · 浏览器网页模式'];
    for (const line of infoLines) appSection.append(el('div', 'st-settings-meta', line));
    const resetControlBtn = button('恢复默认操控设置', 'lc-btn lc-btn-ghost lc-btn-mini', () => {
      saveControlPrefs({
        ...DEFAULT_CONTROL_PREFS,
        keyBindings: { ...DEFAULT_CONTROL_PREFS.keyBindings },
        gamepadBindings: { ...DEFAULT_CONTROL_PREFS.gamepadBindings },
      });
      window.dispatchEvent(new CustomEvent('ember-controls-change'));
      this.toast('已恢复默认触控布局、键鼠键位、手柄映射、音量与动效设置', 3400);
    });
    const controlActions = el('div', 'st-settings-actions');
    controlActions.append(resetControlBtn);
    appSection.append(
      el('p', 'st-settings-desc', '恢复默认操控会将触控按钮大小与布局、键鼠键位、手柄死区/震动/映射、音效与音乐音量、屏幕震动与减少动效全部重置。'),
      controlActions,
    );

    body.append(storageSection, backupSection, appSection);
    modal.append(
      body,
      this.modalFoot('桌面端修改数据目录会自动合并迁移现有作品（同标识取较新版本）、历史版本、自动备份与设置；建议定期保留一份 JSON 全量备份。', [
        button('关闭', 'lc-btn lc-btn-primary', () => this.closeModal()),
      ]),
    );
    this.openModal(modal, '设置与数据管理');
  }

  // 恢复指定自动备份：读取并校验后覆盖同标识作品，同时还原示例配置与历史版本。
  private restoreDesktopBackup(name: string, mtime: number): void {
    if (!window.confirm(`将当前数据恢复为自动备份「${name}」（${formatWhen(mtime)}）？同标识作品与示例游戏配置会被覆盖。`)) return;
    const read = readDesktopBackup(name);
    if (!read.ok || !read.content) {
      this.toast(`读取备份失败：${read.error ?? '未知错误'}`);
      return;
    }
    const parsed = parseBackup(read.content);
    if (!parsed.ok) {
      this.toast(`备份校验失败：${parsed.error}`, 3600);
      return;
    }
    const result = applyBackup(parsed.backup, { overwrite: true, restoreBase: true });
    this.renderLibrary();
    this.openSettings();
    const parts = [`新增 ${result.added} 部`];
    if (result.updated > 0) parts.push(`更新 ${result.updated} 部`);
    if (result.skipped > 0) parts.push(`跳过 ${result.skipped} 部`);
    if (result.failed > 0) parts.push(`失败 ${result.failed} 部`);
    if (result.baseRestored) parts.push('已恢复示例配置与历史');
    if (result.baseFailed) parts.push('示例配置恢复失败已回滚');
    this.toast(
      result.failed > 0 || result.baseFailed === true
        ? `恢复自动备份 ${name} 部分完成：${parts.join('，')}；失败项未写入，请检查存储空间后重试`
        : `已恢复自动备份 ${name}：${parts.join('，')}`,
      3800,
    );
  }

  // 构建弹窗标题栏与关闭按钮。
  private modalHead(title: string, sub: string): HTMLElement {
    const head = el('div', 'st-modal-head');
    const titles = el('div', 'st-modal-titles');
    titles.append(el('h2', 'st-modal-title', title), el('p', 'st-modal-sub', sub));
    const closeBtn = button('×', 'st-modal-close', () => this.closeModal());
    closeBtn.setAttribute('aria-label', '关闭弹窗');
    append(head, titles, closeBtn);
    return head;
  }

  // 构建弹窗底部说明与操作按钮区。
  private modalFoot(note: string, buttons: HTMLElement[]): HTMLElement {
    const foot = el('div', 'st-modal-foot');
    const actions = el('div', 'st-modal-btns');
    actions.append(...buttons);
    append(foot, el('p', 'st-modal-note', note), actions);
    return foot;
  }

  // 将弹窗挂载到遮罩上，记录打开前的焦点并设置初始焦点。
  private openModal(dialog: HTMLElement, label: string): void {
    this.closeModal();
    const previous = document.activeElement;
    this.lastFocusedBeforeModal = previous instanceof HTMLElement && !this.modalHost.contains(previous) ? previous : null;
    const mask = el('div', 'st-modal-mask');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', label);
    mask.append(dialog);
    mask.addEventListener('mousedown', (event) => {
      if (event.target === mask) this.closeModal();
    });
    this.modalHost.replaceChildren(mask);
    this.activeDialog = dialog;
    document.addEventListener('keydown', this.handleModalKey);
    const focusables = this.dialogFocusables(dialog);
    if (focusables.length > 0) focusables[0].focus();
    else {
      dialog.tabIndex = -1;
      dialog.focus();
    }
  }

  // 收集弹窗内可参与键盘聚焦的可见控件。
  private dialogFocusables(dialog: HTMLElement): HTMLElement[] {
    const nodes = dialog.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    return Array.from(nodes).filter(
      (node) => !node.hasAttribute('disabled') && node.getAttribute('aria-hidden') !== 'true' && node.getClientRects().length > 0,
    );
  }

  // 处理弹窗打开期间的键盘事件：Esc 关闭弹窗，Tab 在弹窗内循环聚焦。
  private handleModalKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeModal();
      return;
    }
    if (event.key !== 'Tab' || !this.activeDialog) return;
    const focusables = this.dialogFocusables(this.activeDialog);
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !this.activeDialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !this.activeDialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  // 关闭当前弹窗、移除键盘监听并恢复打开前的焦点。
  private closeModal(): void {
    document.removeEventListener('keydown', this.handleModalKey);
    this.activeDialog = null;
    this.modalHost.replaceChildren();
    const previous = this.lastFocusedBeforeModal;
    this.lastFocusedBeforeModal = null;
    if (previous && previous.isConnected) previous.focus();
  }

  // 在底部弹出短暂的操作提示，可指定展示时长。
  private toast(message: string, duration = 2600): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('lc-toast-show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('lc-toast-show');
    }, duration);
  }

  // 在当前标签页内跳转到指定地址。
  private go(url: string): void {
    window.location.href = url;
  }

  // 基于入口页面拼接查询参数地址，避免携带当前页面的旧参数并兼容 file:// 入口。
  private baseUrl(query: Record<string, string>): string {
    return resolveAppQuery(query);
  }

  // 本体游戏地址。
  private gameUrl(): string {
    return this.baseUrl({});
  }

  // 后台配置地址：传入作品标识时打开对应作品的配置，否则打开本体后台配置。
  private editorUrl(projectId?: string): string {
    return projectId ? this.baseUrl({ editor: '1', project: projectId }) : this.baseUrl({ editor: '1' });
  }

  // 内置示例游玩地址：通过 example 参数直接运行对应示例配置。
  private exampleUrl(id: string): string {
    return this.baseUrl({ example: id });
  }

  // 作品游玩地址：preview 为 true 时运行草稿并启用预览模式（不写入战绩）。
  private projectUrl(projectId: string, preview: boolean): string {
    const query: Record<string, string> = { project: projectId };
    if (preview) query.preview = '1';
    return this.baseUrl(query);
  }
}

// 将多作品创作工坊挂载到指定宿主元素。
export function mountStudio(host: HTMLElement): void {
  new GameStudio(host);
}
