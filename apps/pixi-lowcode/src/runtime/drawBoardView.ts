/**
 * 学生画板节点视图（drawBoard）：底图 + 多色画笔 / 橡皮 / 撤销 / 清空 / 回放 / 完成标记。
 * 无自动判分：点击「完成」写入项目变量并标记该节点互动完成（供探索完成度与继续门禁统计）。
 * 笔画数据保存在本地，回放按笔画顺序逐点重绘；读屏通过 accessibleText 提供文字替代。
 */

import { Container, Graphics, Rectangle, Sprite, type Texture } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import type { DrawBoardNode } from '@/shared/types';
import { createText, roundRectPath } from './draw';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

interface BoardPoint {
  x: number;
  y: number;
}

interface BoardStroke {
  color: string;
  size: number;
  points: BoardPoint[];
}

type ToolAction = 'eraser' | 'undo' | 'clear' | 'replay' | 'done';

interface ToolButton {
  action: ToolAction;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  icon: string;
  enabled: boolean;
}

/** 订阅底图纹理就绪后设置，纹理加载成功前保持占位 */
function watchTexture(ctx: SceneBuildContext, view: NodeView, getter: () => Texture | null, apply: (texture: Texture) => void): void {
  const ready = getter();
  if (ready) {
    apply(ready);
    return;
  }
  let active = true;
  const unsubscribe = ctx.textures.subscribe(() => {
    if (!active) return;
    const texture = getter();
    if (texture) {
      active = false;
      unsubscribe();
      apply(texture);
      ctx.requestRender();
    }
  });
  const previousDispose = view.dispose;
  view.dispose = () => {
    active = false;
    unsubscribe();
    previousDispose?.();
  };
}

/** 深拷贝笔画用于撤销栈 */
function cloneStrokes(strokes: BoardStroke[]): BoardStroke[] {
  return strokes.map((stroke) => ({ color: stroke.color, size: stroke.size, points: stroke.points.map((point) => ({ ...point })) }));
}

export function createDrawBoardView(node: DrawBoardNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = Math.max(120, node.width);
  const H = Math.max(120, node.height);
  const style = node.style;

  // 布局区域：顶部标题栏、底部工具栏与中间画布
  const pad = Math.max(8, Math.min(16, W * 0.02));
  const headerH = 44;
  const footerH = 60;
  const canvasX = pad;
  const canvasY = headerH;
  const canvasW = Math.max(40, W - pad * 2);
  const canvasH = Math.max(40, H - headerH - footerH);

  const colors = (style.brushColors.length > 0 ? style.brushColors : [style.defaultBrush || '#1d5c54']).slice(0, 6);
  let brushColor = colors.includes(node.style.defaultBrush) ? node.style.defaultBrush : colors[0];
  let eraser = false;
  let done = false;
  let strokes: BoardStroke[] = [];
  const undoStack: BoardStroke[][] = [];
  let activeStroke: BoardStroke | null = null;
  let drawing = false;
  let hoverButton: ToolAction | null = null;
  /** 回放进度：当前已展示笔画/点与速度 */
  let replay: { stroke: number; point: number; acc: number } | null = null;

  const bgLayer = new Graphics();
  const imageWrap = new Container();
  const imageSprite = new Sprite();
  imageSprite.alpha = Math.max(0, Math.min(1, node.backgroundOpacity));
  imageSprite.visible = false;
  imageWrap.addChild(imageSprite);
  const strokeLayer = new Graphics();
  const uiLayer = new Graphics();
  const textLayer = new Container();
  // 画布裁剪遮罩：限制底图与笔画只显示在画布区域内（clip 容器整体挂在 content 最底层）
  const maskG = new Graphics();
  roundRectPath(maskG, canvasX, canvasY, canvasW, canvasH, style.radius);
  maskG.fill({ color: '#ffffff' });
  const canvasClip = new Container();
  canvasClip.addChild(bgLayer, imageWrap, strokeLayer);
  canvasClip.mask = maskG;
  content.addChild(canvasClip, maskG, uiLayer, textLayer);

  // 标题与提示文字
  const titleText = createText(node.title || '学生画板', {
    color: '#16302b',
    fontSize: Math.max(13, Math.min(20, headerH * 0.4)),
    fontWeight: 700,
    resolution: 2,
  });
  titleText.position.set(pad, (headerH - titleText.height) / 2);
  textLayer.addChild(titleText);

  const promptText = createText(node.prompt || '', {
    color: '#5b6b67',
    fontSize: Math.max(10, Math.min(14, headerH * 0.3)),
    fontWeight: 500,
    resolution: 2,
    wrap: true,
    wrapWidth: Math.max(40, W - pad * 2 - titleText.width - 16),
  });
  promptText.position.set(Math.min(W - pad - promptText.width, titleText.x + titleText.width + 12), (headerH - promptText.height) / 2);
  if (node.prompt) textLayer.addChild(promptText);

  const statusText = createText('', {
    color: '#5b6b67',
    fontSize: Math.max(10, Math.min(13, footerH * 0.26)),
    fontWeight: 500,
    resolution: 2,
  });
  statusText.anchor.set(1, 0.5);
  statusText.position.set(W - pad, headerH - 10);
  textLayer.addChild(statusText);

  // 底图纹理
  if (node.backgroundAssetId && ctx.textures.getAssetMeta(node.backgroundAssetId)) {
    watchTexture(
      ctx,
      view,
      () => ctx.textures.getAssetTexture(node.backgroundAssetId),
      (texture) => {
        imageSprite.texture = texture;
        const iw = Math.max(1, texture.width || 1);
        const ih = Math.max(1, texture.height || 1);
        const scale = Math.max(canvasW / iw, canvasH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        imageSprite.position.set(canvasX + (canvasW - dw) / 2, canvasY + (canvasH - dh) / 2);
        imageSprite.width = dw;
        imageSprite.height = dh;
        imageSprite.visible = true;
        ctx.requestRender();
      },
    );
  }

  // 工具栏按钮布局：放置在底部栏，按可用宽度自适应
  const buttons: ToolButton[] = [];
  const buildButtons = (): ToolButton[] => {
    const list: ToolButton[] = [];
    const gap = 6;
    const baseY = headerH + canvasH + (footerH - 36) / 2;
    const swatchSize = 22;
    const swatchTotal = colors.length * (swatchSize + gap);
    let x = canvasX + swatchTotal + gap;
    const specs: { action: ToolAction; label: string; icon: string; enabled: boolean }[] = [
      ...(node.allowEraser ? [{ action: 'eraser' as const, label: '橡皮', icon: 'edit', enabled: true }] : []),
      ...(node.allowUndo ? [{ action: 'undo' as const, label: '撤销', icon: 'rotate', enabled: true }] : []),
      ...(node.allowUndo ? [{ action: 'clear' as const, label: '清空', icon: 'trash', enabled: true }] : []),
      ...(node.allowReplay ? [{ action: 'replay' as const, label: '回放', icon: 'play', enabled: true }] : []),
      { action: 'done' as const, label: node.doneText || '完成', icon: 'check', enabled: true },
    ];
    const remain = Math.max(120, W - pad - x);
    const btnW = Math.max(46, Math.min(92, Math.floor((remain - gap * (specs.length - 1)) / Math.max(1, specs.length))));
    for (const spec of specs) {
      list.push({ ...spec, x, y: baseY, w: btnW, h: 36 });
      x += btnW + gap;
    }
    return list;
  };
  buttons.push(...buildButtons());

  /** 当前回放可见的笔画（按回放进度截断） */
  const visibleStrokes = (): BoardStroke[] => {
    if (!replay) return strokes;
    const result: BoardStroke[] = [];
    for (let i = 0; i < strokes.length; i += 1) {
      const stroke = strokes[i];
      if (i < replay.stroke) {
        result.push(stroke);
      } else if (i === replay.stroke) {
        const partial = stroke.points.slice(0, Math.max(1, replay.point));
        if (partial.length > 0) result.push({ ...stroke, points: partial });
        break;
      } else {
        break;
      }
    }
    return result;
  };

  /** 重绘边框、工具栏与全部可见笔画 */
  const redraw = (): void => {
    bgLayer.clear();
    roundRectPath(bgLayer, canvasX, canvasY, canvasW, canvasH, style.radius);
    bgLayer.fill({ color: style.background });
    bgLayer.stroke({ color: style.border, width: 2, alignment: 0.5 });

    strokeLayer.clear();
    for (const stroke of visibleStrokes()) {
      if (stroke.points.length === 0) continue;
      if (stroke.points.length === 1) {
        strokeLayer.circle(stroke.points[0].x, stroke.points[0].y, Math.max(1, stroke.size / 2));
        strokeLayer.fill({ color: stroke.color });
        continue;
      }
      strokeLayer.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        strokeLayer.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      strokeLayer.stroke({ color: stroke.color, width: Math.max(1, stroke.size), cap: 'round', join: 'round' });
    }

    uiLayer.clear();
    // 底部工具区背景
    roundRectPath(uiLayer, pad, headerH + canvasH + 8, W - pad * 2, footerH - 16, 12);
    uiLayer.fill({ color: '#f4f8f6' });
    // 笔色圆点
    colors.forEach((color, index) => {
      const cx = canvasX + index * (22 + 6) + 11;
      const cy = headerH + canvasH + footerH / 2;
      uiLayer.circle(cx, cy, 10);
      uiLayer.fill({ color });
      if (!eraser && color === brushColor) {
        uiLayer.circle(cx, cy, 13);
        uiLayer.stroke({ color: '#1d5c54', width: 2.4, alignment: 0.5 });
      }
    });
    // 工具按钮
    for (const button of buttons) {
      const active = (button.action === 'eraser' && eraser) || (button.action === 'done' && done);
      const hovered = hoverButton === button.action;
      const fill = button.action === 'done' ? (done ? '#2f8f6f' : '#1d5c54') : active ? '#d8ece5' : hovered ? '#e8f3ef' : '#ffffff';
      roundRectPath(uiLayer, button.x, button.y, button.w, button.h, 9);
      uiLayer.fill({ color: fill });
      uiLayer.stroke({ color: button.action === 'done' ? '#174c45' : '#cfdcd6', width: 1, alignment: 0.5 });
    }
    updateStatus();
    ctx.requestRender();
  };

  // 按钮文字（根据按钮位置创建一次）
  const buttonTexts = new Map<ToolButton, ReturnType<typeof createText>>();
  const refreshButtonTexts = (): void => {
    for (const button of buttons) {
      if (buttonTexts.has(button)) continue;
      const isDone = button.action === 'done';
      const label = createText(button.label, {
        color: isDone ? '#ffffff' : '#2c4a44',
        fontSize: Math.max(10, Math.min(14, button.w / 3.6)),
        fontWeight: 600,
        align: 'center',
        resolution: 2,
      });
      label.anchor.set(0.5);
      label.position.set(button.x + button.w / 2, button.y + button.h / 2);
      textLayer.addChild(label);
      buttonTexts.set(button, label);
    }
  };
  refreshButtonTexts();

  /** 更新右上角状态：笔画数、工具与完成状态 */
  const updateStatus = (): void => {
    const parts: string[] = [];
    if (done) parts.push('已完成');
    else if (replay) parts.push('回放中');
    else if (eraser) parts.push('橡皮');
    else parts.push('画笔');
    parts.push(`笔画 ${strokes.length}`);
    if (replay) parts.push('回放中');
    const next = parts.join(' · ');
    if (statusText.text !== next) statusText.text = next;
  };

  const pushUndo = (): void => {
    if (!node.allowUndo) return;
    undoStack.push(cloneStrokes(strokes));
    if (undoStack.length > 30) undoStack.shift();
  };

  // 画布区域到画布内部的裁剪（限制笔画坐标落在画布内）
  const clampToCanvas = (local: { x: number; y: number }): BoardPoint => ({
    x: Math.max(canvasX + 1, Math.min(canvasX + canvasW - 1, local.x)),
    y: Math.max(canvasY + 1, Math.min(canvasY + canvasH - 1, local.y)),
  });

  /** 橡皮擦除：移除半径内笔点，并把长笔画切分为剩余片段 */
  const eraseAt = (point: BoardPoint, radius: number): boolean => {
    let changed = false;
    const next: BoardStroke[] = [];
    for (const stroke of strokes) {
      let touched = false;
      const kept: BoardPoint[] = [];
      const segments: BoardPoint[][] = [];
      for (const p of stroke.points) {
        const dx = p.x - point.x;
        const dy = p.y - point.y;
        if (dx * dx + dy * dy <= radius * radius) {
          touched = true;
          if (kept.length > 0) {
            segments.push([...kept]);
            kept.length = 0;
          }
        } else {
          kept.push(p);
        }
      }
      if (!touched) {
        next.push(stroke);
        continue;
      }
      changed = true;
      if (kept.length > 0) segments.push(kept);
      // 擦除后保留剩余点片段（单点片段也保留，便于继续擦除）
      for (const segment of segments) {
        next.push({ color: stroke.color, size: stroke.size, points: segment });
      }
    }
    if (changed) {
      pushUndo();
      strokes = next;
    }
    return changed;
  };

  if (!ctx.editorMode) {
    const hitLayer = new Container();
    hitLayer.eventMode = 'static';
    hitLayer.cursor = 'crosshair';
    hitLayer.hitArea = new Rectangle(0, 0, W, H);
    content.addChild(hitLayer);

    const insideCanvas = (local: { x: number; y: number }): boolean =>
      local.x >= canvasX && local.x <= canvasX + canvasW && local.y >= canvasY && local.y <= canvasY + canvasH;

    const findButton = (local: { x: number; y: number }): ToolButton | null =>
      buttons.find((b) => local.x >= b.x && local.x <= b.x + b.w && local.y >= b.y && local.y <= b.y + b.h) ?? null;

    const findSwatch = (local: { x: number; y: number }): string | null => {
      const cy = headerH + canvasH + footerH / 2;
      for (let i = 0; i < colors.length; i += 1) {
        const cx = canvasX + i * 28 + 11;
        const dx = local.x - cx;
        const dy = local.y - cy;
        if (dx * dx + dy * dy <= 14 * 14) return colors[i];
      }
      return null;
    };

    const beginStroke = (event: FederatedPointerEvent): void => {
      if (done || replay) return;
      drawing = true;
      pushUndo();
      if (eraser) {
        const point = clampToCanvas(event.getLocalPosition(content));
        eraseAt(point, Math.max(8, style.brushSize * 1.6));
        redraw();
        return;
      }
      activeStroke = { color: brushColor, size: Math.max(1, style.brushSize), points: [clampToCanvas(event.getLocalPosition(content))] };
      strokes.push(activeStroke);
      redraw();
    };

    const continueStroke = (event: FederatedPointerEvent): void => {
      if (!drawing) return;
      const point = clampToCanvas(event.getLocalPosition(content));
      if (eraser) {
        if (eraseAt(point, Math.max(8, style.brushSize * 1.6))) redraw();
        return;
      }
      if (!activeStroke) return;
      const last = activeStroke.points[activeStroke.points.length - 1];
      if (last && Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
      activeStroke.points.push(point);
      redraw();
    };

    const endStroke = (): void => {
      if (!drawing) return;
      drawing = false;
      activeStroke = null;
      ctx.hooks?.requestAccessibleRefresh?.();
      redraw();
    };

    hitLayer.on('pointerdown', (event) => {
      const local = event.getLocalPosition(content);
      const button = findButton(local);
      if (button) {
        event.stopPropagation();
        return;
      }
      const swatch = findSwatch(local);
      if (swatch) {
        event.stopPropagation();
        brushColor = swatch;
        eraser = false;
        redraw();
        return;
      }
      if (!insideCanvas(local)) return;
      event.stopPropagation();
      beginStroke(event);
    });

    hitLayer.on('globalpointermove', (event) => {
      if (!drawing) return;
      continueStroke(event);
    });

    hitLayer.on('pointerup', () => {
      if (drawing) endStroke();
    });
    hitLayer.on('pointerupoutside', () => {
      if (drawing) endStroke();
    });
    hitLayer.on('pointercancel', () => {
      if (drawing) endStroke();
    });

    hitLayer.on('pointermove', (event) => {
      const local = event.getLocalPosition(content);
      const button = findButton(local);
      const nextHover = button?.action ?? null;
      if (nextHover !== hoverButton) {
        hoverButton = nextHover;
        hitLayer.cursor = button ? 'pointer' : findSwatch(local) ? 'pointer' : 'crosshair';
        uiLayer.clear();
        redraw();
      }
    });

    const runAction = (action: ToolAction): void => {
      if (action === 'eraser') {
        eraser = !eraser;
        redraw();
      } else if (action === 'undo') {
        const previous = undoStack.pop();
        if (previous) {
          strokes = previous;
          replay = null;
          redraw();
        }
      } else if (action === 'clear') {
        if (strokes.length > 0) {
          pushUndo();
          strokes = [];
          replay = null;
          redraw();
        }
      } else if (action === 'replay') {
        if (strokes.length === 0) return;
        replay = { stroke: 0, point: 1, acc: 0 };
        redraw();
      } else if (action === 'done') {
        done = true;
        if (node.variableName) ctx.hooks?.setVariable(node.variableName, '1');
        ctx.hooks?.markActivityDone?.(node.id);
        ctx.hooks?.requestAccessibleRefresh?.();
        redraw();
      }
    };

    hitLayer.on('pointertap', (event) => {
      const local = event.getLocalPosition(content);
      const button = findButton(local);
      if (button) {
        event.stopPropagation();
        runAction(button.action);
        return;
      }
      if (findSwatch(local)) event.stopPropagation();
    });

    /** 逐帧推进回放进度 */
    const tickReplay = (dtMs: number): void => {
      if (!replay) return;
      let current: { stroke: number; point: number; acc: number } | null = replay;
      const totalPoints = strokes.reduce((sum, stroke) => sum + stroke.points.length, 0);
      if (totalPoints === 0) {
        replay = null;
        return;
      }
      // 默认 60 点/秒，约按笔画总点数压缩到 0.6–2.4 秒完成
      const speed = Math.max(24, Math.min(240, totalPoints / 1.6));
      current.acc += (dtMs / 1000) * speed;
      while (current && current.acc >= 1) {
        current.acc -= 1;
        const stroke = strokes[current.stroke];
        if (!stroke) {
          current = null;
          break;
        }
        if (current.point < stroke.points.length) {
          current.point += 1;
        } else {
          current.stroke += 1;
          current.point = 1;
          if (current.stroke >= strokes.length) current = null;
        }
      }
      replay = current;
      redraw();
    };

    view.tick = (dtMs: number) => {
      if (replay) tickReplay(dtMs);
    };
    view.isBusy = () => replay !== null;

    const resetBoard = (): void => {
      strokes = [];
      activeStroke = null;
      drawing = false;
      done = false;
      eraser = false;
      replay = null;
      undoStack.length = 0;
      brushColor = colors.includes(node.style.defaultBrush) ? node.style.defaultBrush : colors[0];
      redraw();
    };
    view.onEnter = resetBoard;
    view.restart = resetBoard;

    view.accessibleText = () => {
      const lines = [node.title || '学生画板', node.prompt].filter(Boolean) as string[];
      lines.push(`当前笔画 ${strokes.length} 条，当前工具：${done ? '已完成' : eraser ? '橡皮' : `画笔 ${brushColor}`}`);
      lines.push('文字替代：可在画布上用画笔记录思路、画图或写下关键词，完成后点击「完成」。');
      return lines;
    };

    view.handleKey = (key: string) => {
      const normalized = key.toLowerCase();
      if (normalized === 'z' && node.allowUndo) {
        const previous = undoStack.pop();
        if (previous) {
          strokes = previous;
          replay = null;
          redraw();
        }
        return true;
      }
      if (normalized === 'e' && node.allowEraser) {
        eraser = !eraser;
        redraw();
        return true;
      }
      if (normalized === 'c' && node.allowUndo) {
        if (strokes.length > 0) {
          pushUndo();
          strokes = [];
          redraw();
        }
        return true;
      }
      if (normalized === 'enter') {
        done = true;
        if (node.variableName) ctx.hooks?.setVariable(node.variableName, '1');
        ctx.hooks?.markActivityDone?.(node.id);
        redraw();
        return true;
      }
      return false;
    };

    // 快照：导出可序列化的笔画与完成状态（供测试 / 复盘存档）
    (view as NodeView & { exportSnapshot?: () => unknown }).exportSnapshot = () => ({
      strokes: cloneStrokes(strokes),
      done,
      variableName: node.variableName,
    });
  } else {
    view.onEnter = () => redraw();
  }

  // 编辑器占位提示与初始绘制
  if (ctx.editorMode) {
    const hint = createText('学生画板（播放时可绘画）', { color: '#8a9a95', fontSize: 14, fontWeight: 500, align: 'center', resolution: 2 });
    hint.anchor.set(0.5);
    hint.position.set(canvasX + canvasW / 2, canvasY + canvasH / 2);
    textLayer.addChild(hint);
  }

  redraw();
  return view;
}
