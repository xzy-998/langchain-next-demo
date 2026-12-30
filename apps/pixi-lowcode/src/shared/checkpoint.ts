/**
 * 自动暂停检查点（Page.checkpoints）的共享纯状态机：IDLE → APPROACHING → PAUSED → ANSWERED → RESUMED。
 * 不依赖 DOM，可被 handleTick 驱动，也可在 Node 单元测试中直接验证时间窗、去重与重试。
 */

import type { CheckpointConfig, Id, Page } from './types';

/** 检查点阶段 */
export type CheckpointPhase = 'idle' | 'approaching' | 'paused' | 'answered' | 'resumed' | 'skipped';

/** 单个检查点运行时状态 */
export interface CheckpointState {
  id: Id;
  phase: CheckpointPhase;
  /** 已使用的重试次数 */
  retriesUsed: number;
  /** 是否答对（未作答为 undefined） */
  correct?: boolean;
}

/** 计划项：已解析出触发时刻的检查点 */
export interface CheckpointPlanItem {
  id: Id;
  config: CheckpointConfig;
  /** 页面入场后到达该毫秒数时触发 */
  triggerMs: number;
  /** 预脉冲提前量（毫秒） */
  preCueMs: number;
  pauseMode: CheckpointConfig['pauseMode'];
}

/** 入场动画轨道信息（与 animator.scheduleItems 结构兼容） */
export interface CheckpointScheduleItem {
  nodeId: string;
  nodeName?: string;
  clip: { id: string };
  start?: number;
  end: number;
}

/** 默认预脉冲提前量（毫秒） */
export const DEFAULT_PRE_CUE_MS = 2000;

/** 一次 tick 产生的阶段事件：预脉冲与触发 */
export interface CheckpointTickResult {
  preCue: CheckpointPlanItem[];
  trigger: CheckpointPlanItem[];
}

/** 答完一道检查点题后的判定结果 */
export type CheckpointAnswerResult = 'retry' | 'passed' | 'failed';

/** 解析检查点触发时刻：atMs 优先；afterClip 匹配轨道节点/片段/名称的结束时刻；否则无法触发返回 null */
export function resolveCheckpointTriggerMs(
  cp: Pick<CheckpointConfig, 'atMs' | 'afterClip'>,
  schedule: CheckpointScheduleItem[] = [],
  enterTotal = 0,
): number | null {
  if (typeof cp.atMs === 'number' && Number.isFinite(cp.atMs) && cp.atMs >= 0) {
    return Math.round(cp.atMs);
  }
  const key = (cp.afterClip ?? '').trim();
  if (!key) return null;
  const match = schedule.find((item) => item.clip.id === key || item.nodeId === key || item.nodeName === key);
  if (match && Number.isFinite(match.end)) return Math.max(0, Math.round(match.end));
  const total = Number.isFinite(enterTotal) ? enterTotal : 0;
  return Math.max(0, Math.round(total));
}

/** 由页面检查点配置生成按触发时刻排序的计划（按 id 去重，忽略无法触发的项） */
export function createCheckpointPlan(
  page: Pick<Page, 'checkpoints'> | { checkpoints?: CheckpointConfig[] } | null | undefined,
  schedule: CheckpointScheduleItem[] = [],
  enterTotal = 0,
): CheckpointPlanItem[] {
  const list = page?.checkpoints ?? [];
  const plan: CheckpointPlanItem[] = [];
  const seen = new Set<string>();
  for (const cp of list) {
    if (!cp || !cp.id || seen.has(cp.id)) continue;
    const triggerMs = resolveCheckpointTriggerMs(cp, schedule, enterTotal);
    if (triggerMs === null) continue;
    seen.add(cp.id);
    const preCueMs =
      typeof cp.preCueMs === 'number' && Number.isFinite(cp.preCueMs)
        ? Math.max(0, Math.round(cp.preCueMs))
        : DEFAULT_PRE_CUE_MS;
    plan.push({ id: cp.id, config: cp, triggerMs, preCueMs, pauseMode: cp.pauseMode });
  }
  plan.sort((a, b) => a.triggerMs - b.triggerMs);
  return plan;
}

/** 按计划创建初始状态（全部 IDLE） */
export function createCheckpointStates(plan: CheckpointPlanItem[]): CheckpointState[] {
  return plan.map((item) => ({ id: item.id, phase: 'idle', retriesUsed: 0 }));
}

/** 推进检查点时钟：返回本次新进入预脉冲与触发暂停的项（同一检查点只触发一次） */
export function tickCheckpoints(
  states: CheckpointState[],
  plan: CheckpointPlanItem[],
  elapsedMs: number,
): CheckpointTickResult {
  const result: CheckpointTickResult = { preCue: [], trigger: [] };
  const byId = new Map(states.map((state) => [state.id, state]));
  const now = Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0);
  for (const item of plan) {
    const state = byId.get(item.id);
    if (!state) continue;
    if (state.phase === 'idle') {
      if (now + 1e-6 >= item.triggerMs) {
        state.phase = 'paused';
        result.trigger.push(item);
      } else if (item.preCueMs > 0 && now >= item.triggerMs - item.preCueMs) {
        state.phase = 'approaching';
        result.preCue.push(item);
      }
    } else if (state.phase === 'approaching') {
      if (now + 1e-6 >= item.triggerMs) {
        state.phase = 'paused';
        result.trigger.push(item);
      }
    }
  }
  return result;
}

/** 提交检查点答案：答对 → answered；答错在重试额度内 → retry，否则 answered 且 correct=false */
export function answerCheckpoint(state: CheckpointState, correct: boolean, retries = 0): CheckpointAnswerResult {
  if (state.phase !== 'paused') {
    return state.correct === true ? 'passed' : 'failed';
  }
  if (correct) {
    state.correct = true;
    state.phase = 'answered';
    return 'passed';
  }
  const maxRetries = Math.max(0, Math.min(3, Math.round(Number.isFinite(retries) ? retries : 0)));
  state.retriesUsed += 1;
  if (state.retriesUsed <= maxRetries) return 'retry';
  state.correct = false;
  state.phase = 'answered';
  return 'failed';
}

/** 恢复暂停：answered / paused 等进入 resumed */
export function resumeCheckpoint(state: CheckpointState): void {
  if (state.phase === 'skipped' || state.phase === 'resumed') return;
  state.phase = 'resumed';
}

/** 跳过（soft 未答离开 / optional 仅提示 / 缺少题目节点时降级）：记为未答并进入 skipped */
export function skipCheckpoint(state: CheckpointState): void {
  if (state.phase === 'resumed' || state.phase === 'skipped') return;
  if (state.correct === undefined) state.correct = false;
  state.phase = 'skipped';
}

/** 统计尚未触发完毕的检查点数量（用于保持渲染循环运行与驱动时钟） */
export function countPendingCheckpoints(states: CheckpointState[]): number {
  let count = 0;
  for (const state of states) {
    if (state.phase === 'idle' || state.phase === 'approaching') count += 1;
  }
  return count;
}

/** 检查点是否已通过（resumed/answered 且 correct === true） */
export function isCheckpointPassed(state: CheckpointState | undefined): boolean {
  if (!state) return false;
  return state.correct === true && (state.phase === 'answered' || state.phase === 'resumed');
}
