<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { managerError, managerInvoke, type managerProject, type managerTask } from '../../utils/manager-api';
import taskList from './task-list.vue';
const props = defineProps<{ project: managerProject }>();
const form = ref({ mode: props.project.composeFile ? 'compose' : 'dockerfile', dockerfile: props.project.dockerfile, composeFile: props.project.composeFile, port: 33182, containerPort: 80, host: '127.0.0.1', directory: '' });
const error = ref('');
const busy = ref(false);
const environment = ref<{ available: boolean; output: string } | null>(null);
const preview = ref('');
const notice = ref('');
const savedFile = ref('');
const taskListRef = ref<InstanceType<typeof taskList> | null>(null);
// 产物目录改变后旧预览失效，避免把新目录保存成与页面预览不同的 Dockerfile。
watch(() => form.value.directory, () => { preview.value = ''; notice.value = ''; });

// Docker 环境检查以 daemon 实际响应为准，失败时保留原始原因。
async function checkEnvironment() {
  busy.value = true; error.value = '';
  try { environment.value = (await managerInvoke<{ docker: { available: boolean; output: string } }>('environment')).docker; }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 明确操作启动对应 Docker 任务，结果和容器日志统一进入任务区。
async function operate(action: string) {
  if (busy.value) return;
  busy.value = true; error.value = '';
  try {
    const task = await managerInvoke<managerTask>('docker', { root: props.project.root, ...form.value, action });
    taskListRef.value?.showLog(task.id);
    notice.value = 'Docker 任务已启动，请查看下方日志中的执行结果。';
  }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 无 Dockerfile 时生成明确静态产物的模板；已存在且内容不同时由主进程确认是否覆盖。
async function makePreview(save = false) {
  if (busy.value) return;
  busy.value = true; error.value = ''; notice.value = '';
  try {
    if (save) {
      const result = await managerInvoke<{ file: string; config: string; cancelled?: boolean }>('saveDockerfile', { root: props.project.root, directory: form.value.directory });
      if (result.cancelled) { notice.value = '已保留原有的 Dockerfile，未做改动。'; return; }
      form.value.dockerfile = result.file; preview.value = result.config; savedFile.value = result.file;
      notice.value = `已保存 ${result.file}，可在左侧配置中使用。`;
    } else preview.value = await managerInvoke<string>('previewDockerfile', { root: props.project.root, directory: form.value.directory });
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 进入面板后检查一次环境，用户可主动重新检测。
onMounted(checkEnvironment);
</script>
<template>
  <section class="manager-panel"><div class="section-title"><div><h2>Docker 部署</h2><p>项目独立命名，构建、容器和日志集中管理。</p></div><button :disabled="busy" @click="checkEnvironment">{{ busy ? '处理中…' : '检测环境' }}</button></div><div v-if="error" class="manager-error" role="alert">{{ error }}</div><div v-if="notice" class="info-strip" role="status">{{ notice }}</div><p v-if="busy && !environment" class="info-strip" role="status">正在检测 Docker CLI 与 daemon…</p><div v-if="environment && !environment.available" class="manager-error"><b>Docker 当前不可用</b><pre>{{ environment.output }}</pre><p>请安装或启动 Docker，再重新检测。配置预览仍可使用。</p></div><div v-else-if="environment?.available" class="info-strip">● Docker daemon 已响应</div>
    <!-- 部署参数来自项目检测或用户明确填写。 -->
    <fieldset class="deployment-fields" :disabled="busy"><div class="two-columns"><section class="surface-card"><h3>部署配置</h3><label>部署方式<select v-model="form.mode"><option value="dockerfile">Dockerfile</option><option value="compose">Compose</option></select></label><label v-if="form.mode === 'dockerfile'">Dockerfile 路径<input v-model="form.dockerfile" placeholder="项目内的 Dockerfile 路径" /></label><label v-else>Compose 路径<input v-model="form.composeFile" placeholder="项目内的 Compose 文件路径" /></label><template v-if="form.mode === 'dockerfile'"><div class="form-row"><label>主机端口<input v-model.number="form.port" type="number" /></label><label>容器端口<input v-model.number="form.containerPort" type="number" /></label></div><label>访问范围<select v-model="form.host"><option value="127.0.0.1">仅本机</option><option value="0.0.0.0">允许局域网</option></select></label></template><p v-else class="field-help">Compose 服务端口沿用文件中明确声明的配置；本工具使用独立项目名。</p><div class="toolbar"><button :disabled="busy || !environment?.available" @click="operate('build')">构建镜像</button><button class="primary" :disabled="busy || !environment?.available" @click="operate('start')">启动部署</button><button :disabled="busy || !environment?.available" @click="operate('stop')">停止部署</button></div><div class="toolbar"><button :disabled="busy || !environment?.available" @click="operate('status')">容器状态</button><button :disabled="busy || !environment?.available" @click="operate('logs')">读取容器日志</button></div></section><section class="surface-card"><h3>静态站点 Dockerfile</h3><p class="field-help">没有 Docker 配置时，先构建 Vue 项目，再指定真实产物目录生成模板。</p><label>静态产物目录<input v-model="form.directory" placeholder="例如 dist" /></label><div class="toolbar"><button :disabled="busy || !form.directory" @click="makePreview()">预览配置</button><button :disabled="busy || !preview || !!savedFile" @click="makePreview(true)">保存到 .local-manager</button></div><pre v-if="preview" class="code-preview">{{ preview }}</pre><p class="field-help">此模板用于静态站点；Vue history 路由可通过智能 Nginx 配置生成对应网关。</p></section></div></fieldset><task-list ref="taskListRef" :root="project.root" />
  </section>
</template>
