/**
 * 标注与激光笔：在舞台上方叠加 DOM 画布，支持画笔标注（多色、撤销、清除）与激光笔光点/脉冲。
 * 画布按设备像素比缩放，笔迹与激光坐标保存为设计坐标，窗口缩放或全屏时换算到最新舞台位置保持贴合。
 */

import { playerIcon } from './styles';

export type AnnotationTool = 'pen' | 'laser';

export interface AnnotationOptions {
  /** 舞台容器，画布与工具条将挂载在其内部 */
  stage: HTMLElement;
  /** 工具条开关状态变化回调（用于同步控制条按钮选中态） */
  onOpenChange?: (open: boolean) => void;
  /** 读取最近一次自适应缩放后的设计坐标→舞台 CSS 像素变换，用于把笔迹固定在内容坐标系中 */
  getStageTransform?: () => { scale: number; offsetX: number; offsetY: number };
}

interface StrokePoint {
  x: number;
  y: number;
}

interface Stroke {
  color: string;
  /** 线宽（CSS 像素） */
  width: number;
  points: StrokePoint[];
}

interface LaserPulse {
  x: number;
  y: number;
  startedAt: number;
}

const PEN_WIDTH = 4;
const LASER_PULSE_DURATION = 520;
const COLOR_PRESETS = [
  { name: '红色', value: '#ff4d4f' },
  { name: '黄色', value: '#f4b740' },
  { name: '青色', value: '#37d3c6' },
] as const;

export class AnnotationController {
  private stage: HTMLElement;
  private doc: Document;
  private onOpenChange?: (open: boolean) => void;
  private getStageTransform?: () => { scale: number; offsetX: number; offsetY: number };

  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private toolbar: HTMLDivElement;
  private penBtn: HTMLButtonElement | null = null;
  private laserBtn: HTMLButtonElement | null = null;
  private colorButtons: HTMLButtonElement[] = [];
  private undoBtn: HTMLButtonElement | null = null;
  private clearBtn: HTMLButtonElement | null = null;
  private closeBtn: HTMLButtonElement | null = null;

  private opened = false;
  private tool: AnnotationTool = 'pen';
  private color: string = COLOR_PRESETS[0].value;
  private strokes: Stroke[] = [];
  private activeStroke: Stroke | null = null;
  private drawing = false;
  private activePointerId: number | null = null;

  private cssWidth = 1;
  private cssHeight = 1;
  private dpr = 1;

  private laser = { active: false, x: 0, y: 0 };
  private pulses: LaserPulse[] = [];
  private laserRaf: number | null = null;
  private laserListenersAttached = false;
  private paused = false;
  private destroyed = false;
  private resizeObserver: ResizeObserver | null = null;

  constructor(options: AnnotationOptions) {
    this.stage = options.stage;
    this.onOpenChange = options.onOpenChange;
    this.getStageTransform = options.getStageTransform;
    this.doc = options.stage.ownerDocument ?? document;

    this.canvas = this.doc.createElement('canvas');
    this.canvas.className = 'plc-annot-canvas plc-hidden';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.stage.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');

    this.toolbar = this.buildToolbar();
    this.stage.appendChild(this.toolbar);

    this.canvas.addEventListener('pointerdown', this.handlePenDown, { passive: false });
    window.addEventListener('pointermove', this.handlePenMove, { passive: false });
    window.addEventListener('pointerup', this.handlePenUp);
    window.addEventListener('pointercancel', this.handlePenUp);
    window.addEventListener('plc-resize', this.handleResize);
    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.stage);
    }

    this.handleResize();
    this.updateToolbarUi();
    this.applyToolUi();
  }

  get isOpen(): boolean {
    return this.opened;
  }

  get activeTool(): AnnotationTool {
    return this.tool;
  }

  get canUndo(): boolean {
    return this.strokes.length > 0;
  }

  // ---------------- 工具条与显隐 ----------------

  /** 创建标注工具条 DOM（画笔、激光笔、颜色、撤销、清除与关闭） */
  private buildToolbar(): HTMLDivElement {
    const toolbar = this.doc.createElement('div');
    toolbar.className = 'plc-annot-toolbar plc-hidden';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', '标注工具');
    toolbar.setAttribute('aria-orientation', 'horizontal');

    // 阻止工具条交互冒泡到舞台，避免触发翻页或画布节点交互
    const stop = (event: Event): void => {
      event.stopPropagation();
    };
    toolbar.addEventListener('pointerdown', stop);
    toolbar.addEventListener('pointerup', stop);
    toolbar.addEventListener('click', stop);

    const penBtn = this.createIconButton('plc-annot-pen', '画笔', 'pen');
    const laserBtn = this.createIconButton('plc-annot-laser', '激光笔', 'laser');
    this.penBtn = penBtn;
    this.laserBtn = laserBtn;
    penBtn.addEventListener('click', () => {
      this.setTool('pen');
    });
    laserBtn.addEventListener('click', () => {
      this.setTool('laser');
    });
    toolbar.appendChild(penBtn);
    toolbar.appendChild(laserBtn);
    toolbar.appendChild(this.createDivider());

    for (const preset of COLOR_PRESETS) {
      const btn = this.doc.createElement('button');
      btn.type = 'button';
      btn.className = 'plc-annot-color';
      btn.dataset.color = preset.value;
      btn.style.backgroundColor = preset.value;
      btn.title = `画笔颜色：${preset.name}`;
      btn.setAttribute('aria-label', `画笔颜色：${preset.name}`);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => {
        this.setColor(preset.value);
      });
      this.colorButtons.push(btn);
      toolbar.appendChild(btn);
    }
    toolbar.appendChild(this.createDivider());

    const undoBtn = this.createIconButton('plc-annot-undo', '撤销最后一笔', 'undo');
    const clearBtn = this.createIconButton('plc-annot-clear', '清除全部笔迹', 'trash');
    const closeBtn = this.createIconButton('plc-annot-close', '关闭标注工具', 'close');
    this.undoBtn = undoBtn;
    this.clearBtn = clearBtn;
    this.closeBtn = closeBtn;
    undoBtn.addEventListener('click', () => {
      this.undo();
    });
    clearBtn.addEventListener('click', () => {
      this.clear();
    });
    closeBtn.addEventListener('click', () => {
      this.close();
    });
    toolbar.appendChild(undoBtn);
    toolbar.appendChild(clearBtn);
    toolbar.appendChild(closeBtn);
    return toolbar;
  }

  /** 创建工具条图标按钮 */
  private createIconButton(className: string, label: string, icon: string): HTMLButtonElement {
    const btn = this.doc.createElement('button');
    btn.type = 'button';
    btn.className = `plc-annot-btn ${className}`;
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = playerIcon(icon, 16);
    return btn;
  }

  /** 创建工具条分隔线（仅装饰） */
  private createDivider(): HTMLSpanElement {
    const divider = this.doc.createElement('span');
    divider.className = 'plc-annot-divider';
    divider.setAttribute('aria-hidden', 'true');
    return divider;
  }

  /** 刷新工具条按钮的选中态与可用状态 */
  private updateToolbarUi(): void {
    if (this.penBtn) {
      const active = this.tool === 'pen';
      this.penBtn.classList.toggle('is-active', active);
      this.penBtn.setAttribute('aria-pressed', String(active));
    }
    if (this.laserBtn) {
      const active = this.tool === 'laser';
      this.laserBtn.classList.toggle('is-active', active);
      this.laserBtn.setAttribute('aria-pressed', String(active));
    }
    for (const button of this.colorButtons) {
      const active = button.dataset.color === this.color;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    const empty = this.strokes.length === 0;
    if (this.undoBtn) this.undoBtn.disabled = empty;
    if (this.clearBtn) this.clearBtn.disabled = empty;
  }

  /** 应用当前工具对应的画布交互方式与激光笔监听 */
  private applyToolUi(): void {
    const isPen = this.tool === 'pen';
    this.canvas.classList.toggle('is-pen', isPen);
    this.canvas.classList.toggle('is-laser', !isPen);
    if (this.opened && !isPen) this.attachLaserListeners();
    else this.detachLaserListeners();
    if (isPen) {
      this.stopLaserLoop();
      this.laser.active = false;
      this.pulses = [];
    }
    this.updateToolbarUi();
  }

  /** 打开（或聚焦）工具条，可同时切换工具 */
  open(tool?: AnnotationTool): void {
    if (this.destroyed) return;
    const wasOpen = this.opened;
    if (!wasOpen) {
      this.opened = true;
      this.toolbar.classList.remove('plc-hidden');
      this.canvas.classList.remove('plc-hidden');
      this.onOpenChange?.(true);
    }
    if (tool && tool !== this.tool) {
      this.endActiveStroke();
      this.tool = tool;
    }
    this.applyToolUi();
    this.handleResize();
    this.redrawStrokes();
  }

  /** 关闭工具条与画布交互（保留已有笔迹，重新打开时继续显示） */
  close(): void {
    if (!this.opened) return;
    this.endActiveStroke();
    this.opened = false;
    this.detachLaserListeners();
    this.stopLaserLoop();
    this.laser.active = false;
    this.pulses = [];
    this.toolbar.classList.add('plc-hidden');
    this.canvas.classList.add('plc-hidden');
    this.onOpenChange?.(false);
  }

  /** 切换工具条开关 */
  toggle(): void {
    if (this.opened) this.close();
    else this.open();
  }

  /** 切换画笔/激光笔模式 */
  setTool(tool: AnnotationTool): void {
    if (this.destroyed) return;
    if (this.tool !== tool) this.endActiveStroke();
    this.tool = tool;
    this.applyToolUi();
    this.handleResize();
    this.redrawStrokes();
  }

  /** 选择画笔颜色 */
  setColor(color: string): void {
    if (!color) return;
    this.color = color;
    this.updateToolbarUi();
  }

  // ---------------- 笔迹操作 ----------------

  /** 撤销最后一笔 */
  undo(): void {
    if (this.destroyed || this.strokes.length === 0) return;
    this.endActiveStroke();
    this.strokes.pop();
    this.updateToolbarUi();
    this.redrawStrokes();
  }

  /** 清除当前页全部笔迹 */
  clear(): void {
    if (this.destroyed) return;
    this.endActiveStroke();
    this.strokes = [];
    this.updateToolbarUi();
    this.redrawStrokes();
  }

  /** 页面切换时清除笔迹与激光显示，保持工具条开关与当前工具状态 */
  clearPage(): void {
    if (this.destroyed) return;
    this.endActiveStroke();
    this.strokes = [];
    this.laser.active = false;
    this.pulses = [];
    this.stopLaserLoop();
    this.updateToolbarUi();
    this.redrawStrokes();
  }

  /** 图形上下文丢失或进入空白屏时暂停激光动画与绘制 */
  pause(): void {
    this.paused = true;
    this.stopLaserLoop();
    this.endActiveStroke();
    this.laser.active = false;
    this.pulses = [];
  }

  /** 图形上下文恢复后继续激光动画 */
  resume(): void {
    if (this.destroyed) return;
    this.paused = false;
    if (this.opened && this.tool === 'laser' && (this.laser.active || this.pulses.length > 0)) {
      this.startLaserLoop();
    }
  }

  private endActiveStroke(): void {
    if (!this.drawing) return;
    const pointerId = this.activePointerId;
    if (pointerId !== null) {
      try {
        if (this.canvas.hasPointerCapture(pointerId)) this.canvas.releasePointerCapture(pointerId);
      } catch {
        // 忽略释放指针捕获失败
      }
    }
    this.drawing = false;
    this.activeStroke = null;
    this.activePointerId = null;
    this.updateToolbarUi();
  }

  // ---------------- 画笔绘制 ----------------

  private handlePenDown = (event: PointerEvent): void => {
    if (this.destroyed || this.paused || !this.opened || this.tool !== 'pen') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const point = this.pointFromEvent(event);
    if (!point) return;
    this.drawing = true;
    this.activePointerId = event.pointerId;
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      // 某些环境不支持指针捕获，仍可通过 window 监听收尾
    }
    const stroke: Stroke = { color: this.color, width: PEN_WIDTH, points: [point] };
    this.strokes.push(stroke);
    this.activeStroke = stroke;
    this.updateToolbarUi();
    this.redrawStrokes();
  };

  private handlePenMove = (event: PointerEvent): void => {
    if (this.destroyed || this.paused || !this.drawing || this.tool !== 'pen') return;
    if (event.pointerId !== this.activePointerId || !this.activeStroke) return;
    event.preventDefault();
    const point = this.pointFromEvent(event);
    if (!point) return;
    const points = this.activeStroke.points;
    const last = points[points.length - 1];
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 0.6) return;
    points.push(point);
    this.redrawStrokes();
  };

  private handlePenUp = (event: PointerEvent): void => {
    if (!this.drawing || event.pointerId !== this.activePointerId) return;
    if (event.type === 'pointerup' && this.activeStroke) {
      const point = this.pointFromEvent(event);
      const points = this.activeStroke.points;
      const last = points[points.length - 1];
      if (point && (!last || Math.hypot(point.x - last.x, point.y - last.y) >= 0.1)) points.push(point);
    }
    this.endActiveStroke();
    this.redrawStrokes();
  };

  /** 读取当前舞台变换，未提供或无效时按 1:1 处理 */
  private stageTransform(): { scale: number; offsetX: number; offsetY: number } {
    const transform = this.getStageTransform?.();
    if (!transform || !Number.isFinite(transform.scale) || transform.scale <= 0) {
      return { scale: 1, offsetX: 0, offsetY: 0 };
    }
    return {
      scale: transform.scale,
      offsetX: Number.isFinite(transform.offsetX) ? transform.offsetX : 0,
      offsetY: Number.isFinite(transform.offsetY) ? transform.offsetY : 0,
    };
  }

  /** 把舞台 CSS 像素坐标换算为设计坐标，使笔迹在窗口缩放或全屏后仍贴合内容 */
  private cssToDesign(cssX: number, cssY: number): StrokePoint {
    const transform = this.stageTransform();
    return {
      x: (cssX - transform.offsetX) / transform.scale,
      y: (cssY - transform.offsetY) / transform.scale,
    };
  }

  /** 把设计坐标换算为当前舞台 CSS 像素坐标 */
  private designToCss(point: StrokePoint): StrokePoint {
    const transform = this.stageTransform();
    return {
      x: point.x * transform.scale + transform.offsetX,
      y: point.y * transform.scale + transform.offsetY,
    };
  }

  /** 把指针事件坐标换算为画布设计坐标 */
  private pointFromEvent(event: PointerEvent): StrokePoint | null {
    const rect = this.canvas.getBoundingClientRect();
    const width = this.cssWidth || rect.width;
    const height = this.cssHeight || rect.height;
    if (width <= 0 || height <= 0) return null;
    const x = Math.max(0, Math.min(width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(height, event.clientY - rect.top));
    return this.cssToDesign(x, y);
  }

  // ---------------- 激光笔 ----------------

  private attachLaserListeners(): void {
    if (this.laserListenersAttached) return;
    // 激光模式让标注画布接收指针事件并阻止冒泡，避免穿透触发画布节点交互与触摸翻页
    this.canvas.addEventListener('pointermove', this.handleLaserMove, { passive: false });
    this.canvas.addEventListener('pointerdown', this.handleLaserDown, { passive: false });
    this.canvas.addEventListener('pointerup', this.handleLaserUp);
    this.canvas.addEventListener('pointerleave', this.handleLaserLeave);
    this.canvas.addEventListener('pointercancel', this.handleLaserLeave);
    this.laserListenersAttached = true;
  }

  private detachLaserListeners(): void {
    if (!this.laserListenersAttached) return;
    this.canvas.removeEventListener('pointermove', this.handleLaserMove);
    this.canvas.removeEventListener('pointerdown', this.handleLaserDown);
    this.canvas.removeEventListener('pointerup', this.handleLaserUp);
    this.canvas.removeEventListener('pointerleave', this.handleLaserLeave);
    this.canvas.removeEventListener('pointercancel', this.handleLaserLeave);
    this.laserListenersAttached = false;
  }

  private handleLaserMove = (event: PointerEvent): void => {
    if (this.destroyed || this.paused || !this.opened || this.tool !== 'laser') return;
    event.stopPropagation();
    const point = this.stagePoint(event);
    if (!point) return;
    this.laser.x = point.x;
    this.laser.y = point.y;
    this.laser.active = true;
    this.startLaserLoop();
  };

  private handleLaserDown = (event: PointerEvent): void => {
    if (this.destroyed || this.paused || !this.opened || this.tool !== 'laser') return;
    event.preventDefault();
    event.stopPropagation();
    const point = this.stagePoint(event);
    if (!point) return;
    this.laser.x = point.x;
    this.laser.y = point.y;
    this.laser.active = true;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.pulses.push({ x: point.x, y: point.y, startedAt: now });
    if (this.pulses.length > 8) this.pulses.splice(0, this.pulses.length - 8);
    this.startLaserLoop();
  };

  private handleLaserUp = (event: PointerEvent): void => {
    if (this.tool === 'laser') event.stopPropagation();
  };

  private handleLaserLeave = (): void => {
    if (this.destroyed) return;
    this.laser.active = false;
    // 无扩散脉冲时立即重绘以隐藏光点；有脉冲则继续动画直到衰减结束
    if (this.laserRaf === null) this.redrawStrokes();
  };

  private stagePoint(event: PointerEvent): StrokePoint | null {
    const rect = this.stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return this.cssToDesign(event.clientX - rect.left, event.clientY - rect.top);
  }

  /** 启动激光笔动画循环（指针在舞台内或有脉冲扩散时持续运行） */
  private startLaserLoop(): void {
    if (this.laserRaf !== null || this.paused || this.destroyed) return;
    const frame = (): void => {
      this.laserRaf = null;
      if (this.destroyed || this.paused || !this.opened || this.tool !== 'laser') return;
      this.drawLaserFrame();
      if (this.laser.active || this.pulses.length > 0) {
        this.laserRaf = window.requestAnimationFrame(frame);
      }
    };
    this.laserRaf = window.requestAnimationFrame(frame);
  }

  private stopLaserLoop(): void {
    if (this.laserRaf !== null) {
      window.cancelAnimationFrame(this.laserRaf);
      this.laserRaf = null;
    }
  }

  // ---------------- 尺寸与重绘 ----------------

  private handleResize = (): void => {
    if (this.destroyed) return;
    const rect = this.stage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || this.stage.clientWidth || 1));
    const height = Math.max(1, Math.round(rect.height || this.stage.clientHeight || 1));
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    this.cssWidth = width;
    this.cssHeight = height;
    this.dpr = dpr;
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.redrawStrokes();
  };

  /** 重置画布变换并清空上一帧 */
  private prepareCanvas(): CanvasRenderingContext2D | null {
    if (!this.ctx || this.cssWidth <= 0 || this.cssHeight <= 0) return null;
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
    return ctx;
  }

  /** 仅重绘笔迹（画笔模式或激光离开后） */
  private redrawStrokes(): void {
    if (this.destroyed) return;
    const ctx = this.prepareCanvas();
    if (!ctx) return;
    this.drawStrokes(ctx);
    if (this.tool === 'laser' && (this.laser.active || this.pulses.length > 0)) this.drawLaser(ctx);
  }

  /** 激光笔动画帧：重绘笔迹与激光光点 */
  private drawLaserFrame(): void {
    const ctx = this.prepareCanvas();
    if (!ctx) return;
    this.drawStrokes(ctx);
    this.drawLaser(ctx);
  }

  /** 绘制全部笔迹，使用二次曲线平滑折线；绘制前把设计坐标换算为当前舞台 CSS 像素 */
  private drawStrokes(ctx: CanvasRenderingContext2D): void {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const stroke of this.strokes) {
      const points = stroke.points.map((point) => this.designToCss(point));
      if (points.length === 0) continue;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      if (points.length === 1) {
        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, Math.max(0.5, stroke.width / 2), 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      if (points.length === 2) {
        ctx.lineTo(points[1].x, points[1].y);
      } else {
        for (let index = 1; index < points.length - 1; index += 1) {
          const current = points[index];
          const next = points[index + 1];
          const midX = (current.x + next.x) / 2;
          const midY = (current.y + next.y) / 2;
          ctx.quadraticCurveTo(current.x, current.y, midX, midY);
        }
        const last = points[points.length - 1];
        ctx.lineTo(last.x, last.y);
      }
      ctx.stroke();
    }
  }

  /** 绘制发光红点、呼吸圆环与点击扩散脉冲 */
  private drawLaser(ctx: CanvasRenderingContext2D): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.pulses.length > 0) {
      this.pulses = this.pulses.filter((pulse) => now - pulse.startedAt < LASER_PULSE_DURATION);
    }
    for (const pulse of this.pulses) {
      const progress = Math.max(0, Math.min(1, (now - pulse.startedAt) / LASER_PULSE_DURATION));
      const radius = 8 + 42 * (1 - Math.pow(1 - progress, 3));
      const cssPulse = this.designToCss(pulse);
      ctx.beginPath();
      ctx.arc(cssPulse.x, cssPulse.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 82, 72, ${(1 - progress) * 0.75})`;
      ctx.lineWidth = 3 * (1 - progress * 0.6);
      ctx.stroke();
    }
    if (!this.laser.active) return;
    const { x, y } = this.designToCss(this.laser);
    const glowRadius = 26;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
    gradient.addColorStop(0, 'rgba(255, 70, 60, 0.72)');
    gradient.addColorStop(0.45, 'rgba(255, 70, 60, 0.28)');
    gradient.addColorStop(1, 'rgba(255, 70, 60, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    const ringRadius = 12 + Math.sin(now / 260) * 1.6;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 118, 108, 0.8)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff3b30';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 0.8, y - 0.8, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 245, 240, 0.95)';
    ctx.fill();
  }

  /** 销毁标注控制器：移除监听、动画与 DOM */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.endActiveStroke();
    this.stopLaserLoop();
    this.detachLaserListeners();
    this.canvas.removeEventListener('pointerdown', this.handlePenDown);
    window.removeEventListener('pointermove', this.handlePenMove);
    window.removeEventListener('pointerup', this.handlePenUp);
    window.removeEventListener('pointercancel', this.handlePenUp);
    window.removeEventListener('plc-resize', this.handleResize);
    window.removeEventListener('resize', this.handleResize);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.strokes = [];
    this.pulses = [];
    try {
      this.canvas.remove();
    } catch {
      // 忽略 DOM 移除异常
    }
    try {
      this.toolbar.remove();
    } catch {
      // 忽略 DOM 移除异常
    }
  }
}
