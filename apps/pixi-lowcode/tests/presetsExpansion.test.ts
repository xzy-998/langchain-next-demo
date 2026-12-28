/**
 * 动画预设扩充测试：校验新增 12 个预设后预设库总数、分组数量、关键帧结构、
 * 求值结果与循环/结束判定，均只依赖纯逻辑函数，不加载渲染层。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ANIMATION_PRESETS, createClipFromPreset, getPreset } from '@/shared/animationPresets';
import { ANIMATION_PRESET_IDS, FALLBACK_ANIMATION_KEYFRAMES } from '@/shared/animationPresetIndex';
import type { PresetGroup } from '@/shared/animationPresets';
import { evaluateClip } from '@/shared/animation';
import type { AnimationProps, AnimationTrigger } from '@/shared/types';

const GROUP_COUNTS: Record<string, number> = {
  入场: 13,
  强调: 8,
  悬停: 4,
  退出: 8,
  循环: 7,
  特色: 8,
};

const NEW_PRESETS: {
  id: string;
  name: string;
  group: PresetGroup;
  trigger: AnimationTrigger;
}[] = [
  { id: 'rubber-band', name: '橡皮筋', group: '强调', trigger: 'click' },
  { id: 'heartbeat', name: '心跳', group: '强调', trigger: 'click' },
  { id: 'hover-glow', name: '悬停发光', group: '悬停', trigger: 'hover' },
  { id: 'hover-tilt', name: '悬停轻旋', group: '悬停', trigger: 'hover' },
  { id: 'fold-out', name: '折叠退出', group: '退出', trigger: 'manual' },
  { id: 'blur-out', name: '模糊退出', group: '退出', trigger: 'manual' },
  { id: 'float-x', name: '水平漂浮', group: '循环', trigger: 'enter' },
  { id: 'glow-breathe', name: '呼吸光晕', group: '循环', trigger: 'enter' },
  { id: 'skate-in', name: '滑板入场', group: '特色', trigger: 'enter' },
  { id: 'card-flip', name: '卡片翻出', group: '特色', trigger: 'enter' },
  { id: 'wave-rise', name: '波浪上浮', group: '入场', trigger: 'enter' },
  { id: 'bounce-entrance', name: '弹跳登场', group: '入场', trigger: 'enter' },
];

const ALLOWED_PROPS = new Set<string>([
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
]);

/** 校验一组求值属性全部为有限数且落在合理范围内 */
function assertPropsFinite(props: AnimationProps, where: string): void {
  for (const [key, value] of Object.entries(props)) {
    assert.ok(typeof value === 'number' && Number.isFinite(value), `${where} 属性 ${key} 非有限数：${value}`);
    if (key === 'opacity' || key === 'progress' || key === 'countProgress' || key === 'wipe') {
      assert.ok(value >= 0 && value <= 1, `${where} 属性 ${key}=${value} 应位于 0~1`);
    }
    if (key === 'blur' || key === 'scaleX' || key === 'scaleY' || key === 'brightness' || key === 'saturation') {
      assert.ok(value >= 0, `${where} 属性 ${key}=${value} 不应为负数`);
    }
  }
}

test('预设总数与 ID 唯一：扩充后共 48 个', () => {
  assert.equal(ANIMATION_PRESETS.length, 48);
  const ids = ANIMATION_PRESETS.map((preset) => preset.id);
  assert.equal(new Set(ids).size, ids.length, '预设 ID 应全局唯一');
  assert.equal(new Set(ANIMATION_PRESETS.map((preset) => preset.name)).size, ANIMATION_PRESETS.length, '预设名称应唯一');
});

test('分组数量符合预期：入场13、强调8、悬停4、退出8、循环7、特色8', () => {
  for (const [group, expected] of Object.entries(GROUP_COUNTS)) {
    const actual = ANIMATION_PRESETS.filter((preset) => preset.group === group).length;
    assert.equal(actual, expected, `${group} 组预设数量应为 ${expected}`);
  }
});

test('新增 12 个预设：ID、名称、分组、触发方式与短横线命名', () => {
  for (const item of NEW_PRESETS) {
    const preset = getPreset(item.id);
    assert.ok(preset, `缺少新增预设 ${item.id}`);
    assert.equal(preset.name, item.name, `${item.id} 名称不符`);
    assert.equal(preset.group, item.group, `${item.id} 分组不符`);
    assert.equal(preset.trigger, item.trigger, `${item.id} 触发方式不符`);
    assert.match(preset.id, /^[a-z]+(-[a-z]+)*$/, `${item.id} 应为英文短横线命名`);
    assert.ok(preset.description.length > 0, `${item.id} 缺少描述`);
    assert.ok(preset.icon.length > 0, `${item.id} 缺少图标`);
  }
  // 确认每条新增记录都能命中预设库且数量一致
  assert.equal(new Set(NEW_PRESETS.map((item) => item.id)).size, 12);
});

test('全部预设关键帧：时间严格升序、首尾为 0/1、间隔合理且属性合法', () => {
  for (const preset of ANIMATION_PRESETS) {
    const frames = preset.keyframes;
    assert.ok(frames.length >= 2, `${preset.id} 至少需要两个关键帧`);
    assert.equal(frames[0].time, 0, `${preset.id} 首帧时间应为 0`);
    assert.equal(frames[frames.length - 1].time, 1, `${preset.id} 末帧时间应为 1`);
    assert.ok(preset.duration > 0 && preset.duration <= 10000, `${preset.id} 时长应位于合理范围`);

    let previous = -Infinity;
    for (let index = 0; index < frames.length; index += 1) {
      const frame = frames[index];
      assert.ok(Number.isFinite(frame.time) && frame.time >= 0 && frame.time <= 1, `${preset.id} 第 ${index} 帧时间越界`);
      assert.ok(frame.time > previous, `${preset.id} 关键帧时间应严格升序`);
      if (index > 0) {
        assert.ok(frame.time - previous >= 0.05, `${preset.id} 相邻关键帧间隔过小：${frame.time - previous}`);
      }
      previous = frame.time;

      const keys = Object.keys(frame.props);
      assert.ok(keys.length > 0, `${preset.id} 第 ${index} 帧不应为空属性`);
      for (const key of keys) {
        assert.ok(ALLOWED_PROPS.has(key), `${preset.id} 使用了未支持的动画属性 ${key}`);
        const value = frame.props[key as keyof AnimationProps];
        assert.ok(typeof value === 'number' && Number.isFinite(value), `${preset.id}.${key} 应为有限数值`);
        if (key === 'opacity' || key === 'progress' || key === 'countProgress' || key === 'wipe') {
          assert.ok(value >= 0 && value <= 1, `${preset.id}.${key}=${value} 应位于 0~1`);
        }
        if (key === 'blur' || key === 'scaleX' || key === 'scaleY' || key === 'brightness' || key === 'saturation') {
          assert.ok(value >= 0, `${preset.id}.${key}=${value} 不应为负数`);
        }
      }
    }
  }
});

test('新增预设关键帧语义：各预设使用预期属性并回到中性状态', () => {
  const firstAndLast = (id: string): [AnimationProps, AnimationProps] => {
    const preset = getPreset(id);
    assert.ok(preset);
    return [preset.keyframes[0].props, preset.keyframes[preset.keyframes.length - 1].props];
  };
  const unionKeys = (id: string): Set<string> => {
    const preset = getPreset(id);
    assert.ok(preset);
    const keys = new Set<string>();
    for (const frame of preset.keyframes) {
      for (const key of Object.keys(frame.props)) keys.add(key);
    }
    return keys;
  };

  // 强调组：橡皮筋至少 3 个关键帧且交错使用 scaleX/scaleY；心跳出现两次放大峰值
  const rubber = getPreset('rubber-band');
  assert.ok(rubber && rubber.keyframes.length >= 3);
  assert.ok([...unionKeys('rubber-band')].includes('scaleX') && [...unionKeys('rubber-band')].includes('scaleY'));
  const rubberScales = rubber.keyframes.map((frame) => frame.props.scaleX ?? 1);
  assert.ok(Math.max(...rubberScales) > 1 && Math.min(...rubberScales) < 1, '橡皮筋应同时出现拉伸与压缩');
  const heartbeat = getPreset('heartbeat');
  assert.ok(heartbeat);
  const heartbeatPeaks = heartbeat.keyframes.filter((frame) => (frame.props.scaleX ?? 1) > 1);
  assert.ok(heartbeatPeaks.length >= 2, '心跳应包含两次放大峰值');
  const [hbStart, hbEnd] = firstAndLast('heartbeat');
  assert.equal(hbStart.scaleX, 1);
  assert.equal(hbEnd.scaleX, 1);

  // 悬停组：起点为中性值，终点保持悬停态以便移出时反向还原
  const [glowStart, glowEnd] = firstAndLast('hover-glow');
  assert.equal(glowStart.brightness, 1);
  assert.ok((glowEnd.brightness ?? 0) > 1, '悬停发光终点应高于原始亮度');
  assert.ok((glowStart.brightness ?? 0) <= (glowEnd.brightness ?? 0));
  assert.ok(unionKeys('hover-glow').has('brightness'));
  const [tiltStart, tiltEnd] = firstAndLast('hover-tilt');
  assert.equal(tiltStart.rotation, 0);
  assert.ok(Math.abs(tiltEnd.rotation ?? 0) > 0 && Math.abs(tiltEnd.rotation ?? 0) <= 10, '悬停轻旋应为轻微角度');

  // 退出组：终点透明且分别使用 scaleY 压扁与 blur 增大
  const [foldStart, foldEnd] = firstAndLast('fold-out');
  assert.equal(foldStart.opacity, 1);
  assert.equal(foldStart.scaleY, 1);
  assert.equal(foldEnd.opacity, 0);
  assert.ok((foldEnd.scaleY ?? 1) < 0.2, '折叠退出应压扁 scaleY');
  const [blurStart, blurEnd] = firstAndLast('blur-out');
  assert.equal(blurStart.opacity, 1);
  assert.equal(blurStart.blur, 0);
  assert.equal(blurEnd.opacity, 0);
  assert.ok((blurEnd.blur ?? 0) >= 8, '模糊退出应明显增大模糊');

  // 循环组：repeat 为 -1，首尾属性一致以平滑衔接
  for (const id of ['float-x', 'glow-breathe']) {
    const preset = getPreset(id);
    assert.ok(preset);
    assert.equal(preset.repeat, -1, `${id} 应为无限循环`);
    assert.ok(preset.yoyo === undefined || preset.yoyo === false, `${id} 往返由关键帧完成，不额外开启 yoyo`);
    const [start, end] = firstAndLast(id);
    assert.deepEqual(start, end, `${id} 首尾属性应一致`);
  }
  assert.ok(unionKeys('float-x').has('x') && !unionKeys('float-x').has('y'), '水平漂浮只使用 x 位移');
  const floatPreset = getPreset('float-x');
  assert.ok(floatPreset && floatPreset.keyframes.some((frame) => (frame.props.x ?? 0) !== 0));
  assert.ok(unionKeys('glow-breathe').has('scaleX') && unionKeys('glow-breathe').has('brightness'));

  // 特色组与入场组：位移、旋转与透明度配合
  assert.ok(unionKeys('skate-in').has('x') && unionKeys('skate-in').has('rotation') && unionKeys('skate-in').has('opacity'));
  assert.ok(unionKeys('card-flip').has('scaleX') && unionKeys('card-flip').has('rotation') && unionKeys('card-flip').has('y'));
  const cardPreset = getPreset('card-flip');
  assert.ok(cardPreset);
  assert.equal(cardPreset.keyframes[0].props.scaleX, 0.05, '卡片翻出应从 0.05 展开');
  assert.equal(cardPreset.keyframes[cardPreset.keyframes.length - 1].props.scaleX, 1, '卡片翻出应回到 1');
  assert.ok(unionKeys('wave-rise').has('y') && unionKeys('wave-rise').has('rotation') && unionKeys('wave-rise').has('opacity'));
  assert.ok(unionKeys('bounce-entrance').has('y') && unionKeys('bounce-entrance').has('opacity'));
  const bouncePreset = getPreset('bounce-entrance');
  assert.ok(bouncePreset);
  assert.ok(bouncePreset.keyframes.filter((frame) => (frame.props.y ?? 0) < 0).length >= 2, '弹跳登场应包含多段回弹');
});

test('evaluateClip：全部预设 t=0/0.5/1 求值无 NaN', () => {
  for (const preset of ANIMATION_PRESETS) {
    const clip = createClipFromPreset(preset.id);
    for (const ratio of [0, 0.5, 1]) {
      const result = evaluateClip(clip, clip.duration * ratio);
      assert.equal(result.valid, true, `${preset.id} t=${ratio} 应得到有效结果`);
      assert.ok(Number.isFinite(result.progress), `${preset.id} t=${ratio} progress 非有限数`);
      assert.ok(result.progress >= 0 && result.progress <= 1, `${preset.id} t=${ratio} progress 越界`);
      assertPropsFinite(result.props, `${preset.id} t=${ratio}`);
    }
    // 起点应处于首帧属性
    const atZero = evaluateClip(clip, 0);
    assert.equal(atZero.progress, 0, `${preset.id} 起点 progress 应为 0`);
    const atMid = evaluateClip(clip, clip.duration / 2);
    assert.equal(atMid.progress, 0.5, `${preset.id} 中点 progress 应为 0.5`);
  }
});

test('evaluateClip：非循环片段结尾判定与终帧比值正常', () => {
  for (const preset of ANIMATION_PRESETS) {
    if (preset.repeat === -1) continue;
    const clip = createClipFromPreset(preset.id);
    const total = clip.duration * (Math.max(1, Math.floor(clip.repeat) + 1));

    if (total > 1) {
      const before = evaluateClip(clip, total - 1);
      assert.equal(before.done, false, `${preset.id} 结束前一毫秒不应判定完成`);
      assert.ok(before.progress > 0.9 && before.progress < 1, `${preset.id} 结束前 progress 应接近 1`);
      assertPropsFinite(before.props, `${preset.id} 结束前`);
    }

    const ended = evaluateClip(clip, total);
    assert.equal(ended.done, true, `${preset.id} 到达总时长应判定完成`);
    assert.equal(ended.progress, clip.yoyo && (Math.max(1, Math.floor(clip.repeat) + 1) - 1) % 2 === 1 ? 0 : 1);
    assert.equal(ended.valid, true);
    assertPropsFinite(ended.props, `${preset.id} 结尾`);

    const after = evaluateClip(clip, total + 1_000_000);
    assert.deepEqual(after, ended, `${preset.id} 完成后状态应保持稳定`);
  }
});

test('evaluateClip：循环片段永不结束且大幅推进后 progress 仍在 0~1', () => {
  const loopPresets = ANIMATION_PRESETS.filter((preset) => preset.repeat === -1);
  assert.equal(loopPresets.length, 7, '循环组全部 7 个预设均为无限循环');
  for (const preset of loopPresets) {
    const clip = createClipFromPreset(preset.id);
    assert.equal(clip.repeat, -1, `${preset.id} 片段 repeat 应为 -1`);
    for (const elapsed of [0, clip.duration / 2, clip.duration, clip.duration * 3 + 17, 1_000_000_000]) {
      const result = evaluateClip(clip, elapsed);
      assert.equal(result.done, false, `${preset.id} 循环不应结束`);
      assert.equal(result.valid, true);
      assert.ok(Number.isFinite(result.progress) && result.progress >= 0 && result.progress <= 1, `${preset.id} progress 越界`);
      assertPropsFinite(result.props, `${preset.id} elapsed=${elapsed}`);
    }
    // 单周期边界：普通循环回到起点 0，往返循环停在终点 1
    const firstCycleEnd = evaluateClip(clip, clip.duration);
    assert.equal(firstCycleEnd.progress, clip.yoyo ? 1 : 0, `${preset.id} 单周期结束 progress 不符合往返规则`);
  }
});

test('createClipFromPreset：新增预设的触发、接续与循环字段与同组一致', () => {
  for (const item of NEW_PRESETS) {
    const clip = createClipFromPreset(item.id);
    assert.equal(clip.presetId, item.id);
    assert.equal(clip.trigger, item.trigger, `${item.id} 片段触发方式不符`);

    if (item.group === '循环') {
      assert.equal(clip.repeat, -1, `${item.id} 应为无限循环`);
      assert.equal(clip.yoyo, false, `${item.id} 不应开启 yoyo`);
      assert.equal(clip.trigger, 'enter');
      assert.equal(clip.startMode, 'delay');
      assert.equal(clip.delay, 0);
    } else {
      assert.equal(clip.repeat, 0, `${item.id} 应只播放一次`);
      assert.equal(clip.yoyo, false);
    }

    if (item.group === '入场') {
      assert.equal(clip.startMode, 'delay');
      assert.equal(clip.delay, 0);
      const chained = createClipFromPreset(item.id, { existingEnterCount: 2 });
      assert.equal(chained.startMode, 'afterPrev', `${item.id} 接续时应为 afterPrev`);
      assert.equal(chained.delay, 80, `${item.id} 接续间隔应为 80ms`);
    } else {
      assert.equal(clip.startMode, 'delay', `${item.id} 默认应为固定延迟模式`);
      assert.equal(clip.delay, 0);
    }
  }
});

test('轻量预设索引与完整预设表一致', () => {
  assert.deepEqual(ANIMATION_PRESET_IDS, ANIMATION_PRESETS.map((preset) => preset.id));
  assert.deepEqual(FALLBACK_ANIMATION_KEYFRAMES, ANIMATION_PRESETS[0].keyframes);
});
