/**
 * 演讲者视图：在主窗口之外打开独立演讲者窗口，展示项目名与页码进度、当前/下一页缩略预览与备注、
 * 演讲计时器以及翻页控制，并通过固定 channel 的 window.postMessage 与主播放器双向同步。
 */

import { formatClock } from '@/shared/format';

export const PRESENTER_CHANNEL = 'pixi-lowcode-presenter';
export const PRESENTER_WINDOW_NAME = 'pixi-lowcode-presenter';
export const PRESENTER_WINDOW_FEATURES = 'width=1120,height=780,menubar=no,toolbar=no,location=no,status=no';
/** 弹窗被浏览器拦截时在主播放器内展示的提示 */
export const PRESENTER_POPUP_BLOCKED_HINT = '浏览器拦截了弹出窗口，请允许本站弹出窗口后重试';

export type PresenterCommand =
  | 'next'
  | 'prev'
  | 'goto'
  | 'restart'
  | 'timerStart'
  | 'timerPause'
  | 'timerReset'
  | 'close';

/** 演讲计时器状态：running 时实时耗时为 elapsedMs + (Date.now() - baseStartedAt) */
export interface PresenterTimerState {
  running: boolean;
  elapsedMs: number;
  baseStartedAt: number;
}

/** 发送给演讲者窗口的完整状态快照 */
export interface PresenterState {
  projectName: string;
  index: number;
  total: number;
  currentName: string;
  nextName: string;
  hasNext: boolean;
  currentNotes: string;
  nextNotes: string;
  currentPreview: string;
  nextPreview: string;
  loopPages: boolean;
  timer: PresenterTimerState;
}

export interface PresenterCallbacks {
  /** 主动读取当前状态快照 */
  getState: () => PresenterState;
  /** 接收演讲者窗口发来的控制命令 */
  onCommand: (command: PresenterCommand, payload: { index?: number }) => void;
  /** 弹窗被拦截或初始化失败时的提示 */
  onError?: (message: string) => void;
}

interface PresenterInboundMessage {
  channel?: unknown;
  type?: unknown;
  token?: unknown;
  command?: unknown;
  index?: unknown;
}

/** 生成一次演讲会话的随机令牌，用于双向消息鉴权（不依赖跨窗口引用相等判断） */
function createPresenterToken(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${random}`;
}

const PRESENTER_COMMANDS: PresenterCommand[] = [
  'next',
  'prev',
  'goto',
  'restart',
  'timerStart',
  'timerPause',
  'timerReset',
  'close',
];

/** 判断消息中的命令名是否合法 */
export function isPresenterCommand(value: unknown): value is PresenterCommand {
  return typeof value === 'string' && PRESENTER_COMMANDS.includes(value as PresenterCommand);
}

const PRESENTER_STYLES = `
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; min-height: 100%; background: #0b1415; color: #eaf2ef; }
body {
  min-height: 100vh;
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.presenter-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 16px 20px 16px;
}
.presenter-head {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  padding-bottom: 12px;
  margin-bottom: 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}
.presenter-head-main { margin-right: 16px; margin-bottom: 6px; }
.presenter-project { margin-bottom: 4px; font-size: 16px; font-weight: 700; color: #f4b740; }
.presenter-progress { font-size: 13px; color: #9fb8b3; font-variant-numeric: tabular-nums; }
.presenter-timer-wrap { display: flex; align-items: center; flex-wrap: wrap; }
.presenter-timer-label { margin-right: 8px; font-size: 12px; color: #8fa8a3; }
.presenter-timer {
  min-width: 76px;
  margin-right: 12px;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: #f1f7f5;
  font-variant-numeric: tabular-nums;
}
.presenter-btn {
  height: 32px;
  margin-left: 6px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.07);
  color: #eaf2ef;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}
.presenter-btn:hover { background: rgba(255, 255, 255, 0.14); }
.presenter-btn:disabled { opacity: 0.35; cursor: default; }
.presenter-btn:focus-visible { outline: 2px solid #f4b740; outline-offset: 2px; }
.presenter-grid {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  align-items: stretch;
}
.presenter-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 14px 16px 16px;
  border-radius: 16px;
  background: #122223;
  border: 1px solid rgba(255, 255, 255, 0.1);
}
.presenter-panel + .presenter-panel { margin-left: 16px; }
.presenter-panel-head { display: flex; align-items: center; margin-bottom: 10px; }
.presenter-badge {
  flex: none;
  height: 22px;
  line-height: 22px;
  margin-right: 9px;
  padding: 0 9px;
  border-radius: 999px;
  background: rgba(244, 183, 64, 0.16);
  color: #f4b740;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.presenter-next .presenter-badge { background: rgba(55, 211, 198, 0.14); color: #37d3c6; }
.presenter-panel-title {
  flex: 1;
  min-width: 0;
  font-size: 16px;
  font-weight: 700;
  color: #f1f7f5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.presenter-preview {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  margin-bottom: 12px;
  border-radius: 10px;
  background: #0b1415;
  border: 1px solid rgba(255, 255, 255, 0.08);
  overflow: hidden;
}
.presenter-preview img {
  display: none;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #0b1415;
}
.presenter-preview.has-image img { display: block; }
.presenter-preview.has-image .presenter-preview-empty { display: none; }
.presenter-preview-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
  color: #7f9893;
  font-size: 13px;
  text-align: center;
}
.presenter-notes {
  flex: 1;
  min-height: 110px;
  max-height: 34vh;
  overflow: auto;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.presenter-notes-title {
  margin-bottom: 6px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #f4b740;
}
.presenter-notes-body {
  font-size: 13.5px;
  line-height: 1.75;
  color: #d6e4e0;
  white-space: pre-wrap;
  word-break: break-word;
}
.presenter-notes-body.is-empty { color: #7f9893; }
.presenter-foot {
  flex: none;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}
.presenter-foot .presenter-btn { margin-left: 0; margin-right: 8px; height: 36px; padding: 0 16px; font-size: 13px; }
.presenter-foot-space { flex: 1 1 auto; }
.presenter-end {
  background: rgba(255, 107, 87, 0.16);
  border-color: rgba(255, 107, 87, 0.45);
  color: #ff9c8c;
}
.presenter-end:hover { background: rgba(255, 107, 87, 0.28); }
@media (max-width: 820px) {
  .presenter-root { padding: 12px; }
  .presenter-grid { grid-template-columns: minmax(0, 1fr); }
  .presenter-panel + .presenter-panel { margin-left: 0; margin-top: 12px; }
  .presenter-timer { font-size: 22px; }
  .presenter-notes { max-height: 26vh; }
}
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
}
`;

interface PresenterRefs {
  projectName: HTMLDivElement;
  progress: HTMLDivElement;
  timerText: HTMLDivElement;
  timerToggle: HTMLButtonElement;
  timerReset: HTMLButtonElement;
  currentName: HTMLDivElement;
  currentPreviewBox: HTMLDivElement;
  currentImg: HTMLImageElement;
  currentEmpty: HTMLDivElement;
  currentNotes: HTMLDivElement;
  nextName: HTMLDivElement;
  nextPreviewBox: HTMLDivElement;
  nextImg: HTMLImageElement;
  nextEmpty: HTMLDivElement;
  nextNotes: HTMLDivElement;
  prevBtn: HTMLButtonElement;
  nextBtn: HTMLButtonElement;
  restartBtn: HTMLButtonElement;
  endBtn: HTMLButtonElement;
}

/** 创建带类名与文本的元素 */
function createElement<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = doc.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

/** 创建带无障碍标签的按钮 */
function createButton(doc: Document, className: string, text: string, label?: string): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = text;
  const accessible = label ?? text;
  button.title = accessible;
  button.setAttribute('aria-label', accessible);
  return button;
}

/** 构建演讲者窗口的完整 DOM（程序创建元素 + 内嵌样式，不依赖外部资源） */
function buildPresenterDocument(win: Window, projectName: string): PresenterRefs {
  const doc = win.document;
  doc.open();
  doc.write('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>演讲者视图</title></head><body></body></html>');
  doc.close();
  doc.title = `演讲者视图 · ${projectName || '交互演示'}`;

  const style = doc.createElement('style');
  style.textContent = PRESENTER_STYLES;
  doc.head.appendChild(style);

  const root = createElement(doc, 'div', 'presenter-root');
  const head = createElement(doc, 'header', 'presenter-head');
  const headMain = createElement(doc, 'div', 'presenter-head-main');
  const projectNameEl = createElement(doc, 'div', 'presenter-project', projectName || '交互演示');
  const progress = createElement(doc, 'div', 'presenter-progress', '第 1 / 1 页');
  headMain.appendChild(projectNameEl);
  headMain.appendChild(progress);

  const timerWrap = createElement(doc, 'div', 'presenter-timer-wrap');
  timerWrap.setAttribute('role', 'group');
  timerWrap.setAttribute('aria-label', '演讲计时');
  const timerLabel = createElement(doc, 'div', 'presenter-timer-label', '演讲计时');
  const timerText = createElement(doc, 'div', 'presenter-timer', '00:00');
  timerText.setAttribute('role', 'timer');
  timerText.setAttribute('aria-live', 'off');
  const timerToggle = createButton(doc, 'presenter-btn presenter-timer-toggle', '开始计时');
  const timerReset = createButton(doc, 'presenter-btn presenter-timer-reset', '重置计时');
  timerWrap.appendChild(timerLabel);
  timerWrap.appendChild(timerText);
  timerWrap.appendChild(timerToggle);
  timerWrap.appendChild(timerReset);
  head.appendChild(headMain);
  head.appendChild(timerWrap);

  // 当前页与下一页面板：预览图、备注、标题
  const grid = createElement(doc, 'main', 'presenter-grid');

  const currentPanel = createElement(doc, 'section', 'presenter-panel presenter-current');
  currentPanel.setAttribute('aria-label', '当前页');
  const currentHead = createElement(doc, 'div', 'presenter-panel-head');
  currentHead.appendChild(createElement(doc, 'span', 'presenter-badge', '当前页'));
  const currentName = createElement(doc, 'div', 'presenter-panel-title', '正在同步…');
  currentHead.appendChild(currentName);
  const currentPreviewBox = createElement(doc, 'div', 'presenter-preview');
  const currentImg = createElement(doc, 'img');
  currentImg.alt = '当前页缩略预览';
  const currentEmpty = createElement(doc, 'div', 'presenter-preview-empty', '预览生成中…');
  currentPreviewBox.appendChild(currentImg);
  currentPreviewBox.appendChild(currentEmpty);
  const currentNotesBox = createElement(doc, 'div', 'presenter-notes');
  currentNotesBox.appendChild(createElement(doc, 'div', 'presenter-notes-title', '本页备注'));
  const currentNotes = createElement(doc, 'div', 'presenter-notes-body', '等待主播放器同步…');
  currentNotesBox.appendChild(currentNotes);
  currentPanel.appendChild(currentHead);
  currentPanel.appendChild(currentPreviewBox);
  currentPanel.appendChild(currentNotesBox);

  const nextPanel = createElement(doc, 'section', 'presenter-panel presenter-next');
  nextPanel.setAttribute('aria-label', '下一页');
  const nextHead = createElement(doc, 'div', 'presenter-panel-head');
  nextHead.appendChild(createElement(doc, 'span', 'presenter-badge', '下一页'));
  const nextName = createElement(doc, 'div', 'presenter-panel-title', '—');
  nextHead.appendChild(nextName);
  const nextPreviewBox = createElement(doc, 'div', 'presenter-preview');
  const nextImg = createElement(doc, 'img');
  nextImg.alt = '下一页缩略预览';
  const nextEmpty = createElement(doc, 'div', 'presenter-preview-empty', '预览生成中…');
  nextPreviewBox.appendChild(nextImg);
  nextPreviewBox.appendChild(nextEmpty);
  const nextNotesBox = createElement(doc, 'div', 'presenter-notes');
  nextNotesBox.appendChild(createElement(doc, 'div', 'presenter-notes-title', '下一页备注'));
  const nextNotes = createElement(doc, 'div', 'presenter-notes-body', '等待主播放器同步…');
  nextNotesBox.appendChild(nextNotes);
  nextPanel.appendChild(nextHead);
  nextPanel.appendChild(nextPreviewBox);
  nextPanel.appendChild(nextNotesBox);

  grid.appendChild(currentPanel);
  grid.appendChild(nextPanel);

  const foot = createElement(doc, 'footer', 'presenter-foot');
  const prevBtn = createButton(doc, 'presenter-btn presenter-prev', '上一页', '上一页');
  const restartBtn = createButton(doc, 'presenter-btn presenter-restart', '重新开始', '重新开始演示');
  const nextBtn = createButton(doc, 'presenter-btn presenter-next-btn', '下一页', '下一页');
  const spacer = createElement(doc, 'div', 'presenter-foot-space');
  const endBtn = createButton(doc, 'presenter-btn presenter-end', '结束演示', '结束演示');
  foot.appendChild(prevBtn);
  foot.appendChild(restartBtn);
  foot.appendChild(nextBtn);
  foot.appendChild(spacer);
  foot.appendChild(endBtn);

  root.appendChild(head);
  root.appendChild(grid);
  root.appendChild(foot);
  doc.body.appendChild(root);

  return {
    projectName: projectNameEl,
    progress,
    timerText,
    timerToggle,
    timerReset,
    currentName,
    currentPreviewBox,
    currentImg,
    currentEmpty,
    currentNotes,
    nextName,
    nextPreviewBox,
    nextImg,
    nextEmpty,
    nextNotes,
    prevBtn,
    nextBtn,
    restartBtn,
    endBtn,
  };
}

/** 表达主窗口与演讲者窗口之间的会话控制器 */
export class PresenterController {
  private callbacks: PresenterCallbacks;
  private win: Window | null = null;
  private presenterCleanup: (() => void) | null = null;
  private destroyed = false;
  /** 当前演讲会话的随机令牌，随打开窗口重建 */
  private sessionToken = '';

  constructor(callbacks: PresenterCallbacks) {
    this.callbacks = callbacks;
    window.addEventListener('message', this.handleMessage);
  }

  get isOpen(): boolean {
    if (!this.win) return false;
    if (!this.win.closed) return true;
    this.forgetWindow();
    return false;
  }

  /** 打开演讲者窗口；若已打开则聚焦并重新同步状态（必须在用户手势中同步调用） */
  open(): boolean {
    if (this.destroyed) return false;
    if (this.win && !this.win.closed) {
      try {
        this.win.focus();
      } catch {
        // 忽略聚焦失败
      }
      this.pushState();
      return true;
    }
    if (this.win?.closed) this.forgetWindow();

    let win: Window | null = null;
    try {
      win = window.open('', PRESENTER_WINDOW_NAME, PRESENTER_WINDOW_FEATURES);
    } catch {
      win = null;
    }
    if (!win || win.closed) {
      this.callbacks.onError?.(PRESENTER_POPUP_BLOCKED_HINT);
      return false;
    }

    this.win = win;
    this.sessionToken = createPresenterToken();
    try {
      const refs = buildPresenterDocument(win, this.callbacks.getState().projectName);
      this.bindPresenterWindow(win, refs, this.sessionToken);
    } catch {
      this.win = null;
      try {
        win.close();
      } catch {
        // 忽略关闭失败
      }
      this.callbacks.onError?.('演讲者窗口初始化失败，请重试');
      return false;
    }
    try {
      win.addEventListener('beforeunload', this.handleWindowUnload);
    } catch {
      // 忽略监听失败
    }
    this.pushState();
    return true;
  }

  /** 同步当前状态快照到演讲者窗口 */
  pushState(): void {
    const win = this.win;
    if (!win || win.closed) return;
    try {
      const state = this.callbacks.getState();
      win.postMessage({ channel: PRESENTER_CHANNEL, type: 'state', token: this.sessionToken, state }, '*');
    } catch {
      // 忽略状态同步失败
    }
  }

  /** 关闭演讲者窗口并释放内部监听 */
  close(): void {
    const win = this.win;
    this.win = null;
    this.releasePresenter(win);
    if (win && !win.closed) {
      try {
        win.close();
      } catch {
        // 忽略关闭失败
      }
    }
  }

  /** 销毁控制器：关闭窗口并移除主窗口消息监听 */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.close();
    window.removeEventListener('message', this.handleMessage);
  }

  /** 处理演讲者窗口发来的 ready / cmd 消息，仅接受当前演讲者窗口来源 */
  private handleMessage = (event: MessageEvent): void => {
    const win = this.win;
    if (!win || win.closed) return;
    const data = event.data as PresenterInboundMessage | null;
    if (!data || typeof data !== 'object' || data.channel !== PRESENTER_CHANNEL) return;
    // 使用当前会话随机令牌鉴权，兼容各浏览器对跨窗口引用相等性的差异
    if (typeof data.token !== 'string' || data.token !== this.sessionToken) return;
    if (data.type === 'ready') {
      this.pushState();
      return;
    }
    if (data.type === 'cmd' && isPresenterCommand(data.command)) {
      const index = typeof data.index === 'number' && Number.isFinite(data.index) ? data.index : undefined;
      this.callbacks.onCommand(data.command, { index });
    }
  };

  /** 演讲者窗口被用户关闭时清理引用 */
  private handleWindowUnload = (): void => {
    const win = this.win;
    this.win = null;
    this.releasePresenter(win);
  };

  /** 为演讲者窗口绑定交互、消息监听与本地计时刷新 */
  private bindPresenterWindow(win: Window, refs: PresenterRefs, sessionToken: string): void {
    const doc = win.document;
    let timerState: PresenterTimerState = { running: false, elapsedMs: 0, baseStartedAt: 0 };

    const elapsedNow = (): number => {
      const base = Math.max(0, timerState.elapsedMs || 0);
      if (timerState.running && timerState.baseStartedAt > 0) {
        return base + Math.max(0, Date.now() - timerState.baseStartedAt);
      }
      return base;
    };

    const updateTimerDisplay = (): void => {
      const elapsed = elapsedNow();
      refs.timerText.textContent = formatClock(Math.floor(elapsed / 1000));
      const label = timerState.running ? '暂停计时' : elapsed > 0 ? '继续计时' : '开始计时';
      refs.timerToggle.textContent = label;
      refs.timerToggle.title = label;
      refs.timerToggle.setAttribute('aria-label', label);
    };

    const sendCommand = (command: PresenterCommand, payload: { index?: number } = {}): void => {
      try {
        if (!win.opener) return;
        win.opener.postMessage({ channel: PRESENTER_CHANNEL, type: 'cmd', token: sessionToken, command, ...payload }, '*');
      } catch {
        // 忽略发送失败
      }
    };

    const applyState = (state: PresenterState): void => {
      const total = Math.max(1, Math.floor(state.total || 1));
      const index = Math.max(0, Math.min(total - 1, Math.floor(state.index || 0)));
      const projectName = state.projectName || '交互演示';
      doc.title = `演讲者视图 · ${projectName}`;
      refs.projectName.textContent = projectName;
      refs.progress.textContent = `第 ${index + 1} / ${total} 页`;
      refs.currentName.textContent = state.currentName || `第 ${index + 1} 页`;

      if (state.currentPreview) {
        refs.currentImg.src = state.currentPreview;
        refs.currentPreviewBox.classList.add('has-image');
      } else {
        refs.currentImg.removeAttribute('src');
        refs.currentPreviewBox.classList.remove('has-image');
        refs.currentEmpty.textContent = '预览生成中…';
      }
      const currentNotes = String(state.currentNotes ?? '').trim();
      refs.currentNotes.textContent = currentNotes || '本页没有备注内容。';
      refs.currentNotes.classList.toggle('is-empty', !currentNotes);

      if (state.hasNext) {
        refs.nextName.textContent = state.nextName || `第 ${index + 2} 页`;
        if (state.nextPreview) {
          refs.nextImg.src = state.nextPreview;
          refs.nextPreviewBox.classList.add('has-image');
        } else {
          refs.nextImg.removeAttribute('src');
          refs.nextPreviewBox.classList.remove('has-image');
          refs.nextEmpty.textContent = '预览生成中…';
        }
        const nextNotes = String(state.nextNotes ?? '').trim();
        refs.nextNotes.textContent = nextNotes || '下一页没有备注内容。';
        refs.nextNotes.classList.toggle('is-empty', !nextNotes);
      } else {
        refs.nextName.textContent = '演示结束';
        refs.nextImg.removeAttribute('src');
        refs.nextPreviewBox.classList.remove('has-image');
        refs.nextEmpty.textContent = '已是最后一页';
        refs.nextNotes.textContent = '没有下一页了。';
        refs.nextNotes.classList.add('is-empty');
      }

      const canPrev = total > 1 && (!!state.loopPages || index > 0);
      const canNext = total > 1 && (!!state.loopPages || index < total - 1);
      refs.prevBtn.disabled = !canPrev;
      refs.nextBtn.disabled = !canNext;

      if (state.timer) {
        timerState = {
          running: !!state.timer.running,
          elapsedMs: Number.isFinite(state.timer.elapsedMs) ? state.timer.elapsedMs : 0,
          baseStartedAt: Number.isFinite(state.timer.baseStartedAt) ? state.timer.baseStartedAt : 0,
        };
      }
      updateTimerDisplay();
    };

    refs.prevBtn.addEventListener('click', () => {
      sendCommand('prev');
    });
    refs.nextBtn.addEventListener('click', () => {
      sendCommand('next');
    });
    refs.restartBtn.addEventListener('click', () => {
      sendCommand('restart');
    });
    refs.endBtn.addEventListener('click', () => {
      sendCommand('close');
    });
    refs.timerToggle.addEventListener('click', () => {
      sendCommand(timerState.running ? 'timerPause' : 'timerStart');
    });
    refs.timerReset.addEventListener('click', () => {
      sendCommand('timerReset');
    });

    const onMessage = (event: MessageEvent): void => {
      const data = event.data as { channel?: unknown; type?: unknown; token?: unknown; state?: unknown } | null;
      if (!data || typeof data !== 'object' || data.channel !== PRESENTER_CHANNEL) return;
      if (data.token !== sessionToken) return;
      if (data.type === 'state' && data.state && typeof data.state === 'object') {
        applyState(data.state as PresenterState);
      }
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        sendCommand('close');
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        if (!refs.nextBtn.disabled) sendCommand('next');
        return;
      }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        if (!refs.prevBtn.disabled) sendCommand('prev');
      }
    };

    win.addEventListener('message', onMessage);
    win.addEventListener('keydown', onKeyDown);

    // 本地每秒刷新计时显示，避免主窗口后台节流导致演讲者窗口计时停滞
    const timerId = win.setInterval(updateTimerDisplay, 500);
    let cleaned = false;
    const cleanup = (): void => {
      if (cleaned) return;
      cleaned = true;
      try {
        win.clearInterval(timerId);
      } catch {
        // 忽略清理失败
      }
      try {
        win.removeEventListener('message', onMessage);
        win.removeEventListener('keydown', onKeyDown);
        win.removeEventListener('beforeunload', cleanup);
        win.removeEventListener('pagehide', cleanup);
      } catch {
        // 忽略清理失败
      }
    };
    win.addEventListener('beforeunload', cleanup);
    win.addEventListener('pagehide', cleanup);
    this.presenterCleanup = cleanup;

    updateTimerDisplay();
    // 告知主窗口已就绪，主窗口收到后回发最新状态
    try {
      win.opener?.postMessage({ channel: PRESENTER_CHANNEL, type: 'ready', token: sessionToken }, '*');
    } catch {
      // 忽略就绪通知失败
    }
  }

  /** 释放当前演讲者窗口关联的清理函数与主窗口监听 */
  private releasePresenter(win: Window | null): void {
    const cleanup = this.presenterCleanup;
    this.presenterCleanup = null;
    if (win) {
      try {
        win.removeEventListener('beforeunload', this.handleWindowUnload);
      } catch {
        // 忽略解除监听失败
      }
    }
    try {
      cleanup?.();
    } catch {
      // 忽略清理失败
    }
  }

  /** 忘记已关闭的窗口引用 */
  private forgetWindow(): void {
    const win = this.win;
    this.win = null;
    this.releasePresenter(win);
  }
}
