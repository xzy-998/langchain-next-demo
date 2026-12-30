/**
 * 共享数据层模型扩展测试：
 * 覆盖步骤条、滑块、代码块、填空题、拖拽排序、连线配对六种新节点的默认值与规范化，
 * 图表 radar/scatter 扩展字段、页面转场扩展、wait/branch 动作与嵌套限制，
 * 以及克隆与复制时的嵌套 ID 重映射和引用隔离。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createNode, createPage, createProject, NODE_TYPE_LABELS } from '@/shared/defaults';
import { normalizeActions, normalizeNodes, normalizeProject } from '@/shared/validation';
import { clonePage, duplicateNode } from '@/shared/nodeOps';
import type {
  Action,
  BranchAction,
  ChartNode,
  CodeBlockNode,
  FillBlankNode,
  GroupNode,
  Interaction,
  MatchingNode,
  Page,
  Project,
  SceneNode,
  SliderNode,
  SortableNode,
  StepperNode,
  TextNode,
  TransitionType,
  WaitAction,
} from '@/shared/types';

/** 把单个节点放进新建项目的首页，便于走完整项目规范化流程 */
function projectWithNode(node: SceneNode): Project {
  const project = createProject('扩展模型测试');
  project.pages[0].nodes = [node];
  return project;
}

/** 规范化两次并断言深度相等，返回首次规范化结果 */
function assertIdempotent(raw: Project): Project {
  const once = normalizeProject(raw);
  const twice = normalizeProject(once);
  assert.deepEqual(twice, once);
  return once;
}

/** 递归收集动作及其分支子动作的 ID，用于唯一性校验 */
function collectActionIds(actions: Action[], out: string[] = []): string[] {
  for (const action of actions) {
    out.push(action.id);
    if (action.type === 'branch') {
      collectActionIds(action.then, out);
      collectActionIds(action.else, out);
    }
  }
  return out;
}

/** 读取动作中引用的节点 ID，非节点引用动作返回空字符串 */
function nodeIdOf(action: Action): string {
  return 'nodeId' in action && typeof action.nodeId === 'string' ? action.nodeId : '';
}

/** 构造指定层数的嵌套 branch 链路，最内层为 restart 叶子动作 */
function nestedBranch(depth: number): Action {
  let action: Action = { id: 'leaf', type: 'restart' };
  for (let level = depth; level >= 1; level -= 1) {
    action = {
      id: `level-${level}`,
      type: 'branch',
      condition: { variable: 'flag', operator: 'truthy', value: '' },
      then: [action],
      else: [],
    };
  }
  return action;
}

/** 计算动作链中连续 branch 的最大层数 */
function branchDepth(action: Action): number {
  if (action.type !== 'branch') return 0;
  const child = action.then[0];
  return 1 + (child ? branchDepth(child) : 0);
}

/** 构造含 wait 与多层 branch 的点击交互，分支内动作引用指定节点 */
function branchInteraction(nodeId: string): Interaction {
  return {
    id: 'i-branch',
    event: 'click',
    condition: { variable: 'score', operator: 'gte', value: '60' },
    actions: [
      { id: 'wait-root', type: 'wait', duration: 300 },
      {
        id: 'branch-root',
        type: 'branch',
        condition: { variable: 'score', operator: 'gte', value: '60' },
        then: [
          { id: 'then-play', type: 'playAnimation', nodeId },
          {
            id: 'branch-inner',
            type: 'branch',
            condition: { variable: 'level', operator: 'eq', value: '2' },
            then: [{ id: 'inner-show', type: 'show', nodeId, effect: 'fade' }],
            else: [{ id: 'inner-hide', type: 'hide', nodeId, effect: 'fade' }],
          },
        ],
        else: [{ id: 'else-wait', type: 'wait', duration: 900 }],
      },
    ],
    enabled: true,
  };
}

test('六种扩展节点拥有中文类型名与完整默认值', () => {
  assert.equal(NODE_TYPE_LABELS.stepper, '步骤条');
  assert.equal(NODE_TYPE_LABELS.slider, '滑块');
  assert.equal(NODE_TYPE_LABELS.codeBlock, '代码块');
  assert.equal(NODE_TYPE_LABELS.fillBlank, '填空题');
  assert.equal(NODE_TYPE_LABELS.sortable, '拖拽排序');
  assert.equal(NODE_TYPE_LABELS.matching, '连线配对');

  const stepper = createNode('stepper');
  assert.equal(stepper.type, 'stepper');
  assert.equal(stepper.name, '步骤条');
  assert.equal(stepper.width, 1200);
  assert.equal(stepper.height, 200);
  assert.equal(stepper.orientation, 'horizontal');
  assert.equal(stepper.activeIndex, 1);
  assert.equal(stepper.clickable, true);
  assert.equal(stepper.steps.length, 4);
  for (const step of stepper.steps) {
    assert.ok(step.id.startsWith('step_'));
    assert.ok(step.title && step.desc && step.icon);
  }
  assert.equal(stepper.style.accent, '#1D5C54');
  assert.equal(stepper.style.titleSize, 20);

  const slider = createNode('slider');
  assert.equal(slider.type, 'slider');
  assert.equal(slider.width, 560);
  assert.equal(slider.height, 120);
  assert.equal(slider.min, 0);
  assert.equal(slider.max, 100);
  assert.equal(slider.step, 1);
  assert.equal(slider.value, 60);
  assert.equal(slider.unit, '分');
  assert.equal(slider.decimals, 0);
  assert.equal(slider.showValue, true);
  assert.equal(slider.fillColor, '#1D5C54');
  assert.equal(slider.thumbColor, '#F4B740');

  const code = createNode('codeBlock');
  assert.equal(code.type, 'codeBlock');
  assert.equal(code.width, 860);
  assert.equal(code.height, 420);
  assert.equal(code.language, 'javascript');
  assert.ok(code.code.includes('function greet'));
  assert.equal(code.showHeader, true);
  assert.equal(code.showLineNumbers, true);
  assert.equal(code.wrap, false);
  assert.deepEqual(code.highlightLines, [2]);
  assert.equal(code.style.background, '#0E1B1C');

  const blank = createNode('fillBlank');
  assert.equal(blank.type, 'fillBlank');
  assert.equal(blank.width, 960);
  assert.equal(blank.height, 520);
  assert.equal(blank.blanks.length, 3);
  assert.ok(blank.question.includes('______'));
  assert.ok(blank.blanks.every((item) => item.id.startsWith('blank_') && item.answers.length > 0));
  assert.equal(blank.correctText, '全部答对！');
  assert.equal(blank.style.correctColor, '#1F9D6B');

  const sortable = createNode('sortable');
  assert.equal(sortable.type, 'sortable');
  assert.equal(sortable.width, 900);
  assert.equal(sortable.height, 520);
  assert.equal(sortable.items.length, 4);
  assert.equal(sortable.correctOrder.length, 4);
  assert.deepEqual(
    sortable.correctOrder,
    sortable.items.map((item) => item.id),
  );
  assert.equal(sortable.orientation, 'vertical');
  assert.equal(sortable.shuffle, true);
  assert.equal(sortable.style.accent, '#1D5C54');

  const matching = createNode('matching');
  assert.equal(matching.type, 'matching');
  assert.equal(matching.width, 960);
  assert.equal(matching.height, 560);
  assert.equal(matching.pairs.length, 4);
  assert.ok(matching.pairs.every((pair) => pair.id.startsWith('pair_') && pair.left && pair.right));
  assert.equal(matching.leftTitle, '概念');
  assert.equal(matching.rightTitle, '说明');
  assert.equal(matching.shuffleRight, true);
  assert.equal(matching.mode, 'click');

  const ids = new Set([
    stepper.id,
    slider.id,
    code.id,
    blank.id,
    sortable.id,
    matching.id,
  ]);
  assert.equal(ids.size, 6);
});

test('六种扩展节点经项目规范化后保留关键字段且幂等', () => {
  const project = createProject('扩展节点幂等');
  project.pages[0].nodes = [
    createNode('stepper', { id: 'stepper-1', activeIndex: 2, variableName: '  step  ' }),
    createNode('slider', { id: 'slider-1', variableName: ' score ', value: 75, unit: '分' }),
    createNode('codeBlock', { id: 'code-1', filename: 'demo.ts', language: 'typescript' }),
    createNode('fillBlank', { id: 'fill-1', variableName: 'quiz' }),
    createNode('sortable', { id: 'sort-1', variableName: ' order ' }),
    createNode('matching', { id: 'match-1', mode: 'drag', variableName: ' pair ' }),
  ];
  const once = assertIdempotent(project);
  const nodes = once.pages[0].nodes;
  const stepper = nodes[0] as StepperNode;
  const slider = nodes[1] as SliderNode;
  const code = nodes[2] as CodeBlockNode;
  const blank = nodes[3] as FillBlankNode;
  const sortable = nodes[4] as SortableNode;
  const matching = nodes[5] as MatchingNode;

  assert.equal(stepper.id, 'stepper-1');
  assert.equal(stepper.activeIndex, 2);
  assert.equal(stepper.variableName, 'step');
  assert.equal(stepper.steps.length, 4);
  assert.equal(stepper.steps[0].title, '需求分析');

  assert.equal(slider.id, 'slider-1');
  assert.equal(slider.value, 75);
  assert.equal(slider.variableName, 'score');

  assert.equal(code.id, 'code-1');
  assert.equal(code.language, 'typescript');
  assert.equal(code.filename, 'demo.ts');

  assert.equal(blank.id, 'fill-1');
  assert.equal(blank.variableName, 'quiz');
  assert.equal(blank.blanks.length, 3);
  assert.deepEqual(blank.blanks[0].answers, ['答案一']);

  assert.equal(sortable.id, 'sort-1');
  assert.equal(sortable.variableName, 'order');
  assert.deepEqual(
    sortable.correctOrder,
    sortable.items.map((item) => item.id),
  );

  assert.equal(matching.id, 'match-1');
  assert.equal(matching.mode, 'drag');
  assert.equal(matching.variableName, 'pair');
  assert.equal(matching.pairs.length, 4);
});

test('步骤条与滑块非法数据回退到安全边界', () => {
  const [emptyStepper, missingStepper, rangeStepper, badStepper] = normalizeNodes([
    { type: 'stepper', id: 'stp-empty', steps: [], activeIndex: 5, orientation: 'diagonal' },
    { type: 'stepper', id: 'stp-missing' },
    {
      type: 'stepper',
      id: 'stp-range',
      activeIndex: 99,
      steps: [
        { id: 's1', title: '一', desc: '甲', icon: 'not-an-icon' },
        { id: 's1', title: '二' },
      ],
    },
    {
      type: 'stepper',
      id: 'stp-bad',
      steps: [{ id: 'dup-step', title: '标'.repeat(305), desc: '说'.repeat(2005) }, { id: 'dup-step', title: '二' }],
    },
  ]) as StepperNode[];

  assert.deepEqual(emptyStepper.steps, []);
  assert.equal(emptyStepper.activeIndex, 0);
  assert.equal(emptyStepper.orientation, 'horizontal');
  assert.equal(emptyStepper.clickable, true);

  assert.equal(missingStepper.steps.length, 4);
  assert.equal(missingStepper.activeIndex, 1);

  assert.equal(rangeStepper.activeIndex, 1);
  assert.equal(rangeStepper.steps.length, 2);
  assert.notEqual(rangeStepper.steps[0].id, rangeStepper.steps[1].id);
  assert.equal(rangeStepper.steps[0].icon, 'target');
  assert.equal(rangeStepper.steps[1].icon, 'target');

  assert.equal(badStepper.steps.length, 2);
  assert.equal(badStepper.steps[0].title.length, 300);
  assert.equal(badStepper.steps[0].desc.length, 2000);
  assert.notEqual(badStepper.steps[0].id, badStepper.steps[1].id);

  const [clamped, swapped, equal, below] = normalizeNodes([
    { type: 'slider', id: 'sl-clamp', min: 0, max: 10, value: 99, step: 0, decimals: 9, label: 123, variableName: '  v  ' },
    { type: 'slider', id: 'sl-swap', min: 100, max: 20, value: 50 },
    { type: 'slider', id: 'sl-equal', min: 7, max: 7, value: 100 },
    { type: 'slider', id: 'sl-below', min: 0, max: 10, value: -5, decimals: -3 },
  ]) as SliderNode[];

  assert.equal(clamped.value, 10);
  assert.equal(clamped.step, 1);
  assert.equal(clamped.decimals, 4);
  assert.equal(clamped.label, '滑块');
  assert.equal(clamped.variableName, 'v');

  assert.equal(swapped.min, 20);
  assert.equal(swapped.max, 100);
  assert.equal(swapped.value, 50);

  assert.equal(equal.min, 7);
  assert.equal(equal.max, 8);
  assert.equal(equal.value, 8);

  assert.equal(below.value, 0);
  assert.equal(below.decimals, 0);
});

test('代码块、填空题、拖拽排序与连线配对非法数据回退', () => {
  const [code] = normalizeNodes([
    {
      type: 'codeBlock',
      id: 'code-bad',
      language: 'ruby',
      code: 'a'.repeat(30050),
      highlightLines: [4, 0, -2, 2.5, 2, '3', 'x', 4],
      style: { background: 'not-color', fontSize: 999, lineHeight: 99, padding: -4, radius: 9999 },
    },
  ]) as CodeBlockNode[];
  assert.equal(code.language, 'plaintext');
  assert.equal(code.code.length, 30000);
  assert.deepEqual(code.highlightLines, [2, 3, 4]);
  assert.equal(code.style.background, '#0e1b1c');
  assert.equal(code.style.fontSize, 80);
  assert.equal(code.style.lineHeight, 4);
  assert.equal(code.style.padding, 0);
  assert.equal(code.style.radius, 100);

  const [blank] = normalizeNodes([
    {
      type: 'fillBlank',
      id: 'fb-bad',
      question: '问'.repeat(2050),
      blanks: [
        {
          id: 'dup',
          label: '长'.repeat(400),
          answers: ['  北京 ', '北京', 'BEIJING', 'beijing', '', '   ', 123, '上海'],
          width: 10,
        },
        { id: 'dup', answers: Array.from({ length: 12 }, (_, index) => `答案${index}`) },
        null,
        'bad',
      ],
      explanation: '解'.repeat(2100),
      style: { accent: 'oops', questionSize: 999 },
    },
  ]) as FillBlankNode[];
  assert.equal(blank.question.length, 2000);
  assert.equal(blank.explanation.length, 2000);
  assert.equal(blank.blanks.length, 2);
  assert.equal(blank.blanks[0].id, 'dup');
  assert.notEqual(blank.blanks[1].id, 'dup');
  assert.equal(blank.blanks[0].label.length, 300);
  assert.deepEqual(blank.blanks[0].answers, ['北京', 'BEIJING', '上海']);
  assert.equal(blank.blanks[0].width, 40);
  assert.equal(blank.blanks[1].label, '第 2 空');
  assert.equal(blank.blanks[1].placeholder, '请输入答案');
  assert.equal(blank.blanks[1].answers.length, 8);
  assert.equal(blank.correctText, '回答正确！');
  assert.equal(blank.wrongText, '再想一想。');
  assert.equal(blank.style.accent, '#1d5c54');
  assert.equal(blank.style.questionSize, 100);

  const [sortable] = normalizeNodes([
    {
      type: 'sortable',
      id: 'sort-bad',
      prompt: '题'.repeat(2050),
      items: [
        { id: 'i1', text: '一'.repeat(320) },
        { id: 'i2', text: '二' },
        { id: 'i1', text: '重复' },
        { id: 'i3', text: '三' },
      ],
      correctOrder: ['i3', 'ghost', 'i1', 'i3', 123],
      orientation: 'diagonal',
      style: { itemBorder: 'not-a-color', fontSize: 999 },
    },
  ]) as SortableNode[];
  assert.equal(sortable.prompt.length, 2000);
  assert.equal(sortable.items.length, 4);
  assert.equal(sortable.items[0].text.length, 300);
  assert.equal(sortable.items[0].id, 'i1');
  assert.equal(sortable.items[1].id, 'i2');
  assert.notEqual(sortable.items[2].id, 'i1');
  assert.equal(sortable.items[3].id, 'i3');
  assert.equal(sortable.correctOrder.length, 4);
  assert.equal(sortable.correctOrder[0], 'i3');
  assert.equal(sortable.correctOrder[1], 'i1');
  assert.equal(sortable.correctOrder[2], 'i2');
  assert.equal(sortable.correctOrder[3], sortable.items[2].id);
  assert.equal(sortable.orientation, 'vertical');
  assert.equal(sortable.shuffle, true);
  assert.equal(sortable.style.itemBorder, '#cbd7d3');
  assert.equal(sortable.style.fontSize, 120);

  const [matching] = normalizeNodes([
    {
      type: 'matching',
      id: 'match-bad',
      prompt: 'p'.repeat(2050),
      leftTitle: '左'.repeat(350),
      rightTitle: 99,
      pairs: [
        { id: 'p1', left: 'A'.repeat(350), right: 'B' },
        { id: 'p1', left: 'C', right: 'D' },
        null,
      ],
      mode: 'hover',
      style: { activeColor: 'invalid', radius: -5 },
    },
  ]) as MatchingNode[];
  assert.equal(matching.prompt.length, 2000);
  assert.equal(matching.leftTitle.length, 300);
  assert.equal(matching.rightTitle, '说明');
  assert.equal(matching.pairs.length, 2);
  assert.equal(matching.pairs[0].id, 'p1');
  assert.notEqual(matching.pairs[1].id, 'p1');
  assert.equal(matching.pairs[0].left.length, 300);
  assert.equal(matching.mode, 'click');
  assert.equal(matching.style.activeColor, '#eaf2ef');
  assert.equal(matching.style.radius, 0);
  assert.equal(matching.explanation, '');
  assert.equal(matching.correctText, '回答正确！');
  assert.equal(matching.wrongText, '再想一想。');
});

test('扩展节点数组数量上限与默认答案补全生效', () => {
  const [stepper, blank, sortable, matching] = normalizeNodes([
    {
      type: 'stepper',
      steps: Array.from({ length: 25 }, (_, index) => ({ id: `s${index}`, title: `步骤${index}` })),
    },
    {
      type: 'fillBlank',
      blanks: Array.from({ length: 15 }, (_, index) => ({ id: `b${index}`, answers: ['答'] })),
    },
    {
      type: 'sortable',
      items: Array.from({ length: 35 }, (_, index) => ({ id: `i${index}`, text: `项${index}` })),
      correctOrder: [],
    },
    {
      type: 'matching',
      pairs: Array.from({ length: 35 }, (_, index) => ({ id: `p${index}`, left: `左${index}`, right: `右${index}` })),
    },
  ]) as [StepperNode, FillBlankNode, SortableNode, MatchingNode];

  assert.equal(stepper.steps.length, 20);
  assert.equal(blank.blanks.length, 12);
  assert.equal(sortable.items.length, 30);
  assert.equal(sortable.correctOrder.length, 30);
  assert.deepEqual(
    sortable.correctOrder,
    sortable.items.map((item) => item.id),
  );
  assert.equal(matching.pairs.length, 30);
});

test('wait 与 branch 动作规范化：时长、条件与唯一 ID', () => {
  const actions = normalizeActions([
    { id: 'dup', type: 'wait', duration: 999999 },
    { id: 'dup', type: 'wait', duration: -20 },
    {
      id: 'branch-1',
      type: 'branch',
      condition: { variable: 'score', operator: 'gte', value: '60' },
      then: [
        { id: 'dup', type: 'setVariable', name: 'passed', op: 'set', value: '1' },
        {
          id: 'inner-branch',
          type: 'branch',
          condition: { variable: 'level', operator: 'unknown', value: '2' },
          then: [{ id: 'wait-inner', type: 'wait', duration: 1500 }],
          else: [{ id: 'goto-inner', type: 'gotoPage', mode: 'page', pageId: 'p2' }],
        },
      ],
      else: [{ id: 'restart-else', type: 'restart' }],
    },
    { id: 'invalid-branch', type: 'branch', condition: null, then: [{ id: 'x', type: 'restart' }], else: [] },
    { id: 'unknown', type: 'teleport' },
    null,
  ]);

  assert.equal(actions.length, 4);
  const firstWait = actions[0] as WaitAction;
  const secondWait = actions[1] as WaitAction;
  assert.equal(firstWait.type, 'wait');
  assert.equal(firstWait.duration, 60000);
  assert.equal(secondWait.type, 'wait');
  assert.equal(secondWait.duration, 0);

  const branch = actions[2] as BranchAction;
  assert.equal(branch.type, 'branch');
  assert.deepEqual(branch.condition, { variable: 'score', operator: 'gte', value: '60' });
  assert.equal(branch.then.length, 2);
  assert.equal(branch.then[0].type, 'setVariable');
  const inner = branch.then[1] as BranchAction;
  assert.equal(inner.type, 'branch');
  assert.deepEqual(inner.condition, { variable: 'level', operator: 'eq', value: '2' });
  assert.equal((inner.then[0] as WaitAction).duration, 1500);
  assert.equal(inner.else[0].type, 'gotoPage');
  assert.equal(branch.else[0].type, 'restart');

  const fallbackBranch = actions[3] as BranchAction;
  assert.equal(fallbackBranch.type, 'branch');
  assert.deepEqual(fallbackBranch.condition, { variable: '', operator: 'falsy', value: '' });
  assert.equal(fallbackBranch.then.length, 1);
  assert.equal(fallbackBranch.else.length, 0);

  const allIds = collectActionIds(actions);
  assert.equal(allIds.length, 10);
  assert.equal(new Set(allIds).size, allIds.length);
  assert.deepEqual(normalizeActions([]), []);
  assert.deepEqual(normalizeActions('not-array'), []);
});

test('branch 嵌套深度限制为 4 层且每层最多 30 个动作', () => {
  const [deepRoot] = normalizeActions([nestedBranch(5)]) as BranchAction[];
  assert.equal(branchDepth(deepRoot), 4);
  let cursor: BranchAction = deepRoot;
  while (cursor.then[0]?.type === 'branch') {
    cursor = cursor.then[0];
  }
  assert.deepEqual(cursor.then, []);

  const [fourRoot] = normalizeActions([nestedBranch(4)]) as BranchAction[];
  assert.equal(branchDepth(fourRoot), 4);
  let leafCursor: BranchAction = fourRoot;
  while (leafCursor.then[0]?.type === 'branch') {
    leafCursor = leafCursor.then[0];
  }
  assert.equal(leafCursor.then[0]?.type, 'restart');

  const many = normalizeActions(
    Array.from({ length: 40 }, (_, index) => ({ id: `a${index}`, type: 'restart' })),
  );
  assert.equal(many.length, 30);

  const [bigBranch] = normalizeActions([
    {
      id: 'root',
      type: 'branch',
      condition: { variable: 'x', operator: 'truthy', value: '' },
      then: Array.from({ length: 35 }, (_, index) => ({ id: `t${index}`, type: 'restart' })),
      else: Array.from({ length: 35 }, (_, index) => ({ id: `e${index}`, type: 'restart' })),
    },
  ]) as BranchAction[];
  assert.equal(bigBranch.then.length, 30);
  assert.equal(bigBranch.else.length, 30);
  const ids = collectActionIds([bigBranch]);
  assert.equal(new Set(ids).size, ids.length);
});

test('项目中的嵌套动作经规范化保持幂等', () => {
  const node = createNode('button', { id: 'btn-1' });
  node.interactions = [
    {
      id: 'inter-1',
      event: 'click',
      condition: { variable: 'ready', operator: 'truthy', value: '' },
      actions: [
        { id: 'wait-a', type: 'wait', duration: 500 },
        {
          id: 'branch-a',
          type: 'branch',
          condition: { variable: 'ready', operator: 'truthy', value: '' },
          then: [{ id: 'show-a', type: 'show', nodeId: 'btn-1', effect: 'fade' }],
          else: [{ id: 'wait-b', type: 'wait', duration: 800 }],
        },
      ],
      enabled: true,
    },
  ];
  const project = projectWithNode(node);
  const once = assertIdempotent(project);
  const normalized = once.pages[0].nodes[0];
  assert.equal(normalized.interactions.length, 1);
  const normalizedActions = normalized.interactions[0].actions;
  assert.equal(normalizedActions[0].type, 'wait');
  assert.equal((normalizedActions[0] as WaitAction).duration, 500);
  assert.equal(normalizedActions[1].type, 'branch');
  assert.equal(nodeIdOf((normalizedActions[1] as BranchAction).then[0]), 'btn-1');
  assert.equal((normalizedActions[1] as BranchAction).else[0].type, 'wait');
});

test('图表雷达与散点扩展字段在规范化后保留', () => {
  const radar = createNode('chart', {
    id: 'chart-radar',
    chartType: 'radar',
    categories: ['速度', '力量', '技巧', '耐力'],
    series: [
      { name: '甲队', values: [80, 70, 90, 60], color: '#1D5C54' },
      { name: '乙队', values: [65, 85, 70, 75], color: '#F4B740' },
    ],
    options: { radarShape: 'circle', pointRadius: 7 },
  });
  const scatter = createNode('chart', {
    id: 'chart-scatter',
    chartType: 'scatter',
    categories: ['1.2', '2.4', '3.6'],
    series: [{ name: '样本', values: [12, 24, 36], color: '#2457F5' }],
    options: { radarShape: 'polygon', pointRadius: 3 },
  });
  const project = createProject('图表扩展');
  project.pages[0].nodes = [radar, scatter, createNode('chart', { id: 'chart-default' })];
  const once = assertIdempotent(project);
  const [radarNode, scatterNode, defaultNode] = once.pages[0].nodes as ChartNode[];

  assert.equal(radarNode.chartType, 'radar');
  assert.equal(radarNode.options.radarShape, 'circle');
  assert.equal(radarNode.options.pointRadius, 7);
  assert.deepEqual(radarNode.categories, ['速度', '力量', '技巧', '耐力']);
  assert.deepEqual(radarNode.series[0].values, [80, 70, 90, 60]);

  assert.equal(scatterNode.chartType, 'scatter');
  assert.equal(scatterNode.options.pointRadius, 3);
  assert.deepEqual(scatterNode.categories, ['1.2', '2.4', '3.6']);
  assert.deepEqual(scatterNode.series[0].values, [12, 24, 36]);

  assert.equal(defaultNode.options.radarShape, 'polygon');
  assert.equal(defaultNode.options.pointRadius, 5);

  const [invalid, negative] = normalizeNodes([
    {
      type: 'chart',
      id: 'chart-bad',
      chartType: 'bubble',
      options: { radarShape: 'triangle', pointRadius: 999 },
    },
    {
      type: 'chart',
      id: 'chart-neg',
      chartType: 'scatter',
      options: { pointRadius: -5 },
    },
  ]) as ChartNode[];
  assert.equal(invalid.chartType, 'bar');
  assert.equal(invalid.options.radarShape, 'polygon');
  assert.equal(invalid.options.pointRadius, 40);
  assert.equal(negative.chartType, 'scatter');
  assert.equal(negative.options.pointRadius, 0);
});

test('新页面转场类型保留，未知转场回退默认', () => {
  for (const type of ['circle', 'blinds', 'cube'] as const) {
    const project = createProject('转场测试');
    project.pages[0].transition = { type, duration: 600, easing: 'easeOutCubic' };
    project.settings.defaultTransition = { type, duration: 500, easing: 'easeInOutCubic' };
    const once = assertIdempotent(project);
    assert.equal(once.pages[0].transition.type, type);
    assert.equal(once.pages[0].transition.duration, 600);
    assert.equal(once.pages[0].transition.easing, 'easeOutCubic');
    assert.equal(once.settings.defaultTransition.type, type);
    assert.equal(once.settings.defaultTransition.duration, 500);
  }

  const bad = createProject('未知转场');
  bad.pages[0].transition = { type: 'portal' as TransitionType, duration: 300, easing: 'easeOutCubic' };
  bad.settings.defaultTransition = { type: 'portal' as TransitionType, duration: 300, easing: 'easeOutCubic' };
  const normalized = normalizeProject(bad);
  assert.equal(normalized.settings.defaultTransition.type, 'fade');
  assert.equal(normalized.pages[0].transition.type, 'fade');
});

test('克隆拖拽排序节点时答案顺序映射到新条目 ID', () => {
  const source = createNode('sortable', {
    id: 'sort-src',
    items: [
      { id: 'item-a', text: 'A' },
      { id: 'item-b', text: 'B' },
      { id: 'item-c', text: 'C' },
    ],
    correctOrder: ['item-c', 'item-a', 'item-b'],
  });
  const copy = duplicateNode(source) as SortableNode;
  assert.notEqual(copy.id, 'sort-src');
  assert.notEqual(copy.items, source.items);
  assert.notEqual(copy.correctOrder, source.correctOrder);
  assert.notEqual(copy.style, source.style);
  assert.equal(copy.items.length, 3);

  const newIds = copy.items.map((item) => item.id);
  assert.equal(new Set(newIds).size, 3);
  for (const id of newIds) {
    assert.ok(!['item-a', 'item-b', 'item-c'].includes(id));
  }
  assert.deepEqual(copy.correctOrder, [copy.items[2].id, copy.items[0].id, copy.items[1].id]);

  // 原节点保持原 ID 与顺序
  assert.deepEqual(source.correctOrder, ['item-c', 'item-a', 'item-b']);
  assert.deepEqual(
    source.items.map((item) => item.id),
    ['item-a', 'item-b', 'item-c'],
  );

  // 未知的旧 ID 被过滤，保留的有效 ID 仍映射到对应新条目
  const stale: SortableNode = { ...source, correctOrder: ['ghost', 'item-b'] };
  const staleCopy = duplicateNode(stale) as SortableNode;
  assert.deepEqual(staleCopy.correctOrder, [staleCopy.items[1].id]);
});

test('复制新增节点不共享嵌套数组、对象与子项 ID', () => {
  const stepper = createNode('stepper');
  const stepperCopy = duplicateNode(stepper) as StepperNode;
  assert.notEqual(stepperCopy.steps, stepper.steps);
  assert.notEqual(stepperCopy.steps[0], stepper.steps[0]);
  assert.notEqual(stepperCopy.style, stepper.style);
  assert.equal(new Set(stepperCopy.steps.map((step) => step.id)).size, stepperCopy.steps.length);
  for (const step of stepperCopy.steps) {
    assert.ok(!stepper.steps.some((item) => item.id === step.id));
  }
  stepperCopy.steps[0].title = '已修改';
  stepperCopy.style.accent = '#000000';
  assert.notEqual(stepper.steps[0].title, '已修改');
  assert.notEqual(stepper.style.accent, '#000000');

  const fillBlank = createNode('fillBlank');
  const blankCopy = duplicateNode(fillBlank) as FillBlankNode;
  assert.notEqual(blankCopy.blanks, fillBlank.blanks);
  assert.notEqual(blankCopy.blanks[0], fillBlank.blanks[0]);
  assert.notEqual(blankCopy.blanks[0].answers, fillBlank.blanks[0].answers);
  assert.notEqual(blankCopy.style, fillBlank.style);
  for (const blank of blankCopy.blanks) {
    assert.ok(!fillBlank.blanks.some((item) => item.id === blank.id));
  }
  blankCopy.blanks[0].answers.push('额外答案');
  assert.ok(!fillBlank.blanks[0].answers.includes('额外答案'));

  const matching = createNode('matching');
  const matchCopy = duplicateNode(matching) as MatchingNode;
  assert.notEqual(matchCopy.pairs, matching.pairs);
  assert.notEqual(matchCopy.pairs[0], matching.pairs[0]);
  assert.notEqual(matchCopy.style, matching.style);
  for (const pair of matchCopy.pairs) {
    assert.ok(!matching.pairs.some((item) => item.id === pair.id));
  }

  const code = createNode('codeBlock');
  const codeCopy = duplicateNode(code) as CodeBlockNode;
  assert.notEqual(codeCopy.highlightLines, code.highlightLines);
  assert.notEqual(codeCopy.style, code.style);
  codeCopy.highlightLines.push(99);
  assert.ok(!code.highlightLines.includes(99));
});

test('复制含 branch 的交互时嵌套动作 ID 与条件对象均不共享', () => {
  const nodeA = createNode('text', { id: 'child-a', name: 'A', interactions: [branchInteraction('child-b')] });
  const nodeB = createNode('text', { id: 'child-b', name: 'B' });
  const group: GroupNode = {
    ...(createNode('group', { id: 'grp-branch' }) as GroupNode),
    children: [nodeA, nodeB],
  };
  const copy = duplicateNode(group) as GroupNode;
  const copiedA = copy.children[0] as TextNode;
  const copiedB = copy.children[1] as TextNode;
  assert.notEqual(copiedB.id, 'child-b');

  const original = nodeA.interactions[0];
  const cloned = copiedA.interactions[0];
  assert.notEqual(cloned.id, original.id);
  assert.notEqual(cloned.condition, original.condition);
  assert.deepEqual(cloned.condition, original.condition);

  const originalIds = collectActionIds(original.actions);
  const clonedIds = collectActionIds(cloned.actions);
  assert.equal(clonedIds.length, originalIds.length);
  assert.equal(new Set(clonedIds).size, clonedIds.length);
  for (const id of clonedIds) {
    assert.ok(!originalIds.includes(id));
  }

  const originalRoot = original.actions[1] as BranchAction;
  const clonedRoot = cloned.actions[1] as BranchAction;
  assert.equal(cloned.actions[0].type, 'wait');
  assert.equal((cloned.actions[0] as WaitAction).duration, 300);
  assert.notEqual(clonedRoot.condition, originalRoot.condition);
  assert.deepEqual(clonedRoot.condition, originalRoot.condition);

  const originalInner = originalRoot.then[1] as BranchAction;
  const clonedInner = clonedRoot.then[1] as BranchAction;
  assert.notEqual(clonedInner.condition, originalInner.condition);
  assert.deepEqual(clonedInner.condition, originalInner.condition);

  assert.equal(nodeIdOf(clonedRoot.then[0]), copiedB.id);
  assert.equal(nodeIdOf(clonedInner.then[0]), copiedB.id);
  assert.equal(nodeIdOf(clonedInner.else[0]), copiedB.id);
  assert.equal((clonedRoot.else[0] as WaitAction).duration, 900);

  // 原分组仍指向原节点
  assert.equal(nodeIdOf(originalRoot.then[0]), 'child-b');
  assert.equal(nodeIdOf(originalInner.then[0]), 'child-b');
  assert.equal(nodeIdOf(originalInner.else[0]), 'child-b');
});

test('clonePage 重映射分支嵌套动作与页面交互的节点引用', () => {
  const nodeA = createNode('text', { id: 'pg-a', name: 'A', interactions: [branchInteraction('pg-b')] });
  const nodeB = createNode('text', { id: 'pg-b', name: 'B' });
  const page: Page = {
    ...createPage('原页面'),
    id: 'pg-branch',
    nodes: [nodeA, nodeB],
    interactions: [branchInteraction('pg-b')],
  };
  const copy = clonePage(page);
  assert.notEqual(copy.id, 'pg-branch');
  const copiedA = copy.nodes[0] as TextNode;
  const copiedB = copy.nodes[1] as TextNode;
  assert.notEqual(copiedB.id, 'pg-b');

  const nodeRoot = copiedA.interactions[0].actions[1] as BranchAction;
  assert.equal(nodeIdOf(nodeRoot.then[0]), copiedB.id);
  assert.equal(nodeIdOf((nodeRoot.then[1] as BranchAction).then[0]), copiedB.id);
  assert.equal(nodeIdOf((nodeRoot.then[1] as BranchAction).else[0]), copiedB.id);

  const pageRoot = copy.interactions[0].actions[1] as BranchAction;
  assert.equal(nodeIdOf(pageRoot.then[0]), copiedB.id);
  assert.equal(nodeIdOf((pageRoot.then[1] as BranchAction).then[0]), copiedB.id);
  assert.equal(nodeIdOf((pageRoot.then[1] as BranchAction).else[0]), copiedB.id);
  assert.notEqual(copy.interactions[0].condition, page.interactions[0].condition);
  assert.notEqual(pageRoot.condition, (page.interactions[0].actions[1] as BranchAction).condition);

  const allIds = [
    ...collectActionIds(copiedA.interactions[0].actions),
    ...collectActionIds(copy.interactions[0].actions),
  ];
  assert.equal(new Set(allIds).size, allIds.length);

  // 原页面引用保持不变
  const originalRoot = page.nodes[0].interactions[0].actions[1] as BranchAction;
  assert.equal(nodeIdOf(originalRoot.then[0]), 'pg-b');
  const originalPageRoot = page.interactions[0].actions[1] as BranchAction;
  assert.equal(nodeIdOf(originalPageRoot.then[0]), 'pg-b');
});
