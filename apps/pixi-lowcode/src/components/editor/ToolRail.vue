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

// ---------------- 我的组件 ----------------
const componentName = ref('');
const deletingComponentId = ref<string | null>(null);
/** 当前是否有可保存为组件的顶层选中元素 */
const canSaveComponent = computed(() => store.selectedTopLevelNodes.length > 0);

/** 切换飞层：再次点击同一按钮时收起，并重置组件删除确认状态 */
function toggleFlyout(key: FlyoutKey): void {
  deletingComponentId.value = null;
  openFlyout.value = openFlyout.value === key ? null : key;
}

/** 插入节点并关闭飞层，同时通知画布聚焦选区 */
function insertNode(node: SceneNode, message?: string): void {
  store.addNodeAtViewportCenter(node);
  openFlyout.value = null;
  if (message) toast.success(message);
}

/** 把当前选中的顶层元素保存为可复用组件，成功后清空名称输入 */
function saveCurrentSelectionAsComponent(): void {
  if (!canSaveComponent.value) {
    toast.warn('请先在画布上选择至少一个顶层元素');
    return;
  }
  const record = store.saveSelectionAsComponent(componentName.value);
  if (record) {
    componentName.value = '';
    deletingComponentId.value = null;
  }
}

/** 把已保存组件插入当前页并关闭飞出面板 */
function insertComponent(id: string): void {
  const ids = store.insertSavedComponent(id);
  if (ids && ids.length > 0) {
    openFlyout.value = null;
    deletingComponentId.value = null;
  }
}

/** 把内置示例组件插入当前页并关闭飞出面板 */
function insertBuiltinPreset(id: string): void {
  const ids = store.insertBuiltinComponent(id);
  if (ids && ids.length > 0) {
    openFlyout.value = null;
    deletingComponentId.value = null;
  }
}

/** 删除组件：首次点击进入待确认状态，再次点击才真正删除 */
function onDeleteComponent(id: string): void {
  if (deletingComponentId.value !== id) {
    deletingComponentId.value = id;
    return;
  }
  deletingComponentId.value = null;
  store.deleteSavedComponentById(id);
  toast.success('已删除组件');
}

/** 鼠标移出组件行时取消待确认删除状态 */
function cancelDeleteComponent(id: string): void {
  if (deletingComponentId.value === id) deletingComponentId.value = null;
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
    hint: '柱状、条形、折线、面积、饼图、环形图、雷达图、散点图',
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
  deletingComponentId.value = null;
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && openFlyout.value) {
    openFlyout.value = null;
    deletingComponentId.value = null;
  }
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
        <div class="flyout-body comp-flyout-body">
          <!-- 我的组件：保存当前选中并复用 -->
          <div class="saved-comp-block">
            <div class="flyout-section-head">
              <span class="flyout-section-title">我的组件</span>
              <em>{{ store.savedComponents.length }} 个</em>
            </div>
            <input
              v-model="componentName"
              class="input input-sm comp-name-input"
              type="text"
              maxlength="30"
              placeholder="组件名称（可选）"
              aria-label="组件名称"
              :disabled="!canSaveComponent"
              @keydown.enter.prevent="saveCurrentSelectionAsComponent"
            />
            <button
              type="button"
              class="btn btn-primary btn-sm comp-save-btn"
              :disabled="!canSaveComponent"
              :title="canSaveComponent ? '将当前选中的顶层元素保存为可复用组件' : '请先在画布上选择至少一个顶层元素'"
              @click="saveCurrentSelectionAsComponent"
            >
              <UiIcon name="save" :size="14" />
              <span>保存选中为组件</span>
            </button>
            <div v-if="!canSaveComponent" class="comp-save-hint">先在画布上选中元素再保存，支持单个元素或多个元素组合。</div>
            <!-- 内置示例组件：无需保存即可一键插入，带入场动画与可点击交互 -->
            <div class="flyout-section-head preset-section-head">
              <span class="flyout-section-title">示例组件</span>
              <em>{{ store.builtinComponents.length }} 个 · 可直接插入</em>
            </div>
            <ul class="builtin-comp-list">
              <li v-for="preset in store.builtinComponents" :key="preset.id" class="builtin-comp-row" :title="preset.description">
                <span class="builtin-comp-main">
                  <strong>{{ preset.name }}</strong>
                  <em>{{ preset.description }}</em>
                </span>
                <button
                  type="button"
                  class="btn btn-sm builtin-comp-insert"
                  :title="`插入示例组件「${preset.name}」到当前页`"
                  :aria-label="`插入示例组件「${preset.name}」`"
                  @click="insertBuiltinPreset(preset.id)"
                >
                  <UiIcon name="plus" :size="13" />
                  <span>插入</span>
                </button>
              </li>
            </ul>
            <div class="flyout-section-head preset-section-head saved-preset-head">
              <span class="flyout-section-title">已保存组件</span>
              <em>{{ store.savedComponents.length }} 个</em>
            </div>
            <div v-if="store.savedComponents.length === 0" class="saved-comp-empty">
              还没有保存的组件。选中画布元素后点击上方按钮，即可保存并在这里一键插入，保留动画与交互。
            </div>
            <ul v-else class="saved-comp-list">
              <li
                v-for="item in store.savedComponents"
                :key="item.id"
                class="saved-comp-row"
                @mouseleave="cancelDeleteComponent(item.id)"
              >
                <span class="saved-comp-main">
                  <strong :title="item.name">{{ item.name }}</strong>
                  <em>{{ Math.round(item.width) }} × {{ Math.round(item.height) }}</em>
                </span>
                <button
                  type="button"
                  class="btn btn-sm saved-comp-insert"
                  :title="`插入组件「${item.name}」到当前页`"
                  @click="insertComponent(item.id)"
                >
                  <UiIcon name="plus" :size="13" />
                  <span>插入</span>
                </button>
                <button
                  type="button"
                  class="btn btn-sm saved-comp-delete"
                  :class="{ 'is-confirm': deletingComponentId === item.id }"
                  :title="deletingComponentId === item.id ? '再次点击确认删除' : '删除组件'"
                  :aria-label="deletingComponentId === item.id ? `确认删除组件 ${item.name}` : `删除组件 ${item.name}`"
                  @click="onDeleteComponent(item.id)"
                >
                  <UiIcon :name="deletingComponentId === item.id ? 'check' : 'trash'" :size="13" />
                  <span v-if="deletingComponentId === item.id">确认删除</span>
                </button>
              </li>
            </ul>
          </div>
          <!-- 内置交互组件 -->
          <div class="flyout-section-head comp-builtin-head">
            <span class="flyout-section-title">内置组件</span>
            <em>{{ componentItems.length }} 个</em>
          </div>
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
  font-size: 11px;
  font-weight: 400;
  color: var(--muted);
}
.sample-caption {
  font-size: 11px;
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
/* 我的组件区块 */
.comp-flyout-body {
  padding-top: 8px;
}
.saved-comp-block {
  margin-bottom: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line-soft);
}
.flyout-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 2px 6px;
}
.flyout-section-head em {
  font-style: normal;
  font-size: 10.5px;
  color: var(--faint);
}
.flyout-section-title {
  font-size: 11.5px;
  font-weight: 700;
  color: var(--muted);
  letter-spacing: 0.04em;
}
.comp-name-input {
  margin-bottom: 6px;
}
.comp-save-btn {
  width: 100%;
}
.comp-save-btn .ui-icon {
  margin-right: 4px;
}
.comp-save-hint {
  margin-top: 5px;
  font-size: 10.5px;
  color: var(--faint);
  line-height: 1.5;
}
.saved-comp-empty {
  margin-top: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 11px;
  line-height: 1.6;
}
.preset-section-head {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--line-soft);
}
.saved-preset-head {
  margin-top: 8px;
}
.builtin-comp-list {
  list-style: none;
  margin: 6px 0 0;
  padding: 0;
}
.builtin-comp-row {
  display: flex;
  align-items: center;
  padding: 5px 6px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: #f7faf8;
}
.builtin-comp-row + .builtin-comp-row {
  margin-top: 4px;
}
.builtin-comp-row:hover {
  border-color: var(--line);
  background: #fff;
}
.builtin-comp-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-right: 6px;
}
.builtin-comp-main strong {
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.builtin-comp-main em {
  margin-top: 1px;
  font-style: normal;
  font-size: 10px;
  line-height: 1.4;
  color: var(--faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.builtin-comp-insert {
  flex: none;
  height: 26px;
  padding: 0 7px;
  background: #fff;
  font-size: 11px;
}
.builtin-comp-insert .ui-icon {
  margin-right: 2px;
}
.saved-comp-list {
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
  max-height: 150px;
  overflow-y: auto;
}
.saved-comp-row {
  display: flex;
  align-items: center;
  padding: 5px 6px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: var(--paper);
}
.saved-comp-row + .saved-comp-row {
  margin-top: 4px;
}
.saved-comp-row:hover {
  border-color: var(--line);
  background: #fff;
}
.saved-comp-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-right: 6px;
}
.saved-comp-main strong {
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.saved-comp-main em {
  margin-top: 1px;
  font-style: normal;
  font-size: 11px;
  color: var(--faint);
  font-family: var(--font-mono);
}
.saved-comp-insert {
  flex: none;
  height: 26px;
  padding: 0 7px;
  background: #fff;
  font-size: 11px;
}
.saved-comp-insert .ui-icon {
  margin-right: 2px;
}
.saved-comp-delete {
  flex: none;
  min-width: 28px;
  height: 26px;
  margin-left: 4px;
  padding: 0 6px;
  background: transparent;
  border-color: transparent;
  color: var(--muted);
}
.saved-comp-delete:hover {
  background: var(--danger-soft);
  border-color: #edc4be;
  color: var(--danger);
}
.saved-comp-delete.is-confirm {
  background: var(--danger);
  border-color: var(--danger);
  color: #fff;
  font-size: 11px;
}
.saved-comp-delete.is-confirm:hover {
  background: var(--danger);
}
.saved-comp-delete .ui-icon {
  margin: 0;
}
.saved-comp-delete span {
  margin-left: 3px;
}
.comp-builtin-head {
  padding-top: 2px;
  padding-bottom: 4px;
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
/* 视觉增强：工具轨渐变与金色激活条、飞出面板入场、搜索焦点环与示例配色 */
.tool-rail-wrap {
  z-index: 25;
}
.tool-rail {
  background: linear-gradient(180deg, #f9fcfb, #eef4f1);
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.6);
  overflow-y: auto;
  scrollbar-width: none;
}
.tool-rail::-webkit-scrollbar {
  display: none;
}
.rail-btn {
  position: relative;
  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}
.rail-btn.is-active {
  background: linear-gradient(180deg, #174540, #0f2e2b);
  border-color: #0c2624;
  color: var(--gold);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 3px 10px rgba(8, 22, 20, 0.24);
}
.rail-btn.is-active::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 50%;
  width: 3px;
  height: 20px;
  margin-top: -10px;
  border-radius: 2px;
  background: var(--gold);
}
.tool-flyout {
  max-width: calc(100vw - 78px);
  animation: tool-flyout-in 0.16s ease-out;
}
@keyframes tool-flyout-in {
  from { opacity: 0; transform: translateX(-6px); }
  to { opacity: 1; transform: translateX(0); }
}
.icon-search {
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.icon-search:focus-within {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.14);
}
.sample-title {
  background: rgba(244, 183, 64, 0.22);
  color: #7a5600;
}
.sample-subtitle {
  background: rgba(95, 211, 196, 0.22);
  color: #0d5a51;
}
.sample-body {
  background: var(--paper);
}
.sample-quote {
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
}
.sample-counter {
  background: rgba(255, 122, 89, 0.14);
  color: #a0361a;
}
.shape-tile:hover {
  border-color: rgba(244, 183, 64, 0.65);
  box-shadow: 0 3px 10px rgba(14, 27, 28, 0.08);
}
.upload-drop {
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.upload-drop:hover:not(:disabled) {
  box-shadow: 0 4px 12px rgba(29, 92, 84, 0.1);
}
.preset-row:hover .ui-icon,
.comp-row:hover .ui-icon {
  color: var(--gold-deep);
}
@media (prefers-reduced-motion: reduce) {
  .tool-flyout {
    animation: none;
  }
}
</style>
