<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerProject, type managerWorkflow, type managerWorkflowRecord, type managerWorkflowWorkspace } from '../../utils/manager-api';

const props = defineProps<{ project: managerProject }>();
const emit = defineEmits<{ showLog: [id: string] }>();
const workflows = ref<managerWorkflow[]>([]);
const history = ref<managerWorkflowRecord[]>([]);
const form = ref({ name: '', scripts: [''] });
const editingId = ref('');
const editing = ref(false);
const selectedId = ref('');
const loading = ref(true);
const busy = ref(false);
const error = ref('');
const notice = ref('');
const deletingId = ref('');
let removeListener: (() => void) | undefined;
let unmounted = false;
// 状态同时显示文字和颜色，跳过步骤不代表执行成功。
const labels: Record<string, string> = { pending: '等待执行', running: '运行中', stopping: '停止中', succeeded: '成功', failed: '失败', stopped: '已停止', skipped: '已跳过' };
// 只展示项目明确声明的脚本，已经删除的旧脚本会标记为不可用。
const scriptNames = computed(() => Object.keys(props.project.scripts));
// 同项目只允许一个活动流程，运行中的方案锁定编辑与删除。
const active = computed(() => history.value.find(record => ['running', 'stopping'].includes(record.state)));
// 选中记录不会被其他流程事件抢占，未选择时默认展示最近记录。
const selected = computed(() => history.value.find(record => record.id === selectedId.value) || history.value[0]);
// 名称和步骤完整后才启用保存，后端仍会重新验证真实脚本。
const canSave = computed(() => Boolean(form.value.name.trim()) && form.value.scripts.every(script => scriptNames.value.includes(script)));

// 仅接收当前项目单次记录的更新，限制列表长度并保留正在查看的历史。
function receiveRecord(record: managerWorkflowRecord) {
  const index = history.value.findIndex(item => item.id === record.id);
  if (index < 0) history.value.unshift(record);
  else history.value[index] = record;
  history.value = history.value.slice(0, 30);
}

// 新建和编辑都复制明确字段，未保存的输入不会改变已存流程。
function edit(workflow?: managerWorkflow) {
  deletingId.value = '';
  editingId.value = workflow?.id || '';
  form.value = workflow ? { name: workflow.name, scripts: [...workflow.scripts] } : { name: '', scripts: [''] };
  editing.value = true; error.value = ''; notice.value = '';
}

// 上下移动只调整步骤顺序，允许同一脚本在流程中多次使用。
function moveStep(index: number, direction: number) {
  const target = index + direction;
  if (target < 0 || target >= form.value.scripts.length) return;
  const script = form.value.scripts[index]!;
  form.value.scripts.splice(index, 1);
  form.value.scripts.splice(target, 0, script);
}

// 保存只更新方案，不执行命令；执行仍须点击流程的运行按钮。
async function saveWorkflow() {
  busy.value = true; error.value = ''; notice.value = '';
  try {
    const workflow = { ...form.value, ...(editingId.value ? { id: editingId.value } : {}) };
    const saved = await managerInvoke<managerWorkflow>('saveWorkflow', { root: props.project.root, workflow });
    const index = workflows.value.findIndex(item => item.id === saved.id);
    if (index < 0) workflows.value.push(saved);
    else workflows.value[index] = saved;
    editing.value = false; notice.value = '流程已保存，点击运行后按步骤依次执行。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}

// 删除方案保留已有运行记录，运行中的方案由主进程拒绝删除。
async function deleteWorkflow(workflow: managerWorkflow) {
  if (busy.value) return;
  busy.value = true; error.value = ''; notice.value = '';
  try {
    await managerInvoke('deleteWorkflow', { root: props.project.root, id: workflow.id });
    workflows.value = workflows.value.filter(item => item.id !== workflow.id);
    if (editingId.value === workflow.id) editing.value = false;
    deletingId.value = '';
    notice.value = '流程方案已删除，已有运行记录保留。';
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}

// 启动返回运行标识，后续执行由主进程持有，切页不会中断流程。
async function runWorkflow(workflow: managerWorkflow) {
  busy.value = true; error.value = ''; notice.value = '';
  try {
    const record = await managerInvoke<managerWorkflowRecord>('runWorkflow', { root: props.project.root, id: workflow.id });
    // 事件可能先于 IPC 返回到达，仅当本地尚无这条记录时插入初始快照。
    if (!history.value.some(item => item.id === record.id)) receiveRecord(record);
    selectedId.value = record.id;
  } catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}

// 只停止选中运行记录的当前步骤，等待真实退出事件再展示已停止。
async function stopWorkflow(record: managerWorkflowRecord) {
  busy.value = true; error.value = '';
  try { await managerInvoke('stopWorkflow', { root: props.project.root, id: record.id }); }
  catch (cause) { error.value = managerError(cause); }
  finally { busy.value = false; }
}

// 读取一次快照期间先缓存已订阅的增量，随后按原顺序合并，避免旧快照覆盖新状态。
onMounted(async () => {
  const pending: managerWorkflowRecord[] = [];
  removeListener = window.projectManager?.onEvent(event => {
    if (event.type !== 'workflow' || event.root !== props.project.root || !event.record) return;
    if (loading.value) pending.push(event.record);
    else receiveRecord(event.record);
  });
  try {
    const workspace = await managerInvoke<managerWorkflowWorkspace>('workflowWorkspace', { root: props.project.root });
    if (unmounted) return;
    workflows.value = workspace.workflows; history.value = workspace.history;
    for (const record of pending) receiveRecord(record);
  } catch (cause) { error.value = managerError(cause); }
  finally { loading.value = false; }
});
// 离开项目仅解除订阅，不停止主进程中的流程；异步返回不会写入已卸载面板。
onBeforeUnmount(() => { unmounted = true; removeListener?.(); });
</script>

<template>
  <!-- 项目专用流程：保存真实脚本的有序步骤，状态与命令日志分开展示。 -->
  <section class="surface-card workflow-panel" aria-label="任务流程">
    <div class="section-title"><div><h3>任务流程</h3><p>检查、测试、构建按顺序执行，任一步失败即停止。</p></div><button :disabled="loading || busy || !scriptNames.length || workflows.length >= 20" @click="edit()">＋ 新建流程</button></div>
    <div v-if="error" class="manager-error" role="alert">{{ error }}</div>
    <p v-if="notice" class="info-strip" role="status">{{ notice }}</p>
    <p v-if="loading" class="empty-copy" role="status">正在读取项目流程…</p>
    <!-- 编辑器只初始化名称和步骤，不提供任意 shell 命令输入。 -->
    <form v-if="editing" class="workflow-editor" @submit.prevent="saveWorkflow">
      <fieldset class="deployment-fields" :disabled="busy || active?.workflowId === editingId">
        <label>流程名称<input v-model="form.name" maxlength="40" placeholder="例如：检查并构建" required /></label>
        <div v-for="(_, index) in form.scripts" :key="index" class="workflow-step-editor">
          <label>第 {{ index + 1 }} 步<select v-model="form.scripts[index]" required><option value="" disabled>选择项目脚本</option><option v-if="form.scripts[index] && !scriptNames.includes(form.scripts[index]!)" :value="form.scripts[index]" disabled>{{ form.scripts[index] }}（已不存在）</option><option v-for="script in scriptNames" :key="script" :value="script">{{ script }}</option></select></label>
          <div class="workflow-step-actions"><button type="button" :disabled="index === 0" :aria-label="`上移第 ${index + 1} 步`" @click="moveStep(index, -1)">↑</button><button type="button" :disabled="index === form.scripts.length - 1" :aria-label="`下移第 ${index + 1} 步`" @click="moveStep(index, 1)">↓</button><button type="button" :disabled="form.scripts.length === 1" :aria-label="`移除第 ${index + 1} 步`" @click="form.scripts.splice(index, 1)">移除</button></div>
        </div>
        <div class="toolbar"><button type="button" :disabled="form.scripts.length >= 12" @click="form.scripts.push('')">添加步骤</button><button type="submit" class="primary" :disabled="!canSave">保存流程</button></div>
      </fieldset>
      <button type="button" :disabled="busy" @click="editing = false">取消编辑</button>
    </form>
    <!-- 每个方案可独立执行；运行中锁定方案，停止不会影响其他项目。 -->
    <div v-for="workflow in workflows" :key="workflow.id" class="workflow-profile">
      <div><strong>{{ workflow.name }}</strong><code>{{ workflow.scripts.join(' → ') }}</code><small v-if="workflow.scripts.some(script => !scriptNames.includes(script))" class="text-warning">脚本已变化，请编辑流程后再运行。</small></div>
      <div class="toolbar"><template v-if="deletingId === workflow.id"><span class="field-help">删除方案，保留运行记录？</span><button :disabled="busy || active?.workflowId === workflow.id" @click="deleteWorkflow(workflow)">确认删除</button><button :disabled="busy" @click="deletingId = ''">取消</button></template><template v-else><button class="primary" :disabled="busy || !!active || workflow.scripts.some(script => !scriptNames.includes(script))" @click="runWorkflow(workflow)">运行流程</button><button :disabled="busy || active?.workflowId === workflow.id" @click="edit(workflow)">编辑</button><button :disabled="busy || active?.workflowId === workflow.id" @click="deletingId = workflow.id">删除</button></template></div>
    </div>
    <p v-if="!loading && !workflows.length && !editing" class="empty-copy">{{ scriptNames.length ? '尚未保存流程。选择现有项目脚本，组合常用的检查与构建步骤。' : '此项目没有可编排的脚本。' }}</p>
    <!-- 当前记录提供精确任务日志入口；应用重启后不存在的任务不伪造日志。 -->
    <div v-if="selected" class="workflow-detail">
      <div class="section-title"><div><h3>{{ selected.name }} <span :class="['task-state', selected.state]">{{ labels[selected.state] }}</span></h3><p>{{ new Date(selected.startedAt).toLocaleString() }}{{ selected.finishedAt ? ` → ${new Date(selected.finishedAt).toLocaleTimeString()}` : '' }}</p></div><button v-if="['running', 'stopping'].includes(selected.state)" :disabled="busy || selected.state === 'stopping'" @click="stopWorkflow(selected)">{{ selected.state === 'stopping' ? '正在停止…' : '停止流程' }}</button></div>
      <p v-if="selected.error" class="manager-error">{{ selected.error }}</p>
      <ol class="workflow-steps"><li v-for="(step, index) in selected.steps" :key="index"><div><strong>{{ step.script }}</strong><span :class="['task-state', step.state]">{{ labels[step.state] }}</span><small v-if="step.exitCode !== null">退出码 {{ step.exitCode }}</small></div><button v-if="step.taskId" @click="emit('showLog', step.taskId)">查看日志</button></li></ol>
    </div>
    <!-- 最近记录只持久化状态与引用，不把历史成功当作仍在运行。 -->
    <details v-if="history.length" class="workflow-history"><summary>运行记录 · 最近 {{ history.length }} 次</summary><button v-for="record in history" :key="record.id" :class="['workflow-history-row', { selected: selected?.id === record.id }]" @click="selectedId = record.id"><strong>{{ record.name }}</strong><span :class="['task-state', record.state]">{{ labels[record.state] }}</span><small>{{ new Date(record.startedAt).toLocaleString() }}</small></button><p class="field-help">保留最近 30 次记录。重启不自动执行流程；旧任务日志仅在本次应用会话中可查看。</p></details>
  </section>
</template>
