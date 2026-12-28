<script setup lang="ts">
/**
 * 导出独立 HTML 弹窗：配置导出选项、实时生成单文件 HTML 预览与体积统计，
 * 支持下载、新窗口打开、PDF/逐页 PNG 导出与 iframe 嵌入代码复制。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { vFieldLabels } from '@/lib/fieldLabels';
import NumberInput from '@/components/ui/NumberInput.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { DEFAULT_EXPORT_OPTIONS } from '@/shared/defaults';
import { safeFileName } from '@/shared/format';
import { downloadHtmlFile, exportProjectHtml, loadRuntimeCode, loadRuntimeCss } from '@/lib/exportProject';
import {
  EMBED_DEFAULT_HEIGHT,
  EMBED_DEFAULT_WIDTH,
  EMBED_MAX_HEIGHT,
  EMBED_MAX_WIDTH,
  EMBED_MIN_HEIGHT,
  EMBED_MIN_WIDTH,
  EXPORT_TOTAL_WARN_BYTES,
  analyzeExportSize,
  buildEmbedSnippet,
  buildPngFileName,
  buildPrintSheetHtml,
  formatBytes as formatExportSize,
  type ExportSizeBreakdown,
} from '@/lib/exportExtras';
import { renderProjectPages } from '@/runtime/pageRaster';
import { validateGameSettings } from '@/shared/validation';
import type { ExportOptions } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

const options = ref<ExportOptions>({
  ...DEFAULT_EXPORT_OPTIONS,
  title: store.project?.name ?? '未命名演示',
  includeNotes: false,
});
const html = ref('');
const bytes = ref(0);
const sizeBreakdown = ref<ExportSizeBreakdown | null>(null);
const generating = ref(false);
const genError = ref('');
const previewKey = ref(0);
const exportingPdf = ref(false);
const exportingPng = ref(false);
const embedCodeEl = ref<HTMLTextAreaElement | null>(null);
let regenTimer: number | null = null;
let blobUrl: string | null = null;
let requestSeq = 0;

const project = computed(() => store.project);

const stats = computed(() => {
  const p = project.value;
  if (!p) return { pages: 0, nodes: 0, images: 0, audio: 0 };
  let nodes = 0;
  for (const page of p.pages) nodes += page.nodes.length;
  return {
    pages: p.pages.length,
    nodes,
    images: p.assets.filter((asset) => asset.kind === 'image').length,
    audio: p.assets.filter((asset) => asset.kind === 'audio').length,
  };
});

/** 任意导出任务进行中时禁用 PDF / PNG 按钮，避免并发渲染互相干扰 */
const busyExport = computed(() => generating.value || exportingPdf.value || exportingPng.value);

/** 项目数据展示值：projectBytes 含素材序列化，界面按非素材部分展示避免重复计入 */
const projectDataBytes = computed(() => {
  const b = sizeBreakdown.value;
  if (!b) return 0;
  return Math.max(0, b.projectBytes - b.imageBytes - b.audioBytes);
});

/** 估算可压缩比例：内联运行时与资源均为文本/Base64 */
/** 单项体积占导出总计的百分比（用于体积分析条形图；非零项至少保留 2% 可见宽度） */
function sizeShare(value: number): number {
  const total = sizeBreakdown.value?.totalBytes ?? 0;
  if (total <= 0) return 0;
  return Math.max(value > 0 ? 2 : 0, Math.min(100, Math.round((value / total) * 100)));
}

/** 导出体积占单文件上限的百分比（用于上限用量条与接近上限提示） */
const sizeUsagePercent = computed(() => {
  const breakdown = sizeBreakdown.value;
  if (!breakdown || EXPORT_TOTAL_WARN_BYTES <= 0) return 0;
  return Math.round((breakdown.totalBytes / EXPORT_TOTAL_WARN_BYTES) * 100);
});

const sizeHint = computed(() => {
  if (bytes.value <= 0) return '';
  const b = sizeBreakdown.value;
  if (!b) return `当前导出文件约 ${formatExportSize(bytes.value)}，包含播放运行时、全部项目数据与内嵌素材。`;
  return `当前导出文件约 ${formatExportSize(bytes.value)}，包含播放运行时、全部项目数据与内嵌素材：运行时 ${formatExportSize(b.runtimeBytes)}、项目 ${formatExportSize(projectDataBytes.value)}、图片 ${formatExportSize(b.imageBytes)}、音频 ${formatExportSize(b.audioBytes)}、其他 ${formatExportSize(b.otherBytes)}。`;
});

/** 当前项目是否启用游戏化：启用后在导出选项下方展示只读说明条 */
const gameEnabled = computed(() => project.value?.settings?.game?.enabled === true);

/** 游戏化配置校验结果：只读提示条展示告警与错误数量，不阻止导出 */
const gameIssues = computed(() => {
  const p = project.value;
  if (!p) return [];
  return validateGameSettings(p);
});

/** 游戏化配置中的错误条数（引用缺失或唯一性冲突） */
const gameErrorCount = computed(() => gameIssues.value.filter((issue) => issue.level === 'error').length);

/** 默认嵌入地址：按导出标题生成安全文件名 */
const defaultEmbedUrl = computed(
  () => `${safeFileName(options.value.title.trim() || store.project?.name || 'pixi-demo', 'pixi-demo')}.html`,
);
const embedUrl = ref(defaultEmbedUrl.value);
const embedWidth = ref(EMBED_DEFAULT_WIDTH);
const embedHeight = ref(EMBED_DEFAULT_HEIGHT);
let embedUrlTouched = false;

/** 用户未手动修改嵌入地址时，随标题变化同步默认文件名 */
watch(defaultEmbedUrl, (next) => {
  if (!embedUrlTouched) embedUrl.value = next;
});

/** 实时生成 iframe 嵌入代码 */
const embedSnippet = computed(() =>
  buildEmbedSnippet({
    url: embedUrl.value,
    width: embedWidth.value,
    height: embedHeight.value,
    title: options.value.title.trim() || store.project?.name || '帧演演示',
    allowFullscreen: true,
  }),
);

/** 记录用户手动编辑嵌入地址 */
function onEmbedUrlInput(value: string): void {
  embedUrlTouched = true;
  embedUrl.value = value;
}

async function generate(showToastError = true): Promise<boolean> {
  const p = store.snapshotProject();
  if (!p) return false;
  const seq = (requestSeq += 1);
  generating.value = true;
  genError.value = '';
  try {
    const result = await exportProjectHtml(p, { ...options.value, title: options.value.title.trim() || p.name });
    const [runtimeCode, runtimeCss] = await Promise.all([loadRuntimeCode(), loadRuntimeCss()]);
    if (seq !== requestSeq) return false;
    html.value = result.html;
    bytes.value = result.bytes;
    sizeBreakdown.value = analyzeExportSize(p, result.bytes, runtimeCode + runtimeCss);
    previewKey.value += 1;
    return true;
  } catch (error) {
    if (seq !== requestSeq) return false;
    genError.value = error instanceof Error ? error.message : '生成失败';
    if (showToastError) toast.error(`导出失败：${genError.value}`);
    return false;
  } finally {
    if (seq === requestSeq) generating.value = false;
  }
}

function scheduleRegenerate(): void {
  if (regenTimer !== null) window.clearTimeout(regenTimer);
  regenTimer = window.setTimeout(() => {
    regenTimer = null;
    void generate(false);
  }, 260);
}

watch(
  options,
  () => {
    scheduleRegenerate();
  },
  { deep: true },
);

/** 取当前导出标题，空标题回退项目名与默认值 */
function currentTitle(fallback = 'pixi-demo'): string {
  return options.value.title.trim() || store.project?.name?.trim() || fallback;
}

async function download(): Promise<void> {
  // 取消尚未触发的防抖重新生成，避免下载后旧计时器覆盖最新导出结果
  if (regenTimer !== null) {
    window.clearTimeout(regenTimer);
    regenTimer = null;
  }
  const ok = await generate();
  if (!ok) return;
  const title = currentTitle();
  downloadHtmlFile(html.value, title);
  toast.success(`已导出「${title}.html」（${formatExportSize(bytes.value)}），可直接双击离线放映`);
}

/** 在新标签页打开导出结果，所见即所得地验证离线播放 */
function openInNewTab(): void {
  if (!html.value) return;
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  const blob = new Blob([html.value], { type: 'text/html;charset=utf-8' });
  blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank', 'noopener');
}

/** 在打印窗口写入生成中的占位页面，避免异步渲染时窗口空白 */
function writePrintPlaceholder(target: Window): void {
  try {
    const doc = target.document;
    doc.open();
    doc.write(
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>正在生成打印预览…</title></head>' +
        '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#eef2ef;color:#16211f;font-family:sans-serif;font-size:14px;">正在渲染页面，请稍候…</body></html>',
    );
    doc.close();
  } catch {
    // 占位失败不影响后续正式写入
  }
}

/** 导出 PDF：打开新窗口写入打印页，由浏览器打印对话框另存为 PDF */
async function exportPdf(): Promise<void> {
  if (busyExport.value) return;
  if (typeof window === 'undefined') return;
  const snapshot = store.snapshotProject();
  if (!snapshot || snapshot.pages.length === 0) {
    toast.error('当前没有可导出的页面');
    return;
  }
  const title = currentTitle();
  // 必须在异步渲染前同步打开窗口，避免被浏览器弹窗拦截
  let printWindow: Window | null = null;
  try {
    printWindow = window.open('', '_blank');
  } catch {
    printWindow = null;
  }
  if (!printWindow) {
    toast.error('浏览器阻止了弹出窗口，请允许弹出窗口后重试');
    return;
  }
  exportingPdf.value = true;
  try {
    writePrintPlaceholder(printWindow);
    const indexes = snapshot.pages.map((_, index) => index);
    const dataUrls = await renderProjectPages(snapshot, indexes, { width: 1600 });
    if (printWindow.closed) {
      toast.error('打印窗口已关闭，已取消 PDF 导出');
      return;
    }
    const pages = snapshot.pages.map((page, index) => ({ name: page.name, dataUrl: dataUrls[index] ?? '' }));
    if (!pages.some((page) => page.dataUrl.startsWith('data:image/'))) {
      throw new Error('未能生成页面图像');
    }
    const sheetHtml = buildPrintSheetHtml({
      title,
      pages,
      aspectWidth: snapshot.canvas.width,
      aspectHeight: snapshot.canvas.height,
    });
    const doc = printWindow.document;
    doc.open();
    doc.write(sheetHtml);
    doc.close();
    printWindow.focus();
    toast.success('已生成打印预览，请在打印对话框中选择「另存为 PDF」保存');
  } catch (error) {
    try {
      if (!printWindow.closed) printWindow.close();
    } catch {
      // 忽略打印窗口关闭异常
    }
    toast.error(`PDF 导出失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    exportingPdf.value = false;
  }
}

/** 触发单个 data URL 图片下载 */
function downloadDataUrl(dataUrl: string, fileName: string): boolean {
  try {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}

/** 延时等待，避免连续触发多张图片下载被浏览器拦截 */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** 导出 PNG：逐页离屏渲染为 PNG 并按页序号下载 */
async function exportPng(): Promise<void> {
  if (busyExport.value) return;
  const snapshot = store.snapshotProject();
  if (!snapshot || snapshot.pages.length === 0) {
    toast.error('当前没有可导出的页面');
    return;
  }
  const title = currentTitle();
  exportingPng.value = true;
  try {
    const total = snapshot.pages.length;
    const indexes = snapshot.pages.map((_, index) => index);
    const dataUrls = await renderProjectPages(snapshot, indexes, { width: 1600 });
    const images = dataUrls
      .map((url, index) => ({ url: typeof url === 'string' ? url : '', index }))
      .filter((item) => item.url.startsWith('data:image/'));
    let exported = 0;
    for (let i = 0; i < images.length; i += 1) {
      const item = images[i];
      if (downloadDataUrl(item.url, buildPngFileName(title, item.index, total))) exported += 1;
      if (i < images.length - 1) await wait(280);
    }
    const failed = total - exported;
    if (exported === 0) {
      toast.error('未能导出 PNG 图片，请检查项目内容后重试');
    } else if (failed > 0) {
      toast.warn(`已导出 ${exported} 张 PNG 图片，另有 ${failed} 页未成功，可在下载目录查看`);
    } else {
      toast.success(`已导出 ${exported} 张 PNG 图片，可在下载目录查看`);
    }
  } catch (error) {
    toast.error(`PNG 导出失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    exportingPng.value = false;
  }
}

/** 聚焦嵌入代码文本域时全选，便于手动复制 */
function selectEmbedCode(): void {
  embedCodeEl.value?.select();
}

/** 回退复制：选中只读文本域并执行 execCommand('copy') */
function fallbackCopyEmbed(): boolean {
  const el = embedCodeEl.value;
  if (!el) return false;
  el.focus();
  el.select();
  el.setSelectionRange(0, el.value.length);
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

/** 复制 iframe 嵌入代码：优先剪贴板 API，失败时回退到 execCommand */
async function copyEmbedSnippet(): Promise<void> {
  const text = embedSnippet.value;
  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {
    copied = false;
  }
  if (!copied) copied = fallbackCopyEmbed();
  if (copied) toast.success('已复制嵌入代码');
  else toast.error('复制失败，请手动选中嵌入代码后复制');
}

function close(): void {
  emit('close');
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    close();
  } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
    event.preventDefault();
    void download();
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
  void generate();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
  if (regenTimer !== null) window.clearTimeout(regenTimer);
  if (blobUrl) URL.revokeObjectURL(blobUrl);
});
</script>

<template>
  <div v-modal-focus class="modal-mask" @click.self="close">
    <div class="modal-card export-modal" role="dialog" aria-modal="true" aria-label="导出独立 HTML">
      <div class="modal-head export-head">
        <div class="export-head-main">
          <span class="export-head-icon" aria-hidden="true"><UiIcon name="download" :size="18" /></span>
          <div>
            <div class="modal-title">导出独立 HTML</div>
            <div class="modal-sub">把项目内容、素材和 PixiJS 播放运行时打包成一个离线 HTML 文件，可直接双击打开或发送给他人。</div>
          </div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="close">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div v-field-labels class="export-body">
        <!-- 左侧：导出选项、体积分析、更多导出与嵌入代码 -->
        <div class="export-options">
          <div class="field">
            <div class="field-label"><span>页面标题</span></div>
            <TextInput v-model="options.title" placeholder="浏览器标签页标题" :maxlength="60" />
          </div>

          <div class="export-stat-row">
            <span class="badge">{{ stats.pages }} 页</span>
            <span class="badge">{{ stats.nodes }} 个顶层元素</span>
            <span class="badge badge-mint">{{ stats.images }} 张图片</span>
            <span class="badge badge-gold">{{ stats.audio }} 段音频</span>
          </div>

          <div class="export-group-title">播放设置</div>
          <div class="export-toggle">
            <div>
              <strong>显示控制条</strong>
              <span>底部的上一页 / 下一页 / 目录 / 重播 / 全屏按钮</span>
            </div>
            <ToggleInput v-model="options.showControls" label="显示控制条" />
          </div>
          <div class="export-toggle">
            <div>
              <strong>启用键盘操作</strong>
              <span>方向键、空格、PageUp/PageDown 翻页，F 全屏，N 查看备注</span>
            </div>
            <ToggleInput v-model="options.enableKeyboard" label="启用键盘操作" />
          </div>
          <div class="export-toggle">
            <div>
              <strong>顶部显示进度条</strong>
              <span>在页面顶部显示细长的阅读进度</span>
            </div>
            <ToggleInput v-model="options.showProgress" label="显示进度条" />
          </div>
          <div class="export-toggle">
            <div>
              <strong>末页可循环回首页</strong>
              <span>到最后一页后继续翻页回到第一页</span>
            </div>
            <ToggleInput v-model="options.loopPages" label="循环翻页" />
          </div>
          <div class="export-toggle">
            <div>
              <strong>包含演讲者备注</strong>
              <span>播放时可点击备注按钮或按 N 查看每页备注</span>
            </div>
            <ToggleInput v-model="options.includeNotes" label="包含备注" />
          </div>

          <div class="export-note">
            <UiIcon name="info" :size="14" />
            <span>导出的 HTML 不依赖网络：字体使用系统字体栈，图标为内置矢量，图片与音频以 Base64 内嵌。请勿选择来源不明的音频文件以免体积过大。</span>
          </div>

          <!-- 游戏化只读说明（不新增导出选项键） -->
          <div v-if="gameEnabled" class="export-game-note">
            <UiIcon name="sparkles" :size="14" />
            <div class="export-game-note-text">
              <strong>已启用游戏化</strong>
              <span>声音由运行时实时合成，不占素材体积；导出 HTML 会内含 HUD、结算、章节卡与引导样式，离线独立打开即可使用。单文件建议不超过 {{ formatExportSize(EXPORT_TOTAL_WARN_BYTES) }}（2.0MB）。</span>
              <em v-if="gameIssues.length > 0">配置检查发现 {{ gameIssues.length }} 条提示（其中错误 {{ gameErrorCount }} 条），可在「项目设置 › 配置检查」中查看并修正。</em>
            </div>
          </div>

          <!-- 体积分析与素材警告 -->
          <div class="export-size-panel">
            <div class="export-group-title">导出体积分析</div>
            <template v-if="sizeBreakdown">
              <div class="export-size-total">
                <span>导出文件总计</span>
                <strong>{{ formatExportSize(sizeBreakdown.totalBytes) }}</strong>
              </div>
              <ul class="export-size-list">
                <li class="export-size-item is-runtime">
                  <span class="export-size-label">播放运行时</span>
                  <span class="export-size-bar" aria-hidden="true"><i :style="{ width: `${sizeShare(sizeBreakdown.runtimeBytes)}%` }"></i></span>
                  <em>{{ formatExportSize(sizeBreakdown.runtimeBytes) }}</em>
                </li>
                <li class="export-size-item is-project">
                  <span class="export-size-label">项目数据</span>
                  <span class="export-size-bar" aria-hidden="true"><i :style="{ width: `${sizeShare(projectDataBytes)}%` }"></i></span>
                  <em>{{ formatExportSize(projectDataBytes) }}</em>
                </li>
                <li class="export-size-item is-image">
                  <span class="export-size-label">图片素材</span>
                  <span class="export-size-bar" aria-hidden="true"><i :style="{ width: `${sizeShare(sizeBreakdown.imageBytes)}%` }"></i></span>
                  <em>{{ formatExportSize(sizeBreakdown.imageBytes) }}</em>
                </li>
                <li class="export-size-item is-audio">
                  <span class="export-size-label">音频素材</span>
                  <span class="export-size-bar" aria-hidden="true"><i :style="{ width: `${sizeShare(sizeBreakdown.audioBytes)}%` }"></i></span>
                  <em>{{ formatExportSize(sizeBreakdown.audioBytes) }}</em>
                </li>
                <li class="export-size-item is-other">
                  <span class="export-size-label">其他开销</span>
                  <span class="export-size-bar" aria-hidden="true"><i :style="{ width: `${sizeShare(sizeBreakdown.otherBytes)}%` }"></i></span>
                  <em>{{ formatExportSize(sizeBreakdown.otherBytes) }}</em>
                </li>
              </ul>
              <div class="export-limit-note">
                <span>单文件上限</span>
                <em>{{ formatExportSize(EXPORT_TOTAL_WARN_BYTES) }}（2.0MB）</em>
              </div>
              <!-- 上限用量条：接近 70% 变金色，达到或超过 100% 变珊瑚色 -->
              <div class="export-limit-meter" :class="{ 'is-warn': sizeUsagePercent >= 70 && sizeUsagePercent < 100, 'is-over': sizeUsagePercent >= 100 }" aria-hidden="true">
                <span class="export-limit-track"><i :style="{ width: `${Math.min(100, sizeUsagePercent)}%` }"></i></span>
                <em>{{ sizeUsagePercent }}%</em>
              </div>
              <ul v-if="sizeBreakdown.warnings.length > 0" class="export-warning-list">
                <li v-for="(warning, index) in sizeBreakdown.warnings" :key="index" class="export-warning">
                  <UiIcon name="warning" :size="13" />
                  <span>{{ warning }}</span>
                </li>
              </ul>
            </template>
            <div v-else class="export-analysis-hint">
              {{ generating ? '正在分析导出体积…' : '生成后可查看体积拆分与素材提示。' }}
            </div>
          </div>

          <!-- 更多导出：PDF 与逐页 PNG -->
          <div class="export-more">
            <div class="export-group-title">更多导出</div>
            <div class="export-more-actions">
              <button type="button" class="btn btn-sm export-pdf-btn" :class="{ 'is-busy': exportingPdf }" :disabled="busyExport" @click="exportPdf">
                <UiIcon name="file" :size="14" />
                <span>{{ exportingPdf ? '正在生成 PDF…' : '导出 PDF' }}</span>
              </button>
              <button type="button" class="btn btn-sm export-png-btn" :class="{ 'is-busy': exportingPng }" :disabled="busyExport" @click="exportPng">
                <UiIcon name="image" :size="14" />
                <span>{{ exportingPng ? '正在生成 PNG…' : '导出 PNG' }}</span>
              </button>
            </div>
            <div class="field-hint">PDF 会打开打印预览，可在打印对话框中另存为 PDF；PNG 按页导出 1600 像素宽的高清图片到下载目录。</div>
          </div>

          <!-- iframe 嵌入代码 -->
          <div class="export-embed">
            <div class="export-group-title">嵌入到网页</div>
            <div class="field">
              <div class="field-label"><span>嵌入地址</span><em>HTML 文件地址</em></div>
              <TextInput
                :model-value="embedUrl"
                placeholder="pixi-demo.html"
                :maxlength="300"
                @update:model-value="onEmbedUrlInput"
              />
            </div>
            <div class="embed-size-row">
              <div class="embed-size-field">
                <div class="field-label"><span>宽度</span></div>
                <NumberInput
                  v-model="embedWidth"
                  :min="EMBED_MIN_WIDTH"
                  :max="EMBED_MAX_WIDTH"
                  :step="10"
                  suffix="px"
                />
              </div>
              <div class="embed-size-field">
                <div class="field-label"><span>高度</span></div>
                <NumberInput
                  v-model="embedHeight"
                  :min="EMBED_MIN_HEIGHT"
                  :max="EMBED_MAX_HEIGHT"
                  :step="10"
                  suffix="px"
                />
              </div>
            </div>
            <div class="field-label embed-code-label">
              <span>iframe 嵌入代码</span>
              <em>实时生成</em>
            </div>
            <textarea
              ref="embedCodeEl"
              class="textarea embed-code"
              :value="embedSnippet"
              rows="4"
              readonly
              aria-label="iframe 嵌入代码"
              @focus="selectEmbedCode"
            ></textarea>
            <div class="embed-actions">
              <button type="button" class="btn btn-sm embed-copy-btn" @click="copyEmbedSnippet">
                <UiIcon name="copy" :size="14" />
                <span>复制嵌入代码</span>
              </button>
            </div>
            <div class="embed-hint">
              将导出的 HTML 上传到网站或与网页放在同一目录，再把 src 替换为实际地址即可嵌入。尺寸会自动限制在
              {{ EMBED_MIN_WIDTH }}–{{ EMBED_MAX_WIDTH }} × {{ EMBED_MIN_HEIGHT }}–{{ EMBED_MAX_HEIGHT }} 像素之间。
            </div>
          </div>
        </div>

        <!-- 右侧：导出效果预览与体积提示 -->
        <div class="export-preview">
          <div class="export-preview-bar">
            <div class="export-preview-title">
              <span>导出效果预览</span>
              <em v-if="generating && bytes > 0">正在更新预览…</em>
              <em v-else-if="generating">生成中…</em>
              <em v-else-if="bytes > 0">约 {{ formatExportSize(bytes) }}</em>
            </div>
            <div class="export-preview-ops">
              <button type="button" class="btn btn-sm" :disabled="generating" title="重新生成预览" @click="generate()">
                <UiIcon name="refresh" :size="14" />
                <span>刷新</span>
              </button>
              <button type="button" class="btn btn-sm" :disabled="!html" @click="openInNewTab">
                <UiIcon name="arrowUpRight" :size="14" />
                <span>新窗口打开</span>
              </button>
            </div>
          </div>
          <div v-if="genError && html" class="export-inline-error">
            <UiIcon name="warning" :size="13" />
            <span>更新预览失败：{{ genError }}，当前仍显示上一次成功生成的预览。</span>
          </div>
          <div class="export-frame-wrap" :class="{ 'is-updating': generating && html }">
            <iframe
              v-if="html"
              :key="previewKey"
              class="export-frame"
              :srcdoc="html"
              sandbox="allow-scripts allow-popups allow-modals"
              allow="fullscreen"
              title="导出 HTML 预览"
            ></iframe>
            <div v-else-if="genError" class="export-frame-state is-error">
              <UiIcon name="warning" :size="22" />
              <strong>生成失败</strong>
              <span>{{ genError }}</span>
              <button type="button" class="btn btn-sm" @click="generate()">重试</button>
            </div>
            <div v-else class="export-frame-state">
              <span class="spinner"></span>
              <span>{{ generating ? '正在打包运行时与内容…' : '等待生成…' }}</span>
            </div>
          </div>
          <div v-if="sizeHint" class="export-size-hint">{{ sizeHint }}</div>
        </div>
      </div>

      <div class="modal-foot export-foot">
        <span class="export-foot-tip">导出的文件完全自包含，可放置到任意静态服务器、课件平台或离线 U 盘中播放。</span>
        <button type="button" class="btn" @click="close">关闭</button>
        <button type="button" class="btn btn-primary" :disabled="generating" @click="download">
          <UiIcon name="download" :size="16" />
          <span>下载 HTML 文件</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.export-modal {
  max-width: 1120px;
  width: 100%;
  height: 720px;
  max-height: calc(100vh - 40px);
}
.export-body {
  flex: 1;
  min-height: 0;
  display: flex;
}
.export-options {
  width: 360px;
  flex: none;
  padding: 16px 18px;
  overflow-y: auto;
  border-right: 1px solid var(--line-soft);
}
.export-stat-row {
  display: flex;
  flex-wrap: wrap;
  margin-top: 12px;
}
.export-stat-row .badge {
  margin-right: 6px;
  margin-bottom: 5px;
}
.export-group-title {
  margin-top: 16px;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.04em;
}
.export-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 0;
  border-bottom: 1px solid var(--line-soft);
}
.export-toggle > div {
  display: flex;
  flex-direction: column;
  padding-right: 12px;
  min-width: 0;
}
.export-toggle strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}
.export-toggle span {
  margin-top: 2px;
  font-size: 11px;
  line-height: 1.5;
  color: var(--muted);
}
.export-note {
  display: flex;
  align-items: flex-start;
  margin-top: 14px;
  padding: 9px 10px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--text-2);
  font-size: 11px;
  line-height: 1.65;
}
.export-note .ui-icon {
  flex: none;
  margin-right: 6px;
  margin-top: 2px;
  color: var(--pine-3);
}
.export-size-panel,
.export-more,
.export-embed {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
}
.export-size-panel .export-group-title,
.export-more .export-group-title,
.export-embed .export-group-title {
  margin-top: 0;
}
.export-size-total {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 12px;
  color: var(--text-2);
}
.export-size-total strong {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text);
}
.export-size-list {
  margin: 6px 0 0;
  padding: 8px 10px;
  list-style: none;
  border-radius: 8px;
  background: var(--paper-2);
}
.export-size-item {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--text-2);
}
.export-size-item + .export-size-item {
  margin-top: 4px;
}
.export-size-item em {
  margin-left: 10px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--muted);
}
.export-analysis-hint {
  margin-top: 6px;
  font-size: 11.5px;
  color: var(--faint);
  line-height: 1.6;
}
.export-warning-list {
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}
.export-warning {
  display: flex;
  align-items: flex-start;
  padding: 6px 8px;
  border-left: 3px solid var(--gold);
  border-radius: 6px;
  background: var(--paper-2);
  font-size: 11px;
  line-height: 1.6;
  color: var(--text-2);
  word-break: break-word;
}
.export-warning + .export-warning {
  margin-top: 6px;
}
.export-warning .ui-icon {
  flex: none;
  margin-right: 6px;
  margin-top: 2px;
  color: var(--gold-deep);
}
.export-warning span {
  min-width: 0;
  flex: 1;
}
.export-game-note {
  display: flex;
  align-items: flex-start;
  margin-top: 10px;
  padding: 9px 11px;
  border: 1px solid #d9e6c9;
  border-radius: 9px;
  background: #f6fbf1;
  color: #3d5a2a;
  font-size: 11.5px;
  line-height: 1.65;
}
.export-game-note > .ui-icon {
  flex: none;
  margin-right: 7px;
  margin-top: 2px;
  color: #5c8f2f;
}
.export-game-note-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.export-game-note-text strong {
  font-size: 12px;
  color: #2f4f1e;
}
.export-game-note-text em {
  margin-top: 3px;
  font-style: normal;
  color: #8a5a00;
}
.export-limit-note {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px dashed var(--line);
  font-size: 11px;
  color: var(--muted);
}
.export-limit-note em {
  font-style: normal;
  font-family: var(--font-mono);
  color: var(--text-2);
}
.export-more-actions {
  display: flex;
  flex-wrap: wrap;
  margin-top: 8px;
}
.export-more-actions .btn {
  margin-right: 8px;
  margin-bottom: 6px;
}
.export-more-actions .ui-icon {
  margin-right: 4px;
}
.export-embed .field {
  margin-top: 8px;
}
.embed-size-row {
  display: flex;
  margin: 10px -4px 0;
}
.embed-size-field {
  flex: 1;
  min-width: 0;
  margin: 0 4px;
}
.embed-size-field :deep(.num-input) {
  width: 100%;
}
.embed-size-field :deep(.num-field) {
  width: 100% !important;
}
.embed-code-label {
  margin-top: 10px;
}
.embed-code {
  display: block;
  min-height: 82px;
  margin-top: 2px;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.55;
  word-break: break-all;
  background: var(--paper);
  color: var(--text-2);
}
.embed-actions {
  display: flex;
  margin-top: 8px;
}
.embed-copy-btn .ui-icon {
  margin-right: 4px;
}
.embed-hint {
  margin-top: 8px;
  font-size: 11px;
  line-height: 1.65;
  color: var(--muted);
}
.export-preview {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 14px 16px 12px;
  background: var(--paper);
}
.export-preview-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  flex: none;
}
.export-preview-title {
  display: flex;
  align-items: center;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}
.export-preview-title em {
  margin-left: 8px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  color: var(--muted);
}
.export-preview-ops {
  display: flex;
  align-items: center;
}
.export-preview-ops .btn + .btn {
  margin-left: 6px;
}
.export-preview-ops .ui-icon {
  margin-right: 4px;
}
.export-frame-wrap {
  flex: 1;
  min-height: 0;
  position: relative;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #0b1415;
  overflow: hidden;
}
.export-frame {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}
.export-frame-state {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #cfe2de;
  font-size: 12.5px;
  background: #0b1415;
  text-align: center;
  padding: 20px;
}
.export-frame-state .spinner {
  border-color: rgba(255, 255, 255, 0.18);
  border-top-color: var(--gold);
  margin-bottom: 10px;
}
.export-frame-state.is-error .ui-icon {
  color: #ffb184;
  margin-bottom: 8px;
}
.export-frame-state.is-error strong {
  font-size: 14px;
  margin-bottom: 4px;
}
.export-frame-state.is-error .btn {
  margin-top: 12px;
}
.export-size-hint {
  margin-top: 8px;
  flex: none;
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.6;
}
.export-foot {
  justify-content: flex-end;
}
.export-foot-tip {
  margin-right: auto;
  font-size: 11.5px;
  color: var(--muted);
}
.export-foot .ui-icon {
  margin-right: 5px;
}
@media (max-width: 900px) {
  .export-body {
    flex-direction: column;
  }
  .export-options {
    width: 100%;
    max-height: 42%;
    border-right: none;
    border-bottom: 1px solid var(--line-soft);
  }
  .export-foot-tip {
    display: none;
  }
}
/* 视觉增强：头部徽标、选项行、体积条形图与代码块 */
.export-head-main {
  display: flex;
  align-items: center;
}
.export-head-icon {
  width: 38px;
  height: 38px;
  flex: none;
  margin-right: 12px;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #174540, #0f2e2b);
  color: var(--gold);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 4px 12px rgba(8, 22, 20, 0.24);
}
.export-stat-row {
  margin-top: 10px;
}
.export-stat-row .badge {
  height: 23px;
  padding: 0 9px;
  margin-right: 6px;
  margin-bottom: 6px;
  font-size: 11.5px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.5);
}
.export-group-title {
  position: relative;
  padding-left: 9px;
  font-size: 12.5px;
  letter-spacing: 0.03em;
}
.export-group-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 12px;
  margin-top: -6px;
  border-radius: 2px;
  background: linear-gradient(180deg, #ffd06a, var(--gold));
  box-shadow: 0 1px 3px rgba(244, 183, 64, 0.35);
}
.export-toggle {
  margin: 0 -10px;
  padding: 9px 10px;
  border-radius: 8px;
  transition: background 0.14s ease;
}
.export-toggle:hover {
  background: rgba(29, 92, 84, 0.045);
}
.export-note {
  border: 1px solid var(--line-soft);
  background: linear-gradient(180deg, #fbfdfc, #f4f9f7);
  border-radius: 9px;
  padding: 10px 11px;
}
.export-game-note {
  border-radius: 10px;
  background: linear-gradient(180deg, #f8fcf4, #eef7e6);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
  padding: 10px 12px;
}
.export-size-panel {
  padding: 12px;
  border: 1px solid var(--line-soft);
  border-radius: 11px;
  background: linear-gradient(180deg, #fbfdfc, #f5f9f7);
}
.export-size-panel .export-group-title {
  margin-top: 0;
  margin-bottom: 6px;
}
.export-size-total strong {
  font-size: 16px;
  color: var(--pine);
}
.export-size-panel .export-size-list {
  margin-top: 8px;
  padding: 0;
  background: transparent;
}
.export-size-item {
  display: grid;
  grid-template-columns: 68px 1fr auto;
  align-items: center;
}
.export-size-item + .export-size-item {
  margin-top: 7px;
}
.export-size-label {
  white-space: nowrap;
}
.export-size-bar {
  display: block;
  height: 6px;
  margin: 0 8px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  overflow: hidden;
}
.export-size-bar i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #f4b740, #ffd06a);
  transition: width 0.24s ease;
}
.export-size-item.is-project .export-size-bar i {
  background: linear-gradient(90deg, #2b8f82, #5fd3c4);
}
.export-size-item.is-image .export-size-bar i {
  background: linear-gradient(90deg, #ff7a59, #ffb199);
}
.export-size-item.is-runtime .export-size-bar i {
  background: linear-gradient(90deg, #f4b740, #ffd06a);
}
.export-size-item.is-audio .export-size-bar i {
  background: linear-gradient(90deg, #1d5c54, #3a8b80);
}
.export-size-item.is-other .export-size-bar i {
  background: linear-gradient(90deg, #8b9d98, #c3d1cd);
}
.export-size-item em {
  margin-left: 0;
  min-width: 54px;
  text-align: right;
}
.export-limit-note {
  margin-top: 10px;
}
.export-more-actions .btn {
  transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
}
.export-embed .textarea.embed-code {
  background: linear-gradient(180deg, #102826, #0c201e);
  color: #cfe3de;
  border-color: #1e3f3b;
  box-shadow: inset 0 1px 6px rgba(0, 0, 0, 0.3);
  border-radius: 9px;
  padding: 9px 11px;
}
.export-embed .textarea.embed-code:focus {
  border-color: rgba(244, 183, 64, 0.7);
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.16), inset 0 1px 6px rgba(0, 0, 0, 0.3);
  background: linear-gradient(180deg, #102826, #0c201e);
}
.embed-copy-btn {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  border-color: #0c2624;
  color: #f2f7f5;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 8px rgba(8, 22, 20, 0.22);
}
.embed-copy-btn:hover {
  background: linear-gradient(180deg, #1e554e, #133a36);
  border-color: #123532;
  color: #fff;
}
.export-preview {
  background: linear-gradient(180deg, #f2f7f5, #e9f1ee);
}
.export-preview-title::before {
  content: "";
  width: 7px;
  height: 7px;
  margin-right: 7px;
  border-radius: 50%;
  background: var(--mint);
  box-shadow: 0 0 0 3px rgba(95, 211, 196, 0.18);
}
.export-preview-title em {
  margin-left: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.08);
  color: var(--pine);
}
.export-frame-wrap {
  border: 1px solid #16302d;
  border-radius: 13px;
  box-shadow: 0 12px 28px rgba(8, 22, 20, 0.22), 0 0 0 1px rgba(255, 255, 255, 0.06) inset;
}
/* 视觉增强：上限用量条、更新扫描线、内联错误与移动端适配 */
.export-limit-meter {
  display: flex;
  align-items: center;
  margin-top: 6px;
}
.export-limit-track {
  flex: 1;
  height: 5px;
  border-radius: 999px;
  background: rgba(29, 92, 84, 0.1);
  overflow: hidden;
}
.export-limit-track i {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #2b8f82, #5fd3c4);
  transition: width 0.24s ease;
}
.export-limit-meter em {
  flex: none;
  margin-left: 7px;
  min-width: 34px;
  text-align: right;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--muted);
}
.export-limit-meter.is-warn .export-limit-track i {
  background: linear-gradient(90deg, #f4b740, #ffd06a);
}
.export-limit-meter.is-warn em {
  color: #8a5a00;
}
.export-limit-meter.is-over .export-limit-track i {
  background: linear-gradient(90deg, #ff7a59, #ff9b82);
}
.export-limit-meter.is-over em {
  color: var(--danger);
}
.export-frame-wrap {
  overflow: hidden;
}
.export-frame-wrap.is-updating::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  height: 2px;
  width: 36%;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, var(--gold), var(--mint), transparent);
  animation: export-scan 1.1s linear infinite;
}
@keyframes export-scan {
  from { transform: translateX(-100%); }
  to { transform: translateX(320%); }
}
.export-inline-error {
  display: flex;
  align-items: flex-start;
  flex: none;
  margin-bottom: 8px;
  padding: 7px 9px;
  border: 1px solid #f3c9c0;
  border-radius: 8px;
  background: #fff4f1;
  color: #a0361a;
  font-size: 11.5px;
  line-height: 1.55;
}
.export-inline-error .ui-icon {
  flex: none;
  margin-right: 5px;
  margin-top: 2px;
}
.export-pdf-btn.is-busy .ui-icon,
.export-png-btn.is-busy .ui-icon {
  animation: spin 0.9s linear infinite;
}
@media (max-width: 900px) {
  .export-preview {
    min-height: 220px;
  }
  .export-preview-bar {
    flex-wrap: wrap;
  }
  .export-preview-ops {
    margin-top: 4px;
  }
}
@media (max-width: 600px) {
  .export-options {
    padding: 12px;
  }
  .export-preview {
    padding: 12px;
  }
  .export-modal {
    height: calc(100vh - 24px);
    max-height: calc(100vh - 24px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .export-frame-wrap.is-updating::after,
  .export-pdf-btn.is-busy .ui-icon,
  .export-png-btn.is-busy .ui-icon {
    animation: none;
  }
}
</style>
