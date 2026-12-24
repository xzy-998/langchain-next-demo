<script setup lang="ts">
/**
 * 左侧工具栏：文字、形状、组件、图标、图片五类素材的插入入口。
 * 点击工具栏按钮展开飞层面板，选择后把新节点放到当前视图中心。
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { createNode, createShapeNode, DEFAULT_ACCENT, DEFAULT_GOLD } from '@/shared/defaults';
import { ICON_LIST } from '@/shared/icons';
import { CHART_PALETTE } from '@/shared/palette';
import { createId } from '@/shared/ids';
import type { NodeType, SceneNode, ShapeKind } from '@/shared/types';
import { useEditorStore } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const store = useEditorStore();
const toast = useToastStore();

type FlyoutKey = 'text' | 'shape' | 'component' | 'icon' | 'image';
const openFlyout = ref<FlyoutKey | null>(null);
const iconSearch = ref('');
const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const flyoutEl = ref<HTMLDivElement | null>(null);
const railEl = ref<HTMLDivElement | null>(null);

/** 切换飞层：再次点击同一按钮时收起 */
function toggleFlyout(key: FlyoutKey): void {
  openFlyout.value = openFlyout.value === key ? null : key;
}

/** 插入节点并关闭飞层，同时通知画布聚焦选区 */
function insertNode(node: SceneNode, message?: string): void {
  store.addNodeAtViewportCenter(node);
  openFlyout.value = null;
  if (message) toast.success(message);
}

// ---------------- 文字预设 ----------------

const textPresets: { id: string; label: string; hint: string; create: () => SceneNode }[] = [
  {
    id: 'title',
    label: '大标题',
    hint: '页面主标题 · 64px 加粗',
    create: () =>
      createNode('text', {
        name: '标题',
        text: '标题文字',
        width: 760,
        height: 100,
        style: { fontSize: 64, fontWeight: 700, lineHeight: 1.25, color: '#16211F' },
      }),
  },
  {
    id: 'subtitle',
    label: '副标题',
    hint: '章节或要点小标题 · 36px',
    create: () =>
      createNode('text', {
        name: '副标题',
        text: '副标题文字',
        width: 620,
        height: 60,
        style: { fontSize: 36, fontWeight: 600, lineHeight: 1.35, color: '#33413F' },
      }),
  },
  {
    id: 'body',
    label: '正文段落',
    hint: '自动换行的多行正文 · 24px',
    create: () =>
      createNode('text', {
        name: '正文',
        text: '在这里输入正文内容，文字会自动换行，可在右侧属性面板调整字号、行距与颜色。',
        width: 560,
        height: 150,
        style: { fontSize: 24, fontWeight: 400, lineHeight: 1.7, color: '#3E514D' },
      }),
  },
  {
    id: 'caption',
    label: '标签说明',
    hint: '小字号注释 · 18px',
    create: () =>
      createNode('text', {
        name: '说明文字',
        text: '数据来源：示例说明',
        width: 360,
        height: 36,
        style: { fontSize: 18, fontWeight: 400, lineHeight: 1.5, color: '#6B7E79' },
      }),
  },
  {
    id: 'quote',
    label: '引用金句',
    hint: '衬线大字 · 48px',
    create: () =>
      createNode('text', {
        name: '引用',
        text: '“把复杂讲简单，是最好的表达。”',
        width: 760,
        height: 140,
        style: { fontSize: 48, fontWeight: 700, lineHeight: 1.4, color: '#0F2E2B', fontFamily: '"Source Han Serif SC", "Songti SC", "SimSun", Georgia, serif' },
      }),
  },
  {
    id: 'counter',
    label: '数字计数器',
    hint: '配合「数字滚动」预设动画',
    create: () =>
      createNode('text', {
        name: '数字计数器',
        text: '128',
        width: 260,
        height: 100,
        style: { fontSize: 80, fontWeight: 700, lineHeight: 1.15, color: DEFAULT_ACCENT },
        counter: { from: 0, to: 128, decimals: 0, separator: true, prefix: '', suffix: '' },
      }),
  },
];

// ---------------- 形状 ----------------

const shapeItems: { kind: ShapeKind; label: string }[] = [
  { kind: 'rect', label: '矩形' },
  { kind: 'roundRect', label: '圆角矩形' },
  { kind: 'ellipse', label: '椭圆' },
  { kind: 'triangle', label: '三角形' },
  { kind: 'diamond', label: '菱形' },
  { kind: 'star', label: '星形' },
  { kind: 'polygon', label: '多边形' },
  { kind: 'bubble', label: '对话气泡' },
  { kind: 'chevron', label: '燕尾形' },
  { kind: 'line', label: '线条' },
  { kind: 'arrow', label: '箭头' },
];

/** 生成形状面板的小型 SVG 预览 */
function shapePreview(kind: ShapeKind): string {
  switch (kind) {
    case 'ellipse':
      return '<ellipse cx="18" cy="12" rx="11" ry="7.5" />';
    case 'triangle':
      return '<path d="M18 4 L29 20 H7 Z" />';
    case 'diamond':
      return '<path d="M18 3 L30 12 L18 21 L6 12 Z" />';
    case 'star':
      return '<path d="M18 2.5 L21.3 9 L28.5 10 L23.2 15.1 L24.5 22.2 L18 18.7 L11.5 22.2 L12.8 15.1 L7.5 10 L14.7 9 Z" />';
    case 'polygon':
      return '<path d="M18 3 L27.6 7.5 L30 17.5 L22.8 25 L13.2 25 L6 17.5 L8.4 7.5 Z" />';
    case 'bubble':
      return '<path d="M5 6 H31 V18 H18 L12 22 V18 H5 Z" />';
    case 'chevron':
      return '<path d="M8 5 H25 L31 12 L25 19 H8 L14 12 Z" />';
    case 'roundRect':
      return '<rect x="5" y="5" width="26" height="14" rx="5" />';
    case 'line':
      return '<path d="M5 12 H31" stroke-width="2.4" fill="none" />';
    case 'arrow':
      return '<path d="M5 12 H29 M23 7 L29 12 L23 17" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" />';
    case 'rect':
    default:
      return '<rect x="5" y="5" width="26" height="14" />';
  }
}

// ---------------- 组件 ----------------

const componentItems: { type: NodeType; label: string; hint: string; icon: string; create: () => SceneNode }[] = [
  {
    type: 'button',
    label: '按钮',
    hint: '带悬停反馈与点击交互的按钮',
    icon: 'cursor',
    create: () =>
      createNode('button', {
        label: '开始学习',
        icon: 'arrowRight',
        iconPosition: 'right',
        width: 220,
        height: 62,
      }),
  },
  {
    type: 'hotspot',
    label: '热点提示',
    hint: '脉冲圆点，点击弹出说明气泡',
    icon: 'target',
    create: () => createNode('hotspot', { label: '点击查看', tip: '在这里填写热点说明，点击热点即可弹出提示。' }),
  },
  {
    type: 'flipCard',
    label: '翻转卡片',
    hint: '点击后以 3D 翻转展示背面内容',
    icon: 'refresh',
    create: () => createNode('flipCard', {}),
  },
  {
    type: 'quizChoice',
    label: '选择题',
    hint: '支持单选/多选、即时判题与解析',
    icon: 'check',
    create: () => createNode('quizChoice', {}),
  },
  {
    type: 'tabs',
    label: '标签页',
    hint: '在同一区域切换多组图文内容',
    icon: 'blocks',
    create: () => createNode('tabs', {}),
  },
  {
    type: 'timer',
    label: '计时器',
    hint: '倒计时或秒表，适合课堂限时活动',
    icon: 'clock',
    create: () => createNode('timer', {}),
  },
  {
    type: 'progress',
    label: '进度条',
    hint: '百分比展示，支持填充动画',
    icon: 'chartLine',
    create: () => createNode('progress', {}),
  },
  {
    type: 'chart',
    label: '数据图表',
    hint: '柱状、条形、折线、面积、饼图、环形图',
    icon: 'chartBar',
    create: () =>
      createNode('chart', {
        options: { palette: [...CHART_PALETTE] },
      }),
  },
  {
    type: 'table',
    label: '数据表格',
    hint: '表头、斑马纹与自适应列宽',
    icon: 'grid',
    create: () => createNode('table', {}),
  },
  {
    type: 'effect',
    label: '粒子特效',
    hint: '礼花、星光、雪花、气泡与萤火虫',
    icon: 'sparkles',
    create: () => createNode('effect', { colors: [DEFAULT_GOLD, '#FF7A59', '#5FD3C4', '#2457F5', '#FFFFFF'] }),
  },
  // ---------------- 新增交互组件入口 ----------------
  {
    type: 'stepper',
    label: '步骤条',
    hint: '步骤进度与时间线 · 可点击切换',
    icon: 'list',
    create: () => createNode('stepper', {}),
  },
  {
    type: 'slider',
    label: '滑块',
    hint: '拖动调值 · 可联动变量',
    icon: 'settings',
    create: () => createNode('slider', {}),
  },
  {
    type: 'codeBlock',
    label: '代码块',
    hint: '带行号与高亮的代码展示',
    icon: 'edit',
    create: () => createNode('codeBlock', {}),
  },
  {
    type: 'fillBlank',
    label: '填空题',
    hint: '输入答案并自动判分',
    icon: 'text',
    create: () => createNode('fillBlank', {}),
  },
  {
    type: 'sortable',
    label: '拖拽排序',
    hint: '拖动排序并检查答案',
    icon: 'drag',
    create: () => createNode('sortable', {}),
  },
  {
    type: 'matching',
    label: '连线配对',
    hint: '点击左右配对并检查',
    icon: 'link',
    create: () => createNode('matching', {}),
  },
];

// ---------------- 图标 ----------------

/** 按关键词过滤内置图标 */
const filteredIcons = computed(() => {
  const keyword = iconSearch.value.trim().toLowerCase();
  if (!keyword) return ICON_LIST;
  return ICON_LIST.filter((icon) => icon.name.toLowerCase().includes(keyword) || icon.label.toLowerCase().includes(keyword) || icon.category.includes(keyword));
});

/** 使用内置图标创建图标节点 */
function insertIcon(name: string): void {
  insertNode(
    createNode('icon', {
      name: `图标 · ${name}`,
      icon: name,
      width: 96,
      height: 96,
      color: DEFAULT_ACCENT,
    }),
  );
}

// ---------------- 图片上传 ----------------

function pickImage(): void {
  fileInput.value?.click();
}

/** 读取图片文件为 Data URL 并创建图片素材与节点 */
async function onImageFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    toast.warn('请选择图片文件（PNG、JPG、WebP、SVG 等）');
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    toast.warn('图片超过 8MB，建议压缩后再导入以保证导出文件体积');
  }
  uploading.value = true;
  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.readAsDataURL(file);
    });
    const dimensions = await new Promise<{ width: number; height: number }>((resolve) => {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth || 1, height: image.naturalHeight || 1 });
      image.onerror = () => resolve({ width: 4, height: 3 });
      image.src = dataUrl;
    });
    const assetId = createId('as');
    const asset = {
      id: assetId,
      name: file.name.replace(/\.[^.]+$/, '') || '图片',
      kind: 'image' as const,
      mime: file.type || 'image/png',
      dataUrl,
      width: dimensions.width,
      height: dimensions.height,
      size: file.size,
    };
    store.addAsset(asset);
    const width = 480;
    const height = Math.round(width * (dimensions.height / Math.max(1, dimensions.width)));
    insertNode(
      createNode('image', {
        name: asset.name,
        assetId,
        fit: 'cover',
        width,
        height: Math.max(60, Math.min(720, height)),
      }),
      '已添加图片',
    );
  } catch (error) {
    toast.error(`图片添加失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    uploading.value = false;
  }
}

// ---------------- 点击外部关闭飞层 ----------------

function onDocPointerDown(event: PointerEvent): void {
  if (!openFlyout.value) return;
  const target = event.target as Node;
  if (flyoutEl.value?.contains(target) || railEl.value?.contains(target)) return;
  openFlyout.value = null;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && openFlyout.value) openFlyout.value = null;
}

onMounted(() => {
  document.addEventListener('pointerdown', onDocPointerDown, true);
  window.addEventListener('keydown', onKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true);
  window.removeEventListener('keydown', onKeyDown);
});
</script>

<template>
  <aside class="tool-rail-wrap">
    <div class="tool-rail" ref="railEl" role="toolbar" aria-label="插入工具">
      <button
        type="button"
        class="rail-btn"
        :class="{ 'is-active': openFlyout === 'text' }"
        title="文字"
        @click="toggleFlyout('text')"
      >
        <UiIcon name="text" :size="20" />
        <span>文字</span>
      </button>
      <button
        type="button"
        class="rail-btn"
        :class="{ 'is-active': openFlyout === 'shape' }"
        title="形状"
        @click="toggleFlyout('shape')"
      >
        <UiIcon name="shapes" :size="20" />
        <span>形状</span>
      </button>
      <button
        type="button"
        class="rail-btn"
        :class="{ 'is-active': openFlyout === 'component' }"
        title="组件"
        @click="toggleFlyout('component')"
      >
        <UiIcon name="components" :size="20" />
        <span>组件</span>
      </button>
      <button
        type="button"
        class="rail-btn"
        :class="{ 'is-active': openFlyout === 'icon' }"
        title="图标"
        @click="toggleFlyout('icon')"
      >
        <UiIcon name="target" :size="20" />
        <span>图标</span>
      </button>
      <button
        type="button"
        class="rail-btn"
        :class="{ 'is-active': openFlyout === 'image' }"
        title="图片"
        @click="toggleFlyout('image')"
      >
        <UiIcon name="image" :size="20" />
        <span>图片</span>
      </button>
    </div>

    <div v-if="openFlyout" ref="flyoutEl" class="tool-flyout" :class="`flyout-${openFlyout}`">
      <!-- 文字 -->
      <template v-if="openFlyout === 'text'">
        <div class="flyout-head">
          <span class="flyout-title">添加文字</span>
          <button type="button" class="flyout-close" aria-label="收起面板" @click="openFlyout = null">
            <UiIcon name="close" :size="15" />
          </button>
        </div>
        <div class="flyout-body">
          <button v-for="preset in textPresets" :key="preset.id" type="button" class="preset-row" @click="insertNode(preset.create())">
            <span class="preset-sample" :class="`sample-${preset.id}`">Aa</span>
            <span class="preset-text">
              <strong>{{ preset.label }}</strong>
              <em>{{ preset.hint }}</em>
            </span>
            <UiIcon name="plus" :size="15" />
          </button>
          <div class="flyout-tip">双击画布上的文字即可直接编辑内容。</div>
        </div>
      </template>

      <!-- 形状 -->
      <template v-else-if="openFlyout === 'shape'">
        <div class="flyout-head">
          <span class="flyout-title">添加形状</span>
          <button type="button" class="flyout-close" aria-label="收起面板" @click="openFlyout = null">
            <UiIcon name="close" :size="15" />
          </button>
        </div>
        <div class="flyout-body">
          <div class="shape-grid">
            <button
              v-for="item in shapeItems"
              :key="item.kind"
              type="button"
              class="shape-tile"
              :title="`添加${item.label}`"
              @click="insertNode(createShapeNode(item.kind, 0, 0))"
            >
              <svg class="shape-preview" viewBox="0 0 36 24" fill="currentColor" aria-hidden="true" v-html="shapePreview(item.kind)"></svg>
              <span>{{ item.label }}</span>
            </button>
          </div>
          <div class="flyout-tip">可在右侧属性面板调整填充渐变、描边与圆角。</div>
        </div>
      </template>

      <!-- 组件 -->
      <template v-else-if="openFlyout === 'component'">
        <div class="flyout-head">
          <span class="flyout-title">添加交互组件</span>
          <button type="button" class="flyout-close" aria-label="收起面板" @click="openFlyout = null">
            <UiIcon name="close" :size="15" />
          </button>
        </div>
        <div class="flyout-body">
          <button v-for="item in componentItems" :key="item.type" type="button" class="comp-row" @click="insertNode(item.create())">
            <span class="comp-icon">
              <UiIcon :name="item.icon" :size="18" />
            </span>
            <span class="preset-text">
              <strong>{{ item.label }}</strong>
              <em>{{ item.hint }}</em>
            </span>
          </button>
        </div>
      </template>

      <!-- 图标 -->
      <template v-else-if="openFlyout === 'icon'">
        <div class="flyout-head">
          <span class="flyout-title">内置图标</span>
          <button type="button" class="flyout-close" aria-label="收起面板" @click="openFlyout = null">
            <UiIcon name="close" :size="15" />
          </button>
        </div>
        <div class="icon-search">
          <UiIcon name="search" :size="14" />
          <input v-model="iconSearch" type="text" placeholder="搜索图标名称或分类…" aria-label="搜索图标" />
        </div>
        <div class="flyout-body icon-body">
          <button
            v-for="icon in filteredIcons"
            :key="icon.name"
            type="button"
            class="icon-tile"
            :title="`${icon.label}（${icon.name}）`"
            @click="insertIcon(icon.name)"
          >
            <UiIcon :name="icon.name" :size="20" />
          </button>
          <div v-if="filteredIcons.length === 0" class="flyout-empty">没有匹配的图标</div>
        </div>
      </template>

      <!-- 图片 -->
      <template v-else>
        <div class="flyout-head">
          <span class="flyout-title">添加图片</span>
          <button type="button" class="flyout-close" aria-label="收起面板" @click="openFlyout = null">
            <UiIcon name="close" :size="15" />
          </button>
        </div>
        <div class="flyout-body">
          <button type="button" class="upload-drop" :disabled="uploading" @click="pickImage">
            <UiIcon name="upload" :size="22" />
            <strong>{{ uploading ? '正在读取图片…' : '选择本地图片' }}</strong>
            <em>PNG / JPG / WebP / SVG</em>
          </button>
          <div class="flyout-tip">
            图片会内嵌进项目与导出的 HTML，离线也能正常显示。已上传的素材也可以从左侧「素材」面板拖到画布。
          </div>
        </div>
      </template>
    </div>

    <input ref="fileInput" type="file" class="sr-only" accept="image/*" @change="onImageFile" />
  </aside>
</template>

<style scoped>
.tool-rail-wrap {
  position: relative;
  flex: none;
  z-index: 24;
}
.tool-rail {
  width: 60px;
  height: 100%;
  background: #fbfcfb;
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 10px;
}
.rail-btn {
  width: 48px;
  height: 52px;
  margin-bottom: 6px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
}
.rail-btn span {
  margin-top: 3px;
  font-size: 10.5px;
  letter-spacing: 0.02em;
}
.rail-btn:hover {
  background: var(--paper-2);
  color: var(--text);
}
.rail-btn.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #f4b740;
}
.tool-flyout {
  position: absolute;
  left: 66px;
  top: 8px;
  width: 296px;
  max-height: calc(100% - 20px);
  display: flex;
  flex-direction: column;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 18px 44px rgba(8, 20, 19, 0.22);
  overflow: hidden;
}
.flyout-icon {
  width: 300px;
}
.flyout-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-bottom: 1px solid var(--line-soft);
  flex: none;
}
.flyout-title {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
}
.flyout-close {
  width: 26px;
  height: 26px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.flyout-close:hover {
  background: var(--paper-2);
  color: var(--text);
}
.flyout-body {
  padding: 10px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}
.flyout-tip {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.65;
}
.preset-row,
.comp-row {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  color: var(--text);
  transition: background 0.14s ease, border-color 0.14s ease;
}
.preset-row + .preset-row,
.comp-row + .comp-row {
  margin-top: 2px;
}
.preset-row:hover,
.comp-row:hover {
  background: var(--paper-2);
  border-color: var(--line);
}
.preset-sample {
  width: 40px;
  height: 40px;
  flex: none;
  margin-right: 10px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  font-family: var(--font-display);
}
.sample-title {
  font-size: 14px;
}
.sample-subtitle {
  font-size: 12.5px;
}
.sample-body {
  font-size: 9px;
  font-weight: 400;
  color: var(--muted);
}
.sample-caption {
  font-size: 9px;
  font-weight: 400;
  color: var(--faint);
}
.sample-quote {
  font-size: 11px;
  color: var(--pine);
}
.sample-counter {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--pine-3);
}
.preset-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.preset-text strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.preset-text em {
  margin-top: 1px;
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.4;
}
.preset-row > .ui-icon {
  color: var(--faint);
  flex: none;
  margin-left: 6px;
}
.shape-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
.shape-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 3px;
  padding: 10px 2px 8px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: #fff;
  color: var(--text-2);
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.shape-tile:hover {
  background: var(--paper-2);
  border-color: #bfd0c9;
  color: var(--pine);
}
.shape-preview {
  width: 40px;
  height: 27px;
  color: var(--pine-3);
}
.shape-tile span {
  margin-top: 4px;
  font-size: 10.5px;
  color: var(--muted);
  white-space: nowrap;
}
.comp-icon {
  width: 36px;
  height: 36px;
  flex: none;
  margin-right: 10px;
  border-radius: 9px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.icon-search {
  margin: 8px 10px 4px;
  display: flex;
  align-items: center;
  padding: 0 8px;
  height: 32px;
  border: 1px solid var(--line);
  border-radius: 8px;
  color: var(--muted);
  background: #fff;
}
.icon-search input {
  flex: 1;
  min-width: 0;
  margin-left: 6px;
  border: none;
  outline: none;
  font-size: 12.5px;
  font-family: inherit;
  color: var(--text);
  background: transparent;
}
.icon-body {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  max-height: 340px;
}
.icon-tile {
  width: 40px;
  height: 40px;
  margin: 3px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease, border-color 0.12s ease;
}
.icon-tile:hover {
  background: var(--paper-2);
  border-color: #c4d4cd;
  color: var(--pine);
}
.flyout-empty {
  width: 100%;
  padding: 20px 0;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
}
.upload-drop {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 22px 12px;
  border: 1.5px dashed #b7c9c2;
  border-radius: 12px;
  background: var(--paper-2);
  color: var(--pine-3);
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.upload-drop:hover:not(:disabled) {
  background: #e4eeea;
  border-color: var(--pine-3);
}
.upload-drop strong {
  margin-top: 8px;
  font-size: 13px;
  color: var(--text);
}
.upload-drop em {
  margin-top: 3px;
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
}
</style>
