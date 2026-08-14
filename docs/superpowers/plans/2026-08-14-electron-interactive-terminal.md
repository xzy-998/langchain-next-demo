# Electron Interactive Terminal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 Electron 工作台底部面板升级为可上下拖动、可执行任意命令的真实交互终端，并保留独立的任务日志视图。

**Architecture:** Electron 主进程使用 `node-pty` 持有唯一 PTY 会话，preload 只暴露创建、输入、缩放、终止和事件订阅接口；Vue 渲染层使用 `@xterm/xterm` 与 FitAddon 显示终端。底部面板负责高度拖动和“交互终端/任务日志”真实切换，项目切换时销毁旧会话并在新项目根目录创建会话。

**Tech Stack:** Electron 43、Node.js CommonJS、Vue 3、TypeScript、Element Plus、`node-pty`、`@xterm/xterm`、`@xterm/addon-fit`

## Global Constraints

- 终端允许以当前系统账户权限执行任意命令，默认工作目录必须是当前已授权项目根目录。
- 每个主窗口最多一个 PTY 会话；项目切换、窗口关闭和应用退出必须结束完整进程树。
- Windows 优先使用 `pwsh.exe`，失败后回退到 `powershell.exe`；macOS、Linux 使用 `SHELL`，再回退到系统 Shell。
- 面板默认高度 `220px`，最小 `150px`，最大为工作区可用高度的 `65%`；手机端固定高度并禁用拖动。
- 保持 `sandbox: true`、`contextIsolation: true`、`nodeIntegration: false`。
- 单次终端输入最多 `64KB`；列数限制 `2-500`，行数限制 `1-200`。
- Vue 3 对象状态使用 `ref`，不使用 `reactive`。
- 新增方法、`computed` 和复杂流程必须写中文作用注释。
- CSS 不允许使用 `gap`；使用外边距、内边距和公共样式减少重复。
- 优先复用 `src/components/reference` 中已复制的基础组件，示例页面继续默认隐藏。
- 所有临时 `.rules.test.js` 和浏览器验证文件用完立即删除。
- 不执行 `npm run build`；只执行针对性的 Node 测试、语法检查、Vue 类型检查和真实 Electron 验收。

## File Structure

- Create: `apps/electron/workbench/electron-terminal-session.js` - Shell 选择、PTY 生命周期、输入与尺寸校验、事件转发。
- Create: `apps/electron/vue3-frontend/src/components/electron-interactive-terminal.vue` - xterm 挂载、输入输出和 FitAddon 尺寸同步。
- Create: `apps/electron/vue3-frontend/src/utils/terminal-panel-size.ts` - 面板高度限制和持久化值归一化。
- Modify: `apps/electron/workbench/workbench-handlers.js` - 注册受项目授权约束的终端 IPC。
- Modify: `apps/electron/preload.js` - 暴露最小终端桥接 API。
- Modify: `apps/electron/vue3-frontend/src/env.d.ts` - 声明终端会话、事件和桥接类型。
- Modify: `apps/electron/vue3-frontend/src/components/electron-terminal-panel.vue` - 真实视图切换、拖动条和任务日志工具栏。
- Modify: `apps/electron/vue3-frontend/src/views/build-workbench.vue` - 传入当前项目并协调终端视图。
- Modify: `apps/electron/vue3-frontend/src/style.css` - 终端拖动、视图、响应式和 xterm 容器样式。
- Modify: `apps/electron/package.json` and `apps/electron/package-lock.json` - 增加 `node-pty`。
- Modify: `apps/electron/vue3-frontend/package.json` and `apps/electron/vue3-frontend/package-lock.json` - 增加 xterm 依赖。
- Modify: `apps/electron/electron-builder.json` - 解包 `node-pty` 原生文件。

---

### Task 1: Install And Validate Terminal Runtime Dependencies

**Files:**
- Modify: `apps/electron/package.json`
- Modify: `apps/electron/package-lock.json`
- Modify: `apps/electron/vue3-frontend/package.json`
- Modify: `apps/electron/vue3-frontend/package-lock.json`
- Modify: `apps/electron/electron-builder.json`

**Interfaces:**
- Consumes: Electron `43.3.0` from `apps/electron/package.json`.
- Produces: loadable `node-pty`, `@xterm/xterm`, and `@xterm/addon-fit` dependencies.

- [ ] **Step 1: Check package registries through the existing network/proxy environment**

Run:

```powershell
npm view node-pty version
npm --prefix vue3-frontend view @xterm/xterm version
npm --prefix vue3-frontend view @xterm/addon-fit version
```

Expected: all three commands print a version. If the direct route fails, use the repository's configured npm mirror or `cnpm`; do not change system proxy settings.

- [ ] **Step 2: Install the runtime dependencies and update lock files**

Run from `apps/electron`:

```powershell
npm install node-pty --save
npm --prefix vue3-frontend install @xterm/xterm @xterm/addon-fit --save
npx electron-builder install-app-deps
```

Expected: installation exits `0`, lock files change, and the native module is rebuilt for Electron 43.

- [ ] **Step 3: Add the native module unpack rule**

Add this top-level property beside `asar` in `apps/electron/electron-builder.json`:

```json5
"asarUnpack": [
  "node_modules/node-pty/**/*"
],
```

- [ ] **Step 4: Verify dependency resolution without building the app**

Run:

```powershell
npm ls node-pty --depth=0
npm --prefix vue3-frontend ls @xterm/xterm @xterm/addon-fit --depth=0
node -e "console.log(require.resolve('node-pty'))"
```

Expected: all commands exit `0`; the final command prints the installed `node-pty` entry path.

- [ ] **Step 5: Commit the dependency boundary**

```powershell
git add apps/electron/package.json apps/electron/package-lock.json apps/electron/vue3-frontend/package.json apps/electron/vue3-frontend/package-lock.json apps/electron/electron-builder.json
git commit -m "build: add electron terminal runtime"
```

### Task 2: Build The Main-Process PTY Session Service

**Files:**
- Create: `apps/electron/workbench/electron-terminal-session.js`
- Test temporarily: `apps/electron/workbench/electron-terminal-session.rules.test.js`

**Interfaces:**
- Consumes: `node-pty.spawn(file, args, options)`.
- Produces: `createElectronTerminalSession(options)` returning `{ create, write, resize, kill, dispose, onEvent, getState }`.
- Produces events shaped as `{ type, sessionId, data?, exitCode?, signal?, message? }`.

- [ ] **Step 1: Write failing service tests using a real in-memory fake PTY**

Create `electron-terminal-session.rules.test.js` with the following complete focused tests:

```js
const assert = require('node:assert/strict')
const test = require('node:test')
const { createElectronTerminalSession } = require('./electron-terminal-session')

// 创建可观察输入、缩放和退出行为的 PTY 替身。
function createFakePtyRuntime () {
  const calls = { spawn: [], write: [], resize: [], kill: 0 }
  let dataListener = () => {}
  let exitListener = () => {}
  const process = {
    write: (value) => calls.write.push(value),
    resize: (cols, rows) => calls.resize.push([cols, rows]),
    kill: () => { calls.kill += 1 },
    onData: (listener) => { dataListener = listener; return { dispose () {} } },
    onExit: (listener) => { exitListener = listener; return { dispose () {} } }
  }
  return {
    calls,
    runtime: { spawn: (...args) => { calls.spawn.push(args); return process } },
    emitData: (data) => dataListener(data),
    emitExit: (event) => exitListener(event)
  }
}

test('在授权项目目录创建唯一 PowerShell 会话并转发输入和尺寸', () => {
  const fake = createFakePtyRuntime()
  const service = createElectronTerminalSession({
    pty: fake.runtime,
    platform: 'win32',
    shellCandidates: ['powershell.exe'],
    createId: () => 'session-1'
  })
  const session = service.create('D:\\project', { cols: 120, rows: 30 })
  service.write(session.sessionId, 'node -v\r')
  service.resize(session.sessionId, 140, 40)
  assert.deepEqual(session, { sessionId: 'session-1', shellName: 'powershell.exe', cwd: 'D:\\project' })
  assert.deepEqual(fake.calls.write, ['node -v\r'])
  assert.deepEqual(fake.calls.resize, [[140, 40]])
})

test('拒绝失效会话、超长输入和越界尺寸', () => {
  const fake = createFakePtyRuntime()
  const service = createElectronTerminalSession({ pty: fake.runtime, shellCandidates: ['powershell.exe'] })
  const session = service.create('D:\\project', { cols: 120, rows: 30 })
  assert.throws(() => service.write('wrong-session', 'dir\r'), /会话已失效/)
  assert.throws(() => service.write(session.sessionId, 'x'.repeat(65537)), /输入内容过长/)
  assert.throws(() => service.resize(session.sessionId, 501, 30), /终端尺寸无效/)
})
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node --test apps/electron/workbench/electron-terminal-session.rules.test.js
```

Expected: FAIL because `electron-terminal-session.js` does not exist.

- [ ] **Step 3: Implement the session service**

Implement these public methods in `electron-terminal-session.js`:

```js
// 创建并管理当前窗口唯一的 PTY 会话。
function createElectronTerminalSession (options = {}) {
  const pty = options.pty || require('node-pty')
  const platform = options.platform || process.platform
  const createId = options.createId || crypto.randomUUID
  const listeners = new Set()
  let current = null

  // 返回当前平台按优先级排列的 Shell 候选项。
  function getShellCandidates () {
    if (options.shellCandidates) return [...options.shellCandidates]
    if (platform === 'win32') return ['pwsh.exe', 'powershell.exe']
    if (process.env.SHELL) return [process.env.SHELL]
    return platform === 'darwin' ? ['/bin/zsh', '/bin/bash'] : ['/bin/bash', '/bin/sh']
  }

  // 在指定项目目录创建新的终端会话。
  function create (cwd, dimensions = {}) {
    kill()
    const cols = dimensions.cols || 120
    const rows = dimensions.rows || 24
    validateDimensions(cols, rows)
    const selected = spawnFirstAvailableShell(pty, getShellCandidates(), cwd, cols, rows)
    const sessionId = createId()
    current = { sessionId, cwd, shellName: selected.shellName, process: selected.process }
    current.process.onData((data) => emit({ type: 'data', sessionId, data }))
    current.process.onExit(({ exitCode, signal }) => {
      emit({ type: 'exit', sessionId, exitCode, signal })
      if (current?.sessionId === sessionId) current = null
    })
    return { sessionId, shellName: selected.shellName, cwd }
  }

  return { create, write, resize, kill, dispose, onEvent, getState }
}
```

Add exact validation behavior:

- `write` accepts only a string whose UTF-8 byte length does not exceed `65536`, checked with `Buffer.byteLength(data, 'utf8')`.
- `resize` accepts integer columns `2-500` and rows `1-200`.
- `kill` calls the PTY process `kill()` once and clears the active session.
- `create` kills an existing session before creating the replacement.
- `spawnFirstAvailableShell` tries candidates in order and throws a Chinese error containing all candidate names if none start.
- `dispose` kills the session and clears listeners.

- [ ] **Step 4: Run the service tests and verify GREEN**

Run:

```powershell
node --test apps/electron/workbench/electron-terminal-session.rules.test.js
node --check apps/electron/workbench/electron-terminal-session.js
```

Expected: all tests pass and syntax check exits `0`.

- [ ] **Step 5: Delete the temporary test and commit**

Delete `apps/electron/workbench/electron-terminal-session.rules.test.js`, verify it no longer exists, then run:

```powershell
git add apps/electron/workbench/electron-terminal-session.js
git commit -m "feat: add electron terminal session service"
```

### Task 3: Expose A Restricted Terminal IPC Bridge

**Files:**
- Modify: `apps/electron/workbench/workbench-handlers.js`
- Modify: `apps/electron/preload.js`
- Modify: `apps/electron/vue3-frontend/src/env.d.ts`
- Test temporarily: `apps/electron/workbench/electron-terminal-ipc.rules.test.js`

**Interfaces:**
- Consumes: `createElectronTerminalSession()` from Task 2 and the existing `selectedProjectRoots` authorization map.
- Produces preload methods `createTerminal`, `writeTerminal`, `resizeTerminal`, `killTerminal`, `onTerminalEvent`.

- [ ] **Step 1: Write a failing authorization test**

Extract and export a small helper from `workbench-handlers.js`:

```js
// 校验终端 IPC 来自当前工作台窗口，阻止其他页面复用终端能力。
function assertWorkbenchSender (event, getWindow) {
  const window = getWindow()
  if (!window || window.isDestroyed() || event.sender.id !== window.webContents.id) {
    throw new Error('终端请求不是来自当前工作台窗口')
  }
}
```

Create `electron-terminal-ipc.rules.test.js` and assert the matching sender succeeds while a different sender throws the exact error above.

- [ ] **Step 2: Run the test and verify RED**

```powershell
node --test apps/electron/workbench/electron-terminal-ipc.rules.test.js
```

Expected: FAIL because `assertWorkbenchSender` is not exported.

- [ ] **Step 3: Register terminal handlers and event forwarding**

In `registerWorkbenchHandlers(getWindow)`:

```js
const terminalSession = createElectronTerminalSession()
const removeTerminalListener = terminalSession.onEvent((terminalEvent) => {
  sendWorkbenchEvent('workbench:terminal-event', terminalEvent)
})

handle('workbench:create-terminal', async (event, project, dimensions) => {
  assertWorkbenchSender(event, getWindow)
  const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
  return { success: true, data: terminalSession.create(authorizedProject.root, dimensions) }
})

// 将终端写入或缩放错误返回当前工作台，不让 IPC 事件异常逃逸到主进程。
const runTerminalEvent = (event, sessionId, callback) => {
  try {
    assertWorkbenchSender(event, getWindow)
    callback()
  } catch (error) {
    const window = getWindow()
    if (window && !window.isDestroyed() && event.sender.id === window.webContents.id) {
      sendWorkbenchEvent('workbench:terminal-event', {
        type: 'error',
        sessionId,
        message: error instanceof Error ? error.message : String(error)
      })
    }
  }
}

ipcMain.on('workbench:write-terminal', (event, sessionId, data) => {
  runTerminalEvent(event, sessionId, () => terminalSession.write(sessionId, data))
})

ipcMain.on('workbench:resize-terminal', (event, sessionId, cols, rows) => {
  runTerminalEvent(event, sessionId, () => terminalSession.resize(sessionId, cols, rows))
})

handle('workbench:kill-terminal', async (event, sessionId) => {
  assertWorkbenchSender(event, getWindow)
  return { success: true, data: terminalSession.kill(sessionId) }
})
```

Extend the existing `before-quit` cleanup to call `terminalSession.dispose()` and `removeTerminalListener()`.

- [ ] **Step 4: Add the preload bridge and TypeScript declarations**

Add the following bridge shape without exposing `ipcRenderer`:

```js
createTerminal: (project, dimensions) => ipcRenderer.invoke('workbench:create-terminal', toPlainData(project), toPlainData(dimensions)),
writeTerminal: (sessionId, data) => send('workbench:write-terminal', sessionId, data),
resizeTerminal: (sessionId, cols, rows) => send('workbench:resize-terminal', sessionId, cols, rows),
killTerminal: (sessionId) => ipcRenderer.invoke('workbench:kill-terminal', sessionId),
onTerminalEvent: (callback) => {
  const listener = (event, terminalEvent) => callback(terminalEvent)
  ipcRenderer.on('workbench:terminal-event', listener)
  return () => ipcRenderer.removeListener('workbench:terminal-event', listener)
},
```

Add these exact declarations to `env.d.ts`:

```ts
interface electronTerminalSession {
  sessionId: string;
  shellName: string;
  cwd: string;
}

interface electronTerminalEvent {
  type: "data" | "exit" | "error";
  sessionId: string;
  data?: string;
  exitCode?: number;
  signal?: number;
  message?: string;
}
```

- [ ] **Step 5: Verify, delete the temporary test, and commit**

Run:

```powershell
node --test apps/electron/workbench/electron-terminal-ipc.rules.test.js
node --check apps/electron/workbench/workbench-handlers.js
node --check apps/electron/preload.js
```

Expected: all exit `0`. Delete `electron-terminal-ipc.rules.test.js`, verify deletion, then commit:

```powershell
git add apps/electron/workbench/workbench-handlers.js apps/electron/preload.js apps/electron/vue3-frontend/src/env.d.ts
git commit -m "feat: expose restricted terminal bridge"
```

### Task 4: Implement Terminal Panel Height Rules

**Files:**
- Create: `apps/electron/vue3-frontend/src/utils/terminal-panel-size.ts`
- Test temporarily: `apps/electron/vue3-frontend/src/utils/terminal-panel-size.rules.test.js`

**Interfaces:**
- Produces: `getTerminalHeight(value, availableHeight): number`.
- Produces: `getStoredTerminalHeight(storageValue, availableHeight): number`.

- [ ] **Step 1: Write failing pure-function tests**

Create `terminal-panel-size.rules.test.js` and load the TypeScript utility through Node's type stripping:

```js
const assert = require('node:assert/strict')
const test = require('node:test')

test('终端高度遵守最小值、默认值和工作区上限', async () => {
  const { getStoredTerminalHeight, getTerminalHeight } = await import('./terminal-panel-size.ts')
  assert.equal(getTerminalHeight(100, 1000), 150)
  assert.equal(getTerminalHeight(220, 1000), 220)
  assert.equal(getTerminalHeight(900, 1000), 650)
  assert.equal(getStoredTerminalHeight('bad-value', 1000), 220)
  assert.equal(getStoredTerminalHeight('360', 1000), 360)
})
```

Run:

```powershell
node --experimental-strip-types --test apps/electron/vue3-frontend/src/utils/terminal-panel-size.rules.test.js
```

- [ ] **Step 2: Run the test and verify RED**

Run the exact Node command from Step 1. Expected: FAIL because `terminal-panel-size.ts` does not exist.

- [ ] **Step 3: Implement exact size normalization**

```ts
const terminalDefaultHeight = 220;
const terminalMinimumHeight = 150;
const terminalMaximumRatio = 0.65;

// 将拖动结果限制在终端允许的最小值和工作区比例内。
export function getTerminalHeight(value: number, availableHeight: number): number {
  const maximum = Math.max(terminalMinimumHeight, Math.floor(availableHeight * terminalMaximumRatio));
  return Math.min(maximum, Math.max(terminalMinimumHeight, Math.round(value)));
}

// 从本地存储读取终端高度，无效值恢复默认高度。
export function getStoredTerminalHeight(storageValue: string | null, availableHeight: number): number {
  const value = Number(storageValue);
  return getTerminalHeight(Number.isFinite(value) ? value : terminalDefaultHeight, availableHeight);
}

export { terminalDefaultHeight };
```

- [ ] **Step 4: Verify GREEN, delete the temporary test, and commit**

Run:

```powershell
node --experimental-strip-types --test apps/electron/vue3-frontend/src/utils/terminal-panel-size.rules.test.js
npm exec vue-tsc -- --noEmit
```

Expected: both commands exit `0`. Delete the rules test, then commit:

```powershell
git add apps/electron/vue3-frontend/src/utils/terminal-panel-size.ts
git commit -m "feat: add terminal panel size rules"
```

### Task 5: Build The Xterm Vue Component

**Files:**
- Create: `apps/electron/vue3-frontend/src/components/electron-interactive-terminal.vue`
- Modify: `apps/electron/vue3-frontend/src/style.css`

**Interfaces:**
- Consumes props `{ project: projectProfile | null, active: boolean }`.
- Consumes preload terminal methods from Task 3.
- Produces an xterm surface that creates, writes, resizes, restarts, and closes the current project session.

- [ ] **Step 1: Create the component with explicit lifecycle state**

Use these refs, not `reactive`:

```ts
const terminalElement = ref<HTMLElement | null>(null);
const session = ref<electronTerminalSession | null>(null);
const connectionStatus = ref<"idle" | "connecting" | "ready" | "exited" | "error">("idle");
const errorMessage = ref("");
const terminalInstance = ref<Terminal | null>(null);
const fitAddon = ref<FitAddon | null>(null);
```

Implement methods with Chinese comments:

- `mountTerminal()` creates `Terminal`, loads FitAddon, attaches `onData`, and registers `ResizeObserver`.
- `createSession()` calls `workbenchApi.createTerminal(project, dimensions)` after the container is fitted.
- `fitTerminal()` calls FitAddon, then `resizeTerminal(sessionId, cols, rows)` only when dimensions changed.
- `handleTerminalEvent()` ignores events for other session IDs and writes data with `terminal.write`.
- `restartTerminal()` kills the active session, clears the xterm screen, and creates a replacement.
- `disposeTerminal()` removes listeners, disconnects `ResizeObserver`, kills the session, and disposes xterm.

- [ ] **Step 2: Handle project and visibility changes**

Add watchers:

```ts
// 项目切换时关闭旧终端，并在新项目目录创建会话。
watch(() => props.project?.id, async () => {
  await restartTerminal();
});

// 切换回交互终端后重新计算字符网格尺寸。
watch(() => props.active, async (active) => {
  if (!active) return;
  await nextTick();
  fitTerminal();
});
```

When `window.workbenchApi` is unavailable, render “请在 Electron 窗口使用交互终端” and do not create a session.

- [ ] **Step 3: Add focused terminal surface styles**

Add public styles without `gap`:

```css
.interactive-terminal { position: relative; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: hidden; background: #17232c; }
.interactive-terminal-surface { width: 100%; height: 100%; padding: 8px 10px; }
.interactive-terminal .xterm { height: 100%; }
.interactive-terminal-state { display: flex; position: absolute; z-index: 2; inset: 0; align-items: center; justify-content: center; color: #8fa0ad; background: #17232c; font-size: 11px; }
.interactive-terminal-restart { margin-left: 8px; }
```

- [ ] **Step 4: Verify TypeScript and commit**

Run:

```powershell
npm exec vue-tsc -- --noEmit
```

Expected: exit `0`. Commit:

```powershell
git add apps/electron/vue3-frontend/src/components/electron-interactive-terminal.vue apps/electron/vue3-frontend/src/style.css
git commit -m "feat: add xterm terminal component"
```

### Task 6: Add Real Views And Vertical Resizing To The Bottom Panel

**Files:**
- Modify: `apps/electron/vue3-frontend/src/components/electron-terminal-panel.vue`
- Modify: `apps/electron/vue3-frontend/src/views/build-workbench.vue`
- Modify: `apps/electron/vue3-frontend/src/style.css`

**Interfaces:**
- Consumes: `electron-interactive-terminal.vue`, `getTerminalHeight`, current task-log props, and `currentProject`.
- Produces: a single bottom panel with functional `terminal` and `logs` views.

- [ ] **Step 1: Extend the panel API and local state**

Add `project: projectProfile | null` to props and these refs:

```ts
const activeView = ref<"terminal" | "logs">("terminal");
const panelHeight = ref(terminalDefaultHeight);
const dragging = ref(false);
const dragStartY = ref(0);
const dragStartHeight = ref(terminalDefaultHeight);
```

Add computed state with Chinese comments:

```ts
// 返回面板当前可用高度，用于限制拖动上限。
const availableHeight = computed(() => panelElement.value?.parentElement?.clientHeight || window.innerHeight - 48);

// 返回任务日志标签是否需要显示运行状态。
const taskRunning = computed(() => props.status === "running");
```

- [ ] **Step 2: Implement pointer-based vertical resizing**

Implement `startResize`, `handleResize`, `stopResize`, and `resetHeight` with these rules:

```ts
// 开始记录拖动起点和当前面板高度。
function startResize(event: PointerEvent) {
  if (window.matchMedia("(max-width: 760px)").matches || expanded.value) return;
  dragging.value = true;
  dragStartY.value = event.clientY;
  dragStartHeight.value = panelHeight.value;
  window.addEventListener("pointermove", handleResize);
  window.addEventListener("pointerup", stopResize, { once: true });
}

// 根据指针纵向位移更新终端高度。
function handleResize(event: PointerEvent) {
  if (!dragging.value) return;
  panelHeight.value = getTerminalHeight(dragStartHeight.value + dragStartY.value - event.clientY, availableHeight.value);
}

// 结束拖动并持久化最终高度。
function stopResize() {
  dragging.value = false;
  localStorage.setItem("electron-terminal-height", String(panelHeight.value));
  window.removeEventListener("pointermove", handleResize);
}
```

Use `onUnmounted` to remove both pointer listeners even if the pointer leaves the window.

- [ ] **Step 3: Replace the single log body with two functional views**

The template must include:

```vue
<div
  class="terminal-resize-handle"
  role="separator"
  aria-orientation="horizontal"
  aria-label="调整终端高度"
  @pointerdown="startResize"
  @dblclick="resetHeight"
/>

<button :class="['terminal-view-button', { active: activeView === 'terminal' }]" @click="activeView = 'terminal'">交互终端</button>
<button :class="['terminal-view-button', { active: activeView === 'logs' }]" @click="activeView = 'logs'">
  任务日志<span v-if="taskRunning" class="terminal-running-mark"></span>
</button>

<electron-interactive-terminal v-show="activeView === 'terminal'" :project="project" :active="activeView === 'terminal'" />
<div v-show="activeView === 'logs'" ref="logElement" class="terminal-output" aria-live="polite">
  <span v-if="logs.length === 0">{{ emptyText }}</span>
  <p v-for="(line, index) in logs" :key="`${index}-${line}`">{{ line }}</p>
</div>
```

Show copy, clear, cancel, and retry controls only in the task-log view. Keep expand/reduce available in both views.

- [ ] **Step 4: Pass the current project and add responsive styles**

In `build-workbench.vue`, add `:project="currentProject"` to `electron-terminal-panel`.

Add styles:

```css
.electron-terminal { position: relative; flex: 0 0 auto; }
.terminal-resize-handle { position: absolute; z-index: 4; top: -3px; right: 0; left: 0; height: 7px; cursor: ns-resize; }
.terminal-resize-handle::before { position: absolute; top: 3px; right: 0; left: 0; height: 1px; content: ""; background: #465864; }
.terminal-view-switch { display: flex; min-width: 0; height: 100%; align-items: center; }
.terminal-view-button { height: 28px; padding: 0 8px; border: 0; color: #91a2af; background: transparent; font-size: 11px; }
.terminal-view-button + .terminal-view-button { margin-left: 4px; }
.terminal-view-button.active { color: #ffffff; border-bottom: 2px solid #48a9ea; }
.terminal-running-mark { display: inline-block; width: 6px; height: 6px; margin-left: 6px; border-radius: 50%; background: #48a9ea; }
```

At `max-width: 760px`, set height to `220px !important` and hide `.terminal-resize-handle`.

- [ ] **Step 5: Verify layout behavior and commit**

Run Vue type checking, then inspect at `1920x1080`, `1280x900`, `1024x900`, and `375x812`. Verify no horizontal overflow and no overlap between content, toolbar, terminal, and task logs.

Commit:

```powershell
git add apps/electron/vue3-frontend/src/components/electron-terminal-panel.vue apps/electron/vue3-frontend/src/views/build-workbench.vue apps/electron/vue3-frontend/src/style.css
git commit -m "feat: add resizable terminal workspace"
```

### Task 7: Verify The Real Electron Terminal End To End

**Files:**
- Verify all files changed by Tasks 1-6.
- Do not create permanent test or screenshot files.

**Interfaces:**
- Consumes the complete terminal feature.
- Produces verified interactive behavior in the real Electron window.

- [ ] **Step 1: Run static verification**

```powershell
node --check apps/electron/workbench/electron-terminal-session.js
node --check apps/electron/workbench/workbench-handlers.js
node --check apps/electron/preload.js
npm exec vue-tsc -- --noEmit
```

Run the Vue command from `apps/electron/vue3-frontend`. Expected: all commands exit `0`.

- [ ] **Step 2: Scan project constraints**

```powershell
rg -n "gap\s*:|reactive\(" apps/electron/vue3-frontend/src
rg --files apps/electron -g "*.rules.test.js"
```

Expected: no new CSS `gap`, no new `reactive`, and no temporary rules tests.

- [ ] **Step 3: Start the real Electron workbench**

Run:

```powershell
npm run ui
```

Expected: one responsive `Electron 可视化界面` window opens and the interactive terminal creates a PowerShell session in the selected project directory.

- [ ] **Step 4: Exercise real terminal commands**

Execute these commands in the embedded terminal:

```powershell
Get-Location
node -v
npm -v
node -e "setInterval(() => console.log(Date.now()), 500)"
```

Expected: the directory equals the selected project root, version commands print successfully, the long-running command streams output, and `Ctrl+C` returns to the prompt.

- [ ] **Step 5: Exercise panel interactions**

Verify:

- Dragging upward increases height and dragging downward decreases height.
- Height never goes below `150px` or above `65%` of the work area.
- Double-click restores `220px`.
- Restarting the window restores the saved height.
- “交互终端”和“任务日志” switch real content.
- Running a workbench task marks “任务日志” without replacing terminal output.
- Project switching closes the old Shell and opens a new one in the new project root.

- [ ] **Step 6: Check runtime errors and process cleanup**

Verify the Electron console has no new warnings or errors. Close the window and use a process query to confirm no PowerShell PTY process remains under the Electron process tree.

- [ ] **Step 7: Final diff review and commit any verification-only corrections**

Run:

```powershell
git diff --check
git status --short
```

Do not include generated screenshots, `.rules.test.js`, build output, or unrelated user changes. If a verification correction was required, commit only its scoped files with:

```powershell
git commit -m "fix: complete interactive terminal verification"
```
