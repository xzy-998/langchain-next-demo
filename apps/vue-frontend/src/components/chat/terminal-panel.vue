<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { Close, Refresh } from "@element-plus/icons-vue";
import "@xterm/xterm/css/xterm.css";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { useChatStore } from "../../stores/chat";

// 内置终端：真实 PTY 会话（node-pty），嵌入右侧栏工具页。
// 会话随终端首次可见时创建，切换工具或收起侧栏仅隐藏面板，保留会话与当前输出。
const chat = useChatStore();
const hostEl = ref<HTMLDivElement>();
const fitAddon = new FitAddon();
const busy = ref(false);
const unsupported = ref(false);
let term: Terminal | null = null;
let sessionId = "";
let detachEvent: (() => void) | null = null;
let resizeObserver: ResizeObserver | null = null;
// 会话创建返回前到达的终端事件先缓存，避免首个 Shell 提示符或启动输出丢失。
let pendingEvents: ChatTerminalEvent[] = [];

type ChatTerminalEvent = { type?: string; sessionId?: string; data?: string; message?: string };
type ChatTerminalBridge = {
  create?: (cwd: string, dimensions: { cols?: number; rows?: number }) => Promise<string>;
  write?: (sessionId: string, data: string) => void;
  resize?: (sessionId: string, cols: number, rows: number) => void;
  kill?: (sessionId: string) => Promise<unknown>;
  onEvent?: (callback: (payload: ChatTerminalEvent) => void) => () => void;
};

// 终端工具页是否处于可见状态：由右侧栏当前工具决定。
const visible = computed(() => chat.rightSidebarTool === "terminal");

function bridge(): ChatTerminalBridge | undefined {
  return (window as unknown as { chatTerminal?: ChatTerminalBridge }).chatTerminal;
}

function writeLocal(text: string) {
  term?.write(text.replace(/\r?\n/g, "\r\n"));
}

// 仅当终端容器具备有效尺寸时适配行列，避免隐藏面板下向 PTY 发送 0 列或 0 行。
function fitTerminal() {
  const host = hostEl.value;
  if (!host || host.clientWidth < 40 || host.clientHeight < 40) return;
  try {
    fitAddon.fit();
  } catch {
    // 容器尺寸异常或终端尚未打开时忽略本次适配。
  }
}

// 按事件类型渲染终端输出、错误提示与会话结束提示。
function applyTerminalEvent(payload: ChatTerminalEvent) {
  if (payload.type === "output" && typeof payload.data === "string") writeLocal(payload.data);
  else if (payload.type === "error" && payload.message) writeLocal(`\r\n[终端错误] ${payload.message}\r\n`);
  else if (payload.type === "exit") writeLocal("\r\n[会话已结束，点击刷新重建]\r\n");
}

async function ensureSession() {
  const api = bridge();
  if (!api?.create) {
    unsupported.value = true;
    return;
  }
  if (!hostEl.value || sessionId) return;
  unsupported.value = false;
  busy.value = true;
  try {
    if (!term) {
      term = new Terminal({
        fontFamily: '"Cascadia Mono", Consolas, "Courier New", monospace',
        fontSize: 13,
        cursorBlink: true,
        allowProposedApi: true,
      });
      term.loadAddon(fitAddon);
      term.onData((data) => {
        if (sessionId) api.write?.(sessionId, data);
      });
      // 终端适配新尺寸后同步 PTY 行列，避免后端 Shell 输出按旧宽度换行。
      term.onResize(({ cols, rows }) => {
        if (sessionId && cols > 0 && rows > 0) api.resize?.(sessionId, cols, rows);
      });
      term.open(hostEl.value);
      resizeObserver = new ResizeObserver(() => fitTerminal());
      resizeObserver.observe(hostEl.value);
    }
    pendingEvents = [];
    detachEvent = api.onEvent?.((payload) => {
      if (!payload) return;
      if (!sessionId) {
        pendingEvents.push(payload);
        return;
      }
      if (payload.sessionId === sessionId) applyTerminalEvent(payload);
    }) ?? null;
    term.reset();
    writeLocal("正在连接终端…\r\n");
    fitTerminal();
    sessionId = await api.create(chat.workspace.cwd || "", fitAddon.proposeDimensions() ?? {});
    // 过滤创建返回前缓存的事件，仅重放当前会话的输出。
    for (const payload of pendingEvents.splice(0)) {
      if (payload.sessionId === sessionId) applyTerminalEvent(payload);
    }
    writeLocal(`已连接（${chat.workspace.cwd || "默认目录"}）\r\n`);
    fitTerminal();
  } catch (error) {
    writeLocal(`\r\n[启动失败] ${error instanceof Error ? error.message : "无法创建终端会话"}\r\n`);
  } finally {
    busy.value = false;
  }
}

// 快捷命令经真实 PTY 写入：以空格结尾的命令只填入等待用户补充参数，其余直接回车执行。
function runQuickCommand(command: string) {
  const api = bridge();
  if (!sessionId) {
    writeLocal("\r\n[终端尚未就绪，请稍后再试]\r\n");
    return;
  }
  if (!api?.write) {
    writeLocal("\r\n[当前环境不支持终端输入]\r\n");
    return;
  }
  const data = command.endsWith(" ") ? command : `${command}\r`;
  api.write(sessionId, data);
  term?.focus();
}

async function restart() {
  const api = bridge();
  if (sessionId) {
    try {
      await api?.kill?.(sessionId);
    } catch (error) {
      writeLocal(`\r\n[重建会话失败] ${error instanceof Error ? error.message : "无法结束旧会话"}\r\n`);
    }
  }
  sessionId = "";
  pendingEvents = [];
  detachEvent?.();
  detachEvent = null;
  await ensureSession();
  await nextTick();
  fitTerminal();
  if (visible.value) term?.focus();
}

// 终端工具页显示时首次创建会话，并在切换回来或窗口尺寸变化后重新适配行列与聚焦。
watch(visible, async (open) => {
  if (!open) return;
  await nextTick();
  await ensureSession();
  await nextTick();
  fitTerminal();
  if (visible.value) term?.focus();
}, { immediate: true });

onBeforeUnmount(() => {
  // 离开聊天页时释放 xterm 监听并结束 PTY 会话，避免后台残留进程。
  resizeObserver?.disconnect();
  resizeObserver = null;
  detachEvent?.();
  detachEvent = null;
  if (sessionId) void bridge()?.kill?.(sessionId);
  sessionId = "";
});
</script>

<template>
  <section class="terminal-panel" role="region" aria-label="内置终端">
    <!-- 终端工具页头部：当前工作区目录、常用 Git 快捷命令、重建与收起按钮。 -->
    <header class="terminal-head">
      <span class="terminal-title" :title="chat.workspace.cwd || '默认目录'">终端 · {{ chat.workspace.cwd || "默认目录" }}</span>
      <span class="terminal-quick">
        <button v-for="cmd in ['git status', 'git add -A', 'git commit ', 'git push']" :key="cmd" type="button" class="terminal-chip" :disabled="busy || unsupported" @click="runQuickCommand(cmd)">{{ cmd }}</button>
      </span>
      <span class="terminal-actions">
        <button type="button" class="terminal-act" aria-label="重建终端会话" title="重建会话" :disabled="busy" @click="restart"><el-icon aria-hidden="true"><Refresh /></el-icon></button>
        <button type="button" class="terminal-act" aria-label="关闭终端面板" title="关闭终端 (Ctrl+`)" @click="chat.toggleTerminal(false)"><el-icon aria-hidden="true"><Close /></el-icon></button>
      </span>
    </header>
    <!-- 终端宿主：桌面端挂载 xterm 实例；网页端提示不支持。 -->
    <div v-if="unsupported" class="terminal-host terminal-unsupported">当前环境不支持内置终端，请使用桌面端打开。</div>
    <div v-else ref="hostEl" class="terminal-host"></div>
  </section>
</template>

<style scoped>
/* 终端工具页填满右侧栏内容区，不再使用底部抽屉的固定高度与外边距。 */
.terminal-panel {
  display: flex;
  width: 100%;
  height: 100%;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  margin: 0;
  border: 0;
  border-radius: 0;
  background: var(--surface-2);
  overflow: hidden;
}
.terminal-head {
  display: flex;
  flex: none;
  align-items: center;
  padding: 5px 8px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 12px;
}
.terminal-title {
  flex: 0 1 auto;
  max-width: 42%;
  min-width: 0;
  margin-right: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.terminal-quick {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  margin-right: 6px;
  overflow-x: auto;
  scrollbar-width: none;
}
.terminal-quick::-webkit-scrollbar {
  display: none;
}
.terminal-chip {
  flex: 0 0 auto;
  margin-right: 5px;
  padding: 2px 8px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  white-space: nowrap;
}
.terminal-chip:last-child {
  margin-right: 0;
}
.terminal-chip:hover:not(:disabled) {
  background: var(--bg);
  color: var(--ink);
}
.terminal-chip:disabled {
  opacity: 0.5;
}
.terminal-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
}
.terminal-act {
  display: grid;
  width: 24px;
  height: 24px;
  margin-left: 2px;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
}
.terminal-act:hover:not(:disabled) {
  background: var(--bg);
  color: var(--ink);
}
.terminal-act:disabled {
  opacity: 0.45;
}
.terminal-host {
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 6px 8px;
}
.terminal-unsupported {
  display: grid;
  place-items: center;
  color: var(--muted);
  font-size: 12px;
}
</style>
