/**
 * 编辑器画布几何工具：命中测试、包围盒、旋转/缩放换算、对齐分布与吸附参考线。
 * 所有坐标均使用设计像素（未乘画布缩放）。
 */

import type { SceneNode } from '../shared/types';

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export interface Guide {
  orientation: 'v' | 'h';
  position: number;
  from: number;
  to: number;
  kind: 'edge' | 'center' | 'canvas';
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function rotatePoint(point: Point, center: Point, deg: number): Point {
  const rad = degToRad(deg);
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
}

export function nodeCenter(node: Pick<SceneNode, 'x' | 'y' | 'width' | 'height'>): Point {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

/** 返回节点四角在世界坐标中的位置（顺序：左上、右上、右下、左下），计入基础缩放 */
export function nodeCorners(node: SceneNode): Point[] {
  const center = nodeCenter(node);
  const halfW = (node.width * Math.abs(node.scaleX || 1)) / 2;
  const halfH = (node.height * Math.abs(node.scaleY || 1)) / 2;
  const local: Point[] = [
    { x: center.x - halfW, y: center.y - halfH },
    { x: center.x + halfW, y: center.y - halfH },
    { x: center.x + halfW, y: center.y + halfH },
    { x: center.x - halfW, y: center.y + halfH },
  ];
  if (!node.rotation) return local;
  return local.map((point) => rotatePoint(point, center, node.rotation));
}

/** 计算节点旋转后的轴对齐包围盒 */
export function nodeAabb(node: SceneNode): Bounds {
  const corners = nodeCorners(node);
  const xs = corners.map((p) => p.x);
  const ys = corners.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/** 计算一组节点的整体轴对齐包围盒 */
export function nodesBounds(nodes: SceneNode[]): Bounds {
  if (nodes.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const node of nodes) {
    const box = nodeAabb(node);
    minX = Math.min(minX, box.x);
    minY = Math.min(minY, box.y);
    maxX = Math.max(maxX, box.x + box.width);
    maxY = Math.max(maxY, box.y + box.height);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

/** 判断设计坐标点是否落在节点内部（考虑旋转，线条/箭头适当放宽容差） */
export function hitTestNode(node: SceneNode, point: Point, tolerance = 8): boolean {
  const center = nodeCenter(node);
  const local = node.rotation ? rotatePoint(point, center, -node.rotation) : point;
  const width = node.width * Math.abs(node.scaleX || 1);
  const height = node.height * Math.abs(node.scaleY || 1);
  const left = center.x - width / 2;
  const top = center.y - height / 2;
  let padding = 0;
  if (node.type === 'shape' && (node.shape === 'line' || node.shape === 'arrow')) {
    padding = Math.max(tolerance, node.stroke.width + 6) - Math.min(height / 2, 4);
  } else if (node.type === 'hotspot') {
    padding = 6;
  }
  return (
    local.x >= left - padding &&
    local.x <= left + width + padding &&
    local.y >= top - padding &&
    local.y <= top + height + padding
  );
}

/** 在页面顶层节点中按绘制顺序倒序命中，返回最上层可见且未锁定的节点 */
export function hitTestTopLevel(nodes: SceneNode[], point: Point): SceneNode | null {
  for (let index = nodes.length - 1; index >= 0; index -= 1) {
    const node = nodes[index];
    if (!node.visible || node.locked) continue;
    if (hitTestNode(node, point)) return node;
  }
  return null;
}

/** 返回节点在旋转后本地坐标系中的位置（以未旋转包围盒左上角为原点） */
export function toUnrotatedLocal(node: SceneNode, point: Point): Point {
  const center = nodeCenter(node);
  const rotated = node.rotation ? rotatePoint(point, center, -node.rotation) : point;
  return { x: rotated.x - node.x, y: rotated.y - node.y };
}

/** 旋转状态下调整节点尺寸：固定拖拽手柄的对角为锚点，换算新的 x/y/width/height */
export function resizeNodeByHandle(
  start: Pick<SceneNode, 'x' | 'y' | 'width' | 'height' | 'rotation'>,
  handle: ResizeHandle,
  pointer: Point,
  keepAspect: boolean,
): { x: number; y: number; width: number; height: number } {
  const rad = degToRad(start.rotation || 0);
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const vx = -Math.sin(rad);
  const vy = Math.cos(rad);
  const centerX = start.x + start.width / 2;
  const centerY = start.y + start.height / 2;

  const horizontal = handle.includes('e') ? 1 : handle.includes('w') ? -1 : 0;
  const vertical = handle.includes('s') ? 1 : handle.includes('n') ? -1 : 0;

  // 锚点：手柄对侧边或对角的中点（世界坐标）
  const anchorLocalX = -horizontal * (start.width / 2);
  const anchorLocalY = -vertical * (start.height / 2);
  const anchor = {
    x: centerX + anchorLocalX * ux + anchorLocalY * vx,
    y: centerY + anchorLocalX * uy + anchorLocalY * vy,
  };

  const dx = pointer.x - anchor.x;
  const dy = pointer.y - anchor.y;
  const du = dx * ux + dy * uy;
  const dv = dx * vx + dy * vy;

  const minSize = 8;
  let width = horizontal === 0 ? start.width : Math.max(minSize, horizontal * du);
  let height = vertical === 0 ? start.height : Math.max(minSize, vertical * dv);

  if (keepAspect && horizontal !== 0 && vertical !== 0) {
    const ratio = start.width / Math.max(1, start.height);
    if (width / height > ratio) {
      height = Math.max(minSize, width / ratio);
    } else {
      width = Math.max(minSize, height * ratio);
    }
  }

  const offsetU = horizontal === 0 ? 0 : horizontal * (width / 2);
  const offsetV = vertical === 0 ? 0 : vertical * (height / 2);
  const newCenterX = anchor.x + offsetU * ux + offsetV * vx;
  const newCenterY = anchor.y + offsetU * uy + offsetV * vy;

  return {
    x: newCenterX - width / 2,
    y: newCenterY - height / 2,
    width,
    height,
  };
}

/** 计算旋转手柄对应的角度（度），按住 Shift 时吸附到 15 度整数倍 */
export function rotationFromPointer(node: SceneNode, pointer: Point, snap: boolean): number {
  const center = nodeCenter(node);
  const angle = radToDeg(Math.atan2(pointer.y - center.y, pointer.x - center.x)) + 90;
  const normalized = ((angle % 360) + 360) % 360;
  if (!snap) return normalized;
  return Math.round(normalized / 15) * 15;
}

export interface SnapResult {
  deltaX: number;
  deltaY: number;
  guides: Guide[];
}

interface LineCandidate {
  value: number;
  kind: 'edge' | 'center' | 'canvas';
}

/** 收集对齐候选线：其他节点的左/中/右与上/中/下，以及画布边界与中心线 */
function collectTargets(
  others: SceneNode[],
  canvasWidth: number,
  canvasHeight: number,
): { vertical: LineCandidate[]; horizontal: LineCandidate[] } {
  const vertical: LineCandidate[] = [
    { value: 0, kind: 'canvas' },
    { value: canvasWidth / 2, kind: 'canvas' },
    { value: canvasWidth, kind: 'canvas' },
  ];
  const horizontal: LineCandidate[] = [
    { value: 0, kind: 'canvas' },
    { value: canvasHeight / 2, kind: 'canvas' },
    { value: canvasHeight, kind: 'canvas' },
  ];
  for (const node of others) {
    if (!node.visible) continue;
    const box = nodeAabb(node);
    vertical.push(
      { value: box.x, kind: 'edge' },
      { value: box.x + box.width / 2, kind: 'center' },
      { value: box.x + box.width, kind: 'edge' },
    );
    horizontal.push(
      { value: box.y, kind: 'edge' },
      { value: box.y + box.height / 2, kind: 'center' },
      { value: box.y + box.height, kind: 'edge' },
    );
  }
  return { vertical, horizontal };
}

/** 拖拽移动时计算吸附偏移与参考线；threshold 为设计像素阈值 */
export function computeMoveSnap(
  selectionBox: Bounds,
  others: SceneNode[],
  canvasWidth: number,
  canvasHeight: number,
  threshold = 6,
): SnapResult {
  const targets = collectTargets(others, canvasWidth, canvasHeight);
  const movingV = [
    { value: selectionBox.x, kind: 'edge' as const },
    { value: selectionBox.x + selectionBox.width / 2, kind: 'center' as const },
    { value: selectionBox.x + selectionBox.width, kind: 'edge' as const },
  ];
  const movingH = [
    { value: selectionBox.y, kind: 'edge' as const },
    { value: selectionBox.y + selectionBox.height / 2, kind: 'center' as const },
    { value: selectionBox.y + selectionBox.height, kind: 'edge' as const },
  ];

  let bestDx = 0;
  let bestDxAbs = threshold + 1;
  let vTarget: LineCandidate | null = null;
  let vMovingKind: 'edge' | 'center' = 'edge';
  for (const moving of movingV) {
    for (const target of targets.vertical) {
      const diff = target.value - moving.value;
      const abs = Math.abs(diff);
      if (abs <= threshold && abs < bestDxAbs) {
        bestDxAbs = abs;
        bestDx = diff;
        vTarget = target;
        vMovingKind = moving.kind;
      }
    }
  }

  let bestDy = 0;
  let bestDyAbs = threshold + 1;
  let hTarget: LineCandidate | null = null;
  let hMovingKind: 'edge' | 'center' = 'edge';
  for (const moving of movingH) {
    for (const target of targets.horizontal) {
      const diff = target.value - moving.value;
      const abs = Math.abs(diff);
      if (abs <= threshold && abs < bestDyAbs) {
        bestDyAbs = abs;
        bestDy = diff;
        hTarget = target;
        hMovingKind = moving.kind;
      }
    }
  }

  const guides: Guide[] = [];
  if (vTarget) {
    guides.push({
      orientation: 'v',
      position: vTarget.value,
      from: 0,
      to: canvasHeight,
      kind: vTarget.kind === 'canvas' ? 'canvas' : vMovingKind === 'center' ? 'center' : 'edge',
    });
  }
  if (hTarget) {
    guides.push({
      orientation: 'h',
      position: hTarget.value,
      from: 0,
      to: canvasWidth,
      kind: hTarget.kind === 'canvas' ? 'canvas' : hMovingKind === 'center' ? 'center' : 'edge',
    });
  }
  return { deltaX: bestDx, deltaY: bestDy, guides };
}

export type AlignMode = 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom';

/** 计算对齐后的位置偏移；单选时以画布为基准，多选时以选区包围盒为基准 */
export function computeAlign(nodes: SceneNode[], mode: AlignMode, canvasWidth: number, canvasHeight: number): Map<string, Point> {
  const result = new Map<string, Point>();
  if (nodes.length === 0) return result;
  const box = nodes.length === 1 ? { x: 0, y: 0, width: canvasWidth, height: canvasHeight } : nodesBounds(nodes);
  for (const node of nodes) {
    const nodeBox = nodeAabb(node);
    let dx = 0;
    let dy = 0;
    switch (mode) {
      case 'left':
        dx = box.x - nodeBox.x;
        break;
      case 'centerX':
        dx = box.x + box.width / 2 - (nodeBox.x + nodeBox.width / 2);
        break;
      case 'right':
        dx = box.x + box.width - (nodeBox.x + nodeBox.width);
        break;
      case 'top':
        dy = box.y - nodeBox.y;
        break;
      case 'centerY':
        dy = box.y + box.height / 2 - (nodeBox.y + nodeBox.height / 2);
        break;
      case 'bottom':
        dy = box.y + box.height - (nodeBox.y + nodeBox.height);
        break;
      default:
        break;
    }
    result.set(node.id, { x: dx, y: dy });
  }
  return result;
}

/** 计算多选节点等间距分布后的位置偏移，少于 3 个时返回空结果 */
export function computeDistribute(nodes: SceneNode[], axis: 'h' | 'v'): Map<string, Point> {
  const result = new Map<string, Point>();
  if (nodes.length < 3) return result;
  const items = nodes
    .map((node) => ({ node, box: nodeAabb(node) }))
    .sort((a, b) => (axis === 'h' ? a.box.x - b.box.x : a.box.y - b.box.y));
  const first = items[0];
  const last = items[items.length - 1];
  const start = axis === 'h' ? first.box.x : first.box.y;
  const startSize = axis === 'h' ? first.box.width : first.box.height;
  const end = axis === 'h' ? last.box.x : last.box.y;
  const totalSpace = axis === 'h' ? end - (start + startSize) : end - (start + startSize);
  const middle = items.slice(1, -1);
  const middleSizes = middle.reduce((sum, item) => sum + (axis === 'h' ? item.box.width : item.box.height), 0);
  const gap = middle.length > 0 ? (totalSpace - middleSizes) / (middle.length + 1) : 0;
  let cursor = start + startSize + gap;
  for (const item of middle) {
    const size = axis === 'h' ? item.box.width : item.box.height;
    const current = axis === 'h' ? item.box.x : item.box.y;
    const delta = cursor - current;
    result.set(item.node.id, axis === 'h' ? { x: delta, y: 0 } : { x: 0, y: delta });
    cursor += size + gap;
  }
  return result;
}

/** 判断点是否落在矩形选区内（用于框选） */
export function rectContainsPoint(rect: Bounds, point: Point): boolean {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
}

/** 判断两个矩形是否相交 */
export function rectsIntersect(a: Bounds, b: Bounds): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** 由两个点构造规范化矩形 */
export function boundsFromPoints(a: Point, b: Point): Bounds {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

/** 把数值限制在指定范围 */
export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
