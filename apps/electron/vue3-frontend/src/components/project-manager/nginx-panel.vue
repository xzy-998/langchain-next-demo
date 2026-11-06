<script setup lang="ts">
import { ref, watch } from 'vue';
import { managerError, managerInvoke, type managerProject } from '../../utils/manager-api';
const props = defineProps<{ project: managerProject }>();
const form = ref({ description: '', mode: 'static', serverName: '', port: 8080, directory: '', upstream: '', historyFallback: false, gzip: false, cacheStatic: false, websocket: false, tls: false, certificate: '', certificateKey: '', executable: 'nginx', prefix: '', target: '' });
const config = ref('');
const explanation = ref('');
const error = ref('');
const result = ref('');
const busy = ref(false);
const checked = ref(false);
const operation = ref('');

// 任何配置内容或参数变化都会使上一次语法校验失效。
watch([form, config], () => { checked.value = false; result.value = ''; }, { deep: true, flush: 'sync' });

// 默认按表单本地生成，只有主动选择 AI 增强时才发送当前草稿和增强需求。
async function generate(source: 'local' | 'ai' = 'local') {
  if (busy.value) return;
  operation.value = source === 'ai' ? '正在增强草稿…' : '正在生成配置…';
  busy.value = true; error.value = ''; result.value = '';
  try {
    const value = await managerInvoke<{ config: string; explanation: string }>(source === 'ai' ? 'enhanceNginx' : 'generateNginx', { root: props.project.root, ...form.value, ...(source === 'ai' ? { config: config.value } : {}) });
    config.value = value.config; explanation.value = source === 'ai' ? `AI 增强：${value.explanation}` : value.explanation;
    result.value = '草稿已生成，可以编辑、复制或导出；应用前请执行真实语法检查。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 编辑后的当前内容必须经过真实 Nginx 校验，失败保持不可应用状态。
async function check() {
  operation.value = '正在执行 Nginx 语法检查…';
  busy.value = true; checked.value = false; error.value = ''; result.value = '';
  try {
    const value = await managerInvoke<{ valid: boolean; output: string }>('checkNginx', { root: props.project.root, ...form.value, config: config.value });
    checked.value = value.valid; result.value = value.output;
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 主进程在用户确认后重新校验、备份并写入；可单独选择是否重载。
async function apply(reload = false) {
  operation.value = reload ? '正在写入并重载…' : '正在备份写入…';
  busy.value = true; error.value = '';
  try {
    const value = await managerInvoke<{ cancelled?: boolean; target?: string; backup?: string; reloaded?: boolean }>('applyNginx', { root: props.project.root, ...form.value, config: config.value, reload });
    result.value = value.cancelled ? '操作已取消' : `已写入 ${value.target}\n备份：${value.backup || '原文件不存在'}\n${value.reloaded ? '重载命令已成功执行' : '未执行重载'}`;
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 导出仅保存草稿，不表示部署完成或通过语法检查。
async function exportConfig() {
  if (busy.value) return;
  busy.value = true; error.value = ''; operation.value = '请选择草稿导出位置…';
  try { const file = await managerInvoke<string>('exportNginx', { root: props.project.root, config: config.value }); if (file) result.value = `草稿已导出：${file}`; }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}
// 用户主动复制当前草稿，剪贴板失败时显示具体反馈。
async function copy() {
  error.value = '';
  try { await navigator.clipboard.writeText(config.value); result.value = '已复制当前草稿'; }
  catch (cause) { error.value = managerError(cause); }
}
</script>
<template>
  <section class="manager-panel"><div class="section-title"><div><h2>智能 Nginx</h2><p>填写参数 → 本地生成 → 真实校验 → 备份应用。</p></div><span class="outline-tag">默认本地生成 · 无需模型</span></div><div v-if="error" class="manager-error" role="alert">{{ error }}</div><p v-if="busy" class="info-strip" role="status">{{ operation }}</p>
    <div class="nginx-workspace">
      <!-- 明确站点参数，不猜测域名、证书、产物和上游。 -->
      <section class="surface-card"><h3>站点参数</h3>
        <label>站点类型<select v-model="form.mode" :disabled="busy"><option value="static">静态站点</option><option value="proxy">反向代理</option></select></label>
        <label>域名 / server_name<input v-model="form.serverName" :disabled="busy" placeholder="填写实际域名或 localhost" /></label>
        <label>监听端口<input v-model.number="form.port" :disabled="busy" type="number" /></label>
        <label v-if="form.mode === 'static'">静态目录（绝对路径）<input v-model="form.directory" :disabled="busy" placeholder="填写构建产物的实际绝对路径" /></label><label v-else>上游地址<input v-model="form.upstream" :disabled="busy" placeholder="例如 http://127.0.0.1:3000" /></label>
        <!-- 常用选项仅在明确勾选时加入本地配置。 -->
        <label v-if="form.mode === 'static'" class="checkbox-label"><input v-model="form.historyFallback" :disabled="busy" type="checkbox" />Vue history 路由回退</label>
        <label v-if="form.mode === 'static'" class="checkbox-label"><input v-model="form.cacheStatic" :disabled="busy" type="checkbox" />静态资源缓存一天</label>
        <label v-if="form.mode === 'proxy'" class="checkbox-label"><input v-model="form.websocket" :disabled="busy" type="checkbox" />支持 WebSocket</label>
        <label class="checkbox-label"><input v-model="form.gzip" :disabled="busy" type="checkbox" />启用 gzip 压缩</label>
        <label class="checkbox-label"><input v-model="form.tls" :disabled="busy" type="checkbox" />启用 HTTPS</label><template v-if="form.tls"><label>证书路径<input v-model="form.certificate" :disabled="busy" /></label><label>私钥路径<input v-model="form.certificateKey" :disabled="busy" /></label></template>
        <button class="primary full-width" :disabled="busy" @click="generate()">{{ busy ? '处理中…' : '本地生成配置 →' }}</button>
        <p class="field-help">无需配置模型，不调用网络服务。按站点参数和勾选项生成完整草稿；缺少必填参数时会提示补充。</p>
        <!-- AI 独立折叠，只有用户明确增强当前草稿时才调用模型。 -->
        <details class="nginx-runtime"><summary>AI 增强（可选）</summary><label>增强需求<textarea v-model="form.description" :disabled="busy" rows="3" placeholder="描述本地选项未覆盖的需求，例如增加连接超时设置。" /></label><button class="full-width" :disabled="busy || !config || !form.description.trim()" @click="generate('ai')">AI 增强当前草稿</button><p class="field-help">先生成本地草稿，再填写增强需求。仅此功能需要在连接设置中配置模型；AI 失败会保留当前草稿。</p></details>
      </section>
      <!-- 草稿始终可审阅、编辑；校验成功后才开放写入。 -->
      <section class="nginx-editor"><div class="editor-caption"><span>nginx.conf</span><span :class="{ 'text-accent': checked }">{{ checked ? '● 当前内容校验通过' : '待真实语法校验' }}</span></div><textarea v-model="config" :disabled="busy" spellcheck="false" aria-label="Nginx 配置草稿" placeholder="生成的配置会显示在这里，也可以粘贴已有配置进行检查。" /><div class="toolbar"><button :disabled="!config || busy" @click="copy">复制</button><button :disabled="!config || busy" @click="exportConfig">导出草稿</button></div><p v-if="explanation" class="info-strip">{{ explanation }}</p><details class="nginx-runtime" open><summary>本机 Nginx 校验与应用</summary><label>Nginx 可执行文件<input v-model="form.executable" :disabled="busy" placeholder="nginx 或 nginx.exe 的完整路径" /></label><label>Nginx 安装目录（prefix）<input v-model="form.prefix" :disabled="busy" placeholder="必须是已存在的实际目录" /></label><label>目标配置文件（绝对路径）<input v-model="form.target" :disabled="busy" placeholder="写入前会自动备份已有配置" /></label><div class="toolbar"><button :disabled="!config || busy" @click="check">语法检查 -t</button><button :disabled="!checked || busy || !form.target" @click="apply()">备份并写入</button><button class="primary" :disabled="!checked || busy || !form.target" @click="apply(true)">写入并重载</button></div></details><pre v-if="result" class="command-output">{{ result }}</pre></section>
    </div>
  </section>
</template>
