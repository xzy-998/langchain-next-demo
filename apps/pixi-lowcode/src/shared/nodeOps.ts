/**
 * 节点树操作：查找、深拷贝（重映射 ID）、成组/解组与删除。
 * 这些操作直接产出新的节点数组或节点对象，由编辑器状态层写回项目。
 */

import { flattenNodes } from './animation';
import { createNode } from './defaults';
import { createId } from './ids';
import type {
  Action,
  AnimationClip,
  GroupNode,
  Interaction,
  Page,
  SceneNode,
} from './types';

export interface NodeLocation {
  node: SceneNode;
  /** 节点所在的数组（顶层 nodes 或某个分组的 children） */
  list: SceneNode[];
  index: number;
  parent: GroupNode | null;
}

/** 深度优先查找节点并返回其所在数组与父分组 */
export function locateNode(nodes: SceneNode[], id: string, parent: GroupNode | null = null): NodeLocation | null {
  for (let index = 0; index < nodes.length; index += 1) {
    const node = nodes[index];
    if (node.id === id) return { node, list: nodes, index, parent };
    if (node.type === 'group') {
      const found = locateNode(node.children, id, node);
      if (found) return found;
    }
  }
  return null;
}

/** 按 ID 查找节点 */
export function findNode(nodes: SceneNode[], id: string): SceneNode | null {
  return locateNode(nodes, id)?.node ?? null;
}

function cloneAnimationsWithNewIds(clips: AnimationClip[]): AnimationClip[] {
  const seen = new Map<string, string>();
  return clips.map((clip) => {
    const id = seen.get(clip.id) ?? createId('a');
    seen.set(clip.id, id);
    return {
      ...clip,
      id,
      keyframes: clip.keyframes.map((frame) => ({ time: frame.time, props: { ...frame.props } })),
    };
  });
}

/** 深拷贝动作列表并重映射其引用的节点与页面 ID，递归处理 branch 的 then/else */
function cloneActions(actions: Action[], idMap: Map<string, string>): Action[] {
  return actions.map((action) => {
    if (action.type === 'branch') {
      return {
        ...action,
        id: createId('ac'),
        condition: { ...action.condition },
        then: cloneActions(action.then, idMap),
        else: cloneActions(action.else, idMap),
      };
    }
    const copy = { ...action, id: createId('ac') } as Action;
    if ('nodeId' in copy && copy.nodeId) {
      copy.nodeId = idMap.get(copy.nodeId) ?? copy.nodeId;
    }
    if (copy.type === 'gotoPage' && copy.pageId) {
      copy.pageId = idMap.get(copy.pageId) ?? copy.pageId;
    }
    return copy;
  });
}

/** 深拷贝交互列表，重映射动作中指向被复制对象的引用 */
export function cloneInteractions(interactions: Interaction[], idMap: Map<string, string>): Interaction[] {
  return interactions.map((interaction) => ({
    ...interaction,
    id: createId('i'),
    condition: interaction.condition ? { ...interaction.condition } : null,
    actions: cloneActions(interaction.actions, idMap),
  }));
}

/** 递归重映射单个动作中指向旧节点的引用（含 branch 的 then/else） */
function remapActionReferences(action: Action, idMap: Map<string, string>): void {
  if (action.type === 'branch') {
    action.then.forEach((child) => remapActionReferences(child, idMap));
    action.else.forEach((child) => remapActionReferences(child, idMap));
    return;
  }
  if ('nodeId' in action && action.nodeId) {
    const mapped = idMap.get(action.nodeId);
    if (mapped) action.nodeId = mapped;
  }
}

/** 克隆全部完成后补全交互引用：把已复制子树中仍指向旧节点 ID 的动作改到新 ID（处理前向引用） */
export function remapClonedReferences(nodes: SceneNode[], idMap: Map<string, string>): void {
  const visit = (node: SceneNode): void => {
    for (const interaction of node.interactions) {
      for (const action of interaction.actions) {
        remapActionReferences(action, idMap);
      }
    }
    if (node.type === 'group') node.children.forEach(visit);
  };
  nodes.forEach(visit);
}

/** 深拷贝节点树，为所有节点、动画、交互生成新 ID，并按需偏移位置 */
export function cloneNodeDeep(node: SceneNode, idMap: Map<string, string>, offsetX = 0, offsetY = 0): SceneNode {
  const newId = createId('n');
  idMap.set(node.id, newId);
  const copy = {
    ...node,
    id: newId,
    x: node.x + offsetX,
    y: node.y + offsetY,
    shadow: { ...node.shadow },
    filters: { ...node.filters },
    animations: cloneAnimationsWithNewIds(node.animations),
    interactions: cloneInteractions(node.interactions, idMap),
  } as SceneNode;

  if (copy.type === 'group') {
    const source = node as GroupNode;
    copy.children = source.children.map((child) => cloneNodeDeep(child, idMap, 0, 0));
  }
  // 复制节点后，把内部文本等不影响结构的嵌套对象做一层隔离，避免后续编辑串改原节点
  if (copy.type === 'text') {
    copy.style = { ...copy.style };
    copy.background = { ...copy.background };
    if (copy.counter) copy.counter = { ...copy.counter };
  } else if (copy.type === 'shape') {
    copy.fill = { ...copy.fill };
    copy.stroke = { ...copy.stroke };
  } else if (copy.type === 'image') {
    copy.border = { ...copy.border };
  } else if (copy.type === 'icon') {
    copy.background = { ...copy.background };
  } else if (copy.type === 'button') {
    copy.style = { ...copy.style };
  } else if (copy.type === 'chart') {
    copy.categories = [...copy.categories];
    copy.series = copy.series.map((item) => ({ ...item, values: [...item.values] }));
    copy.options = { ...copy.options, palette: [...copy.options.palette] };
  } else if (copy.type === 'table') {
    copy.columns = [...copy.columns];
    copy.rows = copy.rows.map((row) => [...row]);
    copy.columnWeights = [...copy.columnWeights];
    copy.style = { ...copy.style };
  } else if (copy.type === 'hotspot') {
    copy.tip = copy.tip;
  } else if (copy.type === 'flipCard') {
    copy.front = { ...copy.front };
    copy.back = { ...copy.back };
  } else if (copy.type === 'quizChoice') {
    copy.options = copy.options.map((item) => ({ ...item, id: createId('opt') }));
    copy.style = { ...copy.style };
  } else if (copy.type === 'tabs') {
    copy.items = copy.items.map((item) => ({ ...item, id: createId('tab') }));
    copy.style = { ...copy.style };
  } else if (copy.type === 'timer') {
    copy.style = { ...copy.style };
  } else if (copy.type === 'effect') {
    copy.colors = [...copy.colors];
  } else if (copy.type === 'stepper') {
    copy.steps = copy.steps.map((step) => ({ ...step, id: createId('step') }));
    copy.style = { ...copy.style };
  } else if (copy.type === 'codeBlock') {
    copy.highlightLines = [...copy.highlightLines];
    copy.style = { ...copy.style };
  } else if (copy.type === 'fillBlank') {
    copy.blanks = copy.blanks.map((blank) => ({
      ...blank,
      id: createId('blank'),
      answers: [...blank.answers],
    }));
    copy.style = { ...copy.style };
  } else if (copy.type === 'sortable') {
    const itemIdMap = new Map<string, string>();
    copy.items = copy.items.map((item) => {
      const id = createId('sort');
      itemIdMap.set(item.id, id);
      return { ...item, id };
    });
    // 排序答案同步映射到复制后的条目 ID，并过滤掉已不存在的旧 ID
    copy.correctOrder = copy.correctOrder
      .map((id) => itemIdMap.get(id))
      .filter((id): id is string => typeof id === 'string');
    copy.style = { ...copy.style };
  } else if (copy.type === 'matching') {
    copy.pairs = copy.pairs.map((pair) => ({ ...pair, id: createId('pair') }));
    copy.style = { ...copy.style };
  }
  // 判题行为里的提示数组单独复制，避免复制节点与原节点共享同一数组
  if (copy.type === 'quizChoice' || copy.type === 'fillBlank' || copy.type === 'sortable' || copy.type === 'matching') {
    if (copy.behavior) copy.behavior = { ...copy.behavior, hints: [...(copy.behavior.hints ?? [])] };
  }
  remapClonedReferences([copy], idMap);
  return copy;
}

/** 复制节点并整体偏移，可用于 Ctrl+D 或跨页面粘贴 */
export function duplicateNode(node: SceneNode, offsetX = 28, offsetY = 28): SceneNode {
  const idMap = new Map<string, string>();
  return cloneNodeDeep(node, idMap, offsetX, offsetY);
}

/** 复制整页：页面、节点与交互引用全部重映射到新 ID */
export function clonePage(page: Page, name?: string): Page {
  const idMap = new Map<string, string>();
  const newPageId = createId('p');
  idMap.set(page.id, newPageId);
  const nodes = page.nodes.map((node) => cloneNodeDeep(node, idMap, 0, 0));
  remapClonedReferences(nodes, idMap);
  return {
    ...page,
    id: newPageId,
    name: name ?? `${page.name} 副本`,
    background: { ...page.background },
    transition: { ...page.transition },
    nodes,
    interactions: cloneInteractions(page.interactions, idMap),
    narration: page.narration ? { ...page.narration } : null,
    // 页面级扩展字段逐层复制，复制出的页面与原页面互不影响
    ...(page.beat
      ? {
          beat: {
            ...page.beat,
            ...(page.beat.heroNodeIds ? { heroNodeIds: [...page.beat.heroNodeIds] } : {}),
          },
        }
      : {}),
    ...(page.guide
      ? {
          guide: {
            ...page.guide,
            steps: page.guide.steps.map((step) => ({ ...step, trigger: { ...step.trigger } })),
          },
        }
      : {}),
    ...(page.chapter ? { chapter: { ...page.chapter } } : {}),
    ...(page.gameHooks
      ? {
          gameHooks: page.gameHooks.map((hook) => ({
            ...hook,
            condition: hook.condition ? { ...hook.condition } : null,
            actions: cloneActions(hook.actions, idMap),
          })),
        }
      : {}),
  };
}

function boundsOfNodes(nodes: SceneNode[]): { x: number; y: number; width: number; height: number } {
  if (nodes.length === 0) return { x: 0, y: 0, width: 200, height: 120 };
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const node of nodes) {
    const rad = (node.rotation * Math.PI) / 180;
    const cx = node.x + node.width / 2;
    const cy = node.y + node.height / 2;
    const halfW = (Math.abs(Math.cos(rad)) * node.width + Math.abs(Math.sin(rad)) * node.height) / 2;
    const halfH = (Math.abs(Math.sin(rad)) * node.width + Math.abs(Math.cos(rad)) * node.height) / 2;
    minX = Math.min(minX, cx - halfW);
    minY = Math.min(minY, cy - halfH);
    maxX = Math.max(maxX, cx + halfW);
    maxY = Math.max(maxY, cy + halfH);
  }
  return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
}

/** 把当前页面选中的顶层节点合并为一个分组，分组放在原先最靠上节点的位置 */
export function groupSelection(nodes: SceneNode[], ids: string[]): { nodes: SceneNode[]; group: GroupNode | null } {
  const idSet = new Set(ids);
  const selected = nodes.filter((node) => idSet.has(node.id));
  if (selected.length < 2) return { nodes, group: null };
  const box = boundsOfNodes(selected);
  const children = selected.map((node) => ({
    ...node,
    x: node.x - box.x,
    y: node.y - box.y,
  }));
  const group = createNode('group', {
    name: '分组',
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height,
    children,
  }) as GroupNode;
  let insertAt = -1;
  const remaining: SceneNode[] = [];
  nodes.forEach((node, index) => {
    if (idSet.has(node.id)) {
      insertAt = index;
    } else {
      remaining.push(node);
    }
  });
  // 原先的被选节点索引已变化，按“剩下未选中且原索引小于最高被选索引”的数量计算插入位置
  let targetIndex = 0;
  let seenSelected = 0;
  for (let index = 0; index < nodes.length; index += 1) {
    if (idSet.has(nodes[index].id)) {
      seenSelected += 1;
      if (index === insertAt) break;
    } else {
      targetIndex += 1;
    }
  }
  if (seenSelected === 0) targetIndex = remaining.length;
  remaining.splice(Math.min(targetIndex, remaining.length), 0, group);
  return { nodes: remaining, group };
}

/** 按宽高比例缩放分组内子节点（含嵌套分组）：用于拖拽分组缩放手柄时同步更新内部布局 */
export function scaleGroupChildren(children: SceneNode[], sx: number, sy: number): SceneNode[] {
  return children.map((child) => {
    const next = {
      ...child,
      x: Math.round(child.x * sx * 100) / 100,
      y: Math.round(child.y * sy * 100) / 100,
      width: Math.max(8, Math.round(child.width * sx)),
      height: Math.max(8, Math.round(child.height * sy)),
    } as SceneNode;
    if (next.type === 'group' && child.type === 'group') {
      next.children = scaleGroupChildren(child.children, sx, sy);
    }
    return next;
  });
}

/** 解散分组：把子节点按分组当前缩放、旋转、透明度换算回页面绝对坐标 */
export function ungroupNode(nodes: SceneNode[], groupId: string): SceneNode[] {
  const result: SceneNode[] = [];
  for (const node of nodes) {
    if (node.id !== groupId || node.type !== 'group') {
      result.push(node);
      continue;
    }
    const gcx = node.x + node.width / 2;
    const gcy = node.y + node.height / 2;
    const rad = (node.rotation * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    for (const child of node.children) {
      const localCx = (child.x + child.width / 2 - node.width / 2) * node.scaleX;
      const localCy = (child.y + child.height / 2 - node.height / 2) * node.scaleY;
      const worldCx = gcx + localCx * cos - localCy * sin;
      const worldCy = gcy + localCx * sin + localCy * cos;
      const merged: SceneNode = {
        ...child,
        x: worldCx - child.width / 2,
        y: worldCy - child.height / 2,
        rotation: child.rotation + node.rotation,
        scaleX: child.scaleX * node.scaleX,
        scaleY: child.scaleY * node.scaleY,
        skewX: child.skewX + node.skewX,
        skewY: child.skewY + node.skewY,
        opacity: Math.max(0, Math.min(1, child.opacity * node.opacity)),
        visible: child.visible && node.visible,
      } as SceneNode;
      result.push(merged);
    }
  }
  return result;
}

/** 从节点树中移除指定节点，返回新的顶层数组 */
export function removeNode(nodes: SceneNode[], id: string): SceneNode[] {
  const result: SceneNode[] = [];
  for (const node of nodes) {
    if (node.id === id) continue;
    if (node.type === 'group') {
      result.push({ ...node, children: removeNode(node.children, id) });
    } else {
      result.push(node);
    }
  }
  return result;
}

/** 统计页面内的节点总数（含分组子节点） */
export function countNodes(nodes: SceneNode[]): number {
  return flattenNodes(nodes).length;
}

// ---------------- 分组世界坐标换算 ----------------

/** 二维仿射矩阵 [a, b, c, d, e, f]，把局部坐标映射到页面坐标 */
type Affine = [number, number, number, number, number, number];

const IDENTITY_AFFINE: Affine = [1, 0, 0, 1, 0, 0];

/** 组合两个仿射矩阵：先应用 right，再应用 left */
function multiplyAffine(left: Affine, right: Affine): Affine {
  return [
    left[0] * right[0] + left[2] * right[1],
    left[1] * right[0] + left[3] * right[1],
    left[0] * right[2] + left[2] * right[3],
    left[1] * right[2] + left[3] * right[3],
    left[0] * right[4] + left[2] * right[5] + left[4],
    left[1] * right[4] + left[3] * right[5] + left[5],
  ];
}

/** 把点按仿射矩阵变换到页面坐标 */
function applyAffine(matrix: Affine, x: number, y: number): { x: number; y: number } {
  return {
    x: matrix[0] * x + matrix[2] * y + matrix[4],
    y: matrix[1] * x + matrix[3] * y + matrix[5],
  };
}

/** 分组局部坐标到父坐标的仿射矩阵：以分组中心为支点应用缩放与旋转，再平移到分组位置 */
function groupAffine(group: GroupNode): Affine {
  const rad = (group.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const sx = group.scaleX || 1;
  const sy = group.scaleY || 1;
  const cx = group.width / 2;
  const cy = group.height / 2;
  const a = cos * sx;
  const b = sin * sx;
  const c = -sin * sy;
  const d = cos * sy;
  return [a, b, c, d, group.x + cx - (a * cx + c * cy), group.y + cy - (b * cx + d * cy)];
}

export interface WorldNodeRect {
  node: SceneNode;
  /** 页面绝对坐标下的左上角与宽高（含分组偏移、缩放与旋转后的包围盒） */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 含祖先分组叠加后的累计不透明度 */
  opacity: number;
}

/**
 * 深度遍历页面节点并计算每个可见节点的世界坐标矩形，供缩略图等需要真实位置的功能使用。
 * 隐藏的分组及其子节点会被跳过，旋转后的子节点取轴对齐包围盒。
 */
export function collectWorldNodeRects(
  nodes: SceneNode[],
  parent: Affine = IDENTITY_AFFINE,
  parentOpacity = 1,
): WorldNodeRect[] {
  const result: WorldNodeRect[] = [];
  for (const node of nodes) {
    if (!node.visible) continue;
    const corners = [
      applyAffine(parent, node.x, node.y),
      applyAffine(parent, node.x + node.width, node.y),
      applyAffine(parent, node.x + node.width, node.y + node.height),
      applyAffine(parent, node.x, node.y + node.height),
    ];
    const minX = Math.min(...corners.map((point) => point.x));
    const minY = Math.min(...corners.map((point) => point.y));
    const maxX = Math.max(...corners.map((point) => point.x));
    const maxY = Math.max(...corners.map((point) => point.y));
    const opacity = parentOpacity * (node.opacity ?? 1);
    result.push({ node, x: minX, y: minY, width: maxX - minX, height: maxY - minY, opacity });
    if (node.type === 'group') {
      result.push(...collectWorldNodeRects(node.children, multiplyAffine(parent, groupAffine(node)), opacity));
    }
  }
  return result;
}

export interface NodeWorldPlacement {
  /** 节点中心在页面坐标中的位置 */
  centerX: number;
  centerY: number;
  /** 应用祖先分组缩放后的宽高 */
  width: number;
  height: number;
  /** 祖先分组旋转与节点自身旋转叠加后的角度（度） */
  rotation: number;
}

/**
 * 计算任意节点的世界坐标位置与尺寸，用于分组内文字的行内编辑等场景。
 * 节点不存在时返回 null。
 */
export function resolveNodeWorldPlacement(nodes: SceneNode[], id: string): NodeWorldPlacement | null {
  const walk = (list: SceneNode[], parent: Affine): NodeWorldPlacement | null => {
    for (const node of list) {
      if (node.id === id) {
        const center = applyAffine(parent, node.x + node.width / 2, node.y + node.height / 2);
        const scaleX = Math.hypot(parent[0], parent[1]) || 1;
        const scaleY = Math.hypot(parent[2], parent[3]) || 1;
        const parentRotation = (Math.atan2(parent[1], parent[0]) * 180) / Math.PI;
        return {
          centerX: center.x,
          centerY: center.y,
          width: node.width * scaleX,
          height: node.height * scaleY,
          rotation: node.rotation + parentRotation,
        };
      }
      if (node.type === 'group') {
        const found = walk(node.children, multiplyAffine(parent, groupAffine(node)));
        if (found) return found;
      }
    }
    return null;
  };
  return walk(nodes, IDENTITY_AFFINE);
}

/** 生成用于条件判断与动作目标的扁平节点选项 */
export function listNodeOptions(nodes: SceneNode[]): { id: string; label: string; type: SceneNode['type'] }[] {
  return flattenNodes(nodes).map((node) => ({
    id: node.id,
    label: node.name,
    type: node.type,
  }));
}
