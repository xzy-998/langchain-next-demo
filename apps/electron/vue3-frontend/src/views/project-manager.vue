<script setup lang="ts">
import { computed, defineAsyncComponent, defineComponent, h, onBeforeUnmount, onMounted, ref, type Component } from 'vue';
import { managerError, managerInvoke, type managerEvent, type managerProject, type managerSettings, type managerTheme } from '../utils/manager-api';

// 页面内复用轻量加载提示，按需模块尚未返回时避免出现没有反馈的空白区。
const panelLoading = defineComponent({ setup: () => () => h('p', { class: 'info-strip', role: 'status' }, '正在加载功能…') });
// 只包装本页面的异步面板，不改变各业务的数据请求和加载顺序。
function loadPanel(loader: () => Promise<{ default: Component }>) { return defineAsyncComponent({ loader, loadingComponent: panelLoading, delay: 0 }); }
const gitPanel = loadPanel(() => import('../components/project-manager/git-panel.vue'));
const nodePanel = loadPanel(() => import('../components/project-manager/node-panel.vue'));
const dockerPanel = loadPanel(() => import('../components/project-manager/docker-panel.vue'));
const nginxPanel = loadPanel(() => import('../components/project-manager/nginx-panel.vue'));
const settingsPanel = loadPanel(() => import('../components/project-manager/settings-panel.vue'));
const terminalDock = loadPanel(() => import('../components/project-manager/terminal-dock.vue'));
const workspacePanel = loadPanel(() => import('../components/project-manager/workspace-panel.vue'));
const projects = ref<managerProject[]>([]);
const settings = ref<managerSettings | null>(null);
const selectedRoot = ref('');
const search = ref('');
const tab = ref('workspace');
const projectType = ref('all');
const groupFilter = ref('');
const favoritesOnly = ref(false);
const groupName = ref('');
const savingProject = ref(false);
const error = ref('');
const initializing = ref(true);
const scanning = ref(false);
const scanInfo = ref({ directories: 0, skipped: 0, found: 0, current: '', cancelled: false });
const terminalVisible = ref(false);
const terminalLoaded = ref(false);
const theme = ref<managerTheme>(window.projectManager?.theme || 'light');
const changingTheme = ref(false);
const desktopConnected = Boolean(window.projectManager);
const scanPending = ref(false);
const adding = ref(false);
const refreshing = ref(false);
const hiding = ref(false);
const notice = ref('');
let removeListener: (() => void) | undefined;
const tabs = [{ id: 'overview', label: '项目概览' }, { id: 'git', label: '代码与 Git' }, { id: 'node', label: '运行与部署' }, { id: 'docker', label: 'Docker' }, { id: 'nginx', label: '智能 Nginx' }];

// 项目选择只按完整真实路径匹配，避免同名项目的命令串用。
const selected = computed(() => projects.value.find(project => project.root === selectedRoot.value) || null);
// 搜索只过滤已发现项目，不触发重复磁盘扫描。
const filtered = computed(() => projects.value.filter(project => {
  const matchesType = projectType.value === 'all' || (projectType.value === 'node' && project.hasNode) || (projectType.value === 'git' && project.hasGit) || (projectType.value === 'docker' && (project.dockerfile || project.composeFile));
  return matchesType && (!favoritesOnly.value || project.favorite) && (!groupFilter.value || project.group === groupFilter.value) && `${project.name} ${project.root} ${project.group}`.toLowerCase().includes(search.value.toLowerCase());
}).sort((a, b) => Number(b.favorite) - Number(a.favorite)));
// 分组筛选只展示用户实际保存的名称，移除最后一个成员后自动不再列出。
const groups = computed(() => [...new Set(projects.value.map(project => project.group).filter(Boolean))].sort());

// 接收扫描增量和进度，不在每次目录事件中重新请求整个项目列表。
function receive(event: managerEvent) {
  if (event.type === 'project' && event.project) {
    const index = projects.value.findIndex(project => project.root === event.project!.root);
    if (index < 0) projects.value.push(event.project);
    else projects.value[index] = event.project;
  }
  // 扫描对账后主进程会通知已消失的项目，本地同步移除，不需要用户手动隐藏。
  if (event.type === 'projectRemoved' && event.root) {
    projects.value = projects.value.filter(project => project.root !== event.root);
    if (selectedRoot.value === event.root) selectedRoot.value = '';
  }
  if (event.type === 'scan') {
    scanning.value = Boolean(event.running);
    scanInfo.value = { directories: event.directories || 0, skipped: event.skipped || 0, found: event.found || 0, current: event.current || '', cancelled: Boolean(event.cancelled) };
  }
  if (event.type === 'error') error.value = event.message || '操作失败';
}

// 包装顶部操作的错误清理，保留真实主进程提示。
async function scan() {
  if (scanPending.value) return;
  scanPending.value = true;
  error.value = '';
  try { await managerInvoke(scanning.value ? 'cancelScan' : 'scan'); } catch (cause) { error.value = managerError(cause); }
  finally { scanPending.value = false; }
}

// 手动添加必须经过系统目录选择框，成功后选中该项目。
async function addProject() {
  if (adding.value) return;
  adding.value = true;
  error.value = '';
  try {
    const project = await managerInvoke<managerProject | null>('addProject');
    if (!project) return;
    const index = projects.value.findIndex(item => item.root === project.root);
    if (index < 0) projects.value.push(project);
    else projects.value[index] = project;
    clearFilters();
    select(project);
  } catch (cause) { error.value = managerError(cause); }
  finally { adding.value = false; }
}

// 同时恢复名称、类型、分组和收藏筛选，零结果时无需逐项寻找生效条件。
function clearFilters() { search.value = ''; projectType.value = 'all'; groupFilter.value = ''; favoritesOnly.value = false; }

// 切换项目时重建业务面板，未结束的任务和终端仍按各自项目保存。
function select(project: managerProject) { selectedRoot.value = project.root; groupName.value = project.group; notice.value = ''; error.value = ''; if (['settings', 'workspace'].includes(tab.value)) tab.value = 'overview'; }

// 总览按真实根路径定位项目；已隐藏的运行项目可通过重新添加目录恢复清单。
function openProject(root: string) {
  const project = projects.value.find(item => item.root === root);
  if (!project) { error.value = '该项目已从清单隐藏，请添加其目录后管理。'; return; }
  select(project); tab.value = 'node';
}

// 保存当前点击时的项目元数据；分组参数由调用方决定，收藏切换不会顺手持久化输入框里的分组草稿。
async function saveProject(favorite: boolean, group = groupName.value) {
  if (!selected.value || savingProject.value) return;
  const root = selected.value.root;
  savingProject.value = true; error.value = '';
  try {
    const project = await managerInvoke<managerProject>('saveProjectPreferences', { root, favorite, group });
    projects.value = projects.value.map(item => item.root === root ? project : item);
    if (selectedRoot.value === root && groupName.value === group) groupName.value = project.group;
    if (selectedRoot.value === root) notice.value = '项目整理信息已保存。';
  } catch (cause) { error.value = managerError(cause); }
  finally { savingProject.value = false; }
}

// 目录始终由主进程校验注册身份后交给系统文件管理器。
async function openFolder() {
  if (!selected.value) return;
  try { await managerInvoke('openProjectFolder', { root: selected.value.root }); }
  catch (cause) { error.value = managerError(cause); }
}

// 首次显示才加载终端，后续隐藏保留会话，避免意外停止正在运行的命令。
function toggleTerminal() { terminalLoaded.value = true; terminalVisible.value = !terminalVisible.value; }

// 立即更新界面并在应用配置中记住模式，保存失败恢复上次选择并提示。
async function changeTheme(value: managerTheme) {
  if (value === theme.value || changingTheme.value) return;
  const previous = theme.value;
  theme.value = value;
  document.documentElement.dataset.theme = value;
  changingTheme.value = true;
  try {
    await managerInvoke('saveTheme', { theme: value });
    if (settings.value) settings.value.theme = value;
  } catch (cause) {
    theme.value = previous;
    document.documentElement.dataset.theme = previous;
    error.value = managerError(cause);
  } finally { changingTheme.value = false; }
}

// 重新识别当前项目的 scripts 与部署文件，刷新后替换同路径元数据。
async function refreshProject() {
  if (!selected.value || refreshing.value) return;
  const root = selected.value.root;
  refreshing.value = true; error.value = ''; notice.value = '';
  try {
    const project = await managerInvoke<managerProject>('refreshProject', { root });
    if (project) projects.value = projects.value.map(item => item.root === project.root ? project : item);
    if (selectedRoot.value === root) notice.value = '项目名称、脚本及部署文件已重新识别。';
  } catch (cause) { error.value = managerError(cause); }
  finally { refreshing.value = false; }
}

// 隐藏仅从清单移除，不删除项目文件；主进程弹出确认后用户取消则保持现状。
async function hideProject() {
  if (!selected.value || hiding.value) return;
  hiding.value = true; error.value = '';
  const root = selected.value.root;
  try {
    const result = await managerInvoke<true | { cancelled: boolean }>('hideProject', { root });
    if (result !== true) return;
    projects.value = projects.value.filter(item => item.root !== root);
    if (selectedRoot.value === root) selectedRoot.value = '';
  } catch (cause) { error.value = managerError(cause); }
  finally { hiding.value = false; }
}

// 首屏先恢复清单，再发起后台扫描，不等待全盘遍历完成。
onMounted(async () => {
  removeListener = window.projectManager?.onEvent(receive);
  try {
    const initial = await managerInvoke<{ projects: managerProject[]; settings: managerSettings; scanning: boolean }>('initialize');
    projects.value = initial.projects;
    settings.value = initial.settings;
    theme.value = initial.settings.theme;
    document.documentElement.dataset.theme = theme.value;
    scanning.value = initial.scanning;
    if (!initial.scanning) await scan();
  } catch (cause) { error.value = managerError(cause); }
  finally { initializing.value = false; }
});
// 退出页面取消事件订阅，任务资源由主进程生命周期清理。
onBeforeUnmount(() => removeListener?.());
</script>

<template>
  <div class="manager-shell">
    <!-- 顶栏提供日夜模式切换、全局环境配置与终端入口。 -->
    <header class="manager-topbar">
      <div class="manager-brand"><span class="brand-mark">P<span>_</span></span><div><strong>本机项目管理</strong><small>LOCAL PROJECT WORKSPACE</small></div></div>
      <div class="top-actions"><span class="desktop-badge">{{ desktopConnected ? 'Electron · 本机连接' : '浏览器预览' }}</span><div class="theme-switch" role="group" aria-label="界面模式"><button :class="{ active: theme === 'light' }" :aria-pressed="theme === 'light'" :disabled="changingTheme" @click="changeTheme('light')"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></svg>白天</button><button :class="{ active: theme === 'dark' }" :aria-pressed="theme === 'dark'" :disabled="changingTheme" @click="changeTheme('dark')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z" /></svg>黑夜</button></div><button @click="toggleTerminal" :class="{ active: terminalVisible }">&gt;_ 终端</button><button @click="tab = 'settings'" :class="{ active: tab === 'settings' }">连接设置</button></div>
    </header>
    <div class="manager-body">
      <!-- 侧栏仅展示真实发现的项目与扫描状态。 -->
      <aside class="project-sidebar">
        <button :class="['workspace-entry', { active: tab === 'workspace' }]" @click="tab = 'workspace'">工作台总览 <span>查看任务与服务 →</span></button>
        <div class="sidebar-heading"><span>项目资源管理器</span><b>{{ projects.length }}</b></div>
        <label class="search-field"><span>⌕</span><input v-model="search" placeholder="搜索名称或路径" aria-label="搜索项目" /></label>
        <div class="sidebar-actions"><button @click="scan" :disabled="initializing || scanPending">{{ scanPending ? '处理中…' : scanning ? '停止扫描' : '重新扫描' }}</button><button :disabled="adding" @click="addProject">{{ adding ? '选择中…' : '添加目录' }}</button></div>
        <!-- 筛选只作用于缓存清单，收藏和分组按用户保存的数据展示。 -->
        <div class="sidebar-filters"><select v-model="projectType" aria-label="项目类型筛选"><option value="all">全部类型</option><option value="node">Node</option><option value="git">Git</option><option value="docker">Docker</option></select><select v-model="groupFilter" aria-label="项目分组筛选"><option value="">全部分组</option><option v-for="group in groups" :key="group" :value="group">{{ group }}</option></select></div>
        <label class="checkbox-label favorite-filter"><input v-model="favoritesOnly" type="checkbox" />只看收藏 <small>{{ filtered.length }} 个匹配</small></label>
        <div class="scan-status" role="status"><span :class="['status-dot', { running: scanning }]"></span>{{ initializing ? '正在恢复清单' : scanning ? `扫描中 · ${scanInfo.directories} 个目录 · 已发现 ${scanInfo.found} 个` : scanInfo.cancelled ? '扫描已停止' : '项目清单已就绪' }}<small v-if="scanInfo.skipped">跳过 {{ scanInfo.skipped }} 个不可读目录</small></div>
        <div class="project-list">
          <button v-for="project in filtered" :key="project.root" :class="['project-row', { selected: project.root === selectedRoot }]" @click="select(project)">
            <span class="project-icon">{{ project.hasNode ? 'N' : project.hasGit ? 'G' : 'D' }}</span><span class="project-row-content"><strong>{{ project.favorite ? '★ ' : '' }}{{ project.name }}</strong><small :title="project.root">{{ project.root }}</small><span class="project-tags"><i v-if="project.hasGit">Git</i><i v-if="project.hasNode">{{ project.packageManager }}</i><i v-if="project.dockerfile || project.composeFile">Docker</i><i v-if="project.group">{{ project.group }}</i></span></span>
          </button>
          <div v-if="!filtered.length" class="sidebar-empty"><p>{{ scanning ? '正在寻找代码项目…' : '没有匹配的项目，可手动添加目录' }}</p><button v-if="search || projectType !== 'all' || groupFilter || favoritesOnly" @click="clearFilters">清空筛选</button></div>
        </div>
        <div class="sidebar-footer"><span>本地文件 · 本地执行</span><small :title="scanInfo.current">{{ scanInfo.current || '扫描设置可在连接设置中调整' }}</small></div>
      </aside>
      <main class="manager-main">
        <div v-if="error" class="manager-error" role="alert">{{ error }}<button @click="error = ''" aria-label="关闭错误">×</button></div>
        <!-- 各功能按需加载；根路径作为 key 防止异步结果写到另一个项目。 -->
        <div class="workspace-content">
          <workspace-panel v-if="tab === 'workspace'" :projects="projects" @open-project="openProject" />
          <settings-panel v-else-if="tab === 'settings' && settings" :settings="settings" @saved="settings = $event" @rescan="scan" />
          <template v-else-if="selected">
            <section class="project-header"><div><div class="eyebrow">PROJECT WORKSPACE</div><h1>{{ selected.name }}</h1><p>{{ selected.root }}</p></div><div><button :disabled="savingProject" :aria-pressed="selected.favorite" @click="saveProject(!selected.favorite, selected.group)">{{ selected.favorite ? '★ 已收藏' : '收藏项目' }}</button><button @click="openFolder">打开目录</button><button :disabled="refreshing || savingProject" @click="refreshProject">{{ refreshing ? '识别中…' : '重新识别' }}</button><button class="muted-button" :disabled="hiding" @click="hideProject">{{ hiding ? '隐藏中…' : '隐藏项目' }}</button></div></section>
            <nav class="project-tabs" aria-label="项目功能"><button v-for="item in tabs" :key="item.id" :class="{ active: tab === item.id }" @click="tab = item.id">{{ item.label }}</button></nav>
            <p v-if="notice" class="info-strip" role="status">{{ notice }}</p><div v-if="selected.error" class="manager-error">{{ selected.error }}</div>
            <section v-if="tab === 'overview'" class="overview-content">
              <div class="section-title"><div><h2>项目概览</h2><p>从代码到部署，在同一个工作区完成。</p></div><span class="outline-tag">本机项目</span></div>
              <div class="project-organization"><label>项目分组<input v-model="groupName" maxlength="40" placeholder="例如：前端业务、个人工具" /></label><button :disabled="savingProject || groupName === selected.group" @click="saveProject(selected.favorite)">保存分组</button><small>分组与收藏仅保存在本工具，不修改项目文件。</small></div>
              <div class="project-facts"><div><small>项目类型</small><strong>{{ selected.frameworks.join(' / ') || (selected.hasNode ? 'Node.js' : selected.hasGit ? 'Git 仓库' : 'Docker 项目') }}</strong></div><div><small>包管理器</small><strong>{{ selected.packageManager || '未检测到' }}</strong></div><div><small>Node 要求</small><strong>{{ selected.nodeRequirement || '项目未声明' }}</strong></div></div>
              <div class="feature-cards"><button @click="tab = 'git'"><span class="feature-number">01 / SOURCE</span><h3>代码与版本</h3><p>查看工作区改动、暂存文件和提交历史。</p><span>打开 Git 管理 →</span></button><button @click="tab = 'node'"><span class="feature-number">02 / RUNTIME</span><h3>运行与部署</h3><p>运行项目脚本，将构建产物部署到本机。</p><span>打开任务与部署 →</span></button><button @click="tab = 'nginx'"><span class="feature-number">03 / GATEWAY</span><h3>智能 Nginx</h3><p>填写站点参数，本地生成、校验并应用配置。</p><span>配置站点入口 →</span></button></div>
              <div v-if="selected.parentRoot" class="info-strip">所属项目：{{ selected.parentRoot }}</div>
              <div class="info-strip">Dockerfile：{{ selected.dockerfile || '未检测到' }}<br />Compose：{{ selected.composeFile || '未检测到' }}</div>
            </section>
            <git-panel v-else-if="tab === 'git'" :key="`git:${selected.root}`" :project="selected" />
            <node-panel v-else-if="tab === 'node'" :key="`node:${selected.root}`" :project="selected" />
            <docker-panel v-else-if="tab === 'docker'" :key="`docker:${selected.root}`" :project="selected" />
            <nginx-panel v-else-if="tab === 'nginx'" :key="`nginx:${selected.root}`" :project="selected" />
          </template>
          <section v-else class="empty-panel"><p>选择一个项目，或返回工作台查看运行状态。</p><div class="toolbar"><button @click="tab = 'workspace'">工作台总览</button><button @click="addProject">添加项目目录</button></div></section>
        </div>
        <terminal-dock v-if="terminalLoaded" v-show="terminalVisible" :project="selected" :active="terminalVisible" :theme="theme" @close="terminalVisible = false" />
      </main>
    </div>
    <footer class="manager-statusbar"><span :class="{ 'text-accent': scanning }">{{ scanning ? '● 正在发现项目' : '● 本机工作区' }}</span><span>{{ selected ? selected.packageManager || '代码项目' : `${projects.length} 个项目` }}</span><span>Git · Node · Docker · Nginx</span></footer>
  </div>
</template>
