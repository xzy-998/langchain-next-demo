/**
 * 必做闭环测试：继续门禁（Page.gate）三档与 score 回退、只统计可见节点、差项清单摘要，
 * 以及探索完成度（activityProgress / explore.* 只读变量）统计与重置。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  ActivityProgressTracker,
  buildExploreVariables,
  evaluateGate,
  formatGateSummary,
  isActivityNode,
  isQuestionNodeType,
} from '@/shared/gate';
import { createNode } from '@/shared/defaults';
import type { Page, SceneNode } from '@/shared/types';

/** 构造带若干互动节点的最小页面节点树 */
function buildNodes(): SceneNode[] {
  const quiz = createNode('quizChoice', { id: 'q1', question: '第一题：选择正确答案', behavior: { attempts: 3, hints: [], autoHintAfterWrong: true, revealAnswer: true, scoreWeight: 1, scored: true, timeLimitSec: 0, required: true, allowRetry: true } as never });
  const quiz2 = createNode('quizChoice', { id: 'q2', question: '第二题：再选一次' });
  const tabs = createNode('tabs', { id: 't1', name: '资料标签页' });
  const flip = createNode('flipCard', { id: 'f1', name: '翻牌' });
  const target = createNode('hotspot', { id: 'h1', name: '目标热点', mode: 'find', isTarget: true });
  const distractor = createNode('hotspot', { id: 'h2', name: '干扰热点', mode: 'find', isTarget: false });
  const text = createNode('text', { id: 'txt', name: '说明文字' });
  const hiddenQuiz = createNode('quizChoice', { id: 'q3', question: '隐藏题' });
  hiddenQuiz.visible = false;
  return [quiz, quiz2, tabs, flip, target, distractor, text, hiddenQuiz];
}

test('isActivityNode / isQuestionNodeType：互动节点分类与热点目标过滤', () => {
  const nodes = buildNodes();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  assert.equal(isQuestionNodeType('quizChoice'), true);
  assert.equal(isQuestionNodeType('matching'), true);
  assert.equal(isQuestionNodeType('text'), false);
  assert.equal(isActivityNode(byId.get('q1')!), true);
  assert.equal(isActivityNode(byId.get('t1')!), true);
  assert.equal(isActivityNode(byId.get('f1')!), true);
  assert.equal(isActivityNode(byId.get('h1')!), true);
  // find 干扰项不计入完成度
  assert.equal(isActivityNode(byId.get('h2')!), false);
  assert.equal(isActivityNode(byId.get('txt')!), false);
});

test('evaluateGate：none / 缺省直接通过', () => {
  const nodes = buildNodes();
  const base = { nodes, isVisible: () => true, isDone: () => false };
  const none = evaluateGate({ ...base, gate: { mode: 'none' } });
  assert.equal(none.passed, true);
  assert.equal(none.total, 0);
  assert.equal(evaluateGate({ ...base, gate: null }).passed, true);
});

test('evaluateGate：above 至少完成一个可见互动节点；无互动节点不死锁', () => {
  const nodes = buildNodes();
  const isVisible = (node: SceneNode) => node.visible !== false;
  const hiddenOnlyDone = evaluateGate({
    gate: { mode: 'above' },
    nodes,
    isVisible,
    // 只有隐藏题完成：不计入（可见节点均未完成）
    isDone: (id) => id === 'q3',
  });
  assert.equal(hiddenOnlyDone.passed, false);
  assert.equal(hiddenOnlyDone.total, 5);
  assert.equal(hiddenOnlyDone.done, 0);
  // 干扰热点不算完成，但完成目标热点算
  assert.equal(
    evaluateGate({ gate: { mode: 'above' }, nodes, isVisible, isDone: (id) => id === 'h1' }).passed,
    true,
  );
  assert.equal(
    evaluateGate({ gate: { mode: 'above' }, nodes, isVisible, isDone: (id) => id === 'h2' }).passed,
    false,
  );
  // 页面上没有任何可见互动节点时放行
  const textOnly = [createNode('text', { id: 'only', name: '纯文本' })];
  assert.equal(evaluateGate({ gate: { mode: 'above' }, nodes: textOnly, isVisible, isDone: () => false }).passed, true);
});

test('evaluateGate：allAbove 要求全部可见互动节点完成，差项清单最多列 3 项并标注共 N 项', () => {
  const nodes = buildNodes();
  const isVisible = (node: SceneNode) => node.visible !== false;
  const partial = evaluateGate({
    gate: { mode: 'allAbove', hint: '先完成本页互动' },
    nodes,
    isVisible,
    isDone: (id) => id === 'q1',
    labelOf: (node) => node.id,
  });
  assert.equal(partial.passed, false);
  assert.equal(partial.total, 5);
  assert.equal(partial.done, 1);
  assert.deepEqual(
    partial.missing.map((item) => item.id),
    ['q2', 't1', 'f1', 'h1'],
  );
  assert.equal(partial.hint, '先完成本页互动');
  assert.match(partial.summary, /^还差 4 项未完成：q2、t1、f1 等，共 4 项$/);
  assert.equal(formatGateSummary(partial.missing, 2), '还差 4 项未完成：q2、t1 等，共 4 项');
  assert.equal(formatGateSummary([]), '');

  const all = evaluateGate({
    gate: { mode: 'allAbove' },
    nodes,
    isVisible,
    isDone: (id) => ['q1', 'q2', 't1', 'f1', 'h1'].includes(id),
  });
  assert.equal(all.passed, true);
  assert.equal(all.summary, '');
  assert.equal(all.missing.length, 0);
});

test('evaluateGate：explicit 只检查列表内且可见的节点（隐藏 / 不存在忽略）', () => {
  const nodes = buildNodes();
  const isVisible = (node: SceneNode) => node.visible !== false;
  const result = evaluateGate({
    gate: { mode: 'explicit', nodeIds: ['q1', 'q3', 'missing', 'q1'] },
    nodes,
    isVisible,
    isDone: (id) => id === 'q1',
    labelOf: (node) => node.id,
  });
  // q3 隐藏、missing 不存在、q1 重复只算一次；q1 已完成 → 通过
  assert.equal(result.passed, true);
  assert.equal(result.total, 1);
  const fail = evaluateGate({
    gate: { mode: 'explicit', nodeIds: ['q1', 'q2'] },
    nodes,
    isVisible,
    isDone: (id) => id === 'q1',
    labelOf: (node) => node.id,
  });
  assert.equal(fail.passed, false);
  assert.deepEqual(fail.missing, [{ id: 'q2', label: 'q2' }]);
});

test('evaluateGate：score 模式按正确率阈值判定，未启用游戏化回退 allAbove', () => {
  const nodes = buildNodes();
  const isVisible = (node: SceneNode) => node.visible !== false;
  const pass = evaluateGate({
    gate: { mode: 'score', minScore: 80 },
    nodes,
    isVisible,
    isDone: () => false,
    gameEnabled: true,
    accuracy: 83.4,
  });
  assert.equal(pass.passed, true);
  assert.equal(pass.scoreFallback, false);
  assert.equal(pass.effectiveMode, 'score');

  const fail = evaluateGate({
    gate: { mode: 'score', minScore: 80 },
    nodes,
    isVisible,
    isDone: () => false,
    gameEnabled: true,
    accuracy: 62,
  });
  assert.equal(fail.passed, false);
  assert.equal(fail.missing.length, 1);
  assert.match(fail.missing[0].label, /62%.*80%/);
  assert.match(fail.summary, /还差 1 项未完成/);

  // 未启用游戏化：score 回退 allAbove（只统计可见互动节点）
  const fallback = evaluateGate({
    gate: { mode: 'score', minScore: 80 },
    nodes,
    isVisible,
    isDone: (id) => ['q1', 'q2', 't1', 'f1', 'h1'].includes(id),
    gameEnabled: false,
    accuracy: null,
  });
  assert.equal(fallback.scoreFallback, true);
  assert.equal(fallback.effectiveMode, 'allAbove');
  assert.equal(fallback.passed, true);
  const fallbackFail = evaluateGate({
    gate: { mode: 'score', minScore: 80 },
    nodes,
    isVisible,
    isDone: () => false,
    gameEnabled: false,
    accuracy: null,
  });
  assert.equal(fallbackFail.passed, false);
  assert.equal(fallbackFail.scoreFallback, true);
});

test('ActivityProgressTracker 与 buildExploreVariables：按页重置、幂等标记与 explore.* 变量', () => {
  const page = {
    id: 'p',
    name: '页',
    nodes: buildNodes(),
  } as unknown as Page;
  const tracker = new ActivityProgressTracker();
  assert.equal(tracker.markDone('q1'), true);
  assert.equal(tracker.markDone('q1'), false);
  assert.equal(tracker.isDone('q1'), true);
  assert.deepEqual(tracker.counts(page.nodes, (node) => node.visible !== false), { total: 5, done: 1, all: false });

  const vars = buildExploreVariables(
    page.nodes,
    (id) => tracker.isDone(id),
    (node) => node.visible !== false,
  );
  assert.equal(vars['explore.count'], '1');
  assert.equal(vars['explore.total'], '5');
  assert.equal(vars['explore.all'], '0');
  assert.equal(vars['explore.q1'], '1');
  assert.equal(vars['explore.q2'], '0');
  // find 干扰热点不参与完成度，不生成 explore.<id> 变量
  assert.equal(vars['explore.h2'], undefined);

  // 全部完成后 explore.all 为 1
  for (const id of ['q2', 't1', 'f1', 'h1']) tracker.markDone(id);
  const allVars = buildExploreVariables(
    page.nodes,
    (id) => tracker.isDone(id),
    (node) => node.visible !== false,
  );
  assert.equal(allVars['explore.count'], '5');
  assert.equal(allVars['explore.all'], '1');
  assert.deepEqual(tracker.doneIds().sort(), ['f1', 'h1', 'q1', 'q2', 't1']);

  // 重置（进入页面 / 重播）清空完成记录
  tracker.reset();
  assert.equal(tracker.isDone('q1'), false);
  assert.equal(buildExploreVariables(page.nodes, (id) => tracker.isDone(id))['explore.all'], '0');
});
