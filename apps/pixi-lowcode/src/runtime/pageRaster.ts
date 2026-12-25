/**
 * 页面栅格化：使用独立的 PixiJS 离屏应用把指定页面渲染为 PNG DataURL。
 * 供演讲者视图的当前页/下一页预览，以及编辑器导出 PDF、逐页图片复用。
 */

import { Application, TexturePool } from 'pixi.js';
import { releaseSharedPixiPools } from './pixiPools';
import type { Page, Project, SceneNode } from '@/shared/types';
import { interpolateText } from '@/shared/templateText';
import { buildPageScene, createSceneContext } from './scene';
import { TextureStore } from './textures';
import { detectWebGLSupport } from '@/shared/webglSupport';

export interface PageRasterOptions {
  /** 输出图片宽度（像素），高度按项目画布比例计算；默认 1280 */
  width?: number;
  /** 动态文本求值所用的变量表，未提供时使用项目变量初始值 */
  variables?: Record<string, string>;
  /** 单次纹理等待超时（毫秒） */
  timeoutMs?: number;
}

/** 构造未提供时使用的项目变量初始值表 */
function initialVariables(project: Project): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const variable of project.variables) variables[variable.name] = variable.initial ?? '';
  return variables;
}

/** 把动态文本中的 {{表达式}} 替换为当前变量值，避免静态导出出现花括号模板 */
function prepareNodesForRaster(nodes: SceneNode[], variables: Record<string, string>): SceneNode[] {
  return nodes.map((node) => {
    if (node.type === 'text' && node.text.includes('{{')) {
      return { ...node, text: interpolateText(node.text, variables) };
    }
    if (node.type === 'group') {
      return { ...node, children: prepareNodesForRaster(node.children, variables) };
    }
    return node;
  });
}

/** 递归判断页面内（含分组子节点）是否存在动态文本模板 */
function containsTemplate(nodes: SceneNode[]): boolean {
  return nodes.some((node) => {
    if (node.type === 'text' && node.text.includes('{{')) return true;
    if (node.type === 'group') return containsTemplate(node.children);
    return false;
  });
}

function preparePage(page: Page, variables: Record<string, string>): Page {
  if (!containsTemplate(page.nodes)) return page;
  return { ...page, nodes: prepareNodesForRaster(page.nodes, variables) };
}

/**
 * 按页面索引批量渲染为 PNG DataURL（与传入顺序一致）。
 * 页面越界时返回空字符串，不中断其余页面导出。
 */
export async function renderProjectPages(
  project: Project,
  pageIndexes: number[],
  options: PageRasterOptions = {},
): Promise<string[]> {
  if (pageIndexes.length === 0) return [];
  const support = detectWebGLSupport();
  if (!support.ok) throw new Error(support.message);

  const canvasWidth = Math.max(1, project.canvas.width);
  const canvasHeight = Math.max(1, project.canvas.height);
  const width = Math.max(160, Math.round(options.width ?? 1280));
  const height = Math.max(90, Math.round((width * canvasHeight) / canvasWidth));
  const variables = { ...initialVariables(project), ...(options.variables ?? {}) };
  const timeoutMs = options.timeoutMs ?? 4000;

  const app = new Application();
  await app.init({
    width,
    height,
    background: '#0b1415',
    antialias: true,
    autoDensity: false,
    resolution: 1,
    preference: 'webgl',
    autoStart: false,
    sharedTicker: false,
    preserveDrawingBuffer: true,
  });

  const textures = new TextureStore(project.assets);
  const results: string[] = [];
  try {
    for (const pageIndex of pageIndexes) {
      const page = project.pages[pageIndex];
      if (!page) {
        results.push('');
        continue;
      }
      // 使用与真实播放一致的展示模式构建静态帧：尊重初始隐藏节点、真实题型顺序与动态文本
      const scene = buildPageScene(
        createSceneContext(project, preparePage(page, variables), textures, false, null, () => {}),
      );
      // 初始化各视图的页面进入状态并推进一帧，使粒子、计时器与翻牌等处于可展示的初始画面
      for (const view of scene.orderedViews) {
        try {
          view.onEnter?.();
        } catch {
          // 单个视图进入异常不影响整页导出
        }
      }
      for (const view of scene.orderedViews) {
        try {
          view.tick?.(32);
        } catch {
          // 单个视图推进异常不影响整页导出
        }
      }
      const scale = width / canvasWidth;
      scene.root.scale.set(scale, scale);
      app.stage.addChild(scene.root);
      // 多轮等待纹理加载并重绘，确保图片、图标与渐变都已上传
      for (let round = 0; round < 3; round += 1) {
        await textures.whenSettled(timeoutMs);
        await new Promise<void>((resolve) => setTimeout(resolve, 24));
        app.renderer.render({ container: app.stage });
      }
      results.push(app.canvas.toDataURL('image/png'));
      app.stage.removeChild(scene.root);
      scene.destroy();
    }
  } finally {
    textures.dispose();
    try {
      TexturePool.clear(true);
      app.destroy({ removeView: true }, { children: true, texture: true, textureSource: true, context: true });
    } catch {
      // 忽略离屏应用销毁异常
    }
    releaseSharedPixiPools();
  }
  return results;
}

/** 渲染单页 PNG DataURL 的便捷方法 */
export async function renderProjectPage(
  project: Project,
  pageIndex: number,
  options: PageRasterOptions = {},
): Promise<string> {
  const [url] = await renderProjectPages(project, [pageIndex], options);
  return url ?? '';
}
