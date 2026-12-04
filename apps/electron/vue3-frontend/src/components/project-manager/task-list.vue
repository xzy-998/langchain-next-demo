<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { managerError, managerInvoke, type managerTask } from '../../utils/manager-api';
const props = defineProps<{ root: string }>();
const tasks = ref<managerTask[]>([]);
const selectedId = ref('');
const error = ref('');
const search = ref('');
const notice = ref('');
const loading = ref(true);
const stopping = ref<string[]>([]);
let remove: (() => void) | undefined;
const logArea = ref<HTMLElement | null>(null);
const outputBox = ref<HTMLElement | null>(null);
const labels: Record<string, string> = { running: '运行中', stopping: '停止中', stopped: '已停止', succeeded: '成功', failed: '失败' };
// 日志始终绑定选中任务标识，收到其他任务输出不会抢占正在查看的日志。
const selected = computed(() => selectedId.value ? tasks.value.find(task => task.id === selectedId.value) || null : tasks.value[0] || null);
// 流程定位只按标识选择，重复点击同一步仍能定位；缺失日志不显示其他任务内容。
function showLog(id: string) {
  selectedId.value = id; search.value = ''; notice.value = '';
  logArea.value?.scrollIntoView({ block: 'nearest' });
}
defineExpose({ showLog });
// 用户主动切换任务时清除上一条日志的筛选和复制提示，避免误以为新任务没有输出。
function selectTask(id: string) { selectedId.value = id; search.value = ''; notice.value = ''; followOutput = true; }
// 单次任务事件与首次快照共用更新入口，只修改对应任务。
function receiveTask(task: managerTask) {
  const index = tasks.value.findIndex(item => item.id === task.id);
  if (index >= 0) tasks.value[index] = task;
  else tasks.value.unshift(task);
}
// 按行过滤当前任务日志，搜索不触发请求，也不会修改原始输出。
const visibleOutput = computed(() => {
  const output = selected.value?.output || '';
  if (!search.value) return output;
  const keyword = search.value.toLowerCase();
  return output.split('\n').filter(line => line.toLowerCase().includes(keyword)).join('\n');
});
// 日志滚动到底部时自动跟随新输出；用户向上翻阅历史时停止跟随，不打扰查看。
let followOutput = true;
function onOutputScroll() {
  const box = outputBox.value;
  if (!box) return;
  followOutput = box.scrollTop + box.clientHeight >= box.scrollHeight - 40;
}
// 新输出到达且处于跟随状态时滚到底部；搜索条件变化后同样回到最新内容。
watch(visibleOutput, async () => {
  if (!followOutput) return;
  await nextTick();
  const box = outputBox.value;
  if (box) box.scrollTop = box.scrollHeight;
});
// 复制当前可见内容，筛选后的日志与复制结果一致。
async function copyOutput() {
  error.value = ''; notice.value = '';
  try { await navigator.clipboard.writeText(visibleOutput.value); notice.value = '已复制当前日志'; }
  catch (cause) { error.value = managerError(cause); }
}
// 主进程按标识校验任务归属，停止后由退出事件更新最终状态。
async function stop(id: string) {
  if (stopping.value.includes(id)) return;
  stopping.value.push(id); error.value = '';
  try { await managerInvoke('stopTask', { root: props.root, id }); }
  catch (cause) { error.value = managerError(cause); }
  finally { stopping.value = stopping.value.filter(value => value !== id); }
}
// 加载快照时缓存增量事件，避免刚结束的任务被较早的快照改回运行中。
onMounted(async () => {
  const pending: managerTask[] = [];
  remove = window.projectManager?.onEvent(event => {
    if (event.type !== 'task' || !event.task || event.task.root !== props.root) return;
    if (loading.value) pending.push(event.task);
    else receiveTask(event.task);
  });
  try {
    tasks.value = await managerInvoke<managerTask[]>('tasks', { root: props.root });
  }
  catch (cause) { error.value = managerError(cause); }
  finally { for (const task of pending) receiveTask(task); loading.value = false; }
});
// 离开当前项目时只移除订阅，后台任务继续由主进程管理。
onBeforeUnmount(() => remove?.());
</script>
<template>
  <!-- 按项目展示真实任务状态和有界日志。 -->
  <section ref="logArea" class="task-area"><div class="section-title"><h3>任务与执行日志</h3><small>{{ tasks.length }} 个任务</small></div><div v-if="error" class="manager-error">{{ error }}</div>
    <div v-if="tasks.length && selected" class="log-toolbar"><label>搜索日志<input v-model="search" placeholder="按关键字筛选日志行" /></label><button :disabled="!visibleOutput" @click="copyOutput">复制日志</button><small role="status">{{ notice }}</small></div>
    <div v-if="tasks.length" class="task-workspace"><div class="task-list"><div v-for="task in tasks" :key="task.id" :class="['task-row', { selected: selected?.id === task.id }]"><button :aria-pressed="selected?.id === task.id" @click="selectTask(task.id)"><strong>{{ task.label }}</strong><small><span :class="['task-state', task.state]">{{ labels[task.state] }}</span> · {{ new Date(task.startedAt).toLocaleTimeString() }}</small></button><button v-if="['running', 'stopping'].includes(task.state)" :disabled="task.state === 'stopping' || stopping.includes(task.id)" @click="stop(task.id)" title="停止任务" aria-label="停止任务">{{ task.state === 'stopping' ? '停止中…' : '■' }}</button></div></div><pre ref="outputBox" class="task-output" @scroll="onOutputScroll">{{ !selected ? '该任务日志已不在当前会话中。' : visibleOutput || (search ? '没有匹配的日志行' : ['running', 'stopping'].includes(selected.state) ? '正在等待进程输出…' : '任务已结束，没有输出。') }}</pre></div>
    <p v-if="selected" class="field-help">开始：{{ new Date(selected.startedAt).toLocaleString() }}<template v-if="selected.finishedAt"> · 结束：{{ new Date(selected.finishedAt).toLocaleString() }} · 退出码：{{ selected.exitCode }}</template></p>
    <div v-else-if="!tasks.length" class="empty-panel compact" role="status">{{ loading ? '正在读取任务…' : selectedId ? '该任务日志已不在当前会话中；流程记录和退出状态仍可查看。' : '执行脚本或部署命令后，任务状态和输出会显示在这里。' }}</div>
  </section>
</template>
