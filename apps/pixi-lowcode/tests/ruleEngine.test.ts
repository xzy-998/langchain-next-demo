/**
 * 规则引擎 2.0 与变量引用同步测试：
 * 覆盖表达式条件优先与失败回退、变量监听 watch/elseActions 匹配、setVariable 四种运算、
 * 只读命名空间判定、规范化往返幂等，以及 variableRefs 对 watch / 表达式 / eval / 图表与进度绑定的同步。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  compareCondition,
  computeSetVariableValue,
  evaluateConditionResult,
  evaluateConditionWith,
  isReadonlyVariable,
  pickInteractionActions,
  resolveVariableWatchers,
} from '@/shared/ruleEngine';
import { normalizeProject, normalizeQuizBehavior } from '@/shared/validation';
import { createNode, createPage, createProject } from '@/shared/defaults';
import { removeVariableReferences, renameVariableReferences } from '@/shared/variableRefs';
import type { Action, Condition, Interaction } from '@/shared/types';

/** 用变量表构造读取器 */
function reader(vars: Record<string, string>): (name: string) => string {
  return (name) => vars[name] ?? '';
}

test('compareCondition 八种运算符与数值/真值比较', () => {
  const vars = { score: '80', flag: 'true', empty: '', level: '3' };
  const read = reader(vars);
  const cond = (operator: Condition['operator'], variable: string, value = ''): Condition => ({ variable, operator, value });
  assert.equal(compareCondition(cond('eq', 'score', '80'), read), true);
  assert.equal(compareCondition(cond('neq', 'score', '80'), read), false);
  assert.equal(compareCondition(cond('gt', 'score', '70'), read), true);
  assert.equal(compareCondition(cond('lt', 'level', '3'), read), false);
  assert.equal(compareCondition(cond('gte', 'level', '3'), read), true);
  assert.equal(compareCondition(cond('lte', 'score', '80'), read), true);
  assert.equal(compareCondition(cond('truthy', 'flag'), read), true);
  assert.equal(compareCondition(cond('falsy', 'empty'), read), true);
});

test('expression 条件优先于 variable/operator 并支持多变量与函数', () => {
  const read = reader({ score: '82', level: '2', bonus: '5' });
  const condition: Condition = {
    variable: 'score',
    operator: 'eq',
    value: '0',
    expression: 'score + bonus >= 85 && level > 1',
  };
  assert.deepEqual(evaluateConditionResult(condition, read), { value: true });
  assert.equal(evaluateConditionWith(condition, read), true);
  assert.equal(evaluateConditionWith({ ...condition, expression: 'score < 60' }, read), false);
  assert.equal(evaluateConditionWith({ ...condition, expression: 'clamp(score, 0, 100) == 82' }, read), true);
});

test('表达式求值失败静默按假并返回错误信息', () => {
  const read = reader({});
  const result = evaluateConditionResult({ variable: '', operator: 'eq', value: '', expression: '1 / 0 > 0' }, read);
  assert.equal(result.value, false);
  assert.ok(result.expressionError && result.expressionError.includes('除数'));
  assert.equal(evaluateConditionWith({ variable: '', operator: 'falsy', value: '', expression: 'a &&' }, read), false);
});

test('空条件视为真；无表达式时回退变量比较', () => {
  const read = reader({ a: '1' });
  assert.equal(evaluateConditionWith(null, read), true);
  assert.equal(evaluateConditionWith(undefined, read), true);
  assert.equal(evaluateConditionWith({ variable: 'a', operator: 'eq', value: '1' }, read), true);
});

test('computeSetVariableValue 支持 set/add/toggle/eval 及失败保护', () => {
  const read = reader({ score: '10', x: '3' });
  assert.deepEqual(computeSetVariableValue('set', '10', '20', read), { value: '20' });
  assert.deepEqual(computeSetVariableValue('add', '10', '2.5', read), { value: '12.5' });
  assert.deepEqual(computeSetVariableValue('add', 'abc', '4', read), { value: '4' });
  assert.deepEqual(computeSetVariableValue('toggle', 'true', '', read), { value: 'false' });
  assert.deepEqual(computeSetVariableValue('toggle', '0', '', read), { value: 'true' });
  assert.deepEqual(computeSetVariableValue('eval', '10', 'score * 2 + x', read), { value: '23' });
  const failed = computeSetVariableValue('eval', '10', 'score / 0', read);
  assert.equal(failed.value, null);
  assert.ok(failed.error);
});

test('只读命名空间判定：game./explore./scenario./state./visited.', () => {
  for (const name of ['game.score', 'explore.count', 'scenario.path', 'state.n1', 'visited.n1']) {
    assert.equal(isReadonlyVariable(name), true, name);
  }
  for (const name of ['score', 'poll_round1_a', 'cp_1', 'reveal_n1', 'exploreCount']) {
    assert.equal(isReadonlyVariable(name), false, name);
  }
});

test('resolveVariableWatchers：watch 空为任意变量，条件为假走 elseActions，禁用与非监听事件跳过', () => {
  const vars: Record<string, string> = { score: '95', watchAll: 'false' };
  const read = reader(vars);
  const setVar = (name: string, value: string): Action => ({ id: `ac-${name}-${value}`, type: 'setVariable', name, op: 'set', value });
  const interactions: Interaction[] = [
    { id: 'i1', event: 'variableChange', watch: 'score', actions: [setVar('grade', 'A')], condition: { variable: 'score', operator: 'gte', value: '90' }, enabled: true },
    { id: 'i2', event: 'variableChange', watch: 'watchAll', actions: [setVar('a', '1')], elseActions: [setVar('b', '2')], condition: { variable: 'watchAll', operator: 'truthy', value: '' }, enabled: true },
    { id: 'i3', event: 'variableChange', watch: '', actions: [setVar('any', '1')], condition: null, enabled: true },
    { id: 'i4', event: 'variableChange', watch: 'score', actions: [setVar('off', '1')], condition: null, enabled: false },
    { id: 'i5', event: 'click', watch: 'score', actions: [setVar('click', '1')], condition: null, enabled: true },
  ];
  const matched = resolveVariableWatchers(interactions, ['score', 'watchAll'], read);
  assert.equal(matched.length, 3);
  assert.equal(matched[0][0].id, 'ac-grade-A');
  assert.equal(matched[1][0].id, 'ac-b-2');
  assert.equal(matched[2][0].id, 'ac-any-1');
  // 仅变化 watchAll：watch=score 不命中，watch 为空仍命中
  const onlyAll = resolveVariableWatchers(interactions, ['watchAll'], read);
  assert.equal(onlyAll.length, 2);
  assert.equal(onlyAll[0][0].id, 'ac-b-2');
});

test('pickInteractionActions 无 elseActions 且条件为假时返回空列表', () => {
  const read = reader({ x: '0' });
  const base: Interaction = {
    id: 'i',
    event: 'click',
    actions: [{ id: 'a1', type: 'restart' }],
    condition: { variable: 'x', operator: 'truthy', value: '' },
    enabled: true,
  };
  assert.deepEqual(pickInteractionActions(base, read), []);
  assert.equal(pickInteractionActions({ ...base, elseActions: [{ id: 'a2', type: 'resetPage' }] }, read)[0].id, 'a2');
});

test('normalizeProject 对新规则的显式拷贝与 JSON 往返幂等', () => {
  const project = createProject('规则引擎测试');
  const page = createPage('规则页');
  page.nodes.push(createNode('text', { id: 'txt-1', text: '得分 {{score}}' }));
  page.nodes.push(
    createNode('chart', {
      id: 'chart-1',
      title: '趋势',
      categoriesExpr: '["a","b"]',
      series: [{ name: 's', values: [1, 2], color: '', expr: 'score * 2', exprDomain: { min: 0, max: 100, steps: 20 } }],
    }),
  );
  page.nodes.push(createNode('progress', { id: 'prog-1', valueExpr: 'score / 100 * 100' }));
  page.interactions = [
    {
      id: 'i-watch',
      event: 'variableChange',
      watch: 'score',
      actions: [
        { id: 'ac-1', type: 'setVariable', name: 'flag', op: 'eval', value: 'score > 60 ? "pass" : "fail"' },
        { id: 'ac-2', type: 'setVariable', name: 'grade', op: 'eval', value: 'score >= 90 ? "A" : "B"' },
      ],
      elseActions: [{ id: 'ac-3', type: 'setVariable', name: 'flag', op: 'set', value: 'fail' }],
      condition: { variable: '', operator: 'eq', value: '', expression: 'score >= 60' },
      enabled: true,
    },
  ];
  project.pages = [page];
  const raw = JSON.parse(JSON.stringify(project));
  const once = normalizeProject(raw);
  const twice = normalizeProject(JSON.parse(JSON.stringify(once)));
  assert.deepEqual(twice, once);
  const normalizedPage = once.pages[0];
  const watch = normalizedPage.interactions[0];
  assert.equal(watch.event, 'variableChange');
  assert.equal(watch.watch, 'score');
  assert.equal(watch.condition?.expression, 'score >= 60');
  assert.equal(watch.elseActions?.[0].type, 'setVariable');
  const evalAction = watch.actions[0];
  assert.equal(evalAction.type === 'setVariable' && evalAction.op === 'eval', true);
  const chart = normalizedPage.nodes[1];
  assert.equal(chart.type === 'chart' && chart.categoriesExpr, '["a","b"]');
  assert.equal(chart.type === 'chart' && chart.series[0].expr, 'score * 2');
  assert.deepEqual(chart.type === 'chart' && chart.series[0].exprDomain, { min: 0, max: 100, steps: 20 });
  const progress = normalizedPage.nodes[2];
  assert.equal(progress.type === 'progress' && progress.valueExpr, 'score / 100 * 100');
});

test('normalizeActions 支持 reportOutcome / resetScenario / setState / showSummary / modal', () => {
  const project = createProject('动作规范化');
  const page = createPage('动作页');
  page.interactions = [
    {
      id: 'i-act',
      event: 'click',
      actions: [
        { id: 'a1', type: 'reportOutcome', result: 'correct', source: 'game', slotId: 'slot1', label: '连对', scoreWeight: 1.5 },
        { id: 'a2', type: 'resetScenario', resetVars: ['a', 'a', 'b'] },
        { id: 'a3', type: 'setState', nodeId: 'n1', state: 'done' },
        { id: 'a4', type: 'showSummary', sectionId: 'sec1' },
        { id: 'a5', type: 'show', nodeId: 'n1', effect: 'fade', modal: true },
      ],
      condition: null,
      enabled: true,
    },
  ];
  project.pages = [page];
  const normalized = normalizeProject(JSON.parse(JSON.stringify(project)));
  const actions = normalized.pages[0].interactions[0].actions;
  assert.equal(actions.length, 5);
  assert.deepEqual(actions[1], { id: 'a2', type: 'resetScenario', resetVars: ['a', 'b'] });
  assert.deepEqual(actions[4], { id: 'a5', type: 'show', nodeId: 'n1', effect: 'fade', modal: true });
  // 再次归一化保持一致
  assert.deepEqual(normalizeProject(JSON.parse(JSON.stringify(normalized))), normalized);
});

test('normalizeQuizBehavior 新字段：思考窗、揭示时机、模式、提示冷却与回看页', () => {
  const behavior = normalizeQuizBehavior({
    mode: 'predict',
    thinkSec: 8,
    timeLimitSec: 30,
    revealMode: 'afterSubmit',
    hintKinds: ['orient', 'step', 'orient'],
    hintCooldownMs: 2000,
    reviewPageId: 'p-review',
    wrongCauseTag: '概念混淆',
    partialCredit: true,
  });
  assert.equal(behavior.mode, 'predict');
  assert.equal(behavior.thinkSec, 8);
  assert.equal(behavior.revealMode, 'afterSubmit');
  assert.deepEqual(behavior.hintKinds, ['orient', 'step']);
  assert.equal(behavior.hintCooldownMs, 2000);
  assert.equal(behavior.reviewPageId, 'p-review');
  assert.equal(behavior.wrongCauseTag, '概念混淆');
  assert.equal(behavior.partialCredit, true);
  // 思考窗不得超过作答限时
  assert.equal(normalizeQuizBehavior({ thinkSec: 60, timeLimitSec: 20 }).thinkSec, 20);
  // 缺省不写出可选字段，保持旧项目序列化一致
  const plain = normalizeQuizBehavior({});
  assert.equal('mode' in plain, false);
  assert.equal('thinkSec' in plain, false);
  assert.equal('revealMode' in plain, false);
  assert.equal('partialCredit' in plain, false);
});

test('variableRefs 重命名同步 watch / 表达式条件 / eval 表达式 / 图表与进度绑定', () => {
  const project = createProject('引用同步');
  project.variables = [
    { id: 'v1', name: 'score', initial: '0' },
    { id: 'v2', name: 'grade', initial: '' },
  ];
  const page = createPage('同步页');
  page.nodes.push(createNode('text', { id: 't1', text: '得分 {{score}} / {{score|0}}' }));
  page.nodes.push(createNode('chart', { id: 'c1', title: '{{score}} 趋势', categoriesExpr: 'score > 0', series: [{ name: 's', values: [1], color: '', expr: 'score * 2' }] }));
  page.nodes.push(createNode('progress', { id: 'p1', valueExpr: 'min(score, 100)' }));
  page.interactions = [
    {
      id: 'i1',
      event: 'variableChange',
      watch: 'score',
      actions: [{ id: 'a1', type: 'setVariable', name: 'grade', op: 'eval', value: 'score >= 60 ? "pass" : "fail"' }],
      elseActions: [{ id: 'a2', type: 'setVariable', name: 'score', op: 'add', value: '1' }],
      condition: { variable: '', operator: 'eq', value: '', expression: 'score > 10' },
      enabled: true,
    },
  ];
  project.pages = [page];
  const count = renameVariableReferences(project, 'score', 'points');
  assert.ok(count >= 6);
  const interaction = page.interactions[0];
  assert.equal(interaction.watch, 'points');
  assert.equal(interaction.condition?.expression, 'points > 10');
  assert.equal(interaction.actions[0].type === 'setVariable' && interaction.actions[0].value, 'points >= 60 ? "pass" : "fail"');
  assert.equal(interaction.elseActions?.[0].type === 'setVariable' && interaction.elseActions[0].name, 'points');
  const text = page.nodes[0];
  assert.equal(text.type === 'text' && text.text, '得分 {{points}} / {{points|0}}');
  const chart = page.nodes[1];
  assert.equal(chart.type === 'chart' && chart.title, '{{points}} 趋势');
  assert.equal(chart.type === 'chart' && chart.categoriesExpr, 'points > 0');
  assert.equal(chart.type === 'chart' && chart.series[0].expr, 'points * 2');
  const progress = page.nodes[2];
  assert.equal(progress.type === 'progress' && progress.valueExpr, 'min(points, 100)');
  // 删除变量：清理表达式条件、eval 动作与 watch
  removeVariableReferences(project, 'points');
  assert.equal(interaction.watch, '');
  assert.equal(interaction.condition?.expression, undefined);
  assert.equal(interaction.actions.length, 0);
  assert.equal(chart.type === 'chart' && chart.series[0].expr, undefined);
  assert.equal(progress.type === 'progress' && progress.valueExpr, undefined);
});
