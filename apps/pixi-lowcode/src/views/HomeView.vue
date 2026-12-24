<script setup lang="ts">
/**
 * 首页：品牌主视觉、模板库与本地项目列表。
 * 支持新建空白项目、从模板创建、导入 JSON 项目以及项目复制/导出/删除。
 */

import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import PageThumbSvg from '@/components/PageThumbSvg.vue';
import UiIcon from '@/components/UiIcon.vue';
import { flattenNodes } from '@/shared/animation';
import { createProject, DEFAULT_EXPORT_OPTIONS } from '@/shared/defaults';
import { formatBytes, formatRelativeTime } from '@/shared/format';
import type { Project as ProjectType } from '@/shared/types';
import { downloadHtmlFile, exportProjectHtml } from '@/lib/exportProject';
import { projectThumb } from '@/lib/thumb';
import { useProjectsStore } from '@/stores/projects';
import { useToastStore } from '@/stores/toast';
import { PROJECT_TEMPLATES, type ProjectTemplateMeta, type TemplateCategory } from '@/templates';

const router = useRouter();
const projectsStore = useProjectsStore();
const toast = useToastStore();

const categoryFilter = ref<'全部' | TemplateCategory>('全部');
const creatingId = ref<string | null>(null);
const exportingId = ref<string | null>(null);
const importing = ref(false);
const importInput = ref<HTMLInputElement | null>(null);
const pendingDelete = ref<ProjectType | null>(null);
const deleting = ref(false);
const dragOver = ref(false);

const categories: ('全部' | TemplateCategory)[] = ['全部', '教学课件', '功能演示', '内容汇报'];

/** 按分类筛选模板 */
const visibleTemplates = computed<ProjectTemplateMeta[]>(() => {
  if (categoryFilter.value === '全部') return PROJECT_TEMPLATES;
  return PROJECT_TEMPLATES.filter((item) => item.category === categoryFilter.value);
});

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

/** 模板分类对应的徽标样式类 */
function categoryClass(category: TemplateCategory): string {
  if (category === '教学课件') return 'cat-lesson';
  if (category === '功能演示') return 'cat-demo';
  return 'cat-report';
}

/** 模板封面渐变色样式 */
function templateCoverStyle(template: ProjectTemplateMeta): Record<string, string> {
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
async function useTemplate(template: ProjectTemplateMeta): Promise<void> {
  if (creatingId.value) return;
  creatingId.value = template.id;
  try {
    const project = template.create();
    await projectsStore.saveNewProject(project);
    toast.success(`已基于「${template.title}」创建项目`);
    openProject(project.id);
  } catch (error) {
    toast.error(`创建模板项目失败：${error instanceof Error ? error.message : '未知错误'}`);
  } finally {
    creatingId.value = null;
  }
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

/** 拖放 JSON 文件到页面时导入 */
async function handleDropFile(event: DragEvent): Promise<void> {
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
      includeNotes: true,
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

onMounted(() => {
  void projectsStore.refresh();
});
</script>

<template>
  <div
    class="home"
    :class="{ 'is-dragover': dragOver }"
    @dragover.prevent="dragOver = true"
    @dragleave.prevent="dragOver = false"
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
            <span class="hero-fact"><i></i>21 类交互节点</span>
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
        <div class="section-head">
          <div>
            <h2 class="section-title">从模板开始</h2>
            <p class="section-sub">十二套完整示例，覆盖理科课堂、人文社科、产品演示、流程培训与数据汇报，打开后可直接替换内容与数据。</p>
          </div>
          <div class="filter-chips">
            <button
              v-for="category in categories"
              :key="category"
              type="button"
              class="filter-chip"
              :class="{ 'is-active': categoryFilter === category }"
              @click="categoryFilter = category"
            >
              {{ category }}
            </button>
          </div>
        </div>

        <div class="template-grid">
          <article v-for="tpl in visibleTemplates" :key="tpl.id" class="tpl-card">
            <button type="button" class="tpl-cover" :style="templateCoverStyle(tpl)" @click="useTemplate(tpl)">
              <span class="tpl-cover-kicker">{{ tpl.coverKicker }}</span>
              <span class="tpl-cover-title">{{ tpl.coverTitle }}</span>
              <span class="tpl-cover-deco deco-1"></span>
              <span class="tpl-cover-deco deco-2"></span>
              <span class="tpl-cover-deco deco-3"></span>
              <span class="tpl-cover-meta">
                <span class="tpl-cover-badge">{{ tpl.category }}</span>
                <span class="tpl-cover-pages">{{ tpl.pages }} 页</span>
              </span>
              <span class="tpl-cover-cta">
                <UiIcon name="arrowRight" :size="16" />
              </span>
            </button>
            <div class="tpl-body">
              <div class="tpl-title-row">
                <h3 class="tpl-title">{{ tpl.title }}</h3>
                <span class="badge" :class="categoryClass(tpl.category)">{{ tpl.category }}</span>
              </div>
              <p class="tpl-desc">{{ tpl.description }}</p>
              <div class="tpl-tags">
                <span v-for="tag in tpl.tags" :key="tag" class="tpl-tag">{{ tag }}</span>
              </div>
              <div class="tpl-foot">
                <span class="tpl-pages-note">{{ tpl.pages }} 页 · 可直接编辑</span>
                <button type="button" class="btn btn-dark btn-sm" :disabled="creatingId === tpl.id" @click="useTemplate(tpl)">
                  <UiIcon name="sparkles" :size="14" />
                  <span>{{ creatingId === tpl.id ? '创建中…' : '使用此模板' }}</span>
                </button>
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
              项目自动保存在当前浏览器本地，共 {{ projectCards.length }} 个；可随时导出 JSON 备份或独立 HTML。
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
        <span class="foot-note">内容与素材仅保存在本机浏览器；导出的 HTML 完全离线，可自由分发与嵌入。</span>
      </div>
    </footer>

    <div v-if="dragOver" class="drop-overlay">
      <div class="drop-card">
        <UiIcon name="folder" :size="30" />
        <strong>释放以导入项目文件</strong>
        <span>支持由帧演工坊导出的 .plc.json 项目文件</span>
      </div>
    </div>

    <input
      ref="importInput"
      type="file"
      class="sr-only"
      accept=".json,application/json"
      @change="handleImportFile"
    />

    <div v-if="pendingDelete" class="modal-mask" @click.self="pendingDelete = null">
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
  font-size: 58px;
  font-weight: 700;
  line-height: 1.22;
  letter-spacing: 0.01em;
  color: #f6faf8;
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
  font-size: 9px;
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
  font-size: 9px;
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
  font-size: 10px;
  color: #6b7e79;
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.mini-timecode {
  font-family: var(--font-mono);
  font-size: 10px;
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
  cursor: pointer;
  color: #fff;
  overflow: hidden;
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
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  color: var(--ink);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease;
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
}
.drop-overlay {
  position: fixed;
  inset: 0;
  z-index: 7000;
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

/* ---------------- 响应式 ---------------- */
@media (max-width: 1120px) {
  .hero-title {
    font-size: 46px;
  }
  .hero-visual {
    transform: scale(0.88);
    transform-origin: right center;
  }
  .tpl-card,
  .proj-card {
    width: calc(50% - 20px);
  }
}
@media (max-width: 860px) {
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
    transform-origin: left top;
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
