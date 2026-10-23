<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerDeployment, type managerProject } from '../../utils/manager-api';
import taskList from './task-list.vue';
const props = defineProps<{ project: managerProject }>();
const error = ref('');
const busy = ref(false);
const deployment = ref<managerDeployment | null>(null);
const form = ref({ directory: '', port: 33180, host: '127.0.0.1', script: '', servicePort: 33181 });
const notice = ref('');

// 只运行 package.json 中已列出的脚本，安装依赖遵循检测到的包管理器。
async function run(script = '', install = false, service = false) {
  busy.value = true; error.value = ''; notice.value = '';
  try {
    await managerInvoke('startScript', { root: props.project.root, script, install, service, port: form.value.servicePort, host: form.value.host });
    notice.value = service ? '服务进程已启动，实际监听地址和就绪状态请查看日志。普通 Node 服务需要读取 PORT/HOST 环境变量。' : '任务已启动，退出码和输出见下方日志。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 产物目录由用户明确填写，主进程校验后创建本机 HTTP 服务。
async function deploy() {
  busy.value = true; error.value = '';
  try { deployment.value = await managerInvoke<managerDeployment>('deployStatic', { root: props.project.root, directory: form.value.directory, port: Number(form.value.port), host: form.value.host }); }
  catch (cause) {
    error.value = managerError(cause);
    // 同端口替换可能已释放旧监听，失败后重新读取实际部署状态。
    try { deployment.value = await managerInvoke<managerDeployment | null>('deploymentStatus', { root: props.project.root }); }
    catch { deployment.value = null; }
  }
  finally { busy.value = false; }
}
// 停止当前项目的静态监听，其他项目的服务不受影响。
async function stopDeployment() {
  try { await managerInvoke('stopDeployment', { root: props.project.root }); deployment.value = null; }
  catch (cause) { error.value = managerError(cause); }
}
// 打开实际部署地址，局域网模式仍用回环地址在本机验证。
async function openDeployment() {
  try { if (deployment.value) await managerInvoke('openUrl', { url: deployment.value.url }); }
  catch (cause) { error.value = managerError(cause); }
}
// 挂载时恢复主进程中仍在运行的部署，不重复启动服务。
onMounted(async () => {
  try { deployment.value = await managerInvoke<managerDeployment | null>('deploymentStatus', { root: props.project.root }); }
  catch (cause) { error.value = managerError(cause); }
});
</script>
<template>
  <section class="manager-panel"><div class="section-title"><div><h2>运行与部署</h2><p>项目脚本按真实配置执行，部署进程按项目独立管理。</p></div><span class="outline-tag">{{ project.packageManager || '非 Node 项目' }}</span></div><div v-if="error" class="manager-error" role="alert">{{ error }}</div><div v-if="notice" class="info-strip">{{ notice }}</div>
    <div class="two-columns">
      <!-- 只展示当前项目实际声明的命令。 -->
      <section class="surface-card"><div class="section-title"><h3>项目脚本</h3><button :disabled="busy || !project.hasNode" @click="run('', true)">安装依赖</button></div><div v-for="(command, name) in project.scripts" :key="name" class="script-row"><div><strong>{{ name }}</strong><code>{{ command }}</code></div><button :disabled="busy" @click="run(String(name))">运行</button></div><p v-if="!Object.keys(project.scripts).length" class="empty-copy">package.json 中没有可运行的 scripts。</p></section>
      <section class="surface-card"><h3>本机部署</h3><label>访问范围<select v-model="form.host"><option value="127.0.0.1">仅本机 · 127.0.0.1</option><option value="0.0.0.0">允许局域网 · 0.0.0.0</option></select></label><label>静态产物目录<input v-model="form.directory" placeholder="填写相对项目路径，例如 dist" /></label><label>静态服务端口<input v-model.number="form.port" type="number" min="1" max="65535" /></label><button class="primary" :disabled="busy || !form.directory" @click="deploy">{{ deployment ? '重新部署静态站点' : '部署静态站点' }}</button><div v-if="deployment" class="deployment-result"><b>● 静态服务运行中</b><button class="link-button" @click="openDeployment">{{ deployment.url }} ↗</button><small>绑定：{{ deployment.host }} · 关闭工具时停止</small><button @click="stopDeployment">停止部署</button></div><hr /><h3>Node 服务部署</h3><label>启动脚本<select v-model="form.script"><option value="" disabled>选择项目真实脚本</option><option v-for="(_, name) in project.scripts" :key="name" :value="name">{{ name }}</option></select></label><label>服务端口（PORT）<input v-model.number="form.servicePort" type="number" min="1" max="65535" /></label><button :disabled="busy || !form.script" @click="run(form.script, false, true)">启动 Node 服务</button><p class="field-help">Vite 使用明确端口参数；其他服务需读取 PORT/HOST。实际就绪状态以运行日志和访问结果为准。</p></section>
    </div><task-list :root="project.root" />
  </section>
</template>
