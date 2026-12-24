/**
 * 动画求值与动画预设纯逻辑测试：
 * 缓动函数、关键帧插值、片段循环/往返求值、属性合并与节点状态合成、
 * 节点展开与入场动画排布，以及动画预设库的完整性、筛选与片段创建规则。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { createNode } from '../src/shared/defaults';
import {
  ANIMATION_PRESETS,
  ANIMATABLE_PROPERTY_META,
  PRESET_GROUPS,
  createBlankClip,
  createClipFromPreset,
  getPreset,
  presetsForNode,
} from '../src/shared/animationPresets';
import {
  EASING_OPTIONS,
  baseVisualOf,
  composeNodeState,
  ease,
  easingLabel,
  evaluateClip,
  evaluateKeyframes,
  flattenNodes,
  mergeAnimationProps,
  scheduleEnterClips,
} from '../src/shared/animation';
import type { BaseVisualState } from '../src/shared/animation';
import type {
  AnimationClip,
  AnimationProps,
  AnimationTrigger,
  EasingName,
  Keyframe,
  SceneNode,
} from '../src/shared/types';

const DEFAULT_CLIP_KEYFRAMES: Keyframe[] = [
  { time: 0, props: { opacity: 0, y: 0 } },
  { time: 1, props: { opacity: 1, y: 100 } },
];

type ClipOverrides = Partial<Omit<AnimationClip, 'keyframes'>> & { keyframes?: Keyframe[] };

/** 创建测试用动画片段，默认 1000ms 线性播放 opacity/y 关键帧 */
function makeClip(overrides: ClipOverrides = {}): AnimationClip {
  const { keyframes = DEFAULT_CLIP_KEYFRAMES, ...rest } = overrides;
  return {
    id: 'a_test',
    name: '测试片段',
    trigger: 'enter',
    startMode: 'delay',
    delay: 0,
    duration: 1000,
    easing: 'linear',
    repeat: 0,
    yoyo: false,
    enabled: true,
    ...rest,
    keyframes,
  };
}

function makeLeaf(id: string, name: string, animations: AnimationClip[] = []): SceneNode {
  return createNode('text', { id, name, animations });
}

function makeGroup(id: string, name: string, children: SceneNode[]): SceneNode {
  return createNode('group', { id, name, children });
}

function assertClose(actual: number, expected: number, message?: string): void {
  assert.ok(
    Math.abs(actual - expected) <= 1e-9,
    message ?? `期望 ${expected}，实际 ${actual}`,
  );
}

test('ease：线性恒等、输入夹取、端点与标签映射', () => {
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    assert.equal(ease('linear', t), t);
  }
  assert.equal(ease('linear', -2), 0);
  assert.equal(ease('linear', 5), 1);
  assert.equal(ease('nonexistent-easing' as EasingName, 0.37), 0.37);

  const easingIds = new Set<EasingName>();
  for (const option of EASING_OPTIONS) {
    easingIds.add(option.id);
    assertClose(ease(option.id, 0), 0, `${option.id} 起点应为 0`);
    assertClose(ease(option.id, 1), 1, `${option.id} 终点应为 1`);
    assert.equal(easingLabel(option.id), option.label);
    assert.ok(option.label.length > 0);
  }
  assert.equal(easingIds.size, EASING_OPTIONS.length, '缓动选项 ID 应唯一');
  assert.ok(easingIds.has('linear') && easingIds.has('easeOutBounce'));
});

test('ease：典型缓动中点解析值与回弹超调', () => {
  assert.equal(ease('easeInQuad', 0.5), 0.25);
  assert.equal(ease('easeOutQuad', 0.5), 0.75);
  assert.equal(ease('easeInOutQuad', 0.5), 0.5);
  assert.equal(ease('easeInCubic', 0.5), 0.125);
  assert.equal(ease('easeOutCubic', 0.5), 0.875);
  assert.equal(ease('easeInOutCubic', 0.5), 0.5);
  assert.equal(ease('easeInQuart', 0.5), 0.0625);
  assert.equal(ease('easeOutQuart', 0.5), 0.9375);
  assert.equal(ease('easeInOutQuart', 0.5), 0.5);
  assertClose(ease('easeInOutSine', 0.5), 0.5);

  // 回弹类缓动会越过 0~1 区间
  assert.ok(ease('easeInBack', 0.5) < 0);
  assert.ok(ease('easeOutBack', 0.8) > 1);
  assertClose(ease('easeOutElastic', 0.5), 1.015625);
  assertClose(ease('easeOutBounce', 0.5), 0.765625);
  assert.ok(ease('easeOutBounce', 0.8) < 1);
});

test('evaluateKeyframes：空输入、前后边界与单关键帧', () => {
  assert.deepEqual(evaluateKeyframes([], 0.5), {});
  assert.deepEqual(
    evaluateKeyframes(
      [
        { time: 0, props: {} },
        { time: 1, props: {} },
      ],
      0.5,
    ),
    {},
  );

  const frames: Keyframe[] = [
    { time: 0.4, props: { x: 10 } },
    { time: 0.6, props: { x: 20 } },
  ];
  assert.deepEqual(evaluateKeyframes(frames, 0.1), { x: 10 });
  assert.deepEqual(evaluateKeyframes(frames, 0.4), { x: 10 });
  assert.deepEqual(evaluateKeyframes(frames, 0.5), { x: 15 });
  assert.deepEqual(evaluateKeyframes(frames, 0.6), { x: 20 });
  assert.deepEqual(evaluateKeyframes(frames, 0.95), { x: 20 });

  const single: Keyframe[] = [{ time: 0.4, props: { x: 7 } }];
  assert.deepEqual(evaluateKeyframes(single, 0), { x: 7 });
  assert.deepEqual(evaluateKeyframes(single, 0.4), { x: 7 });
  assert.deepEqual(evaluateKeyframes(single, 1), { x: 7 });

  const full: Keyframe[] = [
    { time: 0, props: { x: 0 } },
    { time: 0.5, props: { x: 50 } },
    { time: 1, props: { x: 100 } },
  ];
  assert.deepEqual(evaluateKeyframes(full, -1), { x: 0 });
  assert.deepEqual(evaluateKeyframes(full, 5), { x: 100 });
});

test('evaluateKeyframes：乱序排序、区间线性插值与缓动', () => {
  const unsorted: Keyframe[] = [
    { time: 1, props: { x: 20 } },
    { time: 0, props: { x: 0 } },
    { time: 0.5, props: { x: 100 } },
  ];
  assert.deepEqual(evaluateKeyframes(unsorted, 0.25), { x: 50 });
  assert.deepEqual(evaluateKeyframes(unsorted, 0.75), { x: 60 });
  assert.deepEqual(evaluateKeyframes(unsorted, 0.5), { x: 100 });
  assert.deepEqual(evaluateKeyframes(unsorted, 0.25, 'easeInQuad'), { x: 25 });
  assert.deepEqual(evaluateKeyframes(unsorted, 0.75, 'easeInQuad'), { x: 80 });
  assert.deepEqual(evaluateKeyframes(unsorted, 0.5, 'easeInQuad'), { x: 100 });
});

test('evaluateKeyframes：属性轨道独立、无效值跳过与时间夹取', () => {
  const independent: Keyframe[] = [
    { time: 0, props: { x: 0, opacity: 0 } },
    { time: 0.5, props: { y: 10 } },
    { time: 1, props: { x: 100, opacity: 1 } },
  ];
  assert.deepEqual(evaluateKeyframes(independent, 0.5), { x: 50, y: 10, opacity: 0.5 });

  const withInvalid: Keyframe[] = [
    { time: 0, props: { x: 0 } },
    { time: 0.5, props: { x: Number.NaN } },
    { time: 0.8, props: { x: Number.POSITIVE_INFINITY } },
    { time: 1, props: { x: 100 } },
  ];
  assert.deepEqual(evaluateKeyframes(withInvalid, 0.25), { x: 25 });
  assert.deepEqual(evaluateKeyframes(withInvalid, 0.5), { x: 50 });

  const extraProps = { x: 5, bogus: 9 } as unknown as AnimationProps;
  const filtered = evaluateKeyframes([{ time: 0, props: extraProps }], 0.5);
  assert.deepEqual(filtered, { x: 5 });
  assert.equal('bogus' in filtered, false);

  const clampedTimes: Keyframe[] = [
    { time: -2, props: { x: 10 } },
    { time: 0.5, props: { x: 20 } },
    { time: 3, props: { x: 30 } },
  ];
  assert.deepEqual(evaluateKeyframes(clampedTimes, 0), { x: 10 });
  assert.deepEqual(evaluateKeyframes(clampedTimes, 0.25), { x: 15 });
  assert.deepEqual(evaluateKeyframes(clampedTimes, 0.75), { x: 25 });
  assert.deepEqual(evaluateKeyframes(clampedTimes, 1), { x: 30 });
});

test('evaluateClip：单次播放的起点、中点与终点', () => {
  const clip = makeClip();
  const start = evaluateClip(clip, 0);
  assert.deepEqual(start, {
    props: { opacity: 0, y: 0 },
    done: false,
    progress: 0,
    valid: true,
  });

  const mid = evaluateClip(clip, 500);
  assert.deepEqual(mid, {
    props: { opacity: 0.5, y: 50 },
    done: false,
    progress: 0.5,
    valid: true,
  });

  const almost = evaluateClip(clip, 999);
  assert.equal(almost.done, false);
  assert.equal(almost.progress, 0.999);

  const end = evaluateClip(clip, 1000);
  assert.deepEqual(end, {
    props: { opacity: 1, y: 100 },
    done: true,
    progress: 1,
    valid: true,
  });

  assert.deepEqual(evaluateClip(clip, 999999), end);
});

test('evaluateClip：多次 repeat 的周期边界与完成终值', () => {
  const twice = makeClip({ repeat: 1 });
  assert.equal(evaluateClip(twice, 0).progress, 0);
  const boundary = evaluateClip(twice, 1000);
  assert.equal(boundary.done, false);
  assert.equal(boundary.progress, 0);
  assert.deepEqual(boundary.props, { opacity: 0, y: 0 });

  const midSecond = evaluateClip(twice, 1500);
  assert.equal(midSecond.done, false);
  assert.equal(midSecond.progress, 0.5);

  assert.equal(evaluateClip(twice, 1999).done, false);
  const finished = evaluateClip(twice, 2000);
  assert.equal(finished.done, true);
  assert.equal(finished.progress, 1);
  assert.deepEqual(finished.props, { opacity: 1, y: 100 });
  assert.equal(evaluateClip(twice, 2500).done, true);

  // 小数 repeat 向下取整：2.7 表示再重复 2 次，共 3 个周期
  const fractional = makeClip({ repeat: 2.7 });
  assert.equal(evaluateClip(fractional, 2999).done, false);
  assert.equal(evaluateClip(fractional, 3000).done, true);

  // 0.5 仍按 1 个周期处理
  const half = makeClip({ repeat: 0.5 });
  assert.equal(evaluateClip(half, 999).done, false);
  assert.equal(evaluateClip(half, 1000).done, true);
});

test('evaluateClip：yoyo 往返与终帧方向', () => {
  const clip = makeClip({ yoyo: true, repeat: 1 });
  assert.equal(evaluateClip(clip, 250).progress, 0.25);

  const reverse = evaluateClip(clip, 1250);
  assert.equal(reverse.done, false);
  assert.equal(reverse.progress, 0.75);
  assert.deepEqual(reverse.props, { opacity: 0.75, y: 75 });

  const reverseEnd = evaluateClip(clip, 1750);
  assert.equal(reverseEnd.done, false);
  assert.equal(reverseEnd.progress, 0.25);

  // 两个周期（第 0、1 周期），末周期为奇数，结束时回到起点
  const finished = evaluateClip(clip, 2000);
  assert.equal(finished.done, true);
  assert.equal(finished.progress, 0);
  assert.deepEqual(finished.props, { opacity: 0, y: 0 });

  // 三个周期，末周期为偶数，结束时停在终点
  const threeCycles = makeClip({ yoyo: true, repeat: 2 });
  const finishedEven = evaluateClip(threeCycles, 3000);
  assert.equal(finishedEven.done, true);
  assert.equal(finishedEven.progress, 1);
  assert.deepEqual(finishedEven.props, { opacity: 1, y: 100 });
  assert.equal(evaluateClip(threeCycles, 2500).progress, 0.5);

  const noYoyo = makeClip({ yoyo: false, repeat: 1 });
  assert.equal(evaluateClip(noYoyo, 1250).progress, 0.25);
});

test('evaluateClip：无限循环（repeat 为负）不结束', () => {
  const loop = makeClip({ repeat: -1 });
  assert.equal(evaluateClip(loop, 500).progress, 0.5);
  const wrapped = evaluateClip(loop, 1000);
  assert.equal(wrapped.done, false);
  assert.equal(wrapped.progress, 0);
  assert.equal(wrapped.valid, true);
  assert.equal(evaluateClip(loop, 10500).progress, 0.5);
  assert.equal(evaluateClip(loop, 1_000_000_000).done, false);
  assert.equal(evaluateClip(loop, 1_000_000_000).progress, 0);

  const otherNegative = makeClip({ repeat: -4 });
  const at32 = evaluateClip(otherNegative, 3200);
  assert.equal(at32.done, false);
  assert.equal(at32.progress, 0.2);

  const yoyoLoop = makeClip({ repeat: -1, yoyo: true });
  assert.equal(evaluateClip(yoyoLoop, 1250).progress, 0.75);
  assert.equal(evaluateClip(yoyoLoop, 2250).progress, 0.25);
  assert.equal(evaluateClip(yoyoLoop, 1_000_000_250).done, false);
  assert.equal(evaluateClip(yoyoLoop, 1_000_000_250).progress, 0.25);
});

test('evaluateClip：非法边界输入、缓动与多通道独立', () => {
  const clip = makeClip();
  const negative = evaluateClip(clip, -250);
  assert.equal(negative.progress, 0);
  assert.equal(negative.done, false);
  assert.deepEqual(negative.props, { opacity: 0, y: 0 });

  const zeroDuration = makeClip({ duration: 0 });
  assert.equal(evaluateClip(zeroDuration, 0.5).progress, 0.5);
  assert.equal(evaluateClip(zeroDuration, 0.5).done, false);
  assert.equal(evaluateClip(zeroDuration, 1).done, true);

  const negativeDuration = makeClip({ duration: -50 });
  assert.equal(evaluateClip(negativeDuration, 0.25).progress, 0.25);
  assert.equal(evaluateClip(negativeDuration, 1).done, true);

  const eased = makeClip({ easing: 'easeInQuad' });
  const easedMid = evaluateClip(eased, 500);
  assert.equal(easedMid.done, false);
  assert.equal(easedMid.progress, 0.5);
  assert.deepEqual(easedMid.props, { opacity: 0.25, y: 25 });

  const channels = makeClip({
    keyframes: [
      { time: 0, props: { progress: 0, countProgress: 1, wipe: 0 } },
      { time: 1, props: { progress: 1, countProgress: 0, wipe: 1 } },
    ],
  });
  const channelsMid = evaluateClip(channels, 500);
  assert.deepEqual(channelsMid.props, { progress: 0.5, countProgress: 0.5, wipe: 0.5 });

  const progressOnly = makeClip({
    keyframes: [
      { time: 0, props: { progress: 0 } },
      { time: 1, props: { progress: 1 } },
    ],
  });
  const progressProps = evaluateClip(progressOnly, 500).props;
  assert.deepEqual(progressProps, { progress: 0.5 });
  assert.equal('countProgress' in progressProps, false);
});

test('mergeAnimationProps：空列表、单元素与缺失属性', () => {
  assert.deepEqual(mergeAnimationProps([]), {});

  const single: AnimationProps = { x: 1, opacity: 0.5 };
  const mergedSingle = mergeAnimationProps([single]);
  assert.deepEqual(mergedSingle, { x: 1, opacity: 0.5 });
  assert.notEqual(mergedSingle, single, '单元素应返回浅拷贝');

  const separate = mergeAnimationProps([{ x: 2 }, { y: 3 }]);
  assert.deepEqual(separate, { x: 2, y: 3 });
  assert.equal('scaleX' in separate, false);
  assert.equal('opacity' in separate, false);

  assert.deepEqual(mergeAnimationProps([{}, {}]), {});
  const additiveOnly = mergeAnimationProps([{ x: 1 }, { x: 2 }]);
  assert.deepEqual(additiveOnly, { x: 3 });
  assert.equal('opacity' in additiveOnly, false);
});

test('mergeAnimationProps：加性相加、乘性相乘与零值保留', () => {
  const merged = mergeAnimationProps([
    {
      x: 10,
      y: -5,
      rotation: 30,
      skewX: 2,
      skewY: -1,
      blur: 4,
      hue: 20,
      scaleX: 2,
      scaleY: 0.5,
      opacity: 0.5,
      brightness: 1.5,
      saturation: 0.8,
      progress: 0.5,
      countProgress: 0.8,
      wipe: 0.25,
    },
    {
      x: -3,
      y: 2,
      rotation: -10,
      skewX: 1,
      skewY: 3,
      blur: 6,
      hue: -5,
      scaleX: 1.5,
      scaleY: 2,
      opacity: 0.4,
      brightness: 2,
      saturation: 0.5,
      progress: 0.5,
      countProgress: 0.5,
      wipe: 0.5,
    },
  ]);
  assert.equal(merged.x, 7);
  assert.equal(merged.y, -3);
  assert.equal(merged.rotation, 20);
  assert.equal(merged.skewX, 3);
  assert.equal(merged.skewY, 2);
  assert.equal(merged.blur, 10);
  assert.equal(merged.hue, 15);
  assert.equal(merged.scaleX, 3);
  assert.equal(merged.scaleY, 1);
  assertClose(merged.opacity ?? Number.NaN, 0.2);
  assert.equal(merged.brightness, 3);
  assertClose(merged.saturation ?? Number.NaN, 0.4);
  assert.equal(merged.progress, 0.25);
  assertClose(merged.countProgress ?? Number.NaN, 0.4);
  assert.equal(merged.wipe, 0.125);

  const zeros = mergeAnimationProps([{ x: 0, opacity: 0 }, { x: 0, opacity: 2 }]);
  assert.equal(zeros.x, 0);
  assert.equal('x' in zeros, true);
  assert.equal(zeros.opacity, 0);
  assert.equal('opacity' in zeros, true);

  const singleMultiplicative = mergeAnimationProps([{ opacity: 0.5 }]);
  assert.equal(singleMultiplicative.opacity, 0.5);
});

test('composeNodeState：基础值与动画值按加性/乘性合成', () => {
  const base: BaseVisualState = {
    x: 100,
    y: 50,
    rotation: 10,
    scaleX: 2,
    scaleY: 0.5,
    skewX: 1,
    skewY: 2,
    opacity: 0.8,
    filters: { blur: 2, brightness: 1.2, saturation: 0.9, hue: 15 },
  };
  const composed = composeNodeState(base, {
    x: -20,
    y: 30,
    rotation: 45,
    skewX: 3,
    skewY: -1,
    blur: 3,
    hue: -30,
    scaleX: 1.5,
    scaleY: 4,
    opacity: 0.5,
    brightness: 2,
    saturation: 0.5,
  });

  assert.equal(composed.x, 80);
  assert.equal(composed.y, 80);
  assert.equal(composed.rotation, 55);
  assert.equal(composed.scaleX, 3);
  assert.equal(composed.scaleY, 2);
  assert.equal(composed.skewX, 4);
  assert.equal(composed.skewY, 1);
  assertClose(composed.opacity, 0.4);
  assert.equal(composed.blur, 5);
  assertClose(composed.brightness, 2.4);
  assertClose(composed.saturation, 0.45);
  assert.equal(composed.hue, -15);
  assert.equal(composed.progress, 1);
  assert.equal(composed.countProgress, 1);
  assert.equal(composed.wipe, 1);
  assert.equal(base.opacity, 0.8);
  assert.deepEqual(base.filters, { blur: 2, brightness: 1.2, saturation: 0.9, hue: 15 });

  const withoutAnim = composeNodeState(base);
  assert.equal(withoutAnim.x, 100);
  assert.equal(withoutAnim.y, 50);
  assert.equal(withoutAnim.rotation, 10);
  assert.equal(withoutAnim.scaleX, 2);
  assert.equal(withoutAnim.scaleY, 0.5);
  assert.equal(withoutAnim.skewX, 1);
  assert.equal(withoutAnim.skewY, 2);
  assert.equal(withoutAnim.opacity, 0.8);
  assert.equal(withoutAnim.blur, 2);
  assert.equal(withoutAnim.brightness, 1.2);
  assert.equal(withoutAnim.saturation, 0.9);
  assert.equal(withoutAnim.hue, 15);
  assert.equal(withoutAnim.progress, 1);
  assert.equal(withoutAnim.countProgress, 1);
  assert.equal(withoutAnim.wipe, 1);
});

test('composeNodeState：透明度、滤镜下限与进度通道的夹取', () => {
  const base: BaseVisualState = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    skewX: 0,
    skewY: 0,
    opacity: 0.9,
    filters: { blur: 5, brightness: 1, saturation: 1, hue: 0 },
  };

  const high = composeNodeState(base, {
    opacity: 2,
    progress: 2,
    countProgress: 1.5,
    wipe: 1.2,
  });
  assert.equal(high.opacity, 1);
  assert.equal(high.progress, 1);
  assert.equal(high.countProgress, 1);
  assert.equal(high.wipe, 1);

  const low = composeNodeState(base, {
    opacity: 0.5,
    brightness: -2,
    saturation: -1,
    blur: -10,
    progress: -0.2,
    countProgress: -1,
    wipe: -0.1,
  });
  assertClose(low.opacity, 0.45);
  assert.equal(low.brightness, 0);
  assert.equal(low.saturation, 0);
  assert.equal(low.blur, 0);
  assert.equal(low.progress, 0);
  assert.equal(low.countProgress, 0);
  assert.equal(low.wipe, 0);

  const baseOutOfRange = composeNodeState({
    ...base,
    opacity: 1.4,
    filters: { blur: -3, brightness: -1, saturation: -2, hue: 0 },
  });
  assert.equal(baseOutOfRange.opacity, 1);
  assert.equal(baseOutOfRange.blur, 0);
  assert.equal(baseOutOfRange.brightness, 0);
  assert.equal(baseOutOfRange.saturation, 0);

  const onlyProgress = composeNodeState(base, { progress: 0.25 });
  assert.equal(onlyProgress.progress, 0.25);
  assert.equal(onlyProgress.countProgress, 1);
  assert.equal(onlyProgress.wipe, 1);
  assert.equal(onlyProgress.opacity, 0.9);
});

test('flattenNodes：深度优先展开节点与嵌套分组', () => {
  const leaf1 = makeLeaf('t1', '节点1');
  const leaf2 = makeLeaf('t2', '节点2');
  const leaf3 = makeLeaf('t3', '节点3');
  const leaf4 = makeLeaf('t4', '节点4');
  const inner = makeGroup('g2', '内层分组', [leaf3]);
  const outer = makeGroup('g1', '外层分组', [leaf2, inner]);
  const nodes = [leaf1, outer, leaf4];

  const flat = flattenNodes(nodes);
  assert.deepEqual(
    flat.map((node) => node.id),
    ['t1', 'g1', 't2', 'g2', 't3', 't4'],
  );
  assert.equal(flat[0], leaf1);
  assert.equal(flat[4], leaf3);
  assert.equal(nodes.length, 3);
  assert.deepEqual(flattenNodes([]), []);
  assert.deepEqual(flattenNodes([makeGroup('empty', '空分组', [])]).map((node) => node.id), ['empty']);
});

test('scheduleEnterClips：仅排布启用的 enter 片段并按展开顺序', () => {
  const enterA = makeClip({ id: 'c1', delay: 0 });
  const disabled = makeClip({ id: 'c2', enabled: false });
  const clickA = makeClip({ id: 'c3', trigger: 'click' });
  const groupEnter = makeClip({ id: 'c4', delay: 100 });
  const childEnter = makeClip({ id: 'c5', delay: 50 });
  const manualB = makeClip({ id: 'c6', trigger: 'manual' });
  const hoverB = makeClip({ id: 'c7', trigger: 'hover' });

  const leafA = makeLeaf('n1', '节点A', [enterA, disabled, clickA]);
  const child = makeLeaf('n2', '子节点', [childEnter]);
  const groupNode = makeGroup('g1', '分组', [child]);
  groupNode.animations = [groupEnter];
  const leafB = makeLeaf('n3', '节点B', [manualB, hoverB]);

  const schedule = scheduleEnterClips([leafA, groupNode, leafB]);
  assert.deepEqual(
    schedule.items.map((item) => item.clip.id),
    ['c1', 'c4', 'c5'],
  );
  assert.equal(schedule.items[0].nodeId, 'n1');
  assert.equal(schedule.items[0].nodeName, '节点A');
  assert.equal(schedule.items[0].clip, enterA);
  assert.equal(schedule.items[1].nodeId, 'g1');
  assert.equal(schedule.items[2].nodeId, 'n2');
  assert.equal(schedule.items[2].clip, childEnter);
  assert.ok(schedule.items.every((item) => item.infinite === false));
  assert.equal(schedule.total, 1100);
});

test('scheduleEnterClips：delay、afterPrev 与 withPrev 排布', () => {
  const a1 = makeClip({ id: 'a1', delay: 100, startMode: 'delay', duration: 1000, repeat: 0 });
  const a2 = makeClip({ id: 'a2', delay: 50, startMode: 'afterPrev', duration: 500, repeat: 0 });
  const a3 = makeClip({ id: 'a3', delay: 20, startMode: 'withPrev', duration: 300, repeat: 1 });
  const b1 = makeClip({ id: 'b1', delay: 10, startMode: 'afterPrev', duration: 200, repeat: 0 });
  const nodeA = makeLeaf('A', '节点A', [a1, a2, a3]);
  const nodeB = makeLeaf('B', '节点B', [b1]);

  const schedule = scheduleEnterClips([nodeA, nodeB]);
  assert.deepEqual(
    schedule.items.map((item) => [item.clip.id, item.start, item.end]),
    [
      ['a1', 100, 1100],
      ['a2', 1150, 1650],
      ['a3', 1170, 1770],
      ['b1', 1780, 1980],
    ],
  );
  assert.equal(schedule.total, 1980);

  const afterFirst = scheduleEnterClips([
    makeLeaf('X', 'X', [makeClip({ id: 'x1', delay: 30, startMode: 'afterPrev', duration: 100 })]),
  ]);
  assert.equal(afterFirst.items[0].start, 30);
  assert.equal(afterFirst.items[0].end, 130);

  const withFirst = scheduleEnterClips([
    makeLeaf('Y', 'Y', [makeClip({ id: 'y1', delay: 25, startMode: 'withPrev', duration: 100 })]),
  ]);
  assert.equal(withFirst.items[0].start, 25);

  const negativeDelay = scheduleEnterClips([
    makeLeaf('Z', 'Z', [makeClip({ id: 'z1', delay: -20, startMode: 'delay', duration: 100 })]),
  ]);
  assert.equal(negativeDelay.items[0].start, 0);
  assert.equal(negativeDelay.items[0].end, 100);
});

test('scheduleEnterClips：总时长计算、无限循环排除与兜底', () => {
  const inf = makeClip({ id: 'inf', delay: 500, duration: 2000, repeat: -1 });
  const finite = makeClip({ id: 'fin', delay: 100, startMode: 'delay', duration: 300, repeat: 0 });
  const afterFinite = makeClip({ id: 'after', delay: 0, startMode: 'afterPrev', duration: 400, repeat: 0 });
  const mixed = scheduleEnterClips([makeLeaf('n', '节点', [inf, finite, afterFinite])]);
  assert.deepEqual(
    mixed.items.map((item) => [item.clip.id, item.start, item.end, item.infinite]),
    [
      ['inf', 500, 2500, true],
      ['fin', 100, 400, false],
      ['after', 400, 800, false],
    ],
  );
  assert.equal(mixed.total, 800, '无限循环片段不计入总时长');

  const afterInfinite = makeClip({ id: 'after2', delay: 0, startMode: 'afterPrev', duration: 400, repeat: 0 });
  const chained = scheduleEnterClips([makeLeaf('n', '节点', [inf, afterInfinite])]);
  assert.equal(chained.items[1].start, 2500);
  assert.equal(chained.items[1].end, 2900);
  assert.equal(chained.total, 2900);

  const onlyInfinite = scheduleEnterClips([
    makeLeaf('n', '节点', [makeClip({ id: 'i1', delay: 300, duration: 1200, repeat: -1 })]),
  ]);
  assert.equal(onlyInfinite.items[0].end, 1500);
  assert.equal(onlyInfinite.total, 1500);

  const zeroDurationInfinite = scheduleEnterClips([
    makeLeaf('n', '节点', [makeClip({ id: 'i2', delay: 0, duration: 0, repeat: -1 })]),
  ]);
  assert.equal(zeroDurationInfinite.items[0].end, 1);
  assert.equal(zeroDurationInfinite.total, 1);

  const repeated = scheduleEnterClips([
    makeLeaf('n', '节点', [makeClip({ id: 'r1', duration: 250, repeat: 1 })]),
  ]);
  assert.equal(repeated.items[0].end, 500);
  assert.equal(repeated.total, 500);

  assert.deepEqual(scheduleEnterClips([]), { items: [], total: 0 });
  assert.deepEqual(scheduleEnterClips([makeLeaf('idle', '无动画')]), { items: [], total: 0 });
});

test('baseVisualOf：读取节点基础视觉属性', () => {
  const node = createNode('text', {
    id: 'n1',
    name: '基础节点',
    x: 12,
    y: 34,
    rotation: 15,
    scaleX: 1.2,
    scaleY: 0.8,
    skewX: 5,
    skewY: -5,
    opacity: 0.7,
    filters: { blur: 3, brightness: 1.1, saturation: 0.9, hue: 20 },
  });
  const base = baseVisualOf(node);
  assert.deepEqual(base, {
    x: 12,
    y: 34,
    rotation: 15,
    scaleX: 1.2,
    scaleY: 0.8,
    skewX: 5,
    skewY: -5,
    opacity: 0.7,
    filters: { blur: 3, brightness: 1.1, saturation: 0.9, hue: 20 },
  });
  assert.deepEqual(Object.keys(base).sort(), [
    'filters',
    'opacity',
    'rotation',
    'scaleX',
    'scaleY',
    'skewX',
    'skewY',
    'x',
    'y',
  ]);
});

test('ANIMATION_PRESETS：ID 唯一、取值范围与字段完整', () => {
  const presetIds = ANIMATION_PRESETS.map((preset) => preset.id);
  assert.equal(new Set(presetIds).size, presetIds.length, '预设 ID 应唯一');
  assert.ok(ANIMATION_PRESETS.length > 0);

  const easingIds = new Set<EasingName>(EASING_OPTIONS.map((option) => option.id));
  const triggers: AnimationTrigger[] = ['enter', 'click', 'hover', 'manual'];

  for (const preset of ANIMATION_PRESETS) {
    assert.ok(preset.id.length > 0);
    assert.ok(preset.name.length > 0);
    assert.ok(preset.description.length > 0);
    assert.ok(PRESET_GROUPS.includes(preset.group), `${preset.id} 分组非法`);
    assert.ok(triggers.includes(preset.trigger), `${preset.id} 触发方式非法`);
    assert.ok(Number.isFinite(preset.duration) && preset.duration > 0, `${preset.id} 时长非法`);
    assert.ok(easingIds.has(preset.easing), `${preset.id} 缓动非法`);
    assert.ok(preset.keyframes.length >= 2, `${preset.id} 关键帧不足`);
    assert.equal(preset.keyframes[0].time, 0, `${preset.id} 首帧应为 0`);
    assert.equal(preset.keyframes[preset.keyframes.length - 1].time, 1, `${preset.id} 末帧应为 1`);

    let previousTime = -Infinity;
    for (const frame of preset.keyframes) {
      assert.ok(Number.isFinite(frame.time), `${preset.id} 关键帧时间应为有限数`);
      assert.ok(frame.time >= 0 && frame.time <= 1, `${preset.id} 关键帧时间应在 0~1`);
      assert.ok(frame.time >= previousTime, `${preset.id} 关键帧时间应递增`);
      previousTime = frame.time;
      assert.ok(Object.keys(frame.props).length > 0, `${preset.id} 关键帧属性不应为空`);
    }

    if (preset.repeat !== undefined) {
      assert.ok(Number.isInteger(preset.repeat) && preset.repeat >= -1, `${preset.id} repeat 非法`);
    }
    if (preset.appliesTo !== undefined) {
      assert.ok(preset.appliesTo.length > 0, `${preset.id} appliesTo 不应为空数组`);
    }
  }
});

test('ANIMATABLE_PROPERTY_META：键覆盖完整、唯一且中性值正确', () => {
  const keys = ANIMATABLE_PROPERTY_META.map((item) => item.key);
  assert.equal(new Set(keys).size, keys.length, '元数据键应唯一');
  const expectedKeys = [
    'opacity',
    'x',
    'y',
    'scaleX',
    'scaleY',
    'rotation',
    'skewX',
    'skewY',
    'blur',
    'brightness',
    'saturation',
    'hue',
    'progress',
    'countProgress',
    'wipe',
  ];
  assert.deepEqual([...keys].sort(), [...expectedKeys].sort());

  const neutralOneKeys = new Set([
    'opacity',
    'scaleX',
    'scaleY',
    'brightness',
    'saturation',
    'progress',
    'countProgress',
    'wipe',
  ]);
  for (const item of ANIMATABLE_PROPERTY_META) {
    assert.ok(item.label.length > 0, `${item.key} 缺少名称`);
    assert.ok(item.hint.length > 0, `${item.key} 缺少提示`);
    assert.ok(Number.isFinite(item.step) && item.step > 0, `${item.key} 步长非法`);
    assert.equal(item.neutral, neutralOneKeys.has(item.key) ? 1 : 0, `${item.key} 中性值不匹配`);
  }

  const metaKeys = new Set<string>(keys);
  for (const preset of ANIMATION_PRESETS) {
    for (const frame of preset.keyframes) {
      for (const key of Object.keys(frame.props)) {
        assert.ok(metaKeys.has(key), `${preset.id} 使用了未登记属性 ${key}`);
        const value = frame.props[key as keyof AnimationProps];
        assert.ok(typeof value === 'number' && Number.isFinite(value), `${preset.id}.${key} 值非法`);
      }
    }
  }
});

test('getPreset 与 presetsForNode：查找与节点类型筛选', () => {
  assert.equal(getPreset('fadeIn'), ANIMATION_PRESETS[0]);
  assert.equal(getPreset('pulse')?.name, '脉冲');
  assert.equal(getPreset('spin')?.trigger, 'click');
  assert.equal(getPreset('not-a-preset'), undefined);
  assert.equal(getPreset(''), undefined);

  const generalCount = ANIMATION_PRESETS.filter((preset) => !preset.appliesTo).length;
  const textPresets = presetsForNode('text');
  const textIds = textPresets.map((preset) => preset.id);
  assert.equal(textPresets.length, generalCount + 2);
  assert.ok(textIds.includes('fadeIn'));
  assert.ok(textIds.includes('typewriter'));
  assert.ok(textIds.includes('counterUp'));
  assert.ok(!textIds.includes('drawLine'));
  assert.ok(!textIds.includes('chartReveal'));
  assert.ok(!textIds.includes('barFill'));
  for (const preset of textPresets) {
    assert.ok(!preset.appliesTo || preset.appliesTo.includes('text'));
  }

  const shapeLine = presetsForNode('shape', 'line');
  const shapeLineIds = shapeLine.map((preset) => preset.id);
  assert.equal(shapeLine.length, generalCount + 1);
  assert.ok(shapeLineIds.includes('drawLine'));
  assert.ok(shapeLineIds.includes('fadeIn'));
  assert.ok(presetsForNode('shape', 'arrow').some((preset) => preset.id === 'drawLine'));
  assert.equal(presetsForNode('shape', 'rect').length, generalCount);
  assert.ok(!presetsForNode('shape', 'rect').some((preset) => preset.id === 'drawLine'));
  assert.ok(!presetsForNode('shape').some((preset) => preset.id === 'drawLine'));

  const chartPresets = presetsForNode('chart');
  assert.equal(chartPresets.length, generalCount + 1);
  assert.ok(chartPresets.some((preset) => preset.id === 'chartReveal'));
  assert.ok(!chartPresets.some((preset) => preset.id === 'drawLine'));

  const progressPresets = presetsForNode('progress');
  assert.equal(progressPresets.length, generalCount + 1);
  assert.ok(progressPresets.some((preset) => preset.id === 'barFill'));
  assert.ok(!progressPresets.some((preset) => preset.id === 'chartReveal'));

  const groupPresets = presetsForNode('group');
  assert.equal(groupPresets.length, generalCount);
  assert.ok(groupPresets.every((preset) => !preset.appliesTo));
  assert.ok(!groupPresets.some((preset) => preset.id === 'typewriter'));
});

test('createClipFromPreset：默认字段、未知回退、深拷贝与唯一 ID', () => {
  const clip = createClipFromPreset('fadeIn');
  assert.match(clip.id, /^a_/);
  assert.equal(clip.name, '淡入');
  assert.equal(clip.presetId, 'fadeIn');
  assert.equal(clip.trigger, 'enter');
  assert.equal(clip.startMode, 'delay');
  assert.equal(clip.delay, 0);
  assert.equal(clip.duration, 520);
  assert.equal(clip.easing, 'easeOutCubic');
  assert.equal(clip.repeat, 0);
  assert.equal(clip.yoyo, false);
  assert.equal(clip.enabled, true);
  assert.deepEqual(clip.keyframes, [
    { time: 0, props: { opacity: 0 } },
    { time: 1, props: { opacity: 1 } },
  ]);

  const fallback = createClipFromPreset('no-such-preset');
  assert.equal(fallback.presetId, 'fadeIn');
  assert.equal(fallback.name, '淡入');
  assert.equal(fallback.duration, 520);
  assert.equal(fallback.easing, 'easeOutCubic');
  assert.match(fallback.id, /^a_/);

  const preset = getPreset('fadeIn');
  assert.ok(preset);
  assert.notEqual(clip.keyframes, preset.keyframes);
  assert.notEqual(clip.keyframes[0], preset.keyframes[0]);
  assert.notEqual(clip.keyframes[0].props, preset.keyframes[0].props);
  clip.keyframes[0].props.opacity = 42;
  clip.keyframes[0].time = 0.5;
  assert.equal(preset.keyframes[0].props.opacity, 0);
  assert.equal(preset.keyframes[0].time, 0);

  const another = createClipFromPreset('fadeIn');
  assert.notEqual(another.id, clip.id);
  assert.match(another.id, /^a_/);

  const loop = createClipFromPreset('pulseLoop');
  assert.equal(loop.repeat, -1);
  assert.equal(loop.yoyo, true);
  assert.equal(loop.trigger, 'enter');

  const floatClip = createClipFromPreset('float');
  assert.equal(floatClip.repeat, -1);
  assert.equal(floatClip.yoyo, false);

  const pulse = createClipFromPreset('pulse');
  assert.equal(pulse.repeat, 0);
  assert.equal(pulse.yoyo, false);
  assert.equal(pulse.trigger, 'click');
});

test('createClipFromPreset：入场接续、触发覆盖与打字机时长', () => {
  const first = createClipFromPreset('fadeIn', { existingEnterCount: 0 });
  assert.equal(first.startMode, 'delay');
  assert.equal(first.delay, 0);
  const firstDefault = createClipFromPreset('fadeIn');
  assert.equal(firstDefault.startMode, 'delay');
  assert.equal(firstDefault.delay, 0);

  const chained = createClipFromPreset('fadeIn', { existingEnterCount: 2 });
  assert.equal(chained.startMode, 'afterPrev');
  assert.equal(chained.delay, 80);

  const negativeCount = createClipFromPreset('fadeIn', { existingEnterCount: -3 });
  assert.equal(negativeCount.startMode, 'delay');
  assert.equal(negativeCount.delay, 0);

  const explicitWith = createClipFromPreset('fadeIn', { existingEnterCount: 3, startMode: 'withPrev' });
  assert.equal(explicitWith.startMode, 'withPrev');
  assert.equal(explicitWith.delay, 0);

  const explicitDelay = createClipFromPreset('fadeIn', { existingEnterCount: 3, startMode: 'delay' });
  assert.equal(explicitDelay.startMode, 'delay');
  assert.equal(explicitDelay.delay, 0);

  const manualOverride = createClipFromPreset('fadeIn', { existingEnterCount: 2, trigger: 'manual' });
  assert.equal(manualOverride.trigger, 'manual');
  assert.equal(manualOverride.startMode, 'delay');
  assert.equal(manualOverride.delay, 0);

  const pulseDefault = createClipFromPreset('pulse', { existingEnterCount: 4 });
  assert.equal(pulseDefault.trigger, 'click');
  assert.equal(pulseDefault.startMode, 'delay');
  assert.equal(pulseDefault.delay, 0);

  const enterFromPulse = createClipFromPreset('pulse', { existingEnterCount: 1, trigger: 'enter' });
  assert.equal(enterFromPulse.trigger, 'enter');
  assert.equal(enterFromPulse.startMode, 'afterPrev');
  assert.equal(enterFromPulse.delay, 80);

  const hoverDefault = createClipFromPreset('hoverScale');
  assert.equal(hoverDefault.trigger, 'hover');
  assert.equal(hoverDefault.startMode, 'delay');
  assert.equal(hoverDefault.delay, 0);

  assert.equal(createClipFromPreset('typewriter', { textLength: 20 }).duration, 1100);
  assert.equal(createClipFromPreset('typewriter', { textLength: 13 }).duration, 715);
  assert.equal(createClipFromPreset('typewriter', { textLength: 5 }).duration, 700);
  assert.equal(createClipFromPreset('typewriter', { textLength: 100 }).duration, 5000);
  assert.equal(createClipFromPreset('typewriter', { textLength: 0 }).duration, 1200);
  assert.equal(createClipFromPreset('typewriter').duration, 1200);
  assert.equal(createClipFromPreset('typewriter', { textLength: -10 }).duration, 1200);
  assert.equal(createClipFromPreset('fadeIn', { textLength: 40 }).duration, 520);
});

test('createBlankClip：默认字段、示例关键帧与独立实例', () => {
  const blank = createBlankClip();
  assert.match(blank.id, /^a_/);
  assert.equal(blank.name, '自定义动画');
  assert.equal(blank.presetId, undefined);
  assert.equal(blank.trigger, 'enter');
  assert.equal(blank.startMode, 'delay');
  assert.equal(blank.delay, 0);
  assert.equal(blank.duration, 500);
  assert.equal(blank.easing, 'easeOutCubic');
  assert.equal(blank.repeat, 0);
  assert.equal(blank.yoyo, false);
  assert.equal(blank.enabled, true);
  assert.deepEqual(blank.keyframes, [
    { time: 0, props: { opacity: 0, y: 24 } },
    { time: 1, props: { opacity: 1, y: 0 } },
  ]);

  const another = createBlankClip();
  assert.notEqual(blank.id, another.id);
  assert.notEqual(blank.keyframes, another.keyframes);
  blank.keyframes[0].props.opacity = 0.9;
  assert.equal(another.keyframes[0].props.opacity, 0);
});
