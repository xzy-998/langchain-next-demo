/**
 * 必做闭环：继续门禁（Page.gate）与探索完成度（explore.*）的共享纯逻辑。
 * 只拦截默认前进；统计时只计入当前可见的互动节点；缺省 none 时零变化。
 */

import { flattenNodes } from './animation';
import type { GateConfig, SceneNode } from './types';

/** 门禁模式清单（校验与编辑器下拉共用） */
export const GATE_MODES: readonly GateConfig['mode'][] = ['none', 'above', 'allAbove', 'explicit', 'score'];

/** 计入探索完成度的互动节点类型 */
export const ACTIVITY_NODE_TYPES: readonly string[] = [
  'quizChoice',
  'fillBlank',
  'sortable',
  'matching',
  'hotspot',
  'flipCard',
  'tabs',
  'stepper',
  'slider',
];

/** 缺项条目（差项清单展示用） */
export interface GateMissingItem {
  id: string;
  label: string;
}

/** 门禁判定结果 */
export interface GateEvaluation {
  mode: GateConfig['mode'];
  /** score 模式因未启用游戏化或缺少正确率而回退为 allAbove */
  scoreFallback: boolean;
  passed: boolean;
  /** 参与判定的节点总数 */
  total: number;
  /** 已完成数 */
  done: number;
  missing: GateMissingItem[];
  hint: string;
  /** 未通过时的摘要文案（≤3 项 + 共 N 项），通过时为空串 */
  summary: string;
  /** 判定所用的有效模式（可能因回退改变） */
  effectiveMode: GateConfig['mode'];
}

/** 门禁判定输入 */
export interface GateEvaluateOptions {
  gate?: GateConfig | null;
  /** 页面节点（可传原始树，函数内部会展平） */
  nodes: SceneNode[];
  /** 节点当前是否可见（隐藏节点不参与判定） */
  isVisible: (node: SceneNode) => boolean;
  /** 节点是否已完成 */
  isDone: (nodeId: string) => boolean;
  /** 游戏化正确率（0..100）；未启用游戏化时为 null / undefined */
  accuracy?: number | null;
  /** 是否启用游戏化 */
  gameEnabled?: boolean;
  /** 节点展示名（缺省取节点标题 / 题干 / 名称） */
  labelOf?: (node: SceneNode) => string;
}

/** 是否四类判题节点 */
export function isQuestionNodeType(type: SceneNode['type']): boolean {
  return type === 'quizChoice' || type === 'fillBlank' || type === 'sortable' || type === 'matching';
}

/** 是否计入探索完成度的互动节点（find 热点只计目标项，干扰项不算） */
export function isActivityNode(node: SceneNode): boolean {
  if (isQuestionNodeType(node.type)) return true;
  if (node.type === 'hotspot') return node.mode === 'find' && node.isTarget !== false;
  return node.type === 'flipCard' || node.type === 'tabs' || node.type === 'stepper' || node.type === 'slider';
}

/** 收集参与完成度统计的互动节点（可按可见性过滤） */
export function collectActivityNodes(nodes: SceneNode[], isVisible?: (node: SceneNode) => boolean): SceneNode[] {
  return flattenNodes(nodes).filter((node) => isActivityNode(node) && (!isVisible || isVisible(node)));
}

/** 节点缺省展示名：优先标题、题干、提示语，其次节点名称与 ID */
export function defaultActivityLabel(node: SceneNode): string {
  const record = node as unknown as Record<string, unknown>;
  for (const key of ['title', 'question', 'prompt', 'label']) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 24);
  }
  const name = node.name?.trim();
  return name || node.id;
}

/** 生成「还差 N 项」差项清单摘要：最多列出 3 项名称，超出时追加「等，共 N 项」 */
export function formatGateSummary(missing: GateMissingItem[], limit = 3): string {
  if (missing.length === 0) return '';
  const shown = missing.slice(0, Math.max(1, limit)).map((item) => item.label);
  const tail = missing.length > shown.length ? ` 等，共 ${missing.length} 项` : '';
  return `还差 ${missing.length} 项未完成：${shown.join('、')}${tail}`;
}

/**
 * 评估当前页继续门禁：
 * - none/缺省：直接通过；
 * - above：当前可见互动节点至少完成 1 个（无互动节点时放行，避免死锁）；
 * - allAbove：当前可见互动节点全部完成；
 * - explicit：nodeIds 中存在于本页且可见的节点全部完成；
 * - score：游戏化首次正确率 ≥ minScore（缺省 80），未启用游戏化时回退 allAbove。
 */
export function evaluateGate(options: GateEvaluateOptions): GateEvaluation {
  const gate = options.gate;
  const mode: GateConfig['mode'] = gate?.mode ?? 'none';
  const hint = gate?.hint?.trim() ?? '';
  if (!gate || mode === 'none') {
    return { mode, scoreFallback: false, passed: true, total: 0, done: 0, missing: [], hint, summary: '', effectiveMode: mode };
  }
  const labelOf = options.labelOf ?? defaultActivityLabel;
  const hasAccuracy = typeof options.accuracy === 'number' && Number.isFinite(options.accuracy);
  const canScore = mode === 'score' && options.gameEnabled === true && hasAccuracy;
  const scoreFallback = mode === 'score' && !canScore;
  const effectiveMode: GateConfig['mode'] = scoreFallback ? 'allAbove' : mode;

  if (effectiveMode === 'score') {
    const minScore = Math.max(0, Math.min(100, Math.round(gate.minScore ?? 80)));
    const accuracy = Math.max(0, Math.min(100, Math.round(options.accuracy as number)));
    const passed = accuracy >= minScore;
    const missing: GateMissingItem[] = passed
      ? []
      : [{ id: 'game.accuracy', label: `当前正确率 ${accuracy}%，需达到 ${minScore}%` }];
    return {
      mode,
      scoreFallback: false,
      passed,
      total: 1,
      done: passed ? 1 : 0,
      missing,
      hint,
      summary: passed ? '' : `还差 1 项未完成：${missing[0].label}`,
      effectiveMode,
    };
  }

  const visibleNodes = flattenNodes(options.nodes).filter((node) => options.isVisible(node));
  let candidates: SceneNode[];
  if (effectiveMode === 'explicit') {
    const ids = Array.isArray(gate.nodeIds) ? gate.nodeIds : [];
    const seen = new Set<string>();
    candidates = [];
    for (const id of ids) {
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const node = visibleNodes.find((item) => item.id === id);
      if (node) candidates.push(node);
    }
  } else {
    candidates = visibleNodes.filter((node) => isActivityNode(node));
  }

  if (effectiveMode === 'above') {
    const doneNodes = candidates.filter((node) => options.isDone(node.id));
    const passed = candidates.length === 0 ? true : doneNodes.length > 0;
    const missing: GateMissingItem[] = passed
      ? []
      : candidates.map((node) => ({ id: node.id, label: labelOf(node) }));
    return {
      mode,
      scoreFallback,
      passed,
      total: candidates.length,
      done: doneNodes.length,
      missing,
      hint,
      summary: formatGateSummary(missing),
      effectiveMode,
    };
  }

  // allAbove / explicit（以及 score 回退）
  const missingNodes = candidates.filter((node) => !options.isDone(node.id));
  const done = candidates.length - missingNodes.length;
  const passed = missingNodes.length === 0;
  const missing: GateMissingItem[] = missingNodes.map((node) => ({ id: node.id, label: labelOf(node) }));
  return {
    mode,
    scoreFallback,
    passed,
    total: candidates.length,
    done,
    missing,
    hint,
    summary: formatGateSummary(missing),
    effectiveMode,
  };
}

/** 生成探索完成度只读变量表：explore.count / explore.total / explore.all / explore.<nodeId> */
export function buildExploreVariables(
  nodes: SceneNode[],
  isDone: (nodeId: string) => boolean,
  isVisible?: (node: SceneNode) => boolean,
): Record<string, string> {
  const visibleActivities = collectActivityNodes(nodes, isVisible);
  let done = 0;
  for (const node of visibleActivities) {
    if (isDone(node.id)) done += 1;
  }
  const total = visibleActivities.length;
  const vars: Record<string, string> = {
    'explore.count': String(done),
    'explore.total': String(total),
    'explore.all': total > 0 && done >= total ? '1' : '0',
  };
  for (const node of collectActivityNodes(nodes)) {
    vars[`explore.${node.id}`] = isDone(node.id) ? '1' : '0';
  }
  return vars;
}

/** 当前页探索完成度跟踪器（按页重置；重复标记同节点幂等） */
export class ActivityProgressTracker {
  private done = new Set<string>();

  reset(): void {
    this.done.clear();
  }

  /** 标记节点完成；返回是否为本次新增 */
  markDone(nodeId: string): boolean {
    if (!nodeId || this.done.has(nodeId)) return false;
    this.done.add(nodeId);
    return true;
  }

  isDone(nodeId: string): boolean {
    return this.done.has(nodeId);
  }

  doneIds(): string[] {
    return [...this.done];
  }

  /** 统计一组节点的完成数量（可传入可见性过滤，与门禁 / explore.total 口径一致） */
  counts(nodes: SceneNode[], isVisible?: (node: SceneNode) => boolean): { total: number; done: number; all: boolean } {
    const ids = new Set(collectActivityNodes(nodes, isVisible).map((node) => node.id));
    let done = 0;
    for (const id of ids) if (this.done.has(id)) done += 1;
    return { total: ids.size, done, all: ids.size > 0 && done >= ids.size };
  }
}
