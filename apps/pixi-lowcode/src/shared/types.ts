/**
 * 帧演工坊（pixi-lowcode）项目数据模型定义。
 * 编辑器、播放运行时、HTML 导出与项目文件导入导出共用同一套结构。
 * 所有坐标以画布左上角为原点，单位为设计像素（默认 1920×1080）。
 */

export type Id = string;

export type NodeType =
  | 'text'
  | 'shape'
  | 'image'
  | 'icon'
  | 'button'
  | 'chart'
  | 'table'
  | 'progress'
  | 'hotspot'
  | 'flipCard'
  | 'quizChoice'
  | 'tabs'
  | 'timer'
  | 'effect'
  | 'group'
  | 'stepper'
  | 'slider'
  | 'codeBlock'
  | 'fillBlank'
  | 'sortable'
  | 'matching';

export type BlendModeName = 'normal' | 'multiply' | 'screen' | 'overlay' | 'add' | 'darken' | 'lighten';

/** 缓动函数名称，运行时与时间线预览共用 */
export type EasingName =
  | 'linear'
  | 'easeInQuad'
  | 'easeOutQuad'
  | 'easeInOutQuad'
  | 'easeInCubic'
  | 'easeOutCubic'
  | 'easeInOutCubic'
  | 'easeInQuart'
  | 'easeOutQuart'
  | 'easeInOutQuart'
  | 'easeInBack'
  | 'easeOutBack'
  | 'easeInOutBack'
  | 'easeOutElastic'
  | 'easeOutBounce'
  | 'easeInOutSine';

/**
 * 可动画属性。各属性的语义（最终值 = 基础值合成动画值）：
 * x / y / rotation / skewX / skewY：相对基础值的偏移量；
 * scaleX / scaleY：相对基础缩放的倍率；
 * opacity / brightness / saturation：倍率（1 表示不变），opacity 默认 1；
 * blur：叠加的模糊像素（≥0）；
 * hue：色相偏移角度；
 * progress：专用展示进度 0~1（文字打字机、线条绘制、图表展开、进度条填充）；
 * countProgress：数字滚动进度 0~1（文本节点启用计数器时生效）；
 * wipe：通用擦除显现进度 0~1（任意节点从左向右裁剪显现）。
 */
export interface AnimationProps {
  x?: number;
  y?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  skewX?: number;
  skewY?: number;
  opacity?: number;
  blur?: number;
  brightness?: number;
  saturation?: number;
  hue?: number;
  progress?: number;
  countProgress?: number;
  wipe?: number;
}

export interface Keyframe {
  /** 归一化时间 0~1 */
  time: number;
  props: AnimationProps;
}

export type AnimationTrigger = 'enter' | 'click' | 'hover' | 'manual';

/** 页面进入动画的排布方式：固定延迟 / 接续上一个 / 与上一个同时 */
export type AnimationStartMode = 'delay' | 'afterPrev' | 'withPrev';

export interface AnimationClip {
  id: Id;
  name: string;
  /** 由哪个动画预设创建，便于界面显示图标 */
  presetId?: string;
  trigger: AnimationTrigger;
  startMode: AnimationStartMode;
  /** 毫秒。enter 触发时：delay 模式为绝对延迟，afterPrev/withPrev 模式为相对上一个片段的追加延迟 */
  delay: number;
  /** 毫秒 */
  duration: number;
  easing: EasingName;
  /** 0 = 播放一次，n = 额外重复 n 次，-1 = 无限循环 */
  repeat: number;
  yoyo: boolean;
  enabled: boolean;
  /** 至少包含首尾两个关键帧，时间升序 */
  keyframes: Keyframe[];
}

export interface FillStyle {
  type: 'none' | 'solid' | 'linear';
  color: string;
  color2: string;
  /** 渐变角度（度），0 为从左到右，90 为从上到下 */
  angle: number;
  /** 0~1 */
  opacity: number;
}

export interface StrokeStyle {
  color: string;
  /** 0 表示无描边 */
  width: number;
  opacity: number;
}

export interface ShadowStyle {
  enabled: boolean;
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
}

export interface FiltersStyle {
  /** 模糊半径（像素） */
  blur: number;
  /** 1 为原始亮度 */
  brightness: number;
  /** 1 为原始饱和度 */
  saturation: number;
  /** 色相偏移（度） */
  hue: number;
}

export interface BaseNode {
  id: Id;
  type: NodeType;
  name: string;
  /** 未旋转时包围盒左上角坐标 */
  x: number;
  y: number;
  width: number;
  height: number;
  /** 旋转角度（度），围绕节点中心旋转 */
  rotation: number;
  scaleX: number;
  scaleY: number;
  skewX: number;
  skewY: number;
  /** 0~1 */
  opacity: number;
  visible: boolean;
  locked: boolean;
  blendMode: BlendModeName;
  shadow: ShadowStyle;
  filters: FiltersStyle;
  animations: AnimationClip[];
  interactions: Interaction[];
}

export type TextAlign = 'left' | 'center' | 'right';
export type VerticalAlign = 'top' | 'middle' | 'bottom';

export interface TextStyleProps {
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  color: string;
  align: TextAlign;
  valign: VerticalAlign;
  /** 行高倍数 */
  lineHeight: number;
  letterSpacing: number;
  wrap: boolean;
  strokeColor: string;
  strokeWidth: number;
}

/** 数字计数器配置：文本内容由 from 滚动到 to，由 countProgress 控制进度 */
export interface CounterConfig {
  from: number;
  to: number;
  decimals: number;
  separator: boolean;
  prefix: string;
  suffix: string;
}

export interface TextNode extends BaseNode {
  type: 'text';
  text: string;
  style: TextStyleProps;
  padding: number;
  background: FillStyle;
  radius: number;
  counter: CounterConfig | null;
}

export type ShapeKind =
  | 'rect'
  | 'roundRect'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'polygon'
  | 'line'
  | 'arrow'
  | 'bubble'
  | 'chevron';

export interface ShapeNode extends BaseNode {
  type: 'shape';
  shape: ShapeKind;
  fill: FillStyle;
  stroke: StrokeStyle;
  radius: number;
  /** 多边形边数 / 星形角数 */
  sides: number;
  /** 星形内半径比例 0.15~0.9 */
  innerRadius: number;
  /** 线条/箭头两端是否带箭头 */
  arrowStart: boolean;
  arrowEnd: boolean;
}

export interface ImageNode extends BaseNode {
  type: 'image';
  assetId: string;
  fit: 'contain' | 'cover' | 'fill';
  radius: number;
  border: StrokeStyle;
  /** 图片替代文本，供读屏与无障碍内容摘要使用 */
  alt: string;
}

export interface IconNode extends BaseNode {
  type: 'icon';
  icon: string;
  color: string;
  strokeWidth: number;
  background: FillStyle;
  radius: number;
}

export interface ButtonStyle {
  background: string;
  hoverBackground: string;
  textColor: string;
  fontSize: number;
  fontWeight: number;
  radius: number;
  borderColor: string;
  borderWidth: number;
  paddingX: number;
}

export type ButtonHoverEffect = 'none' | 'lift' | 'scale' | 'glow';

/** 按钮写实皮肤：enamel=象牙珐琅牌，brass=黄铜按键，brass-outline=深色铜边按键 */
export type ButtonSkin = 'enamel' | 'brass' | 'brass-outline';

export interface ButtonNode extends BaseNode {
  type: 'button';
  label: string;
  icon: string;
  iconPosition: 'left' | 'right';
  style: ButtonStyle;
  hoverEffect: ButtonHoverEffect;
  /** 可选写实皮肤；未设置时使用普通纯色按钮样式 */
  skin?: ButtonSkin;
}

export type ChartType = 'bar' | 'hbar' | 'line' | 'area' | 'pie' | 'donut' | 'radar' | 'scatter';

export interface ChartSeries {
  name: string;
  values: number[];
  color: string;
}

export interface ChartOptions {
  palette: string[];
  showLegend: boolean;
  showValues: boolean;
  showGrid: boolean;
  showAxis: boolean;
  yMin: number | null;
  yMax: number | null;
  smooth: boolean;
  /** 雷达图网格形状：多边形或圆形 */
  radarShape: 'polygon' | 'circle';
  /** 散点图与折线图的数据点半径 */
  pointRadius: number;
  valuePrefix: string;
  valueSuffix: string;
  fontSize: number;
  titleSize: number;
  titleColor: string;
  textColor: string;
  axisColor: string;
  gridColor: string;
  barRadius: number;
  donutInner: number;
  background: string;
  radius: number;
  padding: number;
  legendPosition: 'top' | 'bottom';
}

export interface ChartNode extends BaseNode {
  type: 'chart';
  chartType: ChartType;
  title: string;
  categories: string[];
  series: ChartSeries[];
  options: ChartOptions;
}

export interface TableStyle {
  headerBg: string;
  headerColor: string;
  rowBg: string;
  altRowBg: string;
  borderColor: string;
  borderWidth: number;
  textColor: string;
  fontSize: number;
  headerFontSize: number;
  paddingX: number;
  rowHeight: number;
  headerHeight: number;
  radius: number;
  align: TextAlign;
}

export interface TableNode extends BaseNode {
  type: 'table';
  columns: string[];
  rows: string[][];
  columnWeights: number[];
  style: TableStyle;
}

export interface ProgressNode extends BaseNode {
  type: 'progress';
  /** 目标值 0~100 */
  value: number;
  orientation: 'horizontal' | 'vertical';
  trackColor: string;
  fillColor: string;
  fillColor2: string;
  radius: number;
  showLabel: boolean;
  labelColor: string;
  fontSize: number;
  labelPosition: 'inside' | 'right' | 'top';
}

export interface HotspotNode extends BaseNode {
  type: 'hotspot';
  label: string;
  tip: string;
  color: string;
  labelColor: string;
  labelPosition: 'right' | 'left' | 'top' | 'bottom';
  pulse: boolean;
  tipWidth: number;
}

export interface FlipFace {
  title: string;
  body: string;
  background: string;
  color: string;
  accent: string;
}

export interface FlipCardNode extends BaseNode {
  type: 'flipCard';
  front: FlipFace;
  back: FlipFace;
  radius: number;
  titleSize: number;
  bodySize: number;
  hint: string;
}

export interface QuizOption {
  id: Id;
  text: string;
  correct: boolean;
}

export interface QuizChoiceStyle {
  questionColor: string;
  textColor: string;
  cardBg: string;
  cardBorder: string;
  optionBg: string;
  optionHoverBg: string;
  accent: string;
  correctColor: string;
  wrongColor: string;
  fontSize: number;
  questionSize: number;
  radius: number;
}

export interface QuizChoiceNode extends BaseNode {
  type: 'quizChoice';
  prefix: string;
  question: string;
  options: QuizOption[];
  multi: boolean;
  checkMode: 'instant' | 'submit';
  explanation: string;
  correctText: string;
  wrongText: string;
  variableName: string;
  style: QuizChoiceStyle;
  /** 判题行为配置（尝试次数、提示、计分等）；缺省按默认行为处理 */
  behavior?: QuizBehavior;
}

export interface TabItem {
  id: Id;
  label: string;
  title: string;
  body: string;
  icon: string;
}

export interface TabsStyle {
  accent: string;
  cardBg: string;
  cardBorder: string;
  tabBg: string;
  activeTabColor: string;
  tabColor: string;
  titleColor: string;
  bodyColor: string;
  tabRadius: number;
  cardRadius: number;
  fontSize: number;
  titleSize: number;
  tabSize: number;
}

export interface TabsNode extends BaseNode {
  type: 'tabs';
  items: TabItem[];
  /** 编辑器预览、运行时初始选中的标签序号 */
  activeIndex: number;
  style: TabsStyle;
  layout: 'top' | 'left';
}

export interface TimerStyle {
  color: string;
  bg: string;
  borderColor: string;
  accent: string;
  fontSize: number;
  radius: number;
}

export interface TimerNode extends BaseNode {
  type: 'timer';
  mode: 'countdown' | 'stopwatch';
  /** 倒计时秒数 */
  duration: number;
  autoStart: boolean;
  showControls: boolean;
  finishedText: string;
  style: TimerStyle;
}

export type EffectKind = 'confetti' | 'sparkles' | 'snow' | 'bubbles' | 'fireflies';

export interface EffectNode extends BaseNode {
  type: 'effect';
  kind: EffectKind;
  colors: string[];
  count: number;
  /** 粒子速度倍率，1 为正常 */
  speed: number;
  /** 粒子大小倍率 */
  size: number;
  /** 是否持续循环发射 */
  loop: boolean;
  /** 是否在页面进入时自动播放 */
  autoPlay: boolean;
}

export interface StepperStep {
  id: Id;
  title: string;
  desc: string;
  icon: string;
}

export interface StepperStyle {
  accent: string;
  doneColor: string;
  lineColor: string;
  titleColor: string;
  descColor: string;
  cardBg: string;
  borderColor: string;
  titleSize: number;
  descSize: number;
  radius: number;
}

/** 步骤条 / 时间线节点 */
export interface StepperNode extends BaseNode {
  type: 'stepper';
  orientation: 'horizontal' | 'vertical';
  activeIndex: number;
  clickable: boolean;
  variableName: string;
  steps: StepperStep[];
  style: StepperStyle;
}

/** 滑块节点 */
export interface SliderNode extends BaseNode {
  type: 'slider';
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  unit: string;
  decimals: number;
  showValue: boolean;
  variableName: string;
  syncFromVariable: boolean;
  trackColor: string;
  fillColor: string;
  thumbColor: string;
  textColor: string;
  fontSize: number;
}

export type CodeLanguage =
  | 'plaintext'
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'html'
  | 'css'
  | 'json'
  | 'bash'
  | 'sql';

export interface CodeBlockStyle {
  background: string;
  headerBg: string;
  headerColor: string;
  textColor: string;
  lineNumberColor: string;
  accent: string;
  fontSize: number;
  lineHeight: number;
  radius: number;
  padding: number;
}

/** 代码块节点 */
export interface CodeBlockNode extends BaseNode {
  type: 'codeBlock';
  language: CodeLanguage;
  filename: string;
  code: string;
  showHeader: boolean;
  showLineNumbers: boolean;
  wrap: boolean;
  highlightLines: number[];
  style: CodeBlockStyle;
}

export interface FillBlankItem {
  id: Id;
  label: string;
  placeholder: string;
  answers: string[];
  width: number;
}

export interface FillBlankStyle {
  questionColor: string;
  textColor: string;
  cardBg: string;
  cardBorder: string;
  inputBg: string;
  inputBorder: string;
  focusColor: string;
  accent: string;
  correctColor: string;
  wrongColor: string;
  fontSize: number;
  questionSize: number;
  radius: number;
}

/** 填空题节点 */
export interface FillBlankNode extends BaseNode {
  type: 'fillBlank';
  prefix: string;
  question: string;
  blanks: FillBlankItem[];
  explanation: string;
  correctText: string;
  wrongText: string;
  variableName: string;
  style: FillBlankStyle;
  /** 判题行为配置（尝试次数、提示、计分等）；缺省按默认行为处理 */
  behavior?: QuizBehavior;
}

export interface SortableItem {
  id: Id;
  text: string;
}

export interface SortableStyle {
  promptColor: string;
  itemBg: string;
  itemBorder: string;
  itemTextColor: string;
  activeBg: string;
  activeBorder: string;
  correctColor: string;
  wrongColor: string;
  accent: string;
  fontSize: number;
  radius: number;
}

/** 拖拽排序节点 */
export interface SortableNode extends BaseNode {
  type: 'sortable';
  prompt: string;
  items: SortableItem[];
  /** 正确顺序的条目 ID；为空表示按 items 原顺序 */
  correctOrder: Id[];
  orientation: 'vertical' | 'horizontal';
  shuffle: boolean;
  variableName: string;
  explanation: string;
  correctText: string;
  wrongText: string;
  style: SortableStyle;
  /** 判题行为配置（尝试次数、提示、计分等）；缺省按默认行为处理 */
  behavior?: QuizBehavior;
}

export interface MatchPair {
  id: Id;
  left: string;
  right: string;
}

export interface MatchingStyle {
  promptColor: string;
  textColor: string;
  cardBg: string;
  cardBorder: string;
  activeColor: string;
  correctColor: string;
  wrongColor: string;
  accent: string;
  fontSize: number;
  radius: number;
}

/** 连线配对节点 */
export interface MatchingNode extends BaseNode {
  type: 'matching';
  prompt: string;
  leftTitle: string;
  rightTitle: string;
  pairs: MatchPair[];
  shuffleRight: boolean;
  mode: 'click' | 'drag';
  variableName: string;
  explanation: string;
  correctText: string;
  wrongText: string;
  style: MatchingStyle;
  /** 判题行为配置（尝试次数、提示、计分等）；缺省按默认行为处理 */
  behavior?: QuizBehavior;
}

export interface GroupNode extends BaseNode {
  type: 'group';
  children: SceneNode[];
}

export type SceneNode =
  | TextNode
  | ShapeNode
  | ImageNode
  | IconNode
  | ButtonNode
  | ChartNode
  | TableNode
  | ProgressNode
  | HotspotNode
  | FlipCardNode
  | QuizChoiceNode
  | TabsNode
  | TimerNode
  | EffectNode
  | GroupNode
  | StepperNode
  | SliderNode
  | CodeBlockNode
  | FillBlankNode
  | SortableNode
  | MatchingNode;

export type InteractionEvent =
  | 'click'
  | 'doubleClick'
  | 'hoverEnter'
  | 'hoverLeave'
  | 'pressDown'
  | 'pressUp'
  | 'pageEnter'
  | 'pageLeave'
  | 'keyDown'
  | 'backgroundClick';

export type ShowEffect =
  | 'none'
  | 'fade'
  | 'rise'
  | 'drop'
  | 'slideLeft'
  | 'slideRight'
  | 'zoom'
  | 'pop';

export interface ActionBase {
  id: Id;
}

export interface GotoPageAction extends ActionBase {
  type: 'gotoPage';
  mode: 'next' | 'prev' | 'first' | 'last' | 'page';
  pageId?: string;
}

export interface PlayAnimationAction extends ActionBase {
  type: 'playAnimation';
  nodeId: string;
  /** 留空表示播放该节点全部手动片段 */
  clipId?: string;
}

export interface StopAnimationAction extends ActionBase {
  type: 'stopAnimation';
  nodeId: string;
  clipId?: string;
  reset: boolean;
}

export interface ShowNodeAction extends ActionBase {
  type: 'show' | 'hide' | 'toggle';
  nodeId: string;
  effect: ShowEffect;
}

export interface SetVariableAction extends ActionBase {
  type: 'setVariable';
  name: string;
  op: 'set' | 'add' | 'toggle';
  value: string;
}

export interface PlayAudioAction extends ActionBase {
  type: 'playAudio';
  assetId: string;
  loop: boolean;
}

export interface StopAudioAction extends ActionBase {
  type: 'stopAudio';
}

export interface OpenUrlAction extends ActionBase {
  type: 'openUrl';
  url: string;
  newWindow: boolean;
}

export interface FullscreenAction extends ActionBase {
  type: 'fullscreen';
  exit: boolean;
}

export interface RestartAction extends ActionBase {
  type: 'restart';
}

export interface ResetPageAction extends ActionBase {
  type: 'resetPage';
}

/** 等待动作：暂停指定毫秒数后继续后续动作 */
export interface WaitAction extends ActionBase {
  type: 'wait';
  duration: number;
}

/** 条件分支动作：按条件执行 then 或 else 中的子动作 */
export interface BranchAction extends ActionBase {
  type: 'branch';
  condition: Condition;
  then: Action[];
  else: Action[];
}

export type Action =
  | GotoPageAction
  | PlayAnimationAction
  | StopAnimationAction
  | ShowNodeAction
  | SetVariableAction
  | PlayAudioAction
  | StopAudioAction
  | OpenUrlAction
  | FullscreenAction
  | RestartAction
  | ResetPageAction
  | WaitAction
  | BranchAction;

export interface Condition {
  variable: string;
  operator: 'eq' | 'neq' | 'gt' | 'lt' | 'gte' | 'lte' | 'truthy' | 'falsy';
  value: string;
}

export interface Interaction {
  id: Id;
  event: InteractionEvent;
  /** 仅 keyDown 事件使用，留空表示任意按键 */
  key?: string;
  actions: Action[];
  condition: Condition | null;
  enabled: boolean;
}

export type TransitionType =
  | 'none'
  | 'fade'
  | 'slideLeft'
  | 'slideRight'
  | 'slideUp'
  | 'slideDown'
  | 'push'
  | 'zoom'
  | 'flip'
  | 'wipe'
  | 'circle'
  | 'blinds'
  | 'cube'
  | 'chapter';

export interface PageTransition {
  type: TransitionType;
  duration: number;
  easing: EasingName;
  /** 旧页退出阶段占总时长的比例；缺省时取转场语义默认（TRANSITION_SPECS） */
  exitRatio?: number;
}

/** 判题节点的尝试 / 提示 / 揭示 / 计分行为（选择题、填空题、拖拽排序、连线配对共用） */
export interface QuizBehavior {
  /** 允许尝试次数 1..3；用尽后按 revealAnswer 揭示答案 */
  attempts: number;
  /** 三级提示阶梯文案（0..3 条，逐次揭示；每条 ≤60 字） */
  hints: string[];
  /** 答错后自动展示下一级提示；false 时由「提示」按钮触发 */
  autoHintAfterWrong: boolean;
  /** 提示扣分比例；缺省时用 game.scoring.hintPenalty */
  hintPenalty?: number;
  /** 用尽次数后揭示正确答案与解析 */
  revealAnswer: boolean;
  /** 本题积分权重（叠加到 basePoints 与连击倍率之外） */
  scoreWeight: number;
  /** 是否计分；false = 练习/投票题，只反馈不计分不计进度 */
  scored: boolean;
  /** 限时秒数，0 = 不限时 */
  timeLimitSec: number;
  /** 是否必答（1★ 完成度与正确率分母依据；false 为选做） */
  required: boolean;
  /** 答对后允许“再做一次”，再答不覆盖首答记录 */
  allowRetry: boolean;
  /** 覆盖节点文案（空串 = 沿用节点自身 correctText / wrongText / explanation） */
  correctText?: string;
  wrongText?: string;
  explanation?: string;
}

/** 页面级多动画按拍编排配置（缺省 = 沿用现有线性入场排布） */
export interface PageBeat {
  enabled: boolean;
  /** 同拍内相邻条目的错峰步长（毫秒） */
  staggerMs: number;
  /** 首屏（首拍）完成预算（毫秒）；超出时自动压缩步长与单段时长 */
  firstScreenBudgetMs: number;
  /** 退场单段时长相对入场的倍率 */
  exitAcceleration: number;
  /** 同拍最多错峰条目数，超出者共享最后一个起点 */
  maxStaggerItems?: number;
  /** 单段入场时长钳制范围（仅影响编排计算，不改写 clip.duration 存储值） */
  segmentMinMs?: number;
  segmentMaxMs?: number;
  /** 焦点节点（hero）：默认取本页首个有入场片段的节点 */
  heroNodeIds?: Id[];
}

/** 章节过场卡内容；transition.type === 'chapter' 时读取 */
export interface ChapterCard {
  enabled: boolean;
  index: string;
  total: string;
  title: string;
  subtitle: string;
  /** 转场本体之外章节卡额外停留的时间（毫秒） */
  holdMs: number;
}

export type GuidePosition = 'left' | 'right' | 'top' | 'bottom';
export interface GuideCharacter {
  id: Id;
  name: string;
  title: string;
  avatarKind: 'emoji' | 'icon' | 'image';
  /** emoji 字符、内置图标名，或图片资源 ID */
  avatar: string;
  accent: string;
  position: GuidePosition;
  /** 角色尺寸（设计像素） */
  size: number;
  expression: 'neutral' | 'happy' | 'thinking' | 'cheer';
}

export type GuideTrigger =
  | { kind: 'pageEnter' }
  | { kind: 'click'; nodeId?: Id; key?: string }
  | { kind: 'afterMs'; ms: number }
  | { kind: 'afterAnswer'; correct: boolean }
  | { kind: 'manual' };

export interface GuideStep {
  id: Id;
  trigger: GuideTrigger;
  text: string;
  emotion: 'neutral' | 'happy' | 'thinking' | 'cheer';
  /** 0 = 手动推进；>0 时实际停留 = 1000 + 220 × 字数 毫秒 */
  autoAdvanceMs: number;
  skippable: boolean;
  once: boolean;
  anchorNodeId?: Id;
}

/** 页面级引导配置：存在时覆盖 game.guide 的项目默认 */
export interface GuideConfig {
  enabled: boolean;
  characterId: string;
  steps: GuideStep[];
  bubbleSide: 'auto' | 'left' | 'right' | 'top' | 'bottom';
  yOffset: number;
}

export interface GuideSettings {
  enabled: boolean;
  defaultCharacter: GuideCharacter;
  characters: GuideCharacter[];
  bubble: {
    background: string;
    color: string;
    border: string;
    radius: number;
    maxWidth: number;
    fontSize: number;
  };
  /** 打字机速度（字/秒）；0 = 关闭逐字 */
  typingSpeed: number;
  skippable: boolean;
  hideOnPages: Id[];
}

export type SfxCueId =
  | 'correct'
  | 'wrong'
  | 'combo3'
  | 'combo6'
  | 'combo9'
  | 'levelUp'
  | 'star'
  | 'badge'
  | 'reveal'
  | 'hint'
  | 'click'
  | 'transition'
  | 'chapter'
  | 'timerTick'
  | 'timerEnd'
  | 'guide'
  | 'resultsOpen'
  | 'countdown'
  | 'skip'
  | 'complete'
  | 'unlock';

export interface SoundSettings {
  enabled: boolean;
  volume: number;
  mutedByDefault: boolean;
  /** 同 cue 节流（毫秒） */
  throttleMs: number;
  /** 复音上限；满员偷最低优先级中最旧的一个 */
  maxVoices: number;
  /** BGM 默认关闭 */
  music: { enabled: boolean; volume: number };
  /** 单条 cue 覆盖：仅存覆盖项 */
  cues: Partial<Record<SfxCueId, { enabled?: boolean; gain?: number; pitchSemitones?: number }>>;
  /** 模板专属音色方案 ID（见 shared/templateSfx）；缺省时只按主题预设映射 */
  preset?: string;
  unlockOnFirstGesture: boolean;
  persistPreference: boolean;
}

export type FeedbackIntensity = 'light' | 'medium' | 'heavy';
export interface FeedbackSettings {
  enabled: boolean;
  intensity: 'auto' | 'light' | 'heavy';
  particles: { enabled: boolean; maxActive: number; scale: number };
  floatText: { enabled: boolean; maxActive: number };
  elasticScale: boolean;
  /** 屏震默认关；开启后 shake = trauma² × 0.7 */
  screenShake: { enabled: boolean; maxOffsetPx: number; decayPerSec: number };
  flash: boolean;
  firstFeedbackBudgetMs: number;
  soundBudgetMs: number;
  visualBudgetMs: number;
  throttleMs: number;
  showFloatingXp: boolean;
}

export type MotionLevel = 'full' | 'calm' | 'off';
export interface MotionSettings {
  level: 'auto' | MotionLevel;
  respectSystem: boolean;
}

export type LeaderboardMode = 'off' | 'top3' | 'top5' | 'selfOnly';
export interface ClassroomSettings {
  leaderboard: LeaderboardMode;
  teamMode: boolean;
  teams: { id: Id; name: string }[];
  anonymousCode: boolean;
  accuracyFirst: boolean;
  timerByType: { conceptSec: number; calcSec: number; advancedSec: number };
  hostControls: boolean;
  projectionMode: boolean;
}

export type ThemePresetId = 'classroom' | 'playful' | 'calm' | 'contrast' | 'tech' | 'custom';
export interface ThemeSettings {
  preset: ThemePresetId;
  accent: string;
  accent2: string;
  surface: string;
  text: string;
  radius: number;
  hudStyle: 'pill' | 'card' | 'minimal';
  /** 动效强度 0..1.25；0 等同 off，>1 仅放大弹性与粒子（仍受上限约束） */
  motionIntensity: number;
}

/** 主题令牌：前 5 个内置预设由 themePresets.ts 给出，custom 由 ThemeSettings 显式覆盖生成 */
export interface ThemeTokens {
  accent: string;
  accent2: string;
  surface: string;
  text: string;
  radius: number;
  hudStyle: 'pill' | 'card' | 'minimal';
  contrast?: { textOnSurface: number; accentOnSurface: number };
}

export type PerfTier = 0 | 1 | 2 | 3;
export interface PerfInitialTierRules {
  maxHardwareConcurrency: number;
  maxDeviceMemoryGb: number;
  lowEndTier: PerfTier;
  perfLowTier: PerfTier;
  perfHighTier: PerfTier;
}
export interface PerfSettings {
  enabled: boolean;
  windowFrames: number;
  sampleEveryFrames: number;
  degradeSustainMs: number;
  recoverSustainMs: number;
  tierChangeCooldownMs: number;
  avgDegradeMs: number;
  p95DegradeMs: number;
  avgRecoverMs: number;
  initialTierRules: PerfInitialTierRules;
  tier1ResolutionScale: number;
  tier2ResolutionScale: number;
  tier3ResolutionScale: number;
  tier2ParticleFactor: number;
  tier3ParticleFactor: number;
  tier2FloatTextFactor: number;
  tier3FloatTextFactor: number;
  tier3MaxFps: number;
  filtersDisabledFromTier: PerfTier;
  projectionParticleFactor: number;
}

export interface ScoringSettings {
  basePoints: number;
  attemptScores: number[];
  hintPenalty: number;
  maxAttempts: number;
  defaultWeight: number;
  defaultRequired: boolean;
}

export interface ComboTier {
  threshold: number;
  multiplier: number;
}

export interface ComboSettings {
  enabled: boolean;
  tiers: ComboTier[];
  resetOnWrong: boolean;
  carryAcrossPages: boolean;
  xpMilestones: { threshold: number; xp: number }[];
  xpCapRatio: number;
}

export interface XpSettings {
  thresholds: number[];
  targetRatio: number;
  attemptFactors: number[];
  perQuestionMin: number;
  perQuestionMax: number;
  completionBonus: number;
  zeroAfterCompleted: boolean;
  roll: { baseSec: number; perDecadeSec: number; capSec: number };
}

export interface StarsSettings {
  enabled: boolean;
  requireAllRequired: boolean;
  twoStarAccuracy: number;
  threeStarAccuracy: number;
  threeStarNoHint: boolean;
}

export type BadgeCriterion =
  | { kind: 'completeAll' }
  | { kind: 'firstTryAccuracy'; min: number; minQuestions?: number }
  | { kind: 'firstTryStreak'; count: number }
  | { kind: 'comboPeak'; count: number }
  | { kind: 'noHintPerfect'; minQuestions?: number }
  | { kind: 'retryRecovery'; count: number }
  | { kind: 'scoreAtLeast'; points: number }
  | { kind: 'hintFreeChapter'; chapterId: Id }
  | { kind: 'levelAtLeast'; level: number };

export interface BadgeDefinition {
  id: Id;
  name: string;
  description: string;
  /** 内置图标名（src/shared/icons.ts 的 ICONS 键） */
  icon: string;
  criterion: BadgeCriterion;
  hidden?: boolean;
}

export interface BadgeSettings {
  enabled: boolean;
  items: BadgeDefinition[];
  toastMs: number;
  maxPerSession: number;
}

export interface LearningPathNode {
  id: Id;
  label: string;
  pageId: Id;
  required?: boolean;
}

export interface LearningPathSettings {
  enabled: boolean;
  nodes: LearningPathNode[];
  groupBy: 'chapter' | 'none';
  showLabels: boolean;
}

export interface HudGoalCard {
  enabled: boolean;
  title: string;
  points: string[];
  minutes: number;
  rewardPreview: string;
}

export interface HudSettings {
  enabled: boolean;
  position: 'top-left' | 'top-center' | 'top-right';
  showXp: boolean;
  showLevel: boolean;
  showScore: boolean;
  showCombo: boolean;
  showProgress: boolean;
  comboDisplay: 'chip' | 'flame';
  scale: number;
  hideOnCover: boolean;
  hidePages: Id[];
  goalCard: HudGoalCard;
}

export type ResultsActId = 'report' | 'stars' | 'xp' | 'cta';
export interface ResultsActSettings {
  id: ResultsActId;
  enabled: boolean;
  durationMs: number;
}

export interface ResultsSettings {
  enabled: boolean;
  trigger: 'end' | 'page' | 'manual';
  pageId?: Id;
  delayMs: number;
  acts: ResultsActSettings[];
  skippable: boolean;
  fullscreenCelebration: boolean;
  showScore: boolean;
  showAccuracy: boolean;
  showCombo: boolean;
  showTime: boolean;
  showWrongList: boolean;
  showBadges: boolean;
  autoOpenOnce: boolean;
  ctaText: string;
  ctaAction: 'restart' | 'nextPage' | 'none';
  scrimAlpha: number;
  reopenShortcut: string;
}

export interface GameSettings {
  enabled: boolean;
  version: 1;
  scoring: ScoringSettings;
  combo: ComboSettings;
  xp: XpSettings;
  stars: StarsSettings;
  badges: BadgeSettings;
  hud: HudSettings;
  learningPath: LearningPathSettings;
  results: ResultsSettings;
  guide: GuideSettings;
  sound: SoundSettings;
  feedback: FeedbackSettings;
  motion: MotionSettings;
  classroom: ClassroomSettings;
  theme: ThemeSettings;
  perf: PerfSettings;
}

export type QuestionNodeType = 'quizChoice' | 'fillBlank' | 'sortable' | 'matching';

/** 视图向游戏会话上报的一次判题结果 */
export interface OutcomeReport {
  nodeId: Id;
  pageId?: Id;
  nodeType?: QuestionNodeType;
  correct: boolean;
  attempt: number;
  firstTry: boolean;
  hintsUsed: number;
  revealed: boolean;
  scoreWeight?: number;
  scored?: boolean;
}

/** 页面级游戏化钩子：在对应 GameEvent 之后执行 */
export interface GameHook {
  id: Id;
  event: 'correct' | 'wrong' | 'levelUp' | 'sessionEnd' | 'pathComplete';
  enabled: boolean;
  condition: Condition | null;
  actions: Action[];
}

export interface PageBackground {
  type: 'solid' | 'gradient' | 'image';
  color: string;
  color2: string;
  angle: number;
  imageAssetId: string;
  imageFit: 'cover' | 'contain';
  overlayColor: string;
  overlayOpacity: number;
}

export interface NarrationConfig {
  assetId: string;
  autoplay: boolean;
  loop: boolean;
}

export interface Page {
  id: Id;
  name: string;
  background: PageBackground;
  nodes: SceneNode[];
  transition: PageTransition;
  interactions: Interaction[];
  notes: string;
  /** 自动翻页秒数，0 表示关闭 */
  autoAdvanceSec: number;
  narration: NarrationConfig | null;
  /** 多动画按拍编排配置；缺省 = 走现有线性入场排布 */
  beat?: PageBeat;
  /** 本页引导；存在时覆盖 game.guide 的默认角色与气泡设置 */
  guide?: GuideConfig;
  /** 章节过场卡内容；transition.type === 'chapter' 时读取 */
  chapter?: ChapterCard;
  /** 页面级游戏化钩子：在对应 GameEvent 之后执行 */
  gameHooks?: GameHook[];
}

export interface Asset {
  id: Id;
  name: string;
  kind: 'image' | 'audio';
  mime: string;
  dataUrl: string;
  width?: number;
  height?: number;
  size?: number;
}

export interface Variable {
  id: Id;
  name: string;
  initial: string;
}

export interface ProjectSettings {
  defaultTransition: PageTransition;
  /** 游戏化总开关；缺省 = 未启用。旧项目与现有测试夹具无需补字段 */
  game?: GameSettings;
}

export interface Project {
  schema: 'pixi-lowcode/v1';
  id: Id;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  canvas: {
    width: number;
    height: number;
  };
  pages: Page[];
  assets: Asset[];
  variables: Variable[];
  settings: ProjectSettings;
  templateId?: string;
}

/** 可编辑文档快照（不含资源与元信息），用于撤销重做 */
export interface ProjectDoc {
  name: string;
  description: string;
  canvas: Project['canvas'];
  pages: Page[];
  variables: Variable[];
  settings: ProjectSettings;
}

/** 导出 HTML 时可配置的播放选项 */
export interface ExportOptions {
  title: string;
  showControls: boolean;
  enableKeyboard: boolean;
  showProgress: boolean;
  loopPages: boolean;
  includeNotes: boolean;
}

/** 运行时从宿主页面读取的启动配置 */
export interface PlayerBootOptions {
  showControls: boolean;
  enableKeyboard: boolean;
  showProgress: boolean;
  loopPages: boolean;
  includeNotes: boolean;
  /** 预览模式：显示退出预览按钮 */
  previewMode?: boolean;
  /** 宿主自带头部退出控件时隐藏播放器内置的退出预览按钮 */
  hideExit?: boolean;
}
