/**
 * 结算四幕覆盖层（ResultsOverlay）：报告（统计卡 + 错题回顾）→ 星级与徽章 → 经验滚动 → 行动按钮。
 * 遮罩纯色、不使用 backdrop-filter；打开 300ms 后可用 Esc / 空格 / 回车 / 点击遮罩跳过剩余幕；
 * 首次打开时按设置播放一次全屏彩纸庆祝（每课最多一次）。
 */

import { ease } from '@/shared/animation';
import type { GameSettings, ResultsActSettings, ResultsSettings } from '@/shared/types';
import type { AudioEngine } from './audioEngine';
import type { SessionSummary } from './gameState';

export interface ResultsCallbacks {
  onRestart: () => void;
  onNextPage: () => void;
  onClose: () => void;
  announce: (text: string) => void;
  /** 点击错题项：跳回原题所在页面重新作答（未完成题再次作答仍计分） */
  onWrongJump?: (nodeId: string) => void;
}

export interface ResultsOverlayDeps {
  host: HTMLElement;
  callbacks: ResultsCallbacks;
  audio: AudioEngine;
  mood: () => 'full' | 'calm' | 'off';
  celebrateOnce: () => boolean;
  /** 经验滚动参数（缺省按 0.8 秒线性） */
  xpSettings?: GameSettings['xp'];
  /** 错题回顾的题目标题描述（含错因标签与解析） */
  describeWrong?: (nodeId: string) => { title: string; answer: string; cause?: string; explanation?: string } | null;
  /** 徽章名称与说明描述 */
  describeBadge?: (badgeId: string) => { name: string; description: string } | null;
}

const SKIP_DELAY_MS = 300;
const STAR_INTERVAL_MS = 300;
const BADGE_INTERVAL_MS = 280;
const MAX_VISIBLE_BADGES = 8;
const MAX_WRONG_PREVIEW = 5;

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

export class ResultsOverlay {
  private deps: ResultsOverlayDeps;
  private root: HTMLDivElement;
  private panel: HTMLDivElement;
  private scrim: HTMLDivElement;
  private confettiEl: HTMLDivElement;
  private reportEl: HTMLElement;
  private starsEl: HTMLElement;
  private xpEl: HTMLElement;
  private ctaEl: HTMLElement;
  private ctaBtn: HTMLButtonElement;
  private hintEl: HTMLDivElement;

  private openFlag = false;
  private skippableFlag = false;
  private openElapsed = 0;
  private actElapsed = 0;
  private actIndex = 0;
  private acts: ResultsActSettings[] = [];
  private settings: ResultsSettings | null = null;
  private summary: SessionSummary | null = null;
  private lastFocused: HTMLElement | null = null;

  private starEls: HTMLSpanElement[] = [];
  private starsRevealed = 0;
  private badgeEls: HTMLDivElement[] = [];
  private badgesRevealed = 0;
  /** 当前星级幕的徽章揭示间隔（按幕时长动态压缩，保证最后一枚也能在幕内点亮） */
  private badgeIntervalMs = BADGE_INTERVAL_MS;
  private xpValueEl: HTMLSpanElement | null = null;
  private xpFillEl: HTMLDivElement | null = null;
  private xpRollElapsed = 0;
  private xpRollDuration = 0;
  private xpRolling = false;

  constructor(deps: ResultsOverlayDeps) {
    this.deps = deps;
    const root = document.createElement('div');
    root.className = 'plc-results plc-hidden';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'plc-results-title');

    const scrim = document.createElement('div');
    scrim.className = 'plc-results-scrim';
    scrim.addEventListener('click', (event) => {
      event.stopPropagation();
      if (this.isSkippable()) this.skip();
    });

    const panel = document.createElement('div');
    panel.className = 'plc-results-panel';
    panel.tabIndex = -1;

    const mk = (id: string, tag = 'section'): HTMLElement => {
      const el = document.createElement(tag);
      el.className = 'plc-results-act';
      el.dataset.act = id;
      return el;
    };
    this.reportEl = mk('report');
    this.starsEl = mk('stars');
    this.xpEl = mk('xp');
    this.ctaEl = mk('cta');
    panel.appendChild(this.reportEl);
    panel.appendChild(this.starsEl);
    panel.appendChild(this.xpEl);
    panel.appendChild(this.ctaEl);

    const hint = document.createElement('div');
    hint.className = 'plc-results-hint plc-hidden';
    hint.textContent = '按 Esc / 空格跳过';
    this.hintEl = hint;
    panel.appendChild(hint);

    // 结算彩纸层挂在结果覆盖层内，高于面板与遮罩，仅做 transform / opacity 合成动画
    const confetti = document.createElement('div');
    confetti.className = 'plc-results-confetti';
    confetti.setAttribute('aria-hidden', 'true');
    this.confettiEl = confetti;

    root.appendChild(scrim);
    root.appendChild(panel);
    root.appendChild(confetti);
    root.addEventListener('click', (event) => {
      if (event.target === root && this.isSkippable()) this.skip();
    });
    this.root = root;
    this.scrim = scrim;
    this.panel = panel;
    this.ctaBtn = document.createElement('button');
    deps.host.appendChild(root);
  }

  /** 打开结算：按摘要内容渲染四幕并从头播放；可在打开后重复调用前先 close */
  open(input: SessionSummary, settings: ResultsSettings, opts: { reason: 'auto' | 'manual' | 'page' | 'end' } = { reason: 'manual' }): void {
    if (this.openFlag) return;
    void opts;
    if (!settings.enabled) return;
    this.summary = input;
    this.settings = settings;
    this.acts = settings.acts.filter((act) => act.enabled);
    // 保证至少存在行动幕，且顺序为 report → stars → xp → cta
    if (!this.acts.some((act) => act.id === 'cta')) {
      const def = settings.acts.find((act) => act.id === 'cta') ?? { id: 'cta' as const, enabled: true, durationMs: 900 };
      this.acts = [...this.acts, { ...def, enabled: true }];
    }
    if (this.acts.length === 0) return;
    this.renderContent(input, settings);
    this.scrim.style.background = `rgba(4, 10, 11, ${Math.max(0.5, Math.min(0.95, settings.scrimAlpha))})`;
    this.openFlag = true;
    this.skippableFlag = false;
    this.openElapsed = 0;
    this.actElapsed = 0;
    // 动效 off：直接落最后一幕（等同跳过到行动按钮），内容仍全部渲染并播报
    this.actIndex = this.deps.mood() === 'off' ? this.acts.length - 1 : 0;
    this.xpRolling = false;
    try {
      this.lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    } catch {
      this.lastFocused = null;
    }
    this.root.classList.remove('plc-hidden');
    this.applyAct();
    try {
      this.panel.focus({ preventScroll: true });
    } catch {
      // 忽略聚焦失败
    }
    // 首次打开：播放结算开场音效与全屏彩纸庆祝（每课最多一次）
    const firstOpen = this.deps.celebrateOnce();
    if (firstOpen) {
      this.deps.audio.play('resultsOpen');
      if (settings.fullscreenCelebration && this.deps.mood() === 'full') {
        this.spawnConfetti();
      }
    }
    // 播报结算摘要
    const accuracy = Math.round(input.firstTryAccuracy * 100);
    const text = `本课完成：得分 ${input.score}，首次正确率 ${accuracy}%，${input.stars} 星，获得 ${input.badges.length} 枚徽章`;
    try {
      this.deps.callbacks.announce(text);
    } catch {
      // 忽略播报异常
    }
  }

  /** 在结算层内生成 DOM 彩纸：从面板中心抛散后翻飞下落，不占 Pixi 粒子配额 */
  private spawnConfetti(): void {
    const host = this.confettiEl;
    host.innerHTML = '';
    const colors = ['#F4B740', '#FF7A59', '#5FD3C4', '#2457F5', '#FFFFFF', '#C4A7FF'];
    const count = 24;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement('i');
      piece.className = 'plc-confetti';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const dist = 180 + Math.random() * 300;
      piece.style.setProperty('--cx', `${Math.round(Math.cos(angle) * dist)}px`);
      piece.style.setProperty('--cy', `${Math.round(Math.sin(angle) * dist - 80)}px`);
      piece.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 260)}px`);
      piece.style.setProperty('--rot', `${Math.round(360 + Math.random() * 720)}deg`);
      piece.style.setProperty('--c', colors[i % colors.length]);
      piece.style.setProperty('--delay', `${Math.round(Math.random() * 120)}ms`);
      piece.style.setProperty('--dur', `${Math.round(900 + Math.random() * 400)}ms`);
      frag.appendChild(piece);
    }
    host.appendChild(frag);
  }

  /** 渲染四幕的 DOM 内容（使用转义后的纯文本，避免模板内容注入） */
  private renderContent(summary: SessionSummary, settings: ResultsSettings): void {
    const accuracyPct = Math.round(summary.firstTryAccuracy * 100);

    // ① 报告：统计卡 + 错题回顾
    const stats: string[] = [];
    stats.push(`<div class="plc-results-stat"><span class="plc-stat-num">${summary.xp}</span><span class="plc-stat-label">总经验</span></div>`);
    if (settings.showAccuracy) {
      stats.push(`<div class="plc-results-stat"><span class="plc-stat-num">${accuracyPct}%</span><span class="plc-stat-label">首次正确率</span></div>`);
    }
    if (settings.showCombo) {
      stats.push(`<div class="plc-results-stat"><span class="plc-stat-num">${summary.peakCombo}</span><span class="plc-stat-label">最高连击</span></div>`);
    }
    if (settings.showTime) {
      stats.push(`<div class="plc-results-stat"><span class="plc-stat-num">${formatTime(summary.elapsedMs)}</span><span class="plc-stat-label">用时</span></div>`);
    }
    if (settings.showScore) {
      stats.push(`<div class="plc-results-stat"><span class="plc-stat-num">${summary.score}</span><span class="plc-stat-label">得分</span></div>`);
    }
    let wrongHtml = '';
    const canJump = typeof this.deps.callbacks.onWrongJump === 'function';
    if (settings.showWrongList) {
      const items = summary.wrongNodeIds.map((nodeId, index) => {
        const info = this.deps.describeWrong?.(nodeId);
        const title = info?.title || `第 ${index + 1} 题`;
        const cause = info?.cause ? `<span class="plc-wrong-cause">错因：${escapeHtml(info.cause)}</span>` : '';
        const answer = info?.answer ? `<span class="plc-wrong-answer">正确答案：${escapeHtml(info.answer)}</span>` : '';
        const explanation = info?.explanation ? `<span class="plc-wrong-explanation">${escapeHtml(info.explanation)}</span>` : '';
        const inner = `<span class="plc-wrong-title">${escapeHtml(title)}</span>${cause}${answer}${explanation}`;
        // 错题项为可点击按钮：跳回原页重新作答（无回调时保持静态展示）
        if (!canJump) return `<li class="plc-results-wrong-item">${inner}</li>`;
        return `<li class="plc-results-wrong-item plc-results-wrong-jumpable"><button type="button" class="plc-wrong-jump" data-node-id="${escapeHtml(nodeId)}" aria-label="回到原题：${escapeHtml(title)}">${inner}<span class="plc-wrong-jump-hint">回到原题 ›</span></button></li>`;
      });
      if (items.length === 0) {
        wrongHtml = '<div class="plc-results-wrong-empty">全部首次答对，没有错题。</div>';
      } else {
        const more = items.length > MAX_WRONG_PREVIEW ? `<button type="button" class="plc-results-more">展开全部 ${items.length} 题</button>` : '';
        wrongHtml = `<div class="plc-results-wrong"><div class="plc-results-wrong-title">错题回顾（${items.length}）</div><ul class="plc-results-wrong-list">${items.join('')}</ul>${more}</div>`;
      }
    }
    this.reportEl.innerHTML = `
      <h2 id="plc-results-title" class="plc-results-title">本课结算</h2>
      <div class="plc-results-stats">${stats.join('')}</div>
      ${wrongHtml}
    `;
    const moreBtn = this.reportEl.querySelector<HTMLButtonElement>('.plc-results-more');
    moreBtn?.addEventListener('click', () => {
      const list = this.reportEl.querySelector('.plc-results-wrong');
      const expanded = list?.classList.toggle('plc-results-wrong-expanded') ?? false;
      moreBtn.textContent = expanded ? '收起错题' : `展开全部 ${summary.wrongNodeIds.length} 题`;
    });
    // 错题项点击回跳：停止冒泡避免触发遮罩跳过
    this.reportEl.querySelectorAll<HTMLButtonElement>('.plc-wrong-jump').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const nodeId = btn.dataset.nodeId;
        if (nodeId) this.deps.callbacks.onWrongJump?.(nodeId);
      });
    });

    // ② 星级与徽章
    const starsHtml = [0, 1, 2]
      .map((index) => `<span class="plc-results-star${index < summary.stars ? ' plc-star-earned' : ''}" data-index="${index}" aria-hidden="true">★</span>`)
      .join('');
    let badgesHtml = '';
    if (settings.showBadges) {
      const earned = summary.badges.slice(0, MAX_VISIBLE_BADGES).map((id) => {
        const info = this.deps.describeBadge?.(id);
        return `<div class="plc-results-badge"><span class="plc-badge-name">${escapeHtml(info?.name ?? id)}</span><span class="plc-badge-desc">${escapeHtml(info?.description ?? '')}</span></div>`;
      });
      badgesHtml = earned.length > 0
        ? `<div class="plc-results-badges-title">获得徽章（${summary.badges.length}）</div><div class="plc-results-badges">${earned.join('')}</div>`
        : '<div class="plc-results-badges-empty">本课暂未获得徽章，继续挑战吧。</div>';
    }
    this.starsEl.innerHTML = `
      <div class="plc-results-stars" role="img" aria-label="获得 ${summary.stars} 星">${starsHtml}</div>
      <div class="plc-results-stars-num">${summary.stars} / 3 星</div>
      ${badgesHtml}
    `;

    // ③ 经验与等级
    const info = this.xpLevel(summary.xp);
    this.xpEl.innerHTML = `
      <div class="plc-results-xp-title">本课经验</div>
      <div class="plc-results-xp-num"><span class="plc-results-xp-value">0</span><span class="plc-xp-unit"> XP</span></div>
      <div class="plc-results-xp-level">Lv.${info.level}<span class="plc-xp-progress-text"> · 等级进度 ${Math.round(summary.levelProgress * 100)}%</span></div>
      <div class="plc-results-xp-bar"><div class="plc-results-xp-fill"></div></div>
    `;

    // ④ 行动按钮
    this.ctaEl.innerHTML = `
      <button type="button" class="plc-results-cta">${escapeHtml(settings.ctaText || '再挑战一次')}</button>
      <div class="plc-results-cta-sub">按 Enter 确认</div>
    `;
  }

  /** 由累计经验推算等级（用于经验幕展示） */
  private xpLevel(xp: number): { level: number } {
    const thresholds = this.deps.xpSettings?.thresholds ?? [0, 60, 150, 280, 450, 660];
    let level = 1;
    for (let i = 0; i < thresholds.length; i += 1) {
      if (xp >= thresholds[i]) level = i + 1;
    }
    return { level };
  }

  /** 切换到当前幕：更新激活样式、星级与经验初始状态、CTA 聚焦 */
  private applyAct(): void {
    const act = this.acts[this.actIndex];
    if (!act) return;
    const map: Record<string, HTMLElement> = {
      report: this.reportEl,
      stars: this.starsEl,
      xp: this.xpEl,
      cta: this.ctaEl,
    };
    for (const [id, el] of Object.entries(map)) {
      el.classList.toggle('plc-results-act-active', id === act.id);
    }
    this.hintEl.classList.toggle('plc-hidden', !this.isSkippable() || this.actIndex >= this.acts.length - 1);
    if (act.id === 'stars') {
      this.starEls = Array.from(this.starsEl.querySelectorAll<HTMLSpanElement>('.plc-results-star'));
      this.badgeEls = Array.from(this.starsEl.querySelectorAll<HTMLDivElement>('.plc-results-badge'));
      this.starsRevealed = 0;
      this.badgesRevealed = 0;
      // 徽章揭示间隔按幕时长动态压缩：默认 1400ms 幕内 7–8 枚徽章也能全部亮起
      this.badgeIntervalMs = Math.min(
        BADGE_INTERVAL_MS,
        Math.max(80, (Math.max(0, act.durationMs) - 240) / Math.max(1, this.badgeEls.length)),
      );
      for (const el of this.starEls) el.classList.remove('plc-on');
      for (const el of this.badgeEls) el.classList.remove('plc-on');
    }
    if (act.id === 'xp') {
      this.xpValueEl = this.xpEl.querySelector<HTMLSpanElement>('.plc-results-xp-value');
      this.xpFillEl = this.xpEl.querySelector<HTMLDivElement>('.plc-results-xp-fill');
      this.xpRollElapsed = 0;
      this.xpRollDuration = Math.min(act.durationMs, this.xpRollMs());
      this.xpRolling = true;
      if (this.xpValueEl) this.xpValueEl.textContent = '0';
      if (this.xpFillEl) this.xpFillEl.style.transform = 'scaleX(0)';
    }
    if (act.id === 'cta') {
      // 行动幕出现后按设置绑定主按钮动作
      this.ctaBtn = this.ctaEl.querySelector<HTMLButtonElement>('.plc-results-cta') ?? this.ctaBtn;
      this.ctaBtn.onclick = () => this.triggerCta();
      try {
        this.ctaBtn.focus({ preventScroll: true });
      } catch {
        // 忽略聚焦失败
      }
    }
  }

  /** 计算经验滚动时长（毫秒）：x = base + perDecade × log10(max(1, xp))，封顶 cap */
  private xpRollMs(): number {
    const summary = this.summary;
    if (!summary) return 800;
    const roll = this.deps.xpSettings?.roll;
    if (!roll) return 800;
    const sec = Math.min(roll.capSec, roll.baseSec + roll.perDecadeSec * Math.log10(Math.max(1, summary.xp)));
    return Math.max(0, Math.round(sec * 1000));
  }

  /** 每帧推进：可跳过标记、星级与徽章逐颗 / 逐枚点亮、经验数字滚动与幕间切换 */
  advance(dtMs: number): void {
    if (!this.openFlag) return;
    const dt = Math.max(0, dtMs);
    this.openElapsed += dt;
    if (!this.skippableFlag && this.openElapsed >= SKIP_DELAY_MS) {
      this.skippableFlag = true;
      if (this.actIndex < this.acts.length - 1) this.hintEl.classList.remove('plc-hidden');
    }
    const act = this.acts[this.actIndex];
    if (!act) return;
    this.actElapsed += dt;
    if (act.id === 'stars') {
      // 单颗 pop 220ms、间隔 300ms；徽章每枚 280ms 依次亮起
      while (this.starsRevealed < this.starEls.length && this.starsRevealed < (this.summary?.stars ?? 0)) {
        const threshold = this.starsRevealed * STAR_INTERVAL_MS;
        if (this.actElapsed < threshold) break;
        this.starEls[this.starsRevealed].classList.add('plc-on');
        this.deps.audio.play('star');
        this.starsRevealed += 1;
      }
      while (this.badgesRevealed < this.badgeEls.length) {
        const threshold = this.badgesRevealed * this.badgeIntervalMs;
        if (this.actElapsed < threshold) break;
        this.badgeEls[this.badgesRevealed].classList.add('plc-on');
        this.badgesRevealed += 1;
      }
    }
    if (act.id === 'xp' && this.xpRolling && this.summary) {
      this.xpRollElapsed += dt;
      const t = this.xpRollDuration > 0 ? Math.min(1, this.xpRollElapsed / this.xpRollDuration) : 1;
      const value = Math.round(this.summary.xp * ease('easeOutCubic', t));
      if (this.xpValueEl) this.xpValueEl.textContent = String(value);
      if (this.xpFillEl) this.xpFillEl.style.transform = `scaleX(${Math.max(0, Math.min(1, this.summary.levelProgress)) * ease('easeOutCubic', t)})`;
      if (t >= 1) {
        this.xpRolling = false;
        this.finalizeXp();
      }
    }
    if (this.actElapsed >= act.durationMs && this.actIndex < this.acts.length - 1) {
      if (act.id === 'stars') this.flushStars();
      if (act.id === 'xp') this.finalizeXp();
      this.actIndex += 1;
      this.actElapsed = 0;
      this.applyAct();
    }
  }

  /** 立即点亮尚未揭示的已得星与全部徽章（切幕 / 跳过时保证终态完整） */
  private flushStars(): void {
    const earned = Math.min(this.starEls.length, this.summary?.stars ?? 0);
    while (this.starsRevealed < earned) {
      this.starEls[this.starsRevealed].classList.add('plc-on');
      this.starsRevealed += 1;
    }
    while (this.badgesRevealed < this.badgeEls.length) {
      this.badgeEls[this.badgesRevealed].classList.add('plc-on');
      this.badgesRevealed += 1;
    }
  }

  /** 经验幕结束时直接落到最终数值 */
  private finalizeXp(): void {
    if (this.summary) {
      if (this.xpValueEl) this.xpValueEl.textContent = String(this.summary.xp);
      if (this.xpFillEl) this.xpFillEl.style.transform = `scaleX(${Math.max(0, Math.min(1, this.summary.levelProgress))})`;
    }
    this.xpRolling = false;
  }

  /** 跳过剩余幕：直接切到最后一幕（CTA）；仅在可跳过后生效 */
  skip(): boolean {
    if (!this.openFlag || !this.isSkippable()) return false;
    if (this.actIndex < this.acts.length - 1) {
      if (this.acts[this.actIndex]?.id === 'stars') this.flushStars();
      this.finalizeXp();
      this.actIndex = this.acts.length - 1;
      this.actElapsed = 0;
      this.applyAct();
    }
    return true;
  }

  /** 处理结算期间的按键：Esc / 空格 / 回车先跳过剩余幕，已在 CTA 时触发主按钮 */
  handleKey(key: string): boolean {
    if (!this.openFlag) return false;
    if (key !== 'Escape' && key !== ' ' && key !== 'Enter') return false;
    if (this.actIndex < this.acts.length - 1) {
      if (this.isSkippable()) this.skip();
      return true;
    }
    if (key === 'Enter' || key === ' ') this.triggerCta();
    return true;
  }

  /** 触发主按钮动作：再挑战 / 下一页 / 仅关闭 */
  triggerCta(): void {
    if (!this.openFlag) return;
    const action = this.settings?.ctaAction ?? 'restart';
    this.close();
    if (action === 'restart') this.deps.callbacks.onRestart();
    else if (action === 'nextPage') this.deps.callbacks.onNextPage();
  }

  isOpen(): boolean {
    return this.openFlag;
  }

  isSkippable(): boolean {
    return this.openFlag && this.skippableFlag && this.settings?.skippable !== false;
  }

  /** 关闭结算并恢复打开前的焦点 */
  close(): void {
    if (!this.openFlag) return;
    this.openFlag = false;
    this.skippableFlag = false;
    this.xpRolling = false;
    // 清理结算彩纸节点，避免再次打开时叠加
    this.confettiEl.innerHTML = '';
    this.root.classList.add('plc-hidden');
    const target = this.lastFocused;
    this.lastFocused = null;
    try {
      if (target && typeof target.focus === 'function' && document.contains(target)) target.focus({ preventScroll: true });
      else this.deps.host.focus?.({ preventScroll: true });
    } catch {
      // 忽略聚焦恢复失败
    }
    try {
      this.deps.callbacks.onClose();
    } catch {
      // 忽略回调异常
    }
  }

  dispose(): void {
    this.openFlag = false;
    try {
      this.root.remove();
    } catch {
      // 忽略移除异常
    }
    void this.panel;
  }
}
