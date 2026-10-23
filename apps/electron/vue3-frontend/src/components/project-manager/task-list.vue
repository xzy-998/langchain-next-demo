<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerTask } from '../../utils/manager-api';
const props = defineProps<{ root: string }>();
const tasks = ref<managerTask[]>([]);
const selectedId = ref('');
const error = ref('');
const search = ref('');
const notice = ref('');
let remove: (() => void) | undefined;
const labels: Record<string, string> = { running: '运行中', stopping: '停止中', stopped: '已停止', succeeded: '成功', failed: '失败' };
// 日志始终绑定选中任务标识，收到其他任务输出不会抢占正在查看的日志。
const selected = computed(() => tasks.value.find(task => task.id === selectedId.value) || tasks.value[0] || null);
// 按行过滤当前任务日志，搜索不触发请求，也不会修改原始输出。
const visibleOutput = computed(() => {
  const output = selected.value?.output || '';
  if (!search.value) return output;
  const keyword = search.value.toLowerCase();
  return output.split('\n').filter(line => line.toLowerCase().includes(keyword)).join('\n');
});
// 复制当前可见内容，筛选后的日志与复制结果一致。
async function copyOutput() {
  error.value = ''; notice.value = '';
  try { await navigator.clipboard.writeText(visibleOutput.value); notice.value = '已复制当前日志'; }
  catch (cause) { error.value = managerError(cause); }
}
// 主进程按标识校验任务归属，停止后由退出事件更新最终状态。
async function stop(id: string) {
  try { await managerInvoke('stopTask', { root: props.root, id }); }
  catch (cause) { error.value = managerError(cause); }
}
// 单一组件负责请求任务快照并订阅后续变更。
onMounted(async () => {
  remove = window.projectManager?.onEvent(event => {
    if (event.type !== 'task' || !event.task || event.task.root !== props.root) return;
    const index = tasks.value.findIndex(task => task.id === event.task!.id);
    if (index >= 0) tasks.value[index] = event.task;
    else tasks.value.unshift(event.task);
  });
  try { tasks.value = await managerInvoke<managerTask[]>('tasks', { root: props.root }); }
  catch (cause) { error.value = managerError(cause); }
});
// 离开当前项目时只移除订阅，后台任务继续由主进程管理。
onBeforeUnmount(() => remove?.());
</script>
<template>
  <!-- 按项目展示真实任务状态和有界日志。 -->
  <section class="task-area"><div class="section-title"><h3>任务与执行日志</h3><small>{{ tasks.length }} 个任务</small></div><div v-if="error" class="manager-error">{{ error }}</div>
    <div v-if="tasks.length" class="log-toolbar"><label>搜索日志<input v-model="search" placeholder="按关键字筛选日志行" /></label><button :disabled="!visibleOutput" @click="copyOutput">复制日志</button><small role="status">{{ notice }}</small></div>
    <div v-if="tasks.length" class="task-workspace"><div class="task-list"><div v-for="task in tasks" :key="task.id" :class="['task-row', { selected: selected?.id === task.id }]"><button @click="selectedId = task.id"><strong>{{ task.label }}</strong><small><span :class="['task-state', task.state]">{{ labels[task.state] }}</span> · {{ new Date(task.startedAt).toLocaleTimeString() }}</small></button><button v-if="task.state === 'running'" @click="stop(task.id)" title="停止任务" aria-label="停止任务">■</button></div></div><pre class="task-output">{{ visibleOutput || (search ? '没有匹配的日志行' : '正在等待进程输出…') }}</pre></div>
    <p v-if="selected" class="field-help">开始：{{ new Date(selected.startedAt).toLocaleString() }}<template v-if="selected.finishedAt"> · 结束：{{ new Date(selected.finishedAt).toLocaleString() }} · 退出码：{{ selected.exitCode }}</template></p>
    <div v-else class="empty-panel compact">执行脚本或部署命令后，任务状态和输出会显示在这里。</div>
  </section>
</template>
