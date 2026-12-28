结论：998_code（`ai-chat` 分支，HEAD `c017447`，125 次提交）是本地优先的桌面 AI 编程助手，后端为 NestJS 10 + LangChain/LangGraph 插件化智能体运行时，前端为 Vue 3 聊天工作台，外层由 Electron 44.0.0 封装并产出 NSIS 安装包；主要风险集中在三个超大文件（`stores/chat.ts` 2,731 行、`harness/plugins/workspace.ts` 985 行、`mcp-manager.ts` 512 行）与手工维护的前后端契约。

## 一、分析对象与事实口径

- 仓库：`langchain-next-demo`，当前分支 `ai-chat`，主分支 `master`。
- HEAD：`c017447`（工作台清理批次），`git rev-list --count HEAD` 结果为 125。
- 分析日期：2026-12-18。
- 分析范围：`src/`、`apps/vue-frontend/`、`apps/electron/`、`scripts/`、根 `package.json`、`README.md`。
- 行数口径：按 `split('\n').length` 统计（含空行、注释与文件末尾换行），前后端、测试与工作台同一口径。
- 后端规模：非测试 55 个文件 6,774 行；测试 22 个文件 3,312 行。
- 前端规模：`apps/vue-frontend/src` 60 个文件 16,306 行；`apps/vue-frontend/tests` 5 个文件 409 行。
- 桌面壳规模：`apps/electron/chat` 13 个文件 884 行，其中生产文件 688 行。
- 可视化工作台规模：`apps/electron/workbench` 顶层 95 个 JS 文件 13,658 行（生产 63 个 9,490 行，测试 32 个）；整个 workbench 目录 133 个文件 18,371 行，测试 46 个。
- Electron 测试脚本：`apps/electron/package.json` 的 `test` 命令共 69 条，全部对应实际存在的测试文件。
- 事实约束：本文中的文件路径、行数、路由、工具名、事件名、测试数均来自当前仓库直接统计与源码读取。

## 二、项目定位与演进

### 2.1 分支与产品定位

- `master`：主干，维护 NestJS、Vue、Electron 基础能力与稳定入口。
- `ai-chat`：独立桌面聊天与 AI 协作产品线，包含自动化流程、任务协作和 Git 工作区管理。
- `anime-frame-studio`：独立的动漫分镜工作台，负责分镜生成、帧播放和媒体编辑。
- `local-project-manager`：本机项目管理工具，负责项目工作区、Git、Node、Docker、Nginx、健康检查和任务管理。
- 三条功能分支分别维护产品能力，按需求整合，不默认合并到 `master`。
- 远端：本地分支 4 条；`origin`（Gitee）4 条；`github` 5 条（`ai-chat`、`anime-frame-studio`、`local-project-manager`、`main`、`master`，其中 `main` 与 `master` 同指 `ed7bd6a`）；推送脚本把本地 `master` 映射为 `github` 的 `main`，其余分支同名。
- 根 `package.json` 双远程推送脚本：`push:all`、`push:master`、`push:ai-chat`、`push:anime-frame-studio`、`push:local-project-manager`。
- 运行环境要求：Node.js `>=22.12.0`（`apps/electron/package.json` 的 `engines`）。
- 默认端口：NestJS 后端 `32000`，Swagger `/api-docs`，Vue 前端 `33000`；`src/main.ts` 显式拒绝 `517` 开头端口。
- Electron 安装版不固定端口：内置后端 `bootstrap({ port: 0, host: '127.0.0.1' })` 取随机本机端口。

### 2.2 命令入口

- `npm run install:all`：依次安装根目录、`apps/vue-frontend`、`apps/electron`、`apps/electron/vue3-frontend`、`apps/electron/vue-userList` 依赖，任一步失败即停止。
- `npm run start:all`：`node scripts/start-langchain.mjs`，同时启动 NestJS、Vue 聊天前端和 Electron。
- `npm run electron:chat`：同 `electron`，附加 `--chat-project-picker`，启用新建项目的系统文件夹选择。
- `npm run build:chat:win`：调用 `scripts/build-chat-installer.cjs`，构建含聊天前后端的 Windows 安装包到 `output/chat`。
- `npm run build`：`scripts/build-chat-installer.cjs --prepare`，编译内置 NestJS 后端与同源聊天页面；`npm run build:win`：`--package-only`，仅把已编译前后端打入 Windows 安装包。
- `npm run push:ai-chat`：`scripts/push-all.mjs` 将 `ai-chat` 同时推送到 Gitee 与 GitHub，任一失败返回非零码。
- 脚本目录 `scripts/` 共 5 个文件：`build-chat-installer.cjs`、`port-policy.js`、`prepare-start-all.mjs`、`push-all.mjs`、`start-langchain.mjs`。

### 2.3 提交轨迹

- 近期批次按「功能 → 缺陷修复 → 清理」循环推进。
- `19c97d7`：权限四档与审批白名单、提交剥离 AI 署名、`/goal`、回合级 diff 卡、限额定时重试、归档撤销；删除会话轨迹链路、占位插件、旧模型配置 UI 等死代码。
- `31e771a`：删除未使用样式；设置页移除 5 个装饰开关；SSE 泵三路由收敛公共骨架；`automation-runner` 复用 `runShell`；内置技能收敛到 `skill-catalog.ts`；移除空 `readTurn`。
- `b31b40c`：17 项修复，含定时重试倒计时、Windows 多行命令改写临时脚本、跨会话误重试、补全索引越界、思考等级写回、续写图片批次、备份导入中断、队列恢复守卫、`sendNow` 覆盖、用量按会话记录、署名剥离、技能小写、MCP 改名重建、日志读取超时、目录选择桥接。
- `478fafd`：计划模式硬约束、后台进程退出告知、编辑器打开与工具卡路径定位、子任务产出摘录与按需读取、回合改动一键撤销、`hooks.json` 扩展点、多窗口并行会话。
- `c017447`：回合结束采集补丁；多窗口缓存注册一次性化；进程 `timedOut` 透出；`comparablePath` 收敛；分派回合补齐思考与计划事件消费；审批请求合并复用会话动作；未使用样式、无调用方函数、残留桥接删除；状态文案映射合并；后端重复实现合并。
- 更早节点：`8c644a5` 会话回收站；`e2c7238` 上游统一重试；`9c6261e` 内联分派；`e64223b` 15 处体检修复；`ed7bd6a` 内置 7-Zip 25.01 并行解压；`2726ae3` macOS 打包与 ICNS。
- 提交信息的约定：不使用 AI 署名尾行，不写「参照某工具」类来源描述。

## 三、三层架构总览

| 层 | 目录 | 技术栈 | 体量 | 职责 |
| --- | --- | --- | --- | --- |
| 后端 | `src/` | NestJS 10、LangChain core ^1.2.5、LangGraph ^1.4.9、OpenAI ^1.5.6、MCP SDK ^1.32.2、TypeScript ^5.7.2 | 生产 55 文件 6,774 行；测试 22 文件 3,312 行 | 智能体循环、工具、审批、会话流式、分派、工作区、自动化、工作流、MCP、代码审阅 |
| 前端 | `apps/vue-frontend/` | Vue ^3.5.13、Pinia ^3.0.1、Vue Router ^4.5.0、Element Plus ^2.9.7、xterm ^6.0.0、Vite ^6.1.0、vue-tsc ^2.2.0 | `src` 60 文件 16,306 行 | 聊天时间线、输入区、侧栏、设置、模型库、MCP 面板、工作流/自动化/审阅页面 |
| 桌面壳 | `apps/electron/chat/` | Electron 44.0.0、electron-builder ^26.15.3 | 13 文件 884 行 | 窗口、托盘、内嵌后端生命周期、内置浏览器驱动、PTY 终端、IPC 安全、数据目录、NSIS 打包 |
| 可视化工作台 | `apps/electron/workbench/` | Electron + Node 原生 JS | 133 文件 18,371 行，顶层 95 JS 13,658 行 | 可视化打包、NSIS 工具链、自动更新发布、项目工作区、诊断与质量中心 |
| 共享运行时 | `apps/electron/injected-runtime/vue-userList/electron/` | Node 原生 JS | 14 文件 2,259 行 | 聊天缓存、密钥加密、桌面安全、更新配置与发布 |

- 数据流：Vue 前端通过 `/api/*` 调用 NestJS；桌面版由 Electron 主进程 `utilityProcess.fork` 启动 `apps/electron/chat/backend.js`，后端以同源方式托管 `apps/vue-frontend/dist` 与 API。
- 开发链路：`scripts/start-langchain.mjs` 并行拉起 NestJS、Vite 与 Electron，任一端退出整体停止。
- 打包链路：`scripts/build-chat-installer.cjs` 调用 `src` 编译产物与 `apps/vue-frontend/dist`，按 `apps/electron/chat/electron-builder.cjs` 生成 NSIS 安装包。
- 数据目录：桌面版使用双模式根目录，安装目录可写时用程序旁 `chat-data`（绿色模式），否则回退 `userData/chat-data`；开发版使用项目内 `.chat-data`。
- 共享事实源：`src/harness/skill-catalog.ts` 被前后端同时引用，内置 `review` 与 `explain` 两个技能。
- 路径比较事实源：`apps/electron/workbench/path-compare.js` 的 `comparablePath`，Windows 下统一小写后再比较。

## 四、后端一：NestJS 控制面与接口清单

### 4.1 启动与全局配置

- `src/main.ts` 42 行，导出 `bootstrap(options: { port?: number; host?: string; frontendRoot?: string })`。
- `NestFactory.create(AppModule, { bodyParser: false })` 关闭默认解析器，改挂 `json({ limit: "512mb" })` 与 `urlencoded({ extended: true, limit: "512mb" })`，支持多图 Base64 请求。
- `app.enableShutdownHooks()`：正常停止时释放后台调度、网络请求与命令进程树。
- `options.frontendRoot` 存在时挂静态目录；`app.enableCors()` 全开。
- 全局管道：`ValidationPipe({ transform: true, whitelist: true })`，配合 DTO 的 `class-validator` 校验。
- 全局过滤器：`UnifyExceptionFilter`（`src/unify-exception.filter.ts` 22 行），统一异常响应格式。
- Swagger：标题 `LangGraph Nest API`，版本 `1.0`，挂载 `/api-docs`。
- `src/app.module.ts` 25 行，聚合全局 `ConfigModule`（读 `.env.local`、`.env`）与 `ChatModule`、`AutomationsModule`、`CodeReviewModule`、`McpModule` 4 个业务模块。
- `src/app.controller.ts` 17 行，`GET /` 返回服务状态。
- `src/app.service.ts` 13 行。

### 4.2 模块规模表

| 模块 | 非测试行数 | 文件数 | 核心文件与行数 |
| --- | ---: | ---: | --- |
| `harness` | 2,604 | 17 | `plugins/workspace.ts` 985、`plugins/agent-loop.ts` 415、`plugins/llm.ts` 153、`plugins/browser.ts` 149、`plugins/hooks.ts` 135、`kernel.ts` 110 |
| `chat` | 1,460 | 6 | `dispatch-runner.ts` 466、`chat.service.ts` 458、`chat.controller.ts` 264、`dto/chat-request.dto.ts` 223 |
| `mcp` | 922 | 7 | `mcp-manager.ts` 512、`mcp.dto.ts` 129、`mcp.service.ts` 84、`mcp-types.ts` 76 |
| `automations` | 575 | 6 | `automation-engine.ts` 293、`automation-runner.ts` 166、`automations.controller.ts` 59 |
| `workflows` | 514 | 4 | `workflow-runner.ts` 226、`coordinated-workflow.ts` 136、`workflow-types.ts` 86 |
| `workspaces` | 348 | 6 | `git-workspaces.ts` 112、`workspace-review.ts` 97、`workspace-comparison.ts` 65 |
| `code-review` | 136 | 3 | `code-review.controller.ts` 80、`code-review.service.ts` 49 |
| 根文件 | 215 | 6 | `secret-box.ts` 96、`main.ts` 42、`app.module.ts` 25、`unify-exception.filter.ts` 22 |

### 4.3 路由总表（共 49 条）

`ChatController`（`@Controller("api")`，27 条）：

- `GET /api/workspaces/branches`：读取仓库本地分支与工作区占用。
- `POST /api/workspaces/prepare`：为目标分支准备独立工作区。
- `POST /api/workspaces/git`：在任务工作区执行完整 Git 命令。
- `POST /api/workspaces/changes`：读取已暂存、未暂存及未跟踪变更。
- `POST /api/workspaces/files`：按文件列出变更与暂存状态。
- `POST /api/workspaces/file-diff`：读取指定文件的暂存差异或新文件预览。
- `POST /api/workspaces/index`：暂存或取消暂存单个文件，保留工作树内容。
- `POST /api/workspaces/compare`：只读比较任务分支与本地基线，列出提交与文件快照。
- `POST /api/workspaces/compare-file`：读取固定分支快照中的单文件差异。
- `POST /api/workflows/run`：按顺序模板、动态交接或协调模式协作，SSE 返回执行与交接记录。
- `GET /api/plugins`：列出当前挂载的宿主插件。
- `POST /api/chat`：非流式模型对话。
- `POST /api/chat/stream`：流式插件化 Agent 循环（SSE）。
- `POST /api/chat/compact`：压缩当前对话上下文。
- `POST /api/models`：获取模型列表。
- `POST /api/models/test`：用聊天同款路径发最小请求并透传真实结果。
- `GET /api/workspace`：查看工作区是否接入。
- `POST /api/workspace/root`：切换聊天工作区根目录。
- `GET /api/workspace/files`：列出工作区文件。
- `GET /api/workspace/file`：读取工作区文件。
- `PUT /api/workspace/file`：写入工作区文件。
- `POST /api/workspace/command`：在工作区运行命令。
- `GET /api/workspace/diff`：读取工作区 `git diff`。
- `GET /api/workspace/turn-patch`：基线干净时抓取 `diff HEAD --binary` 切片。
- `POST /api/workspace/rollback`：反向应用补丁、删除新建文件并清理暂存。
- `POST /api/chat/dispatch`：内联分派 SSE 入口。
- `POST /api/chat/approve`：批准或跳过等待确认的工具调用，可写入本项目白名单。

`McpController`（`@Controller("api/mcp")`，9 条）：

- `GET /api/mcp/servers`：列出全部 MCP 服务器配置。
- `POST /api/mcp/servers`：新增配置，启用时自动连接。
- `PUT /api/mcp/servers/:id`：更新配置，连接相关字段变化时自动重连。
- `DELETE /api/mcp/servers/:id`：删除配置并断开连接。
- `POST /api/mcp/servers/:id/connect`：手动连接或重连并返回最新状态。
- `POST /api/mcp/servers/:id/disconnect`：手动断开。
- `GET /api/mcp/status`：读取每个服务器的连接状态与工具数量。
- `GET /api/mcp/tools`：聚合已启用服务器的工具清单。
- `POST /api/mcp/call`：调用指定服务器工具，用于配置测试。

`AutomationsController`（`@Controller("api/automations")`，8 条，均先执行 `assertLocalOrigin(request)`）：

- `GET /api/automations`：返回自动化快照；支持 `ETag` 与 `If-None-Match` 304 版本确认。
- `POST /api/automations/jobs`：创建任务。
- `PUT /api/automations/jobs/:id`：更新任务。
- `POST /api/automations/jobs/:id/enabled`：启用或停用。
- `POST /api/automations/jobs/:id/run`：立即运行。
- `POST /api/automations/jobs/:id/stop`：停止运行。
- `DELETE /api/automations/jobs/:id`：删除任务。
- `POST /api/automations/notices/:id/read`：标记通知已读（支持 `all`）。

`CodeReviewController`（`@Controller("api/code-review")`，4 条，全只读，均先执行 `assertLocalOrigin(request)` 并在响应关闭时取消 Git 子进程）：

- `POST /api/code-review/inspect`：读取既有仓库的变更总览，无工作区准备或写操作。
- `POST /api/code-review/file-diff`：只接受精确文件路径与实际差异区域。
- `POST /api/code-review/compare`：读取用户明确指定的本地基线分支快照。
- `POST /api/code-review/compare-file`：快照哈希经 DTO 校验后交比较器核对。

`AppController`（1 条）：

- `GET /`：服务状态。

### 4.4 DTO 与校验要点

- `src/chat/dto/chat-request.dto.ts` 223 行，含 `ChatRequestDto`、`ApproveToolDto`、`CompactRequestDto`、工作区 DTO 等 9 个类；`ChatRequestDto` 必填：`message`、`apiKey`、`baseUrl`、`model`。
- 可选字段：`images`（`dataUrl` 必须匹配 `^data:image/(png|jpeg|webp|gif);base64,`）、`history`、`effort`、`mode`、`subApiKey`、`subBaseUrl`、`subModel`、`subEffort`、`personality`、`goal`、`memories`、`compactedSummary`、`fast`、`permission`、`stripAgentCredits`、`threadId`、`turnId`。
- `effort` 与 `subEffort` 允许 7 档：`minimal/low/medium/high/xhigh/max/ultra`。
- `mode` 允许 3 种：`agent/chat/plan`；`personality` 3 种：`none/friendly/pragmatic`；`permission` 4 档：`request/autoEdits/automatic/full`。
- `MemoryItemDto` 分类 4 种：`user/feedback/project/reference`，含 `id`、`description`、`content`。
- `ModelsRequestDto`：`apiKey`、`baseUrl`；`ModelTestRequestDto` 增加 `model` 与 `timeoutMs`（200～120,000 毫秒），定义于 `src/chat/dto/models-request.dto.ts` 39 行。
- `ApproveToolDto`、`CompactRequestDto`（含 `apiKey`、`baseUrl`、`model`、`history`）同文件定义；工作区 DTO 位于 `src/workspaces/workspace-request.dto.ts` 40 行，共 7 个类。
- `src/mcp/mcp.dto.ts` 129 行，承载服务器增改参数校验。

### 4.5 密钥保护

- `src/secret-box.ts` 96 行，AES-256-GCM 加密落盘。
- 密钥文件：数据目录下 `secret.key`，32 字节，首次自动生成；Windows 忽略 POSIX 权限位，尽力设置 `0o600`。
- 密文格式：`enc:v1:<iv>:<tag>:<密文>`，`iv` 12 字节随机。
- 敏感键匹配：`/api[-_]?key|secret|token|password|credential|auth|^headers$|^env$/i`。
- `headers`、`env` 作为敏感容器整体处理，内部所有字符串叶子全部加密。
- 密钥不匹配时解密返回空串，不抛错，用户可重新填写。
- 与 `apps/electron/injected-runtime/vue-userList/electron/secret-box.js` 保持同一存储格式，主进程与后端进程共用同一数据目录密钥。
- `forgetSecretKey(directory)` 已导出但当前无调用方；主进程更换数据目录时由 `chat-cache.js` 调用 `secret-box.js` 的 `forgetKey(directory)` 清理进程内密钥缓存。

## 五、后端二：Harness 插件内核与工具清单

### 5.1 内核设计（`src/harness/kernel.ts` 110 行）

- 四类资源：`services` 注册表、`listeners` 事件表、`children` 子上下文、`effects` 可逆副作用。
- 服务 API：`provide<T>(key, value)` 返回撤销函数；`get<T>(key)` 缺失抛错；`tryGet<T>(key)` 返回可选值。
- 事件 API：`on(event, handler)` 返回取消函数；`emit(event, ...args)` 广播。
- `plugin(plugin)` 先检查 `inject` 依赖，缺失抛「插件 X 依赖缺失：key」；`apply` 返回的函数注册为 effect；后端内核不广播 `plugin/mounted`（该事件仅前端内核发出）。
- `dispose()` 逆序释放子上下文与 effects；根上下文额外清空服务与监听器。
- 插件元数据：`name`、`description`、`kind`（`core/tool/ui/stub`）、`inject`、`required`；`desktopOnly` 仅前端内核扩展字段。
- `listPlugins()` 展平返回子孙插件元数据；`createHarness(plugins, name = "root")` 逐个挂载（前端内核默认名为 `"ui-root"`）。

### 5.2 后端插件装配顺序（`src/harness/profile.ts` 28 行）

1. `toolsPlugin`：工具注册表 `tools`。
2. `systemPromptPlugin`：分节拼装系统提示词 `systemPrompt`。
3. `llmPlugin`：LangChain 模型工厂 `llm`。
4. `skillsPlugin`：`$技能名` 触发内置技能 `skills`。
5. `compactPlugin`：上下文压缩 `compact`。
6. `planToolPlugin`：`update_plan` 计划工具。
7. `workspacePlugin`：工作区 10 个工具与文件/进程服务 `workspace`。
8. `browserPlugin`：内置浏览器 6 个工具（仅桌面版存在 `process.parentPort` 时注册；开发链路无浏览器工具）。
9. `approvalPlugin`：审批门 `approvals`。
10. `createHooksPlugin()`：`hooks.json` 扩展点 `hooks`。
11. `mcpPlugin`：把启用的 MCP 工具增量注册进工具表。
12. `agentLoopPlugin`：智能体循环 `agentLoop`。

### 5.3 系统提示词（`src/harness/plugins/system-prompt.ts` 66 行）

- 基础段：身份为编码助手，默认中文回答；排版要求结论先行、要点列表、行内代码、关键数字加粗、对比用表格、不堆标题层级。
- 计划模式段：写文件、命令、git 变更、后台进程、MCP、分派与浏览器动作均不提供；只做只读调研；用 `- [ ] 步骤` 产出计划并调用 `update_plan`；不得声称已改文件或执行命令。
- Agent 模式段：人称定义（工作区 = 授权边界）；工具纪律（仅读写文件或执行命令时调工具）；诚实红线（失败如实说明、未执行不称已执行、验证过才说完成）；例外通道（规则冲突先说明）；多步骤任务先 `update_plan`；`browser_*` 可用时主动复现验证界面问题。
- 对话模式段：只回答，不调用改动工作区的工具。
- 附加段：`friendly` 或 `pragmatic` 语气；持续目标 `goal`；压缩摘要 `compactedSummary`；插件片段 `extra`。
- `SystemPrompt` 服务接口：`add(id, text)` 返回移除函数；`build(input)` 返回只含 1 条 `SystemMessage` 的数组 `SystemMessage[]`。

### 5.4 模型调用与重试（`src/harness/plugins/llm.ts` 153 行）

- 使用 `ChatOpenAI` 与 LangGraph `StateGraph`，节点常量 `START`、`END`。
- `LlmFactory.create(config)` 返回 `GraphModel`，具备 `invoke`、`stream`、可选 `bindTools`。
- 统一重试 `retryModelCall` / `retryableStream`：首次调用后最多重试 10 次（`MODEL_CALL_MAX_RETRIES = 10`，共 11 次尝试）。
- 退避：1 秒起步，指数翻倍，封顶 8 秒，乘 `0.7～1.3` 随机抖动；全程最长约 1 分钟。
- 不重试的两种情况：用户主动中止；流式已产出内容后中途报错。
- 显式关闭 openai SDK 与 LangChain `AsyncCaller` 内置重试，避免叠加放大等待。
- `bindTools` 绑定后的模型继承同一重试策略。
- 每次重试将真实错误写入服务端日志；对外只给固定文案「模型请求失败，请检查 Base URL、模型名、Key 和网络配置」，原始错误 `console.error` 落日志。
- `getModelSettings(model, { effort, fast })` 位于 `src/harness/vision.ts` 82 行，按模型名处理推理等级与快速档。

### 5.5 流式事件与工具状态（`src/harness/types.ts` 82 行、`stream.ts` 96 行）

- 8 种 `StreamEvent`：`reasoning`、`message`、`tool`、`plan`、`usage`、`done`、`interrupted`、`error`。
- `tool` 事件 5 种状态：`pending`、`running`、`completed`、`error`、`blocked`。
- `plan` 事件载荷：`steps: PlanStep[]`、`explanation?`；`PlanStep.status` 为 `pending/inProgress/completed`。
- `TokenUsage` 4 字段：`input`、`cached`、`output`、`reasoning`。
- `extractStreamDelta`：兼容字符串内容、数组内容（`text`、`reasoning`、`thinking`）与 `additional_kwargs.reasoning_content`。
- `extractUsage`：从 `usage_metadata` 读取 `input_tokens`、`output_tokens`、`cache_read/cached_tokens`、`reasoning/reasoning_tokens`。
- `accumulateToolCallChunks`：优先按 `tool_call_chunks` 原始分片累积，缺失时退回 `tool_calls`。
- `createHistoryMessages`：过滤空内容，上限截断到 120 条，与前端 `HISTORY_MAX_MESSAGES = 120` 对齐，避免每回合丢失最旧一条导致供应商前缀缓存失效。
- `parseJsonObject`：安全解析字符串为普通对象，非法返回 `{}`。
- `writeSse`：输出 `event: <事件名>\ndata: <JSON>\n\n`。
- `src/harness/abort.ts` 15 行，提供 `abortError`、`isAbortError`、`throwIfAborted`。

### 5.6 工具清单

内置工具共 20 个（不含动态 MCP 工具）：

| 工具名 | 来源 | 说明 |
| --- | --- | --- |
| `read_file` | `workspace.ts` | 按相对路径读取工作区文件 |
| `write_file` | `workspace.ts` | 写入工作区文件，属变更类工具 |
| `list_files` | `workspace.ts` | 列出工作区文件 |
| `run_command` | `workspace.ts` | 在工作区执行命令，属变更类工具 |
| `git_diff` | `workspace.ts` | 读取工作区 diff |
| `git_command` | `workspace.ts` | 执行 Git 命令，属变更类工具 |
| `run_process_background` | `workspace.ts` | 后台启动长驻进程，属变更类工具 |
| `process_output` | `workspace.ts` | 读取后台进程输出 |
| `process_stop` | `workspace.ts` | 停止后台进程 |
| `open_in_editor` | `workspace.ts` | 在编辑器中打开文件 |
| `browser_navigate` | `browser.ts` | 打开 http/https 页面，动作类 |
| `browser_snapshot` | `browser.ts` | 读取页面结构，只读 |
| `browser_click` | `browser.ts` | 点击元素，动作类 |
| `browser_type` | `browser.ts` | 输入文本，动作类 |
| `browser_evaluate` | `browser.ts` | 执行页面脚本，动作类 |
| `browser_close` | `browser.ts` | 关闭隐藏页面，只读放行 |
| `update_plan` | `tools.ts` | 登记与更新计划步骤 |
| `dispatch_subtasks` | `dispatch-runner.ts` | 主回合内联拆分 2～6 个子任务 |
| `read_subtask_output` | `dispatch-runner.ts` | 按 id 读取子任务完整产出 |
| `read_memory` | `agent-loop.ts` | 按 id 读取长期记忆完整内容 |

- MCP 工具命名：`mcp__<key>__<tool>`，由 `mcpPlugin` 动态注册，数量随已连接服务器变化。
- 浏览器 6 工具仅在桌面安装版注册（`process.parentPort` 存在时）；开发链路独立 Nest 后端无 `parentPort`，不注册任何浏览器工具。
- 变更类工作区工具：`write_file`、`run_command`、`git_command`、`run_process_background`。
- 计划模式拦截清单：全部变更类工作区工具、全部 `mcp__*`、`dispatch_subtasks`、`browser_navigate/click/type/evaluate`；既从绑定 schema 中剔除，又在执行侧拦截作纵深防御。

### 5.7 权限四档与审批门

- 四档：`request` 变更类逐次确认；`autoEdits` 仅 `write_file` 放行，命令与 git 仍确认；`automatic` 工作区与浏览器放行、MCP 放行；`full` 全放行。
- 浏览器动作类与 MCP 在 `request`、`autoEdits` 档确认；只读快照与关闭放行。
- `approvalFingerprint`：命令类按「工具名 + 命令首词」生成指纹（`npm` 放行、`rm` 仍问）；其余按工具名整体放行。
- `isSimpleShellCommand`：白名单只接受不含 `;`、`|`、`<`、`>`、反引号、`$`、`&` 与换行的简单命令，防止首词锚定被拼接载荷绕过。
- `createApprovalGate(timeoutMs = 5 * 60 * 1000)`：默认等待 5 分钟，超时按拒绝；支持中止信号；同 id 重复等待结束前一个。
- 白名单：`CHAT_DATA_DIRECTORY || .chat-data` 下 `approval-allowlist.json`，按工作区 `cwd` 分组；临时文件加 `rename` 原子替换。
- 切换工作区前 `pendingCount()` 非零则拒绝；启动与切换 root 时只加载当前工作区分组。

### 5.8 钩子扩展点（`src/harness/plugins/hooks.ts` 135 行）

- 配置文件 `hooks.json` 支持 3 个事件：`beforeTool`、`afterTool`、`onTurnEnd`；通过 stdin 写 JSON 载荷。
- `beforeTool` 非零退出拦截工具；`afterTool` 与 `onTurnEnd` 仅通知。
- 上限：单事件 10 个钩子；单钩子超时 10,000 毫秒（可配，封顶 60,000）；Harness 实例生命周期累计预算 60,000 毫秒（`budgetUsed` 在 `apply` 闭包内累计，不按回合重置）；保留输出尾部 1,200 字符。
- 超时退出码 `124`；spawn 失败按未拦截；EPIPE 吞掉；文件缺失或非法时降级为无钩子。
- 子任务回合（`turnId` 含 `-sub-`）不触发 `onTurnEnd`。
- 每回合开始取走上一回合退出的后台进程事件，随消息尾部注入，模型无需轮询。

### 5.9 Agent 循环（`src/harness/plugins/agent-loop.ts` 415 行）

- 每个回合最大工具轮次 `maxToolRounds = 8`；`free` 回合单独限额 `maxFreeRounds = 2`，`dispatch_subtasks`、`read_subtask_output`、`read_memory` 计入 `free` 轮，不占普通轮次预算。
- `allowTools` 判定：模式不为 `chat` 且模型不是 DeepSeek OCR；否则不绑定任何工具。
- 技能提示与记忆注入追加到最后一条用户消息尾部，不放入 system，保持 system 逐字节稳定以命中供应商前缀缓存。
- 记忆两层注入：`read_memory` 可用时只注入索引（`id`、分类、摘要）；否则全量注入。
- 图片分批：后端 `createImageBatches` 对 DeepSeek OCR 每图一批，其余全部图片合为一批；前端另按请求体大小分包的逻辑见 8.3 节 `maxRequestImageLength`。
- 每轮解析 `pendingCalls` 构造 `AIMessage`（含 `tool_calls` 与 `reasoning_content`）再执行工具。
- 审批与前端卡片使用独立 `randomUUID()` 标识，避免并行回合复用模型调用 id 互相覆盖。
- 工具白名单在绑定 schema 与执行入口双重校验，未授权调用标记 `blocked`。
- 用户中止输出 `interrupted` 并保留已产出文本与用量；上游伪 `AbortError`（signal 未中止）落 `error`。
- 回合结束顺序：`usage` → `hooks.runTurnEnd` → `done`。

### 5.10 视觉与图片处理（`src/harness/vision.ts` 82 行）

- `isDeepseekOcrModel` 识别 DeepSeek OCR 系模型名；`isOfficialDeepseekApi` 识别官方 DeepSeek 地址。
- `getImageRequestError` 校验模型与图片组合（官方 DeepSeek API 返回不支持图片）；`createImageBatches` 对 DeepSeek OCR 强制逐张，其余全部图片合为一批。
- `createUserMessage` 拼装文本、图片与消息尾部；`getModelSettings` 对普通模型设 temperature 0.7/0.8（fast）并透传 `reasoning_effort`，对 OCR 模型设 temperature 0、maxTokens 2048，模型名末段为 `deepseek-ocr` 时额外附加 `skip_special_tokens` 与 `vllm_xargs`。

## 六、后端三：会话、内联分派与回合级改动

### 6.1 `ChatService`（`src/chat/chat.service.ts` 458 行）

- 构造时 `createHarness(backendProfile)` 一次装配全部插件，并恢复审批白名单。
- `activeTurns`：存在进行中回合时拒绝切换工作区，避免同回合工具跨目录执行。
- `workGate`：`work` 子任务跨回合、跨会话串行执行，防止共享工作区互相覆盖。
- 回合追踪：原 `trackTurn` 与 `trackTurnDispatch` 合并为泛型 `trackActive`，统一维护活跃计数、中止控制器与清理。
- 三类 SSE：`chat/stream` 输出 `StreamEvent`；`chat/dispatch` 输出 `DispatchEvent`；`workflows/run` 输出 `WorkflowEvent`。
- 模型：`models` 拉取上游模型列表；`models/test` 走聊天同款 `/chat/completions` 路径发最小请求，透传上游错误，根路径失败且非 401/403 时改试 `${baseUrl}/v1/chat/completions` 并给出补 `/v1` 提示。
- 工作区：读写文件、列文件、运行命令、读 diff、切根目录、采集回合补丁、回滚回合改动。
- 压缩：`chat/compact` 生成摘要；前端 `contextPercent >= 80` 显示压缩横幅，`autoCompact` 开启且 `>= 85` 时回合结束自动压缩。
- 审批：`chat/approve` 接收 `id`、`allow`、`always`，返回是否命中等待项并持久化白名单。
- 切换根目录：先拒绝有活跃回合或有未决审批的状态，再重置白名单并读取新目录分组。
- 分支任务宿主：`streamWorkflow` 在指定 `workspace` 时由 `GitWorkspaceManager` 准备并占用目录，用 `createWorkspaceHarness` 派生独立宿主（仅共享父级审批门），结束时释放占用并销毁。
- 插件列表：`listPlugins()` 返回 `{ kernel: "harness", motto: "一切皆插件", plugins }`。
- 回滚：按回合结束采集的补丁反向应用，删除该回合新建文件，清理暂存区。

### 6.2 内联分派（`src/chat/dispatch-runner.ts` 466 行）

- 重构结论：砍掉独立规划与整合回合；主回合直接挂 `dispatch_subtasks` 工具，由模型决定是否拆分。
- 简单任务 1 次模型调用；复杂任务省去规划与整合 2 次调用。
- 隔离：`AsyncLocalStorage` 携带当前回合分派处理器与结果引用；普通聊天与子智能体回合看不到该工具，调用被拒，禁止嵌套分派。
- 协议：`MAIN_DISPATCH_PROTOCOL` 经 `roleInstruction` 进入 system；聊天模式与 DeepSeek OCR 不注入。
- 子任务工具边界：`research` 子任务 `allowedTools` 固定为 `read_file`、`list_files`、`git_diff`；`work` 子任务可写可执行，若调用过变更类工具但全部被拒或未成功，判为 `failed`。
- 参数校验 `validateSubtaskList`：2～6 个；`id` 匹配 `^[\w-]{1,40}$` 且不重复；`title` ≤120 字；`role` 单行 ≤60 字；`objective` ≤2000 字；`kind` 仅 `research/work`；`dependsOn` 必须引用存在且不得自依赖；检测循环依赖。
- 编排：`research` 只读并行，上限 `MAX_PARALLEL_RESEARCH = 4`；`work` 串行并经过全局写闸门。
- 状态：`pending/running/completed/failed/skipped`；上游失败导致未执行记 `skipped`，自身失败记 `failed`。
- 同一回合拒绝第二次分派，避免卡片留痕与子回合轨迹覆盖。
- 子任务产出超过 2,000 字符对整合者只保留开头摘录并注明总长度；主模型按需调用 `read_subtask_output` 读全文，依赖交接仍用全文。
- 全部子任务失败时，工具结果附显式提示，让模型直接说明原因。
- 整回合 `usage` 为主回合与全部子任务用量之和，随 `done` 返回。
- 分派事件 7 种：`event`（原生 `StreamEvent` 直通，可带 `subtaskId`）、`dispatch`、`subtask`、`usage`、`done`、`interrupted`、`error`。
- 分派轮标记 `free` 不占普通工具预算，但受 `maxFreeRounds = 2` 限制。
- 上游伪 `AbortError` 按单个子任务失败收尾，其余继续。
- 子智能体可配独立模型、Key、Base URL、模型名与思考等级（`subApiKey`、`subBaseUrl`、`subModel`、`subEffort`）。

### 6.3 `ChatController` 的 SSE 与状态路由（`src/chat/chat.controller.ts` 264 行）

- `POST /api/chat/stream`：`@Post("chat/stream")`，调用 `chatService.streamChat` 并逐事件写入 SSE。
- `POST /api/chat/dispatch`：调用 `chatService.streamDispatch`，透传 `DispatchEvent`。
- `POST /api/workflows/run`：调用 `chatService.streamWorkflow`，透传 `WorkflowEvent`。
- `POST /api/chat/approve`：调用审批处理器并返回批准结果。
- SSE 公共骨架 `openSse` + `pumpSse`：统一 `text/event-stream` 响应头、`flushHeaders` 与连接关闭取消；三条流式路由共用。
- `POST /api/chat/dispatch` 对 `event` 类型外层包装为 `{ subtaskId?, event }`，其余事件按 `type` 直接写出。
- 路由层只做参数绑定、状态码与错误转换；业务逻辑集中在 `ChatService` 与各 runner。

## 七、后端四：工作区、自动化、工作流、代码审阅、MCP

### 7.1 工作区模块（`src/workspaces/`）

- `git-workspaces.ts` 112 行：`resolveWorkspaceDataDirectory()` 解析数据目录；`GitWorkspaceManager` 管理分支工作区准备、分支列表、完整 Git 命令与工作区占用；托管目录为数据目录下 `worktrees/<sha256 前 24 位>`，分支已被其他工作区占用时拒绝，`acquire(cwd)` 保证同一工作区同时只交给一个执行者。
- `workspace-review.ts` 97 行：`readGit` 统一执行 Git 命令（禁用可选索引刷新、60 秒超时、4MB 缓冲）并可选截断到 256KB；`listWorkspaceChanges` 解析已暂存、未暂存、未跟踪变更；`readWorkspaceFileDiff` 读取单文件差异或新文件预览；`updateWorkspaceIndex` 执行 `stage/unstage`。
- `workspace-comparison.ts` 65 行：`readWorkspaceComparison` 固定基线/HEAD 提交并只读比较，输出提交列表（上限 50 条）与文件快照；`readWorkspaceComparisonFile` 校验快照哈希后读取单文件差异。
- `workspace-host.ts` 17 行：`createWorkspaceHarness(parent, cwd)` 按工作区目录派生独立 harness 上下文。
- 工作区工具执行边界：`assertInsideWorkspace` 用 `path.relative` 判定目标必须在根目录内，支持磁盘根目录作为工作区。
- `resolveWorkspaceRoot`：`WORKSPACE_DISABLED=1` 或 `WORKSPACE_ROOT=off/0` 时关闭工作区；否则取 `WORKSPACE_ROOT` 或进程目录。
- 回合改动：`GET /api/workspace/turn-patch` 在基线干净时抓取 `diff HEAD --binary` 切片；`POST /api/workspace/rollback` 反向应用并删除新建文件、清理暂存。
- 回合结束采集补丁后填入前端 diff 卡片，支持一键撤销。

### 7.2 自动化模块（`src/automations/`）

- 规模：`automation-engine.ts` 293 行、`automation-runner.ts` 166 行、`automations.controller.ts` 59 行、`automations.service.ts` 32 行、`automation-types.ts` 18 行、`automations.module.ts` 7 行。
- 调度：`once` 指定时间执行一次；`interval` 按分钟重复，范围 1～10,080；错过的多个时段合并为一次。
- 动作 4 种：`reminder`、`command`、`http`、`log`。
- 校验：名称 1～100 字符；`threadId` ≤200；超时 1～300 秒；提醒 ≤4000 字符；命令 ≤4000 字符且工作目录为绝对路径；日志路径为绝对路径、关键字 ≤1024 字节；HTTP 仅 `http/https`，不得含账号密码或 `#` 片段且 URL ≤4096 字符，预期状态码 100～599。
- 后台监控（`http`、`log`）必须使用 `interval` 计划。
- 状态文件 `version: 1`，上限：任务 100、运行记录 200、通知 200。
- 数据目录锁：`pid + token` 文件锁，拒绝多服务占用同一目录，过期锁可回收。
- 单活运行：同一时刻只允许一个 `active` 任务；`tick()` 仅在已打开、未关闭、无存储错误且无活跃任务时推进。
- 运行状态：`succeeded/failed/interrupted`；上次异常退出遗留的 `running` 在启动时转为 `interrupted`。
- 通知级别：`info/error/recovery`；`markRead(id)` 支持单条或 `all`。
- 日志游标：保存 `identity`、字节偏移 `offset`、尾部 `tail`（base64，校验长度 ≤1400 字符）；按字节匹配，不受 UTF-8 多字节边界影响；单轮最多读 256KB，文件身份变化或缩短时从零重读，读取整体带 30 秒超时兜底。
- 监控恢复：`http`、`log` 保存上轮 `signature`，从失败恢复为正常时发 `recovery` 级别通知，持续正常不重复通知。
- 执行入口 `executeAutomationAction` 复用 `runShell`；HTTP 检查仅 GET、不跟随跳转，超时或停止时主动取消响应体。

### 7.3 协作工作流模块（`src/workflows/`）

- 规模：`workflow-runner.ts` 226 行、`coordinated-workflow.ts` 136 行、`workflow-types.ts` 86 行、`workflow-request.dto.ts` 66 行。
- 协作模式 3 种：`sequence` 按模板顺序；`dynamic` 模型自行交接；`coordinated` 协调者拆任务并按依赖派发。
- 角色类型 4 种及工具白名单：
  - `general`：`read_file`、`list_files`、`git_diff`、`git_command`、`write_file`、`run_command`。
  - `document`：`read_file`、`list_files`、`git_diff`。
  - `execute`：`read_file`、`list_files`、`git_diff`、`git_command`、`write_file`、`run_command`。
  - `test`：`read_file`、`list_files`、`git_diff`、`run_command`。
- 校验 `validateWorkflow`：`runId` 与 `goal` 必填；`maxRepairRounds` 0～5；`permission` 4 档内；`mode` 3 种内；`dynamic/coordinated` 的 `maxTurns` 1～30；`history` ≤60 条；角色与模型 id 不重复；步骤只能引用已定义角色；角色工具在白名单内；模型地址为 HTTP/HTTPS 且配密钥；顺序模式 `test` 角色之前必须已有 `execute`，所有模式测试角色须具 `run_command`。
- 测试报告 `readTestReport`：必须是 JSON，含 `passed`、`summary`、`issues`、`testCommands`；`passed=true` 时不得有未解决 `issues`；每条命令必须在本轮实际运行且退出码为 0，且本轮所有已运行命令均须通过。
- 命令通过 `commandPassed`：状态为 `completed`、`exitCode === 0`、无 `error`、无 `blocked`、无 `timedOut` 同时成立。
- 失败修复：顺序模板测试失败退回最近执行阶段，最多 `maxRepairRounds` 轮；动态协作通过显式 `handoff` / `complete` / `wait` JSON 决定下一步；`coordinated` 由协调者先规划任务 DAG（每轮最多新增 16 项、历史最多 64 项），再按依赖逐项复用 `dynamic`，共享 `maxTurns` 与修复预算。
- `workflow-runner.ts` 中 `runWorkflow` 按 `mode` 分发：`coordinated` → `runCoordinatedWorkflow`，`dynamic` → `runDynamicWorkflow`，缺省 `sequence` 走顺序步骤循环。
- `WorkflowEvent` 6 种：`workspace`、`tasks`、`workflow`、`step-start`、`agent`（内嵌 `StreamEvent`）、`step-end`。
- 步骤阶段 `phase` 取 `plan/work/summary`；步骤状态 `completed/failed/interrupted`；工作流状态 `running/waiting/completed/failed/interrupted`。
- 任务状态：`pending/running/waiting/completed/failed/interrupted`；已完成任务只在明确追加或继续后重启，不自动重放。
- Git 记录保留真实退出码；中断保留未知结果，不虚构成功或回滚。
- 审阅意见 `open/resolved` 仅由用户标记，不自动改变；区分共同祖先旧版本与任务新版本。
- 运行状态快照只保存不含密钥的配置。

### 7.4 代码审阅模块（`src/code-review/`）

- `code-review.controller.ts` 80 行、`code-review.service.ts` 49 行、模块文件 7 行。
- 4 条只读接口：`inspect`、`file-diff`、`compare`、`compare-file`，均先执行 `assertLocalOrigin(request)` 校验本机来源，并在客户端关闭响应时取消 Git 子进程。
- 显式点击查看后才读取已有仓库，不准备工作区，不写文件；`cwd` 统一解析到真实仓库顶层。
- `file-diff` 只接受精确文件路径和实际差异区域，不推断版本。
- `compare` 读取用户明确指定的本地基线分支快照；`compare-file` 先校验快照哈希。

### 7.5 MCP 模块（`src/mcp/`）

- 规模：`mcp-manager.ts` 512 行、`mcp.dto.ts` 129 行、`mcp.service.ts` 84 行、`mcp-types.ts` 76 行、`mcp.controller.ts` 65 行、`mcp-plugin.ts` 49 行、`mcp.module.ts` 7 行。
- 传输类型 2 种：`stdio`（命令、参数 ≤64 项、环境变量、工作目录）与 `http`（streamable HTTP，地址必须 `http/https`，可带请求头）；请求超时 60 秒、连接初始化 20 秒、意外断开后 15 秒自动重连，工具输出截断 32,000 字符、stderr 保留尾部 2,000 字符。
- 持久化文件：数据目录下 `mcp-servers.json`，结构 `{ version: 1, servers: McpServerConfig[] }`；落盘前由 `mcp-manager.ts` 调用 `secret-box` 的 `encryptSecretTree`，读取时 `decryptSecretTree`。
- 连接状态 4 种：`connected`、`connecting`、`disconnected`、`error`。
- 服务器键 `key` 匹配 `^[\w-]{1,40}$`；名称 ≤60 字；键重复时自动追加 `-2`、`-3` 等序号后缀（从 2 起）。
- 模型可见工具名：`mcp__<key>__<tool>`（非法字符替换为 `_`，总长截断到 64）；调用时使用服务器侧原始工具名 `toolName`。
- 名字或传输相关字段变更时：更新配置后先拆旧连接，再按启用状态重建连接；仅修改展示名不影响工具名。
- `McpManager` 主要方法：`start`、`listServers`、`statusList`、`listTools`、`toolDefinitions`、`subscribe`、`createServer`、`updateServer`、`deleteServer`、`connect`、`disconnect`、`callTool`、`dispose`。
- `toolDefinitions()` 把已连接服务器的工具转成后端 `ToolDefinition`，以 `mcp__` 前缀由 `mcpPlugin` 增量注册到工具表；`mcp.service.ts` 是薄封装，只转发 `mcpManager` 单例并转换 HTTP 异常。
- `subscribe` 由 `mcpPlugin` 订阅，配置、连接清单变化时增量注册或注销工具。
- 审批策略：`mcp__*` 在 `request` 与 `autoEdits` 档逐次确认，在 `automatic` 与 `full` 档放行；计划模式全部禁用。
- 控制器 9 条路由：`servers` 增删改查、`connect/disconnect`、`status`、`tools`、`call`。

## 八、前端：Vue 3 聊天工作台

### 8.1 依赖与脚本

- 运行依赖：`vue ^3.5.13`、`pinia ^3.0.1`、`vue-router ^4.5.0`、`element-plus ^2.9.7`、`@element-plus/icons-vue ^2.3.2`、`@xterm/xterm ^6.0.0`、`@xterm/addon-fit ^0.11.0`。
- 开发依赖：`vite ^6.1.0`、`@vitejs/plugin-vue ^5.2.1`、`typescript ^5.7.2`、`vue-tsc ^2.2.0`。
- 脚本：`dev` 为 `vite`；`build` 为 `vue-tsc --noEmit && vite build`；`test` 用 `node --experimental-strip-types --no-warnings` 串行运行 5 个测试文件。
- 测试文件与行数：`chat-trash.test.ts` 141、`chat-cache.test.ts` 74、`workflow-state.test.ts` 80、`workflow-review.test.ts` 76、`workspace-review.test.ts` 38，合计 409 行。
- 入口 `main.ts` 23 行：先 `applyRuntimeDataset()`，再 `Promise.all([router.isReady(), initializeChatCache()])` 后挂载 `#app`，避免空会话覆盖异步恢复的历史。
- 路由使用 `createWebHashHistory`；`router/index.ts` 21 行，共 9 个页面路由与 2 个重定向。
- 页面路由：`/chat` 会话、`/dashboard` 仪表盘、`/plugins` 插件、`/skills` 技能、`/automations` 自动化、`/code-review` 代码对比、`/workflows` AI 协作工作流、`/model` 模型配置、`/settings` 设置；`/` 与未知路径重定向到 `/chat`。
- `App.vue` 8 行，只渲染 `layout/home.vue`。

### 8.2 目录与行数分布（总计 16,306 行 / 60 文件）

| 目录 | 行数 | 文件数 | 说明 |
| --- | ---: | ---: | --- |
| `stores/` | 3,160 | 3 | `chat.ts` 2,731、`workflow.ts` 310、`automations.ts` 119 |
| `components/` | 2,851 | 11 | 聊天 9 个组件 2,785 行；desk 2 个组件 66 行 |
| `views/` | 3,933 | 18 | 含 `mcp-panel.vue` 928、设置 471、工作流 423、`model-library.vue` 418 |
| `layout/` | 749 | 5 | `injected-title-bar.vue` 468、`home.vue` 215、`activity-rail.vue` 28、`side.vue` 25、`top.vue` 13 |
| `lib/` | 1,722 | 12 | `chat-cache.ts` 407、`llm-catalog.ts` 358、`chat-types.ts` 191、`markdown.ts` 128 |
| `harness/` | 358 | 3 | `plugins.ts` 158、`kernel.ts` 110、`chat-host.ts` 90 |
| 样式 | 3,451 | 4 | `chat.css` 2,177、`style.css` 808、`conversation-polish.css` 345、`workspace.css` 121 |
| 根文件 | 82 | 4 | `App.vue` 8、`main.ts` 23、`router/index.ts` 21、`env.d.ts` 30 |

### 8.3 `stores/chat.ts`（2,731 行）

- 主状态仓库承担会话、消息项、流式事件、工具卡片、审批、队列、分派、diff 卡、缓存、草稿、记忆与设置项。
- `ChatItemKind` 9 种：`message`、`reasoning`、`plan`、`tool`、`compact`、`system`、`error`、`dispatch`、`diff`。
- `Thread` 含 `items`、`queued`、`historyWindow`、`workflow`、`archived`、`pinned`；`emptyThread()` 创建空会话。
- 历史窗口：`HISTORY_MAX_MESSAGES = 120`，与后端上限一致；超限时起点一次截到 `HISTORY_KEEP_MESSAGES = 80`；`historyWindow.compactAt` 与 `start` 决定压缩后发送起点。
- `contextPercent` 按最近用量与硬编码上下文窗口 `contextWindow = 128000` 估算（无用量时回退按消息条数 /40），`>= 80` 时聊天页显示压缩横幅。
- `threadActivity` 返回 `working/queued/idle/empty`，侧栏据此分组排序。
- 流式消费带 `flushTimer` 合帧，处理 `message`、`reasoning`、`tool`、`plan`、`usage`、`done`、`interrupted`、`error`。
- `stopGeneration()` 中止请求；`resumeGeneration()` 只重发未回答消息批次，避免重复发送已回答图片。
- 生成中消息进入 `queued`；`sendNow` 中断后立即发送且不覆盖已有排队项。
- 定时重试：`scheduleRetry(minutes)` 记录出错会话与到点时间（`scheduledRetry`），到点后仅在错误仍在、会话空闲且用户未输入时调用 `retryLast()`；错误条显示倒计时，`cancelScheduledRetry()` 取消。
- 附件支持图片与文本；大段粘贴（`largePasteChars = 1200` 或 ≥12 行且 ≥400 字符）转 `txt` 附件；文本附件上限 512KB；图片按 `maxRequestImageLength = 48MB` 分批，DeepSeek OCR 逐张。
- 长期记忆分类 `user/feedback/project/reference`，上限 200 条；启动时 `migrateMemoryItems` 迁移旧格式，发送时随 `memories` 传给后端。
- 工作区：维护 `workspace` 状态，提供切换根目录、列文件、读 diff、执行命令、采集补丁与回滚。
- 回合改动：发送前用 `captureTurnPatch()` 判定干净基线；基线干净时回合结束再次调用 `turn-patch`，把补丁与新建文件写入 diff 卡（`turnPatch`、`turnNewFiles`）；`rollbackTurnDiff` 二次确认后调用 `workspace.rollbackTurn` → `POST /api/workspace/rollback`，成功后标记 `turnRolledBack`。
- 工具卡路径：从参数提取路径，Electron 下点击调用 `revealFile` 在文件管理器显示。
- 审批：调用 `/api/chat/approve`，支持批准、跳过、本项目总是允许。
- 回收站：软删除保留 2 小时（`TRASH_RETENTION_MS`），上限 100 条；恢复走 `normalizeRestoredThread`，与重启读盘一致。
- 会话操作：新建、分叉、归档、置顶（去重）、重命名、导出 Markdown、搜索。
- 持久化：`persistThreads()` 经缓存层写入；`temporary` 会话不入缓存与回收站。
- 自主目标推进：`GOAL_MAX_ROUNDS = 10`，队列跑完后按目标状态继续，报告完成或受阻时停止。
- 会话页快捷键（`views/chat/index.vue`）：`Ctrl/Cmd+F` 查找、`Esc` 关查找、`Ctrl/Cmd+O` 复制最近回复、`Ctrl/Cmd+B` 任务详情、`Ctrl/Cmd` + 反引号键打开终端、`Ctrl/Cmd+Shift+E` 导出。
- 全局快捷键（`layout/home.vue`）：`Ctrl/Cmd+K` 命令面板、`Ctrl/Cmd+N` 新建会话、`Ctrl/Cmd+L` 聚焦输入、`Ctrl/Cmd+[` 折叠侧栏、`Ctrl/Cmd+,` 模型页、`Ctrl/Cmd` + 反斜杠键进入仪表盘、`/` 聚焦斜杠输入。
- 草稿、发送历史、偏好分别存 `DRAFT_KEY`、`HISTORY_KEY`、`PREF_KEY`（`prefVersion` 2）。

### 8.4 组件清单（`components/`）

- `chat/chat-timeline.vue` 592 行：消息时间线，渲染文本、思考、工具卡、计划卡、分派卡、diff 卡与压缩标记。
- `chat/chat-composer.vue` 554 行：输入区，含模式切换、附件、技能与文件提及、模型与权限状态、发送与排队。
- `chat/inbox-sidebar.vue` 511 行：会话侧栏，分组、运行中指示、置顶、归档、最近删除与搜索。
- `chat/memory-manager.vue` 332 行：长期记忆管理，分类查看、编辑与新增。
- `chat/task-inspector.vue` 221 行：任务详情面板，展示当前回合工具与分派信息。
- `chat/terminal-panel.vue` 164 行：内置 PTY 终端面板，基于 xterm。
- `chat/command-palette.vue` 149 行：斜杠命令面板，列出已注册命令。
- `chat/chat-dialogs.vue` 139 行：查找、状态、快捷键、导出反馈等弹窗。
- `chat/turn-activity.vue` 123 行：回合进行中的活动指示。
- `desk/desk-hero.vue` 23 行、`desk/capability-card.vue` 43 行：仪表盘或首页展示组件。

### 8.5 页面清单（`views/`）

- `model/components/mcp-panel.vue` 928 行：MCP 服务器列表、增改删、连接状态、工具数量与测试调用。
- `settings/index.vue` 471 行：全屏设置弹层，含搜索、分组导航、AI 能力、工作区与权限、数据目录。
- `workflows/index.vue` 423 行：协作工作流主页面，配置模型、角色、流程步骤与运行记录。
- `model/components/model-library.vue` 418 行：模型库，厂商预设、模型列表与连接测试。
- `code-review/index.vue` 264 行：只读代码对比页。
- `plugins/index.vue` 196 行：插件列表，区分宿主插件与界面插件。
- `workflows/components/workspace-changes.vue` 193 行：工作区改动列表与暂存操作。
- `automations/index.vue` 187 行：自动化任务列表、运行记录与通知。
- `workflows/components/workspace-comparison.vue` 158 行：基线分支对比视图。
- `automations/components/automation-editor.vue` 149 行：自动化任务编辑器，计划与动作配置。
- `skills/index.vue` 103 行：技能列表，内置与自定义技能。
- `dashboard/index.vue` 97 行：仪表盘。
- `workflows/components/workspace-picker.vue` 89 行：分支工作区选择器。
- `workflows/components/review-feedback.vue` 78 行、`workspace-tools.vue` 75 行：审阅意见与工作区工具区。
- `views/chat/index.vue` 78 行：聊天页入口，处理上下文提示、撤销条与快捷键。
- `views/model/index.vue` 16 行、`views/workflows/components/workspace-api.ts` 10 行：入口与接口封装。

### 8.6 前端工具库（`lib/`）

- `chat-cache.ts` 407 行：缓存抽象 `createChatCache`；桌面端走 `window.chatCache` IPC，浏览器端走 IndexedDB；提供 `initializeChatCache`、`getChatCache`、`retryChatCache`、`chooseCacheDirectory`、`setCacheDirectory`；含回收站过期清理、容量淘汰、跨窗口变更合并与刷新前落盘（`flush`）。
- `llm-catalog.ts` 358 行：内置厂商目录 `LLM_PROVIDERS`，分组 `国际/国内/聚合/本地`，提供 `findProvider`、`providerLabelOf`。
- `chat-types.ts` 191 行：前端完整类型集合，含 `Thread`、`ChatItem`、`DispatchSubtaskView`、`MemoryItem`、`SkillRecord`、`SlashCommand`、状态文案映射 `TOOL_STATUS_LABELS` 与 `SUBTASK_STATUS_LABELS`。
- `markdown.ts` 128 行：自实现轻量 Markdown 渲染，导出 `parseCodeBlocks`、`parsePlanSteps`、`renderMarkdown`，覆盖列表、表格、行内代码、引用与链接。
- `workspace-host.ts` 127 行：封装 `/api/workspace*` 调用，未接入时返回统一不可用提示。
- `workbench-helpers.ts` 121 行：时间格式化、技能查找、输入元信息解析、会话导出 Markdown、文件下载与文件名清洗。
- `plugin-visuals.ts` 109 行：插件视觉映射，`KIND_LABELS`、`toneOf`、`pluginVisual`、`slashTokens`、`presentPlugin`。
- `workflow-state.ts` 106 行：工作流状态机 `createWorkflowState`、`applyWorkflowEvent`、`workflowDiscussion`、`interruptWorkflow`、`workflowConfigSnapshot`。
- `workflow-review.ts` 60 行：审阅上下文构造、意见增改与反馈消息生成。
- `workspace-review.ts` 50 行：差异行解析 `diffLines`、文件过滤 `filterWorkspaceFiles`、对比导出 `comparisonToMarkdown`。
- `sse.ts` 48 行：SSE 流读取与事件解析。
- `runtime.ts` 17 行：`isElectronRuntime()` 判断与 `applyRuntimeDataset()`。

### 8.7 前端插件与命令（`harness/`）

- `kernel.ts` 110 行：与后端同构的轻量 `HarnessContext`，插件类型 `core/tool/ui/stub`；差异：默认名 `"ui-root"`、挂载后 `emit("plugin/mounted", name)`、`Plugin` 增加 `desktopOnly`。
- `chat-host.ts` 90 行：定义 `ChatHost` 能力接口与 `CommandRegistry`（`register` 返回注销函数）；非 Electron 下 `list/find/filter` 隐藏 `needsWorkspace` 与 `desktopOnly` 命令。
- `plugins.ts` 158 行：`uiProfile` 共 10 个插件：`threadCommandsPlugin`、`sessionCommandsPlugin`、`modelCommandsPlugin`、`workspaceCommandsPlugin`、`markdownPlugin`、`findPlugin`、`queuePlugin`、`imagePlugin`、`reasoningPlugin`、`planPlugin`。
- 斜杠命令共 40 条：
  - 会话类 13 条：`/new`、`/clear`、`/fork`、`/side`、`/btw`、`/rename`、`/archive`、`/delete`、`/resume`、`/agent`、`/undo`、`/pin`、`/export`。
  - 会话工具 9 条：`/stop`、`/continue`、`/compact`、`/copy`、`/status`、`/feedback`、`/keymap`、`/plugins`、`/sidebar`。
  - 模型与控制 10 条：`/model`、`/fast`、`/personality`、`/plan`、`/goal`、`/permissions`、`/theme`、`/vim`、`/memory`、`/remember`。
  - 工作区 7 条：`/diff`、`/review`、`/init`、`/ide-context`、`/mcp`、`/approve`、`/skills`。
  - 查找 1 条：`/find`。
- 模式标签 `modeLabels`：`agent` → Agent、`chat` → 对话、`plan` → 计划。

### 8.8 布局与样式

- `layout/home.vue` 215 行：应用壳，组合侧栏、活动栏、标题栏与路由出口。
- `layout/injected-title-bar.vue` 468 行：自绘标题栏，含最小化、最大化、关闭、通知测试与窗口控制。
- `layout/activity-rail.vue` 28 行：左侧功能入口栏；`side.vue` 25 行、`top.vue` 13 行：辅助布局块。
- `style.css` 808 行：全局主题与基础样式；`chat.css` 2,177 行：聊天区样式；`conversation-polish.css` 345 行：对话区视觉打磨；`workspace.css` 121 行：工作区样式。
- `31e771a` 删除 `chat.css` 499 行与 `style.css` 14 行未使用样式；三份大样式文件仍需后续拆分。
- Element Plus 全量引入（`vueApp.use(ElementPlus)`）；未做按需分包。

## 九、Electron 桌面壳与可视化工作台

### 9.1 桌面壳文件清单（`apps/electron/chat/`，13 文件 884 行）

- `main.js` 264 行：主进程入口，窗口、托盘、后端、IPC、终端、缓存装配。
- `preload.js` 64 行：暴露 `window.chatCache`、`window.versions`、`window.chatDesktop`、`window.chatTerminal`。
- `backend.js` 21 行：`utilityProcess` 入口，调用 `dist/main` 的 `bootstrap`（`port: 0`、`127.0.0.1`，静态目录 `apps/vue-frontend/dist`）。
- `backend-lifecycle.js` 49 行：`stopChatBackend(child, timeoutMs = 10000)` 与 `registerBackendShutdown(parentPort, close)`。
- `browser-driver.js` 114 行、`browser-scripts.js` 59 行：内置隐藏浏览器驱动与页面脚本。
- `electron-builder.cjs` 44 行：打包配置；`installer.nsh` 42 行：NSIS 脚本；`loading.html` 31 行：启动加载页。
- 测试 4 个共 196 行：`backend-lifecycle.test.js` 53、`browser-scripts.test.js` 24、`installer-files.test.js` 37、`title-bar.test.js` 82。

### 9.2 主进程启动流程（`main.js`）

- 单实例锁：`requestSingleInstanceLock()` 失败退出；二次启动激活主窗口。
- 数据目录由 `resolveChatCacheDirectory` 决定，设置文件为 `userData/chat-data-root.json`；安装目录可写用程序旁 `chat-data` 绿色模式，探测写入失败回退 `userData/chat-data`（不做数据搬迁）；设置里更换过目录时以记录文件为准；开发版固定项目内 `.chat-data`。
- 创建 `runtime` 与 `workspace` 子目录；`userData` 指向 `runtime`，`sessionData` 指向 `runtime/session`；应用标识 `local.dialogue.workbench`。
- 窗口：1,100×740，最小 720×540，无边框，`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`。
- 加载顺序：先显示 `loading.html`，后端就绪后加载 `${chatOrigin}/#/chat` 并清空导航历史。
- 内置后端：`utilityProcess.fork(backend.js)`，工作目录 `workspace`，注入 `WORKSPACE_ROOT` 与 `CHAT_DATA_DIRECTORY`；启动超时 45,000 毫秒；只接受 `http:`、`127.0.0.1` 且带端口的就绪地址。
- 日志：后端输出追加到数据目录 `service.log`，不记录请求正文与模型密钥。
- 异常退出：已显示窗口时弹错误框并退出；关闭时先发关停消息，10 秒未确认再强杀。
- 托盘：最小化到托盘时创建常驻托盘，点击恢复，右键含打开与退出。
- 多窗口：`chatWindows` 集合，副窗口共享后端与缓存，独立会话视图，上限 6 个。
- 关闭清理：结束窗口名下 PTY 会话；主窗口关闭走 `before-quit` 拦截，等待后端释放调度器并保存中断结果。
- 导航安全：`will-navigate` 与 `will-redirect` 仅允许加载页与本机服务 origin；外链交系统浏览器；权限请求一律拒绝。

### 9.3 IPC 与桥接清单

- `chat-window:minimize`（参数 `toTray`）：隐藏到托盘或最小化。
- `chat-window:maximize`：切换最大化。
- `chat-window:close`：关闭发起窗口。
- `chat-window:notify`：发送测试系统通知。
- `chat-window:new`：新建聊天窗口（上限 6）。
- `chat-window:pick-directory`：弹系统目录选择框，取消返回空字符串。
- `chat-window:reveal-file`：校验路径位于当前工作区根目录后 `shell.showItemInFolder`。
- `chat-browser:open`：打开内置浏览器窗口，缺省回到上次页面。
- `chat-terminal:create/write/resize/kill` 与事件 `chat-terminal:event`：真实 PTY 会话，渲染进程只持 `sessionId`，事件按属主窗口路由。
- 缓存 IPC 处理器：`chat-cache:read`、`write`、`ready`、`flushed`、`set-directory`、`choose-directory`；主进程下发事件：`chat-cache:flush`、`chat-cache:changed`（写入后 300ms 合并广播 `threadIds`、`deletedThreadIds`）。
- `preload.js` 的 `chatCache` 暴露：`read`、`write`、`ready`、`chooseDirectory`、`setDirectory`、`onFlush`、`onCacheChanged`。
- `window.versions` 暴露：`electronVersion`、`minimize`、`windowStatus`、`closeWin`、`reveiveMessage`（原命名保留）。
- `window.chatDesktop` 暴露：`newWindow`、`pickDirectory`、`openBrowser`、`revealFile`。
- `window.chatTerminal` 暴露：`create`、`write`、`resize`、`kill`、`onEvent`。
- IPC 注册时机：`startChatInfrastructure()` 仅首次执行，`chatCache` 处理器一次性注册，后续窗口只 `attachWindow(window)`；修复了多窗口重复注册同一通道必然抛错的问题。

### 9.4 内置浏览器驱动

- 隐藏页面：`BrowserWindow` 1,280×800，`nodeIntegration: false`、`contextIsolation: true`、`sandbox: true`。
- 串行队列 `enqueue`；单操作超时 20,000 毫秒；稳定等待 600 毫秒后读取标题与地址。
- 动作 6 种：`navigate`、`snapshot`、`click`、`type`、`evaluate`、`close`；仅允许 `http/https`。
- 后端经 `parentPort` 发 `type: "browser"`，主进程回 `browser-response`，按请求 `id` 对应。
- 页面脚本由 `browser-scripts.js` 注入，返回字符串解析为 JSON，失败返回错误对象。
- 浏览器工具仅在后端存在 `process.parentPort` 时注册；桥接请求 25 秒超时，可随中止信号取消。

### 9.5 内置终端

- `terminalSession = createElectronTerminalSession()`：来自 `apps/electron/workbench/electron-terminal-session.js`，基于 `node-pty`。
- 会话创建时校验启动目录存在，按 `cwd` 拉真实 PTY；尺寸由前端传入。
- `terminalOwners` 记录 `sessionId → webContents.id`，输出事件只发给属主窗口。
- 窗口关闭时结束其名下全部终端会话；写与调整尺寸为单向 `ipcMain.on`，创建与结束为 `ipcMain.handle`。
- `node-pty` 原生模块在打包时放入 `asarUnpack` 实体目录。

### 9.6 打包配置（`electron-builder.cjs`）

- `appId` `local.dialogue.workbench`；`productName` `998_code`；输出 `output/chat`；`asar: true`；`npmRebuild: false`；语言 `zh-CN`、`en-US`。
- `files` 白名单：`package.json`、`dist/**/*.js`（排除测试）、`apps/vue-frontend/dist/**/*`、聊天壳 7 个文件（`main.js`、`backend.js`、`backend-lifecycle.js`、`browser-driver.js`、`browser-scripts.js`、`preload.js`、`loading.html`）、缓存/密钥/安全模块（`chat-cache.js`、`secret-box.js`、`desktop-security.js`）、`ipc-guard.js`、终端链路 5 个模块（`electron-terminal-session.js`、`build-runner.js`、`stream-logger.js`、`diagnostic-report.js`、`atomic-write.js`）、`node_modules/node-pty/**`、`apps/electron/icon/icon.ico`；`electron-builder.cjs` 与 `installer.nsh` 不在 `files` 白名单内，`installer.nsh` 通过 `nsis.include` 编入安装器。
- `asarUnpack`：`node_modules/node-pty/**`，原生 `.node` 不进 asar。
- `afterPack`：调用 `after-pack.js` 沿用安全 Fuse，移除旧产品副本。
- NSIS：`oneClick: false`、`perMachine: false`、`allowToChangeInstallationDirectory: true`、`runAfterFinish: false`、`createDesktopShortcut: true`、`publish: null`。
- 产物 `${productName} Setup ${version}.${ext}`；`win.target = nsis`；图标 `icon.ico`。
- 安装器增强：聊天安装器的 `installer.nsh` 用 `customRemoveFiles` 保留安装目录内 `chat-data`；历史批次为工作台安装器内置 7-Zip 25.01 并行解压，安装速度提升约 7 倍；`2726ae3` 补齐 macOS ICNS 与 CI 打包。

### 9.7 共享运行时模块（`injected-runtime/vue-userList/electron/`，14 文件 2,259 行）

- `chat-cache.js` 318 行：`resolveChatCacheDirectory`、原子写 `writeJsonAtomic`、`createChatCacheStore`（`read/write/relocate`）、`registerChatCacheHandlers`（多窗口 `attachWindow`、关闭前 flush、跨窗口 `broadcastChanges`）；`relocate` 只搬 `state.json`、`secret.key` 与 `threads/` 文件，不搬 `runtime/`、`workspace/`、`service.log`。
- `secret-box.js` 89 行：与后端同格式的 AES-256-GCM 实现。
- `desktop-security.js` 71 行：`resolveRealPath` 防符号链接与目录联接绕过；`resolveTrustedPath` 限制授权目录；`isTrustedPageUrl` 校验协议与主机并禁凭据；`configureBusinessWindow` 拦截导航与重定向。
- `auto-update.js` 714 行；`desktop-protocol.js` 326 行；`update-config.js` 124 行；`update-error.js` 45 行；`update-channel.js` 40 行；`main.js` 307 行；`preload.js` 63 行；`package.json` 5 行。
- 测试：`desktop-protocol.test.js` 104 行、`update-config.test.js` 30 行、`update-error.test.js` 23 行。

### 9.8 安全边界清单

- 窗口层：`bindWorkbenchWindow(window, trusted)` 绑定启动时可信规则，导航后页面不能重新授权。
- IPC 层：`assertWorkbenchSender` 校验窗口、主框架与可信地址；`createTrustedIpcHandler/Listener` 包装 IPC；多窗口用 `createChatWindowIpcHandler/Listener` 按发送方窗口解析。
- 路径层：`assertPathInside`、`assertPathInsideAny`、`assertAuthorizedProject` 与 `resolveTrustedPath` 多重校验。
- 路径比较：`comparablePath` 在 Windows 下转小写，避免盘符大小写误判。
- 工作区：`assertInsideWorkspace` 与 `reveal-file` 的 `path.relative` 校验拒绝 `..`、绝对路径与跨盘符。
- 导航层：聊天窗口只信任 `chatOrigin`；外链交系统浏览器；权限请求默认拒绝。
- 数据层：API Key、token、password、auth、headers、env 等字段 AES-256-GCM 加密；`hooks.json` 与白名单在应用数据目录，模型写入被工作区边界阻止。
- 进程层：后端在 `utilityProcess`，关闭先消息优雅释放，超时强杀；单实例锁防双后端。
- 打包层：`asar` + `files` 白名单，避免测试与无关工作台文件进包。

### 9.9 可视化工作台（`apps/electron/workbench/`）

- 顶层 96 个文件（95 个 JS + `error-guides.json`）与 5 个子目录（`build`、`handlers`、`project`、`runtime`、`update`）。
- 顶层 JS 13,658 行：生产 63 个 9,490 行，测试 32 个；整个 workbench 目录 133 个文件 18,371 行。
- 主要生产文件：`project-path-patch.js` 503 行、`project-workspace.js` 359 行、`project-header-patch.js` 357 行、`electron-command-runner.js` 346 行、`task-registry.js` 338 行、`project-mutation-guard.js` 334 行、`project-dependency-repair.js` 314 行、`build-orchestrator.js` 307 行、`project-detector.js` 304 行、`artifact-center.js` 280 行、`size-analysis.js` 265 行、`runtime-resource-manager.js` 253 行、`workbench-handlers.js` 238 行、`project-injector.js` 221 行、`build-cache.js` 200 行、`ci-generator.js` 193 行、`electron-network-monitor.js` 187 行、`build-diagnostics.js` 185 行、`artifact-validator.js` 184 行、`electron-terminal-session.js` 181 行。
- 职责范围：项目选择与检测、依赖准备与修复、构建编排与缓存、NSIS 脚本生成衔接（调用 `apps/electron/nsis/` 与 `nsis-builder.js`）、安装包产物中心与校验、自动更新发布（`update/`）、日志清洗与流式日志、通知设置与身份、工作区选择记录、窗口展示、安全与路径边界。
- 主进程与打包入口位于 `apps/electron/` 根目录（不在 `workbench/` 内）：`main.js` 432 行、`preload.js` 341 行、`renderer.js` 8 行、`nsis-builder.js` 413 行、`pack-app.js` 70 行、`dev-launcher.js` 250 行、`business-project-launcher.js` 130 行、`auto-update.js` 117 行、`after-pack.js` 91 行；`apps/electron/nsis/` 存放 NSIS 配置、脚本生成、运行时注入与前后端构建模块。
- 示例业务应用位于 `apps/electron/` 根：`vue-userList/`（可替换示例业务应用）、`vue3-frontend/`（安装包配置页面）、`injected-runtime/`（注入运行时代码）。
- 与聊天应用共享同一 Electron 仓库：`apps/electron/chat/main.js` 直接引用 `workbench/ipc-guard.js` 与 `workbench/electron-terminal-session.js`；二者再传递依赖 `workbench/path-compare.js`、`workbench/build-runner.js`、`workbench/stream-logger.js`、`workbench/diagnostic-report.js`、`workbench/atomic-write.js` 与 `injected-runtime/.../desktop-security.js`。

### 9.10 根目录脚本与工作台入口

- `apps/electron/package.json` 脚本：`start`、`start:latest`、`setup`、`dev`、`ui`、`ui:setup`、`web`、`electron`、`ensure:win-icon`、`ensure:mac-icon`、`build:prepare`、`build`、`build:win`、`build:mac`、`build:linux`、`ci:build:win`、`resources:pack`、`test`、`test:electron-filesystem`。
- 工作台依赖：`electron-updater ^6.8.9`、`htmlparser2 ^10.1.0`、`js-yaml ^4.1.0`、`node-pty ^1.1.0`、`resedit ^3.0.2`；开发依赖 `electron 44.0.0`、`electron-builder ^26.15.3`、`@electron/fuses 2.1.3`。
- 镜像配置：`electron_builder_binaries_mirror` 指向 `npmmirror.com` 国内镜像。
- 启动器（`apps/electron/` 根）：`dev-launcher.js` 一键启动工作台前端与 Electron，缺依赖自动安装；`business-project-launcher.js` 负责业务项目启动与构建。

## 十、关键场景走查

### 10.1 一次普通聊天回合

1. 用户在 `chat-composer.vue` 输入并附文件；`stores/chat.ts` 组装 `ChatRequestDto`：120 条历史窗口、记忆、模式、权限、语气、目标、摘要。
2. `POST /api/chat/stream` 建立 SSE，`ChatController.openSse` 创建中止控制器，调 `ChatService.streamChat`。
3. `ChatService` 用 `trackActive` 维护活跃计数，把 signal 传入 `agentLoop.run` 并透传 `StreamEvent`。
4. `agent-loop` 处理技能触发（`$review`、`$explain`）、后台进程退出事件、工作目录行，构造 system 与历史消息。
5. `llm.create(input)` 创建模型并 `bindTools(schemas)`；计划模式剔除变更类工具。
6. 流式分片拆分 `reasoning`/`message`，累加用量，收集工具调用；无工具调用时按 `usage` → `hooks.runTurnEnd` → `done` 结束。
7. 有工具调用时构造 `AIMessage`，逐个执行：白名单校验、计划拦截、审批、`beforeTool`、执行、`afterTool`，结果回给模型进入下一轮。
8. 达 8 轮上限输出 `error`；用户中止输出 `interrupted` 并保留文本与用量。
9. 回合结束前端采集 `turn-patch` 填入 diff 卡，可一键撤销。

### 10.2 工具审批

1. 工具命中 `confirm`（变更类、需确认的 MCP、浏览器动作）。
2. `approvalGate.wait(id, signal, fingerprint)` 建立等待项，默认超时 5 分钟；前端显示确认卡片。
3. 用户选择批准、跳过或总是允许，`POST /api/chat/approve` 传 `id`、`allow`、`always`。
4. `resolve` 结束等待；`always` 且 `allow` 时指纹进入内存白名单，并原子写入 `approval-allowlist.json` 当前工作区分组。
5. 同类简单命令按指纹直接放行；含管道、重定向、命令替换或换行的命令不走快速放行。
6. 切换工作区前存在未决审批（`pendingCount() > 0`）则拒绝并提示。

### 10.3 内联分派

1. 主回合绑定 `dispatch_subtasks`（仅 `AsyncLocalStorage` 携带处理器的回合可见）。
2. 模型调用后经 `validateSubtaskList` 校验（2～6 个、无环依赖、字段合法）。
3. `runDispatch` 输出 `DispatchEvent`：先发 `dispatch`；`research` 并行（上限 4）；`work` 串行并过 `workGate`。
4. 子任务事件带 `subtaskId` 透传，前端把工具卡片挂到对应角色；`subtask` 事件更新状态。
5. 结果摘录返回主模型，可调用 `read_subtask_output` 读全文后整合。
6. 分派轮 `free` 不占普通工具轮次，最多 2 次；同回合再次分派被拒；全失败时附显式提示。
7. 子任务 `turnId` 带 `-sub-`，不触发 `onTurnEnd`。

### 10.4 回合改动撤销

1. 发送前调用 `GET /api/workspace/turn-patch` 取 `clean` 判定基线；基线脏时回合结束改用 diff 哈希对比，只展示变化文件、不出撤销按钮。
2. 基线干净时回合结束再次调用，服务端返回 `diff HEAD --binary` 切片与新建文件列表。
3. 前端写入 diff 卡并标记 `turnPatch`。
4. 用户撤销并二次确认，调用 `POST /api/workspace/rollback`。
5. 服务端反向应用、删除新建文件、清理暂存；成功提示「已撤销本回合改动」，失败提示检查工作区。
6. 已撤销回合标记 `turnRolledBack`，阻止重复撤销。

### 10.5 多窗口并行会话

1. 主窗口启动时 `startChatInfrastructure()` 只执行一次：缓存 IPC、窗口 IPC、终端会话与通知。
2. `chat-window:new` 检查上限 6，调用 `createChatWindow({})` 创建副窗口。
3. 副窗口绑定同一 `trusted` 规则，加载同一后端地址与独立 `#/chat` 视图。
4. `chatCache.attachWindow(window)` 逐窗挂接；写入后 `broadcastChanges` 通知其他窗口增量刷新。
5. 窗口关闭清理其名下 PTY 会话；最后窗口关闭后退出并触发缓存 flush。
6. 后端由主窗口创建共享，关闭前与 `utilityProcess` 完成握手。

### 10.6 协作工作流

1. 用户在 `/workflows` 配置模型、角色、步骤与模式，`POST /api/workflows/run` 建立 SSE。
2. `runWorkflow` 按 `mode` 分发：`coordinated` → `runCoordinatedWorkflow`；`dynamic` → `runDynamicWorkflow`；缺省 `sequence` 走顺序步骤循环；各入口调用 `validateWorkflow`，失败输出 `workflow` failed 事件。
3. 角色按 `roleTools` 白名单绑定工具；`test` 角色只能只读与 `run_command`。
4. `readTestReport` 核对 `testCommands` 均在本轮运行且通过（`commandPassed` 要求 `exitCode === 0`、无 error/blocked/timedOut）。
5. 未通过时按 `maxRepairRounds` 退回修复；`dynamic` 由模型 `handoff` 指定下一角色。
6. 持续输出 `step-start`、`agent`、`step-end`、`tasks`、`workflow`；前端 `workflow-state.ts` 更新状态。
7. 审阅意见由用户新增与切换 `open/resolved`，不被模型或测试结果自动修改。
8. 中断或重启后记 `interrupted`，不自动重放已完成任务。

### 10.7 自动化任务

1. 用户在 `/automations` 创建任务：名称、启用、计划、动作。
2. `validateAutomationInput` 校验字段；`create` 写入状态并计算 `nextRunAt`。
3. `tick()` 在有到期任务且无活跃任务时启动 `startJob`，同一时刻只跑一个。
4. `executeAutomationAction` 执行：命令走 `runShell`；HTTP 按预期状态码；日志按字节游标匹配关键字。
5. 结果写入 `runs` 与 `notices`；失败、监控失败或恢复按 `info/error/recovery` 级别发通知，持续相同的监控状态不重复通知。
6. 日志游标保存 `identity/offset/tail`，跨轮连续匹配；读取超时兜底。
7. 异常退出遗留的 `running` 启动时转 `interrupted` 并发 `error` 通知。
8. 上限：任务 100、运行 200、通知 200，超出按追加顺序裁剪。

### 10.8 桌面版启动与数据迁移

1. Electron 取得单实例锁，读取 `chat-data-root.json` 与可执行文件位置解析数据目录。
2. 创建 `runtime`、`workspace` 子目录并设置 `userData`、`sessionData`。
3. 创建无边框窗口显示 `loading.html`，`startBackend()` 拉起 `backend.js`。
4. 后端 `bootstrap({ port: 0, host: "127.0.0.1", frontendRoot })` 装配 Nest 并返回随机地址。
5. 主进程校验协议与主机后加载 `${chatOrigin}/#/chat`，显示窗口并清空历史。
6. 前端 `initializeChatCache()` 经 `window.chatCache.read()` 读取会话并 `ready()` 握手后再挂载 Vue；刷新/关闭前主进程发 `chat-cache:flush` 等待落盘。
7. 更换数据目录：弹选择框 → `chat-cache:set-directory` 调 `relocate` 搬迁索引、会话文件与 `secret.key` → 写 `chat-data-root.json` → `forgetKey` 清主进程密钥缓存 → 页面重载；后端进程的 `CHAT_DATA_DIRECTORY` 在应用重启后切换到新目录。

## 十一、测试体系与验证状态

### 11.1 后端测试

- 运行器：`node --require ts-node/register/transpile-only --test <file>`。
- 选择原因：tsx 不支持 NestJS 装饰器元数据，构造器注入会变成 `undefined`；ts-node 正常。
- 文件数与行数：22 个文件 3,312 行；按模块分布：`harness` 6 个（`workspace.test.ts` 567、`llm.retry.test.ts` 207、`agent-loop.test.ts` 144、`hooks.test.ts` 141、`kernel.test.ts` 122、`plugins/browser.test.ts` 104）；`chat` 2 个（`dispatch-runner.test.ts` 388、`model-test.integration.test.ts` 98）；`automations` 3 个（`automation-runner.test.ts` 292、`automation-engine.test.ts` 107、`automations.integration.test.ts` 59）；`workspaces` 4 个（`workspace-comparison.integration.test.ts` 128、`workspace-review.integration.test.ts` 124、`git-workspaces.test.ts` 74、`workspace.integration.test.ts` 71）；`workflows` 4 个（`coordinated-workflow.test.ts` 114、`workflow-runner.test.ts` 109、`workflow.integration.test.ts` 91、`dynamic-workflow.test.ts` 90）；`mcp` 1 个（`mcp-manager.test.ts` 148）；`code-review` 1 个（`code-review.integration.test.ts` 100）；根目录 1 个（`desktop.integration.test.ts` 34）。
- 覆盖主题：Harness 内核生命周期、Agent 循环回合与工具、审批与钩子、工作区边界与命令执行、重试退避、分派编排与子任务、自动化引擎状态与执行、工作流协作与测试证据、MCP 配置与连接、代码审阅只读约束。
- 外部依赖：`workflow.integration.test.ts` 默认连接本机 `127.0.0.1:4901` 的 Postman 模拟服务（可用 `WORKFLOW_SIM_URL` 覆盖），属于外部环境依赖。
- 测试写法：各文件自带 `test(name, fn)` 助手顺序执行并打印 `ok <名称>`，不注册 `node:test` 用例；`node --test` 只报 1 条文件级结果（如 `kernel.test.ts` 内含 11 条断言块），失败即终止后续断言块。
- 验证状态：`npx tsc --noEmit` 于 2026-12-18 复核零错误；草稿记录 21/22 通过，唯一未通过项为上述外部依赖测试。

### 11.2 前端测试

- 运行器：`node --experimental-strip-types --no-warnings` 串行执行 5 个文件。
- `chat-cache.test.ts` 74 行：缓存读写、回收站过期、容量淘汰与远端变更合并。
- `chat-trash.test.ts` 141 行：软删除、恢复、保留时长与外部隔离。
- `workflow-state.test.ts` 80 行：工作流事件状态转移。
- `workflow-review.test.ts` 76 行：审阅意见增改与反馈消息。
- `workspace-review.test.ts` 38 行：差异行解析与文件过滤。
- 类型与构建门禁：`npm run build` 先执行 `vue-tsc --noEmit` 再执行 `vite build`。
- 验证状态：2026-12-18 复核 `vue-tsc --noEmit` 零错误、5 组测试全部通过；草稿记录 `vite build` 通过。

### 11.3 Electron 与工作台测试

- 运行器：`node <file>`，部分 TypeScript 测试使用 `node --experimental-strip-types --no-warnings`。
- `apps/electron/package.json` 的 `test` 命令 69 条，分布：`workbench` 45 条、`chat` 3 条、`injected-runtime` 3 条、`nsis` 6 条、根目录 3 条、`scripts` 2 条、`vue3-frontend` 7 条；测试文件合计约 6,952 行。
- 聊天壳测试：`chat/backend-lifecycle.test.js`、`chat/browser-scripts.test.js`、`chat/installer-files.test.js`、`chat/title-bar.test.js`。
- 工作台核心测试：`chat-cache.test.js`、`app-security.test.js`、`ipc` 相关安全逻辑、`project-workspace.test.js`、`project-workspace-parallel.test.js`、`project-workspace-exit.test.js`、`build-orchestrator.test.js`、`build-diagnostics.test.js`、`build-cache.test.js`、`task-registry.test.js`、`workbench-queue-isolation.test.js`、`workspace-selection-store.test.js`、`window-presentation.test.js`、`update-feed.test.js`、`updater-runtime.test.js`、`update-publisher-core.test.js` 等。
- NSIS 测试：`nsis/config.test.js`、`nsis/frontend-build.test.js`、`nsis/frontend-build-command.test.js`、`nsis/runtime-inject.test.js`、`nsis/windows-runtime.test.js`、`nsis/script-generate.test.js`。
- 原生构建测试：`nsis/script-generate.native.test.js` 真实调用 makensis 编译并执行卸载流程，耗时约 17.5～18.4 分钟，不包含在 `npm test` 中，需要单独运行并给足超时。
- 真实文件系统测试：`npm run test:electron-filesystem` 执行 `workbench/project-workspace-asar.test.js`，在真实 Electron 主进程验证项目副本完整复制 ASAR 依赖。
- CI：`.github/workflows/build-mac.yml` 仅在手动触发或推送 `v*` 标签时用 macOS 节点构建 DMG，无常规测试工作流。
- 验证状态（草稿记录）：前两轮 Electron 完整回归通过；第三轮原生 NSIS 项按指示中途停止，未完成。

### 11.4 测试体系评价

- 优点：三层各自有独立测试命令；后端可选择 ts-node 规避装饰器问题；原生与常规测试分离；缓存层有软删除与恢复单测；`workspace.test.ts`（25 条）与 `llm.retry.test.ts`（11 条）覆盖权限矩阵、路径越界、计划拦截、署名剥离、重试退避与 `bindTools` 绑定。
- 不足：后端每个测试文件通常只报 1 个用例（整文件作为一个 `test`，文件内多条 `ok` 断言块首条失败即中止），失败定位粒度粗；`nsis/script-generate.native.test.js` 与 `test:electron-filesystem` 不在默认 `npm test` 内，易被遗漏；前端无组件级测试与端到端测试；CI 无常规测试门禁。
- 运行注意：批量误报先单独重跑再定性；后端集成测试需先确认 Postman 模拟服务是否在 4901 端口运行。

## 十二、风险清单

| 编号 | 严重度 | 风险点 | 现状证据 | 影响 |
| --- | --- | --- | --- | --- |
| R1 | 高 | `stores/chat.ts` 2,731 行 | 单个 Pinia store 承担会话、流式、工具审批、分派、diff、队列、缓存、记忆等全部逻辑 | 修改成本高，状态互相耦合，回归风险大 |
| R2 | 高 | `harness/plugins/workspace.ts` 985 行 | 工具注册、命令执行、后台进程、补丁采集、权限策略与路径边界集中在一个文件 | 安全相关逻辑与业务逻辑混在一起，审计困难 |
| R3 | 中 | 前后端契约手工同步 | `chat-types.ts` 191 行、`chat-cache.ts` 407 行、`workflow-types.ts` 86 行与后端事件定义靠人肉对齐 | 字段更名或事件结构变化容易只改一侧 |
| R4 | 中 | `src/chat/chat.controller.ts` 与 `ChatService` 职责偏重 | 27 条路由 + 458 行业务服务；`chat.service.ts` 同时管理审批白名单、活跃回合、写闸门、工作区与模型测试 | 单文件横向扩展后继续膨胀，难拆 |
| R5 | 中 | 后端测试粒度粗 | 每个测试文件只报 1 个用例；无覆盖率门禁 | 失败定位慢，回归保护粒度不足 |
| R6 | 中 | CSS 体量大 | `chat.css` 2,177 行、`style.css` 808 行、`conversation-polish.css` 345 行 | 样式级联难以追踪，未使用样式易复发 |
| R7 | 中 | 外部测试依赖 | 后端依赖 4901 端口 Postman 模拟服务；NSIS 原生测试耗时约 18 分钟；`node-pty` 为原生模块 | CI 稳定性与耗时受影响 |
| R8 | 低 | `mcp-manager.ts` 512 行 | 连接管理、配置校验、工具定义同步、状态广播、持久化混在一起 | 后续增加传输类型时改动面大 |
| R9 | 低 | `views/model/components/mcp-panel.vue` 928 行 | 前端最大单文件 | 维护与测试困难 |
| R10 | 低 | 分支长期分离 | `ai-chat` 与 `master` 长期并行，另有两条产品分支共享同一仓库 | 合并、移植与回溯成本持续上升 |
| R11 | 低 | 工作台与聊天壳共享目录 | 聊天主进程直接 require `workbench/` 下多个模块 | 目录边界与模块归属不够直观，新人理解成本高 |
| R12 | 低 | Element Plus 全量引入 | `main.ts` 直接 `vueApp.use(ElementPlus)` | 首屏包体无法按需裁剪 |
| R13 | 低 | 前端缺少组件测试 | 5 个测试均针对纯函数与缓存模块 | 时间线、输入区、侧栏交互回归靠人工 |
| R14 | 低 | 多窗口与终端状态 | 多窗口上限 6；终端按窗口关闭清理；后端进程共享 | 极限场景下的资源回收与错误提示需持续验证 |
| R15 | 低 | 配置与提示词硬编码 | `MAIN_DISPATCH_PROTOCOL`、系统提示词、默认 8 轮工具上限、`contextWindow = 128000`、`maxRequestImageLength = 48MB` 写死在源码 | 调整策略需要改代码与发版 |
| R16 | 中 | 钩子预算不按回合重置 | `hooks.ts` 的 `budgetUsed` 定义在 `apply` 闭包，只在 `runBeforeTool`/`runAfterTool`/`runTurnEnd` 累加，从未归零 | 进程生命周期内钩子累计耗时达 60 秒后，后续所有钩子静默失效直至重启 |
| R17 | 中 | CORS 全开与来源校验不对称 | `src/main.ts` 调用 `app.enableCors()`；仅 `automations` 与 `code-review` 控制器有 `assertLocalOrigin`，`chat`、`workspace`、`mcp` 无来源校验 | 后端若被外部页面访问，可跨域触达聊天、工作区与 MCP 路由 |
| R18 | 低 | 更换数据目录仅即时生效于缓存 | `chat-cache:set-directory` 只更新主进程缓存模块并写 `chat-data-root.json`；后端进程 `CHAT_DATA_DIRECTORY` 在启动时固定 | 不重启应用时，审批白名单、MCP 配置、工作区根目录仍读写旧目录 |

## 十三、改进建议清单

### 13.1 高优先级（结构拆分）

- 拆 `stores/chat.ts`：按 `threads`、`stream`、`tools`、`dispatch`、`diff`、`memory` 拆为子 store 或 composable，主 store 只做聚合与持久化协调。
- 拆 `harness/plugins/workspace.ts`：分离 `workspace-tools.ts`（schema）、`workspace-service.ts`（文件与进程）、`workspace-policy.ts`（权限、指纹、边界）；策略保持纯函数并独立单测。
- 拆 `src/chat/chat.service.ts`：审批白名单、工作区操作、模型列表分别下沉；`ChatService` 只保留回合编排与流式透传。

### 13.2 中优先级（契约与测试）

- 抽共享事件契约：`StreamEvent`、`DispatchEvent`、`WorkflowEvent`、`ChatRequestDto` 放纯类型模块供前后端引用，或由 DTO 生成 JSON Schema。
- 后端测试迁 `node:test` 子用例结构并补空白：`ChatService` 的 `activeTurns`/`workGate`/切换工作区拒绝、白名单持久化与切换重载、`createApprovalGate` 超时/中止/重复 id、`approvalFingerprint` 边界。
- CI 分层：常规跑后端单测、前端 5 组测试、Electron 非原生测试；原生 NSIS 与文件系统测试独立定时任务并设超时（当前 `.github/workflows` 仅 `build-mac.yml`）。
- 修复钩子预算：`budgetUsed` 改为每回合归零（或在 `runTurnEnd` 重置）并补跨回合预算恢复测试；否则进程生命周期累计 60 秒后钩子永久静默。

### 13.3 中优先级（前端与样式）

- 拆 `mcp-panel.vue`：服务器列表、编辑表单、状态与工具清单、测试调用四块子组件。
- CSS 按区域拆：`chat.css` 拆侧栏、时间线、输入区、工具卡、计划卡、分派卡、diff 卡；`style.css` 只留主题变量与重置。
- 增组件测试：`chat-composer.vue` 附件与排队、`chat-timeline.vue` 九种消息项、`inbox-sidebar.vue` 回收站与置顶去重。
- Element Plus 改按需引入，或记录 `vite build` 包体基线逐版对比。

### 13.4 中优先级（契约与安全）

- 为 `hooks.json` 提供 schema、示例与设置页加载状态展示。
- 审批白名单文件加版本字段与分组迁移，补损坏文件恢复测试。
- MCP 配置加密与 `stdio/http` 更新重连、工具刷新、审批拦截补测试；`mcp-manager.test.ts` 已有 148 行基础，可补 `-2` 键冲突与加密落盘往返用例。
- 把 `assertLocalOrigin` 抽成公共守卫或全局校验，覆盖 `chat`、`workspace`、`mcp` 等本机接口，并评估收紧 `app.enableCors()`。
- 后续新增流式路由直接复用 `openSse`/`pumpSse`；现有 `chat/stream`、`chat/dispatch`、`workflows/run` 三路由已收敛。

### 13.5 低优先级（工程整洁）

- `mcp-manager.ts` 分离传输层与配置仓储。
- `apps/electron/chat/main.js` 拆分 `chat-ipc.js` 与 `chat-window.js`。
- 文档补目录归属表，说明 `chat/`、`workbench/`、`injected-runtime/` 的共享关系与打包白名单来源。
- 常量集中：`HISTORY_MAX_MESSAGES`、`contextWindow`、`maxRequestImageLength`、`maxToolRounds`、`maxFreeRounds`、`MAX_PARALLEL_RESEARCH` 移入共享配置。
- 清理无调用方导出：`src/secret-box.ts` 的 `forgetSecretKey`；明确更换数据目录后后端生效时机（重启或热更新 `CHAT_DATA_DIRECTORY`）。
- 沿用双远程推送与无署名提交约定；发版前固定执行 `push:ai-chat` 与 `build:chat:win`。

## 十四、结论与下一步

- 当前完成度：后端 49 条路由、12 个插件、20 个内置工具；前端 9 个页面路由、40 条斜杠命令；Electron 具备多窗口、托盘、内置浏览器、PTY 终端、加密存储、NSIS 打包与安全边界。
- 质量趋势：功能、修复、清理交替推进；`c017447` 与 `31e771a` 已消除重复实现、无调用方函数、残留桥接与未使用样式。
- 首要动作：拆 `stores/chat.ts`、`harness/plugins/workspace.ts`、`src/chat/chat.service.ts`；`workspace` 策略改纯函数并补测试；固化前后端事件契约。
- 其次动作：后端多用例测试、前端组件测试、CI 分层、拆 `mcp-panel.vue` 与 `chat.css`。
- 交付判定：2026-12-18 复核 `npx tsc --noEmit`、`vue-tsc --noEmit` 零错误，前端 5 组测试通过；后端 21 个本地可跑测试与 Electron 非原生测试沿用草稿记录（前两轮通过）；原生 NSIS 与文件系统测试单独验证并记录耗时。
