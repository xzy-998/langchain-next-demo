/**
 * 运行时节点视图公共接口约定：每个节点类型生成一个 NodeView，
 * 统一管理外层展示槽（显隐过渡）、节点变换根容器与本地内容容器。
 */

import type { Container } from 'pixi.js';
import type { ComposedNodeState } from '@/shared/animation';
import type { HotspotNode, Page, Project, SceneNode } from '@/shared/types';
import type { TextureStore } from './textures';

export interface RuntimeHooks {
  /** 点击热点时显示提示气泡 */
  showHotspotTip: (node: HotspotNode, view: NodeView) => void;
  /** 写入项目变量（用于选择题等内置交互） */
  setVariable: (name: string, value: string) => void;
  /** 读取当前全部项目变量（文本模板插值等使用） */
  getVariables?: () => Record<string, string>;
  /** 获取绝对定位覆盖舞台的 DOM 输入层，pointer-events:none */
  getOverlayHost?: () => HTMLElement | null;
  /** 获取最近一次自适应缩放后的设计坐标→舞台 CSS 像素变换 */
  getStageTransform?: () => { scale: number; offsetX: number; offsetY: number };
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
  /** 滤镜与遮罩的内部缓存状态 */
  visuals?: NodeViewVisualState;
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
