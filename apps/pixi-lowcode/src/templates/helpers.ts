/**
 * 模板构建辅助：封装页面、节点、动画、交互与变量的常用创建方式，
 * 让内置模板的代码保持数据驱动、便于阅读与调整。
 * 同时提供互动题型类节点（步骤条、滑块、代码块、填空、排序、配对）的工厂函数，
 * 以及等待与条件分支动作的构造方法。
 */

import { createClipFromPreset } from '@/shared/animationPresets';
import { createNode, createPage, createProject } from '@/shared/defaults';
import type { OverrideOf } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import type {
  Action,
  AnimationClip,
  ButtonNode,
  ChartNode,
  CodeBlockNode,
  Condition,
  EffectNode,
  FillBlankNode,
  FlipCardNode,
  GroupNode,
  HotspotNode,
  IconNode,
  ImageNode,
  Interaction,
  InteractionEvent,
  InteractionEvent as EventName,
  MatchingNode,
  Page,
  PageBackground,
  PageTransition,
  ProgressNode,
  Project,
  QuizChoiceNode,
  SceneNode,
  ShapeKind,
  ShapeNode,
  SliderNode,
  SortableNode,
  StepperNode,
  TableNode,
  TabsNode,
  TextNode,
  TimerNode,
  Variable,
} from '@/shared/types';

/** 创建带固定 ID 的页面，便于页面间跳转与动作引用 */
export function page(
  id: string,
  name: string,
  background?: Partial<PageBackground>,
  transition?: Partial<PageTransition>,
): Page {
  const created = createPage(name, background, transition);
  created.id = id;
  return created;
}

/** 创建文本节点 */
export function t(props: OverrideOf<'text'>): TextNode {
  return createNode('text', props);
}

/** 创建形状节点，kind 为形状类型，props 覆盖默认属性（嵌套填充与描边会自动合并） */
export function shape(kind: ShapeKind, props: OverrideOf<'shape'> = {}): ShapeNode {
  return createNode('shape', { shape: kind, ...props } as OverrideOf<'shape'>);
}

/** 创建图片节点（模板内请勿引用不存在的素材 ID） */
export function img(props: OverrideOf<'image'>): ImageNode {
  return createNode('image', props);
}

/** 创建图标节点，icon 取内置图标名 */
export function icon(props: OverrideOf<'icon'>): IconNode {
  return createNode('icon', props);
}

/** 创建按钮节点 */
export function btn(props: OverrideOf<'button'>): ButtonNode {
  return createNode('button', props);
}

/** 创建数据图表节点 */
export function chart(props: OverrideOf<'chart'>): ChartNode {
  return createNode('chart', props);
}

/** 创建数据表格节点 */
export function table(props: OverrideOf<'table'>): TableNode {
  return createNode('table', props);
}

/** 创建进度条节点 */
export function progress(props: OverrideOf<'progress'>): ProgressNode {
  return createNode('progress', props);
}

/** 创建热点提示节点 */
export function hotspot(props: OverrideOf<'hotspot'>): HotspotNode {
  return createNode('hotspot', props);
}

/** 创建翻转卡片节点 */
export function flip(props: OverrideOf<'flipCard'>): FlipCardNode {
  return createNode('flipCard', props);
}

/** 创建单项选择题节点 */
export function quiz(props: OverrideOf<'quizChoice'>): QuizChoiceNode {
  return createNode('quizChoice', props);
}

/** 创建标签页组件节点 */
export function tabs(props: OverrideOf<'tabs'>): TabsNode {
  return createNode('tabs', props);
}

/** 创建计时器节点 */
export function timer(props: OverrideOf<'timer'>): TimerNode {
  return createNode('timer', props);
}

/** 创建粒子特效节点 */
export function effect(props: OverrideOf<'effect'>): EffectNode {
  return createNode('effect', props);
}

/** 创建步骤条节点 */
export function stepper(props: OverrideOf<'stepper'>): StepperNode {
  return createNode('stepper', props);
}

/** 创建滑块节点 */
export function slider(props: OverrideOf<'slider'>): SliderNode {
  return createNode('slider', props);
}

/** 创建代码块节点 */
export function codeBlock(props: OverrideOf<'codeBlock'>): CodeBlockNode {
  return createNode('codeBlock', props);
}

/** 创建填空题节点 */
export function fillBlank(props: OverrideOf<'fillBlank'>): FillBlankNode {
  return createNode('fillBlank', props);
}

/** 创建拖拽排序节点 */
export function sortable(props: OverrideOf<'sortable'>): SortableNode {
  return createNode('sortable', props);
}

/** 创建连线配对节点 */
export function matching(props: OverrideOf<'matching'>): MatchingNode {
  return createNode('matching', props);
}

/** 创建分组节点 */
export function group(children: SceneNode[], props: OverrideOf<'group'> = {}): GroupNode {
  return createNode('group', { ...props, children });
}

/** 把节点依次追加到页面 */
export function add(pageRef: Page, ...nodes: SceneNode[]): void {
  pageRef.nodes.push(...nodes);
}

export interface AnimateOptions
  extends Partial<Pick<AnimationClip, 'delay' | 'duration' | 'trigger' | 'startMode' | 'easing' | 'repeat' | 'yoyo' | 'name'>> {
  /** 传入 1 会让入场预设默认接续上一个入场片段（afterPrev，间隔 80ms）；首个入场片段请显式传 startMode:'delay' */
  existingEnterCount?: number;
}

/**
 * 为节点追加一个预设动画片段。
 * 入场类预设默认 startMode 为 afterPrev、delay 为 80ms（接续上一个入场动画）；
 * 页面中第一个入场片段请传入 { startMode: 'delay', delay: 0 }。
 */
export function animate<T extends SceneNode>(node: T, presetId: string, overrides: AnimateOptions = {}): AnimationClip {
  const { existingEnterCount = 1, ...rest } = overrides;
  const textLength = node.type === 'text' ? node.text.length : 0;
  const clip = createClipFromPreset(presetId, {
    existingEnterCount,
    textLength,
    trigger: rest.trigger,
  });
  Object.assign(clip, rest);
  node.animations.push(clip);
  return clip;
}

/** 条件对象快捷构造 */
export function when(variable: string, operator: Condition['operator'], value = ''): Condition {
  return { variable, operator, value };
}

/**
 * 为节点或页面添加交互事件。
 * 节点支持 click/doubleClick/hoverEnter/hoverLeave/pressDown/pressUp；
 * 页面支持 pageEnter/pageLeave/keyDown/backgroundClick（以及节点同样的事件）。
 */
export function interact(
  target: SceneNode | Page,
  event: InteractionEvent,
  actions: Action[],
  options: { key?: string; condition?: Condition | null } = {},
): Interaction {
  const interaction: Interaction = {
    id: createId('i'),
    event,
    ...(options.key !== undefined ? { key: options.key } : {}),
    actions,
    condition: options.condition ?? null,
    enabled: true,
  };
  target.interactions.push(interaction);
  return interaction;
}

/** 动作工厂：每个方法返回带有唯一 ID 的动作对象，供 interact 组合使用 */
export const act = {
  goto(targetPageId: string): Action {
    return { id: createId('ac'), type: 'gotoPage', mode: 'page', pageId: targetPageId };
  },
  next(): Action {
    return { id: createId('ac'), type: 'gotoPage', mode: 'next' };
  },
  prev(): Action {
    return { id: createId('ac'), type: 'gotoPage', mode: 'prev' };
  },
  first(): Action {
    return { id: createId('ac'), type: 'gotoPage', mode: 'first' };
  },
  last(): Action {
    return { id: createId('ac'), type: 'gotoPage', mode: 'last' };
  },
  play(nodeId: string, clipId?: string): Action {
    return { id: createId('ac'), type: 'playAnimation', nodeId, clipId };
  },
  stop(nodeId: string, clipId?: string, reset = true): Action {
    return { id: createId('ac'), type: 'stopAnimation', nodeId, clipId, reset };
  },
  show(nodeId: string, effect: 'none' | 'fade' | 'rise' | 'drop' | 'slideLeft' | 'slideRight' | 'zoom' | 'pop' = 'fade'): Action {
    return { id: createId('ac'), type: 'show', nodeId, effect };
  },
  hide(nodeId: string, effect: 'none' | 'fade' | 'rise' | 'drop' | 'slideLeft' | 'slideRight' | 'zoom' | 'pop' = 'fade'): Action {
    return { id: createId('ac'), type: 'hide', nodeId, effect };
  },
  toggle(nodeId: string, effect: 'none' | 'fade' | 'rise' | 'drop' | 'slideLeft' | 'slideRight' | 'zoom' | 'pop' = 'fade'): Action {
    return { id: createId('ac'), type: 'toggle', nodeId, effect };
  },
  setVar(name: string, value: string): Action {
    return { id: createId('ac'), type: 'setVariable', name, op: 'set', value };
  },
  addVar(name: string, value: string): Action {
    return { id: createId('ac'), type: 'setVariable', name, op: 'add', value };
  },
  toggleVar(name: string): Action {
    return { id: createId('ac'), type: 'setVariable', name, op: 'toggle', value: '' };
  },
  audio(assetId: string, loop = false): Action {
    return { id: createId('ac'), type: 'playAudio', assetId, loop };
  },
  stopAudio(): Action {
    return { id: createId('ac'), type: 'stopAudio' };
  },
  url(url: string, newWindow = true): Action {
    return { id: createId('ac'), type: 'openUrl', url, newWindow };
  },
  fullscreen(exit = false): Action {
    return { id: createId('ac'), type: 'fullscreen', exit };
  },
  restart(): Action {
    return { id: createId('ac'), type: 'restart' };
  },
  resetPage(): Action {
    return { id: createId('ac'), type: 'resetPage' };
  },
  wait(ms: number): Action {
    return { id: createId('ac'), type: 'wait', duration: Math.max(0, ms) };
  },
  branch(condition: Condition, thenActions: Action[], elseActions: Action[] = []): Action {
    return { id: createId('ac'), type: 'branch', condition, then: thenActions, else: elseActions };
  },
};

/** 批量创建变量定义：[名称, 初始值] */
export function vars(...defs: [string, string][]): Variable[] {
  return defs.map(([name, initial]) => ({ id: createId('v'), name, initial }));
}

/** 设置页面备注（演讲者备注） */
export function notes(pageRef: Page, text: string): void {
  pageRef.notes = text;
}

export interface TemplateProjectInput {
  name: string;
  description: string;
  templateId: string;
  pages: Page[];
  variables?: Variable[];
  width?: number;
  height?: number;
}

/** 由页面列表生成完整项目对象 */
export function makeProject(input: TemplateProjectInput): Project {
  const project = createProject(input.name, {
    width: input.width ?? 1920,
    height: input.height ?? 1080,
    templateId: input.templateId,
  });
  project.templateId = input.templateId;
  project.description = input.description;
  project.pages = input.pages;
  project.variables = input.variables ?? [];
  return project;
}

export type { EventName };
