import '../editor/editor.css';
import './studio.css';
import {
  GAME_TEMPLATES,
  buildGameFromTemplate,
  defaultTitleForTemplate,
  getGameTemplate,
} from './templates.ts';
import type { GameTemplate, TemplateId } from './templates.ts';
import { THEME_PRESETS } from '../game/themes.ts';
import { GAMEPLAY_MODES, getGameplayMode, modeLabel } from '../game/modes.ts';
import { parseGameConfig } from '../game/schema.ts';
import {
  createProjectRecord,
  deleteProject,
  loadActiveConfig,
  loadProjectDraft,
  loadProjectIndex,
  publishProject,
  saveProjectDraft,
} from '../game/storage.ts';
import type { ProjectMeta } from '../game/storage.ts';
import type { GameConfig, GameplayMode, ThemeConfig } from '../game/types.ts';
import { exportGameHtml } from '../game/html-export.ts';
import { append, button, el, hexColor } from '../editor/dom.ts';

const TEMPLATE_THEME_INDEX: Record<TemplateId, number> = {
  standard: 0,
  endless: 1,
  bossrush: 2,
  horde: 3,
  defense: 1,
  survival: 4,
  bounty: 2,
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
    return [
      { value: String(config.waves.length), label: '波次' },
      { value: String(rules.towerCount), label: '防御塔' },
      { value: compactNumber(rules.coreHp), label: '核心生命' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'survival') {
    return [
      { value: String(rules.survivalSeconds), label: '生存秒数' },
      { value: String(rules.survivalInterval), label: '出怪间隔' },
      { value: String(rules.survivalBatch), label: '每轮敌潮' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'bounty') {
    return [
      { value: String(rules.bountyContracts), label: '契约' },
      { value: String(rules.bountyTargets), label: '每轮目标' },
      { value: String(rules.bountySeconds), label: '单轮秒数' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  if (rules.mode === 'bossrush') {
    return [
      { value: String(config.waves.length), label: '波次' },
      { value: String(countBossEntries(config)), label: '首领战' },
      { value: `${Math.round(rules.bossRushHealPct * 100)}%`, label: '击杀回血' },
      { value: String(config.boons.length), label: '恩赐' },
    ];
  }
  return [
    { value: String(config.waves.length), label: '波次' },
    { value: String(countBossEntries(config)), label: '首领战' },
    { value: String(config.boons.length), label: '恩赐' },
    { value: String(config.loot.rarities.length), label: '稀有度' },
  ];
}

// 将时间戳格式化为「年-月-日 时:分」的本地时间文本。
function formatWhen(timestamp: number): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '—';
  const date = new Date(timestamp);
  const pad = (value: number): string => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// 多作品游戏创作工坊：管理作品库、模板新建向导、发布、复制、删除与 JSON 导入。
class GameStudio {
  private readonly host: HTMLElement;
  private libraryEl!: HTMLElement;
  private libraryCountEl!: HTMLElement;
  private templatesEl!: HTMLElement;
  private heroWorksEl!: HTMLElement;
  private heroPublishedEl!: HTMLElement;
  private modalHost!: HTMLElement;
  private toastEl!: HTMLElement;
  private toastTimer = 0;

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

    this.templatesEl = el('section', 'st-section st-templates');
    const templateHead = el('div', 'st-section-head');
    const templateTitles = el('div', 'st-section-titles');
    templateTitles.append(
      el('h2', 'st-section-title', '玩法模板库'),
      el('p', 'st-section-caption', '按玩法类型挑选模板：波次远征、首领连战、守护核心、限时生存与悬赏猎杀；也可以从「空白 / 自定义」起步，任选玩法自由搭建。'),
    );
    templateHead.append(templateTitles);
    const templateGrid = el('div', 'st-template-grid');
    for (const template of GAME_TEMPLATES) templateGrid.append(this.buildTemplateCard(template));
    append(this.templatesEl, templateHead, templateGrid);

    main.append(library, this.templatesEl);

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
      '创作器独立于内置示例游戏，不再局限单一玩法：从波次远征、首领连战、守护核心、限时生存与悬赏猎杀中任选规则，或从空白骨架出发，为小游戏起名、挑一套主题，就能生成一部拥有独立规则、首领、恩赐与掉落的新游戏。所有作品都汇总在这里，可试玩、发布、删除，或导出成可离线运行的单文件 HTML。',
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

  // 构建单个玩法模板卡片。
  private buildTemplateCard(template: GameTemplate): HTMLElement {
    const card = el('article', template.id === 'blank' ? 'st-template st-template-blank' : 'st-template');
    card.style.setProperty('--tpl-accent', templateAccent(template));
    const head = el('div', 'st-template-head');
    const glyph = el('span', 'st-template-glyph', template.glyph);
    const titles = el('div', 'st-template-titles');
    titles.append(
      el('h3', 'st-template-name', template.name),
      el('div', 'st-template-tagline', template.tagline),
    );
    head.append(glyph, titles);
    const modeChip = el('div', 'st-template-mode', template.mode === 'any' ? '全部玩法类型可选' : `${modeLabel(template.mode)} · 玩法模板`);
    const desc = el('p', 'st-template-desc', template.description);
    const chips = el('div', 'st-template-chips');
    for (const highlight of template.highlights) chips.append(el('span', 'st-chip', highlight));
    const btn = button(template.id === 'blank' ? '从空白创建' : '用此模板创建', 'lc-btn lc-btn-primary lc-btn-mini st-template-btn', () => {
      this.openWizard(template.id);
    });
    append(card, head, modeChip, desc, chips, btn);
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
    this.libraryCountEl.textContent =
      index.length > 0 ? `${index.length} 款小游戏 · ${publishedCount} 款已发布` : '尚未创建小游戏';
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
    const exportBtn = button('导出 HTML', 'lc-btn lc-btn-ghost lc-btn-mini', (event) => {
      const trigger = event.currentTarget as HTMLButtonElement;
      void this.runExport(() => loadProjectDraft(meta.id), trigger);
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
      button('复制', 'lc-icon-btn', () => this.duplicateProject(meta.id)),
      button('删除', 'lc-icon-btn lc-icon-btn-danger', () => this.removeProject(meta.id)),
    );
    append(foot, statusEl, tools);

    append(body, headline, taglineEl, metrics, actions, foot);
    append(card, poster, body);
    return card;
  }

  // 将作品当前草稿发布为正式版本并刷新作品库。
  private publishProjectById(projectId: string): void {
    const config = loadProjectDraft(projectId);
    publishProject(projectId, config);
    this.renderLibrary();
    this.toast(`已发布《${config.meta.title || '未命名作品'}》，可点击开始游玩`);
  }

  // 导出指定配置为可运行 HTML：按钮进入打包态，完成后恢复并提示结果。
  private async runExport(getConfig: () => GameConfig, trigger: HTMLButtonElement): Promise<void> {
    const originalLabel = trigger.textContent ?? '导出 HTML';
    trigger.disabled = true;
    trigger.classList.add('st-btn-busy');
    trigger.textContent = '打包中…';
    try {
      const result = await exportGameHtml(getConfig());
      this.toast(`已导出 ${result.fileName}，双击即可离线运行`);
    } catch (error) {
      console.error(error);
      this.toast('导出 HTML 失败，请重试');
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
    source.meta.title = `${baseTitle.slice(0, 13)} 副本`.slice(0, 16);
    saveProjectDraft(record.id, source);
    this.renderLibrary();
    this.toast(`已复制为《${source.meta.title}》`);
  }

  // 确认后删除作品及其草稿与已发布配置。
  private removeProject(projectId: string): void {
    const config = loadProjectDraft(projectId);
    const title = config.meta.title || '未命名作品';
    if (!window.confirm(`确定删除《${title}》？草稿与已发布版本都会移除，且无法恢复。`)) return;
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
      );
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
    append(liveInfo, liveTitle, liveTagline, liveStats, liveDesc);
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
      saveProjectDraft(record.id, config);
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
      saveProjectDraft(record.id, config);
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

  // 将弹窗挂载到遮罩上并监听 Esc 关闭。
  private openModal(dialog: HTMLElement, label: string): void {
    this.closeModal();
    const mask = el('div', 'st-modal-mask');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-label', label);
    mask.append(dialog);
    mask.addEventListener('mousedown', (event) => {
      if (event.target === mask) this.closeModal();
    });
    this.modalHost.replaceChildren(mask);
    document.addEventListener('keydown', this.handleModalKey);
  }

  // 处理弹窗打开期间的键盘事件：Esc 关闭弹窗。
  private handleModalKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') this.closeModal();
  };

  // 关闭当前弹窗并移除键盘监听。
  private closeModal(): void {
    document.removeEventListener('keydown', this.handleModalKey);
    this.modalHost.replaceChildren();
  }

  // 在底部弹出短暂的操作提示。
  private toast(message: string): void {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('lc-toast-show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('lc-toast-show');
    }, 2600);
  }

  // 在当前标签页内跳转到指定地址。
  private go(url: string): void {
    window.location.href = url;
  }

  // 基于站点根路径拼接查询参数地址，避免携带当前页面的旧参数。
  private baseUrl(query: Record<string, string>): string {
    const url = new URL('./', window.location.href);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    return url.toString();
  }

  // 本体游戏地址。
  private gameUrl(): string {
    return this.baseUrl({});
  }

  // 后台配置地址：传入作品标识时打开对应作品的配置，否则打开本体后台配置。
  private editorUrl(projectId?: string): string {
    return projectId ? this.baseUrl({ editor: '1', project: projectId }) : this.baseUrl({ editor: '1' });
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
