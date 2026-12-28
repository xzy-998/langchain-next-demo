/**
 * 独立 HTML 导出：把项目数据、播放选项与打包好的 PixiJS 运行时内联进单个 HTML 文件，
 * 导出的文件不依赖网络、服务器或原开发环境，双击即可离线播放。
 */

import type { ExportOptions, PlayerBootOptions, Project } from './types';

export interface BuildExportInput {
  project: Project;
  runtimeCode: string;
  options: ExportOptions;
  /** 可选的播放样式（独立 CSS 文件内容），会内联到文档 head 的 style 标签中 */
  runtimeCss?: string;
}

/** 转义 HTML 文本节点与属性值 */
export function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 安全地把对象序列化进内联 script 标签，避免出现 </script> 截断与特殊行分隔符 */
export function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** 防止内联脚本源码中出现会提前闭合 script 标签的片段 */
function safeInlineScript(code: string): string {
  return code.replace(/<\/script/gi, '<\\/script');
}

/** 防止内联样式源码中出现会提前闭合 style 标签的片段 */
function safeInlineStyle(code: string): string {
  return code.replace(/<\/style/gi, '<\\/style');
}

/** 由导出选项生成运行时启动配置 */
export function toBootOptions(options: ExportOptions): PlayerBootOptions {
  return {
    showControls: options.showControls,
    enableKeyboard: options.enableKeyboard,
    showProgress: options.showProgress,
    loopPages: options.loopPages,
    includeNotes: options.includeNotes,
    previewMode: false,
  };
}

/** 生成自包含的独立 HTML 文档 */
export function buildExportHtml(input: BuildExportInput): string {
  const { project, runtimeCode, options } = input;
  if (!runtimeCode || !runtimeCode.trim()) {
    throw new Error('播放运行时尚未构建，请先执行 build:runtime 后再导出');
  }
  if (!project || !Array.isArray(project.pages)) {
    throw new Error('项目数据不完整，无法导出 HTML');
  }
  const title = options.title?.trim() || project.name?.trim() || '帧演演示';
  const bootOptions = toBootOptions(options);
  const projectPayload = safeJsonForScript(project);
  const optionsPayload = safeJsonForScript(bootOptions);
  const runtime = safeInlineScript(runtimeCode);
  const playerCss = input.runtimeCss && input.runtimeCss.trim() ? safeInlineStyle(input.runtimeCss) : '';
  const playerStyleTag = playerCss ? `\n<style id="plc-player-styles">${playerCss}</style>` : '';

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="generator" content="帧演工坊 · Pixi 演示工坊">
<meta name="format-detection" content="telephone=no">
<meta name="color-scheme" content="light">
<title>${escapeHtml(title)}</title>
<style>
  :root { color-scheme: light; }
  html, body { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; background: #0b1415; }
  body { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
  #plc-root { width: 100%; height: 100%; position: relative; }
  .plc-boot-fallback { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #dfeae6; font-size: 15px; letter-spacing: 0.04em; background: #0b1415; background-image: radial-gradient(ellipse at 50% 38%, #14282a 0%, #0b1415 70%); }
  .plc-boot-fallback-inner { text-align: center; padding: 32px; }
  .plc-boot-fallback-inner::before { content: ""; display: block; width: 42px; height: 42px; margin: 0 auto 18px; border: 3px solid rgba(244, 183, 64, 0.22); border-top-color: #f4b740; border-radius: 50%; animation: plc-boot-spin 0.9s linear infinite; }
  .plc-boot-fallback-inner::after { content: ""; display: block; width: 180px; height: 4px; max-width: 60vw; margin: 18px auto 0; border-radius: 999px; background: linear-gradient(90deg, transparent, #f4b740 35%, #ff8a5c 65%, transparent); background-size: 200% 100%; animation: plc-boot-bar 1.2s linear infinite; }
  .plc-boot-fallback-title { font-size: 24px; font-weight: 700; line-height: 1.35; margin-bottom: 10px; color: #f8fbff; text-shadow: 0 6px 24px rgba(0, 0, 0, 0.4); }
  .plc-boot-fallback-desc { color: #a9bfba; font-size: 14px; line-height: 1.8; }
  .plc-boot-error .plc-boot-fallback-inner::before, .plc-boot-error .plc-boot-fallback-inner::after { display: none; }
  .plc-boot-error .plc-boot-fallback-title { color: #ffb4a8; }
  @keyframes plc-boot-spin { to { transform: rotate(360deg); } }
  @keyframes plc-boot-bar { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  @media (prefers-reduced-motion: reduce) { .plc-boot-fallback-inner::before, .plc-boot-fallback-inner::after { animation: none; } }
</style>${playerStyleTag}
</head>
<body>
<div id="plc-root">
  <div class="plc-boot-fallback">
    <div class="plc-boot-fallback-inner">
      <div class="plc-boot-fallback-title">${escapeHtml(title)}</div>
      <div class="plc-boot-fallback-desc">正在准备演示内容…</div>
    </div>
  </div>
</div>
<noscript>
  <div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0b1415;color:#dfeae6;font-size:15px;padding:24px;text-align:center;">
    此演示需要启用浏览器 JavaScript 才能播放。
  </div>
</noscript>
<script id="plc-project" type="application/json">${projectPayload}</script>
<script id="plc-options" type="application/json">${optionsPayload}</script>
<script>${runtime}</script>
<script>
  (function () {
    function showError(message) {
      var root = document.getElementById('plc-root');
      if (!root) return;
      root.innerHTML = '<div class="plc-boot-fallback plc-boot-error"><div class="plc-boot-fallback-inner">' +
        '<div class="plc-boot-fallback-title">演示无法启动</div>' +
        '<div class="plc-boot-fallback-desc">' + message + '</div></div></div>';
    }
    try {
      if (!window.PixiLowcode || typeof window.PixiLowcode.boot !== 'function') {
        showError('播放运行时未正确加载，请重新导出该文件。');
        return;
      }
      window.PixiLowcode.boot();
    } catch (error) {
      showError('请更换支持 WebGL 的现代浏览器（Chrome、Edge、Safari 或 Firefox）后重试。');
      if (window.console && window.console.error) window.console.error(error);
    }
  })();
</script>
</body>
</html>
`;
}

/** 计算字符串的 UTF-8 字节数（用于展示导出文件大小） */
export function utf8ByteLength(text: string): number {
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(text).length;
  return unescape(encodeURIComponent(text)).length;
}
