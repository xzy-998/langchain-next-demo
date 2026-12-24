/**
 * 编辑器核心状态：项目文档、页面与选中项、撤销重做、自动保存、时间线预览与节点/动画常用操作。
 * 组件通过 mutate / commitLive / beginGesture 系列方法修改文档，保证历史记录与保存状态一致。
 */

import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';
import { flattenNodes, scheduleEnterClips, type ScheduledClip } from '@/shared/animation';
import {
  createBlankClip,
  createClipFromPreset,
  getPreset,
} from '@/shared/animationPresets';
import { createNode, createPage } from '@/shared/defaults';
import {
  computeAlign,
  computeDistribute,
  type AlignMode,
} from '@/lib/geometry';
import { createId } from '@/shared/ids';
import {
  cloneNodeDeep,
  clonePage,
  findNode,
  groupSelection,
  locateNode,
  remapClonedReferences,
  removeNode,
  ungroupNode,
} from '@/shared/nodeOps';
import { CHART_PALETTE } from '@/shared/palette';
import { searchProjectText, replaceProjectText, type TextMatch } from '@/shared/search';
import { tableToChartData, tableToTableNodeData, type ParsedTable } from '@/shared/tabular';
import { sanitizeSelectedIds } from '@/lib/selection';
import { createLayoutNodes, getPageLayoutMeta } from '@/lib/pageTemplates';
import {
  deleteSavedPageTemplate,
  instantiateSavedTemplate,
  loadSavedPageTemplates,
  savePageAsTemplate,
  type SavedPageTemplate,
} from '@/lib/snippets';
import type {
  AnimationClip,
  Asset,
  ChartType,
  Interaction,
  NodeType,
  Page,
  PageBackground,
  PageTransition,
  Project,
  ProjectDoc,
  SceneNode,
  Variable,
} from '@/shared/types';
import { putProject } from '@/lib/storage';
import { useToastStore } from './toast';

export type InspectorTab = 'props' | 'animation' | 'interaction';
export type LeftTab = 'pages' | 'layers' | 'assets';
export type TimelineMode = 'idle' | 'seek' | 'play';
export type SaveState = 'saved' | 'saving' | 'dirty' | 'error';

export interface HistoryEntry {
  label: string;
  doc: ProjectDoc;
  selection: string[];
  pageIndex: number;
}

export interface ClipPreviewState {
  nodeId: string;
  clipId: string;
  token: number;
}

export interface NonEnterClipItem {
  nodeId: string;
  nodeName: string;
  nodeType: NodeType;
  clip: AnimationClip;
}

const MAX_HISTORY = 60;

/** 内置页面版式对应的页面背景与过渡 */
const LAYOUT_PAGE_THEMES: Record<
  string,
  { background?: Partial<PageBackground>; transition?: Partial<PageTransition> }
> = {
  cover: {
    background: { type: 'gradient', color: '#0E1B1C', color2: '#1D5C54', angle: 135 },
    transition: { type: 'fade' },
  },
  agenda: { background: { type: 'solid', color: '#F7F8F5' }, transition: { type: 'slideLeft' } },
  comparison: { background: { type: 'solid', color: '#F7F8F5' }, transition: { type: 'fade' } },
  steps: { background: { type: 'solid', color: '#F7F8F5' }, transition: { type: 'slideLeft' } },
  quiz: { background: { type: 'solid', color: '#F7F8F5' }, transition: { type: 'zoom' } },
  dashboard: { background: { type: 'solid', color: '#F3F7F5' }, transition: { type: 'slideLeft' } },
  summary: { background: { type: 'solid', color: '#F7F8F5' }, transition: { type: 'fade' } },
  ending: {
    background: { type: 'gradient', color: '#0E1B1C', color2: '#173A34', angle: 135 },
    transition: { type: 'fade' },
  },
};

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function pageHasAssetRef(page: Page, assetId: string): boolean {
  if (page.background.type === 'image' && page.background.imageAssetId === assetId) return true;
  if (page.narration && page.narration.assetId === assetId) return true;
  for (const node of flattenNodes(page.nodes)) {
    if (node.type === 'image' && node.assetId === assetId) return true;
  }
  return false;
}

export const useEditorStore = defineStore('editor', () => {
  const toast = useToastStore();

  const project = ref<Project | null>(null);
  const loading = ref(false);
  const loadError = ref('');

  const pageIndex = ref(0);
  const selectedIds = ref<string[]>([]);
  const editingTextId = ref<string | null>(null);
  const inspectorTab = ref<InspectorTab>('props');
  const leftTab = ref<LeftTab>('pages');
  const leftCollapsed = ref(false);

  const zoom = ref(1);
  const viewX = ref(0);
  const viewY = ref(0);
  const fitToken = ref(0);
  const viewportSize = ref({ width: 1000, height: 620 });
  const snapEnabled = ref(true);

  const contentVersion = ref(0);
  const saveState = ref<SaveState>('saved');
  const lastSavedAt = ref('');

  const timelineOpen = ref(true);
  const timelineMode = ref<TimelineMode>('idle');
  const timelineTime = ref(0);
  const clipPreview = ref<ClipPreviewState | null>(null);
  const clipPreviewSeq = ref(0);
  const interactionActive = ref(false);

  const showPreview = ref(false);
  const showExport = ref(false);
  const showSettings = ref(false);
  const showShortcuts = ref(false);

  // 查找替换、数据导入与我的模板状态
  const showSearch = ref(false);
  const showDataImport = ref(false);
  const dataImportTargetId = ref<string | null>(null);
  const savedPageTemplates = ref<SavedPageTemplate[]>(loadSavedPageTemplates());

  const undoStack = shallowRef<HistoryEntry[]>([]);
  const redoStack = shallowRef<HistoryEntry[]>([]);
  const canUndo = computed(() => undoStack.value.length > 0);
  const canRedo = computed(() => redoStack.value.length > 0);

  // ---------------- 计算属性 ----------------

  const pages = computed<Page[]>(() => project.value?.pages ?? []);
  const currentPage = computed<Page | null>(() => project.value?.pages[pageIndex.value] ?? null);
  const selectedNodes = computed<SceneNode[]>(() => {
    const page = currentPage.value;
    if (!page) return [];
    return selectedIds.value
      .map((id) => findNode(page.nodes, id))
      .filter((node): node is SceneNode => node !== null);
  });
  const primaryNode = computed<SceneNode | null>(() => {
    const list = selectedNodes.value;
    return list.length > 0 ? list[list.length - 1] : null;
  });
  const selectedTopLevelNodes = computed<SceneNode[]>(() => {
    const page = currentPage.value;
    if (!page) return [];
    const set = new Set(selectedIds.value);
    return page.nodes.filter((node) => set.has(node.id));
  });
  const hasAssetsAudio = computed(() => (project.value?.assets ?? []).some((asset) => asset.kind === 'audio'));
  const scheduleItems = computed<ScheduledClip[]>(() => {
    const page = currentPage.value;
    if (!page) return [];
    return scheduleEnterClips(page.nodes).items;
  });
  const timelineDuration = computed(() => {
    const page = currentPage.value;
    if (!page) return 0;
    return Math.max(0, Math.round(scheduleEnterClips(page.nodes).total));
  });
  const nonEnterClips = computed<NonEnterClipItem[]>(() => {
    const page = currentPage.value;
    if (!page) return [];
    const result: NonEnterClipItem[] = [];
    for (const node of flattenNodes(page.nodes)) {
      for (const clip of node.animations) {
        if (clip.trigger !== 'enter') {
          result.push({ nodeId: node.id, nodeName: node.name, nodeType: node.type, clip });
        }
      }
    }
    return result;
  });

  const viewCenterDesign = computed(() => {
    const width = viewportSize.value.width;
    const height = viewportSize.value.height;
    const scale = zoom.value || 1;
    return { x: (width / 2 - viewX.value) / scale, y: (height / 2 - viewY.value) / scale };
  });

  // ---------------- 历史记录与文档修改 ----------------

  let gesture: { label: string; before: ProjectDoc; beforeJson: string; selection: string[]; pageIndex: number } | null = null;
  let lastLive: { label: string; time: number } | null = null;
  let addCascade = 0;
  let clipboard: SceneNode[] = [];
  let clipboardOffset = 0;

  /** 深拷贝可撤销文档快照 */
  function captureDoc(): ProjectDoc {
    const p = project.value;
    if (!p) throw new Error('项目尚未加载');
    return cloneJson<ProjectDoc>({
      name: p.name,
      canvas: p.canvas,
      pages: p.pages,
      variables: p.variables,
      settings: p.settings,
    });
  }

  /** 把文档快照写回项目 */
  function applyDoc(doc: ProjectDoc): void {
    const p = project.value;
    if (!p) return;
    const clone = cloneJson(doc);
    p.name = clone.name;
    p.canvas = clone.canvas;
    p.pages = clone.pages;
    p.variables = clone.variables;
    p.settings = clone.settings;
  }

  function pushUndoEntry(entry: HistoryEntry): void {
    const next = [...undoStack.value, entry];
    if (next.length > MAX_HISTORY) next.shift();
    undoStack.value = next;
    redoStack.value = [];
  }

  function resetPlaybackState(): void {
    timelineMode.value = 'idle';
    timelineTime.value = 0;
    clipPreview.value = null;
  }

  let dirtyCounter = 0;
  let saveTimer: number | null = null;
  let saveRunning = false;
  let saveAgain = false;

  function scheduleSave(): void {
    if (saveTimer !== null) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      saveTimer = null;
      void saveNow();
    }, 700);
  }

  /** 标记文档已变化：递增内容版本、重置预览并安排自动保存 */
  function markDirty(): void {
    dirtyCounter += 1;
    contentVersion.value += 1;
    saveState.value = 'dirty';
    resetPlaybackState();
    scheduleSave();
  }

  /** 立即把当前项目写入 IndexedDB */
  async function saveNow(): Promise<void> {
    const p = project.value;
    if (!p) return;
    if (saveRunning) {
      saveAgain = true;
      return;
    }
    saveRunning = true;
    saveAgain = false;
    const seq = dirtyCounter;
    saveState.value = 'saving';
    try {
      const snapshot = cloneJson(p);
      snapshot.updatedAt = new Date().toISOString();
      await putProject(snapshot);
      if (project.value && project.value.id === snapshot.id) {
        project.value.updatedAt = snapshot.updatedAt;
        lastSavedAt.value = snapshot.updatedAt;
      }
      if (dirtyCounter === seq) saveState.value = 'saved';
    } catch (error) {
      saveState.value = 'error';
      toast.error(`保存失败：${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      saveRunning = false;
      if (saveAgain) {
        saveAgain = false;
        void saveNow();
      }
    }
  }

  /** 立即保存尚未写入的更改（离开编辑器前调用） */
  async function flushSave(): Promise<void> {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (project.value && saveState.value !== 'saved') {
      await saveNow();
    }
  }

  /** 加载项目进入编辑器 */
  function loadProject(next: Project): void {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    project.value = cloneJson(next);
    pageIndex.value = 0;
    selectedIds.value = [];
    editingTextId.value = null;
    inspectorTab.value = 'props';
    leftTab.value = 'pages';
    leftCollapsed.value = false;
    undoStack.value = [];
    redoStack.value = [];
    lastLive = null;
    gesture = null;
    clipboard = [];
    clipboardOffset = 0;
    addCascade = 0;
    dirtyCounter = 0;
    saveState.value = 'saved';
    lastSavedAt.value = next.updatedAt;
    timelineOpen.value = true;
    resetPlaybackState();
    fitToken.value += 1;
    contentVersion.value += 1;
    loadError.value = '';
  }

  /** 清空编辑器状态（离开编辑器时调用） */
  function unloadProject(): void {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    project.value = null;
    selectedIds.value = [];
    editingTextId.value = null;
    undoStack.value = [];
    redoStack.value = [];
    gesture = null;
    resetPlaybackState();
  }

  /**
   * 修改文档并记录撤销点；coalesce 为 true 时同一标签的连续修改在 900ms 内合并为一步历史。
   */
  function mutate(label: string, fn: () => void, options: { coalesce?: boolean } = {}): void {
    const p = project.value;
    if (!p) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const shouldCoalesce = !!options.coalesce && lastLive !== null && lastLive.label === label && now - lastLive.time < 900;
    if (!shouldCoalesce) {
      const entry: HistoryEntry = {
        label,
        doc: captureDoc(),
        selection: [...selectedIds.value],
        pageIndex: pageIndex.value,
      };
      pushUndoEntry(entry);
    }
    lastLive = options.coalesce ? { label, time: now } : null;
    fn();
    markDirty();
  }

  /** 连续输入时的合并修改快捷方法 */
  function commitLive(label: string, fn: () => void): void {
    mutate(label, fn, { coalesce: true });
  }

  /** 开始一次连续手势（拖拽/缩放/旋转），记录手势前快照 */
  function beginGesture(label: string): void {
    if (gesture) return;
    const before = captureDoc();
    gesture = {
      label,
      before,
      beforeJson: JSON.stringify(before),
      selection: [...selectedIds.value],
      pageIndex: pageIndex.value,
    };
    interactionActive.value = true;
    lastLive = null;
  }

  /** 结束手势：若文档有变化则写入一步历史 */
  function endGesture(): void {
    if (!gesture) return;
    const current = captureDoc();
    const changed = JSON.stringify(current) !== gesture.beforeJson;
    const entry: HistoryEntry = {
      label: gesture.label,
      doc: gesture.before,
      selection: gesture.selection,
      pageIndex: gesture.pageIndex,
    };
    gesture = null;
    interactionActive.value = false;
    if (changed) {
      pushUndoEntry(entry);
      markDirty();
    }
  }

  /** 取消手势并恢复手势前文档 */
  function cancelGesture(): void {
    if (!gesture) return;
    const snapshot = gesture;
    gesture = null;
    interactionActive.value = false;
    applyDoc(snapshot.before);
    pageIndex.value = Math.min(snapshot.pageIndex, Math.max(0, pages.value.length - 1));
    selectedIds.value = sanitizeSelectedIds(currentPage.value?.nodes ?? [], snapshot.selection);
    markDirty();
  }

  function undo(): void {
    if (gesture) cancelGesture();
    const stack = undoStack.value;
    if (stack.length === 0) return;
    const entry = stack[stack.length - 1];
    const current: HistoryEntry = {
      label: entry.label,
      doc: captureDoc(),
      selection: [...selectedIds.value],
      pageIndex: pageIndex.value,
    };
    undoStack.value = stack.slice(0, -1);
    redoStack.value = [...redoStack.value, current];
    applyDoc(entry.doc);
    pageIndex.value = Math.min(entry.pageIndex, Math.max(0, pages.value.length - 1));
    selectedIds.value = sanitizeSelectedIds(currentPage.value?.nodes ?? [], entry.selection);
    editingTextId.value = null;
    lastLive = null;
    markDirty();
  }

  function redo(): void {
    if (gesture) return;
    const stack = redoStack.value;
    if (stack.length === 0) return;
    const entry = stack[stack.length - 1];
    const current: HistoryEntry = {
      label: entry.label,
      doc: captureDoc(),
      selection: [...selectedIds.value],
      pageIndex: pageIndex.value,
    };
    redoStack.value = stack.slice(0, -1);
    undoStack.value = [...undoStack.value, current];
    applyDoc(entry.doc);
    pageIndex.value = Math.min(entry.pageIndex, Math.max(0, pages.value.length - 1));
    selectedIds.value = sanitizeSelectedIds(currentPage.value?.nodes ?? [], entry.selection);
    editingTextId.value = null;
    lastLive = null;
    markDirty();
  }

  // ---------------- 选择 ----------------

  function stopClipPreview(): void {
    clipPreview.value = null;
  }

  /** 设置当前选中节点；mode 支持替换、追加与切换 */
  function select(ids: string[], mode: 'replace' | 'add' | 'toggle' = 'replace'): void {
    const nodes = currentPage.value?.nodes ?? [];
    const valid = ids.filter((id) => findNode(nodes, id) !== null);
    let next: string[];
    if (mode === 'replace') {
      next = valid;
    } else if (mode === 'add') {
      const set = new Set(selectedIds.value);
      for (const id of valid) set.add(id);
      next = [...set];
    } else {
      const set = new Set(selectedIds.value);
      for (const id of valid) {
        if (set.has(id)) set.delete(id);
        else set.add(id);
      }
      next = [...set];
    }
    selectedIds.value = next;
    if (editingTextId.value && !next.includes(editingTextId.value)) editingTextId.value = null;
    if (clipPreview.value && !next.includes(clipPreview.value.nodeId)) clipPreview.value = null;
  }

  function selectAll(): void {
    const nodes = currentPage.value?.nodes ?? [];
    selectedIds.value = nodes.filter((node) => !node.locked).map((node) => node.id);
  }

  function clearSelection(): void {
    selectedIds.value = [];
    editingTextId.value = null;
    clipPreview.value = null;
  }

  /** 在页面内查找节点（含分组子节点） */
  function findNodeInPage(id: string): SceneNode | null {
    const page = currentPage.value;
    if (!page) return null;
    return findNode(page.nodes, id);
  }

  // ---------------- 页面操作 ----------------

  /** 切换当前页面并重置选区与预览 */
  function setPage(index: number): void {
    const total = pages.value.length;
    if (total === 0) return;
    const next = Math.max(0, Math.min(total - 1, index));
    if (next === pageIndex.value) return;
    pageIndex.value = next;
    selectedIds.value = [];
    editingTextId.value = null;
    resetPlaybackState();
    contentVersion.value += 1;
  }

  function addPage(): void {
    const total = pages.value.length;
    const page = createPage(`第 ${total + 1} 页`, undefined, project.value?.settings.defaultTransition);
    const insertAt = pageIndex.value + 1;
    mutate('新建页面', () => {
      const p = project.value!;
      p.pages.splice(insertAt, 0, page);
      pageIndex.value = insertAt;
      selectedIds.value = [];
      editingTextId.value = null;
    });
  }

  function duplicatePage(index: number): void {
    const p = project.value;
    if (!p) return;
    const source = p.pages[index];
    if (!source) return;
    const copy = clonePage(source);
    mutate('复制页面', () => {
      p.pages.splice(index + 1, 0, copy);
      pageIndex.value = index + 1;
      selectedIds.value = [];
      editingTextId.value = null;
    });
  }

  function deletePage(index: number): void {
    const p = project.value;
    if (!p) return;
    if (p.pages.length <= 1) {
      toast.warn('至少保留一个页面');
      return;
    }
    mutate('删除页面', () => {
      p.pages.splice(index, 1);
      if (pageIndex.value >= p.pages.length) pageIndex.value = p.pages.length - 1;
      else if (pageIndex.value > index) pageIndex.value -= 1;
      selectedIds.value = [];
      editingTextId.value = null;
    });
  }

  function movePage(index: number, direction: -1 | 1): void {
    const p = project.value;
    if (!p) return;
    const target = index + direction;
    if (target < 0 || target >= p.pages.length) return;
    const activeId = p.pages[pageIndex.value]?.id;
    mutate('调整页面顺序', () => {
      const [moved] = p.pages.splice(index, 1);
      p.pages.splice(target, 0, moved);
      const newIndex = p.pages.findIndex((page) => page.id === activeId);
      if (newIndex >= 0) pageIndex.value = newIndex;
    });
  }

  function renamePage(index: number, name: string): void {
    const p = project.value;
    if (!p) return;
    const page = p.pages[index];
    if (!page) return;
    const trimmed = name.trim() || `第 ${index + 1} 页`;
    if (page.name === trimmed) return;
    mutate('重命名页面', () => {
      page.name = trimmed;
    }, { coalesce: true });
  }

  /** 修改当前页面属性（背景、过渡、备注、自动翻页、旁白、页面交互） */
  function updateCurrentPage(label: string, fn: (page: Page) => void, options: { coalesce?: boolean } = {}): void {
    const page = currentPage.value;
    if (!page) return;
    mutate(label, () => fn(page), options);
  }

  // ---------------- 节点操作 ----------------

  /** 计算新节点插入时的画布位置：优先视图中心并级联偏移，且限制在画布内 */
  function positionForNewNode(width: number, height: number): { x: number; y: number } {
    const canvas = project.value?.canvas ?? { width: 1920, height: 1080 };
    const cascade = (addCascade % 6) * 24;
    addCascade += 1;
    const center = viewCenterDesign.value;
    let x = Math.round(center.x - width / 2 + cascade - 48);
    let y = Math.round(center.y - height / 2 + cascade - 48);
    if (width <= canvas.width - 32) x = Math.max(16, Math.min(canvas.width - width - 16, x));
    else x = Math.round((canvas.width - width) / 2);
    if (height <= canvas.height - 32) y = Math.max(16, Math.min(canvas.height - height - 16, y));
    else y = Math.round((canvas.height - height) / 2);
    return { x, y };
  }

  /** 添加节点到当前页面顶层，并选中新节点 */
  function addNode(node: SceneNode, selectNew = true): void {
    const page = currentPage.value;
    if (!page) return;
    mutate('添加节点', () => {
      page.nodes.push(node);
    });
    if (selectNew) {
      selectedIds.value = [node.id];
      editingTextId.value = null;
      inspectorTab.value = 'props';
    }
  }

  /** 为节点的 x/y 自动定位到视图中心并添加 */
  function addNodeAtViewportCenter(node: SceneNode): SceneNode {
    const pos = positionForNewNode(node.width, node.height);
    node.x = pos.x;
    node.y = pos.y;
    addNode(node);
    return node;
  }

  /** 为指定节点执行修改并记录历史 */
  function updateNode(nodeId: string, label: string, fn: (node: SceneNode) => void, options: { coalesce?: boolean } = {}): void {
    const page = currentPage.value;
    if (!page) return;
    mutate(label, () => {
      const node = findNode(page.nodes, nodeId);
      if (node) fn(node);
    }, options);
  }

  /** 批量修改多个节点 */
  function updateNodes(nodeIds: string[], label: string, fn: (node: SceneNode) => void, options: { coalesce?: boolean } = {}): void {
    const page = currentPage.value;
    if (!page) return;
    mutate(label, () => {
      for (const id of nodeIds) {
        const node = findNode(page.nodes, id);
        if (node) fn(node);
      }
    }, options);
  }

  /** 删除当前选中的节点（含分组子节点） */
  function deleteSelected(): void {
    const page = currentPage.value;
    if (!page) return;
    const ids = [...selectedIds.value];
    if (ids.length === 0) return;
    mutate('删除节点', () => {
      let nodes = page.nodes;
      for (const id of ids) nodes = removeNode(nodes, id);
      page.nodes = nodes;
    });
    selectedIds.value = [];
    editingTextId.value = null;
    clipPreview.value = null;
  }

  /** 复制当前选中的节点并偏移放置，选中副本 */
  function duplicateSelected(): void {
    const page = currentPage.value;
    if (!page) return;
    const ids = [...selectedIds.value];
    if (ids.length === 0) return;
    const createdIds: string[] = [];
    mutate('创建副本', () => {
      const idMap = new Map<string, string>();
      const created: SceneNode[] = [];
      for (const id of ids) {
        const loc = locateNode(page.nodes, id);
        if (!loc) continue;
        const copy = cloneNodeDeep(loc.node, idMap, 28, 28);
        loc.list.splice(loc.index + 1, 0, copy);
        created.push(copy);
        createdIds.push(copy.id);
      }
      remapClonedReferences(created, idMap);
    });
    if (createdIds.length > 0) {
      selectedIds.value = createdIds;
      inspectorTab.value = 'props';
    }
  }

  function copySelected(): void {
    if (selectedNodes.value.length === 0) return;
    clipboard = selectedNodes.value.map((node) => cloneJson(node));
    clipboardOffset = 0;
    toast.push(`已复制 ${clipboard.length} 个节点`);
  }

  function cutSelected(): void {
    if (selectedNodes.value.length === 0) return;
    copySelected();
    deleteSelected();
  }

  function paste(): void {
    const page = currentPage.value;
    if (!page) return;
    if (clipboard.length === 0) return;
    clipboardOffset += 28;
    const offset = clipboardOffset;
    const newIds: string[] = [];
    mutate('粘贴节点', () => {
      const idMap = new Map<string, string>();
      const created: SceneNode[] = [];
      for (const source of clipboard) {
        const copy = cloneNodeDeep(source, idMap, offset, offset);
        page.nodes.push(copy);
        created.push(copy);
        newIds.push(copy.id);
      }
      remapClonedReferences(created, idMap);
    });
    if (newIds.length > 0) {
      selectedIds.value = newIds;
      inspectorTab.value = 'props';
    }
  }

  /** 调整节点在所属层级中的顺序 */
  function reorderNode(nodeId: string, action: 'front' | 'back' | 'forward' | 'backward'): void {
    const page = currentPage.value;
    if (!page) return;
    const loc = locateNode(page.nodes, nodeId);
    if (!loc) return;
    const last = loc.list.length - 1;
    let target = loc.index;
    if (action === 'front') target = last;
    else if (action === 'back') target = 0;
    else if (action === 'forward') target = Math.min(last, loc.index + 1);
    else target = Math.max(0, loc.index - 1);
    if (target === loc.index) return;
    const labelMap: Record<typeof action, string> = {
      front: '置于顶层',
      back: '置于底层',
      forward: '上移一层',
      backward: '下移一层',
    };
    mutate(labelMap[action], () => {
      const currentLoc = locateNode(page.nodes, nodeId);
      if (!currentLoc) return;
      const [moved] = currentLoc.list.splice(currentLoc.index, 1);
      currentLoc.list.splice(target, 0, moved);
    });
  }

  /** 把选中的顶层节点合并为一个分组 */
  function groupSelected(): void {
    const page = currentPage.value;
    if (!page) return;
    const selectedTopIds = selectedTopLevelNodes.value.map((node) => node.id);
    if (selectedTopIds.length < 2) {
      toast.warn('请至少选择两个顶层元素后再编组');
      return;
    }
    let groupId = '';
    mutate('编组', () => {
      const result = groupSelection(page.nodes, selectedTopIds);
      if (!result.group) return;
      groupId = result.group.id;
      page.nodes = result.nodes;
    });
    if (groupId) {
      selectedIds.value = [groupId];
      inspectorTab.value = 'props';
    }
  }

  /** 解散所有选中的顶层分组 */
  function ungroupSelected(): void {
    const page = currentPage.value;
    if (!page) return;
    const groups = selectedTopLevelNodes.value.filter((node) => node.type === 'group');
    if (groups.length === 0) {
      toast.warn('请选择一个分组后再取消编组');
      return;
    }
    const childIds: string[] = [];
    mutate('取消编组', () => {
      let nodes = page.nodes;
      for (const group of groups) {
        nodes = ungroupNode(nodes, group.id);
        if (group.type === 'group') childIds.push(...group.children.map((child) => child.id));
      }
      page.nodes = nodes;
    });
    selectedIds.value = childIds;
  }

  function toggleNodeVisibility(nodeId: string): void {
    updateNode(nodeId, '切换显隐', (node) => {
      node.visible = !node.visible;
    });
  }

  function toggleNodeLock(nodeId: string): void {
    updateNode(nodeId, '切换锁定', (node) => {
      node.locked = !node.locked;
      if (node.locked) selectedIds.value = selectedIds.value.filter((id) => id !== nodeId);
    });
  }

  /** 按方向微调选中节点位置 */
  function nudgeSelected(dx: number, dy: number): void {
    if (selectedTopLevelNodes.value.length === 0) return;
    updateNodes(
      selectedTopLevelNodes.value.map((node) => node.id),
      '微调位置',
      (node) => {
        node.x += dx;
        node.y += dy;
      },
      { coalesce: true },
    );
  }

  /** 对齐选中节点 */
  function alignSelected(mode: AlignMode): void {
    const page = currentPage.value;
    if (!page) return;
    const nodes = selectedTopLevelNodes.value;
    if (nodes.length === 0) return;
    const canvas = project.value?.canvas ?? { width: 1920, height: 1080 };
    const offsets = computeAlign(nodes, mode, canvas.width, canvas.height);
    const label = nodes.length === 1 ? '对齐到画布' : '对齐选中元素';
    mutate(label, () => {
      for (const node of nodes) {
        const offset = offsets.get(node.id);
        if (!offset) continue;
        node.x += offset.x;
        node.y += offset.y;
      }
    });
  }

  /** 等间距分布选中节点 */
  function distributeSelected(axis: 'h' | 'v'): void {
    const nodes = selectedTopLevelNodes.value;
    if (nodes.length < 3) {
      toast.warn('请至少选择三个元素后再分布');
      return;
    }
    const offsets = computeDistribute(nodes, axis);
    mutate(axis === 'h' ? '水平等距分布' : '垂直等距分布', () => {
      for (const node of nodes) {
        const offset = offsets.get(node.id);
        if (!offset) continue;
        node.x += offset.x;
        node.y += offset.y;
      }
    });
  }

  // ---------------- 文字编辑与动画 ----------------

  function beginTextEdit(nodeId: string): void {
    const page = currentPage.value;
    if (!page) return;
    const node = findNode(page.nodes, nodeId);
    if (!node || node.type !== 'text' || node.locked) return;
    selectedIds.value = [nodeId];
    editingTextId.value = nodeId;
    clipPreview.value = null;
  }

  function finishTextEdit(): void {
    editingTextId.value = null;
  }

  function updateTextLive(nodeId: string, text: string): void {
    updateNode(nodeId, '编辑文字', (node) => {
      if (node.type === 'text') node.text = text;
    }, { coalesce: true });
  }

  /** 使用预设或空白片段为节点添加动画，返回新片段 ID */
  function addClip(nodeId: string, presetId?: string): string | null {
    const page = currentPage.value;
    if (!page) return null;
    const node = findNode(page.nodes, nodeId);
    if (!node) return null;
    const existingEnterCount = scheduleEnterClips(page.nodes).items.length;
    const textLength = node.type === 'text' ? node.text.length : 0;
    const clip = presetId ? createClipFromPreset(presetId, { existingEnterCount, textLength }) : createBlankClip();
    const preset = presetId ? getPreset(presetId) : undefined;
    mutate('添加动画', () => {
      if (preset?.requiresCounter && node.type === 'text' && !node.counter) {
        node.counter = { from: 0, to: 100, decimals: 0, separator: true, prefix: '', suffix: '' };
      }
      node.animations.push(clip);
    });
    return clip.id;
  }

  function updateClip(
    nodeId: string,
    clipId: string,
    label: string,
    fn: (clip: AnimationClip, node: SceneNode) => void,
    options: { coalesce?: boolean } = {},
  ): void {
    const page = currentPage.value;
    if (!page) return;
    mutate(label, () => {
      const node = findNode(page.nodes, nodeId);
      if (!node) return;
      const clip = node.animations.find((item) => item.id === clipId);
      if (clip) fn(clip, node);
    }, options);
  }

  function removeClip(nodeId: string, clipId: string): void {
    const page = currentPage.value;
    if (!page) return;
    mutate('删除动画', () => {
      const node = findNode(page.nodes, nodeId);
      if (!node) return;
      node.animations = node.animations.filter((clip) => clip.id !== clipId);
    });
    if (clipPreview.value && clipPreview.value.clipId === clipId) clipPreview.value = null;
  }

  function duplicateClip(nodeId: string, clipId: string): string | null {
    const page = currentPage.value;
    if (!page) return null;
    const node = findNode(page.nodes, nodeId);
    const source = node?.animations.find((clip) => clip.id === clipId);
    if (!node || !source) return null;
    const copy: AnimationClip = cloneJson(source);
    copy.id = createId('a');
    copy.name = `${source.name} 副本`;
    mutate('复制动画', () => {
      const index = node.animations.findIndex((clip) => clip.id === clipId);
      node.animations.splice(index + 1, 0, copy);
    });
    return copy.id;
  }

  /** 在编辑器画布上预览单个动画片段（非入场片段或指定片段） */
  function previewClip(nodeId: string, clipId: string): void {
    clipPreviewSeq.value += 1;
    clipPreview.value = { nodeId, clipId, token: clipPreviewSeq.value };
  }

  // ---------------- 时间线 ----------------

  function toggleTimeline(): void {
    timelineOpen.value = !timelineOpen.value;
    if (!timelineOpen.value) stopTimeline();
  }

  function playTimeline(): void {
    if (timelineDuration.value <= 0) {
      toast.push('当前页面还没有入场动画，可在右侧动画面板添加');
      return;
    }
    clipPreview.value = null;
    if (timelineMode.value === 'play') {
      timelineMode.value = 'seek';
      return;
    }
    if (timelineTime.value >= timelineDuration.value - 1) timelineTime.value = 0;
    timelineMode.value = 'play';
  }

  function pauseTimeline(): void {
    if (timelineMode.value === 'play') timelineMode.value = 'seek';
  }

  function stopTimeline(): void {
    timelineMode.value = 'idle';
    timelineTime.value = 0;
  }

  function seekTimeline(timeMs: number): void {
    clipPreview.value = null;
    timelineMode.value = 'seek';
    timelineTime.value = Math.max(0, Math.min(timelineDuration.value, Math.round(timeMs)));
  }

  function setPlaybackTime(timeMs: number): void {
    if (timelineMode.value !== 'play') return;
    const clamped = Math.max(0, Math.min(timelineDuration.value, Math.round(timeMs)));
    timelineTime.value = clamped;
    if (clamped >= timelineDuration.value) timelineMode.value = 'seek';
  }

  // ---------------- 查找替换、数据导入与页面模板 ----------------

  /** 打开查找替换面板 */
  function openSearch(): void {
    showSearch.value = true;
  }

  /** 关闭查找替换面板 */
  function closeSearch(): void {
    showSearch.value = false;
  }

  /** 在整个项目中查找文本，返回全部命中位置 */
  function findText(query: string, caseSensitive = false): TextMatch[] {
    return searchProjectText(project.value?.pages ?? [], query, { caseSensitive });
  }

  /** 跳转到文本命中所在页面与节点，并展开左侧面板 */
  function jumpToTextMatch(match: TextMatch): void {
    const p = project.value;
    if (!p) return;
    if (match.pageIndex < 0 || match.pageIndex >= p.pages.length) return;
    setPage(match.pageIndex);
    leftCollapsed.value = false;
    if (match.nodeId) {
      const targetPage = p.pages[match.pageIndex];
      if (targetPage && findNode(targetPage.nodes, match.nodeId)) {
        select([match.nodeId], 'replace');
        return;
      }
    }
    clearSelection();
  }

  /**
   * 替换项目文本：默认全项目替换，all 为 false 且提供 match 时仅替换该命中字段的一处。
   * 返回实际替换次数。
   */
  function replaceText(
    query: string,
    replacement: string,
    options: { caseSensitive?: boolean; all?: boolean; match?: TextMatch | null } = {},
  ): number {
    const p = project.value;
    if (!p) return 0;
    if (query.trim() === '') return 0;
    const caseSensitive = options.caseSensitive === true;
    const replaceAll = options.all !== false;
    const match = options.match ?? null;
    if (!replaceAll && !match) return 0;

    let count = 0;
    mutate('替换文本', () => {
      const current = project.value;
      if (!current) return;
      let result: { pages: Page[]; count: number } = { pages: current.pages, count: 0 };
      if (replaceAll) {
        result = replaceProjectText(current.pages, query, replacement, { caseSensitive });
      } else if (match) {
        result = replaceProjectText(current.pages, query, replacement, {
          caseSensitive,
          pageIndex: match.pageIndex,
          nodeId: match.nodeId,
          field: match.field,
          limit: 1,
        });
      }
      count = result.count;
      if (result.count > 0) current.pages = result.pages;
    });
    return count;
  }

  /** 打开数据导入弹窗，可传入当前页中的表格或图表节点作为导入目标 */
  function openDataImport(targetNodeId: string | null = null): void {
    dataImportTargetId.value = targetNodeId;
    showDataImport.value = true;
  }

  /** 关闭数据导入弹窗并清空目标节点 */
  function closeDataImport(): void {
    showDataImport.value = false;
    dataImportTargetId.value = null;
  }

  /** 解析图表调色板：图表已有非空调色板时优先使用，否则回退到内置分类色板 */
  function resolveChartPalette(palette: string[] | undefined): string[] {
    return palette && palette.length > 0 ? palette : CHART_PALETTE;
  }

  /**
   * 把解析后的表格数据写入表格/图表节点，或按需新建节点：
   * 目标为表格时更新列头、数据行与列宽权重；目标为图表时更新分类与系列并延续现有配色；
   * 无有效目标或目标类型不适用时在视图中心新建表格或图表并选中。返回命中或新建的节点 ID。
   */
  function applyTableData(
    parsed: ParsedTable,
    options: { type?: 'table' | 'chart'; chartType?: 'bar' | 'hbar' | 'line' | 'area' | 'radar' | 'scatter' } = {},
  ): string | null {
    const p = project.value;
    const page = currentPage.value;
    if (!p || !page) return null;
    if (parsed.headers.length === 0 && parsed.rows.length === 0) return null;

    const targetId = dataImportTargetId.value;
    const targetNode = targetId ? findNode(page.nodes, targetId) : null;

    if (targetNode && targetNode.type === 'table') {
      const tableData = tableToTableNodeData(parsed);
      updateNode(targetNode.id, '导入数据', (node) => {
        if (node.type !== 'table') return;
        node.columns = [...tableData.columns];
        node.rows = tableData.rows.map((row) => [...row]);
        node.columnWeights = [...tableData.columnWeights];
      });
      toast.success('已导入数据到表格');
      return targetNode.id;
    }

    if (targetNode && targetNode.type === 'chart') {
      const chartData = tableToChartData(parsed);
      updateNode(targetNode.id, '导入数据', (node) => {
        if (node.type !== 'chart') return;
        const palette = resolveChartPalette(node.options.palette);
        node.categories = [...chartData.categories];
        node.series = chartData.series.map((series, index) => ({
          name: series.name,
          values: [...series.values],
          color: palette[index % palette.length] || CHART_PALETTE[index % CHART_PALETTE.length],
        }));
      });
      toast.success('已导入数据到图表');
      return targetNode.id;
    }

    // 无目标或目标类型不适用：在视图中心新建表格或图表
    const wantChart = options.type === 'chart' || options.chartType !== undefined;
    const newChartType: ChartType = options.chartType ?? 'bar';
    const tableData = tableToTableNodeData(parsed);
    const chartData = tableToChartData(parsed);
    const width = wantChart ? 760 : Math.max(680, Math.min(1120, 160 + tableData.columns.length * 180));
    const height = wantChart ? 460 : 420;
    const pos = positionForNewNode(width, height);
    const created: SceneNode = wantChart
      ? createNode('chart', {
          name: '导入数据图表',
          x: pos.x,
          y: pos.y,
          width,
          height,
          chartType: newChartType,
          title: '导入数据图表',
          categories: [...chartData.categories],
          series: chartData.series.map((series, index) => ({
            name: series.name,
            values: [...series.values],
            color: CHART_PALETTE[index % CHART_PALETTE.length],
          })),
          options: { palette: [...CHART_PALETTE] },
        })
      : createNode('table', {
          name: '导入数据表格',
          x: pos.x,
          y: pos.y,
          width,
          height,
          columns: [...tableData.columns],
          rows: tableData.rows.map((row) => [...row]),
          columnWeights: [...tableData.columnWeights],
        });

    mutate('导入数据', () => {
      const current = currentPage.value;
      if (!current) return;
      current.nodes.push(created);
    });
    selectedIds.value = [created.id];
    editingTextId.value = null;
    inspectorTab.value = 'props';
    toast.success(wantChart ? '已创建图表并导入数据' : '已创建表格并导入数据');
    return created.id;
  }

  /** 从 localStorage 重新读取「我的模板」列表 */
  function refreshSavedPageTemplates(): void {
    savedPageTemplates.value = loadSavedPageTemplates();
  }

  /** 按 ID 查找已保存模板；未命中时先刷新列表再查找一次 */
  function findSavedTemplate(id: string): SavedPageTemplate | undefined {
    let template = savedPageTemplates.value.find((item) => item.id === id);
    if (!template) {
      refreshSavedPageTemplates();
      template = savedPageTemplates.value.find((item) => item.id === id);
    }
    return template;
  }

  /** 用内置版式或我的模板新建页面，插入当前页之后并切换过去；模板变量按名称去重合并 */
  function createPageFromTemplate(layoutOrTemplateId: string): void {
    const p = project.value;
    if (!p) return;
    const layoutMeta = getPageLayoutMeta(layoutOrTemplateId);
    let createdPage: Page | null = null;
    let templateVariables: Variable[] | null = null;

    if (layoutMeta) {
      const theme = LAYOUT_PAGE_THEMES[layoutMeta.id];
      const page = createPage(
        layoutMeta.name,
        theme?.background,
        theme?.transition ?? p.settings.defaultTransition,
      );
      page.nodes = createLayoutNodes(layoutMeta.id, p.canvas);
      createdPage = page;
    } else {
      const template = findSavedTemplate(layoutOrTemplateId);
      if (!template) {
        toast.warn('未找到对应的页面模板');
        return;
      }
      const instantiated = instantiateSavedTemplate(template);
      createdPage = instantiated.page;
      templateVariables = instantiated.variables;
    }
    if (!createdPage) return;
    const pageToInsert = createdPage;
    const varsToMerge = templateVariables;

    mutate('从模板新建页面', () => {
      const current = project.value;
      if (!current) return;
      if (varsToMerge) {
        for (const variable of varsToMerge) {
          if (!current.variables.some((item) => item.name === variable.name)) {
            current.variables.push({ ...variable });
          }
        }
      }
      const insertAt = Math.min(current.pages.length, pageIndex.value + 1);
      current.pages.splice(insertAt, 0, pageToInsert);
      pageIndex.value = insertAt;
      selectedIds.value = [];
      editingTextId.value = null;
    });
  }

  /** 把内置版式或我的模板节点重新映射 ID 后追加到当前页，并选中新插入的节点 */
  function insertLayoutIntoCurrentPage(layoutId: string): void {
    const p = project.value;
    const page = currentPage.value;
    if (!p || !page) return;

    const layoutMeta = getPageLayoutMeta(layoutId);
    let sourceNodes: SceneNode[] | null = null;
    let templateVariables: Variable[] | null = null;

    if (layoutMeta) {
      sourceNodes = createLayoutNodes(layoutMeta.id, p.canvas);
    } else {
      const template = findSavedTemplate(layoutId);
      if (template) {
        sourceNodes = template.page.nodes;
        templateVariables = template.variables;
      }
    }
    if (!sourceNodes || sourceNodes.length === 0) return;
    const nodesToInsert = sourceNodes;
    const varsToMerge = templateVariables;

    const createdIds: string[] = [];
    mutate('插入版式区块', () => {
      const current = project.value;
      const targetPage = currentPage.value;
      if (!current || !targetPage) return;
      if (varsToMerge) {
        for (const variable of varsToMerge) {
          if (!current.variables.some((item) => item.name === variable.name)) {
            current.variables.push({ id: createId('v'), name: variable.name, initial: variable.initial });
          }
        }
      }
      // 所有顶层节点共享同一 id 映射，保证复制后的节点引用与新建 ID 全部重映射
      const idMap = new Map<string, string>();
      const created: SceneNode[] = [];
      for (const source of nodesToInsert) {
        const copy = cloneNodeDeep(source, idMap, 0, 0);
        targetPage.nodes.push(copy);
        created.push(copy);
        createdIds.push(copy.id);
      }
      remapClonedReferences(created, idMap);
    });
    if (createdIds.length > 0) {
      selectedIds.value = createdIds;
      editingTextId.value = null;
      inspectorTab.value = 'props';
    }
  }

  /** 把当前页面保存为我的模板：未填写名称时回退为「页面名 模板」 */
  function saveCurrentPageAsTemplate(name?: string): string | null {
    const p = project.value;
    const page = currentPage.value;
    if (!p || !page) return null;
    const trimmed = (name ?? '').trim();
    const finalName = trimmed || `${page.name} 模板`;
    const template = savePageAsTemplate(finalName, page, p.variables);
    refreshSavedPageTemplates();
    toast.success('已保存为我的模板');
    return template.id;
  }

  /** 按 ID 删除我的模板并刷新列表 */
  function deleteSavedPageTemplateById(id: string): void {
    deleteSavedPageTemplate(id);
    refreshSavedPageTemplates();
  }

  // ---------------- 项目设置、变量与素材 ----------------

  function renameProject(name: string): void {
    const p = project.value;
    if (!p) return;
    const trimmed = name.trim() || '未命名演示';
    if (p.name === trimmed) return;
    mutate('重命名项目', () => {
      p.name = trimmed;
    }, { coalesce: true });
  }

  function updateDescription(description: string): void {
    const p = project.value;
    if (!p) return;
    mutate('修改项目简介', () => {
      p.description = description;
    }, { coalesce: true });
  }

  function setCanvasSize(width: number, height: number): void {
    const p = project.value;
    if (!p) return;
    const w = Math.max(320, Math.min(4096, Math.round(width)));
    const h = Math.max(320, Math.min(4096, Math.round(height)));
    if (p.canvas.width === w && p.canvas.height === h) return;
    mutate('调整画布尺寸', () => {
      p.canvas = { width: w, height: h };
    });
    fitToken.value += 1;
  }

  function addVariable(): void {
    const p = project.value;
    if (!p) return;
    const base = 'score';
    let name = base;
    let count = 2;
    while (p.variables.some((item) => item.name === name)) {
      name = `${base}${count}`;
      count += 1;
    }
    const variable: Variable = { id: createId('v'), name, initial: '0' };
    mutate('添加变量', () => {
      p.variables.push(variable);
    });
  }

  function updateVariable(id: string, field: 'name' | 'initial', value: string, coalesce = true): void {
    const p = project.value;
    if (!p) return;
    mutate('修改变量', () => {
      const variable = p.variables.find((item) => item.id === id);
      if (!variable) return;
      if (field === 'name') {
        const cleaned = value.trim().replace(/[^\w\u4e00-\u9fa5]/g, '_');
        if (!cleaned) return;
        if (p.variables.some((item) => item.id !== id && item.name === cleaned)) return;
        variable.name = cleaned;
      } else {
        variable.initial = value;
      }
    }, { coalesce });
  }

  function removeVariable(id: string): void {
    const p = project.value;
    if (!p) return;
    mutate('删除变量', () => {
      p.variables = p.variables.filter((item) => item.id !== id);
    });
  }

  function addAsset(asset: Asset): void {
    const p = project.value;
    if (!p) return;
    mutate('添加素材', () => {
      p.assets.push(asset);
    });
  }

  /** 清理节点交互中引用被删素材的动作 */
  function cleanAssetRefsInInteractions(interactions: Interaction[], assetId: string): void {
    for (const interaction of interactions) {
      interaction.actions = interaction.actions.filter((action) => !(action.type === 'playAudio' && action.assetId === assetId));
    }
  }

  function removeAsset(assetId: string): void {
    const p = project.value;
    if (!p) return;
    mutate('删除素材', () => {
      p.assets = p.assets.filter((asset) => asset.id !== assetId);
      for (const page of p.pages) {
        if (page.background.type === 'image' && page.background.imageAssetId === assetId) {
          page.background.imageAssetId = '';
          page.background.type = 'solid';
        }
        if (page.narration && page.narration.assetId === assetId) page.narration = null;
        cleanAssetRefsInInteractions(page.interactions, assetId);
        for (const node of flattenNodes(page.nodes)) {
          if (node.type === 'image' && node.assetId === assetId) node.assetId = '';
          cleanAssetRefsInInteractions(node.interactions, assetId);
        }
      }
    });
  }

  function assetIsUsed(assetId: string): boolean {
    const p = project.value;
    if (!p) return false;
    return p.pages.some((page) => pageHasAssetRef(page, assetId));
  }

  function openPreview(): void {
    showPreview.value = true;
  }

  function openExport(): void {
    showExport.value = true;
  }

  /** 生成可交给播放器或导出的深拷贝项目快照 */
  function snapshotProject(): Project | null {
    if (!project.value) return null;
    return cloneJson(project.value);
  }

  return {
    // 状态
    project,
    loading,
    loadError,
    pageIndex,
    selectedIds,
    editingTextId,
    inspectorTab,
    leftTab,
    leftCollapsed,
    zoom,
    viewX,
    viewY,
    fitToken,
    viewportSize,
    snapEnabled,
    contentVersion,
    saveState,
    lastSavedAt,
    timelineOpen,
    timelineMode,
    timelineTime,
    clipPreview,
    interactionActive,
    showPreview,
    showExport,
    showSettings,
    showShortcuts,
    showSearch,
    showDataImport,
    dataImportTargetId,
    savedPageTemplates,
    undoStack,
    redoStack,
    // 计算属性
    canUndo,
    canRedo,
    pages,
    currentPage,
    selectedNodes,
    primaryNode,
    selectedTopLevelNodes,
    hasAssetsAudio,
    scheduleItems,
    timelineDuration,
    nonEnterClips,
    viewCenterDesign,
    // 文档与历史
    loadProject,
    unloadProject,
    mutate,
    commitLive,
    beginGesture,
    endGesture,
    cancelGesture,
    undo,
    redo,
    saveNow,
    flushSave,
    snapshotProject,
    // 选择
    select,
    selectAll,
    clearSelection,
    findNodeInPage,
    stopClipPreview,
    // 页面
    setPage,
    addPage,
    duplicatePage,
    deletePage,
    movePage,
    renamePage,
    updateCurrentPage,
    // 节点
    addNode,
    addNodeAtViewportCenter,
    updateNode,
    updateNodes,
    deleteSelected,
    duplicateSelected,
    copySelected,
    cutSelected,
    paste,
    reorderNode,
    groupSelected,
    ungroupSelected,
    toggleNodeVisibility,
    toggleNodeLock,
    nudgeSelected,
    alignSelected,
    distributeSelected,
    beginTextEdit,
    finishTextEdit,
    updateTextLive,
    // 动画
    addClip,
    updateClip,
    removeClip,
    duplicateClip,
    previewClip,
    // 时间线
    toggleTimeline,
    playTimeline,
    pauseTimeline,
    stopTimeline,
    seekTimeline,
    setPlaybackTime,
    // 查找替换、数据导入与页面模板
    openSearch,
    closeSearch,
    findText,
    jumpToTextMatch,
    replaceText,
    openDataImport,
    closeDataImport,
    applyTableData,
    refreshSavedPageTemplates,
    createPageFromTemplate,
    insertLayoutIntoCurrentPage,
    saveCurrentPageAsTemplate,
    deleteSavedPageTemplateById,
    // 项目设置与素材
    renameProject,
    updateDescription,
    setCanvasSize,
    addVariable,
    updateVariable,
    removeVariable,
    addAsset,
    removeAsset,
    assetIsUsed,
    openPreview,
    openExport,
  };
});
