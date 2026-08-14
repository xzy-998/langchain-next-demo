# Electron Visual Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 NSIS 页面升级为“Electron 可视化界面”命令中心，并增加网络与代理变化自动检查、白名单命令执行和实时日志。

**Architecture:** 主进程新增独立网络监控器和命令运行器，渲染进程只能通过受限 IPC 查询命令、执行白名单命令、取消任务和接收状态事件。Vue 工作台使用 A“命令中心”布局，现有 NSIS 配置与构建组件移动到“构建与打包”视图继续复用。

**Tech Stack:** Electron 43、Node.js CommonJS、Vue 3、TypeScript、Element Plus、electron-builder、NSIS。

## Global Constraints

- 所有产品标题统一为“Electron 可视化界面”。
- 不暴露任意 Shell 执行接口，Windows 命令通过参数数组交给 `cmd.exe`。
- 不修改系统、Git、npm 或 Electron 全局代理设置。
- 不使用 CSS `gap`。
- Vue 对象状态使用 `ref`，不使用 `reactive`。
- 新增方法必须包含简洁中文作用注释。
- 临时测试文件在验证后删除，不执行 `npm run build`。

---

### Task 1: 网络与代理监控

**Files:**
- Create: `apps/electron/workbench/electron-network-monitor.js`
- Modify: `apps/electron/update-publisher-network.js`
- Temporary Test: `apps/electron/workbench/electron-network-monitor.rules.test.js`

**Interfaces:**
- Produces: `createNetworkMonitor(options)`，返回 `start()`、`stop()`、`check(options)`、`getLatest()` 和 `onChange(listener)`。
- Produces: `selectPublishRoute(report)`，返回 `{ mode: "direct" | "proxy" | "blocked", proxy: string, reason: string }`。

- [ ] **Step 1: 编写失败测试**

测试代理凭据脱敏、网络指纹变化、过期缓存强制刷新、代理失败后直连回退，以及代理和直连均失败时阻止发布。

- [ ] **Step 2: 运行失败测试**

Run: `node apps/electron/workbench/electron-network-monitor.rules.test.js`
Expected: FAIL，提示网络监控模块或导出方法不存在。

- [ ] **Step 3: 实现网络监控器**

使用 Electron `net.isOnline()`、`session.defaultSession.resolveProxy()`、环境变量代理和 Windows WinHTTP 代理生成网络指纹。分别用带超时的轻量请求检查 npm 镜像、Gitee Git 地址和更新源地址；报告只保留脱敏后的代理地址。

- [ ] **Step 4: 接入发布代理选择**

让 `detectPublishProxy()` 接收网络报告，优先选择已经验证可用的环境变量代理，其次选择 WinHTTP 代理，再回退直连；所有选择只作用于单次 Git 参数。

- [ ] **Step 5: 验证并删除临时测试**

Run: `node apps/electron/workbench/electron-network-monitor.rules.test.js`
Expected: PASS。

Delete: `apps/electron/workbench/electron-network-monitor.rules.test.js`

### Task 2: Electron 白名单命令运行器

**Files:**
- Create: `apps/electron/workbench/electron-command-runner.js`
- Modify: `apps/electron/workbench/build-runner.js`
- Temporary Test: `apps/electron/workbench/electron-command-runner.rules.test.js`

**Interfaces:**
- Produces: `createCommandCatalog(project)`，返回命令中心显示的分组命令。
- Produces: `createElectronCommandRunner(options)`，返回 `list(project)`、`start(commandId, project, options)`、`cancel(commandId)` 和 `getState()`。
- Consumes: Task 1 的 `networkMonitor.check({ force, target })`。

- [ ] **Step 1: 编写失败测试**

测试命令白名单、平台禁用、项目脚本校验、联网命令执行前网络检查、同时只运行一个命令、流式日志和取消状态。

- [ ] **Step 2: 运行失败测试**

Run: `node apps/electron/workbench/electron-command-runner.rules.test.js`
Expected: FAIL，提示命令运行器不存在。

- [ ] **Step 3: 实现命令目录**

声明 `start`、`start:latest`、`dev`、`ui`、`ui:setup`、`web`、`setup`、`ensure:win-icon`、`build:prepare`、`build`、`build:win`、`build:mac`、`build:linux`、`update:publish:win`、`update:publish:mac`、`update:publish:linux`，每条命令包含分组、平台、工作目录、确认策略和网络目标。

- [ ] **Step 4: 实现安全执行和取消**

复用 `runCommandStep()`，保留 `shell: false`，Windows 使用包管理器 `.cmd` 参数数组；命令状态统一为 `idle`、`running`、`success`、`failed`、`cancelled`。

- [ ] **Step 5: 验证并删除临时测试**

Run: `node apps/electron/workbench/electron-command-runner.rules.test.js`
Expected: PASS。

Delete: `apps/electron/workbench/electron-command-runner.rules.test.js`

### Task 3: 受限 IPC 与网络事件

**Files:**
- Modify: `apps/electron/workbench/workbench-handlers.js`
- Modify: `apps/electron/preload.js`
- Modify: `apps/electron/vue3-frontend/src/env.d.ts`
- Modify: `apps/electron/main.js`

**Interfaces:**
- Produces IPC: `workbench:list-electron-commands`、`workbench:start-electron-command`、`workbench:cancel-electron-command`、`workbench:get-network-status`、`workbench:check-network`、`workbench:network-changed`、`workbench:command-event`。
- Consumes: Task 1 网络监控器和 Task 2 命令运行器。

- [ ] **Step 1: 注册网络监控生命周期**

工作台主窗口准备完成后启动 30 秒监控，应用退出时停止定时器。网络报告变化时向渲染进程发送脱敏后的报告。

- [ ] **Step 2: 注册命令 IPC**

所有命令请求先通过现有项目授权校验；主进程只接收命令 ID、项目档案和确认标志，不接收任意命令文本。

- [ ] **Step 3: 扩展 preload 和类型**

公开列出命令、启动、取消、手动网络复检以及命令/网络事件监听方法；为命令、状态、日志和网络报告补齐 TypeScript 接口。

- [ ] **Step 4: 检查主进程语法**

Run: `node --check apps/electron/workbench/workbench-handlers.js`

Run: `node --check apps/electron/preload.js`

Expected: 两条命令均为 PASS。

### Task 4: 工作台框架与产品改名

**Files:**
- Create: `apps/electron/vue3-frontend/src/components/electron-command-sidebar.vue`
- Modify: `apps/electron/vue3-frontend/src/views/build-workbench.vue`
- Modify: `apps/electron/vue3-frontend/src/style.css`
- Modify: `apps/electron/vue3-frontend/index.html`
- Modify: `apps/electron/main.js`
- Modify: `apps/electron/package.json`

**Interfaces:**
- Produces Vue state: `activeSection`，值为 `commands`、`development`、`build`、`publish`、`history`、`diagnostics`、`settings`。
- Produces events: `select-section`、`select-project`。

- [ ] **Step 1: 实现 A 命令中心布局框架**

标题栏显示“Electron 可视化界面”和当前项目；主体采用左侧导航、中间工作区、右侧操作区、底部终端四区布局。1280px 以下隐藏右侧操作区，760px 以下改成单列。

- [ ] **Step 2: 接入导航和现有视图**

默认打开 `commands`；“构建与打包”继续渲染现有 NSIS 表单、预览和侧栏；历史、诊断和 CI 继续复用现有抽屉组件。

- [ ] **Step 3: 全局改名**

修改 HTML 标题、BrowserWindow 标题、页面标题和 `package.json` 描述。保留脚本名称，避免破坏已有命令调用。

- [ ] **Step 4: 静态检查 CSS**

Run: `rg -n "\bgap\s*:" apps/electron/vue3-frontend/src`

Expected: 无新增匹配。

### Task 5: 命令中心、右侧操作区与网络状态

**Files:**
- Create: `apps/electron/vue3-frontend/src/components/electron-command-center.vue`
- Create: `apps/electron/vue3-frontend/src/components/electron-command-panel.vue`
- Create: `apps/electron/vue3-frontend/src/components/electron-network-status.vue`
- Modify: `apps/electron/vue3-frontend/src/views/build-workbench.vue`
- Modify: `apps/electron/vue3-frontend/src/style.css`

**Interfaces:**
- Consumes: Task 3 的命令和网络 API。
- Produces events: `run-command`、`check-network`、`open-output`。

- [ ] **Step 1: 实现环境摘要与命令分组**

显示 Electron、渲染框架、electron-builder、目标平台和打包器；按开发与运行、准备与诊断、桌面打包、更新发布四组渲染真实命令。

- [ ] **Step 2: 实现确认与禁用状态**

安装依赖、临时注入、完整打包和更新发布必须显示项目、命令、目录和影响范围；不支持当前平台的命令显示原因并禁用。

- [ ] **Step 3: 实现网络状态**

显示在线直连、在线代理、局部不可用、离线和检查中；提供手动复检按钮，网络变化时显示一次非阻塞提示。

- [ ] **Step 4: 实现右侧快速操作**

根据平台显示主构建动作、环境检查、当前任务、进度和输出目录，不重复全部命令列表。

### Task 6: 底部终端与命令状态

**Files:**
- Create: `apps/electron/vue3-frontend/src/components/electron-terminal-panel.vue`
- Modify: `apps/electron/vue3-frontend/src/views/build-workbench.vue`
- Modify: `apps/electron/vue3-frontend/src/style.css`

**Interfaces:**
- Consumes: Task 3 的 `workbench:command-event`。
- Produces events: `cancel-command`、`copy-log`、`clear-log`、`toggle-expanded`。

- [ ] **Step 1: 实现固定高度终端**

提供“终端”“构建日志”“问题”标签，日志区域固定高度且自动滚动，支持复制、清空和展开。

- [ ] **Step 2: 接入命令事件**

命令启动、输出、成功、失败、取消统一写入状态；页面切换不清除当前命令和日志。

- [ ] **Step 3: 接入取消和重试**

运行中显示取消按钮，失败后显示重新执行按钮；重新执行仍经过平台、项目、确认和网络检查。

### Task 7: 集成验证与清理

**Files:**
- Modify: `apps/electron/README.md`
- Verify: all modified Electron and Vue files

**Interfaces:**
- Consumes: Tasks 1-6 的完整工作台功能。
- Produces: 可交付的 Electron 可视化界面。

- [ ] **Step 1: 更新使用文档**

记录命令中心、网络状态、代理选择顺序、手动复检、命令确认、取消和日志查看方式。

- [ ] **Step 2: 运行 Node.js 语法检查**

Run: `node --check` 覆盖所有新增和修改的主进程 JavaScript 文件。

Expected: 全部 PASS。

- [ ] **Step 3: 运行 Vue 类型检查**

Run: `npm exec vue-tsc -- --noEmit`

Working directory: `apps/electron/vue3-frontend`

Expected: PASS；不执行 `npm run build`。

- [ ] **Step 4: 启动开发界面并检查视口**

Run: `npm run ui`

使用浏览器/Electron 截图检查 1440px、1280px、1024px、760px 和 375px，无重叠、文本溢出和横向滚动。

- [ ] **Step 5: 清理临时文件**

删除所有 `.rules.test.js`、临时截图和本次视觉头脑风暴目录；确认 `git status` 中只剩实现文件和既有用户修改。
