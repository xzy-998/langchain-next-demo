/**
 * 编辑器 Pixi 舞台：负责渲染当前页面场景、维护视图变换、时间线定位与单个动画片段预览。
 * 选择框、手柄与文本编辑等交互界面由 CanvasStage.vue 以 DOM 覆盖层实现。
 */

import { Application, BlurFilter, Container, Graphics, TexturePool } from 'pixi.js';
import { baseVisualOf, composeNodeState, evaluateClip, flattenNodes } from '@/shared/animation';
import type { AnimationClip, Page, Project, SceneNode } from '@/shared/types';
import { PageAnimator } from '@/runtime/animator';
import { buildPageScene, createSceneContext } from '@/runtime/scene';
import { TextureStore } from '@/runtime/textures';
import type { BuiltScene } from '@/runtime/types';
import { applyNodeState } from '@/runtime/viewUtils';

interface ClipPreviewRun {
  raf: number;
  node: SceneNode;
  clip: AnimationClip;
  elapsed: number;
  last: number;
  holdUntil: number;
}

export class EditorStage {
  private host: HTMLElement;
  private app: Application | null = null;
  private world: Container | null = null;
  private shadow: Graphics | null = null;
  private scene: BuiltScene | null = null;
  private animator: PageAnimator | null = null;
  private textures: TextureStore;
  private project: Project | null = null;
  private page: Page | null = null;

  private width = 1;
  private height = 1;
  private zoom = 1;
  private tx = 0;
  private ty = 0;

  private clipPreview: ClipPreviewRun | null = null;
  private destroyed = false;
  private ready = false;

  constructor(host: HTMLElement) {
    this.host = host;
    this.textures = new TextureStore([]);
  }

  /** 初始化 Pixi 应用并创建舞台图层 */
  async init(): Promise<void> {
    const rect = this.host.getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width || 960));
    this.height = Math.max(1, Math.round(rect.height || 600));
    const app = new Application();
    await app.init({
      width: this.width,
      height: this.height,
      background: '#e7eeea',
      antialias: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      autoDensity: true,
      preference: 'webgl',
      autoStart: false,
      sharedTicker: false,
    });
    if (this.destroyed) {
      try {
        app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true, context: true });
      } catch {
        // 初始化期间已销毁
      }
      return;
    }
    this.app = app;
    app.canvas.style.position = 'absolute';
    app.canvas.style.left = '0';
    app.canvas.style.top = '0';
    app.canvas.style.display = 'block';
    this.host.appendChild(app.canvas);
    this.shadow = new Graphics();
    this.shadow.filters = [new BlurFilter({ strength: 16, quality: 2 })];
    this.world = new Container();
    app.stage.addChild(this.shadow, this.world);
    this.ready = true;
    this.updateView();
    this.rebuildScene();
  }

  get isReady(): boolean {
    return this.ready;
  }

  /** 绑定项目与当前页面并重建场景 */
  setData(project: Project, page: Page): void {
    this.project = project;
    this.page = page;
    this.textures.setAssets(project.assets);
    this.rebuildScene();
  }

  /** 重建整页场景（节点结构、样式或内容变化时调用） */
  rebuildScene(): void {
    if (!this.ready || !this.app || !this.world || !this.project || !this.page) return;
    this.stopClipPreviewInternal(true);
    if (this.scene) {
      try {
        this.world.removeChild(this.scene.root);
      } catch {
        // 根容器可能已移除
      }
      this.scene.destroy();
      this.scene = null;
    }
    const project = this.project;
    const page = this.page;
    const scene = buildPageScene(
      createSceneContext(project, page, this.textures, true, null, () => this.render()),
    );
    this.scene = scene;
    this.animator = new PageAnimator(scene.views, page.nodes);
    this.world.addChild(scene.root);
    this.render();
  }

  /** 仅刷新节点基础变换（拖拽/缩放/旋转过程中使用，避免整页重建） */
  refreshNodes(nodeIds?: string[]): void {
    if (!this.scene) return;
    if (nodeIds && nodeIds.length > 0) {
      for (const id of nodeIds) {
        const view = this.scene.views.get(id);
        if (view) applyNodeState(view, composeNodeState(baseVisualOf(view.node)));
      }
    } else {
      for (const view of this.scene.views.values()) {
        applyNodeState(view, composeNodeState(baseVisualOf(view.node)));
      }
    }
    this.render();
  }

  /** 更新视图缩放与偏移，并按屏幕坐标重绘页面投影 */
  setView(zoom: number, tx: number, ty: number): void {
    this.zoom = zoom;
    this.tx = tx;
    this.ty = ty;
    this.updateView();
    this.render();
  }

  private updateView(): void {
    if (!this.world || !this.shadow || !this.app) return;
    this.world.scale.set(this.zoom, this.zoom);
    this.world.position.set(this.tx, this.ty);
    const canvas = this.project?.canvas ?? { width: 1920, height: 1080 };
    const w = canvas.width * this.zoom;
    const h = canvas.height * this.zoom;
    this.shadow.clear();
    this.shadow.roundRect(this.tx - 3, this.ty + 7, w + 6, h + 6, 4);
    this.shadow.fill({ color: '#0e1b1c', alpha: 0.22 });
  }

  /** 调整渲染尺寸（容器大小变化时调用） */
  resize(width: number, height: number): void {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    if (this.app && !this.destroyed) {
      this.app.renderer.resize(w, h);
      this.render();
    }
  }

  /** 立即重绘一帧 */
  render(): void {
    if (!this.app || this.destroyed) return;
    try {
      this.app.render();
    } catch {
      // 渲染期间资源可能已释放
    }
  }

  /** 时间线定位：还原页面进入动画在指定时刻的状态 */
  applyTimelineTime(timeMs: number): void {
    if (!this.animator) return;
    this.stopClipPreviewInternal(true);
    this.animator.seek(timeMs);
    this.render();
  }

  /** 清理时间线叠加状态，恢复页面基础外观 */
  clearTimelinePlayback(): void {
    if (!this.animator) return;
    this.stopClipPreviewInternal(true);
    this.animator.clearPlayback();
    this.render();
  }

  /**
   * 在画布上预览单个动画片段（不启动整页入场动画，仅驱动目标节点）。
   * 循环片段会持续播放，直到被新的预览替换或调用 stopClipPreview。
   */
  previewClip(nodeId: string, clipId: string): boolean {
    if (!this.page || !this.scene) return false;
    const node = flattenNodes(this.page.nodes).find((item) => item.id === nodeId);
    const clip = node?.animations.find((item) => item.id === clipId);
    if (!node || !clip) return false;
    this.stopClipPreviewInternal(true);
    this.animator?.clearPlayback();
    const run: ClipPreviewRun = {
      raf: 0,
      node,
      clip,
      elapsed: 0,
      last: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      holdUntil: 0,
    };
    this.clipPreview = run;
    const step = (now: number): void => {
      if (this.clipPreview !== run || this.destroyed) return;
      const dt = Math.max(0, Math.min(64, now - run.last));
      run.last = now;
      run.elapsed += dt;
      const evaluation = evaluateClip(run.clip, run.elapsed);
      const view = this.scene?.views.get(run.node.id);
      if (view) {
        applyNodeState(view, composeNodeState(baseVisualOf(run.node), evaluation.props));
        this.render();
      }
      if (evaluation.done) {
        if (run.holdUntil === 0) run.holdUntil = now + 650;
        if (now >= run.holdUntil) {
          this.stopClipPreviewInternal(true);
          return;
        }
      }
      run.raf = requestAnimationFrame(step);
    };
    run.raf = requestAnimationFrame(step);
    return true;
  }

  /** 停止片段预览并恢复节点基础外观 */
  stopClipPreview(): void {
    this.stopClipPreviewInternal(true);
  }

  private stopClipPreviewInternal(restore: boolean): void {
    const run = this.clipPreview;
    if (!run) return;
    this.clipPreview = null;
    try {
      cancelAnimationFrame(run.raf);
    } catch {
      // 忽略取消失败
    }
    if (restore && this.scene) {
      const view = this.scene.views.get(run.node.id);
      if (view) {
        applyNodeState(view, composeNodeState(baseVisualOf(view.node)));
        this.render();
      }
    }
  }

  /** 销毁舞台：停止预览、释放场景与 Pixi 应用 */
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopClipPreviewInternal(false);
    if (this.scene) {
      try {
        this.scene.destroy();
      } catch {
        // 忽略场景销毁异常
      }
      this.scene = null;
    }
    this.animator = null;
    this.textures.dispose();
    const app = this.app;
    this.app = null;
    this.world = null;
    this.shadow = null;
    if (app) {
      try {
        // 先清空全局纹理池，避免渲染器销毁时触发废弃滤镜系统响应 evict 而中断释放
        TexturePool.clear(true);
        app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true, context: true });
      } catch {
        // 忽略应用销毁异常
      }
    }
  }
}
