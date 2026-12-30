/**
 * 模板构建辅助：封装页面、节点、动画、交互与变量的常用创建方式，
 * 让内置模板的代码保持数据驱动、便于阅读与调整。
 * 同时提供互动题型类节点（步骤条、滑块、代码块、填空、排序、配对）的工厂函数，
 * 以及等待与条件分支动作的构造方法。
 */

import { createClipFromPreset } from '@/shared/animationPresets';
import { flattenNodes } from '@/shared/animation';
import { suggestTextName } from '@/shared/nodeLabel';
import { createDefaultGameSettings, createNode, createPage, createProject } from '@/shared/defaults';
import type { OverrideOf } from '@/shared/defaults';
import { createId } from '@/shared/ids';
import { THEME_PRESETS } from '@/shared/themePresets';
import { isTemplateSfxPresetId } from '@/shared/templateSfx';
import { TRANSITION_SPECS } from '@/shared/transitionOptions';
import { applyRealisticWhackSkin } from './whackSkin';
import { applyRealisticClickSkin } from './clickSkin';
import { TEMPLATE_QUIZ_EXPLANATIONS, TEMPLATE_QUIZ_HINTS } from './quizHints';
import type {
  Action,
  AnimationClip,
  Asset,
  BadgeCriterion,
  BadgeDefinition,
  ButtonNode,
  ChapterCard,
  ChartNode,
  CodeBlockNode,
  Condition,
  DrawBoardNode,
  EffectNode,
  FillBlankNode,
  FlipCardNode,
  GameSettings,
  GameShellNode,
  GroupNode,
  HotspotNode,
  HudGoalCard,
  IconNode,
  ImageNode,
  Interaction,
  InteractionEvent,
  OutcomeSlot,
  ReportOutcomeAction,
  InteractionEvent as EventName,
  LearningPathNode,
  MatchingNode,
  Page,
  PageBackground,
  PageBeat,
  PageTransition,
  ProgressNode,
  Project,
  PageArchetype,
  RevealSequenceConfig,
  ScenarioConfig,
  QuizBehavior,
  QuizChoiceNode,
  ResultsSettings,
  SceneNode,
  ShapeKind,
  ShapeNode,
  SliderNode,
  SortableNode,
  StepperNode,
  TableNode,
  TabsNode,
  TextNode,
  ThemePresetId,
  ThemeSettings,
  TimerNode,
  TransitionType,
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

/** 创建文本节点；未显式命名时用正文摘要作为图层名称，便于在编辑器中辨认 */
export function t(props: OverrideOf<'text'>): TextNode {
  const node = createNode('text', props);
  if (props.name === undefined) {
    const suggested = suggestTextName(node.text);
    if (suggested) node.name = suggested;
  }
  return node;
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

/** 创建拖拽分类节点（sortable 的 classify 模式：把条目放进对应分类框；可覆盖 defaults 里的 categories） */
export function classifyNode(props: OverrideOf<'sortable'>): SortableNode {
  return createNode('sortable', { mode: 'classify', ...props } as OverrideOf<'sortable'>);
}

/** 创建词库填空节点（fillBlank 的 wordBank 模式：点卡填词、可设干扰项与复用语） */
export function wordBankNode(props: OverrideOf<'fillBlank'>): FillBlankNode {
  return createNode('fillBlank', { wordBank: [], wordBankReuse: false, ...props } as OverrideOf<'fillBlank'>);
}

/** 创建「找一找」探索热点（find 模式；isTarget=false 作为干扰项，不推进进度） */
export function findNode(props: OverrideOf<'hotspot'>): HotspotNode {
  return createNode('hotspot', { mode: 'find', isTarget: true, ...props } as OverrideOf<'hotspot'>);
}

/** 创建目标区间滑块节点（targetMin/targetMax 同时配置后显示目标带并即时判定命中） */
export function targetSliderNode(props: OverrideOf<'slider'>): SliderNode {
  return createNode('slider', { ...props } as OverrideOf<'slider'>);
}

/** 创建学生画板节点（drawBoard：底图 + 多色画笔 / 橡皮 / 撤销 / 清空 / 回放 / 完成标记） */
export function drawBoardNode(props: OverrideOf<'drawBoard'>): DrawBoardNode {
  return createNode('drawBoard', props);
}

/** 创建参数化游戏壳节点（gameShell：whack 打地鼠 / memory 记忆翻牌 / sequence 序列复现） */
export function gameShellNode(props: OverrideOf<'gameShell'>): GameShellNode {
  return createNode('gameShell', props);
}

/** 声明一个玩法结果槽位（reportOutcome 去重 / 分账；缺省 required:false 不计入正确率分母） */
export function outcomeSlot(id: string, title: string, extra: Partial<OutcomeSlot> = {}): OutcomeSlot {
  return { id, title, ...extra };
}

/** 把页面声明为分支情景页：scene 情节点 / decision 决策点 / ending 结局（可配置重走目标页） */
export function scenarioPage<T extends Page>(pageRef: T, config: ScenarioConfig): T {
  pageRef.scenario = { ...config };
  return pageRef;
}

/** 为页面开启渐进揭示：nodeIds 按序逐个揭示；mode 见 RevealSequenceConfig */
export function revealSequence<T extends Page>(
  pageRef: T,
  nodeIds: string[],
  options: Partial<Omit<RevealSequenceConfig, 'enabled' | 'nodeIds'>> = {},
): T {
  pageRef.revealSequence = { enabled: true, nodeIds: [...nodeIds], mode: options.mode ?? 'showThenInteract', effect: options.effect ?? 'fade', showCounter: options.showCounter ?? true };
  return pageRef;
}

/** 设置页面原型与预计用时（写入显式 role/estMinutes，供互动节拍体检识别） */
export function archetypePage<T extends Page>(pageRef: T, role: PageArchetype, estMinutes?: number): T {
  pageRef.role = role;
  if (estMinutes !== undefined && estMinutes > 0) pageRef.estMinutes = estMinutes;
  return pageRef;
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

/** 表达式条件：expression 非空时优先求值，variable/operator/value 仅作兼容占位 */
export function whenExpr(expression: string): Condition {
  return { variable: '', operator: 'truthy', value: '', expression: expression.slice(0, 240) };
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
  options: { key?: string; condition?: Condition | null; watch?: string; elseActions?: Action[] } = {},
): Interaction {
  const interaction: Interaction = {
    id: createId('i'),
    event,
    ...(options.key !== undefined ? { key: options.key } : {}),
    actions,
    condition: options.condition ?? null,
    enabled: true,
    ...(options.watch !== undefined ? { watch: options.watch } : {}),
    ...(options.elseActions !== undefined ? { elseActions: options.elseActions } : {}),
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
  /** 表达式求值赋值：按安全表达式计算后写回变量（失败保持原值） */
  setVarExpr(name: string, expression: string): Action {
    return { id: createId('ac'), type: 'setVariable', name, op: 'eval', value: expression.slice(0, 240) };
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
  /** 上报玩法结果：把自建小游戏 / 探索 / 题目结果接入玩法分、连击与错题回顾 */
  report(
    result: ReportOutcomeAction['result'] = 'correct',
    options: { nodeId?: string; slotId?: string; label?: string; source?: ReportOutcomeAction['source']; scoreWeight?: number } = {},
  ): ReportOutcomeAction {
    return {
      id: createId('ac'),
      type: 'reportOutcome',
      result,
      ...(options.nodeId ? { nodeId: options.nodeId } : {}),
      ...(options.slotId ? { slotId: options.slotId } : {}),
      ...(options.label ? { label: options.label } : {}),
      ...(options.source ? { source: options.source } : {}),
      ...(options.scoreWeight !== undefined ? { scoreWeight: options.scoreWeight } : {}),
    };
  },
  /** 重置分支情景：清空路径与结局收集记录并复位指定业务变量，跳到结局页配置的重走目标 */
  resetScenario(resetVars: string[] = []): Action {
    return { id: createId('ac'), type: 'resetScenario', ...(resetVars.length > 0 ? { resetVars } : {}) };
  },
  /** 设置对象状态：写入只读变量 state.<nodeId>，供同页反馈条件与表达式读取 */
  setState(nodeId: string, state: string): Action {
    return { id: createId('ac'), type: 'setState', nodeId, state: state.slice(0, 24) };
  },
  /** 打开段末小结覆盖层 */
  showSummary(sectionId?: string): Action {
    return { id: createId('ac'), type: 'showSummary', ...(sectionId ? { sectionId } : {}) };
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

export interface RichNotesInput {
  /** 本页预计讲解用时（分钟），会写入开头的【约 N 分钟】时间标签 */
  minutes: number;
  /** 是否为开场页；为 true 时时间标签显示为【开场约 N 分钟】 */
  opening?: boolean;
  /** 讲解正文：教师可直接照着讲的完整段落，保留原有课堂语言与操作步骤 */
  script: string;
  /** 本页教学目标或核心问题 */
  goal?: string;
  /** 讲解要点列表，逐条列出本页必须讲清的内容 */
  points?: string[];
  /** 课堂互动提问 */
  question?: string;
  /** 互动提问的参考答案 */
  answer?: string;
  /** 编辑或演示操作提示，例如点击哪个热点、如何配置交互 */
  operation?: string;
  /** 衔接下一页的过渡语 */
  transition?: string;
  /** 板书、口诀或补充资料 */
  board?: string;
}

/** 把结构化讲稿拼装为演讲者备注文本：开头保留时间标签，各字段按固定小标题分段 */
export function richNotesText(input: RichNotesInput): string {
  const sections: string[] = [`【${input.opening ? '开场' : ''}约 ${input.minutes} 分钟】${input.script.trim()}`];
  if (input.goal) sections.push(`【本页目标】${input.goal.trim()}`);
  if (input.points && input.points.length > 0) {
    sections.push(`【讲解要点】\n${input.points.map((point, index) => `${index + 1}. ${point.trim()}`).join('\n')}`);
  }
  if (input.question) {
    sections.push(`【互动提问】${input.question.trim()}${input.answer ? `\n【参考答案】${input.answer.trim()}` : ''}`);
  }
  if (input.operation) sections.push(`【操作提示】${input.operation.trim()}`);
  if (input.board) sections.push(`【板书补充】${input.board.trim()}`);
  if (input.transition) sections.push(`【衔接过渡】${input.transition.trim()}`);
  return sections.join('\n\n');
}

/** 为页面写入结构化演讲者备注（时间标签 + 目标 + 要点 + 提问 + 操作 + 过渡） */
export function richNotes(pageRef: Page, input: RichNotesInput): void {
  pageRef.notes = richNotesText(input);
}

export interface TemplateProjectInput {
  name: string;
  description: string;
  templateId: string;
  pages: Page[];
  variables?: Variable[];
  /** 模板内嵌素材：图片与音频均为 data URL，导出离线 HTML 时随项目一起内嵌 */
  assets?: Asset[];
  /** 可选游戏化设置：传入时以默认游戏设置打底合并并写入 settings.game；不传保持原样 */
  game?: Partial<GameSettings>;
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
  project.assets = input.assets ? [...input.assets] : [];
  if (input.game) withGame(project, input.game);
  return project;
}

// ———————————————————— 游戏化批量助手 ————————————————————

/** 按主题预设名解析完整主题令牌：内置预设套用预设表的配色与圆角，custom 保留默认字段，motionIntensity 沿用默认值 */
function themeForPreset(kind: ThemePresetId): ThemeSettings {
  const base = createDefaultGameSettings().theme;
  if (kind === 'custom') return { ...base, preset: 'custom' };
  const tokens = THEME_PRESETS[kind];
  return {
    ...base,
    preset: kind,
    accent: tokens.accent,
    accent2: tokens.accent2,
    surface: tokens.surface,
    text: tokens.text,
    radius: tokens.radius,
    hudStyle: tokens.hudStyle,
  };
}

/** 按主题预设生成游戏化基础设置（启用游戏化并套用指定主题令牌） */
export function gamePreset(kind: ThemePresetId): Partial<GameSettings> {
  return { enabled: true, theme: themeForPreset(kind) };
}

/** 为项目开启游戏化：以默认游戏设置打底合并部分覆盖字段（嵌套对象逐项合并），返回项目自身便于链式调用 */
export function withGame(project: Project, partial: Partial<GameSettings> = {}): Project {
  const base = createDefaultGameSettings();
  const prev = project.settings.game ?? base;
  const merged: GameSettings = {
    ...base,
    ...prev,
    ...partial,
    enabled: partial.enabled ?? true,
    theme: { ...base.theme, ...prev.theme, ...(partial.theme ?? {}) },
    scoring: { ...base.scoring, ...prev.scoring, ...(partial.scoring ?? {}) },
    combo: { ...base.combo, ...prev.combo, ...(partial.combo ?? {}) },
    xp: { ...base.xp, ...prev.xp, ...(partial.xp ?? {}) },
    stars: { ...base.stars, ...prev.stars, ...(partial.stars ?? {}) },
    badges: { ...base.badges, ...prev.badges, ...(partial.badges ?? {}) },
    hud: {
      ...base.hud,
      ...prev.hud,
      ...(partial.hud ?? {}),
      goalCard: { ...base.hud.goalCard, ...prev.hud.goalCard, ...(partial.hud?.goalCard ?? {}) },
    },
    learningPath: { ...base.learningPath, ...prev.learningPath, ...(partial.learningPath ?? {}) },
    results: { ...base.results, ...prev.results, ...(partial.results ?? {}) },
    guide: { ...base.guide, ...prev.guide, ...(partial.guide ?? {}) },
    sound: { ...base.sound, ...prev.sound, ...(partial.sound ?? {}) },
    feedback: { ...base.feedback, ...prev.feedback, ...(partial.feedback ?? {}) },
    motion: { ...base.motion, ...prev.motion, ...(partial.motion ?? {}) },
    classroom: { ...base.classroom, ...prev.classroom, ...(partial.classroom ?? {}) },
    perf: { ...base.perf, ...prev.perf, ...(partial.perf ?? {}) },
  };
  project.settings = { ...project.settings, game: merged };
  return project;
}

/** 生成页面按拍配置：默认首屏 800ms、同拍错峰 50ms、退场加速 0.65，可覆盖任意字段 */
export function beat(enabled = true, overrides: Partial<PageBeat> = {}): PageBeat {
  return { enabled, staggerMs: 50, firstScreenBudgetMs: 800, exitAcceleration: 0.65, ...overrides };
}

/** 生成判题行为配置：默认 3 次尝试、三级提示（每条自动截断到 60 字）、答错自动提示、揭示答案、必答可重做 */
export function quizBehavior(hints: string[], overrides: Partial<QuizBehavior> = {}): QuizBehavior {
  const normalize = (list: string[]): string[] =>
    list
      .filter((text) => typeof text === 'string' && text.trim().length > 0)
      .slice(0, 3)
      .map((text) => (text.length > 60 ? `${text.slice(0, 59)}…` : text));
  const finalHints = normalize(overrides.hints ?? hints);
  const { hints: _ignoredHints, ...restOverrides } = overrides;
  void _ignoredHints;
  return {
    attempts: 3,
    autoHintAfterWrong: true,
    revealAnswer: true,
    scoreWeight: 1,
    scored: true,
    timeLimitSec: 0,
    required: true,
    allowRetry: true,
    ...restOverrides,
    hints: finalHints,
  };
}

/** 生成一枚质量型徽章定义；图标取内置图标名，描述 ≤24 字 */
export function badge(
  id: string,
  name: string,
  description: string,
  icon: string,
  criterion: BadgeCriterion,
  hidden = false,
): BadgeDefinition {
  const def: BadgeDefinition = { id, name: name.slice(0, 8), description: description.slice(0, 24), icon, criterion };
  if (hidden) def.hidden = true;
  return def;
}

/** 生成学习路径节点：标签自动截断到 6 字（校验上限） */
export function pathNode(id: string, label: string, pageId: string, required = true): LearningPathNode {
  return { id, label: label.slice(0, 6), pageId, required };
}

/** 按题型自动生成三级提示（定位 → 方法 → 关键线索，均不直接给出完整答案文本） */
export function autoQuizHints(node: QuizChoiceNode | FillBlankNode | SortableNode | MatchingNode): string[] {
  const clip = (text: string, max = 58): string => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
  switch (node.type) {
    case 'quizChoice': {
      const correct = node.options
        .map((option, index) => ({ option, letter: String.fromCharCode(65 + index) }))
        .filter((item) => item.option.correct);
      const letters = correct.map((item) => item.letter).join('、');
      if (correct.length === 0) {
        return ['再读一遍题干，圈出关键词与限定条件。', '逐项排除与题意不符的选项，再比较剩下的选项。', '回到课本对应知识点，核对每个选项的表述。'];
      }
      if (correct.length > 1 || node.multi) {
        return ['再读一遍题干，圈出关键词与限定条件。', '逐项排除与题意不符的选项，再比较剩下的选项。', clip(`提示：本题为多选，正确选项是 ${letters}。`)];
      }
      const answerText = correct[0].option.text.replace(/\s+/g, ' ').trim();
      const head = answerText.length > 5 ? `${answerText.slice(0, 5)}…` : answerText;
      return ['再读一遍题干，圈出关键词与限定条件。', '逐项排除与题意不符的选项，再比较剩下的选项。', clip(`提示：正确选项以「${head}」开头。`)];
    }
    case 'fillBlank': {
      const count = node.blanks.length;
      const firstAnswer = (node.blanks[0]?.answers[0] ?? '').trim();
      const firstChar = firstAnswer ? firstAnswer.slice(0, 1) : '';
      if (!firstChar) return ['先读题干，找出空格前后的关键词。', `本题共有 ${count} 个空，每空填一个关键词。`, '回到课本核对相关概念与书写规范。'];
      const hintList = [
        '先读题干，找出空格前后的关键词，回忆课本里的对应概念。',
        clip(`本题共有 ${count} 个空，每空填一个关键词，注意书写规范。`),
        clip(`提示：第 1 空的首字是「${firstChar}」，答案共 ${firstAnswer.length} 个字符。`),
      ];
      return hintList;
    }
    case 'sortable': {
      const order = node.correctOrder.length > 0 ? node.correctOrder : node.items.map((item) => item.id);
      const firstId = order[0];
      const firstItem = node.items.find((item) => item.id === firstId) ?? node.items[0];
      const firstText = (firstItem?.text ?? '').replace(/\s+/g, ' ').trim();
      const head = firstText.length > 18 ? `${firstText.slice(0, 18)}…` : firstText;
      return [
        '先找出第一步应该做什么，再按时间或逻辑顺序排列。',
        '注意相邻两步之间的因果与先后衔接，排好后通读一遍。',
        head ? clip(`提示：排在最前面的应该是「${head}」。`) : '按课本给出的步骤顺序逐项核对。',
      ];
    }
    case 'matching':
    default: {
      const pair = node.pairs[0];
      if (!pair) return ['先找最有把握的一对，再逐个排除。', '想一想每个概念的核心特征或关键词。', '按左右两侧的关键词逐一配对。'];
      const clipText = (text: string, max: number): string => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
      return [
        '先找最有把握的一对，再逐个排除。',
        '想一想每个概念的核心特征或关键词，再与另一侧匹配。',
        clip(`提示：「${clipText(pair.left, 14)}」应对应「${clipText(pair.right, 22)}」。`),
      ];
    }
  }
}

type QuestionSceneNode = QuizChoiceNode | FillBlankNode | SortableNode | MatchingNode;

/** 判断节点是否为四类判题节点之一 */
function isQuestionSceneNode(node: SceneNode): node is QuestionSceneNode {
  return node.type === 'quizChoice' || node.type === 'fillBlank' || node.type === 'sortable' || node.type === 'matching';
}

/** 封面钩子配置：在封面安全区域追加暖色胶囊文案，点数第一个可操作入口 */
export interface TemplateHookSpec {
  /** 钩子文案（建议 ≤24 字） */
  text: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  /** 底板颜色，默认暖黄 */
  fill?: string;
  /** 文字颜色，默认深墨色 */
  color?: string;
}

/** 章节过场卡配置（章节页会写入 Page.chapter 并采用 chapter 语义转场） */
export interface TemplateChapterSpec {
  index: string;
  total: string;
  title: string;
  subtitle: string;
}

/** 模板游戏化后处理配置 */
export interface TemplateGameOptions {
  /** 主题预设 */
  theme: ThemePresetId;
  /** 徽章 6–8 枚（结构化 BadgeCriterion） */
  badges: BadgeDefinition[];
  /** 学习路径 5–7 节点 */
  path: LearningPathNode[];
  /** 章节页：pageId → 章节卡内容 */
  chapters: Record<string, TemplateChapterSpec>;
  /** 语义转场覆盖：pageId → 转场类型（时长与缓动取 TRANSITION_SPECS 语义默认） */
  transitions?: Record<string, TransitionType>;
  /** 非章节、非封面/末页的默认转场类型（缺省 slideLeft） */
  defaultTransition?: TransitionType;
  /** 目标卡（HUD 目标） */
  goalCard?: Partial<HudGoalCard>;
  /** 封面钩子 */
  hook?: TemplateHookSpec;
  /** 自定义提示：节点 id → 三级提示 */
  hints?: Record<string, string[]>;
  /** 练习/投票题（不计分、不必答） */
  practice?: string[];
  /** 选做计分题（计分但不要求必答，如数据汇报中的读数任务） */
  optional?: string[];
  /** 「找一找」探索页：pageId 列表，页内热点统一切换为 find 模式并计入发现进度 */
  findPages?: string[];
  /** 连线配对拖拽模式：true 时把模板内全部连线题切换为拖拽连线（保留点选替代操作） */
  matchingDrag?: boolean;
  /** 按拍覆盖：pageId → 部分字段 */
  beats?: Record<string, Partial<PageBeat>>;
  /** 结算设置覆盖 */
  results?: Partial<ResultsSettings>;
  /** 模板专属音色 ID（见 shared/templateSfx）；缺省自动采用与 project.templateId 同名的音色，传 null 关闭 */
  soundPreset?: string | null;
  /** 其它游戏化覆盖字段（如 hud / xp / motion / sound） */
  game?: Partial<GameSettings>;
}

/** 生成章节卡：index/total ≤4 字、title ≤12 字、subtitle ≤24 字，停留 600ms */
function makeChapterCard(spec: TemplateChapterSpec): ChapterCard {
  return {
    enabled: true,
    index: spec.index.slice(0, 4),
    total: spec.total.slice(0, 4),
    title: spec.title.slice(0, 12),
    subtitle: spec.subtitle.slice(0, 24),
    holdMs: 600,
  };
}

/** 按转场类型生成语义转场（时长与缓动来自 TRANSITION_SPECS，不写死毫秒） */
function semanticTransition(type: TransitionType): PageTransition {
  const spec = TRANSITION_SPECS[type] ?? TRANSITION_SPECS.fade;
  return { type, duration: spec.defaultDurationMs, easing: spec.enterEasing };
}

/** 在封面追加胶囊钩子文案（底板 + 文本两个节点），返回追加的节点以便调试 */
function appendCoverHook(pageRef: Page, spec: TemplateHookSpec): void {
  const height = spec.height ?? 60;
  const bg = shape('roundRect', {
    id: `${pageRef.id}-hook-bg`,
    name: '开局钩子底板',
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height,
    radius: Math.round(height / 2),
    fill: { type: 'solid', color: spec.fill ?? '#F4B740' },
    shadow: { enabled: true, color: '#000000', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.22 },
  });
  const text = t({
    id: `${pageRef.id}-hook-text`,
    name: '开局钩子',
    x: spec.x + 18,
    y: spec.y,
    width: spec.width - 36,
    height,
    text: spec.text,
    style: {
      fontSize: 24,
      fontWeight: 700,
      color: spec.color ?? '#1B1B1B',
      align: 'center',
      valign: 'middle',
      wrap: false,
    },
  });
  pageRef.nodes.push(bg, text);
}

/**
 * 模板游戏化统一后处理（就地修改并返回同一项目）：
 * 开启 settings.game 并写入主题/徽章/学习路径/目标卡/结算；
 * 每页写入 Page.beat、按语义设置转场、章节页写 Page.chapter；
 * 四类判题节点补 behavior（尝试 3 次、三级提示、答错自动提示、揭示答案、必答可重做），
 * 优先采用调用方 hints，其次模板专属提示表与补充解析，最后才回退通用提示；
 * 每页循环片段超过 3 个时，多出的循环降为有限重复；封面追加钩子文案。
 */
/** 判断答案是否为纯数字 / 算式（此类计算题保留键盘输入，不转为词卡点选） */
function isPureNumericAnswer(text: string): boolean {
  return /^[\d\s.,%+\-/()×÷=]+$/.test(text);
}

/**
 * 为填空题生成默认词库：2–4 个空、每空标准答案不超过 8 字且不是纯数字计算题时，
 * 取各空首个标准答案作为词卡（保留重复词以便每空各用一张）；不满足条件返回 null。
 */
function buildAutoWordBank(node: { blanks?: { answers?: string[] }[] }): string[] | null {
  const blanks = node.blanks ?? [];
  if (blanks.length < 2 || blanks.length > 4) return null;
  const answers: string[] = [];
  for (const blank of blanks) {
    const first = (blank.answers ?? []).map((item) => String(item).trim()).find(Boolean) ?? '';
    if (!first || first.length > 8) return null;
    answers.push(first);
  }
  if (answers.every(isPureNumericAnswer)) return null;
  return answers;
}

export function applyTemplateGameFeel(project: Project, options: TemplateGameOptions): Project {
  const base = createDefaultGameSettings();
  // 先按主题预设铺满令牌，再叠加调用方显式覆盖的 theme 字段
  const theme: ThemeSettings = { ...themeForPreset(options.theme), ...(options.game?.theme ?? {}) };
  const badgesItems = options.badges.slice(0, 10);
  const pathNodes = options.path.slice(0, 7);
  const goalCard: HudGoalCard = {
    ...base.hud.goalCard,
    enabled: !!options.goalCard,
    ...(options.goalCard ?? {}),
  };
  const results: ResultsSettings = { ...base.results, trigger: 'end', enabled: true, ...(options.results ?? {}) };
  // 模板专属音色：默认跟随模板 ID，可显式指定其它音色或传 null 关闭
  const rawSoundPreset = options.soundPreset === undefined ? project.templateId : options.soundPreset;
  const soundPreset = isTemplateSfxPresetId(rawSoundPreset) ? rawSoundPreset : undefined;
  const mergedSound: GameSettings['sound'] = {
    ...base.sound,
    ...(project.settings.game?.sound ?? {}),
    ...(options.game?.sound ?? {}),
  };
  if (rawSoundPreset === null) delete mergedSound.preset;
  else if (soundPreset) mergedSound.preset = soundPreset;

  withGame(project, {
    ...gamePreset(options.theme),
    ...(options.game ?? {}),
    enabled: true,
    theme,
    sound: mergedSound,
    badges: { ...base.badges, ...(options.game?.badges ?? {}), enabled: badgesItems.length > 0, items: badgesItems },
    learningPath: {
      ...base.learningPath,
      ...(options.game?.learningPath ?? {}),
      enabled: pathNodes.length > 0,
      nodes: pathNodes,
      groupBy: 'chapter',
      showLabels: false,
    },
    hud: { ...base.hud, ...(options.game?.hud ?? {}), goalCard },
    results,
  });

  const practiceSet = new Set(options.practice ?? []);
  const optionalSet = new Set(options.optional ?? []);
  const findPageSet = new Set(options.findPages ?? []);
  const templateQuizHints = project.templateId ? TEMPLATE_QUIZ_HINTS[project.templateId] : undefined;
  const templateQuizExplanations = project.templateId ? TEMPLATE_QUIZ_EXPLANATIONS[project.templateId] : undefined;
  const lastIndex = project.pages.length - 1;

  project.pages.forEach((pg, index) => {
    // 1) 按拍入场：所有页面统一启用 Page.beat，单页可按 pageId 覆盖
    pg.beat = beat(true, options.beats?.[pg.id] ?? {});

    // 2) 语义转场：章节页 chapter 480、封面与末页 fade 260、其余按 transition 覆盖或默认 slideLeft 300
    const chapterSpec = options.chapters[pg.id];
    let transitionType: TransitionType;
    if (chapterSpec) {
      transitionType = 'chapter';
      pg.chapter = makeChapterCard(chapterSpec);
    } else if (index === 0 || index === lastIndex) {
      transitionType = 'fade';
    } else {
      transitionType = options.transitions?.[pg.id] ?? options.defaultTransition ?? 'slideLeft';
    }
    pg.transition = semanticTransition(transitionType);

    // 3) 判题节点行为与每页循环片段上限（≤3 个）
    let loopCount = 0;
    for (const node of flattenNodes(pg.nodes)) {
      for (const clip of node.animations) {
        if (clip.repeat === -1) {
          loopCount += 1;
          // 超出上限的循环片段降为最多再重复 2 次，避免 ticker 常亮
          if (loopCount > 3) clip.repeat = 2;
        }
      }
      // 连线配对拖拽模式：试点模板把连线题切换为按住拖到对侧落线
      if (node.type === 'matching' && options.matchingDrag) {
        node.mode = 'drag';
      }
      // 「找一找」探索页：页内全部热点切换为 find 模式，计入发现进度并显示计数徽标
      if (node.type === 'hotspot' && findPageSet.has(pg.id)) {
        node.mode = 'find';
        if (node.isTarget === undefined) node.isTarget = true;
      }
      // 词卡填空自动补全：短答案且不是纯数字计算题的空格，自动生成由各空标准答案组成的词库
      if (node.type === 'fillBlank' && !(Array.isArray(node.wordBank) && node.wordBank.length > 0)) {
        const autoBank = buildAutoWordBank(node);
        if (autoBank) {
          node.wordBank = autoBank;
          if (node.wordBankReuse === undefined) node.wordBankReuse = false;
        }
      }
      if (!isQuestionSceneNode(node)) continue;
      // 模板专属补充解析：只填补原本留空的 explanation，不覆盖模板已写好的解析
      if (templateQuizExplanations) {
        const extraExplanation = templateQuizExplanations[node.id];
        if (extraExplanation && !(node.explanation ?? '').trim()) node.explanation = extraExplanation;
      }
      if (practiceSet.has(node.id)) {
        node.behavior = quizBehavior([], { attempts: 1, scored: false, required: false, revealAnswer: false });
      } else {
        const custom = options.hints?.[node.id];
        const builtIn = templateQuizHints?.[node.id];
        const finalHints = custom && custom.length > 0 ? custom : builtIn && builtIn.length > 0 ? builtIn : autoQuizHints(node);
        node.behavior = quizBehavior(finalHints, optionalSet.has(node.id) ? { required: false } : {});
      }
    }
  });

  // 4) 封面钩子：追加一句情境提问文案（首个可操作入口由封面既有「开始」按钮提供）
  const cover = project.pages[0];
  if (cover && options.hook) appendCoverHook(cover, options.hook);

  // 5) 写实打地鼠皮肤：统一替换全部地鼠按钮/拼装地鼠为同坐标系叠放的写实洞口与地鼠图层
  applyRealisticWhackSkin(project);

  // 6) 写实顺序连点皮肤：盘面、步骤牌与点亮态统一为胡桃木 + 珐琅 + 黄铜材质
  applyRealisticClickSkin(project);

  return project;
}

export type { EventName };
