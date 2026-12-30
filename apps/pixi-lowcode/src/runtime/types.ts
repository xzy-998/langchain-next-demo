/**
 * 运行时节点视图公共接口约定：每个节点类型生成一个 NodeView，
 * 统一管理外层展示槽（显隐过渡）、节点变换根容器与本地内容容器。
 */

import type { Container } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import type { GameEvent } from './gameState';
import type { HotspotNode, OutcomeReport, Page, Project, SceneNode, ScoringSettings } from '@/shared/types';
import type { TextureStore } from './textures';

export interface RuntimeHooks {
  /** 点击热点时显示提示气泡（可选覆盖文案用于「找一找」模式的找到 / 干扰反馈） */
  showHotspotTip: (node: HotspotNode, view: NodeView, text?: string) => void;
  /** 「找一找」模式找到目标点时登记发现进度（由播放器更新计数、写变量并判定全部找到） */
  hotspotFound?: (node: HotspotNode) => void;
  /** 写入项目变量（用于选择题等内置交互） */
  setVariable: (name: string, value: string) => void;
  /** 将项目变量恢复为初始值（选择题“再做一次”等重置场景使用） */
  resetVariable?: (name: string) => void;
  /** 读取当前全部项目变量（文本模板插值等使用） */
  getVariables?: () => Record<string, string>;
  /** 获取绝对定位覆盖舞台的 DOM 输入层，pointer-events:none */
  getOverlayHost?: () => HTMLElement | null;
  /** 获取最近一次自适应缩放后的设计坐标→舞台 CSS 像素变换 */
  getStageTransform?: () => { scale: number; offsetX: number; offsetY: number };
  /** 请求播放器按当前视图状态刷新读屏摘要（答题反馈、标签页切换等） */
  requestAccessibleRefresh?: () => void;
  /** 判题节点向游戏会话上报一次结果（未启用游戏化时播放器忽略） */
  reportOutcome?: (report: OutcomeReport) => void;
  /** 判题节点提示已揭示：累计提示次数并派发 questionHint 事件（未启用游戏化时播放器忽略） */
  hintUsed?: (nodeId: string) => void;
  /** 读取全局计分配置（game.scoring），未启用游戏化或缺失时返回 null */
  getGameScoring?: () => ScoringSettings | null;
  /** 视图产生的交互事件（buttonPress / reveal / timerTick / timerEnd）派发到游戏会话 */
  dispatchEvent?: (event: GameEvent) => void;
  /** 标记当前页某个互动节点已完成（探索完成度 explore.* 与继续门禁共用） */
  markActivityDone?: (nodeId: string) => void;
  /** 按页面 ID 显式跳转（回看讲解页 / 检查点复习页 / 两轮投票进入下一轮使用，不经过继续门禁） */
  gotoPage?: (pageId: string) => boolean;
}

export interface SceneBuildContext {
  project: Project;
  page: Page;
  textures: TextureStore;
  /** 编辑器模式：隐藏节点半透明展示、不绑定交互、特效显示占位框 */
  editorMode: boolean;
  hooks: RuntimeHooks | null;
  /** 请求宿主立即重绘一帧（用于纹理异步加载完成或暂停状态下的状态更新） */
  requestRender: () => void;
  /** 读取系统“减少动效”偏好，供内置组件跳过持续动画与过渡 */
  reducedMotion?: () => boolean;
}

export interface NodeView {
  node: SceneNode;
  /** 外层展示槽：承担显示/隐藏过渡（透明度、位移、缩放），不与节点基础属性冲突 */
  slot: Container;
  /** 节点变换根容器：位置、旋转、缩放、斜切、透明度与动画叠加作用于此 */
  root: Container;
  /** 本地内容容器：坐标系为 (0,0)-(width,height)，滤镜与擦除遮罩作用于此 */
  content: Container;
  editorMode: boolean;
  /** 动画合成状态变化时的更新回调（驱动打字机、图表展开、进度条等专用进度） */
  update?: (state: ComposedNodeState) => void;
  /** 每帧回调（毫秒增量），驱动热点脉冲、翻转卡片、计时器与粒子特效 */
  tick?: (dtMs: number) => void;
  /** 是否仍有需要逐帧推进的持续动画（热点脉冲、翻转中、粒子运行、计时器运行等），供播放器在完全静止时暂停渲染循环 */
  isBusy?: () => boolean;
  /** 页面进入回调：重置并启动页面级内部状态 */
  onEnter?: () => void;
  /** 页面离开回调：停止定时器与粒子等 */
  onLeave?: () => void;
  /** 被“显示”动作或点击重新触发内部动画（如粒子重新喷发） */
  restart?: () => void;
  /** 变量变化后刷新视图内部显示（文本插值等） */
  refresh?: () => void;
  /** 显示/隐藏动作同步通知（DOM 叠加层如填空题需要同步显隐） */
  setVisible?: (visible: boolean) => void;
  /** 返回当前视图状态下需播报的文本（答题反馈、标签页当前内容等），供读屏摘要覆盖静态配置 */
  accessibleText?: () => string[];
  /** 键盘作答：返回 true 表示该按键已被视图消费（选择题数字键选择、回车提交等） */
  handleKey?: (key: string) => boolean;
  /** 滤镜与遮罩的内部缓存状态 */
  visuals?: NodeViewVisualState;
  /** 游戏化弹性缩放系数（由 JuiceFx 写入；applyNodeState 与 root.scale 相乘，缺省 1） */
  fxScale?: number;
  /** 导出视图内部快照（学生画板笔画、游戏壳进度等，用于复盘存档与测试） */
  exportSnapshot?: () => unknown;
  /** 释放该视图持有的额外资源 */
  dispose?: () => void;
}

export interface NodeViewVisualState {
  filtersAttached: boolean;
  filterSignature: string;
  blurFilter: import('pixi.js').BlurFilter | null;
  colorFilter: import('pixi.js').ColorMatrixFilter | null;
  wipeMask: import('pixi.js').Graphics | null;
  wipeAttached: boolean;
  lastWipe: number;
}

export interface BuiltScene {
  root: Container;
  views: Map<string, NodeView>;
  orderedViews: NodeView[];
  destroy: () => void;
}
