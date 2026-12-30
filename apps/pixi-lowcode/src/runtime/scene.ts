/**
 * 页面场景装配：构建页面背景与全部节点视图（含分组递归），供编辑器画布、预览与导出运行时共用。
 */

import 'pixi.js/advanced-blend-modes';
import { Container, FillGradient, Graphics, Sprite } from 'pixi.js';
import { baseVisualOf, composeNodeState } from '@/shared/animation';
import { resolveNodeBindings } from '@/shared/expressionBindings';
import type { GroupNode, PageBackground, SceneNode } from '@/shared/types';
import { createButtonView, createFlipCardView, createHotspotView, createIconView, createImageView, createProgressView } from './basicViews';
import { createChartView } from './chartView';
import { createClassifyView } from './classifyView';
import { createCodeBlockView } from './codeBlockView';
import { roundRectPath } from './draw';
import { createEffectView } from './effectView';
import { createFillBlankView } from './fillBlankView';
import { createMatchingView } from './matchingView';
import { createDrawBoardView } from './drawBoardView';
import { createGameShellView } from './gameShellView';
import { createQuizChoiceView } from './quizView';
import { createShapeView } from './shapeView';
import { createSliderView } from './sliderView';
import { createSortableView } from './sortableView';
import { createStepperView } from './stepperView';
import { createTableView } from './tableView';
import { createTabsView } from './tabsView';
import { createTextView } from './textView';
import { createTimerView } from './timerView';
import type { BuiltScene, NodeView, SceneBuildContext } from './types';
import { applyNodeState, createShell } from './viewUtils';

function buildBackground(page: SceneBuildContext['page'], ctx: SceneBuildContext, unsubscribers: (() => void)[]): Container {
  const layer = new Container();
  const W = ctx.project.canvas.width;
  const H = ctx.project.canvas.height;
  const bg: PageBackground = page.background;

  if (bg.type === 'image' && bg.imageAssetId) {
    const fallback = new Graphics();
    fallback.rect(0, 0, W, H);
    fallback.fill({ color: bg.color || '#0E1B1C' });
    layer.addChild(fallback);

    const sprite = new Sprite();
    sprite.visible = false;
    const wrap = new Container();
    wrap.addChild(sprite);
    layer.addChild(wrap);
    const mask = new Graphics();
    mask.rect(0, 0, W, H);
    mask.fill({ color: '#ffffff' });
    layer.addChild(mask);
    wrap.mask = mask;

    const applyTexture = (texture: import('pixi.js').Texture): void => {
      sprite.texture = texture;
      const iw = Math.max(1, texture.width);
      const ih = Math.max(1, texture.height);
      const scale = bg.imageFit === 'contain' ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      sprite.position.set((W - dw) / 2, (H - dh) / 2);
      sprite.width = dw;
      sprite.height = dh;
      sprite.visible = true;
      ctx.requestRender();
    };
    const ready = ctx.textures.getAssetTexture(bg.imageAssetId);
    if (ready) {
      applyTexture(ready);
    } else if (ctx.textures.getAssetMeta(bg.imageAssetId)) {
      let active = true;
      const unsubscribe = ctx.textures.subscribe(() => {
        if (!active) return;
        const texture = ctx.textures.getAssetTexture(bg.imageAssetId);
        if (texture) {
          active = false;
          unsubscribe();
          applyTexture(texture);
        }
      });
      unsubscribers.push(() => {
        active = false;
        unsubscribe();
      });
    }
  } else if (bg.type === 'gradient') {
    const g = new Graphics();
    g.rect(0, 0, W, H);
    const rad = ((bg.angle ?? 0) * Math.PI) / 180;
    const dx = Math.cos(rad) * 0.5;
    const dy = Math.sin(rad) * 0.5;
    g.fill(
      new FillGradient({
        type: 'linear',
        start: { x: 0.5 - dx, y: 0.5 - dy },
        end: { x: 0.5 + dx, y: 0.5 + dy },
        colorStops: [
          { offset: 0, color: bg.color },
          { offset: 1, color: bg.color2 || bg.color },
        ],
        textureSpace: 'local',
      }),
    );
    layer.addChild(g);
  } else {
    const g = new Graphics();
    g.rect(0, 0, W, H);
    g.fill({ color: bg.color || '#FFFFFF' });
    layer.addChild(g);
  }

  if (bg.overlayOpacity && bg.overlayOpacity > 0) {
    const overlay = new Graphics();
    overlay.rect(0, 0, W, H);
    overlay.fill({ color: bg.overlayColor || '#000000', alpha: Math.max(0, Math.min(1, bg.overlayOpacity)) });
    layer.addChild(overlay);
  }
  return layer;
}

function createTypedView(node: SceneNode, ctx: SceneBuildContext): NodeView {
  // 排序 / 连线等未做逐帧刷新的题型：运行时构建前先按当前变量解析一次文本绑定（身份与判题数据不变）
  if (!ctx.editorMode && (node.type === 'sortable' || node.type === 'matching') && typeof ctx.hooks?.getVariables === 'function') {
    try {
      const vars = ctx.hooks.getVariables();
      if (vars) {
        const bound = resolveNodeBindings(node, vars);
        const boundView = createTypedViewInner(bound, ctx);
        if (bound !== node) boundView.node = node;
        return boundView;
      }
    } catch {
      // 变量读取失败时退回原始节点
    }
  }
  return createTypedViewInner(node, ctx);
}

function createTypedViewInner(node: SceneNode, ctx: SceneBuildContext): NodeView {
  switch (node.type) {
    case 'text':
      return createTextView(node, ctx);
    case 'shape':
      return createShapeView(node, ctx);
    case 'image':
      return createImageView(node, ctx);
    case 'icon':
      return createIconView(node, ctx);
    case 'button':
      return createButtonView(node, ctx);
    case 'chart':
      return createChartView(node, ctx);
    case 'table':
      return createTableView(node, ctx);
    case 'progress':
      return createProgressView(node, ctx);
    case 'hotspot':
      return createHotspotView(node, ctx);
    case 'flipCard':
      return createFlipCardView(node, ctx);
    case 'quizChoice':
      return createQuizChoiceView(node, ctx);
    case 'tabs':
      return createTabsView(node, ctx);
    case 'timer':
      return createTimerView(node, ctx);
    case 'effect':
      return createEffectView(node, ctx);
    case 'stepper':
      return createStepperView(node, ctx);
    case 'slider':
      return createSliderView(node, ctx);
    case 'codeBlock':
      return createCodeBlockView(node, ctx);
    case 'fillBlank':
      return createFillBlankView(node, ctx);
    case 'sortable':
      return node.mode === 'classify' && (node.categories?.length ?? 0) >= 2
        ? createClassifyView(node, ctx)
        : createSortableView(node, ctx);
    case 'matching':
      return createMatchingView(node, ctx);
    case 'drawBoard':
      return createDrawBoardView(node, ctx);
    case 'gameShell':
      return createGameShellView(node, ctx);
    case 'group':
      return createShell(node, ctx.editorMode);
    default:
      return createShell(node, ctx.editorMode);
  }
}

function mountNode(
  node: SceneNode,
  parent: Container,
  ctx: SceneBuildContext,
  views: Map<string, NodeView>,
  ordered: NodeView[],
): NodeView {
  const view = createTypedView(node, ctx);
  views.set(node.id, view);
  ordered.push(view);
  parent.addChild(view.slot);
  applyNodeState(view, composeNodeState(baseVisualOf(node)));
  if (node.type === 'group') {
    const group = node as GroupNode;
    for (const child of group.children) {
      mountNode(child, view.content, ctx, views, ordered);
    }
  }
  return view;
}

/** 将节点恢复为基础状态（移除动画叠加），供时间线停止与重置使用 */
export function applyBaseState(view: NodeView): void {
  applyNodeState(view, composeNodeState(baseVisualOf(view.node)));
}

/** 构建整页场景：包含背景层与节点层，返回视图映射与销毁方法 */
export function buildPageScene(ctx: SceneBuildContext): BuiltScene {
  const root = new Container();
  const unsubscribers: (() => void)[] = [];
  const backgroundLayer = buildBackground(ctx.page, ctx, unsubscribers);
  const nodesLayer = new Container();
  root.addChild(backgroundLayer, nodesLayer);

  const views = new Map<string, NodeView>();
  const orderedViews: NodeView[] = [];
  for (const node of ctx.page.nodes) {
    mountNode(node, nodesLayer, ctx, views, orderedViews);
  }

  let destroyed = false;
  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    for (const unsubscribe of unsubscribers) {
      try {
        unsubscribe();
      } catch {
        // 忽略退订异常
      }
    }
    for (const view of orderedViews) {
      try {
        view.onLeave?.();
      } catch {
        // 视图离开回调异常不阻断销毁
      }
      try {
        view.dispose?.();
      } catch {
        // 忽略资源释放异常
      }
    }
    try {
      root.destroy({ children: true });
    } catch {
      // 显示对象可能已被父级销毁
    }
  };

  return { root, views, orderedViews, destroy };
}

/** 构建编辑器用的场景上下文便捷方法 */
export function createSceneContext(
  project: SceneBuildContext['project'],
  page: SceneBuildContext['page'],
  textures: SceneBuildContext['textures'],
  editorMode: boolean,
  hooks: SceneBuildContext['hooks'],
  requestRender: () => void,
  reducedMotion?: () => boolean,
): SceneBuildContext {
  return { project, page, textures, editorMode, hooks, requestRender, reducedMotion };
}
