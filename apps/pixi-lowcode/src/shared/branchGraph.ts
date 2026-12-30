/**
 * 分支情景图体检（branchGraph）：遍历页面交互与选项中的 gotoPage（page / next / last）、
 * branch 的 then / else 子动作与选择题选项 nextPageId 构图，输出节点、边与告警：
 * 决策页出边 <2、结局 >6、页面不可达、有环无出口、无结局可达分支、兄弟分支时长差 >2×。
 */

import { flattenNodes } from './animation';
import type { Action, Page, Project } from './types';

export type BranchWarningKind =
  | 'decision-few-exits'
  | 'ending-too-many'
  | 'unreachable'
  | 'cycle-no-exit'
  | 'dead-branch'
  | 'duration-skew';

export interface BranchGraphWarning {
  kind: BranchWarningKind;
  /** 关联页面 ID（若有） */
  pageId?: string;
  severity: 'warn' | 'info';
  message: string;
}

export type BranchNodeRole = 'normal' | 'scene' | 'decision' | 'ending';

export interface BranchGraphNode {
  id: string;
  name: string;
  index: number;
  role: BranchNodeRole;
  endingId?: string;
  endingTitle?: string;
  endingTier?: string;
}

export interface BranchGraphEdge {
  from: string;
  to: string;
  /** 触发方式说明（交互事件 / 选项文本 / branch 等） */
  via: string;
  /** 边标签（选项文本等） */
  label?: string;
}

export interface BranchGraphEnding {
  pageId: string;
  endingId: string;
  title: string;
  reachable: boolean;
}

export interface BranchGraphResult {
  nodes: BranchGraphNode[];
  edges: BranchGraphEdge[];
  warnings: BranchGraphWarning[];
  /** 从首页可达的页面 ID */
  reachable: string[];
  /** 不可达页面 ID */
  unreachable: string[];
  endings: BranchGraphEnding[];
  /** 每个决策页出边数 */
  decisionOutDegree: Record<string, number>;
}

/** 深度遍历动作列表：提取 gotoPage 目标与 branch 的 then / else 子动作 */
function collectActions(actions: Action[] | undefined, visit: (action: Action) => void): void {
  if (!Array.isArray(actions)) return;
  for (const action of actions) {
    if (!action) continue;
    visit(action);
    if (action.type === 'branch') {
      collectActions(action.then, visit);
      collectActions(action.else, visit);
    }
  }
}

/** 由页面节点与页面交互收集所有显式跳转边（gotoPage page/next/last 与选项 nextPageId） */
function collectPageEdges(page: Page, pageIndex: number, pages: Page[]): BranchGraphEdge[] {
  const edges: BranchGraphEdge[] = [];
  const pushTarget = (targetIndex: number, via: string, label?: string): void => {
    if (targetIndex < 0 || targetIndex >= pages.length) return;
    const target = pages[targetIndex];
    if (!target || target.id === page.id) return;
    edges.push({ from: page.id, to: target.id, via, ...(label ? { label } : {}) });
  };
  const handleAction = (action: Action, via: string): void => {
    if (action.type !== 'gotoPage') return;
    const mode = action.mode;
    if (mode === 'page') {
      const targetIndex = pages.findIndex((item) => item.id === action.pageId);
      if (targetIndex >= 0) pushTarget(targetIndex, via);
    } else if (mode === 'next') {
      pushTarget(pageIndex + 1, via);
    } else if (mode === 'last') {
      pushTarget(pages.length - 1, via);
    }
  };
  // 页面级交互
  for (const interaction of page.interactions ?? []) {
    if (!interaction || interaction.enabled === false) continue;
    const via = interaction.event;
    collectActions(interaction.actions, (action) => handleAction(action, via));
    collectActions(interaction.elseActions, (action) => handleAction(action, `else:${via}`));
  }
  // 节点级交互（含分组内节点）
  for (const node of flattenNodes(page.nodes ?? [])) {
    for (const interaction of node.interactions ?? []) {
      if (!interaction || interaction.enabled === false) continue;
      const via = `${node.type}:${interaction.event}`;
      collectActions(interaction.actions, (action) => handleAction(action, via));
      collectActions(interaction.elseActions, (action) => handleAction(action, `else:${via}`));
    }
    // 选择题选项跳页（scored:false 情景选择）
    if (node.type === 'quizChoice') {
      for (const option of node.options ?? []) {
        if (!option?.nextPageId) continue;
        const targetIndex = pages.findIndex((item) => item.id === option.nextPageId);
        if (targetIndex >= 0) pushTarget(targetIndex, 'quizOption', option.text);
      }
    }
  }
  // 同一 from/to/via/label 去重
  const seen = new Set<string>();
  return edges.filter((edge) => {
    const key = `${edge.from}|${edge.to}|${edge.via}|${edge.label ?? ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 收集页面可跳转到的去重目标集合 */
function buildAdjacency(edges: BranchGraphEdge[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const edge of edges) {
    const list = map.get(edge.from) ?? [];
    if (!list.includes(edge.to)) list.push(edge.to);
    map.set(edge.from, list);
  }
  return map;
}

/** 从起点出发广度优先得到可达节点集合 */
function reachableFrom(startId: string, adjacency: Map<string, string[]>): Set<string> {
  const visited = new Set<string>();
  const queue: string[] = [startId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    for (const next of adjacency.get(id) ?? []) {
      if (!visited.has(next)) queue.push(next);
    }
  }
  return visited;
}

/** 强连通分量（Tarjan）：用于识别环 */
function stronglyConnected(nodeIds: string[], adjacency: Map<string, string[]>): string[][] {
  let index = 0;
  const indices = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const components: string[][] = [];
  const strongConnect = (id: string): void => {
    indices.set(id, index);
    lowlink.set(id, index);
    index += 1;
    stack.push(id);
    onStack.add(id);
    for (const next of adjacency.get(id) ?? []) {
      if (!indices.has(next)) {
        strongConnect(next);
        lowlink.set(id, Math.min(lowlink.get(id)!, lowlink.get(next)!));
      } else if (onStack.has(next)) {
        lowlink.set(id, Math.min(lowlink.get(id)!, indices.get(next)!));
      }
    }
    if (lowlink.get(id) === indices.get(id)) {
      const component: string[] = [];
      let current: string;
      do {
        current = stack.pop()!;
        onStack.delete(current);
        component.push(current);
      } while (current !== id);
      components.push(component);
    }
  };
  for (const id of nodeIds) {
    if (!indices.has(id)) strongConnect(id);
  }
  return components;
}

/** 计算从某节点到任一结局页的最短页数（不含自身）；无法到达返回 null */
function distanceToEnding(startId: string, adjacency: Map<string, string[]>, endingIds: Set<string>): number | null {
  if (endingIds.has(startId)) return 0;
  const visited = new Set<string>([startId]);
  const queue: { id: string; dist: number }[] = [{ id: startId, dist: 0 }];
  while (queue.length > 0) {
    const { id, dist } = queue.shift()!;
    for (const next of adjacency.get(id) ?? []) {
      if (endingIds.has(next)) return dist + 1;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push({ id: next, dist: dist + 1 });
      }
    }
  }
  return null;
}

/** 计算从起点出发到任一结局的最长路径页数（环由 visiting 保护）；无法到达返回 null */
function longestToEnding(startId: string, adjacency: Map<string, string[]>, endingIds: Set<string>): number | null {
  const memo = new Map<string, number | null>();
  const visiting = new Set<string>();
  const dfs = (id: string): number | null => {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return null;
    visiting.add(id);
    let best: number | null = endingIds.has(id) ? 0 : null;
    for (const next of adjacency.get(id) ?? []) {
      if (next === id) continue;
      const sub = dfs(next);
      if (sub !== null) best = best === null ? sub + 1 : Math.max(best, sub + 1);
    }
    visiting.delete(id);
    memo.set(id, best);
    return best;
  };
  return dfs(startId);
}

/** 体检整个项目的分支情景图 */
export function analyzeBranchGraph(project: Pick<Project, 'pages'>): BranchGraphResult {
  const pages = project.pages ?? [];
  const nodes: BranchGraphNode[] = pages.map((page, index) => {
    const scenario = page.scenario;
    const role: BranchNodeRole = scenario?.role ?? 'normal';
    return {
      id: page.id,
      name: page.name || `第 ${index + 1} 页`,
      index,
      role,
      ...(scenario?.endingId ? { endingId: scenario.endingId } : {}),
      ...(scenario?.endingTitle ? { endingTitle: scenario.endingTitle } : {}),
      ...(scenario?.endingTier ? { endingTier: scenario.endingTier } : {}),
    };
  });
  const edges: BranchGraphEdge[] = [];
  pages.forEach((page, index) => {
    for (const edge of collectPageEdges(page, index, pages)) edges.push(edge);
  });
  const adjacency = buildAdjacency(edges);
  const nodeIds = pages.map((page) => page.id);
  const endingPages = pages.filter((page) => page.scenario?.role === 'ending');
  const endingIdSet = new Set(endingPages.map((page) => page.id));
  const reachableSet = pages.length > 0 ? reachableFrom(pages[0].id, adjacency) : new Set<string>();
  const reachable = nodeIds.filter((id) => reachableSet.has(id));
  const unreachable = nodeIds.filter((id) => !reachableSet.has(id));
  const warnings: BranchGraphWarning[] = [];
  const nameOf = (id: string): string => nodes.find((node) => node.id === id)?.name ?? id;

  // 1) 不可达页面
  nodes.forEach((node, index) => {
    if (index === 0) return;
    if (reachableSet.has(node.id)) return;
    warnings.push({
      kind: 'unreachable',
      pageId: node.id,
      severity: 'warn',
      message: `页面「${node.name}」从首页不可达`,
    });
  });

  // 2) 决策页出边 <2；无结局可达的分支（死路）
  const decisionOutDegree: Record<string, number> = {};
  for (const node of nodes) {
    if (node.role !== 'decision') continue;
    const targets = adjacency.get(node.id) ?? [];
    decisionOutDegree[node.id] = targets.length;
    if (targets.length < 2) {
      warnings.push({
        kind: 'decision-few-exits',
        pageId: node.id,
        severity: 'warn',
        message: `决策页「${node.name}」只有 ${targets.length} 个出口，建议至少 2 个`,
      });
    }
    if (endingIdSet.size > 0) {
      for (const target of targets) {
        if (distanceToEnding(target, adjacency, endingIdSet) === null) {
          warnings.push({
            kind: 'dead-branch',
            pageId: node.id,
            severity: 'warn',
            message: `决策页「${node.name}」的分支「${nameOf(target)}」无法到达任何结局`,
          });
        }
      }
    }
  }

  // 3) 结局数量 > 6
  if (endingPages.length > 6) {
    warnings.push({
      kind: 'ending-too-many',
      severity: 'warn',
      message: `结局数量为 ${endingPages.length} 个，建议合并控制在 6 个以内`,
    });
  }

  // 4) 有环无出口：环内节点均无法到达任何结局（或项目中无结局页时，环即无出口）
  const components = stronglyConnected(nodeIds, adjacency);
  for (const component of components) {
    const isCycle = component.length > 1 || (adjacency.get(component[0]) ?? []).includes(component[0]);
    if (!isCycle) continue;
    const componentSet = new Set(component);
    const anyExit =
      endingIdSet.size > 0
        ? component.some((id) => distanceToEnding(id, adjacency, endingIdSet) !== null)
        : component.some((id) => (adjacency.get(id) ?? []).some((next) => !componentSet.has(next)));
    if (!anyExit) {
      warnings.push({
        kind: 'cycle-no-exit',
        pageId: component[0],
        severity: 'warn',
        message: `分支形成环路且没有出口：${component.map(nameOf).join(' ↔ ')}`,
      });
    }
  }

  // 5) 兄弟分支时长差 > 2×（按到结局的最长路径页数估算；无结局页时按最长路径页数）
  if (endingIdSet.size > 0) {
    for (const node of nodes) {
      if (node.role !== 'decision') continue;
      const targets = adjacency.get(node.id) ?? [];
      const lengths = targets
        .map((target) => longestToEnding(target, adjacency, endingIdSet))
        .filter((value): value is number => value !== null)
        .map((value) => value + 1);
      if (lengths.length < 2) continue;
      const min = Math.min(...lengths);
      const max = Math.max(...lengths);
      if (min > 0 && max > min * 2) {
        warnings.push({
          kind: 'duration-skew',
          pageId: node.id,
          severity: 'info',
          message: `决策页「${node.name}」各分支长度差较大（最短 ${min} 页 / 最长 ${max} 页）`,
        });
      }
    }
  }

  const endings: BranchGraphEnding[] = endingPages.map((page) => ({
    pageId: page.id,
    endingId: page.scenario?.endingId || page.id,
    title: page.scenario?.endingTitle || page.name || '结局',
    reachable: reachableSet.has(page.id),
  }));

  return { nodes, edges, warnings, reachable, unreachable, endings, decisionOutDegree };
}
