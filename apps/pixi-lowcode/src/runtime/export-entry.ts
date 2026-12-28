/**
 * 独立 HTML 导出的入口：提供全局 PixiLowcode.boot()，从内联脚本读取项目数据与播放选项并启动播放器。
 */

import { normalizeProject } from '@/shared/validation';
import type { PlayerBootOptions } from '@/shared/types';
import { mountPlayer, PresentationPlayer } from './player';

export { mountPlayer, PresentationPlayer };
export type { PlayerMountOptions } from './player';

export const RUNTIME_VERSION = '1.0.0';

function readJsonScript(id: string): unknown {
  const el = document.getElementById(id);
  if (!el || !el.textContent) return null;
  try {
    return JSON.parse(el.textContent);
  } catch {
    return null;
  }
}

function showBootError(root: HTMLElement, message: string): void {
  root.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'plc-boot-fallback plc-boot-error';
  const inner = document.createElement('div');
  inner.className = 'plc-boot-fallback-inner';
  const title = document.createElement('div');
  title.className = 'plc-boot-fallback-title';
  title.textContent = '演示无法启动';
  const desc = document.createElement('div');
  desc.className = 'plc-boot-fallback-desc';
  desc.textContent = message;
  inner.appendChild(title);
  inner.appendChild(desc);
  wrap.appendChild(inner);
  root.appendChild(wrap);
}

/** 读取宿主页面内联配置并启动演示，返回播放器实例 */
export async function boot(): Promise<PresentationPlayer | null> {
  if (typeof document === 'undefined') return null;
  const root = document.getElementById('plc-root');
  if (!root) return null;
  try {
    const rawProject = readJsonScript('plc-project');
    if (!rawProject) {
      showBootError(root, '未找到演示内容数据，请重新导出该文件。');
      return null;
    }
    const project = normalizeProject(rawProject);
    const rawOptions = (readJsonScript('plc-options') ?? {}) as Partial<PlayerBootOptions>;
    const options: PlayerBootOptions = {
      showControls: rawOptions.showControls !== false,
      enableKeyboard: rawOptions.enableKeyboard !== false,
      showProgress: rawOptions.showProgress !== false,
      loopPages: !!rawOptions.loopPages,
      includeNotes: rawOptions.includeNotes !== false,
      previewMode: false,
    };
    root.innerHTML = '';
    return await mountPlayer({ project, options, container: root });
  } catch (error) {
    showBootError(root, '请更换支持 WebGL 的现代浏览器（Chrome、Edge、Safari 或 Firefox）后重试。');
    if (typeof console !== 'undefined' && console.error) console.error(error);
    return null;
  }
}
