/**
 * HTML 导出辅助：加载打包好的播放运行时、生成独立 HTML 并提供文件下载。
 */

import { buildExportHtml, utf8ByteLength } from '@/shared/exportHtml';
import { safeFileName } from '@/shared/format';
import type { ExportOptions, Project } from '@/shared/types';

let runtimeCache: string | null = null;
let runtimeCssCache: string | null = null;

/** 从站点静态目录读取播放运行时脚本源码（同一会话内缓存） */
export async function loadRuntimeCode(): Promise<string> {
  if (runtimeCache) return runtimeCache;
  const base = import.meta.env.BASE_URL || './';
  const url = `${base.endsWith('/') ? base : `${base}/`}runtime/pixi-lowcode-runtime.js`;
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('未找到播放运行时文件，请先执行 npm run build:runtime 重新构建');
  }
  const text = await response.text();
  if (!text || text.trim().length < 100) {
    throw new Error('播放运行时文件为空，请重新构建运行时');
  }
  runtimeCache = text;
  return text;
}

/** 从站点静态目录读取播放样式表源码（同一会话内缓存） */
export async function loadRuntimeCss(): Promise<string> {
  if (runtimeCssCache !== null) return runtimeCssCache;
  const base = import.meta.env.BASE_URL || './';
  const url = `${base.endsWith('/') ? base : `${base}/`}runtime/pixi-lowcode-runtime.css`;
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('未找到播放运行时样式文件，请先执行 npm run build:runtime 重新构建');
  }
  const text = await response.text();
  runtimeCssCache = text;
  return text;
}

export interface ExportResult {
  html: string;
  bytes: number;
}

/** 生成独立 HTML 文本并统计字节数 */
export async function exportProjectHtml(project: Project, options: ExportOptions): Promise<ExportResult> {
  const [runtimeCode, runtimeCss] = await Promise.all([loadRuntimeCode(), loadRuntimeCss()]);
  const html = buildExportHtml({ project, runtimeCode, runtimeCss, options });
  return { html, bytes: utf8ByteLength(html) };
}

/** 触发浏览器下载 HTML 文件 */
export function downloadHtmlFile(html: string, title: string): void {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFileName(title, 'pixi-demo')}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
