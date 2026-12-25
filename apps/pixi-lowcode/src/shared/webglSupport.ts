/**
 * WebGL 支持检测：在创建 PixiJS 应用前检查当前浏览器与设备是否具备可用的 WebGL 上下文，
 * 供编辑器舞台与演示播放器给出明确、可操作的兼容性提示。
 */

export type WebGLVersion = 'webgl2' | 'webgl';

export interface WebGLSupport {
  ok: boolean;
  version: WebGLVersion | null;
  message: string;
}

/** WebGL 不可用时展示给用户的统一说明 */
export const WEBGL_UNAVAILABLE_MESSAGE =
  '当前浏览器或设备未启用 WebGL，无法渲染 PixiJS 演示画面。请开启浏览器硬件加速、更新显卡驱动，或改用最新版 Chrome / Edge / Firefox 浏览器后重试。';

/** 检测 WebGL2 与 WebGL1 是否至少有一种可用，并释放探测用的临时上下文 */
export function detectWebGLSupport(): WebGLSupport {
  if (typeof document === 'undefined') {
    return { ok: false, version: null, message: WEBGL_UNAVAILABLE_MESSAGE };
  }
  let canvas: HTMLCanvasElement | null = null;
  try {
    canvas = document.createElement('canvas');
    const attributes: WebGLContextAttributes = { failIfMajorPerformanceCaveat: false };
    const webgl2 = canvas.getContext('webgl2', attributes);
    if (webgl2) {
      releaseProbeContext(webgl2);
      return { ok: true, version: 'webgl2', message: '' };
    }
    const webgl = canvas.getContext('webgl', attributes);
    if (webgl) {
      releaseProbeContext(webgl);
      return { ok: true, version: 'webgl', message: '' };
    }
  } catch {
    // 某些受限环境访问 getContext 会抛出异常，按不可用处理
  }
  return { ok: false, version: null, message: WEBGL_UNAVAILABLE_MESSAGE };
}

/** 主动释放探测阶段创建的临时 WebGL 上下文，避免占用浏览器的上下文配额 */
function releaseProbeContext(context: WebGLRenderingContext | WebGL2RenderingContext): void {
  try {
    const lose = context.getExtension('WEBGL_lose_context');
    lose?.loseContext();
  } catch {
    // 忽略释放失败
  }
}

/** 把任意初始化异常转换为对用户更友好的提示文本 */
export function describeRendererInitError(error: unknown): string {
  if (!detectWebGLSupport().ok) return WEBGL_UNAVAILABLE_MESSAGE;
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error.trim()) return error;
  return '渲染器初始化失败，请刷新页面后重试。';
}
