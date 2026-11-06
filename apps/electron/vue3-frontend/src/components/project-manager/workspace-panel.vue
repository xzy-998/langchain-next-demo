<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerHealth, type managerProject, type managerTask, type managerWorkspaceSnapshot } from '../../utils/manager-api';
const props = defineProps<{ projects: managerProject[] }>();
const emit = defineEmits<{ openProject: [root: string] }>();
const snapshot = ref<managerWorkspaceSnapshot | null>(null);
const loading = ref(false);
const error = ref('');
const checks = ref<Record<string, managerHealth>>({});
const checking = ref<string[]>([]);
let removeListener: (() => void) | undefined;
const pendingTasks = new Map<string, Omit<managerTask, 'output'>>();
let runtimeChanged = false;
let unmounted = false;
const stateLabels: Record<string, string> = { running: '运行中', stopping: '停止中', stopped: '已停止', succeeded: '成功', failed: '失败' };
// 全局状态只来自主进程快照与任务事件，不对每个磁盘项目额外请求。
const runningTasks = computed(() => snapshot.value?.tasks.filter(task => ['running', 'stopping'].includes(task.state)) || []);
// 只将明确声明服务地址且仍运行的任务展示为可检查的 Node 服务。
const services = computed(() => [
  ...(snapshot.value?.deployments || []).map(item => ({ ...item, kind: 'static', id: '', key: `static:${item.root}`, label: '静态站点' })),
  ...runningTasks.value.filter(task => task.url && task.state === 'running').map(task => ({ root: task.root, url: task.url, kind: 'task', id: task.id, key: `task:${task.id}`, label: task.label }))
]);
// 收藏区随项目元数据更新，无需重新读盘。
const favorites = computed(() => props.projects.filter(project => project.favorite));

// 系统数值按真实字节格式化，不将可用内存推断为进程内存或 CPU 使用率。
function memory(bytes: number) { return `${(bytes / 1024 ** 3).toFixed(1)} GB`; }
// 未在当前清单中的运行项目仍展示其完整来源目录。
function projectName(root: string) { return props.projects.find(project => project.root === root)?.name || root; }
// 手动刷新只读取已登记的内存状态，保留上一次快照直到请求成功。
async function refresh() {
  if (loading.value || unmounted) return;
  loading.value = true; error.value = '';
  try {
    snapshot.value = await managerInvoke<managerWorkspaceSnapshot>('workspaceSnapshot');
  }
  catch (cause) { error.value = managerError(cause); }
  finally {
    for (const task of pendingTasks.values()) receiveTask(task);
    pendingTasks.clear();
    loading.value = false;
    // 服务在请求途中发生启动或停止时只补读一次，不做后台轮询。
    if (runtimeChanged) { runtimeChanged = false; void refresh(); }
  }
}
// 更新单个任务，收到日志事件时不重复请求总览，也不存日志内容。
function receiveTask(task: Omit<managerTask, 'output'>) {
  if (!snapshot.value) return;
  const index = snapshot.value.tasks.findIndex(item => item.id === task.id);
  if (index >= 0) snapshot.value.tasks[index] = task;
  else snapshot.value.tasks.unshift(task);
}
// 检查请求由主进程从登记服务推导端口，界面不能提交任意目标 URL。
async function check(service: { root: string; kind: string; id: string; key: string }) {
  if (checking.value.includes(service.key)) return;
  checking.value.push(service.key); error.value = '';
  try { checks.value[service.key] = await managerInvoke<managerHealth>('checkService', { root: service.root, kind: service.kind, id: service.id, path: '/' }); }
  catch (cause) { error.value = managerError(cause); }
  finally { checking.value = checking.value.filter(key => key !== service.key); }
}
// 打开主进程登记的 HTTP 地址，协议由主进程再次验证。
async function openUrl(url: string) {
  try { await managerInvoke('openUrl', { url }); } catch (cause) { error.value = managerError(cause); }
}
// 挂载时同步建立订阅，避免异步读取结束后才订阅而错过卸载清理。
onMounted(() => {
  removeListener = window.projectManager?.onEvent(event => {
    if (event.type === 'runtime') {
      if (event.root) delete checks.value[`static:${event.root}`];
      if (loading.value) runtimeChanged = true;
      else void refresh();
    }
    if (event.type === 'task' && event.task) {
      const { output, ...task } = event.task;
      if (loading.value) pendingTasks.set(task.id, task);
      else receiveTask(task);
    }
  });
  void refresh();
});
// 离开总览只移除监听，不影响项目后台任务与服务。
onBeforeUnmount(() => { unmounted = true; removeListener?.(); });
</script>

<template>
  <section class="manager-panel workspace-dashboard">
    <!-- 总览显示真实运行数据，环境与项目读取均保持按需。 -->
    <div class="section-title"><div><div class="eyebrow">WORKSPACE CONTROL</div><h1>工作台总览</h1><p>项目、运行任务与本机服务，在这里集中查看。</p></div><button :disabled="loading" @click="refresh">{{ loading ? '刷新中…' : '刷新状态' }}</button></div>
    <div v-if="error" class="manager-error" role="alert">{{ error }}</div>
    <div class="dashboard-metrics"><div><small>已发现项目</small><strong>{{ projects.length }}</strong></div><div><small>运行任务</small><strong>{{ snapshot ? runningTasks.length : '—' }}</strong></div><div><small>部署站点</small><strong>{{ snapshot ? snapshot.deployments.length : '—' }}</strong></div><div><small>系统可用内存</small><strong>{{ snapshot ? memory(snapshot.system.freeMemory) : '—' }}</strong><small v-if="snapshot">共 {{ memory(snapshot.system.totalMemory) }}</small></div></div>
    <section class="surface-card"><div class="section-title"><h2>正在运行的服务</h2><small>仅本工具启动的服务 · 手动检查 HTTP 2xx</small></div>
      <div v-for="service in services" :key="service.key" class="runtime-row"><div><strong>{{ projectName(service.root) }}</strong><small>{{ service.label }}</small><button class="link-button" @click="openUrl(service.url)">{{ service.url }} ↗</button><p v-if="checks[service.key]" :class="checks[service.key].healthy ? 'text-accent' : 'text-warning'">{{ checks[service.key].healthy ? '检查通过' : '检查未通过' }} · {{ checks[service.key].statusCode ? `HTTP ${checks[service.key].statusCode}` : checks[service.key].error }} · {{ checks[service.key].latencyMs }} ms · {{ new Date(checks[service.key].checkedAt).toLocaleTimeString() }}</p></div><div class="runtime-actions"><button :disabled="checking.includes(service.key)" @click="check(service)">{{ checking.includes(service.key) ? '检查中…' : '检查健康' }}</button><button @click="emit('openProject', service.root)">管理项目</button></div></div>
      <p v-if="!snapshot && loading" class="empty-copy" role="status">正在读取服务状态…</p><p v-else-if="snapshot && !services.length" class="empty-copy">还没有运行中的服务。选择项目，在“运行与部署”发布静态站点或启动 Node 服务。</p>
    </section>
    <div class="two-columns">
      <!-- 收藏项目是全局快速入口，不需要重新执行扫描。 -->
      <section class="surface-card"><div class="section-title"><h2>收藏项目</h2><small>{{ favorites.length }} 个</small></div><button v-for="project in favorites" :key="project.root" class="favorite-project" @click="emit('openProject', project.root)"><strong>{{ project.name }}</strong><small>{{ project.group || '未分组' }} · {{ project.root }}</small></button><p v-if="!favorites.length" class="empty-copy">在项目页点击“收藏项目”，常用项目会显示在这里。</p></section>
      <section class="surface-card"><div class="section-title"><h2>最近任务</h2><small>查看项目以搜索完整日志</small></div><button v-for="task in snapshot?.tasks.slice(0, 8)" :key="task.id" class="favorite-project" @click="emit('openProject', task.root)"><strong>{{ task.label }} <span :class="['task-state', task.state]">{{ stateLabels[task.state] }}</span></strong><small>{{ projectName(task.root) }} · {{ new Date(task.startedAt).toLocaleString() }}</small></button><p v-if="snapshot && !snapshot.tasks.length" class="empty-copy">还没有执行记录。</p></section>
    </div>
    <p class="field-help">运行服务会在关闭本工具时停止；历史成功记录不会被计入当前运行状态。健康检查只确认指定路径的 HTTP 响应。</p>
  </section>
</template>
