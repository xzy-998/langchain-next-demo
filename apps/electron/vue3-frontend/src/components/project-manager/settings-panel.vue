<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerSettings } from '../../utils/manager-api';
const props = defineProps<{ settings: managerSettings }>();
const emit = defineEmits<{ saved: [settings: managerSettings]; rescan: [] }>();
const form = ref({ roots: props.settings.scanRoots.join('\n'), baseUrl: props.settings.model.baseUrl, model: props.settings.model.model, apiKey: '', clearKey: false });
const savedKey = ref(props.settings.model.hasKey);
const savedRoots = ref(props.settings.scanRoots);
const error = ref('');
const result = ref('');
const busy = ref(false);
const detecting = ref(false);
const choosing = ref(false);
const environment = ref<{ git: { available: boolean; output: string }; node: { available: boolean; output: string }; docker: { available: boolean; output: string }; secureStorage: boolean; dataDirectory: string } | null>(null);
// 保存的扫描范围与输入框不一致时提供立即重新扫描入口，形成保存即生效的闭环。
const rootsChanged = computed(() => {
  const next = form.value.roots.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
  return next.join('\n') !== savedRoots.value.join('\n');
});
// 设置按明确字段保存，空 Key 保留原值，清除通过独立勾选表示。
async function save() {
  if (busy.value) return;
  busy.value = true; error.value = ''; result.value = '';
  try {
    const settings = await managerInvoke<managerSettings>('saveSettings', { scanRoots: form.value.roots.split(/\r?\n/).map(value => value.trim()).filter(Boolean), baseUrl: form.value.baseUrl, model: form.value.model, apiKey: form.value.apiKey, clearKey: form.value.clearKey });
    savedKey.value = settings.model.hasKey; form.value.apiKey = ''; form.value.clearKey = false;
    savedRoots.value = settings.scanRoots;
    emit('saved', settings); result.value = rootsChanged.value ? '设置已保存。扫描目录已变更，可立即重新扫描。' : '设置已保存。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 通知外层立即发起新一轮扫描，无需回到侧栏寻找按钮。
function rescanNow() { result.value = '已开始重新扫描，可在侧栏查看进度。'; emit('rescan'); }
// 目录通过系统对话框选择并追加，不以网页输入替代授权。
async function addRoot() {
  if (choosing.value || busy.value) return;
  choosing.value = true; error.value = '';
  try {
    const root = await managerInvoke<string>('chooseDirectory');
    if (root && !form.value.roots.split(/\r?\n/).some(value => value.trim() === root)) form.value.roots = `${form.value.roots}\n${root}`.trim();
  }
  catch (cause) { error.value = managerError(cause); }
  finally { choosing.value = false; }
}
// 工具与 daemon 就绪分别检测，未安装时显示实际执行错误。
async function checkEnvironment() {
  if (detecting.value) return;
  detecting.value = true; error.value = '';
  try { environment.value = await managerInvoke('environment'); }
  catch (cause) { error.value = managerError(cause); }
  finally { detecting.value = false; }
}
// 进入全局设置后才检查工具环境，避免阻塞项目清单首屏。
onMounted(checkEnvironment);
</script>
<template>
  <section class="manager-panel settings-panel"><div class="section-title"><div><div class="eyebrow">WORKSPACE SETTINGS</div><h1>连接与环境</h1><p>扫描范围、可选 AI 连接与本机工具状态。</p></div><button :disabled="detecting" @click="checkEnvironment">{{ detecting ? '检测中…' : '重新检测' }}</button></div><div v-if="error" class="manager-error" role="alert">{{ error }}</div><div v-if="result" class="info-strip">{{ result }}<button v-if="rootsChanged" style="margin-left:10px" :disabled="busy" @click="rescanNow">立即重新扫描</button></div>
    <!-- 模型仅用于可选 AI 增强，本地生成不依赖此设置，保存后不回传 Key。 -->
    <fieldset class="deployment-fields" :disabled="busy || choosing"><div class="two-columns"><section class="surface-card"><div class="section-title"><h3>项目扫描范围</h3><button :disabled="choosing" @click="addRoot">{{ choosing ? '选择中…' : '选择目录' }}</button></div><label>扫描根目录（每行一个绝对路径）<textarea v-model="form.roots" rows="7" spellcheck="false" /></label><p class="field-help">默认发现本地固定磁盘，跳过系统、依赖、缓存和链接目录。可缩小范围，减少无关目录遍历。</p></section><section class="surface-card"><h3>AI 增强连接（可选）</h3><label>兼容接口 Base URL<input v-model="form.baseUrl" placeholder="填写包含版本路径的完整地址，例如 …/v1" /></label><label>模型名称<input v-model="form.model" placeholder="填写服务支持的实际模型名" /></label><label>API Key<input v-model="form.apiKey" type="password" autocomplete="new-password" :placeholder="savedKey ? '已加密保存；留空保留原值' : '输入模型服务 Key'" /></label><label v-if="savedKey" class="checkbox-label"><input v-model="form.clearKey" type="checkbox" />清除已保存的 Key</label><p class="field-help">本地生成无需填写。仅主动使用 AI 增强时才调用此连接；Key 由操作系统加密保存，不写入项目或日志。</p></section></div></fieldset><button class="primary" :disabled="busy || choosing" @click="save">{{ busy ? '保存中…' : '保存设置' }}</button><p v-if="detecting" class="field-help" role="status">正在检测本机工具，您可以继续填写并保存设置。</p>
    <!-- 状态直接来自本机实际执行结果。 -->
    <section v-if="environment" class="surface-card environment-card"><h3>本机环境</h3><div v-for="name in (['git', 'node', 'docker'] as const)" :key="name" class="environment-row"><strong>{{ name === 'git' ? 'Git' : name === 'node' ? 'Node.js' : 'Docker daemon' }}</strong><span :class="environment[name].available ? 'text-accent' : 'text-warning'">{{ environment[name].available ? '可用' : '不可用' }}</span><pre>{{ environment[name].output }}</pre></div><p>系统加密存储：{{ environment.secureStorage ? '可用' : '不可用' }}</p><p class="field-help">用户数据目录：{{ environment.dataDirectory }}</p></section>
  </section>
</template>
