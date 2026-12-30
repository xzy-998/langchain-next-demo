<script setup lang="ts">
/**
 * 页面版式选择弹窗：支持从内置版式新建页面、向当前页插入版式，以及管理「我的模板」。
 * 弹窗通过 Teleport 挂载到 body，避免被左侧面板的溢出裁剪。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { formatRelativeTime } from '@/shared/format';
import { PAGE_LAYOUTS, type PageLayoutMeta } from '@/lib/pageTemplates';
import { useEditorStore } from '@/stores/editor';

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ (e: 'close'): void }>();

const store = useEditorStore();

type PickerTab = 'new' | 'insert' | 'saved';

/** 三个标签页配置 */
const tabs: { id: PickerTab; label: string; icon: string }[] = [
  { id: 'new', label: '新建页面', icon: 'plus' },
  { id: 'insert', label: '插入当前页', icon: 'blocks' },
  { id: 'saved', label: '我的模板', icon: 'bookmark' },
];

const activeTab = ref<PickerTab>('new');
const saveName = ref('');
const deletingId = ref<string | null>(null);

/** 版式卡片展示数据 */
interface LayoutCard {
  id: string;
  name: string;
  description: string;
  category: PageLayoutMeta['category'];
  icon: string;
  color: string;
}

/** 各内置版式对应的图标名称（均来自项目内置图标库） */
const LAYOUT_ICONS: Record<string, string> = {
  cover: 'star',
  agenda: 'list',
  comparison: 'layers',
  steps: 'arrowRight',
  quiz: 'check',
  dashboard: 'chartBar',
  summary: 'lightbulb',
  ending: 'flag',
  case: 'briefcase',
  quote: 'message',
  activity: 'users',
  poll: 'thumbsUp',
  speaker: 'user',
  divider: 'bookmark',
  sources: 'database',
  discussion: 'message',
  poe: 'lightbulb',
  votePair: 'thumbsUp',
  exitTicket: 'flag',
};

/** 版式分类对应的主题色，用于色块图标与强调 */
const CATEGORY_COLORS: Record<PageLayoutMeta['category'], string> = {
  基础: '#1d5c54',
  教学: '#c98f17',
  汇报: '#1e9e72',
  互动: '#c2452d',
};

/** 将内置版式元数据整理为卡片展示数据 */
const layouts = computed<LayoutCard[]>(() =>
  PAGE_LAYOUTS.map((meta) => ({
    id: meta.id,
    name: meta.name,
    description: meta.description,
    category: meta.category,
    icon: LAYOUT_ICONS[meta.id] ?? 'blocks',
    color: CATEGORY_COLORS[meta.category] ?? '#1d5c54',
  })),
);

/** 我的模板列表：直接使用 store 中持久化的保存顺序 */
const savedTemplates = computed(() => store.savedPageTemplates ?? []);

/** 当前是否有可插入或可保存的页面 */
const hasCurrentPage = computed(() => !!store.currentPage);

/** 将版式主题色转为淡色背景；非十六进制色值时回退为面板浅底色 */
function softTint(value: string): string {
  const match = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!match) return 'var(--paper-2)';
  const num = parseInt(match[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, 0.13)`;
}

/** 格式化模板保存时间为中文相对时间 */
function formatSavedTime(value: string | number): string {
  const time = typeof value === 'number' ? value : Date.parse(value);
  if (!Number.isFinite(time)) return '时间未知';
  return formatRelativeTime(new Date(time).toISOString());
}

/** 关闭弹窗并清理二次确认状态 */
function close(): void {
  deletingId.value = null;
  emit('close');
}

/** 完成选择后的公共收尾：重置删除确认状态并关闭弹窗 */
function finishPick(): void {
  deletingId.value = null;
  emit('close');
}

/** 新建空白页面 */
function createBlank(): void {
  store.addPage();
  finishPick();
}

/** 使用内置版式新建页面 */
function createFromLayout(id: string): void {
  store.createPageFromTemplate(id);
  finishPick();
}

/** 将内置版式插入当前页面 */
function insertLayout(id: string): void {
  if (!hasCurrentPage.value) return;
  store.insertLayoutIntoCurrentPage(id);
  finishPick();
}

/** 内置版式卡片点击：按当前标签页决定新建或插入 */
function onLayoutClick(id: string): void {
  if (activeTab.value === 'insert') insertLayout(id);
  else createFromLayout(id);
}

/** 保存当前页为模板，保存后清空名称输入 */
function saveCurrentTemplate(): void {
  if (!hasCurrentPage.value) return;
  store.saveCurrentPageAsTemplate(saveName.value.trim() || undefined);
  saveName.value = '';
}

/** 使用我的模板新建页面 */
function createFromSaved(id: string): void {
  store.createPageFromTemplate(id);
  finishPick();
}

/** 将我的模板插入当前页面 */
function insertFromSaved(id: string): void {
  if (!hasCurrentPage.value) return;
  store.insertLayoutIntoCurrentPage(id);
  finishPick();
}

/** 删除模板：首次点击进入待确认状态，再次点击才真正删除 */
function onDeleteSaved(id: string): void {
  if (deletingId.value !== id) {
    deletingId.value = id;
    return;
  }
  deletingId.value = null;
  store.deleteSavedPageTemplateById(id);
}

/** 鼠标移出删除按钮时取消待确认状态 */
function cancelDelete(id: string): void {
  if (deletingId.value === id) deletingId.value = null;
}

/** 标签页切换时重置删除确认状态 */
function switchTab(tab: PickerTab): void {
  activeTab.value = tab;
  deletingId.value = null;
}

/** Esc 关闭弹窗，捕获阶段监听以避免触发编辑器全局快捷键 */
function onKeyDown(event: KeyboardEvent): void {
  if (!props.open) return;
  if (event.key === 'Escape') {
    event.stopPropagation();
    close();
  }
}

// 弹窗打开时清理上一次的待确认删除状态
watch(
  () => props.open,
  (open) => {
    if (open) deletingId.value = null;
  },
);

/** 挂载后注册全局 Esc 监听，方便随时关闭版式弹窗 */
onMounted(() => {
  window.addEventListener('keydown', onKeyDown, true);
});

/** 卸载前移除 Esc 监听，避免重复注册 */
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown, true);
});
</script>

<template>
  <Teleport to="body">
    <div v-if="open" v-modal-focus class="modal-mask" @click.self="close">
      <div class="modal-card layout-picker-card" role="dialog" aria-modal="true" aria-label="新建页面或插入版式">
        <div class="modal-head">
          <div>
            <div class="modal-title">新建页面 / 插入版式</div>
            <div class="modal-sub">从内置版式或我的模板快速开始，沿用当前项目的画布与配色</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" title="关闭" aria-label="关闭" @click="close">
            <UiIcon name="close" :size="18" />
          </button>
        </div>

        <div class="picker-tabs" role="tablist" aria-label="页面版式分类">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="picker-tab"
            :class="{ 'is-active': activeTab === tab.id }"
            role="tab"
            :aria-selected="activeTab === tab.id"
            @click="switchTab(tab.id)"
          >
            <UiIcon :name="tab.icon" :size="14" />
            <span>{{ tab.label }}</span>
            <em v-if="tab.id === 'saved'">{{ savedTemplates.length }}</em>
          </button>
        </div>

        <div class="modal-body picker-body">
          <!-- 新建页面 / 插入当前页：空白入口与内置版式卡片 -->
          <template v-if="activeTab === 'new' || activeTab === 'insert'">
            <div v-if="activeTab === 'insert'" class="insert-tip">
              <UiIcon name="info" :size="14" />
              <span>所选版式会追加到当前页面「{{ store.currentPage?.name ?? '未选择页面' }}」末尾，并自动选中新增元素。</span>
            </div>

            <button v-if="activeTab === 'new'" type="button" class="blank-card" @click="createBlank">
              <span class="blank-icon"><UiIcon name="plus" :size="20" /></span>
              <span class="blank-text">
                <strong>空白页面</strong>
                <em>从零开始，沿用当前项目的画布尺寸与默认过渡</em>
              </span>
              <UiIcon name="arrowRight" :size="16" />
            </button>

            <div class="picker-section-head">
              <span>{{ activeTab === 'new' ? '内置版式' : '选择要插入的版式' }}</span>
              <span>{{ layouts.length }} 种</span>
            </div>

            <div class="layout-grid">
              <button
                v-for="layout in layouts"
                :key="layout.id"
                type="button"
                class="layout-card"
                :disabled="activeTab === 'insert' && !hasCurrentPage"
                @click="onLayoutClick(layout.id)"
              >
                <span class="layout-card-icon" :style="{ backgroundColor: softTint(layout.color), color: layout.color }">
                  <UiIcon :name="layout.icon" :size="20" />
                </span>
                <span class="layout-card-main">
                  <span class="layout-card-head">
                    <strong>{{ layout.name }}</strong>
                    <em v-if="layout.category" class="layout-cat">{{ layout.category }}</em>
                  </span>
                  <span class="layout-desc">{{ layout.description }}</span>
                </span>
              </button>
            </div>
          </template>

          <!-- 我的模板：保存当前页、列表复用与删除 -->
          <div v-else class="saved-panel">
            <div class="save-box">
              <div class="save-title">保存当前页为模板</div>
              <div class="save-row">
                <input
                  v-model="saveName"
                  class="input save-input"
                  type="text"
                  maxlength="30"
                  placeholder="例如：我的封面页"
                  aria-label="模板名称"
                  :disabled="!hasCurrentPage"
                  @keydown.enter.prevent="saveCurrentTemplate"
                />
                <button type="button" class="btn btn-primary btn-sm save-btn" :disabled="!hasCurrentPage" @click="saveCurrentTemplate">
                  <UiIcon name="save" :size="14" />
                  <span>保存当前页为模板</span>
                </button>
              </div>
              <div class="field-hint">
                <template v-if="store.currentPage">
                  将保存「{{ store.currentPage.name }}」的背景与 {{ store.currentPage.nodes.length }} 个元素，保存后可反复新建或插入。
                </template>
                <template v-else>当前没有可保存的页面。</template>
              </div>
            </div>

            <div class="picker-section-head">
              <span>已保存的模板</span>
              <span>{{ savedTemplates.length }} 个</span>
            </div>

            <div v-if="savedTemplates.length === 0" class="empty-state saved-empty">
              <strong>还没有保存的模板</strong>
              在上方输入名称并保存当前页面，之后可以在这里一键新建页面或插入到当前页。
            </div>

            <div v-else class="saved-list">
              <div v-for="tpl in savedTemplates" :key="tpl.id" class="saved-item">
                <div class="saved-info">
                  <div class="saved-name ellipsis" :title="tpl.name">{{ tpl.name }}</div>
                  <div class="saved-meta">保存于 {{ formatSavedTime(tpl.createdAt) }}</div>
                </div>
                <div class="saved-ops">
                  <button type="button" class="btn btn-sm" @click="createFromSaved(tpl.id)">新建页面</button>
                  <button type="button" class="btn btn-sm" :disabled="!hasCurrentPage" @click="insertFromSaved(tpl.id)">插入当前页</button>
                  <button
                    type="button"
                    class="btn btn-sm saved-del"
                    :class="{ 'is-confirming': deletingId === tpl.id }"
                    :title="deletingId === tpl.id ? '再次点击确认删除该模板' : '删除模板'"
                    @click="onDeleteSaved(tpl.id)"
                    @mouseleave="cancelDelete(tpl.id)"
                  >
                    {{ deletingId === tpl.id ? '确认删除' : '删除' }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* 弹窗主体与标签页 */
.layout-picker-card {
  max-width: 880px;
  width: 100%;
}
.picker-tabs {
  display: flex;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--line-soft);
  background: var(--paper);
  flex: none;
}
.picker-tab {
  display: inline-flex;
  align-items: center;
  height: 42px;
  margin-right: 26px;
  padding: 0 2px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--muted);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.14s ease, border-color 0.14s ease;
}
.picker-tab .ui-icon {
  margin-right: 6px;
}
.picker-tab em {
  margin-left: 5px;
  padding: 0 5px;
  min-width: 18px;
  height: 18px;
  border-radius: 999px;
  background: var(--paper-3);
  color: var(--text-2);
  font-style: normal;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}
.picker-tab:hover {
  color: var(--text);
}
.picker-tab.is-active {
  color: var(--pine-3);
  border-bottom-color: var(--pine-3);
  font-weight: 700;
}
.picker-tab.is-active em {
  background: rgba(29, 92, 84, 0.13);
  color: var(--pine-3);
}
.picker-body {
  padding: 16px 20px 20px;
  min-height: 320px;
}
.picker-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.03em;
}
.picker-section-head span:last-child {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 400;
  color: var(--faint);
  letter-spacing: 0;
}
.blank-card {
  display: flex;
  align-items: center;
  width: 100%;
  margin-bottom: 16px;
  padding: 12px 14px;
  border: 1.5px dashed var(--line);
  border-radius: 12px;
  background: #fff;
  color: var(--text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease, background 0.14s ease, box-shadow 0.14s ease;
}
.blank-card:hover {
  border-color: var(--pine-3);
  background: #f3faf8;
  box-shadow: var(--shadow-1);
}
.blank-card:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.blank-icon {
  width: 40px;
  height: 40px;
  flex: none;
  margin-right: 12px;
  border-radius: 10px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.blank-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.blank-text strong {
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
}
.blank-text em {
  margin-top: 3px;
  font-style: normal;
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.5;
}
.blank-card > .ui-icon {
  margin-left: 10px;
  flex: none;
  color: var(--faint);
}
.insert-tip {
  display: flex;
  align-items: flex-start;
  margin-bottom: 14px;
  padding: 9px 11px;
  border: 1px solid var(--line-soft);
  border-radius: 9px;
  background: var(--paper-2);
  color: var(--text-2);
  font-size: 12px;
  line-height: 1.6;
}
.insert-tip .ui-icon {
  margin-right: 8px;
  margin-top: 2px;
  flex: none;
  color: var(--gold-deep);
}
/* 空白页面入口与版式卡片网格 */
.layout-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  margin: -5px;
}
.layout-card {
  display: flex;
  align-items: flex-start;
  margin: 5px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  color: var(--text);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.14s ease, box-shadow 0.14s ease, transform 0.12s ease;
}
.layout-card:hover:not(:disabled) {
  border-color: #b7cac3;
  box-shadow: var(--shadow-1);
}
.layout-card:active:not(:disabled) {
  transform: translateY(1px);
}
.layout-card:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
.layout-card:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.layout-card-icon {
  width: 40px;
  height: 40px;
  flex: none;
  margin-right: 11px;
  border-radius: 10px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.layout-card-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.layout-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.layout-card-head strong {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
}
.layout-cat {
  flex: none;
  margin-left: 8px;
  height: 19px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--paper-2);
  color: var(--text-2);
  font-style: normal;
  font-size: 10.5px;
  line-height: 19px;
  white-space: nowrap;
}
.layout-desc {
  margin-top: 5px;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
/* 我的模板：保存区、模板列表与删除确认 */
.saved-panel {
  display: flex;
  flex-direction: column;
}
.save-box {
  margin-bottom: 16px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--paper);
}
.save-title {
  margin-bottom: 8px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}
.save-row {
  display: flex;
  align-items: center;
}
.save-input {
  flex: 1;
  min-width: 0;
  height: 32px;
  margin-right: 8px;
}
.save-btn {
  flex: none;
  height: 32px;
}
.save-box .field-hint {
  margin-top: 7px;
  font-size: 11px;
  line-height: 1.55;
}
.saved-empty {
  border: 1px dashed var(--line);
  border-radius: 12px;
  background: var(--paper);
  padding: 30px 16px;
}
.saved-list {
  display: flex;
  flex-direction: column;
}
.saved-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  transition: border-color 0.14s ease, box-shadow 0.14s ease;
}
.saved-item:last-child {
  margin-bottom: 0;
}
.saved-item:hover {
  border-color: #bccfc7;
  box-shadow: 0 1px 2px rgba(14, 27, 28, 0.05);
}
.saved-info {
  flex: 1;
  min-width: 0;
  margin-right: 12px;
}
.saved-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
}
.saved-meta {
  margin-top: 2px;
  font-size: 11px;
  color: var(--faint);
}
.saved-ops {
  display: flex;
  align-items: center;
  flex: none;
}
.saved-ops .btn {
  height: 28px;
  font-size: 12px;
}
.saved-ops .btn + .btn {
  margin-left: 6px;
}
.saved-del {
  min-width: 46px;
}
.saved-del.is-confirming {
  background: var(--danger-soft);
  border-color: #e3a49b;
  color: var(--danger);
}
@media (max-width: 720px) {
  .layout-grid {
    grid-template-columns: 1fr;
  }
  .saved-item {
    flex-direction: column;
    align-items: stretch;
  }
  .saved-info {
    margin-right: 0;
    margin-bottom: 8px;
  }
  .saved-ops {
    justify-content: flex-end;
  }
}
</style>
