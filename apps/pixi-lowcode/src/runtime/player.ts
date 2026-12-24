/**
 * 演示播放器：驱动 PixiJS 舞台、页面切换过渡、动画调度、交互动作、音频旁白与演示控制条。
 * 编辑器预览与导出的独立 HTML 共用此播放器。
 */

import { Application, BlurFilter, Container, Graphics, Point, Rectangle, TexturePool } from 'pixi.js';
import { ease } from '@/shared/animation';
import { clearContainer, createText, roundRectPath } from './draw';
import { PageAnimator } from './animator';
import { buildPageScene, createSceneContext } from './scene';
import { injectPlayerStyles, playerIcon } from './styles';
import { TextureStore } from './textures';
import type { BuiltScene, NodeView, RuntimeHooks } from './types';
import { hitAreaFor } from './viewUtils';
import { sanitizeUrl } from '@/shared/validation';
import type {
  Action,
  Condition,
  HotspotNode,
  Interaction,
  InteractionEvent,
  PageTransition,
  PlayerBootOptions,
  Project,
  SceneNode,
  ShowEffect,
} from '@/shared/types';

export interface PlayerMountOptions {
  project: Project;
  options: PlayerBootOptions;
  container: HTMLElement;
  startPage?: number;
  onExit?: () => void;
  onPageChange?: (index: number) => void;
}

interface ActivePage {
  index: number;
  scene: BuiltScene;
  animator: PageAnimator;
  root: Container;
}

interface TransitionState {
  old: ActivePage | null;
  next: ActivePage;
  config: PageTransition;
  elapsed: number;
  total: number;
  centered: boolean;
  wipeMask: Graphics | null;
  circleMask: Graphics | null;
  blindsMask: Graphics | null;
}

interface PlayerUi {
  root: HTMLDivElement;
  stageHost: HTMLDivElement;
  inputLayer: HTMLDivElement | null;
  progressBar: HTMLDivElement | null;
  controls: HTMLDivElement | null;
  prevBtn: HTMLButtonElement | null;
  nextBtn: HTMLButtonElement | null;
  pageBtn: HTMLButtonElement | null;
  restartBtn: HTMLButtonElement | null;
  notesBtn: HTMLButtonElement | null;
  muteBtn: HTMLButtonElement | null;
  fullscreenBtn: HTMLButtonElement | null;
  dirBtn: HTMLButtonElement | null;
  notesPanel: HTMLDivElement | null;
  notesBody: HTMLDivElement | null;
  narration: HTMLButtonElement | null;
  overlay: HTMLDivElement | null;
  dirGrid: HTMLDivElement | null;
  exitBtn: HTMLButtonElement | null;
}

const NO_TRANSITION: PageTransition = { type: 'none', duration: 0, easing: 'linear' };
/** 单条交互动作链最多执行的动作数，防止异常配置导致无限循环 */
const MAX_ACTION_CHAIN_LENGTH = 200;
/** 百叶窗转场的水平条带数量 */
const BLINDS_BAND_COUNT = 8;

function isTextInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return true;
  if (target.isContentEditable) return true;
  return false;
}

function isTruthyVariable(value: string): boolean {
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized !== '' && normalized !== '0' && normalized !== 'false' && normalized !== 'off' && normalized !== 'no';
}

export class PresentationPlayer {
  private project: Project;
  private bootOptions: PlayerBootOptions;
  private host: HTMLElement;
  private onExit?: () => void;
  private onPageChange?: (index: number) => void;

  private app: Application | null = null;
  private world: Container | null = null;
  private tipLayer: Container | null = null;
  private textures: TextureStore;
  private ui!: PlayerUi;
  private resizeObserver: ResizeObserver | null = null;

  private current: ActivePage | null = null;
  private pageIndex = 0;
  private pending: TransitionState | null = null;
  private variables = new Map<string, string>();
  /** 页面代际：页面切换、重置、重播或销毁时自增，用于中止失效的异步动作链 */
  private pageGeneration = 0;
  /** 最近一次自适应缩放后的设计坐标到舞台 CSS 像素变换 */
  private stageTransform = { scale: 1, offsetX: 0, offsetY: 0 };

  private audioEl: HTMLAudioElement | null = null;
  private muted = false;
  private narrationAssetId: string | null = null;
  private narrationLoop = false;
  private narrationPlaying = false;
  private narrationBlocked = false;

  private autoAdvanceTimer: number | null = null;
  private idleTimer: number | null = null;
  private directoryOpen = false;
  private notesVisible = false;
  private destroyed = false;

  private activeTipNodeId: string | null = null;
  private tipContainer: Container | null = null;
  private tipAnim: { elapsed: number } | null = null;

  private startPage: number;
  private swipeStart: { x: number; y: number; time: number; pointerType: string } | null = null;
  private transitionLocked = false;

  private hooks: RuntimeHooks;

  constructor(options: PlayerMountOptions) {
    this.project = options.project;
    this.bootOptions = options.options;
    this.host = options.container;
    this.onExit = options.onExit;
    this.onPageChange = options.onPageChange;
    this.startPage = options.startPage ?? 0;
    this.textures = new TextureStore(this.project.assets);
    this.hooks = {
      showHotspotTip: (node, view) => this.showHotspotTip(node, view),
      setVariable: (name, value) => this.setVariableDirect(name, value),
      getVariables: () => {
        const result: Record<string, string> = {};
        for (const [name, value] of this.variables) result[name] = value;
        return result;
      },
      getOverlayHost: () => this.ui?.inputLayer ?? null,
      getStageTransform: () => ({ ...this.stageTransform }),
    };
  }

  get currentPageIndex(): number {
    return this.pageIndex;
  }

  /** 初始化播放器：注入样式、创建舞台与 Pixi 应用、加载首页 */
  async init(): Promise<void> {
    injectPlayerStyles();
    this.buildDom();
    this.resetVariables();
    const startIndex = Math.max(0, Math.min(this.project.pages.length - 1, this.startPage));
    this.pageIndex = startIndex;

    const rect = this.ui.root.getBoundingClientRect();
    const initWidth = Math.max(1, Math.round(rect.width || this.ui.stageHost.clientWidth || 1280));
    const initHeight = Math.max(1, Math.round(rect.height || this.ui.stageHost.clientHeight || 720));

    const app = new Application();
    await app.init({
      width: initWidth,
      height: initHeight,
      background: '#0b1415',
      antialias: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      autoDensity: true,
      preference: 'webgl',
      autoStart: true,
      sharedTicker: false,
    });
    this.app = app;
    this.ui.stageHost.appendChild(app.canvas);

    this.world = new Container();
    this.tipLayer = new Container();
    app.stage.addChild(this.world, this.tipLayer);

    this.audioEl = new Audio();
    this.audioEl.preload = 'auto';
    this.audioEl.addEventListener('ended', () => {
      if (this.narrationAssetId && this.audioEl?.dataset.assetId === this.narrationAssetId && !this.audioEl.loop) {
        this.narrationPlaying = false;
        this.narrationBlocked = false;
        this.updateNarrationUi();
      }
    });

    this.bindUiEvents();
    app.ticker.add(this.handleTick);
    this.handleResize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.ui.root);
    }

    const active = this.buildActive(startIndex);
    this.current = active;
    active.animator.start();
    active.animator.notifyEnter();
    this.finishActivation(active);
    this.handleResize();
    try {
      this.ui.root.focus({ preventScroll: true });
    } catch {
      // 忽略聚焦失败
    }
  }

  // ---------------- DOM 与控制条 ----------------

  private buildDom(): void {
    const options = this.bootOptions;
    const hasProgress = options.showProgress;
    const hasControls = options.showControls;
    const hasAudio = this.project.assets.some((asset) => asset.kind === 'audio');
    const root = document.createElement('div');
    root.className = `plc-root${options.previewMode ? ' plc-keep-ui' : ''}`;
    root.tabIndex = 0;
    root.setAttribute('role', 'application');
    root.setAttribute('aria-label', this.project.name || '交互演示');
    root.innerHTML = `
      ${hasProgress ? '<div class="plc-progress"><div class="plc-progress-bar"></div></div>' : ''}
      <div class="plc-stage"><div class="plc-input-layer"></div></div>
      ${options.previewMode && !options.hideExit ? `<button type="button" class="plc-preview-exit">${playerIcon('close', 15)}<span>退出预览</span></button>` : ''}
      <div class="plc-notes plc-hidden"><div class="plc-notes-title">本页备注</div><div class="plc-notes-body"></div></div>
      <button type="button" class="plc-narration plc-hidden" aria-label="旁白播放"></button>
      <div class="plc-overlay plc-hidden">
        <div class="plc-dir-panel" role="dialog" aria-label="演示目录">
          <div class="plc-dir-head">
            <div>
              <div class="plc-dir-title">演示目录</div>
              <div class="plc-dir-sub">点击任意页面直接跳转</div>
            </div>
            <button type="button" class="plc-btn plc-dir-close" aria-label="关闭目录">${playerIcon('close', 18)}</button>
          </div>
          <div class="plc-dir-grid"></div>
        </div>
      </div>
      ${
        hasControls
          ? `<div class="plc-controls">
        <button type="button" class="plc-btn plc-prev" aria-label="上一页">${playerIcon('prev', 18)}</button>
        <button type="button" class="plc-page-btn" aria-label="打开演示目录">1 / 1</button>
        <button type="button" class="plc-btn plc-btn-primary plc-next" aria-label="下一页">${playerIcon('next', 18)}</button>
        <span class="plc-divider"></span>
        <button type="button" class="plc-btn plc-dir" aria-label="演示目录">${playerIcon('grid', 17)}</button>
        <button type="button" class="plc-btn plc-restart" aria-label="重新开始">${playerIcon('restart', 17)}</button>
        ${options.includeNotes ? `<button type="button" class="plc-btn plc-notes-toggle" aria-label="显示备注">${playerIcon('note', 17)}</button>` : ''}
        ${hasAudio ? `<button type="button" class="plc-btn plc-mute" aria-label="静音切换">${playerIcon('volume', 17)}</button>` : ''}
        <button type="button" class="plc-btn plc-fullscreen" aria-label="全屏播放">${playerIcon('fullscreen', 17)}</button>
      </div>`
          : ''
      }
    `;

    const q = <T extends Element>(selector: string): T | null => root.querySelector(selector) as T | null;
    this.ui = {
      root,
      stageHost: q<HTMLDivElement>('.plc-stage')!,
      inputLayer: q<HTMLDivElement>('.plc-input-layer'),
      progressBar: q<HTMLDivElement>('.plc-progress-bar'),
      controls: q<HTMLDivElement>('.plc-controls'),
      prevBtn: q<HTMLButtonElement>('.plc-prev'),
      nextBtn: q<HTMLButtonElement>('.plc-next'),
      pageBtn: q<HTMLButtonElement>('.plc-page-btn'),
      restartBtn: q<HTMLButtonElement>('.plc-restart'),
      notesBtn: q<HTMLButtonElement>('.plc-notes-toggle'),
      muteBtn: q<HTMLButtonElement>('.plc-mute'),
      fullscreenBtn: q<HTMLButtonElement>('.plc-fullscreen'),
      dirBtn: q<HTMLButtonElement>('.plc-dir'),
      notesPanel: q<HTMLDivElement>('.plc-notes'),
      notesBody: q<HTMLDivElement>('.plc-notes-body'),
      narration: q<HTMLButtonElement>('.plc-narration'),
      overlay: q<HTMLDivElement>('.plc-overlay'),
      dirGrid: q<HTMLDivElement>('.plc-dir-grid'),
      exitBtn: q<HTMLButtonElement>('.plc-preview-exit'),
    };
    if (getComputedStyle(this.host).position === 'static') {
      this.host.style.position = 'relative';
    }
    this.host.appendChild(root);
  }

  private bindUiEvents(): void {
    const ui = this.ui;
    const withBlur = (handler: () => void) => (event: Event) => {
      const target = event.currentTarget as HTMLElement | null;
      target?.blur?.();
      handler();
    };
    ui.prevBtn?.addEventListener('click', withBlur(() => this.step(-1)));
    ui.nextBtn?.addEventListener('click', withBlur(() => this.step(1)));
    ui.pageBtn?.addEventListener('click', withBlur(() => this.toggleDirectory()));
    ui.dirBtn?.addEventListener('click', withBlur(() => this.toggleDirectory()));
    ui.restartBtn?.addEventListener('click', withBlur(() => this.restart()));
    ui.notesBtn?.addEventListener('click', withBlur(() => this.toggleNotes()));
    ui.muteBtn?.addEventListener('click', withBlur(() => this.toggleMute()));
    ui.fullscreenBtn?.addEventListener('click', withBlur(() => this.toggleFullscreen()));
    ui.narration?.addEventListener('click', withBlur(() => this.toggleNarration()));
    ui.exitBtn?.addEventListener('click', withBlur(() => this.exitPreview()));
    const dirClose = ui.root.querySelector('.plc-dir-close') as HTMLButtonElement | null;
    dirClose?.addEventListener('click', withBlur(() => this.closeDirectory()));
    ui.overlay?.addEventListener('click', (event) => {
      if (event.target === ui.overlay) this.closeDirectory();
    });
    ui.root.addEventListener('pointermove', () => this.showUi());
    ui.root.addEventListener('pointerdown', () => this.showUi());
    ui.root.addEventListener('pointerdown', this.handlePointerDown);
    ui.root.addEventListener('pointerup', this.handlePointerUp);
    ui.root.addEventListener('pointercancel', () => {
      this.swipeStart = null;
    });
    window.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('fullscreenchange', this.handleFullscreenChange);
  }

  private exitPreview(): void {
    if (this.onExit) this.onExit();
  }

  private showUi(): void {
    if (this.destroyed) return;
    this.ui.root.classList.remove('plc-idle');
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (this.bootOptions.previewMode) return;
    this.idleTimer = window.setTimeout(() => {
      if (!this.destroyed && !this.directoryOpen && !this.notesVisible) {
        this.ui.root.classList.add('plc-idle');
      }
    }, 2800);
  }

  private updateControls(): void {
    const total = this.project.pages.length;
    const index = this.current?.index ?? this.pageIndex;
    if (this.ui.pageBtn) this.ui.pageBtn.textContent = `${index + 1} / ${total}`;
    if (this.ui.progressBar) {
      const percent = total > 0 ? ((index + 1) / total) * 100 : 0;
      this.ui.progressBar.style.width = `${percent}%`;
    }
    const first = index <= 0;
    const last = index >= total - 1;
    if (this.ui.prevBtn) this.ui.prevBtn.disabled = first && !this.bootOptions.loopPages;
    if (this.ui.nextBtn) this.ui.nextBtn.disabled = last && !this.bootOptions.loopPages;
    if (this.ui.notesBtn) this.ui.notesBtn.classList.toggle('plc-btn-active', this.notesVisible);
  }

  private updateNotesPanel(): void {
    if (!this.ui.notesBody) return;
    const page = this.project.pages[this.current?.index ?? this.pageIndex];
    const notes = page?.notes?.trim();
    this.ui.notesBody.textContent = notes || '本页没有备注内容。';
  }

  private toggleNotes(): void {
    if (!this.bootOptions.includeNotes) return;
    this.notesVisible = !this.notesVisible;
    this.ui.notesPanel?.classList.toggle('plc-hidden', !this.notesVisible);
    this.ui.notesBtn?.classList.toggle('plc-btn-active', this.notesVisible);
    if (this.notesVisible) {
      this.updateNotesPanel();
      this.ui.root.classList.remove('plc-idle');
    } else {
      this.showUi();
    }
  }

  private renderDirectory(): void {
    if (!this.ui.dirGrid) return;
    this.ui.dirGrid.innerHTML = '';
    this.project.pages.forEach((page, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `plc-dir-item${index === (this.current?.index ?? this.pageIndex) ? ' plc-dir-current' : ''}`;
      const number = document.createElement('span');
      number.className = 'plc-dir-index';
      number.textContent = String(index + 1).padStart(2, '0');
      const name = document.createElement('span');
      name.className = 'plc-dir-name';
      name.textContent = page.name || `第 ${index + 1} 页`;
      item.appendChild(number);
      item.appendChild(name);
      item.addEventListener('click', () => {
        this.closeDirectory();
        this.gotoPage(index);
      });
      this.ui.dirGrid!.appendChild(item);
    });
  }

  private toggleDirectory(): void {
    if (this.directoryOpen) this.closeDirectory();
    else this.openDirectory();
  }

  private openDirectory(): void {
    this.directoryOpen = true;
    this.renderDirectory();
    this.ui.overlay?.classList.remove('plc-hidden');
    this.ui.root.classList.remove('plc-idle');
  }

  private closeDirectory(): void {
    this.directoryOpen = false;
    this.ui.overlay?.classList.add('plc-hidden');
  }

  private toggleFullscreen(): void {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void this.ui.root.requestFullscreen?.().catch(() => undefined);
    }
  }

  private handleFullscreenChange = (): void => {
    if (this.ui.fullscreenBtn) {
      this.ui.fullscreenBtn.classList.toggle('plc-btn-active', !!document.fullscreenElement);
    }
    this.handleResize();
  };

  private toggleMute(): void {
    this.muted = !this.muted;
    if (this.audioEl) this.audioEl.muted = this.muted;
    if (this.ui.muteBtn) {
      this.ui.muteBtn.innerHTML = playerIcon(this.muted ? 'mute' : 'volume', 17);
      this.ui.muteBtn.classList.toggle('plc-btn-active', this.muted);
    }
  }

  // ---------------- 音频与旁白 ----------------

  private playAudioAsset(assetId: string, loop = false): Promise<boolean> {
    const asset = this.project.assets.find((item) => item.id === assetId && item.kind === 'audio');
    if (!asset || !this.audioEl) return Promise.resolve(false);
    const el = this.audioEl;
    if (el.dataset.assetId !== assetId) {
      try {
        el.pause();
      } catch {
        // 忽略暂停失败
      }
      el.src = asset.dataUrl;
      el.dataset.assetId = assetId;
      el.load();
    }
    el.loop = loop;
    el.muted = this.muted;
    el.volume = 1;
    try {
      const result = el.play();
      if (result && typeof result.then === 'function') {
        return result.then(() => true).catch(() => false);
      }
      return Promise.resolve(true);
    } catch {
      return Promise.resolve(false);
    }
  }

  private stopAllAudio(): void {
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // 忽略停止失败
      }
    }
    this.narrationPlaying = false;
    this.updateNarrationUi();
  }

  private startNarration(): void {
    this.narrationAssetId = null;
    this.narrationLoop = false;
    this.narrationPlaying = false;
    this.narrationBlocked = false;
    const page = this.project.pages[this.current?.index ?? this.pageIndex];
    const narration = page?.narration;
    if (narration && this.project.assets.some((asset) => asset.id === narration.assetId && asset.kind === 'audio')) {
      this.narrationAssetId = narration.assetId;
      this.narrationLoop = narration.loop;
      if (narration.autoplay) {
        void this.attemptNarration(true);
      }
    }
    this.updateNarrationUi();
  }

  private async attemptNarration(fromAutoplay: boolean): Promise<void> {
    const assetId = this.narrationAssetId;
    if (!assetId) return;
    const ok = await this.playAudioAsset(assetId, this.narrationLoop);
    if (assetId !== this.narrationAssetId) return;
    if (ok) {
      this.narrationPlaying = true;
      this.narrationBlocked = false;
    } else {
      this.narrationPlaying = false;
      this.narrationBlocked = fromAutoplay;
    }
    this.updateNarrationUi();
  }

  private toggleNarration(): void {
    if (!this.narrationAssetId) return;
    if (this.narrationPlaying) {
      this.stopAllAudio();
      return;
    }
    void this.attemptNarration(false);
  }

  private updateNarrationUi(): void {
    const pill = this.ui?.narration;
    if (!pill) return;
    if (!this.narrationAssetId) {
      pill.classList.add('plc-hidden');
      return;
    }
    pill.classList.remove('plc-hidden');
    const blocked = this.narrationBlocked && !this.narrationPlaying;
    pill.classList.toggle('plc-narration-blocked', blocked);
    const label = this.narrationPlaying ? '停止旁白' : blocked ? '点击播放旁白' : '播放旁白';
    pill.innerHTML = `${playerIcon(this.narrationPlaying ? 'stop' : 'play', 15)}<span>${label}</span>`;
  }

  // ---------------- 页面激活与切换 ----------------

  private hideInputLayer(): void {
    if (this.ui?.inputLayer) this.ui.inputLayer.style.visibility = 'hidden';
  }

  private showInputLayer(): void {
    if (this.ui?.inputLayer) this.ui.inputLayer.style.visibility = 'visible';
  }

  /** 刷新当前页所有支持 refresh 的视图（文本模板插值等） */
  private refreshVariableViews(): void {
    if (!this.current) return;
    for (const view of this.current.scene.views.values()) {
      try {
        view.refresh?.();
      } catch {
        // 单个视图刷新异常不影响其他视图
      }
    }
    if (this.app && !this.pending) this.app.render();
  }

  private resetVariables(): void {
    this.variables.clear();
    for (const variable of this.project.variables) this.variables.set(variable.name, variable.initial ?? '');
    this.refreshVariableViews();
  }

  private setVariableDirect(name: string, value: string): void {
    if (!name) return;
    this.variables.set(name, value);
    this.refreshVariableViews();
  }

  private getVariableValue(name: string): string {
    if (this.variables.has(name)) return this.variables.get(name) ?? '';
    const defined = this.project.variables.find((variable) => variable.name === name);
    return defined ? defined.initial ?? '' : '';
  }

  private buildActive(index: number): ActivePage {
    const page = this.project.pages[index];
    const scene = buildPageScene(
      createSceneContext(this.project, page, this.textures, false, this.hooks, () => {
        if (this.app && !this.pending) this.app.render();
      }),
    );
    const animator = new PageAnimator(scene.views, page.nodes);
    const backdrop = new Container();
    backdrop.eventMode = 'static';
    backdrop.hitArea = new Rectangle(0, 0, this.project.canvas.width, this.project.canvas.height);
    backdrop.on('pointertap', () => {
      if (this.pending || this.transitionLocked) return;
      this.hideHotspotTip();
      this.runPageInteractions('backgroundClick');
    });
    scene.root.addChildAt(backdrop, 1);
    const active: ActivePage = { index, scene, animator, root: scene.root };
    this.wireSceneInteractions(active);
    this.world?.addChild(scene.root);
    if (this.world && this.tipLayer && this.tipLayer.parent === this.world) {
      this.world.addChild(this.tipLayer);
    }
    return active;
  }

  private wireSceneInteractions(active: ActivePage): void {
    for (const view of active.scene.views.values()) {
      const node = view.node;
      const interactions = node.interactions ?? [];
      const hasClickInteraction = interactions.some((item) => item.enabled && (item.event === 'click' || item.event === 'doubleClick'));
      const hasHoverInteraction = interactions.some((item) => item.enabled && (item.event === 'hoverEnter' || item.event === 'hoverLeave'));
      const hasPressInteraction = interactions.some((item) => item.enabled && (item.event === 'pressDown' || item.event === 'pressUp'));
      const hasClickClip = node.animations.some((clip) => clip.enabled && clip.trigger === 'click');
      const hasHoverClip = node.animations.some((clip) => clip.enabled && clip.trigger === 'hover');
      if (!hasClickInteraction && !hasHoverInteraction && !hasPressInteraction && !hasClickClip && !hasHoverClip) continue;

      view.root.eventMode = 'static';
      if (!view.root.hitArea) view.root.hitArea = hitAreaFor(node);
      view.root.cursor = hasClickInteraction || hasClickClip ? 'pointer' : 'default';

      let lastTapTime = 0;
      if (hasClickInteraction || hasClickClip) {
        view.root.on('pointertap', () => {
          if (this.pending || this.transitionLocked) return;
          const now = performance.now();
          const isDouble = now - lastTapTime < 480;
          lastTapTime = now;
          this.runNodeInteractions(node, 'click');
          active.animator.handleClick(node.id);
          if (isDouble) this.runNodeInteractions(node, 'doubleClick');
        });
      }
      if (hasHoverInteraction || hasHoverClip) {
        view.root.on('pointerover', () => {
          if (this.pending || this.transitionLocked) return;
          this.runNodeInteractions(node, 'hoverEnter');
          active.animator.handleHoverEnter(node.id);
        });
        view.root.on('pointerout', () => {
          if (this.pending || this.transitionLocked) return;
          this.runNodeInteractions(node, 'hoverLeave');
          active.animator.handleHoverLeave(node.id);
        });
      }
      if (hasPressInteraction) {
        view.root.on('pointerdown', () => {
          if (this.pending || this.transitionLocked) return;
          this.runNodeInteractions(node, 'pressDown');
        });
        const endPress = (): void => {
          if (this.pending || this.transitionLocked) return;
          this.runNodeInteractions(node, 'pressUp');
        };
        view.root.on('pointerup', endPress);
        view.root.on('pointerupoutside', endPress);
        view.root.on('pointercancel', endPress);
      }
    }
  }

  private finishActivation(active: ActivePage): void {
    // 新页面正式激活，旧页面的异步动作链立即失效
    this.pageGeneration += 1;
    this.current = active;
    this.pageIndex = active.index;
    this.showInputLayer();
    this.runPageInteractions('pageEnter');
    this.startNarration();
    this.startAutoAdvance();
    this.updateControls();
    this.updateNotesPanel();
    this.onPageChange?.(active.index);
    this.showUi();
  }

  private startAutoAdvance(): void {
    this.clearAutoAdvance();
    const page = this.current ? this.project.pages[this.current.index] : null;
    const seconds = page?.autoAdvanceSec ?? 0;
    if (seconds > 0) {
      this.autoAdvanceTimer = window.setTimeout(() => {
        if (!this.destroyed && !this.pending) this.step(1);
      }, Math.round(seconds * 1000));
    }
  }

  private clearAutoAdvance(): void {
    if (this.autoAdvanceTimer !== null) {
      window.clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
  }

  private deactivateCurrent(skipLeave = false): void {
    if (!this.current) return;
    if (!skipLeave) this.runPageInteractions('pageLeave');
    this.clearAutoAdvance();
    this.stopAllAudio();
    this.hideHotspotTip();
    this.closeDirectory();
  }

  /** 跳转到指定页面；可指定过渡效果或强制重建当前页以重置状态 */
  gotoPage(index: number, options: { transition?: PageTransition | null; fresh?: boolean } = {}): void {
    if (this.destroyed) return;
    const pages = this.project.pages;
    if (index < 0 || index >= pages.length) return;
    if (this.pending) this.completeTransition(false);

    this.hideInputLayer();
    // 离开旧页面前先让旧页已有动作链失效，避免等待结束后继续操作已切换的页面
    this.pageGeneration += 1;

    const fresh = !!options.fresh;
    const old = this.current;
    const targetPage = pages[index];
    const config = options.transition === undefined ? targetPage.transition : options.transition;
    const useTransition = !!old && !fresh && !!config && config.type !== 'none' && config.duration > 0;

    this.deactivateCurrent(fresh);
    // pageLeave 交互中的同步动作可立即执行，但其中挂起的等待不应延续到新页面
    this.pageGeneration += 1;
    this.narrationAssetId = null;
    this.updateNarrationUi();
    this.pageIndex = index;

    const next = this.buildActive(index);

    if (useTransition && old && config) {
      this.transitionLocked = true;
      this.world!.interactiveChildren = false;
      const pending: TransitionState = {
        old,
        next,
        config,
        elapsed: 0,
        total: Math.max(1, config.duration),
        centered: false,
        wipeMask: null,
        circleMask: null,
        blindsMask: null,
      };
      this.pending = pending;
      next.animator.start();
      next.animator.notifyEnter();
      this.prepareTransition(pending);
      this.applyTransitionVisual(pending, 0);
      return;
    }

    if (old) {
      try {
        this.world?.removeChild(old.root);
      } catch {
        // 旧页面可能已移除
      }
      old.scene.destroy();
    }
    this.current = next;
    next.animator.start();
    next.animator.notifyEnter();
    this.world!.interactiveChildren = true;
    this.finishActivation(next);
  }

  private centerRoot(root: Container): void {
    const { width, height } = this.project.canvas;
    root.pivot.set(width / 2, height / 2);
    root.position.set(width / 2, height / 2);
  }

  private resetRootTransform(root: Container): void {
    root.pivot.set(0, 0);
    root.position.set(0, 0);
    root.scale.set(1, 1);
    root.alpha = 1;
    root.visible = true;
    root.mask = null;
  }

  private prepareTransition(pending: TransitionState): void {
    const { next, old, config } = pending;
    const { height } = this.project.canvas;
    // 先重置旧变换（同时清除残留遮罩），再为居中与擦除转场挂载新的变换和遮罩
    this.resetRootTransform(next.root);
    if (old) this.resetRootTransform(old.root);
    if (config.type === 'zoom' || config.type === 'flip' || config.type === 'cube') {
      pending.centered = true;
      this.centerRoot(next.root);
      if (old) this.centerRoot(old.root);
    }
    if (config.type === 'wipe') {
      const mask = new Graphics();
      mask.rect(0, 0, 1, height);
      mask.fill({ color: '#ffffff' });
      next.root.addChild(mask);
      next.root.mask = mask;
      pending.wipeMask = mask;
    }
    if (config.type === 'circle' || config.type === 'blinds') {
      const mask = new Graphics();
      next.root.addChild(mask);
      next.root.mask = mask;
      if (config.type === 'circle') pending.circleMask = mask;
      else pending.blindsMask = mask;
    }
  }

  private applyTransitionVisual(pending: TransitionState, t: number): void {
    const { next, old, config } = pending;
    const { width, height } = this.project.canvas;
    const progress = Math.max(0, Math.min(1, t));
    switch (config.type) {
      case 'fade':
        next.root.alpha = progress;
        next.root.position.set(0, 0);
        break;
      case 'slideLeft':
        next.root.position.set(width * (1 - progress), 0);
        break;
      case 'slideRight':
        next.root.position.set(-width * (1 - progress), 0);
        break;
      case 'slideUp':
        next.root.position.set(0, height * (1 - progress));
        break;
      case 'slideDown':
        next.root.position.set(0, -height * (1 - progress));
        break;
      case 'push':
        next.root.position.set(width * (1 - progress), 0);
        if (old) old.root.position.set(-width * progress, 0);
        break;
      case 'zoom': {
        const nextScale = 0.9 + 0.1 * progress;
        next.root.scale.set(nextScale, nextScale);
        next.root.alpha = progress;
        if (old) {
          const oldScale = 1 + 0.05 * progress;
          old.root.scale.set(oldScale, oldScale);
          old.root.alpha = 1 - 0.6 * progress;
        }
        break;
      }
      case 'flip': {
        if (progress < 0.5) {
          old && (old.root.visible = true);
          next.root.visible = false;
          if (old) old.root.scale.x = Math.max(0.02, 1 - progress * 2);
        } else {
          if (old) {
            old.root.visible = false;
            old.root.scale.x = 0.02;
          }
          next.root.visible = true;
          next.root.alpha = 1;
          next.root.scale.x = Math.max(0.02, (progress - 0.5) * 2);
        }
        break;
      }
      case 'wipe': {
        if (pending.wipeMask) {
          const mask = pending.wipeMask;
          mask.clear();
          mask.rect(0, 0, Math.max(1, width * progress), height);
          mask.fill({ color: '#ffffff' });
        }
        break;
      }
      case 'circle': {
        if (pending.circleMask) {
          const mask = pending.circleMask;
          const radius = Math.max(0.5, (progress * Math.hypot(width, height)) / 2);
          mask.clear();
          mask.circle(width / 2, height / 2, radius);
          mask.fill({ color: '#ffffff' });
        }
        next.root.visible = true;
        next.root.alpha = 1;
        break;
      }
      case 'blinds': {
        if (pending.blindsMask) {
          const mask = pending.blindsMask;
          const bandHeight = height / BLINDS_BAND_COUNT;
          const bandWidth = Math.max(0.01, width * progress);
          mask.clear();
          for (let i = 0; i < BLINDS_BAND_COUNT; i += 1) {
            mask.rect(0, i * bandHeight, bandWidth, bandHeight);
          }
          mask.fill({ color: '#ffffff' });
        }
        next.root.visible = true;
        next.root.alpha = 1;
        break;
      }
      case 'cube': {
        // 半段翻折旧页，半段展开新页，配合轻微水平位移营造立体翻转
        if (progress < 0.5) {
          const phase = progress * 2;
          if (old) {
            old.root.visible = true;
            old.root.alpha = 1;
            old.root.scale.x = Math.max(0.02, Math.cos((phase * Math.PI) / 2));
            old.root.scale.y = 1;
            old.root.position.x = width / 2 - width * 0.08 * phase;
          }
          next.root.visible = false;
          next.root.scale.x = 0.02;
          next.root.scale.y = 1;
        } else {
          const phase = (progress - 0.5) * 2;
          if (old) {
            old.root.visible = false;
            old.root.scale.x = 0.02;
          }
          next.root.visible = true;
          next.root.alpha = 1;
          next.root.scale.x = Math.max(0.02, Math.sin((phase * Math.PI) / 2));
          next.root.scale.y = 1;
          next.root.position.set(width / 2 + width * 0.08 * (1 - phase), height / 2);
        }
        break;
      }
      default:
        next.root.alpha = 1;
        break;
    }
  }

  /** 清理转场使用的全部遮罩图元，并从新页面根容器移除 */
  private clearTransitionMasks(pending: TransitionState): void {
    const root = pending.next.root;
    const masks = [pending.wipeMask, pending.circleMask, pending.blindsMask];
    pending.wipeMask = null;
    pending.circleMask = null;
    pending.blindsMask = null;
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

  private completeTransition(activate: boolean): void {
    const pending = this.pending;
    if (!pending) return;
    this.pending = null;
    this.transitionLocked = false;
    this.pageGeneration += 1;
    this.clearTransitionMasks(pending);
    this.resetRootTransform(pending.next.root);
    if (pending.old) {
      try {
        this.world?.removeChild(pending.old.root);
      } catch {
        // 旧页面可能已移除
      }
      pending.old.scene.destroy();
    }
    if (this.world) this.world.interactiveChildren = true;
    this.current = pending.next;
    if (activate) {
      this.finishActivation(pending.next);
    }
  }

  /** 上一页 / 下一页，尊重循环播放设置 */
  private step(direction: 1 | -1): void {
    if (this.destroyed) return;
    if (this.pending) this.completeTransition(false);
    const total = this.project.pages.length;
    if (total <= 1) return;
    if (direction > 0) {
      if (this.pageIndex < total - 1) {
        this.gotoPage(this.pageIndex + 1);
      } else if (this.bootOptions.loopPages) {
        this.gotoPage(0);
      }
    } else if (this.pageIndex > 0) {
      this.gotoPage(this.pageIndex - 1);
    } else if (this.bootOptions.loopPages) {
      this.gotoPage(total - 1);
    }
  }

  /** 回到第一页并重置变量 */
  restart(): void {
    if (this.destroyed) return;
    this.pageGeneration += 1;
    this.hideInputLayer();
    this.resetVariables();
    this.gotoPage(0, { fresh: true, transition: NO_TRANSITION });
  }

  /** 重播当前页：重建场景、重置节点状态与内置组件 */
  resetPage(): void {
    if (this.destroyed) return;
    this.pageGeneration += 1;
    this.hideInputLayer();
    this.gotoPage(this.pageIndex, { fresh: true, transition: NO_TRANSITION });
  }

  // ---------------- 交互与动作 ----------------

  private evaluateCondition(condition: Condition | null | undefined): boolean {
    if (!condition) return true;
    const current = this.getVariableValue(condition.variable);
    const expected = condition.value ?? '';
    switch (condition.operator) {
      case 'eq':
        return current === expected;
      case 'neq':
        return current !== expected;
      case 'gt':
        return Number(current) > Number(expected);
      case 'lt':
        return Number(current) < Number(expected);
      case 'gte':
        return Number(current) >= Number(expected);
      case 'lte':
        return Number(current) <= Number(expected);
      case 'truthy':
        return isTruthyVariable(current);
      case 'falsy':
        return !isTruthyVariable(current);
      default:
        return true;
    }
  }

  private runNodeInteractions(node: SceneNode, event: InteractionEvent): void {
    const list = (node.interactions ?? []).filter(
      (interaction) => interaction.enabled && interaction.event === event && this.evaluateCondition(interaction.condition),
    );
    this.runInteractionActions(list);
  }

  private runPageInteractions(event: InteractionEvent, key?: string): void {
    if (!this.current) return;
    const page = this.project.pages[this.current.index];
    if (!page) return;
    const list = (page.interactions ?? []).filter((interaction) => {
      if (!interaction.enabled || interaction.event !== event) return false;
      if (event === 'keyDown') {
        const expected = (interaction.key ?? '').trim();
        if (expected && key !== undefined) {
          if (expected.length === 1 && key.length === 1) {
            if (expected.toLowerCase() !== key.toLowerCase()) return false;
          } else if (expected !== key) {
            return false;
          }
        }
      }
      return this.evaluateCondition(interaction.condition);
    });
    this.runInteractionActions(list);
  }

  private runInteractionActions(list: Interaction[]): void {
    for (const interaction of list) {
      this.runActions(interaction.actions);
    }
  }

  private executeShowAction(type: 'show' | 'hide' | 'toggle', nodeId: string, effect: ShowEffect): void {
    if (!this.current) return;
    const view = this.current.scene.views.get(nodeId);
    if (!view) return;
    let show: boolean;
    if (type === 'show') show = true;
    else if (type === 'hide') show = false;
    else show = !view.slot.visible;
    if (!show && this.activeTipNodeId === nodeId) this.hideHotspotTip();
    this.current.animator.showNode(nodeId, effect, show);
    // 同步通知 DOM 叠加视图（如填空题输入层）显隐
    view.setVisible?.(show);
    if (show) {
      if (view.node.type === 'effect') view.restart?.();
    } else {
      view.onLeave?.();
    }
  }

  /** 触发一条动作链；无等待时同步执行，遇到等待后转为异步顺序执行 */
  private runActions(actions: Action[]): void {
    const generation = this.pageGeneration;
    const budget = { count: 0 };
    const pending = this.runActionList(actions, generation, budget, 0, null);
    if (pending) void pending.catch(() => undefined);
  }

  /** 动作链是否仍属于当前页面代际（页面切换、重置或销毁后自动中止） */
  private isChainAlive(generation: number): boolean {
    return !this.destroyed && generation === this.pageGeneration && this.current !== null;
  }

  /**
   * 顺序执行动作列表：遇到 wait 时返回 Promise 并在等待结束后从下一条继续；
   * 没有等待的列表与嵌套分支保持同步执行，页面跳转在所属列表结束时统一触发。
   */
  private runActionList(
    actions: Action[],
    generation: number,
    budget: { count: number },
    startIndex: number,
    inheritedDeferred: (() => void) | null,
  ): Promise<void> | null {
    let deferredPageAction = inheritedDeferred;
    for (let index = startIndex; index < actions.length; index += 1) {
      if (!this.isChainAlive(generation)) return null;
      const action = actions[index];
      budget.count += 1;
      if (budget.count > MAX_ACTION_CHAIN_LENGTH) return null;

      if (action.type === 'wait') {
        const duration = Number(action.duration);
        if (!Number.isFinite(duration) || duration <= 0) continue;
        const resumeIndex = index + 1;
        const deferredAtWait = deferredPageAction;
        return new Promise<void>((resolve) => {
          window.setTimeout(() => {
            // 等待期间页面切换、重置或销毁则中止后续动作
            if (!this.isChainAlive(generation)) {
              resolve();
              return;
            }
            const rest = this.runActionList(actions, generation, budget, resumeIndex, deferredAtWait);
            if (rest) void rest.then(resolve, resolve);
            else resolve();
          }, duration);
        });
      }

      if (action.type === 'branch') {
        // 执行到分支动作时再按当前变量判定，then / else 中的动作顺序执行并共享动作上限
        const branchActions = this.evaluateCondition(action.condition) ? action.then : action.else;
        if (branchActions && branchActions.length > 0) {
          const branchResult = this.runActionList(branchActions, generation, budget, 0, null);
          if (branchResult) {
            const resumeIndex = index + 1;
            const deferredAtBranch = deferredPageAction;
            return new Promise<void>((resolve) => {
              void branchResult.then(
                () => {
                  if (!this.isChainAlive(generation)) {
                    resolve();
                    return;
                  }
                  const rest = this.runActionList(actions, generation, budget, resumeIndex, deferredAtBranch);
                  if (rest) void rest.then(resolve, resolve);
                  else resolve();
                },
                () => resolve(),
              );
            });
          }
          // 分支内的页面跳转已改变代际时，同链后续动作不再执行
          if (!this.isChainAlive(generation)) return null;
        }
        continue;
      }

      switch (action.type) {
        case 'gotoPage': {
          const resolved = this.resolveGotoTarget(action.mode, action.pageId);
          if (resolved !== null) deferredPageAction = () => this.gotoPage(resolved);
          break;
        }
        case 'restart':
          deferredPageAction = () => this.restart();
          break;
        case 'resetPage':
          deferredPageAction = () => this.resetPage();
          break;
        case 'playAnimation':
          this.current?.animator.playClip(action.nodeId, action.clipId || undefined);
          break;
        case 'stopAnimation':
          this.current?.animator.stopClip(action.nodeId, action.clipId || undefined, action.reset);
          break;
        case 'show':
        case 'hide':
        case 'toggle':
          this.executeShowAction(action.type, action.nodeId, action.effect);
          break;
        case 'setVariable': {
          const current = this.getVariableValue(action.name);
          if (action.op === 'set') this.variables.set(action.name, action.value);
          else if (action.op === 'add') {
            const base = Number(current);
            const delta = Number(action.value);
            const result = (Number.isFinite(base) ? base : 0) + (Number.isFinite(delta) ? delta : 0);
            this.variables.set(action.name, String(result));
          } else {
            this.variables.set(action.name, isTruthyVariable(current) ? 'false' : 'true');
          }
          this.refreshVariableViews();
          break;
        }
        case 'playAudio':
          void this.playAudioAsset(action.assetId, action.loop);
          break;
        case 'stopAudio':
          this.stopAllAudio();
          break;
        case 'openUrl': {
          const url = sanitizeUrl(action.url);
          if (url) {
            if (/^(https?:|mailto:|tel:)/i.test(url)) {
              if (action.newWindow) window.open(url, '_blank', 'noopener,noreferrer');
              else window.location.href = url;
            }
          }
          break;
        }
        case 'fullscreen':
          if (action.exit) {
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
          } else {
            void this.ui.root.requestFullscreen?.().catch(() => undefined);
          }
          break;
        default:
          break;
      }
    }
    if (!this.isChainAlive(generation)) return null;
    if (deferredPageAction) deferredPageAction();
    return null;
  }

  private resolveGotoTarget(mode: 'next' | 'prev' | 'first' | 'last' | 'page', pageId?: string): number | null {
    const total = this.project.pages.length;
    const index = this.current?.index ?? this.pageIndex;
    switch (mode) {
      case 'next':
        if (index < total - 1) return index + 1;
        return this.bootOptions.loopPages ? 0 : null;
      case 'prev':
        if (index > 0) return index - 1;
        return this.bootOptions.loopPages ? total - 1 : null;
      case 'first':
        return 0;
      case 'last':
        return total - 1;
      case 'page': {
        const found = this.project.pages.findIndex((page) => page.id === pageId);
        return found >= 0 ? found : null;
      }
      default:
        return null;
    }
  }

  // ---------------- 热点提示气泡 ----------------

  private showHotspotTip(node: HotspotNode, view: NodeView): void {
    if (!this.tipLayer || !this.world || !this.app) return;
    if (this.activeTipNodeId === node.id) {
      this.hideHotspotTip();
      return;
    }
    this.hideHotspotTip();
    const { width: canvasW, height: canvasH } = this.project.canvas;
    const tipWidth = Math.max(160, Math.min(node.tipWidth || 280, canvasW - 60));
    const text = createText(node.tip || '在这里填写说明文字', {
      color: '#1B2A28',
      fontSize: 20,
      fontWeight: 500,
      wrap: true,
      wrapWidth: tipWidth - 36,
      lineHeight: 31,
      resolution: 2,
    });
    const tipHeight = text.height + 32;
    const container = new Container();

    const shadowHolder = new Container();
    const shadow = new Graphics();
    roundRectPath(shadow, 0, 8, tipWidth, tipHeight, 14);
    shadow.fill({ color: '#04100F', alpha: 0.35 });
    shadowHolder.addChild(shadow);
    shadowHolder.filters = [new BlurFilter({ strength: 12, quality: 3 })];
    container.addChild(shadowHolder);

    const bubble = new Graphics();
    roundRectPath(bubble, 0, 0, tipWidth, tipHeight, 14);
    bubble.fill({ color: '#FFFFFF' });
    bubble.stroke({ color: '#D6E2DF', width: 1.5, alignment: 0.5 });
    container.addChild(bubble);
    text.position.set(18, 16);
    container.addChild(text);

    const globalCenter = view.root.toGlobal(new Point(node.width / 2, node.height / 2));
    const designCenter = this.world.toLocal(globalCenter);
    let tipX = designCenter.x + 36;
    if (tipX + tipWidth > canvasW - 20) tipX = designCenter.x - 36 - tipWidth;
    tipX = Math.max(20, Math.min(canvasW - tipWidth - 20, tipX));
    let tipY = designCenter.y - tipHeight / 2;
    tipY = Math.max(20, Math.min(canvasH - tipHeight - 20, tipY));
    container.position.set(tipX, tipY);
    container.alpha = 0;
    container.scale.set(0.94, 0.94);
    this.tipLayer.addChild(container);
    if (this.tipLayer.parent !== this.world) this.world.addChild(this.tipLayer);
    this.activeTipNodeId = node.id;
    this.tipContainer = container;
    this.tipAnim = { elapsed: 0 };
    this.app.render();
  }

  private hideHotspotTip(): void {
    if (!this.tipLayer) return;
    clearContainer(this.tipLayer);
    this.activeTipNodeId = null;
    this.tipContainer = null;
    this.tipAnim = null;
    if (this.app && !this.pending) this.app.render();
  }

  private updateTipAnim(dt: number): void {
    if (!this.tipAnim || !this.tipContainer) return;
    this.tipAnim.elapsed += dt;
    const t = Math.max(0, Math.min(1, this.tipAnim.elapsed / 170));
    const eased = 1 - Math.pow(1 - t, 3);
    this.tipContainer.alpha = eased;
    const scale = 0.94 + 0.06 * eased;
    this.tipContainer.scale.set(scale, scale);
    if (t >= 1) this.tipAnim = null;
  }

  // ---------------- 帧循环、尺寸与输入 ----------------

  private handleTick = (): void => {
    if (this.destroyed || !this.app) return;
    const dt = Math.min(100, Math.max(0, this.app.ticker.deltaMS || 16.67));
    if (this.pending) {
      const pending = this.pending;
      pending.elapsed += dt;
      pending.next.animator.advance(dt);
      const raw = Math.max(0, Math.min(1, pending.elapsed / pending.total));
      this.applyTransitionVisual(pending, ease(pending.config.easing || 'easeInOutCubic', raw));
      if (raw >= 1) this.completeTransition(true);
    } else if (this.current) {
      this.current.animator.advance(dt);
    }
    this.updateTipAnim(dt);
  };

  private handleResize = (): void => {
    if (!this.app || this.destroyed) return;
    const width = Math.max(1, Math.round(this.ui.stageHost.clientWidth || this.ui.root.clientWidth || 1280));
    const height = Math.max(1, Math.round(this.ui.stageHost.clientHeight || this.ui.root.clientHeight || 720));
    this.app.renderer.resize(width, height);
    if (this.world) {
      const { width: canvasW, height: canvasH } = this.project.canvas;
      const scale = Math.min(width / canvasW, height / canvasH);
      const offsetX = (width - canvasW * scale) / 2;
      const offsetY = (height - canvasH * scale) / 2;
      this.world.scale.set(scale, scale);
      this.world.position.set(offsetX, offsetY);
      if (this.tipLayer) {
        this.tipLayer.scale.set(scale, scale);
        this.tipLayer.position.set(offsetX, offsetY);
      }
      this.stageTransform = { scale, offsetX, offsetY };
      // 通知需要按设计坐标重定位的 DOM 叠加视图（如填空题输入层）同步最新缩放
      try {
        window.dispatchEvent(
          new CustomEvent('plc-resize', {
            detail: {
              scale,
              offsetX,
              offsetY,
              canvasWidth: canvasW,
              canvasHeight: canvasH,
              viewportWidth: width,
              viewportHeight: height,
            },
          }),
        );
      } catch {
        // 环境不支持自定义事件时忽略
      }
    }
    if (!this.pending) this.app.render();
  };

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (this.destroyed) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTextInputTarget(event.target)) return;

    if (event.key === 'Escape') {
      if (this.directoryOpen) {
        this.closeDirectory();
        event.preventDefault();
        return;
      }
      if (this.notesVisible) {
        this.toggleNotes();
        event.preventDefault();
        return;
      }
      if (this.bootOptions.previewMode) {
        this.exitPreview();
        event.preventDefault();
        return;
      }
      return;
    }

    if (!this.bootOptions.enableKeyboard) return;
    if (this.pending) return;

    // 页面级按键交互优先于默认翻页
    const page = this.current ? this.project.pages[this.current.index] : null;
    if (page) {
      const matched = (page.interactions ?? []).filter((interaction) => {
        if (!interaction.enabled || interaction.event !== 'keyDown') return false;
        const expected = (interaction.key ?? '').trim();
        if (!expected) return true;
        if (expected.length === 1 && event.key.length === 1) return expected.toLowerCase() === event.key.toLowerCase();
        return expected === event.key;
      });
      if (matched.length > 0) {
        event.preventDefault();
        this.runPageInteractions('keyDown', event.key);
        return;
      }
    }

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
      case ' ':
        event.preventDefault();
        this.step(1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
        event.preventDefault();
        this.step(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.gotoPage(0);
        break;
      case 'End':
        event.preventDefault();
        this.gotoPage(this.project.pages.length - 1);
        break;
      case 'f':
      case 'F':
        event.preventDefault();
        this.toggleFullscreen();
        break;
      case 'n':
      case 'N':
        if (this.bootOptions.includeNotes) {
          event.preventDefault();
          this.toggleNotes();
        }
        break;
      default:
        break;
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') return;
    this.swipeStart = { x: event.clientX, y: event.clientY, time: performance.now(), pointerType: event.pointerType };
  };

  private handlePointerUp = (event: PointerEvent): void => {
    const start = this.swipeStart;
    this.swipeStart = null;
    if (!start || start.pointerType !== 'touch' || event.pointerType !== 'touch') return;
    if (!this.bootOptions.enableKeyboard && !this.bootOptions.showControls) return;
    if (this.pending) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const elapsed = performance.now() - start.time;
    if (elapsed > 700) return;
    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      this.step(dx < 0 ? 1 : -1);
    }
  };

  /** 销毁播放器：释放 Pixi 资源、事件监听、定时器与 DOM */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.pageGeneration += 1;
    this.clearAutoAdvance();
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('fullscreenchange', this.handleFullscreenChange);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
      } catch {
        // 忽略音频释放异常
      }
      this.audioEl = null;
    }
    if (this.pending) {
      const pending = this.pending;
      this.pending = null;
      this.transitionLocked = false;
      this.clearTransitionMasks(pending);
      try {
        pending.old?.scene.destroy();
      } catch {
        // 忽略旧场景销毁异常
      }
      try {
        pending.next.scene.destroy();
      } catch {
        // 忽略新场景销毁异常
      }
    }
    if (this.current) {
      try {
        this.current.scene.destroy();
      } catch {
        // 忽略场景销毁异常
      }
      this.current = null;
    }
    try {
      this.tipLayer?.destroy({ children: true });
      this.tipLayer = null;
    } catch {
      // 忽略图层销毁异常
    }
    this.textures.dispose();
    const app = this.app;
    this.app = null;
    if (app) {
      try {
        app.ticker.stop();
        app.ticker.remove(this.handleTick);
      } catch {
        // 忽略 ticker 停止异常
      }
      try {
        // 先清空全局纹理池，避免渲染器销毁时触发废弃滤镜系统响应 evict 而中断释放
        TexturePool.clear(true);
        app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true, context: true });
      } catch {
        // 忽略应用销毁异常
      }
    }
    try {
      this.ui.root.remove();
    } catch {
      // 忽略 DOM 移除异常
    }
  }
}

/** 创建并初始化播放器实例 */
export async function mountPlayer(options: PlayerMountOptions): Promise<PresentationPlayer> {
  const player = new PresentationPlayer(options);
  await player.init();
  return player;
}
