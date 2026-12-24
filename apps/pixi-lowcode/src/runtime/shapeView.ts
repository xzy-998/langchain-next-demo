/**
 * 形状节点视图：矩形、圆角、椭圆、三角、菱形、星形、多边形、对话气泡、燕尾形，
 * 以及支持“线条绘制”进度动画的线条与箭头。
 */

import { Graphics } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import type { ShapeNode } from '@/shared/types';
import { drawDashedRect, paintFill, paintStroke, roundRectPath } from './draw';
import { createShapeShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

function drawShapePath(g: Graphics, node: ShapeNode): void {
  const w = node.width;
  const h = node.height;
  switch (node.shape) {
    case 'rect':
      g.rect(0, 0, w, h);
      break;
    case 'roundRect':
      roundRectPath(g, 0, 0, w, h, node.radius);
      break;
    case 'ellipse':
      g.ellipse(w / 2, h / 2, w / 2, h / 2);
      break;
    case 'triangle':
      g.poly([w / 2, 0, w, h, 0, h], true);
      break;
    case 'diamond':
      g.poly([w / 2, 0, w, h / 2, w / 2, h, 0, h / 2], true);
      break;
    case 'star': {
      const sides = Math.max(3, Math.round(node.sides || 5));
      const outer = Math.min(w, h) / 2;
      const inner = outer * Math.max(0.1, Math.min(0.95, node.innerRadius || 0.45));
      g.star(w / 2, h / 2, sides, outer, inner, -Math.PI / 2);
      break;
    }
    case 'polygon': {
      const sides = Math.max(3, Math.round(node.sides || 6));
      const points: number[] = [];
      for (let index = 0; index < sides; index += 1) {
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / sides;
        points.push(w / 2 + Math.cos(angle) * (w / 2), h / 2 + Math.sin(angle) * (h / 2));
      }
      g.poly(points, true);
      break;
    }
    case 'bubble': {
      const tail = Math.min(26, h * 0.24);
      const bodyHeight = Math.max(8, h - tail);
      roundRectPath(g, 0, 0, w, bodyHeight, node.radius || 24);
      g.poly([Math.min(48, w * 0.16), bodyHeight - 4, Math.min(46, w * 0.16) * 0.55, h, Math.min(110, w * 0.36), bodyHeight - 4], true);
      break;
    }
    case 'chevron':
      g.poly([0, 0, w * 0.72, 0, w, h / 2, w * 0.72, h, 0, h, w * 0.28, h / 2], true);
      break;
    case 'line':
    case 'arrow':
    default:
      g.rect(0, h / 2 - 2, w, 4);
      break;
  }
}

interface LineStyleResolved {
  color: string;
  alpha: number;
  width: number;
  arrowSize: number;
}

function resolveLineStyle(node: ShapeNode): LineStyleResolved {
  const hasStroke = node.stroke.width > 0;
  const color = hasStroke ? node.stroke.color : node.fill.type !== 'none' ? node.fill.color : '#1D5C54';
  const alpha = hasStroke ? node.stroke.opacity : 1;
  const width = hasStroke ? node.stroke.width : 4;
  const arrowSize = Math.min(Math.max(18, width * 3.2), Math.max(18, Math.min(node.height, 64)));
  return { color, alpha, width, arrowSize };
}

function drawLineLike(g: Graphics, node: ShapeNode, progress: number, editorMode: boolean): void {
  const w = node.width;
  const h = node.height;
  const y = h / 2;
  const style = resolveLineStyle(node);
  const p = Math.max(0, Math.min(1, progress));
  const hasArrowEnd = node.shape === 'arrow' ? node.arrowEnd !== false : node.arrowEnd;
  const hasArrowStart = node.arrowStart;
  const reserveStart = hasArrowStart ? style.arrowSize * 0.82 : 0;
  const reserveEnd = hasArrowEnd ? style.arrowSize * 0.82 : 0;
  const x0 = reserveStart;
  const x1 = Math.max(x0, w - reserveEnd);
  const lineEnd = x0 + (x1 - x0) * p;

  if (w <= 0.5 || h <= 0) return;
  if (p > 0.001) {
    g.moveTo(x0, y);
    g.lineTo(lineEnd, y);
    g.stroke({ color: style.color, alpha: style.alpha, width: style.width, cap: 'round', join: 'round' });
  }
  const arrowProgress = Math.max(0, Math.min(1, (p - 0.86) / 0.14));
  if (arrowProgress > 0) {
    const size = style.arrowSize * (0.55 + 0.45 * arrowProgress);
    if (hasArrowEnd) {
      g.poly([w, y, w - size, y - size * 0.56, w - size, y + size * 0.56], true);
      g.fill({ color: style.color, alpha: style.alpha * arrowProgress });
    }
    if (hasArrowStart) {
      g.poly([0, y, size, y - size * 0.56, size, y + size * 0.56], true);
      g.fill({ color: style.color, alpha: style.alpha * arrowProgress });
    }
  }
  if (editorMode && style.alpha <= 0) {
    drawDashedRect(g, 0, y - 1, w, 2, '#94A3B8', { width: 1, dash: 6, gap: 5 });
  }
}

export function createShapeView(node: ShapeNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const isLineLike = node.shape === 'line' || node.shape === 'arrow';

  if (!isLineLike) {
    const shadow = createShapeShadow(node, (g) => drawShapePath(g, node));
    if (shadow) content.addChild(shadow);
  }

  const main = new Graphics();
  content.addChild(main);

  const render = (progress: number): void => {
    main.clear();
    if (isLineLike) {
      drawLineLike(main, node, progress, ctx.editorMode);
      return;
    }
    drawShapePath(main, node);
    const filled = paintFill(main, node.fill);
    const stroked = paintStroke(main, node.stroke);
    if (!filled && !stroked && ctx.editorMode) {
      drawDashedRect(main, 0, 0, node.width, node.height, '#94A3B8', { width: 1.5, dash: 8, gap: 6, alpha: 0.8 });
    }
  };

  let lastProgress = 1;
  render(1);
  view.update = (state: ComposedNodeState) => {
    if (isLineLike) {
      if (Math.abs(state.progress - lastProgress) > 0.0005) {
        lastProgress = state.progress;
        render(state.progress);
      }
    }
  };
  return view;
}
