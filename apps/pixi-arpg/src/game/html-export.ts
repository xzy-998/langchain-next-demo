import type { GameConfig } from './types.ts';
import { isValidGameId, normalizeGameConfig } from './schema.ts';

// 转义需要写入 HTML 文本或属性的特殊字符。
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 将 24 位整数颜色转换为 #rrggbb 文本。
function hexColor(value: number): string {
  return `#${Math.max(0, Math.min(0xffffff, Math.round(value))).toString(16).padStart(6, '0')}`;
}

export interface HtmlExportResult {
  fileName: string;
  bytes: number;
}

// 组装独立运行 HTML，将配置与内联引擎脚本合成为单文件。
export function buildStandaloneHtml(config: GameConfig, engine: string): string {
  const normalized = normalizeGameConfig(config);
  const configJson = JSON.stringify(normalized)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const engineCode = engine.replace(/<\/script/gi, '<\\/script');
  const title = escapeHtml(normalized.meta.title || '余烬裂隙');
  const mark = escapeHtml((normalized.meta.title || '烬').slice(0, 1));
  const bg = hexColor(normalized.theme.background);
  const accent = hexColor(normalized.theme.accent);
  const accentBright = hexColor(normalized.theme.accentBright);
  const tip = escapeHtml(`正在点燃${normalized.meta.title || '裂隙'}之火…`);
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
    <meta name="theme-color" content="${bg}" />
    <title>${title}</title>
    <style>
      :root { color-scheme: dark; }
      * { box-sizing: border-box; }
      html, body, #app { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; background: ${bg}; }
      body { font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif; color: #f4ecd9; -webkit-font-smoothing: antialiased; user-select: none; }
      canvas { display: block; }
      .boot { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 45%, #141a2b 0%, ${bg} 68%); }
      .boot-mark { width: 64px; height: 64px; line-height: 60px; text-align: center; font-family: "STKaiti", "KaiTi", serif; font-size: 34px; color: #1a1208; background: ${accent}; transform: rotate(45deg); border: 2px solid ${accentBright}; box-shadow: 0 0 32px ${accent}88; }
      .boot-title { margin-top: 38px; font-family: "STKaiti", "KaiTi", serif; font-size: 34px; letter-spacing: 10px; color: ${accent}; }
      .boot-tip { margin-top: 12px; font-size: 13px; letter-spacing: 3px; color: #8f9bb3; }
      .rotate-hint { display: none; position: fixed; left: 50%; top: 14px; z-index: 30; transform: translateX(-50%); padding: 7px 14px; border: 1px solid ${accent}66; border-radius: 999px; background: rgba(8, 12, 20, 0.82); color: ${accentBright}; font-size: 12px; letter-spacing: 0.5px; white-space: nowrap; pointer-events: none; }
      @media (orientation: portrait) and (pointer: coarse) { .rotate-hint { display: block; } }
    </style>
  </head>
  <body>
    <div id="app"><div class="boot"><div class="boot-mark">${mark}</div><div class="boot-title">${title}</div><div class="boot-tip">${tip}</div></div></div>
    <script>window.__EMBER_RIFT_CONFIG__ = ${configJson};</script>
    <script>${engineCode}</script>
  </body>
</html>
`;
}

// 将指定配置与完整引擎打包为单文件 HTML 并触发浏览器下载。
export async function exportGameHtml(config: GameConfig): Promise<HtmlExportResult> {
  const engine = (await import('virtual:standalone-engine')).default;
  const normalized = normalizeGameConfig(config);
  const html = buildStandaloneHtml(normalized, engine);
  const safeId = isValidGameId(normalized.meta.id) ? normalized.meta.id : 'game';
  const fileName = `${safeId}.html`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1800);
  return { fileName, bytes: blob.size };
}
