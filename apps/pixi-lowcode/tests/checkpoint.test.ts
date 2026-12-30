/**
 * 自动暂停检查点测试：触发时刻解析（atMs / afterClip）、计划排序与去重、时间窗与预脉冲、
 * 同一检查点只触发一次、答对 / 重试 / 失败与恢复跳过、reset 与待处理计数。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_PRE_CUE_MS,
  answerCheckpoint,
  countPendingCheckpoints,
  createCheckpointPlan,
  createCheckpointStates,
  isCheckpointPassed,
  resolveCheckpointTriggerMs,
  resumeCheckpoint,
  skipCheckpoint,
  tickCheckpoints,
  type CheckpointScheduleItem,
} from '@/shared/checkpoint';
import type { CheckpointConfig, Page } from '@/shared/types';

function cp(partial: Partial<CheckpointConfig> & { id: string }): CheckpointConfig {
  return { pauseMode: 'hard', ...partial };
}

const schedule: CheckpointScheduleItem[] = [
  { nodeId: 'n1', nodeName: '开场动画', clip: { id: 'clip-a' }, start: 0, end: 1800 },
  { nodeId: 'n2', nodeName: '要点卡片', clip: { id: 'clip-b' }, start: 1800, end: 4200 },
];

test('resolveCheckpointTriggerMs：atMs 优先，afterClip 匹配片段 / 节点 / 名称，无法触发返回 null', () => {
  assert.equal(resolveCheckpointTriggerMs({ atMs: 5000, afterClip: 'clip-a' }, schedule, 4200), 5000);
  assert.equal(resolveCheckpointTriggerMs({ afterClip: 'clip-a' }, schedule, 4200), 1800);
  assert.equal(resolveCheckpointTriggerMs({ afterClip: 'n2' }, schedule, 4200), 4200);
  assert.equal(resolveCheckpointTriggerMs({ afterClip: '要点卡片' }, schedule, 4200), 4200);
  // 未匹配到轨道时回退整页入场总时长
  assert.equal(resolveCheckpointTriggerMs({ afterClip: 'not-found' }, schedule, 3600), 3600);
  assert.equal(resolveCheckpointTriggerMs({}, schedule, 3600), null);
});

test('createCheckpointPlan：按触发时刻排序、按 id 去重、忽略无法触发项并补默认预脉冲', () => {
  const page = {
    checkpoints: [
      cp({ id: 'late', atMs: 5000, pauseMode: 'soft' }),
      cp({ id: 'early', afterClip: 'clip-a' }),
      cp({ id: 'early', atMs: 9999 }), // 重复 id 忽略
      cp({ id: 'none' }), // 无触发方式忽略
      cp({ id: 'mid', atMs: 3000, preCueMs: 0, retries: 2 }),
    ],
  } as unknown as Page;
  const plan = createCheckpointPlan(page, schedule, 4200);
  assert.deepEqual(
    plan.map((item) => item.id),
    ['early', 'mid', 'late'],
  );
  assert.equal(plan[0].triggerMs, 1800);
  assert.equal(plan[0].preCueMs, DEFAULT_PRE_CUE_MS);
  assert.equal(plan[1].preCueMs, 0);
  assert.equal(plan[2].pauseMode, 'soft');
  assert.deepEqual(createCheckpointPlan({ checkpoints: [] }), []);
  assert.deepEqual(createCheckpointPlan(null), []);
});

test('tickCheckpoints：IDLE → APPROACHING → PAUSED，同一检查点只触发一次，空闲阶段不重复', () => {
  const plan = createCheckpointPlan(
    { checkpoints: [cp({ id: 'c1', atMs: 3000, preCueMs: 1000 })] } as unknown as Page,
    [],
    0,
  );
  const states = createCheckpointStates(plan);
  assert.equal(countPendingCheckpoints(states), 1);

  // 未进入预脉冲窗口
  let result = tickCheckpoints(states, plan, 1999);
  assert.equal(result.preCue.length, 0);
  assert.equal(result.trigger.length, 0);
  assert.equal(states[0].phase, 'idle');

  // 到达预脉冲窗口：只发一次
  result = tickCheckpoints(states, plan, 2000);
  assert.deepEqual(result.preCue.map((item) => item.id), ['c1']);
  assert.equal(result.trigger.length, 0);
  assert.equal(states[0].phase, 'approaching');
  result = tickCheckpoints(states, plan, 2500);
  assert.equal(result.preCue.length, 0);
  assert.equal(result.trigger.length, 0);

  // 到达触发时刻：暂停并只触发一次
  result = tickCheckpoints(states, plan, 3000);
  assert.deepEqual(result.trigger.map((item) => item.id), ['c1']);
  assert.equal(result.preCue.length, 0);
  assert.equal(states[0].phase, 'paused');
  assert.equal(countPendingCheckpoints(states), 0);
  result = tickCheckpoints(states, plan, 9000);
  assert.equal(result.trigger.length, 0);
  assert.equal(states[0].phase, 'paused');
});

test('tickCheckpoints：预脉冲为 0 或触发早于预脉冲窗口时直接暂停', () => {
  const plan = createCheckpointPlan(
    { checkpoints: [cp({ id: 'a', atMs: 500, preCueMs: 1000 }), cp({ id: 'b', atMs: 2000, preCueMs: 0 })] } as unknown as Page,
    [],
    0,
  );
  const states = createCheckpointStates(plan);
  const result = tickCheckpoints(states, plan, 600);
  assert.deepEqual(result.trigger.map((item) => item.id), ['a']);
  assert.equal(states[0].phase, 'paused');
});

test('answerCheckpoint：答对通过、答错按重试次数重试、超出后失败；重试中答对仍可通过', () => {
  const plan = createCheckpointPlan({ checkpoints: [cp({ id: 'c1', atMs: 0, retries: 1 })] } as unknown as Page, [], 0);
  const states = createCheckpointStates(plan);
  tickCheckpoints(states, plan, 0);
  const state = states[0];
  assert.equal(state.phase, 'paused');

  // 第一次答错：额度内重试（retries=1 允许再试 1 次）
  assert.equal(answerCheckpoint(state, false, 1), 'retry');
  assert.equal(state.retriesUsed, 1);
  assert.equal(state.phase, 'paused');
  // 第二次答错：重试耗尽 → 失败
  assert.equal(answerCheckpoint(state, false, 1), 'failed');
  assert.equal(state.phase, 'answered');
  assert.equal(state.correct, false);
  assert.equal(isCheckpointPassed(state), false);
  resumeCheckpoint(state);
  assert.equal(state.phase, 'resumed');
  assert.equal(isCheckpointPassed(state), false);

  // 重试后答对
  const states2 = createCheckpointStates(plan);
  tickCheckpoints(states2, plan, 0);
  assert.equal(answerCheckpoint(states2[0], false, 1), 'retry');
  assert.equal(answerCheckpoint(states2[0], true, 1), 'passed');
  assert.equal(states2[0].phase, 'answered');
  assert.equal(states2[0].correct, true);
  resumeCheckpoint(states2[0]);
  assert.equal(isCheckpointPassed(states2[0]), true);

  // 缺省 retries=0：一次答错直接失败
  const states3 = createCheckpointStates(plan);
  tickCheckpoints(states3, plan, 0);
  assert.equal(answerCheckpoint(states3[0], false, 0), 'failed');
  assert.equal(states3[0].correct, false);
});

test('skipCheckpoint / resumeCheckpoint：soft 未答记为跳过，optional 仅提示；reset 重新开始', () => {
  const plan = createCheckpointPlan({ checkpoints: [cp({ id: 's1', atMs: 0, pauseMode: 'soft' })] } as unknown as Page, [], 0);
  const states = createCheckpointStates(plan);
  tickCheckpoints(states, plan, 0);
  skipCheckpoint(states[0]);
  assert.equal(states[0].phase, 'skipped');
  assert.equal(states[0].correct, false);
  assert.equal(isCheckpointPassed(states[0]), false);
  // 重复跳过幂等
  skipCheckpoint(states[0]);
  assert.equal(states[0].phase, 'skipped');

  // reset：重建状态回到 IDLE 并重新计时
  const fresh = createCheckpointStates(plan);
  assert.equal(fresh[0].phase, 'idle');
  assert.equal(fresh[0].retriesUsed, 0);
  assert.equal(fresh[0].correct, undefined);
  assert.equal(countPendingCheckpoints(fresh), 1);
  assert.equal(tickCheckpoints(fresh, plan, 0).trigger.length, 1);
});
