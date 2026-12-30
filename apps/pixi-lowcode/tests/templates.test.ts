/**
 * 内置模板结构化校验测试：
 * 覆盖 PROJECT_TEMPLATES 元信息与 getTemplateById、各套模板 create() 的页面/节点/几何/文本结构、
 * 动画片段与关键帧、交互事件与动作引用、条件变量、图标与资源引用、页面背景转场，
 * 以及 normalizeProject 对模板项目的规范化幂等性与 JSON 往返安全性。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECT_TEMPLATES, getTemplateById } from '@/templates/index';
import type { ProjectTemplateMeta } from '@/templates/index';
import { ICONS } from '@/shared/icons';
import { EASING_OPTIONS } from '@/shared/animation';
import { ANIMATION_PRESETS, PRESET_GROUPS, getPreset } from '@/shared/animationPresets';
import { normalizeProject } from '@/shared/validation';
import { CANVAS_PRESETS } from '@/shared/defaults';
import { TRANSITION_SPECS } from '@/shared/transitionOptions';
import { compileBeatSchedule } from '@/shared/choreography';
import type {
  Action,
  AnimationProps,
  AnimationStartMode,
  AnimationTrigger,
  Condition,
  Interaction,
  InteractionEvent,
  NodeType,
  Page,
  PageBackground,
  Project,
  SceneNode,
  ShowEffect,
  TextAlign,
  TransitionType,
  VerticalAlign,
} from '@/shared/types';

interface TemplateExpectation {
  id: string;
  pages: number;
  expectedTypes: NodeType[];
}

const TEMPLATE_EXPECTATIONS: TemplateExpectation[] = [
  {
    id: 'photosynthesis',
    pages: 30,
    expectedTypes: [
      'text', 'shape', 'icon', 'button', 'group', 'hotspot', 'flipCard', 'table',
      'stepper', 'image', 'chart', 'progress', 'slider', 'quizChoice', 'timer',
      'fillBlank', 'matching', 'sortable', 'effect',
    ],
  },
  {
    id: 'flowpilot',
    pages: 30,
    expectedTypes: [
      'text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress',
      'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group',
      'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching',
    ],
  },
  {
    id: 'annual-review',
    pages: 30,
    expectedTypes: [
      'shape', 'text', 'button', 'group', 'icon', 'progress', 'hotspot', 'chart',
      'table', 'flipCard', 'tabs', 'image', 'slider', 'quizChoice', 'fillBlank',
      'sortable', 'matching', 'stepper', 'timer', 'effect',
    ],
  },
  {
    id: 'pythagoras',
    pages: 30,
    expectedTypes: [
      'text', 'group', 'shape', 'button', 'image', 'icon', 'hotspot', 'chart',
      'progress', 'tabs', 'flipCard', 'table', 'quizChoice', 'timer', 'effect',
      'sortable', 'matching', 'stepper', 'fillBlank', 'slider',
    ],
  },
  {
    id: 'poem-mountain-autumn',
    pages: 30,
    expectedTypes: [
      'shape', 'text', 'group', 'button', 'icon', 'flipCard', 'hotspot', 'timer',
      'stepper', 'slider', 'progress', 'quizChoice', 'tabs', 'image', 'matching',
      'chart', 'fillBlank', 'table', 'sortable', 'effect',
    ],
  },
  {
    id: 'english-airport',
    pages: 30,
    expectedTypes: [
      'shape', 'text', 'group', 'icon', 'button', 'flipCard', 'matching', 'hotspot',
      'table', 'tabs', 'timer', 'image', 'fillBlank', 'sortable', 'quizChoice',
      'slider', 'chart', 'stepper', 'progress', 'effect',
    ],
  },
  {
    id: 'optics-lens',
    pages: 30,
    expectedTypes: [
      'shape', 'group', 'text', 'button', 'hotspot', 'icon', 'stepper', 'timer',
      'sortable', 'image', 'quizChoice', 'flipCard', 'slider', 'chart', 'table',
      'fillBlank', 'matching', 'progress', 'tabs', 'effect',
    ],
  },
  {
    id: 'silk-road',
    pages: 30,
    expectedTypes: [
      'shape', 'text', 'group', 'button', 'icon', 'flipCard', 'hotspot', 'tabs',
      'stepper', 'timer', 'fillBlank', 'image', 'sortable', 'table', 'matching',
      'chart', 'quizChoice', 'progress', 'slider', 'effect',
    ],
  },
  {
    id: 'water-cycle',
    pages: 30,
    expectedTypes: [
      'shape', 'effect', 'text', 'button', 'group', 'icon', 'chart', 'flipCard',
      'hotspot', 'tabs', 'stepper', 'image', 'quizChoice', 'matching', 'slider',
      'progress', 'table', 'fillBlank', 'sortable', 'timer',
    ],
  },
  {
    id: 'delivery-sop',
    pages: 30,
    expectedTypes: [
      'group', 'shape', 'text', 'hotspot', 'button', 'stepper', 'icon', 'table',
      'chart', 'image', 'flipCard', 'timer', 'tabs', 'codeBlock', 'progress',
      'matching', 'slider', 'fillBlank', 'effect', 'sortable', 'quizChoice',
    ],
  },
  {
    id: 'pulse-3-dashboard',
    pages: 30,
    expectedTypes: [
      'group', 'shape', 'text', 'button', 'image', 'effect', 'icon', 'flipCard',
      'progress', 'chart', 'table', 'hotspot', 'stepper', 'tabs', 'slider',
      'fillBlank', 'matching', 'quizChoice', 'codeBlock', 'timer', 'sortable',
    ],
  },
  {
    id: 'tea-consumer-insight',
    pages: 30,
    expectedTypes: [
      'shape', 'group', 'text', 'button', 'hotspot', 'icon', 'chart', 'tabs',
      'flipCard', 'progress', 'table', 'image', 'fillBlank', 'matching', 'sortable',
      'slider', 'stepper', 'quizChoice', 'effect', 'timer',
    ],
  },
  {
    id: 'chemistry-neutralization',
    pages: 30,
    expectedTypes: [
      'shape', 'effect', 'text', 'group', 'button', 'icon', 'image', 'hotspot',
      'flipCard', 'stepper', 'timer', 'progress', 'tabs', 'slider', 'chart',
      'matching', 'fillBlank', 'table', 'sortable', 'quizChoice',
    ],
  },
  {
    id: 'fraction-intro',
    pages: 30,
    expectedTypes: [
      'shape', 'group', 'text', 'image', 'hotspot', 'button', 'icon', 'flipCard',
      'progress', 'fillBlank', 'quizChoice', 'slider', 'stepper', 'chart', 'table',
      'matching', 'sortable', 'tabs', 'timer', 'effect',
    ],
  },
  {
    id: 'fire-safety',
    pages: 30,
    expectedTypes: [
      'effect', 'shape', 'text', 'button', 'group', 'image', 'hotspot', 'icon',
      'chart', 'timer', 'flipCard', 'quizChoice', 'matching', 'progress',
      'fillBlank', 'sortable', 'stepper', 'slider', 'tabs', 'table',
    ],
  },
  {
    id: 'flowpilot-quickstart',
    pages: 30,
    expectedTypes: [
      'group', 'shape', 'icon', 'text', 'image', 'hotspot', 'button', 'chart',
      'flipCard', 'tabs', 'stepper', 'codeBlock', 'fillBlank', 'timer', 'sortable',
      'matching', 'slider', 'quizChoice', 'table', 'progress', 'effect',
    ],
  },
  {
    id: 'seed-pitch',
    pages: 30,
    expectedTypes: [
      'effect', 'shape', 'text', 'group', 'icon', 'button', 'image', 'chart',
      'hotspot', 'flipCard', 'progress', 'tabs', 'stepper', 'quizChoice', 'table',
      'fillBlank', 'matching', 'slider', 'timer', 'sortable',
    ],
  },
  {
    id: 'python-basics',
    pages: 30,
    expectedTypes: [
      'group', 'shape', 'text', 'image', 'hotspot', 'button', 'icon', 'flipCard',
      'table', 'fillBlank', 'matching', 'quizChoice', 'tabs', 'codeBlock', 'stepper',
      'chart', 'slider', 'timer', 'progress', 'sortable', 'effect',
    ],
  },
  {
    id: 'editor-onboarding',
    pages: 30,
    expectedTypes: [
      'shape', 'icon', 'text', 'group', 'button', 'image', 'hotspot', 'tabs',
      'chart', 'stepper', 'matching', 'flipCard', 'quizChoice', 'progress',
      'fillBlank', 'slider', 'codeBlock', 'sortable', 'timer', 'table', 'effect',
    ],
  },
  {
    id: 'component-gallery',
    pages: 30,
    expectedTypes: [
      'shape', 'text', 'image', 'hotspot', 'group', 'button', 'flipCard', 'stepper',
      'progress', 'table', 'icon', 'tabs', 'fillBlank', 'quizChoice', 'chart',
      'timer', 'slider', 'matching', 'sortable', 'codeBlock', 'effect',
    ],
  },
  {
    id: 'quarterly-review',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'ev-charging-research',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'investment-promotion',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'javascript-dom',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'sql-queries',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'sorting-algorithms',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'live-commerce',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'ecommerce-service',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'first-aid-cpr',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'financial-statements',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'contract-review',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'lean-manufacturing',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
  {
    id: 'tour-guide',
    pages: 30,
    expectedTypes: ['text', 'shape', 'image', 'icon', 'button', 'chart', 'table', 'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group', 'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching'],
  },
];

const TEMPLATE_CATEGORIES: readonly string[] = ['教学课件', '功能演示', '内容汇报'];
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** 早期 15 类节点：勾股定理示例模板覆盖的范围 */
const LEGACY_NODE_TYPES: readonly NodeType[] = [
  'text', 'shape', 'image', 'icon', 'button', 'chart', 'table',
  'progress', 'hotspot', 'flipCard', 'quizChoice', 'tabs', 'timer', 'effect', 'group',
];

/** 全部 23 类节点：新增步骤条、滑块、代码块、填空题、拖拽排序、连线配对、学生画板与参数化游戏壳 */
const NODE_TYPES: readonly NodeType[] = [
  ...LEGACY_NODE_TYPES,
  'stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching', 'drawBoard', 'gameShell',
];

const GEOMETRY_KEYS = ['x', 'y', 'width', 'height', 'rotation', 'scaleX', 'scaleY', 'skewX', 'skewY', 'opacity'] as const;
const TEXT_ALIGNS: readonly TextAlign[] = ['left', 'center', 'right'];
const VERTICAL_ALIGNS: readonly VerticalAlign[] = ['top', 'middle', 'bottom'];

const NODE_EVENTS: readonly InteractionEvent[] = ['click', 'doubleClick', 'hoverEnter', 'hoverLeave', 'pressDown', 'pressUp'];
const PAGE_EVENTS: readonly InteractionEvent[] = ['pageEnter', 'pageLeave', 'keyDown', 'backgroundClick', 'variableChange'];
const CLIP_TRIGGERS: readonly AnimationTrigger[] = ['enter', 'click', 'hover', 'manual'];
const START_MODES: readonly AnimationStartMode[] = ['delay', 'afterPrev', 'withPrev'];
const CONDITION_OPERATORS: readonly Condition['operator'][] = ['eq', 'neq', 'gt', 'lt', 'gte', 'lte', 'truthy', 'falsy'];
/** 早期 13 种交互动作：勾股定理示例模板覆盖的范围 */
const LEGACY_ACTION_TYPES: readonly Action['type'][] = [
  'gotoPage', 'playAnimation', 'stopAnimation', 'show', 'hide', 'toggle',
  'setVariable', 'playAudio', 'stopAudio', 'openUrl', 'fullscreen', 'restart', 'resetPage',
];
/** 全部交互动作：在原有 13 种基础上新增等待与条件分支 */
const ACTION_TYPES: readonly Action['type'][] = [...LEGACY_ACTION_TYPES, 'wait', 'branch', 'reportOutcome', 'resetScenario', 'setState', 'showSummary'];
const GOTO_MODES: readonly ('next' | 'prev' | 'first' | 'last' | 'page')[] = ['next', 'prev', 'first', 'last', 'page'];
const SHOW_EFFECTS: readonly ShowEffect[] = ['none', 'fade', 'rise', 'drop', 'slideLeft', 'slideRight', 'zoom', 'pop'];
const VARIABLE_OPS: readonly ('set' | 'add' | 'toggle' | 'eval')[] = ['set', 'add', 'toggle', 'eval'];
const PAGE_BG_TYPES: readonly PageBackground['type'][] = ['solid', 'gradient', 'image'];
const PAGE_TRANSITION_TYPES: readonly TransitionType[] = [
  'none', 'fade', 'slideLeft', 'slideRight', 'slideUp', 'slideDown', 'push', 'zoom', 'flip', 'wipe',
  'circle', 'blinds', 'cube', 'chapter',
];

const ANIMATION_PROP_KEYS: readonly (keyof AnimationProps)[] = [
  'x', 'y', 'scaleX', 'scaleY', 'rotation', 'skewX', 'skewY', 'opacity',
  'blur', 'brightness', 'saturation', 'hue', 'progress', 'countProgress', 'wipe',
];
const ALLOWED_PROP_KEYS = new Set<string>(ANIMATION_PROP_KEYS);
const UNIT_PROP_KEYS = new Set<string>(['opacity', 'progress', 'countProgress', 'wipe']);
const NON_NEGATIVE_PROP_KEYS = new Set<string>(['scaleX', 'scaleY', 'brightness', 'saturation', 'blur']);
const EASING_NAMES = new Set<string>(EASING_OPTIONS.map((option) => option.id));
const PRESET_IDS = new Set<string>(ANIMATION_PRESETS.map((preset) => preset.id));

function expectationOf(id: string): TemplateExpectation {
  const expected = TEMPLATE_EXPECTATIONS.find((item) => item.id === id);
  if (!expected) throw new Error(`未配置模板 ${id} 的预期`);
  return expected;
}

function createTemplateProjects(): { meta: ProjectTemplateMeta; project: Project }[] {
  return PROJECT_TEMPLATES.map((meta) => ({ meta, project: meta.create() }));
}

/** 递归展开分组节点（先父后子，保持绘制顺序） */
function flatten(nodes: SceneNode[]): SceneNode[] {
  const result: SceneNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.type === 'group') result.push(...flatten(node.children));
  }
  return result;
}

/** 递归展开动作列表：条件分支中的 then / else 子动作同样需要校验 */
function flattenActions(actions: Action[]): Action[] {
  const result: Action[] = [];
  for (const action of actions) {
    result.push(action);
    if (action.type === 'branch') {
      result.push(...flattenActions(action.then));
      result.push(...flattenActions(action.else));
    }
  }
  return result;
}

function collectInteractions(project: Project): { page: Page; interaction: Interaction }[] {
  const list: { page: Page; interaction: Interaction }[] = [];
  for (const page of project.pages) {
    for (const interaction of page.interactions) list.push({ page, interaction });
    for (const node of flatten(page.nodes)) {
      for (const interaction of node.interactions) list.push({ page, interaction });
    }
  }
  return list;
}

function hasIcon(name: string): boolean {
  return typeof name === 'string' && name.length > 0 && Object.hasOwn(ICONS, name);
}

test('模板元信息完整、ID 唯一并符合页数约定', () => {
  assert.equal(PROJECT_TEMPLATES.length, TEMPLATE_EXPECTATIONS.length, '模板数量应与内置模板一致');
  const ids = new Set<string>();
  for (const meta of PROJECT_TEMPLATES) {
    const expected = expectationOf(meta.id);
    assert.ok(typeof meta.id === 'string' && meta.id.trim().length > 0, '模板 ID 为空');
    assert.ok(!ids.has(meta.id), `模板 ID 重复: ${meta.id}`);
    ids.add(meta.id);
    assert.ok(typeof meta.title === 'string' && meta.title.trim().length > 0, `${meta.id} 标题为空`);
    assert.ok(TEMPLATE_CATEGORIES.includes(meta.category), `${meta.id} 分类 ${meta.category} 非法`);
    assert.ok(typeof meta.description === 'string' && meta.description.trim().length > 0, `${meta.id} 描述为空`);
    assert.ok(Array.isArray(meta.tags) && meta.tags.length > 0, `${meta.id} 标签为空`);
    for (const tag of meta.tags) assert.ok(typeof tag === 'string' && tag.trim().length > 0, `${meta.id} 存在空标签`);
    assert.equal(meta.pages, expected.pages, `${meta.id} 元信息页数字段不符`);
    assert.match(meta.accent, HEX_COLOR, `${meta.id} accent 非六位十六进制`);
    assert.match(meta.accent2, HEX_COLOR, `${meta.id} accent2 非六位十六进制`);
    assert.ok(typeof meta.coverKicker === 'string' && meta.coverKicker.trim().length > 0, `${meta.id} coverKicker 为空`);
    assert.ok(typeof meta.coverTitle === 'string' && meta.coverTitle.trim().length > 0, `${meta.id} coverTitle 为空`);
    assert.equal(typeof meta.create, 'function', `${meta.id} create 不是函数`);
  }
});

test('getTemplateById 按 ID 返回元信息，未知 ID 返回 undefined', () => {
  for (const meta of PROJECT_TEMPLATES) {
    assert.equal(getTemplateById(meta.id), meta, `getTemplateById(${meta.id}) 应返回对应元信息对象`);
  }
  const unknownIds = ['', 'unknown', 'photosynthesis-copy', 'PHOTOSYNTHESIS', 'annual_review', ' photosynthesis'];
  for (const id of unknownIds) {
    assert.equal(getTemplateById(id), undefined, `未知 ID ${JSON.stringify(id)} 应返回 undefined`);
  }
});

test('create() 项目元信息与模板一致且每次创建相互独立', () => {
  for (const meta of PROJECT_TEMPLATES) {
    const project = meta.create();
    const second = meta.create();
    assert.equal(project.schema, 'pixi-lowcode/v1', `${meta.id} schema 不匹配`);
    assert.ok(typeof project.id === 'string' && /^proj_[0-9a-z]+$/.test(project.id), `${meta.id} 项目 ID 格式异常: ${project.id}`);
    assert.equal(project.name, meta.title, `${meta.id} 项目名应与模板标题一致`);
    assert.ok(project.name.trim().length > 0, `${meta.id} 项目名为空`);
    assert.equal(project.templateId, meta.id, `${meta.id} templateId 不匹配`);
    assert.ok(typeof project.description === 'string' && project.description.trim().length > 0, `${meta.id} 项目描述为空`);
    assert.ok(!Number.isNaN(Date.parse(project.createdAt)), `${meta.id} createdAt 不是有效时间`);
    assert.ok(!Number.isNaN(Date.parse(project.updatedAt)), `${meta.id} updatedAt 不是有效时间`);
    assert.ok(Array.isArray(project.assets), `${meta.id} assets 不是数组`);
    assert.ok(Array.isArray(project.variables), `${meta.id} variables 不是数组`);
    assert.notEqual(project, second, `${meta.id} 两次创建返回了同一项目引用`);
    assert.notEqual(project.id, second.id, `${meta.id} 两次创建项目 ID 重复`);
    assert.notEqual(project.pages, second.pages, `${meta.id} 两次创建共享了 pages 数组`);
    assert.notEqual(project.pages[0], second.pages[0], `${meta.id} 两次创建共享了页面对象`);
  }
});

test('页面数量、页名非空唯一且每页包含节点', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const expected = expectationOf(meta.id);
    assert.equal(project.pages.length, meta.pages, `${meta.id} 实际页数与元信息不符`);
    assert.equal(project.pages.length, expected.pages, `${meta.id} 实际页数与约定不符`);
    const names = new Set<string>();
    const ids = new Set<string>();
    for (const page of project.pages) {
      assert.ok(typeof page.id === 'string' && page.id.trim().length > 0, `${meta.id} 存在空页面 ID`);
      assert.ok(!ids.has(page.id), `${meta.id} 页面 ID 重复: ${page.id}`);
      ids.add(page.id);
      assert.ok(typeof page.name === 'string' && page.name.trim().length > 0, `${meta.id}/${page.id} 页面名称为空`);
      assert.ok(!names.has(page.name), `${meta.id} 页面名称重复: ${page.name}`);
      names.add(page.name);
      assert.ok(page.nodes.length > 0, `${meta.id}/${page.id} 页面没有任何节点`);
    }
  }
});

test('画布尺寸固定为 1920×1080 且匹配内置预设', () => {
  for (const { meta, project } of createTemplateProjects()) {
    assert.equal(project.canvas.width, 1920, `${meta.id} 画布宽度不符`);
    assert.equal(project.canvas.height, 1080, `${meta.id} 画布高度不符`);
    const matched = CANVAS_PRESETS.some((preset) => preset.width === project.canvas.width && preset.height === project.canvas.height);
    assert.ok(matched, `${meta.id} 画布尺寸未匹配任何 CANVAS_PRESETS`);
  }
});

test('页面 ID 与所有节点 ID 全局唯一（含分组子节点）', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const ids: string[] = [];
    for (const page of project.pages) {
      ids.push(page.id);
      for (const node of flatten(page.nodes)) ids.push(node.id);
    }
    for (const id of ids) {
      assert.ok(typeof id === 'string' && id.trim().length > 0, `${meta.id} 存在空 ID`);
    }
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) duplicates.add(id);
      seen.add(id);
    }
    assert.equal(duplicates.size, 0, `${meta.id} 存在全局重复 ID: ${[...duplicates].join(', ')}`);
    assert.equal(seen.size, ids.length, `${meta.id} 唯一 ID 数量与页面+节点总数不一致`);
  }
});

test('所有节点类型合法、名称非空且几何数值有限', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let nodeCount = 0;
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        nodeCount += 1;
        const where = `${meta.id}/${page.id}/${node.id}`;
        assert.ok(NODE_TYPES.includes(node.type), `${where} 节点类型 ${String(node.type)} 非法`);
        assert.ok(typeof node.name === 'string' && node.name.trim().length > 0, `${where} 节点名称为空`);
        for (const key of GEOMETRY_KEYS) {
          const value = node[key];
          assert.equal(typeof value, 'number', `${where}.${key} 不是数字`);
          assert.ok(Number.isFinite(value), `${where}.${key}=${String(value)} 不是有限数`);
        }
        assert.ok(node.width > 0, `${where} width=${node.width} 应大于 0`);
        assert.ok(node.height > 0, `${where} height=${node.height} 应大于 0`);
        assert.ok(node.opacity >= 0 && node.opacity <= 1, `${where} opacity=${node.opacity} 超出 [0,1]`);
        assert.ok(node.scaleX > 0 && node.scaleY > 0, `${where} scale 应为正数`);
        assert.equal(typeof node.visible, 'boolean', `${where} visible 非布尔`);
        assert.equal(typeof node.locked, 'boolean', `${where} locked 非布尔`);
      }
    }
    assert.ok(nodeCount > 0, `${meta.id} 没有任何节点`);
  }
});

test('文本节点文字非空且样式对齐字段合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let textCount = 0;
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        const where = `${meta.id}/${page.id}/${node.id}`;
        if (node.type === 'text') {
          textCount += 1;
          assert.ok(typeof node.text === 'string' && node.text.trim().length > 0, `${where} 文本节点内容为空`);
          assert.ok(typeof node.style.fontSize === 'number' && Number.isFinite(node.style.fontSize) && node.style.fontSize > 0, `${where} fontSize 非法`);
          assert.ok(TEXT_ALIGNS.includes(node.style.align), `${where} align=${node.style.align} 非法`);
          assert.ok(VERTICAL_ALIGNS.includes(node.style.valign), `${where} valign=${node.style.valign} 非法`);
        }
        if (node.type === 'button') {
          assert.ok(typeof node.label === 'string' && node.label.trim().length > 0, `${where} 按钮 label 为空`);
        }
      }
    }
    assert.ok(textCount > 0, `${meta.id} 缺少文本节点`);
  }
});

test('每个模板至少覆盖 6 种节点类型并包含预期类型', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const types = new Set<NodeType>();
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) types.add(node.type);
    }
    const expected = expectationOf(meta.id);
    assert.ok(types.size >= 6, `${meta.id} 仅覆盖 ${types.size} 种节点类型，少于 6 种`);
    for (const type of expected.expectedTypes) {
      assert.ok(types.has(type), `${meta.id} 缺少预期节点类型 ${type}`);
    }
  }
});

test('动画片段 ID 节点内唯一、名称非空且时长与参数合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let totalClips = 0;
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        const clipIds = new Set<string>();
        for (const clip of node.animations) {
          totalClips += 1;
          const where = `${meta.id}/${page.id}/${node.id}/${clip.id}`;
          assert.ok(typeof clip.id === 'string' && clip.id.trim().length > 0, `${where} 片段 ID 为空`);
          assert.ok(!clipIds.has(clip.id), `${where} 同一节点内动画片段 ID 重复`);
          clipIds.add(clip.id);
          assert.ok(typeof clip.name === 'string' && clip.name.trim().length > 0, `${where} 动画名称为空`);
          assert.ok(typeof clip.duration === 'number' && Number.isFinite(clip.duration) && clip.duration > 0, `${where} duration=${String(clip.duration)} 应大于 0`);
          assert.ok(typeof clip.delay === 'number' && Number.isFinite(clip.delay) && clip.delay >= 0, `${where} delay=${String(clip.delay)} 应非负`);
          assert.ok(EASING_NAMES.has(clip.easing), `${where} easing=${clip.easing} 不在 EASING_OPTIONS`);
          assert.ok(CLIP_TRIGGERS.includes(clip.trigger), `${where} trigger=${clip.trigger} 非法`);
          assert.ok(START_MODES.includes(clip.startMode), `${where} startMode=${clip.startMode} 非法`);
          assert.ok(Number.isInteger(clip.repeat) && clip.repeat >= -1, `${where} repeat=${clip.repeat} 非法`);
          assert.equal(typeof clip.yoyo, 'boolean', `${where} yoyo 非布尔`);
          assert.equal(typeof clip.enabled, 'boolean', `${where} enabled 非布尔`);
        }
      }
    }
    assert.ok(totalClips > 0, `${meta.id} 没有任何动画片段`);
  }
});

test('预设动画片段带有效 presetId、关键帧非空且时间与属性键合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let clipCount = 0;
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        for (const clip of node.animations) {
          clipCount += 1;
          const where = `${meta.id}/${page.id}/${node.id}/${clip.id}`;
          // 模板允许使用 createBlankClip() 创建的自定义片段（无 presetId）；带 presetId 时必须存在于预设库
          if (clip.presetId !== undefined) {
            assert.ok(typeof clip.presetId === 'string' && clip.presetId.length > 0, `${where} presetId 为空字符串`);
            assert.ok(PRESET_IDS.has(clip.presetId), `${where} presetId=${clip.presetId} 不存在于预设库`);
            assert.ok(getPreset(clip.presetId), `${where} getPreset(${clip.presetId}) 返回空`);
          }
          assert.ok(Array.isArray(clip.keyframes) && clip.keyframes.length >= 2, `${where} 关键帧数量不足`);
          let prevTime = -Infinity;
          for (const frame of clip.keyframes) {
            assert.ok(typeof frame.time === 'number' && Number.isFinite(frame.time), `${where} 关键帧 time 非有限数`);
            assert.ok(frame.time >= 0 && frame.time <= 1, `${where} 关键帧 time=${frame.time} 超出 [0,1]`);
            assert.ok(frame.time >= prevTime, `${where} 关键帧时间未升序: ${frame.time} < ${prevTime}`);
            prevTime = frame.time;
            assert.ok(frame.props !== null && typeof frame.props === 'object' && !Array.isArray(frame.props), `${where} 关键帧 props 非法`);
            for (const key of Object.keys(frame.props)) {
              assert.ok(ALLOWED_PROP_KEYS.has(key), `${where} 关键帧属性 ${key} 非法`);
            }
            for (const key of ANIMATION_PROP_KEYS) {
              const value = frame.props[key];
              if (value === undefined) continue;
              assert.ok(typeof value === 'number' && Number.isFinite(value), `${where} 属性 ${key}=${String(value)} 非有限数`);
              if (UNIT_PROP_KEYS.has(key)) {
                assert.ok(value >= 0 && value <= 1, `${where} 属性 ${key}=${value} 超出 [0,1]`);
              }
              if (NON_NEGATIVE_PROP_KEYS.has(key)) {
                assert.ok(value >= 0, `${where} 属性 ${key}=${value} 应为非负数`);
              }
            }
          }
        }
      }
    }
    assert.ok(clipCount > 0, `${meta.id} 没有任何预设动画片段`);
  }
});

test('交互事件符合节点/页面白名单且动作列表非空', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let interactionCount = 0;
    for (const page of project.pages) {
      for (const interaction of page.interactions) {
        interactionCount += 1;
        const where = `${meta.id}/${page.id}/page-${interaction.id}`;
        assert.ok(typeof interaction.id === 'string' && interaction.id.trim().length > 0, `${where} 交互 ID 为空`);
        assert.ok(PAGE_EVENTS.includes(interaction.event), `${where} 页面交互事件 ${interaction.event} 非法`);
        assert.ok(Array.isArray(interaction.actions) && interaction.actions.length > 0, `${where} 动作列表为空`);
        assert.equal(typeof interaction.enabled, 'boolean', `${where} enabled 非布尔`);
      }
      for (const node of flatten(page.nodes)) {
        for (const interaction of node.interactions) {
          interactionCount += 1;
          const where = `${meta.id}/${page.id}/${node.id}/${interaction.id}`;
          assert.ok(typeof interaction.id === 'string' && interaction.id.trim().length > 0, `${where} 交互 ID 为空`);
          assert.ok(NODE_EVENTS.includes(interaction.event), `${where} 节点交互事件 ${interaction.event} 非法`);
          assert.ok(Array.isArray(interaction.actions) && interaction.actions.length > 0, `${where} 动作列表为空`);
          assert.equal(typeof interaction.enabled, 'boolean', `${where} enabled 非布尔`);
        }
      }
    }
    assert.ok(interactionCount > 0, `${meta.id} 没有任何交互`);
  }
});

test('交互动作类型合法且页面、节点、片段、资源、变量引用均可解析', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const pageIds = new Set(project.pages.map((page) => page.id));
    const variableNames = new Set(project.variables.map((variable) => variable.name));
    const assetsById = new Map(project.assets.map((asset) => [asset.id, asset]));
    let actionCount = 0;

    for (const page of project.pages) {
      const pageNodes = flatten(page.nodes);
      const nodeById = new Map(pageNodes.map((node) => [node.id, node]));
      const interactions: { target: string; interaction: Interaction }[] = [
        ...page.interactions.map((interaction) => ({ target: page.id, interaction })),
        ...pageNodes.flatMap((node) => node.interactions.map((interaction) => ({ target: node.id, interaction }))),
      ];

      for (const { target, interaction } of interactions) {
        for (const action of flattenActions(interaction.actions)) {
          actionCount += 1;
          const where = `${meta.id}/${target}/${interaction.id}/${action.id}`;
          assert.ok(typeof action.id === 'string' && action.id.trim().length > 0, `${where} 动作 ID 为空`);
          assert.ok(ACTION_TYPES.includes(action.type), `${where} 动作类型 ${String(action.type)} 非法`);

          if (action.type === 'gotoPage') {
            assert.ok(GOTO_MODES.includes(action.mode), `${where} gotoPage mode=${action.mode} 非法`);
            if (action.mode === 'page') {
              assert.ok(typeof action.pageId === 'string' && action.pageId.trim().length > 0, `${where} page 模式缺少 pageId`);
            }
            const pageId = action.pageId ?? '';
            if (pageId) assert.ok(pageIds.has(pageId), `${where} gotoPage 引用的页面 ${pageId} 不存在`);
          } else if (action.type === 'show' || action.type === 'hide' || action.type === 'toggle') {
            assert.ok(SHOW_EFFECTS.includes(action.effect), `${where} show/hide 效果 ${action.effect} 非法`);
            assert.ok(nodeById.has(action.nodeId), `${where} 引用的节点 ${action.nodeId} 不在页面 ${page.id} 中`);
          } else if (action.type === 'playAnimation' || action.type === 'stopAnimation') {
            const targetNode = nodeById.get(action.nodeId);
            if (!targetNode) assert.fail(`${where} 动画动作引用的节点 ${action.nodeId} 不在页面 ${page.id} 中`);
            if (action.clipId) {
              assert.ok(targetNode.animations.some((clip) => clip.id === action.clipId), `${where} 引用的动画片段 ${action.clipId} 不存在于节点 ${action.nodeId}`);
            }
            if (action.type === 'stopAnimation') {
              assert.equal(typeof action.reset, 'boolean', `${where} stopAnimation reset 非布尔`);
            }
          } else if (action.type === 'setVariable') {
            assert.ok(VARIABLE_OPS.includes(action.op), `${where} setVariable op=${action.op} 非法`);
            assert.ok(variableNames.has(action.name), `${where} setVariable 引用的变量 ${action.name} 未定义`);
            assert.equal(typeof action.value, 'string', `${where} setVariable value 非字符串`);
          } else if (action.type === 'playAudio') {
            const asset = assetsById.get(action.assetId);
            if (!asset) assert.fail(`${where} playAudio 引用的资源 ${action.assetId} 不存在`);
            assert.equal(asset.kind, 'audio', `${where} playAudio 引用的资源 ${action.assetId} 不是音频`);
            assert.equal(typeof action.loop, 'boolean', `${where} playAudio loop 非布尔`);
          } else if (action.type === 'openUrl') {
            assert.ok(typeof action.url === 'string' && action.url.trim().length > 0, `${where} openUrl URL 为空`);
            assert.ok(!/^javascript:/i.test(action.url.trim()), `${where} openUrl URL 使用了禁用协议`);
            assert.equal(typeof action.newWindow, 'boolean', `${where} openUrl newWindow 非布尔`);
          } else if (action.type === 'fullscreen') {
            assert.equal(typeof action.exit, 'boolean', `${where} fullscreen exit 非布尔`);
          } else if (action.type === 'wait') {
            assert.ok(typeof action.duration === 'number' && Number.isFinite(action.duration) && action.duration >= 0, `${where} wait duration=${String(action.duration)} 非法`);
          } else if (action.type === 'branch') {
            assert.ok(Array.isArray(action.then), `${where} branch then 不是数组`);
            assert.ok(Array.isArray(action.else), `${where} branch else 不是数组`);
            const condition = action.condition;
            assert.ok(condition && typeof condition === 'object', `${where} branch 缺少条件`);
            assert.ok(variableNames.has(condition.variable), `${where} branch 条件引用的变量 ${condition.variable} 未在项目中定义`);
            assert.ok(CONDITION_OPERATORS.includes(condition.operator), `${where} branch 条件运算符 ${condition.operator} 非法`);
            assert.equal(typeof condition.value, 'string', `${where} branch 条件比较值非字符串`);
          }
        }
      }
    }
    assert.ok(actionCount > 0, `${meta.id} 没有任何交互动作`);
  }
});

test('交互条件引用的变量已定义且运算符合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const variableNames = new Set(project.variables.map((variable) => variable.name));
    let conditionCount = 0;
    for (const { page, interaction } of collectInteractions(project)) {
      if (!interaction.condition) continue;
      conditionCount += 1;
      const where = `${meta.id}/${page.id}/${interaction.id}`;
      const condition = interaction.condition;
      assert.ok(typeof condition.variable === 'string' && condition.variable.trim().length > 0, `${where} 条件变量名为空`);
      assert.ok(variableNames.has(condition.variable), `${where} 条件引用的变量 ${condition.variable} 未在项目中定义`);
      assert.ok(CONDITION_OPERATORS.includes(condition.operator), `${where} 条件运算符 ${condition.operator} 非法`);
      assert.equal(typeof condition.value, 'string', `${where} 条件比较值非字符串`);
    }
    if (meta.id === 'flowpilot') {
      assert.ok(conditionCount > 0, 'flowpilot 应包含至少一个条件交互');
    }
  }
});

test('项目变量定义合法，photosynthesis 含 quiz_score 且选择题变量已定义', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const ids = new Set<string>();
    const names = new Set<string>();
    for (const variable of project.variables) {
      assert.ok(typeof variable.id === 'string' && variable.id.trim().length > 0, `${meta.id} 变量 ID 为空`);
      assert.ok(!ids.has(variable.id), `${meta.id} 变量 ID 重复: ${variable.id}`);
      ids.add(variable.id);
      assert.ok(typeof variable.name === 'string' && variable.name.trim().length > 0, `${meta.id} 变量名为空`);
      assert.ok(!names.has(variable.name), `${meta.id} 变量名重复: ${variable.name}`);
      names.add(variable.name);
      assert.equal(typeof variable.initial, 'string', `${meta.id} 变量 ${variable.name} 初始值非字符串`);
    }
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        if (node.type === 'quizChoice' && node.variableName) {
          assert.ok(names.has(node.variableName), `${meta.id}/${page.id}/${node.id} 选择题变量 ${node.variableName} 未定义`);
        }
      }
    }
    if (meta.id === 'photosynthesis') {
      assert.ok(project.variables.length >= 1, 'photosynthesis 应至少定义一个变量');
      const score = project.variables.find((variable) => variable.name === 'quiz_score');
      assert.ok(score, 'photosynthesis 缺少 quiz_score 变量');
      assert.equal(score.initial, '0', 'quiz_score 初始值应为 0');
    }
    if (meta.id === 'flowpilot') {
      const trial = project.variables.find((variable) => variable.name === 'fp_trial_clicked');
      assert.ok(trial, 'flowpilot 缺少 fp_trial_clicked 变量');
      assert.equal(trial.initial, 'no', 'fp_trial_clicked 初始值应为 no');
    }
  }
});

test('图标节点、按钮图标与标签页项图标均为内置图标名', () => {
  for (const { meta, project } of createTemplateProjects()) {
    let iconNodeCount = 0;
    for (const page of project.pages) {
      for (const node of flatten(page.nodes)) {
        const where = `${meta.id}/${page.id}/${node.id}`;
        if (node.type === 'icon') {
          iconNodeCount += 1;
          assert.ok(hasIcon(node.icon), `${where} 图标节点使用了未知图标 ${JSON.stringify(node.icon)}`);
        } else if (node.type === 'button') {
          if (node.icon !== '') {
            assert.ok(hasIcon(node.icon), `${where} 按钮使用了未知图标 ${JSON.stringify(node.icon)}`);
          }
        } else if (node.type === 'tabs') {
          for (const item of node.items) {
            assert.ok(hasIcon(item.icon), `${where} 标签项 ${item.id} 使用了未知图标 ${JSON.stringify(item.icon)}`);
          }
        }
      }
    }
    assert.ok(iconNodeCount > 0, `${meta.id} 缺少图标节点`);
  }
});

test('图片与音频资源引用均存在且资源定义合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    assert.ok(Array.isArray(project.assets), `${meta.id} assets 不是数组`);
    const seenAssetIds = new Set<string>();
    const assetsById = new Map(project.assets.map((asset) => [asset.id, asset]));
    for (const asset of project.assets) {
      assert.ok(typeof asset.id === 'string' && asset.id.trim().length > 0, `${meta.id} 存在空资源 ID`);
      assert.ok(!seenAssetIds.has(asset.id), `${meta.id} 资源 ID 重复: ${asset.id}`);
      seenAssetIds.add(asset.id);
      assert.ok(asset.kind === 'image' || asset.kind === 'audio', `${meta.id} 资源 ${asset.id} 类型 ${String(asset.kind)} 非法`);
      assert.ok(typeof asset.name === 'string' && asset.name.trim().length > 0, `${meta.id} 资源 ${asset.id} 名称为空`);
    }
    for (const page of project.pages) {
      if (page.background.imageAssetId) {
        const asset = assetsById.get(page.background.imageAssetId);
        if (!asset) assert.fail(`${meta.id}/${page.id} 背景图片资源 ${page.background.imageAssetId} 不存在`);
        assert.equal(asset.kind, 'image', `${meta.id}/${page.id} 背景资源 ${asset.id} 不是图片`);
      }
      if (page.narration) {
        const asset = assetsById.get(page.narration.assetId);
        if (!asset) assert.fail(`${meta.id}/${page.id} 旁白音频资源 ${page.narration.assetId} 不存在`);
        assert.equal(asset.kind, 'audio', `${meta.id}/${page.id} 旁白资源 ${asset.id} 不是音频`);
      }
      for (const node of flatten(page.nodes)) {
        if (node.type === 'image' && node.assetId) {
          const asset = assetsById.get(node.assetId);
          if (!asset) assert.fail(`${meta.id}/${page.id}/${node.id} 图片资源 ${node.assetId} 不存在`);
          assert.equal(asset.kind, 'image', `${meta.id}/${page.id}/${node.id} 资源 ${asset.id} 不是图片`);
        }
      }
    }
    for (const { page, interaction } of collectInteractions(project)) {
      for (const action of interaction.actions) {
        if (action.type === 'playAudio') {
          const asset = assetsById.get(action.assetId);
          if (!asset) assert.fail(`${meta.id}/${page.id}/${interaction.id} 播放的音频资源 ${action.assetId} 不存在`);
          assert.equal(asset.kind, 'audio', `${meta.id}/${page.id}/${interaction.id} 资源 ${asset.id} 不是音频`);
        }
      }
    }
  }
});

test('normalizeProject 对模板项目规范化结果幂等且 JSON 往返安全', () => {
  for (const { meta, project } of createTemplateProjects()) {
    const normalized = normalizeProject(project);
    assert.deepEqual(normalizeProject(normalized), normalized, `${meta.id} normalizeProject 二次规范化不稳定`);
    const roundTrip = JSON.parse(JSON.stringify(normalized)) as Project;
    assert.deepEqual(roundTrip, normalized, `${meta.id} 规范化结果 JSON 往返后不相等`);
    assert.deepEqual(normalizeProject(roundTrip), normalized, `${meta.id} 规范化结果 JSON 往返再规范化不稳定`);
    const rawRoundTrip: unknown = JSON.parse(JSON.stringify(project));
    assert.deepEqual(normalizeProject(rawRoundTrip), normalized, `${meta.id} 原始项目 JSON 往返后规范化结果不一致`);

    assert.equal(normalized.name, project.name, `${meta.id} 规范化后项目名变化`);
    assert.equal(normalized.description, project.description, `${meta.id} 规范化后描述变化`);
    assert.equal(normalized.templateId, project.templateId, `${meta.id} 规范化后 templateId 变化`);
    assert.equal(normalized.pages.length, project.pages.length, `${meta.id} 规范化后页面数量变化`);
    assert.equal(normalized.variables.length, project.variables.length, `${meta.id} 规范化后变量数量变化`);
    assert.deepEqual(normalized.canvas, project.canvas, `${meta.id} 规范化后画布变化`);
    const normalizedNodeCount = normalized.pages.reduce((sum, page) => sum + flatten(page.nodes).length, 0);
    const createdNodeCount = project.pages.reduce((sum, page) => sum + flatten(page.nodes).length, 0);
    assert.equal(normalizedNodeCount, createdNodeCount, `${meta.id} 规范化后节点数量变化`);
  }
});

test('页面背景与转场配置合法', () => {
  for (const { meta, project } of createTemplateProjects()) {
    for (const page of project.pages) {
      const where = `${meta.id}/${page.id}`;
      const bg = page.background;
      assert.ok(PAGE_BG_TYPES.includes(bg.type), `${where} 背景类型 ${bg.type} 非法`);
      assert.match(bg.color, HEX_COLOR, `${where} 背景 color 非六位十六进制`);
      assert.match(bg.color2, HEX_COLOR, `${where} 背景 color2 非六位十六进制`);
      assert.match(bg.overlayColor, HEX_COLOR, `${where} 背景 overlayColor 非六位十六进制`);
      assert.ok(Number.isFinite(bg.angle) && bg.angle >= 0 && bg.angle <= 360, `${where} 背景 angle=${bg.angle} 非法`);
      assert.ok(Number.isFinite(bg.overlayOpacity) && bg.overlayOpacity >= 0 && bg.overlayOpacity <= 1, `${where} overlayOpacity=${bg.overlayOpacity} 非法`);
      assert.ok(bg.imageFit === 'cover' || bg.imageFit === 'contain', `${where} imageFit=${bg.imageFit} 非法`);

      const transition = page.transition;
      assert.ok(PAGE_TRANSITION_TYPES.includes(transition.type), `${where} 转场类型 ${transition.type} 非法`);
      assert.ok(Number.isFinite(transition.duration) && transition.duration >= 0, `${where} 转场时长 ${transition.duration} 非法`);
      assert.ok(EASING_NAMES.has(transition.easing), `${where} 转场缓动 ${transition.easing} 非法`);
    }
  }
});

test('勾股定理示例模板覆盖全部节点类型、动画分组与交互动作', () => {
  const meta = getTemplateById('pythagoras');
  assert.ok(meta, '模板库缺少 pythagoras');
  const project = meta.create();

  // 项目元信息与变量
  assert.equal(project.name, meta.title);
  assert.equal(project.templateId, 'pythagoras');
  assert.ok(project.description.trim().length > 0);
  // 原有 3 个变量保留初始值（扩页后追加了各玩法页的计数与状态变量）
  const initialVars = new Map(project.variables.map((v) => [v.name, v.initial]));
  for (const [name, initial] of [['demo_likes', '0'], ['explore_done', 'no'], ['quiz_score', '0']] as const) {
    assert.equal(initialVars.get(name), initial, `变量 ${name} 初始值应保留为 ${initial}`);
  }

  // 内嵌素材：原有 3 张 SVG + 1 段 WAV 保留，全部为 data URL
  const originalAssets = [
    ['asset-grid', 'image', '方格纸背景.svg', 'image/svg+xml'],
    ['asset-cover-art', 'image', '勾股定理示意图.svg', 'image/svg+xml'],
    ['asset-zhaoshuang', 'image', '赵爽弦图.svg', 'image/svg+xml'],
    ['asset-chime', 'audio', '课堂提示音.wav', 'audio/wav'],
  ] as const;
  const assetMap = new Map(project.assets.map((a) => [a.id, [a.id, a.kind, a.name, a.mime]]));
  for (const item of originalAssets) assert.deepEqual(assetMap.get(item[0]), item, `素材 ${item[0]} 应保留`);
  for (const asset of project.assets) {
    assert.ok(typeof asset.dataUrl === 'string' && asset.dataUrl.startsWith(`data:${asset.mime};base64,`), `${asset.id} 应为内嵌 data URL`);
  }
  assert.ok(project.assets.find((a) => a.id === 'asset-chime')!.dataUrl.length > 5000, '提示音应为内嵌 WAV');

  // 30 页：原有前 9 页 ID 与名称顺序不变，末页仍为分层闯关（新增 20 页插入在末页之前）
  assert.equal(project.pages.length, 30);
  assert.deepEqual(
    project.pages.slice(0, 9).map((pg) => [pg.id, pg.name]),
    [
      ['pyth-cover', '封面'],
      ['pyth-goals', '学习目标'],
      ['pyth-explore', '探究一：面积秘密'],
      ['pyth-proof', '探究二：证明思路'],
      ['pyth-apply', '应用与勾股数'],
      ['pyth-quiz', '随堂测验'],
      ['pyth-lab', '交互演示台'],
      ['pyth-summary', '课堂小结'],
      ['pyth-history', '数学史：赵爽弦图与勾股数'],
    ],
  );
  assert.deepEqual(
    [project.pages[29].id, project.pages[29].name],
    ['pyth-challenge', '分层闯关：勾股定理练习'],
  );

  // 页面：教师备注、无旁白、无自动翻页、转场至少 5 种且采用语义时长（TRANSITION_SPECS 默认值）
  const transitionTypes = new Set<TransitionType>();
  for (const pg of project.pages) {
    assert.ok(typeof pg.notes === 'string' && pg.notes.trim().length > 40, `${pg.id} 缺少教师备注`);
    assert.equal(pg.narration, null, `${pg.id} 不应配置旁白`);
    assert.equal(pg.autoAdvanceSec, 0, `${pg.id} 不应开启自动翻页`);
    transitionTypes.add(pg.transition.type);
    assert.equal(pg.transition.duration, TRANSITION_SPECS[pg.transition.type].defaultDurationMs, `${pg.id} 转场时长 ${pg.transition.duration} 应采用语义时长`);
    assert.ok(EASING_NAMES.has(pg.transition.easing), `${pg.id} 转场缓动 ${pg.transition.easing} 非法`);
  }
  assert.ok(transitionTypes.size >= 5, `转场类型仅 ${transitionTypes.size} 种，应至少 5 种`);

  // 封面与小结使用方格纸背景图片；其余内容页为浅色或展示页
  for (const id of ['pyth-cover', 'pyth-summary']) {
    const pg = project.pages.find((item) => item.id === id)!;
    assert.equal(pg.background.type, 'image', `${id} 应使用图片背景`);
    assert.equal(pg.background.imageAssetId, 'asset-grid');
    assert.equal(pg.background.imageFit, 'cover');
    assert.equal(pg.background.color, '#18243D');
    assert.equal(pg.background.overlayColor, '#101B33');
    assert.ok(pg.background.overlayOpacity > 0 && pg.background.overlayOpacity <= 0.4);
  }
  // 图片节点：封面示意图 + 赵爽弦图
  const coverArt = flatten(project.pages[0].nodes).find((n) => n.type === 'image' && n.assetId === 'asset-cover-art');
  assert.ok(coverArt, '封面缺少 asset-cover-art 图片节点');
  const zhaoArt = flatten(project.pages[3].nodes).find((n) => n.type === 'image' && n.assetId === 'asset-zhaoshuang');
  assert.ok(zhaoArt, '证明页缺少 asset-zhaoshuang 图片节点');

  // 除代码块外覆盖 22 类节点与全局 pyth- 前缀（代码块由新模板覆盖）
  const allNodes = project.pages.flatMap((pg) => flatten(pg.nodes));
  const types = new Set<NodeType>();
  for (const node of allNodes) {
    types.add(node.type);
    assert.ok(node.id.startsWith('pyth-'), `节点 ${node.id} 未使用 pyth- 前缀`);
  }
  for (const type of NODE_TYPES) {
    if (type === 'codeBlock') continue;
    assert.ok(types.has(type), `模板未覆盖节点类型 ${type}`);
  }
  assert.equal(types.size, NODE_TYPES.length - 1);

  // 关键内容页节点配置
  const exploreNodes = flatten(project.pages[2].nodes);
  const hotspots = exploreNodes.filter((n) => n.type === 'hotspot');
  assert.ok(hotspots.length >= 3, '探究一应有至少 3 个热点');
  const exploreCharts = exploreNodes.filter((n) => n.type === 'chart');
  assert.equal(exploreCharts.length, 2, '探究一应同时包含柱状图与环形图');
  const exploreChart = exploreCharts.find((n) => n.type === 'chart' && n.chartType === 'bar');
  assert.ok(exploreChart && exploreChart.type === 'chart' && exploreChart.chartType === 'bar');
  assert.deepEqual(exploreChart.categories, ['a² (3×3)', 'b² (4×4)', 'c² (5×5)']);
  assert.deepEqual(exploreChart.series[0].values, [9, 16, 25]);
  const donutChart = exploreCharts.find((n) => n.type === 'chart' && n.chartType === 'donut');
  assert.ok(donutChart && donutChart.type === 'chart' && donutChart.chartType === 'donut', '探究一应包含环形图');
  assert.deepEqual(donutChart.categories, ['a²', 'b²', 'c²']);
  assert.deepEqual(donutChart.series[0].values, [9, 16, 25]);
  assert.ok(project.pages[2].interactions.some((item) => item.event === 'pageLeave' && item.actions.some((action) => action.type === 'setVariable' && action.name === 'explore_done' && action.value === 'yes')), '探究一 pageLeave 应写入 explore_done');
  const exploreProgress = exploreNodes.find((n) => n.type === 'progress');
  assert.ok(exploreProgress && exploreProgress.type === 'progress' && exploreProgress.value === 100);
  assert.ok(exploreProgress.animations.some((clip) => clip.presetId === undefined && clip.trigger === 'manual'), '进度条应含手动自定义片段');
  assert.ok(exploreNodes.some((n) => n.id === 'pyth-ex-conclusion' && !n.visible), '结论卡片应初始隐藏');

  const proofNodes = flatten(project.pages[3].nodes);
  const proofTabs = proofNodes.find((n) => n.type === 'tabs');
  assert.ok(proofTabs && proofTabs.type === 'tabs' && proofTabs.items.length === 3, '证明页应有 3 个标签项');
  assert.ok(proofNodes.some((n) => n.id === 'pyth-pr-steps' && !n.visible), '证明关键三步卡片应初始隐藏');
  assert.ok(proofNodes.some((n) => n.type === 'text' && n.counter !== null), '证明页应有数字滚动节点');
  assert.ok(proofNodes.some((n) => n.id === 'pyth-pr-continue' && !n.visible), '证明页接续提示应初始隐藏');
  assert.ok(project.pages[3].interactions.some((item) => item.event === 'pageEnter' && item.condition?.variable === 'explore_done' && item.condition.operator === 'eq' && item.condition.value === 'yes' && item.actions.some((action) => action.type === 'show' && action.nodeId === 'pyth-pr-continue')), '证明页 pageEnter 应按 explore_done 条件显示接续提示');

  const applyNodes = flatten(project.pages[4].nodes);
  const scoreTable = applyNodes.find((n) => n.type === 'table');
  assert.ok(scoreTable && scoreTable.type === 'table');
  assert.deepEqual(scoreTable.columns, ['勾 a', '股 b', '弦 c', '验证']);
  assert.equal(scoreTable.rows.length, 5);
  const lineChart = applyNodes.find((n) => n.type === 'chart');
  assert.ok(lineChart && lineChart.type === 'chart' && lineChart.chartType === 'line');
  assert.deepEqual(lineChart.series[0].values, [3.2, 3.6, 4.2, 5, 5.8, 6.7, 7.6, 8.5]);
  assert.equal(applyNodes.filter((n) => n.type === 'flipCard').length, 2, '应用题应有两张翻转卡片');

  // 随堂测验：单选题、即时判题、变量 quiz_score、选项 C 正确
  const quizNodes = flatten(project.pages[5].nodes);
  const quizNode = quizNodes.find((n) => n.type === 'quizChoice');
  assert.ok(quizNode && quizNode.type === 'quizChoice');
  assert.equal(quizNode.checkMode, 'instant');
  assert.equal(quizNode.multi, false);
  assert.equal(quizNode.variableName, 'quiz_score');
  assert.equal(quizNode.options.length, 4);
  const correctOptions = quizNode.options.filter((opt) => opt.correct);
  assert.deepEqual(correctOptions.map((opt) => opt.text), ['10']);
  const timerNode = quizNodes.find((n) => n.type === 'timer');
  assert.ok(timerNode && timerNode.type === 'timer');
  assert.equal(timerNode.mode, 'countdown');
  assert.equal(timerNode.duration, 60);
  assert.equal(timerNode.autoStart, false);
  assert.equal(timerNode.showControls, true);
  assert.equal(timerNode.finishedText, '时间到！请先独立作答');

  const summaryNodes = flatten(project.pages[7].nodes);
  const confetti = summaryNodes.find((n) => n.type === 'effect');
  assert.ok(confetti && confetti.type === 'effect');
  assert.equal(confetti.autoPlay, true);
  assert.equal(confetti.loop, false);
  assert.equal(project.pages[7].nodes[0].id, confetti.id, '彩带特效应位于节点列表首位（内容下层）');

  // 交互动画：6 组预设全部覆盖，4 种触发方式，3 种起始方式，自定义 3 关键帧片段，循环与往复
  const groups = new Set<string>();
  const clipTriggers = new Set<AnimationTrigger>();
  const clipStartModes = new Set<AnimationStartMode>();
  let clickClips = 0;
  let hoverClips = 0;
  let infiniteClips = 0;
  let yoyoClips = 0;
  let customClips = 0;
  let customThreeKeyClips = 0;
  for (const pg of project.pages) {
    const enterClips: { nodeId: string; startMode: AnimationStartMode }[] = [];
    for (const node of flatten(pg.nodes)) {
      for (const clip of node.animations) {
        clipTriggers.add(clip.trigger);
        clipStartModes.add(clip.startMode);
        if (clip.trigger === 'click') clickClips += 1;
        if (clip.trigger === 'hover') hoverClips += 1;
        if (clip.repeat === -1) infiniteClips += 1;
        if (clip.yoyo) yoyoClips += 1;
        if (clip.presetId) {
          const preset = getPreset(clip.presetId);
          assert.ok(preset, `${pg.id}/${node.id} 片段 ${clip.id} 引用了未知预设 ${clip.presetId}`);
          groups.add(preset.group);
        } else {
          customClips += 1;
          if (clip.keyframes.length === 3) customThreeKeyClips += 1;
        }
        if (clip.trigger === 'enter') enterClips.push({ nodeId: node.id, startMode: clip.startMode });
      }
    }
    assert.ok(enterClips.length > 0, `${pg.id} 缺少入场动画`);
    assert.equal(enterClips[0].startMode, 'delay', `${pg.id} 首个入场动画应使用 delay 起始方式`);
  }
  for (const group of PRESET_GROUPS) assert.ok(groups.has(group), `动画预设分组 ${group} 未被覆盖`);
  for (const trigger of CLIP_TRIGGERS) assert.ok(clipTriggers.has(trigger), `动画触发方式 ${trigger} 未被覆盖`);
  assert.ok(clickClips >= 1, '缺少 click 触发的动画片段');
  assert.ok(hoverClips >= 1, '缺少 hover 触发的动画片段');
  for (const mode of START_MODES) assert.ok(clipStartModes.has(mode), `入场起始方式 ${mode} 未被覆盖`);
  assert.ok(infiniteClips >= 1, '缺少 repeat = -1 的循环片段');
  assert.ok(yoyoClips >= 1, '缺少 yoyo = true 的往复片段');
  assert.ok(customClips >= 1 && customThreeKeyClips >= 1, '缺少 createBlankClip() 创建的 3 关键帧自定义片段');

  // 交互：13 种动作、6 种节点事件、页面事件、条件与 gotoPage 模式
  const actions: Action[] = [];
  const nodeEvents = new Set<InteractionEvent>();
  const pageEvents = new Set<InteractionEvent>();
  const gotoModes = new Set<string>();
  const conditions: Condition[] = [];
  const showEffects = new Set<string>();
  let keyDownKey: string | null = null;
  for (const pg of project.pages) {
    for (const interaction of pg.interactions) {
      pageEvents.add(interaction.event);
      if (interaction.event === 'keyDown') keyDownKey = interaction.key ?? null;
      if (interaction.condition) conditions.push(interaction.condition);
      actions.push(...interaction.actions);
    }
    for (const node of flatten(pg.nodes)) {
      for (const interaction of node.interactions) {
        nodeEvents.add(interaction.event);
        if (interaction.condition) conditions.push(interaction.condition);
        actions.push(...interaction.actions);
      }
    }
  }
  const actionTypes = new Set(actions.map((action) => action.type));
  for (const type of ACTION_TYPES) assert.ok(actionTypes.has(type), `交互动作类型 ${type} 未被覆盖`);
  assert.equal(actionTypes.size, ACTION_TYPES.length);
  for (const event of NODE_EVENTS) assert.ok(nodeEvents.has(event), `节点交互事件 ${event} 未被覆盖`);
  for (const event of ['pageEnter', 'pageLeave', 'keyDown', 'backgroundClick'] as const) {
    assert.ok(pageEvents.has(event), `页面交互事件 ${event} 未被覆盖`);
  }
  assert.equal(keyDownKey, 'h', 'keyDown 页面交互应绑定 H 键');
  for (const action of actions) {
    if (action.type === 'gotoPage') gotoModes.add(action.mode);
    if (action.type === 'show' || action.type === 'hide' || action.type === 'toggle') showEffects.add(action.effect);
  }
  for (const mode of GOTO_MODES) assert.ok(gotoModes.has(mode), `gotoPage 未覆盖 ${mode} 模式`);
  assert.ok(showEffects.has('fade') && showEffects.has('rise') && showEffects.has('zoom') && showEffects.has('pop'), `显隐效果覆盖不足: ${[...showEffects].join(',')}`);
  assert.ok(conditions.some((c) => c.variable === 'quiz_score' && c.operator === 'gte' && c.value === '1'), '缺少 quiz_score >= 1 条件');
  assert.ok(conditions.some((c) => c.variable === 'demo_likes' && c.operator === 'gte' && c.value === '3'), '缺少 demo_likes >= 3 条件');
  assert.ok(conditions.some((c) => c.variable === 'demo_likes' && c.operator === 'lt' && c.value === '3'), '缺少 demo_likes < 3 条件');
  assert.ok(actions.some((a) => a.type === 'playAudio' && a.assetId === 'asset-chime' && a.loop === false), '缺少播放内嵌提示音动作');
  assert.ok(actions.some((a) => a.type === 'stopAudio'), '缺少停止提示音动作');
  assert.ok(actions.some((a) => a.type === 'openUrl' && a.url === 'https://pixijs.com' && a.newWindow === true), '缺少打开 PixiJS 官网动作');
  assert.ok(actions.some((a) => a.type === 'fullscreen' && a.exit === false), '缺少进入全屏动作');
  assert.ok(actions.some((a) => a.type === 'fullscreen' && a.exit === true), '缺少退出全屏动作');
  assert.ok(actions.some((a) => a.type === 'setVariable' && a.name === 'quiz_score' && a.op === 'set' && a.value === '1'), '缺少设置 quiz_score 动作');
  assert.ok(actions.some((a) => a.type === 'setVariable' && a.name === 'demo_likes' && a.op === 'add'), '缺少累加 demo_likes 动作');
  assert.ok(actions.some((a) => a.type === 'setVariable' && a.name === 'demo_likes' && a.op === 'set' && a.value === '0'), '缺少重置 demo_likes 动作');
  assert.ok(actions.some((a) => a.type === 'playAnimation' && a.clipId), '缺少带片段 ID 的 playAnimation 动作');
  assert.ok(actions.some((a) => a.type === 'stopAnimation' && a.reset === true), '缺少复位型 stopAnimation 动作');
  assert.ok(actions.some((a) => a.type === 'resetPage'), '缺少 resetPage 动作');
  assert.ok(actions.some((a) => a.type === 'restart'), '缺少 restart 动作');

  // 演示台：隐藏节点初始不可见、覆盖全部动作类型与 click 触发片段
  const labNodes = flatten(project.pages[6].nodes);
  for (const hiddenId of ['pyth-lab-tip-card', 'pyth-lab-dbl-note', 'pyth-lab-hover-note', 'pyth-lab-press-note', 'pyth-lab-reward', 'pyth-lab-like-hint']) {
    assert.ok(labNodes.some((n) => n.id === hiddenId && !n.visible), `演示台节点 ${hiddenId} 应初始隐藏`);
  }
  const labActions: Action[] = [];
  for (const interaction of project.pages[6].interactions) labActions.push(...interaction.actions);
  for (const node of labNodes) {
    for (const interaction of node.interactions) labActions.push(...interaction.actions);
  }
  const labActionTypes = new Set(labActions.map((action) => action.type));
  for (const type of LEGACY_ACTION_TYPES) assert.ok(labActionTypes.has(type), `演示台未覆盖动作类型 ${type}`);
  assert.ok(labNodes.some((n) => n.animations.some((clip) => clip.trigger === 'click' && clip.presetId === 'pulse')), '演示台应包含明示的 click 触发片段');

  // 演示台的作者提示：备注中需说明编辑器配置位置
  const labNotes = project.pages[6].notes;
  assert.ok(labNotes.includes('编辑器') && labNotes.includes('visible = false'), '交互演示台备注应包含编辑器配置提示');
  const exploreNotes = project.pages[2].notes;
  assert.ok(exploreNotes.includes('编辑提示'), '探究一备注应包含编辑提示');
  const proofNotes = project.pages[3].notes;
  assert.ok(proofNotes.includes('编辑提示'), '证明页备注应包含编辑提示');
});

test('内置模板覆盖全部 23 种节点类型及新增交互、转场、图表与动态文本能力', () => {
  const projects = createTemplateProjects();
  const types = new Set<NodeType>();
  const chartTypes = new Set<string>();
  const actionTypes = new Set<Action['type']>();
  const transitionTypes = new Set<TransitionType>();
  const dynamicTextTemplates = new Set<string>();

  for (const { meta, project } of projects) {
    for (const page of project.pages) {
      transitionTypes.add(page.transition.type);
      for (const interaction of page.interactions) {
        for (const action of flattenActions(interaction.actions)) actionTypes.add(action.type);
      }
      for (const node of flatten(page.nodes)) {
        types.add(node.type);
        if (node.type === 'chart') chartTypes.add(node.chartType);
        if (node.type === 'text' && typeof node.text === 'string' && node.text.includes('{{')) {
          dynamicTextTemplates.add(meta.id);
        }
        for (const interaction of node.interactions) {
          for (const action of flattenActions(interaction.actions)) actionTypes.add(action.type);
        }
      }
    }
  }

  // 全部 23 种节点类型均需在内置模板中出现（含分组内子节点）
  for (const type of NODE_TYPES) assert.ok(types.has(type), `内置模板未覆盖节点类型 ${type}`);
  assert.equal(types.size, NODE_TYPES.length, `内置模板节点类型数量应为 ${NODE_TYPES.length}`);
  for (const type of ['stepper', 'slider', 'codeBlock', 'fillBlank', 'sortable', 'matching', 'drawBoard', 'gameShell'] as const) {
    assert.ok(types.has(type), `内置模板未覆盖新增节点类型 ${type}`);
  }

  // 新增交互动作：等待与条件分支至少各出现一次
  assert.ok(actionTypes.has('wait'), '内置模板缺少 wait 动作');
  assert.ok(actionTypes.has('branch'), '内置模板缺少 branch 动作');

  // 新增页面转场：圆形擦除、百叶窗、立方体至少各出现一次
  for (const type of ['circle', 'blinds', 'cube'] as const) {
    assert.ok(transitionTypes.has(type), `内置模板缺少转场类型 ${type}`);
  }

  // 新增图表：雷达图与散点图至少各出现一次
  assert.ok(chartTypes.has('radar'), '内置模板缺少雷达图');
  assert.ok(chartTypes.has('scatter'), '内置模板缺少散点图');

  // 动态文本（TextNode.text 包含 {{）应出现在若干模板中
  assert.ok(dynamicTextTemplates.size >= 6, `使用动态文本的模板仅 ${dynamicTextTemplates.size} 套，应至少 6 套`);
});

test('模板元信息与内容一致：标签、描述、课时与数据、备注互相对应', () => {
  const projectById = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta.create()]));
  const metaById = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta]));

  // 标签与描述不得引用模板中不存在的组件或图表类型
  const silk = metaById.get('silk-road');
  assert.ok(silk && silk.description.includes('四维') && !silk.description.includes('六维'));
  const tea = metaById.get('tea-consumer-insight');
  assert.ok(tea && tea.description.includes('按钮切换') && !tea.description.includes('人群画像标签页'));
  const photo = metaById.get('photosynthesis');
  // 扩页后光合作用新增了卡尔文循环标签页，标签与模板节点保持一致
  const photoNodes = flatten(projectById.get('photosynthesis')!.pages.flatMap((p) => p.nodes));
  assert.ok(photo && photo.tags.includes('标签页') === photoNodes.some((n) => n.type === 'tabs'));
  const annual = metaById.get('annual-review');
  assert.ok(annual && !annual.tags.includes('折线图') && annual.tags.includes('面积图'));
  const pyth = metaById.get('pythagoras');
  assert.ok(pyth && pyth.description.includes('13 种基础交互动作'));

  // 茶饮市场规模：面积图同比增速应与增速柱状图一致
  const teaPages = projectById.get('tea-consumer-insight')!.pages;
  const teaNodes = teaPages.flatMap((p) => flatten(p.nodes));
  const area = teaNodes.find((n) => n.id === 'mk-area');
  const bar = teaNodes.find((n) => n.id === 'mk-bar');
  assert.ok(area && area.type === 'chart' && bar && bar.type === 'chart');
  const areaValues = area.series[0].values;
  const barValues = bar.series[0].values;
  assert.equal(areaValues.length, barValues.length);
  for (let i = 1; i < areaValues.length; i += 1) {
    const expected = Math.round((areaValues[i - 1] > 0 ? areaValues[i] / areaValues[i - 1] - 1 : 0) * 1000) / 10;
    assert.ok(Math.abs(expected - barValues[i]) <= 0.1, `茶饮第 ${i + 1} 年增速 ${barValues[i]} 与面积图计算值 ${expected} 不一致`);
  }

  // Pulse 3.0：7.4 万 → 9.8 万 环比约 32.4%，所有文案与备注保持一致
  const pulse = projectById.get('pulse-3-dashboard')!;
  const pulseJson = JSON.stringify(pulse);
  const growth = Math.round((9.8 / 7.4 - 1) * 1000) / 10;
  assert.equal(growth, 32.4);
  assert.ok(pulseJson.includes('32.4%'));
  assert.ok(!pulseJson.includes('环比增长 42%') && !pulseJson.includes('新增 +42%'));

  // FlowPilot：4.5 小时 → 18 分钟约 15 倍；交付周期 5.2 天 → 2.0 天降幅约 62%
  const flow = projectById.get('flowpilot')!;
  const flowJson = JSON.stringify(flow);
  assert.ok(flowJson.includes('效率提升 15 倍') && !flowJson.includes('14.5 倍'));
  const flowChart = flatten(flow.pages.flatMap((p) => p.nodes)).find((n) => n.id === 'fp-m-chart');
  assert.ok(flowChart && flowChart.type === 'chart');
  const [manual, pilot] = flowChart.series;
  assert.equal(pilot.values[0], 5.2);
  assert.equal(pilot.values[pilot.values.length - 1], 2.0);
  const drop = Math.round((1 - pilot.values[pilot.values.length - 1] / pilot.values[0]) * 100);
  assert.equal(drop, 62);
  assert.equal(Math.round((manual.values[0] - pilot.values[0]) * 10) / 10, 1.1);
  assert.equal(Math.round((manual.values[manual.values.length - 1] - pilot.values[pilot.values.length - 1]) * 10) / 10, 2.5);

  // 课时声明与备注合计、封面提示保持一致
  for (const meta of PROJECT_TEMPLATES) {
    if (meta.durationMin === undefined) continue;
    const project = projectById.get(meta.id)!;
    let total = 0;
    for (const page of project.pages) {
      const match = page.notes.match(/【(?:开场)?约\s*(\d+(?:\.\d+)?)\s*分钟/);
      if (match) total += Number(match[1]);
    }
    assert.ok(Math.abs(total - meta.durationMin) <= 1, `${meta.id} 课时 ${meta.durationMin} 与备注合计 ${total} 不一致`);
    for (const page of project.pages) {
      const sources = [page.notes, ...flatten(page.nodes).filter((n) => n.type === 'text').map((n) => n.text)];
      for (const source of sources) {
        const claim = source.match(/(?:本课共\s*\d+\s*页[，,]\s*(?:大约|约)|共\s*\d+\s*页\s*[·•]\s*约)\s*(\d+)\s*分钟/);
        if (claim) assert.equal(Number(claim[1]), meta.durationMin, `${meta.id} 声明课时 ${claim[1]} 与元信息 ${meta.durationMin} 不一致`);
      }
    }
  }
});

test('教学模板批次 A 全部开启游戏化并满足骨架约束（徽章、学习路径、按拍入场、语义转场、题目行为与结算）', () => {
  const gameTemplateIds = [
    'photosynthesis', 'pythagoras', 'poem-mountain-autumn', 'english-airport', 'optics-lens', 'silk-road',
    'water-cycle', 'chemistry-neutralization', 'fraction-intro', 'fire-safety', 'python-basics',
  ] as const;
  const validPresets = ['classroom', 'playful', 'calm', 'contrast', 'tech', 'custom'];
  const validCriteria = new Set([
    'completeAll', 'firstTryAccuracy', 'firstTryStreak', 'comboPeak', 'noHintPerfect', 'retryRecovery',
    'scoreAtLeast', 'hintFreeChapter', 'levelAtLeast',
  ]);
  const questionTypes = new Set(['quizChoice', 'fillBlank', 'sortable', 'matching']);
  const projects = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta.create()]));

  for (const id of gameTemplateIds) {
    const project = projects.get(id);
    assert.ok(project, `缺少教学模板 ${id}`);
    const game = project.settings.game;
    assert.ok(game, `${id} 缺少 settings.game`);
    assert.equal(game.enabled, true, `${id} 未开启游戏化`);
    assert.ok(validPresets.includes(game.theme.preset), `${id} 主题预设 ${game.theme.preset} 非法`);
    assert.ok(JSON.stringify(game).length <= 10240, `${id} settings.game 体积超过 10KB`);

    // 徽章 6–8 枚：条件结构化、名称 ≤8 字、描述 ≤24 字、图标为内置图标
    assert.equal(game.badges.enabled, true, `${id} 未启用徽章`);
    assert.ok(game.badges.items.length >= 6 && game.badges.items.length <= 8, `${id} 徽章数量 ${game.badges.items.length} 应为 6–8 枚`);
    const badgeIds = new Set<string>();
    for (const item of game.badges.items) {
      assert.ok(!badgeIds.has(item.id), `${id} 徽章 ID 重复 ${item.id}`);
      badgeIds.add(item.id);
      assert.ok(item.name.length >= 1 && item.name.length <= 8, `${id} 徽章 ${item.id} 名称长度非法`);
      assert.ok(item.description.length <= 24, `${id} 徽章 ${item.id} 描述超过 24 字`);
      assert.ok(ICONS[item.icon], `${id} 徽章 ${item.id} 图标 ${item.icon} 非内置图标`);
      assert.ok(validCriteria.has(item.criterion.kind), `${id} 徽章 ${item.id} 条件类型 ${item.criterion.kind} 非法`);
    }

    // 学习路径 5–7 节点：标签 ≤6 字、页面引用可解析
    assert.equal(game.learningPath.enabled, true, `${id} 未启用学习路径`);
    assert.ok(game.learningPath.nodes.length >= 5 && game.learningPath.nodes.length <= 7, `${id} 学习路径节点数 ${game.learningPath.nodes.length} 应为 5–7`);
    const pathIds = new Set<string>();
    const pageIds = new Set(project.pages.map((pg) => pg.id));
    for (const node of game.learningPath.nodes) {
      assert.ok(!pathIds.has(node.id), `${id} 学习路径节点 ID 重复 ${node.id}`);
      pathIds.add(node.id);
      assert.ok(node.label.length >= 1 && node.label.length <= 6, `${id} 学习路径节点 ${node.id} 标签 ${node.label} 超过 6 字`);
      assert.ok(pageIds.has(node.pageId), `${id} 学习路径节点 ${node.id} 引用了不存在的页面 ${node.pageId}`);
    }

    // 目标卡与四幕结算
    assert.equal(game.hud.enabled, true, `${id} 未启用 HUD`);
    assert.equal(game.hud.goalCard.enabled, true, `${id} 未配置目标卡`);
    assert.ok(game.hud.goalCard.title.length > 0 && game.hud.goalCard.title.length <= 30, `${id} 目标卡标题长度非法`);
    assert.ok(game.hud.goalCard.points.length >= 1 && game.hud.goalCard.points.length <= 3, `${id} 目标卡条目数非法`);
    for (const point of game.hud.goalCard.points) assert.ok(point.length <= 30, `${id} 目标卡条目超过 30 字`);
    assert.ok(game.hud.goalCard.rewardPreview.length <= 40, `${id} 目标卡奖励预览超过 40 字`);
    assert.equal(game.results.enabled, true, `${id} 未启用结算`);
    assert.equal(game.results.trigger, 'end', `${id} 结算触发应为 end`);
    assert.deepEqual(game.results.acts.map((act) => act.id), ['report', 'stars', 'xp', 'cta'], `${id} 结算四幕顺序不正确`);
    assert.equal(game.results.acts.reduce((sum, act) => sum + act.durationMs, 0), 6000, `${id} 结算四幕总时长应为 6000ms`);

    // 页面：按拍配置、语义转场、章节卡、循环上限
    let chapterCount = 0;
    for (const pg of project.pages) {
      const where = `${id}/${pg.id}`;
      assert.ok(pg.beat, `${where} 缺少按拍配置`);
      assert.equal(pg.beat.enabled, true, `${where} 未启用按拍`);
      assert.ok(pg.beat.staggerMs >= 30 && pg.beat.staggerMs <= 80, `${where} 错峰步长 ${pg.beat.staggerMs} 越界`);
      assert.ok(pg.beat.firstScreenBudgetMs >= 300 && pg.beat.firstScreenBudgetMs <= 2000, `${where} 首屏预算 ${pg.beat.firstScreenBudgetMs} 越界`);
      assert.ok(pg.beat.exitAcceleration >= 0.6 && pg.beat.exitAcceleration <= 0.75, `${where} 退场加速 ${pg.beat.exitAcceleration} 越界`);
      const timeline = compileBeatSchedule(pg.nodes, pg.beat, { reducedMotion: false });
      assert.ok(timeline.tracks.length > 0, `${where} 没有入场轨道`);
      assert.ok(timeline.firstScreenMs <= 800, `${where} 首屏入场 ${timeline.firstScreenMs}ms 超过 800ms`);
      assert.ok(timeline.firstScreenMs <= pg.beat.firstScreenBudgetMs, `${where} 首屏入场 ${timeline.firstScreenMs}ms 超过预算 ${pg.beat.firstScreenBudgetMs}ms`);

      const spec = TRANSITION_SPECS[pg.transition.type];
      assert.ok(spec, `${where} 转场类型 ${pg.transition.type} 不在语义表中`);
      assert.equal(pg.transition.duration, spec.defaultDurationMs, `${where} 转场时长 ${pg.transition.duration} 未采用语义时长 ${spec.defaultDurationMs}`);
      assert.equal(pg.transition.easing, spec.enterEasing, `${where} 转场缓动 ${pg.transition.easing} 未采用语义缓动`);

      const nodes = flatten(pg.nodes);
      if (pg.transition.type === 'chapter') {
        chapterCount += 1;
        assert.ok(pg.chapter?.enabled, `${where} 章节页缺少 chapter 元数据`);
        assert.ok(pg.chapter.index.length >= 1 && pg.chapter.index.length <= 4, `${where} 章节序号长度非法`);
        assert.ok(pg.chapter.total.length >= 1 && pg.chapter.total.length <= 4, `${where} 章节总数长度非法`);
        assert.ok(pg.chapter.title.length >= 1 && pg.chapter.title.length <= 12, `${where} 章节标题超过 12 字`);
        assert.ok(pg.chapter.subtitle.length <= 24, `${where} 章节副标题超过 24 字`);
        assert.equal(pg.chapter.holdMs, 600, `${where} 章节卡停留应为 600ms`);
      } else {
        assert.equal(pg.chapter, undefined, `${where} 非章节页不应写 chapter 元数据`);
      }

      const loops = nodes.reduce((sum, node) => sum + node.animations.filter((clip) => clip.repeat === -1).length, 0);
      assert.ok(loops <= 3, `${where} 循环动画 ${loops} 个超过每页上限 3`);
    }
    assert.ok(chapterCount >= 3, `${id} 章节页仅 ${chapterCount} 个，应至少 3 个`);

    // 封面：一句钩子 + 首个可操作入口（gotoPage 按钮）
    const cover = project.pages[0];
    const coverNodes = flatten(cover.nodes);
    const hookNode = coverNodes.find((node) => node.id === `${cover.id}-hook-text`);
    assert.ok(hookNode && hookNode.type === 'text', `${id} 封面缺少钩子文案`);
    assert.ok(hookNode.text.trim().length >= 6 && hookNode.text.trim().length <= 30, `${id} 封面钩子长度非法`);
    assert.ok(
      coverNodes.some((node) => node.type === 'button' && node.interactions.some((item) => item.actions.some((action) => action.type === 'gotoPage'))),
      `${id} 封面缺少可直达下一页的开始按钮`,
    );

    // 四类判题节点行为：3 次尝试、三级提示、答错自动提示、揭示答案、计分/必答可重做
    let questionCount = 0;
    let scoredCount = 0;
    for (const pg of project.pages) {
      for (const node of flatten(pg.nodes)) {
        if (!questionTypes.has(node.type)) continue;
        questionCount += 1;
        const where = `${id}/${pg.id}/${node.id}`;
        const behavior = (node as { behavior?: import('@/shared/types').QuizBehavior }).behavior;
        assert.ok(behavior, `${where} 缺少 behavior 配置`);
        assert.equal(behavior.autoHintAfterWrong, true, `${where} 未开启答错自动提示`);
        assert.ok(behavior.scoreWeight >= 0.25 && behavior.scoreWeight <= 2, `${where} scoreWeight 越界`);
        assert.equal(behavior.allowRetry, true, `${where} 未允许重做`);
        assert.ok(behavior.timeLimitSec >= 0 && behavior.timeLimitSec <= 600, `${where} 限时越界`);
        if (behavior.scored) {
          scoredCount += 1;
          assert.equal(behavior.attempts, 3, `${where} 计分题应为 3 次尝试`);
          assert.equal(behavior.required, true, `${where} 计分题应为必答`);
          assert.equal(behavior.revealAnswer, true, `${where} 未开启揭示答案`);
          assert.equal(behavior.hints.length, 3, `${where} 应配置三级提示`);
          for (const hint of behavior.hints) {
            assert.ok(hint.length >= 1 && hint.length <= 60, `${where} 提示长度 ${hint.length} 越界`);
          }
        } else {
          assert.equal(behavior.required, false, `${where} 练习/投票题不应标记必答`);
          assert.equal(behavior.attempts, 1, `${where} 练习/投票题只需一次选择`);
          assert.equal(behavior.hints.length, 0, `${where} 练习/投票题不配置提示`);
        }
      }
    }
    assert.ok(scoredCount >= 4, `${id} 计分题仅 ${scoredCount} 道，至少应有 4 道`);
    assert.equal(questionCount >= scoredCount, true);
  }
});

test('模板批次 B 全部开启游戏化并满足骨架约束（功能演示与内容汇报的轻玩法、徽章、学习路径、按拍与结算）', () => {
  const batchBIds = [
    'flowpilot', 'annual-review', 'pulse-3-dashboard', 'tea-consumer-insight', 'seed-pitch', 'delivery-sop',
    'flowpilot-quickstart', 'editor-onboarding', 'component-gallery',
    'quarterly-review', 'ev-charging-research', 'investment-promotion', 'javascript-dom', 'sql-queries',
    'sorting-algorithms', 'live-commerce', 'ecommerce-service', 'first-aid-cpr', 'financial-statements',
    'contract-review', 'lean-manufacturing', 'tour-guide',
  ] as const;
  const validPresets = ['classroom', 'playful', 'calm', 'contrast', 'tech', 'custom'];
  const validCriteria = new Set([
    'completeAll', 'firstTryAccuracy', 'firstTryStreak', 'comboPeak', 'noHintPerfect', 'retryRecovery',
    'scoreAtLeast', 'hintFreeChapter', 'levelAtLeast',
  ]);
  const questionTypes = new Set(['quizChoice', 'fillBlank', 'sortable', 'matching']);
  const projects = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta.create()]));

  // 全部内置模板均已开启游戏化（批次 A + 批次 B）
  for (const meta of PROJECT_TEMPLATES) {
    const project = projects.get(meta.id)!;
    assert.equal(project.settings.game?.enabled, true, `${meta.id} 未开启游戏化`);
  }

  for (const id of batchBIds) {
    const project = projects.get(id);
    assert.ok(project, `缺少模板 ${id}`);
    const game = project.settings.game;
    assert.ok(game, `${id} 缺少 settings.game`);
    assert.equal(game.enabled, true, `${id} 未开启游戏化`);
    assert.ok(validPresets.includes(game.theme.preset), `${id} 主题预设 ${game.theme.preset} 非法`);
    assert.ok(JSON.stringify(game).length <= 10240, `${id} settings.game 体积超过 10KB`);
    // 内容汇报与功能演示不启用公开排名
    assert.equal(game.classroom.leaderboard, 'off', `${id} 不应开启公开排名`);

    // 徽章 6–8 枚
    assert.equal(game.badges.enabled, true, `${id} 未启用徽章`);
    assert.ok(game.badges.items.length >= 6 && game.badges.items.length <= 8, `${id} 徽章数量 ${game.badges.items.length} 应为 6–8 枚`);
    const badgeIds = new Set<string>();
    for (const item of game.badges.items) {
      assert.ok(!badgeIds.has(item.id), `${id} 徽章 ID 重复 ${item.id}`);
      badgeIds.add(item.id);
      assert.ok(item.name.length >= 1 && item.name.length <= 8, `${id} 徽章 ${item.id} 名称长度非法`);
      assert.ok(item.description.length <= 24, `${id} 徽章 ${item.id} 描述超过 24 字`);
      assert.ok(ICONS[item.icon], `${id} 徽章 ${item.id} 图标 ${item.icon} 非内置图标`);
      assert.ok(validCriteria.has(item.criterion.kind), `${id} 徽章 ${item.id} 条件类型 ${item.criterion.kind} 非法`);
    }

    // 学习路径 5–7 节点（组件奇境固定 6 节点、8 枚馆章）
    assert.equal(game.learningPath.enabled, true, `${id} 未启用学习路径`);
    assert.ok(game.learningPath.nodes.length >= 5 && game.learningPath.nodes.length <= 7, `${id} 学习路径节点数 ${game.learningPath.nodes.length} 应为 5–7`);
    if (id === 'component-gallery') {
      assert.equal(game.badges.items.length, 8, '组件奇境应为 8 枚馆章（上限内）');
      assert.equal(game.learningPath.nodes.length, 6, '组件奇境学习路径应为 6 节点');
    }
    const pathIds = new Set<string>();
    const pageIds = new Set(project.pages.map((pg) => pg.id));
    for (const node of game.learningPath.nodes) {
      assert.ok(!pathIds.has(node.id), `${id} 学习路径节点 ID 重复 ${node.id}`);
      pathIds.add(node.id);
      assert.ok(node.label.length >= 1 && node.label.length <= 6, `${id} 学习路径节点 ${node.id} 标签 ${node.label} 超过 6 字`);
      assert.ok(pageIds.has(node.pageId), `${id} 学习路径节点 ${node.id} 引用了不存在的页面 ${node.pageId}`);
    }

    // 目标卡与四幕结算
    assert.equal(game.hud.enabled, true, `${id} 未启用 HUD`);
    assert.equal(game.hud.goalCard.enabled, true, `${id} 未配置目标卡`);
    assert.ok(game.hud.goalCard.title.length > 0 && game.hud.goalCard.title.length <= 30, `${id} 目标卡标题长度非法`);
    assert.ok(game.hud.goalCard.points.length >= 1 && game.hud.goalCard.points.length <= 3, `${id} 目标卡条目数非法`);
    for (const point of game.hud.goalCard.points) assert.ok(point.length <= 30, `${id} 目标卡条目超过 30 字`);
    assert.ok(game.hud.goalCard.rewardPreview.length <= 40, `${id} 目标卡奖励预览超过 40 字`);
    assert.equal(game.results.enabled, true, `${id} 未启用结算`);
    assert.equal(game.results.trigger, 'end', `${id} 结算触发应为 end`);
    assert.deepEqual(game.results.acts.map((act) => act.id), ['report', 'stars', 'xp', 'cta'], `${id} 结算四幕顺序不正确`);
    assert.equal(game.results.acts.reduce((sum, act) => sum + act.durationMs, 0), 6000, `${id} 结算四幕总时长应为 6000ms`);

    // 页面：按拍入场 ≤800ms、语义转场、章节卡、循环上限 ≤3
    let chapterCount = 0;
    for (const pg of project.pages) {
      const where = `${id}/${pg.id}`;
      assert.ok(pg.beat && pg.beat.enabled, `${where} 缺少启用的按拍配置`);
      assert.ok(pg.beat.staggerMs >= 30 && pg.beat.staggerMs <= 80, `${where} 错峰步长越界`);
      assert.ok(pg.beat.firstScreenBudgetMs >= 300 && pg.beat.firstScreenBudgetMs <= 2000, `${where} 首屏预算越界`);
      assert.ok(pg.beat.exitAcceleration >= 0.6 && pg.beat.exitAcceleration <= 0.75, `${where} 退场加速越界`);
      const timeline = compileBeatSchedule(pg.nodes, pg.beat, { reducedMotion: false });
      assert.ok(timeline.tracks.length > 0, `${where} 没有入场轨道`);
      assert.ok(timeline.firstScreenMs <= 800, `${where} 首屏入场 ${timeline.firstScreenMs}ms 超过 800ms`);
      const spec = TRANSITION_SPECS[pg.transition.type];
      assert.ok(spec, `${where} 转场类型 ${pg.transition.type} 非法`);
      assert.equal(pg.transition.duration, spec.defaultDurationMs, `${where} 转场时长未采用语义时长`);
      assert.equal(pg.transition.easing, spec.enterEasing, `${where} 转场缓动未采用语义缓动`);
      const nodes = flatten(pg.nodes);
      if (pg.transition.type === 'chapter') {
        chapterCount += 1;
        assert.ok(pg.chapter?.enabled, `${where} 章节页缺少 chapter 元数据`);
        assert.ok(pg.chapter.title.length >= 1 && pg.chapter.title.length <= 12, `${where} 章节标题超过 12 字`);
        assert.ok(pg.chapter.subtitle.length <= 24, `${where} 章节副标题超过 24 字`);
        assert.equal(pg.chapter.holdMs, 600, `${where} 章节卡停留应为 600ms`);
      } else {
        assert.equal(pg.chapter, undefined, `${where} 非章节页不应写 chapter 元数据`);
      }
      const loops = nodes.reduce((sum, node) => sum + node.animations.filter((clip) => clip.repeat === -1).length, 0);
      assert.ok(loops <= 3, `${where} 循环动画 ${loops} 个超过每页上限 3`);
    }
    assert.ok(chapterCount >= 3, `${id} 章节页仅 ${chapterCount} 个，应至少 3 个`);

    // 封面钩子与首个可操作入口
    const cover = project.pages[0];
    const coverNodes = flatten(cover.nodes);
    const hookNode = coverNodes.find((node) => node.id === `${cover.id}-hook-text`);
    assert.ok(hookNode && hookNode.type === 'text', `${id} 封面缺少钩子文案`);
    assert.ok(hookNode.text.trim().length >= 6 && hookNode.text.trim().length <= 30, `${id} 封面钩子长度非法`);
    assert.ok(
      coverNodes.some((node) => node.type === 'button' && node.interactions.some((item) => item.actions.some((action) => action.type === 'gotoPage'))),
      `${id} 封面缺少可直达下一页的开始按钮`,
    );

    // 四类判题节点行为：3 次尝试、三级提示、计分/必答；投票/练习题为非计分不必答
    let scoredCount = 0;
    for (const pg of project.pages) {
      for (const node of flatten(pg.nodes)) {
        if (!questionTypes.has(node.type)) continue;
        const where = `${id}/${pg.id}/${node.id}`;
        const behavior = (node as { behavior?: import('@/shared/types').QuizBehavior }).behavior;
        assert.ok(behavior, `${where} 缺少 behavior 配置`);
        assert.equal(behavior.autoHintAfterWrong, true, `${where} 未开启答错自动提示`);
        assert.equal(behavior.allowRetry, true, `${where} 未允许重做`);
        if (behavior.scored) {
          scoredCount += 1;
          assert.equal(behavior.attempts, 3, `${where} 计分题应为 3 次尝试`);
          assert.equal(behavior.revealAnswer, true, `${where} 未开启揭示答案`);
          assert.equal(behavior.hints.length, 3, `${where} 应配置三级提示`);
          for (const hint of behavior.hints) assert.ok(hint.length >= 1 && hint.length <= 60, `${where} 提示长度越界`);
        } else {
          assert.equal(behavior.required, false, `${where} 练习/投票题不应标记必答`);
          assert.equal(behavior.hints.length, 0, `${where} 练习/投票题不配置提示`);
        }
      }
    }
    assert.ok(scoredCount >= 4, `${id} 计分题仅 ${scoredCount} 道，至少应有 4 道`);
  }
});
