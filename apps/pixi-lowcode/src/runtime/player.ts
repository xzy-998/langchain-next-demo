/**
 * 演示播放器：驱动 PixiJS 舞台、页面切换过渡、动画调度、交互动作、音频旁白与演示控制条。
 * 编辑器预览与导出的独立 HTML 共用此播放器。
 */

import { Application, BlurFilter, Container, Graphics, Point, Rectangle, TexturePool } from 'pixi.js';
import { releaseSharedPixiPools } from './pixiPools';
import { clearContainer, createText, roundRectPath } from './draw';
import { PageAnimator } from './animator';
import { TransitionDirector } from './transitions';
import { resolveEnterSchedule } from '@/shared/choreography';
import { buildPageScene, createSceneContext } from './scene';
import { injectPlayerStyles, playerIcon } from './styles';
import { TextureStore } from './textures';
import type { BuiltScene, NodeView, RuntimeHooks } from './types';
import { hitAreaFor } from './viewUtils';
import { sanitizeUrl } from '@/shared/validation';
import { detectWebGLSupport, describeRendererInitError } from '@/shared/webglSupport';
import { buildPageAnnouncement, prefersReducedMotion, watchReducedMotion } from './accessibility';
import { AnnotationController } from './annotations';
import { renderProjectPage } from './pageRaster';
import { AudioEngine } from './audioEngine';
import { FeedbackDirector, type FeedbackContext } from './feedback';
import { GAME_READONLY_KEYS, GameSession, describeQuestion, type GameEvent, type GameSnapshot } from './gameState';
import { ProgressHUD } from './hud';
import { JuiceFx } from './juiceFx';
import { PerformanceGovernor, type PerfSnapshot } from './perf';
import { ResultsOverlay } from './results';
import { GuideDirector } from './guide';
import { formatHudSummary, resolveMotionLevel } from '@/shared/gameRules';
import { sfxThemeForPreset } from '@/shared/themePresets';
import {
  PRESENTER_POPUP_BLOCKED_HINT,
  PresenterController,
  type PresenterCommand,
  type PresenterState,
  type PresenterTimerState,
} from './presenter';
import type {
  Action,
  Condition,
  GameSettings,
  HotspotNode,
  HudSettings,
  Interaction,
  InteractionEvent,
  MotionLevel,
  OutcomeReport,
  Page,
  PageTransition,
  PerfTier,
  PlayerBootOptions,
  Project,
  QuestionNodeType,
  SceneNode,
  ShowEffect,
  SoundSettings,
  ThemeSettings,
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

/** 转场门控状态：具体遮罩、曲线与章节卡由 TransitionDirector 持有 */
interface TransitionState {
  old: ActivePage | null;
  next: ActivePage;
  config: PageTransition;
}

interface PlayerUi {
  root: HTMLDivElement;
  stageHost: HTMLDivElement;
  inputLayer: HTMLDivElement | null;
  progressBar: HTMLDivElement | null;
  controls: HTMLDivElement | null;
  /** 角落控制条切换小按钮（默认收起时唯一可见的入口） */
  controlsToggle: HTMLButtonElement | null;
  prevBtn: HTMLButtonElement | null;
  nextBtn: HTMLButtonElement | null;
  pageBtn: HTMLButtonElement | null;
  restartBtn: HTMLButtonElement | null;
  notesBtn: HTMLButtonElement | null;
  muteBtn: HTMLButtonElement | null;
  fullscreenBtn: HTMLButtonElement | null;
  dirBtn: HTMLButtonElement | null;
  presenterBtn: HTMLButtonElement | null;
  annotateBtn: HTMLButtonElement | null;
  notesPanel: HTMLDivElement | null;
  notesBody: HTMLDivElement | null;
  narration: HTMLButtonElement | null;
  overlay: HTMLDivElement | null;
  dirGrid: HTMLDivElement | null;
  exitBtn: HTMLButtonElement | null;
  presenterHint: HTMLDivElement | null;
  blankOverlay: HTMLDivElement | null;
  endedOverlay: HTMLDivElement | null;
  endedRestartBtn: HTMLButtonElement | null;
  contextOverlay: HTMLDivElement | null;
  contextRefreshBtn: HTMLButtonElement | null;
  srStatus: HTMLDivElement | null;
  srContent: HTMLDivElement | null;
}

const NO_TRANSITION: PageTransition = { type: 'none', duration: 0, easing: 'linear' };
/** 单条交互动作链最多执行的动作数，防止异常配置导致无限循环 */
const MAX_ACTION_CHAIN_LENGTH = 200;

function isTextInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

/** 判断焦点是否位于按钮 / 链接等原生激活元素上（Space 与 Enter 需交还原生点击行为） */
function isNativeActivationTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return !!target.closest('button, a[href], [role="button"], [role="link"]');
}

function isTruthyVariable(value: string): boolean {
  const normalized = String(value ?? '').trim().toLowerCase();
  return normalized !== '' && normalized !== '0' && normalized !== 'false' && normalized !== 'off' && normalized !== 'no';
}

/** GameEvent 到 Page.gameHooks 短事件名的对应关系 */
const HOOK_EVENT_BY_GAME_EVENT: Partial<Record<GameEvent['type'], 'correct' | 'wrong' | 'levelUp' | 'sessionEnd' | 'pathComplete'>> = {
  questionCorrect: 'correct',
  questionWrong: 'wrong',
  levelUp: 'levelUp',
  sessionEnd: 'sessionEnd',
  pathNodeComplete: 'pathComplete',
};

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
  private effectAudioEl: HTMLAudioElement | null = null;
  private muted = false;
  private narrationAssetId: string | null = null;
  private narrationLoop = false;
  private narrationPlaying = false;
  private narrationBlocked = false;
  /** 进入空白屏前两条音轨的播放状态，退出空白屏后据此恢复 */
  private blankAudioState: { narration: boolean; effect: boolean } | null = null;

  private autoAdvanceTimer: number | null = null;
  /** 自动翻页剩余毫秒数（暂停期间保留） */
  private autoAdvanceRemaining = 0;
  /** 当前自动翻页定时器开始计时的时刻 */
  private autoAdvanceArmedAt = 0;
  private idleTimer: number | null = null;
  private directoryOpen = false;
  private notesVisible = false;
  /** 底部控制条是否处于展开状态：默认收起，仅显示角落小图标 */
  private controlsOpen = false;
  private destroyed = false;

  private activeTipNodeId: string | null = null;
  private tipContainer: Container | null = null;
  private tipAnim: { elapsed: number } | null = null;

  private startPage: number;
  private swipeStart: { x: number; y: number; time: number; pointerType: string } | null = null;
  private transitionLocked = false;
  /** 转场调度器：所有项目通用（不含游戏化配置的旧项目也会用到） */
  private transitions: TransitionDirector | null = null;

  private annotations: AnnotationController | null = null;
  private presenter: PresenterController | null = null;
  private presenterHintTimer: number | null = null;
  private presenterTimer: PresenterTimerState = { running: false, elapsedMs: 0, baseStartedAt: 0 };
  /** 演讲者视图缩略预览缓存（键为页码 + 变量签名，按最近使用保留有限条数） */
  private previewCache = new Map<string, string>();
  private previewPending = new Set<string>();
  private previewFailed = new Set<string>();
  /** 待生成的预览任务队列：串行执行，避免同时创建多个离屏 WebGL 应用 */
  private previewQueue: { pageIndex: number; key: string; variables: Record<string, string> }[] = [];
  private previewRunning = false;

  /** 连续静止帧计数与渲染循环暂停标记：页面完全静止时停止逐帧渲染以节省电量 */
  private idleFrames = 0;
  private tickerPaused = false;

  private reducedMotion = false;
  private unwatchReducedMotion: (() => void) | null = null;
  private debugPerf = false;
  private contextLost = false;
  private blankMode: 'black' | 'white' | null = null;
  /** 当前页通过显示/隐藏动作覆盖的节点显隐状态（切页时清空），用于读屏摘要 */
  private visibilityOverrides = new Map<string, boolean>();

  private hooks: RuntimeHooks;

  /** 游戏化配置（缺省 null：旧项目不创建任何游戏化运行时对象） */
  private gameSettings: GameSettings | null = null;
  private game: GameSession | null = null;
  private feedback: FeedbackDirector | null = null;
  private juiceFx: JuiceFx | null = null;
  private audioEngine: AudioEngine | null = null;
  private hud: ProgressHUD | null = null;
  private results: ResultsOverlay | null = null;
  private guide: GuideDirector | null = null;
  private perf: PerformanceGovernor | null = null;
  private fxLayer: Container | null = null;
  private perfApi: { snapshot: () => PerfSnapshot; forceTier: (tier: PerfTier) => void; reset: () => void } | null = null;
  private gameApi: Record<string, unknown> | null = null;
  private baseResolution = 1;
  private motionOverride: MotionLevel | null = null;
  /** 地址栏 ?sfx=off 临时关闭游戏音效（不写回项目设置） */
  private sfxOff = false;
  /** 地址栏 ?hud=off 临时隐藏游戏化 HUD（不写回项目设置） */
  private hudOff = false;
  /** .plc-sr-hud 里程碑播报节流：上次写入时刻、待写入的最新文本与延迟写入定时器 */
  private srHudLastAt = -1e9;
  private srHudPending: string | null = null;
  private srHudTimer: number | null = null;
  private autoResultsTimer: number | null = null;
  private autoResultsOpened = false;
  private celebrateUsed = false;
  private audioUnlockCleanup: (() => void) | null = null;
  private unsubscribeGame: (() => void)[] = [];

  constructor(options: PlayerMountOptions) {
    this.project = options.project;
    this.bootOptions = options.options;
    this.host = options.container;
    this.onExit = options.onExit;
    this.onPageChange = options.onPageChange;
    this.startPage = options.startPage ?? 0;
    this.gameSettings = this.project.settings?.game ?? null;
    this.textures = new TextureStore(this.project.assets);
    this.hooks = {
      showHotspotTip: (node, view) => this.showHotspotTip(node, view),
      setVariable: (name, value) => this.setVariableDirect(name, value),
      resetVariable: (name) => this.resetVariableDirect(name),
      getVariables: () => {
        const result: Record<string, string> = {};
        for (const [name, value] of this.variables) result[name] = value;
        // 追加 game.* 只读变量，供文本插值与条件判断直接读取
        if (this.game) {
          for (const key of GAME_READONLY_KEYS) {
            const value = this.game.readonlyValue(key);
            if (value !== undefined) result[key] = value;
          }
        }
        return result;
      },
      getOverlayHost: () => this.ui?.inputLayer ?? null,
      getStageTransform: () => ({ ...this.stageTransform }),
      requestAccessibleRefresh: () => this.updateAccessiblePageSummary(),
      reportOutcome: (report) => this.handleOutcomeReport(report),
      hintUsed: (nodeId) => this.handleHintUsed(nodeId),
      getGameScoring: () => (this.game && this.gameSettings ? this.gameSettings.scoring : null),
      dispatchEvent: (event) => this.handleViewGameEvent(event),
    };
  }

  /** 当前是否启用了游戏化（game.enabled === true） */
  private gameEnabled(): boolean {
    return !!this.game && this.gameSettings?.enabled === true;
  }

  get currentPageIndex(): number {
    return this.pageIndex;
  }

  /** 初始化播放器：注入样式、创建舞台与 Pixi 应用、加载首页 */
  async init(): Promise<void> {
    injectPlayerStyles();
    // 创建 Pixi 应用前先确认 WebGL 可用，不可用时直接抛出友好说明
    const support = detectWebGLSupport();
    if (!support.ok) throw new Error(support.message);
    this.buildDom();
    this.reducedMotion = prefersReducedMotion();
    this.unwatchReducedMotion = watchReducedMotion((reduced) => this.handleReducedMotionChange(reduced));
    // 解析地址栏运行参数：?motion=full|calm|off 覆盖动效档位，?debug=perf 打开性能面板，
    // ?sfx=off / ?hud=off 为课堂临时静音与隐藏 HUD（均不写回项目）
    try {
      const search = typeof window !== 'undefined' && window.location ? new URLSearchParams(window.location.search) : null;
      const motionParam = search?.get('motion');
      this.motionOverride = motionParam === 'full' || motionParam === 'calm' || motionParam === 'off' ? motionParam : null;
      this.debugPerf = search?.get('debug') === 'perf';
      this.sfxOff = search?.get('sfx') === 'off';
      this.hudOff = search?.get('hud') === 'off';
    } catch {
      this.motionOverride = null;
      this.debugPerf = false;
      this.sfxOff = false;
      this.hudOff = false;
    }
    // ?sfx=off：隐藏控制条静音按钮，避免显示与静音状态不一致
    if (this.sfxOff && this.ui?.muteBtn) this.ui.muteBtn.classList.add('plc-hidden');
    this.setupAnnotations();
    this.setupPresenter();

    try {
      this.resetVariables();
      const startIndex = Math.max(0, Math.min(this.project.pages.length - 1, this.startPage));
      this.pageIndex = startIndex;

      const rect = this.ui.root.getBoundingClientRect();
      const initWidth = Math.max(1, Math.round(rect.width || this.ui.stageHost.clientWidth || 1280));
      const initHeight = Math.max(1, Math.round(rect.height || this.ui.stageHost.clientHeight || 720));

      const app = new Application();
      this.app = app;
      const baseResolution = Math.min(2, window.devicePixelRatio || 1);
      this.baseResolution = baseResolution;
      await app.init({
        width: initWidth,
        height: initHeight,
        background: '#0b1415',
        antialias: true,
        resolution: baseResolution,
        autoDensity: true,
        preference: 'webgl',
        autoStart: true,
        sharedTicker: false,
      });
      this.ui.stageHost.appendChild(app.canvas);
      app.canvas.addEventListener('webglcontextlost', this.handleContextLost);
      app.canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

      this.world = new Container();
      this.fxLayer = new Container();
      this.tipLayer = new Container();
      // 反馈层位于 world 与热点提示层之间，使用设计坐标且不随屏震位移
      app.stage.addChild(this.world, this.fxLayer, this.tipLayer);
      // 游戏化已启用（game.enabled === true）时创建游戏会话、反馈、HUD、结算、音效与性能治理器；旧项目或未启用时不创建任何对象
      if (this.gameSettings && this.gameSettings.enabled) this.setupGameRuntime(app);
      // 转场调度器：接管页面切换遮罩、两段式曲线、章节过场卡与跳过（旧项目同样生效）
      this.transitions = new TransitionDirector({
        world: this.world,
        root: this.ui.root,
        chapterHost: this.ui.root,
        getStageTransform: () => ({ ...this.stageTransform }),
        canvas: this.project.canvas,
        onWake: () => this.wakeTicker(),
        onActivated: (next) => this.completeTransitionTo(next),
        onCleared: () => undefined,
        announce: (text) => {
          if (this.hud) this.announceHud(text);
          else this.announceSr(text);
        },
        audio: this.audioEngine,
      });

      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.addEventListener('ended', () => {
        if (this.narrationAssetId && this.audioEl?.dataset.assetId === this.narrationAssetId && !this.audioEl.loop) {
          this.narrationPlaying = false;
          this.narrationBlocked = false;
          this.updateNarrationUi();
        }
      });
      // 交互音效使用独立音轨，避免与旁白互相替换或打断
      this.effectAudioEl = new Audio();
      this.effectAudioEl.preload = 'auto';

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
      try {
        // 仅在顶层文档自动聚焦播放器；嵌入 iframe 中无用户激活时自动聚焦会触发浏览器权限策略提示。
        // 需在 finishActivation 之前聚焦，避免覆盖进入页面时自动弹出的引导气泡焦点。
        if (window.self === window.top) this.ui.root.focus({ preventScroll: true });
      } catch {
        // 忽略聚焦失败
      }
      this.finishActivation(active);
      // 首屏就绪标记：供端到端测试与性能验收用 performance.getEntriesByName('plc-ready') 读取
      try {
        if (typeof performance !== 'undefined' && typeof performance.mark === 'function') performance.mark('plc-ready');
      } catch {
        // 忽略标记异常
      }
      this.handleResize();
    } catch (error) {
      // 初始化中途失败时清理已创建的画布、DOM 与事件监听，避免资源泄漏
      try {
        this.destroy();
      } catch {
        // 忽略清理异常
      }
      throw error instanceof Error && error.message ? error : new Error(describeRendererInitError(error));
    }
  }

  // ---------------- DOM 与控制条 ----------------

  private buildDom(): void {
    const options = this.bootOptions;
    const hasProgress = options.showProgress;
    const hasControls = options.showControls;
    const gameSound = this.project.settings?.game?.enabled === true && this.project.settings.game.sound.enabled;
    const hasAudio = this.project.assets.some((asset) => asset.kind === 'audio') || gameSound;
    const projectName = this.project.name?.trim() || '交互演示';
    const root = document.createElement('div');
    root.className = `plc-root${options.previewMode ? ' plc-keep-ui' : ''}`;
    root.tabIndex = 0;
    root.setAttribute('role', 'application');
    root.setAttribute('aria-label', `${projectName} 演示播放器`);
    root.setAttribute('aria-roledescription', '交互演示');
    root.innerHTML = `
      ${hasProgress ? '<div class="plc-progress"><div class="plc-progress-bar"></div></div>' : ''}
      <div class="plc-stage"><div class="plc-input-layer"></div></div>
      <div class="plc-blank plc-hidden" role="button" tabindex="-1" aria-label="空白屏，按任意键或 Esc 返回">
        <div class="plc-blank-hint">按任意键或 Esc 返回</div>
      </div>
      ${options.previewMode && !options.hideExit ? `<button type="button" class="plc-preview-exit" aria-label="退出预览" title="退出预览">${playerIcon('close', 15)}<span>退出预览</span></button>` : ''}
      <div class="plc-notes plc-hidden"><div class="plc-notes-title">本页备注</div><div class="plc-notes-body"></div></div>
      <button type="button" class="plc-narration plc-hidden" aria-label="旁白播放" title="旁白播放"></button>
      <div class="plc-presenter-hint plc-hidden" role="status" aria-live="polite"></div>
      <div class="plc-overlay plc-hidden">
        <div class="plc-dir-panel" role="dialog" aria-label="演示目录">
          <div class="plc-dir-head">
            <div>
              <div class="plc-dir-title">演示目录</div>
              <div class="plc-dir-sub">点击任意页面直接跳转</div>
            </div>
            <button type="button" class="plc-btn plc-dir-close" aria-label="关闭目录" title="关闭目录">${playerIcon('close', 18)}</button>
          </div>
          <div class="plc-dir-grid"></div>
        </div>
      </div>
      ${
        hasControls
          ? `<button type="button" class="plc-controls-toggle" aria-label="展开控制条" title="展开控制条" aria-expanded="false" aria-controls="plc-controls">${playerIcon('more', 14)}</button>
      <div class="plc-controls is-collapsed" id="plc-controls">
        <button type="button" class="plc-btn plc-prev" aria-label="上一页" title="上一页 (←)">${playerIcon('prev', 18)}</button>
        <button type="button" class="plc-page-btn" aria-label="打开演示目录" title="打开演示目录">1 / 1</button>
        <button type="button" class="plc-btn plc-btn-primary plc-next" aria-label="下一页" title="下一页 (→)">${playerIcon('next', 18)}</button>
        <span class="plc-divider"></span>
        <button type="button" class="plc-btn plc-dir" aria-label="演示目录" title="演示目录">${playerIcon('grid', 17)}</button>
        <button type="button" class="plc-btn plc-restart" aria-label="重新开始" title="重新开始">${playerIcon('restart', 17)}</button>
        ${options.includeNotes ? `<button type="button" class="plc-btn plc-notes-toggle" aria-label="显示备注" title="显示备注 (N)">${playerIcon('note', 17)}</button>` : ''}
        ${hasAudio ? `<button type="button" class="plc-btn plc-mute" aria-label="静音切换" title="静音切换">${playerIcon('volume', 17)}</button>` : ''}
        <button type="button" class="plc-btn plc-presenter" aria-label="演讲者视图 (P)" title="演讲者视图 (P)">${playerIcon('presenter', 17)}</button>
        <button type="button" class="plc-btn plc-annotate" aria-label="标注与激光笔 (A)" title="标注与激光笔 (A)" aria-pressed="false">${playerIcon('pen', 17)}</button>
        <button type="button" class="plc-btn plc-fullscreen" aria-label="全屏播放" title="全屏播放 (F)">${playerIcon('fullscreen', 17)}</button>
      </div>`
          : ''
      }
      <div class="plc-context-overlay plc-hidden" role="alert" aria-live="assertive">
        <div class="plc-context-card">
          <div class="plc-context-title">图形上下文暂时中断，正在等待恢复…</div>
          <div class="plc-context-desc">浏览器可能暂时回收了图形资源，通常会自动恢复；若长时间无响应，可刷新页面重新加载演示。</div>
          <button type="button" class="plc-context-refresh" aria-label="刷新页面" title="刷新页面">刷新页面</button>
        </div>
      </div>
      <div class="plc-ended plc-hidden" role="dialog" aria-modal="true" aria-label="演示已结束">
        <div class="plc-ended-card">
          <div class="plc-ended-badge">${playerIcon('check', 22)}</div>
          <div class="plc-ended-title">演示已结束</div>
          <div class="plc-ended-desc">可以直接关闭当前标签页；也可以从头重新播放本演示。</div>
          <button type="button" class="plc-ended-restart">${playerIcon('restart', 15)}<span>重新播放</span></button>
        </div>
      </div>
      <div class="plc-sr-only plc-sr-status" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="plc-sr-only plc-sr-content" role="region" aria-label="当前页面内容"></div>
    `;

    const q = <T extends Element>(selector: string): T | null => root.querySelector(selector) as T | null;
    this.ui = {
      root,
      stageHost: q<HTMLDivElement>('.plc-stage')!,
      inputLayer: q<HTMLDivElement>('.plc-input-layer'),
      progressBar: q<HTMLDivElement>('.plc-progress-bar'),
      controls: q<HTMLDivElement>('.plc-controls'),
      controlsToggle: q<HTMLButtonElement>('.plc-controls-toggle'),
      prevBtn: q<HTMLButtonElement>('.plc-prev'),
      nextBtn: q<HTMLButtonElement>('.plc-next'),
      pageBtn: q<HTMLButtonElement>('.plc-page-btn'),
      restartBtn: q<HTMLButtonElement>('.plc-restart'),
      notesBtn: q<HTMLButtonElement>('.plc-notes-toggle'),
      muteBtn: q<HTMLButtonElement>('.plc-mute'),
      fullscreenBtn: q<HTMLButtonElement>('.plc-fullscreen'),
      dirBtn: q<HTMLButtonElement>('.plc-dir'),
      presenterBtn: q<HTMLButtonElement>('.plc-presenter'),
      annotateBtn: q<HTMLButtonElement>('.plc-annotate'),
      notesPanel: q<HTMLDivElement>('.plc-notes'),
      notesBody: q<HTMLDivElement>('.plc-notes-body'),
      narration: q<HTMLButtonElement>('.plc-narration'),
      overlay: q<HTMLDivElement>('.plc-overlay'),
      dirGrid: q<HTMLDivElement>('.plc-dir-grid'),
      exitBtn: q<HTMLButtonElement>('.plc-preview-exit'),
      presenterHint: q<HTMLDivElement>('.plc-presenter-hint'),
      blankOverlay: q<HTMLDivElement>('.plc-blank'),
      endedOverlay: q<HTMLDivElement>('.plc-ended'),
      endedRestartBtn: q<HTMLButtonElement>('.plc-ended-restart'),
      contextOverlay: q<HTMLDivElement>('.plc-context-overlay'),
      contextRefreshBtn: q<HTMLButtonElement>('.plc-context-refresh'),
      srStatus: q<HTMLDivElement>('.plc-sr-status'),
      srContent: q<HTMLDivElement>('.plc-sr-content'),
    };
    if (getComputedStyle(this.host).position === 'static') {
      this.host.style.position = 'relative';
    }
    this.host.appendChild(root);
  }

  private bindUiEvents(): void {
    const ui = this.ui;
    ui.prevBtn?.addEventListener('click', () => this.step(-1));
    ui.controlsToggle?.addEventListener('click', (event) => {
      event.stopPropagation();
      this.toggleControls();
    });
    ui.nextBtn?.addEventListener('click', () => this.step(1));
    ui.pageBtn?.addEventListener('click', () => this.toggleDirectory());
    ui.dirBtn?.addEventListener('click', () => this.toggleDirectory());
    ui.restartBtn?.addEventListener('click', () => this.restart());
    ui.notesBtn?.addEventListener('click', () => this.toggleNotes());
    ui.muteBtn?.addEventListener('click', () => this.toggleMute());
    ui.fullscreenBtn?.addEventListener('click', () => this.toggleFullscreen());
    ui.narration?.addEventListener('click', () => this.toggleNarration());
    ui.exitBtn?.addEventListener('click', () => this.exitPreview());
    ui.presenterBtn?.addEventListener('click', () => this.openPresenter());
    ui.annotateBtn?.addEventListener('click', () => this.toggleAnnotations());
    ui.blankOverlay?.addEventListener('click', (event) => {
      event.stopPropagation();
      this.hideBlankScreen();
    });
    ui.endedRestartBtn?.addEventListener('click', () => {
      this.ui.endedOverlay?.classList.add('plc-hidden');
      this.restart();
      try {
        this.ui.root.focus({ preventScroll: true });
      } catch {
        // 忽略聚焦失败
      }
    });
    ui.contextRefreshBtn?.addEventListener('click', () => {
      try {
        window.location.reload();
      } catch {
        // 忽略刷新失败
      }
    });
    const dirClose = ui.root.querySelector('.plc-dir-close') as HTMLButtonElement | null;
    dirClose?.addEventListener('click', () => this.closeDirectory());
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
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    // 任意指针、滚轮或键盘输入都唤醒静止时暂停的渲染循环；
    // 悬停与抬手同样唤醒，保证按下后停顿较久再松开时点击、翻牌等交互仍能触发并立即重绘
    window.addEventListener('pointerdown', this.wakeOnUserInput, true);
    window.addEventListener('pointerup', this.wakeOnUserInput, true);
    window.addEventListener('pointercancel', this.wakeOnUserInput, true);
    window.addEventListener('pointermove', this.wakeOnUserInput, { capture: true, passive: true });
    window.addEventListener('keydown', this.wakeOnUserInput, true);
    window.addEventListener('wheel', this.wakeOnUserInput, { capture: true, passive: true });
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

  /** 切换底部控制条展开状态：默认收起，点击角落小图标后展开 */
  private toggleControls(): void {
    this.setControlsOpen(!this.controlsOpen);
  }

  /** 设置控制条展开状态并同步类名与无障碍属性，展开时重置静止计时以便操作 */
  private setControlsOpen(open: boolean): void {
    this.controlsOpen = open;
    this.ui.controls?.classList.toggle('is-collapsed', !open);
    if (this.ui.controlsToggle) {
      const toggle = this.ui.controlsToggle;
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      const label = open ? '收起控制条' : '展开控制条';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('title', label);
    }
    if (open) this.showUi();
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
    this.syncAutoAdvance();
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
    this.syncAutoAdvance();
  }

  private closeDirectory(): void {
    this.directoryOpen = false;
    this.ui.overlay?.classList.add('plc-hidden');
    this.syncAutoAdvance();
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

  /** 标签页切到后台时暂停自动翻页，回到前台后按剩余时间继续；同时挂起音频与性能采样 */
  private handleVisibilityChange = (): void => {
    if (this.destroyed) return;
    const hidden = typeof document !== 'undefined' && document.hidden;
    this.perf?.onVisibility(hidden);
    if (hidden) {
      this.audioEngine?.suspend();
      // 隐藏时暂停逐帧渲染（记录为 tickerPaused），回到前台后仅在需要时恢复
      if (this.app && !this.tickerPaused) {
        this.tickerPaused = true;
        try {
          this.app.ticker.stop();
        } catch {
          this.tickerPaused = false;
        }
      }
    } else {
      this.audioEngine?.resume();
      if (this.tickerPaused && !this.isRenderIdle()) this.wakeTicker();
    }
    this.syncAutoAdvance();
  };

  private toggleMute(): void {
    if (this.audioEngine) {
      this.audioEngine.setMuted(!this.audioEngine.isMuted());
      this.muted = this.audioEngine.isMuted();
    } else {
      this.muted = !this.muted;
    }
    if (this.audioEl) this.audioEl.muted = this.muted;
    if (this.effectAudioEl) this.effectAudioEl.muted = this.muted;
    this.syncMuteButtonUi();
  }

  // ---------------- 演讲者视图 ----------------

  /** 创建演讲者窗口控制器与消息回调 */
  private setupPresenter(): void {
    this.presenter = new PresenterController({
      getState: () => this.buildPresenterState(),
      onCommand: (command, payload) => this.handlePresenterCommand(command, payload.index),
      onError: (message) => this.showPresenterHint(message),
    });
  }

  /** 打开或聚焦演讲者窗口，并同步状态与当前/下一页预览图 */
  private openPresenter(): void {
    if (this.destroyed) return;
    this.previewFailed.clear();
    const opened = this.presenter?.open() ?? false;
    if (!opened) return;
    this.syncPresenterForPage();
  }

  /** 在播放器内显示短暂提示（弹窗被拦截或演讲者窗口初始化失败） */
  private showPresenterHint(message: string): void {
    const hint = this.ui?.presenterHint;
    if (!hint) return;
    hint.textContent = message || PRESENTER_POPUP_BLOCKED_HINT;
    hint.classList.remove('plc-hidden');
    if (this.presenterHintTimer !== null) window.clearTimeout(this.presenterHintTimer);
    this.presenterHintTimer = window.setTimeout(() => {
      this.presenterHintTimer = null;
      hint.classList.add('plc-hidden');
    }, 3800);
  }

  private hidePresenterHint(): void {
    if (this.presenterHintTimer !== null) {
      window.clearTimeout(this.presenterHintTimer);
      this.presenterHintTimer = null;
    }
    this.ui?.presenterHint?.classList.add('plc-hidden');
  }

  /** 处理演讲者窗口发来的控制命令 */
  private handlePresenterCommand(command: PresenterCommand, index?: number): void {
    if (this.destroyed) return;
    switch (command) {
      case 'next':
        this.step(1);
        break;
      case 'prev':
        this.step(-1);
        break;
      case 'goto':
        if (typeof index === 'number' && Number.isFinite(index)) this.gotoPage(Math.round(index));
        break;
      case 'restart':
        this.restart();
        break;
      case 'timerStart':
        this.startPresenterTimer();
        break;
      case 'timerPause':
        this.pausePresenterTimer();
        break;
      case 'timerReset':
        this.resetPresenterTimer();
        break;
      case 'close':
        this.exitPresentation();
        break;
      default:
        break;
    }
  }

  /** 读取演讲计时器当前已运行毫秒数 */
  private presenterTimerElapsed(): number {
    const base = Math.max(0, this.presenterTimer.elapsedMs);
    if (this.presenterTimer.running && this.presenterTimer.baseStartedAt > 0) {
      return base + Math.max(0, Date.now() - this.presenterTimer.baseStartedAt);
    }
    return base;
  }

  private startPresenterTimer(): void {
    if (this.presenterTimer.running) return;
    this.presenterTimer.running = true;
    this.presenterTimer.baseStartedAt = Date.now();
    this.pushPresenterState();
  }

  private pausePresenterTimer(): void {
    if (!this.presenterTimer.running) return;
    this.presenterTimer.elapsedMs = this.presenterTimerElapsed();
    this.presenterTimer.running = false;
    this.presenterTimer.baseStartedAt = 0;
    this.pushPresenterState();
  }

  private resetPresenterTimer(): void {
    this.presenterTimer.running = false;
    this.presenterTimer.elapsedMs = 0;
    this.presenterTimer.baseStartedAt = 0;
    this.pushPresenterState();
  }

  /** 结束演示：优先调用宿主退出回调；独立运行时关闭窗口失败则展示结束提示 */
  private exitPresentation(): void {
    if (this.onExit) {
      this.onExit();
      return;
    }
    this.presenter?.close();
    try {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    } catch {
      // 忽略退出全屏失败
    }
    try {
      window.close();
    } catch {
      // 忽略关闭失败
    }
    // 离线直接打开或非脚本打开的标签页无法被 window.close 关闭，保留结束页供重新播放
    window.setTimeout(() => {
      if (this.destroyed) return;
      const root = this.ui?.root;
      if (!root || !root.isConnected) return;
      this.clearAutoAdvance();
      this.stopAllAudio();
      this.presenter?.close();
      this.ui.endedOverlay?.classList.remove('plc-hidden');
      try {
        this.ui.endedRestartBtn?.focus({ preventScroll: true });
      } catch {
        // 忽略聚焦失败
      }
    }, 160);
  }

  /** 读取当前变量表的浅拷贝，用于文本求值与无障碍摘要 */
  private snapshotVariables(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [name, value] of this.variables) result[name] = value;
    return result;
  }

  /** 当前变量签名，用于区分不同变量状态下的预览缓存 */
  private variablesSignature(): string {
    return Array.from(this.variables.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([name, value]) => `${name}=${value}`)
      .join('\u0001');
  }

  private previewCacheKey(pageIndex: number): string {
    return `${pageIndex}|${this.variablesSignature()}`;
  }

  /** 组装发送给演讲者窗口的状态快照 */
  private buildPresenterState(): PresenterState {
    const total = Math.max(1, this.project.pages.length);
    const index = Math.max(0, Math.min(total - 1, this.current?.index ?? this.pageIndex));
    const page = this.project.pages[index];
    const nextPage = index + 1 < total ? this.project.pages[index + 1] : null;
    const currentPreview = this.previewCache.get(this.previewCacheKey(index)) ?? '';
    const nextPreview = nextPage ? this.previewCache.get(this.previewCacheKey(index + 1)) ?? '' : '';
    return {
      projectName: this.project.name || '交互演示',
      index,
      total,
      currentName: page?.name?.trim() || `第 ${index + 1} 页`,
      nextName: nextPage ? nextPage.name?.trim() || `第 ${index + 2} 页` : '',
      hasNext: !!nextPage,
      currentNotes: page?.notes ?? '',
      nextNotes: nextPage?.notes ?? '',
      currentPreview,
      nextPreview,
      loopPages: !!this.bootOptions.loopPages,
      timer: {
        running: this.presenterTimer.running,
        elapsedMs: this.presenterTimer.elapsedMs,
        baseStartedAt: this.presenterTimer.baseStartedAt,
      },
    };
  }

  private pushPresenterState(): void {
    if (!this.presenter?.isOpen) return;
    this.presenter.pushState();
  }

  /** 页面激活后同步演讲者视图文字信息，并异步补齐当前/下一页预览图 */
  private syncPresenterForPage(): void {
    if (!this.presenter?.isOpen) return;
    this.pushPresenterState();
    this.requestPresenterPreviews();
  }

  /** 请求生成当前页与下一页的预览图：丢弃过期排队任务后按需加入队列 */
  private requestPresenterPreviews(): void {
    if (!this.presenter?.isOpen) return;
    const total = this.project.pages.length;
    const index = Math.max(0, Math.min(total - 1, this.current?.index ?? this.pageIndex));
    const wanted: number[] = [index];
    if (index + 1 < total) wanted.push(index + 1);
    const wantedKeys = new Set(wanted.map((pageIndex) => this.previewCacheKey(pageIndex)));
    // 快速翻页时用户已离开的页面不再排队，并释放对应的生成中标记
    this.previewQueue = this.previewQueue.filter((task) => {
      if (wantedKeys.has(task.key)) return true;
      this.previewPending.delete(task.key);
      return false;
    });
    for (const pageIndex of wanted) {
      const key = this.previewCacheKey(pageIndex);
      if (this.previewCache.has(key) || this.previewFailed.has(key) || this.previewPending.has(key)) continue;
      this.previewPending.add(key);
      this.previewQueue.push({ pageIndex, key, variables: this.snapshotVariables() });
    }
    if (!this.previewRunning && this.previewQueue.length > 0) void this.runPresenterPreviewQueue();
  }

  /** 写入预览缓存，超出上限时淘汰最早写入的条目，控制内存占用 */
  private rememberPreview(key: string, url: string): void {
    this.previewCache.delete(key);
    this.previewCache.set(key, url);
    while (this.previewCache.size > 12) {
      const oldest = this.previewCache.keys().next().value;
      if (oldest === undefined) break;
      this.previewCache.delete(oldest);
    }
  }

  /** 串行执行预览队列：逐页渲染 PNG 并推送给演讲者窗口，失败时静默容错 */
  private async runPresenterPreviewQueue(): Promise<void> {
    if (this.previewRunning) return;
    this.previewRunning = true;
    try {
      while (!this.destroyed && this.previewQueue.length > 0) {
        if (!this.presenter?.isOpen) {
          for (const rest of this.previewQueue) this.previewPending.delete(rest.key);
          this.previewQueue = [];
          break;
        }
        const task = this.previewQueue.shift();
        if (!task) break;
        // 变量已变化或已不在当前展示需求的旧任务直接跳过
        if (task.key !== this.previewCacheKey(task.pageIndex)) {
          this.previewPending.delete(task.key);
          continue;
        }
        try {
          const url = await renderProjectPage(this.project, task.pageIndex, { width: 640, variables: task.variables });
          if (!this.destroyed) {
            if (url) this.rememberPreview(task.key, url);
            else this.previewFailed.add(task.key);
          }
        } catch {
          // 栅格化失败不影响演示与翻页，演讲者窗口保留占位提示
          if (!this.destroyed) this.previewFailed.add(task.key);
        } finally {
          this.previewPending.delete(task.key);
        }
        if (!this.destroyed && this.presenter?.isOpen) this.pushPresenterState();
      }
    } finally {
      this.previewRunning = false;
    }
    // 队列收尾间隙可能又加入新任务，继续排空
    if (!this.destroyed && this.previewQueue.length > 0 && this.presenter?.isOpen) void this.runPresenterPreviewQueue();
  }

  // ---------------- 标注与空白屏 ----------------

  /** 初始化标注画布与工具条控制器 */
  private setupAnnotations(): void {
    this.annotations = new AnnotationController({
      stage: this.ui.stageHost,
      getStageTransform: () => this.stageTransform,
      onOpenChange: (open) => {
        this.ui?.annotateBtn?.classList.toggle('plc-btn-active', open);
        this.ui?.annotateBtn?.setAttribute('aria-pressed', String(open));
        this.syncAutoAdvance();
      },
    });
  }

  /** 打开/关闭标注工具条 */
  private toggleAnnotations(): void {
    if (!this.annotations) return;
    this.annotations.toggle();
  }

  /** 直接打开标注工具条并切换到激光笔 */
  private openLaser(): void {
    if (!this.annotations) return;
    this.annotations.open('laser');
  }

  /** 切换黑屏/白屏；按同色快捷键或任意键返回 */
  private toggleBlankScreen(mode: 'black' | 'white'): void {
    if (this.blankMode === mode) {
      this.hideBlankScreen();
      return;
    }
    if (this.blankMode === null) {
      // 进入空白屏时暂停旁白与音效并记住播放状态，退出后恢复
      this.blankAudioState = {
        narration: !!this.audioEl && !this.audioEl.paused,
        effect: !!this.effectAudioEl && !this.effectAudioEl.paused,
      };
      try {
        this.audioEl?.pause();
      } catch {
        // 忽略暂停失败
      }
      try {
        this.effectAudioEl?.pause();
      } catch {
        // 忽略暂停失败
      }
    }
    this.blankMode = mode;
    const overlay = this.ui.blankOverlay;
    if (overlay) {
      overlay.classList.remove('plc-hidden', 'plc-blank-black', 'plc-blank-white');
      overlay.classList.add(mode === 'black' ? 'plc-blank-black' : 'plc-blank-white');
      overlay.setAttribute('aria-label', mode === 'black' ? '黑屏，按任意键或 Esc 返回' : '白屏，按任意键或 Esc 返回');
    }
    // 空白屏期间隐藏标注并暂停激光动画与自动翻页，返回后恢复
    this.ui.root.classList.add('plc-blank-active');
    this.annotations?.pause();
    this.ui.root.classList.remove('plc-idle');
    this.syncAutoAdvance();
  }

  /** 关闭空白屏遮罩，恢复演示画面 */
  private hideBlankScreen(): void {
    if (!this.blankMode) return;
    this.blankMode = null;
    const overlay = this.ui?.blankOverlay;
    if (overlay) {
      overlay.classList.add('plc-hidden');
      overlay.classList.remove('plc-blank-black', 'plc-blank-white');
    }
    this.ui?.root?.classList.remove('plc-blank-active');
    if (!this.contextLost) this.annotations?.resume();
    const resume = this.blankAudioState;
    this.blankAudioState = null;
    if (resume && !this.destroyed) {
      if (resume.narration && this.audioEl) {
        this.audioEl.muted = this.muted;
        try {
          const result = this.audioEl.play();
          if (result && typeof result.catch === 'function') void result.catch(() => undefined);
        } catch {
          // 忽略恢复播放失败
        }
      }
      if (resume.effect && this.effectAudioEl) {
        this.effectAudioEl.muted = this.muted;
        try {
          const result = this.effectAudioEl.play();
          if (result && typeof result.catch === 'function') void result.catch(() => undefined);
        } catch {
          // 忽略恢复播放失败
        }
      }
    }
    this.syncAutoAdvance();
  }

  // ---------------- 图形上下文与减少动效 ----------------

  /** WebGL 上下文丢失：暂停渲染、自动翻页与标注动画，并显示等待恢复提示 */
  private handleContextLost = (event: Event): void => {
    try {
      event.preventDefault();
    } catch {
      // 忽略 preventDefault 异常
    }
    if (this.destroyed) return;
    this.contextLost = true;
    this.syncAutoAdvance();
    this.annotations?.pause();
    try {
      this.app?.ticker?.stop();
    } catch {
      // 忽略暂停渲染循环异常
    }
    this.ui?.contextOverlay?.classList.remove('plc-hidden');
  };

  /** WebGL 上下文恢复：隐藏提示并恢复渲染、自动翻页与预览生成 */
  private handleContextRestored = (): void => {
    if (this.destroyed || !this.app) return;
    this.contextLost = false;
    this.ui?.contextOverlay?.classList.add('plc-hidden');
    this.annotations?.resume();
    try {
      this.tickerPaused = false;
      this.idleFrames = 0;
      this.app.ticker.start();
      if (!this.pending) this.app.render();
    } catch {
      // 首帧渲染失败时交由后续渲染帧继续尝试
    }
    this.syncAutoAdvance();
    this.previewFailed.clear();
    this.syncPresenterForPage();
  };

  /** 响应系统“减少动效”偏好变化：立即完成转场、入场与手动/显隐动画，并同步游戏化动效档位 */
  private handleReducedMotionChange(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (this.destroyed) return;
    if (this.game) {
      this.updateMotionAttribute();
      this.syncJuiceMotionLevel();
    }
    if (!reduced && this.motionLevel() === 'full') {
      // 关闭减少动效后热点脉冲等持续动画恢复运行，需要唤醒渲染循环
      this.wakeTicker();
      return;
    }
    if (this.motionLevel() !== 'full') {
      if (this.pending) {
        // 切换为 calm/off：立即落转场终态，调度器完成回调会继续激活新页
        if (this.transitions) this.transitions.finish();
        else if (this.pending) this.completeTransitionTo(this.pending.next);
        return;
      }
      this.current?.animator.finishAnimationsImmediately();
      if (this.app && !this.contextLost && !this.pending) this.app.render();
    }
  }

  // ---------------- 无障碍读屏文本 ----------------

  /** 更新读屏实时状态与当前页面内容区域（使用当前变量求值） */
  private updateAccessiblePageSummary(): void {
    const statusEl = this.ui?.srStatus;
    const contentEl = this.ui?.srContent;
    if (!statusEl || !contentEl) return;
    const total = this.project.pages.length;
    const index = this.current?.index ?? this.pageIndex;
    const page = this.project.pages[index];
    if (!page) {
      statusEl.textContent = '';
      contentEl.textContent = '';
      return;
    }
    // 汇总当前页各视图的内部状态文本（答题反馈、标签页当前项），覆盖静态配置文本
    const nodeTexts = new Map<string, string[]>();
    const views = this.current?.scene.views;
    if (views) {
      for (const [id, view] of views) {
        if (!view.accessibleText) continue;
        const texts = view.accessibleText();
        if (texts.length > 0) nodeTexts.set(id, texts);
      }
    }
    // 启用游戏化时把当前等级 / 经验 / 连击 / 完成度摘要追加到读屏摘要末尾（≤60 字）
    let extraSummary: string | undefined;
    if (this.game && this.gameSettings) {
      try {
        extraSummary = formatHudSummary(this.game.snapshot());
      } catch {
        extraSummary = undefined;
      }
    }
    const announcement = buildPageAnnouncement(page, index, total, this.snapshotVariables(), {
      isVisible: (node) => this.visibilityOverrides.get(node.id) ?? node.visible !== false,
      nodeTexts,
      extraSummary,
    });
    statusEl.textContent = announcement.status;
    contentEl.textContent = announcement.content;
  }

  // ---------------- 音频与旁白 ----------------

  /** 在指定音轨元素上播放素材音频，切换音源前先暂停旧播放 */
  private playTrack(el: HTMLAudioElement | null, assetId: string, loop: boolean): Promise<boolean> {
    const asset = this.project.assets.find((item) => item.id === assetId && item.kind === 'audio');
    if (!asset || !el) return Promise.resolve(false);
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

  /** 停止并归零指定音轨 */
  private stopTrack(el: HTMLAudioElement | null): void {
    if (!el) return;
    try {
      el.pause();
      el.currentTime = 0;
    } catch {
      // 忽略停止失败
    }
  }

  /** 播放交互音效（独立于旁白音轨，不影响旁白播放状态） */
  private playEffectAudio(assetId: string, loop = false): Promise<boolean> {
    return this.playTrack(this.effectAudioEl, assetId, loop);
  }

  /** 停止全部音频并同步重置旁白按钮状态 */
  private stopAllAudio(): void {
    this.stopTrack(this.audioEl);
    this.stopTrack(this.effectAudioEl);
    this.narrationPlaying = false;
    this.narrationBlocked = false;
    this.updateNarrationUi();
  }

  /** 仅停止旁白音轨并复位按钮状态 */
  private stopNarration(): void {
    this.stopTrack(this.audioEl);
    this.narrationPlaying = false;
    this.narrationBlocked = false;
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
    const ok = await this.playTrack(this.audioEl, assetId, this.narrationLoop);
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
      this.stopNarration();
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
    pill.title = label;
    pill.setAttribute('aria-label', label);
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
    // 变量变化后刷新当前页的无障碍读屏文本
    this.updateAccessiblePageSummary();
  }

  private resetVariables(): void {
    this.variables.clear();
    for (const variable of this.project.variables) this.variables.set(variable.name, variable.initial ?? '');
    this.refreshVariableViews();
  }

  private setVariableDirect(name: string, value: string): void {
    if (!name) return;
    // game.* 为只读状态变量，任何写入直接忽略
    if (name.startsWith('game.')) return;
    this.variables.set(name, value);
    this.refreshVariableViews();
  }

  /** 把变量恢复为项目定义中的初始值（未定义时为空字符串），供内置交互的“再做一次/重做”使用 */
  private resetVariableDirect(name: string): void {
    if (!name) return;
    const defined = this.project.variables.find((variable) => variable.name === name);
    this.variables.set(name, defined ? defined.initial ?? '' : '');
    this.refreshVariableViews();
  }

  private getVariableValue(name: string): string {
    if (this.variables.has(name)) return this.variables.get(name) ?? '';
    const defined = this.project.variables.find((variable) => variable.name === name);
    if (defined) return defined.initial ?? '';
    // game.* 只读变量由游戏会话实时提供，未启用游戏化或未知键返回空串
    if (name.startsWith('game.')) return this.game?.readonlyValue(name) ?? '';
    return '';
  }

  private buildActive(index: number): ActivePage {
    const page = this.project.pages[index];
    const scene = buildPageScene(
      createSceneContext(
        this.project,
        page,
        this.textures,
        false,
        this.hooks,
        () => {
          this.wakeTicker();
          if (this.app && !this.pending) this.app.render();
        },
        () => this.reducedMotion,
      ),
    );
    // 拍编排：页面启用 beat 时按拍编译入场排布，否则回退传统线性排布；calm/off 直接落终态
    const enterTimeline = resolveEnterSchedule(page.nodes, page.beat, {
      reducedMotion: this.reducedMotion,
      motionLevel: this.motionLevel(),
    });
    const animator = new PageAnimator(scene.views, page.nodes, () => this.reducedMotion, enterTimeline.schedule);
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
          this.wakeTicker();
          const now = performance.now();
          const isDouble = now - lastTapTime < 480;
          lastTapTime = now;
          this.runNodeInteractions(node, 'click');
          this.guide?.notify('click', { nodeId: node.id });
          active.animator.handleClick(node.id);
          if (isDouble) this.runNodeInteractions(node, 'doubleClick');
        });
      }
      if (hasHoverInteraction || hasHoverClip) {
        view.root.on('pointerover', () => {
          if (this.pending || this.transitionLocked) return;
          this.wakeTicker();
          this.runNodeInteractions(node, 'hoverEnter');
          active.animator.handleHoverEnter(node.id);
        });
        view.root.on('pointerout', () => {
          if (this.pending || this.transitionLocked) return;
          this.wakeTicker();
          this.runNodeInteractions(node, 'hoverLeave');
          active.animator.handleHoverLeave(node.id);
        });
      }
      if (hasPressInteraction) {
        view.root.on('pointerdown', () => {
          if (this.pending || this.transitionLocked) return;
          this.wakeTicker();
          this.runNodeInteractions(node, 'pressDown');
        });
        const endPress = (): void => {
          if (this.pending || this.transitionLocked) return;
          this.wakeTicker();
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
    this.wakeTicker();
    this.pageGeneration += 1;
    this.current = active;
    this.pageIndex = active.index;
    this.visibilityOverrides.clear();
    this.showInputLayer();
    // 减少动效偏好下入场动画直接落到最终状态，避免停留在初始隐藏帧
    if (this.reducedMotion) active.animator.finishEntrancesImmediately();
    this.runPageInteractions('pageEnter');
    this.startNarration();
    this.startAutoAdvance();
    this.updateControls();
    this.updateNotesPanel();
    this.updateAccessiblePageSummary();
    // 切页时清除上一页笔迹与激光显示，工具条开关与当前工具保持
    this.annotations?.clearPage();
    this.onPageChange?.(active.index);
    this.syncPresenterForPage();
    this.showUi();
    // 游戏化：进入页面后通知会话、刷新 HUD 与隐显、安排结算自动触发
    if (this.game && this.gameSettings) {
      const page = this.project.pages[active.index];
      this.hud?.setPage(active.index, page);
      this.game.onPageEnter(active.index, page);
      if (page) {
        this.guide?.enterPage(page, { pageIndex: active.index, game: this.gameSettings });
        this.scheduleResultsOnEnter(active.index, page);
      }
    }
  }

  /** 判断自动翻页当前是否需要暂停（目录、备注、标注、结算、空白屏、后台标签页或转场中） */
  private autoAdvanceBlocked(): boolean {
    return (
      this.destroyed ||
      !!this.pending ||
      this.blankMode !== null ||
      this.directoryOpen ||
      this.notesVisible ||
      !!this.annotations?.isOpen ||
      !!this.results?.isOpen() ||
      this.contextLost ||
      (typeof document !== 'undefined' && document.hidden)
    );
  }

  /** 启动当前页自动翻页：按页面 autoAdvanceSec 重置剩余时间，存在暂停原因时先挂起 */
  private startAutoAdvance(): void {
    this.clearAutoAdvance();
    const page = this.current ? this.project.pages[this.current.index] : null;
    const seconds = page?.autoAdvanceSec ?? 0;
    this.autoAdvanceRemaining = seconds > 0 ? Math.round(seconds * 1000) : 0;
    this.armAutoAdvance();
  }

  /** 在未被暂停且仍有剩余时间时按毫秒数启动计时器 */
  private armAutoAdvance(): void {
    if (this.autoAdvanceTimer !== null || this.autoAdvanceRemaining <= 0 || this.autoAdvanceBlocked()) return;
    this.autoAdvanceArmedAt = Date.now();
    this.autoAdvanceTimer = window.setTimeout(() => {
      this.autoAdvanceTimer = null;
      this.autoAdvanceArmedAt = 0;
      if (this.autoAdvanceBlocked()) {
        // 状态恰好在计时器触发时被暂停：保留短缓冲，解除暂停后由 syncAutoAdvance 继续
        this.autoAdvanceRemaining = Math.max(1000, this.autoAdvanceRemaining);
        return;
      }
      this.autoAdvanceRemaining = 0;
      this.step(1);
    }, this.autoAdvanceRemaining);
  }

  /** 暂停自动翻页计时并累计已消耗时间，保留剩余时间供恢复 */
  private pauseAutoAdvanceClock(): void {
    if (this.autoAdvanceTimer !== null) {
      window.clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
      if (this.autoAdvanceArmedAt > 0) {
        this.autoAdvanceRemaining = Math.max(0, this.autoAdvanceRemaining - (Date.now() - this.autoAdvanceArmedAt));
        this.autoAdvanceArmedAt = 0;
      }
    }
  }

  /** 按当前暂停原因同步自动翻页：需要暂停时停表，解除后按剩余时间继续倒计时 */
  private syncAutoAdvance(): void {
    if (this.autoAdvanceBlocked()) this.pauseAutoAdvanceClock();
    else this.armAutoAdvance();
  }

  /** 清除自动翻页计时并重置剩余时间 */
  private clearAutoAdvance(): void {
    if (this.autoAdvanceTimer !== null) {
      window.clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
    this.autoAdvanceArmedAt = 0;
    this.autoAdvanceRemaining = 0;
  }

  private deactivateCurrent(skipLeave = false): void {
    if (!this.current) return;
    if (!skipLeave) this.runPageInteractions('pageLeave');
    this.clearAutoAdvance();
    this.stopAllAudio();
    this.hideHotspotTip();
    this.closeDirectory();
    // 离开页面：清理瞬时反馈与引导气泡、隐藏 HUD 本页内容并通知游戏会话（未启用游戏化时为空操作）
    this.guide?.clear();
    this.feedback?.clear('transient');
    if (this.game && this.gameSettings) {
      const old = this.current;
      const oldPage = this.project.pages[old.index];
      this.clearAutoResultsTimer();
      this.hud?.setPage(-1, undefined);
      if (oldPage) this.game.onPageLeave(old.index, oldPage);
    }
  }

  /** 跳转到指定页面；可指定过渡效果或强制重建当前页以重置状态 */
  gotoPage(index: number, options: { transition?: PageTransition | null; fresh?: boolean } = {}): void {
    if (this.destroyed) return;
    const pages = this.project.pages;
    if (index < 0 || index >= pages.length) return;
    if (this.pending) this.interruptTransition();
    this.wakeTicker();

    this.hideInputLayer();
    // 离开旧页面前先让旧页已有动作链失效，避免等待结束后继续操作已切换的页面
    this.pageGeneration += 1;

    const fresh = !!options.fresh;
    const old = this.current;
    const targetPage = pages[index];
    const config = options.transition === undefined ? targetPage.transition : options.transition;
    // 是否进入转场由 TransitionDirector.begin 判定：none / 时长不足 / 动效档位 off 时返回 false 并直接切页
    const canTransition = !!old && !fresh && !!config && !!this.transitions;

    this.deactivateCurrent(fresh);
    // pageLeave 交互中的同步动作可立即执行，但其中挂起的等待不应延续到新页面
    this.pageGeneration += 1;
    this.narrationAssetId = null;
    this.updateNarrationUi();
    this.pageIndex = index;

    const next = this.buildActive(index);

    if (canTransition && old && config && this.transitions) {
      const started = this.transitions.begin({
        old,
        next,
        config,
        page: targetPage,
        pageIndex: index,
        motionLevel: this.motionLevel(),
        reducedMotion: this.reducedMotion,
      });
      if (started) {
        this.transitionLocked = true;
        this.world!.interactiveChildren = false;
        this.pending = { old, next, config };
        next.animator.start();
        next.animator.notifyEnter();
        if (this.game) {
          this.game.dispatch({ type: 'transitionStart', from: old.index, to: index, transitionType: config.type });
        }
        return;
      }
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

  /** 转场被新的翻页打断：立即结束且不激活，释放旧页与遮罩后由调用方继续切页 */
  private interruptTransition(): void {
    const pending = this.pending;
    if (!pending) return;
    this.pending = null;
    this.transitionLocked = false;
    this.pageGeneration += 1;
    this.transitions?.interrupt();
    if (this.world) this.world.interactiveChildren = true;
    this.current = pending.next;
  }

  /** 转场完成或被跳过：调度器已释放旧页，此处复位门控并激活新页 */
  private completeTransitionTo(next: ActivePage): void {
    const pending = this.pending;
    this.pending = null;
    this.transitionLocked = false;
    if (this.world) this.world.interactiveChildren = true;
    if (pending) {
      this.pageGeneration += 1;
      // 记录本次转场时长（自然完成取生效时长预算，跳过取已播放的动画时长），不受单帧渲染卡顿影响
      const info = this.transitions?.lastCompletion();
      if (info) this.perf?.recordTransition(info.skipped ? info.elapsedMs : info.plannedMs);
    }
    this.current = next;
    if (!pending) return;
    // 转场完成事件先于页面进入事件派发，供页面钩子与转场音效使用
    if (this.game) this.game.dispatch({ type: 'transitionEnd', to: next.index });
    this.finishActivation(next);
  }

  /** 上一页 / 下一页，尊重循环播放设置 */
  private step(direction: 1 | -1): void {
    if (this.destroyed) return;
    if (this.pending) this.interruptTransition();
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
    // 游戏化：重开会话清空全部状态、关闭结算、清理反馈并复位 HUD 与庆祝标记
    if (this.game && this.gameSettings) {
      this.clearAutoResultsTimer();
      this.results?.close();
      this.game.reset('all');
      this.hud?.reset();
      this.feedback?.clear('all');
      this.guide?.resetSession();
      this.audioEngine?.stopMusic();
      this.autoResultsOpened = false;
      this.celebrateUsed = false;
    }
    this.gotoPage(0, { fresh: true, transition: NO_TRANSITION });
  }

  /** 重播当前页：重建场景、重置节点状态与内置组件 */
  resetPage(): void {
    if (this.destroyed) return;
    this.pageGeneration += 1;
    this.hideInputLayer();
    // 游戏化：重播当前页只清该页题目记录，不清 XP 与总分
    if (this.game && this.gameSettings) {
      const page = this.current ? this.project.pages[this.current.index] : undefined;
      this.feedback?.clear('all');
      if (page) {
        this.game.reset({ pageId: page.id });
        this.hud?.update(this.game.snapshot(), 'reset');
      }
    }
    this.gotoPage(this.pageIndex, { fresh: true, transition: NO_TRANSITION });
  }

  // ---------------- 游戏化运行时（§6.4） ----------------

  /** 初始化游戏化运行时：仅在项目设置带 game 时调用一次；旧项目不创建任何游戏化对象 */
  private setupGameRuntime(app: Application): void {
    const settings = this.gameSettings;
    const world = this.world;
    const fxLayer = this.fxLayer;
    if (!settings || !world || !fxLayer) return;

    const perf = new PerformanceGovernor({
      app,
      settings: settings.perf,
      debug: this.debugPerf,
      onTierChange: () => this.handlePerfTierChange(),
      onWake: () => this.wakeTicker(),
      host: this.ui.root,
    });
    this.perf = perf;
    perf.setProjectionMode(settings.classroom.projectionMode);

    const audio = new AudioEngine({
      settings: this.effectiveSoundSettings(settings.sound),
      projectId: this.project.id,
      reducedMotion: () => this.reducedMotion,
      projectionMode: () => this.gameSettings?.classroom.projectionMode === true,
      theme: () => sfxThemeForPreset(this.gameSettings?.theme.preset ?? 'classroom'),
    });
    this.audioEngine = audio;
    this.muted = audio.isMuted();
    this.syncMuteButtonUi();

    const juice = new JuiceFx({
      app,
      world,
      fx: fxLayer,
      getStageTransform: () => ({ ...this.stageTransform }),
      canvas: this.project.canvas,
      textures: this.textures,
      governor: perf,
      isCalm: () => this.motionLevel() !== 'full',
    });
    this.juiceFx = juice;

    const game = new GameSession(this.project, settings);
    this.game = game;

    const hud = new ProgressHUD({
      host: this.ui.root,
      settings: this.effectiveHudSettings(settings.hud),
      game: settings,
      theme: settings.theme,
      onOpenResults: () => this.openResults('manual'),
      onToggleMute: () => this.toggleMute(),
      isMuted: () => this.audioEngine?.isMuted() ?? false,
      gameEnabled: true,
      getVolume: () => this.audioEngine?.getVolume() ?? 1,
      onVolumeChange: (volume: number) => this.setGameVolume(volume),
    });
    this.hud = hud;

    const feedback = new FeedbackDirector({
      juice,
      audio,
      hud,
      announce: (text) => this.announceSr(text),
      announceStatus: (text) => this.announceHud(text),
      settings: { feedback: settings.feedback, sound: this.effectiveSoundSettings(settings.sound), classroom: settings.classroom },
      isReducedMotion: () => this.reducedMotion,
      motionLevel: () => this.motionLevel(),
      onWake: () => this.wakeTicker(),
      viewResolver: (nodeId) => this.current?.scene.views.get(nodeId) ?? null,
      toDesignCoords: (clientX, clientY) => this.toDesignCoords(clientX, clientY),
      designCenterOf: (view) => {
        try {
          const global = view.root.toGlobal(new Point(view.node.width / 2, view.node.height / 2));
          const local = world.toLocal(global);
          return { x: local.x, y: local.y };
        } catch {
          return null;
        }
      },
      canvas: this.project.canvas,
    });
    this.feedback = feedback;

    const results = new ResultsOverlay({
      host: this.ui.root,
      callbacks: {
        onRestart: () => this.restart(),
        onNextPage: () => this.nextAfterResults(),
        onClose: () => {
          this.wakeTicker();
          this.syncAutoAdvance();
          this.updateAccessiblePageSummary();
        },
        announce: (text) => this.announceHud(text),
      },
      audio,
      mood: () => this.motionLevel(),
      celebrateOnce: () => this.consumeCelebrate(),
      xpSettings: settings.xp,
      describeWrong: (nodeId) => this.describeWrongNode(nodeId),
      describeBadge: (badgeId) => {
        const badge = this.gameSettings?.badges.items.find((item) => item.id === badgeId);
        return badge ? { name: badge.name, description: badge.description } : null;
      },
    });
    this.results = results;

    // 引导角色：DOM 气泡调度，按页面引导配置与全局引导设置呈现（全局未启用时保持空闲）
    const guide = new GuideDirector({
      host: this.ui.root,
      assets: this.project.assets,
      announce: (text) => this.announceHud(text),
      playCue: (cue) => audio.play(cue),
      isCalm: () => this.motionLevel() !== 'full',
      isOff: () => this.motionLevel() === 'off',
      onWake: () => this.wakeTicker(),
    });
    this.guide = guide;

    // 固定订阅顺序：HUD → 反馈 → 外部（页面钩子、变量刷新与调试）
    this.unsubscribeGame.push(game.subscribe((event, snap) => this.handleHudEvent(event, snap)));
    this.unsubscribeGame.push(game.subscribe((event, snap) => this.handleFeedbackEvent(event, snap)));
    this.unsubscribeGame.push(game.subscribe((event, snap) => this.handleExternalGameEvent(event, snap)));

    // 性能快照的实时统计来源
    perf.setLiveProvider(() => {
      const stats = this.feedback?.stats();
      return {
        activeParticles: stats?.particles ?? 0,
        activeFloatTexts: stats?.floatTexts ?? 0,
        activeVoices: this.audioEngine?.activeVoices() ?? 0,
        lastFeedback: stats ? { visualMs: stats.lastVisualMs, soundMs: stats.lastSoundMs } : null,
      };
    });

    // 始终挂载 window.__plcPerf 与 window.__plcGame（e2e 与验收脚本读取，不影响常规 UI）
    this.perfApi = {
      snapshot: () => perf.snapshot(),
      forceTier: (tier: PerfTier) => perf.forceTier(tier),
      reset: () => perf.reset(),
    };
    this.gameApi = {
      snapshot: () => game.snapshot(),
      summary: () => game.summary(),
      submitOutcome: (input: OutcomeReport) => game.submitOutcome(input),
      hintUsed: (nodeId: string) => game.hintUsed(nodeId),
      openResults: (reason?: 'manual' | 'end' | 'page') => this.openResults(reason ?? 'manual'),
      closeResults: () => this.results?.close(),
      reset: () => this.restart(),
      forceTier: (tier: PerfTier) => perf.forceTier(tier),
      guideState: () => guide.snapshot(),
      guideNext: () => guide.next(),
      guideDismiss: () => guide.dismiss(),
    };
    try {
      const scope = window as unknown as Record<string, unknown>;
      scope.__plcPerf = this.perfApi;
      scope.__plcGame = this.gameApi;
    } catch {
      // 忽略只读 window 场景
    }

    this.bindAudioUnlock();
    this.updateMotionAttribute();
    this.updateProjectionAttribute();
    this.syncJuiceMotionLevel();
  }

  /** 解析当前实际动效档位：地址栏覆盖 > 设置 > 系统减少动效偏好 */
  private motionLevel(): MotionLevel {
    const motion = this.gameSettings?.motion ?? { level: 'auto' as const, respectSystem: true };
    return resolveMotionLevel(motion, this.reducedMotion, this.motionOverride);
  }

  /** 合并地址栏 ?sfx=off：临时关闭音效通道但不改写项目设置 */
  private effectiveSoundSettings(sound: SoundSettings): SoundSettings {
    return this.sfxOff ? { ...sound, enabled: false } : sound;
  }

  /** 合并地址栏 ?hud=off：临时隐藏 HUD 但不改写项目设置 */
  private effectiveHudSettings(hud: HudSettings): HudSettings {
    return this.hudOff ? { ...hud, enabled: false } : hud;
  }

  /** 调整游戏音效音量（HUD 音量滑块调用），由音频引擎持久化偏好 */
  private setGameVolume(volume: number): void {
    this.audioEngine?.setVolume(volume);
  }

  /** 游戏音效当前是否可用（启用游戏化、项目开启声音且未被 ?sfx=off 临时关闭） */
  private gameSoundOn(): boolean {
    return this.gameEnabled() && this.gameSettings?.sound.enabled === true && !this.sfxOff && !!this.audioEngine;
  }

  /** 写入投影模式标记，供 CSS 放大 HUD / 结算字号（正文 ×1.15） */
  private updateProjectionAttribute(): void {
    if (!this.game || !this.ui?.root) return;
    if (this.gameSettings?.classroom.projectionMode) this.ui.root.setAttribute('data-projection', 'true');
    else this.ui.root.removeAttribute('data-projection');
  }

  /** 把动效档位写入根元素 data-motion，供 CSS 在 calm / off 下关闭过渡与动画 */
  private updateMotionAttribute(): void {
    if (!this.game || !this.ui?.root) return;
    this.ui.root.setAttribute('data-motion', this.motionLevel());
  }

  /** 同步动效档位与设置到反馈层、特效层 */
  private syncJuiceMotionLevel(): void {
    const level = this.motionLevel();
    const settings = this.gameSettings;
    if (!settings) return;
    this.feedback?.setSettings(
      { feedback: settings.feedback, sound: this.effectiveSoundSettings(settings.sound), classroom: settings.classroom },
      level,
    );
    this.juiceFx?.setDisabled(level === 'off');
    this.guide?.setCalm(level !== 'full');
  }

  /** 绑定首次手势解锁音频：pointerdown / keydown / touchend 任一成功即解绑，失败保留重试 */
  private bindAudioUnlock(): void {
    const audio = this.audioEngine;
    if (!audio || this.sfxOff || !this.gameSettings?.sound.enabled || !this.gameSettings.sound.unlockOnFirstGesture) return;
    const handler = (): void => {
      void audio.unlock().then((ok) => {
        if (ok) this.audioUnlockCleanup?.();
      });
    };
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchend'];
    for (const name of events) window.addEventListener(name, handler, { capture: true, passive: true });
    this.audioUnlockCleanup = () => {
      for (const name of events) window.removeEventListener(name, handler, true);
      this.audioUnlockCleanup = null;
    };
  }

  /** 视图上报判题结果：转交 GameSession，并唤醒渲染循环 */
  private handleOutcomeReport(report: OutcomeReport): void {
    if (!this.game) return;
    const pageId = report.pageId ?? this.currentPageId();
    const nodeType = report.nodeType ?? this.nodeTypeOf(report.nodeId);
    this.game.submitOutcome({ ...report, pageId, nodeType });
    this.wakeTicker();
  }

  /** 视图上报提示已揭示：累计提示次数并派发 questionHint，唤醒渲染循环 */
  private handleHintUsed(nodeId: string): void {
    if (!this.game) return;
    this.game.hintUsed(nodeId);
    this.wakeTicker();
  }

  /** 视图派发交互事件（buttonPress / reveal / timerTick / timerEnd）到游戏会话事件队列 */
  private handleViewGameEvent(event: GameEvent): void {
    if (!this.game) return;
    this.game.dispatch(event);
    this.wakeTicker();
  }

  /** 当前页 ID（无当前页时为空串） */
  private currentPageId(): string {
    const index = this.current?.index ?? this.pageIndex;
    return this.project.pages[index]?.id ?? '';
  }

  /** 在整棵项目节点树中按 ID 查找节点（分组展开） */
  private findSceneNode(nodeId: string): SceneNode | null {
    const search = (nodes: SceneNode[]): SceneNode | null => {
      for (const node of nodes) {
        if (node.id === nodeId) return node;
        if (node.type === 'group') {
          const found = search(node.children);
          if (found) return found;
        }
      }
      return null;
    };
    for (const page of this.project.pages) {
      const found = search(page.nodes ?? []);
      if (found) return found;
    }
    return null;
  }

  /** 由节点类型推断判题节点类型（非判题节点返回 undefined） */
  private nodeTypeOf(nodeId: string): QuestionNodeType | undefined {
    const node = this.findSceneNode(nodeId);
    if (node && (node.type === 'quizChoice' || node.type === 'fillBlank' || node.type === 'sortable' || node.type === 'matching')) {
      return node.type;
    }
    return undefined;
  }

  /** 错题回顾：由节点配置生成题目标题与正确答案 */
  private describeWrongNode(nodeId: string): { title: string; answer: string } | null {
    const node = this.findSceneNode(nodeId);
    if (!node) return null;
    const info = describeQuestion(node);
    return { title: info.title, answer: info.answer };
  }

  /** HUD 订阅：按事件刷新数值、进度、连击与 Toast */
  private handleHudEvent(event: GameEvent, snapshot: GameSnapshot): void {
    const hud = this.hud;
    if (!hud) return;
    switch (event.type) {
      case 'questionCorrect':
      case 'questionWrong':
      case 'questionReveal':
        hud.update(snapshot, 'answer');
        break;
      case 'comboMilestone':
        hud.update(snapshot, 'combo');
        hud.toast('combo', `${event.combo} 连击 ×${event.multiplier}`);
        break;
      case 'levelUp':
        hud.update(snapshot, 'levelUp');
        hud.toast('levelUp', `升级到 Lv.${event.to}`);
        break;
      case 'badgeEarned':
        hud.update(snapshot, 'answer');
        hud.toast('badge', `获得徽章：${event.name}`);
        break;
      case 'pathNodeComplete':
        hud.update(snapshot, 'page');
        hud.toast('path', `完成节点 ${event.index + 1} / ${event.total}`);
        break;
      case 'pageEnter':
        hud.update(snapshot, 'page');
        break;
      default:
        break;
    }
  }

  /** 反馈订阅：把事件与触发节点交给 FeedbackDirector */
  private handleFeedbackEvent(event: GameEvent, snapshot: GameSnapshot): void {
    void snapshot;
    const feedback = this.feedback;
    if (!feedback) return;
    const ctx: FeedbackContext = {};
    if ('nodeId' in event && typeof event.nodeId === 'string') ctx.nodeId = event.nodeId;
    switch (event.type) {
      case 'pageEnter':
        ctx.source = 'page';
        break;
      case 'questionCorrect':
      case 'questionWrong':
      case 'questionHint':
      case 'questionReveal':
      case 'buttonPress':
        ctx.source = 'node';
        break;
      default:
        ctx.source = 'system';
        break;
    }
    feedback.dispatch(event, ctx);
  }

  /** 外部订阅：执行页面级 gameHooks、刷新 {{game.*}} 变量视图、播放转场音效 */
  private handleExternalGameEvent(event: GameEvent, snapshot: GameSnapshot): void {
    void snapshot;
    if (event.type === 'transitionEnd') this.audioEngine?.play('transition');
    // 答题后触发的引导步骤：把对错结果通知引导调度器
    if (event.type === 'questionCorrect') this.guide?.notify('answer', { correct: true, nodeId: event.nodeId });
    else if (event.type === 'questionWrong') this.guide?.notify('answer', { correct: false, nodeId: event.nodeId });
    const hookEvent = HOOK_EVENT_BY_GAME_EVENT[event.type];
    if (hookEvent) {
      const page = this.current ? this.project.pages[this.current.index] : null;
      const hooks = page?.gameHooks ?? [];
      for (const hook of hooks) {
        if (!hook.enabled || hook.event !== hookEvent) continue;
        if (!this.evaluateCondition(hook.condition)) continue;
        this.runActions(hook.actions);
      }
    }
    if (
      event.type !== 'pageEnter' &&
      event.type !== 'pageLeave' &&
      event.type !== 'transitionStart' &&
      event.type !== 'transitionEnd'
    ) {
      this.refreshVariableViews();
    }
    this.wakeTicker();
  }

  /** 性能档位变化：应用分辨率系数、帧率上限并刷新反馈层上限 */
  private handlePerfTierChange(): void {
    this.applyRendererResolution();
    const maxFps = this.perf?.getMaxFps() ?? 0;
    if (this.app) {
      try {
        (this.app.ticker as unknown as { maxFPS: number }).maxFPS = maxFps;
      } catch {
        // 忽略帧率上限设置异常
      }
    }
    this.feedback?.refreshPolicy();
    this.wakeTicker();
    if (this.app && !this.contextLost && !this.pending) this.app.render();
  }

  /** 按性能档位分辨率系数重设渲染器尺寸（不改变 CSS 显示尺寸与舞台变换） */
  private applyRendererResolution(): void {
    const app = this.app;
    if (!app || this.destroyed) return;
    const width = Math.max(1, Math.round(this.ui.stageHost.clientWidth || this.ui.root.clientWidth || 1280));
    const height = Math.max(1, Math.round(this.ui.stageHost.clientHeight || this.ui.root.clientHeight || 720));
    const scaleFactor = this.perf?.getResolutionScale() ?? 1;
    const resolution = Math.max(0.3, Math.min(2, this.baseResolution * scaleFactor));
    try {
      (app.renderer as unknown as { resize: (w: number, h: number, res?: number) => void }).resize(width, height, resolution);
    } catch {
      try {
        app.renderer.resize(width, height);
      } catch {
        // 忽略尺寸设置异常
      }
    }
  }

  /** 屏幕坐标换算为舞台设计坐标 */
  private toDesignCoords(clientX: number, clientY: number): { x: number; y: number } {
    try {
      const rect = this.ui.stageHost.getBoundingClientRect();
      const { scale, offsetX, offsetY } = this.stageTransform;
      return {
        x: (clientX - rect.left - offsetX) / Math.max(0.01, scale),
        y: (clientY - rect.top - offsetY) / Math.max(0.01, scale),
      };
    } catch {
      return { x: clientX, y: clientY };
    }
  }

  /** 写入读屏实时状态区（.plc-sr-status） */
  private announceSr(text: string): void {
    const el = this.ui?.srStatus;
    if (el) el.textContent = text;
  }

  /**
   * 写入 HUD 里程碑读屏状态区（.plc-sr-hud）：全入口统一节流 ≥400ms，
   * 间隔内的新文本只保留最新一条（latest-wins），到点后补写，避免读屏被连续播报刷屏。
   */
  private announceHud(text: string): void {
    if (!text) return;
    const message = text.length > 80 ? `${text.slice(0, 79)}…` : text;
    const now = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    const gap = 400;
    if (now - this.srHudLastAt >= gap && this.srHudPending === null) {
      this.writeSrHud(message);
      this.srHudLastAt = now;
      return;
    }
    this.srHudPending = message;
    if (this.srHudTimer === null && typeof window !== 'undefined') {
      // 在 400ms 基础上预留 120ms 调度余量，保证即使主线程繁忙导致定时器与观察回调延迟，两次写入间隔仍 ≥400ms
      const wait = Math.max(0, gap + 120 - Math.max(0, now - this.srHudLastAt));
      this.srHudTimer = window.setTimeout(() => {
        this.srHudTimer = null;
        const pending = this.srHudPending;
        this.srHudPending = null;
        if (!pending || this.destroyed) return;
        this.writeSrHud(pending);
        const at = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
        this.srHudLastAt = at;
      }, wait);
    }
  }

  /** 把文本写入 .plc-sr-hud（优先经 HUD 实例，未创建 HUD 时直接写 DOM） */
  private writeSrHud(text: string): void {
    if (this.hud) {
      this.hud.announce(text);
      return;
    }
    const el = this.ui?.root?.querySelector('.plc-sr-hud');
    if (el) el.textContent = text;
  }

  /** 清除 .plc-sr-hud 的延迟写入定时器与待写文本 */
  private clearSrHudTimer(): void {
    if (this.srHudTimer !== null) {
      window.clearTimeout(this.srHudTimer);
      this.srHudTimer = null;
    }
    this.srHudPending = null;
  }

  /** 清除自动打开结算的定时器 */
  private clearAutoResultsTimer(): void {
    if (this.autoResultsTimer !== null) {
      window.clearTimeout(this.autoResultsTimer);
      this.autoResultsTimer = null;
    }
  }

  /** 进入页面后按 results.trigger 安排自动打开结算（末页 delayMs 后 / 指定页） */
  private scheduleResultsOnEnter(pageIndex: number, page: Page | undefined): void {
    this.clearAutoResultsTimer();
    const settings = this.gameSettings;
    const results = this.results;
    const game = this.game;
    if (!settings || !results || !game || !settings.results.enabled || !page) return;
    const resultSettings = settings.results;
    const trigger = resultSettings.trigger;
    if (trigger === 'end') {
      if (pageIndex !== this.project.pages.length - 1) return;
    } else if (trigger === 'page') {
      const targetIndex = resultSettings.pageId ? this.project.pages.findIndex((item) => item.id === resultSettings.pageId) : -1;
      if (targetIndex < 0 || targetIndex !== pageIndex) return;
    } else {
      return;
    }
    this.autoResultsTimer = window.setTimeout(() => {
      this.autoResultsTimer = null;
      if (this.destroyed || !this.results || this.results.isOpen()) return;
      if (resultSettings.autoOpenOnce && this.autoResultsOpened) return;
      if (this.game && this.game.snapshot().requiredCompleted < 1) return;
      this.openResults(trigger);
    }, Math.max(0, resultSettings.delayMs));
  }

  /** 打开结算覆盖层（自动触发 / 手动 R 键 / HUD 按钮 / 页面钩子） */
  private openResults(reason: 'auto' | 'manual' | 'page' | 'end'): void {
    const settings = this.gameSettings;
    const results = this.results;
    const game = this.game;
    if (!settings || !results || !game || !settings.results.enabled) return;
    if (results.isOpen()) return;
    this.clearAutoAdvance();
    this.clearAutoResultsTimer();
    this.guide?.dismiss();
    this.autoResultsOpened = true;
    const summary = game.summary();
    results.open(summary, settings.results, { reason });
    game.dispatch({ type: 'sessionEnd', summary });
    game.dispatch({ type: 'resultsOpen', summary });
    this.wakeTicker();
  }

  /** 结算主按钮选择「下一页」时跳到下一页 */
  private nextAfterResults(): void {
    if (this.destroyed) return;
    const index = this.current?.index ?? this.pageIndex;
    if (index < this.project.pages.length - 1) this.gotoPage(index + 1);
  }

  /** 全屏庆祝每课最多一次：首次调用返回 true 并标记已用 */
  private consumeCelebrate(): boolean {
    if (this.celebrateUsed) return false;
    this.celebrateUsed = true;
    return true;
  }

  /** 同步静音按钮的图标、按下状态与提示（供控制条与 HUD 共用） */
  private syncMuteButtonUi(): void {
    if (this.ui?.muteBtn) {
      this.ui.muteBtn.innerHTML = playerIcon(this.muted ? 'mute' : 'volume', 17);
      this.ui.muteBtn.classList.toggle('plc-btn-active', this.muted);
      this.ui.muteBtn.setAttribute('aria-pressed', this.muted ? 'true' : 'false');
    }
    this.hud?.refreshMute();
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
    this.visibilityOverrides.set(nodeId, show);
    this.current.animator.showNode(nodeId, effect, show);
    // 同步通知 DOM 叠加视图（如填空题输入层）显隐
    view.setVisible?.(show);
    if (show) {
      if (view.node.type === 'effect') view.restart?.();
    } else {
      view.onLeave?.();
    }
    this.updateAccessiblePageSummary();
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
    // 动作链可能由等待后的定时回调或页面自动交互触发，进入时确保渲染循环运行
    this.wakeTicker();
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
          // game.* 为只读状态变量，写入动作直接跳过
          if (action.name.startsWith('game.')) break;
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
          void this.playEffectAudio(action.assetId, action.loop);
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
    // 提示气泡层保持在舞台顶层（与世界容器同级、同缩放），不再移入世界容器以免叠加二次缩放
    this.tipLayer.addChild(container);
    this.activeTipNodeId = node.id;
    this.tipContainer = container;
    this.tipAnim = { elapsed: 0 };
    this.wakeTicker();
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

  /** 判断当前是否没有需要逐帧渲染的变化（无转场、动画、热点脉冲、粒子或计时器等） */
  private isRenderIdle(): boolean {
    if (!this.app || this.destroyed) return true;
    if (this.pending || this.transitionLocked || this.tipAnim) return false;
    // 游戏化：反馈队列/粒子/飘字/弹性/屏震、HUD 数字滚动或 Toast、结算覆盖层打开时都需要持续逐帧推进
    if (this.feedback?.isBusy()) return false;
    if (this.hud?.isBusy()) return false;
    if (this.results?.isOpen()) return false;
    if (this.guide?.isBusy()) return false;
    const active = this.current;
    if (!active) return true;
    if (active.animator.isBusy) return false;
    for (const view of active.scene.views.values()) {
      try {
        if (view.isBusy?.()) return false;
      } catch {
        return false;
      }
    }
    return true;
  }

  /** 暂停逐帧渲染循环：停止后立即补绘一帧，保证当前静止画面完整呈现 */
  private pauseTickerForIdle(): void {
    if (this.tickerPaused || !this.app || this.destroyed) return;
    this.tickerPaused = true;
    try {
      this.app.ticker.stop();
      this.app.render();
    } catch {
      this.tickerPaused = false;
    }
  }

  /** 唤醒渲染循环：交互、动画、转场或内容更新导致画面变化时调用 */
  private wakeTicker(): void {
    this.idleFrames = 0;
    if (!this.tickerPaused || !this.app || this.destroyed || this.contextLost) return;
    this.tickerPaused = false;
    try {
      this.app.ticker.start();
    } catch {
      this.tickerPaused = true;
    }
  }

  /** 任意指针或键盘输入都唤醒渲染循环，覆盖组件内部未显式请求重绘的交互 */
  private wakeOnUserInput = (): void => {
    if (this.tickerPaused) this.wakeTicker();
  };

  private handleTick = (): void => {
    if (this.destroyed || this.contextLost || !this.app) return;
    const rawDelta = Math.min(100, Math.max(0, this.app.ticker.deltaMS || 16.67));
    // 性能档位切换时可进一步压缩帧间隔上限（降至 30fps 等），并更新性能快照
    const dt = this.perf ? this.perf.sample(rawDelta, rawDelta) : rawDelta;
    if (this.pending) {
      // 转场中：新页入场动画与转场调度共用帧循环推进，转场结束由调度器回调激活新页
      this.pending.next.animator.advance(dt);
      this.transitions?.advance(dt);
    } else if (this.current) {
      this.current.animator.advance(dt);
    }
    // 游戏化反馈、HUD 数字滚动与结算动画共用帧循环推进
    this.feedback?.advance(dt);
    this.hud?.advance(dt);
    this.results?.advance(dt);
    this.updateTipAnim(dt);
    // 画面连续静止两帧后暂停循环，避免静止页面持续 60fps 渲染
    if (this.isRenderIdle()) {
      this.idleFrames += 1;
      if (this.idleFrames >= 2) this.pauseTickerForIdle();
    } else {
      this.idleFrames = 0;
    }
  };

  private handleResize = (): void => {
    if (!this.app || this.destroyed) return;
    const width = Math.max(1, Math.round(this.ui.stageHost.clientWidth || this.ui.root.clientWidth || 1280));
    const height = Math.max(1, Math.round(this.ui.stageHost.clientHeight || this.ui.root.clientHeight || 720));
    // 统一走按基础像素比与性能档位系数计算分辨率的尺寸设置
    this.applyRendererResolution();
    if (this.world) {
      const { width: canvasW, height: canvasH } = this.project.canvas;
      const scale = Math.min(width / canvasW, height / canvasH);
      const offsetX = (width - canvasW * scale) / 2;
      const offsetY = (height - canvasH * scale) / 2;
      this.world.scale.set(scale, scale);
      this.world.position.set(offsetX, offsetY);
      // 特效层与舞台世界保持同一缩放与偏移；震屏只移动 world，不移动特效层
      if (this.fxLayer) {
        this.fxLayer.scale.set(scale, scale);
        this.fxLayer.position.set(offsetX, offsetY);
      }
      if (this.tipLayer) {
        this.tipLayer.scale.set(scale, scale);
        this.tipLayer.position.set(offsetX, offsetY);
      }
      this.stageTransform = { scale, offsetX, offsetY };
      // HUD 可按舞台缩放做有限幅度的视觉缩放
      this.hud?.setScale(scale);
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
    if (isTextInputTarget(event.target)) return;

    // 空白屏状态：任意键（忽略单独修饰键）或 Esc 返回演示
    if (this.blankMode) {
      if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Meta') return;
      event.preventDefault();
      this.hideBlankScreen();
      return;
    }

    // 焦点位于按钮 / 链接上时，空格与回车交还原生激活行为；其余快捷键仍正常生效
    if (isNativeActivationTarget(event.target) && (event.key === ' ' || event.key === 'Enter')) return;

    // 结算覆盖层打开时接管键盘：Esc / 空格 / 回车用于跳过当前幕或确认末幕按钮，其余按键不触发翻页
    if (this.results?.isOpen()) {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        this.results.handleKey(event.key);
      }
      return;
    }

    // 引导气泡打开时接管键盘：回车 / 空格推进（逐字中先补全整句），可跳过时 Esc / S 关闭本页引导
    if (this.guide?.isOpen()) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.guide.next();
        return;
      }
      if ((event.key === 'Escape' || event.key === 's' || event.key === 'S') && this.guide.canSkip()) {
        event.preventDefault();
        this.guide.dismiss();
        return;
      }
    }

    // 转场进行中（≥300ms，calm 立即且任意键可跳）：Esc / 空格 / 回车 / S 跳过并立即落终态、恢复输入
    // 标注工具打开时 Esc 优先关闭工具条，不在此处吞掉
    if (this.pending && this.transitions?.canSkip()) {
      const isModifierOnly = event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Meta';
      const annotOpen = !!this.annotations?.isOpen;
      const isSkipKey = (event.key === 'Escape' && !annotOpen) || event.key === ' ' || event.key === 'Enter' || event.key === 's' || event.key === 'S';
      if (!isModifierOnly && (isSkipKey || this.transitions.isCalmActive())) {
        event.preventDefault();
        this.transitions.skip();
        return;
      }
    }

    const hasPrimaryModifier = event.ctrlKey || event.metaKey;
    // 标注工具打开且存在笔迹时，Ctrl/Cmd+Z 撤销最后一笔
    if (hasPrimaryModifier && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'z') {
      if (this.annotations?.isOpen && this.annotations.canUndo) {
        event.preventDefault();
        this.annotations.undo();
      }
      return;
    }
    if (hasPrimaryModifier || event.altKey) return;

    if (event.key === 'Escape') {
      // 标注工具条处于最上层：打开时 Esc 优先关闭工具条，其次关闭目标卡
      if (this.annotations?.isOpen) {
        this.annotations.close();
        event.preventDefault();
        return;
      }
      if (this.hud?.isShowingGoal()) {
        this.hud.dismissGoal();
        event.preventDefault();
        return;
      }
      // 依次关闭目录、备注，最后才退出预览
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

    // 页面级按键交互优先于默认翻页与快捷键
    const page = this.current ? this.project.pages[this.current.index] : null;
    if (page) {
      const matched = (page.interactions ?? []).filter((interaction) => {
        if (!interaction.enabled || interaction.event !== 'keyDown') return false;
        const expected = (interaction.key ?? '').trim();
        if (expected) {
          if (expected.length === 1 && event.key.length === 1) {
            if (expected.toLowerCase() !== event.key.toLowerCase()) return false;
          } else if (expected !== event.key) {
            return false;
          }
        }
        // 条件为假的按键交互不应拦截默认翻页与快捷键
        return this.evaluateCondition(interaction.condition);
      });
      if (matched.length > 0) {
        event.preventDefault();
        this.runPageInteractions('keyDown', event.key);
        return;
      }
    }

    // 判题视图键盘作答（数字键选择、回车提交）：按视图顺序交给 handleKey，消费后不再触发默认翻页
    const currentViews = this.current?.scene.views.values();
    if (currentViews) {
      for (const view of currentViews) {
        if (!view.handleKey) continue;
        let consumed = false;
        try {
          consumed = view.handleKey(event.key);
        } catch {
          consumed = false;
        }
        if (consumed) {
          event.preventDefault();
          this.wakeTicker();
          return;
        }
      }
    }

    // 游戏化：配置了非 R 的单字符重开结算快捷键时，优先在快捷键分派前匹配
    const reopenShortcut = this.gameEnabled() && this.gameSettings?.results.enabled ? this.gameSettings.results.reopenShortcut : '';
    if (reopenShortcut && reopenShortcut !== 'r' && event.key.length === 1 && event.key.toLowerCase() === reopenShortcut) {
      event.preventDefault();
      this.openResults('manual');
      return;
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
      case 'm':
      case 'M':
        // 游戏化音效：M 键切换静音（仅在启用游戏音效且未被 ?sfx=off 关闭时生效）
        if (this.gameSoundOn()) {
          event.preventDefault();
          this.toggleMute();
        }
        break;
      case 'r':
      case 'R':
        // 游戏化：R 键重新打开结算（仅在启用游戏化与结算面板时生效）
        if (this.gameEnabled() && this.gameSettings?.results.enabled) {
          event.preventDefault();
          this.openResults('manual');
        }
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
      case 'p':
      case 'P':
        event.preventDefault();
        this.openPresenter();
        break;
      case 'a':
      case 'A':
        event.preventDefault();
        this.toggleAnnotations();
        break;
      case 'l':
      case 'L':
        event.preventDefault();
        this.openLaser();
        break;
      case 'b':
      case 'B':
        event.preventDefault();
        this.toggleBlankScreen('black');
        break;
      case 'w':
      case 'W':
        event.preventDefault();
        this.toggleBlankScreen('white');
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
    // 关闭演讲者窗口并清理标注、减少动效监听、空白屏与预览缓存
    this.hidePresenterHint();
    this.presenter?.destroy();
    this.presenter = null;
    this.annotations?.destroy();
    this.annotations = null;
    this.unwatchReducedMotion?.();
    this.unwatchReducedMotion = null;
    this.hideBlankScreen();
    for (const task of this.previewQueue) this.previewPending.delete(task.key);
    this.previewQueue = [];
    this.previewPending.clear();
    this.previewFailed.clear();
    this.previewCache.clear();
    if (this.idleTimer !== null) {
      window.clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('pointerdown', this.wakeOnUserInput, true);
    window.removeEventListener('pointerup', this.wakeOnUserInput, true);
    window.removeEventListener('pointercancel', this.wakeOnUserInput, true);
    window.removeEventListener('pointermove', this.wakeOnUserInput, true);
    window.removeEventListener('keydown', this.wakeOnUserInput, true);
    window.removeEventListener('wheel', this.wakeOnUserInput, true);
    document.removeEventListener('fullscreenchange', this.handleFullscreenChange);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.tickerPaused = false;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    for (const el of [this.audioEl, this.effectAudioEl]) {
      if (!el) continue;
      try {
        el.pause();
        el.removeAttribute('src');
        el.load();
      } catch {
        // 忽略音频释放异常
      }
    }
    this.audioEl = null;
    this.effectAudioEl = null;
    // 转场调度器清理：移除章节卡与跳过按钮、释放遮罩，并释放转场中的旧页场景
    this.transitions?.dispose();
    this.transitions = null;
    if (this.pending) {
      const pending = this.pending;
      this.pending = null;
      this.transitionLocked = false;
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
    // 游戏化运行时清理：定时器、订阅、音频解锁监听、DOM 覆盖层、音效引擎与性能监视器
    this.clearAutoResultsTimer();
    this.clearSrHudTimer();
    for (const unsubscribe of this.unsubscribeGame) {
      try {
        unsubscribe();
      } catch {
        // 忽略取消订阅异常
      }
    }
    this.unsubscribeGame = [];
    this.audioUnlockCleanup?.();
    this.audioUnlockCleanup = null;
    this.guide?.dispose();
    this.guide = null;
    this.results?.dispose();
    this.results = null;
    this.hud?.dispose();
    this.hud = null;
    this.feedback?.dispose();
    this.feedback = null;
    this.juiceFx?.dispose();
    this.juiceFx = null;
    this.audioEngine?.dispose();
    this.audioEngine = null;
    this.perf?.dispose();
    this.perf = null;
    this.game?.dispose();
    this.game = null;
    try {
      const scope = window as unknown as Record<string, unknown>;
      if (this.perfApi && scope.__plcPerf === this.perfApi) delete scope.__plcPerf;
      if (this.gameApi && scope.__plcGame === this.gameApi) delete scope.__plcGame;
    } catch {
      // 忽略只读 window 场景
    }
    this.perfApi = null;
    this.gameApi = null;
    this.fxLayer = null;
    this.textures.dispose();
    const app = this.app;
    this.app = null;
    if (app) {
      try {
        app.canvas?.removeEventListener('webglcontextlost', this.handleContextLost);
        app.canvas?.removeEventListener('webglcontextrestored', this.handleContextRestored);
      } catch {
        // 忽略移除上下文监听异常
      }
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
      releaseSharedPixiPools();
    }
    try {
      this.ui?.root?.remove();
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
