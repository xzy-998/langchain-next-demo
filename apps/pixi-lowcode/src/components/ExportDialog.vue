<script setup lang="ts">
/**
 * 导出独立 HTML 弹窗：配置导出选项、实时生成单文件 HTML 预览与体积统计，并支持下载或在新窗口打开验证。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import TextInput from '@/components/ui/TextInput.vue';
import ToggleInput from '@/components/ui/ToggleInput.vue';
import { DEFAULT_EXPORT_OPTIONS } from '@/shared/defaults';
import { formatBytes } from '@/shared/format';
import { downloadHtmlFile, exportProjectHtml } from '@/lib/exportProject';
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
const generating = ref(false);
const genError = ref('');
const previewKey = ref(0);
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

/** 估算可压缩比例：内联运行时与资源均为文本/Base64 */
const sizeHint = computed(() => {
  if (bytes.value <= 0) return '';
  return `当前导出文件约 ${formatBytes(bytes.value)}，包含播放运行时、全部项目数据与内嵌素材。`;
});

async function generate(showToastError = true): Promise<boolean> {
  const p = store.snapshotProject();
  if (!p) return false;
  const seq = (requestSeq += 1);
  generating.value = true;
  genError.value = '';
  try {
    const result = await exportProjectHtml(p, { ...options.value, title: options.value.title.trim() || p.name });
    if (seq !== requestSeq) return false;
    html.value = result.html;
    bytes.value = result.bytes;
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

async function download(): Promise<void> {
  const ok = await generate();
  if (!ok) return;
  const title = options.value.title.trim() || store.project?.name || 'pixi-demo';
  downloadHtmlFile(html.value, title);
  toast.success(`已导出「${title}.html」（${formatBytes(bytes.value)}），可直接双击离线放映`);
}

/** 在新标签页打开导出结果，所见即所得地验证离线播放 */
function openInNewTab(): void {
  if (!html.value) return;
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  const blob = new Blob([html.value], { type: 'text/html;charset=utf-8' });
  blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank', 'noopener');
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
  <div class="modal-mask" @click.self="close">
    <div class="modal-card export-modal" role="dialog" aria-modal="true" aria-label="导出独立 HTML">
      <div class="modal-head">
        <div>
          <div class="modal-title">导出独立 HTML</div>
          <div class="modal-sub">把项目内容、素材和 PixiJS 播放运行时打包成一个离线 HTML 文件，可直接双击打开或发送给他人。</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="close">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div class="export-body">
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
        </div>

        <div class="export-preview">
          <div class="export-preview-bar">
            <div class="export-preview-title">
              <span>导出效果预览</span>
              <em v-if="bytes > 0">约 {{ formatBytes(bytes) }}</em>
              <em v-else-if="generating">生成中…</em>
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
          <div class="export-frame-wrap">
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
</style>
