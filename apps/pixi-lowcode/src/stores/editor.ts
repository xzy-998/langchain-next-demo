/**
 * 编辑器核心状态：项目文档、页面与选中项、撤销重做、自动保存、时间线预览与节点/动画常用操作。
 * 组件通过 mutate / commitLive / beginGesture 系列方法修改文档，保证历史记录与保存状态一致。
 */

import { defineStore } from 'pinia';
import { computed, ref, shallowRef } from 'vue';
import { flattenNodes, scheduleEnterClips, type ScheduledClip } from '@/shared/animation';
import { resolveEnterSchedule } from '@/shared/choreography';
import {
  cleanAssetReferencesInInteractions,
  mergeTemplateAssets,
  pageReferencesAsset,
  remapNodeAssetReferences,
  remapPageAssetReferences,
} from '@/shared/assetReferences';
import {
  createBlankClip,
  createClipFromPreset,
  getPreset,
} from '@/shared/animationPresets';
import { DEFAULT_TRANSITION, createDefaultGameSettings, createNode, createPage } from '@/shared/defaults';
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
import {
  deleteSavedComponent,
  instantiateComponentTemplate,
  loadSavedComponents,
  remapClonedBatchReferences,
  saveComponentTemplate,
  type SavedComponent,
} from '@/lib/componentSnippets';
import { findBuiltinComponentPreset, getBuiltinComponentPresets, type BuiltinComponentPreset } from '@/lib/componentPresets';
import type {
  AnimationClip,
  Asset,
  ChartType,
  GameSettings,
  Interaction,
  NodeType,
  Page,
  PageBackground,
  PageTransition,
  Project,
  ProjectDoc,
  SceneNode,
  TextNode,
  Variable,
} from '@/shared/types';
import { removeVariableReferences, renameVariableReferences } from '@/shared/variableRefs';
import { parseProjectFile } from '@/shared/validation';
import {
  deleteProjectVersion,
  listProjectVersions,
  putProject,
  putProjectVersion,
  type ProjectVersionRecord,
} from '@/lib/storage';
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
  /** 仅在素材增删等操作中记录素材列表快照，避免普通编辑步骤重复保存 base64 数据 */
  assets?: Asset[];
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

/** 模板快速改造中的单条文字修改 */
export interface TemplateTextChange {
  pageId: string;
  nodeId: string;
  text: string;
}

const MAX_HISTORY = 60;
/** 同一项目最多保留的历史版本数量 */
const MAX_PROJECT_VERSIONS = 20;
/** 自动保存历史版本的最小间隔（5 分钟） */
const AUTO_VERSION_INTERVAL_MS = 5 * 60 * 1000;
/** 版本存储读取失败后的重试间隔，避免每次自动保存都访问 IndexedDB */
const AUTO_VERSION_RETRY_MS = 30 * 1000;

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

/** 比较两份纯 JSON 数据是否相等（忽略对象键顺序），用于版本与自动保存去重 */
function jsonValuesEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let index = 0; index < a.length; index += 1) {
      if (!jsonValuesEqual(a[index], b[index])) return false;
    }
    return true;
  }
  if (typeof a === 'object') {
    const left = a as Record<string, unknown>;
    const right = b as Record<string, unknown>;
    const leftKeys = Object.keys(left);
    const rightKeys = Object.keys(right);
    if (leftKeys.length !== rightKeys.length) return false;
    for (const key of leftKeys) {
      if (!Object.prototype.hasOwnProperty.call(right, key)) return false;
      if (!jsonValuesEqual(left[key], right[key])) return false;
    }
    return true;
  }
  return false;
}

/** 自动版本记录排序：按创建时间倒序，时间相同时按 ID 倒序保持稳定 */
function compareVersionDesc(a: ProjectVersionRecord, b: ProjectVersionRecord): number {
  return b.createdAt - a.createdAt || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0);
}

/** 收集可见文本节点（分组隐藏时子节点一并视为不可见） */
function collectVisibleTextNodes(nodes: SceneNode[], parentVisible = true): TextNode[] {
  const result: TextNode[] = [];
  for (const node of nodes) {
    const visible = parentVisible && node.visible;
    if (node.type === 'text') {
      if (visible) result.push(node);
    } else if (node.type === 'group') {
      result.push(...collectVisibleTextNodes(node.children, visible));
    }
  }
  return result;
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
  /** 窄屏下右侧属性面板是否收起为抽屉（桌面宽屏下恒显示） */
  const inspectorCollapsed = ref(false);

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
  /** 应用内帮助中心弹窗（首页与编辑器顶栏均可打开） */
  const showHelp = ref(false);

  // 查找替换、数据导入与我的模板状态
  const showSearch = ref(false);
  const showDataImport = ref(false);
  const dataImportTargetId = ref<string | null>(null);
  const savedPageTemplates = ref<SavedPageTemplate[]>(loadSavedPageTemplates());

  // 我的组件、历史版本与模板快速改造状态
  const savedComponents = ref<SavedComponent[]>(loadSavedComponents());
  /** 内置示例组件：无需保存即可一键插入，便于新用户快速体验组合版式 */
  const builtinComponents = ref<BuiltinComponentPreset[]>(getBuiltinComponentPresets());
  const versions = ref<ProjectVersionRecord[]>([]);
  const showHistory = ref(false);
  const showCustomize = ref(false);
  /** 页面版式选择弹窗（新建页面或插入版式） */
  const showLayoutPicker = ref(false);
  /** 任一弹窗是否打开：全局快捷键与画布辅助按键据此让出输入控制 */
  const isModalOpen = computed(
    () =>
      showPreview.value ||
      showExport.value ||
      showSettings.value ||
      showShortcuts.value ||
      showHelp.value ||
      showSearch.value ||
      showDataImport.value ||
      showHistory.value ||
      showCustomize.value ||
      showLayoutPicker.value,
  );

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
  // 当前页按拍编排后的入场片段（beat 未启用时与线性入场结果一致），供时间线面板展示
  const scheduleItems = computed<ScheduledClip[]>(() => {
    const page = currentPage.value;
    if (!page) return [];
    return resolveEnterSchedule(page.nodes, page.beat, { reducedMotion: false }).schedule.items;
  });
  // 当前页入场编排总时长（毫秒），用于时间线刻度与滚动范围
  const timelineDuration = computed(() => {
    const page = currentPage.value;
    if (!page) return 0;
    return Math.max(0, Math.round(resolveEnterSchedule(page.nodes, page.beat, { reducedMotion: false }).totalMs));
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

  // 历史版本缓存与自动版本节流状态：避免频繁读取 IndexedDB
  let versionCacheProjectId: string | null = null;
  let latestVersion: ProjectVersionRecord | null = null;
  let lastAutoVersionAt = 0;
  let autoVersionRunning = false;
  let autoVersionToken = 0;

  /** 深拷贝可撤销文档快照 */
  function captureDoc(): ProjectDoc {
    const p = project.value;
    if (!p) throw new Error('项目尚未加载');
    return cloneJson<ProjectDoc>({
      name: p.name,
      description: p.description ?? '',
      canvas: p.canvas,
      pages: p.pages,
      variables: p.variables,
      settings: p.settings,
    });
  }

  /** 把文档快照写回项目；assets 为素材操作同时记录的快照，提供时一并恢复 */
  function applyDoc(doc: ProjectDoc, assets?: Asset[]): void {
    const p = project.value;
    if (!p) return;
    const clone = cloneJson(doc);
    p.name = clone.name;
    p.description = clone.description ?? '';
    p.canvas = clone.canvas;
    p.pages = clone.pages;
    p.variables = clone.variables;
    p.settings = clone.settings;
    if (assets !== undefined) p.assets = cloneJson(assets);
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
  /** 当前保存循环的 Promise：保存期间再次调用 saveNow / flushSave 时等待同一次循环写完所有更改 */
  let savePromise: Promise<void> | null = null;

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

  /** 保存循环：每轮写入当前快照；保存期间若又有新修改或收到再次保存请求，则继续下一轮直到追平 */
  async function runSaveLoop(): Promise<void> {
    while (true) {
      const p = project.value;
      if (!p) return;
      saveAgain = false;
      const seq = dirtyCounter;
      saveState.value = 'saving';
      try {
        const snapshot = cloneJson(p);
        snapshot.updatedAt = new Date().toISOString();
        await putProject(snapshot);
        const stillCurrent = !!project.value && project.value.id === snapshot.id;
        if (stillCurrent) {
          project.value!.updatedAt = snapshot.updatedAt;
          lastSavedAt.value = snapshot.updatedAt;
          if (dirtyCounter === seq) saveState.value = 'saved';
          // 主保存成功后异步检查自动历史版本，不阻塞保存流程
          void maybeAutoSaveVersion().catch(() => false);
        }
        if (!stillCurrent) return;
      } catch (error) {
        if (project.value && project.value.id === p.id) {
          saveState.value = 'error';
          toast.error(`保存失败：${error instanceof Error ? error.message : '未知错误'}`);
        }
        return;
      }
      // 没有新的修改与再次保存请求时结束循环
      if (!saveAgain && dirtyCounter === seq) return;
    }
  }

  /** 立即把当前项目写入本地存储；正在保存时复用并等待当前保存循环完成 */
  async function saveNow(): Promise<void> {
    if (!project.value) return;
    if (saveRunning) {
      saveAgain = true;
      if (savePromise) await savePromise;
      return;
    }
    saveRunning = true;
    saveAgain = false;
    const run = runSaveLoop().finally(() => {
      saveRunning = false;
      savePromise = null;
    });
    savePromise = run;
    await run;
  }

  /** 立即保存尚未写入的更改并等待进行中的保存完成（离开编辑器、关闭窗口前调用） */
  async function flushSave(): Promise<void> {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    // 已有保存在进行：等待其循环写完（循环会自动补写保存期间的新修改）
    if (saveRunning && savePromise) await savePromise;
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (project.value && saveState.value !== 'saved') {
      await saveNow();
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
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
    // 重置历史版本缓存与自动版本状态
    autoVersionToken += 1;
    autoVersionRunning = false;
    versionCacheProjectId = null;
    latestVersion = null;
    lastAutoVersionAt = 0;
    versions.value = [];
    showHistory.value = false;
    showCustomize.value = false;
    showLayoutPicker.value = false;
    autoVersionWarned = false;
    fitToken.value += 1;
    contentVersion.value += 1;
    loadError.value = '';
    // 首次打开项目时异步写入自动基线版本
    void maybeAutoSaveVersion().catch(() => false);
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
    // 失效进行中的自动版本任务，并清空版本缓存与弹窗状态
    autoVersionToken += 1;
    autoVersionRunning = false;
    versionCacheProjectId = null;
    latestVersion = null;
    lastAutoVersionAt = 0;
    versions.value = [];
    showHistory.value = false;
    showCustomize.value = false;
    showLayoutPicker.value = false;
    showPreview.value = false;
    showExport.value = false;
    showSettings.value = false;
    showShortcuts.value = false;
    showHelp.value = false;
    showSearch.value = false;
    showDataImport.value = false;
  }

  /**
   * 修改文档并记录撤销点；coalesce 为 true 时同一标签的连续修改在 900ms 内合并为一步历史。
   * captureAssets 为 true 时在撤销记录中附带素材列表快照（仅素材增删操作使用）。
   */
  function mutate(label: string, fn: () => void, options: { coalesce?: boolean; captureAssets?: boolean } = {}): void {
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
      if (options.captureAssets) entry.assets = cloneJson(p.assets);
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
    if (entry.assets !== undefined && project.value) current.assets = cloneJson(project.value.assets);
    undoStack.value = stack.slice(0, -1);
    redoStack.value = [...redoStack.value, current];
    applyDoc(entry.doc, entry.assets);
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
    if (entry.assets !== undefined && project.value) current.assets = cloneJson(project.value.assets);
    redoStack.value = stack.slice(0, -1);
    undoStack.value = [...undoStack.value, current];
    applyDoc(entry.doc, entry.assets);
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

  /** 设置当前选中节点；mode 支持替换、追加与切换，锁定节点不进入选区 */
  function select(ids: string[], mode: 'replace' | 'add' | 'toggle' = 'replace'): void {
    const nodes = currentPage.value?.nodes ?? [];
    const valid = ids.filter((id) => {
      const node = findNode(nodes, id);
      return node !== null && !node.locked;
    });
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
    const ids = selectedIds.value.filter((id) => {
      const node = findNode(page.nodes, id);
      return node !== null && !node.locked;
    });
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
    const ids = selectedIds.value.filter((id) => {
      const node = findNode(page.nodes, id);
      return node !== null && !node.locked;
    });
    if (ids.length === 0) return;
    const createdIds: string[] = [];
    mutate('创建副本', () => {
      const idMap = new Map<string, string>();
      const sources: SceneNode[] = [];
      const created: SceneNode[] = [];
      for (const id of ids) {
        const loc = locateNode(page.nodes, id);
        if (!loc) continue;
        const copy = cloneNodeDeep(loc.node, idMap, 28, 28);
        loc.list.splice(loc.index + 1, 0, copy);
        sources.push(loc.node);
        created.push(copy);
        createdIds.push(copy.id);
      }
      remapClonedBatchReferences(sources, created, idMap);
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
      const sources = clipboard.slice();
      const created: SceneNode[] = [];
      for (const source of sources) {
        const copy = cloneNodeDeep(source, idMap, offset, offset);
        page.nodes.push(copy);
        created.push(copy);
        newIds.push(copy.id);
      }
      remapClonedBatchReferences(sources, created, idMap);
    });
    if (newIds.length > 0) {
      selectedIds.value = newIds;
      inspectorTab.value = 'props';
    }
  }

  /** 调整节点在所属层级中的顺序 */
  function reorderNode(nodeId: string, action: 'front' | 'back' | 'forward' | 'backward'): void {
    reorderNodes([nodeId], action);
  }

  /** 批量调整顶层节点层级：一次修改只记一步撤销，保持选中节点之间的相对顺序 */
  function reorderNodes(ids: string[], action: 'front' | 'back' | 'forward' | 'backward'): void {
    const page = currentPage.value;
    if (!page) return;
    const set = new Set(ids);
    const before = page.nodes.map((node) => node.id);
    let next = [...page.nodes];
    if (action === 'front' || action === 'back') {
      const moving = page.nodes.filter((node) => set.has(node.id));
      const staying = page.nodes.filter((node) => !set.has(node.id));
      next = action === 'front' ? [...staying, ...moving] : [...moving, ...staying];
    } else if (action === 'forward') {
      for (let i = next.length - 2; i >= 0; i -= 1) {
        if (set.has(next[i].id) && !set.has(next[i + 1].id)) {
          [next[i], next[i + 1]] = [next[i + 1], next[i]];
        }
      }
    } else {
      for (let i = 1; i < next.length; i += 1) {
        if (set.has(next[i].id) && !set.has(next[i - 1].id)) {
          [next[i], next[i - 1]] = [next[i - 1], next[i]];
        }
      }
    }
    if (next.every((node, index) => node.id === before[index])) return;
    const labelMap: Record<typeof action, string> = {
      front: '置于顶层',
      back: '置于底层',
      forward: '上移一层',
      backward: '下移一层',
    };
    mutate(labelMap[action], () => {
      if (!currentPage.value) return;
      currentPage.value.nodes = next;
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
          start: match.start,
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
    options: { type?: 'table' | 'chart'; chartType?: ChartType } = {},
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
        if (options.chartType) node.chartType = options.chartType;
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
    let templateAssets: Asset[] | undefined;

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
      templateAssets = instantiated.assets;
    }
    if (!createdPage) return;
    const pageToInsert = createdPage;
    const varsToMerge = templateVariables;
    const assetsToMerge = templateAssets;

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
      // 把模板携带的素材合并进当前项目，并将页面内图片与音频动作重映射到新素材 ID
      const merged = mergeTemplateAssets(assetsToMerge, current.assets);
      remapPageAssetReferences(pageToInsert, merged.idMap);
      const insertAt = Math.min(current.pages.length, pageIndex.value + 1);
      current.pages.splice(insertAt, 0, pageToInsert);
      pageIndex.value = insertAt;
      selectedIds.value = [];
      editingTextId.value = null;
    }, { captureAssets: !!(assetsToMerge && assetsToMerge.length > 0) });
  }

  /** 把内置版式或我的模板节点重新映射 ID 后追加到当前页，并选中新插入的节点 */
  function insertLayoutIntoCurrentPage(layoutId: string): void {
    const p = project.value;
    const page = currentPage.value;
    if (!p || !page) return;

    const layoutMeta = getPageLayoutMeta(layoutId);
    let sourceNodes: SceneNode[] | null = null;
    let templateVariables: Variable[] | null = null;
    let templateAssets: Asset[] | undefined;

    if (layoutMeta) {
      sourceNodes = createLayoutNodes(layoutMeta.id, p.canvas);
    } else {
      const template = findSavedTemplate(layoutId);
      if (template) {
        sourceNodes = template.page.nodes;
        templateVariables = template.variables;
        templateAssets = template.assets;
      }
    }
    if (!sourceNodes || sourceNodes.length === 0) return;
    const nodesToInsert = sourceNodes;
    const varsToMerge = templateVariables;
    const assetsToMerge = templateAssets;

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
      // 合并模板素材并把插入副本的图片/音频引用重映射到目标项目素材 ID
      const merged = mergeTemplateAssets(assetsToMerge, current.assets);
      // 所有顶层节点共享同一 id 映射，保证复制后的节点引用与新建 ID 全部重映射
      const idMap = new Map<string, string>();
      const sources = nodesToInsert;
      const created: SceneNode[] = [];
      for (const source of sources) {
        const copy = cloneNodeDeep(source, idMap, 0, 0);
        targetPage.nodes.push(copy);
        created.push(copy);
        createdIds.push(copy.id);
      }
      remapClonedBatchReferences(sources, created, idMap);
      remapNodeAssetReferences(created, merged.idMap);
    }, { captureAssets: !!(assetsToMerge && assetsToMerge.length > 0) });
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
    const template = savePageAsTemplate(finalName, page, p.variables, p.assets);
    refreshSavedPageTemplates();
    if (!savedPageTemplates.value.some((item) => item.id === template.id)) {
      // 本地存储不可用或空间不足时保留在会话内存，保证模板仍可在本次会话使用
      savedPageTemplates.value = [...savedPageTemplates.value, template];
      toast.warn('本地存储空间不足或不可用，模板仅在本次会话中保留');
      return template.id;
    }
    toast.success('已保存为我的模板');
    return template.id;
  }

  /** 按 ID 删除我的模板并刷新列表 */
  function deleteSavedPageTemplateById(id: string): void {
    deleteSavedPageTemplate(id);
    refreshSavedPageTemplates();
  }

  // ---------------- 我的组件 ----------------

  /** 从 localStorage 重新读取已保存组件 */
  function refreshSavedComponents(): void {
    savedComponents.value = loadSavedComponents();
  }

  /** 按 ID 查找已保存组件；未命中时先刷新列表再查一次 */
  function findSavedComponent(id: string): SavedComponent | undefined {
    let template = savedComponents.value.find((item) => item.id === id);
    if (!template) {
      refreshSavedComponents();
      template = savedComponents.value.find((item) => item.id === id);
    }
    return template;
  }

  /** 生成默认组件名「组件 MM-DD HH:mm」，重名时追加序号 */
  function defaultComponentName(): string {
    const now = new Date();
    const pad = (value: number): string => String(value).padStart(2, '0');
    const base = `组件 ${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    if (!savedComponents.value.some((item) => item.name === base)) return base;
    let seq = 2;
    while (savedComponents.value.some((item) => item.name === `${base} (${seq})`)) seq += 1;
    return `${base} (${seq})`;
  }

  /** 把当前选中的顶层节点保存为组件，成功返回记录；无选中返回 null */
  function saveSelectionAsComponent(name?: string): SavedComponent | null {
    const nodes = selectedTopLevelNodes.value;
    if (nodes.length === 0) return null;
    const trimmed = (name ?? '').trim();
    const template = saveComponentTemplate({ name: trimmed || defaultComponentName(), nodes, assets: project.value?.assets ?? [] });
    refreshSavedComponents();
    if (!savedComponents.value.some((item) => item.id === template.id)) {
      // 本地存储不可用时先保留在会话内存，保证还能插入使用
      savedComponents.value = [...savedComponents.value, template];
      toast.warn('本地存储不可用，组件仅在本次会话中保留');
      return template;
    }
    toast.success(`已保存组件「${template.name}」`);
    return template;
  }

  /** 按 ID 删除已保存组件并同步内存列表 */
  function deleteSavedComponentById(id: string): void {
    if (!id) return;
    deleteSavedComponent(id);
    savedComponents.value = savedComponents.value.filter((item) => item.id !== id);
  }

  /** 把组件模板实例化并放入当前页视图中心，返回新增节点 ID；页面或节点无效时返回 null */
  function insertComponentIntoCurrentPage(template: SavedComponent, historyLabel: string): string[] | null {
    const p = project.value;
    const page = currentPage.value;
    if (!p || !page) return null;
    const canvas = p.canvas;
    const w = template.width > 0 ? template.width : 1;
    const h = template.height > 0 ? template.height : 1;
    const center = viewCenterDesign.value;
    const cx = Number.isFinite(center.x) ? center.x : canvas.width / 2;
    const cy = Number.isFinite(center.y) ? center.y : canvas.height / 2;
    let left = Math.round(cx - w / 2);
    let top = Math.round(cy - h / 2);
    if (w <= canvas.width - 32) left = Math.max(16, Math.min(canvas.width - w - 16, left));
    else left = Math.round((canvas.width - w) / 2);
    if (h <= canvas.height - 32) top = Math.max(16, Math.min(canvas.height - h - 16, top));
    else top = Math.round((canvas.height - h) / 2);
    const nodes = instantiateComponentTemplate(template, { x: left + w / 2, y: top + h / 2 });
    if (nodes.length === 0) return null;
    const createdIds = nodes.map((node) => node.id);
    const componentAssets = template.assets;
    mutate(historyLabel, () => {
      const target = currentPage.value;
      const current = project.value;
      if (!target || !current) return;
      // 合并组件携带的素材并把副本中的图片/音频引用重映射到目标项目素材
      const merged = mergeTemplateAssets(componentAssets, current.assets);
      remapNodeAssetReferences(nodes, merged.idMap);
      for (const node of nodes) target.nodes.push(node);
    }, { captureAssets: !!(componentAssets && componentAssets.length > 0) });
    selectedIds.value = createdIds;
    editingTextId.value = null;
    inspectorTab.value = 'props';
    return createdIds;
  }

  /** 把已保存组件插入当前页视图中心并选中新节点，返回新节点 ID 列表 */
  function insertSavedComponent(id: string): string[] | null {
    const template = findSavedComponent(id);
    if (!template || template.nodes.length === 0) {
      toast.warn('未找到对应的组件');
      return null;
    }
    const createdIds = insertComponentIntoCurrentPage(template, '插入我的组件');
    if (!createdIds) return null;
    toast.success(`已插入组件「${template.name}」`);
    return createdIds;
  }

  /** 把内置示例组件插入当前页视图中心并选中新节点，返回新节点 ID 列表 */
  function insertBuiltinComponent(id: string): string[] | null {
    const template = builtinComponents.value.find((item) => item.id === id) ?? findBuiltinComponentPreset(id);
    if (!template || template.nodes.length === 0) {
      toast.warn('未找到对应的示例组件');
      return null;
    }
    const createdIds = insertComponentIntoCurrentPage(template, '插入示例组件');
    if (!createdIds) return null;
    toast.success(`已插入示例组件「${template.name}」`);
    return createdIds;
  }

  // ---------------- 历史版本与备份恢复 ----------------

  /** 强制从 IndexedDB 重新读取当前项目的版本列表 */
  async function refreshVersions(): Promise<void> {
    const p = project.value;
    if (!p) {
      versions.value = [];
      versionCacheProjectId = null;
      latestVersion = null;
      return;
    }
    try {
      const list = await listProjectVersions(p.id);
      if (!project.value || project.value.id !== p.id) return;
      versions.value = list;
      versionCacheProjectId = p.id;
      latestVersion = list[0] ?? null;
      lastAutoVersionAt = 0;
    } catch (error) {
      versions.value = [];
      latestVersion = null;
      versionCacheProjectId = null;
      toast.error(`读取历史版本失败：${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  /** 确保当前项目的版本列表已加载到内存缓存 */
  async function ensureVersionCache(silent = false): Promise<boolean> {
    const p = project.value;
    if (!p) return false;
    if (versionCacheProjectId === p.id) return true;
    try {
      const list = await listProjectVersions(p.id);
      if (!project.value || project.value.id !== p.id) return false;
      versions.value = list;
      versionCacheProjectId = p.id;
      latestVersion = list[0] ?? null;
      lastAutoVersionAt = 0;
      return true;
    } catch (error) {
      if (!silent) toast.error(`读取历史版本失败：${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  }

  /** 历史版本写入串行队列：避免手动保存与自动版本并发写入导致版本列表或裁剪顺序错乱 */
  let versionWriteQueue: Promise<void> = Promise.resolve();
  /** 本次加载后是否已提示过自动版本保存失败，避免反复弹出提示 */
  let autoVersionWarned = false;

  /** 比较两个项目快照内容是否相同：忽略保存时自动更新的 updatedAt 字段 */
  function versionContentEqual(a: Project, b: Project): boolean {
    return jsonValuesEqual({ ...a, updatedAt: '' }, { ...b, updatedAt: '' });
  }

  /** 判断错误是否由本地存储空间不足引起（含浏览器配额错误与文件模式磁盘写满 ENOSPC） */
  function isStorageQuotaError(error: unknown): boolean {
    if (error instanceof DOMException && (error.name === 'QuotaExceededError' || error.code === 22)) return true;
    const message = error instanceof Error ? error.message : String(error ?? '');
    return /quota|exceeded|空间不足|磁盘已满|ENOSPC|no space left on device/i.test(message);
  }

  /** 把版本写入任务排入串行队列执行 */
  function serializeVersionWrite<T>(task: () => Promise<T>): Promise<T> {
    const run = versionWriteQueue.then(task, task);
    versionWriteQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  /** 写入新版本记录、按上限裁剪最旧版本，并同步内存中的版本列表 */
  function appendVersionRecord(label: string, snapshot: Project): Promise<ProjectVersionRecord> {
    const p = project.value;
    if (!p) return Promise.reject(new Error('项目尚未加载'));
    return serializeVersionWrite(async () => {
      const now = Date.now();
      // 保证同一毫秒内连续保存的版本仍有严格递增的时间戳
      const createdAt = latestVersion && latestVersion.createdAt >= now ? latestVersion.createdAt + 1 : now;
      const record: ProjectVersionRecord = {
        id: createId('ver'),
        projectId: p.id,
        createdAt,
        label,
        project: snapshot,
      };
      // 先清理超出上限的旧版本再写入新记录，避免写入瞬间超出存储配额
      const next = [record, ...versions.value].sort(compareVersionDesc);
      const overflow = next.slice(MAX_PROJECT_VERSIONS);
      for (const old of overflow) {
        try {
          await deleteProjectVersion(old.id);
        } catch {
          // 旧版本清理失败不阻断新版本保存
        }
      }
      await putProjectVersion(record);
      const kept = next.slice(0, MAX_PROJECT_VERSIONS);
      if (project.value && project.value.id === p.id) {
        versions.value = kept;
        versionCacheProjectId = p.id;
        latestVersion = kept[0] ?? record;
        lastAutoVersionAt = Date.now();
      }
      return record;
    });
  }

  /** 手动保存一个历史版本；内容与最新版本完全相同时返回 null 不重复保存 */
  async function saveVersionNow(label = '手动保存'): Promise<ProjectVersionRecord | null> {
    const p = project.value;
    if (!p) return null;
    const finalLabel = (label ?? '').trim() || '手动保存';
    try {
      const loaded = await ensureVersionCache(false);
      if (!loaded) return null;
      if (!project.value || project.value.id !== p.id) return null;
      const snapshot = snapshotProject();
      if (!snapshot) return null;
      if (latestVersion && versionContentEqual(latestVersion.project, snapshot)) {
        toast.push('当前内容与最新版本相同，无需重复保存');
        return null;
      }
      return await appendVersionRecord(finalLabel, snapshot);
    } catch (error) {
      toast.error(`保存历史版本失败：${error instanceof Error ? error.message : '未知错误'}`);
      return null;
    }
  }

  /**
   * 自动历史版本：首次打开项目时写入基线版本；之后距最新版本超过 5 分钟且内容有变化时再保存。
   * 失败静默，不阻塞保存主流程。
   */
  async function maybeAutoSaveVersion(): Promise<boolean> {
    const p = project.value;
    if (!p) return false;
    if (autoVersionRunning) return false;
    const token = ++autoVersionToken;
    autoVersionRunning = true;
    try {
      const now = Date.now();
      if (versionCacheProjectId !== p.id) {
        if (lastAutoVersionAt > 0 && now - lastAutoVersionAt < AUTO_VERSION_RETRY_MS) return false;
        let list: ProjectVersionRecord[];
        try {
          list = await listProjectVersions(p.id);
        } catch {
          lastAutoVersionAt = now;
          return false;
        }
        if (token !== autoVersionToken || !project.value || project.value.id !== p.id) return false;
        versions.value = list;
        versionCacheProjectId = p.id;
        latestVersion = list[0] ?? null;
      }
      if (token !== autoVersionToken || !project.value || project.value.id !== p.id) return false;
      if (!latestVersion) {
        if (lastAutoVersionAt > 0 && now - lastAutoVersionAt < AUTO_VERSION_RETRY_MS) return false;
        const snapshot = snapshotProject();
        if (!snapshot) return false;
        await appendVersionRecord('自动保存', snapshot);
        return true;
      }
      if (now - latestVersion.createdAt < AUTO_VERSION_INTERVAL_MS) return false;
      const snapshot = snapshotProject();
      if (!snapshot) return false;
      if (versionContentEqual(latestVersion.project, snapshot)) return false;
      await appendVersionRecord('自动保存', snapshot);
      return true;
    } catch (error) {
      lastAutoVersionAt = Date.now();
      if (!autoVersionWarned && isStorageQuotaError(error)) {
        autoVersionWarned = true;
        toast.warn('自动历史版本保存失败：本地存储空间不足，可在历史版本弹窗中清理旧版本');
      }
      return false;
    } finally {
      if (token === autoVersionToken) autoVersionRunning = false;
    }
  }

  /** 按 ID 删除一条历史版本并同步内存列表 */
  async function deleteVersionById(id: string): Promise<boolean> {
    const p = project.value;
    if (!p || !id) return false;
    try {
      await deleteProjectVersion(id);
      versions.value = versions.value.filter((item) => item.id !== id);
      if (latestVersion?.id === id) latestVersion = versions.value[0] ?? null;
      return true;
    } catch (error) {
      toast.error(`删除历史版本失败：${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  }

  /** 把恢复后的项目写回编辑器：清空选区与撤销栈，递增内容版本触发画布重建 */
  function applyRestoredProject(restored: Project): void {
    project.value = cloneJson(restored);
    pageIndex.value = 0;
    selectedIds.value = [];
    editingTextId.value = null;
    inspectorTab.value = 'props';
    undoStack.value = [];
    redoStack.value = [];
    lastLive = null;
    gesture = null;
    interactionActive.value = false;
    dirtyCounter = 0;
    resetPlaybackState();
    // 失效恢复前可能仍在进行的自动版本任务
    autoVersionToken += 1;
    autoVersionRunning = false;
    // markDirty 会递增 contentVersion 并安排自动保存
    markDirty();
  }

  /** 把指定历史版本恢复到当前项目（保留当前项目 ID 与创建时间），恢复前自动备份当前状态 */
  async function restoreVersion(id: string): Promise<boolean> {
    const current = project.value;
    if (!current || !id) return false;
    try {
      const loaded = await ensureVersionCache(false);
      if (!loaded) return false;
      if (!project.value || project.value.id !== current.id) return false;
      const record = versions.value.find((item) => item.id === id);
      if (!record) {
        toast.warn('未找到对应的历史版本');
        await refreshVersions();
        return false;
      }
      const snapshot = snapshotProject();
      if (!snapshot) return false;
      await appendVersionRecord('恢复前备份', snapshot);
      const restored = cloneJson(record.project);
      restored.id = current.id;
      restored.createdAt = current.createdAt;
      restored.updatedAt = new Date().toISOString();
      applyRestoredProject(restored);
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      await saveNow();
      await refreshVersions();
      if (saveState.value === 'error') {
        toast.warn('版本已恢复到编辑器，但写入本地存储失败，请稍后重试保存');
      } else {
        toast.success(`已恢复到「${record.label}」版本，恢复前的状态已自动备份`);
      }
      return true;
    } catch (error) {
      toast.error(`恢复历史版本失败：${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  }

  /** 解析备份 JSON 并覆盖当前项目内容（保留当前项目 ID 与创建时间），恢复前自动备份当前状态 */
  async function importBackupFromText(text: string): Promise<boolean> {
    const current = project.value;
    if (!current) return false;
    let backup: Project;
    try {
      backup = parseProjectFile(text);
    } catch (error) {
      toast.error(`从备份恢复失败：${error instanceof Error ? error.message : '备份文件格式不正确'}`);
      return false;
    }
    try {
      const loaded = await ensureVersionCache(false);
      if (!loaded) return false;
      if (!project.value || project.value.id !== current.id) return false;
      const snapshot = snapshotProject();
      if (!snapshot) return false;
      await appendVersionRecord('恢复前备份', snapshot);
      const restored = cloneJson(backup);
      restored.id = current.id;
      restored.createdAt = current.createdAt;
      restored.updatedAt = new Date().toISOString();
      applyRestoredProject(restored);
      if (saveTimer !== null) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      await saveNow();
      await refreshVersions();
      if (saveState.value === 'error') {
        toast.warn(`已从备份恢复「${restored.name}」，但写入本地存储失败，请稍后重试保存`);
      } else {
        toast.success(`已从备份恢复项目「${restored.name}」，恢复前的状态已自动备份`);
      }
      return true;
    } catch (error) {
      toast.error(`从备份恢复失败：${error instanceof Error ? error.message : '未知错误'}`);
      return false;
    }
  }

  // ---------------- 模板快速改造 ----------------

  /** 在第一页上半部分的可见文字中挑选封面标题候选：优先名称含「标题」，其次首个大号文字 */
  function findCoverTitleCandidate(): { pageId: string; nodeId: string } | null {
    const p = project.value;
    const page = p?.pages[0];
    if (!p || !page) return null;
    // 递归收集可见文本节点及其世界坐标（分组子节点需累加祖先偏移）
    const candidates: { node: TextNode; worldY: number }[] = [];
    const walk = (nodes: SceneNode[], offsetX: number, offsetY: number, parentVisible: boolean): void => {
      for (const node of nodes) {
        const visible = parentVisible && node.visible;
        if (!visible) continue;
        if (node.type === 'text') {
          candidates.push({ node, worldY: offsetY + node.y + node.height / 2 });
        } else if (node.type === 'group') {
          walk(node.children, offsetX + node.x, offsetY + node.y, visible);
        }
      }
    };
    walk(page.nodes, 0, 0, true);
    if (candidates.length === 0) return null;
    // 优先匹配主标题命名，排除副标题、小标题等干扰项
    const named = candidates.filter(({ node }) => /(主标题|诗题)/.test(node.name) || (node.name.includes('标题') && !/(副标题|小标题)/.test(node.name)));
    const pool = named.length > 0 ? named : candidates;
    pool.sort((a, b) => b.node.style.fontSize - a.node.style.fontSize || a.worldY - b.worldY);
    return { pageId: page.id, nodeId: pool[0].node.id };
  }

  /** 批量修改模板文字（递归分组），仅处理实际变化的文本节点并记录一步撤销 */
  function applyTemplateTexts(changes: TemplateTextChange[]): number {
    const p = project.value;
    if (!p || !Array.isArray(changes) || changes.length === 0) return 0;
    const pending = new Map<string, { node: TextNode; text: string }>();
    for (const change of changes) {
      if (!change || !change.pageId || !change.nodeId || typeof change.text !== 'string') continue;
      const page = p.pages.find((item) => item.id === change.pageId);
      if (!page) continue;
      const node = findNode(page.nodes, change.nodeId);
      if (!node || node.type !== 'text') continue;
      pending.set(`${change.pageId}\u0000${change.nodeId}`, { node, text: change.text });
    }
    const effective = [...pending.values()].filter(({ node, text }) => node.text !== text);
    if (effective.length === 0) return 0;
    mutate('快速改造模板文字', () => {
      for (const { node, text } of effective) {
        if (node.type === 'text') node.text = text;
      }
    });
    return effective.length;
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
    if ((p.description ?? '') === description) return;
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

  /** 更新项目游戏化设置：缺省时先补齐默认设置，再交给回调原地修改；label 为撤销标签，可合并连续输入 */
  function updateGameSettings(label: string, fn: (game: GameSettings, project: Project) => void, options: { coalesce?: boolean } = {}): void {
    const p = project.value;
    if (!p) return;
    mutate(label, () => {
      const current = project.value;
      if (!current) return;
      if (!current.settings) current.settings = { defaultTransition: { ...DEFAULT_TRANSITION } };
      if (!current.settings.game) current.settings.game = createDefaultGameSettings();
      fn(current.settings.game, current);
    }, { coalesce: options.coalesce ?? false });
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
      const current = project.value;
      if (!current) return;
      const variable = current.variables.find((item) => item.id === id);
      if (!variable) return;
      if (field === 'name') {
        const cleaned = value.trim().replace(/[^\w\u4e00-\u9fa5]/g, '_');
        if (!cleaned) return;
        if (current.variables.some((item) => item.id !== id && item.name === cleaned)) return;
        const oldName = variable.name;
        if (oldName === cleaned) return;
        variable.name = cleaned;
        if (oldName) renameVariableReferences(current, oldName, cleaned);
      } else {
        variable.initial = value;
      }
    }, { coalesce });
  }

  function removeVariable(id: string): void {
    const p = project.value;
    if (!p) return;
    const variable = p.variables.find((item) => item.id === id);
    if (!variable) return;
    let cleaned = 0;
    mutate('删除变量', () => {
      const current = project.value;
      if (!current) return;
      cleaned = removeVariableReferences(current, variable.name);
      current.variables = current.variables.filter((item) => item.id !== id);
    });
    if (cleaned > 0) toast.push(`已删除变量「${variable.name}」，并清理 ${cleaned} 处引用`);
  }

  function addAsset(asset: Asset): void {
    const p = project.value;
    if (!p) return;
    mutate('添加素材', () => {
      p.assets.push(asset);
    }, { captureAssets: true });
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
        cleanAssetReferencesInInteractions(page.interactions, assetId);
        for (const node of flattenNodes(page.nodes)) {
          if (node.type === 'image' && node.assetId === assetId) node.assetId = '';
          cleanAssetReferencesInInteractions(node.interactions, assetId);
        }
      }
    }, { captureAssets: true });
  }

  function assetIsUsed(assetId: string): boolean {
    const p = project.value;
    if (!p) return false;
    return p.pages.some((page) => pageReferencesAsset(page, assetId));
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
    inspectorCollapsed,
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
    showHelp,
    showSearch,
    showDataImport,
    dataImportTargetId,
    savedPageTemplates,
    savedComponents,
    builtinComponents,
    versions,
    showHistory,
    showCustomize,
    showLayoutPicker,
    isModalOpen,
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
    reorderNodes,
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
    // 我的组件
    refreshSavedComponents,
    saveSelectionAsComponent,
    insertSavedComponent,
    insertBuiltinComponent,
    deleteSavedComponentById,
    // 历史版本、备份恢复与模板快速改造
    refreshVersions,
    saveVersionNow,
    maybeAutoSaveVersion,
    restoreVersion,
    deleteVersionById,
    importBackupFromText,
    findCoverTitleCandidate,
    applyTemplateTexts,
    // 项目设置与素材
    renameProject,
    updateDescription,
    setCanvasSize,
    updateGameSettings,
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
