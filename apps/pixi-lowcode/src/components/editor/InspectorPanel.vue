<script setup lang="ts">
/**
 * 右侧属性面板：未选中时显示页面设置与页面交互；
 * 单选节点时显示属性 / 动画 / 交互三个标签；多选时显示对齐、分布与批量操作。
 */
import { computed, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import PageThumbSvg from '@/components/PageThumbSvg.vue';
import { NODE_TYPE_LABELS } from '@/shared/defaults';
import { nodeDisplayName } from '@/shared/nodeLabel';
import { pageThumb, type PageThumb } from '@/lib/thumb';
import type { AlignMode } from '@/lib/geometry';
import { vFieldLabels } from '@/lib/fieldLabels';
import { useEditorStore, type InspectorTab } from '@/stores/editor';
import AnimationPanel from './inspector/AnimationPanel.vue';
import InteractionEditor from './inspector/InteractionEditor.vue';
import NodeBaseFields from './inspector/NodeBaseFields.vue';
import PagePropsEditor from './inspector/PagePropsEditor.vue';
import TypeSpecificFields from './inspector/TypeSpecificFields.vue';

const store = useEditorStore();

/** 页面模式头部的默认缩略图（无项目或页面时占位） */
const PAGE_THUMB_FALLBACK: PageThumb = { background: '#edf2ee', background2: '#edf2ee', gradient: false, marks: [] };

/** 当前页缩略图：复用左侧页面卡片的同一套缩略图数据，随页面内容实时更新 */
const pageThumbData = computed<PageThumb>(() => {
  const project = store.project;
  const page = store.currentPage;
  if (!project || !page) return PAGE_THUMB_FALLBACK;
  return pageThumb(page, project);
});

/** 当前页页面交互数量：展示在页面模式「页面交互」标签徽标中 */
const pageInteractionCount = computed(() => store.currentPage?.interactions.length ?? 0);

/** 属性面板正文滚动容器：切换页面 / 选中节点 / 标签页时回到顶部 */
const inspBodyEl = ref<HTMLElement | null>(null);

/** 单选节点（含分组子节点） */
const node = computed(() => (store.selectedNodes.length === 1 ? store.selectedNodes[0] : null));
/** 多选状态 */
const multi = computed(() => store.selectedNodes.length > 1);
/** 当前可用标签页 */
const tab = computed<InspectorTab>(() => {
  if (store.inspectorTab !== 'props' && store.inspectorTab !== 'animation' && store.inspectorTab !== 'interaction') return 'props';
  return store.inspectorTab;
});

watch(
  [() => store.currentPage?.id, () => store.selectedIds.join(','), tab],
  () => {
    if (inspBodyEl.value) inspBodyEl.value.scrollTop = 0;
  },
);

const nodeClipCount = computed(() => node.value?.animations.length ?? 0);
const nodeInteractionCount = computed(() => node.value?.interactions.length ?? 0);

function setTab(next: InspectorTab): void {
  store.inspectorTab = next;
}

const alignButtons: { mode: AlignMode; label: string; icon: string; title: string }[] = [
  { mode: 'left', label: '左对齐', icon: 'alignLeft', title: '左边缘对齐' },
  { mode: 'centerX', label: '水平居中', icon: 'alignCenter', title: '水平中心对齐' },
  { mode: 'right', label: '右对齐', icon: 'alignRight', title: '右边缘对齐' },
  { mode: 'top', label: '顶对齐', icon: 'alignTop', title: '上边缘对齐' },
  { mode: 'centerY', label: '垂直居中', icon: 'alignMiddle', title: '垂直中心对齐' },
  { mode: 'bottom', label: '底对齐', icon: 'alignBottom', title: '下边缘对齐' },
];

function align(mode: AlignMode): void {
  store.alignSelected(mode);
}

function distribute(axis: 'h' | 'v'): void {
  store.distributeSelected(axis);
}

/** 把当前多选的顶层元素保存为可复用组件 */
function saveAsComponent(): void {
  if (store.selectedTopLevelNodes.length === 0) return;
  store.saveSelectionAsComponent();
}

const hasGroup = computed(() => store.selectedTopLevelNodes.some((item) => item.type === 'group'));
</script>

<template>
  <aside class="inspector" aria-label="属性面板">
    <!-- 页面模式 -->
    <template v-if="!node && !multi">
      <div class="insp-head">
        <div class="insp-head-main">
          <span class="insp-page-thumb" aria-hidden="true"><PageThumbSvg :thumb="pageThumbData" :rounded="6" /></span>
          <div class="insp-head-text">
            <strong class="ellipsis">页面设置</strong>
            <em class="ellipsis">{{ store.currentPage?.name ?? '未选择页面' }}</em>
          </div>
        </div>
        <div class="insp-tabs" role="tablist">
          <button type="button" class="insp-tab" :class="{ 'is-active': tab === 'props' }" role="tab" :aria-selected="tab === 'props'" @click="setTab('props')">页面属性</button>
          <button type="button" class="insp-tab" :class="{ 'is-active': tab === 'interaction' }" role="tab" :aria-selected="tab === 'interaction'" @click="setTab('interaction')">
            页面交互<em v-if="pageInteractionCount > 0">{{ pageInteractionCount }}</em>
          </button>
        </div>
      </div>
      <div ref="inspBodyEl" v-field-labels class="insp-body">
        <template v-if="store.currentPage">
          <PagePropsEditor v-if="tab !== 'interaction'" />
          <InteractionEditor v-else :target="store.currentPage" kind="page" />
        </template>
        <div v-else class="empty-state">请选择一个页面</div>
      </div>
    </template>

    <!-- 多选模式 -->
    <template v-else-if="multi">
      <div class="insp-head">
        <div class="insp-head-main">
          <span class="insp-type-badge is-multi"><UiIcon name="group" :size="14" /></span>
          <div class="insp-head-text">
            <strong>已选择 {{ store.selectedNodes.length }} 个元素</strong>
            <em class="ellipsis">{{ store.selectedNodes.map((item) => nodeDisplayName(item)).slice(0, 4).join('、') }}{{ store.selectedNodes.length > 4 ? ' 等' : '' }}</em>
          </div>
        </div>
      </div>
      <div ref="inspBodyEl" v-field-labels class="insp-body">
        <section class="insp-section">
          <div class="insp-section-title">对齐</div>
          <div class="insp-section-body">
            <div class="align-grid">
              <button v-for="item in alignButtons" :key="item.mode" type="button" class="align-btn" :title="item.title" @click="align(item.mode)">
                <UiIcon :name="item.icon" :size="16" />
                <span>{{ item.label }}</span>
              </button>
            </div>
            <div class="field-hint">多选时按整体选区对齐；单选时对齐到画布。</div>
          </div>
        </section>

        <section class="insp-section">
          <div class="insp-section-title">等距分布</div>
          <div class="insp-section-body">
            <div class="insp-btn-row">
              <button type="button" class="btn btn-sm" :disabled="store.selectedNodes.length < 3" @click="distribute('h')">
                <UiIcon name="distributeH" :size="15" />
                <span>水平等距</span>
              </button>
              <button type="button" class="btn btn-sm" :disabled="store.selectedNodes.length < 3" @click="distribute('v')">
                <UiIcon name="distributeV" :size="15" />
                <span>垂直等距</span>
              </button>
            </div>
            <div class="field-hint">需要至少 3 个元素，首尾元素保持不动，中间元素等间隔排布。</div>
          </div>
        </section>

        <section class="insp-section">
          <div class="insp-section-title">组合与批量操作</div>
          <div class="insp-section-body">
            <div class="insp-btn-row">
              <button type="button" class="btn btn-sm" :disabled="store.selectedTopLevelNodes.length < 2" @click="store.groupSelected()">
                <UiIcon name="group" :size="15" />
                <span>编组（Ctrl+G）</span>
              </button>
              <button v-if="hasGroup" type="button" class="btn btn-sm" @click="store.ungroupSelected()">
                <UiIcon name="blocks" :size="15" />
                <span>取消编组</span>
              </button>
            </div>
            <div class="insp-btn-row insp-row-space">
              <button type="button" class="btn btn-sm" :disabled="store.selectedTopLevelNodes.length === 0" title="把当前选中的顶层元素保存到「我的组件」，可在左侧组件面板一键插入" @click="saveAsComponent">
                <UiIcon name="components" :size="15" />
                <span>存为组件</span>
              </button>
            </div>
            <div class="insp-btn-row insp-row-space">
              <button type="button" class="btn btn-sm" @click="store.duplicateSelected()">
                <UiIcon name="duplicate" :size="15" />
                <span>创建副本</span>
              </button>
              <button type="button" class="btn btn-sm btn-danger" @click="store.deleteSelected()">
                <UiIcon name="trash" :size="15" />
                <span>删除所选</span>
              </button>
            </div>
            <div class="field-hint">方向键可微调位置（按住 Shift 步长更大）；Ctrl+C / Ctrl+V 可跨页面复制粘贴，也可存为组件在左侧组件面板复用。</div>
          </div>
        </section>
      </div>
    </template>

    <!-- 单选节点模式 -->
    <template v-else-if="node">
      <div class="insp-head">
        <div class="insp-head-main">
          <span class="insp-type-badge"><UiIcon :name="node.type === 'text' ? 'text' : node.type === 'shape' ? 'shapes' : node.type === 'image' ? 'image' : node.type === 'chart' ? 'chartBar' : node.type === 'table' ? 'grid' : node.type === 'group' ? 'group' : node.type === 'button' ? 'cursor' : node.type === 'effect' ? 'sparkles' : 'components'" :size="14" /></span>
          <div class="insp-head-text">
            <strong class="ellipsis" :title="nodeDisplayName(node)">{{ nodeDisplayName(node) }}</strong>
            <em class="ellipsis">{{ NODE_TYPE_LABELS[node.type] }}</em>
          </div>
        </div>
        <div class="insp-tabs" role="tablist">
          <button type="button" class="insp-tab" :class="{ 'is-active': tab === 'props' }" role="tab" :aria-selected="tab === 'props'" @click="setTab('props')">属性</button>
          <button type="button" class="insp-tab" :class="{ 'is-active': tab === 'animation' }" role="tab" :aria-selected="tab === 'animation'" @click="setTab('animation')">
            动画<em v-if="nodeClipCount > 0">{{ nodeClipCount }}</em>
          </button>
          <button type="button" class="insp-tab" :class="{ 'is-active': tab === 'interaction' }" role="tab" :aria-selected="tab === 'interaction'" @click="setTab('interaction')">
            交互<em v-if="nodeInteractionCount > 0">{{ nodeInteractionCount }}</em>
          </button>
        </div>
      </div>
      <div ref="inspBodyEl" v-field-labels class="insp-body">
        <template v-if="tab === 'animation'">
          <AnimationPanel :node="node" />
        </template>
        <template v-else-if="tab === 'interaction'">
          <InteractionEditor :target="node" kind="node" />
        </template>
        <template v-else>
          <TypeSpecificFields :node="node" />
          <NodeBaseFields :node="node" />
        </template>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.inspector {
  width: 304px;
  flex: none;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-left: 1px solid var(--line);
  position: relative;
  z-index: 12;
}
.insp-head {
  flex: none;
  padding: 10px 12px 0;
  border-bottom: 1px solid var(--line-soft);
  background: #fff;
}
.insp-head-main {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}
.insp-type-badge {
  width: 30px;
  height: 30px;
  flex: none;
  margin-right: 8px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.insp-type-badge.is-page {
  background: rgba(244, 183, 64, 0.24);
  color: #8a5b00;
}
.insp-page-thumb {
  width: 52px;
  height: 30px;
  flex: none;
  margin-right: 8px;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid rgba(29, 92, 84, 0.22);
  background: var(--paper-2);
  box-shadow: 0 1px 3px rgba(14, 27, 28, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.4);
}
.insp-type-badge.is-multi {
  background: rgba(29, 92, 84, 0.14);
  color: var(--pine);
}
.insp-head-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.insp-head-text strong {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.35;
}
.insp-head-text em {
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
  margin-top: 1px;
}
.insp-tabs {
  display: flex;
  margin: 0 -2px;
}
.insp-tab {
  flex: 1;
  height: 32px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  transition: color 0.14s ease, border-color 0.14s ease;
}
.insp-tab + .insp-tab {
  margin-left: 2px;
}
.insp-tab em {
  margin-left: 4px;
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  height: 16px;
  min-width: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--paper-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-2);
}
.insp-tab:hover {
  color: var(--text);
}
.insp-tab.is-active {
  color: var(--text);
  font-weight: 700;
  border-bottom-color: var(--gold);
}
.insp-tab.is-active em {
  background: var(--pine);
  color: #f4b740;
}
.insp-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-bottom: 24px;
}
.align-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  margin: -3px;
}
.align-btn {
  margin: 3px;
  height: 46px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 10.5px;
  font-family: inherit;
  cursor: pointer;
  padding: 0;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}
.align-btn .ui-icon {
  margin-bottom: 3px;
}
.align-btn:hover {
  background: var(--paper-2);
  border-color: #bccfc7;
  color: var(--pine);
}
.insp-btn-row {
  display: flex;
}
.insp-btn-row .btn {
  flex: 1;
}
.insp-btn-row .btn + .btn {
  margin-left: 6px;
}
.insp-btn-row .btn .ui-icon {
  margin-right: 4px;
}
.insp-row-space {
  margin-top: 8px;
}
</style>
