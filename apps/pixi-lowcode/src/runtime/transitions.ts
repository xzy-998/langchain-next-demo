/**
 * 页面转场调度器：接管页面切换过渡的遮罩准备、两段式退出/进入曲线、章节过场卡、跳过与中断。
 * 由播放器在 gotoPage 中调用 begin / advance / skip / interrupt / finish，自身不持有计时器。
 */

import { Container, Graphics } from 'pixi.js';
import { ease } from '@/shared/animation';
import { TRANSITION_SPECS, transitionExitRatio } from '@/shared/transitionOptions';
import type { ChapterCard, EasingName, MotionLevel, Page, PageTransition, TransitionType } from '@/shared/types';
import type { PageAnimator } from './animator';
import type { AudioEngine } from './audioEngine';
import type { BuiltScene } from './types';

/** 转场期间所需的页面结构（与播放器 ActivePage 结构兼容） */
export interface TransitionPage {
  index: number;
  scene: BuiltScene;
  animator: PageAnimator;
  root: Container;
}

export interface TransitionRequest {
  old: TransitionPage | null;
  next: TransitionPage;
  config: PageTransition;
  page: Page;
  pageIndex: number;
  motionLevel: MotionLevel;
  reducedMotion: boolean;
}

export interface TransitionDirectorDeps {
  world: Container;
  /** 播放器根元素（章节卡与跳过按钮挂载在 chapterHost 上） */
  root: HTMLElement;
  chapterHost: HTMLElement;
  getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
  /** 设计画布尺寸（遮罩与位移按设计坐标计算） */
  canvas: { width: number; height: number };
  onWake: () => void;
  onActivated: (next: TransitionPage) => void;
  onCleared: (old: TransitionPage | null) => void;
  announce: (text: string) => void;
  audio?: AudioEngine | null;
}

/** 百叶窗转场的条带数量 */
const BLINDS_BAND_COUNT = 8;
/** 转场开始后可跳过 / 可中断的最短时间（毫秒） */
const SKIP_AFTER_MS = 300;
/** 章节卡进入与退场时长（毫秒） */
const CHAPTER_ENTER_MS = 280;
const CHAPTER_EXIT_MS = 220;
/** 减少动效档位普通转场的固定时长（毫秒） */
const CALM_FADE_MS = 150;

interface ChapterDom {
  card: ChapterCard;
  el: HTMLDivElement;
  cardEl: HTMLDivElement;
}

interface ActiveTransition {
  old: TransitionPage | null;
  next: TransitionPage;
  /** 生效的转场配置（calm 下普通类型已改写为 fade 150ms） */
  kind: TransitionType;
  elapsed: number;
  total: number;
  exitRatio: number;
  enterEasing: EasingName;
  exitEasing: EasingName;
  skipAfterMs: number;
  calm: boolean;
  chapter: ChapterDom | null;
  wipeMask: Graphics | null;
  circleMask: Graphics | null;
  blindsMask: Graphics | null;
  /** 遮罩转场的金色揭示边缘（wipe / circle / blinds） */
  edge: Graphics | null;
  /** 3D 翻转 / 立方转场的明暗遮罩 */
  shade: Graphics | null;
  skipBtn: HTMLButtonElement | null;
}

export class TransitionDirector {
  private deps: TransitionDirectorDeps;
  private state: ActiveTransition | null = null;
  /** 本次会话已播放过章节卡的页面，重看不重播 */
  private seenChapterPages = new Set<string>();
  /** 最近一次完成转场的时长记录（自然完成记时长预算，提前跳过记实际经过的动画时长） */
  private lastCompleted: { plannedMs: number; elapsedMs: number; skipped: boolean } | null = null;
  private disposed = false;

  constructor(deps: TransitionDirectorDeps) {
    this.deps = deps;
  }

  /**
   * 开始转场：准备遮罩、首帧视觉、章节卡；返回是否进入了转场态（false = 调用方直接切页）。
   * motionLevel 为 off、类型为 none、时长不足或没有旧页时直接返回 false。
   */
  begin(req: TransitionRequest): boolean {
    if (this.disposed) return false;
    const { old, next, config, page } = req;
    if (!old || !config) return false;
    if (config.type === 'none' || !(config.duration > 0)) return false;
    const level: MotionLevel = req.motionLevel;
    if (level === 'off') return false;
    if (this.state) this.interrupt();

    const calm = level === 'calm';
    const spec = TRANSITION_SPECS[config.type] ?? TRANSITION_SPECS.fade;
    let kind: TransitionType = config.type;
    let total: number;
    let exitRatio: number;
    let enterEasing: EasingName = spec.enterEasing;
    let exitEasing: EasingName = spec.exitEasing;
    let skipAfterMs = calm ? 0 : SKIP_AFTER_MS;
    let chapter: ChapterDom | null = null;

    if (config.type === 'chapter') {
      const card = page.chapter && page.chapter.enabled !== false ? page.chapter : null;
      // 同一 chapter 页只播一次：再次进入按普通 fade 切页
      const showChapter = !!card && !this.seenChapterPages.has(page.id);
      if (showChapter && card) {
        const rawHold = Number.isFinite(card.holdMs) ? card.holdMs : 600;
        const holdMs = Math.max(0, Math.min(2000, rawHold));
        this.seenChapterPages.add(page.id);
        // 章节卡降级：off 不显示（上方已直接返回 false）；calm 静态卡停留 holdMs，无动画
        total = calm ? Math.max(1, holdMs) : Math.max(1, config.duration) + holdMs;
        skipAfterMs = calm ? 0 : SKIP_AFTER_MS;
        exitRatio = transitionExitRatio({ type: 'chapter', exitRatio: config.exitRatio });
        chapter = this.buildChapter(card, calm);
        this.deps.chapterHost.appendChild(chapter.el);
        this.announceChapter(card);
        if (!calm) this.deps.audio?.play('chapter');
      } else {
        kind = 'fade';
        total = calm ? CALM_FADE_MS : Math.max(1, config.duration);
        exitRatio = TRANSITION_SPECS.fade.exitRatio;
        enterEasing = TRANSITION_SPECS.fade.enterEasing;
        exitEasing = TRANSITION_SPECS.fade.exitEasing;
      }
    } else if (calm) {
      // calm：普通转场统一按 150ms fade 播放
      kind = 'fade';
      total = CALM_FADE_MS;
      exitRatio = TRANSITION_SPECS.fade.exitRatio;
      enterEasing = TRANSITION_SPECS.fade.enterEasing;
      exitEasing = TRANSITION_SPECS.fade.exitEasing;
    } else {
      total = Math.max(1, config.duration);
      exitRatio = transitionExitRatio(config);
    }

    const state: ActiveTransition = {
      old,
      next,
      kind,
      elapsed: 0,
      total: Math.max(1, total),
      exitRatio,
      enterEasing,
      exitEasing,
      skipAfterMs,
      calm,
      chapter,
      wipeMask: null,
      circleMask: null,
      blindsMask: null,
      edge: null,
      shade: null,
      skipBtn: null,
    };

    // 重置两页根变换（同时清除旧遮罩），再为居中与擦除转场挂载新的变换和遮罩
    this.resetRootTransform(next.root);
    this.resetRootTransform(old.root);
    if (kind === 'zoom' || kind === 'flip' || kind === 'cube') {
      this.centerRoot(next.root);
      this.centerRoot(old.root);
    }
    const { height } = this.deps.canvas;
    if (kind === 'wipe') {
      const mask = new Graphics();
      mask.rect(0, 0, 1, height);
      mask.fill({ color: '#ffffff' });
      next.root.addChild(mask);
      next.root.mask = mask;
      state.wipeMask = mask;
    }
    if (kind === 'circle' || kind === 'blinds') {
      const mask = new Graphics();
      next.root.addChild(mask);
      next.root.mask = mask;
      if (kind === 'circle') state.circleMask = mask;
      else state.blindsMask = mask;
    }
    // 遮罩类转场在最上层追加金色揭示边缘；翻转 / 立方转场追加全画布明暗遮罩
    if (kind === 'wipe' || kind === 'circle' || kind === 'blinds') {
      const edge = new Graphics();
      this.deps.world.addChild(edge);
      state.edge = edge;
    }
    if (kind === 'flip' || kind === 'cube') {
      const shade = new Graphics();
      shade.rect(0, 0, this.deps.canvas.width, height);
      shade.fill({ color: '#040A0B' });
      shade.alpha = 0;
      this.deps.world.addChild(shade);
      state.shade = shade;
    }
    // 章节过场额外提供跳过按钮，≥300ms（calm 为立即）可点击
    if (chapter) {
      state.skipBtn = this.createSkipButton();
    }

    this.state = state;
    this.applyVisual(state, 0);
    this.deps.onWake();
    return true;
  }

  /** 每帧推进：更新过渡视觉与章节卡；到达总时长时落终态并回调 onActivated */
  advance(dtMs: number): void {
    const state = this.state;
    if (!state || this.disposed) return;
    const dt = Math.max(0, Math.min(120, Number.isFinite(dtMs) ? dtMs : 0));
    state.elapsed += dt;
    if (state.elapsed >= state.total) {
      this.complete(true);
      return;
    }
    if (state.skipBtn) state.skipBtn.classList.toggle('plc-hidden', !this.canSkip());
    this.applyVisual(state, state.elapsed);
  }

  /** 用户跳过：≥300ms（calm 立即）后可跳；立即落终态、恢复输入并回调 onActivated */
  skip(): boolean {
    if (!this.canSkip()) return false;
    this.complete(true);
    return true;
  }

  canSkip(): boolean {
    const state = this.state;
    if (!state) return false;
    return state.elapsed >= state.skipAfterMs;
  }

  /** 立即结束当前转场并进入新页（忽略可跳过时限），供减少动效切换等场景强制落终态 */
  finish(): void {
    if (this.state) this.complete(true);
  }

  /** 被新的 gotoPage 打断：立即结束且不激活，释放旧页并复位新页根变换 */
  interrupt(): void {
    if (this.state) this.complete(false);
  }

  isActive(): boolean {
    return !!this.state;
  }

  /** 当前是否为 calm 档位转场（可按任意键立即跳过，无需等待 300ms） */
  isCalmActive(): boolean {
    return !!this.state && this.state.calm;
  }

  activeElapsed(): number {
    return this.state?.elapsed ?? 0;
  }

  /** 最近一次已激活新页的转场时长（毫秒）：自然完成取生效时长预算，跳过取已播放的动画时长 */
  lastCompletion(): { plannedMs: number; elapsedMs: number; skipped: boolean } | null {
    return this.lastCompleted;
  }

  /** 清理转场 DOM、遮罩、监听与未释放的旧页场景 */
  dispose(): void {
    if (this.disposed) return;
    if (this.state) this.complete(false);
    this.disposed = true;
    this.seenChapterPages.clear();
  }

  /** 结束转场：清理现场；activate 为 true 时通知播放器激活新页，否则仅通知旧页已释放 */
  private complete(activate: boolean): void {
    const state = this.state;
    if (!state) return;
    this.state = null;
    if (activate) {
      const plannedMs = Math.max(0, Math.round(state.total));
      const elapsedMs = Math.max(0, Math.round(Math.min(state.total, state.elapsed)));
      this.lastCompleted = { plannedMs, elapsedMs, skipped: state.elapsed + 1 < state.total };
    }
    this.cleanup(state);
    if (activate) this.deps.onActivated(state.next);
    else this.deps.onCleared(state.old);
  }

  /** 释放转场占用的资源：遮罩、章节卡与跳过按钮、旧页根容器与场景 */
  private cleanup(state: ActiveTransition): void {
    this.clearMasks(state);
    this.clearEffects(state);
    if (state.skipBtn) {
      state.skipBtn.removeEventListener('click', this.handleSkipClick);
      state.skipBtn.remove();
      state.skipBtn = null;
    }
    if (state.chapter) {
      state.chapter.el.removeEventListener('click', this.handleChapterClick);
      state.chapter.el.remove();
      state.chapter = null;
    }
    this.resetRootTransform(state.next.root);
    const old = state.old;
    if (old) {
      try {
        if (old.root.parent) old.root.parent.removeChild(old.root);
      } catch {
        // 旧页面可能已移除
      }
      try {
        old.scene.destroy();
      } catch {
        // 忽略旧场景销毁异常
      }
    }
  }

  /** 清理转场使用的全部遮罩图元，并从新页面根容器移除 */
  private clearMasks(state: ActiveTransition): void {
    const root = state.next.root;
    const masks = [state.wipeMask, state.circleMask, state.blindsMask];
    state.wipeMask = null;
    state.circleMask = null;
    state.blindsMask = null;
    for (const mask of masks) {
      if (!mask) continue;
      try {
        if (root.mask === mask) root.mask = null;
        if (mask.parent) mask.parent.removeChild(mask);
        mask.destroy();
      } catch {
        // 遮罩可能已随页面销毁
      }
    }
  }

  /** 销毁并移除揭示边缘与明暗遮罩，避免转场结束后残留暗层或金色边线 */
  private clearEffects(state: ActiveTransition): void {
    for (const g of [state.edge, state.shade]) {
      if (!g) continue;
      try {
        if (g.parent) g.parent.removeChild(g);
        g.destroy();
      } catch {
        // 图元可能已随舞台销毁
      }
    }
    state.edge = null;
    state.shade = null;
  }

  private centerRoot(root: Container): void {
    const { width, height } = this.deps.canvas;
    root.pivot.set(width / 2, height / 2);
    root.position.set(width / 2, height / 2);
  }

  private resetRootTransform(root: Container): void {
    root.pivot.set(0, 0);
    root.position.set(0, 0);
    root.scale.set(1, 1);
    root.skew.set(0, 0);
    root.alpha = 1;
    root.visible = true;
    root.mask = null;
  }

  /** 构建章节卡 DOM：序号 / 总数 + 标题 + 副标题 */
  private buildChapter(card: ChapterCard, calm: boolean): ChapterDom {
    const el = document.createElement('div');
    el.className = `plc-chapter${calm ? ' plc-chapter-static' : ''}`;
    el.setAttribute('aria-hidden', 'true');
    const cardEl = document.createElement('div');
    cardEl.className = 'plc-chapter-card';
    const index = card.index || '01';
    const total = card.total || index;
    // 写入章节序号，供 CSS 作为巨型水印装饰
    cardEl.dataset.index = index;
    const indexEl = document.createElement('div');
    indexEl.className = 'plc-chapter-index';
    indexEl.textContent = `${index} / ${total}`;
    cardEl.appendChild(indexEl);
    const titleEl = document.createElement('div');
    titleEl.className = 'plc-chapter-title';
    titleEl.textContent = card.title || '';
    cardEl.appendChild(titleEl);
    if (card.subtitle) {
      const subtitleEl = document.createElement('div');
      subtitleEl.className = 'plc-chapter-subtitle';
      subtitleEl.textContent = card.subtitle;
      cardEl.appendChild(subtitleEl);
    }
    el.appendChild(cardEl);
    el.addEventListener('click', this.handleChapterClick);
    if (calm) {
      el.style.opacity = '1';
      cardEl.style.transform = 'none';
    }
    return { card, el, cardEl };
  }

  private announceChapter(card: ChapterCard): void {
    const raw = (card.index || '').trim();
    const num = /^\d+$/.test(raw) ? String(Number(raw)) : raw;
    const prefix = num ? `第 ${num} 章` : '章节';
    const title = (card.title || '').trim();
    this.deps.announce(title ? `${prefix} ${title}` : prefix);
  }

  private createSkipButton(): HTMLButtonElement {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'plc-transition-skip plc-hidden';
    btn.textContent = '跳过';
    btn.setAttribute('aria-label', '跳过章节过场');
    btn.addEventListener('click', this.handleSkipClick);
    this.deps.chapterHost.appendChild(btn);
    return btn;
  }

  private handleSkipClick = (event: Event): void => {
    event.preventDefault();
    event.stopPropagation();
    this.skip();
  };

  private handleChapterClick = (): void => {
    this.skip();
  };

  /** 按当前时间应用转场视觉（确定性：只依赖 state 与 elapsed） */
  private applyVisual(state: ActiveTransition, elapsed: number): void {
    const { old, next, kind, calm, chapter } = state;
    const { width, height } = this.deps.canvas;
    const u = Math.max(0, Math.min(1, elapsed / Math.max(1, state.total)));

    // 章节过场：卡片 DOM 动效 + 转场本体按 fade（新页在最后 60% 由 0.15 淡入到 1）
    if (chapter) {
      if (calm) {
        // calm：静态章节卡，旧页被新页直接覆盖
        next.root.alpha = 1;
        return;
      }
      this.applyChapterCard(state, elapsed);
      const pOld = ease(state.exitEasing, Math.min(1, u / state.exitRatio));
      const pNew = ease(state.enterEasing, Math.max(0, Math.min(1, (u - 0.4) / 0.6)));
      if (old) {
        old.root.alpha = 1 - pOld;
        old.root.position.set(0, 0);
      }
      next.root.alpha = 0.15 + 0.85 * pNew;
      next.root.position.set(0, 0);
      return;
    }

    // 两段式曲线：旧页在前 exitRatio 完成退出，新页提前半个退出时间窗开始进入
    const pOld = ease(state.exitEasing, Math.min(1, u / state.exitRatio));
    const pNew = ease(state.enterEasing, Math.max(0, Math.min(1, (u - state.exitRatio * 0.5) / (1 - state.exitRatio * 0.5))));

    switch (kind) {
      case 'fade':
        if (old) old.root.alpha = 1 - pOld;
        next.root.alpha = pNew;
        next.root.position.set(0, 0);
        break;
      case 'slideLeft':
        if (old) old.root.position.set(-width * pOld, 0);
        next.root.position.set(width * (1 - pNew), 0);
        break;
      case 'slideRight':
        if (old) old.root.position.set(width * pOld, 0);
        next.root.position.set(-width * (1 - pNew), 0);
        break;
      case 'slideUp':
        if (old) old.root.position.set(0, -height * pOld);
        next.root.position.set(0, height * (1 - pNew));
        break;
      case 'slideDown':
        if (old) old.root.position.set(0, height * pOld);
        next.root.position.set(0, -height * (1 - pNew));
        break;
      case 'push':
        // 旧页退得更慢并轻降透明，形成前后景视差
        if (old) {
          old.root.position.set(-width * pOld * 0.78, 0);
          old.root.alpha = 1 - 0.18 * pOld;
        }
        next.root.position.set(width * (1 - pNew), 0);
        break;
      case 'zoom': {
        const nextScale = 0.9 + 0.1 * pNew;
        next.root.scale.set(nextScale, nextScale);
        next.root.alpha = pNew;
        if (old) {
          const oldScale = 1 + 0.05 * pOld;
          old.root.scale.set(oldScale, oldScale);
          old.root.alpha = 1 - 0.6 * pOld;
        }
        break;
      }
      case 'flip': {
        // 前半段旧页翻折到 0.02，后半段新页从 0.02 展开到 1
        if (u < 0.5) {
          const a = ease(state.exitEasing, Math.min(1, u / 0.5));
          if (old) {
            old.root.visible = true;
            old.root.alpha = 1;
            old.root.scale.x = Math.max(0.02, 1 - a);
            old.root.skew.y = 0.05 * a;
          }
          next.root.visible = false;
          if (state.shade) state.shade.alpha = 0.24 * a;
        } else {
          const b = ease(state.enterEasing, Math.max(0, Math.min(1, (u - 0.5) / 0.5)));
          if (old) {
            old.root.visible = false;
            old.root.scale.x = 0.02;
          }
          next.root.visible = true;
          next.root.alpha = 1;
          next.root.scale.x = Math.max(0.02, b);
          next.root.skew.y = -0.045 * (1 - b);
          if (state.shade) state.shade.alpha = 0.24 * (1 - b);
        }
        break;
      }
      case 'wipe': {
        if (state.wipeMask) {
          const mask = state.wipeMask;
          mask.clear();
          mask.rect(0, 0, Math.max(1, width * pNew), height);
          mask.fill({ color: '#ffffff' });
        }
        next.root.visible = true;
        next.root.alpha = 1;
        this.drawRevealEdge(state, pNew, width, height);
        break;
      }
      case 'circle': {
        if (state.circleMask) {
          const mask = state.circleMask;
          const radius = Math.max(0.5, (pNew * Math.hypot(width, height)) / 2);
          mask.clear();
          mask.circle(width / 2, height / 2, radius);
          mask.fill({ color: '#ffffff' });
        }
        next.root.visible = true;
        next.root.alpha = 1;
        this.drawRevealEdge(state, pNew, width, height);
        break;
      }
      case 'blinds': {
        if (state.blindsMask) {
          const mask = state.blindsMask;
          const bandHeight = height / BLINDS_BAND_COUNT;
          const bandWidth = Math.max(0.01, width * pNew);
          mask.clear();
          for (let i = 0; i < BLINDS_BAND_COUNT; i += 1) {
            mask.rect(0, i * bandHeight, bandWidth, bandHeight);
          }
          mask.fill({ color: '#ffffff' });
        }
        next.root.visible = true;
        next.root.alpha = 1;
        this.drawRevealEdge(state, pNew, width, height);
        break;
      }
      case 'cube': {
        // 前半段旧页围绕左侧棱翻折并轻微左移，后半段新页展开并从右侧回位，叠加轻微透视与明暗过渡
        if (u < 0.5) {
          const a = ease(state.exitEasing, Math.min(1, u / 0.5));
          if (old) {
            old.root.visible = true;
            old.root.alpha = 1;
            old.root.scale.x = Math.max(0.02, Math.cos((a * Math.PI) / 2));
            old.root.scale.y = 1;
            old.root.skew.y = 0.05 * a;
            old.root.position.x = width / 2 - width * 0.08 * a;
          }
          next.root.visible = false;
          next.root.scale.x = 0.02;
          next.root.scale.y = 1;
          if (state.shade) state.shade.alpha = 0.26 * a;
        } else {
          const b = ease(state.enterEasing, Math.max(0, Math.min(1, (u - 0.5) / 0.5)));
          if (old) {
            old.root.visible = false;
            old.root.scale.x = 0.02;
          }
          next.root.visible = true;
          next.root.alpha = 1;
          next.root.scale.x = Math.max(0.02, Math.sin((b * Math.PI) / 2));
          next.root.scale.y = 1;
          next.root.skew.y = -0.05 * (1 - b);
          next.root.position.set(width / 2 + width * 0.08 * (1 - b), height / 2);
          if (state.shade) state.shade.alpha = 0.26 * (1 - b);
        }
        break;
      }
      default:
        next.root.alpha = 1;
        break;
    }
  }

  /** 绘制遮罩转场的金色揭幕边缘：柔光晕 + 主线 + 亮芯，接近完成时淡出 */
  private drawRevealEdge(state: ActiveTransition, pNew: number, width: number, height: number): void {
    const edge = state.edge;
    if (!edge) return;
    edge.clear();
    if (pNew <= 0.001 || pNew >= 0.999) return;
    const fade = Math.min(1, (1 - pNew) * 6);
    if (state.kind === 'wipe') {
      const x = width * pNew;
      edge.rect(x - 24, 0, 48, height).fill({ color: '#F4B740', alpha: 0.16 * fade });
      edge.rect(x - 3, 0, 6, height).fill({ color: '#F4B740', alpha: 0.9 * fade });
      edge.rect(x - 1, 0, 2, height).fill({ color: '#FFF3D0', alpha: 0.9 * fade });
    } else if (state.kind === 'circle') {
      const cx = width / 2;
      const cy = height / 2;
      const r = Math.max(0.5, (pNew * Math.hypot(width, height)) / 2);
      edge.circle(cx, cy, r).stroke({ color: '#F4B740', width: 22, alpha: 0.16 * fade });
      edge.circle(cx, cy, r).stroke({ color: '#F4B740', width: 5, alpha: 0.85 * fade });
      edge.circle(cx, cy, r).stroke({ color: '#FFF3D0', width: 2, alpha: 0.9 * fade });
    } else if (state.kind === 'blinds') {
      const bandHeight = height / BLINDS_BAND_COUNT;
      const x = width * pNew;
      for (let i = 0; i < BLINDS_BAND_COUNT; i += 1) {
        const y = i * bandHeight;
        edge.rect(x - 4, y, 20, bandHeight).fill({ color: '#F4B740', alpha: 0.16 * fade });
        edge.rect(x - 3, y, 6, bandHeight).fill({ color: '#F4B740', alpha: 0.85 * fade });
        edge.rect(x - 1, y, 2, bandHeight).fill({ color: '#FFF3D0', alpha: 0.9 * fade });
      }
    }
  }

  /** 章节卡动效：进入 280ms easeOutBack（上移 24px、缩放 0.96→1）→ 停留 → 退场 220ms easeInCubic 淡出 */
  private applyChapterCard(state: ActiveTransition, elapsed: number): void {
    const chapter = state.chapter;
    if (!chapter) return;
    const total = Math.max(1, state.total);
    const enterMs = Math.min(CHAPTER_ENTER_MS, total);
    const exitStart = Math.max(enterMs, total - CHAPTER_EXIT_MS);
    let opacity = 1;
    let translateY = 0;
    let scale = 1;
    if (elapsed < enterMs) {
      const p = Math.max(0, Math.min(1, elapsed / Math.max(1, enterMs)));
      const eased = ease('easeOutBack', p);
      translateY = 24 * (1 - eased);
      scale = 0.96 + 0.04 * eased;
      opacity = Math.min(1, p / 0.6);
    } else if (elapsed > exitStart) {
      const p = Math.max(0, Math.min(1, (elapsed - exitStart) / Math.max(1, CHAPTER_EXIT_MS)));
      opacity = 1 - ease('easeInCubic', p);
    }
    chapter.el.style.opacity = String(Math.max(0, Math.min(1, opacity)));
    chapter.cardEl.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
  }
}
