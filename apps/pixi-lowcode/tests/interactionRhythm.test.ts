/**
 * 互动节拍体检与模板互动增强层测试：
 * 覆盖 interactionRhythm 的原型推断、被动连段、告警与距离标签，
 * 并锁定全部 33 套内置模板的节拍基线以及门禁、检查点、POE 预测、理由自解释、多选、
 * 投票聚合与两轮投票、分支情景、打地鼠玩法上报、错误选项反馈、限时思考窗、画板与游戏壳等增强层覆盖。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_TEMPLATES } from '@/templates/index';
import { INTERACTIVITY_LAYER_IDS } from '@/templates/interactivityLayers';
import {
  ARCHETYPES,
  classifyPage,
  detectRhythmIssues,
  pageRhythm,
  rhythmDistanceLabel,
  rhythmReport,
} from '@/shared/interactionRhythm';
import { analyzeBranchGraph } from '@/shared/branchGraph';
import { flattenNodes } from '@/shared/animation';
import { createNode, createPage, createProject } from '@/shared/defaults';
import type { Action, Page, Project, QuizChoiceNode, SceneNode } from '@/shared/types';

/** 构造只含指定节点的测试页面 */
function fixturePage(name: string, nodes: SceneNode[], extra: Partial<Page> = {}): Page {
  const page = createPage(name);
  page.nodes = nodes;
  Object.assign(page, extra);
  return page;
}

/** 创建仅含页面列表的测试项目 */
function fixtureProject(pages: Page[]): Project {
  const project = createProject('节拍测试');
  project.pages = pages;
  return project;
}

/** 创建指定类型的默认节点（不挂交互） */
function nodeOf(type: SceneNode['type']): SceneNode {
  return createNode(type);
}

/** 递归收集动作中的 reportOutcome 槽位引用 */
function collectReportSlots(actions: Action[] | undefined, out: string[]): void {
  if (!actions) return;
  for (const action of actions) {
    if (action.type === 'reportOutcome' && action.slotId) out.push(action.slotId);
    if (action.type === 'branch') {
      collectReportSlots(action.then, out);
      collectReportSlots(action.else, out);
    }
  }
}

test('classifyPage 按显式声明与节点证据推断页面原型', () => {
  // 显式 role 优先于节点证据
  assert.equal(classifyPage(fixturePage('自定义', [], { role: 'predict' })), 'predict');
  // 无主交互的首页与章节页按钩子处理
  assert.equal(classifyPage(fixturePage('封面', [], {}), 0), 'hook');
  assert.equal(classifyPage(fixturePage('章节过场', [], { chapter: { enabled: true, index: '01', total: '06', title: '章节', subtitle: '', holdMs: 600 } }), 3), 'hook');
  // 四种主交互证据优先级：预测 > 挑战 > 调参 > 探索
  assert.equal(classifyPage(fixturePage('探究', [nodeOf('quizChoice'), nodeOf('slider')]), 2), 'challenge');
  assert.equal(classifyPage(fixturePage('调参', [nodeOf('slider'), nodeOf('hotspot')]), 2), 'manipulate');
  assert.equal(classifyPage(fixturePage('探索', [nodeOf('flipCard')]), 2), 'explore');
  // 预测锁 / 观点 / 理由自解释属于预测原型而非挑战
  const predict = createNode('quizChoice', { behavior: { mode: 'predict', scored: false, required: false, attempts: 1, allowRetry: true, autoHintAfterWrong: true, revealAnswer: false, scoreWeight: 1, timeLimitSec: 0, hints: [] } });
  assert.equal(classifyPage(fixturePage('预测', [predict]), 2), 'predict');
  const poll = createNode('quizChoice', { poll: { source: 'preset', revealMode: 'afterSubmit', anonymous: true, counts: [1, 2] } });
  assert.equal(classifyPage(fixturePage('投票', [poll]), 2), 'predict');
  // 选项跳页导向两个不同页面视为分支结构
  const branchQuiz = createNode('quizChoice', {
    options: [
      { id: 'a', text: '走向 A', correct: true, nextPageId: 'p-a' },
      { id: 'b', text: '走向 B', correct: false, nextPageId: 'p-b' },
    ],
  });
  assert.equal(classifyPage(fixturePage('分支', [branchQuiz]), 2), 'branch');
  // 无主交互但页面名含复盘关键词 → review；开启渐进揭示 → explain
  assert.equal(classifyPage(fixturePage('课堂复盘小结', []), 5), 'review');
  assert.equal(classifyPage(fixturePage('揭示讲解', [], { revealSequence: { enabled: true, nodeIds: ['n1'], mode: 'showThenInteract' } }), 5), 'explain');
  // 其余静读页归为讲解
  assert.equal(classifyPage(fixturePage('静读材料', []), 5), 'explain');
});

test('rhythmReport 识别连续被动页、原型单一与缺少复盘，并计算互动距离', () => {
  const pages = [
    fixturePage('封面', [], {}),
    fixturePage('讲解一', [], {}),
    fixturePage('讲解二', [], {}),
    fixturePage('讲解三', [], {}),
    fixturePage('滑块实验', [nodeOf('slider')], {}),
    fixturePage('复盘小结', [], {}),
  ];
  const project = fixtureProject(pages);
  const report = rhythmReport(project);
  assert.equal(report.maxPassiveRun, 4);
  assert.equal(report.pages[0].archetype, 'hook');
  assert.equal(report.pages[1].passive, true);
  assert.equal(report.pages[4].passive, false);
  assert.equal(report.pages[4].gapPages, 0);
  assert.equal(report.pages[5].archetype, 'review');
  assert.equal(report.pages[5].gapPages, 1);
  const kinds = new Set(report.issues.map((item) => item.kind));
  assert.ok(kinds.has('passive-run'), '连续 3 页被动讲解应产生 passive-run 告警');
  assert.ok(kinds.has('archetype-variety'), '原型种类不足 5 种应产生 archetype-variety 告警');
  assert.equal(kinds.has('no-review'), false, '已包含复盘页不应报告 no-review');
  assert.equal(report.activePages, 1);
  assert.equal(report.nonChallengeArchetypePages, 1);
  assert.deepEqual(pageRhythm(report, pages[4].id)?.archetype, 'manipulate');
  assert.equal(rhythmDistanceLabel(pageRhythm(report, pages[4].id)), '本页即互动');
  assert.match(rhythmDistanceLabel(pageRhythm(report, pages[5].id)) ?? '', /^距上次互动 1 页/);
  assert.equal(detectRhythmIssues(project).length, report.issues.length);
  assert.equal(report.archetypesUsed.length >= 4, true);
  assert.deepEqual(ARCHETYPES.length, 8);
});

test('rhythmReport 对多主交互与可点软上限给出告警', () => {
  const page = fixturePage('拥挤页面', [nodeOf('slider'), nodeOf('hotspot')], {});
  const buttons = Array.from({ length: 6 }, (_, index) => createNode('button', { label: `按钮 ${index + 1}` }));
  page.nodes.push(...buttons);
  const report = rhythmReport(fixtureProject([page]));
  const kinds = new Set(report.issues.map((item) => item.kind));
  assert.ok(kinds.has('multi-primary'), '两个主交互应产生 multi-primary 告警');
  assert.ok(kinds.has('clickable-soft-limit'), '6 个按钮应超过可点软上限 5');
});

test('全部 33 套内置模板满足互动节拍基线（原型≥5、连续被动≤2、动手页≥12、非判题原型≥2、含复盘）', () => {
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const report = rhythmReport(project);
    assert.ok(report.archetypesUsed.length >= 5, `${meta.id} 仅覆盖 ${report.archetypesUsed.length} 种原型：${report.archetypesUsed.join(',')}`);
    assert.ok(report.maxPassiveRun <= 2, `${meta.id} 最长连续被动页 ${report.maxPassiveRun} 超过 2`);
    assert.ok(report.activePages >= 12, `${meta.id} 动手页仅 ${report.activePages} 个`);
    assert.ok(report.nonChallengeArchetypePages >= 2, `${meta.id} 非判题原型页仅 ${report.nonChallengeArchetypePages} 个`);
    assert.ok(report.pages.some((row) => row.archetype === 'review'), `${meta.id} 缺少复盘原型页`);
    // 页面级 keyDown 同一按键只保留一条交互（清理模板中重复的全屏快捷键）
    for (const page of project.pages) {
      const keys = page.interactions
        .filter((item) => item.event === 'keyDown' && (item.key ?? '').trim())
        .map((item) => (item.key ?? '').trim().toLowerCase());
      assert.equal(new Set(keys).size, keys.length, `${meta.id}/${page.id} 存在重复 keyDown 按键绑定`);
    }
    const problemKinds = report.issues.filter((item) => item.kind === 'passive-run' || item.kind === 'archetype-variety' || item.kind === 'no-review');
    assert.deepEqual(problemKinds, [], `${meta.id} 存在节拍结构告警：${problemKinds.map((item) => item.message).join('；')}`);
  }
});

test('增强层接入：门禁、检查点、POE 预测、理由自解释、多选、投票、情景、反馈、限时与玩法槽位', () => {
  const projects = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta.create()]));

  // 5 套门禁与检查点试点
  assert.equal(INTERACTIVITY_LAYER_IDS.gates.length, 5);
  assert.equal(INTERACTIVITY_LAYER_IDS.checkpoints.length, 5);
  const gateModes = new Set<string>();
  let gateCount = 0;
  let checkpointCount = 0;
  for (const project of projects.values()) {
    const pageIds = new Set(project.pages.map((page) => page.id));
    for (const page of project.pages) {
      if (page.gate) {
        gateCount += 1;
        gateModes.add(page.gate.mode);
        const pageNodeIds = new Set(flattenNodes(page.nodes).map((node) => node.id));
        for (const id of page.gate.nodeIds ?? []) assert.ok(pageNodeIds.has(id), `${page.id} 门禁引用节点 ${id} 不存在`);
      }
      for (const cp of page.checkpoints ?? []) {
        checkpointCount += 1;
        assert.ok(cp.atMs !== undefined || cp.afterClip, `${page.id} 检查点 ${cp.id} 缺少触发方式`);
        const pageNodeIds = new Set(flattenNodes(page.nodes).map((node) => node.id));
        if (cp.nodeId) assert.ok(pageNodeIds.has(cp.nodeId), `${page.id} 检查点绑定节点 ${cp.nodeId} 不存在`);
        if (cp.reviewPageId) assert.ok(pageIds.has(cp.reviewPageId), `${page.id} 检查点复习页 ${cp.reviewPageId} 不存在`);
      }
    }
  }
  assert.equal(gateCount, 5);
  assert.equal(checkpointCount, 5);
  assert.deepEqual([...gateModes].sort(), ['above', 'allAbove', 'explicit', 'score'].sort());

  // POE 预测锁：至少 7 套模板含不计分预测题，提交后锁定
  let predictTemplates = 0;
  let predictNodes = 0;
  let reasonTemplates = 0;
  let multiTemplates = 0;
  let feedbackTemplates = 0;
  let fastTemplates = 0;
  let drawBoardNodes = 0;
  let gameShellNodes = 0;
  let molePages = 0;
  for (const [id, project] of projects) {
    let hasPredict = false;
    let hasReason = false;
    let hasMulti = false;
    let hasFeedback = false;
    let hasFast = false;
    for (const page of project.pages) {
      for (const node of flattenNodes(page.nodes)) {
        if (node.type === 'drawBoard') drawBoardNodes += 1;
        if (node.type === 'gameShell') gameShellNodes += 1;
        if (node.type !== 'quizChoice') continue;
        const behavior = node.behavior;
        if (!behavior) continue;
        if (behavior.scored !== false) {
          if (node.options.some((option) => (option.feedback ?? '').trim().length > 0)) hasFeedback = true;
          if (behavior.thinkSec && behavior.thinkSec >= 5 && behavior.thinkSec <= 10) hasFast = true;
          if ((behavior.timeLimitSec ?? 0) > 0) assert.ok(behavior.timeLimitSec >= 30 && behavior.timeLimitSec <= 60, `${id}/${node.id} 限时秒数越界`);
          if (node.options.some((option) => (option.feedback ?? '').length > 200)) assert.fail(`${id}/${node.id} 选项反馈超过 200 字`);
          continue;
        }
        // 非计分题：不必答、一次尝试、无提示
        assert.equal(behavior.required, false, `${id}/${node.id} 非计分题不应必答`);
        assert.equal(behavior.attempts, 1, `${id}/${node.id} 非计分题应只尝试一次`);
        if (behavior.mode === 'predict') {
          hasPredict = true;
          predictNodes += 1;
        }
        if (node.reason === true) {
          hasReason = true;
          assert.ok(node.options.every((option) => (option.feedback ?? '').trim() || (option.misconception ?? '').trim()), `${id}/${node.id} 理由自解释选项缺少说明`);
        }
        if (node.multi && node.checkMode === 'submit') {
          hasMulti = true;
          assert.ok(node.options.filter((option) => option.correct).length >= 2, `${id}/${node.id} 多选自查至少需要两个正确项`);
        }
        // 弹层预测 / 理由 / 多选 / 第一轮投票节点初始隐藏，并由 pageEnter 以模态显示
        if (node.visible === false) {
          const modalShow = page.interactions.some(
            (item) => item.enabled && item.event === 'pageEnter' && item.actions.some((action) => action.type === 'show' && action.nodeId === node.id && action.modal === true),
          );
          assert.ok(modalShow, `${id}/${node.id} 隐藏弹层缺少 pageEnter 模态显示`);
        }
      }
      // 打地鼠页：结果槽位与 reportOutcome 引用一一对应
      const slot = (page.outcomeSlots ?? []).find((item) => item.id.endsWith('-mole-slot'));
      if (slot) {
        molePages += 1;
        assert.ok((slot.targetCount ?? 1) > 1, `${id}/${page.id} 地鼠槽位应配置 targetCount`);
        const slotIds = new Set((page.outcomeSlots ?? []).map((item) => item.id));
        const reported: string[] = [];
        for (const interaction of page.interactions) collectReportSlots(interaction.actions, reported);
        for (const node of flattenNodes(page.nodes)) {
          for (const interaction of node.interactions) collectReportSlots(interaction.actions, reported);
        }
        assert.ok(reported.includes(slot.id), `${id}/${page.id} 地鼠槽位缺少 reportOutcome`);
        for (const ref of reported) assert.ok(slotIds.has(ref), `${id}/${page.id} reportOutcome 引用未声明槽位 ${ref}`);
      }
    }
    if (hasPredict) predictTemplates += 1;
    if (hasReason) reasonTemplates += 1;
    if (hasMulti) multiTemplates += 1;
    if (hasFeedback) feedbackTemplates += 1;
    if (hasFast) fastTemplates += 1;
    // 所有可计分选择题均为原 3 次尝试、3 条提示、必答可重做配置，不受增强层影响
    for (const page of project.pages) {
      for (const node of flattenNodes(page.nodes)) {
        if (node.type !== 'quizChoice' || !node.behavior || node.behavior.scored === false) continue;
        assert.equal(node.behavior.attempts, 3, `${id}/${node.id} 计分题尝试次数被改动`);
        assert.equal(node.behavior.required, true, `${id}/${node.id} 计分题必答属性被改动`);
        assert.equal(node.behavior.hints.length, 3, `${id}/${node.id} 计分题提示数量被改动`);
      }
    }
  }
  assert.ok(predictTemplates >= 7, `预测锁模板仅 ${predictTemplates} 套`);
  assert.ok(predictNodes >= 9, `预测锁节点仅 ${predictNodes} 个`);
  assert.equal(reasonTemplates, 4, '理由自解释应覆盖 4 套模板');
  assert.equal(multiTemplates, 3, '多选自查应覆盖 3 套模板');
  assert.ok(feedbackTemplates >= 30 && feedbackTemplates <= 50, `选项级反馈模板数 ${feedbackTemplates} 应在 30–50 之间`);
  assert.ok(fastTemplates >= 20, `设置限时与思考窗的模板仅 ${fastTemplates} 套`);
  assert.ok(molePages >= 33, `接入玩法结果上报的地鼠页仅 ${molePages} 个`);
  assert.ok(drawBoardNodes >= 2, '画板节点覆盖不足');
  assert.ok(gameShellNodes >= 2, '游戏壳节点覆盖不足');

  // 投票聚合与两轮投票
  let pollTemplates = 0;
  let twoRound = false;
  for (const [id, project] of projects) {
    for (const page of project.pages) {
      const polls = flattenNodes(page.nodes).filter((node): node is QuizChoiceNode => node.type === 'quizChoice' && !!node.poll);
      if (polls.length > 0) pollTemplates += 1;
      for (const node of polls) {
        assert.equal(node.behavior?.scored, false, `${id}/${node.id} 投票节点不应计分`);
        assert.ok(node.poll && (node.poll.source === 'preset' || node.poll.source === 'live' || node.poll.source === 'self'));
      }
    }
    if (id === 'contract-review') {
      const round1 = project.pages.find((page) => page.voteRound?.round === 1);
      const round2 = project.pages.find((page) => page.voteRound?.round === 2);
      assert.ok(round1 && round2, 'contract-review 应包含第一轮与第二轮投票页');
      assert.equal(round1!.voteRound?.varPrefix, round2!.voteRound?.varPrefix, '两轮投票变量前缀应一致');
      assert.ok((round1!.voteRound?.discussionSec ?? 0) > 0, '第一轮投票应配置小组讨论倒计时');
      const firstPoll = flattenNodes(round1!.nodes).find((node): node is QuizChoiceNode => node.type === 'quizChoice' && !!node.poll);
      const secondPoll = flattenNodes(round2!.nodes).find((node): node is QuizChoiceNode => node.type === 'quizChoice' && !!node.poll);
      assert.ok(firstPoll && secondPoll, '两轮投票页均应包含 poll 节点');
      assert.deepEqual(firstPoll!.options.map((option) => option.id), secondPoll!.options.map((option) => option.id), '两轮投票选项 ID 应一致以便对比改票');
      twoRound = true;
    }
  }
  assert.ok(twoRound, '缺少两轮投票样板');
  assert.ok(pollTemplates >= 12, `投票聚合仅覆盖 ${pollTemplates} 个页面`);

  // 分支情景：3 套模板，决策页至少 2 个出口直达结局页，结局页可重走
  assert.equal(INTERACTIVITY_LAYER_IDS.scenarios.length, 3);
  for (const id of INTERACTIVITY_LAYER_IDS.scenarios) {
    const project = projects.get(id)!;
    const decisionPages = project.pages.filter((page) => page.scenario?.role === 'decision');
    const endingPages = project.pages.filter((page) => page.scenario?.role === 'ending');
    assert.ok(decisionPages.length >= 1, `${id} 缺少情景决策页`);
    assert.ok(endingPages.length >= 2 && endingPages.length <= 6, `${id} 结局页数量应为 2–6 个`);
    for (const ending of endingPages) {
      assert.ok(ending.scenario?.endingId, `${id}/${ending.id} 结局页缺少 endingId`);
      assert.equal(ending.scenario?.replayToPageId, decisionPages[0].id, `${id}/${ending.id} 重走目标应为决策页`);
    }
    const decision = decisionPages[0];
    const decisionQuiz = flattenNodes(decision.nodes).find((node): node is QuizChoiceNode => node.type === 'quizChoice' && node.options.some((option) => !!option.nextPageId));
    assert.ok(decisionQuiz, `${id}/${decision.id} 决策页缺少带跳转选项的情景题`);
    const targets = new Set(decisionQuiz!.options.map((option) => option.nextPageId).filter((value): value is string => !!value));
    assert.ok(targets.size >= 2, `${id}/${decision.id} 情景决策至少需要 2 个不同结局出口`);
    for (const target of targets) assert.ok(endingPages.some((page) => page.id === target), `${id}/${decision.id} 跳转目标 ${target} 应为结局页`);
    const graph = analyzeBranchGraph(project);
    const blocking = graph.warnings.filter((item) => item.severity === 'warn' && ['dead-branch', 'decision-few-exits', 'unreachable', 'cycle-no-exit'].includes(item.kind));
    assert.deepEqual(blocking, [], `${id} 分支图存在结构告警：${blocking.map((item) => item.message).join('；')}`);
    assert.ok(graph.endings.every((ending) => ending.reachable), `${id} 存在不可达结局`);
  }

  // 画板与游戏壳覆盖节点类型，并带 pyth- 前缀约束
  const pyth = projects.get('pythagoras')!;
  const pythNodes = pyth.pages.flatMap((page) => flattenNodes(page.nodes));
  const pythDraw = pythNodes.find((node) => node.type === 'drawBoard');
  const pythShell = pythNodes.find((node) => node.type === 'gameShell');
  assert.ok(pythDraw && pythDraw.id.startsWith('pyth-'), 'pythagoras 缺少 pyth- 前缀画板节点');
  assert.ok(pythShell && pythShell.id.startsWith('pyth-'), 'pythagoras 缺少 pyth- 前缀游戏壳节点');
});
