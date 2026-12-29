<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { Close, Refresh } from "@element-plus/icons-vue";
import "@xterm/xterm/css/xterm.css";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { useChatStore } from "../../stores/chat";

// 内置终端：真实 PTY 会话（node-pty），快捷跑 git 提交等命令。
// 会话随面板首次打开创建，关闭仅收起；刷新按钮重建会话回到工作区根目录。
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

function bridge(): ChatTerminalBridge | undefined {
  return (window as unknown as { chatTerminal?: ChatTerminalBridge }).chatTerminal;
}

function writeLocal(text: string) {
  term?.write(text.replace(/\r?\n/g, "\r\n"));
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
      term.open(hostEl.value);
      resizeObserver = new ResizeObserver(() => {
        try { fitAddon.fit(); } catch { /* 容器尺寸异常时忽略本次适配 */ }
      });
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
    sessionId = await api.create(chat.workspace.cwd || "", fitAddon.proposeDimensions() ?? {});
    // 过滤创建返回前缓存的事件，仅重放当前会话的输出。
    for (const payload of pendingEvents.splice(0)) {
      if (payload.sessionId === sessionId) applyTerminalEvent(payload);
    }
    writeLocal(`已连接（${chat.workspace.cwd || "默认目录"}）\r\n`);
    fitAddon.fit();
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
}

watch(() => chat.terminalOpen, async (open) => {
  if (!open) return;
  await nextTick();
  await ensureSession();
  fitAddon.fit();
  term?.focus();
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  detachEvent?.();
  void bridge()?.kill?.(sessionId);
});
</script>

<template>
  <section v-show="chat.terminalOpen" class="terminal-panel" role="region" aria-label="内置终端">
    <header class="terminal-head">
      <span class="terminal-title">终端 · {{ chat.workspace.cwd || "默认目录" }}</span>
      <span class="terminal-quick">
        <button v-for="cmd in ['git status', 'git add -A', 'git commit ', 'git push']" :key="cmd" type="button" class="terminal-chip" :disabled="busy || unsupported" @click="runQuickCommand(cmd)">{{ cmd }}</button>
      </span>
      <span class="terminal-actions">
        <button type="button" class="terminal-act" title="重建会话" :disabled="busy" @click="restart"><el-icon aria-hidden="true"><Refresh /></el-icon></button>
        <button type="button" class="terminal-act" title="收起终端 (Ctrl+`)" @click="chat.toggleTerminal(false)"><el-icon aria-hidden="true"><Close /></el-icon></button>
      </span>
    </header>
    <div v-if="unsupported" class="terminal-host terminal-unsupported">当前环境不支持内置终端，请使用桌面端打开。</div>
    <div v-else ref="hostEl" class="terminal-host"></div>
  </section>
</template>

<style scoped>
.terminal-panel {
  flex: none;
  display: flex;
  flex-direction: column;
  height: 260px;
  margin: 0 auto;
  width: min(980px, calc(100% - 32px));
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface-2);
  overflow: hidden;
}
.terminal-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--line);
  font-size: 12px;
  color: var(--muted);
}
.terminal-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.terminal-quick { display: flex; gap: 6px; margin-left: auto; }
.terminal-chip {
  border: 1px solid var(--line);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  padding: 2px 8px;
}
.terminal-chip:hover { color: var(--ink); background: var(--bg); }
.terminal-actions { display: flex; gap: 4px; }
.terminal-act {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--muted);
}
.terminal-act:hover { color: var(--ink); background: var(--bg); }
.terminal-host { flex: 1; min-height: 0; padding: 4px 6px; }
.terminal-unsupported { display: grid; place-items: center; color: var(--muted); font-size: 12px; }
</style>
