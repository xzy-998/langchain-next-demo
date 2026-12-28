/**
 * 节点视图公共实现：创建视图外壳、应用动画合成状态、滤镜、擦除遮罩与通用阴影。
 * 编辑器拖拽与运行时动画都通过 applyNodeState 统一更新外观，保证两边表现一致。
 */

import { BlurFilter, ColorMatrixFilter, Container, Graphics, Rectangle } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import type { SceneNode } from '@/shared/types';
import { roundRectPath } from './draw';
import type { NodeView, NodeViewVisualState } from './types';

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** 创建节点视图外壳：slot（显隐过渡）→ root（变换与动画）→ content（本地内容） */
export function createShell(node: SceneNode, editorMode: boolean): NodeView {
  const slot = new Container();
  const root = new Container();
  const content = new Container();
  root.pivot.set(node.width / 2, node.height / 2);
  root.position.set(node.x + node.width / 2, node.y + node.height / 2);
  if (node.blendMode && node.blendMode !== 'normal') {
    content.blendMode = node.blendMode;
  }
  root.addChild(content);
  slot.addChild(root);
  slot.visible = editorMode ? true : node.visible;
  return { node, slot, root, content, editorMode };
}

/** 读取或初始化视图的内部视觉缓存 */
export function getVisuals(view: NodeView): NodeViewVisualState {
  if (!view.visuals) {
    view.visuals = {
      filtersAttached: false,
      filterSignature: '',
      blurFilter: null,
      colorFilter: null,
      wipeMask: null,
      wipeAttached: false,
      lastWipe: 1,
    };
  }
  return view.visuals;
}

/** 按合成后的状态更新节点根变换、透明度、滤镜与擦除遮罩 */
export function applyNodeState(view: NodeView, state: ComposedNodeState): void {
  const { node, root } = view;
  root.position.set(state.x + node.width / 2, state.y + node.height / 2);
  root.rotation = degToRad(state.rotation);
  // 与 JuiceFx 写入的弹性缩放系数相乘，避免直接覆盖 root.scale 造成相互冲突
  const fx = view.fxScale ?? 1;
  root.scale.set(state.scaleX * fx, state.scaleY * fx);
  root.skew.set(degToRad(state.skewX), degToRad(state.skewY));
  // 编辑器模式下隐藏节点保留半透明可见，方便继续选中与编辑
  root.alpha = view.editorMode && !node.visible ? Math.max(0, state.opacity * 0.38) : state.opacity;
  applyFilters(view, state);
  applyWipe(view, state.wipe);
  if (view.update) view.update(state);
}

/** 取消动画叠加，恢复节点的基础视觉状态（由调用方提供基础状态） */
export function applyRuntimeVisibility(view: NodeView): void {
  if (!view.editorMode) view.slot.visible = view.node.visible;
}

const EPS = 0.004;

function applyFilters(view: NodeView, state: ComposedNodeState): void {
  const visuals = getVisuals(view);
  const { content } = view;
  const blur = Math.max(0, state.blur);
  const brightness = state.brightness;
  const saturation = state.saturation;
  const hue = state.hue;
  const needBlur = blur > 0.05;
  const needColor =
    Math.abs(brightness - 1) > EPS || Math.abs(saturation - 1) > EPS || Math.abs(hue) > 0.05;
  if (!needBlur && !needColor) {
    if (visuals.filtersAttached) {
      content.filters = null;
      visuals.filtersAttached = false;
      visuals.filterSignature = '';
    }
    return;
  }
  const signature = `${blur.toFixed(2)}|${brightness.toFixed(3)}|${saturation.toFixed(3)}|${hue.toFixed(2)}`;
  if (visuals.filtersAttached && visuals.filterSignature === signature) return;

  const filters: (BlurFilter | ColorMatrixFilter)[] = [];
  if (needBlur) {
    if (!visuals.blurFilter) {
      visuals.blurFilter = new BlurFilter({ strength: Math.max(1, blur), quality: 3 });
    }
    visuals.blurFilter.strength = Math.max(1, blur);
    filters.push(visuals.blurFilter);
  }
  if (needColor) {
    if (!visuals.colorFilter) visuals.colorFilter = new ColorMatrixFilter();
    const matrix = visuals.colorFilter;
    matrix.reset();
    if (Math.abs(brightness - 1) > EPS) matrix.brightness(Math.max(0, brightness), true);
    if (Math.abs(saturation - 1) > EPS) matrix.saturate(Math.max(0, saturation), true);
    if (Math.abs(hue) > 0.05) matrix.hue(hue, true);
    filters.push(matrix);
  }
  content.filters = filters;
  visuals.filtersAttached = true;
  visuals.filterSignature = signature;
}

function applyWipe(view: NodeView, wipe: number): void {
  const visuals = getVisuals(view);
  const { content, node } = view;
  const clamped = Math.max(0, Math.min(1, wipe));
  if (clamped >= 0.999) {
    if (visuals.wipeAttached) {
      content.mask = null;
      if (visuals.wipeMask) visuals.wipeMask.visible = false;
      visuals.wipeAttached = false;
      visuals.lastWipe = 1;
    }
    return;
  }
  if (!visuals.wipeMask) {
    // 遮罩必须位于被遮罩容器的子树内，Pixi 会跳过遮罩本身的正常绘制
    visuals.wipeMask = new Graphics();
    visuals.wipeMask.visible = false;
    content.addChild(visuals.wipeMask);
  }
  if (visuals.wipeAttached && Math.abs(visuals.lastWipe - clamped) < 0.0005) return;
  const mask = visuals.wipeMask;
  mask.clear();
  mask.visible = true;
  mask.rect(0, 0, Math.max(0.01, node.width * clamped), Math.max(0.01, node.height));
  mask.fill({ color: '#ffffff' });
  content.mask = mask;
  visuals.wipeAttached = true;
  visuals.lastWipe = clamped;
}

/** 生成节点的命中区域，线条、箭头与热点适当扩展便于点击 */
export function hitAreaFor(node: SceneNode): Rectangle {
  if (node.type === 'shape' && (node.shape === 'line' || node.shape === 'arrow')) {
    const pad = Math.max(10, node.stroke.width + 6);
    return new Rectangle(-pad, -pad, node.width + pad * 2, node.height + pad * 2);
  }
  if (node.type === 'hotspot') {
    return new Rectangle(-10, -10, node.width + 20, node.height + 20);
  }
  return new Rectangle(0, 0, Math.max(1, node.width), Math.max(1, node.height));
}

/** 创建通用的圆角矩形投影层，添加到内容容器最底层 */
export function createBlockShadow(
  node: SceneNode,
  options: { radius?: number; inset?: number; x?: number; y?: number; width?: number; height?: number } = {},
): Container | null {
  const shadow = node.shadow;
  if (!shadow || !shadow.enabled || shadow.opacity <= 0) return null;
  const inset = options.inset ?? 0;
  const x = options.x ?? inset;
  const y = options.y ?? inset;
  const width = options.width ?? Math.max(1, node.width - inset * 2);
  const height = options.height ?? Math.max(1, node.height - inset * 2);
  const radius = options.radius ?? 12;
  const holder = new Container();
  holder.alpha = Math.max(0, Math.min(1, shadow.opacity));
  const g = new Graphics();
  roundRectPath(g, x + shadow.offsetX, y + shadow.offsetY, width, height, radius);
  g.fill({ color: shadow.color });
  holder.addChild(g);
  if (shadow.blur > 0.5) {
    holder.filters = [new BlurFilter({ strength: Math.max(1, shadow.blur * 0.55), quality: 3 })];
  }
  return holder;
}

/** 创建形状专用阴影：传入绘制函数让阴影复用形状路径 */
export function createShapeShadow(node: SceneNode, drawPath: (g: Graphics) => void): Container | null {
  const shadow = node.shadow;
  if (!shadow || !shadow.enabled || shadow.opacity <= 0) return null;
  const holder = new Container();
  holder.alpha = Math.max(0, Math.min(1, shadow.opacity));
  const g = new Graphics();
  g.position.set(shadow.offsetX, shadow.offsetY);
  drawPath(g);
  g.fill({ color: shadow.color });
  holder.addChild(g);
  if (shadow.blur > 0.5) {
    holder.filters = [new BlurFilter({ strength: Math.max(1, shadow.blur * 0.55), quality: 3 })];
  }
  return holder;
}

/** 从节点投影配置生成 Pixi 文本阴影参数 */
export function textShadowOf(node: SceneNode): {
  color: string;
  alpha: number;
  blur: number;
  distance: number;
  angle: number;
} | null {
  const shadow = node.shadow;
  if (!shadow || !shadow.enabled || shadow.opacity <= 0) return null;
  const distance = Math.hypot(shadow.offsetX, shadow.offsetY);
  if (distance < 0.1 && shadow.blur < 0.5) return null;
  return {
    color: shadow.color,
    alpha: shadow.opacity,
    blur: shadow.blur,
    distance,
    angle: Math.atan2(shadow.offsetY, shadow.offsetX),
  };
}
