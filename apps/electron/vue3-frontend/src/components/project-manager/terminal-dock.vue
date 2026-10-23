<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { managerProject, managerTheme } from '../../utils/manager-api';
import terminalSession from './terminal-session.vue';
const props = defineProps<{ project: managerProject | null; active: boolean; theme: managerTheme }>();
const emit = defineEmits<{ close: [] }>();
const sessions = ref<{ id: string; root: string; name: string }[]>([]);
const selected = ref('');
const height = ref(270);
let startY = 0;
let startHeight = 0;
// 每个标签固定绑定创建时的项目，切换项目不会改变已有终端的 cwd。
function add() {
  if (!props.project || sessions.value.length >= 8) return;
  const id = crypto.randomUUID();
  sessions.value.push({ id, root: props.project.root, name: props.project.name }); selected.value = id;
}
// 删除会话组件触发其资源清理，选中状态退回到剩余最后一个终端。
function close(id: string) { sessions.value = sessions.value.filter(session => session.id !== id); if (selected.value === id) selected.value = sessions.value.at(-1)?.id || ''; }
// 拖动分隔条时使用指针捕获，不向全局追加持续监听。
function startResize(event: PointerEvent) {
  startY = event.clientY; startHeight = height.value;
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
}
// 高度限制在可用窗口范围内，避免终端遮蔽整个项目界面。
function resize(event: PointerEvent) {
  if (!(event.currentTarget as HTMLElement).hasPointerCapture(event.pointerId)) return;
  height.value = Math.max(150, Math.min(window.innerHeight * 0.7, startHeight + startY - event.clientY));
}
// 键盘用户可通过上下方向键调整终端高度。
function resizeKey(event: KeyboardEvent) {
  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault(); height.value = Math.max(150, Math.min(window.innerHeight * 0.7, height.value + (event.key === 'ArrowUp' ? 30 : -30)));
}
// 首次打开时若已有选中项目，直接创建一个终端。
onMounted(add);
</script>
<template>
  <!-- 会话在隐藏面板后保持运行；关闭单个标签才停止对应 PTY。 -->
  <section class="terminal-dock" :style="{ height: `${height}px` }"><div class="terminal-resizer" role="separator" aria-label="调整终端高度" aria-orientation="horizontal" tabindex="0" @pointerdown="startResize" @pointermove="resize" @keydown="resizeKey" /><header class="terminal-toolbar"><strong>&gt;_ 终端</strong><div class="terminal-tabs"><div v-for="(session, index) in sessions" :key="session.id" :class="{ active: selected === session.id }"><button @click="selected = session.id">{{ index + 1 }}: {{ session.name }}</button><button @click="close(session.id)" aria-label="关闭终端会话">×</button></div></div><button :disabled="!project || sessions.length >= 8" @click="add">＋ 新终端</button><button @click="emit('close')" aria-label="隐藏终端面板">−</button></header><div class="terminal-sessions"><terminal-session v-for="session in sessions" v-show="selected === session.id" :key="session.id" :root="session.root" :active="active && selected === session.id" :theme="theme" /><p v-if="!sessions.length" class="empty-copy">选择项目后点击「新终端」，使用真实 Shell 执行命令。</p></div></section>
</template>
