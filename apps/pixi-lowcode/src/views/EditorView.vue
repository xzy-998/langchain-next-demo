<script setup lang="ts">
/**
 * 编辑器主页面：加载本地项目，组装顶栏、工具轨、左侧面板、画布、时间线与属性面板，
 * 管理自动保存与全局快捷键，并按需弹出预览、导出、项目设置与快捷键弹窗。
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DataImportDialog from '@/components/DataImportDialog.vue';
import ExportDialog from '@/components/ExportDialog.vue';
import HelpDialog from '@/components/HelpDialog.vue';
import PreviewModal from '@/components/PreviewModal.vue';
import ProjectSettingsDialog from '@/components/ProjectSettingsDialog.vue';
import SearchReplaceDialog from '@/components/SearchReplaceDialog.vue';
import ShortcutsDialog from '@/components/ShortcutsDialog.vue';
import TemplateCustomizeDialog from '@/components/TemplateCustomizeDialog.vue';
import UiIcon from '@/components/UiIcon.vue';
import VersionHistoryDialog from '@/components/VersionHistoryDialog.vue';
import CanvasStage from '@/components/editor/CanvasStage.vue';
import EditorHeader from '@/components/editor/EditorHeader.vue';
import InspectorPanel from '@/components/editor/InspectorPanel.vue';
import LeftPanel from '@/components/editor/LeftPanel.vue';
import TimelinePanel from '@/components/editor/TimelinePanel.vue';
import ToolRail from '@/components/editor/ToolRail.vue';
import { useEditorStore } from '@/stores/editor';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';
import { registerFlushTask } from '@/lib/flushRegistry';

const route = useRoute();
const router = useRouter();
const editorStore = useEditorStore();
const projectsStore = useProjectsStore();
const toast = useToastStore();

const status = ref<'loading' | 'ready' | 'missing' | 'error'>('loading');
const errorMessage = ref('');

/** 桌面宽屏断点：跨越断点时同步左右面板的默认收起状态 */
const DESKTOP_QUERY = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(min-width: 1101px)') : null;
/** 桌面端关闭/刷新前落盘任务的注销函数 */
let flushTaskDispose: (() => void) | null = null;
/** 媒体查询监听清理函数 */
let desktopQueryCleanup: (() => void) | null = null;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/** 以视口中心为锚点调整缩放（快捷键使用） */
function zoomBy(factor: number): void {
  const vw = editorStore.viewportSize.width;
  const vh = editorStore.viewportSize.height;
  const next = Math.max(0.1, Math.min(5, editorStore.zoom * factor));
  if (Math.abs(next - editorStore.zoom) < 0.0005) return;
  const designX = (vw / 2 - editorStore.viewX) / editorStore.zoom;
  const designY = (vh / 2 - editorStore.viewY) / editorStore.zoom;
  editorStore.zoom = next;
  editorStore.viewX = vw / 2 - designX * next;
  editorStore.viewY = vh / 2 - designY * next;
}

/** 对选中的顶层节点执行层级调整 */
function reorderSelected(action: 'front' | 'back' | 'forward' | 'backward'): void {
  const ids = editorStore.selectedTopLevelNodes.map((node) => node.id);
  editorStore.reorderNodes(ids, action);
}

function openPreview(): void {
  editorStore.editingTextId = null;
  editorStore.openPreview();
}

async function manualSave(): Promise<void> {
  await editorStore.saveNow();
  if (editorStore.saveState === 'saved') toast.success('已保存到本地');
}

function onKeyDown(event: KeyboardEvent): void {
  if (status.value !== 'ready') return;
  const mod = event.ctrlKey || event.metaKey;
  const key = event.key;
  const lower = key.toLowerCase();

  // 弹窗打开时不处理全局快捷键（弹窗内部自行处理 Esc 等）
  if (editorStore.isModalOpen) return;

  // Ctrl/Cmd+F 打开查找替换；画布内文字编辑状态不拦截，避免打断输入
  if (mod && lower === 'f' && !editorStore.editingTextId) {
    event.preventDefault();
    editorStore.openSearch();
    return;
  }

  // 始终可用的保存/预览/导出组合键
  if (mod && lower === 's') {
    event.preventDefault();
    void manualSave();
    return;
  }
  if (mod && key === 'Enter') {
    event.preventDefault();
    openPreview();
    return;
  }
  if (mod && lower === 'e') {
    event.preventDefault();
    editorStore.openExport();
    return;
  }

  if (isTypingTarget(event.target)) return;
  if (editorStore.editingTextId) return;

  if (mod) {
    switch (lower) {
      case 'z':
        event.preventDefault();
        if (event.shiftKey) editorStore.redo();
        else editorStore.undo();
        return;
      case 'y':
        event.preventDefault();
        editorStore.redo();
        return;
      case 'd':
        event.preventDefault();
        editorStore.duplicateSelected();
        return;
      case 'c':
        event.preventDefault();
        editorStore.copySelected();
        return;
      case 'x':
        event.preventDefault();
        editorStore.cutSelected();
        return;
      case 'v':
        event.preventDefault();
        editorStore.paste();
        return;
      case 'a':
        event.preventDefault();
        editorStore.selectAll();
        return;
      case 'g':
        event.preventDefault();
        if (event.shiftKey) editorStore.ungroupSelected();
        else editorStore.groupSelected();
        return;
      case '0':
        event.preventDefault();
        editorStore.fitToken += 1;
        return;
      case '=':
      case '+':
        event.preventDefault();
        zoomBy(1.18);
        return;
      case '-':
      case '_':
        event.preventDefault();
        zoomBy(0.85);
        return;
      default:
        return;
    }
  }

  switch (key) {
    case 'Delete':
    case 'Backspace':
      if (editorStore.selectedIds.length > 0) {
        event.preventDefault();
        editorStore.deleteSelected();
      }
      return;
    case 'Escape':
      if (editorStore.selectedIds.length > 0) {
        event.preventDefault();
        editorStore.clearSelection();
      }
      return;
    case 'ArrowUp':
    case 'ArrowDown':
    case 'ArrowLeft':
    case 'ArrowRight': {
      if (editorStore.selectedTopLevelNodes.length === 0) return;
      event.preventDefault();
      const step = event.shiftKey ? 10 : 1;
      const dx = key === 'ArrowLeft' ? -step : key === 'ArrowRight' ? step : 0;
      const dy = key === 'ArrowUp' ? -step : key === 'ArrowDown' ? step : 0;
      editorStore.nudgeSelected(dx, dy);
      return;
    }
    case ']':
    case '}':
      if (editorStore.selectedTopLevelNodes.length > 0) {
        event.preventDefault();
        reorderSelected(event.shiftKey || key === '}' ? 'front' : 'forward');
      }
      return;
    case '[':
    case '{':
      if (editorStore.selectedTopLevelNodes.length > 0) {
        event.preventDefault();
        reorderSelected(event.shiftKey || key === '{' ? 'back' : 'backward');
      }
      return;
    case 'Enter': {
      const single = editorStore.primaryNode;
      if (single && single.type === 'text' && editorStore.selectedNodes.length === 1 && !single.locked) {
        event.preventDefault();
        editorStore.beginTextEdit(single.id);
      }
      return;
    }
    case '?':
      event.preventDefault();
      editorStore.showShortcuts = true;
      return;
    case 'F1':
      event.preventDefault();
      editorStore.showHelp = true;
      return;
    default:
      return;
  }
}

function onBeforeUnload(): void {
  void editorStore.flushSave();
}

function onVisibilityChange(): void {
  if (document.visibilityState === 'hidden') void editorStore.flushSave();
}

async function load(): Promise<void> {
  status.value = 'loading';
  errorMessage.value = '';
  const id = String(route.params.id ?? '');
  try {
    const project = await projectsStore.loadProjectById(id);
    if (!project) {
      status.value = 'missing';
      return;
    }
    editorStore.loadProject(project);
    status.value = 'ready';
  } catch (error) {
    status.value = 'error';
    errorMessage.value = error instanceof Error ? error.message : '读取项目失败';
  }
}

/** 返回首页项目库，定位到「我的项目」区 */
function goHome(): void {
  void router.push({ name: 'home', hash: '#projects' });
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('beforeunload', onBeforeUnload);
  document.addEventListener('visibilitychange', onVisibilityChange);
  // 窄屏首次打开时收起侧栏，把空间让给画布
  if (window.innerWidth <= 1100) editorStore.inspectorCollapsed = true;
  if (window.innerWidth <= 900) editorStore.leftCollapsed = true;
  const onBreakpoint = (event: MediaQueryListEvent): void => {
    if (!event.matches) {
      // 离开桌面宽屏时恢复默认收起状态，避免抽屉遮挡画布
      editorStore.inspectorCollapsed = true;
    } else {
      editorStore.inspectorCollapsed = false;
    }
  };
  DESKTOP_QUERY?.addEventListener('change', onBreakpoint);
  desktopQueryCleanup = () => DESKTOP_QUERY?.removeEventListener('change', onBreakpoint);
  // 桌面端窗口关闭或刷新时，主进程通过落盘握手触发编辑内容立即保存
  flushTaskDispose = registerFlushTask(() => editorStore.flushSave());
  void load();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('beforeunload', onBeforeUnload);
  document.removeEventListener('visibilitychange', onVisibilityChange);
  desktopQueryCleanup?.();
  desktopQueryCleanup = null;
  flushTaskDispose?.();
  flushTaskDispose = null;
  void editorStore.flushSave();
  editorStore.unloadProject();
});
</script>

<template>
  <div class="editor-view">
    <template v-if="status === 'ready' && editorStore.project">
      <EditorHeader />
      <div class="editor-main" :class="{ 'is-inspector-open': !editorStore.inspectorCollapsed }">
        <ToolRail />
        <LeftPanel />
        <div class="editor-center">
          <CanvasStage />
          <TimelinePanel v-if="editorStore.timelineOpen" />
        </div>
        <!-- 属性面板：窄屏默认收起为抽屉，桌面端可通过顶栏按钮收起以扩大画布 -->
        <InspectorPanel v-if="!editorStore.inspectorCollapsed" />
      </div>

      <PreviewModal v-if="editorStore.showPreview" @close="editorStore.showPreview = false" />
      <ExportDialog v-if="editorStore.showExport" @close="editorStore.showExport = false" />
      <ProjectSettingsDialog v-if="editorStore.showSettings" @close="editorStore.showSettings = false" />
      <ShortcutsDialog v-if="editorStore.showShortcuts" @close="editorStore.showShortcuts = false" />
      <HelpDialog v-if="editorStore.showHelp" @close="editorStore.showHelp = false" />
      <!-- 历史版本与备份、模板快速改造弹窗 -->
      <VersionHistoryDialog v-if="editorStore.showHistory" @close="editorStore.showHistory = false" />
      <TemplateCustomizeDialog v-if="editorStore.showCustomize" @close="editorStore.showCustomize = false" />
      <!-- 查找替换与数据导入弹窗：显隐由 store 管理，关闭时同步回写 -->
      <SearchReplaceDialog v-if="editorStore.showSearch" @close="editorStore.closeSearch()" />
      <DataImportDialog v-if="editorStore.showDataImport" @close="editorStore.closeDataImport()" />
    </template>

    <div v-else class="editor-state">
      <template v-if="status === 'loading'">
        <span class="spinner state-spinner"></span>
        <strong>正在打开项目…</strong>
        <span>从本地数据库读取页面与素材</span>
      </template>
      <template v-else>
        <div class="state-icon">
          <UiIcon :name="status === 'missing' ? 'file' : 'warning'" :size="28" />
        </div>
        <strong>{{ status === 'missing' ? '未找到该项目' : '项目读取失败' }}</strong>
        <span>{{ status === 'missing' ? '它可能已被删除，或链接中的项目编号不正确。' : errorMessage }}</span>
        <div class="state-actions">
          <button type="button" class="btn" @click="goHome">
            <UiIcon name="back" :size="15" />
            <span>返回项目库</span>
          </button>
          <button v-if="status === 'error'" type="button" class="btn btn-primary" @click="load">重试</button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.editor-view {
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--paper);
}
.editor-main {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
  position: relative;
}
.editor-center {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.editor-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}
.editor-state strong {
  margin-top: 10px;
  font-size: 16px;
  color: var(--text);
}
.editor-state > span {
  margin-top: 4px;
  line-height: 1.6;
}
.state-spinner {
  width: 26px;
  height: 26px;
  border-width: 3px;
  margin-right: 0;
  margin-bottom: 2px;
}
.state-icon {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: var(--paper-2);
  color: var(--pine-3);
  display: flex;
  align-items: center;
  justify-content: center;
}
.state-actions {
  display: flex;
  align-items: center;
  margin-top: 18px;
}
.state-actions .btn + .btn {
  margin-left: 8px;
}
.state-actions .ui-icon {
  margin-right: 6px;
}
/* 窄屏适配：属性面板以抽屉覆盖在右侧，不挤压画布 */
@media (max-width: 1100px) {
  .editor-main :deep(.inspector) {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 26;
    box-shadow: -12px 0 32px rgba(8, 20, 19, 0.24);
  }
  .editor-main:not(.is-inspector-open) :deep(.inspector) {
    display: none;
  }
}
@media (max-width: 760px) {
  .editor-main :deep(.left-panel:not(.is-collapsed)) {
    position: absolute;
    top: 0;
    left: 44px;
    bottom: 0;
    z-index: 24;
    box-shadow: 12px 0 32px rgba(8, 20, 19, 0.24);
  }
}
</style>
