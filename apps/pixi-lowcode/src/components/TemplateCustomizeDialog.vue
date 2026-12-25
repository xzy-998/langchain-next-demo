<script setup lang="ts">
/**
 * 模板快速改造弹窗：集中编辑项目内所有文字节点（含分组子节点），一键用项目名替换封面标题，
 * 并列出图表/表格节点，可跳转现有数据导入流程替换数据；所有文字修改先存草稿，应用时一次写入并可整体撤销。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { findNode } from '@/shared/nodeOps';
import { nodeDisplayName } from '@/shared/nodeLabel';
import type { ChartType, Project, SceneNode } from '@/shared/types';
import { useEditorStore, type TemplateTextChange } from '@/stores/editor';
import { useToastStore } from '@/stores/toast';

const emit = defineEmits<{ (e: 'close'): void }>();
const store = useEditorStore();
const toast = useToastStore();

/** 节点键：页面 ID 与节点 ID 的组合，用于草稿与列表渲染 */
function makeKey(pageId: string, nodeId: string): string {
  return `${pageId}\u0000${nodeId}`;
}

const CHART_TYPE_LABELS: Record<ChartType, string> = {
  bar: '柱状图',
  hbar: '条形图',
  line: '折线图',
  area: '面积图',
  pie: '饼图',
  donut: '环形图',
  radar: '雷达图',
  scatter: '散点图',
};

interface TextFieldItem {
  key: string;
  pageId: string;
  pageIndex: number;
  nodeId: string;
  name: string;
  originalText: string;
  fontSize: number;
  visible: boolean;
  /** 全局排序序号，用于定位滚动到对应行 */
  index: number;
}

interface DataNodeItem {
  key: string;
  pageId: string;
  pageIndex: number;
  nodeId: string;
  name: string;
  kind: 'chart' | 'table';
  typeLabel: string;
  summary: string;
  visible: boolean;
}

interface PageTextGroup {
  pageId: string;
  pageName: string;
  pageIndex: number;
  items: TextFieldItem[];
}

interface PageDataGroup {
  pageId: string;
  pageName: string;
  pageIndex: number;
  items: DataNodeItem[];
}

/** 按页面递归收集文字节点与图表/表格节点，同时记录祖先分组的可见性 */
function buildGroups(project: Project | null): {
  textGroups: PageTextGroup[];
  dataGroups: PageDataGroup[];
  allTexts: TextFieldItem[];
  allData: DataNodeItem[];
} {
  const textGroups: PageTextGroup[] = [];
  const dataGroups: PageDataGroup[] = [];
  const allTexts: TextFieldItem[] = [];
  const allData: DataNodeItem[] = [];
  if (!project) return { textGroups, dataGroups, allTexts, allData };
  project.pages.forEach((page, pageIndex) => {
    const textItems: TextFieldItem[] = [];
    const dataItems: DataNodeItem[] = [];
    const walk = (nodes: SceneNode[], parentVisible: boolean): void => {
      for (const node of nodes) {
        const visible = parentVisible && node.visible;
        if (node.type === 'text') {
          const item: TextFieldItem = {
            key: makeKey(page.id, node.id),
            pageId: page.id,
            pageIndex,
            nodeId: node.id,
            name: nodeDisplayName(node),
            originalText: node.text,
            fontSize: node.style.fontSize,
            visible,
            index: allTexts.length,
          };
          textItems.push(item);
          allTexts.push(item);
        } else if (node.type === 'chart') {
          dataItems.push({
            key: makeKey(page.id, node.id),
            pageId: page.id,
            pageIndex,
            nodeId: node.id,
            name: nodeDisplayName(node),
            kind: 'chart',
            typeLabel: CHART_TYPE_LABELS[node.chartType] ?? '数据图表',
            summary: `${node.series.length} 个系列 · ${node.categories.length} 个分类`,
            visible,
          });
        } else if (node.type === 'table') {
          dataItems.push({
            key: makeKey(page.id, node.id),
            pageId: page.id,
            pageIndex,
            nodeId: node.id,
            name: nodeDisplayName(node),
            kind: 'table',
            typeLabel: '数据表格',
            summary: `${node.rows.length} 行 × ${node.columns.length} 列`,
            visible,
          });
        }
        if (node.type === 'group') walk(node.children, visible);
      }
    };
    walk(page.nodes, true);
    if (textItems.length > 0) {
      textGroups.push({ pageId: page.id, pageName: page.name, pageIndex, items: textItems });
    }
    if (dataItems.length > 0) {
      dataGroups.push({ pageId: page.id, pageName: page.name, pageIndex, items: dataItems });
      allData.push(...dataItems);
    }
  });
  return { textGroups, dataGroups, allTexts, allData };
}

// 弹窗打开时读取一次项目结构，后续编辑只写入本地草稿，应用时再统一写入 store
const { textGroups, dataGroups, allTexts, allData } = buildGroups(store.project);

/** 文字草稿：键为页面+节点键，值为待应用文本 */
const draft = reactive<Record<string, string>>({});
for (const item of allTexts) draft[item.key] = item.originalText;

const highlightKey = ref<string | null>(null);
let highlightTimer: number | null = null;
/** 搜索关键词：过滤页面、节点名称、原文与草稿文本 */
const filterQuery = ref('');
/** 是否仅显示已修改的文字条目 */
const onlyModified = ref(false);
/** 记录鼠标是否按在遮罩上，避免从弹窗内拖选到遮罩时误关闭 */
const maskDownOnSelf = ref(false);

/** 判断某条文字草稿是否已修改 */
function isModified(item: TextFieldItem): boolean {
  return (draft[item.key] ?? '') !== item.originalText;
}

/** 已修改的文字条数 */
const modifiedCount = computed(() => allTexts.filter((item) => isModified(item)).length);

/** 汇总为 store.applyTemplateTexts 需要的变更列表 */
const modifiedChanges = computed<TemplateTextChange[]>(() =>
  allTexts
    .filter((item) => isModified(item))
    .map((item) => ({ pageId: item.pageId, nodeId: item.nodeId, text: draft[item.key] ?? '' })),
);

/** 过滤后的模板文字分组：按页名、节点名、原文与草稿文本匹配，并支持仅看已修改 */
const visibleTextGroups = computed<PageTextGroup[]>(() => {
  const keyword = filterQuery.value.trim().toLocaleLowerCase();
  return textGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (onlyModified.value && !isModified(item)) return false;
        if (!keyword) return true;
        const haystack = `${group.pageName}\n${item.name}\n${item.originalText}\n${draft[item.key] ?? ''}`.toLocaleLowerCase();
        return haystack.includes(keyword);
      }),
    }))
    .filter((group) => group.items.length > 0);
});

/** 过滤后可见的文字条数 */
const filteredTextCount = computed(() => visibleTextGroups.value.reduce((sum, group) => sum + group.items.length, 0));

/** 过滤后的图表与表格节点分组：按页名、节点名与类型摘要匹配 */
const visibleDataGroups = computed<PageDataGroup[]>(() => {
  const keyword = filterQuery.value.trim().toLocaleLowerCase();
  if (onlyModified.value) return [];
  if (!keyword) return dataGroups;
  return dataGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const haystack = `${group.pageName}\n${item.name}\n${item.typeLabel}\n${item.summary}`.toLocaleLowerCase();
        return haystack.includes(keyword);
      }),
    }))
    .filter((group) => group.items.length > 0);
});

/** 过滤后可见的数据节点数量 */
const filteredDataCount = computed(() => visibleDataGroups.value.reduce((sum, group) => sum + group.items.length, 0));

/** 是否正在使用搜索或仅看已修改筛选 */
const hasActiveFilter = computed(() => filterQuery.value.trim().length > 0 || onlyModified.value);

/** 清空搜索关键词与仅看已修改筛选 */
function resetFilters(): void {
  filterQuery.value = '';
  onlyModified.value = false;
}

/** 第一页候选封面标题信息 */
const coverTitle = computed(() => {
  const project = store.project;
  if (!project) return null;
  const candidate = store.findCoverTitleCandidate();
  if (!candidate) return null;
  const page = project.pages.find((item) => item.id === candidate.pageId);
  const node = page ? findNode(page.nodes, candidate.nodeId) : null;
  if (!node || node.type !== 'text' || !page) return null;
  return {
    key: makeKey(candidate.pageId, candidate.nodeId),
    pageIndex: project.pages.findIndex((item) => item.id === candidate.pageId),
    pageName: page.name,
    name: nodeDisplayName(node),
    fontSize: node.style.fontSize,
  };
});

/** 更新单条文字草稿 */
function onTextInput(key: string, event: Event): void {
  draft[key] = (event.target as HTMLTextAreaElement).value;
}

/** 用当前项目名替换封面标题草稿，并滚动高亮对应输入框 */
function replaceCoverTitle(): void {
  const project = store.project;
  const target = coverTitle.value;
  if (!project || !target) {
    toast.warn('未在第一页上半部分找到可见的封面标题文字');
    return;
  }
  const item = allTexts.find((entry) => entry.key === target.key);
  if (!item) {
    toast.warn('封面标题节点不在可编辑的文字列表中');
    return;
  }
  draft[item.key] = project.name || '未命名演示';
  highlightKey.value = item.key;
  if (highlightTimer !== null) window.clearTimeout(highlightTimer);
  highlightTimer = window.setTimeout(() => {
    if (highlightKey.value === item.key) highlightKey.value = null;
    highlightTimer = null;
  }, 1800);
  void nextTick(() => {
    document.getElementById(`customize-text-${item.index}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  toast.push(isModified(item) ? '已将项目名填入封面标题草稿，点击「应用修改」生效' : '封面标题已是当前项目名称');
}

/** 应用全部文字修改：一次 mutate 写入并可整体撤销，成功后关闭弹窗 */
function applyChanges(): void {
  const changes = modifiedChanges.value;
  if (changes.length === 0) return;
  const count = store.applyTemplateTexts(changes);
  if (count > 0) {
    toast.success(`已更新 ${count} 处文字`);
    emit('close');
  } else {
    toast.warn('没有可应用的文字修改');
  }
}

/** 存在未应用草稿时先确认是否放弃修改，确认后执行回调 */
function confirmDiscard(onConfirm: () => void): void {
  if (modifiedChanges.value.length === 0) {
    onConfirm();
    return;
  }
  const ok = window.confirm(`当前有 ${modifiedChanges.value.length} 处文字修改尚未应用，继续操作将丢失这些草稿。是否继续？`);
  if (ok) onConfirm();
}

/** 关闭本弹窗、切换到目标页并打开现有数据导入弹窗替换图表/表格数据 */
function openDataImportFor(pageIndex: number, nodeId: string): void {
  confirmDiscard(() => {
    store.showCustomize = false;
    store.setPage(pageIndex);
    store.openDataImport(nodeId);
  });
}

/** 关闭弹窗并清理高亮计时器 */
function close(): void {
  confirmDiscard(() => {
    if (highlightTimer !== null) {
      window.clearTimeout(highlightTimer);
      highlightTimer = null;
    }
    emit('close');
  });
}

/** Esc 关闭弹窗（捕获阶段监听，避免触发编辑器全局快捷键） */
function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.stopPropagation();
    close();
  }
}

/** 仅当指针在遮罩上按下时才允许点击遮罩关闭 */
function onMaskPointerDown(event: PointerEvent): void {
  maskDownOnSelf.value = event.target === event.currentTarget;
}

function onMaskClick(): void {
  if (maskDownOnSelf.value) close();
  maskDownOnSelf.value = false;
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
  if (highlightTimer !== null) {
    window.clearTimeout(highlightTimer);
    highlightTimer = null;
  }
});
</script>

<template>
  <div v-if="store.project" v-modal-focus class="modal-mask" @pointerdown="onMaskPointerDown" @click.self="onMaskClick">
    <div class="modal-card customize-dialog" role="dialog" aria-modal="true" aria-labelledby="customize-dialog-title">
      <div class="modal-head">
        <div>
          <div id="customize-dialog-title" class="modal-title">模板快速改造</div>
          <div class="modal-sub">集中替换模板中的示例文字，并为图表 / 表格导入真实数据</div>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" title="关闭" aria-label="关闭" @click="close">
          <UiIcon name="close" :size="18" />
        </button>
      </div>

      <div class="modal-body customize-body">
        <!-- 顶部说明与封面标题快捷替换 -->
        <div class="customize-tip">
          <UiIcon name="info" :size="14" />
          <span>在下方集中替换模板中的示例文字，点击「应用修改」后一次写入并可整体撤销；所有修改先保存在草稿中，关闭弹窗不会改动项目。</span>
        </div>

        <div class="customize-quick">
          <div class="quick-main">
            <span class="quick-icon"><UiIcon name="sparkles" :size="17" /></span>
            <div class="quick-text">
              <strong>封面标题快速替换</strong>
              <em v-if="coverTitle">
                第 {{ coverTitle.pageIndex + 1 }} 页「{{ coverTitle.pageName }}」· {{ coverTitle.name }}（{{ coverTitle.fontSize }}px）；当前项目名：{{ store.project?.name }}
              </em>
              <em v-else>未在第一页上半部分找到可见的标题文字，可在下方手动修改封面文字。</em>
            </div>
          </div>
          <button
            type="button"
            class="btn btn-sm quick-btn"
            :disabled="!coverTitle"
            :title="coverTitle ? '把封面标题的草稿文本设为当前项目名称' : '未找到封面标题候选文字'"
            @click="replaceCoverTitle"
          >
            <UiIcon name="edit" :size="14" />
            <span>用项目名替换封面标题</span>
          </button>
        </div>

        <!-- 搜索与筛选：按内容定位文字条目，或仅看已修改项 -->
        <div v-if="allTexts.length > 0 || allData.length > 0" class="customize-search-row">
          <div class="customize-search">
            <UiIcon name="search" :size="14" />
            <input
              v-model="filterQuery"
              class="input customize-search-input"
              type="text"
              spellcheck="false"
              placeholder="搜索页面、文字内容或节点名称"
              aria-label="搜索模板文字与数据"
            />
            <button v-if="filterQuery" type="button" class="search-clear" title="清空搜索" aria-label="清空搜索" @click="filterQuery = ''">
              <UiIcon name="close" :size="12" />
            </button>
          </div>
          <button
            v-if="allTexts.length > 0"
            type="button"
            class="btn btn-sm customize-only-btn"
            :class="{ 'is-active': onlyModified }"
            :aria-pressed="onlyModified"
            title="只显示草稿中已修改的文字条目"
            @click="onlyModified = !onlyModified"
          >
            <UiIcon name="edit" :size="13" />
            <span>仅看已修改（{{ modifiedCount }}）</span>
          </button>
          <button v-if="hasActiveFilter" type="button" class="btn btn-sm customize-reset-btn" title="清空搜索与筛选条件" @click="resetFilters">清空筛选</button>
        </div>

        <!-- 无任何可改造内容时的空状态 -->
        <div v-if="allTexts.length === 0 && allData.length === 0" class="customize-empty">
          <div class="customize-empty-icon"><UiIcon name="edit" :size="24" /></div>
          <strong>没有可快速改造的内容</strong>
          <span>当前项目还没有文本、图表或表格节点。可先在画布上添加文字或数据组件，再回来集中替换示例内容。</span>
        </div>

        <!-- 模板文字：按页面分组集中编辑 -->
        <section v-if="allTexts.length > 0" class="customize-section">
          <div class="customize-section-head">
            <h3>
              <UiIcon name="text" :size="15" />
              <span>模板文字</span>
            </h3>
            <em v-if="hasActiveFilter">匹配 {{ filteredTextCount }} / {{ allTexts.length }} 处，已修改 {{ modifiedCount }} 处</em>
            <em v-else>共 {{ allTexts.length }} 处，已修改 {{ modifiedCount }} 处</em>
          </div>
          <div v-if="visibleTextGroups.length === 0" class="customize-empty customize-filter-empty">
            <div class="customize-empty-icon"><UiIcon name="search" :size="22" /></div>
            <strong>{{ onlyModified && !filterQuery.trim() ? '还没有修改任何文字' : '没有匹配的文字条目' }}</strong>
            <span>{{ onlyModified && !filterQuery.trim() ? '编辑下方任意文字输入框后，这里会列出所有已修改项。' : '换个关键词，或清空筛选条件后再试。' }}</span>
            <button type="button" class="btn btn-sm" @click="resetFilters">清空筛选</button>
          </div>
          <div v-for="group in visibleTextGroups" :key="group.pageId" class="page-block">
            <div class="page-block-head">
              <span class="page-no">第 {{ group.pageIndex + 1 }} 页</span>
              <strong>{{ group.pageName }}</strong>
              <em>{{ group.items.length }} 处文字</em>
            </div>
            <div
              v-for="item in group.items"
              :id="`customize-text-${item.index}`"
              :key="item.key"
              class="text-row"
              :class="{ 'is-modified': isModified(item), 'is-highlight': highlightKey === item.key }"
            >
              <div class="text-row-meta">
                <span class="node-name" :title="item.name">{{ item.name }}</span>
                <span class="node-meta">{{ item.fontSize }}px</span>
                <span v-if="!item.visible" class="node-tag tag-hidden">隐藏</span>
                <span v-if="isModified(item)" class="node-tag tag-dirty">已修改</span>
              </div>
              <textarea
                class="textarea customize-textarea"
                rows="2"
                spellcheck="false"
                :value="draft[item.key] ?? ''"
                :aria-label="`${group.pageName} - ${item.name} 文字`"
                @input="onTextInput(item.key, $event)"
              ></textarea>
            </div>
          </div>
          <div v-if="allData.length === 0 && !hasActiveFilter" class="customize-note">当前项目没有图表或表格节点；在画布添加图表 / 表格后，可回到这里快速导入数据。</div>
        </section>

        <!-- 数据节点：跳转现有数据导入流程替换数据 -->
        <section v-if="allData.length > 0 && (!onlyModified || allTexts.length === 0)" class="customize-section">
          <div class="customize-section-head">
            <h3>
              <UiIcon name="database" :size="15" />
              <span>图表与表格数据</span>
            </h3>
            <em v-if="hasActiveFilter">匹配 {{ filteredDataCount }} / {{ allData.length }} 个节点</em>
            <em v-else>共 {{ allData.length }} 个节点</em>
          </div>
          <div v-if="visibleDataGroups.length === 0" class="customize-note">没有匹配的图表或表格节点，试试其他关键词。</div>
          <template v-else>
            <div v-for="group in visibleDataGroups" :key="group.pageId" class="page-block">
              <div class="page-block-head">
                <span class="page-no">第 {{ group.pageIndex + 1 }} 页</span>
                <strong>{{ group.pageName }}</strong>
                <em>{{ group.items.length }} 个数据节点</em>
              </div>
              <div v-for="item in group.items" :key="item.key" class="data-row">
                <span class="data-icon">
                  <UiIcon :name="item.kind === 'chart' ? 'chartBar' : 'grid'" :size="16" />
                </span>
                <div class="data-main">
                  <strong :title="item.name">{{ item.name }}</strong>
                  <em>{{ item.typeLabel }} · {{ item.summary }}<template v-if="!item.visible"> · 隐藏</template></em>
                </div>
                <button
                  type="button"
                  class="btn btn-sm data-import-btn"
                  title="打开数据导入弹窗，粘贴表格或选择文件替换该节点数据"
                  @click="openDataImportFor(group.pageIndex, item.nodeId)"
                >
                  <UiIcon name="upload" :size="14" />
                  <span>导入数据</span>
                </button>
              </div>
            </div>
            <div class="field-hint">点击「导入数据」会关闭本弹窗并打开现有数据导入流程，可粘贴 Excel / CSV 内容或选择文件，直接替换对应节点的数据。</div>
          </template>
        </section>

        <div v-if="allTexts.length === 0 && allData.length > 0" class="customize-note">当前项目没有可编辑的文字节点，可直接从上方导入图表或表格数据。</div>
      </div>

      <div class="modal-foot customize-foot">
        <span v-if="modifiedCount > 0" class="foot-status">有 {{ modifiedCount }} 处未应用的文字修改</span>
        <button type="button" class="btn" @click="close">取消</button>
        <button type="button" class="btn btn-primary" :disabled="modifiedCount === 0" @click="applyChanges">
          <UiIcon name="check" :size="15" />
          <span>应用修改{{ modifiedCount > 0 ? `（${modifiedCount} 处）` : '' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.customize-dialog {
  max-width: 760px;
  width: 100%;
}
.customize-body {
  padding: 14px 20px 18px;
}
.customize-tip {
  display: flex;
  align-items: flex-start;
  padding: 9px 11px;
  border-radius: 9px;
  background: var(--paper);
  border: 1px solid var(--line-soft);
  color: var(--text-2);
  font-size: 12px;
  line-height: 1.6;
}
.customize-tip .ui-icon {
  flex: none;
  margin-top: 2px;
  margin-right: 7px;
  color: var(--pine-3);
}
.customize-quick {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
  padding: 10px 12px;
  border: 1px solid #d8e6df;
  border-radius: 10px;
  background: linear-gradient(135deg, #f4faf7 0%, #fbf7ea 100%);
}
.quick-main {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  margin-right: 10px;
}
.quick-icon {
  width: 34px;
  height: 34px;
  flex: none;
  margin-right: 9px;
  border-radius: 9px;
  background: #fff;
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 1px 4px rgba(14, 27, 28, 0.08);
}
.quick-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.quick-text strong {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}
.quick-text em {
  margin-top: 2px;
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.quick-btn {
  flex: none;
}
.quick-btn .ui-icon {
  margin-right: 4px;
}
.customize-search-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 10px;
}
.customize-search {
  position: relative;
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  margin-right: 8px;
  margin-bottom: 4px;
}
.customize-search > .ui-icon {
  position: absolute;
  left: 10px;
  color: var(--muted);
  pointer-events: none;
}
.customize-search-input {
  width: 100%;
  height: 32px;
  padding-left: 31px;
  padding-right: 30px;
  font-size: 12.5px;
}
.search-clear {
  position: absolute;
  right: 6px;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 50%;
  background: var(--paper-2);
  color: var(--muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.search-clear:hover {
  background: var(--paper-3);
  color: var(--text);
}
.customize-only-btn,
.customize-reset-btn {
  margin-bottom: 4px;
  margin-right: 8px;
}
.customize-only-btn .ui-icon {
  margin-right: 4px;
}
.customize-only-btn.is-active {
  border-color: var(--pine-3);
  background: #eef8f5;
  color: var(--pine-3);
}
.customize-filter-empty {
  margin-top: 4px;
}
.customize-filter-empty .btn {
  margin-top: 10px;
}
.customize-empty {
  margin-top: 14px;
  padding: 32px 20px;
  border: 1px dashed var(--line);
  border-radius: 12px;
  text-align: center;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
  background: var(--paper);
}
.customize-empty-icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 9px;
  border-radius: 14px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: flex;
  align-items: center;
  justify-content: center;
}
.customize-empty strong {
  display: block;
  margin-bottom: 4px;
  font-size: 13px;
  color: var(--text);
}
.customize-empty span {
  display: block;
  max-width: 400px;
  margin: 0 auto;
}
.customize-section {
  margin-top: 16px;
}
.customize-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.customize-section-head h3 {
  display: flex;
  align-items: center;
  padding-left: 9px;
  position: relative;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.02em;
}
.customize-section-head h3::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  width: 3px;
  height: 13px;
  margin-top: -6.5px;
  border-radius: 2px;
  background: var(--gold);
}
.customize-section-head h3 .ui-icon {
  margin-right: 5px;
  color: var(--pine-3);
}
.customize-section-head em {
  font-style: normal;
  font-size: 11px;
  color: var(--muted);
}
.page-block {
  margin-bottom: 10px;
  padding: 9px 10px 10px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: var(--paper);
}
.page-block-head {
  display: flex;
  align-items: center;
  margin-bottom: 7px;
  font-size: 11.5px;
  color: var(--text-2);
}
.page-no {
  flex: none;
  margin-right: 6px;
  padding: 2px 6px;
  border-radius: 5px;
  background: var(--pine);
  color: #f2f7f5;
  font-size: 11px;
  line-height: 1.3;
}
.page-block-head strong {
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.page-block-head em {
  flex: none;
  margin-left: auto;
  padding-left: 8px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--faint);
}
.text-row {
  padding: 7px 8px 8px;
  border: 1px solid var(--line-soft);
  border-left: 3px solid transparent;
  border-radius: 8px;
  background: #fff;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.text-row + .text-row {
  margin-top: 6px;
}
.text-row.is-modified {
  border-left-color: var(--gold);
  background: #fffdf6;
}
.text-row.is-highlight {
  border-color: var(--pine-3);
  border-left-color: var(--pine-3);
  background: #f1faf7;
  box-shadow: 0 0 0 2px rgba(29, 92, 84, 0.12);
}
.text-row-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 4px;
}
.node-name {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 260px;
}
.node-meta {
  margin-left: 6px;
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--faint);
}
.node-tag {
  margin-left: 5px;
  padding: 1px 5px;
  border-radius: 4px;
  font-size: 11px;
  line-height: 1.5;
}
.tag-hidden {
  background: var(--paper-2);
  color: var(--muted);
}
.tag-dirty {
  background: rgba(244, 183, 64, 0.24);
  color: #7a5600;
}
.customize-textarea {
  display: block;
  min-height: 48px;
  height: auto;
  padding: 6px 8px;
  font-size: 12.5px;
  line-height: 1.55;
  resize: vertical;
}
.data-row {
  display: flex;
  align-items: center;
  padding: 7px 8px;
  border: 1px solid var(--line-soft);
  border-radius: 8px;
  background: #fff;
}
.data-row + .data-row {
  margin-top: 6px;
}
.data-icon {
  width: 32px;
  height: 32px;
  flex: none;
  margin-right: 8px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.data-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  margin-right: 8px;
}
.data-main strong {
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.data-main em {
  margin-top: 1px;
  font-style: normal;
  font-size: 10.5px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.data-import-btn {
  flex: none;
  height: 27px;
  padding: 0 8px;
}
.data-import-btn .ui-icon {
  margin-right: 3px;
}
.customize-note {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--paper-2);
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.6;
}
.customize-foot .foot-status {
  margin-right: auto;
  padding-right: 12px;
  font-size: 11.5px;
  color: var(--gold-deep);
}
@media (max-width: 640px) {
  .customize-quick {
    flex-direction: column;
    align-items: stretch;
  }
  .quick-main {
    margin-right: 0;
    margin-bottom: 8px;
  }
  .quick-btn {
    width: 100%;
  }
  .data-row {
    flex-wrap: wrap;
  }
  .data-main {
    flex: 1;
  }
}
</style>
