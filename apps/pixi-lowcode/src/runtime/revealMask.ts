/**
 * 节点级蒙层刮擦控制器：在节点上方叠加 DOM canvas 蒙层，
 * 按住拖动（笔刷 40–120px）擦除蒙层，32×18 网格估算覆盖率，达到阈值（缺省 85%）后
 * 自动揭开（260ms 淡出，可配减少动效直接全揭）并写入变量 reveal_<节点 id>。
 * 键盘替代：canvas 聚焦后按回车 / 空格逐块擦除，不依赖精确指针操作（WCAG 2.5.7）。
 */

import type { RevealMaskConfig } from '@/shared/types';

export interface RevealMaskOptions {
  nodeId: string;
  config: RevealMaskConfig;
  /** 节点在设计坐标系中的矩形 */
  rect: { x: number; y: number; width: number; height: number };
  /** DOM 叠加层宿主（.plc-input-layer） */
  host: HTMLElement;
  getStageTransform: () => { scale: number; offsetX: number; offsetY: number };
  reducedMotion: () => boolean;
  /** 揭开完成回调：参数为写入变量名与值（固定 '1'） */
  onRevealed: (variableName: string, value: string) => void;
  /** 交互时唤醒渲染循环（可选） */
  onWake?: () => void;
}

/** 覆盖率估算网格列数与行数 */
const GRID_COLS = 32;
const GRID_ROWS = 18;
/** 淡出时长（毫秒） */
const FADE_MS = 260;
/** 键盘回车每次擦除的比例（5 次可覆盖 100%） */
const KEY_STEP_RATIO = 0.2;

/** 生成确定性的伪随机擦除顺序（避免键盘逐块擦除总是从左上角开始） */
function buildKeyOrder(total: number, seedText: string): number[] {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const order = Array.from({ length: total }, (_, index) => index);
  let state = seed >>> 0 || 1;
  for (let i = total - 1; i > 0; i -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  return order;
}

export class RevealMaskController {
  private readonly options: RevealMaskOptions;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly cleared: Uint8Array;
  private readonly keyOrder: number[];
  private readonly variableName: string;
  private readonly threshold: number;
  private readonly brushSize: number;
  private clearedCount = 0;
  private keyCursor = 0;
  private done = false;
  private destroyed = false;
  private drawing = false;
  private activePointerId: number | null = null;
  private lastPoint: { x: number; y: number } | null = null;
  private fadeTimer: number | null = null;

  private readonly onResize = (): void => this.refreshLayout();
  private readonly onPointerDown = (event: PointerEvent): void => this.handlePointerDown(event);
  private readonly onPointerMove = (event: PointerEvent): void => this.handlePointerMove(event);
  private readonly onPointerUp = (event: PointerEvent): void => this.handlePointerUp(event);
  private readonly onKeyDown = (event: KeyboardEvent): void => this.handleKeyDown(event);

  constructor(options: RevealMaskOptions) {
    this.options = options;
    const { width, height } = options.rect;
    const config = options.config;
    this.variableName = (config.variableName || `reveal_${options.nodeId}`).trim();
    this.threshold = Math.max(0.5, Math.min(0.95, config.threshold ?? 0.85));
    this.brushSize = Math.max(40, Math.min(120, config.brushSize ?? 72));
    const canvas = document.createElement('canvas');
    // 画布内部分辨率钳制在 1024 以内，CSS 尺寸按舞台缩放拉伸显示
    const cap = Math.min(1, 1024 / Math.max(1, width, height));
    canvas.width = Math.max(16, Math.round(width * cap));
    canvas.height = Math.max(16, Math.round(height * cap));
    canvas.className = 'plc-reveal-mask';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'button');
    const label = (config.label || '刮开查看').trim();
    canvas.setAttribute('aria-label', `${label}（拖动鼠标或手指刮开，也可以按回车逐步揭开）`);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cleared = new Uint8Array(GRID_COLS * GRID_ROWS);
    this.keyOrder = buildKeyOrder(GRID_COLS * GRID_ROWS, options.nodeId);
    this.paintBase();
    options.host.appendChild(canvas);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.onPointerUp);
    canvas.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('plc-resize', this.onResize);
    this.refreshLayout();
  }

  /** 绘制初始蒙层底色与居中提示文案 */
  private paintBase(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width, height } = this.canvas;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = this.options.config.color || '#334155';
    ctx.fillRect(0, 0, width, height);
    // 斜向轻纹理，表达「可刮开」的蒙层质感
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1, Math.round(width / 320));
    const step = Math.max(14, Math.round(width / 22));
    for (let x = -height; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
    ctx.restore();
    const label = (this.options.config.label || '刮开查看').trim();
    if (label) {
      const fontSize = Math.max(14, Math.min(28, Math.round(Math.min(width, height) * 0.11)));
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 ${fontSize}px "Microsoft YaHei", "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, width / 2, height / 2);
    }
  }

  /** 按舞台缩放与偏移把画布定位到节点矩形上 */
  refreshLayout(): void {
    if (this.destroyed || this.done) return;
    const transform = this.options.getStageTransform();
    const { rect } = this.options;
    this.canvas.style.left = `${transform.offsetX + rect.x * transform.scale}px`;
    this.canvas.style.top = `${transform.offsetY + rect.y * transform.scale}px`;
    this.canvas.style.width = `${Math.max(1, rect.width * transform.scale)}px`;
    this.canvas.style.height = `${Math.max(1, rect.height * transform.scale)}px`;
  }

  /** 客户端坐标 → 画布内部像素坐标 */
  private toCanvasPoint(clientX: number, clientY: number): { x: number; y: number } | null {
    const box = this.canvas.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return null;
    const x = ((clientX - box.left) / box.width) * this.canvas.width;
    const y = ((clientY - box.top) / box.height) * this.canvas.height;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  }

  /** 笔刷半径（画布内部像素） */
  private brushRadius(): number {
    const transform = this.options.getStageTransform();
    const scale = transform.scale > 0 ? transform.scale : 1;
    // 笔刷按设计像素定义，换算到画布内部坐标
    return (this.brushSize / 2) * scale * (this.canvas.width / Math.max(1, this.options.rect.width));
  }

  /** 在画布上擦除圆形笔刷并标记覆盖网格 */
  private eraseAt(point: { x: number; y: number }, radius: number): void {
    const ctx = this.ctx;
    if (!ctx || this.done) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.max(2, radius), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    const cellW = this.canvas.width / GRID_COLS;
    const cellH = this.canvas.height / GRID_ROWS;
    const minCol = Math.max(0, Math.floor((point.x - radius) / cellW));
    const maxCol = Math.min(GRID_COLS - 1, Math.floor((point.x + radius) / cellW));
    const minRow = Math.max(0, Math.floor((point.y - radius) / cellH));
    const maxRow = Math.min(GRID_ROWS - 1, Math.floor((point.y + radius) / cellH));
    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        const index = row * GRID_COLS + col;
        if (this.cleared[index]) continue;
        const cx = (col + 0.5) * cellW;
        const cy = (row + 0.5) * cellH;
        if (Math.hypot(cx - point.x, cy - point.y) <= radius) {
          this.cleared[index] = 1;
          this.clearedCount += 1;
        }
      }
    }
    if (this.clearedCount / this.cleared.length >= this.threshold) this.complete();
  }

  /** 两采样点之间线性插值连续擦除，避免快速拖动出现断点 */
  private strokeBetween(from: { x: number; y: number }, to: { x: number; y: number }, radius: number): void {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const step = Math.max(2, radius * 0.4);
    const segments = Math.max(1, Math.ceil(distance / step));
    for (let i = 1; i <= segments; i += 1) {
      if (this.done) break;
      const t = i / segments;
      this.eraseAt({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }, radius);
    }
  }

  private handlePointerDown(event: PointerEvent): void {
    if (this.done) return;
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') return;
    const point = this.toCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    event.preventDefault();
    // 阻止事件冒泡到播放器根元素，避免触发触屏滑动翻页
    event.stopPropagation();
    this.drawing = true;
    this.activePointerId = event.pointerId;
    this.lastPoint = point;
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // 指针捕获失败时仍可依赖 canvas 上的 move 事件
    }
    this.eraseAt(point, this.brushRadius());
  }

  private handlePointerMove(event: PointerEvent): void {
    if (!this.drawing || this.done) return;
    if (this.activePointerId !== null && event.pointerId !== this.activePointerId) return;
    const point = this.toCanvasPoint(event.clientX, event.clientY);
    if (!point) return;
    event.preventDefault();
    event.stopPropagation();
    const radius = this.brushRadius();
    if (this.lastPoint) this.strokeBetween(this.lastPoint, point, radius);
    else this.eraseAt(point, radius);
    this.lastPoint = point;
  }

  private handlePointerUp(event: PointerEvent): void {
    if (!this.drawing) return;
    this.drawing = false;
    this.lastPoint = null;
    try {
      if (this.activePointerId !== null) this.canvas.releasePointerCapture(this.activePointerId);
    } catch {
      // 忽略释放捕获异常
    }
    this.activePointerId = null;
    event.stopPropagation();
  }

  /** 键盘替代：回车 / 空格按确定性伪随机顺序逐块擦除 */
  private handleKeyDown(event: KeyboardEvent): void {
    if (this.done) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    event.stopPropagation();
    const total = GRID_COLS * GRID_ROWS;
    const chunk = Math.max(1, Math.ceil(total * KEY_STEP_RATIO));
    const cellW = this.canvas.width / GRID_COLS;
    const cellH = this.canvas.height / GRID_ROWS;
    const radius = Math.hypot(cellW, cellH) / 2 + 1;
    for (let i = 0; i < chunk && !this.done; i += 1) {
      const index = this.keyOrder[this.keyCursor % total];
      this.keyCursor += 1;
      if (this.cleared[index]) continue;
      const col = index % GRID_COLS;
      const row = Math.floor(index / GRID_COLS);
      this.eraseAt({ x: (col + 0.5) * cellW, y: (row + 0.5) * cellH }, radius);
    }
  }

  /** 揭开完成：淡出蒙层、写入变量并释放监听 */
  private complete(): void {
    if (this.done || this.destroyed) return;
    this.done = true;
    this.drawing = false;
    this.canvas.style.pointerEvents = 'none';
    try {
      this.canvas.blur();
    } catch {
      // 忽略失焦异常
    }
    const finalize = (): void => {
      if (this.destroyed) return;
      this.disposeCanvas();
      this.options.onRevealed(this.variableName, '1');
    };
    if (this.options.reducedMotion() || typeof window === 'undefined') {
      finalize();
      return;
    }
    this.canvas.style.transition = `opacity ${FADE_MS}ms ease`;
    this.canvas.style.opacity = '0';
    this.fadeTimer = window.setTimeout(() => {
      this.fadeTimer = null;
      finalize();
    }, FADE_MS);
  }

  /** 立即揭开并写入变量（减少动效模式或外部命令使用） */
  revealAllImmediate(): void {
    if (this.done || this.destroyed) return;
    this.done = true;
    this.disposeCanvas();
    this.options.onRevealed(this.variableName, '1');
  }

  /** 移除画布与所有监听（保留已写出的揭开结果） */
  private disposeCanvas(): void {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('plc-resize', this.onResize);
    try {
      this.canvas.remove();
    } catch {
      // 忽略移除异常
    }
  }

  /** 销毁控制器：清理画布、监听与定时器，不再回调 onRevealed */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.disposeCanvas();
  }
}
