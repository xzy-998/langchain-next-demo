<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerDeployment, type managerDeploymentRecord, type managerDeploymentWorkspace, type managerHealth, type managerProject, type managerTask } from '../../utils/manager-api';
import taskList from './task-list.vue';
import workflowPanel from './workflow-panel.vue';
const props = defineProps<{ project: managerProject }>();
const error = ref('');
const busy = ref(false);
const deployment = ref<managerDeployment | null>(null);
const history = ref<managerDeploymentRecord[]>([]);
const form = ref({ directory: '', port: 33180, host: '127.0.0.1', buildScript: '', script: '', servicePort: 33181 });
const notice = ref('');
const health = ref<managerHealth | null>(null);
const checking = ref(false);
const loading = ref(true);
const taskListRef = ref<InstanceType<typeof taskList> | null>(null);
const historyLabels: Record<string, string> = { building: '构建中', deploying: '发布中', succeeded: '成功', failed: '失败' };
let removeListener: (() => void) | undefined;

// 流程步骤按明确任务标识定位下方日志，历史日志不存在时由日志面板提示。
function showWorkflowLog(id: string) { taskListRef.value?.showLog(id); }

// 提交前校验端口，输入框被清空或越界时立即给出中文提示，不浪费一次往返。
function assertPort(value: number | string, label: string) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535 || String(port).startsWith('517')) throw new Error(`${label}必须是 1-65535 的整数，且不能以 517 开头`);
  return port;
}

// 只运行 package.json 中已列出的脚本，安装依赖遵循检测到的包管理器。
async function run(script = '', install = false, service = false) {
  if (busy.value) return;
  busy.value = true; error.value = ''; notice.value = '';
  try {
    if (service) assertPort(form.value.servicePort, '服务端口');
    const task = await managerInvoke<managerTask>('startScript', { root: props.project.root, script, install, service, port: form.value.servicePort, host: form.value.host });
    taskListRef.value?.showLog(task.id);
    notice.value = service ? '服务进程已启动，实际监听地址和就绪状态请查看日志。普通 Node 服务需要读取 PORT/HOST 环境变量。' : '任务已启动，退出码和输出见下方日志。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 方案只包含静态发布的四个明确字段，不把服务表单或临时 UI 状态一起保存。
function profile() { return { directory: form.value.directory, port: Number(form.value.port), host: form.value.host, buildScript: form.value.buildScript }; }
// 保存方案不会执行构建或启动服务，切回项目时恢复明确填写的值。
async function saveProfile() {
  busy.value = true; error.value = ''; notice.value = '';
  try { await managerInvoke('saveDeploymentProfile', { root: props.project.root, profile: profile() }); notice.value = '部署方案已保存，重新打开项目后仍可使用。'; }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 部署流程及任务由主进程持有，刷新面板只读取结果，不重新启动。
async function refreshWorkspace(restoreProfile = false) {
  const workspace = await managerInvoke<managerDeploymentWorkspace>('deploymentWorkspace', { root: props.project.root });
  deployment.value = workspace.deployment; history.value = workspace.history;
  if (restoreProfile && workspace.profile) Object.assign(form.value, workspace.profile);
}
// 一键发布必须等待真实构建成功；直接发布由用户明确选择跳过构建。
async function deploy(skipBuild = false) {
  busy.value = true; error.value = ''; notice.value = ''; health.value = null;
  try {
    assertPort(form.value.port, '静态服务端口');
    deployment.value = await managerInvoke<managerDeployment>('deployProject', { root: props.project.root, profile: profile(), skipBuild });
    notice.value = '静态服务已发布，可检查 HTTP 响应或打开地址查看效果。';
  }
  catch (cause) {
    error.value = managerError(cause);
  }
  finally {
    try { await refreshWorkspace(); } catch (cause) { error.value = managerError(cause); }
    busy.value = false;
  }
}
// 停止当前项目的静态监听，其他项目的服务不受影响。
async function stopDeployment() {
  busy.value = true; error.value = ''; notice.value = '';
  try { await managerInvoke('stopDeployment', { root: props.project.root }); deployment.value = null; health.value = null; notice.value = '静态服务已停止。'; }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 检查当前静态监听，HTTP 2xx 才显示通过，不将启动成功当成就绪。
async function checkDeployment() {
  checking.value = true; error.value = '';
  try { health.value = await managerInvoke<managerHealth>('checkService', { root: props.project.root, kind: 'static', path: '/' }); }
  catch (cause) { error.value = managerError(cause); }
  finally { checking.value = false; }
}
// 复用历史仅填入表单，必须再次点击发布才会运行。
function reuse(record: managerDeploymentRecord) { Object.assign(form.value, record.profile); notice.value = '已填入这次部署的参数，请检查后再发布。'; }
// 打开实际部署地址，局域网模式仍用回环地址在本机验证。
async function openDeployment() {
  try { if (deployment.value) await managerInvoke('openUrl', { url: deployment.value.url }); }
  catch (cause) { error.value = managerError(cause); }
}
// 初次读取恢复方案；离开后返回时通过运行事件接收仍在后台执行的发布结果。
onMounted(() => {
  removeListener = window.projectManager?.onEvent(event => {
    if (event.type === 'runtime' && event.root === props.project.root && !busy.value) {
      void refreshWorkspace().catch(cause => { error.value = managerError(cause); });
    }
  });
  void refreshWorkspace(true).catch(cause => { error.value = managerError(cause); }).finally(() => { loading.value = false; });
});
// 项目面板卸载只移除运行状态订阅，后台发布仍由主进程完成。
onBeforeUnmount(() => removeListener?.());
</script>
<template>
  <section class="manager-panel"><div class="section-title"><div><h2>运行与部署</h2><p>项目脚本按真实配置执行，部署进程按项目独立管理。</p></div><span class="outline-tag">{{ project.packageManager || '非 Node 项目' }}</span></div><div v-if="error" class="manager-error" role="alert">{{ error }}</div><div v-if="notice" class="info-strip">{{ notice }}</div>
    <div class="two-columns">
      <!-- 只展示当前项目实际声明的命令。 -->
      <section class="surface-card"><div class="section-title"><h3>项目脚本</h3><button :disabled="busy || !project.hasNode" @click="run('', true)">安装依赖</button></div><div v-for="(command, name) in project.scripts" :key="name" class="script-row"><div><strong>{{ name }}</strong><code>{{ command }}</code></div><button :disabled="busy" @click="run(String(name))">运行</button></div><p v-if="!Object.keys(project.scripts).length" class="empty-copy">package.json 中没有可运行的 scripts。</p></section>
      <!-- 部署方案、构建和直接发布分开，保存动作不会启动服务。 -->
      <section class="surface-card"><h3>本机部署</h3><fieldset class="deployment-fields" :disabled="busy || loading"><label>访问范围<select v-model="form.host"><option value="127.0.0.1">仅本机 · 127.0.0.1</option><option value="0.0.0.0">允许局域网 · 0.0.0.0</option></select></label><label>静态产物目录<input v-model="form.directory" placeholder="填写相对项目路径，例如 dist" /></label><label>静态服务端口<input v-model.number="form.port" type="number" min="1" max="65535" /></label><label>构建脚本<select v-model="form.buildScript"><option value="">不构建，使用现有产物</option><option v-for="(_, name) in project.scripts" :key="name" :value="name">{{ name }}</option></select></label><div class="toolbar"><button class="primary" :disabled="!form.directory || !form.buildScript" @click="deploy(false)">构建并部署</button><button :disabled="!form.directory" @click="deploy(true)">直接部署产物</button><button :disabled="!form.directory" @click="saveProfile">保存方案</button></div></fieldset><p v-if="busy" class="field-help" role="status">操作进行中；构建输出见下方任务日志。</p><div v-if="deployment" class="deployment-result"><b>● 静态服务运行中</b><button class="link-button" @click="openDeployment">{{ deployment.url }} ↗</button><small>绑定：{{ deployment.host }} · 关闭工具时停止</small><small v-if="deployment.lanUrls?.length" :title="deployment.lanUrls.join('\n')">局域网访问：{{ deployment.lanUrls.join(' · ') }}</small><div class="toolbar"><button :disabled="checking || busy" @click="checkDeployment">{{ checking ? '检查中…' : '检查健康' }}</button><button :disabled="busy" @click="stopDeployment">停止部署</button></div><p v-if="health" class="field-help">{{ health.healthy ? '检查通过' : '检查未通过' }} · {{ health.statusCode ? `HTTP ${health.statusCode}` : health.error }} · {{ health.latencyMs }} ms · {{ new Date(health.checkedAt).toLocaleTimeString() }}</p></div><hr /><h3>Node 服务部署</h3><label>启动脚本<select v-model="form.script"><option value="" disabled>选择项目真实脚本</option><option v-for="(_, name) in project.scripts" :key="name" :value="name">{{ name }}</option></select></label><label>服务端口（PORT）<input v-model.number="form.servicePort" type="number" min="1" max="65535" /></label><button :disabled="busy || loading || !form.script" @click="run(form.script, false, true)">启动 Node 服务</button><p class="field-help">Vite 使用明确端口参数；其他服务需读取 PORT/HOST。启动后可在“工作台总览”检查实际 HTTP 响应。</p></section>
    </div><workflow-panel :project="project" @show-log="showWorkflowLog" /><task-list ref="taskListRef" :root="project.root" />
    <!-- 历史记录不代表站点仍运行，复用只填参数，不声称恢复旧构建。 -->
    <section class="surface-card deployment-history"><div class="section-title"><div><h3>部署历史</h3><p>保留最近 30 次发布记录；复用参数会重新发布当前产物。</p></div><small>{{ history.length }} 次</small></div><div v-for="record in history" :key="record.id" class="history-row"><div><strong :class="['task-state', record.state]">{{ historyLabels[record.state] }}</strong><span>{{ record.buildSkipped ? '直接部署' : `构建 ${record.profile.buildScript}` }} · {{ record.profile.directory }} · :{{ record.profile.port }}</span><small>{{ new Date(record.startedAt).toLocaleString() }}{{ record.finishedAt ? ` → ${new Date(record.finishedAt).toLocaleTimeString()}` : '' }}</small><p v-if="record.error" class="text-warning">{{ record.error }}</p></div><button :disabled="busy || loading" @click="reuse(record)">复用参数</button></div><p v-if="!history.length" class="empty-copy">发布后会记录开始时间、构建结果及失败原因。应用重启后历史仍保留。</p></section>
  </section>
</template>
