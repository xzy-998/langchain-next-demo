/**
 * 编辑场景快照与增量变更判断（纯逻辑，可独立进行 Node 测试）。
 * 通过对比页面结构、节点内容签名与几何状态，决定舞台应当忽略、仅刷新节点变换还是整页重建。
 */

import type { Project } from '@/shared/types';

export interface NodeGeometryState {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
}

export interface NodeSceneSnapshot {
  id: string;
  type: string;
  parentId: string | null;
  depth: number;
  /** 在页面绘制顺序（深度优先展开）中的位置 */
  order: number;
  geometry: NodeGeometryState;
  /** 排除 children、alt、animations 与几何字段后的自身内容签名 */
  ownSignature: string;
  /** 动画片段配置签名：单独比较，变化时仅刷新动画调度器，无需重建整页场景 */
  animationsSignature: string;
  /** 图片替代文本单独记录，变化时无需重建场景 */
  alt: string;
}

export interface PageSceneSnapshot {
  pageId: string;
  canvasWidth: number;
  canvasHeight: number;
  backgroundSignature: string;
  nodes: NodeSceneSnapshot[];
}

export type SceneChangeMode = 'none' | 'refresh' | 'rebuild';

export interface SceneChangeResult {
  mode: SceneChangeMode;
  changedIds: string[];
}

/**
 * 纯变换几何字段：变化时只需刷新节点位置/变换，不重建节点内容。
 * width/height 会改变文本排版、形状路径与图片尺寸，必须走重建，因此不在此列表中。
 */
const GEOMETRY_KEYS = [
  'x',
  'y',
  'rotation',
  'scaleX',
  'scaleY',
  'opacity',
  'visible',
  'locked',
] as const;

/** 不参与自身内容签名的字段（纯变换几何、子节点、动画与图片 alt 单独比较；宽高参与内容签名以触发重建） */
const SIGNATURE_EXCLUDED = new Set<string>(['children', 'alt', 'animations', ...GEOMETRY_KEYS]);

interface SnapshotNodeLike {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  alt?: string;
  children?: SnapshotNodeLike[];
  [key: string]: unknown;
}

/** 按固定键序序列化任意值，保证同一份数据生成稳定签名 */
function stableStringify(value: unknown): string {
  if (value === undefined) return 'undefined';
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : stableStringify(item))).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const parts: string[] = [];
  for (const key of keys) {
    const item = record[key];
    if (item === undefined || typeof item === 'function' || typeof item === 'symbol') continue;
    parts.push(`${JSON.stringify(key)}:${stableStringify(item)}`);
  }
  return `{${parts.join(',')}}`;
}

/** 提取节点的几何与显隐状态 */
function geometryOf(node: SnapshotNodeLike): NodeGeometryState {
  return {
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
    rotation: node.rotation,
    scaleX: node.scaleX,
    scaleY: node.scaleY,
    opacity: node.opacity,
    visible: node.visible,
    locked: node.locked,
  };
}

/** 生成节点自身内容签名：忽略 children、alt 与几何字段，其余字段按稳定键序序列化 */
function ownSignatureOf(node: SnapshotNodeLike): string {
  const rest: Record<string, unknown> = {};
  for (const key of Object.keys(node)) {
    if (SIGNATURE_EXCLUDED.has(key)) continue;
    rest[key] = node[key];
  }
  return stableStringify(rest);
}

/** 递归收集节点快照，保持深度优先绘制顺序并记录父子关系 */
function collectNodeSnapshots(
  nodes: SnapshotNodeLike[] | undefined,
  parentId: string | null,
  depth: number,
  out: NodeSceneSnapshot[],
): void {
  if (!nodes) return;
  for (const node of nodes) {
    out.push({
      id: node.id,
      type: node.type,
      parentId,
      depth,
      order: out.length,
      geometry: geometryOf(node),
      ownSignature: ownSignatureOf(node),
      animationsSignature: stableStringify(node.animations ?? []),
      alt: typeof node.alt === 'string' ? node.alt : '',
    });
    if (node.type === 'group') {
      collectNodeSnapshots(node.children, node.id, depth + 1, out);
    }
  }
}

/** 读取节点的几何与显隐状态，供拖拽过程中同步快照使用 */
export function captureNodeGeometry(node: unknown): NodeGeometryState {
  return geometryOf(node as SnapshotNodeLike);
}

/** 捕获页面场景快照：页面标识、画布尺寸、背景签名与全部节点的结构/内容/几何信息 */
export function capturePageSnapshot(page: { id: string; background: unknown; nodes: unknown[] }, project: Project): PageSceneSnapshot {
  const nodes: NodeSceneSnapshot[] = [];
  collectNodeSnapshots(page.nodes as SnapshotNodeLike[], null, 0, nodes);
  return {
    pageId: page.id,
    canvasWidth: project.canvas.width,
    canvasHeight: project.canvas.height,
    backgroundSignature: stableStringify(page.background),
    nodes,
  };
}

/** 比较两份几何状态是否完全一致（pure geometry） */
function sameGeometry(a: NodeGeometryState, b: NodeGeometryState): boolean {
  for (const key of GEOMETRY_KEYS) {
    if (!Object.is(a[key], b[key])) return false;
  }
  return true;
}

/**
 * 对比前后快照并给出处理方式：
 * - rebuild：页面切换、画布尺寸/背景变化、节点增删/重排/层级或类型变化、宽高或节点内容签名变化；
 * - refresh：仅部分节点位置/旋转/缩放/透明度或显隐/锁定变化，可按 ID 增量刷新；仅动画片段变化时重建动画调度器；
 * - none：无可见变化（含仅图片 alt 变化）。
 */
export function classifySceneChange(prev: PageSceneSnapshot | null, next: PageSceneSnapshot): SceneChangeResult {
  if (!prev) return { mode: 'rebuild', changedIds: [] };
  if (
    prev.pageId !== next.pageId ||
    prev.canvasWidth !== next.canvasWidth ||
    prev.canvasHeight !== next.canvasHeight ||
    prev.backgroundSignature !== next.backgroundSignature
  ) {
    return { mode: 'rebuild', changedIds: [] };
  }
  if (prev.nodes.length !== next.nodes.length) return { mode: 'rebuild', changedIds: [] };

  const count = next.nodes.length;
  for (let index = 0; index < count; index += 1) {
    const before = prev.nodes[index];
    const after = next.nodes[index];
    if (
      before.id !== after.id ||
      before.type !== after.type ||
      before.parentId !== after.parentId ||
      before.depth !== after.depth ||
      before.order !== after.order
    ) {
      return { mode: 'rebuild', changedIds: [] };
    }
  }

  const changedIds: string[] = [];
  let animationsChanged = false;
  for (let index = 0; index < count; index += 1) {
    const before = prev.nodes[index];
    const after = next.nodes[index];
    if (before.ownSignature !== after.ownSignature) return { mode: 'rebuild', changedIds: [] };
    if (before.animationsSignature !== after.animationsSignature) animationsChanged = true;
    if (!sameGeometry(before.geometry, after.geometry)) changedIds.push(after.id);
  }

  // 仅动画片段或几何变化时走增量刷新：重建动画调度器即可，避免调整关键帧时整页重建
  if (changedIds.length > 0 || animationsChanged) return { mode: 'refresh', changedIds };
  return { mode: 'none', changedIds: [] };
}
