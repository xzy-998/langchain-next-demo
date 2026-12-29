/**
 * 导出增强辅助纯函数：导出体积拆分与素材警告、iframe 嵌入代码、打印页（PDF）文档、
 * 逐页 PNG 文件名与导出大小格式化。全部逻辑不依赖 DOM，可在 Node 测试中直接运行。
 */

import { escapeHtml, utf8ByteLength } from '@/shared/exportHtml';
import { safeFileName } from '@/shared/format';
import type { Action, Asset, Page, Project, SceneNode } from '@/shared/types';

/** 导出文件总大小提醒阈值：4 MB（30 页长课件含大量交互动画，体积较 2 MB 基准上浮） */
export const EXPORT_TOTAL_WARN_BYTES = 4 * 1024 * 1024;
/** 单个素材大小提醒阈值：300 KB */
export const EXPORT_ASSET_WARN_BYTES = 300 * 1024;
/** 音频素材合计大小提醒阈值：1 MB */
export const EXPORT_AUDIO_WARN_BYTES = 1024 * 1024;

export const EMBED_DEFAULT_URL = 'pixi-demo.html';
export const EMBED_DEFAULT_WIDTH = 960;
export const EMBED_DEFAULT_HEIGHT = 540;
export const EMBED_MIN_WIDTH = 160;
export const EMBED_MAX_WIDTH = 3840;
export const EMBED_MIN_HEIGHT = 90;
export const EMBED_MAX_HEIGHT = 2160;

export interface ExportAssetSize {
  id: string;
  name: string;
  kind: 'image' | 'audio';
  bytes: number;
  used: boolean;
}

export interface ExportUnusedAsset {
  id: string;
  name: string;
  kind: 'image' | 'audio';
  bytes: number;
}

export interface ExportSizeBreakdown {
  /** 导出文件总字节数（含 HTML 外壳与运行时） */
  totalBytes: number;
  /** 播放运行时源码 UTF-8 字节数 */
  runtimeBytes: number;
  /** 项目 JSON 序列化字节数（含全部素材数据） */
  projectBytes: number;
  /** 图片素材合计字节数 */
  imageBytes: number;
  /** 音频素材合计字节数 */
  audioBytes: number;
  /** 其余开销：总大小减去运行时、项目数据与素材，负数归零 */
  otherBytes: number;
  assets: ExportAssetSize[];
  unusedAssets: ExportUnusedAsset[];
  warnings: string[];
}

/** 把字节数格式化为易读大小（KB / MB 保留一位小数） */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** 计算单个素材的近似字节数：优先按 dataUrl 长度，其次回退到 size 字段 */
function assetByteSize(asset: Asset): number {
  if (typeof asset.dataUrl === 'string' && asset.dataUrl.length > 0) {
    return utf8ByteLength(asset.dataUrl);
  }
  if (typeof asset.size === 'number' && Number.isFinite(asset.size) && asset.size > 0) {
    return Math.round(asset.size);
  }
  return 0;
}

/** 递归收集动作列表中的音频引用（条件分支的 then/else 也会展开） */
function collectActionAssetIds(actions: Action[] | undefined, used: Set<string>): void {
  if (!Array.isArray(actions)) return;
  for (const action of actions) {
    if (!action) continue;
    if (action.type === 'playAudio' && action.assetId) used.add(action.assetId);
    else if (action.type === 'branch') {
      collectActionAssetIds(action.then, used);
      collectActionAssetIds(action.else, used);
    }
  }
}

/** 递归检查节点及其分组子节点引用的素材 */
function collectNodeAssetIds(nodes: SceneNode[] | undefined, used: Set<string>): void {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    if (!node) continue;
    if (node.type === 'image' && node.assetId) used.add(node.assetId);
    if (Array.isArray(node.interactions)) {
      for (const interaction of node.interactions) {
        collectActionAssetIds(interaction?.actions, used);
      }
    }
    if (node.type === 'group') collectNodeAssetIds(node.children, used);
  }
}

/** 收集整个项目实际引用到的素材 ID */
function collectUsedAssetIds(project: Project): Set<string> {
  const used = new Set<string>();
  if (!Array.isArray(project.pages)) return used;
  for (const page of project.pages) {
    if (!page) continue;
    const background = page.background;
    if (background && background.imageAssetId) used.add(background.imageAssetId);
    if (page.narration && page.narration.assetId) used.add(page.narration.assetId);
    if (Array.isArray(page.interactions)) {
      for (const interaction of page.interactions) {
        collectActionAssetIds(interaction?.actions, used);
      }
    }
    collectNodeAssetIds(page.nodes, used);
  }
  return used;
}

/** 安全计算 JSON 序列化后的 UTF-8 字节数 */
function jsonByteLength(value: unknown): number {
  try {
    const text = JSON.stringify(value);
    return text ? utf8ByteLength(text) : 0;
  } catch {
    return 0;
  }
}

/**
 * 分析导出体积并生成素材警告。
 * exportHtml 会把 project.assets 原样序列化进 HTML，因此未被引用的素材也会计入体积。
 */
export function analyzeExportSize(project: Project, totalBytes: number, runtimeCode: string): ExportSizeBreakdown {
  const safeTotal = Number.isFinite(totalBytes) ? Math.max(0, totalBytes) : 0;
  const runtimeBytes = utf8ByteLength(typeof runtimeCode === 'string' ? runtimeCode : '');
  const projectBytes = jsonByteLength(project);
  const usedIds = collectUsedAssetIds(project);
  const assets: ExportAssetSize[] = [];
  const unusedAssets: ExportUnusedAsset[] = [];
  let imageBytes = 0;
  let audioBytes = 0;

  const projectAssets = Array.isArray(project?.assets) ? project.assets : [];
  for (const asset of projectAssets) {
    if (!asset) continue;
    const kind: 'image' | 'audio' = asset.kind === 'audio' ? 'audio' : 'image';
    const bytes = assetByteSize(asset);
    const name = asset.name || asset.id || '未命名素材';
    const used = usedIds.has(asset.id);
    if (kind === 'image') imageBytes += bytes;
    else audioBytes += bytes;
    assets.push({ id: asset.id, name, kind, bytes, used });
    if (!used) unusedAssets.push({ id: asset.id, name, kind, bytes });
  }

  const otherBytes = Math.max(0, Math.round(safeTotal - runtimeBytes - projectBytes - imageBytes - audioBytes));
  const warnings: string[] = [];

  if (safeTotal > EXPORT_TOTAL_WARN_BYTES) {
    warnings.push(
      `导出文件约 ${formatBytes(safeTotal)}，超过 ${formatBytes(EXPORT_TOTAL_WARN_BYTES)}，首次打开和分享时加载会变慢，建议压缩图片素材或删除未使用素材。`,
    );
  }

  for (const item of assets) {
    if (item.bytes > EXPORT_ASSET_WARN_BYTES) {
      warnings.push(`素材「${item.name}」约 ${formatBytes(item.bytes)}，体积偏大，建议压缩后再导出。`);
    }
  }

  if (unusedAssets.length > 0) {
    const names = unusedAssets.slice(0, 5).map((item) => item.name);
    const suffix = unusedAssets.length > 5 ? ' 等' : '';
    const unusedBytes = unusedAssets.reduce((sum, item) => sum + item.bytes, 0);
    warnings.push(
      `有 ${unusedAssets.length} 个素材未被页面引用（${names.join('、')}${suffix}，约 ${formatBytes(unusedBytes)}），仍会随项目一起打包，可删除以减小体积。`,
    );
  }

  if (audioBytes > EXPORT_AUDIO_WARN_BYTES) {
    warnings.push(
      `音频素材合计约 ${formatBytes(audioBytes)}，体积较大，建议缩短时长或降低音频码率，避免导出文件过大。`,
    );
  }

  return {
    totalBytes: safeTotal,
    runtimeBytes,
    projectBytes,
    imageBytes,
    audioBytes,
    otherBytes,
    assets,
    unusedAssets,
    warnings,
  };
}

export interface EmbedSnippetOptions {
  /** 导出 HTML 的访问地址或相对文件名，留空使用 pixi-demo.html */
  url?: string;
  /** 嵌入宽度（像素），默认 960，范围 160~3840 */
  width?: number;
  /** 嵌入高度（像素），默认 540，范围 90~2160 */
  height?: number;
  /** iframe 标题，同时用于无障碍说明 */
  title?: string;
  /** 是否允许全屏，默认 true */
  allowFullscreen?: boolean;
}

/** 把尺寸数值夹在合理范围内，非法数值回退到默认值 */
function clampEmbedDimension(value: number | undefined, fallback: number, min: number, max: number): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.round(Math.max(min, Math.min(max, numeric)));
}

/** 生成可直接粘贴到网页中的 iframe 嵌入代码 */
export function buildEmbedSnippet(options: EmbedSnippetOptions = {}): string {
  const urlText = typeof options.url === 'string' ? options.url.trim() : '';
  const url = urlText || EMBED_DEFAULT_URL;
  const width = clampEmbedDimension(options.width, EMBED_DEFAULT_WIDTH, EMBED_MIN_WIDTH, EMBED_MAX_WIDTH);
  const height = clampEmbedDimension(options.height, EMBED_DEFAULT_HEIGHT, EMBED_MIN_HEIGHT, EMBED_MAX_HEIGHT);
  const titleText = typeof options.title === 'string' ? options.title.trim() : '';
  const title = escapeHtml(titleText || '帧演演示');
  const fullscreen = options.allowFullscreen !== false;
  const fullscreenAttrs = fullscreen ? ' allow="fullscreen" allowfullscreen' : '';
  return (
    `<iframe src="${escapeHtml(url)}" width="${width}" height="${height}" title="${title}"` +
    ` style="border:0;max-width:100%"${fullscreenAttrs} loading="lazy"></iframe>`
  );
}

export interface PrintSheetPage {
  name: string;
  dataUrl: string;
}

export interface PrintSheetOptions {
  title: string;
  pages: PrintSheetPage[];
  /** 项目画布宽度，用于判断打印方向 */
  aspectWidth: number;
  aspectHeight: number;
}

/** 判断图片数据是否为可内嵌的 data:image/ 地址 */
function isPrintableImageData(dataUrl: unknown): dataUrl is string {
  return typeof dataUrl === 'string' && dataUrl.startsWith('data:image/');
}

/**
 * 生成可在新窗口直接打印或另存为 PDF 的完整 HTML 文档。
 * 每个页面渲染为一个 .print-sheet，工具栏仅在屏幕显示，脚本在图片加载完成后自动触发一次打印。
 */
export function buildPrintSheetHtml(options: PrintSheetOptions): string {
  const titleText = typeof options.title === 'string' ? options.title.trim() : '';
  const title = titleText || '帧演演示';
  const escapedTitle = escapeHtml(title);
  const pages = Array.isArray(options.pages) ? options.pages : [];

  const width = Number(options.aspectWidth);
  const height = Number(options.aspectHeight);
  const validAspect = Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;
  const orientation = validAspect && width < height ? 'portrait' : 'landscape';
  // 屏幕预览保持画布比例；数值来自项目画布，已限定为正数
  const aspectRatio = validAspect
    ? `${Math.round(width)} / ${Math.round(height)}`
    : `${EMBED_DEFAULT_WIDTH} / ${EMBED_DEFAULT_HEIGHT}`;

  const sheets = pages
    .map((page, index) => {
      const rawName = typeof page?.name === 'string' ? page.name.trim() : '';
      const pageName = rawName || `第 ${index + 1} 页`;
      const escapedName = escapeHtml(pageName);
      const content = isPrintableImageData(page?.dataUrl)
        ? `<img src="${escapeHtml(page.dataUrl)}" alt="${escapedName}" draggable="false">`
        : `<div class="print-placeholder"><strong>${escapedName}</strong><span>图片数据无效，无法打印该页</span></div>`;
      return `  <section class="print-sheet" aria-label="${escapedName}" data-page-index="${index + 1}">\n    ${content}\n  </section>`;
    })
    .join('\n');

  const emptyState =
    pages.length > 0
      ? `<div class="print-sheets">\n${sheets}\n</div>`
      : `<div class="print-empty">没有可打印的页面，请先在编辑器中添加页面后再导出。</div>`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="帧演工坊 · 打印预览">
<title>${escapedTitle}</title>
<style>
  @page { size: A4 ${orientation}; margin: 0; }
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #eef2ef; color: #16211f; font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", sans-serif; }
  .print-toolbar { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; padding: 10px 18px; background: #ffffff; border-bottom: 1px solid #dce5e0; }
  .print-toolbar-title { font-size: 14px; font-weight: 600; margin-right: 16px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .print-toolbar-actions { display: flex; align-items: center; flex: none; }
  .print-button { height: 32px; padding: 0 14px; border: 1px solid #c98f17; border-radius: 6px; background: #f4b740; color: #2a1c00; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
  .print-button:hover { background: #ffc552; }
  .print-toolbar-hint { margin-left: 12px; font-size: 12px; color: #6b7e79; }
  .print-sheets { padding: 16px; }
  .print-sheet { width: 100%; max-width: 1120px; aspect-ratio: ${aspectRatio}; margin: 0 auto 16px; padding: 12px; display: flex; align-items: center; justify-content: center; background: #ffffff; border: 1px solid #dce5e0; border-radius: 8px; box-shadow: 0 6px 18px rgba(14, 27, 28, 0.08); overflow: hidden; }
  .print-sheet:last-child { margin-bottom: 0; }
  .print-sheet img { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; object-fit: contain; }
  .print-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; color: #6b7e79; font-size: 13px; text-align: center; }
  .print-placeholder strong { margin-bottom: 6px; color: #16211f; font-size: 15px; }
  .print-empty { padding: 48px 24px; color: #6b7e79; font-size: 14px; text-align: center; }
  @media print {
    html, body { background: #ffffff; }
    .print-toolbar { display: none !important; }
    .print-sheets { padding: 0; }
    .print-sheet { width: 100%; max-width: none; height: 100vh; aspect-ratio: auto; margin: 0; padding: 0; border: none; border-radius: 0; box-shadow: none; break-after: page; page-break-after: always; }
    .print-sheet:last-child { break-after: auto; page-break-after: auto; }
  }
</style>
</head>
<body>
<header class="print-toolbar">
  <div class="print-toolbar-title">${escapedTitle}</div>
  <div class="print-toolbar-actions">
    <button type="button" class="print-button" onclick="window.print()">打印 / 另存为 PDF</button>
    <span class="print-toolbar-hint">共 ${pages.length} 页 · 在打印对话框中选择「另存为 PDF」即可保存</span>
  </div>
</header>
${emptyState}
<script>
  (function () {
    var printed = false;
    var started = false;
    var scheduled = false;
    function triggerPrint() {
      if (printed) return;
      printed = true;
      try {
        window.focus();
        window.print();
      } catch (error) {
        // 部分内嵌环境不支持自动打印，用户仍可点击上方按钮
      }
    }
    function schedulePrint() {
      if (scheduled) return;
      scheduled = true;
      window.setTimeout(triggerPrint, 120);
    }
    function ready() {
      if (started) return;
      started = true;
      var images = Array.prototype.slice.call(document.images || []);
      var total = images.length;
      if (total === 0) {
        schedulePrint();
        return;
      }
      var settled = 0;
      images.forEach(function (image) {
        var counted = false;
        function finishOne() {
          if (counted) return;
          counted = true;
          settled += 1;
          if (settled >= total) schedulePrint();
        }
        if (image.complete) finishOne();
        else {
          image.addEventListener('load', finishOne);
          image.addEventListener('error', finishOne);
        }
      });
      // 兜底：图片长时间未完成时也触发一次打印
      window.setTimeout(triggerPrint, 5000);
    }
    if (document.readyState === 'complete') ready();
    else {
      window.addEventListener('load', ready, { once: true });
      // 延迟兜底：避免部分宿主环境未派发 load 事件导致一直不触发打印
      window.setTimeout(ready, 1500);
    }
  })();
</script>
</body>
</html>
`;
}

/** 生成逐页 PNG 文件名：清洗标题 + 至少两位数序号 + .png */
export function buildPngFileName(title: string, index: number, total: number): string {
  const base = safeFileName(String(title ?? ''), 'pixi-demo');
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.floor(index)) : 0;
  const safeTotal = Number.isFinite(total) ? Math.max(1, Math.floor(total)) : 1;
  const digits = Math.max(2, String(Math.max(safeTotal, safeIndex + 1)).length);
  const ordinal = String(safeIndex + 1).padStart(digits, '0');
  return `${base}-${ordinal}.png`;
}
