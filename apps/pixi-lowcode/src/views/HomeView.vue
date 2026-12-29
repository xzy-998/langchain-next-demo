<script setup lang="ts">
/**
 * 首页：品牌主视觉、模板库与本地项目列表。
 * 支持新建空白项目、从模板创建、导入 JSON 项目以及项目复制/导出/删除。
 */

import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import HelpDialog from '@/components/HelpDialog.vue';
import PageThumbSvg from '@/components/PageThumbSvg.vue';
import StorageDialog from '@/components/StorageDialog.vue';
import UiIcon from '@/components/UiIcon.vue';
import { vModalFocus } from '@/lib/modalFocus';
import { flattenNodes } from '@/shared/animation';
import { createProject, DEFAULT_EXPORT_OPTIONS, NODE_TYPE_LABELS } from '@/shared/defaults';
import { formatBytes, formatRelativeTime } from '@/shared/format';
import { getTemplateSfxProfile } from '@/shared/templateSfx';
import type { NodeType, Project as ProjectType } from '@/shared/types';
import { downloadHtmlFile, exportProjectHtml } from '@/lib/exportProject';
import { getStorageInfo } from '@/lib/storage';
import { pageThumb, projectThumb, type PageThumb } from '@/lib/thumb';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';
import { createProjectFromTemplateId } from '@/templates/loaders';
import { PROJECT_TEMPLATE_METAS } from '@/templates/meta';
import type { TemplateCategory, TemplateLevel, TemplateMeta } from '@/templates/types';

/** 试看弹窗按需加载：首页初始包不提前下载 PixiJS 播放运行时 */
const PreviewModal = defineAsyncComponent(() => import('@/components/PreviewModal.vue'));

const router = useRouter();
const route = useRoute();
const projectsStore = useProjectsStore();
const toast = useToastStore();

const categoryFilter = ref<'全部' | TemplateCategory>('全部');
const levelFilter = ref<'全部' | TemplateLevel>('全部');
const searchQuery = ref('');
const showHelp = ref(false);
/** 数据存储弹窗显隐 */
const showStorage = ref(false);
const creatingId = ref<string | null>(null);
const exportingId = ref<string | null>(null);
const importing = ref(false);
const importInput = ref<HTMLInputElement | null>(null);
const pendingDelete = ref<ProjectType | null>(null);
const deleting = ref(false);
const dragOver = ref(false);
/** 文件拖入计数：dragenter/dragleave 在子元素间成对冒泡触发，用计数维护覆盖层避免光标移动时闪烁 */
let dragDepth = 0;

const categories: ('全部' | TemplateCategory)[] = ['全部', '教学课件', '功能演示', '内容汇报'];
const levels: ('全部' | TemplateLevel)[] = ['全部', '小学', '初中', '高中', '通用', '职场'];

/** 按分类、学段与关键词筛选模板；关键词同时匹配标题、简介、学段、学科、系列与标签 */
const visibleTemplates = computed<TemplateMeta[]>(() => {
  const keyword = searchQuery.value.trim().toLowerCase();
  return PROJECT_TEMPLATE_METAS.filter((item) => {
    if (categoryFilter.value !== '全部' && item.category !== categoryFilter.value) return false;
    if (levelFilter.value !== '全部' && item.level !== levelFilter.value) return false;
    if (!keyword) return true;
    const haystack = [item.title, item.description, item.stage ?? '', item.subject ?? '', item.series ?? '', item.category, ...item.tags]
      .join(' ')
      .toLowerCase();
    return haystack.includes(keyword);
  });
});

/** 当前是否存在任一筛选条件，用于显示清空按钮与结果提示 */
const hasActiveFilter = computed(
  () => categoryFilter.value !== '全部' || levelFilter.value !== '全部' || searchQuery.value.trim() !== '',
);

/** 清空分类、学段与搜索条件，恢复显示全部模板 */
function clearFilters(): void {
  categoryFilter.value = '全部';
  levelFilter.value = '全部';
  searchQuery.value = '';
}

// ---------------- 模板详情预览 ----------------
const detailMeta = ref<TemplateMeta | null>(null);
const detailProject = ref<ProjectType | null>(null);
const detailLoading = ref(false);
const detailError = ref('');
const detailPageIndex = ref(0);
/** 递增的请求编号：快速切换模板详情时丢弃过期加载结果 */
const detailRequestId = ref(0);

interface DetailPageItem {
  id: string;
  name: string;
  thumb: PageThumb;
  nodeCount: number;
}

/** 详情弹窗的页面缩略图列表 */
const detailPages = computed<DetailPageItem[]>(() => {
  const project = detailProject.value;
  if (!project) return [];
  return project.pages.map((page) => ({
    id: page.id,
    name: page.name,
    thumb: pageThumb(page, project),
    nodeCount: flattenNodes(page.nodes).length,
  }));
});

/** 当前选中的预览页 */
const detailActivePage = computed<DetailPageItem | null>(() => detailPages.value[detailPageIndex.value] ?? null);

interface DetailStats {
  pages: number;
  nodes: number;
  interactions: number;
  animations: number;
  types: number;
  typeList: string[];
  assets: number;
  notesChars: number;
}

/** 详情弹窗的模板统计：页数、元素、互动点、动画片段、节点类型与素材 */
/** 详情弹窗当前模板的专属音色说明 */
const detailSoundProfile = computed(() => getTemplateSfxProfile(detailMeta.value?.id));

const detailStats = computed<DetailStats | null>(() => {
  const project = detailProject.value;
  if (!project) return null;
  let nodes = 0;
  let interactions = 0;
  let animations = 0;
  let notesChars = 0;
  const types = new Set<NodeType>();
  for (const page of project.pages) {
    notesChars += page.notes.length;
    interactions += page.interactions.length;
    for (const node of flattenNodes(page.nodes)) {
      nodes += 1;
      types.add(node.type);
      interactions += node.interactions.length;
      animations += node.animations.length;
    }
  }
  return {
    pages: project.pages.length,
    nodes,
    interactions,
    animations,
    types: types.size,
    typeList: [...types].map((type) => NODE_TYPE_LABELS[type] ?? type),
    assets: project.assets.length,
    notesChars,
  };
});

/** 打开模板详情弹窗并按需加载模板项目，生成逐页缩略图与统计 */
async function openTemplateDetail(template: TemplateMeta): Promise<void> {
  detailMeta.value = template;
  detailProject.value = null;
  detailError.value = '';
  detailPageIndex.value = 0;
  detailLoading.value = true;
  const requestId = detailRequestId.value + 1;
  detailRequestId.value = requestId;
  try {
    const project = await createProjectFromTemplateId(template.id);
    if (requestId !== detailRequestId.value) return;
    if (!project) throw new Error('未找到模板实现');
    detailProject.value = project;
  } catch (error) {
    if (requestId !== detailRequestId.value) return;
    detailError.value = error instanceof Error ? error.message : '模板加载失败';
  } finally {
    if (requestId === detailRequestId.value) detailLoading.value = false;
  }
}

/** 关闭模板详情弹窗并作废进行中的加载请求 */
function closeTemplateDetail(): void {
  detailRequestId.value += 1;
  detailMeta.value = null;
  detailProject.value = null;
  detailLoading.value = false;
  detailError.value = '';
}

/** 切换到上一页/下一页预览缩略图 */
function stepDetailPage(delta: number): void {
  const total = detailPages.value.length;
  if (total === 0) return;
  detailPageIndex.value = Math.max(0, Math.min(total - 1, detailPageIndex.value + delta));
}

/** 详情弹窗或删除确认弹窗打开时按 Esc 关闭；删除进行中不响应 Esc */
function onGlobalKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return;
  if (detailMeta.value) {
    event.stopPropagation();
    closeTemplateDetail();
    return;
  }
  if (pendingDelete.value && !deleting.value) {
    event.stopPropagation();
    pendingDelete.value = null;
  }
}

/** 模板详情缩略图标签栏方向键切换：左右循环、Home/End 跳到首尾，并同步移动焦点 */
function onThumbKeydown(event: KeyboardEvent): void {
  const total = detailPages.value.length;
  if (total === 0) return;
  let next = detailPageIndex.value;
  if (event.key === 'ArrowRight') next = (next + 1) % total;
  else if (event.key === 'ArrowLeft') next = (next - 1 + total) % total;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = total - 1;
  else return;
  event.preventDefault();
  detailPageIndex.value = next;
  const buttons = (event.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('.tpl-thumb-btn');
  buttons[next]?.focus();
}

interface ProjectCardData {
  project: ProjectType;
  pageCount: number;
  nodeCount: number;
  thumb: ReturnType<typeof projectThumb>;
}

/** 为项目列表补充页数、节点数与封面缩略图 */
const projectCards = computed<ProjectCardData[]>(() =>
  projectsStore.sortedProjects.map((project) => ({
    project,
    pageCount: project.pages.length,
    nodeCount: project.pages.reduce((sum, page) => sum + flattenNodes(page.nodes).length, 0),
    thumb: projectThumb(project),
  })),
);

/** 当前存储位置文案：桌面端与开发模式为本地数据目录，纯浏览器访问为浏览器本地存储 */
const storageLocationLabel = computed(() => {
  const kind = getStorageInfo().kind;
  if (kind === 'desktop') return '本机数据目录';
  if (kind === 'dev-file') return '项目内的 .pixi-data 目录';
  return '浏览器本地存储';
});

/** 模板分类对应的徽标样式类 */
function categoryClass(category: TemplateCategory): string {
  if (category === '教学课件') return 'cat-lesson';
  if (category === '功能演示') return 'cat-demo';
  return 'cat-report';
}

/** 模板封面渐变色样式 */
function templateCoverStyle(template: TemplateMeta): Record<string, string> {
  return {
    background: `linear-gradient(135deg, ${template.accent} 0%, ${template.accent} 46%, ${template.accent2} 150%)`,
  };
}

/** 进入编辑器 */
function openProject(id: string): void {
  router.push({ name: 'editor', params: { id } });
}

/** 新建空白项目并打开编辑器 */
async function createBlank(): Promise<void> {
  try {
    const project = createProject('未命名演示');
    await projectsStore.saveNewProject(project);
    openProject(project.id);
  } catch (error) {
    toast.error(`新建项目失败：${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/** 由模板创建项目并打开编辑器 */
async function useTemplate(template: TemplateMeta): Promise<void> {
  if (creatingId.value) return;
  creatingId.value = template.id;
  try {
    // 按需加载模板构建函数，避免首页一次性加载全部模板代码
    const project = await createProjectFromTemplateId(template.id);
    if (!project) throw new Error('未找到模板实现');
    await projectsStore.saveNewProject(project);
    toast.success(`已基于「${template.title}」创建项目`);
    closeTemplateDetail();
    openProject(project.id);
  } catch (error) {
    toast.error(`创建模板项目失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    creatingId.value = null;
  }
}

// ---------------- 模板运行时试看 ----------------
/** 当前正在试看的模板元信息（为空表示未打开试看弹窗） */
const previewMeta = ref<TemplateMeta | null>(null);
/** 试看使用的模板项目：直接从构建函数取得，不写入「我的项目」 */
const previewProject = ref<ProjectType | null>(null);
/** 正在加载试看项目的模板 ID，用于按钮禁用与加载文案 */
const previewingId = ref<string | null>(null);

/** 加载模板并打开与导出 HTML 一致的运行时试看；详情弹窗已加载同一模板时直接复用 */
async function previewTemplate(template: TemplateMeta): Promise<void> {
  if (previewingId.value) return;
  const cached = detailMeta.value?.id === template.id ? detailProject.value : null;
  if (cached) {
    previewProject.value = cached;
    previewMeta.value = template;
    closeTemplateDetail();
    return;
  }
  previewingId.value = template.id;
  try {
    const project = await createProjectFromTemplateId(template.id);
    if (!project) throw new Error('未找到模板实现');
    previewProject.value = project;
    previewMeta.value = template;
    closeTemplateDetail();
  } catch (error) {
    toast.error(`模板试看加载失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    previewingId.value = null;
  }
}

/** 关闭模板运行时试看并释放项目数据 */
function closeTemplatePreview(): void {
  previewMeta.value = null;
  previewProject.value = null;
}

/** 在试看顶栏点击「使用此模板」：关闭试看并创建项目进入编辑器 */
function usePreviewTemplate(): void {
  const meta = previewMeta.value;
  closeTemplatePreview();
  if (meta) void useTemplate(meta);
}

/** 打开系统文件选择框导入项目 */
function pickImportFile(): void {
  importInput.value?.click();
}

/** 处理导入的项目 JSON 文件 */
async function handleImportFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  importing.value = true;
  try {
    const project = await projectsStore.importFromFile(file);
    openProject(project.id);
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : '文件格式不正确'}`);
  } finally {
    importing.value = false;
  }
}

/** 拖入文件进入页面：仅响应携带文件的拖拽，累加进入计数并显示覆盖层 */
function onDragEnter(event: DragEvent): void {
  if (!event.dataTransfer || !Array.from(event.dataTransfer.types).includes('Files')) return;
  dragDepth += 1;
  dragOver.value = true;
}

/** 文件拖离页面：递减进入计数，计数归零才收起覆盖层 */
function onDragLeave(): void {
  if (!dragOver.value) return;
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) dragOver.value = false;
}

/** 拖放 JSON 文件到页面时导入 */
async function handleDropFile(event: DragEvent): Promise<void> {
  dragDepth = 0;
  dragOver.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (!file) return;
  importing.value = true;
  try {
    const project = await projectsStore.importFromFile(file);
    openProject(project.id);
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : '文件格式不正确'}`);
  } finally {
    importing.value = false;
  }
}

/** 复制本地项目 */
async function duplicateProject(project: ProjectType): Promise<void> {
  try {
    const copy = await projectsStore.duplicateProject(project.id);
    if (copy) toast.success(`已创建「${copy.name}」`);
  } catch (error) {
    toast.error(`复制失败：${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/** 导出项目 JSON 备份文件 */
function exportProjectJson(project: ProjectType): void {
  projectsStore.downloadProjectJson(project);
  toast.success('项目文件已开始下载');
}

/** 快速导出独立 HTML（使用默认播放选项） */
async function quickExportHtml(project: ProjectType): Promise<void> {
  if (exportingId.value) return;
  exportingId.value = project.id;
  try {
    const result = await exportProjectHtml(project, {
      ...DEFAULT_EXPORT_OPTIONS,
      title: project.name || '未命名演示',
      includeNotes: false,
    });
    downloadHtmlFile(result.html, project.name || '未命名演示');
    toast.success(`已导出 HTML（${formatBytes(result.bytes)}），双击即可离线播放`);
  } catch (error) {
    toast.error(`导出失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    exportingId.value = null;
  }
}

/** 确认删除项目 */
async function confirmDelete(): Promise<void> {
  const target = pendingDelete.value;
  if (!target) return;
  deleting.value = true;
  try {
    await projectsStore.removeProject(target.id);
    toast.success(`已删除「${target.name}」`);
    pendingDelete.value = null;
  } catch (error) {
    toast.error(`删除失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    deleting.value = false;
  }
}

/** 滚动到指定区块 */
function scrollToSection(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

defineExpose({ createBlank });

/** 任意首页弹窗打开时锁定背景页面滚动，避免滚轮穿透滚动遮罩后的首页 */
const anyModalOpen = computed(() => Boolean(detailMeta.value || showHelp.value || showStorage.value || pendingDelete.value));
watch(anyModalOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : '';
});

onMounted(() => {
  window.addEventListener('keydown', onGlobalKeydown);
  // 从编辑器返回并携带 #projects 锚点时，等项目列表加载完成后再滚动定位，避免列表高度变化导致定位偏移
  void projectsStore.refresh().then(async () => {
    await nextTick();
    if (route.hash !== '#projects') return;
    window.requestAnimationFrame(() => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
  document.body.style.overflow = '';
  detailRequestId.value += 1;
});
</script>

<template>
  <div
    class="home"
    :class="{ 'is-dragover': dragOver }"
    @dragenter.prevent="onDragEnter"
    @dragover.prevent
    @dragleave.prevent="onDragLeave"
    @drop.prevent="handleDropFile"
  >
    <header class="home-nav">
      <div class="home-nav-inner">
        <button type="button" class="brand" aria-label="帧演工坊首页" @click="scrollToSection('top')">
          <span class="brand-mark" aria-hidden="true">
            <span class="brand-mark-inner"></span>
          </span>
          <span class="brand-name">帧演工坊</span>
          <span class="brand-sub">PIXI 交互演示工坊</span>
        </button>
        <nav class="home-nav-links">
          <a href="#templates" @click.prevent="scrollToSection('templates')">模板库</a>
          <a href="#projects" @click.prevent="scrollToSection('projects')">我的项目</a>
          <!-- 数据存储入口：查看保存位置、占用空间与更换目录 -->
          <button type="button" class="nav-link-btn" @click="showStorage = true">数据存储</button>
          <!-- 使用帮助入口：打开应用内帮助中心 -->
          <button type="button" class="nav-link-btn" @click="showHelp = true">使用帮助</button>
        </nav>
        <div class="home-nav-actions">
          <button type="button" class="btn" :disabled="importing" @click="pickImportFile">
            <UiIcon name="folder" :size="16" />
            <span>{{ importing ? '导入中…' : '导入项目' }}</span>
          </button>
          <button type="button" class="btn btn-primary" @click="createBlank">
            <UiIcon name="plus" :size="16" />
            <span>新建项目</span>
          </button>
        </div>
      </div>
    </header>

    <section id="top" class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <div class="hero-eyebrow">
            <span class="hero-eyebrow-dot"></span>
            <span>低代码互动演示工具 · 导出为单个离线 HTML</span>
          </div>
          <h1 class="hero-title">
            把每一页内容，
            <br />
            做成<span class="hero-title-mark">会呼吸</span>的演示。
          </h1>
          <p class="hero-lead">
            面向教学课件、功能演示与内容汇报的 PixiJS 低代码工坊。拖拽排版、时间线编排动画、配置动态文本与互动题型，
            完成后导出为一个可离线分发的 HTML 文件——无需服务器、无需安装任何依赖。
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-primary btn-lg" @click="createBlank">
              <UiIcon name="plus" :size="18" />
              <span>新建空白项目</span>
            </button>
            <button type="button" class="btn btn-on-dark btn-lg" @click="scrollToSection('templates')">
              <UiIcon name="blocks" :size="18" />
              <span>浏览模板库</span>
            </button>
          </div>
          <div class="hero-facts">
            <span class="hero-fact"><i></i>WebGL 渲染与动画引擎</span>
            <span class="hero-fact"><i></i>33 套内置模板</span>
            <span class="hero-fact"><i></i>21 类节点组件</span>
            <span class="hero-fact"><i></i>48 种动画预设</span>
            <span class="hero-fact"><i></i>单文件离线导出</span>
          </div>
        </div>

        <div class="hero-visual" aria-hidden="true">
          <div class="stage-frame frame-back">
            <div class="mini-panel">
              <div class="mini-panel-title">季度营收趋势</div>
              <div class="mini-bars">
                <span style="height: 34%"></span>
                <span style="height: 52%"></span>
                <span style="height: 66%"></span>
                <span style="height: 88%"></span>
              </div>
              <div class="mini-axis"><span>Q1</span><span>Q2</span><span>Q3</span><span>Q4</span></div>
            </div>
          </div>
          <div class="stage-frame frame-mid">
            <div class="mini-card">
              <span class="mini-kicker">随堂测验</span>
              <div class="mini-q">光合作用释放的氧气来自哪一物质？</div>
              <div class="mini-opt"><b>A</b> 二氧化碳</div>
              <div class="mini-opt is-right"><b>B</b> 水</div>
              <div class="mini-opt"><b>C</b> 葡萄糖</div>
            </div>
          </div>
          <div class="stage-frame frame-front">
            <div class="mini-frame-head">
              <span class="mini-dot"></span>
              <span class="mini-dot"></span>
              <span class="mini-dot"></span>
              <span class="mini-frame-label">章节 03 · 光反应与暗反应</span>
              <span class="mini-timecode">00:42.6</span>
            </div>
            <div class="mini-frame-title">把阳光，变成养分</div>
            <div class="mini-frame-sub">拖拽排版 · 时间线动画 · 交互触发</div>
            <div class="mini-progress"><span></span></div>
            <div class="mini-play">
              <span class="mini-play-tri"></span>
            </div>
            <div class="mini-strip">
              <span class="mini-strip-clip clip-a"></span>
              <span class="mini-strip-clip clip-b"></span>
              <span class="mini-strip-clip clip-c"></span>
              <span class="mini-strip-head"></span>
            </div>
          </div>
        </div>
      </div>
      <div class="hero-rule"></div>
    </section>

    <main class="home-main">
      <section id="templates" class="section">
        <div class="section-head templates-head">
          <div>
            <h2 class="section-title">从模板开始</h2>
            <p class="section-sub" aria-live="polite">
              {{ PROJECT_TEMPLATE_METAS.length }} 套完整示例，当前显示 {{ visibleTemplates.length }} 套；覆盖小学到高中课堂、产品演示、流程培训与数据汇报，每套均含逐页讲稿、互动组件与内嵌素材。
            </p>
          </div>
          <!-- 模板搜索与分类、学段筛选 -->
          <div class="template-tools">
            <label class="template-search">
              <UiIcon name="search" :size="15" />
              <input v-model="searchQuery" type="search" placeholder="搜索模板、学科或互动组件…" aria-label="搜索模板" />
            </label>
            <div class="filter-row">
              <span class="filter-label">分类</span>
              <div class="filter-chips" role="group" aria-label="按分类筛选模板">
                <button
                  v-for="category in categories"
                  :key="category"
                  type="button"
                  class="filter-chip"
                  :class="{ 'is-active': categoryFilter === category }"
                  :aria-pressed="categoryFilter === category"
                  @click="categoryFilter = category"
                >
                  {{ category }}
                </button>
              </div>
            </div>
            <div class="filter-row">
              <span class="filter-label">学段</span>
              <div class="filter-chips level-chips" role="group" aria-label="按学段筛选模板">
                <button
                  v-for="level in levels"
                  :key="level"
                  type="button"
                  class="filter-chip"
                  :class="{ 'is-active': levelFilter === level }"
                  :aria-pressed="levelFilter === level"
                  @click="levelFilter = level"
                >
                  {{ level }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="hasActiveFilter" class="filter-result-row">
          <span>筛选结果：{{ visibleTemplates.length }} 套模板<template v-if="searchQuery.trim()">，关键词「{{ searchQuery.trim() }}」</template></span>
          <button type="button" class="btn btn-sm" @click="clearFilters">
            <UiIcon name="close" :size="13" />
            <span>清空筛选</span>
          </button>
        </div>

        <div v-if="visibleTemplates.length === 0" class="template-empty">
          <UiIcon name="search" :size="28" />
          <strong>没有找到匹配的模板</strong>
          <p>换一个关键词，或清空筛选条件查看全部 {{ PROJECT_TEMPLATE_METAS.length }} 套模板。</p>
          <button type="button" class="btn btn-primary btn-sm" @click="clearFilters">清空筛选</button>
        </div>

        <div v-else class="template-grid">
          <article v-for="tpl in visibleTemplates" :key="tpl.id" class="tpl-card">
            <button
              type="button"
              class="tpl-cover"
              :style="templateCoverStyle(tpl)"
              :disabled="previewingId === tpl.id"
              :aria-label="`试看「${tpl.title}」实际运行效果`"
              :title="`点击试看「${tpl.title}」运行效果`"
              @click="previewTemplate(tpl)"
            >
              <span class="tpl-cover-kicker">{{ tpl.coverKicker }}</span>
              <span class="tpl-cover-title">{{ tpl.coverTitle }}</span>
              <span class="tpl-cover-deco deco-1"></span>
              <span class="tpl-cover-deco deco-2"></span>
              <span class="tpl-cover-deco deco-3"></span>
              <span class="tpl-cover-meta">
                <span class="tpl-cover-badge">{{ tpl.category }}</span>
                <span class="tpl-cover-pages">{{ tpl.pages }} 页</span>
              </span>
              <span class="tpl-cover-cta" aria-hidden="true">
                <span v-if="previewingId === tpl.id" class="spinner tpl-cover-spinner"></span>
                <UiIcon v-else name="play" :size="13" />
                <span>{{ previewingId === tpl.id ? '加载中' : '试看' }}</span>
              </span>
            </button>
            <div class="tpl-body">
              <div class="tpl-title-row">
                <h3 class="tpl-title">{{ tpl.title }}</h3>
                <span class="badge" :class="categoryClass(tpl.category)">{{ tpl.category }}</span>
              </div>
              <p v-if="tpl.stage || tpl.level" class="tpl-stage">
                <span v-if="tpl.subject" class="tpl-subject">{{ tpl.subject }}</span>
                <template v-if="tpl.stage">{{ tpl.stage }}</template>
                <template v-if="tpl.durationMin"> · 约 {{ tpl.durationMin }} 分钟</template>
              </p>
              <p v-if="tpl.series" class="tpl-series">同系列 · {{ tpl.series }}</p>
              <p class="tpl-desc">{{ tpl.description }}</p>
              <div class="tpl-tags">
                <span v-for="tag in tpl.tags" :key="tag" class="tpl-tag">{{ tag }}</span>
              </div>
              <div class="tpl-foot">
                <span class="tpl-pages-note">{{ tpl.pages }} 页 · 含互动与讲稿</span>
                <div class="tpl-foot-actions">
                  <button
                    type="button"
                    class="btn btn-sm tpl-detail-btn"
                    :aria-label="`查看「${tpl.title}」模板详情`"
                    @click="openTemplateDetail(tpl)"
                  >
                    <UiIcon name="eye" :size="14" />
                    <span>预览详情</span>
                  </button>
                  <button
                    type="button"
                    class="btn btn-dark btn-sm"
                    :disabled="creatingId === tpl.id"
                    :aria-label="`使用「${tpl.title}」模板新建项目`"
                    @click="useTemplate(tpl)"
                  >
                    <UiIcon name="sparkles" :size="14" />
                    <span>{{ creatingId === tpl.id ? '创建中…' : '使用此模板' }}</span>
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section id="projects" class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">我的项目</h2>
            <p class="section-sub">
              项目自动保存在{{ storageLocationLabel }}，共 {{ projectCards.length }} 个；可随时导出 JSON 备份或独立 HTML。
            </p>
          </div>
          <div class="section-head-actions">
            <button type="button" class="btn" :disabled="importing" @click="pickImportFile">
              <UiIcon name="folder" :size="16" />
              <span>导入项目</span>
            </button>
            <button type="button" class="btn btn-primary" @click="createBlank">
              <UiIcon name="plus" :size="16" />
              <span>新建项目</span>
            </button>
          </div>
        </div>

        <div v-if="projectsStore.loading" class="project-loading">
          <span class="spinner"></span>
          <span>正在读取本地项目…</span>
        </div>

        <div v-else-if="projectsStore.loadError" class="project-error">
          <UiIcon name="warning" :size="20" />
          <div>
            <strong>读取本地项目失败</strong>
            <p>{{ projectsStore.loadError }}</p>
          </div>
          <button type="button" class="btn btn-sm" @click="projectsStore.refresh()">重试</button>
        </div>

        <div v-else-if="projectCards.length === 0" class="project-empty">
          <div class="project-empty-art" aria-hidden="true">
            <span class="pe-frame pe-frame-1"></span>
            <span class="pe-frame pe-frame-2"></span>
            <span class="pe-frame pe-frame-3"></span>
          </div>
          <h3>还没有项目</h3>
          <p>从空白画布开始，或在上方选择一个模板快速起步。</p>
          <div class="project-empty-actions">
            <button type="button" class="btn btn-primary" @click="createBlank">新建空白项目</button>
            <button type="button" class="btn" @click="scrollToSection('templates')">去看看模板</button>
          </div>
        </div>

        <div v-else class="project-grid">
          <article v-for="card in projectCards" :key="card.project.id" class="proj-card">
            <button type="button" class="proj-thumb" :title="`打开 ${card.project.name}`" @click="openProject(card.project.id)">
              <PageThumbSvg :thumb="card.thumb.thumb" />
              <span class="proj-thumb-pages">{{ card.pageCount }} 页</span>
              <span class="proj-thumb-open">打开编辑</span>
            </button>
            <div class="proj-body">
              <div class="proj-title-row">
                <h3 class="proj-title ellipsis" :title="card.project.name">{{ card.project.name }}</h3>
                <span class="proj-time">{{ formatRelativeTime(card.project.updatedAt) }}</span>
              </div>
              <p class="proj-desc">{{ card.project.description || '暂无项目简介' }}</p>
              <div class="proj-meta">
                <span><UiIcon name="pages" :size="13" /> {{ card.pageCount }} 页</span>
                <span><UiIcon name="components" :size="13" /> {{ card.nodeCount }} 个元素</span>
              </div>
              <div class="proj-actions">
                <button type="button" class="btn btn-dark btn-sm" @click="openProject(card.project.id)">打开</button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :disabled="exportingId === card.project.id"
                  @click="quickExportHtml(card.project)"
                >
                  <UiIcon name="download" :size="14" />
                  <span>{{ exportingId === card.project.id ? '导出中…' : '导出 HTML' }}</span>
                </button>
                <span class="spacer"></span>
                <button type="button" class="btn btn-ghost btn-icon btn-sm" title="复制项目" aria-label="复制项目" @click="duplicateProject(card.project)">
                  <UiIcon name="duplicate" :size="15" />
                </button>
                <button type="button" class="btn btn-ghost btn-icon btn-sm" title="导出项目文件" aria-label="导出项目文件" @click="exportProjectJson(card.project)">
                  <UiIcon name="file" :size="15" />
                </button>
                <button type="button" class="btn btn-ghost btn-icon btn-sm proj-delete" title="删除项目" aria-label="删除项目" @click="pendingDelete = card.project">
                  <UiIcon name="trash" :size="15" />
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>
    </main>

    <footer class="home-foot">
      <div class="home-foot-inner">
        <span class="foot-brand">帧演工坊 · Pixi 交互演示工坊</span>
        <div class="foot-side">
          <span class="foot-note">内容与素材保存在{{ storageLocationLabel }}，不会上传云端；导出的 HTML 完全离线，可自由分发与嵌入。</span>
          <!-- 页脚入口：窄屏隐藏顶部导航链接时仍可打开数据存储与使用帮助 -->
          <div class="foot-links">
            <button type="button" class="foot-link-btn" @click="showStorage = true">数据存储</button>
            <button type="button" class="foot-link-btn" @click="showHelp = true">使用帮助</button>
          </div>
        </div>
      </div>
    </footer>

    <div v-if="dragOver" class="drop-overlay">
      <div class="drop-card">
        <UiIcon name="folder" :size="30" />
        <strong>释放以导入项目文件</strong>
        <span>支持由帧演工坊导出的 .plc.json 项目文件</span>
      </div>
    </div>

    <!-- 隐藏文件选择框：由“导入项目”按钮触发点击，不进入键盘 Tab 序列 -->
    <input
      ref="importInput"
      type="file"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      accept=".json,application/json"
      @change="handleImportFile"
    />

    <!-- 模板详情弹窗：逐页缩略图预览、组件与互动统计 -->
    <div v-if="detailMeta" v-modal-focus class="modal-mask" @click.self="closeTemplateDetail">
      <div class="modal-card tpl-detail-modal" role="dialog" aria-modal="true" :aria-label="`${detailMeta.title} 模板详情`">
        <div class="modal-head tpl-detail-head">
          <div class="tpl-detail-head-main">
            <div class="tpl-detail-kicker">
              {{ detailMeta.category }}
              <template v-if="detailMeta.stage"> · {{ detailMeta.stage }}</template>
              <template v-if="detailMeta.series"> · {{ detailMeta.series }}系列</template>
              <template v-if="detailMeta.durationMin"> · 约 {{ detailMeta.durationMin }} 分钟</template>
            </div>
            <div class="modal-title">{{ detailMeta.title }}</div>
            <div class="tpl-detail-tags">
              <span v-for="tag in detailMeta.tags" :key="tag" class="tpl-tag">{{ tag }}</span>
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭模板详情" @click="closeTemplateDetail">
            <UiIcon name="close" :size="18" />
          </button>
        </div>

        <div class="modal-body tpl-detail-body">
          <div v-if="detailLoading" class="tpl-detail-state">
            <span class="spinner"></span>
            <span>正在加载模板页面预览…</span>
          </div>
          <div v-else-if="detailError" class="tpl-detail-state is-error">
            <UiIcon name="warning" :size="22" />
            <strong>模板预览加载失败</strong>
            <span>{{ detailError }}</span>
            <button type="button" class="btn btn-sm" @click="openTemplateDetail(detailMeta)">重新加载</button>
          </div>
          <template v-else-if="detailProject && detailStats">
            <!-- 左侧：当前页大图与逐页缩略图 -->
            <div class="tpl-detail-preview">
              <div id="tpl-detail-stage-panel" class="tpl-detail-stage" role="tabpanel" :aria-label="`模板第 ${detailPageIndex + 1} 页预览`">
                <PageThumbSvg v-if="detailActivePage" :thumb="detailActivePage.thumb" />
                <span v-if="detailActivePage" class="tpl-detail-stage-node">{{ detailActivePage.nodeCount }} 个元素</span>
              </div>
              <div class="tpl-detail-stage-bar">
                <button
                  type="button"
                  class="btn btn-ghost btn-icon btn-sm"
                  :disabled="detailPageIndex === 0"
                  aria-label="上一页缩略图"
                  @click="stepDetailPage(-1)"
                >
                  <UiIcon name="arrowLeft" :size="16" />
                </button>
                <span class="tpl-detail-page-name">
                  <strong>{{ detailActivePage?.name }}</strong>
                  <em>第 {{ detailPageIndex + 1 }} / {{ detailPages.length }} 页</em>
                </span>
                <button
                  type="button"
                  class="btn btn-ghost btn-icon btn-sm"
                  :disabled="detailPageIndex >= detailPages.length - 1"
                  aria-label="下一页缩略图"
                  @click="stepDetailPage(1)"
                >
                  <UiIcon name="arrowRight" :size="16" />
                </button>
              </div>
              <div class="tpl-detail-thumbs" role="tablist" aria-label="模板页面缩略图" @keydown="onThumbKeydown">
                <button
                  v-for="(pg, idx) in detailPages"
                  :key="pg.id"
                  type="button"
                  class="tpl-thumb-btn"
                  :class="{ 'is-active': idx === detailPageIndex }"
                  role="tab"
                  :aria-selected="idx === detailPageIndex"
                  aria-controls="tpl-detail-stage-panel"
                  :tabindex="idx === detailPageIndex ? 0 : -1"
                  :title="pg.name"
                  :aria-label="`第 ${idx + 1} 页：${pg.name}`"
                  @click="detailPageIndex = idx"
                >
                  <span class="tpl-thumb-frame"><PageThumbSvg :thumb="pg.thumb" /></span>
                  <span class="tpl-thumb-no">{{ idx + 1 }}</span>
                </button>
              </div>
            </div>

            <!-- 右侧：模板简介、统计与组件构成 -->
            <aside class="tpl-detail-side">
              <p class="tpl-detail-desc">{{ detailMeta.description }}</p>
              <div class="tpl-stats-grid">
                <div class="tpl-stat"><strong>{{ detailStats.pages }}</strong><span>页面</span></div>
                <div class="tpl-stat"><strong>{{ detailStats.nodes }}</strong><span>可编辑元素</span></div>
                <div class="tpl-stat"><strong>{{ detailStats.interactions }}</strong><span>互动点</span></div>
                <div class="tpl-stat"><strong>{{ detailStats.animations }}</strong><span>动画片段</span></div>
                <div class="tpl-stat"><strong>{{ detailStats.types }}</strong><span>节点类型</span></div>
                <div class="tpl-stat"><strong>{{ detailStats.assets }}</strong><span>内嵌素材</span></div>
              </div>
              <div v-if="detailSoundProfile" class="tpl-detail-block">
                <h4>专属音色 · {{ detailSoundProfile.label }}</h4>
                <p class="tpl-detail-sound">{{ detailSoundProfile.summary }}</p>
              </div>
              <div class="tpl-detail-block">
                <h4>组件构成</h4>
                <div class="tpl-type-chips">
                  <span v-for="label in detailStats.typeList" :key="label" class="tpl-type-chip">{{ label }}</span>
                </div>
              </div>
              <div class="tpl-detail-block">
                <h4>打开后你可以</h4>
                <ul class="tpl-detail-uses">
                  <li>逐页修改文字、图表、题目与交互配置，或直接替换为真实内容。</li>
                  <li>使用内嵌的 SVG 图示与提示音，导出单个 HTML 即可离线播放。</li>
                  <li v-if="detailMeta.durationMin">参考每页结构化演讲者备注，按约 {{ detailMeta.durationMin }} 分钟组织课堂或汇报。</li>
                  <li>基于 {{ detailStats.pages }} 页内容与 {{ detailStats.interactions }} 个互动点继续扩展自己的版本。</li>
                </ul>
              </div>
            </aside>
          </template>
        </div>

        <div class="modal-foot tpl-detail-foot">
          <span class="tpl-detail-foot-note">创建后会完整复制模板到「我的项目」，可自由编辑与导出。</span>
          <div class="tpl-detail-foot-actions">
            <button type="button" class="btn" @click="closeTemplateDetail">关闭</button>
            <button type="button" class="btn" :disabled="previewingId === detailMeta.id" @click="previewTemplate(detailMeta)">
              <UiIcon name="play" :size="14" />
              <span>{{ previewingId === detailMeta.id ? '加载中…' : '运行试看' }}</span>
            </button>
            <button type="button" class="btn btn-primary" :disabled="creatingId === detailMeta.id" @click="useTemplate(detailMeta)">
              <UiIcon name="sparkles" :size="15" />
              <span>{{ creatingId === detailMeta.id ? '创建中…' : '使用此模板' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 模板运行时试看：直接挂载播放运行时，不写入「我的项目」 -->
    <Suspense v-if="previewMeta && previewProject">
      <PreviewModal
        :project="previewProject"
        :title="`模板试看 · ${previewMeta.title}`"
        action-label="使用此模板"
        @action="usePreviewTemplate"
        @close="closeTemplatePreview"
      />
      <template #fallback>
        <div class="tpl-preview-fallback" role="status">
          <span class="spinner"></span>
          <span>正在准备模板试看…</span>
        </div>
      </template>
    </Suspense>

    <HelpDialog v-if="showHelp" @close="showHelp = false" />
    <!-- 数据存储弹窗：展示当前存储后端、数据目录与占用统计 -->
    <StorageDialog v-if="showStorage" @close="showStorage = false" />

    <div v-if="pendingDelete" v-modal-focus class="modal-mask" @click.self="pendingDelete = null">
      <div class="modal-card delete-modal" role="dialog" aria-modal="true" aria-label="删除项目确认">
        <div class="modal-head">
          <div>
            <div class="modal-title">删除项目</div>
            <div class="modal-sub">删除后无法恢复，请确认是否继续。</div>
          </div>
          <button type="button" class="btn btn-ghost btn-icon" aria-label="关闭" @click="pendingDelete = null">
            <UiIcon name="close" :size="18" />
          </button>
        </div>
        <div class="modal-body">
          <p class="delete-text">
            确定要删除项目 <strong>「{{ pendingDelete.name }}」</strong> 吗？该项目包含 {{ pendingDelete.pages.length }} 个页面。
          </p>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn" @click="pendingDelete = null">取消</button>
          <button type="button" class="btn btn-danger" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? '删除中…' : '确认删除' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home {
  min-height: 100%;
  background: var(--paper);
  position: relative;
}

/* ---------------- 顶部导航 ---------------- */
.home-nav {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(15, 46, 43, 0.94);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.home-nav-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
  height: 64px;
  display: flex;
  align-items: center;
}
.brand {
  display: flex;
  align-items: center;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  color: #f2f7f5;
}
.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--gold);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  position: relative;
  box-shadow: 0 4px 14px rgba(244, 183, 64, 0.35);
}
.brand-mark::before {
  content: "";
  width: 14px;
  height: 14px;
  border: 2.5px solid #1a1200;
  border-radius: 3px;
  position: absolute;
  top: 6px;
  left: 6px;
}
.brand-mark-inner {
  width: 0;
  height: 0;
  border-top: 4px solid transparent;
  border-bottom: 4px solid transparent;
  border-left: 6px solid #1a1200;
  position: absolute;
  right: 6px;
  bottom: 6px;
}
.brand-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.brand-sub {
  margin-left: 10px;
  padding-left: 10px;
  border-left: 1px solid rgba(255, 255, 255, 0.22);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  color: rgba(234, 244, 242, 0.62);
}
.home-nav-links {
  display: flex;
  align-items: center;
  margin-left: 40px;
}
.home-nav-links a {
  color: rgba(234, 244, 242, 0.78);
  text-decoration: none;
  font-size: 13px;
  padding: 6px 2px;
  margin-right: 26px;
  border-bottom: 2px solid transparent;
  transition: color 0.16s ease, border-color 0.16s ease;
}
.home-nav-links a:hover {
  color: #fff;
  border-bottom-color: var(--gold);
}
.home-nav-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
}
/* 深色导航栏上的按钮使用金色焦点环，保证与深色背景的对比度 */
.home-nav .btn:focus-visible {
  outline-color: var(--gold);
}
.home-nav-actions .btn + .btn {
  margin-left: 10px;
}
.home-nav-actions .btn:not(.btn-primary) {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
  color: #eaf4f2;
}
.home-nav-actions .btn:not(.btn-primary):hover {
  background: rgba(255, 255, 255, 0.16);
}

/* ---------------- 主视觉 ---------------- */
.hero {
  background: linear-gradient(160deg, #0f2e2b 0%, #123b36 55%, #0d2a2c 100%);
  color: #eef5f3;
  position: relative;
  overflow: hidden;
}
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(95, 211, 196, 0.14) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
}
.hero-grid {
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  padding: 76px 32px 64px;
  display: flex;
  align-items: center;
}
.hero-copy {
  width: 56%;
  flex: none;
  padding-right: 48px;
}
.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(95, 211, 196, 0.12);
  border: 1px solid rgba(95, 211, 196, 0.28);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: #a9e6dc;
}
.hero-eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gold);
  margin-right: 8px;
}
.hero-title {
  margin-top: 22px;
  font-family: var(--font-display);
  font-size: clamp(34px, 4.4vw, 58px);
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: 0.01em;
  color: #f6faf8;
  text-wrap: balance;
}
.hero-title-mark {
  color: var(--gold);
  position: relative;
  white-space: nowrap;
}
.hero-title-mark::after {
  content: "";
  position: absolute;
  left: 2px;
  right: 2px;
  bottom: 4px;
  height: 8px;
  background: rgba(244, 183, 64, 0.22);
  border-radius: 4px;
  z-index: -1;
}
.hero-lead {
  margin-top: 22px;
  max-width: 560px;
  font-size: 15.5px;
  line-height: 1.9;
  color: rgba(229, 241, 238, 0.78);
}
.hero-actions {
  margin-top: 30px;
  display: flex;
  align-items: center;
}
.hero-actions .btn + .btn {
  margin-left: 12px;
}
.hero-facts {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
}
.hero-fact {
  display: inline-flex;
  align-items: center;
  margin-right: 22px;
  margin-bottom: 8px;
  font-size: 12.5px;
  color: rgba(229, 241, 238, 0.7);
}
.hero-fact i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--mint);
  margin-right: 8px;
}

.hero-visual {
  position: relative;
  width: 44%;
  height: 430px;
  flex: none;
}
.stage-frame {
  position: absolute;
  border-radius: 16px;
  background: #f7f9f6;
  box-shadow: 0 24px 60px rgba(3, 12, 11, 0.45);
}
.frame-back {
  width: 300px;
  height: 190px;
  right: 0;
  top: 6px;
  transform: rotate(4deg);
  background: #133c3a;
  border: 1px solid rgba(95, 211, 196, 0.24);
  padding: 18px 20px;
  animation: hero-float 7s ease-in-out infinite;
}
.mini-panel-title {
  font-size: 11px;
  letter-spacing: 0.08em;
  color: rgba(234, 244, 242, 0.66);
}
.mini-bars {
  margin-top: 16px;
  height: 96px;
  display: flex;
  align-items: flex-end;
}
.mini-bars span {
  flex: 1;
  margin-right: 10px;
  border-radius: 5px 5px 2px 2px;
  background: linear-gradient(180deg, #5fd3c4, #2f9e7a);
}
.mini-bars span:last-child {
  margin-right: 0;
  background: linear-gradient(180deg, #f4b740, #d29217);
}
.mini-axis {
  margin-top: 8px;
  display: flex;
  font-family: var(--font-mono);
  font-size: 11px;
  color: rgba(234, 244, 242, 0.45);
}
.mini-axis span {
  flex: 1;
  text-align: center;
}
.frame-mid {
  width: 280px;
  height: 186px;
  left: 0;
  top: 118px;
  transform: rotate(-5deg);
  padding: 18px 20px;
  border: 1px solid #dbe5e0;
  animation: hero-float 8s ease-in-out 0.8s infinite;
}
.mini-kicker {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 0.14em;
  color: #a0361a;
}
.mini-q {
  margin-top: 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: #16211f;
  line-height: 1.5;
}
.mini-opt {
  margin-top: 7px;
  display: flex;
  align-items: center;
  font-size: 11px;
  color: #3e514d;
  padding: 5px 8px;
  border-radius: 6px;
  background: #eef3f0;
}
.mini-opt b {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  background: #dce5e0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  margin-right: 7px;
  color: #3e514d;
}
.mini-opt.is-right {
  background: rgba(30, 158, 114, 0.14);
  color: #135c41;
  font-weight: 600;
}
.mini-opt.is-right b {
  background: #1e9e72;
  color: #fff;
}
.frame-front {
  width: 350px;
  height: 216px;
  right: 24px;
  bottom: 8px;
  transform: rotate(-1.5deg);
  background: #ffffff;
  border: 1px solid #d8e3de;
  padding: 0;
  overflow: hidden;
  animation: hero-float 9s ease-in-out 0.3s infinite;
}
.mini-frame-head {
  height: 34px;
  display: flex;
  align-items: center;
  padding: 0 14px;
  border-bottom: 1px solid #e6eeea;
  background: #f3f7f4;
}
.mini-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #c9d6d0;
  margin-right: 5px;
}
.mini-dot:first-child {
  background: #ff7a59;
}
.mini-dot:nth-child(2) {
  background: #f4b740;
}
.mini-dot:nth-child(3) {
  background: #5fd3c4;
}
.mini-frame-label {
  margin-left: 8px;
  font-size: 11px;
  color: #6b7e79;
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.mini-timecode {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #1d5c54;
  background: rgba(95, 211, 196, 0.22);
  padding: 2px 6px;
  border-radius: 4px;
}
.mini-frame-title {
  margin: 20px 18px 0;
  font-family: var(--font-display);
  font-size: 25px;
  font-weight: 700;
  color: #102622;
  letter-spacing: 0.01em;
}
.mini-frame-sub {
  margin: 6px 18px 0;
  font-size: 11px;
  color: #7b8d88;
  letter-spacing: 0.04em;
}
.mini-progress {
  margin: 16px 18px 0;
  height: 4px;
  border-radius: 999px;
  background: #e8efec;
  width: 180px;
}
.mini-progress span {
  display: block;
  width: 62%;
  height: 100%;
  border-radius: 999px;
  background: #f4b740;
}
.mini-play {
  position: absolute;
  right: 20px;
  top: 62px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #16403b;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(15, 46, 43, 0.32);
}
.mini-play-tri {
  width: 0;
  height: 0;
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-left: 9px solid #f4b740;
  margin-left: 3px;
}
.mini-strip {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 30px;
  background: #0f2e2b;
  display: flex;
  align-items: center;
  padding: 0 12px;
}
.mini-strip-clip {
  height: 8px;
  border-radius: 4px;
  margin-right: 8px;
}
.clip-a {
  width: 64px;
  background: #5fd3c4;
}
.clip-b {
  width: 96px;
  background: #f4b740;
}
.clip-c {
  width: 52px;
  background: #ff7a59;
}
.mini-strip-head {
  position: absolute;
  left: 148px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #fff;
}
.hero-rule {
  position: relative;
  max-width: 1280px;
  margin: 0 auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(95, 211, 196, 0.4), transparent);
}
@keyframes hero-float {
  0%,
  100% {
    margin-top: 0;
  }
  50% {
    margin-top: -8px;
  }
}

/* ---------------- 主内容区 ---------------- */
.home-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px 80px;
}
.section {
  padding-top: 56px;
  scroll-margin-top: 80px;
}
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 24px;
}
.section-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 700;
  color: var(--text);
  letter-spacing: 0.01em;
  position: relative;
  padding-left: 16px;
}
.section-title::before {
  content: "";
  position: absolute;
  left: 0;
  top: 7px;
  bottom: 7px;
  width: 4px;
  border-radius: 2px;
  background: var(--gold);
}
.section-sub {
  margin-top: 8px;
  font-size: 13.5px;
  color: var(--muted);
  padding-left: 16px;
}
.section-head-actions {
  display: flex;
  align-items: center;
  flex: none;
}
.section-head-actions .btn + .btn {
  margin-left: 10px;
}
.filter-chips {
  display: flex;
  align-items: center;
  flex: none;
}
.filter-chip {
  height: 32px;
  padding: 0 14px;
  margin-left: 8px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fff;
  color: var(--text-2);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.16s ease;
}
.filter-chip:hover {
  border-color: #b9c9c2;
  color: var(--text);
}
.filter-chip.is-active {
  background: var(--pine);
  border-color: var(--pine);
  color: #f2f7f5;
  font-weight: 600;
}

/* ---------------- 模板卡片 ---------------- */
.template-grid {
  display: flex;
  flex-wrap: wrap;
  margin: -10px;
}
.tpl-card {
  width: calc(33.333% - 20px);
  margin: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.tpl-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 40px rgba(14, 27, 28, 0.12);
  border-color: #c8d6d0;
}
.tpl-cover {
  position: relative;
  display: block;
  width: 100%;
  height: 188px;
  border: none;
  padding: 22px 24px;
  text-align: left;
  font: inherit;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  color: #fff;
  overflow: hidden;
}
.tpl-cover:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -4px;
}
.tpl-cover:disabled {
  cursor: progress;
}
.tpl-cover-kicker {
  position: relative;
  z-index: 2;
  display: block;
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.16em;
  opacity: 0.78;
}
.tpl-cover-title {
  position: relative;
  z-index: 2;
  display: block;
  margin-top: 12px;
  font-family: var(--font-display);
  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.02em;
  text-shadow: 0 2px 16px rgba(0, 0, 0, 0.18);
}
.tpl-cover-deco {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.26);
  pointer-events: none;
}
.deco-1 {
  width: 220px;
  height: 220px;
  right: -70px;
  top: -80px;
  background: rgba(255, 255, 255, 0.06);
}
.deco-2 {
  width: 120px;
  height: 120px;
  right: 44px;
  bottom: -46px;
  border-style: dashed;
  border-color: rgba(255, 255, 255, 0.34);
}
.deco-3 {
  width: 46px;
  height: 46px;
  right: 126px;
  top: 34px;
  border-radius: 12px;
  transform: rotate(18deg);
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.34);
}
.tpl-cover-meta {
  position: absolute;
  left: 24px;
  bottom: 20px;
  z-index: 2;
  display: flex;
  align-items: center;
}
.tpl-cover-badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.3);
  font-size: 11.5px;
  font-weight: 600;
  backdrop-filter: blur(4px);
}
.tpl-cover-pages {
  margin-left: 10px;
  font-family: var(--font-mono);
  font-size: 11px;
  opacity: 0.82;
}
.tpl-cover-cta {
  position: absolute;
  right: 20px;
  bottom: 18px;
  z-index: 2;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background: #fff;
  color: var(--ink);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  box-shadow: 0 6px 16px rgba(12, 25, 24, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transition: transform 0.2s ease;
}
.tpl-cover-cta .ui-icon {
  margin-right: 4px;
}
.tpl-cover-spinner {
  width: 12px;
  height: 12px;
  margin-right: 5px;
  border-width: 2px;
  border-color: rgba(15, 46, 43, 0.22);
  border-top-color: var(--ink);
}
.tpl-cover:hover .tpl-cover-cta {
  transform: translateX(4px);
}
.tpl-body {
  padding: 18px 20px 18px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.tpl-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}
.tpl-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  line-height: 1.45;
  padding-right: 10px;
}
.tpl-stage {
  margin-top: 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pine-3);
  letter-spacing: 0.02em;
}
.tpl-desc {
  margin-top: 8px;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--muted);
  min-height: 44px;
}
.tpl-tags {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
}
.tpl-tag {
  font-size: 11px;
  color: var(--text-2);
  background: var(--paper-2);
  padding: 3px 8px;
  border-radius: 5px;
  margin-right: 6px;
  margin-bottom: 6px;
}
.tpl-foot {
  margin-top: auto;
  padding-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid var(--line-soft);
}
.tpl-pages-note {
  margin-right: 10px;
  font-size: 11.5px;
  color: var(--faint);
}
.cat-lesson {
  background: rgba(47, 158, 122, 0.16);
  color: #135c41;
}
.cat-demo {
  background: rgba(95, 211, 196, 0.24);
  color: #0d5a51;
}
.cat-report {
  background: rgba(244, 183, 64, 0.24);
  color: #7a5600;
}

/* ---------------- 项目列表 ---------------- */
.project-loading,
.project-error {
  display: flex;
  align-items: center;
  padding: 26px 24px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  color: var(--muted);
  font-size: 13px;
}
.spinner {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid var(--line);
  border-top-color: var(--pine-3);
  margin-right: 10px;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
.project-error {
  color: var(--text-2);
}
.project-error > div {
  flex: 1;
  margin-left: 12px;
}
.project-error strong {
  display: block;
  font-size: 13px;
  color: var(--danger);
}
.project-error p {
  margin-top: 2px;
  font-size: 12px;
  color: var(--muted);
}
.project-empty {
  padding: 42px 24px 48px;
  text-align: center;
  background: #fff;
  border: 1px dashed #c9d7d1;
  border-radius: 16px;
}
.project-empty-art {
  position: relative;
  width: 120px;
  height: 76px;
  margin: 0 auto 18px;
}
.pe-frame {
  position: absolute;
  width: 86px;
  height: 54px;
  border-radius: 9px;
  border: 1.5px solid #b9ccc4;
  background: #f3f7f4;
}
.pe-frame-1 {
  left: 0;
  top: 0;
  opacity: 0.55;
}
.pe-frame-2 {
  left: 14px;
  top: 9px;
  opacity: 0.75;
}
.pe-frame-3 {
  left: 28px;
  top: 18px;
  background: #fff;
  border-color: var(--pine-3);
  box-shadow: 0 8px 18px rgba(14, 27, 28, 0.1);
}
.project-empty h3 {
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
}
.project-empty p {
  margin-top: 6px;
  font-size: 13px;
  color: var(--muted);
}
.project-empty-actions {
  margin-top: 18px;
  display: flex;
  justify-content: center;
}
.project-empty-actions .btn + .btn {
  margin-left: 10px;
}
.project-grid {
  display: flex;
  flex-wrap: wrap;
  margin: -10px;
}
.proj-card {
  width: calc(33.333% - 20px);
  margin: 10px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
}
.proj-card:hover {
  box-shadow: 0 14px 34px rgba(14, 27, 28, 0.1);
  border-color: #c8d6d0;
  transform: translateY(-2px);
}
.proj-thumb {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: none;
  padding: 0;
  background: #e9efec;
  cursor: pointer;
  overflow: hidden;
}
.proj-thumb :deep(.page-thumb-svg) {
  transition: transform 0.35s ease;
}
.proj-thumb:hover :deep(.page-thumb-svg) {
  transform: scale(1.03);
}
.proj-thumb:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: -4px;
}
.proj-thumb-pages {
  position: absolute;
  left: 10px;
  top: 10px;
  height: 22px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  border-radius: 6px;
  background: rgba(11, 20, 21, 0.66);
  color: #f2f7f5;
  font-family: var(--font-mono);
  font-size: 10.5px;
  backdrop-filter: blur(4px);
}
.proj-thumb-open {
  position: absolute;
  right: 10px;
  bottom: 10px;
  height: 26px;
  padding: 0 11px;
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  background: var(--gold);
  color: #2a1c00;
  font-size: 11.5px;
  font-weight: 700;
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.proj-thumb:hover .proj-thumb-open {
  opacity: 1;
  transform: translateY(0);
}
.proj-body {
  padding: 14px 16px 14px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
.proj-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.proj-title {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--text);
  padding-right: 8px;
}
.proj-time {
  flex: none;
  font-size: 11px;
  color: var(--faint);
}
.proj-desc {
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.65;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
}
.proj-meta {
  margin-top: 10px;
  display: flex;
  align-items: center;
  font-size: 11.5px;
  color: var(--muted);
}
.proj-meta span {
  display: inline-flex;
  align-items: center;
  margin-right: 14px;
}
.proj-meta .ui-icon {
  margin-right: 4px;
  color: var(--faint);
}
.proj-actions {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--line-soft);
  display: flex;
  align-items: center;
}
.proj-actions .btn + .btn {
  margin-left: 8px;
}
.proj-actions .btn-icon + .btn-icon {
  margin-left: 2px;
}
.proj-delete:hover {
  color: var(--danger);
  background: var(--danger-soft);
}

/* ---------------- 底部与拖放提示 ---------------- */
.home-foot {
  border-top: 1px solid var(--line);
  background: #fff;
}
.home-foot-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 22px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}
.foot-brand {
  font-weight: 600;
  color: var(--text-2);
  flex: none;
  margin-right: 16px;
}
.foot-side {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.foot-note {
  margin-right: 14px;
}
.foot-links {
  display: flex;
  align-items: center;
  flex: none;
}
.foot-link-btn {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  background: transparent;
  border: none;
  padding: 4px 0;
  margin-left: 14px;
  color: var(--pine-3, #2b7a70);
  font-size: 12px;
  cursor: pointer;
  border-bottom: 1px solid transparent;
  transition: border-color 0.16s ease, color 0.16s ease;
}
.foot-link-btn:hover {
  color: var(--pine);
  border-bottom-color: var(--pine);
}
/* 拖放覆盖层不拦截指针事件，避免光标移入覆盖层后反复触发 dragenter/dragleave */
.drop-overlay {
  position: fixed;
  inset: 0;
  z-index: 7000;
  pointer-events: none;
  background: rgba(11, 27, 31, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}
.drop-card {
  width: 360px;
  padding: 34px 24px;
  border-radius: 18px;
  border: 2px dashed rgba(244, 183, 64, 0.8);
  background: rgba(15, 46, 43, 0.92);
  color: #eef5f3;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.drop-card strong {
  margin-top: 12px;
  font-size: 16px;
}
.drop-card span {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(238, 245, 243, 0.68);
}
.delete-modal {
  max-width: 440px;
}
.delete-text {
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--text-2);
}
.delete-text strong {
  color: var(--text);
}

/* ---------------- 模板筛选、详情与帮助入口 ---------------- */
.nav-link-btn {
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  padding: 6px 2px;
  margin-right: 0;
  color: rgba(234, 244, 242, 0.78);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.16s ease, border-color 0.16s ease;
}
.nav-link-btn:hover {
  color: #fff;
  border-bottom-color: var(--gold);
}
.home-nav-links .nav-link-btn + .nav-link-btn {
  margin-left: 24px;
}
.templates-head {
  align-items: flex-start;
}
.template-tools {
  flex: none;
  width: 560px;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.template-search {
  display: flex;
  align-items: center;
  width: 100%;
  height: 38px;
  padding: 0 12px;
  margin-bottom: 4px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  color: var(--muted);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}
.template-search:focus-within {
  border-color: var(--pine-3);
  box-shadow: 0 0 0 3px rgba(29, 92, 84, 0.22);
}
.template-search input {
  flex: 1;
  min-width: 0;
  margin-left: 8px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--text);
}
.filter-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  margin-top: 7px;
}
.filter-label {
  flex: none;
  margin-right: 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--faint);
}
.filter-row .filter-chips {
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-top: 0;
}
.filter-row .filter-chip {
  height: 28px;
  padding: 0 12px;
  margin-left: 6px;
  font-size: 12px;
}
.filter-row .filter-chip:first-child {
  margin-left: 0;
}
.filter-result-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -6px 0 18px;
  padding: 10px 14px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: #fff;
  font-size: 12.5px;
  color: var(--muted);
}
.filter-result-row .btn .ui-icon {
  margin-right: 4px;
}
.template-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 52px 20px;
  border: 1px dashed var(--line);
  border-radius: 16px;
  background: #fff;
  color: var(--muted);
  text-align: center;
}
.template-empty .ui-icon {
  color: var(--faint);
}
.template-empty strong {
  margin-top: 12px;
  font-size: 15px;
  color: var(--text);
}
.template-empty p {
  margin: 6px 0 14px;
  font-size: 12.5px;
}
.tpl-subject {
  display: inline-block;
  padding: 1px 6px;
  margin-right: 6px;
  border-radius: 5px;
  background: rgba(29, 92, 84, 0.1);
  color: var(--pine);
  font-size: 10.5px;
}
.tpl-series {
  margin-top: 4px;
  font-size: 11px;
  color: #8a6a2a;
}
.tpl-foot-actions {
  display: flex;
  align-items: center;
  flex: none;
}
.tpl-foot-actions .btn + .btn {
  margin-left: 6px;
}
.tpl-detail-btn {
  background: #fff;
  padding-left: 9px;
  padding-right: 10px;
}
.tpl-detail-btn .ui-icon {
  margin-right: 4px;
}
/* 模板试看异步组件加载中的全屏占位，与预览弹窗底色一致 */
.tpl-preview-fallback {
  position: fixed;
  inset: 0;
  z-index: 8500;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #0b1415;
  color: #cfe2de;
  font-size: 13px;
}
.tpl-preview-fallback .spinner {
  width: 22px;
  height: 22px;
  margin-bottom: 12px;
  border-color: rgba(255, 255, 255, 0.18);
  border-top-color: var(--gold);
}

/* 模板详情弹窗：加高并用单层滚动承载全部内容，缩略图每行 7 个、两行展示全部页面 */
.tpl-detail-modal {
  max-width: 1120px;
  width: 100%;
  height: min(820px, calc(100vh - 32px));
}
.tpl-detail-head {
  align-items: flex-start;
  padding: 16px 22px 14px;
}
.tpl-detail-head-main {
  min-width: 0;
  padding-right: 16px;
}
.tpl-detail-kicker {
  margin-bottom: 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--pine);
  letter-spacing: 0.02em;
}
.tpl-detail-head .modal-title {
  font-size: 19px;
  line-height: 1.35;
}
.tpl-detail-tags {
  display: flex;
  flex-wrap: wrap;
  margin-top: 8px;
}
.tpl-detail-body {
  display: flex;
  align-items: flex-start;
  padding: 16px 22px 18px;
}
.tpl-detail-preview {
  flex: 1;
  min-width: 0;
  margin-right: 22px;
}
.tpl-detail-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--line);
  background: #edf2ee;
  box-shadow: 0 14px 32px rgba(14, 27, 28, 0.12);
}
.tpl-detail-stage :deep(.page-thumb-svg) {
  width: 100%;
  height: 100%;
}
.tpl-detail-stage-node {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 8px;
  border-radius: 6px;
  background: rgba(8, 20, 19, 0.66);
  color: #fff;
  font-size: 11px;
}
.tpl-detail-stage-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 10px;
}
.tpl-detail-page-name {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  text-align: center;
}
.tpl-detail-page-name strong {
  max-width: 100%;
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tpl-detail-page-name em {
  margin-top: 2px;
  font-style: normal;
  font-size: 11px;
  color: var(--faint);
  font-family: var(--font-mono);
}
.tpl-detail-thumbs {
  display: flex;
  flex-wrap: wrap;
  margin: 10px -4px 0;
}
.tpl-thumb-btn {
  position: relative;
  width: calc(14.2857% - 8px);
  margin: 4px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.16s ease, transform 0.16s ease;
}
.tpl-thumb-btn:focus-visible {
  outline-color: var(--pine-3);
}
.tpl-thumb-btn:hover {
  border-color: #b7cbc4;
  transform: translateY(-1px);
}
.tpl-thumb-btn.is-active {
  border-color: var(--pine);
}
.tpl-thumb-frame {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid var(--line-soft);
}
.tpl-thumb-btn :deep(.page-thumb-svg) {
  width: 100%;
  height: 100%;
}
.tpl-thumb-no {
  position: absolute;
  left: 5px;
  top: 5px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  border-radius: 5px;
  background: rgba(8, 20, 19, 0.7);
  color: #fff;
  font-size: 10px;
  font-family: var(--font-mono);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.tpl-detail-side {
  flex: none;
  width: 340px;
}
.tpl-detail-desc {
  font-size: 12.5px;
  line-height: 1.8;
  color: var(--text-2);
}
.tpl-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 12px -4px 0;
}
.tpl-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 4px;
  padding: 10px 8px;
  border: 1px solid var(--line-soft);
  border-radius: 10px;
  background: var(--paper);
}
.tpl-stat strong {
  font-size: 19px;
  font-weight: 700;
  color: var(--pine);
  font-family: var(--font-mono);
  line-height: 1.2;
}
.tpl-stat span {
  margin-top: 3px;
  font-size: 10.5px;
  color: var(--muted);
}
.tpl-detail-sound {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-2);
}
.tpl-detail-block {
  margin-top: 16px;
}
.tpl-detail-block h4 {
  position: relative;
  margin-bottom: 8px;
  padding-left: 9px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}
.tpl-detail-block h4::before {
  content: "";
  position: absolute;
  left: 0;
  top: 3px;
  bottom: 3px;
  width: 3px;
  border-radius: 2px;
  background: var(--gold);
}
.tpl-type-chips {
  display: flex;
  flex-wrap: wrap;
  margin: -3px;
}
.tpl-type-chip {
  margin: 3px;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--paper-2);
  color: var(--text-2);
  font-size: 11px;
}
.tpl-detail-uses {
  list-style: none;
  margin: 0;
  padding: 0;
}
.tpl-detail-uses li {
  position: relative;
  padding-left: 12px;
  margin-bottom: 5px;
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-2);
}
.tpl-detail-uses li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--gold);
}
.tpl-detail-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 360px;
  padding: 70px 20px;
  color: var(--muted);
  font-size: 13px;
}
.tpl-detail-state .spinner {
  margin-bottom: 12px;
}
.tpl-detail-state strong {
  margin-bottom: 4px;
  font-size: 14px;
  color: var(--text);
}
.tpl-detail-state.is-error .ui-icon {
  margin-bottom: 8px;
  color: #c2452d;
}
.tpl-detail-state .btn {
  margin-top: 12px;
}
.tpl-detail-foot {
  justify-content: space-between;
}
.tpl-detail-foot-note {
  font-size: 12px;
  color: var(--muted);
}
.tpl-detail-foot-actions {
  display: flex;
  align-items: center;
  flex: none;
}

/* ---------------- 响应式 ---------------- */
@media (max-width: 1120px) {
  .hero-visual {
    transform: scale(0.88);
    transform-origin: right center;
  }
  .tpl-card,
  .proj-card {
    width: calc(50% - 20px);
  }
  .template-tools {
    width: 480px;
  }
}
@media (max-width: 900px) {
  .templates-head {
    flex-direction: column;
  }
  .template-tools {
    width: 100%;
    align-items: flex-start;
    margin-top: 14px;
  }
  .filter-row {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
  .filter-row .filter-chips {
    justify-content: flex-start;
  }
  .tpl-detail-body {
    flex-direction: column;
  }
  .tpl-detail-preview {
    width: 100%;
    margin-right: 0;
    margin-bottom: 16px;
  }
  .tpl-detail-side {
    width: 100%;
  }
  .tpl-detail-foot {
    flex-direction: column;
    align-items: stretch;
  }
  .tpl-detail-foot-note {
    margin-bottom: 10px;
  }
  .tpl-detail-foot-actions {
    justify-content: flex-end;
  }
}
@media (max-width: 860px) {
  .hero-title {
    font-size: clamp(32px, 6.8vw, 46px);
  }
  .home-nav-links,
  .brand-sub {
    display: none;
  }
  .hero-grid {
    flex-direction: column;
    padding: 44px 24px 36px;
  }
  .hero-copy {
    width: 100%;
    padding-right: 0;
  }
  .hero-visual {
    width: 100%;
    margin-top: 30px;
    transform: scale(0.9);
    transform-origin: center top;
  }
  /* 窄屏页脚入口增大点击高度，满足触屏操作 */
  .foot-link-btn {
    min-height: 44px;
    padding: 0 6px;
    margin-left: 8px;
  }
  /* 窄屏项目卡片图标按钮增大点击区域 */
  .proj-actions .btn-icon.btn-sm {
    width: 36px;
    height: 36px;
  }
  /* 窄屏模板卡片底部说明与按钮分行排列，避免文字贴住按钮 */
  .tpl-foot {
    flex-wrap: wrap;
  }
  .tpl-pages-note {
    margin: 0 10px 8px 0;
  }
  .tpl-foot-actions {
    flex-wrap: wrap;
  }
  .home-main,
  .home-nav-inner,
  .home-foot-inner {
    padding-left: 20px;
    padding-right: 20px;
  }
  .section-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .filter-chips,
  .section-head-actions {
    margin-top: 14px;
  }
  .tpl-card,
  .proj-card {
    width: calc(100% - 20px);
  }
  .home-foot-inner {
    flex-direction: column;
    align-items: flex-start;
  }
  .foot-note {
    margin-top: 6px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .stage-frame,
  .spinner {
    animation: none !important;
  }
}
</style>
