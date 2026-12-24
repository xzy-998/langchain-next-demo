/**
 * 动画求值核心（纯函数，无 PixiJS 依赖）：
 * 缓动、关键帧插值、片段循环/往返计算、页面进入动画排布、属性合成。
 * 播放运行时与编辑器时间线预览共用同一套结果，保证所见即所得。
 */

import type {
  AnimationClip,
  AnimationProps,
  BaseNode,
  EasingName,
  FiltersStyle,
  Keyframe,
  SceneNode,
} from './types';

export interface EasingOption {
  id: EasingName;
  label: string;
}

/** 缓动选项列表，供动画面板与页面切换设置选择 */
export const EASING_OPTIONS: EasingOption[] = [
  { id: 'linear', label: '线性' },
  { id: 'easeOutQuad', label: '缓出 · 柔和' },
  { id: 'easeInQuad', label: '缓入 · 柔和' },
  { id: 'easeInOutQuad', label: '缓入缓出 · 柔和' },
  { id: 'easeOutCubic', label: '缓出 · 自然' },
  { id: 'easeInCubic', label: '缓入 · 自然' },
  { id: 'easeInOutCubic', label: '缓入缓出 · 自然' },
  { id: 'easeOutQuart', label: '缓出 · 干脆' },
  { id: 'easeInQuart', label: '缓入 · 干脆' },
  { id: 'easeInOutQuart', label: '缓入缓出 · 干脆' },
  { id: 'easeInBack', label: '缓入回弹' },
  { id: 'easeOutBack', label: '缓出回弹' },
  { id: 'easeInOutBack', label: '缓入缓出回弹' },
  { id: 'easeOutElastic', label: '弹性' },
  { id: 'easeOutBounce', label: '弹跳' },
  { id: 'easeInOutSine', label: '正弦往返' },
];

const EASING_LABELS = new Map(EASING_OPTIONS.map((item) => [item.id, item.label]));

/** 获取缓动的中文名称，用于时间线与文件导出说明 */
export function easingLabel(name: EasingName): string {
  return EASING_LABELS.get(name) ?? name;
}

function easeInBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return c3 * t * t * t - c1 * t * t;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutBack(t: number): number {
  const c1 = 1.70158;
  const c2 = c1 * 1.525;
  if (t < 0.5) return (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2;
  return (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
}

function easeOutElastic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c4 = (2 * Math.PI) / 3;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

function easeOutBounce(t: number): number {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (t < 1 / d1) return n1 * t * t;
  if (t < 2 / d1) {
    const x = t - 1.5 / d1;
    return n1 * x * x + 0.75;
  }
  if (t < 2.5 / d1) {
    const x = t - 2.25 / d1;
    return n1 * x * x + 0.9375;
  }
  const x = t - 2.625 / d1;
  return n1 * x * x + 0.984375;
}

/** 计算缓动后的进度值，输入范围 0~1 */
export function ease(name: EasingName, t: number): number {
  const x = Math.max(0, Math.min(1, t));
  switch (name) {
    case 'linear':
      return x;
    case 'easeInQuad':
      return x * x;
    case 'easeOutQuad':
      return 1 - (1 - x) * (1 - x);
    case 'easeInOutQuad':
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case 'easeInCubic':
      return x * x * x;
    case 'easeOutCubic':
      return 1 - Math.pow(1 - x, 3);
    case 'easeInOutCubic':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'easeInQuart':
      return x * x * x * x;
    case 'easeOutQuart':
      return 1 - Math.pow(1 - x, 4);
    case 'easeInOutQuart':
      return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
    case 'easeInBack':
      return easeInBack(x);
    case 'easeOutBack':
      return easeOutBack(x);
    case 'easeInOutBack':
      return easeInOutBack(x);
    case 'easeOutElastic':
      return easeOutElastic(x);
    case 'easeOutBounce':
      return easeOutBounce(x);
    case 'easeInOutSine':
      return -(Math.cos(Math.PI * x) - 1) / 2;
    default:
      return x;
  }
}

const PROPERTY_KEYS: (keyof AnimationProps)[] = [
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

/** 按属性独立插值关键帧轨道：未定义该属性的关键帧不打断轨道，区间内应用缓动 */
export function evaluateKeyframes(keyframes: Keyframe[], rawProgress: number, easing: EasingName = 'linear'): AnimationProps {
  const result: AnimationProps = {};
  if (!keyframes || keyframes.length === 0) return result;
  const u = Math.max(0, Math.min(1, rawProgress));
  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  for (const key of PROPERTY_KEYS) {
    const track: { time: number; value: number }[] = [];
    for (const frame of sorted) {
      const value = frame.props?.[key];
      if (typeof value === 'number' && Number.isFinite(value)) {
        track.push({ time: Math.max(0, Math.min(1, frame.time)), value });
      }
    }
    if (track.length === 0) continue;
    if (u <= track[0].time) {
      result[key] = track[0].value;
      continue;
    }
    const last = track[track.length - 1];
    if (u >= last.time) {
      result[key] = last.value;
      continue;
    }
    for (let index = 0; index < track.length - 1; index += 1) {
      const a = track[index];
      const b = track[index + 1];
      if (u >= a.time && u <= b.time) {
        const span = b.time - a.time;
        const local = span <= 0 ? 1 : ease(easing, (u - a.time) / span);
        result[key] = a.value + (b.value - a.value) * local;
        break;
      }
    }
  }
  return result;
}

export interface ClipEvaluation {
  /** 当前帧应叠加的属性值（未出现的属性表示不参与合成） */
  props: AnimationProps;
  /** 片段是否已播放结束（不含无限循环） */
  done: boolean;
  /** 当前循环内的原始进度 0~1（往返模式下已反映往返方向） */
  progress: number;
  /** 是否已有有效结果 */
  valid: boolean;
}

/** 求某个动画片段在给定经过时间（毫秒）下的属性状态 */
export function evaluateClip(clip: AnimationClip, elapsedMs: number): ClipEvaluation {
  const duration = Math.max(1, clip.duration || 1);
  const totalCycles = clip.repeat < 0 ? Number.POSITIVE_INFINITY : Math.max(1, Math.floor(clip.repeat) + 1);
  const elapsed = Math.max(0, elapsedMs);

  if (Number.isFinite(totalCycles)) {
    const total = duration * totalCycles;
    if (elapsed >= total) {
      const lastCycle = totalCycles - 1;
      const endU = clip.yoyo && lastCycle % 2 === 1 ? 0 : 1;
      return {
        props: evaluateKeyframes(clip.keyframes, endU, clip.easing),
        done: true,
        progress: endU,
        valid: true,
      };
    }
  }

  const cycle = Math.floor(elapsed / duration);
  const local = (elapsed - cycle * duration) / duration;
  const u = clip.yoyo && cycle % 2 === 1 ? 1 - local : local;
  const clamped = Math.max(0, Math.min(1, u));
  return {
    props: evaluateKeyframes(clip.keyframes, clamped, clip.easing),
    done: false,
    progress: clamped,
    valid: true,
  };
}

export interface BaseVisualState {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  opacity: number;
  filters: FiltersStyle;
}

export interface ComposedNodeState {
  x: number;
  y: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  opacity: number;
  blur: number;
  brightness: number;
  saturation: number;
  hue: number;
  progress: number;
  countProgress: number;
  wipe: number;
}

/** 把多个动画片段求出的属性合成为最终值：位移/旋转/模糊/色相相加，缩放/透明度/滤镜倍率相乘 */
export function mergeAnimationProps(list: AnimationProps[]): AnimationProps {
  if (list.length === 0) return {};
  if (list.length === 1) return { ...list[0] };
  const merged: AnimationProps = {};
  let hasX = false;
  let hasY = false;
  let hasRotation = false;
  let hasSkewX = false;
  let hasSkewY = false;
  let hasBlur = false;
  let hasHue = false;
  let hasScaleX = false;
  let hasScaleY = false;
  let hasOpacity = false;
  let hasBrightness = false;
  let hasSaturation = false;
  let hasProgress = false;
  let hasCount = false;
  let hasWipe = false;

  let x = 0;
  let y = 0;
  let rotation = 0;
  let skewX = 0;
  let skewY = 0;
  let blur = 0;
  let hue = 0;
  let scaleX = 1;
  let scaleY = 1;
  let opacity = 1;
  let brightness = 1;
  let saturation = 1;
  let progress = 1;
  let countProgress = 1;
  let wipe = 1;

  for (const props of list) {
    if (typeof props.x === 'number') {
      hasX = true;
      x += props.x;
    }
    if (typeof props.y === 'number') {
      hasY = true;
      y += props.y;
    }
    if (typeof props.rotation === 'number') {
      hasRotation = true;
      rotation += props.rotation;
    }
    if (typeof props.skewX === 'number') {
      hasSkewX = true;
      skewX += props.skewX;
    }
    if (typeof props.skewY === 'number') {
      hasSkewY = true;
      skewY += props.skewY;
    }
    if (typeof props.blur === 'number') {
      hasBlur = true;
      blur += props.blur;
    }
    if (typeof props.hue === 'number') {
      hasHue = true;
      hue += props.hue;
    }
    if (typeof props.scaleX === 'number') {
      hasScaleX = true;
      scaleX *= props.scaleX;
    }
    if (typeof props.scaleY === 'number') {
      hasScaleY = true;
      scaleY *= props.scaleY;
    }
    if (typeof props.opacity === 'number') {
      hasOpacity = true;
      opacity *= props.opacity;
    }
    if (typeof props.brightness === 'number') {
      hasBrightness = true;
      brightness *= props.brightness;
    }
    if (typeof props.saturation === 'number') {
      hasSaturation = true;
      saturation *= props.saturation;
    }
    if (typeof props.progress === 'number') {
      hasProgress = true;
      progress *= props.progress;
    }
    if (typeof props.countProgress === 'number') {
      hasCount = true;
      countProgress *= props.countProgress;
    }
    if (typeof props.wipe === 'number') {
      hasWipe = true;
      wipe *= props.wipe;
    }
  }

  if (hasX) merged.x = x;
  if (hasY) merged.y = y;
  if (hasRotation) merged.rotation = rotation;
  if (hasSkewX) merged.skewX = skewX;
  if (hasSkewY) merged.skewY = skewY;
  if (hasBlur) merged.blur = blur;
  if (hasHue) merged.hue = hue;
  if (hasScaleX) merged.scaleX = scaleX;
  if (hasScaleY) merged.scaleY = scaleY;
  if (hasOpacity) merged.opacity = opacity;
  if (hasBrightness) merged.brightness = brightness;
  if (hasSaturation) merged.saturation = saturation;
  if (hasProgress) merged.progress = progress;
  if (hasCount) merged.countProgress = countProgress;
  if (hasWipe) merged.wipe = wipe;
  return merged;
}

/** 将基础视觉属性与合成后的动画属性合并为节点最终状态 */
export function composeNodeState(base: BaseVisualState, anim?: AnimationProps): ComposedNodeState {
  const a = anim ?? {};
  return {
    x: base.x + (a.x ?? 0),
    y: base.y + (a.y ?? 0),
    rotation: base.rotation + (a.rotation ?? 0),
    scaleX: base.scaleX * (a.scaleX ?? 1),
    scaleY: base.scaleY * (a.scaleY ?? 1),
    skewX: base.skewX + (a.skewX ?? 0),
    skewY: base.skewY + (a.skewY ?? 0),
    opacity: Math.max(0, Math.min(1, base.opacity * (a.opacity ?? 1))),
    blur: Math.max(0, base.filters.blur + (a.blur ?? 0)),
    brightness: Math.max(0, base.filters.brightness * (a.brightness ?? 1)),
    saturation: Math.max(0, base.filters.saturation * (a.saturation ?? 1)),
    hue: base.filters.hue + (a.hue ?? 0),
    progress: Math.max(0, Math.min(1, a.progress ?? 1)),
    countProgress: Math.max(0, Math.min(1, a.countProgress ?? 1)),
    wipe: Math.max(0, Math.min(1, a.wipe ?? 1)),
  };
}

/** 收集页面内所有节点（含分组子节点），按绘制顺序返回，用于动画排布与时间线展示 */
export function flattenNodes(nodes: SceneNode[]): SceneNode[] {
  const result: SceneNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.type === 'group') result.push(...flattenNodes(node.children));
  }
  return result;
}

export interface ScheduledClip {
  nodeId: string;
  nodeName: string;
  clip: AnimationClip;
  /** 相对页面进入时刻的开始时间（毫秒） */
  start: number;
  /** 片段结束时间；无限循环按一个周期计 */
  end: number;
  infinite: boolean;
}

export interface EnterSchedule {
  items: ScheduledClip[];
  total: number;
}

/** 计算页面进入时所有入场动画片段的开始时间与总时长 */
export function scheduleEnterClips(nodes: SceneNode[]): EnterSchedule {
  const items: ScheduledClip[] = [];
  const flat = flattenNodes(nodes);
  let previousStart = 0;
  let previousEnd = 0;
  let hasPrevious = false;

  for (const node of flat) {
    const clips = (node.animations ?? []).filter((clip) => clip.enabled && clip.trigger === 'enter');
    for (const clip of clips) {
      const delay = Math.max(0, clip.delay || 0);
      let start = delay;
      if (hasPrevious) {
        if (clip.startMode === 'afterPrev') start = previousEnd + delay;
        else if (clip.startMode === 'withPrev') start = previousStart + delay;
      }
      const infinite = clip.repeat < 0;
      const cycles = infinite ? 1 : Math.max(1, Math.floor(clip.repeat) + 1);
      const duration = Math.max(1, clip.duration || 1);
      const end = start + duration * cycles;
      items.push({ nodeId: node.id, nodeName: node.name, clip, start, end, infinite });
      previousStart = start;
      previousEnd = end;
      hasPrevious = true;
    }
  }

  let total = 0;
  for (const item of items) {
    if (!item.infinite) total = Math.max(total, item.end);
  }
  if (total === 0 && items.length > 0) {
    total = Math.max(...items.map((item) => item.start + Math.max(1, item.clip.duration || 1)));
  }
  return { items, total };
}

/** 便捷方法：读取节点基础视觉属性 */
export function baseVisualOf(node: BaseNode): BaseVisualState {
  return {
    x: node.x,
    y: node.y,
    rotation: node.rotation,
    scaleX: node.scaleX,
    scaleY: node.scaleY,
    skewX: node.skewX,
    skewY: node.skewY,
    opacity: node.opacity,
    filters: node.filters,
  };
}
