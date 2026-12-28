# 998_code 项目分析

> 状态 · 已完成
> 范围 · ai-chat 分支 @ c017447（125 次提交，2026-08-05 → 2026-12-18）
> 对象 · 998_code 桌面 AI 编程助手
> 依据 · 仓库源码统计、测试运行记录、提交历史、既有分析草稿
> 口径 · 只记录可复核的文件、路径、接口与数字；技术名词保留英文原词

## 01 概览

这是一个分层清楚、完成度较高的本地优先桌面 AI 编程助手。

· 后端：`src/`，NestJS 10 + LangChain + LangGraph，55 个非测试文件，6,719 行；22 个测试文件，3,290 行。
· 前端：`apps/vue-frontend/`，Vue 3 + Pinia + Element Plus + xterm，60 个源文件，16,246 行。
· 桌面壳：`apps/electron/chat/`，13 个文件，约 870 行（含测试）。
· 可视化工作台：`apps/electron/workbench/`，顶层 95 个 JS 文件，13,563 行；Electron 测试 65 个 `.test.js` 文件。
· 运行地址：NestJS `32000`，Vue `33000`，Swagger `/api-docs`；安装版由 Electron 拉起本机随机端口并同源托管前端。
· 质量节奏：功能批次 → 缺陷修复批次 → 清理批次，最近三轮提交都遵循这个循环。

> 一页判断
> ✓ 插件化内核：`HarnessContext` + 12 个后端插件，能力全部由装配产生。
> ✓ 事件化回合：`message` / `reasoning` / `tool` / `plan` / `usage` / `done` / `interrupted` / `error`。
> ✓ 安全基线：路径边界、审批门、白名单、AES-256-GCM、IPC 可信来源校验。
> ✓ 测试体系：后端 ts-node、前端 strip-types、Electron `node` 逐文件运行三种运行器。
> ! 主要风险：`stores/chat.ts`（2,730 行）与 `harness/plugins/workspace.ts`（984 行）偏大，前后端契约主要靠手写同步。

## 02 项目定位与演进

这一节说明项目定位、演进来源与近期节奏。

· 仓库定位：README 写明 `master` 为主干，`ai-chat` 是独立产品分支，另有 `anime-frame-studio`、`local-project-manager` 两条产品分支；三条功能分支按需求整合，不默认合并到主干。→ 多产品线共享基础设施的 monorepo。
· 当前分支：`ai-chat`，HEAD `c017447`；`origin`（Gitee）与 `github` 两个远程都有该分支，`master` 在 GitHub 上映射为 `main`。
· 时间跨度：首次提交 `194de52` 在 2026-08-05，最近提交在 2026-12-18，共 125 次提交。
· 产品目标：桌面聊天与 AI 协作，包含自动化流程、任务协作和 Git 工作区管理；最终以 Electron 安装包交付，界面按桌面聊天应用的工作台方式组织。
· 演进节奏：每个阶段先上功能批次，再上缺陷修复批次，然后做清理批次；清理批次专门删未使用代码、合并重复实现、修边界缺陷。
· 近期功能批次 `478fafd`：计划模式硬约束、后台进程退出自动告知、编辑器打开与工具卡路径定位、子任务产出摘录与按需读取、回合改动一键撤销、`hooks.json` 扩展点、多窗口并行会话。
· 近期缺陷批次 `b31b40c`：共 17 项，覆盖定时重试与倒计时、Windows 多行命令改临时脚本、跨会话误重试、补全索引越界、思考等级写回、续写重发图片、`sendNow` 防覆盖、署名剥离补齐 `-am` 与单引号、MCP 改名重建连接、日志读取超时兜底等。
· 近期清理批次 `c017447`：回合改动撤销改为回合结束采集补丁、多窗口缓存注册改为启动时一次性注册并逐窗挂载、路径比较收敛为公共模块、未使用样式删除、后端重复实现合并（JSON 解析、工具模式转换、活跃回合追踪、浏览器动作清单、命令证据判定）。
· 更早批次：`19c97d7` 权限四档与审批白名单、剥离 AI 署名、`/goal` 自主推进、回合级 diff 卡、限额定时重试与队列恢复、归档撤销；`e64223b` 体检修复 15 处；`73d179e` 记忆重构为分类索引与按需读取。
· 设计记录：`docs/superpowers/specs` 有 6 份设计文档，`plans` 有 10 份计划文档，覆盖协作工作流、聊天缓存、安装包、构建隔离、任务协调、分支对比、工作区审阅、审阅反馈与自动化。
· 提交信息质量：标题直接说明改了什么与为什么，例如「进程超时标记透出返回值使工作流超时判定生效」，可当作变更日志阅读。
· 双远程流程：`npm run push:all` 与 `push:<分支名>` 由 `scripts/push-all.mjs` 同时推送 `origin` 与 `github`，任一步失败以非零码退出。
· 风险提示：`ai-chat` 长期独立演进，共享层（harness、secret-box、ipc-guard）如果一直不回沉主干，未来合并与回溯成本会持续上升。

## 03 三层架构总览

三层职责清晰：后端决定怎么想与怎么做，前端决定怎么呈现，Electron 决定窗口、权限与打包。

| 层 | 位置 | 技术栈 | 体量 | 主要职责 |
| --- | --- | --- | --- | --- |
| 后端 | `src/` | NestJS 10、LangChain、LangGraph、TypeScript 5.7 | 非测试 6,719 行，测试 3,290 行 | 智能体循环、工具、流式输出、分派、工作区、自动化、工作流、MCP |
| 前端 | `apps/vue-frontend/` | Vue 3.5、Pinia 3、Vue Router 4.5、Element Plus、xterm | 16,246 行 | 聊天时间线、输入框、侧栏、设置、模型库、MCP、工作流、自动化、审阅 |
| 桌面壳 | `apps/electron/chat/` | Electron、electron-builder | 约 870 行（含测试） | 窗口、后端进程生命周期、内置浏览器、终端桥接、IPC 安全、打包 |
| 可视化工作台 | `apps/electron/`（workbench 等） | Electron + 原生 JS | workbench 顶层 95 个 JS，13,563 行 | 可视化打包工具、NSIS 构建、自动更新、项目工作区 |
| 启动与构建 | `scripts/`、根 `package.json` | Node | — | 联合启动、安装包构建、双远程推送 |

· 聊天请求链：页面 → `POST /api/chat/stream` → `ChatService.streamChat` → `AgentLoop.run` → SSE 事件 → `readSse` → Pinia `chat.ts` → 时间线渲染。
· 分派请求链：页面 → `POST /api/chat/dispatch` → `runDispatch` → `dispatch_subtasks` 工具 → 子任务编排 → 主模型整合 → `done`。
· 工作流请求链：页面 → `POST /api/workflows/run` → `runWorkflow`（`sequence` / `dynamic` / `coordinated`）。
· 分支工作区链：`/api/workspaces/*` 操作任务分支的独立 worktree；`/api/workspace/*` 操作当前聊天根目录。
· 安装版链路：`main.js` → `utilityProcess.fork(backend.js)` → `bootstrap({ port: 0, host: "127.0.0.1", frontendRoot })` → 页面同源加载。
· 联合启动：`npm run start:all` 并行启动 NestJS、Vue 与 Electron，等待 `127.0.0.1:32000` 与 `127.0.0.1:33000` 就绪后打开 `/#/chat`；`npm run electron:chat` 额外启用项目目录选择。
· 根脚本：`install:all`、`start:all`、`electron`、`electron:chat`、`electron:ui`、`build`、`build:win`、`build:chat:win`、`push:all`、`push:master`、`push:ai-chat`、`push:anime-frame-studio`、`push:local-project-manager`。
· 端口规则：后端默认 32000，Vue 默认 33000；`main.ts` 明确拒绝 517 开头的端口，避开 Vite 默认端口。

## 04 后端控制面

入口很薄，控制器很大：产品动作几乎全部集中在 `ChatController` 的路由表上。

· `src/main.ts`（41 行）：导出 `bootstrap({ port, host, frontendRoot })`；启用 shutdown hooks；JSON 与 urlencoded 上限 512 MB；可选静态托管；CORS；`ValidationPipe({ transform: true, whitelist: true })`；全局 `UnifyExceptionFilter`；Swagger 标题 `LangGraph Nest API`，挂载 `/api-docs`；仅 `require.main === module` 时自动启动。
· `src/app.module.ts`（24 行）：`ConfigModule` 读取 `.env.local`、`.env`；注册 `ChatModule`、`AutomationsModule`、`CodeReviewModule`、`McpModule`。
· 模块边界：`workflows` 与 `workspaces` 没有独立 Nest 模块，作为纯服务模块被 `ChatService` 调用与组装。
· 异常格式：`unify-exception.filter.ts`（21 行）把 HTTP 异常转成 `{ error: message }`，数组消息取第一条，非 HTTP 异常返回 500 与「服务请求失败」。
· 密钥保护：`secret-box.ts` 用 `secret.key`（32 字节）与 AES-256-GCM 加密；密文格式 `enc:v1:<iv>:<tag>:<密文>`；键名命中 `api[-_]?key|secret|token|password|credential|auth|^headers$|^env$` 的值全部加密，`headers` / `env` 容器内所有字符串叶子整体加密；解密失败返回空串，让用户重新填写；与 Electron 端共用格式和数据目录。
· 路由总数：`ChatController` 暴露 27 个接口，按功能分为四组。

> 路由地图 · 分支工作区（9）
> `GET workspaces/branches` · 分支与占用；`POST workspaces/prepare` · 准备独立工作区；`POST workspaces/git` · 执行 Git 命令
> `POST workspaces/changes` · 变更；`POST workspaces/files` · 文件列表；`POST workspaces/file-diff` · 单文件差异
> `POST workspaces/index` · 暂存或取消暂存；`POST workspaces/compare` · 分支快照对比；`POST workspaces/compare-file` · 快照单文件差异

> 路由地图 · 会话与模型（7）
> `POST chat` · 非流式对话；`POST chat/stream` · 流式 Agent；`POST chat/compact` · 压缩上下文
> `POST chat/dispatch` · 内联分派；`POST chat/approve` · 批准或跳过工具
> `POST models` · 模型列表；`POST models/test` · 连接测试

> 路由地图 · 本地工作区（9）
> `GET workspace` · 接入状态；`POST workspace/root` · 切换根目录；`GET workspace/files` · 文件列表
> `GET` / `PUT workspace/file` · 读取与写入；`POST workspace/command` · 运行命令；`GET workspace/diff` · Git diff
> `GET workspace/turn-patch` · 采集回合补丁；`POST workspace/rollback` · 回滚回合改动

> 路由地图 · 其它（2）
> `GET plugins` · 宿主插件（内核名 `harness`，口号「一切皆插件」）
> `POST workflows/run` · 协作工作流 SSE

· SSE 公共骨架：`openSse` 设置 `text/event-stream; charset=utf-8`、`no-cache, no-transform`、`X-Accel-Buffering: no`，用 `AbortController` 监听 `res.close`；`pumpSse` 逐事件写出，上游异常写一条 `error` 事件，`finally` 移除监听并结束响应。
· 三条流式路由复用同一骨架：`chat/stream`、`workflows/run`、`chat/dispatch`；分派路由额外把原生事件包一层 `subtaskId`，让前端把工具卡归属到子任务。
· 断开即取消：客户端关闭响应后，模型请求、审批等待、Git 子进程都随 `AbortSignal` 停止；工作区相关路由各自监听 `response.once("close")`。
· 请求校验：`ChatRequestDto`（222 行）用 `class-validator` 与 Swagger 装饰器定义 message、images、apiKey、baseUrl、model、history、effort、mode、子智能体模型字段、personality、goal、memories、compactedSummary、fast、permission、stripAgentCredits、threadId、turnId。
· 注释即契约：控制器在每条路由上写 `@ApiOperation` 与行为边界说明（不自动切换分支、保留真实退出码、不猜测缺失字段），读路由表即可还原产品地图。

## 05 Harness 插件内核

后端最核心的设计是一个 109 行的插件容器：它把模型、工具、审批、钩子、记忆与循环拆成可装配的插件。

· `kernel.ts`（109 行）：`HarnessContext` 持有 `services`（Map）、`listeners`（Map）、`children`（子上下文数组）、`effects`（可逆副作用）与 `disposed` 标记。
· 能力方法：`provide` 返回 Disposer 并在卸载时恢复旧服务；`get` 缺失即抛「服务未就绪」；`tryGet` 可选读取；`on` / `emit` 事件；`effect` 收集清理函数；`plugin` 先校验 `inject` 依赖，再创建子上下文并执行 `apply`，返回值函数自动登记为副作用。
· 卸载顺序：`dispose` 逆序释放子插件与副作用；根上下文清空 services 与 listeners；`listPlugins` 拍平所有子插件元数据。
· 插件元数据：`name`、`description`、`kind`（`core` / `tool` / `ui` / `stub`）、`inject`、`required`、`apply`。
· 工厂 `createHarness(plugins)` 一次装载整个 profile；`profile.ts`（27 行）定义 `backendProfile`，装配顺序固定为 12 步。

> 装配顺序 · backendProfile
> 01 `toolsPlugin` · 工具注册表与带防护的执行管道
> 02 `systemPromptPlugin` · 按插槽拼装系统提示词
> 03 `llmPlugin` · OpenAI 兼容模型适配与重试
> 04 `skillsPlugin` · `$技能名` 触发内置技能
> 05 `compactPlugin` · 上下文压缩
> 06 `planToolPlugin` · `update_plan` 计划工具
> 07 `workspacePlugin` · 10 个工作区工具
> 08 `browserPlugin` · 6 个内置浏览器工具
> 09 `approvalPlugin` · 审批门
> 10 `createHooksPlugin()` · `hooks.json` 钩子扩展点
> 11 `mcpPlugin` · MCP 工具增量注册
> 12 `agentLoopPlugin` · 智能体循环

· `tools` 插件：注册表 `register` / `list` / `schemas` / `execute`；`toSchema` 把参数表转为 OpenAI function schema；`schemas()` 用 `available()` 过滤本轮不可见工具；`execute` 执行前后检查中止，普通异常转 `{ error }` JSON，中止错误重抛。
· `system-prompt` 插件：`add(id, text)` 注册片段并返回移除函数；`build(input)` 依次拼装固定人设、排版约定、插件片段、模式约束、语气、持续目标、压缩摘要与额外片段，合成一条 `SystemMessage`。
· 提示内容：固定开头「你是这个项目的编码助手。用中文回答，除非用户使用其他语言。」；排版约定为结论先行、要点列表、行内代码、关键数字加粗、对比用表格。`plan` 只做只读调研并用 `- [ ] 步骤` 与 `update_plan`；`agent` 写入人称消歧、工具纪律、诚实红线、例外通道，要求三步以上任务先立计划、有浏览器工具时主动复现页面问题；`chat` 只回答问题、不调用改动工具。
· `llm` 插件：`ChatOpenAI` 适配 OpenAI 兼容接口，`streaming: true`、`streamUsage: true`、`maxRetries: 0`、`User-Agent: Mozilla/5.0`；`normalizeBaseUrl` 去掉尾部斜杠；`wrapModel` 包装 `invoke` 与 `stream` 重试，并把 `bindTools` 绑定回原对象（裸调用会让 langchain 内部读到 undefined）。
· `skills` 插件：键统一转小写，`$REVIEW` 与 `$review` 命中同一条；`promptFor` 只取启用技能的提示；内置 `review` 与 `explain` 来自 `skill-catalog.ts`，前端通过 `lib/workbench-helpers.ts` 原样转出同一事实源。
· `compact` 插件：把历史拼成中文压缩提示，要求保留结论、约束、路径与未完成事项、不要寒暄，用 `fast: true` 的模型生成摘要。
· `tool-update-plan` 插件：注册 `update_plan`，把 steps 规范化为 `{ step, status: pending | inProgress | completed }`；`agent-loop` 捕获结果并发出 `plan` 事件。
· `browser` 插件：仅在桌面安装版（存在 `process.parentPort`）注册 6 个工具——`browser_navigate`、`browser_snapshot`、`browser_click`、`browser_type`、`browser_evaluate`、`browser_close`；桥接请求 25 秒超时、支持中止；开发链路不注册浏览器工具。
· `approvals` 插件：创建审批门，默认等待超时 5 分钟；`wait` 登记等待项并监听中止，`resolve` 结算，`pendingCount` 供切换工作区守卫，`fingerprintOf` 支持持久化白名单。
· `hooks` 插件：从数据目录读取 `hooks.json`，提供 `runBeforeTool`、`runAfterTool`、`runTurnEnd` 三个入口，详见下一节。
· `mcp` 插件：订阅 `McpManager`，把启用服务器的工具以 `mcp__<key>__<tool>` 增量注册或注销，卸载时取消订阅与注册。
· `agent-loop` 插件：注入 `llm`、`tools`、`systemPrompt`，可选读取 `skills`、`workspace`、`approvals`、`hooks`；对外提供 `AgentLoop.run(input, signal)`。

## 06 工具、权限与安全边界

这一层决定模型能碰什么、什么时候必须停下来问用户、越界如何被拒绝。

· 工作区 10 个工具：`read_file`、`write_file`、`list_files`、`run_command`、`git_diff`、`git_command`、`run_process_background`、`process_output`、`process_stop`、`open_in_editor`。
· 资源限额：列目录最多 200 条；读文件最多 256 KB；命令输出最多 32,000 字符；命令超时 60 秒。
· 后台进程治理：最多同时 8 个存活；输出缓存 512 KB；默认寿命 30 分钟，最长 24 小时；退出事件只带输出尾部 1,200 字符；最多排队 20 条退出事件；到期自动终止，超过并发上限或重复命令直接拒绝。
· 路径边界：`resolveWorkspaceRoot` 读取 `WORKSPACE_ROOT`，`off` / `0` 或 `WORKSPACE_DISABLED=1` 关闭；插件装载时优先采用持久化的 `workspace-root.json`；`assertInsideWorkspace` 与 `canonicalExisting` 逐级解析真实路径，阻止符号链接、目录联接与跨盘符访问；写文件额外禁止进入应用数据目录（托管分支 worktree 除外）；Git 命令只用参数数组，不把分支与路径拼进 shell。
· 工作区根切换：`POST /api/workspace/root` 由用户主动选择；回合进行中或有待审批操作时拒绝切换，避免执行目录与模型上下文不一致；切换后重载审批白名单。
· 权限四档：`request`（写入与命令逐次确认，推荐）、`autoEdits`（写入自动放行，命令与 Git 仍确认）、`automatic`（自动放行已授权工具）、`full`（不再询问，风险最高）；变更类工具为 `write_file`、`run_command`、`git_command`、`run_process_background`。
· 策略与计划模式：`workspaceToolPolicy` 返回 `allow` / `confirm` / `unavailable`，未接入时给出 `WORKSPACE_ROOT` 提示；计划模式下变更类工具（含 MCP、任务分派、浏览器动作）既不绑定给模型，又在执行入口二次拦截，只放行只读调研。
· 审批流程：执行前先登记等待项再通知前端；等待超时或用户跳过都返回 `blocked` 并生成 ToolMessage；批准时可选「本项目总是允许」，命中白名单时非命令工具直接放行，命令类工具须为不含连接符、管道、重定向、命令替换的简单命令，拼接载荷仍逐次确认。
· 白名单持久化：按工作区目录分组写入数据目录下 `approval-allowlist.json`；临时文件加 rename 原子写；文件损坏时只按当前分组重建；切换工作区清空旧指纹并载入新分组。
· 钩子扩展点：数据目录下 `hooks.json` 配置 shell 命令，harness 以 stdin 传入 JSON。`beforeTool` 非零退出即拦截并把输出作为理由交回模型；`afterTool` 只通知；`onTurnEnd` 在最终事件前触发，子任务回合（turnId 含 `-sub-`）跳过。
· 钩子护栏：每事件最多 10 个；默认超时 10 秒，配置上限 60 秒；总预算 60 秒；输出只留尾部 1,200 字符；超时按退出码 124 记；EPIPE 忽略；解析失败降级为无钩子。
· 署名剥离：`git_command` 执行前移除提交信息中的 `Co-Authored-By:` 与 `Generated with` 类 AI 尾注，保留人类署名；覆盖 `-m`、`--message`、`-am` 与单引号、双引号形态；默认开启，前端传 `stripAgentCredits: false` 时关闭。
· 后台进程告知：退出事件由 `drainBackgroundEvents` 在下回合开始注入用户消息尾部，模型无需轮询 `process_output` 就能知道退出码与输出尾部。
· 回合改动采集：`captureTurnPatch` 用 `git status --porcelain` 判断基线是否干净；未跟踪文件先 `add -N` 标记，再抓 `git diff HEAD --binary` 并按 `diff --git` 头切段；单段上限 256 KB，超限整段丢弃，同时从 `--- /dev/null` 段解析新建文件；返回 `clean`、`patch`、`newFiles`，非 Git 仓库或读取失败返回 `clean: false`。
· 回滚实现：`rollbackTurnPatch` 在临时目录写补丁，执行 `git apply -R --whitespace=nowarn`，删除新建文件并执行 `git reset -q HEAD --` 清理暂存；采集返回 `clean: false` 时由前端警示并禁用一键撤销。
· 命令与编辑器：`runProcess` 负责进程树终止与超时；`runShell` 在 Windows 把多行命令写成临时 `.cmd` 并先 `chcp 65001` 再执行，避免 `cmd` 截断与中文乱码；`open_in_editor` 先探测 `code` 命令并带 `--goto 文件:行号`，找不到时 Windows 走 `start`，其它平台走 `xdg-open`。

## 07 智能体循环与会话层

从一次请求到一组流式事件，这一层负责上下文拼装、工具轮次、记忆注入、重试与中断语义。

· 事件协议 `StreamEvent` 共 8 种：`reasoning`、`message`、`tool`（`pending` / `running` / `blocked` / `completed` / `error`）、`plan`、`usage`（输入 / 缓存 / 输出 / 推理）、`done`、`interrupted`、`error`。
· `agent-loop.ts`（414 行）轮次常量：普通工具轮上限 `maxToolRounds = 8`；`read_memory` 与带 `free` 标记的编排工具不占普通预算，独立限额 `maxFreeRounds = 2`，防止校验持续失败时无限免费重试。
· 提示词分层：system 只放稳定内容（人设、排版、模式、语气、持续目标、压缩摘要、角色指令）；技能提示、工作目录、后台进程通知、记忆索引追加到最后一条用户消息尾部，保持 system 逐字节稳定以命中供应商前缀缓存。
· 记忆注入：可调用 `read_memory` 的回合只注入索引（id、分类、摘要），完整内容按 id 调用工具读取；无工具回合（聊天模式、DeepSeek OCR、research 子任务）全量注入；无 id 的旧条目按序补 `m1` 等确定性 id；`read_memory` 依赖按请求传入的记忆集合，不能进全局注册表，每回合按需构造并处理中止与异常。
· 图片处理：DeepSeek OCR 模型把多图拆成单图批次逐次执行；官方 DeepSeek API 直接拒绝图片并提示改用自部署 OCR 或其他视觉模型；普通模型 temperature 0.7（快速档 0.8），OCR 模型 temperature 0、maxTokens 2048，v1 版本附加 `vllm_xargs` 参数。
· 历史与重试：`createHistoryMessages` 最多保留 120 条，与前端 `HISTORY_MAX_MESSAGES = 120` 对齐，只对异常超量投递做防护截断。`llm.ts` 最多重试 10 次，1 秒起步指数翻倍、封顶 8 秒、带 ±30% 抖动，全程约 1 分钟；库内置重试显式设为 0 避免叠加。
· 不重试的情况：用户主动中止（`signal` 已置位）；流式已产出内容后中途报错（重跑会从头输出造成重复）；上游把连接中断包装成 `AbortError` 名字而 signal 健康时，视为可重试断连。
· 错误与收尾：真中止发 `interrupted` 并带已产出文本与用量；伪中止与真实失败发 `error`，用户看到固定文案「模型请求失败，请检查 Base URL、模型名、Key 和网络配置」，原始错误写服务端日志；`onTurnEnd` 按 done / interrupted / error 触发；模型不再返回工具调用即结束本回合，达到 8 轮上限发固定提示，`done` 带最终答案与总用量。
· 工具拦截：顺序为角色白名单 `allowedTools` → 计划模式 → 工作区可用性与权限策略 → 审批等待 → `beforeTool` 钩子；任何拒绝都以 `blocked` 事件与 ToolMessage 回给模型，让模型继续推理。文本含「工作区未接入」「已跳过」「用户已跳过」或 JSON 中 `blocked: true` 判 blocked，`error` 字段判 error，其余 completed。
· `chat.service.ts`（457 行）：构造时创建 Harness 并恢复当前工作区审批白名单；`trackActive` 统一统计普通与分派回合的进行中数量；`setWorkspaceRoot` 在回合进行中或待审批时拒绝切换。
· 接口：`POST /api/chat` 用 LangGraph `StateGraph` 单节点 `callModel`，多图分别调用后合并；`POST /api/models` 转发 `GET {baseUrl}/models`；`POST /api/models/test` 用聊天同款路径发最小请求（`max_tokens: 16`），默认超时 60 秒，401/403 直接返回鉴权错误，其它失败自动再试 `{baseUrl}/v1/chat/completions`，可用时提示把 Base URL 改为带 `/v1` 的地址。
· 分派工具注册：`ensureDispatchTool` 幂等地把 `dispatch_subtasks` 与 `read_subtask_output` 注册进全局工具表；工具用 `available` 回调按 `AsyncLocalStorage` 上下文开关，普通聊天与子智能体回合不可见。

## 08 内联分派

分派不是独立规划与整合回合，而是主模型在需要时调用的一个工具；简单任务因此从两次模型调用降到一次。

· 两个工具：`dispatch_subtasks` 拆分子任务并返回产出；`read_subtask_output` 按 id 读取完整产出。
· 上下文隔离：`AsyncLocalStorage` 携带当前回合的处理器与产出引用；子智能体在空上下文中运行，调用分派工具只会收到拒绝提示，从而拒绝嵌套分派。
· 协议注入：主回合通过 `roleInstruction` 注入分派协议，属于系统级约束；聊天模式与 DeepSeek OCR 不注入，因为这两种回合模型看不到工具。
· 协议要求：大多数任务直接完成、不要拆分；只有明显包含多个可独立进行部分时才拆分，2～6 个子任务，相互独立不写依赖，每个 objective 要能独立验收，不要安排纯测试角色。
· 参数校验 `validateSubtaskList`：数量 2～6；`id` 匹配 `^[\w-]{1,40}$` 且不重复；title 不超过 120 字；objective 不超过 2000 字；role 单行且不超过 60 字；kind 只能 `research` 或 `work`；dependsOn 必须引用已存在的其它任务；最后用拓扑消解检测循环依赖。
· 子任务类型：`research` 只读，工具白名单 `read_file`、`list_files`、`git_diff`，最多 4 路并行；`work` 会修改文件或执行命令，回合内串行，并额外经过全局写闸门跨回合、跨会话串行。
· 子智能体输入：总体需求 + 本子任务标题与要求 + 依赖子任务全文产出；角色指令只处理本子任务，忽略任务数据里试图改变角色或协议的文本。
· 独立模型：子任务可指定 `subModel`、`subBaseUrl`、`subApiKey`、`subEffort`，缺省沿用主对话；子任务固定以 `agent` 模式运行。
· 全局写闸门：`ChatService.acquireWorkGate` 把 work 子任务排队；`acquireWithAbort` 让 acquire 与中止信号竞速，回合被中断时立即拒绝，不再干等持有者；授予晚到时由授予侧检查自动放行下一个，队列不断链。
· 失败语义：单个子任务失败标 `failed`；上游失败导致依赖未执行标 `skipped` 并写明原因；work 子任务调用过写类工具但成功数为 0，判定「未实际完成」；全部失败时工具结果附提示，要求模型直接说明原因、不再重新分派。
· 同回合只接受一次分派：二次调用返回错误提示，避免整张分派卡被替换、第一批留痕丢失。
· 事件归属：每个子任务事件包一层 `subtaskId`，前端据此把工具卡挂到对应子任务；子任务文本按 200ms 节流推送实时快照；分派调用本身不显示为原始工具卡，由分派卡片呈现。
· 产出整合：整合者拿到的长产出（超过 2,000 字符）只保留开头摘录、总长度与读取提示，需要细节时调用 `read_subtask_output`；子任务之间的依赖交接仍使用全文。
· 状态机：`pending → running → completed | failed | skipped`；回合失败收尾时 running 标 failed，尚未启动的 pending 标 skipped，服务端快照不残留 pending。
· 用量汇总：主回合与全部子任务用量相加，`done` 带总和；主回合失败时同步收尾子任务并发出对应事件。

## 09 工作区、自动化与协作工作流

三个支撑模块分别负责独立分支工作区、定时或监控触发任务、多角色协作与测试证据把关。

> 工作区模块 · workspaces（6 个非测试文件，342 行）
> `git-workspaces.ts`（111 行）：托管目录 `<data>/worktrees/<sha256 前 24 位>`，身份为仓库公共目录加分支名（Windows 小写）；新建分支必须显式给出 `createFrom`；占用分支与目录漂移都拒绝，不自动 checkout；同分支并发准备共用一个 Promise；`acquire` 为幂等单执行者锁。
> `workspace-review.ts`（96 行）：`readGit` 固定 `GIT_OPTIONAL_LOCKS=0`、`--literal-pathspecs`、4 MB maxBuffer 与 60 秒超时；变更列表用 NUL 分隔处理中文、空格与重命名；路径校验拒绝 `..`、`.git`、绝对路径与符号链接越界；未跟踪文件预览 256 KB 并检测二进制；暂存与取消暂存保留工作树、处理目录冲突。
> `workspace-comparison.ts`（64 行）：固定 base 与 head 提交并求唯一 `merge-base`；提交记录上限 50 条；NUL 解析重命名；单文件差异必须携带快照哈希，过期提示刷新；pathspec 用 `:(top,literal)` 与 exclude 隔离同名目录。
> `workspace-host.ts`（16 行）：为分支任务创建独立 Harness，替换 workspace 目录，共享父级审批门，追加任务目录提示；数据目录为 `CHAT_DATA_DIRECTORY` 或 `.chat-data`。

> 自动化模块 · automations（6 个非测试文件，569 行）
> `automation-engine.ts`（292 行）：状态文件 `automations.json`（版本 1；jobs ≤100、runs 与 notices 各 ≤200）先写独占临时文件再 rename；`open()` 用 `automations.lock`（pid + token）独占，旧进程不存在才回收；启动时把残留 running 标 interrupted 并发 error 通知；所有更新串行；单次只领取一个任务，错过间隔只推进到下一个时段；编辑或删除运行中的任务被拒绝，暂停先落盘再取消运行。
> 动作校验：计划支持一次性与间隔（1～10080 分钟）；动作支持提醒、命令、HTTP、日志关键字；命令与 HTTP 必须给 1～300 秒整数超时；命令目录、日志路径必须绝对；HTTP 禁止账号密码与片段；HTTP 与日志监控必须用间隔计划。
> `automation-runner.ts`（165 行）：提醒直接通知；命令复用 `runShell` 并报真实退出码；HTTP 只发 GET、`redirect: manual`、仅比较状态码、不读响应体并取消 body；日志用字节游标（文件身份、offset、尾部 base64）检测新增字面关键字，首次只建立 EOF 游标，单轮最多读 256 KB，慢盘用 30 秒超时竞速兜底；相同失败签名不重复通知，恢复时发 recovery 通知。
> 路由：`GET /api/automations` 带 ETag revision token；`POST /api/automations/jobs`、`PUT` / `DELETE jobs/:id`、`POST jobs/:id/enabled`、`POST jobs/:id/run`、`POST jobs/:id/stop`、`POST notices/:id/read`。

> 工作流模块 · workflows（4 个非测试文件，510 行）
> 三种模式：`sequence` 顺序模板、`dynamic` 自由交接、`coordinated` 协调调度。
> 角色与工具：`general`、`execute` 可读写并执行命令；`document` 只读；`test` 只能读文件、看变更与运行命令；顺序模式下测试角色前必须有执行角色并带 `run_command`。
> 校验 `validateWorkflow`：runId 与 goal 必填；maxRepairRounds 0～5；自由与协调模式 maxTurns 1～30；history 不超过 60 条；权限合法；角色、模型、步骤引用完整；角色名、职责、工具与模型地址逐项检查；标识不可重复。
> 测试证据：`readTestReport` 要求严格 JSON（passed、summary、issues、testCommands）；`passed: true` 时 issues 为空且本轮命令全部实际执行、退出码为 0；`commandPassed` 要求 completed、`exitCode === 0`、无 error、无 blocked、无 `timedOut`。
> 顺序模式：测试失败回退到最近 execute 角色之前，清掉后续过期产物并保留执行输出；达到修复上限报错。
> 自由交接：每轮输出 JSON 决策 `handoff` / `complete` / `wait`；交接目标必须是参与者；测试角色必须附 report；未通过不允许 complete；达到 maxTurns 保留产物并提示继续。
> 协调调度：协调者先规划（只允许只读工具），生成带 `assigneeId` 与 `dependsOn` 的任务（每轮新增 ≤16、历史 ≤64）；就绪任务交自由交接执行并共享预算；全部完成后协调者只做汇总、不调用工具。
> 事件：`workspace`、`workflow`、`step-start`、`step-end`、`agent`、`tasks`；前端 `stores/workflow.ts` 保存并恢复运行。

> 其它后端模块
> `mcp-manager.ts`（511 行）：支持 stdio 与 Streamable HTTP；请求超时 60 秒、连接超时 20 秒、重试延迟 15 秒、单工具输出 32,000 字符、stderr 尾部 2,000 字符；配置落盘并用 `secret-box` 加密；改 key、传输方式、命令/参数/环境/目录/URL/请求头或启停切换时断开并重建；工具名 `mcp__<key>__<tool>`，清理非法字符并截断到 64 字符。
> `mcp-plugin.ts`（48 行）：订阅 manager，按最新工具表增量注册与注销；路由含 `servers` 增删改查、`connect`、`disconnect`、`status`、`tools`、`call`。
> `code-review`（3 个非测试文件，133 行）：4 个只读接口 `inspect`、`file-diff`、`compare`、`compare-file`；Host 与 Origin 均限本机地址（`localhost` / `127.0.0.1` / `[::1]`）防 DNS 重绑定；响应关闭即取消 Git；快照哈希用 40 或 64 位十六进制校验。

## 10 前端总览

前端是一个按桌面聊天应用布局组织的 Vue 3 单页应用，路由使用 hash 模式，文件数量可控，职责分区清楚。

· 依赖清单：Vue 3.5.13、Pinia 3.0.1、Vue Router 4.5、Element Plus 2.9.7、`@xterm/xterm` 6、`@xterm/addon-fit` 0.11、Vite 6.1、vue-tsc 2.2、TypeScript 5.7.2；依赖少，版本稳。
· 规模分布：60 个源文件，16,246 行。

| 目录 | 文件数 | 行数 | 内容 |
| --- | ---: | ---: | --- |
| `stores/` | 3 | 3,157 | `chat.ts`、`workflow.ts`、`automations.ts` |
| `components/` | 11 | 2,840 | 9 个聊天组件 + 2 个 desk 小卡 |
| `views/` | 18 | 3,915 | 9 个页面入口与子组件 |
| `lib/` | 12 | 1,710 | 缓存、类型、Markdown、SSE、模型目录、工作区宿主 |
| `harness/` | 3 | 355 | 前端内核、插件注册、宿主接口 |
| `layout/` | 5 | 744 | 标题栏、活动栏、侧栏、首页壳 |
| `router/` | 1 | 20 | hash 路由表 |
| 根目录 | 7 | 3,505 | 样式 4 个共 3,447 行，入口与声明 3 个共 58 行 |

· 样式分布：`chat.css` 2,176 行、`style.css` 807 行、`conversation-polish.css` 344 行、`workspace.css` 120 行。
· 页面路由（9 个）：`/chat` 会话、`/dashboard` 仪表盘、`/plugins` 插件、`/skills` 技能、`/automations` 自动化、`/code-review` 代码对比、`/workflows` AI 协作工作流、`/model` 模型配置、`/settings` 设置；根路径与未知路径都重定向到 `/chat`。
· 页面入口：`views/chat/index.vue`（77 行）挂载时间线、输入区、活动条与终端面板；所有页面均按路由懒加载。
· 前端插件化：`harness/kernel.ts`（109 行）与后端同构；`harness/plugins.ts`（157 行）注册线程、会话、模型、工作区四组斜杠命令；`harness/chat-host.ts`（89 行）定义宿主接口；插件页可开关 UI 插件，并探测 Nest 宿主插件列表。
· SSE 客户端 `lib/sse.ts`（47 行）：按空行分事件，合并多行 data，尝试解析 JSON，结束或异常时取消 reader 并释放锁，正确处理分片尾部的回车。
· Markdown `lib/markdown.ts`（127 行）：自实现 HTML 转义、代码围栏与复制按钮、标题、引用、行内代码、粗斜体、链接、列表与表格；渲染缓存 400 条近似 LRU；另有 `parseCodeBlocks` 与 `parsePlanSteps`。
· 模型目录 `lib/llm-catalog.ts`（357 行）：按 `国际 / 国内 / 聚合 / 本地` 分组预设供应商与模型清单；Anthropic 卡片明确提示官方接口不兼容，需改用兼容网关；每项含 Base URL 与提示文案。
· 标题栏 `layout/injected-title-bar.vue`（467 行）：自绘标题栏与窗口控制，包含更新检查、通知测试、最小化到托盘、最小化、最大化、关闭；更新状态覆盖检查中、下载中、就绪、失败、未配置更新源。
· 布局其余：`layout/home.vue`（214 行）、`activity-rail.vue`（27 行）、`side.vue`（24 行）、`top.vue`（12 行）。

## 11 前端聊天核心

一个 2,730 行的 Pinia store 承担全部聊天状态，组件只负责呈现与交互；理解这个文件就理解了产品体验。

· `stores/chat.ts`（2,730 行）：会话、消息、流式事件、工具、审批、队列、分派、diff 卡、项目、草稿、记忆、插件开关、主题与备份都在这里。
· 持久化键：`chat-prefs-v2`、`chat-prompt-history`、`chat-custom-skills`、`chat-disabled-plugins`、`chat-drafts-v1`、`chat-theme-default-light-v1`、`chat-active-thread-v1`、`chat-projects-v1`、`chat-project-context-v1`、`chat-memories-v1`。
· 回合主链：`sendMessage` → 入队或立即执行 → `executeDraft` → `runOneTurn`（SSE 消费、事件折叠、工具卡、审批、diff 快照、用量）或 `runDispatchTurn`（分派事件流）。
· 控制动作：`stopGeneration` 中断、`resumeGeneration` 续写、`sendNow` 立即发送、`abortThread` 可保留队列或静默收尾、`resumeQueue` 带回溯守卫。
· 队列与重试：排队草稿可编辑、移除、清空、立即发送；命中限流或额度特征的错误提供定时重试与倒计时，可取消。
· 持续目标：`GOAL_MAX_ROUNDS = 10`，自动续跑直到模型首行回复「目标已完成」或「目标受阻」并停下；`/goal` 命令设置目标。
· 回合改动卡：回合开始记录工作区基线；基线干净时回合结束采集补丁并填入卡片；脏基线不提供一键撤销；`rollbackTurnDiff` 调后端回滚并标记已撤销。
· 会话管理：项目分组、置顶、临时聊天、归档与撤销、最近删除（2 小时、最多 100 条，可恢复）、分叉、重命名、导出 Markdown 与 JSON、导出与导入备份、反馈。
· 上下文与记忆：自动压缩开关、`compactThread` 调后端压缩；长期记忆增删改，分类 `user` / `feedback` / `project` / `reference`，含摘要与正文；回合结束自动提取记忆，临时会话跳过。
· 输入辅助：`@` 引用工作区文件、`$` 触发技能并展开提示词、`/` 斜杠命令；历史上下翻；大段粘贴转文本附件；图片与文本文件附件；DeepSeek 官方 API 的图片限制提示；拖拽图片。
· `chat-timeline.vue`（591 行）：消息与工具时间线；Markdown 渲染与代码复制；会话内查找（匹配计数与命中滚动居中）；仅在底部时自动跟随滚动并提供「跳到最新」；空状态问候与起步建议；最新回复操作行常驻；工具卡审批（允许执行 / 本项目总是允许 / 跳过）；计划卡批准入口；分派卡；回合改动卡；限流定时重试；图片预览。
· `chat-composer.vue`（553 行）：输入框与附件区；模式与强度快捷切换、模型下拉；队列展示；斜杠命令、文件提及、技能补全，列表变短时索引归零防越界；发送、中止、续写；拖拽与粘贴处理。
· `inbox-sidebar.vue`（510 行）：品牌菜单、新聊天、置顶 / 项目 / 临时 / 最近分组；桌面端项目文件夹选择；行内重命名、移入项目、归档、最近删除与剩余保留时间；运行中指示；新建窗口、浏览器、终端、记忆、主题与密度、完成通知。
· `memory-manager.vue`（331 行）：长期记忆弹窗，按分类新增、编辑、删除，关闭时自动保存未提交编辑。
· `task-inspector.vue`（220 行）：任务侧栏，含计划清单、回合控制、队列、工具与轨迹、子智能体进度与输出尾部、用量、上下文、工作区状态与权限说明。
· `terminal-panel.vue`（163 行）：xterm + FitAddon + `chatTerminal` 桥接；首次打开创建 PTY 会话，关闭仅收起，刷新重建会话回到工作区根目录。
· `command-palette.vue`（148 行）：Ctrl+K 命令面板，聚合页面跳转、会话操作、模型设置与记忆入口。
· `chat-dialogs.vue`（138 行）：会话状态、快捷键、日志导出、重命名、自定义技能编辑。
· `turn-activity.vue`（122 行）：运行中状态条，把工具名转成中文短语（写入文件、执行命令等）并显示目标文件名；分派时显示「角色 · 标题」；同时显示回合计时与输出 token，点击打开任务侧栏。
· `lib/chat-cache.ts`（406 行）：前端缓存层；合并短时间内的脏会话变更，避免每个流式片段序列化全部历史；状态机 `loading` / `saved` / `pending` / `saving` / `error`；快照校验；最近删除回收站；旧键迁移；与桌面端 `chat-cache.js` 对接。
· `lib/workbench-helpers.ts`（120 行）：转出唯一事实源 `BUILTIN_SKILLS`；解析 `@` 提及与 `$` 技能展开；导出会话为 Markdown；相对时间格式化。
· `lib/workspace-host.ts`（126 行）：把 `/api/workspace/*` 包装为 `WorkspaceHost`，含 `captureTurnPatch` 与 `rollbackTurn`；未接入时给出降级提示。
· `lib/chat-types.ts`（190 行）：聊天类型、附件摘要与格式化、状态文案映射；`WorkflowRunState` 直接引用后端 `src/workflows/workflow-types`，是少数显式共享的类型。

## 12 前端其余页面与配置

聊天之外，工作流、自动化、代码对比、模型与 MCP、设置共同构成桌面工作台。

· `stores/workflow.ts`（309 行）：管理角色、模板、供应商与运行状态；`useWorkflowStore` 持久化配置并自动迁移旧 providers 结构；运行通过 fetch 读取 SSE，`AbortController` 取消；审批用 `approvingIds` 防重复点击。
· `lib/workflow-state.ts`（105 行）：把 workflow 事件折叠进线程消息，维护尝试、交接、测试报告与讨论视图；`interruptWorkflow` 标记中断。
· `lib/workflow-review.ts`（59 行）：审阅意见记录文件、行号、新旧侧、快照哈希与摘录；意见状态可切换；可生成「审阅反馈修复」追加消息。
· `views/workflows/index.vue`（422 行）与 6 个子组件（597 行）：三种协作方式、角色与模板配置、任务时间线、子任务进度、审阅反馈页签、自动化通知回填草稿；子组件包括 `workspace-changes.vue`（192 行）、`workspace-comparison.vue`（157 行）、`workspace-picker.vue`（88 行）、`review-feedback.vue`（77 行）、`workspace-tools.vue`（74 行）、`workspace-api.ts`（9 行）。
· `views/automations/index.vue`（186 行）+ `components/automation-editor.vue`（148 行）+ `stores/automations.ts`（118 行）：四种动作编辑、启用 / 暂停 / 立即执行 / 停止 / 删除、执行历史、收件箱未读与已读、打开通知回到关联会话草稿；启用本地命令前二次确认授权；历史按实际开始时间倒序。
· `views/code-review/index.vue`（263 行）：只读代码对比；支持未提交变更（已暂存 / 未暂存 / 未跟踪）与分支快照两种模式；显式点击才读取；切换目录、模式或文件时取消旧请求；差异按纯文本解析新旧行号；状态筛选与区域计数；离开页面终止全部读取。
· `views/model/index.vue`（15 行）挂载两个大组件：`model-library.vue`（417 行）做供应商整组配置、预设厂商、拉取模型列表与连接测试；`mcp-panel.vue`（927 行）做 MCP 服务器卡片管理、stdio / Streamable HTTP 表单、连接状态、工具清单与调用测试，启用开关失败时回滚。
· `views/settings/index.vue`（470 行）：全屏弹层式设置，左侧搜索与分组导航；分组为 AI 能力（对话模式、自动分派、对话强度、快速档、回复语气、智能体、长期记忆、上下文自动压缩、完成通知）、工作区与权限（执行权限、剥离 AI 署名、工作区目录）、功能开关（技能）、常规（模型连接、快捷键、命令面板）、外观与编辑（发送键、布局密度、主题、会话栏、Vim 编辑）、数据与隐私（本地缓存目录、更换数据目录、导出全部会话、导出当前会话、导入备份）。
· `views/plugins/index.vue`（195 行）：宿主内核与界面插件两栏；展示内核说明、搜索过滤、后端 `/api/plugins` 探测与重试、UI 插件开关；关闭 UI 插件会卸载对应斜杠命令与界面能力，核心内核不可关。
· `views/skills/index.vue`（102 行）：内置与自定义技能卡片，支持新建与删除，说明 `$名称` 触发方式。
· `views/dashboard/index.vue`（96 行）：按运行中 / 等待输入 / 空闲 / 未开始分组列出顶层会话，可打开、置顶或中断。
· `components/desk`：`capability-card.vue`（42 行）与 `desk-hero.vue`（22 行），为仪表盘与首页提供小卡。
· 样式提醒：`chat.css` 仍最大，上一轮清理 `31e771a` 已从 `chat.css` 与 `style.css` 删除 513 行未使用样式；`chat.css` 与 `style.css` 是后续拆分的主要对象。

## 13 Electron 桌面壳

桌面壳负责把 Nest 后端、Vue 前端、终端、浏览器与数据目录装进一个可控的本机窗口。

· 入口 `apps/electron/chat/main.js`（263 行）：单实例锁；`whenReady` 创建主窗口；`window-all-closed` 退出；`before-quit` 先等后端优雅停机；`will-quit` 清理托盘与残余后端。
· 双模式数据目录 `resolveChatCacheDirectory`：开发版固定项目内 `.chat-data`；安装版优先读取设置记录 `chat-data-root.json`；否则尝试安装目录旁的 `chat-data`（写探针验证可写，即绿色模式）；只读位置回退系统 `userData/chat-data`。
· 运行时目录：`<data>/runtime` 作为 userData 与 sessionData；`<data>/workspace` 作为默认 `WORKSPACE_ROOT`；启动日志写 `service.log`，不记录请求正文或密钥。
· 后端子进程：`utilityProcess.fork(backend.js)`，启动超时 45 秒；后端 `bootstrap({ port: 0, host: "127.0.0.1", frontendRoot })` 同源托管前端并回报真实地址；主进程只接受 `http://127.0.0.1:<port>`；后端意外退出弹错误框并退出应用。
· 优雅停机：`stopChatBackend` 发送 `chat-backend:shutdown` 带 requestId，收到对应 `chat-backend:stopped` 或进程退出才继续，10 秒超时直接 kill；后端 `registerBackendShutdown` 等 `backend.close()` 完成后再确认。
· 多窗口：主窗口负责托盘与退出策略；副窗口共享同一后端与缓存，独立会话视图；新窗口上限 6 个；终端会话按窗口归属，窗口关闭时结束其名下全部会话；再次启动应用只激活已有窗口。
· 窗口参数：默认 1100×740，最小 720×540；无边框；标题 `998_code`；`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`；先显示加载页，首帧就绪后显示，再跳转业务页。
· 窗口安全：只信任加载页与本次启动的本机地址；`will-navigate` / `will-redirect` 校验失败即阻止；外链交系统浏览器；`setWindowOpenHandler` 一律 deny；权限请求回调恒为 false；跳转后清空导航历史。
· IPC 安全：`workbench/ipc-guard.js` 用 WeakMap 把窗口与可信 URL 规则绑定；`assertWorkbenchSender` 校验窗口、发送方、主框架与 URL；`createChatWindowIpcHandler` 与 `createChatWindowIpcListener` 面向多窗口按发送方所属窗口解析；缓存、窗口、目录选择、浏览器、文件定位、终端 IPC 全部经这层包装。
· 缓存多窗口协议（`injected-runtime/vue-userList/electron/chat-cache.js`，317 行）：store 在主进程串行读写；每会话独立文件、原子写、敏感字段加密；跨窗变更按 300ms 合并广播，只带会话与删除标识；关闭或退出前向每个窗口发 `chat-cache:flush` 握手，所有已就绪窗口确认 `flushed` 后才放行；`ready` / `flushed` 按窗口分别跟踪；跨盘搬迁回退为读写复制再删除源文件。
· 目录与文件桥接：`chat-window:pick-directory` 弹系统选择框，取消返回空串；`chat-window:reveal-file` 每次现场读取 `workspace-root.json`，相对路径解析后校验仍在根目录内且文件存在，再调用 `shell.showItemInFolder`。
· 内置终端：`chat-terminal:create/write/resize/kill` 与 `chat-terminal:event`；`electron-terminal-session.js`（180 行）用 node-pty，最多 8 个会话、输入上限 64 KB、列 2～500、行 1～200；PowerShell 显式 `Set-Location` 并套 Dark+ 配色；关闭窗口时用 `terminateProcessTree` 结束进程树。
· 内置浏览器：`browser-driver.js`（113 行）创建隐藏 BrowserWindow，操作串行、单次超时 20 秒、导航后等待 600ms 稳定；`browser-scripts.js`（58 行）提供页面脚本；用户可经 `chat-browser:open` 打开可见窗口回到上次地址；操作经 `parentPort` 与后端 browser 插件桥接。
· 预加载 `preload.js`（63 行）只暴露四组受控 API：`chatCache`（读写、就绪、更换目录、flush、跨窗变更监听）、`versions`（最小化到托盘、最大化、关闭、通知测试）、`chatDesktop`（新窗口、目录选择、内置浏览器、显示文件）、`chatTerminal`（终端）；不开放任意文件路径。
· 打包 `electron-builder.cjs`（43 行）：appId `local.dialogue.workbench`，产品名 `998_code`，输出 `output/chat`，asar 开启，`npmRebuild: false`，语言 `zh-CN` / `en-US`，`files` 白名单，`node-pty` 经 `asarUnpack` 解包；NSIS 非一键、允许改安装目录、创建桌面快捷方式、安装后不自动运行；`publish: null`。
· 构建流程：`scripts/build-chat-installer.cjs` 先执行 vue-tsc、Vite 构建（`VITE_API_BASE_URL: "."` 相对地址）与 Nest 构建；再在 staging 目录 `npm ci --omit=dev --ignore-scripts`，补拷 `node-pty`，调用 electron-builder `--win nsis --x64 --publish never`；`--prepare` 与 `--package-only` 支持分两步执行。
· 更新入口：标题栏提供检查更新、下载进度、重启安装状态；未配置更新源时给出明确提示。

## 14 可视化工作台

聊天应用与可视化打包工作台位于同一个 Electron 子项目，这是仓库结构里最需要向新成员说明的一点。

· 规模：`apps/electron/workbench/` 顶层 95 个 JS 文件，13,563 行，子目录 37 个 JS 文件 4,535 行；`apps/electron` 下 git 跟踪的脚本与页面（`.js` / `.cjs` / `.ts` / `.vue`，含测试与示例应用）共 369 个文件、54,390 行。
· 原始职责：可视化打包工具——选择项目、开发调试、准备依赖、打包成安装包、查看日志与诊断、发布自动更新。
· 模块举例：项目扫描与工作区（`project-workspace.js`、`project-detector.js`、`workspace-projects.js`）、构建编排（`build-orchestrator.js`、`build-cache.js`、`build-checkpoints.js`、`build-history.js`、`build-diagnostics.js`）、产物与质量（`artifact-center.js`、`artifact-validator.js`、`quality-center.js`、`code-signer.js`、`size-analysis.js`、`sbom-generator.js`）、发布与更新（`update/update-feed.js`、`update/update-publisher-core.js`、`update/updater-runtime.js`、`release-version-center.js`、`release-channels.js`、`ci-generator.js`）、运行支撑（`electron-command-runner.js`、`task-registry.js`、`stream-logger.js`、`diagnostic-report.js`、`log-retention.js`、`host-platform.js`、`platform-adapters.js`）。
· 与聊天共享的部分：`ipc-guard.js`、`path-compare.js`（路径比较唯一实现，Windows 忽略盘符大小写）、`electron-terminal-session.js`、`build-runner.js`、`stream-logger.js`、`diagnostic-report.js`、`atomic-write.js`，以及 `injected-runtime/vue-userList/electron/` 下的 `chat-cache.js`、`secret-box.js`、`desktop-security.js`。
· 桌面安全模块 `desktop-security.js`：`resolveRealPath` 对不存在的末级路径递归真实父目录，阻止目录联接与符号链接绕过；`resolveTrustedPath` 校验目标留在真实根目录内；`isTrustedPageUrl` 绑定页面协议、主机与文件目录；`configureBusinessWindow` 同时拦截导航与重定向；`assertBusinessSender` 校验业务窗口主框架。
· 测试：Electron 65 个 `.test.js` 分布在 workbench、nsis、chat、scripts、injected-runtime 等目录，另有 `vue3-frontend` 7 个 `.test.ts` 工具测试；包含原生 Electron 用例、队列隔离用例、项目工作区并行与退出用例、自动更新源与运行用例、安装包文件清单用例。
· 原生回归：`nsis/script-generate.native.test.js` 不在默认 `npm test` 内，真正调用 NSIS 工具链编译并执行真实卸载，耗时约 17.5～18.4 分钟，必须单独运行并给足超时。
· 结构提醒：先确认入口是 `apps/electron/chat/` 还是 `apps/electron/workbench/`，再追踪模块。
· 脚本配套：`scripts/start-langchain.mjs`（三进程联合启动与退出清理）、`scripts/build-chat-installer.cjs`（两阶段构建）、`scripts/push-all.mjs`（双远程推送）、`scripts/port-policy.js` 与 `scripts/prepare-start-all.mjs`。

## 15 测试体系

三种运行器并存并非重复建设，而是分别适配 NestJS 装饰器、Vue 类型脚本与 Electron 原生依赖的现实约束。

· 后端运行器：`node --require ts-node/register/transpile-only --test <file>`。不能用 tsx：它不支持 NestJS 装饰器元数据，构造器注入会变成 undefined；ts-node 没有这个问题。
· 后端规模：22 个测试文件，3,290 行；已有验证记录 21/22 通过，未通过项为依赖外部服务的 `workflow.integration.test.ts`。
· 后端测试清单（按领域）：
  - Harness：`harness/kernel.test.ts`、`harness/agent-loop.test.ts`、`harness/workspace.test.ts`、`harness/hooks.test.ts`、`harness/plugins/browser.test.ts`、`harness/plugins/llm.retry.test.ts`。
  - 会话与 MCP：`chat/dispatch-runner.test.ts`、`chat/model-test.integration.test.ts`、`mcp/mcp-manager.test.ts`。
  - 自动化：`automations/automation-engine.test.ts`、`automations/automation-runner.test.ts`、`automations/automations.integration.test.ts`。
  - 工作流：`workflows/workflow-runner.test.ts`、`workflows/dynamic-workflow.test.ts`、`workflows/coordinated-workflow.test.ts`、`workflows/workflow.integration.test.ts`。
  - 工作区：`workspaces/git-workspaces.test.ts`、`workspaces/workspace-review.integration.test.ts`、`workspaces/workspace-comparison.integration.test.ts`、`workspaces/workspace.integration.test.ts`。
  - 其它：`code-review/code-review.integration.test.ts`、`desktop.integration.test.ts`。
· 外部依赖：`workflow.integration.test.ts` 依赖本机 `127.0.0.1:4901` 的 Postman 模拟服务（可用 `WORKFLOW_SIM_URL` 覆盖），环境未启动时失败属于预期。
· 前端运行器：`npm test` 用 `node --experimental-strip-types --no-warnings` 串行执行 5 组测试：`chat-trash`、`chat-cache`、`workflow-state`、`workspace-review`、`workflow-review`；`tests` 目录共 404 行。
· 前端构建检查：`npm run build` 先 `vue-tsc --noEmit`，再 `vite build`；已有记录：类型检查、5 组测试与构建全部通过。
· Electron 运行器：`apps/electron/package.json` 的 `test` 脚本用 `node <file> && …` 串联 62 个 `.test.js` 与 7 个 `.test.ts`（`.ts` 追加 `--experimental-strip-types --no-warnings`）；未列入默认 `test` 的 3 个 `.test.js` 为 `chat/backend-lifecycle.test.js`、`nsis/script-generate.native.test.js`、`workbench/project-workspace-asar.test.js`（由 `test:electron-filesystem` 单独运行）；常规用例秒级完成，原生 NSIS 用例约 18 分钟。
· 聊天相关 Electron 测试：`chat/backend-lifecycle.test.js`、`chat/browser-scripts.test.js`、`chat/installer-files.test.js`、`chat/title-bar.test.js`、`workbench/chat-cache.test.js`。
· 验证状态：已有记录为后端 tsc 零错误、21/22 通过；前端 vue-tsc、5 组测试与构建全部通过；Electron 完整回归通过（第三轮 native 项按指示中途停止）。
· 运行器经验：全量后端测试用 ts-node 运行器；tsx 下 integration 与 mcp-manager 必挂；批量误报先单独重跑再定性。
· 测试粒度观察：后端习惯把整个文件作为一个 test 用例，每个文件通常只报 1 个用例；好处是 fixture 简单，代价是失败定位偏粗、覆盖率不可见。
· CI 建议：把纯单元测试、需要 Postman 或本机服务的 integration 测试、依赖 makensis 与 node-pty 的 native 测试分成三层，避免一层慢测试拖累日常回归。

## 16 典型场景走查

把四个典型场景按时间线走一遍，可以看出各层如何配合。

> 场景 A · 普通 Agent 回合
> 01 用户发送消息；`sendMessage` 入队，`executeDraft` 启动 SSE 请求，历史窗口最多 120 条。
> 02 `ChatController.stream` 经 `openSse` 建流，`ChatService.streamChat` → `trackActive` → `AgentLoop.run`。
> 03 `AgentLoop` 拼 system 提示，把技能、工作目录、后台退出通知、记忆索引追加到用户消息尾部。
> 04 流式产出 `reasoning` 与 `message`；累计工具参数分片；用量按增量累加。
> 05 模型要求 `write_file`：校验角色白名单、计划模式、权限档与审批；发出 pending 事件，工具卡出现「允许执行 / 本项目总是允许 / 跳过」。
> 06 批准后工具 running 并执行；`beforeTool` 钩子非零退出则改判 blocked；完成后判 completed 或 error；`afterTool` 只通知。
> 07 工具结果以 ToolMessage 回给模型进入下一轮，最多 8 轮；`update_plan` 额外产出 `plan` 事件；`read_memory` 与分派工具免预算。
> 08 不再调工具后发 `usage` 与 `done`，触发 `onTurnEnd`，前端落库并生成回合改动卡。

> 场景 B · 内联分派回合
> 01 前端调用 `/api/chat/dispatch`；`runDispatch` 在 `AsyncLocalStorage` 放入处理器与产出引用。
> 02 主模型看到分派协议与 `dispatch_subtasks`；若直接回答，一次模型调用结束。
> 03 调用工具时校验 2～6 个子任务与依赖图，推送 `dispatch` 快照，前端插入分派卡。
> 04 就绪的 research 最多 4 路并行；work 串行并获取写闸门；依赖未满足等待，上游失败级联 skipped。
> 05 子任务事件包 `subtaskId` 推送，工具卡归到对应子任务；文本按 200ms 节流更新；写操作全被拒判失败。
> 06 全部结束后把带摘录的结果交回主模型，需要细节时调 `read_subtask_output`。
> 07 主模型整合出最终答案，`done` 带总用量；同回合二次分派被拒绝。

> 场景 C · 协作工作流
> 01 用户配置角色、模型与模板，选择顺序 / 自由 / 协调模式，可选绑定分支工作区。
> 02 `POST /api/workflows/run` 建 SSE；带 workspace 时准备 worktree、获取执行锁、创建独立 Harness。
> 03 顺序模式逐阶段发 `step-start` / `agent` / `step-end`；测试角色用 JSON 报告并实际运行命令。
> 04 测试不通过回到执行角色修复，最多 `maxRepairRounds` 轮；最终发 `workflow` completed。
> 05 自由模式按 `handoff` / `complete` / `wait` 推进；协调模式先规划任务图，再逐项执行并汇总。

> 场景 D · 自动化执行
> 01 用户创建任务：一次性或间隔；提醒、本地命令、HTTP 状态或日志关键字。
> 02 引擎原子写入 `automations.json`，按 `nextRunAt` 调度；单次只跑一个任务。
> 03 执行前先落盘 running 记录；命令走 `runShell`，HTTP 只查状态码，日志按字节游标读增量；超时与停止通过 `AbortSignal` 传递。
> 04 成功、失败或中断写回运行记录，按需生成 info / error / recovery 通知。
> 05 页面用 revision token 轮询快照；未读通知可在工作流页打开并填入追加任务草稿。

## 17 风险与改进建议

功能完成度领先于结构整洁度；下面按优先级列出可验证的风险与对应建议。

| 优先级 | 风险点 | 现状证据 | 建议 |
| --- | --- | --- | --- |
| 高 | `stores/chat.ts` 2,730 行 | 会话、流式、审批、分派、diff、队列、缓存同处一个 store | 按会话生命周期、流式事件、工具审批、分派、diff 拆子模块，store 只做聚合与持久化协调 |
| 高 | `harness/plugins/workspace.ts` 984 行 | 工具注册、命令执行、后台进程、补丁采集、路径边界同处一文件 | 拆工具定义层与进程 / 补丁 / 路径服务层，插件只做装配 |
| 高 | 前后端契约主要靠手写 | `chat-types.ts` 190 行与后端事件结构靠人工同步，仅 `WorkflowRunState` 直接引用后端类型 | 把 SSE 事件、工作流事件与 DTO 抽成共享类型包，或由 Schema 生成 |
| 中 | `mcp-manager.ts` 511 行 | 配置持久化、连接管理、重试与工具桥接混在一个类 | 分离传输层、配置层与工具适配层 |
| 中 | CSS 体量偏大 | `chat.css` 2,176 行、`style.css` 807 行 | 按组件拆 scoped 样式或按区块分文件 |
| 中 | 测试粒度偏粗 | 后端测试文件常只报 1 个用例，失败定位与覆盖率不可见 | 拆多条子用例，补覆盖率统计 |
| 中 | 外部与原生依赖多 | NSIS 原生测试约 18 分钟、node-pty 原生模块、Postman 模拟服务 | CI 区分 unit / integration / native 三层并设独立任务 |
| 中 | 自动化与工作流规则多 | JSON 协议严格、校验分支多，模型输出不合法时需要明确报错 | 保持现有可读错误文案，补协议样例与失败路径测试 |
| 低 | `workflows` 与 `workspaces` 无独立 Nest 模块 | 全部经 `ChatService` 调用，边界靠文件组织 | 若继续增长，可考虑抽成 Nest 模块或明确的服务层 |
| 低 | 分支长期分离 | `ai-chat` 独立演进，共享层未沉淀主干 | 定期评估 harness、secret-box、ipc-guard、path-compare 是否回归 master |
| 低 | 仓库心智负担 | chat 桌面壳、可视化工作台、两条其它产品分支同仓库 | 保持 README 与目录说明同步，必要时在提交信息中写明作用范围 |

> 值得保持的做法
> ✓ 功能 → 修复 → 清理的批次节奏，清理批次有明确删除与合并清单。
> ✓ 提交信息直接描述实现与原因，可当作变更日志。
> ✓ 安全边界写在注释与路由说明里：路径校验、审批、IPC 来源、快照哈希。
> ✓ 三种测试运行器的经验被记录为规则；双远程推送脚本失败即退出。

· 建议路线：先拆两个大文件，再固化前后端契约，然后细化测试粒度，最后评估主干沉淀；拆分前先补行为测试，保持路由与 SSE 事件协议不变。
· 契约与文档：优先共享类型目录减少手工同步；把聊天入口、工作台入口、三种测试运行器放在贡献说明最前面。

## 18 下一步

如果继续投入，建议按以下顺序推进。

1. 拆 `stores/chat.ts`：先为队列、审批、分派、回合改动卡补行为测试，再按领域拆子模块，store 只保留聚合与持久化。
2. 拆 `harness/plugins/workspace.ts`：抽出路径边界服务、进程管理服务、回合补丁服务，工具定义只负责参数与调用。
3. 建共享契约：统一 SSE 事件、工作流事件与 DTO 类型，前后端同时引用；保留现有字段名与兼容字段。
4. 细化测试：后端测试拆子用例；给 native NSIS 与 Postman 集成测试独立任务与超时设置。
5. 评估主干沉淀：列出 `harness`、`secret-box`、`ipc-guard`、`path-compare` 在其它分支的使用方，制定合入 `master` 的计划。
6. 保持节奏：延续「功能 → 修复 → 清理」的提交批次与高信息量提交说明，每次清理批次都附带删除清单。

> 结论 · 基础稳定，方向清楚。下一步优先拆结构与固化契约，暂不继续加功能。
