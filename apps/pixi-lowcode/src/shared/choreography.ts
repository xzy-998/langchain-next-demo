/**
 * 页面入场按拍编排（Beat）纯函数：
 * - 把现有 trigger === 'enter' 片段按 delay 锚点分拍、拍内错峰、单段钳制与首屏预算封顶；
 * - 提供退场反序排布、确定性采样与 cue 区间采集，供运行时动画调度与编辑器时间线共用。
 * 本模块不读取时钟、不修改原片段对象（排布使用浅拷贝），也不依赖任何 Pixi 对象。
 */

import { flattenNodes, scheduleEnterClips, type EnterSchedule, type ScheduledClip } from './animation';
import type { AnimationClip, PageBeat, SceneNode } from './types';

export interface BeatCompileOptions {
  reducedMotion: boolean;
  motionLevel?: 'full' | 'calm' | 'off';
}

export interface BeatGroup {
  index: number;
  /** 原始拍起点（来自 delay 语义） */
  anchorMs: number;
  /** 本拍内轨道（nodeId:clipId） */
  trackIds: string[];
  /** 本拍最后一轨结束时间 - anchorMs */
  durationMs: number;
}

export interface BeatTrackInfo {
  id: string;
  nodeId: string;
  clipId: string;
  beatIndex: number;
  orderInBeat: number;
  /** 绝对毫秒（已错峰、已封顶） */
  start: number;
  end: number;
  /** 钳制到 [segmentMinMs, segmentMaxMs] 后的时长 */
  effectDurationMs: number;
  originalDurationMs: number;
  role: 'hero' | 'support' | 'ambient';
  infinite: boolean;
}

export interface BeatTimeline {
  enabled: boolean;
  tracks: BeatTrackInfo[];
  beats: BeatGroup[];
  totalMs: number;
  /** 首屏（beat 0）完成时间 */
  firstScreenMs: number;
  budgetCapped: boolean;
  penalties: ('stagger-compressed' | 'segment-clamped' | 'budget-capped')[];
  /** 动效档位 calm/off 或系统减少动效时为 true（入场直接终态） */
  immediate: boolean;
  /** 可直接交给 PageAnimator 的排布（含钳制后的 clip 浅拷贝） */
  schedule: EnterSchedule;
}

/** 拍编排默认参数（与 PageBeat 字段默认值一致） */
export const BEAT_DEFAULTS = {
  staggerMs: 50,
  firstScreenBudgetMs: 800,
  exitAcceleration: 0.65,
  maxStaggerItems: 6,
  segmentMinMs: 100,
  segmentMaxMs: 450,
} as const;

/** 首屏预算触发步长压缩时的最小步长（毫秒） */
const MIN_COMPRESSED_STEP_MS = 15;

interface BeatParams {
  staggerMs: number;
  firstScreenBudgetMs: number;
  exitAcceleration: number;
  maxStaggerItems: number;
  segmentMinMs: number;
  segmentMaxMs: number;
  heroIds: Set<string> | null;
}

interface BeatEntry {
  node: SceneNode;
  clip: AnimationClip;
  id: string;
  beatIndex: number;
  orderInBeat: number;
  role: BeatTrackInfo['role'];
  effectDurationMs: number;
  originalDurationMs: number;
  infinite: boolean;
  start: number;
  end: number;
}

interface BeatDraft {
  anchorMs: number;
  entries: BeatEntry[];
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, n));
}

/** 解析拍参数并钳制到约定范围，缺省回退 BEAT_DEFAULTS */
function resolveParams(beat: PageBeat | undefined): BeatParams {
  const staggerMs = clampNumber(beat?.staggerMs, 30, 80, BEAT_DEFAULTS.staggerMs);
  const firstScreenBudgetMs = clampNumber(beat?.firstScreenBudgetMs, 300, 2000, BEAT_DEFAULTS.firstScreenBudgetMs);
  const exitAcceleration = clampNumber(beat?.exitAcceleration, 0.6, 0.75, BEAT_DEFAULTS.exitAcceleration);
  const maxStaggerItems = Math.round(clampNumber(beat?.maxStaggerItems, 2, 12, BEAT_DEFAULTS.maxStaggerItems));
  const segmentMinMs = clampNumber(beat?.segmentMinMs, 60, 200, BEAT_DEFAULTS.segmentMinMs);
  const segmentMaxMs = Math.max(segmentMinMs, clampNumber(beat?.segmentMaxMs, 250, 800, BEAT_DEFAULTS.segmentMaxMs));
  const heroIds = beat?.heroNodeIds && beat.heroNodeIds.length > 0 ? new Set(beat.heroNodeIds) : null;
  return { staggerMs, firstScreenBudgetMs, exitAcceleration, maxStaggerItems, segmentMinMs, segmentMaxMs, heroIds };
}

/** 按文档顺序遍历入场片段并按 delay 锚点分拍（afterPrev / withPrev 并入当前拍） */
function collectDrafts(nodes: SceneNode[], params: BeatParams): BeatDraft[] {
  const drafts: BeatDraft[] = [];
  let current: BeatDraft | null = null;
  for (const node of flattenNodes(nodes)) {
    const animations = node.animations ?? [];
    for (const clip of animations) {
      if (!clip.enabled || clip.trigger !== 'enter') continue;
      const delay = Math.max(0, Number.isFinite(clip.delay) ? clip.delay : 0);
      // 首片段必开新拍；delay 模式且与当前拍锚点相差 ≥1ms 时也开新拍
      if (!current || (clip.startMode === 'delay' && Math.abs(delay - current.anchorMs) >= 1)) {
        current = { anchorMs: delay, entries: [] };
        drafts.push(current);
      }
      const originalDurationMs = clip.duration;
      const rawDuration = Math.max(1, Number.isFinite(clip.duration) ? clip.duration : 1);
      const effectDurationMs = Math.max(params.segmentMinMs, Math.min(params.segmentMaxMs, rawDuration));
      const beatIndex = drafts.length - 1;
      current.entries.push({
        node,
        clip,
        id: `${node.id}:${clip.id}`,
        beatIndex,
        orderInBeat: 0,
        role: 'support',
        effectDurationMs,
        originalDurationMs,
        infinite: clip.repeat < 0,
        start: 0,
        end: 0,
      });
    }
  }
  return drafts;
}

/** 判定角色与拍内顺序：hero 固定排 0，其余保持文档顺序 */
function assignRolesAndOrder(drafts: BeatDraft[], params: BeatParams): void {
  const firstNodeId = drafts.length > 0 && drafts[0].entries.length > 0 ? drafts[0].entries[0].node.id : null;
  const heroIds = params.heroIds ?? (firstNodeId ? new Set([firstNodeId]) : new Set<string>());
  for (const draft of drafts) {
    for (const entry of draft.entries) {
      if (heroIds.has(entry.node.id)) entry.role = 'hero';
      else if (entry.infinite) entry.role = 'ambient';
      else entry.role = 'support';
    }
    // 稳定分区：hero 在前，其余保持插入顺序
    const heroes = draft.entries.filter((entry) => entry.role === 'hero');
    const rest = draft.entries.filter((entry) => entry.role !== 'hero');
    draft.entries = [...heroes, ...rest];
    draft.entries.forEach((entry, index) => {
      entry.orderInBeat = index;
    });
  }
}

function staggerStart(anchorMs: number, orderInBeat: number, maxStaggerItems: number, step: number): number {
  return anchorMs + Math.min(orderInBeat, maxStaggerItems) * step;
}

interface LayoutResult {
  drafts: BeatDraft[];
  params: BeatParams;
  staggerCompressed: boolean;
  segmentClamped: boolean;
  budgetCapped: boolean;
}

/** 完成分拍、排序、错峰与首屏预算封顶；applyBudget 为 false 时仅做单段钳制（供退场排布复用） */
function layoutEntries(nodes: SceneNode[], beat: PageBeat | undefined, applyBudget: boolean): LayoutResult {
  const params = resolveParams(beat);
  const drafts = collectDrafts(nodes, params);
  assignRolesAndOrder(drafts, params);
  let staggerCompressed = false;
  let segmentClamped = false;
  let budgetCapped = false;
  for (const draft of drafts) {
    const entries = draft.entries;
    if (entries.length === 0) continue;
    for (const entry of entries) {
      if (entry.effectDurationMs !== entry.originalDurationMs) segmentClamped = true;
    }
    let step = params.staggerMs;
    const computeMaxEnd = (): number => {
      let maxEnd = 0;
      for (const entry of entries) {
        const start = staggerStart(draft.anchorMs, entry.orderInBeat, params.maxStaggerItems, step);
        maxEnd = Math.max(maxEnd, start + entry.effectDurationMs);
      }
      return maxEnd;
    };
    let maxEnd = computeMaxEnd();
    // 首屏（anchor === 0 的拍）超出预算时：先压缩错峰步长，仍超出再压缩单段时长
    if (applyBudget && draft.anchorMs === 0 && maxEnd > params.firstScreenBudgetMs) {
      const budget = params.firstScreenBudgetMs;
      let maxDur = 0;
      for (const entry of entries) maxDur = Math.max(maxDur, entry.effectDurationMs);
      const rawStep = Math.floor((budget - maxDur) / Math.max(1, entries.length - 1));
      const nextStep = Math.max(MIN_COMPRESSED_STEP_MS, Math.min(params.staggerMs, rawStep));
      if (nextStep < step) {
        step = nextStep;
        staggerCompressed = true;
        maxEnd = computeMaxEnd();
      }
      if (maxEnd > budget) {
        budgetCapped = true;
        for (const entry of entries) {
          const start = staggerStart(draft.anchorMs, entry.orderInBeat, params.maxStaggerItems, step);
          const allowed = budget - start;
          const compressed = Math.max(params.segmentMinMs, Math.min(entry.effectDurationMs, allowed));
          entry.effectDurationMs = Math.max(1, compressed);
        }
        maxEnd = computeMaxEnd();
        void maxEnd;
      }
    }
    for (const entry of entries) {
      entry.start = staggerStart(draft.anchorMs, entry.orderInBeat, params.maxStaggerItems, step);
      entry.end = entry.start + entry.effectDurationMs;
    }
  }
  return { drafts, params, staggerCompressed, segmentClamped, budgetCapped };
}

function emptyTimeline(enabled: boolean, immediate: boolean, schedule: EnterSchedule): BeatTimeline {
  return {
    enabled,
    tracks: [],
    beats: [],
    totalMs: schedule.total,
    firstScreenMs: 0,
    budgetCapped: false,
    penalties: [],
    immediate,
    schedule,
  };
}

/**
 * 编译入场：按 delay 锚点分拍、拍内错峰、首屏预算封顶、单段钳制；不修改原 clip。
 * beat 未启用时回退 scheduleEnterClips；calm/off 或 reducedMotion 返回 immediate 空轨道。
 */
export function compileBeatSchedule(nodes: SceneNode[], beat: PageBeat | undefined, opts: BeatCompileOptions): BeatTimeline {
  const motionOff = !!opts?.reducedMotion || opts?.motionLevel === 'calm' || opts?.motionLevel === 'off';
  if (!beat || !beat.enabled) {
    return emptyTimeline(false, motionOff, scheduleEnterClips(nodes));
  }
  if (motionOff) {
    return emptyTimeline(true, true, { items: [], total: 0 });
  }
  const layout = layoutEntries(nodes, beat, true);
  const { drafts, staggerCompressed, segmentClamped, budgetCapped } = layout;
  const tracks: BeatTrackInfo[] = [];
  const beats: BeatGroup[] = [];
  const items: ScheduledClip[] = [];
  let totalMs = 0;
  let firstScreenMs = 0;

  drafts.forEach((draft, index) => {
    const trackIds: string[] = [];
    let beatMaxEnd = 0;
    for (const entry of draft.entries) {
      const clip: AnimationClip = { ...entry.clip, duration: entry.effectDurationMs, delay: 0, startMode: 'delay' };
      const info: BeatTrackInfo = {
        id: entry.id,
        nodeId: entry.node.id,
        clipId: entry.clip.id,
        beatIndex: index,
        orderInBeat: entry.orderInBeat,
        start: entry.start,
        end: entry.end,
        effectDurationMs: entry.effectDurationMs,
        originalDurationMs: entry.originalDurationMs,
        role: entry.role,
        infinite: entry.infinite,
      };
      tracks.push(info);
      trackIds.push(entry.id);
      items.push({
        nodeId: entry.node.id,
        nodeName: entry.node.name,
        clip,
        start: entry.start,
        end: entry.end,
        infinite: entry.infinite,
      });
      beatMaxEnd = Math.max(beatMaxEnd, entry.end);
      totalMs = Math.max(totalMs, entry.end);
    }
    beats.push({
      index,
      anchorMs: draft.anchorMs,
      trackIds,
      durationMs: Math.max(0, beatMaxEnd - draft.anchorMs),
    });
    if (index === 0) firstScreenMs = beatMaxEnd;
  });

  const penalties: BeatTimeline['penalties'] = [];
  if (staggerCompressed) penalties.push('stagger-compressed');
  if (segmentClamped) penalties.push('segment-clamped');
  if (budgetCapped) penalties.push('budget-capped');

  return {
    enabled: true,
    tracks,
    beats,
    totalMs,
    firstScreenMs,
    budgetCapped,
    penalties,
    immediate: false,
    schedule: { items, total: totalMs },
  };
}

/** 按当前时间确定性采样：同一 timeMs 多次调用结果相等；越界（≥ totalMs）返回终态 */
export function sampleBeatTimeline(
  timeline: BeatTimeline,
  timeMs: number,
): { nodeId: string; clipId: string; localMs: number; progress: number; done: boolean }[] {
  const t = Number.isFinite(timeMs) ? timeMs : 0;
  const pastEnd = t >= timeline.totalMs;
  return timeline.tracks.map((track) => {
    const localMs = t - track.start;
    const duration = Math.max(1, track.effectDurationMs);
    if (pastEnd) return { nodeId: track.nodeId, clipId: track.clipId, localMs, progress: 1, done: true };
    if (localMs <= 0) return { nodeId: track.nodeId, clipId: track.clipId, localMs, progress: 0, done: false };
    if (track.infinite) {
      // 无限循环轨道按单周期取模，不进入 done
      return { nodeId: track.nodeId, clipId: track.clipId, localMs, progress: (localMs % duration) / duration, done: false };
    }
    if (localMs >= duration) return { nodeId: track.nodeId, clipId: track.clipId, localMs, progress: 1, done: true };
    return { nodeId: track.nodeId, clipId: track.clipId, localMs, progress: localMs / duration, done: false };
  });
}

/** 采集 (fromMs, toMs] 半开区间内各轨道起点的 cue（label 为轨道 id nodeId:clipId） */
export function collectBeatCues(timeline: BeatTimeline, fromMs: number, toMs: number): { label: string; at: number }[] {
  const cues: { label: string; at: number }[] = [];
  if (!(toMs > fromMs)) return cues;
  for (const track of timeline.tracks) {
    if (track.start > fromMs && track.start <= toMs) cues.push({ label: track.id, at: track.start });
  }
  cues.sort((a, b) => a.at - b.at);
  return cues;
}

/** 退场排布：入场轨道反序、单段时长 × exitAcceleration、同拍错峰步长取入场步长 × 0.6 */
export function compileExitSchedule(nodes: SceneNode[], beat: PageBeat | undefined): EnterSchedule {
  const { drafts, params } = layoutEntries(nodes, beat, false);
  const ordered: BeatEntry[] = [];
  for (const draft of drafts) {
    for (const entry of draft.entries) ordered.push(entry);
  }
  const reversed = ordered.slice().reverse();
  const step = params.staggerMs * 0.6;
  const items: ScheduledClip[] = [];
  let total = 0;
  reversed.forEach((entry, index) => {
    const start = index * step;
    const duration = entry.effectDurationMs * params.exitAcceleration;
    const end = start + duration;
    const clip: AnimationClip = { ...entry.clip, duration, delay: 0, startMode: 'delay' };
    items.push({ nodeId: entry.node.id, nodeName: entry.node.name, clip, start, end, infinite: entry.infinite });
    total = Math.max(total, end);
  });
  return { items, total };
}

/** 编辑器/运行时共用：beat 启用时返回拍时间线，否则回退现有 scheduleEnterClips 的线性排布 */
export function resolveEnterSchedule(
  nodes: SceneNode[],
  beat: PageBeat | undefined,
  opts?: Partial<BeatCompileOptions>,
): BeatTimeline {
  const reducedMotion = !!opts?.reducedMotion;
  const motionLevel = opts?.motionLevel ?? 'full';
  if (!beat || !beat.enabled) {
    const schedule = scheduleEnterClips(nodes);
    return {
      enabled: false,
      tracks: [],
      beats: [],
      totalMs: schedule.total,
      firstScreenMs: 0,
      budgetCapped: false,
      penalties: [],
      immediate: reducedMotion || motionLevel === 'calm' || motionLevel === 'off',
      schedule,
    };
  }
  return compileBeatSchedule(nodes, beat, { reducedMotion, motionLevel });
}
