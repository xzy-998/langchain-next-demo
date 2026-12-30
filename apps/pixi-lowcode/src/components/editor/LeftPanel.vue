<script setup lang="ts">
/**
 * 左侧面板：页面列表、图层树与素材库三个标签页。
 * 页面可切换/重命名/复制/排序/删除；图层可选中/显隐/锁定/调整层级；素材可上传、拖入画布与删除。
 */
import { computed, onBeforeUnmount, ref } from 'vue';
import PageThumbSvg from '@/components/PageThumbSvg.vue';
import UiIcon from '@/components/UiIcon.vue';
import PageLayoutPicker from '@/components/editor/PageLayoutPicker.vue';
import { formatBytes } from '@/shared/format';
import { createId } from '@/shared/ids';
import { createNode } from '@/shared/defaults';
import { nodeDisplayName } from '@/shared/nodeLabel';
import { ARCHETYPE_LABELS, rhythmDistanceLabel, rhythmReport } from '@/shared/interactionRhythm';
import { pageThumb } from '@/lib/thumb';
import type { Asset, GroupNode, Page, SceneNode } from '@/shared/types';
import { useEditorStore, type LeftTab } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const store = useEditorStore();
const toast = useToastStore();

const tabs: { id: LeftTab; label: string; icon: string }[] = [
  { id: 'pages', label: '页面', icon: 'pages' },
  { id: 'layers', label: '图层', icon: 'layers' },
  { id: 'assets', label: '素材', icon: 'image' },
];

const imageInput = ref<HTMLInputElement | null>(null);
const audioInput = ref<HTMLInputElement | null>(null);
const collapsedGroups = ref<Set<string>>(new Set());
const uploading = ref(false);
const playingId = ref<string | null>(null);
let previewAudio: HTMLAudioElement | null = null;

// ---------------- 页面新建入口 ----------------

/** 打开版式选择弹窗（新建页面或插入版式） */
function openLayoutPicker(): void {
  store.showLayoutPicker = true;
}

/** 关闭版式选择弹窗 */
function closeLayoutPicker(): void {
  store.showLayoutPicker = false;
}

// ---------------- 页面缩略图 ----------------

/** 为每页生成缩略图描述，内容变化时自动刷新 */
const pageThumbs = computed(() => {
  const project = store.project;
  if (!project) return [];
  return project.pages.map((page) => pageThumb(page, project));
});

/** 页面是否包含入场动画（用于卡片角标提示） */
function pageHasAnimation(page: Page): boolean {
  return page.nodes.some((node) => node.animations.some((clip) => clip.trigger === 'enter' && clip.enabled));
}

/** 项目互动节拍体检报告：页面原型徽标与「距上次互动」提示随页面列表实时刷新 */
const rhythm = computed(() => rhythmReport(store.project ?? { pages: [] }));

/** 取指定序号页面的节拍画像 */
function pageRhythmOf(index: number) {
  return rhythm.value.pages[index];
}

/** 页面原型中文标签（供卡片徽标与提示文案） */
function archetypeLabel(index: number): string {
  const row = pageRhythmOf(index);
  return row ? ARCHETYPE_LABELS[row.archetype] : '';
}

/** 页面节拍提示：原型 + 是否显式声明 + 距上次互动页数/分钟 */
function rhythmTitle(index: number): string {
  const row = pageRhythmOf(index);
  if (!row) return '';
  const source = row.explicit ? '显式声明' : '自动推断';
  return `${ARCHETYPE_LABELS[row.archetype]}（${source}） · ${rhythmDistanceLabel(row)}`;
}

function selectPage(index: number): void {
  store.setPage(index);
}

function onPageNameChange(index: number, event: Event): void {
  store.renamePage(index, (event.target as HTMLInputElement).value);
}

// ---------------- 图层树 ----------------

interface LayerRow {
  node: SceneNode;
  depth: number;
  isTop: boolean;
  hasChildren: boolean;
  collapsed: boolean;
}

/** 图层行图标名称映射 */
const LAYER_ICONS: Record<SceneNode['type'], string> = {
  text: 'text',
  shape: 'shapes',
  image: 'image',
  icon: 'target',
  button: 'cursor',
  chart: 'chartBar',
  table: 'grid',
  progress: 'chartLine',
  hotspot: 'target',
  flipCard: 'refresh',
  quizChoice: 'check',
  tabs: 'blocks',
  timer: 'clock',
  effect: 'sparkles',
  group: 'group',
  stepper: 'list',
  slider: 'settings',
  codeBlock: 'file',
  fillBlank: 'edit',
  sortable: 'drag',
  matching: 'link',
  drawBoard: 'edit',
  gameShell: 'rocket',
};

/** 图层搜索关键词：支持按图层名称与文本内容筛选 */
const layerQuery = ref('');
const normalizedLayerQuery = computed(() => layerQuery.value.trim().toLowerCase());

/** 深度优先展开图层，顶层节点按绘制顺序倒序（顶层在最上）；有关键词时只保留匹配节点并忽略分组折叠 */
const layerRows = computed<LayerRow[]>(() => {
  const nodes = store.currentPage?.nodes ?? [];
  const keyword = normalizedLayerQuery.value;
  const rows: LayerRow[] = [];
  const matches = (node: SceneNode): boolean => {
    if (!keyword) return true;
    if (layerLabel(node).toLowerCase().includes(keyword)) return true;
    if (node.type === 'text' && node.text.toLowerCase().includes(keyword)) return true;
    return false;
  };
  const walk = (list: SceneNode[], depth: number): void => {
    for (let index = list.length - 1; index >= 0; index -= 1) {
      const node = list[index];
      const isGroup = node.type === 'group';
      const children = isGroup ? (node as GroupNode).children : [];
      if (keyword && !matches(node)) {
        // 分组本身不匹配时继续向下查找匹配的子节点，子节点保留缩进层级
        if (children.length > 0) walk(children, depth + 1);
        continue;
      }
      const collapsed = keyword ? false : collapsedGroups.value.has(node.id);
      rows.push({ node, depth, isTop: depth === 0, hasChildren: children.length > 0, collapsed });
      if (children.length > 0 && !collapsed) walk(children, depth + 1);
    }
  };
  walk(nodes, 0);
  return rows;
});

/** 图层行展示名称：自定义名称原样显示，默认名称按节点内容补充摘要 */
function layerLabel(node: SceneNode): string {
  return nodeDisplayName(node);
}

function toggleGroup(id: string): void {
  const next = new Set(collapsedGroups.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  collapsedGroups.value = next;
}

/** 图层列表容器引用：用于键盘上下移动焦点 */
const layerListEl = ref<HTMLDivElement | null>(null);

/** 图层行点击：单选或 Shift 追加选择 */
function onLayerClick(node: SceneNode, event: MouseEvent): void {
  if (event.shiftKey || event.ctrlKey || event.metaKey) {
    store.select([node.id], 'add');
  } else {
    store.select([node.id], 'replace');
  }
}

/** 将键盘焦点移动到指定图层行 */
function focusLayerRow(index: number): void {
  const total = layerRows.value.length;
  if (total === 0) return;
  const target = Math.max(0, Math.min(total - 1, index));
  layerListEl.value?.querySelector<HTMLElement>(`[data-layer-index="${target}"]`)?.focus();
}

/** 图层行键盘操作：Enter/空格选中，上下移动焦点，左右折叠/展开分组 */
function onLayerKeydown(event: KeyboardEvent, row: LayerRow, rowIndex: number): void {
  if (event.target !== event.currentTarget) return;
  switch (event.key) {
    case 'Enter':
    case ' ':
      event.preventDefault();
      store.select([row.node.id], event.shiftKey ? 'toggle' : 'replace');
      break;
    case 'ArrowDown':
      event.preventDefault();
      focusLayerRow(rowIndex + 1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusLayerRow(rowIndex - 1);
      break;
    case 'ArrowRight':
      if (row.hasChildren && row.collapsed) {
        event.preventDefault();
        toggleGroup(row.node.id);
      }
      break;
    case 'ArrowLeft':
      if (row.hasChildren && !row.collapsed) {
        event.preventDefault();
        toggleGroup(row.node.id);
      }
      break;
    default:
      break;
  }
}

// ---------------- 素材库 ----------------

/** 素材列表：图片在前、音频在后，按名称排序 */
const sortedAssets = computed<Asset[]>(() => {
  const list = store.project?.assets ?? [];
  return [...list].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === 'image' ? -1 : 1;
    return a.name.localeCompare(b.name, 'zh-Hans-CN');
  });
});

function pickImageFile(): void {
  imageInput.value?.click();
}

function pickAudioFile(): void {
  audioInput.value?.click();
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsDataURL(file);
  });
}

/** 读取图片尺寸 */
function imageSize(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth || 1, height: image.naturalHeight || 1 });
    image.onerror = () => resolve({ width: 4, height: 3 });
    image.src = dataUrl;
  });
}

/** 上传图片素材到项目资源库 */
async function onImageUpload(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length === 0) return;
  uploading.value = true;
  try {
    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        toast.warn(`已跳过非图片文件：${file.name}`);
        continue;
      }
      if (file.size > 8 * 1024 * 1024) toast.warn(`「${file.name}」超过 8MB，导出文件会较大`);
      const dataUrl = await readAsDataUrl(file);
      const size = await imageSize(dataUrl);
      store.addAsset({
        id: createId('as'),
        name: file.name.replace(/\.[^.]+$/, '') || '图片',
        kind: 'image',
        mime: file.type || 'image/png',
        dataUrl,
        width: size.width,
        height: size.height,
        size: file.size,
      });
    }
    toast.success('图片已上传，可拖到画布或点击「放入画布」');
  } catch (error) {
    toast.error(`上传失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    uploading.value = false;
  }
}

/** 上传音频素材（旁白或交互音效） */
async function onAudioUpload(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length === 0) return;
  uploading.value = true;
  try {
    for (const file of files) {
      if (!file.type.startsWith('audio/')) {
        toast.warn(`已跳过非音频文件：${file.name}`);
        continue;
      }
      if (file.size > 6 * 1024 * 1024) toast.warn(`「${file.name}」超过 6MB，建议压缩后使用`);
      const dataUrl = await readAsDataUrl(file);
      store.addAsset({
        id: createId('as'),
        name: file.name.replace(/\.[^.]+$/, '') || '音频',
        kind: 'audio',
        mime: file.type || 'audio/mpeg',
        dataUrl,
        size: file.size,
      });
    }
    toast.success('音频已上传，可在旁白或交互动作中选用');
  } catch (error) {
    toast.error(`上传失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    uploading.value = false;
  }
}

/** 开始拖拽素材到画布 */
function onAssetDragStart(event: DragEvent, asset: Asset): void {
  if (asset.kind !== 'image') {
    event.preventDefault();
    return;
  }
  event.dataTransfer?.setData('application/x-plc-asset', JSON.stringify({ assetId: asset.id }));
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
}

/** 点击图片素材缩略图在列表上方放大预览，再次点击收起；音频缩略图点击试听 */
const previewAssetId = ref<string | null>(null);
const previewAsset = computed<Asset | null>(() => sortedAssets.value.find((item) => item.id === previewAssetId.value) ?? null);

function onAssetThumbClick(asset: Asset): void {
  if (asset.kind === 'audio') {
    previewAudioAsset(asset);
    return;
  }
  previewAssetId.value = previewAssetId.value === asset.id ? null : asset.id;
}

/** 点击图片素材直接放到画布中央 */
function placeImage(asset: Asset): void {
  if (asset.kind !== 'image') return;
  const width = 480;
  const ratio = asset.width && asset.height ? asset.height / asset.width : 0.62;
  const node = createNode('image', {
    name: asset.name,
    assetId: asset.id,
    fit: 'cover',
    width,
    height: Math.max(60, Math.round(width * ratio)),
    radius: 16,
  });
  store.addNodeAtViewportCenter(node);
  toast.success(`已添加图片「${asset.name}」`);
}

/** 试听音频素材 */
function previewAudioAsset(asset: Asset): void {
  if (asset.kind !== 'audio') return;
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
  if (playingId.value === asset.id) {
    playingId.value = null;
    return;
  }
  const audio = new Audio(asset.dataUrl);
  previewAudio = audio;
  playingId.value = asset.id;
  audio.onended = () => {
    if (previewAudio === audio) previewAudio = null;
    if (playingId.value === asset.id) playingId.value = null;
  };
  audio.play().catch(() => {
    toast.warn('音频无法播放，请检查文件格式');
    playingId.value = null;
  });
}

/** 删除素材（如被引用会提示先从页面移除） */
function deleteAsset(asset: Asset): void {
  if (store.assetIsUsed(asset.id)) {
    toast.warn('该素材正被页面或节点引用，删除后相关引用会被清理');
  }
  store.removeAsset(asset.id);
  if (previewAssetId.value === asset.id) previewAssetId.value = null;
  if (playingId.value === asset.id) {
    previewAudio?.pause();
    playingId.value = null;
  }
}

onBeforeUnmount(() => {
  previewAudio?.pause();
  previewAudio = null;
});
</script>

<template>
  <aside class="left-panel" :class="{ 'is-collapsed': store.leftCollapsed }">
    <template v-if="!store.leftCollapsed">
      <div class="panel-tabs" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="panel-tab"
          :class="{ 'is-active': store.leftTab === tab.id }"
          role="tab"
          :aria-selected="store.leftTab === tab.id"
          @click="store.leftTab = tab.id"
        >
          <UiIcon :name="tab.icon" :size="15" />
          <span>{{ tab.label }}</span>
          <em v-if="tab.id === 'pages'">{{ store.pages.length }}</em>
          <em v-else-if="tab.id === 'layers'">{{ store.currentPage?.nodes.length ?? 0 }}</em>
          <em v-else>{{ sortedAssets.length }}</em>
        </button>
        <button type="button" class="collapse-btn" title="收起面板" aria-label="收起面板" @click="store.leftCollapsed = true">
          <UiIcon name="chevronLeft" :size="15" />
        </button>
      </div>

      <!-- 页面列表 -->
      <div v-if="store.leftTab === 'pages'" class="panel-body">
        <div class="panel-actions page-actions">
          <button type="button" class="btn btn-sm btn-dark page-new-btn" @click="openLayoutPicker">
            <UiIcon name="plus" :size="14" />
            <span>新建页面</span>
          </button>
          <button type="button" class="btn btn-sm page-layout-btn" title="从版式模板新建或插入版式" @click="openLayoutPicker">
            <UiIcon name="blocks" :size="14" />
            <span>版式</span>
          </button>
        </div>
        <div class="page-list">
          <div
            v-for="(page, index) in store.pages"
            :key="page.id"
            class="page-card"
            :class="{ 'is-active': index === store.pageIndex }"
            @click="selectPage(index)"
          >
            <div class="page-thumb-box">
              <PageThumbSvg :thumb="pageThumbs[index].marks ? pageThumbs[index] : { background: '#edf2ee', background2: '#edf2ee', gradient: false, marks: [] }" />
              <span class="page-number">{{ String(index + 1).padStart(2, '0') }}</span>
              <span v-if="pageHasAnimation(page)" class="page-anim-dot" title="包含入场动画"></span>
            </div>
            <div class="page-info">
              <input
                class="page-name"
                :value="page.name"
                maxlength="30"
                aria-label="页面名称"
                @focus="selectPage(index)"
                @click.stop
                @change="onPageNameChange(index, $event)"
                @keydown.enter="($event.target as HTMLInputElement).blur()"
              />
              <div class="page-meta">
                <span>{{ page.nodes.length }} 个元素</span>
                <span v-if="pageRhythmOf(index)" class="page-role-chip" :class="`is-${pageRhythmOf(index)!.archetype}`" :title="rhythmTitle(index)">{{ archetypeLabel(index) }}</span>
                <span v-if="pageRhythmOf(index) && pageRhythmOf(index)!.gapPages > 0" class="page-rhythm-gap" :title="rhythmTitle(index)">距互动 {{ pageRhythmOf(index)!.gapPages }} 页</span>
                <span class="page-ops" @click.stop>
                  <button type="button" title="上移" aria-label="上移页面" :disabled="index === 0" @click="store.movePage(index, -1)">
                    <UiIcon name="arrowUp" :size="13" />
                  </button>
                  <button type="button" title="下移" aria-label="下移页面" :disabled="index === store.pages.length - 1" @click="store.movePage(index, 1)">
                    <UiIcon name="arrowDown" :size="13" />
                  </button>
                  <button type="button" title="复制页面" aria-label="复制页面" @click="store.duplicatePage(index)">
                    <UiIcon name="copy" :size="13" />
                  </button>
                  <button type="button" title="删除页面" aria-label="删除页面" class="is-danger" @click="store.deletePage(index)">
                    <UiIcon name="trash" :size="13" />
                  </button>
                </span>
              </div>
            </div>
          </div>
        </div>
        <div v-if="store.pages.length === 0" class="empty-state">还没有页面</div>
      </div>

      <!-- 图层列表 -->
      <div v-else-if="store.leftTab === 'layers'" class="panel-body panel-body-flush">
        <!-- 图层搜索：按名称或文本内容筛选，清空后恢复完整图层树 -->
        <div class="layer-search">
          <UiIcon name="search" :size="14" />
          <input
            v-model="layerQuery"
            type="search"
            class="layer-search-input"
            placeholder="搜索图层名称或文字"
            aria-label="搜索图层"
            spellcheck="false"
          />
          <button v-if="layerQuery" type="button" class="layer-search-clear" title="清空搜索" aria-label="清空搜索" @click="layerQuery = ''">
            <UiIcon name="close" :size="12" />
          </button>
        </div>
        <div class="layers-tip">上方为更靠前的图层，点击选中，Shift 可多选；聚焦后可用方向键切换，左右键折叠分组。</div>
        <div ref="layerListEl" class="layer-list" role="tree" aria-label="图层列表">
          <div
            v-for="(row, rowIndex) in layerRows"
            :key="row.node.id"
            class="layer-row"
            role="treeitem"
            tabindex="0"
            :aria-selected="store.selectedIds.includes(row.node.id)"
            :aria-expanded="row.hasChildren ? !row.collapsed : undefined"
            :aria-level="row.depth + 1"
            :data-layer-index="rowIndex"
            :class="{ 'is-selected': store.selectedIds.includes(row.node.id), 'is-hidden-node': !row.node.visible, 'is-locked': row.node.locked }"
            :style="{ paddingLeft: `${8 + row.depth * 16}px` }"
            @click="onLayerClick(row.node, $event)"
            @keydown="onLayerKeydown($event, row, rowIndex)"
          >
            <button
              v-if="row.hasChildren"
              type="button"
              class="layer-caret"
              :aria-label="row.collapsed ? '展开分组' : '折叠分组'"
              @click.stop="toggleGroup(row.node.id)"
            >
              <UiIcon :name="row.collapsed ? 'chevronRight' : 'chevronDown'" :size="12" />
            </button>
            <span v-else class="layer-caret-space"></span>
            <UiIcon class="layer-type-icon" :name="LAYER_ICONS[row.node.type]" :size="14" />
            <span class="layer-name ellipsis" :title="layerLabel(row.node)">{{ layerLabel(row.node) }}</span>
            <span class="layer-ops" @click.stop>
              <button
                type="button"
                title="上移一层"
                aria-label="上移一层"
                @click="store.reorderNode(row.node.id, 'forward')"
              >
                <UiIcon name="arrowUp" :size="12" />
              </button>
              <button
                type="button"
                title="下移一层"
                aria-label="下移一层"
                @click="store.reorderNode(row.node.id, 'backward')"
              >
                <UiIcon name="arrowDown" :size="12" />
              </button>
              <button
                type="button"
                :title="row.node.visible ? '隐藏' : '显示'"
                :aria-label="row.node.visible ? '隐藏图层' : '显示图层'"
                @click="store.toggleNodeVisibility(row.node.id)"
              >
                <UiIcon :name="row.node.visible ? 'eye' : 'eyeOff'" :size="13" />
              </button>
              <button
                type="button"
                :title="row.node.locked ? '解锁' : '锁定'"
                :aria-label="row.node.locked ? '解锁图层' : '锁定图层'"
                @click="store.toggleNodeLock(row.node.id)"
              >
                <UiIcon :name="row.node.locked ? 'lock' : 'unlock'" :size="13" />
              </button>
            </span>
          </div>
          <div v-if="layerRows.length === 0" class="empty-state">
            <template v-if="normalizedLayerQuery">
              <strong>没有匹配的图层</strong>
              换个关键词试试，或清空搜索框查看全部图层
            </template>
            <template v-else>
              <strong>本页暂无元素</strong>
              从最左侧工具栏添加文字、形状或组件
            </template>
          </div>
        </div>
      </div>

      <!-- 素材列表 -->
      <div v-else class="panel-body">
        <div class="asset-upload-row">
          <button type="button" class="btn btn-sm asset-upload-btn" :disabled="uploading" @click="pickImageFile">
            <UiIcon name="image" :size="14" />
            <span>上传图片</span>
          </button>
          <button type="button" class="btn btn-sm asset-upload-btn" :disabled="uploading" @click="pickAudioFile">
            <UiIcon name="music" :size="14" />
            <span>上传音频</span>
          </button>
        </div>
        <!-- 素材预览：点击图片缩略图放大查看，音频缩略图点击试听 -->
        <div v-if="previewAsset && previewAsset.kind === 'image'" class="asset-preview">
          <img :src="previewAsset.dataUrl" :alt="previewAsset.name" />
          <div class="asset-preview-bar">
            <span class="ellipsis">{{ previewAsset.name }}<template v-if="previewAsset.width && previewAsset.height"> · {{ previewAsset.width }}×{{ previewAsset.height }}</template></span>
            <button type="button" title="关闭预览" aria-label="关闭预览" @click="previewAssetId = null">
              <UiIcon name="close" :size="13" />
            </button>
          </div>
        </div>
        <div v-if="sortedAssets.length === 0" class="empty-state">
          <strong>还没有素材</strong>
          上传的图片与音频会内嵌在项目里，可在此拖入画布或用于旁白与交互音效。
        </div>
        <div v-else class="asset-list">
          <div
            v-for="asset in sortedAssets"
            :key="asset.id"
            class="asset-item"
            :class="{ 'is-audio': asset.kind === 'audio', 'is-previewing': previewAssetId === asset.id }"
            :draggable="asset.kind === 'image'"
            @dragstart="onAssetDragStart($event, asset)"
          >
            <div
              class="asset-thumb"
              role="button"
              tabindex="0"
              :title="asset.kind === 'image' ? '点击放大预览' : '点击试听'"
              :aria-label="asset.kind === 'image' ? `预览图片素材 ${asset.name}` : `试听音频素材 ${asset.name}`"
              @click="onAssetThumbClick(asset)"
              @keydown.enter.prevent="onAssetThumbClick(asset)"
              @keydown.space.prevent="onAssetThumbClick(asset)"
            >
              <img v-if="asset.kind === 'image'" :src="asset.dataUrl" :alt="asset.name" draggable="false" />
              <UiIcon v-else :name="playingId === asset.id ? 'stop' : 'music'" :size="20" />
            </div>
            <div class="asset-info">
              <div class="asset-name ellipsis" :title="asset.name">{{ asset.name }}</div>
              <div class="asset-meta">
                <span>{{ asset.kind === 'image' ? '图片' : '音频' }}</span>
                <span v-if="asset.width && asset.height">{{ asset.width }}×{{ asset.height }}</span>
                <span v-if="asset.size">{{ formatBytes(asset.size) }}</span>
              </div>
              <div class="asset-ops">
                <button v-if="asset.kind === 'image'" type="button" class="mini-link" @click="placeImage(asset)">放入画布</button>
                <button v-else type="button" class="mini-link" @click="previewAudioAsset(asset)">
                  {{ playingId === asset.id ? '停止试听' : '试听' }}
                </button>
                <button type="button" class="mini-link is-danger" @click="deleteAsset(asset)">删除</button>
              </div>
            </div>
          </div>
        </div>
        <div class="asset-hint">
          <UiIcon name="info" :size="13" />
          <span>拖拽图片素材到画布可直接放置；音频可在页面旁白或交互动作中选用。</span>
        </div>
      </div>
    </template>

    <div v-else class="collapsed-strip">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="strip-btn"
        :class="{ 'is-active': store.leftTab === tab.id }"
        :title="tab.label"
        :aria-label="tab.label"
        @click="store.leftTab = tab.id; store.leftCollapsed = false"
      >
        <UiIcon :name="tab.icon" :size="18" />
      </button>
      <button type="button" class="strip-btn strip-expand" title="展开面板" aria-label="展开面板" @click="store.leftCollapsed = false">
        <UiIcon name="chevronRight" :size="16" />
      </button>
    </div>

    <input ref="imageInput" type="file" class="sr-only" accept="image/*" multiple @change="onImageUpload" />
    <input ref="audioInput" type="file" class="sr-only" accept="audio/*" multiple @change="onAudioUpload" />
    <!-- 版式选择弹窗：新建页面或向当前页插入版式 -->
    <PageLayoutPicker :open="store.showLayoutPicker" @close="closeLayoutPicker" />
  </aside>
</template>

<style scoped>
.left-panel {
  width: 272px;
  flex: none;
  min-height: 0;
  background: #fbfcfb;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 12;
}
.left-panel.is-collapsed {
  width: 44px;
}
.panel-tabs {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 6px;
  border-bottom: 1px solid var(--line-soft);
  flex: none;
}
.panel-tab {
  flex: 1;
  height: 30px;
  margin-right: 3px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 4px;
  transition: background 0.14s ease, color 0.14s ease;
  white-space: nowrap;
}
.panel-tab .ui-icon {
  margin-right: 4px;
}
.panel-tab em {
  margin-left: 4px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
}
.panel-tab:hover {
  background: var(--paper-2);
  color: var(--text);
}
.panel-tab.is-active {
  background: var(--pine);
  color: #f2f8f6;
}
.panel-tab.is-active em {
  color: rgba(242, 248, 246, 0.6);
}
.collapse-btn {
  width: 24px;
  height: 28px;
  flex: none;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--faint);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.collapse-btn:hover {
  background: var(--paper-2);
  color: var(--text);
}
.panel-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px;
  display: flex;
  flex-direction: column;
}
.panel-body-flush {
  padding: 0;
}
.panel-actions {
  margin-bottom: 10px;
  flex: none;
}
.page-actions {
  display: flex;
  align-items: center;
}
.page-new-btn {
  flex: 1;
  min-width: 0;
}
.page-layout-btn {
  flex: none;
  margin-left: 6px;
}
.page-list {
  display: flex;
  flex-direction: column;
}
.page-card {
  display: flex;
  flex-direction: column;
  margin-bottom: 10px;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  cursor: pointer;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.page-card:hover {
  border-color: #bccfc7;
}
.page-card.is-active {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 3px rgba(29, 92, 84, 0.12);
}
.page-thumb-box {
  position: relative;
  aspect-ratio: 16 / 9;
  background: #e9efec;
  overflow: hidden;
}
.page-number {
  position: absolute;
  left: 6px;
  top: 6px;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: rgba(11, 20, 21, 0.7);
  color: #f2f7f5;
  font-family: var(--font-mono);
  font-size: 11px;
  display: inline-flex;
  align-items: center;
}
.page-anim-dot {
  position: absolute;
  right: 7px;
  top: 7px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 0 3px rgba(244, 183, 64, 0.28);
}
.page-info {
  padding: 7px 8px 6px;
}
.page-name {
  width: 100%;
  height: 26px;
  padding: 0 5px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  outline: none;
}
.page-name:hover {
  border-color: var(--line);
}
.page-name:focus {
  border-color: var(--pine-3);
  background: #fff;
}
.page-meta {
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  font-size: 11px;
  color: var(--faint);
}
.page-ops {
  display: inline-flex;
  align-items: center;
}
.page-ops button {
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.page-ops button:hover:not(:disabled) {
  background: var(--paper-2);
  color: var(--text);
}
.page-ops button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
.page-ops button.is-danger:hover {
  background: var(--danger-soft);
  color: var(--danger);
}
/* 图层搜索框 */
.layer-search {
  flex: none;
  display: flex;
  align-items: center;
  margin: 8px 10px 0;
  padding: 0 8px;
  height: 30px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--faint);
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.layer-search:focus-within {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.16);
}
.layer-search .ui-icon {
  flex: none;
  margin-right: 6px;
}
.layer-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12px;
  color: var(--text);
}
.layer-search-input::-webkit-search-cancel-button {
  display: none;
}
.layer-search-clear {
  flex: none;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.layer-search-clear:hover {
  background: var(--paper-2);
  color: var(--text);
}
.layers-tip {
  padding: 8px 12px;
  font-size: 11px;
  color: var(--faint);
  border-bottom: 1px solid var(--line-soft);
  flex: none;
}
.layer-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
}
.layer-row {
  display: flex;
  align-items: center;
  height: 34px;
  padding-right: 6px;
  cursor: pointer;
  border-left: 2px solid transparent;
  user-select: none;
}
.layer-row:focus-visible {
  outline: 2px solid var(--gold-deep);
  outline-offset: -2px;
}
.layer-row:focus-within .layer-ops {
  display: inline-flex;
}
.layer-row:hover {
  background: var(--paper-2);
}
.layer-row.is-selected {
  background: rgba(29, 92, 84, 0.12);
  border-left-color: var(--pine-3);
}
.layer-row.is-hidden-node .layer-name,
.layer-row.is-hidden-node .layer-type-icon {
  opacity: 0.42;
}
.layer-row.is-locked .layer-name {
  color: var(--muted);
}
.layer-caret {
  width: 18px;
  height: 22px;
  flex: none;
  border: none;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  border-radius: 4px;
}
.layer-caret:hover {
  background: rgba(14, 27, 28, 0.08);
}
.layer-caret-space {
  width: 18px;
  flex: none;
}
.layer-type-icon {
  flex: none;
  margin-right: 6px;
  color: var(--pine-3);
}
.layer-name {
  flex: 1;
  font-size: 12.5px;
  color: var(--text);
}
.layer-ops {
  display: none;
  align-items: center;
  flex: none;
  margin-left: 4px;
}
.layer-row:hover .layer-ops,
.layer-row.is-selected .layer-ops {
  display: inline-flex;
}
.layer-ops button {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.layer-ops button:hover {
  background: rgba(14, 27, 28, 0.09);
  color: var(--text);
}
.asset-upload-row {
  display: flex;
  flex: none;
  margin-bottom: 10px;
}
.asset-upload-btn {
  flex: 1;
}
.asset-upload-btn + .asset-upload-btn {
  margin-left: 6px;
}
/* 素材预览面板：点击缩略图后在列表上方放大显示 */
.asset-preview {
  flex: none;
  margin-bottom: 10px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #0f2624;
  overflow: hidden;
}
.asset-preview img {
  display: block;
  width: 100%;
  max-height: 170px;
  object-fit: contain;
  background: #0b1c1a;
}
.asset-preview-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 6px 5px 9px;
  font-size: 11px;
  color: #d5e6e2;
}
.asset-preview-bar span {
  min-width: 0;
  margin-right: 8px;
}
.asset-preview-bar button {
  flex: none;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #b9d3cd;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.asset-preview-bar button:hover {
  background: rgba(255, 255, 255, 0.14);
  color: #fff;
}
.asset-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.asset-item {
  display: flex;
  padding: 8px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: #fff;
  cursor: grab;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.asset-item:active {
  cursor: grabbing;
}
.asset-item.is-audio {
  cursor: default;
}
.asset-item.is-previewing {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.14);
}
.asset-thumb {
  width: 64px;
  height: 48px;
  flex: none;
  margin-right: 9px;
  border-radius: 6px;
  background: var(--paper-2);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: var(--pine-3);
  cursor: pointer;
  padding: 0;
  transition: box-shadow 0.14s ease;
}
.asset-thumb:hover {
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.22);
}
.asset-thumb:focus-visible {
  outline: 2px solid var(--pine-3);
  outline-offset: 1px;
}
.asset-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  pointer-events: none;
}
.asset-info {
  flex: 1;
  min-width: 0;
}
.asset-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text);
}
.asset-meta {
  margin-top: 2px;
  display: flex;
  flex-wrap: wrap;
  font-size: 10.5px;
  color: var(--faint);
  font-family: var(--font-mono);
}
.asset-meta span {
  margin-right: 7px;
}
.asset-ops {
  margin-top: 5px;
  display: flex;
  align-items: center;
}
.mini-link {
  border: none;
  background: transparent;
  padding: 0;
  margin-right: 10px;
  font-size: 11.5px;
  color: var(--pine-3);
  cursor: pointer;
}
.mini-link:hover {
  text-decoration: underline;
}
.mini-link.is-danger {
  color: var(--danger);
}
.asset-hint {
  margin-top: 8px;
  flex: none;
  display: flex;
  align-items: flex-start;
  padding: 8px 9px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 11px;
  line-height: 1.6;
}
.asset-hint .ui-icon {
  margin-right: 6px;
  margin-top: 1px;
  flex: none;
}
.collapsed-strip {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 8px;
  height: 100%;
}
.strip-btn {
  width: 34px;
  height: 34px;
  margin-bottom: 6px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.strip-btn:hover {
  background: var(--paper-2);
  color: var(--text);
}
.strip-btn.is-active {
  background: var(--pine);
  color: #f4b740;
}
.strip-expand {
  margin-top: auto;
  margin-bottom: 12px;
}
/* 视觉增强：激活页签图标、页面卡悬停、素材卡悬停与徽标 */
.panel-tab.is-active .ui-icon {
  color: var(--gold-deep);
}
.page-card:hover {
  border-color: #b9cdc5;
  box-shadow: 0 4px 14px rgba(14, 27, 28, 0.1);
}
.page-card:hover .page-thumb-box {
  transform: scale(1.02);
}
.page-card:focus-within {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.12);
}
.asset-item:hover {
  border-color: #b9cdc5;
  box-shadow: 0 3px 10px rgba(14, 27, 28, 0.08);
}
.panel-body::-webkit-scrollbar-thumb {
  background: rgba(29, 92, 84, 0.22);
}
.panel-body::-webkit-scrollbar-thumb:hover {
  background: rgba(29, 92, 84, 0.36);
}
.page-role-chip {
  height: 16px;
  padding: 0 5px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  background: rgba(29, 92, 84, 0.09);
  color: var(--pine-3);
  font-size: 9.5px;
  line-height: 1;
  flex: none;
}
.page-role-chip.is-hook {
  background: rgba(185, 123, 10, 0.16);
  color: #8a5c04;
}
.page-role-chip.is-predict {
  background: rgba(64, 112, 196, 0.14);
  color: #2f5aa3;
}
.page-role-chip.is-branch {
  background: rgba(158, 72, 158, 0.14);
  color: #7e3a7e;
}
.page-role-chip.is-challenge {
  background: rgba(210, 92, 54, 0.14);
  color: #a34425;
}
.page-role-chip.is-review {
  background: rgba(94, 122, 92, 0.16);
  color: #47604a;
}
.page-rhythm-gap {
  color: var(--muted);
  font-size: 9.5px;
  white-space: nowrap;
}
</style>
