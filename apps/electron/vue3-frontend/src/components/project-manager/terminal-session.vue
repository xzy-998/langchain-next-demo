<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { managerError, managerInvoke, type managerTheme } from '../../utils/manager-api';
const props = defineProps<{ root: string; active: boolean; theme: managerTheme }>();
const element = ref<HTMLElement | null>(null);
const error = ref('');
let terminal: Terminal | null = null;
let fit: FitAddon | null = null;
let sessionId = '';
let remove: (() => void) | undefined;
let observer: ResizeObserver | null = null;
let disposed = false;

// 从当前界面色值更新现有终端，不重建 PTY 或中断正在执行的任务。
function updateTheme() {
  if (!terminal) return;
  const colors = getComputedStyle(document.documentElement);
  terminal.options.theme = { background: colors.getPropertyValue('--code').trim(), foreground: colors.getPropertyValue('--text').trim(), cursor: colors.getPropertyValue('--accent').trim(), selectionBackground: colors.getPropertyValue('--selection').trim() };
}
// 日夜切换只更新终端绘制配色，隐藏会话同样保留状态。
watch(() => props.theme, updateTheme);

// 仅在面板可见且 xterm 已创建时测量，真实实例存在后才同步 PTY 尺寸。
function resize() {
  if (!props.active || !terminal || !fit || !element.value?.clientHeight) return;
  try { fit.fit(); } catch { return; }
  if (sessionId) window.projectManager?.resizeTerminal(sessionId, terminal.cols, terminal.rows);
}
// 隐藏后重新显示只需重新测量，nextTick 不用于等待异步组件加载。
watch(() => props.active, async (active) => { if (active) { await nextTick(); resize(); terminal?.focus(); } });

// 组件真实挂载后创建 xterm 和主进程 PTY，先订阅后请求会话。
onMounted(async () => {
  if (!element.value) return;
  terminal = new Terminal({ fontFamily: 'Cascadia Code, Consolas, monospace', fontSize: 13, cursorBlink: true, scrollback: 5000, minimumContrastRatio: 4.5 });
  updateTheme();
  fit = new FitAddon(); terminal.loadAddon(fit); terminal.open(element.value); resize();
  remove = window.projectManager?.onEvent(event => {
    if (event.type !== 'terminal' || event.sessionId !== sessionId) return;
    if (event.eventType === 'data') terminal?.write(event.data || '');
    if (event.eventType === 'exit') terminal?.writeln('\r\n[终端会话已结束]');
  });
  terminal.onData(data => { if (sessionId) window.projectManager?.writeTerminal(sessionId, data); });
  try {
    const session = await managerInvoke<{ sessionId: string }>('createTerminal', { root: props.root, dimensions: { cols: terminal.cols, rows: terminal.rows } });
    if (disposed) { await managerInvoke('killTerminal', { id: session.sessionId }); return; }
    sessionId = session.sessionId;
    observer = new ResizeObserver(resize); observer.observe(element.value); resize(); terminal.focus();
  } catch (cause) { error.value = managerError(cause); }
});
// 关闭单个标签时销毁对应 PTY、观察器与订阅；迟到的创建响应同样会被关闭。
onBeforeUnmount(() => {
  disposed = true; remove?.(); observer?.disconnect(); terminal?.dispose();
  if (sessionId) void managerInvoke('killTerminal', { id: sessionId }).catch(() => {});
});
</script>
<template><div class="terminal-session"><div v-if="error" class="manager-error">{{ error }}</div><div ref="element" class="xterm-host" /></div></template>
