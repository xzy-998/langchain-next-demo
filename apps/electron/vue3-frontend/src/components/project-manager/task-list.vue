<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { managerError, managerInvoke, type managerTask } from '../../utils/manager-api';
const props = defineProps<{ root: string }>();
const tasks = ref<managerTask[]>([]);
const selectedId = ref('');
const error = ref('');
let remove: (() => void) | undefined;
const labels: Record<string, string> = { running: '运行中', stopping: '停止中', stopped: '已停止', succeeded: '成功', failed: '失败' };
// 日志始终绑定选中任务标识，收到其他任务输出不会抢占正在查看的日志。
const selected = computed(() => tasks.value.find(task => task.id === selectedId.value) || tasks.value[0] || null);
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
    <div v-if="tasks.length" class="task-workspace"><div class="task-list"><div v-for="task in tasks" :key="task.id" :class="['task-row', { selected: selected?.id === task.id }]"><button @click="selectedId = task.id"><strong>{{ task.label }}</strong><small><span :class="['task-state', task.state]">{{ labels[task.state] }}</span> · {{ new Date(task.startedAt).toLocaleTimeString() }}</small></button><button v-if="task.state === 'running'" @click="stop(task.id)" title="停止任务" aria-label="停止任务">■</button></div></div><pre class="task-output">{{ selected?.output || '正在等待进程输出…' }}</pre></div>
    <div v-else class="empty-panel compact">执行脚本或部署命令后，任务状态和输出会显示在这里。</div>
  </section>
</template>
