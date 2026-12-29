/**
 * 游戏化进度 HUD（DOM 覆盖层）：显示等级徽章、XP 进度条与数字滚动、连击、可选得分、
 * 学习路径节点、徽章 / 升级 Toast、开场目标卡，以及静音与打开结算按钮。
 * 读数变化只更新文本与 transform，里程碑播报由独立的 .plc-sr-hud 区域承担。
 */

import { ease } from '@/shared/animation';
import { qs } from './dom';
import { playerIcon } from './styles';
import { comboMultiplier, levelForXp, xpRollDurationMs } from '@/shared/gameRules';
import { contrastRatio, resolveThemeTokens, themeRootVars } from '@/shared/themePresets';
import type { GameSettings, HudSettings, Page, ThemeSettings } from '@/shared/types';
import type { GameSnapshot } from './gameState';

export interface ProgressHudDeps {
  host: HTMLElement;
  settings: HudSettings;
  game: GameSettings;
  theme: ThemeSettings;
  onOpenResults: () => void;
  onToggleMute: () => void;
  isMuted: () => boolean;
  /** 读取当前游戏音效音量（0..1），用于初始化音量滑块 */
  getVolume: () => number;
  /** 音量滑块变化时回调（0..1），由播放器交给音频引擎并持久化偏好 */
  onVolumeChange: (volume: number) => void;
  gameEnabled: boolean;
}

type UpdateReason = 'init' | 'answer' | 'levelUp' | 'combo' | 'page' | 'reset';

export class ProgressHUD {
  private deps: ProgressHudDeps;
  private settings: HudSettings;
  private game: GameSettings;
  private root: HTMLDivElement;
  /** 右下角音量坞（小喇叭图标 + 悬浮展开的音量滑块），显隐与 HUD 同步 */
  private dock: HTMLDivElement;
  private srHud: HTMLDivElement;
  /** 全屏边缘光脉冲层（答错红色 / 升级与连击金色），位于画布之上、HUD 之下 */
  private edgeEl: HTMLDivElement | null = null;
  private lastEdgeAt = -1e9;

  private levelBadge: HTMLSpanElement;
  private bar: HTMLDivElement;
  private barFill: HTMLDivElement;
  private xpNum: HTMLSpanElement;
  private comboEl: HTMLDivElement;
  private scoreEl: HTMLDivElement;
  private pathEl: HTMLDivElement;
  private toastEl: HTMLDivElement;
  private volumeInput: HTMLInputElement;
  private muteBtn: HTMLButtonElement;
  private goalEl: HTMLDivElement | null = null;
  private goalListEl: HTMLUListElement | null = null;
  private goalMetaEl: HTMLDivElement | null = null;

  private shownXp = 0;
  private targetXp = 0;
  private rollFrom = 0;
  private rollElapsed = 0;
  private rollDuration = 0;
  private rolling = false;
  private levelPopElapsed = 0;
  private toastRemaining = 0;
  private goalVisible = false;
  private goalShown = false;
  private currentPage: Page | undefined;
  private lastSnapshot: GameSnapshot | null = null;
  private disposed = false;

  constructor(deps: ProgressHudDeps) {
    this.deps = deps;
    this.settings = deps.settings;
    this.game = deps.game;

    const root = document.createElement('div');
    root.className = `plc-hud plc-hud-${this.settings.position}`;
    root.dataset.hudStyle = deps.theme.hudStyle ?? 'pill';
    const tokens = resolveThemeTokens(deps.theme);
    // 强调色底色上的文字颜色：白字对比度不足 3:1 时改用深色，保证浅色强调色主题（如科技）也清晰可读
    const onAccent = contrastRatio('#FFFFFF', tokens.accent) >= 3 ? '#FFFFFF' : '#16211F';
    root.style.cssText = `--plc-accent:${tokens.accent};--plc-accent2:${tokens.accent2};--plc-surface:${tokens.surface};--plc-text:${tokens.text};--plc-on-accent:${onAccent};--plc-hud-radius:${tokens.radius}px;--plc-hud-scale:1;--plc-hud-user-scale:${this.settings.scale}`;
    // 把主题变量同步到播放器根元素，让控制条 / 章节卡 / 引导 / 结算等兄弟节点继承同一套主题令牌
    const rootVars = themeRootVars(deps.theme);
    for (const [key, value] of Object.entries(rootVars)) deps.host.style.setProperty(key, value);
    root.classList.add('plc-hidden');
    this.root = root;

    const hide = ' plc-hidden';
    const showPath = this.settings.showProgress && this.game.learningPath.enabled && this.game.learningPath.nodes.length > 0;
    root.innerHTML =
      `<div class="plc-hud-xp${!this.settings.showXp && !this.settings.showLevel ? hide : ''}">` +
      `<span class="plc-hud-level${this.settings.showLevel ? '' : hide}" aria-hidden="true">Lv.1</span>` +
      `<div class="plc-hud-bar${this.settings.showXp ? '' : hide}" role="progressbar" aria-label="经验进度" aria-valuemin="0" aria-valuemax="60" aria-valuenow="0" aria-valuetext="Lv.1，0 / 60 经验"><div class="plc-hud-bar-fill"></div></div>` +
      `<span class="plc-hud-xp-num${this.settings.showXp ? '' : hide}" aria-hidden="true">0 XP</span></div>` +
      (this.settings.showCombo
        ? `<div class="plc-hud-combo plc-hud-combo-${this.settings.comboDisplay} plc-hidden" aria-hidden="true"></div>`
        : '') +
      (this.settings.showScore ? '<div class="plc-hud-score plc-hidden" aria-hidden="true"></div>' : '') +
      (showPath ? '<div class="plc-hud-path plc-hidden" aria-hidden="true"></div>' : '') +
      '<div class="plc-hud-toast plc-hidden" aria-hidden="true"></div>' +
      '<div class="plc-hud-settings">' +
      '<button type="button" class="plc-hud-btn plc-hud-results" aria-label="打开结算">结算</button>' +
      '</div>' +
      (this.settings.goalCard.enabled
        ? '<div class="plc-hud-goal plc-hidden" role="dialog" aria-label="本课目标"><div class="plc-hud-goal-title"></div><ul class="plc-hud-goal-list"></ul><div class="plc-hud-goal-meta"></div><button type="button" class="plc-hud-goal-start">开始</button></div>'
        : '');

    this.levelBadge = qs(root, '.plc-hud-level');
    this.bar = qs(root, '.plc-hud-bar');
    this.barFill = qs(root, '.plc-hud-bar-fill');
    this.xpNum = qs(root, '.plc-hud-xp-num');
    const detached = (selector: string): HTMLDivElement => root.querySelector<HTMLDivElement>(selector) ?? document.createElement('div');
    this.comboEl = detached('.plc-hud-combo');
    this.scoreEl = detached('.plc-hud-score');
    this.pathEl = detached('.plc-hud-path');
    this.toastEl = qs(root, '.plc-hud-toast');
    const resultsBtn = qs<HTMLButtonElement>(root, '.plc-hud-results');

    // 右下角音量坞：默认只显示一枚小喇叭图标，鼠标悬浮或键盘聚焦时向左展开音量滑块（鼠标点击后的焦点不保持展开）
    const dock = document.createElement('div');
    dock.className = 'plc-sound-dock plc-hidden';
    dock.innerHTML =
      '<button type="button" class="plc-sound-btn plc-hud-mute" aria-label="静音切换" aria-pressed="false" title="静音切换">' +
      `<span class="plc-sound-icon" aria-hidden="true">${playerIcon('volume', 17)}</span>` +
      '<span class="plc-sound-label plc-sr-only">静音</span>' +
      '</button>' +
      '<input type="range" class="plc-hud-vol" min="0" max="100" step="5" aria-label="音量">';
    this.dock = dock;
    this.volumeInput = qs<HTMLInputElement>(dock, '.plc-hud-vol');
    this.muteBtn = qs<HTMLButtonElement>(dock, '.plc-hud-mute');

    if (showPath) this.buildPath();
    // 数值跳动动画结束后移除类名，保证 calm / off 无动画时也不会残留类
    this.comboEl.addEventListener('animationend', () => this.comboEl.classList.remove('plc-hud-bump'));
    this.scoreEl.addEventListener('animationend', () => this.scoreEl.classList.remove('plc-hud-bump'));
    this.volumeInput.addEventListener('input', () => {
      const value = Math.max(0, Math.min(100, Math.round(Number(this.volumeInput.value) || 0)));
      this.volumeInput.style.setProperty('--plc-vol', `${value}%`);
      this.deps.onVolumeChange(value / 100);
      this.volumeInput.setAttribute('aria-valuetext', `${value}%`);
    });
    this.muteBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      this.deps.onToggleMute();
      this.syncMuteButton();
    });
    resultsBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      this.deps.onOpenResults();
    });
    this.syncMuteButton();
    this.syncVolumeInput();

    if (this.settings.goalCard.enabled) {
      const goalEl = qs<HTMLDivElement>(root, '.plc-hud-goal');
      qs<HTMLDivElement>(goalEl, '.plc-hud-goal-title').textContent = this.settings.goalCard.title || '本课目标';
      qs<HTMLButtonElement>(goalEl, '.plc-hud-goal-start').addEventListener('click', (event) => {
        event.stopPropagation();
        this.dismissGoal();
      });
      this.goalEl = goalEl;
      this.goalListEl = qs<HTMLUListElement>(goalEl, '.plc-hud-goal-list');
      this.goalMetaEl = qs<HTMLDivElement>(goalEl, '.plc-hud-goal-meta');
    }

    // 里程碑读屏状态区：始终存在于 DOM 中
    const srHud = document.createElement('div');
    srHud.className = 'plc-sr-only plc-sr-hud';
    srHud.setAttribute('role', 'status');
    srHud.setAttribute('aria-live', 'polite');
    srHud.setAttribute('aria-atomic', 'true');
    this.srHud = srHud;

    // 全屏边缘光脉冲层：挂在播放器根元素上，pointer-events:none 不拦截交互
    const edgeEl = document.createElement('div');
    edgeEl.className = 'plc-feedback-edge';
    edgeEl.setAttribute('aria-hidden', 'true');
    this.edgeEl = edgeEl;
    deps.host.appendChild(edgeEl);
    deps.host.appendChild(root);
    deps.host.appendChild(dock);
    deps.host.appendChild(srHud);
  }

  /** 构建学习路径：少于 3 个节点时退化为「已完成 x / y」文字，否则显示节点圆点 */
  private buildPath(): void {
    const path = this.game.learningPath;
    this.pathEl.innerHTML = '';
    this.pathEl.classList.remove('plc-hidden');
    const nodes = path.nodes;
    if (nodes.length < 3) {
      this.pathEl.classList.add('plc-hud-path-text');
      return;
    }
    this.pathEl.classList.remove('plc-hud-path-text');
    for (const node of nodes) {
      const dot = document.createElement('span');
      dot.className = 'plc-hud-dot';
      dot.dataset.nodeId = node.id;
      if (path.showLabels && node.label) {
        const label = document.createElement('span');
        label.className = 'plc-hud-dot-label';
        label.textContent = node.label;
        dot.appendChild(label);
      }
      this.pathEl.appendChild(dot);
    }
  }

  /** 填充目标卡内容并显示（仅在首个非封面页调用一次） */
  private showGoal(): void {
    if (!this.goalEl || !this.goalListEl || !this.goalMetaEl) return;
    const goal = this.settings.goalCard;
    this.goalListEl.innerHTML = '';
    for (const point of goal.points.slice(0, 3)) {
      const li = document.createElement('li');
      li.textContent = point;
      this.goalListEl.appendChild(li);
    }
    const metaParts: string[] = [];
    if (goal.minutes > 0) metaParts.push(`预计 ${goal.minutes} 分钟`);
    if (goal.rewardPreview) metaParts.push(goal.rewardPreview);
    this.goalMetaEl.textContent = metaParts.join(' · ');
    this.goalMetaEl.classList.toggle('plc-hidden', metaParts.length === 0);
    this.goalEl.classList.remove('plc-hidden');
    this.goalVisible = true;
    this.goalShown = true;
  }

  /** 关闭目标卡并记为已读（本课不再显示） */
  dismissGoal(): void {
    if (!this.goalEl) return;
    this.goalEl.classList.add('plc-hidden');
    this.goalVisible = false;
    this.goalShown = true;
  }

  isShowingGoal(): boolean {
    return this.goalVisible;
  }

  /** 刷新 HUD 数值与进度（只做必要的 DOM 写入；同帧多次调用由浏览器合并重排） */
  update(snapshot: GameSnapshot, reason: UpdateReason): void {
    if (this.disposed) return;
    const prev = this.lastSnapshot;
    this.lastSnapshot = snapshot;

    // XP 数字滚动：目标值变化时启动一段 easeOutCubic 过渡
    if (snapshot.xp !== this.targetXp) {
      const gain = snapshot.xp - this.targetXp;
      this.rollFrom = this.shownXp;
      this.targetXp = snapshot.xp;
      const motion = this.root.closest('.plc-root')?.getAttribute('data-motion') ?? 'full';
      if (motion !== 'full' || reason === 'reset') {
        this.rollDuration = 0;
        this.rollElapsed = 0;
        this.rolling = false;
        this.shownXp = snapshot.xp;
        this.xpNum.textContent = `${Math.round(this.shownXp)} XP`;
      } else {
        this.rollDuration = Math.max(120, xpRollDurationMs(Math.abs(gain), this.game.xp));
        this.rollElapsed = 0;
        this.rolling = true;
      }
    }

    // 等级徽章与进度条
    this.levelBadge.textContent = `Lv.${snapshot.level}`;
    if (reason === 'levelUp') {
      this.levelPopElapsed = 1;
      this.levelBadge.classList.remove('plc-hud-pop');
      // 强制重排以重新触发弹出动画，并同步整条进度区的升级闪动
      void this.levelBadge.offsetWidth;
      this.levelBadge.classList.add('plc-hud-pop');
      this.root.classList.add('plc-hud-levelup');
    }
    const info = levelForXp(snapshot.xp, this.game.xp);
    const progress = Math.max(0, Math.min(1, snapshot.levelProgress));
    this.barFill.style.transform = `scaleX(${progress})`;
    if (info.next === null) {
      this.bar.setAttribute('aria-valuemax', '1');
      this.bar.setAttribute('aria-valuenow', '1');
      this.bar.setAttribute('aria-valuetext', `Lv.${info.level}，已满级`);
    } else {
      this.bar.setAttribute('aria-valuemax', String(info.xpForNext));
      this.bar.setAttribute('aria-valuenow', String(info.xpIntoLevel));
      this.bar.setAttribute('aria-valuetext', `Lv.${info.level}，${info.xpIntoLevel} / ${info.xpForNext} 经验`);
    }

    // 连击
    if (this.settings.showCombo) {
      if (snapshot.combo > 0) {
        this.comboEl.classList.remove('plc-hidden');
        const mult = comboMultiplier(snapshot.combo, this.game.combo);
        const comboText = this.settings.comboDisplay === 'flame' ? `连击 ${snapshot.combo} ×${mult}` : `连击 ${snapshot.combo}`;
        if (this.comboEl.textContent !== comboText) this.comboEl.textContent = comboText;
        // 连击档位（3 / 6 / 9 起逐级升温）写入 data-tier 供 CSS 着色
        this.comboEl.dataset.tier = snapshot.combo >= 9 ? '3' : snapshot.combo >= 6 ? '2' : '1';
        if (prev && snapshot.combo > prev.combo) this.bump(this.comboEl);
      } else {
        this.comboEl.classList.add('plc-hidden');
      }
    }

    // 得分（仅 showScore 开启时）
    if (this.settings.showScore) {
      this.scoreEl.classList.remove('plc-hidden');
      const scoreText = `得分 ${snapshot.score}`;
      if (this.scoreEl.textContent !== scoreText) this.scoreEl.textContent = scoreText;
      if (prev && snapshot.score > prev.score) this.bump(this.scoreEl);
    }

    this.updatePath(snapshot);
    this.syncMuteButton();
  }

  /** 刷新学习路径节点状态与「已完成 x / y」文字 */
  private updatePath(snapshot: GameSnapshot): void {
    if (!this.settings.showProgress) return;
    const path = this.game.learningPath;
    if (!path.enabled || path.nodes.length === 0) return;
    const done = new Set(snapshot.pathDone);
    if (path.nodes.length < 3) {
      this.pathEl.classList.remove('plc-hidden');
      this.pathEl.textContent = `已完成 ${snapshot.pathDone.length} / ${snapshot.pathTotal}`;
      return;
    }
    const dots = this.pathEl.querySelectorAll<HTMLSpanElement>('.plc-hud-dot');
    dots.forEach((dot, index) => {
      const node = path.nodes[index];
      if (!node) return;
      dot.classList.toggle('plc-done', done.has(node.id));
      dot.classList.toggle('plc-current', node.pageId === this.currentPage?.id);
    });
  }

  /** 切页时更新当前学习路径节点与整体显隐（封面、隐藏页、未启用时不显示） */
  setPage(pageIndex: number, page: Page | undefined): void {
    if (this.disposed) return;
    this.currentPage = page;
    const hidden =
      !this.deps.gameEnabled ||
      !this.settings.enabled ||
      pageIndex < 0 ||
      !page ||
      (this.settings.hideOnCover && pageIndex === 0) ||
      this.settings.hidePages.includes(page.id);
    this.root.classList.toggle('plc-hidden', hidden);
    this.dock.classList.toggle('plc-hidden', hidden);
    if (hidden) {
      this.hideToast();
      if (this.goalVisible) this.dismissGoal();
      return;
    }
    // 开场目标卡：首个非封面页展示一次
    if (this.goalEl && this.settings.goalCard.enabled && !this.goalShown && pageIndex > 0) {
      this.showGoal();
    }
    if (this.lastSnapshot) this.updatePath(this.lastSnapshot);
  }

  /** 显示一条短暂 Toast（连击 / 升级 / 徽章 / 路径完成） */
  toast(kind: 'combo' | 'levelUp' | 'badge' | 'path', text: string): void {
    if (this.disposed || !text) return;
    if (kind === 'badge' && !this.game.badges.enabled) return;
    const duration = kind === 'badge' ? this.game.badges.toastMs : kind === 'levelUp' ? 2000 : 1800;
    this.toastEl.textContent = text;
    this.toastEl.dataset.kind = kind;
    this.toastEl.classList.remove('plc-hidden');
    this.toastRemaining = duration;
  }

  private hideToast(): void {
    this.toastEl.classList.add('plc-hidden');
    this.toastRemaining = 0;
  }

  /** 每帧推进数字滚动、等级弹出与 Toast 计时；返回是否仍有活动动画 */
  advance(dtMs: number): void {
    if (this.disposed) return;
    if (this.rolling) {
      this.rollElapsed += dtMs;
      const t = Math.min(1, this.rollDuration > 0 ? this.rollElapsed / this.rollDuration : 1);
      const eased = ease('easeOutCubic', t);
      this.shownXp = this.rollFrom + (this.targetXp - this.rollFrom) * eased;
      this.xpNum.textContent = `${Math.round(this.shownXp)} XP`;
      if (t >= 1) {
        this.rolling = false;
        this.shownXp = this.targetXp;
      }
    }
    if (this.levelPopElapsed > 0) {
      this.levelPopElapsed += dtMs;
      if (this.levelPopElapsed >= 240) {
        this.levelPopElapsed = 0;
        this.levelBadge.classList.remove('plc-hud-pop');
        this.root.classList.remove('plc-hud-levelup');
      }
    }
    if (this.toastRemaining > 0) {
      this.toastRemaining -= dtMs;
      if (this.toastRemaining <= 0) this.hideToast();
    }
  }

  isBusy(): boolean {
    return this.rolling || this.levelPopElapsed > 0 || this.toastRemaining > 0;
  }

  /** 给 HUD 数值胶囊重播一次跳动动画（先移除类并强制重排，保证连续触发也能重放） */
  private bump(el: HTMLElement): void {
    el.classList.remove('plc-hud-bump');
    void el.offsetWidth;
    el.classList.add('plc-hud-bump');
  }

  /** 全屏边缘光脉冲：答错红色 / 升级与连击金色；仅切换 class 触发纯 opacity 动画，250ms 冷却 */
  pulseEdge(kind: 'wrong' | 'hit'): void {
    if (this.disposed || !this.edgeEl) return;
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    if (now - this.lastEdgeAt < 250) return;
    this.lastEdgeAt = now;
    this.edgeEl.classList.remove('plc-edge-wrong', 'plc-edge-hit');
    void this.edgeEl.offsetWidth;
    this.edgeEl.classList.add(kind === 'wrong' ? 'plc-edge-wrong' : 'plc-edge-hit');
  }

  /** 舞台缩放变化时写入 --plc-hud-scale：桌面端下限 0.9（保证 1280×720 下 HUD 关键数字有效字号 ≥18px），窄屏下限 0.75，上限 1.5，与设置缩放相乘 */
  setScale(scale: number): void {
    const narrow = typeof window !== 'undefined' && window.innerWidth <= 760;
    const minScale = narrow ? 0.75 : 0.9;
    const clamped = Math.max(minScale, Math.min(1.5, Number.isFinite(scale) ? scale : 1));
    this.root.style.setProperty('--plc-hud-scale', String(Math.round(clamped * 100) / 100));
    this.root.style.setProperty('--plc-hud-user-scale', String(this.settings.scale));
  }

  /** 重开会话时复位显示值、Toast 与目标卡 */
  reset(): void {
    this.shownXp = 0;
    this.targetXp = 0;
    this.rollFrom = 0;
    this.rollElapsed = 0;
    this.rollDuration = 0;
    this.rolling = false;
    this.xpNum.textContent = '0 XP';
    this.levelBadge.textContent = 'Lv.1';
    this.barFill.style.transform = 'scaleX(0)';
    this.comboEl.classList.add('plc-hidden');
    this.scoreEl.classList.add('plc-hidden');
    this.levelBadge.classList.remove('plc-hud-pop');
    this.root.classList.remove('plc-hud-levelup');
    this.comboEl.classList.remove('plc-hud-bump');
    this.scoreEl.classList.remove('plc-hud-bump');
    this.edgeEl?.classList.remove('plc-edge-wrong', 'plc-edge-hit');
    this.levelPopElapsed = 0;
    this.hideToast();
    this.goalShown = false;
    if (this.goalEl) {
      this.goalEl.classList.add('plc-hidden');
      this.goalVisible = false;
    }
    this.syncMuteButton();
  }

  /** 按音频引擎当前音量同步滑块位置与读屏百分比文本 */
  private syncVolumeInput(): void {
    const raw = Number(this.deps.getVolume());
    const percent = Math.round(Math.max(0, Math.min(1, Number.isFinite(raw) ? raw : 1)) * 100);
    this.volumeInput.value = String(percent);
    this.volumeInput.style.setProperty('--plc-vol', `${percent}%`);
    this.volumeInput.setAttribute('aria-valuetext', `${percent}%`);
  }

  /** 同步静音按钮的图标、按下状态与读屏文案 */
  private syncMuteButton(): void {
    const muted = this.deps.isMuted();
    this.muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    this.muteBtn.setAttribute('title', muted ? '取消静音' : '静音');
    this.muteBtn.classList.toggle('is-muted', muted);
    const icon = this.muteBtn.querySelector<HTMLElement>('.plc-sound-icon');
    if (icon) icon.innerHTML = playerIcon(muted ? 'mute' : 'volume', 17);
    const label = this.muteBtn.querySelector<HTMLElement>('.plc-sound-label');
    if (label) label.textContent = muted ? '已静音' : '静音';
  }

  /** 外部静音切换后刷新按钮状态（播放器 toggleMute 调用） */
  refreshMute(): void {
    this.syncMuteButton();
  }

  /** 写入里程碑读屏状态区（.plc-sr-hud） */
  announce(text: string): void {
    if (this.disposed || !text) return;
    this.srHud.textContent = text;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    try {
      this.root.remove();
      this.dock.remove();
      this.srHud.remove();
      this.edgeEl?.remove();
      this.edgeEl = null;
    } catch {
      // 忽略移除异常
    }
  }
}
