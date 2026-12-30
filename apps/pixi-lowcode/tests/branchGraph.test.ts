/**
 * 分支情景图体检测试：
 * 覆盖 gotoPage（page / next / last）、branch then/else 与选项 nextPageId 构图，
 * 以及决策页出边 <2、结局 >6、页面不可达、有环无出口、分支无结局可达、兄弟分支时长差 >2× 告警。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { analyzeBranchGraph } from '@/shared/branchGraph';
import { createNode, createPage, createProject } from '@/shared/defaults';
import type { Action, Interaction, Page, Project, ScenarioConfig } from '@/shared/types';

function scenarioPage(id: string, name: string, scenario: ScenarioConfig): Page {
  const page = createPage(name);
  page.id = id;
  page.name = name;
  page.scenario = scenario;
  return page;
}

function gotoAction(pageId: string): Action {
  return { id: `go-${pageId}`, type: 'gotoPage', mode: 'page', pageId, enabled: true } as Action;
}

function pageWithGoto(page: Page, targets: string[]): Page {
  const actions: Action[] = targets.map((target, index) => ({ ...gotoAction(target), id: `go-${page.id}-${index}` }) as Action);
  page.interactions = [
    {
      id: `int-${page.id}`,
      event: 'buttonClick',
      enabled: true,
      actions,
      elseActions: [],
    } as unknown as Interaction,
  ];
  return page;
}

function projectOf(pages: Page[]): Pick<Project, 'pages'> {
  const project = createProject('分支体检');
  project.pages = pages;
  return project;
}

/** 构造标准分支：首页 → 决策页 → 结局 A / 结局 B */
function standardBranch(): Page[] {
  const start = createPage('导入');
  start.id = 'start';
  start.interactions = [
    { id: 'i0', event: 'buttonClick', enabled: true, actions: [{ id: 'g0', type: 'gotoPage', mode: 'next', enabled: true } as Action], elseActions: [] } as unknown as Interaction,
  ];
  const decision = scenarioPage('d1', '关键抉择', { role: 'decision' });
  const endingA = scenarioPage('e-a', '平安脱险', { role: 'ending', endingId: 'safe', endingTitle: '平安脱险', endingTier: 'best', replayToPageId: 'd1' });
  const endingB = scenarioPage('e-b', '遗憾结局', { role: 'ending', endingId: 'bad', endingTitle: '遗憾结局', endingTier: 'worst', replayToPageId: 'd1' });
  const quiz = createNode('quizChoice', {
    id: 'choose',
    question: '你怎么做？',
    options: [
      { id: 'a', text: '先判断再行动', correct: false, nextPageId: 'e-a' },
      { id: 'b', text: '贸然行动', correct: false, nextPageId: 'e-b' },
    ],
  });
  decision.nodes = [quiz];
  return [start, decision, endingA, endingB];
}

test('analyzeBranchGraph：标准两分支情景无边告警，选项 nextPageId 与 gotoPage next 均被识别', () => {
  const result = analyzeBranchGraph(projectOf(standardBranch()));
  assert.deepEqual(
    result.edges.map((edge) => `${edge.from}->${edge.to}:${edge.via}`).sort(),
    ['d1->e-a:quizOption', 'd1->e-b:quizOption', 'start->d1:buttonClick'],
  );
  assert.equal(result.decisionOutDegree.d1, 2);
  assert.deepEqual(result.unreachable, []);
  assert.deepEqual(result.reachable, ['start', 'd1', 'e-a', 'e-b']);
  assert.equal(result.endings.length, 2);
  assert.ok(result.endings.every((ending) => ending.reachable));
  assert.deepEqual(result.warnings, []);
});

test('analyzeBranchGraph：branch then/else 与 gotoPage last 递归提取出口', () => {
  const decision = scenarioPage('d1', '决策', { role: 'decision' });
  const branchAction: Action = {
    id: 'br',
    type: 'branch',
    condition: { variable: 'x', operator: 'eq', value: '1' } as never,
    then: [{ id: 't1', type: 'gotoPage', mode: 'next', enabled: true } as Action],
    else: [{ id: 'e1', type: 'gotoPage', mode: 'last', enabled: true } as Action],
  } as Action;
  decision.interactions = [{ id: 'i', event: 'buttonClick', enabled: true, actions: [branchAction], elseActions: [] } as unknown as Interaction];
  const endingA = scenarioPage('e-a', '好结局', { role: 'ending', endingId: 'a' });
  const endingB = scenarioPage('e-b', '坏结局', { role: 'ending', endingId: 'b' });
  const result = analyzeBranchGraph(projectOf([decision, endingA, endingB]));
  const targets = result.edges.filter((edge) => edge.from === 'd1').map((edge) => edge.to);
  assert.ok(targets.includes('e-a'));
  assert.ok(targets.includes('e-b'));
  assert.equal(result.decisionOutDegree.d1, 2);
});

test('analyzeBranchGraph：决策页出边 <2 告警；结局超过 6 个告警', () => {
  const decision = scenarioPage('d1', '单出口决策', { role: 'decision' });
  pageWithGoto(decision, ['e-a']);
  const endingA = scenarioPage('e-a', '结局 A', { role: 'ending', endingId: 'a' });
  const single = analyzeBranchGraph(projectOf([decision, endingA]));
  assert.ok(single.warnings.some((warning) => warning.kind === 'decision-few-exits' && warning.pageId === 'd1'));

  const pages: Page[] = [scenarioPage('start', '起点', { role: 'decision' })];
  for (let i = 0; i < 7; i += 1) pages.push(scenarioPage(`e-${i}`, `结局 ${i}`, { role: 'ending', endingId: `id-${i}` }));
  pageWithGoto(pages[0], pages.slice(1).map((page) => page.id));
  const many = analyzeBranchGraph(projectOf(pages));
  assert.ok(many.warnings.some((warning) => warning.kind === 'ending-too-many'));
});

test('analyzeBranchGraph：不可达页面与不可达结局告警', () => {
  const start = createPage('首页');
  start.id = 'start';
  start.scenario = { role: 'decision' };
  pageWithGoto(start, ['e-a']);
  const endingA = scenarioPage('e-a', '结局 A', { role: 'ending', endingId: 'a' });
  const endingB = scenarioPage('e-b', '隐藏结局', { role: 'ending', endingId: 'b' });
  const orphan = scenarioPage('orphan', '孤立页', { role: 'scene' });
  const result = analyzeBranchGraph(projectOf([start, endingA, endingB, orphan]));
  const unreachable = result.warnings.filter((warning) => warning.kind === 'unreachable').map((warning) => warning.pageId).sort();
  assert.deepEqual(unreachable, ['e-b', 'orphan']);
  assert.equal(result.endings.find((ending) => ending.pageId === 'e-b')?.reachable, false);
  assert.equal(result.endings.find((ending) => ending.pageId === 'e-a')?.reachable, true);
});

test('analyzeBranchGraph：有环无出口告警；带出口的环不告警', () => {
  const a = scenarioPage('a', '场景 A', { role: 'decision' });
  const b = scenarioPage('b', '场景 B', { role: 'scene' });
  pageWithGoto(a, ['b']);
  pageWithGoto(b, ['a']);
  const trapped = analyzeBranchGraph(projectOf([a, b]));
  assert.ok(trapped.warnings.some((warning) => warning.kind === 'cycle-no-exit'));

  // 加入通向结局的出口后不再是「有环无出口」
  pageWithGoto(a, ['b', 'end']);
  pageWithGoto(b, ['a']);
  const ending = scenarioPage('end', '出口结局', { role: 'ending', endingId: 'ok' });
  const escaped = analyzeBranchGraph(projectOf([a, b, ending]));
  assert.equal(escaped.warnings.some((warning) => warning.kind === 'cycle-no-exit'), false);
  assert.ok(escaped.endings.every((item) => item.reachable));
});

test('analyzeBranchGraph：决策页某分支无法到达任何结局时告警 dead-branch', () => {
  const decision = scenarioPage('d1', '决策', { role: 'decision' });
  const dead = scenarioPage('dead', '断头路', { role: 'scene' });
  const ending = scenarioPage('end', '结局', { role: 'ending', endingId: 'ok' });
  pageWithGoto(decision, ['dead', 'end']);
  pageWithGoto(dead, ['dead']); // 自环无出口
  const result = analyzeBranchGraph(projectOf([decision, dead, ending]));
  assert.ok(result.warnings.some((warning) => warning.kind === 'dead-branch' && warning.pageId === 'd1'));
});

test('analyzeBranchGraph：兄弟分支到结局的最长路径差超过 2 倍时告警 duration-skew', () => {
  const decision = scenarioPage('d1', '决策', { role: 'decision' });
  const short = scenarioPage('s', '短分支', { role: 'scene' });
  const long1 = scenarioPage('l1', '长分支一', { role: 'scene' });
  const long2 = scenarioPage('l2', '长分支二', { role: 'scene' });
  const long3 = scenarioPage('l3', '长分支三', { role: 'scene' });
  const long4 = scenarioPage('l4', '长分支四', { role: 'scene' });
  const end = scenarioPage('end', '结局', { role: 'ending', endingId: 'ok' });
  pageWithGoto(decision, ['s', 'l1']);
  pageWithGoto(short, ['end']);
  pageWithGoto(long1, ['l2']);
  pageWithGoto(long2, ['l3']);
  pageWithGoto(long3, ['l4']);
  pageWithGoto(long4, ['end']);
  const result = analyzeBranchGraph(projectOf([decision, short, long1, long2, long3, long4, end]));
  assert.ok(result.warnings.some((warning) => warning.kind === 'duration-skew' && warning.pageId === 'd1'));
  // 两条等长分支不告警
  const short2 = scenarioPage('s2', '短分支二', { role: 'scene' });
  pageWithGoto(short2, ['end']);
  pageWithGoto(decision, ['s', 's2']);
  const balanced = analyzeBranchGraph(projectOf([decision, short, short2, end]));
  assert.equal(balanced.warnings.some((warning) => warning.kind === 'duration-skew'), false);
});
