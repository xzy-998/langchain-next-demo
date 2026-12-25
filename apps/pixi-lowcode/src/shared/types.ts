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

export interface ButtonNode extends BaseNode {
  type: 'button';
  label: string;
  icon: string;
  iconPosition: 'left' | 'right';
  style: ButtonStyle;
  hoverEffect: ButtonHoverEffect;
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
  | 'cube';

export interface PageTransition {
  type: TransitionType;
  duration: number;
  easing: EasingName;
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
