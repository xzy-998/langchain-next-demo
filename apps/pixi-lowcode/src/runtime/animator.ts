/**
 * 页面动画调度器：负责入场动画序列、点击/悬停/手动片段、片段停止与重置、显示/隐藏过渡。
 * 播放运行时与编辑器时间线预览共用同一套求值逻辑，保证时间线拖拽与最终播放一致。
 */

import {
  baseVisualOf,
  composeNodeState,
  ease,
  evaluateClip,
  flattenNodes,
  mergeAnimationProps,
  scheduleEnterClips,
  type EnterSchedule,
} from '@/shared/animation';
import type {
  AnimationClip,
  AnimationProps,
  SceneNode,
  ShowEffect,
} from '@/shared/types';
import type { NodeView } from './types';
import { applyNodeState } from './viewUtils';

interface EnterInstance {
  nodeId: string;
  clip: AnimationClip;
  start: number;
  props: AnimationProps;
  done: boolean;
}

interface ManualInstance {
  key: string;
  nodeId: string;
  clip: AnimationClip;
  elapsed: number;
  delay: number;
  props: AnimationProps;
  done: boolean;
  hover: boolean;
  reversing: boolean;
  reverseFrom: AnimationProps;
  reverseElapsed: number;
  reverseDuration: number;
}

interface SlotTween {
  nodeId: string;
  effect: ShowEffect;
  /** 1 为显示过程，-1 为隐藏过程 */
  direction: 1 | -1;
  elapsed: number;
  duration: number;
  hideAtEnd: boolean;
}

const PROP_KEYS: (keyof AnimationProps)[] = [
  'x',
  'y',
  'scaleX',
  'scaleY',
  'rotation',
  'skewX',
  'skewY',
  'opacity',
  'blur',
  'brightness',
  'saturation',
  'hue',
  'progress',
  'countProgress',
  'wipe',
];

const ADDITIVE_KEYS = new Set<keyof AnimationProps>(['x', 'y', 'rotation', 'skewX', 'skewY', 'blur', 'hue']);

function neutralValue(key: keyof AnimationProps): number {
  return ADDITIVE_KEYS.has(key) ? 0 : 1;
}

function lerpPropsToNeutral(from: AnimationProps, t: number): AnimationProps {
  const out: AnimationProps = {};
  for (const key of PROP_KEYS) {
    const value = from[key];
    if (typeof value === 'number') {
      const neutral = neutralValue(key);
      out[key] = value + (neutral - value) * t;
    }
  }
  return out;
}

interface SlotVisual {
  alpha: number;
  x: number;
  y: number;
  scale: number;
}

/** 应用显隐过渡的偏移、缩放与透明度；变换支点取节点中心，避免缩放时以页面原点为轴 */
function applySlotVisual(view: NodeView, visual: SlotVisual): void {
  const cx = view.node.x + view.node.width / 2;
  const cy = view.node.y + view.node.height / 2;
  view.slot.pivot.set(cx, cy);
  view.slot.position.set(cx + visual.x, cy + visual.y);
  view.slot.scale.set(visual.scale, visual.scale);
  view.slot.alpha = visual.alpha;
}

/** 清除展示槽的过渡变换并恢复基础透明度 */
function resetSlotVisual(view: NodeView): void {
  view.slot.pivot.set(0, 0);
  view.slot.position.set(0, 0);
  view.slot.scale.set(1, 1);
  view.slot.alpha = 1;
}

function slotVisual(effect: ShowEffect, visibleProgress: number): SlotVisual {
  const t = Math.max(0, Math.min(1, visibleProgress));
  switch (effect) {
    case 'fade':
      return { alpha: t, x: 0, y: 0, scale: 1 };
    case 'rise':
      return { alpha: t, x: 0, y: (1 - t) * 30, scale: 1 };
    case 'drop':
      return { alpha: t, x: 0, y: -(1 - t) * 30, scale: 1 };
    case 'slideLeft':
      return { alpha: t, x: -(1 - t) * 52, y: 0, scale: 1 };
    case 'slideRight':
      return { alpha: t, x: (1 - t) * 52, y: 0, scale: 1 };
    case 'zoom':
      return { alpha: t, x: 0, y: 0, scale: 0.86 + 0.14 * t };
    case 'pop': {
      const back = ease('easeOutBack', t);
      return { alpha: Math.min(1, t * 1.5), x: 0, y: 0, scale: 0.72 + 0.28 * back };
    }
    case 'none':
    default:
      return { alpha: 1, x: 0, y: 0, scale: 1 };
  }
}

export class PageAnimator {
  private views: Map<string, NodeView>;
  private nodes: SceneNode[];
  private nodesById = new Map<string, SceneNode>();
  private schedule: EnterSchedule | null = null;
  private enterInstances: EnterInstance[] = [];
  private manualInstances: ManualInstance[] = [];
  private slotTweens: SlotTween[] = [];
  private touched = new Set<string>();
  private pageTime = 0;
  private started = false;
  private sequence = 0;
  private reducedMotion?: () => boolean;
  /** 外部传入的入场排布（拍编排编译结果）；为 null 时按传统线性规则 scheduleEnterClips 计算 */
  private scheduleOverride: EnterSchedule | null = null;

  constructor(views: Map<string, NodeView>, nodes: SceneNode[], reducedMotion?: () => boolean, scheduleOverride?: EnterSchedule | null) {
    this.views = views;
    this.nodes = nodes;
    this.reducedMotion = reducedMotion;
    this.scheduleOverride = scheduleOverride ?? null;
    for (const node of flattenNodes(nodes)) this.nodesById.set(node.id, node);
  }

  /** 当前是否处于系统“减少动效”偏好下 */
  private isReduced(): boolean {
    return !!this.reducedMotion?.();
  }

  /** 减少动效下的手动片段直接落到片段结束帧并保持静止 */
  private applyClipFinalState(nodeId: string, clip: AnimationClip, key: string, delay: number): void {
    const duration = Math.max(1, clip.duration || 1);
    const evaluation = evaluateClip(clip, duration);
    this.manualInstances = this.manualInstances.filter((item) => !(item.nodeId === nodeId && item.key === key));
    this.manualInstances.push({
      key,
      nodeId,
      clip,
      elapsed: duration + delay,
      delay,
      props: evaluation.props,
      done: true,
      hover: false,
      reversing: false,
      reverseFrom: {},
      reverseElapsed: 0,
      reverseDuration: 200,
    });
    this.touched.add(nodeId);
  }

  /** 是否仍有需要逐帧推进的动画（入场、手动/悬停片段或显隐过渡） */
  get isBusy(): boolean {
    if (this.slotTweens.length > 0) return true;
    if (this.enterInstances.some((instance) => !instance.done)) return true;
    return this.manualInstances.some((instance) => instance.reversing || !instance.done);
  }

  /** 页面入场动画总时长（毫秒），无入场动画时为 0 */
  get enterTotal(): number {
    return this.ensureSchedule().total;
  }

  /** 是否已启动入场序列 */
  get hasStarted(): boolean {
    return this.started;
  }

  /** 页面当前经过时间（毫秒） */
  get currentTime(): number {
    return this.pageTime;
  }

  /** 入场动画轨道排布，供编辑器时间线展示 */
  get scheduleItems(): EnterSchedule['items'] {
    return this.ensureSchedule().items;
  }

  private ensureSchedule(): EnterSchedule {
    // 拍编排结果优先；缺省时回退传统线性排布并缓存
    if (this.scheduleOverride) return this.scheduleOverride;
    if (!this.schedule) this.schedule = scheduleEnterClips(this.nodes);
    return this.schedule;
  }

  /** 应用单个节点当前所有活动片段的合成状态 */
  private applyNodeById(nodeId: string): void {
    const view = this.views.get(nodeId);
    if (!view) return;
    const node = this.nodesById.get(nodeId) ?? view.node;
    const propsList: AnimationProps[] = [];
    for (const instance of this.enterInstances) {
      if (instance.nodeId === nodeId) propsList.push(instance.props);
    }
    for (const instance of this.manualInstances) {
      if (instance.nodeId === nodeId) propsList.push(instance.props);
    }
    const merged = propsList.length > 0 ? mergeAnimationProps(propsList) : undefined;
    applyStateFromProps(view, node, merged);
  }

  private flushTouched(): void {
    if (this.touched.size === 0) return;
    for (const nodeId of this.touched) this.applyNodeById(nodeId);
    this.touched.clear();
  }

  /** 启动页面入场动画：计算排布并立即应用所有片段的初始帧，避免延迟片段闪现 */
  start(): void {
    if (this.started) return;
    this.started = true;
    this.pageTime = 0;
    const schedule = this.ensureSchedule();
    this.enterInstances = schedule.items.map((item) => {
      const evaluation = evaluateClip(item.clip, 0);
      this.touched.add(item.nodeId);
      return {
        nodeId: item.nodeId,
        clip: item.clip,
        start: item.start,
        props: evaluation.props,
        done: false,
      };
    });
    this.flushTouched();
  }

  /**
   * 立即完成全部入场动画：直接应用每个入场片段的最终帧并标记进入序列已完成，
   * 供“减少动效”偏好下跳过入场过程，同时保留后续点击与手动片段的播放能力。
   */
  finishEntrancesImmediately(): void {
    const schedule = this.ensureSchedule();
    this.started = true;
    this.pageTime = schedule.total;
    this.enterInstances = schedule.items.map((item) => {
      const duration = Math.max(1, item.clip.duration || 1);
      // 有限片段取整段结束帧；无限循环片段取第一轮结束帧，避免停留在入场初始帧
      const elapsed = item.infinite ? Math.max(0, duration - 0.01) : Math.max(0, schedule.total - item.start);
      const evaluation = evaluateClip(item.clip, elapsed);
      this.touched.add(item.nodeId);
      return {
        nodeId: item.nodeId,
        clip: item.clip,
        start: item.start,
        props: evaluation.props,
        done: true,
      };
    });
    this.flushTouched();
  }

  /**
   * 立即结束全部入场、手动片段与显隐过渡：供“减少动效”偏好开启时消除进行中的位移、
   * 缩放与淡入淡出，仅保留最终静态状态与内置组件的功能性更新。
   */
  finishAnimationsImmediately(): void {
    this.finishEntrancesImmediately();
    this.manualInstances = [];
    this.slotTweens = [];
    for (const view of this.views.values()) {
      view.slot.visible = view.editorMode ? true : view.node.visible;
      resetSlotVisual(view);
    }
    this.flushTouched();
  }

  /** 每帧推进（毫秒），入口来自 Pixi 渲染循环或编辑器时间线播放 */
  advance(dtMs: number): void {
    const dt = Math.max(0, Math.min(120, dtMs));

    // 推进入场片段
    if (this.started && this.enterInstances.length > 0) {
      this.pageTime += dt;
      for (const instance of this.enterInstances) {
        if (instance.done) continue;
        const local = this.pageTime - instance.start;
        if (local < 0) continue;
        const evaluation = evaluateClip(instance.clip, local);
        if (evaluation.done || !sameProps(instance.props, evaluation.props)) {
          instance.props = evaluation.props;
          this.touched.add(instance.nodeId);
        }
        if (evaluation.done) instance.done = true;
      }
    }

    // 推进手动与悬停片段
    for (let index = this.manualInstances.length - 1; index >= 0; index -= 1) {
      const instance = this.manualInstances[index];
      this.touched.add(instance.nodeId);
      if (instance.reversing) {
        instance.reverseElapsed += dt;
        const t = Math.max(0, Math.min(1, instance.reverseElapsed / Math.max(1, instance.reverseDuration)));
        const eased = ease('easeOutQuad', t);
        instance.props = lerpPropsToNeutral(instance.reverseFrom, eased);
        if (t >= 1) {
          this.manualInstances.splice(index, 1);
        }
        continue;
      }
      if (instance.done) continue;
      instance.elapsed += dt;
      if (instance.elapsed < instance.delay) {
        instance.props = evaluateClip(instance.clip, 0).props;
        continue;
      }
      const evaluation = evaluateClip(instance.clip, instance.elapsed - instance.delay);
      instance.props = evaluation.props;
      if (evaluation.done) instance.done = true;
    }

    // 推进显示/隐藏过渡
    for (let index = this.slotTweens.length - 1; index >= 0; index -= 1) {
      const tween = this.slotTweens[index];
      const view = this.views.get(tween.nodeId);
      if (!view) {
        this.slotTweens.splice(index, 1);
        continue;
      }
      tween.elapsed += dt;
      const raw = Math.max(0, Math.min(1, tween.elapsed / Math.max(1, tween.duration)));
      const eased = ease(tween.direction > 0 ? 'easeOutCubic' : 'easeInCubic', raw);
      const visibleProgress = tween.direction > 0 ? eased : 1 - eased;
      const visual = slotVisual(tween.effect, visibleProgress);
      applySlotVisual(view, visual);
      if (raw >= 1) {
        if (tween.hideAtEnd) {
          view.slot.visible = false;
        }
        resetSlotVisual(view);
        this.slotTweens.splice(index, 1);
      }
    }

    // 页面内交互组件每帧更新（热点脉冲、翻转、计时、粒子等）
    for (const view of this.views.values()) {
      if (view.tick) {
        try {
          view.tick(dt);
        } catch {
          // 单个组件更新异常不影响整页
        }
      }
    }

    this.flushTouched();
  }

  /** 时间线定位：仅按入场动画排布还原任意时刻的状态，清理手动与显隐过渡 */
  seek(timeMs: number): void {
    const schedule = this.ensureSchedule();
    const target = Math.max(0, timeMs);
    this.pageTime = target;
    this.manualInstances = [];
    this.slotTweens = [];
    this.resetSlots();
    this.enterInstances = schedule.items.map((item) => {
      const local = target - item.start;
      const evaluation = evaluateClip(item.clip, local < 0 ? 0 : local);
      return {
        nodeId: item.nodeId,
        clip: item.clip,
        start: item.start,
        props: evaluation.props,
        done: local >= 0 && evaluation.done,
      };
    });
    const allIds = new Set<string>(this.views.keys());
    for (const nodeId of allIds) this.applyNodeById(nodeId);
    this.touched.clear();
  }

  /** 停止时间线预览，清理全部叠加状态并恢复基础外观 */
  clearPlayback(): void {
    this.enterInstances = [];
    this.manualInstances = [];
    this.slotTweens = [];
    this.resetSlots();
    this.pageTime = 0;
    for (const view of this.views.values()) {
      applyNodeState(view, composeNodeState(baseVisualOf(view.node)));
    }
    this.touched.clear();
  }

  /** 查找可用于手动播放的片段 */
  private resolveManualClips(node: SceneNode, clipId?: string): AnimationClip[] {
    if (clipId) {
      const clip = node.animations.find((item) => item.id === clipId && item.enabled);
      return clip ? [clip] : [];
    }
    const manual = node.animations.filter((item) => item.enabled && item.trigger === 'manual');
    if (manual.length > 0) return manual;
    return node.animations.filter((item) => item.enabled);
  }

  /**
   * 手动播放片段（交互动作或编辑器片段预览）。
   * 返回是否成功找到并启动片段。
   */
  playClip(nodeId: string, clipId?: string, options: { ignoreDelay?: boolean; hover?: boolean } = {}): boolean {
    const node = this.nodesById.get(nodeId);
    if (!node) return false;
    const clips = this.resolveManualClips(node, clipId);
    if (clips.length === 0) return false;
    this.start();
    for (const clip of clips) {
      const key = options.hover ? `hover:${clip.id}` : `manual:${clip.id}`;
      // 减少动效下：手动片段直接落到结束帧，悬停片段不播放
      if (this.isReduced()) {
        if (!options.hover) this.applyClipFinalState(nodeId, clip, key, 0);
        continue;
      }
      this.manualInstances = this.manualInstances.filter(
        (item) => !(item.nodeId === nodeId && item.key === key && !item.reversing),
      );
      const delay = options.ignoreDelay ? 0 : Math.max(0, clip.delay);
      this.manualInstances.push({
        key,
        nodeId,
        clip,
        elapsed: 0,
        delay,
        props: evaluateClip(clip, 0).props,
        done: false,
        hover: !!options.hover,
        reversing: false,
        reverseFrom: {},
        reverseElapsed: 0,
        reverseDuration: 200,
      });
      this.touched.add(nodeId);
    }
    this.flushTouched();
    return true;
  }

  /** 停止手动片段：reset 为 true 时恢复基础状态，否则停留在当前帧 */
  stopClip(nodeId: string, clipId?: string, reset = true): void {
    let changed = false;
    const kept: ManualInstance[] = [];
    for (const instance of this.manualInstances) {
      const matchNode = instance.nodeId === nodeId;
      const matchClip = !clipId || instance.clip.id === clipId;
      if (matchNode && matchClip && !instance.reversing) {
        if (!reset) {
          instance.done = true;
          kept.push(instance);
        }
        changed = true;
      } else {
        kept.push(instance);
      }
    }
    if (changed) {
      this.manualInstances = kept;
      this.touched.add(nodeId);
      this.flushTouched();
    }
  }

  /** 触发节点点击动画片段 */
  handleClick(nodeId: string): void {
    const node = this.nodesById.get(nodeId);
    if (!node) return;
    const clips = node.animations.filter((clip) => clip.enabled && clip.trigger === 'click');
    if (clips.length === 0) return;
    this.start();
    for (const clip of clips) {
      const key = `click:${clip.id}`;
      const delay = Math.max(0, clip.delay);
      if (this.isReduced()) {
        this.applyClipFinalState(nodeId, clip, key, delay);
        continue;
      }
      this.manualInstances = this.manualInstances.filter((item) => !(item.nodeId === nodeId && item.key === key));
      this.manualInstances.push({
        key,
        nodeId,
        clip,
        elapsed: 0,
        delay,
        props: evaluateClip(clip, 0).props,
        done: false,
        hover: false,
        reversing: false,
        reverseFrom: {},
        reverseElapsed: 0,
        reverseDuration: 200,
      });
      this.touched.add(nodeId);
    }
    this.flushTouched();
  }

  /** 触发节点悬停动画片段，移入时正向播放 */
  handleHoverEnter(nodeId: string): void {
    const node = this.nodesById.get(nodeId);
    if (!node) return;
    const clips = node.animations.filter((clip) => clip.enabled && clip.trigger === 'hover');
    if (clips.length === 0) return;
    this.start();
    if (this.isReduced()) return;
    for (const clip of clips) {
      const key = `hover:${clip.id}`;
      this.manualInstances = this.manualInstances.filter((item) => !(item.nodeId === nodeId && item.key === key));
      this.manualInstances.push({
        key,
        nodeId,
        clip,
        elapsed: 0,
        delay: 0,
        props: evaluateClip(clip, 0).props,
        done: false,
        hover: true,
        reversing: false,
        reverseFrom: {},
        reverseElapsed: 0,
        reverseDuration: 200,
      });
      this.touched.add(nodeId);
    }
    this.flushTouched();
  }

  /** 鼠标移出节点：悬停片段从当前状态平滑回到基础状态；减少动效下立即复位 */
  handleHoverLeave(nodeId: string): void {
    let changed = false;
    if (this.isReduced()) {
      const kept = this.manualInstances.filter((instance) => !(instance.nodeId === nodeId && instance.hover));
      if (kept.length !== this.manualInstances.length) {
        this.manualInstances = kept;
        this.touched.add(nodeId);
        this.flushTouched();
      }
      return;
    }
    for (const instance of this.manualInstances) {
      if (instance.nodeId !== nodeId || !instance.hover || instance.reversing) continue;
      instance.reversing = true;
      instance.reverseFrom = { ...instance.props };
      instance.reverseElapsed = 0;
      instance.reverseDuration = Math.min(260, Math.max(120, instance.clip.duration * 0.6));
      changed = true;
    }
    if (changed) this.touched.add(nodeId);
  }

  /** 显示或隐藏节点；show 省略时按当前可见性切换 */
  showNode(nodeId: string, effect: ShowEffect = 'fade', show?: boolean, duration?: number): void {
    const view = this.views.get(nodeId);
    if (!view) return;
    const target = show === undefined ? !view.slot.visible : show;
    this.slotTweens = this.slotTweens.filter((tween) => tween.nodeId !== nodeId);
    const resolvedDuration = effect === 'none' || this.isReduced() ? 0 : Math.max(60, duration ?? (target ? 320 : 220));
    if (resolvedDuration <= 0) {
      view.slot.visible = target;
      resetSlotVisual(view);
      return;
    }
    if (target) {
      view.slot.visible = true;
      applySlotVisual(view, slotVisual(effect, 0));
      this.slotTweens.push({ nodeId, effect, direction: 1, elapsed: 0, duration: resolvedDuration, hideAtEnd: false });
    } else {
      this.slotTweens.push({ nodeId, effect, direction: -1, elapsed: 0, duration: resolvedDuration, hideAtEnd: true });
    }
  }

  /** 恢复所有节点展示槽到基础可见状态 */
  resetSlots(): void {
    for (const view of this.views.values()) {
      view.slot.visible = view.editorMode ? true : view.node.visible;
      resetSlotVisual(view);
    }
  }

  /** 触发页面内所有组件的进入回调（重置题目、标签页、计时器等） */
  notifyEnter(): void {
    for (const view of this.views.values()) {
      try {
        view.onEnter?.();
      } catch {
        // 单个组件重置异常不影响页面
      }
    }
  }
}

/** 将动画属性合成到节点基础状态并应用到视图 */
function applyStateFromProps(view: NodeView, node: SceneNode, props: AnimationProps | undefined): void {
  const state = composeNodeState(baseVisualOf(node), props);
  applyNodeState(view, state);
}

function sameProps(a: AnimationProps, b: AnimationProps): boolean {
  for (const key of PROP_KEYS) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}
