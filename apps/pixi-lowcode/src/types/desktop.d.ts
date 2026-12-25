/**
 * 桌面端 preload 桥接的全局类型声明：浏览器环境 window.pixiDesktop 为 undefined。
 */
import type { DesktopBridge } from '../lib/fileBackend';

declare global {
  interface Window {
    /** Electron 桌面端 preload 注入的文件存储桥接 */
    pixiDesktop?: DesktopBridge;
  }
}

export {};
