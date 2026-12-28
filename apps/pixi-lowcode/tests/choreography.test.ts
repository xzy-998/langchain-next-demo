import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleEnterClips } from '../src/shared/animation';
import {
  BEAT_DEFAULTS,
  collectBeatCues,
  compileBeatSchedule,
  compileExitSchedule,
  resolveEnterSchedule,
  sampleBeatTimeline,
} from '../src/shared/choreography';
import type { AnimationClip, PageBeat, SceneNode } from '../src/shared/types';

function clip(id: string, overrides: Partial<AnimationClip> = {}): AnimationClip {
  return {
    id,
    name: id,
    trigger: 'enter',
    startMode: 'delay',
    delay: 0,
    duration: 300,
    easing: 'linear',
    repeat: 0,
    yoyo: false,
    enabled: true,
    keyframes: [],
    ...overrides,
  };
}

function node(id: string, clips: AnimationClip[]): SceneNode {
  return { id, name: id, type: 'shape', animations: clips } as unknown as SceneNode;
}

function beat(overrides: Partial<PageBeat> = {}): PageBeat {
  return { enabled: true, staggerMs: 50, firstScreenBudgetMs: 800, exitAcceleration: 0.65, ...overrides };
}

const FULL = { reducedMotion: false, motionLevel: 'full' as const };

test('BEAT_DEFAULTS 与设计文档一致', () => {
  assert.deepEqual(BEAT_DEFAULTS, {
    staggerMs: 50,
    firstScreenBudgetMs: 800,
    exitAcceleration: 0.65,
    maxStaggerItems: 6,
    segmentMinMs: 100,
    segmentMaxMs: 450,
  });
});

test('按 delay 锚点分拍：0 与 600 分为两拍，绝对起点保留锚点', () => {
  const nodes = [node('a', [clip('c1', { delay: 0 })]), node('b', [clip('c2', { delay: 600 })])];
  const timeline = compileBeatSchedule(nodes, beat(), FULL);
  assert.equal(timeline.enabled, true);
  assert.equal(timeline.beats.length, 2);
  assert.equal(timeline.beats[0].anchorMs, 0);
  assert.equal(timeline.beats[1].anchorMs, 600);
  assert.deepEqual(timeline.beats[0].trackIds, ['a:c1']);
  assert.deepEqual(timeline.beats[1].trackIds, ['b:c2']);
  assert.equal(timeline.beats[0].durationMs, 300);
  assert.equal(timeline.beats[1].durationMs, 300);
  assert.equal(timeline.tracks[0].start, 0);
  assert.equal(timeline.tracks[0].end, 300);
  assert.equal(timeline.tracks[1].start, 600);
  assert.equal(timeline.tracks[1].end, 900);
  assert.equal(timeline.totalMs, 900);
  assert.equal(timeline.firstScreenMs, 300);
});

test('afterPrev / withPrev 一律并入当前拍并错峰 50ms', () => {
  const nodes = [
    node('a', [clip('c1', { delay: 0, duration: 300 })]),
    node('b', [clip('c2', { startMode: 'afterPrev', delay: 80, duration: 300 })]),
    node('c', [clip('c3', { startMode: 'withPrev', delay: 0, duration: 300 })]),
  ];
  const timeline = compileBeatSchedule(nodes, beat(), FULL);
  assert.equal(timeline.beats.length, 1);
  assert.deepEqual(
    timeline.tracks.map((track) => [track.nodeId, track.start, track.end, track.orderInBeat]),
    [
      ['a', 0, 300, 0],
      ['b', 50, 350, 1],
      ['c', 100, 400, 2],
    ],
  );
  assert.equal(timeline.totalMs, 400);
  assert.equal(timeline.firstScreenMs, 400);
  assert.equal(timeline.penalties.length, 0);
});

test('maxStaggerItems 封顶：超出条目共享最后一个起点', () => {
  const nodes = Array.from({ length: 8 }, (_, index) => node(`n${index}`, [clip(`c${index}`, { duration: 300 })]));
  const timeline = compileBeatSchedule(nodes, beat({ staggerMs: 60, maxStaggerItems: 6 }), FULL);
  assert.deepEqual(
    timeline.tracks.map((track) => track.start),
    [0, 60, 120, 180, 240, 300, 360, 360],
  );
  assert.equal(timeline.totalMs, 660);
  assert.equal(timeline.firstScreenMs, 660);
  assert.equal(timeline.budgetCapped, false);
  assert.equal(timeline.penalties.length, 0);
});

test('heroNodeIds 指定焦点：hero 排 orderInBeat 0，其余按文档顺序；缺省取首个片段', () => {
  const nodes = [
    node('a', [clip('c1', { duration: 300 })]),
    node('b', [clip('c2', { duration: 300 })]),
    node('c', [clip('c3', { duration: 300 })]),
  ];
  const withHero = compileBeatSchedule(nodes, beat({ heroNodeIds: ['c'] }), FULL);
  assert.deepEqual(
    withHero.tracks.map((track) => [track.nodeId, track.role, track.orderInBeat, track.start]),
    [
      ['c', 'hero', 0, 0],
      ['a', 'support', 1, 50],
      ['b', 'support', 2, 100],
    ],
  );
  const defaultHero = compileBeatSchedule(nodes, beat(), FULL);
  assert.deepEqual(
    defaultHero.tracks.map((track) => [track.nodeId, track.role, track.orderInBeat, track.start]),
    [
      ['a', 'hero', 0, 0],
      ['b', 'support', 1, 50],
      ['c', 'support', 2, 100],
    ],
  );
  // 无限循环片段未指定为 hero 时归为 ambient
  const ambientNodes = [node('a', [clip('c1')]), node('b', [clip('c2', { repeat: -1 })])];
  const ambientTimeline = compileBeatSchedule(ambientNodes, beat(), FULL);
  assert.equal(ambientTimeline.tracks[1].role, 'ambient');
  assert.equal(ambientTimeline.tracks[1].infinite, true);
});

test('首屏预算 800：6 项 450ms 步长 80 压缩为 70ms 并标记 stagger-compressed', () => {
  const nodes = Array.from({ length: 6 }, (_, index) => node(`n${index}`, [clip(`c${index}`, { duration: 450 })]));
  const timeline = compileBeatSchedule(nodes, beat({ staggerMs: 80 }), FULL);
  assert.deepEqual(
    timeline.tracks.map((track) => track.start),
    [0, 70, 140, 210, 280, 350],
  );
  assert.equal(timeline.firstScreenMs, 800);
  assert.equal(timeline.budgetCapped, false);
  assert.deepEqual(timeline.penalties, ['stagger-compressed']);
});

test('首屏预算不足时继续压缩单段时长并标记 budget-capped（不低于 segmentMinMs）', () => {
  const nodes = Array.from({ length: 5 }, (_, index) => node(`n${index}`, [clip(`c${index}`, { duration: 450 })]));
  const timeline = compileBeatSchedule(nodes, beat({ firstScreenBudgetMs: 300 }), FULL);
  assert.equal(timeline.budgetCapped, true);
  assert.ok(timeline.penalties.includes('budget-capped'));
  assert.ok(timeline.penalties.includes('stagger-compressed'));
  assert.deepEqual(
    timeline.tracks.map((track) => track.start),
    [0, 15, 30, 45, 60],
  );
  assert.deepEqual(
    timeline.tracks.map((track) => track.effectDurationMs),
    [300, 285, 270, 255, 240],
  );
  assert.ok(timeline.tracks.every((track) => track.effectDurationMs >= 100));
  assert.equal(timeline.firstScreenMs, 300);
  assert.ok(timeline.tracks.every((track) => track.end <= 300));
  // 非首拍不受首屏预算约束
  const later = [node('x', [clip('c1', { delay: 0 })]), node('y', [clip('c2', { delay: 600, duration: 450 })])];
  const laterTimeline = compileBeatSchedule(later, beat({ firstScreenBudgetMs: 300 }), FULL);
  assert.equal(laterTimeline.tracks[1].start, 600);
  assert.equal(laterTimeline.tracks[1].effectDurationMs, 450);
});

test('单段时长钳制到 100–450ms，原 clip 不被修改', () => {
  const short = clip('short', { duration: 60 });
  const long = clip('long', { duration: 1100 });
  const nodes = [node('a', [short]), node('b', [long])];
  const timeline = compileBeatSchedule(nodes, beat(), FULL);
  assert.equal(timeline.tracks[0].effectDurationMs, 100);
  assert.equal(timeline.tracks[0].originalDurationMs, 60);
  assert.equal(timeline.tracks[1].effectDurationMs, 450);
  assert.equal(timeline.tracks[1].originalDurationMs, 1100);
  assert.equal(short.duration, 60);
  assert.equal(long.duration, 1100);
  // schedule 中为浅拷贝：时长被改写、delay 归零、startMode 变为 delay，其余字段保留
  const item = timeline.schedule.items[1];
  assert.notEqual(item.clip, long);
  assert.equal(item.clip.duration, 450);
  assert.equal(item.clip.delay, 0);
  assert.equal(item.clip.startMode, 'delay');
  assert.equal(item.clip.easing, 'linear');
  assert.deepEqual(timeline.penalties, ['segment-clamped']);
  assert.equal(timeline.totalMs, 500);
});

test('非 enter 或未启用的片段不参与编排；自定义钳制范围生效', () => {
  const nodes = [
    node('a', [
      clip('c1', { duration: 80 }),
      clip('c2', { trigger: 'click', duration: 500 }),
      clip('c3', { enabled: false, delay: 400 }),
    ]),
  ];
  const timeline = compileBeatSchedule(nodes, beat({ segmentMinMs: 60, segmentMaxMs: 250 }), FULL);
  assert.equal(timeline.tracks.length, 1);
  assert.equal(timeline.tracks[0].effectDurationMs, 80);
  assert.deepEqual(timeline.penalties, []);
  const clamped = compileBeatSchedule([node('a', [clip('c1', { duration: 600 })])], beat({ segmentMinMs: 150, segmentMaxMs: 250 }), FULL);
  assert.equal(clamped.tracks[0].effectDurationMs, 250);
  assert.deepEqual(clamped.penalties, ['segment-clamped']);
});

test('calm / off / reducedMotion 返回 immediate 且轨道为空', () => {
  const nodes = [node('a', [clip('c1')]), node('b', [clip('c2', { delay: 200 })])];
  for (const options of [
    { reducedMotion: true, motionLevel: 'full' as const },
    { reducedMotion: false, motionLevel: 'calm' as const },
    { reducedMotion: false, motionLevel: 'off' as const },
  ]) {
    const timeline = compileBeatSchedule(nodes, beat(), options);
    assert.equal(timeline.enabled, true);
    assert.equal(timeline.immediate, true);
    assert.deepEqual(timeline.tracks, []);
    assert.deepEqual(timeline.beats, []);
    assert.equal(timeline.totalMs, 0);
    assert.deepEqual(timeline.schedule, { items: [], total: 0 });
  }
});

test('beat 未启用时关闭拍编排并保留原线性排布', () => {
  const nodes = [
    node('a', [clip('c1', { duration: 300 })]),
    node('b', [clip('c2', { startMode: 'afterPrev', delay: 80, duration: 300 })]),
  ];
  const disabled = compileBeatSchedule(nodes, beat({ enabled: false }), FULL);
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.immediate, false);
  assert.deepEqual(disabled.tracks, []);
  assert.deepEqual(disabled.schedule, scheduleEnterClips(nodes));
  assert.equal(disabled.totalMs, scheduleEnterClips(nodes).total);
  const missing = compileBeatSchedule(nodes, undefined, FULL);
  assert.equal(missing.enabled, false);
  assert.deepEqual(missing.schedule, scheduleEnterClips(nodes));
});

test('resolveEnterSchedule：beat 缺省或关闭时与 scheduleEnterClips 逐项相等', () => {
  const nodes = [
    node('a', [clip('c1', { duration: 300 })]),
    node('b', [clip('c2', { startMode: 'afterPrev', delay: 80, duration: 420 })]),
  ];
  const legacy = scheduleEnterClips(nodes);
  const withoutBeat = resolveEnterSchedule(nodes, undefined);
  assert.equal(withoutBeat.enabled, false);
  assert.equal(withoutBeat.immediate, false);
  assert.deepEqual(withoutBeat.schedule, legacy);
  assert.deepEqual(withoutBeat.schedule.items, legacy.items);
  const disabled = resolveEnterSchedule(nodes, beat({ enabled: false }), { reducedMotion: false, motionLevel: 'calm' });
  assert.equal(disabled.enabled, false);
  assert.equal(disabled.immediate, true);
  assert.deepEqual(disabled.schedule, legacy);
  // 启用后输出拍编排结果
  const enabled = resolveEnterSchedule(nodes, beat(), { reducedMotion: false, motionLevel: 'full' });
  assert.equal(enabled.enabled, true);
  assert.equal(enabled.beats.length, 1);
  assert.deepEqual(
    enabled.tracks.map((track) => track.start),
    [0, 50],
  );
  const calm = resolveEnterSchedule(nodes, beat(), { motionLevel: 'calm' });
  assert.equal(calm.immediate, true);
  assert.deepEqual(calm.schedule.items, []);
});

test('compileExitSchedule：入场反序、错峰步长 ×0.6、时长 ×exitAcceleration', () => {
  const nodes = Array.from({ length: 6 }, (_, index) => node(`n${index}`, [clip(`c${index}`, { duration: 450 })]));
  const exit = compileExitSchedule(nodes, beat({ staggerMs: 80 }));
  assert.deepEqual(
    exit.items.map((item) => item.nodeId),
    ['n5', 'n4', 'n3', 'n2', 'n1', 'n0'],
  );
  assert.deepEqual(
    exit.items.map((item) => item.start),
    [0, 48, 96, 144, 192, 240],
  );
  assert.ok(exit.items.every((item) => item.clip.duration === 450 * 0.65));
  assert.equal(exit.total, 240 + 450 * 0.65);
  assert.equal(exit.total, 532.5);
  // 默认参数：4 项 300ms → 逆序起点 0/30/60/90，时长 195
  const four = [0, 1, 2, 3].map((index) => node(`n${index}`, [clip(`c${index}`, { duration: 300 })]));
  const exitDefault = compileExitSchedule(four, beat());
  assert.deepEqual(
    exitDefault.items.map((item) => [item.nodeId, item.start, item.clip.duration]),
    [
      ['n3', 0, 195],
      ['n2', 30, 195],
      ['n1', 60, 195],
      ['n0', 90, 195],
    ],
  );
  assert.equal(exitDefault.total, 285);
  // beat 缺省时仍按默认参数工作
  assert.equal(compileExitSchedule(four, undefined).items.length, 4);
});

test('sampleBeatTimeline：同一时间点确定性采样，越界返回终态', () => {
  const nodes = [
    node('a', [clip('c1', { duration: 300 })]),
    node('b', [clip('c2', { delay: 400, duration: 200 })]),
    node('loop', [clip('c3', { delay: 600, duration: 200, repeat: -1 })]),
  ];
  const timeline = compileBeatSchedule(nodes, beat(), FULL);
  assert.equal(timeline.beats.length, 3);
  assert.equal(timeline.totalMs, 800);
  const first = sampleBeatTimeline(timeline, 123);
  const second = sampleBeatTimeline(timeline, 123);
  assert.deepEqual(first, second);
  assert.equal(first[0].progress, 123 / 300);
  assert.equal(first[0].done, false);
  assert.equal(first[1].progress, 0);
  assert.equal(first[1].done, false);
  // 单轨结束后为终态
  const mid = sampleBeatTimeline(timeline, 350);
  assert.equal(mid[0].progress, 1);
  assert.equal(mid[0].done, true);
  assert.equal(mid[1].progress, 0);
  assert.equal(mid[1].done, false);
  const midSecond = sampleBeatTimeline(timeline, 500);
  assert.equal(midSecond[1].progress, 0.5);
  assert.equal(midSecond[1].done, false);
  // 循环轨道按周期取模且不 done（总时长内）
  const loopMid = sampleBeatTimeline(timeline, 750);
  assert.equal(loopMid[2].progress, 150 / 200);
  assert.equal(loopMid[2].done, false);
  // 越界整体返回终态
  for (const track of sampleBeatTimeline(timeline, 800)) {
    assert.equal(track.progress, 1);
    assert.equal(track.done, true);
  }
  for (const track of sampleBeatTimeline(timeline, 5000)) {
    assert.equal(track.progress, 1);
    assert.equal(track.done, true);
  }
  // 负时间返回初始态
  const negative = sampleBeatTimeline(timeline, -50);
  assert.ok(negative.every((track) => track.progress === 0 && !track.done));
});

test('collectBeatCues：采集 (fromMs, toMs] 半开区间内的起点 cue', () => {
  const nodes = [
    node('a', [clip('c1', { duration: 200 })]),
    node('b', [clip('c2', { startMode: 'afterPrev', delay: 50, duration: 200 })]),
    node('c', [clip('c3', { startMode: 'afterPrev', delay: 100, duration: 200 })]),
  ];
  const timeline = compileBeatSchedule(nodes, beat(), FULL);
  // 起点分别为 0 / 50 / 100
  assert.deepEqual(collectBeatCues(timeline, 50, 100), [{ label: 'c:c3', at: 100 }]);
  assert.deepEqual(collectBeatCues(timeline, -1, 0), [{ label: 'a:c1', at: 0 }]);
  assert.deepEqual(collectBeatCues(timeline, 0, 100), [
    { label: 'b:c2', at: 50 },
    { label: 'c:c3', at: 100 },
  ]);
  assert.deepEqual(collectBeatCues(timeline, 100, 50), []);
  assert.deepEqual(collectBeatCues(timeline, 100, 100), []);
});
