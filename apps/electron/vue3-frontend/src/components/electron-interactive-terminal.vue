<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import { toPlainIpcData } from "../utils/ipc-data";
import { formatErrorMessage } from "../utils/log-search";
import "@xterm/xterm/css/xterm.css";

const props = defineProps<{ project: projectProfile | null; active: boolean }>();
const emit = defineEmits<{ ready: [session: electronTerminalSession] }>();
const terminalElement = ref<HTMLElement | null>(null);
const session = ref<electronTerminalSession | null>(null);
const connectionStatus = ref<"idle" | "connecting" | "ready" | "exited" | "error">("idle");
const errorMessage = ref("");
const terminalInstance = ref<Terminal | null>(null);
const fitAddon = ref<FitAddon | null>(null);
const electronAvailable = Boolean(window.workbenchApi);
let removeTerminalListener: (() => void) | null = null;
let resizeObserver: ResizeObserver | null = null;
let lastDimensions = { cols: 0, rows: 0 };

// 返回遮罩是否需要覆盖 xterm，避免无会话时误接收键盘输入。
const showStateOverlay = computed(() => {
  if (!electronAvailable || !props.project) return true;
  return connectionStatus.value === "connecting" || connectionStatus.value === "error" || connectionStatus.value === "exited";
});

// 返回遮罩上应显示的中文状态说明。
const stateMessage = computed(() => {
  if (!electronAvailable) return "请在 Electron 窗口使用交互终端";
  if (!props.project) return "请先选择项目后再使用交互终端";
  if (connectionStatus.value === "connecting") return "正在连接终端...";
  return errorMessage.value || "终端会话已结束";
});

// 返回当前是否允许用户重新创建会话。
const canRestart = computed(() => electronAvailable && Boolean(props.project) && (connectionStatus.value === "error" || connectionStatus.value === "exited"));

// 计算当前终端容器可容纳的字符网格，并同步到主进程 PTY。
function fitTerminal() {
  if (!fitAddon.value || !terminalInstance.value || !props.active) return;
  try {
    fitAddon.value.fit();
  } catch {
    return;
  }
  const cols = terminalInstance.value.cols;
  const rows = terminalInstance.value.rows;
  if (!session.value || (cols === lastDimensions.cols && rows === lastDimensions.rows)) return;
  lastDimensions = { cols, rows };
  window.workbenchApi?.resizeTerminal(session.value.sessionId, cols, rows);
}

// 将终端启动失败原因转成可理解的中文说明。
function describeTerminalError(error: unknown) {
  return formatErrorMessage(error);
}

// 将键盘焦点交还给 xterm，便于像 VS Code 一样直接输入命令。
function focusTerminal() {
  if (showStateOverlay.value) return;
  terminalInstance.value?.focus();
}

// 处理主进程发来的 PTY 数据、退出和错误事件。
function handleTerminalEvent(event: electronTerminalEvent) {
  if (!session.value || event.sessionId !== session.value.sessionId) return;
  if (event.type === "data") terminalInstance.value?.write(event.data || "");
  if (event.type === "exit") connectionStatus.value = "exited";
  if (event.type === "error") {
    connectionStatus.value = "error";
    errorMessage.value = describeTerminalError(event.message || "终端执行失败");
  }
}

// 在当前授权项目目录创建 PTY 会话。
async function createSession() {
  const workbenchApi = window.workbenchApi;
  if (!props.project || !terminalInstance.value || !workbenchApi) {
    connectionStatus.value = "idle";
    return;
  }
  connectionStatus.value = "connecting";
  errorMessage.value = "";
  await nextTick();
  try { fitAddon.value?.fit(); } catch { /* 容器尚未完成布局时忽略本次适配 */ }
  try {
    const cols = Math.max(2, Math.floor(terminalInstance.value.cols) || 120);
    const rows = Math.max(1, Math.floor(terminalInstance.value.rows) || 24);
    const result = await workbenchApi.createTerminal(toPlainIpcData({ project: props.project, dimensions: { cols, rows } }));
    if (!result.success || !result.data) throw new Error(result.error?.message || "终端会话创建失败");
    session.value = result.data;
    lastDimensions = { cols, rows };
    connectionStatus.value = "ready";
    emit("ready", result.data);
    if (props.active) terminalInstance.value.focus();
  } catch (error) {
    connectionStatus.value = "error";
    errorMessage.value = describeTerminalError(error);
  }
}

// 终止当前会话并清屏后重新创建终端。
async function restartTerminal() {
  if (session.value && window.workbenchApi) await window.workbenchApi.killTerminal(session.value.sessionId);
  session.value = null;
  terminalInstance.value?.clear();
  await createSession();
}

// 只清空屏幕缓冲，不结束当前 Shell 会话。
function clearScreen() {
  terminalInstance.value?.clear();
}

// 转发 xterm 的键盘输入到主进程 PTY，长文本按 60KB 分片以免超过单次限制。
function writeTerminal(data: string) {
  if (!session.value) return;
  const chunkSize = 60000;
  for (let index = 0; index < data.length; index += chunkSize) {
    window.workbenchApi?.writeTerminal(session.value.sessionId, data.slice(index, index + chunkSize));
  }
}

// 读取当前 xterm 选区文本，去掉不间断空格以免粘贴后命令异常。
function getSelectedText() {
  return terminalInstance.value?.getSelection()?.replace(/\u00a0/g, " ") || "";
}

// 把选区写入系统剪贴板，供 Ctrl+C 和右键复制使用。
async function copySelection() {
  const text = getSelectedText();
  if (!text) return false;
  if (window.workbenchApi?.writeClipboard) {
    const result = await window.workbenchApi.writeClipboard(text);
    if (!result.success) throw new Error(result.error?.message || "复制失败");
    return true;
  }
  if (window.nsisApi) {
    await window.nsisApi.copyText(text);
    return true;
  }
  await navigator.clipboard.writeText(text);
  return true;
}

// 读取系统剪贴板并通过 xterm paste 写入当前会话，保留括号粘贴序列。
async function pasteClipboard() {
  if (!terminalInstance.value || !session.value) return;
  let text = "";
  if (window.workbenchApi?.readClipboard) {
    const result = await window.workbenchApi.readClipboard();
    if (!result.success) throw new Error(result.error?.message || "读取剪贴板失败");
    text = result.data || "";
  } else {
    text = await navigator.clipboard.readText();
  }
  if (text) terminalInstance.value.paste(text);
}

// 按 VS Code 规则处理复制粘贴快捷键：有选区时 Ctrl+C 复制，否则仍发送中断。
function handleTerminalKey(event: KeyboardEvent) {
  if (event.type !== "keydown") return true;
  const modifier = event.ctrlKey || event.metaKey;
  const copyWithModifier = modifier && event.code === "KeyC" && !event.altKey;
  const copyWithInsert = event.ctrlKey && event.code === "Insert" && !event.shiftKey;
  const pasteWithModifier = modifier && event.code === "KeyV" && !event.altKey;
  const pasteWithInsert = event.shiftKey && event.code === "Insert" && !event.ctrlKey && !event.metaKey;
  if (copyWithModifier || copyWithInsert) {
    if (!getSelectedText()) return true;
    void copySelection();
    event.preventDefault();
    return false;
  }
  if (pasteWithModifier || pasteWithInsert) {
    void pasteClipboard();
    event.preventDefault();
    return false;
  }
  return true;
}

// 拦截浏览器复制事件，把 xterm 选区写进剪贴板。
function handleCopyEvent(event: ClipboardEvent) {
  const text = getSelectedText();
  if (!text) return;
  event.preventDefault();
  event.clipboardData?.setData("text/plain", text);
  void copySelection();
}

// 拦截浏览器粘贴事件，把纯文本写入当前终端会话。
function handlePasteEvent(event: ClipboardEvent) {
  const text = event.clipboardData?.getData("text/plain") || "";
  if (!text || !terminalInstance.value) return;
  event.preventDefault();
  terminalInstance.value.paste(text);
}

// 右键有选区则复制，无选区则粘贴，与 VS Code Windows 终端默认行为一致。
function handleContextMenu(event: MouseEvent) {
  event.preventDefault();
  if (getSelectedText()) void copySelection();
  else void pasteClipboard();
}

// 初始化 xterm、事件订阅和容器尺寸观察器。
function mountTerminal() {
  if (!terminalElement.value) return;
  const terminal = new Terminal({
    convertEol: true,
    cursorBlink: true,
    cursorStyle: "bar",
    disableStdin: false,
    fontFamily: 'Consolas, "Courier New", monospace',
    fontSize: 16,
    lineHeight: 1.2,
    scrollback: 5000,
    theme: {
      background: "#1e1e1e",
      foreground: "#cccccc",
      cursor: "#aeafad",
      cursorAccent: "#1e1e1e",
      selectionBackground: "#264f78",
      selectionInactiveBackground: "#3a3d41",
      black: "#000000",
      red: "#cd3131",
      green: "#0dbc79",
      yellow: "#dcdcaa",
      blue: "#2472c8",
      magenta: "#bc3fbc",
      cyan: "#11a8cd",
      white: "#e5e5e5",
      brightBlack: "#666666",
      brightRed: "#f14c4c",
      brightGreen: "#23d18b",
      brightYellow: "#dcdcaa",
      brightBlue: "#3b8eea",
      brightMagenta: "#d670d6",
      brightCyan: "#29b8db",
      brightWhite: "#e5e5e5",
    },
  });
  const addon = new FitAddon();
  terminal.loadAddon(addon);
  terminal.open(terminalElement.value);
  terminal.attachCustomKeyEventHandler(handleTerminalKey);
  terminal.onData(writeTerminal);
  terminalElement.value.addEventListener("copy", handleCopyEvent);
  terminalElement.value.addEventListener("paste", handlePasteEvent);
  terminalInstance.value = terminal;
  fitAddon.value = addon;
  removeTerminalListener = window.workbenchApi?.onTerminalEvent(handleTerminalEvent) || null;
  resizeObserver = new ResizeObserver(() => fitTerminal());
  resizeObserver.observe(terminalElement.value);
  void createSession();
}

// 释放终端、尺寸观察器和主进程事件监听器。
function disposeTerminal() {
  terminalElement.value?.removeEventListener("copy", handleCopyEvent);
  terminalElement.value?.removeEventListener("paste", handlePasteEvent);
  resizeObserver?.disconnect();
  resizeObserver = null;
  removeTerminalListener?.();
  removeTerminalListener = null;
  if (session.value) void window.workbenchApi?.killTerminal(session.value.sessionId);
  session.value = null;
  terminalInstance.value?.dispose();
  terminalInstance.value = null;
  fitAddon.value = null;
}

// 项目切换后结束旧会话并在新项目目录重建终端。
watch(() => props.project?.id, async (projectId, previousId) => {
  if (!projectId) return;
  if (previousId && previousId !== projectId && session.value) {
    await restartTerminal();
    return;
  }
  if (!session.value) void createSession();
});
watch(() => props.active, async (active) => {
  if (!active) return;
  await nextTick();
  fitTerminal();
  focusTerminal();
});
onMounted(mountTerminal);
onBeforeUnmount(disposeTerminal);

defineExpose({ restartTerminal, clearScreen, focusTerminal, session, connectionStatus });
</script>

<template>
  <div class="interactive-terminal" aria-label="交互终端">
    <div ref="terminalElement" class="interactive-terminal-surface" @mousedown="focusTerminal" @contextmenu="handleContextMenu"></div>
    <div v-if="showStateOverlay" class="interactive-terminal-state">
      <span class="workbench-error-text" role="status">{{ stateMessage }}</span>
      <button v-if="canRestart" class="interactive-terminal-restart" type="button" @click="restartTerminal">重新启动终端</button>
    </div>
  </div>
</template>
