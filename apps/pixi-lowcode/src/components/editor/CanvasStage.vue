<script setup lang="ts">
/**
 * 编辑画布：PixiJS 渲染舞台 + DOM 交互覆盖层。
 * 负责缩放平移、点选与框选、拖拽移动（吸附参考线）、旋转手柄缩放、旋转、双击编辑文字、
 * 素材拖入、时间线定位与单片段动画预览。
 */

import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue';
import { clampNumber, computeMoveSnap, hitTestTopLevel, nodeCorners, nodeAabb, nodesBounds, rectsIntersect, resizeNodeByHandle, rotationFromPointer, type Bounds, type Guide, type Point, type ResizeHandle } from '@/lib/geometry';
import { collectWorldNodeRects, resolveNodeWorldPlacement, scaleGroupChildren } from '@/shared/nodeOps';
import { EditorStage } from '@/lib/editorStage';
import type { GroupNode, SceneNode, TextNode } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';
import UiIcon from '@/components/UiIcon.vue';
import { createNode } from '@/shared/defaults';
import { describeRendererInitError, detectWebGLSupport } from '@/shared/webglSupport';

const store = useEditorStore();
const toast = useToastStore();

const wrapEl = ref<HTMLDivElement | null>(null);
const surfaceEl = ref<HTMLDivElement | null>(null);
const stageHostEl = ref<HTMLDivElement | null>(null);
const textareaEl = ref<HTMLTextAreaElement | null>(null);

const guides = ref<Guide[]>([]);
const hoverId = ref<string | null>(null);
const marqueeRect = ref<{ x: number; y: number; width: number; height: number } | null>(null);
const spaceDown = ref(false);
const draggingKind = ref<'' | 'move' | 'resize' | 'rotate' | 'marquee' | 'pan'>('');
/** 舞台初始化失败时的错误说明（空字符串表示正常） */
const stageError = ref('');
/** WebGL 上下文丢失时显示等待恢复遮罩 */
const stageContextLost = ref(false);

let stage: EditorStage | null = null;
let resizeObserver: ResizeObserver | null = null;
let rafPlay: number | null = null;
let playLast = 0;
let hoverRaf = 0;
/** 舞台初始化序号，用于丢弃过期的异步初始化结果 */
let stageInitToken = 0;
/** 组件是否已卸载，避免卸载后继续挂载舞台 */
let stageUnmounted = false;

interface MoveNodeStart {
  id: string;
  x: number;
  y: number;
}

type DragState =
  | {
      kind: 'move';
      startClient: Point;
      startDesign: Point;
      startNodes: MoveNodeStart[];
      bounds: Bounds;
      started: boolean;
    }
  | {
      kind: 'resize';
      handle: ResizeHandle;
      nodeId: string;
      startClient: Point;
      start: Pick<SceneNode, 'x' | 'y' | 'width' | 'height' | 'rotation'>;
      /** 分组缩放时保存的起始子节点快照，避免连续拖拽累计缩放 */
      startChildren?: SceneNode[];
    }
  | {
      kind: 'rotate';
      nodeId: string;
      startClient: Point;
      start: Pick<SceneNode, 'x' | 'y' | 'width' | 'height' | 'rotation'>;
    }
  | { kind: 'marquee'; startDesign: Point; baseSelection: string[]; additive: boolean }
  | { kind: 'pan'; startClientX: number; startClientY: number; startViewX: number; startViewY: number };

let drag: DragState | null = null;

const zoom = computed(() => store.zoom);
const viewX = computed(() => store.viewX);
const viewY = computed(() => store.viewY);
const zoomPercent = computed(() => `${Math.round(store.zoom * 100)}%`);

/** 屏幕坐标（相对画布容器）→ 设计坐标 */
function toDesign(clientX: number, clientY: number): Point {
  const rect = wrapEl.value?.getBoundingClientRect();
  const left = rect?.left ?? 0;
  const top = rect?.top ?? 0;
  return {
    x: (clientX - left - store.viewX) / store.zoom,
    y: (clientY - top - store.viewY) / store.zoom,
  };
}

/** 设计坐标 → 屏幕坐标（相对画布容器） */
function toScreen(point: Point): Point {
  return { x: point.x * store.zoom + store.viewX, y: point.y * store.zoom + store.viewY };
}

/** 当前选中的顶层节点（选择框与手柄只覆盖顶层节点） */
const topSelected = computed<SceneNode[]>(() => store.selectedTopLevelNodes);

/** 选择框多边形坐标（SVG points 字符串） */
const selectionPolys = computed(() => {
  const list = topSelected.value.map((node) => {
    const points = nodeCorners(node)
      .map((corner) => {
        const screen = toScreen(corner);
        return `${screen.x.toFixed(1)},${screen.y.toFixed(1)}`;
      })
      .join(' ');
    return { id: node.id, points, locked: node.locked };
  });
  return list;
});

/** 悬停节点的轮廓多边形，便于在密集页面中预判点击目标 */
const hoverPoly = computed(() => {
  const id = hoverId.value;
  if (!id) return '';
  const node = store.currentPage?.nodes.find((item) => item.id === id);
  if (!node) return '';
  if (topSelected.value.some((item) => item.id === id)) return '';
  return nodeCorners(node)
    .map((corner) => {
      const screen = toScreen(corner);
      return `${screen.x.toFixed(1)},${screen.y.toFixed(1)}`;
    })
    .join(' ');
});

/** 根据旋转角度修正缩放光标方向 */
function resizeCursor(base: string, rotation: number): string {
  const k = ((Math.round(rotation / 45) % 4) + 4) % 4;
  const maps: Record<string, string[]> = {
    cornerA: ['nwse-resize', 'ns-resize', 'nesw-resize', 'ew-resize'],
    cornerB: ['nesw-resize', 'ns-resize', 'nwse-resize', 'ew-resize'],
    vertical: ['ns-resize', 'nesw-resize', 'ns-resize', 'nwse-resize'],
    horizontal: ['ew-resize', 'nwse-resize', 'ew-resize', 'nesw-resize'],
  };
  const key = base === 'nw' || base === 'se' ? 'cornerA' : base === 'ne' || base === 'sw' ? 'cornerB' : base === 'n' || base === 's' ? 'vertical' : 'horizontal';
  return maps[key][k];
}

/** 单节点选择时的手柄坐标（屏幕像素） */
const handles = computed(() => {
  if (topSelected.value.length !== 1) return null;
  const node = topSelected.value[0];
  if (node.locked || store.editingTextId === node.id) return null;
  const corners = nodeCorners(node).map(toScreen);
  const [tl, tr, br, bl] = corners;
  const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const screenW = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const screenH = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const allHandles: { id: ResizeHandle; x: number; y: number; cursor: string }[] = [
    { id: 'nw', x: tl.x, y: tl.y, cursor: resizeCursor('nw', node.rotation) },
    { id: 'n', ...mid(tl, tr), cursor: resizeCursor('n', node.rotation) },
    { id: 'ne', x: tr.x, y: tr.y, cursor: resizeCursor('ne', node.rotation) },
    { id: 'e', ...mid(tr, br), cursor: resizeCursor('e', node.rotation) },
    { id: 'se', x: br.x, y: br.y, cursor: resizeCursor('se', node.rotation) },
    { id: 's', ...mid(br, bl), cursor: resizeCursor('s', node.rotation) },
    { id: 'sw', x: bl.x, y: bl.y, cursor: resizeCursor('sw', node.rotation) },
    { id: 'w', ...mid(bl, tl), cursor: resizeCursor('w', node.rotation) },
  ];
  // 细长或很小的节点上，11px 的边中手柄会盖住节点中心导致拖动变成缩放：
  // 屏幕高度不足时隐藏上下边中手柄，宽度不足时隐藏左右边中手柄，整体过小时不显示缩放手柄（可用属性面板调整宽高）
  const items =
    screenW < 24 && screenH < 24
      ? []
      : allHandles.filter((item) => {
          if (item.id === 'n' || item.id === 's') return screenH >= 32;
          if (item.id === 'e' || item.id === 'w') return screenW >= 32;
          return true;
        });
  const topMid = mid(tl, tr);
  const rad = (node.rotation * Math.PI) / 180;
  const vw = store.viewportSize.width;
  const vh = store.viewportSize.height;
  // 旋转手柄限制在视口内，避免贴近画布边缘时被裁切无法拖拽
  const rHandle = {
    x: clampNumber(topMid.x + Math.sin(rad) * 26, 16, Math.max(16, vw - 16)),
    y: clampNumber(topMid.y - Math.cos(rad) * 26, 16, Math.max(16, vh - 16)),
  };
  const desiredToolbarY = topMid.y - Math.cos(rad) * 26 - 14;
  const toolbarBelow = desiredToolbarY < 44;
  const toolbarX = clampNumber(topMid.x, 126, Math.max(126, vw - 126));
  const toolbarY = toolbarBelow ? clampNumber(topMid.y + 16, 8, Math.max(8, vh - 44)) : clampNumber(desiredToolbarY, 44, Math.max(44, vh - 8));
  const toolbarPos = { x: toolbarX, y: toolbarY };
  return { items, rotate: rHandle, rotateLine: { x1: topMid.x, y1: topMid.y, x2: rHandle.x, y2: rHandle.y }, toolbarPos, toolbarBelow, node };
});

/** 参考线样式（设计坐标换算为屏幕位置） */
const guideLines = computed(() => {
  const w = store.project?.canvas.width ?? 1920;
  const h = store.project?.canvas.height ?? 1080;
  return guides.value.map((guide) => {
    if (guide.orientation === 'v') {
      const x = guide.position * store.zoom + store.viewX;
      return { key: `v-${guide.position}-${guide.kind}`, style: { left: `${x}px`, top: 0, width: '1px', height: '100%' } as CSSProperties, kind: guide.kind, orientation: guide.orientation };
    }
    const y = guide.position * store.zoom + store.viewY;
    return { key: `h-${guide.position}-${guide.kind}`, style: { left: 0, top: `${y}px`, height: '1px', width: '100%' } as CSSProperties, kind: guide.kind, orientation: guide.orientation };
  });
  void w;
  void h;
});

/** 正在行内编辑的文本节点 */
const editingNode = computed<TextNode | null>(() => {
  const id = store.editingTextId;
  if (!id) return null;
  const node = store.findNodeInPage(id);
  return node && node.type === 'text' ? node : null;
});

/** 行内文本编辑框的位置与字体样式（按分组世界坐标定位，支持分组内文字） */
const textareaStyle = computed<CSSProperties>(() => {
  const node = editingNode.value;
  if (!node || !store.currentPage) return {};
  const z = store.zoom;
  const placement = resolveNodeWorldPlacement(store.currentPage.nodes, node.id);
  const width = placement ? placement.width : node.width;
  const height = placement ? placement.height : node.height;
  const rotation = placement ? placement.rotation : node.rotation;
  const left = placement ? placement.centerX - width / 2 : node.x;
  const top = placement ? placement.centerY - height / 2 : node.y;
  return {
    left: `${left * z + store.viewX}px`,
    top: `${top * z + store.viewY}px`,
    width: `${Math.max(60, width * z)}px`,
    height: `${Math.max(36, height * z)}px`,
    transform: `rotate(${rotation}deg)`,
    fontFamily: node.style.fontFamily,
    fontSize: `${Math.max(8, node.style.fontSize * z)}px`,
    fontWeight: String(node.style.fontWeight),
    fontStyle: node.style.italic ? 'italic' : 'normal',
    lineHeight: String(node.style.lineHeight),
    letterSpacing: `${node.style.letterSpacing * z}px`,
    color: node.style.color,
    textAlign: node.style.align,
    padding: `${node.padding * z}px`,
  };
});

/** 舞台表面光标样式 */
const surfaceCursor = computed(() => {
  if (draggingKind.value === 'pan' || spaceDown.value) return 'grab';
  if (draggingKind.value === 'rotate') return 'grabbing';
  return 'default';
});

// ---------------- 视图操作 ----------------

/** 让整页画布适配当前可视区域并居中 */
function fitView(): void {
  if (!store.project) return;
  const vw = Math.max(1, store.viewportSize.width);
  const vh = Math.max(1, store.viewportSize.height);
  const cw = store.project.canvas.width;
  const ch = store.project.canvas.height;
  const padding = 56;
  const scale = Math.min((vw - padding * 2) / cw, (vh - padding * 2) / ch);
  const nextZoom = clampNumber(scale, 0.08, 1.5);
  store.zoom = nextZoom;
  store.viewX = Math.round((vw - cw * nextZoom) / 2);
  store.viewY = Math.round((vh - ch * nextZoom) / 2);
  syncStageView();
}

/** 围绕指定视口位置缩放画布 */
function zoomAt(mx: number, my: number, nextZoom: number): void {
  const clamped = clampNumber(nextZoom, 0.1, 5);
  if (Math.abs(clamped - store.zoom) < 0.0005) return;
  const designX = (mx - store.viewX) / store.zoom;
  const designY = (my - store.viewY) / store.zoom;
  store.zoom = clamped;
  store.viewX = mx - designX * clamped;
  store.viewY = my - designY * clamped;
}

/** 以视口中心为基准缩放（按钮操作） */
function zoomByFactor(factor: number): void {
  const vw = store.viewportSize.width;
  const vh = store.viewportSize.height;
  zoomAt(vw / 2, vh / 2, store.zoom * factor);
}

/** 恢复 100% 并居中画布 */
function zoomToActual(): void {
  const vw = store.viewportSize.width;
  const vh = store.viewportSize.height;
  zoomAt(vw / 2, vh / 2, 1);
  store.viewX = Math.round((vw - (store.project?.canvas.width ?? 1920)) / 2);
  store.viewY = Math.round((vh - (store.project?.canvas.height ?? 1080)) / 2);
}

// ---------------- 舞台生命周期 ----------------

function syncStageView(): void {
  stage?.setView(store.zoom, store.viewX, store.viewY);
}

function syncStageData(): void {
  if (!stage || !store.project || !store.currentPage) return;
  stage.setData(store.project, store.currentPage);
}

function measureViewport(): void {
  const el = wrapEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  const changed = width !== store.viewportSize.width || height !== store.viewportSize.height;
  store.viewportSize = { width, height };
  stage?.resize(width, height);
  // 窗口尺寸变化后重新适应画布并居中，避免幻灯片被裁切
  if (changed && stage) fitView();
}

function onWheel(event: WheelEvent): void {
  event.preventDefault();
  const rect = wrapEl.value?.getBoundingClientRect();
  const mx = event.clientX - (rect?.left ?? 0);
  const my = event.clientY - (rect?.top ?? 0);
  if (event.shiftKey) {
    // Shift + 滚轮平移视图
    store.viewX -= event.deltaY;
    return;
  }
  const factor = Math.exp(-event.deltaY * 0.0014);
  zoomAt(mx, my, store.zoom * factor);
}

// ---------------- 拖拽交互 ----------------

function nodeById(id: string): SceneNode | null {
  return store.findNodeInPage(id);
}

function clearDrag(): void {
  drag = null;
  draggingKind.value = '';
  window.removeEventListener('pointermove', onWindowPointerMove);
  window.removeEventListener('pointerup', onWindowPointerUp);
  window.removeEventListener('pointercancel', onWindowPointerCancel);
}

function attachWindowListeners(): void {
  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerUp);
  window.addEventListener('pointercancel', onWindowPointerCancel);
}

/** 点击顶层节点：决定选中并准备移动 */
function onNodePointerDown(node: SceneNode, event: PointerEvent): void {
  const wasSelected = store.selectedIds.includes(node.id);
  if (event.shiftKey) {
    store.select([node.id], 'toggle');
    return;
  }
  if (!wasSelected) {
    store.select([node.id], 'replace');
  }
  if (node.locked) return;
  const selected = store.selectedTopLevelNodes.filter((item) => !item.locked);
  if (selected.length === 0) return;
  const startNodes: MoveNodeStart[] = selected.map((item) => ({ id: item.id, x: item.x, y: item.y }));
  const bounds = nodesBounds(selected);
  drag = {
    kind: 'move',
    startClient: { x: event.clientX, y: event.clientY },
    startDesign: toDesign(event.clientX, event.clientY),
    startNodes,
    bounds,
    started: false,
  };
  draggingKind.value = 'move';
  attachWindowListeners();
}

/** 画布空白处按下：清除选区并开始框选 */
function onSurfacePointerDown(event: PointerEvent): void {
  if (event.button !== 0 && event.button !== 1) return;
  if (store.editingTextId) store.finishTextEdit();
  const target = event.target as HTMLElement;
  if (target.closest('.inline-editor') || target.closest('.zoom-bar') || target.closest('.sel-toolbar')) return;
  event.preventDefault();
  const rect = wrapEl.value?.getBoundingClientRect();
  const sx = event.clientX - (rect?.left ?? 0);
  const sy = event.clientY - (rect?.top ?? 0);

  if (spaceDown.value || event.button === 1) {
    drag = { kind: 'pan', startClientX: event.clientX, startClientY: event.clientY, startViewX: store.viewX, startViewY: store.viewY };
    draggingKind.value = 'pan';
    attachWindowListeners();
    return;
  }

  const page = store.currentPage;
  if (!page) return;
  const point = toDesign(event.clientX, event.clientY);
  const hit = hitTestTopLevel(page.nodes, point);
  if (hit) {
    onNodePointerDown(hit, event);
    return;
  }

  const base = event.shiftKey ? [...store.selectedIds] : [];
  if (!event.shiftKey) store.clearSelection();
  drag = { kind: 'marquee', startDesign: point, baseSelection: base, additive: event.shiftKey };
  draggingKind.value = 'marquee';
  marqueeRect.value = { x: sx, y: sy, width: 0, height: 0 };
  attachWindowListeners();
}

function handleMoveDrag(current: DragState & { kind: 'move' }, event: PointerEvent): void {
  const dxScreen = event.clientX - current.startClient.x;
  const dyScreen = event.clientY - current.startClient.y;
  if (!current.started) {
    if (Math.hypot(dxScreen, dyScreen) < 3) return;
    current.started = true;
    store.beginGesture('移动元素');
    store.finishTextEdit();
  }
  const point = toDesign(event.clientX, event.clientY);
  let dx = point.x - current.startDesign.x;
  let dy = point.y - current.startDesign.y;
  let nextGuides: Guide[] = [];
  const page = store.currentPage;
  if (page && store.snapEnabled && !event.altKey) {
    const movingBounds: Bounds = {
      x: current.bounds.x + dx,
      y: current.bounds.y + dy,
      width: current.bounds.width,
      height: current.bounds.height,
    };
    const selectedSet = new Set(current.startNodes.map((item) => item.id));
    const others = page.nodes.filter((node) => !selectedSet.has(node.id));
    const threshold = 6 / Math.max(0.25, Math.min(2, store.zoom));
    const snap = computeMoveSnap(movingBounds, others, store.project?.canvas.width ?? 1920, store.project?.canvas.height ?? 1080, threshold);
    dx += snap.deltaX;
    dy += snap.deltaY;
    nextGuides = snap.guides;
  }
  guides.value = nextGuides;
  const ids: string[] = [];
  for (const startNode of current.startNodes) {
    const node = nodeById(startNode.id);
    if (!node) continue;
    node.x = Math.round(startNode.x + dx);
    node.y = Math.round(startNode.y + dy);
    ids.push(node.id);
  }
  stage?.refreshNodes(ids);
}

function onWindowPointerMove(event: PointerEvent): void {
  if (!drag) return;
  const current = drag;
  if (current.kind === 'pan') {
    store.viewX = current.startViewX + (event.clientX - current.startClientX);
    store.viewY = current.startViewY + (event.clientY - current.startClientY);
    return;
  }
  if (current.kind === 'move') {
    handleMoveDrag(current, event);
    return;
  }
  if (current.kind === 'resize') {
    const node = nodeById(current.nodeId);
    if (!node) return;
    const point = toDesign(event.clientX, event.clientY);
    const next = resizeNodeByHandle(current.start, current.handle, point, event.shiftKey);
    const nextWidth = Math.max(8, Math.round(next.width));
    const nextHeight = Math.max(8, Math.round(next.height));
    node.x = Math.round(next.x);
    node.y = Math.round(next.y);
    node.width = nextWidth;
    node.height = nextHeight;
    if (node.type === 'group' && current.startChildren) {
      const sx = nextWidth / Math.max(1, current.start.width);
      const sy = nextHeight / Math.max(1, current.start.height);
      node.children = scaleGroupChildren(current.startChildren, sx, sy);
    }
    stage?.refreshNodes([node.id]);
    return;
  }
  if (current.kind === 'rotate') {
    const node = nodeById(current.nodeId);
    if (!node) return;
    const point = toDesign(event.clientX, event.clientY);
    const next = rotationFromPointer({ ...current.start, id: '', type: 'shape' } as unknown as SceneNode, point, event.shiftKey);
    node.rotation = Math.round(next * 10) / 10;
    stage?.refreshNodes([node.id]);
    return;
  }
  if (current.kind === 'marquee') {
    const point = toDesign(event.clientX, event.clientY);
    const rect = wrapEl.value?.getBoundingClientRect();
    const left = rect?.left ?? 0;
    const top = rect?.top ?? 0;
    const a = toScreen(current.startDesign);
    const b = toScreen(point);
    marqueeRect.value = {
      x: Math.min(a.x, b.x) + (left - left),
      y: Math.min(a.y, b.y),
      width: Math.abs(b.x - a.x),
      height: Math.abs(b.y - a.y),
    };
    const page = store.currentPage;
    if (!page) return;
    const box: Bounds = {
      x: Math.min(current.startDesign.x, point.x),
      y: Math.min(current.startDesign.y, point.y),
      width: Math.abs(point.x - current.startDesign.x),
      height: Math.abs(point.y - current.startDesign.y),
    };
    const hits = page.nodes
      .filter((node) => !node.locked && node.visible && rectsIntersect(nodeAabb(node), box))
      .map((node) => node.id);
    const merged = current.additive ? Array.from(new Set([...current.baseSelection, ...hits])) : hits;
    store.selectedIds = merged;
    void top;
  }
}

function finishDrag(event: PointerEvent | null): void {
  const current = drag;
  if (!current) return;
  if (current.kind === 'move') {
    if (current.started) store.endGesture();
  } else if (current.kind === 'resize' || current.kind === 'rotate') {
    store.endGesture();
  } else if (current.kind === 'marquee') {
    marqueeRect.value = null;
    void event;
  }
  guides.value = [];
  clearDrag();
}

function onWindowPointerUp(event: PointerEvent): void {
  finishDrag(event);
}

function onWindowPointerCancel(): void {
  const current = drag;
  if (current && (current.kind === 'resize' || current.kind === 'rotate' || (current.kind === 'move' && current.started))) {
    store.cancelGesture();
  }
  guides.value = [];
  marqueeRect.value = null;
  clearDrag();
}

/** 缩放手柄按下 */
function onHandleDown(event: PointerEvent, handle: ResizeHandle): void {
  event.stopPropagation();
  event.preventDefault();
  if (topSelected.value.length !== 1) return;
  const node = topSelected.value[0];
  if (node.locked) return;
  store.finishTextEdit();
  store.beginGesture('调整尺寸');
  drag = {
    kind: 'resize',
    handle,
    nodeId: node.id,
    startClient: { x: event.clientX, y: event.clientY },
    start: { x: node.x, y: node.y, width: node.width, height: node.height, rotation: node.rotation },
    startChildren: node.type === 'group' ? (JSON.parse(JSON.stringify(node.children)) as SceneNode[]) : undefined,
  };
  draggingKind.value = 'resize';
  attachWindowListeners();
}

/** 旋转手柄按下 */
function onRotateDown(event: PointerEvent): void {
  event.stopPropagation();
  event.preventDefault();
  if (topSelected.value.length !== 1) return;
  const node = topSelected.value[0];
  if (node.locked) return;
  store.finishTextEdit();
  store.beginGesture('旋转元素');
  drag = {
    kind: 'rotate',
    nodeId: node.id,
    startClient: { x: event.clientX, y: event.clientY },
    start: { x: node.x, y: node.y, width: node.width, height: node.height, rotation: node.rotation },
  };
  draggingKind.value = 'rotate';
  attachWindowListeners();
}

/** 悬停时更新轮廓提示（requestAnimationFrame 节流） */
function onSurfacePointerMove(event: PointerEvent): void {
  if (drag || spaceDown.value) return;
  if (hoverRaf) return;
  hoverRaf = requestAnimationFrame(() => {
    hoverRaf = 0;
    const page = store.currentPage;
    if (!page) {
      hoverId.value = null;
      return;
    }
    const point = toDesign(event.clientX, event.clientY);
    const hit = hitTestTopLevel(page.nodes, point);
    hoverId.value = hit ? hit.id : null;
  });
}

function onSurfacePointerLeave(): void {
  hoverId.value = null;
}

/** 在分组内按世界坐标查找位于点击位置最靠前的文本子节点 */
function findGroupTextAt(group: GroupNode, point: Point): TextNode | null {
  const rects = collectWorldNodeRects([group]);
  for (let index = rects.length - 1; index >= 0; index -= 1) {
    const rect = rects[index];
    if (rect.node.type !== 'text' || rect.node.locked) continue;
    if (point.x < rect.x || point.x > rect.x + rect.width || point.y < rect.y || point.y > rect.y + rect.height) continue;
    return rect.node;
  }
  return null;
}

/** 双击节点：顶层文本或分组内文本进入行内编辑 */
function onSurfaceDblClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  if (target.closest('.inline-editor')) return;
  const page = store.currentPage;
  if (!page) return;
  const point = toDesign(event.clientX, event.clientY);
  const hit = hitTestTopLevel(page.nodes, point);
  const textNode: TextNode | null = hit?.type === 'text' ? hit : hit?.type === 'group' ? findGroupTextAt(hit, point) : null;
  if (textNode && !textNode.locked) {
    event.preventDefault();
    store.beginTextEdit(textNode.id);
  }
}

// ---------------- 行内文本编辑 ----------------

watch(
  () => store.editingTextId,
  async (id) => {
    if (!id) return;
    await nextTick();
    const el = textareaEl.value;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  },
);

function onTextareaInput(event: Event): void {
  const node = editingNode.value;
  if (!node) return;
  store.updateTextLive(node.id, (event.target as HTMLTextAreaElement).value);
}

function onTextareaKeydown(event: KeyboardEvent): void {
  event.stopPropagation();
  if (event.key === 'Escape' || ((event.ctrlKey || event.metaKey) && event.key === 'Enter')) {
    event.preventDefault();
    store.finishTextEdit();
  }
}

// ---------------- 素材拖入 ----------------

function onDragOver(event: DragEvent): void {
  if (event.dataTransfer?.types.includes('application/x-plc-asset')) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }
}

function onDrop(event: DragEvent): void {
  const payload = event.dataTransfer?.getData('application/x-plc-asset');
  if (!payload) return;
  event.preventDefault();
  let data: { assetId?: string } = {};
  try {
    data = JSON.parse(payload) as { assetId?: string };
  } catch {
    return;
  }
  const asset = store.project?.assets.find((item) => item.id === data.assetId);
  if (!asset) return;
  if (asset.kind !== 'image') {
    toast.warn('音频素材请在旁白或交互动作中选择，不能直接放到画布');
    return;
  }
  const point = toDesign(event.clientX, event.clientY);
  const width = 480;
  const ratio = asset.width && asset.height ? asset.height / asset.width : 0.62;
  const height = Math.round(width * ratio);
  const node = createNode('image', {
    name: asset.name,
    assetId: asset.id,
    fit: 'cover',
    x: Math.round(point.x - width / 2),
    y: Math.round(point.y - height / 2),
    width,
    height,
  });
  store.addNode(node);
  toast.success(`已添加图片「${asset.name}」`);
}

// ---------------- 键盘辅助（空格临时平移） ----------------

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.code === 'Space' && !isTypingTarget(event.target) && !store.editingTextId && !store.isModalOpen) {
    spaceDown.value = true;
  }
}

function onKeyUp(event: KeyboardEvent): void {
  if (event.code === 'Space') spaceDown.value = false;
}

function onBlurWindow(): void {
  spaceDown.value = false;
}

// ---------------- 时间线驱动 ----------------

function stopPlayLoop(): void {
  if (rafPlay !== null) {
    cancelAnimationFrame(rafPlay);
    rafPlay = null;
  }
}

function startPlayLoop(): void {
  stopPlayLoop();
  playLast = performance.now();
  const tick = (now: number): void => {
    if (store.timelineMode !== 'play') {
      rafPlay = null;
      return;
    }
    const dt = Math.min(64, Math.max(0, now - playLast));
    playLast = now;
    store.setPlaybackTime(store.timelineTime + dt);
    rafPlay = requestAnimationFrame(tick);
  };
  rafPlay = requestAnimationFrame(tick);
}

watch(
  () => [store.timelineMode, store.timelineTime] as const,
  ([mode, time]) => {
    if (!stage) return;
    if (mode === 'idle') {
      stopPlayLoop();
      stage.clearTimelinePlayback();
      return;
    }
    if (mode === 'play' && rafPlay === null) startPlayLoop();
    if (mode !== 'play') stopPlayLoop();
    stage.applyTimelineTime(time);
  },
);

watch(
  () => store.clipPreview,
  (preview) => {
    if (!stage) return;
    if (!preview) {
      stage.stopClipPreview();
      return;
    }
    const ok = stage.previewClip(preview.nodeId, preview.clipId);
    if (!ok) {
      store.stopClipPreview();
    }
  },
);

watch(
  () => store.fitToken,
  () => {
    nextTick(() => fitView());
  },
);

watch(
  () => store.contentVersion,
  () => {
    syncStageData();
  },
);

watch(
  () => [store.zoom, store.viewX, store.viewY] as const,
  () => syncStageView(),
);

/** 销毁当前舞台并解绑尺寸观察，供重试与卸载复用 */
function disposeStage(): void {
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (stage) {
    stage.onContextLost = null;
    stage.onContextRestored = null;
    stage.destroy();
    stage = null;
  }
}

/** 为画布容器绑定尺寸观察（仅在舞台成功创建后调用） */
function observeStageSize(wrap: HTMLElement): void {
  if (typeof ResizeObserver === 'undefined') return;
  resizeObserver = new ResizeObserver(() => {
    measureViewport();
  });
  resizeObserver.observe(wrap);
}

/** 初始化舞台，可重复调用以处理初始化失败重试或上下文丢失后的重建 */
async function initStage(): Promise<void> {
  const token = ++stageInitToken;
  disposeStage();
  stageContextLost.value = false;
  stageError.value = '';
  const host = stageHostEl.value;
  const wrap = wrapEl.value;
  if (!host || !wrap) return;

  const support = detectWebGLSupport();
  if (!support.ok) {
    stageError.value = support.message;
    toast.error(`渲染舞台初始化失败：${support.message}`);
    return;
  }

  measureViewport();
  const nextStage = new EditorStage(host);
  nextStage.onContextLost = () => {
    if (token === stageInitToken) stageContextLost.value = true;
  };
  nextStage.onContextRestored = () => {
    if (token === stageInitToken) stageContextLost.value = false;
  };
  try {
    await nextStage.init();
  } catch (error) {
    nextStage.destroy();
    if (token !== stageInitToken || stageUnmounted) return;
    const message = describeRendererInitError(error);
    stageError.value = message;
    toast.error(`渲染舞台初始化失败：${message}`);
    return;
  }
  if (token !== stageInitToken || stageUnmounted) {
    nextStage.destroy();
    return;
  }
  stage = nextStage;
  syncStageView();
  syncStageData();
  observeStageSize(wrap);
  fitView();
}

/** 重新检测并初始化舞台（错误或上下文丢失遮罩按钮使用） */
async function retryStage(): Promise<void> {
  await initStage();
}

onMounted(async () => {
  stageUnmounted = false;
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlurWindow);
  await initStage();
});

onBeforeUnmount(() => {
  stageUnmounted = true;
  stageInitToken += 1;
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
  window.removeEventListener('blur', onBlurWindow);
  stopPlayLoop();
  if (hoverRaf) cancelAnimationFrame(hoverRaf);
  clearDrag();
  disposeStage();
  stageError.value = '';
  stageContextLost.value = false;
});
</script>

<template>
  <div class="canvas-stage" :class="{ 'is-space': spaceDown, [`drag-${draggingKind}`]: !!draggingKind }" ref="wrapEl">
    <div
      class="stage-surface"
      ref="surfaceEl"
      :style="{ cursor: surfaceCursor }"
      @pointerdown="onSurfacePointerDown"
      @pointermove="onSurfacePointerMove"
      @pointerleave="onSurfacePointerLeave"
      @dblclick="onSurfaceDblClick"
      @wheel="onWheel"
      @dragover="onDragOver"
      @drop="onDrop"
    >
      <div class="stage-host" ref="stageHostEl"></div>

      <!-- 选区、悬停轮廓与参考线 -->
      <svg class="stage-svg" aria-hidden="true">
        <polygon v-if="hoverPoly" class="hover-poly" :points="hoverPoly" />
        <polygon
          v-for="poly in selectionPolys"
          :key="poly.id"
          class="sel-poly"
          :class="{ 'is-locked': poly.locked }"
          :points="poly.points"
        />
        <line
          v-if="handles && store.editingTextId !== handles.node.id"
          class="rotate-line"
          :x1="handles.rotateLine.x1"
          :y1="handles.rotateLine.y1"
          :x2="handles.rotateLine.x2"
          :y2="handles.rotateLine.y2"
        />
      </svg>

      <!-- 吸附参考线 -->
      <div v-for="line in guideLines" :key="line.key" class="guide-line" :class="[`is-${line.kind}`, `is-${line.orientation}`]" :style="line.style"></div>

      <!-- 缩放手柄与旋转手柄 -->
      <template v-if="handles">
        <div
          v-for="handle in handles.items"
          :key="handle.id"
          class="resize-handle"
          :class="`handle-${handle.id}`"
          :style="{ left: `${handle.x}px`, top: `${handle.y}px`, cursor: handle.cursor }"
          @pointerdown="onHandleDown($event, handle.id)"
        ></div>
        <div
          class="rotate-handle"
          :style="{ left: `${handles.rotate.x}px`, top: `${handles.rotate.y}px` }"
          title="拖动旋转（按住 Shift 吸附 15°）"
          @pointerdown="onRotateDown"
        >
          <UiIcon name="rotate" :size="13" />
        </div>
        <div
          v-if="store.editingTextId !== handles.node.id && draggingKind === ''"
          class="sel-toolbar"
          :class="{ 'is-below': handles.toolbarBelow }"
          :style="{ left: `${handles.toolbarPos.x}px`, top: `${handles.toolbarPos.y}px` }"
          @pointerdown.stop
        >
          <button
            v-if="handles.node.type === 'text'"
            type="button"
            class="sel-tool-btn"
            title="编辑文字（或双击节点）"
            @click="store.beginTextEdit(handles.node.id)"
          >
            <UiIcon name="edit" :size="14" />
          </button>
          <button type="button" class="sel-tool-btn" title="创建副本（Ctrl+D）" @click="store.duplicateSelected()">
            <UiIcon name="duplicate" :size="14" />
          </button>
          <button type="button" class="sel-tool-btn" title="上移一层（]）" @click="store.reorderNode(handles.node.id, 'forward')">
            <UiIcon name="arrowUp" :size="14" />
          </button>
          <button type="button" class="sel-tool-btn" title="置于顶层（Shift+]）" @click="store.reorderNode(handles.node.id, 'front')">
            <UiIcon name="layers" :size="14" />
          </button>
          <button type="button" class="sel-tool-btn" title="切换锁定" @click="store.toggleNodeLock(handles.node.id)">
            <UiIcon :name="handles.node.locked ? 'lock' : 'unlock'" :size="14" />
          </button>
          <button type="button" class="sel-tool-btn is-danger" title="删除（Delete）" @click="store.deleteSelected()">
            <UiIcon name="trash" :size="14" />
          </button>
        </div>
      </template>

      <!-- 框选矩形 -->
      <div
        v-if="marqueeRect"
        class="marquee"
        :style="{ left: `${marqueeRect.x}px`, top: `${marqueeRect.y}px`, width: `${marqueeRect.width}px`, height: `${marqueeRect.height}px` }"
      ></div>

      <!-- 行内文字编辑 -->
      <textarea
        v-if="editingNode"
        ref="textareaEl"
        class="inline-editor"
        :style="textareaStyle"
        :value="editingNode.text"
        spellcheck="false"
        aria-label="编辑文字内容"
        @input="onTextareaInput"
        @keydown="onTextareaKeydown"
        @blur="store.finishTextEdit()"
        @pointerdown.stop
        @wheel.stop
      ></textarea>

      <!-- 空页面提示 -->
      <div v-if="store.currentPage && store.currentPage.nodes.length === 0" class="canvas-empty-tip">
        <!-- 可添加元素类型图标提示 -->
        <div class="canvas-empty-icons" aria-hidden="true">
          <span class="empty-icon is-text"><UiIcon name="text" :size="15" /></span>
          <span class="empty-icon is-shape"><UiIcon name="shapes" :size="15" /></span>
          <span class="empty-icon is-image"><UiIcon name="image" :size="15" /></span>
        </div>
        <div class="canvas-empty-title">这一页还是空的</div>
        <div class="canvas-empty-desc">从左侧工具栏点击文字、形状或组件即可添加到画布中央，或从左侧「素材」拖入图片。</div>
      </div>
    </div>

    <!-- 缩放与吸附工具条 -->
    <div class="zoom-bar" @pointerdown.stop>
      <button type="button" class="zoom-btn" title="缩小（Ctrl+-）" aria-label="缩小" @click="zoomByFactor(0.85)">
        <UiIcon name="zoomOut" :size="16" />
      </button>
      <button type="button" class="zoom-value" title="恢复 100%" @click="zoomToActual">{{ zoomPercent }}</button>
      <button type="button" class="zoom-btn" title="放大（Ctrl++）" aria-label="放大" @click="zoomByFactor(1.18)">
        <UiIcon name="zoomIn" :size="16" />
      </button>
      <span class="zoom-sep"></span>
      <button type="button" class="zoom-btn" title="适应窗口（Ctrl+0）" aria-label="适应窗口" @click="fitView">
        <UiIcon name="fit" :size="16" />
      </button>
      <span class="zoom-sep"></span>
      <button
        type="button"
        class="zoom-btn snap-btn"
        :class="{ 'is-on': store.snapEnabled }"
        :title="store.snapEnabled ? '已开启吸附对齐，点击关闭' : '已关闭吸附对齐，点击开启'"
        aria-label="切换吸附对齐"
        @click="store.snapEnabled = !store.snapEnabled"
      >
        <UiIcon name="target" :size="16" />
      </button>
    </div>

    <div class="canvas-hint">
      <span>滚轮缩放</span>
      <span>空格 + 拖动平移</span>
      <span>Shift 多选</span>
      <span>Alt 拖动取消吸附</span>
    </div>

    <!-- 初始化失败与 WebGL 上下文丢失提示遮罩 -->
    <div v-if="stageError" class="stage-status-overlay is-error" role="alert">
      <div class="stage-status-card">
        <div class="stage-status-icon">
          <UiIcon name="warning" :size="22" />
        </div>
        <div class="stage-status-title">无法初始化渲染画布</div>
        <p class="stage-status-desc">{{ stageError }}</p>
        <button type="button" class="btn btn-primary" @click="retryStage">重新检测</button>
      </div>
    </div>
    <div v-else-if="stageContextLost" class="stage-status-overlay is-context" role="status" aria-live="polite">
      <div class="stage-status-card">
        <div class="stage-status-icon">
          <UiIcon name="warning" :size="22" />
        </div>
        <div class="stage-status-title">图形上下文暂时中断，正在等待恢复…</div>
        <p class="stage-status-desc">浏览器可能暂时回收了显卡资源。恢复后画面会自动重绘，也可以手动重建画布。</p>
        <button type="button" class="btn btn-primary" @click="retryStage">重建画布</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.canvas-stage {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  background: #e3ebe7;
  overflow: hidden;
  background-image: radial-gradient(rgba(22, 33, 31, 0.08) 1px, transparent 1px);
  background-size: 22px 22px;
}
.stage-surface {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  outline: none;
}
.canvas-stage.is-space .stage-surface {
  cursor: grab;
}
.stage-host {
  position: absolute;
  inset: 0;
}
.stage-host :deep(canvas) {
  position: absolute;
  left: 0;
  top: 0;
  display: block;
}
.stage-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}
.hover-poly {
  fill: none;
  stroke: rgba(29, 92, 84, 0.55);
  stroke-width: 1.2;
  stroke-dasharray: 4 3;
}
.sel-poly {
  fill: rgba(244, 183, 64, 0.06);
  stroke: #e0a21a;
  stroke-width: 1.6;
  vector-effect: non-scaling-stroke;
}
.sel-poly.is-locked {
  stroke: #8fa39d;
  stroke-dasharray: 5 4;
  fill: none;
}
.rotate-line {
  stroke: #e0a21a;
  stroke-width: 1.4;
}
.resize-handle {
  position: absolute;
  width: 11px;
  height: 11px;
  margin-left: -5.5px;
  margin-top: -5.5px;
  border-radius: 3px;
  background: #fff;
  border: 1.8px solid #d99a12;
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.25);
  z-index: 5;
}
.resize-handle:hover {
  background: var(--gold);
}
.rotate-handle {
  position: absolute;
  width: 24px;
  height: 24px;
  margin-left: -12px;
  margin-top: -12px;
  border-radius: 50%;
  background: #fff;
  border: 1.5px solid #d99a12;
  color: #9a6c05;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(14, 27, 28, 0.2);
  cursor: grab;
  z-index: 6;
}
.rotate-handle:hover {
  background: var(--gold);
  color: #2a1c00;
}
.guide-line {
  position: absolute;
  background: var(--coral);
  z-index: 4;
  pointer-events: none;
  opacity: 0.92;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.5);
}
.guide-line.is-canvas {
  background: var(--mint);
  box-shadow: 0 0 0 1px rgba(13, 42, 40, 0.28);
}
.guide-line.is-center {
  background: repeating-linear-gradient(to bottom, var(--gold) 0 4px, transparent 4px 8px);
  box-shadow: none;
}
.guide-line.is-center.is-v {
  background: repeating-linear-gradient(to bottom, var(--gold) 0 4px, transparent 4px 8px);
}
.guide-line.is-center.is-h {
  background: repeating-linear-gradient(to right, var(--gold) 0 4px, transparent 4px 8px);
}
.marquee {
  position: absolute;
  border: 1px solid #1d5c54;
  background: rgba(29, 92, 84, 0.1);
  pointer-events: none;
  z-index: 4;
}
.inline-editor {
  position: absolute;
  z-index: 20;
  resize: none;
  border: 2px solid var(--gold);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.96);
  outline: none;
  overflow: hidden;
  transform-origin: center center;
  box-shadow: 0 8px 24px rgba(14, 27, 28, 0.2);
  box-sizing: border-box;
  white-space: pre-wrap;
  word-break: break-word;
  margin: 0;
}
.sel-toolbar {
  position: absolute;
  transform: translate(-50%, -100%);
  display: flex;
  align-items: center;
  padding: 3px;
  border-radius: 9px;
  background: #102422;
  box-shadow: 0 8px 22px rgba(8, 20, 19, 0.35);
  z-index: 12;
  white-space: nowrap;
}
.sel-toolbar.is-below {
  transform: translate(-50%, 0);
}
.sel-tool-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #d5e5e1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, color 0.14s ease;
}
.sel-tool-btn:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.sel-tool-btn.is-danger:hover {
  background: rgba(255, 122, 89, 0.3);
  color: #ffd8cc;
}
.canvas-empty-tip {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  max-width: 340px;
  padding: 18px 22px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px dashed #b9cbc4;
  text-align: center;
  pointer-events: none;
  backdrop-filter: blur(4px);
}
.canvas-empty-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.canvas-empty-desc {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--muted);
}
.zoom-bar {
  position: absolute;
  right: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  padding: 4px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-1);
  z-index: 8;
}
.zoom-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.zoom-btn:hover {
  background: var(--paper-2);
  color: var(--text);
}
.zoom-btn.is-on {
  background: var(--pine);
  color: #f4b740;
}
.zoom-value {
  min-width: 46px;
  height: 28px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text);
  font-family: var(--font-mono);
  font-size: 12px;
  cursor: pointer;
}
.zoom-value:hover {
  background: var(--paper-2);
}
.zoom-sep {
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: var(--line);
}
.canvas-hint {
  position: absolute;
  left: 16px;
  bottom: 16px;
  display: flex;
  align-items: center;
  font-size: 11px;
  color: rgba(62, 81, 77, 0.72);
  background: rgba(255, 255, 255, 0.72);
  padding: 6px 10px;
  border-radius: 999px;
  pointer-events: none;
  z-index: 7;
  backdrop-filter: blur(3px);
}
.canvas-hint span {
  margin-right: 12px;
}
.canvas-hint span:last-child {
  margin-right: 0;
}
@media (max-width: 1144px) {
  .canvas-hint {
    display: none;
  }
}
@media (max-width: 760px) {
  .zoom-bar {
    right: 8px;
    bottom: 8px;
    padding: 3px;
  }
  .zoom-btn {
    width: 26px;
    height: 26px;
  }
  .zoom-value {
    min-width: 40px;
    height: 26px;
    font-size: 11px;
  }
  .zoom-sep {
    margin: 0 2px;
  }
}
.stage-status-overlay {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(231, 238, 234, 0.84);
  backdrop-filter: blur(3px);
}
.stage-status-overlay.is-error {
  background: rgba(243, 232, 226, 0.88);
}
.stage-status-card {
  width: 100%;
  max-width: 380px;
  padding: 22px 24px;
  border-radius: 14px;
  background: var(--panel);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-2);
  text-align: center;
}
.stage-status-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-bottom: 10px;
  border-radius: 50%;
  background: rgba(244, 183, 64, 0.22);
  color: #8a5d00;
}
.stage-status-overlay.is-error .stage-status-icon {
  background: rgba(255, 122, 89, 0.18);
  color: var(--danger);
}
.stage-status-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.stage-status-desc {
  margin: 8px 0 16px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--muted);
  word-break: break-word;
}
/* 视觉增强：空页提示卡片、玻璃缩放条与点阵舞台层次 */
.canvas-stage {
  background-image: radial-gradient(rgba(22, 33, 31, 0.08) 1px, transparent 1px), radial-gradient(120% 120% at 50% 0%, rgba(255, 255, 255, 0.55), transparent 62%);
}
.canvas-empty-tip {
  max-width: 360px;
  padding: 20px 24px 18px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid var(--line);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 16px 40px rgba(14, 27, 28, 0.14);
  overflow: hidden;
  animation: empty-tip-in 0.18s ease-out;
}
.canvas-empty-tip::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--gold), var(--mint));
}
@keyframes empty-tip-in {
  from { opacity: 0; transform: translate(-50%, calc(-50% + 6px)); }
  to { opacity: 1; transform: translate(-50%, -50%); }
}
.canvas-empty-icons {
  display: flex;
  justify-content: center;
  margin-bottom: 10px;
}
.empty-icon {
  width: 32px;
  height: 32px;
  margin: 0 4px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.empty-icon.is-text {
  background: rgba(244, 183, 64, 0.2);
  color: #8a5b00;
}
.empty-icon.is-shape {
  background: rgba(29, 92, 84, 0.12);
  color: var(--pine);
}
.empty-icon.is-image {
  background: rgba(95, 211, 196, 0.22);
  color: #0d5a51;
}
.canvas-empty-title {
  font-family: var(--font-display);
  font-size: 17px;
  letter-spacing: 0.01em;
}
.canvas-empty-desc {
  color: var(--text-2);
}
.zoom-bar {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.75);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.8) inset, 0 8px 22px rgba(14, 27, 28, 0.14);
  backdrop-filter: blur(10px) saturate(120%);
}
.zoom-btn,
.zoom-value {
  transition: background 0.14s ease, color 0.14s ease;
}
.zoom-btn.is-on {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  color: var(--gold);
}
.canvas-hint {
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 4px 12px rgba(14, 27, 28, 0.08);
  backdrop-filter: blur(8px);
}
.sel-toolbar {
  animation: sel-toolbar-in 0.12s ease-out;
}
@keyframes sel-toolbar-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .canvas-empty-tip,
  .sel-toolbar {
    animation: none;
  }
}
</style>
