# 998_code 项目分析报告

> 分析对象：`langchain-next-demo` 仓库 `ai-chat` 分支（HEAD `c017447`，共 125 次提交）
> 分析时间：2026-12-18
> 说明：本文中的规模数字、文件路径、接口与测试信息，都来自对当前工作区的直接统计、源码阅读以及已有验证记录。凡是带个人判断的取舍分析，我会明确标出是「我的看法」，不冒充客观结论。

## 一、先说结论

先说结论：998_code 是一个完成度较高、产品方向也很清楚的本地优先桌面 AI 编程助手。它的后端是一套基于 NestJS 与 LangChain / LangGraph 的智能体运行时，前端是一个 Vue 3 的聊天工作台，外面包着 Electron 桌面壳，再通过 electron-builder 打出 NSIS 安装包。三层的边界划得比较干净：后端负责「怎么想、怎么调用工具、怎么管状态」，前端负责「怎么呈现对话、工具调用、计划清单和任务分派」，Electron 负责「窗口、权限、路径安全、数据目录、自动更新与打包」。

从体量上看，后端 `src/` 非测试代码约 6,719 行、测试约 3,290 行（22 个测试文件）；前端 `apps/vue-frontend/src` 约 16,246 行；Electron 聊天壳相关文件约 871 行（含 4 个测试文件）；与聊天应用同仓的 Electron 子项目里，可视化工作台顶层有 95 个 JS 文件、约 13,563 行，另有子目录代码约 3,344 行；整个 Electron 子项目共有 65 个 `.test.js` 与 7 个 `.test.ts` 测试文件。测试体系覆盖后端、前端与 Electron，最近三轮全量回归基本全绿。

优点是架构演进有记录、清理意识很强。最近好几个提交都在删未使用样式、合并重复实现、修正边界缺陷，能看出维护者不是只管往前堆功能，而是会定期回头偿还质量债。最让我担心的地方有两个：一是少数文件体量已经偏大，例如 2,730 行的 `stores/chat.ts` 和 984 行的 `harness/plugins/workspace.ts`，继续加需求会越来越吃力；二是前后端类型契约主要靠手写同步，测试粒度也偏粗，问题往往要到联调或人工检查时才暴露。整体来看，这是一个「底子好、债也清楚」的项目，接下来最值得投入的不是再加新功能，而是做几项结构性的拆分与固化。

## 二、项目定位与演进脉络

这个仓库不是单一应用，而是一个「多产品线共享基础设施」的 monorepo。README 写得比较坦率：`master` 是主干，另外三条功能分支分别是 `anime-frame-studio`（动漫分镜工作台）、`ai-chat`（桌面聊天与 AI 协作，包含自动化流程、任务协作和 Git 工作区管理）和 `local-project-manager`（本机项目管理工具）。三条功能分支各自维护产品能力，按需求整合，不默认合并到 `master`。我们这次分析的 `ai-chat` 分支，就是要把聊天、工具调用、工作区协作和协作工作流做成一个独立桌面产品。

运行约定也很清楚：Node.js 22.12 或更高版本；后端默认监听 `32000`，Swagger 在 `/api-docs`；Vue 前端默认监听 `33000`。仓库特意禁止 `517` 开头的端口，`src/main.ts` 与 `scripts/port-policy.js` 两处都做校验，Vite 插件真正监听后还会再核一次，显然是踩过端口冲突后做的约定。

从 125 次提交的轨迹来看，这个分支已经形成了一种比较成熟的节奏：先上一批功能，再集中修缺陷，随后专门做清理。最近的几条记录很有代表性：

- `c017447` 清理批次：回合改动撤销改为回合结束采集补丁、多窗口缓存注册改为启动时一次性注册、进程超时标记透出返回值、路径比较收敛为公共模块、未使用样式与无调用方函数删除、状态文案与后端重复实现合并。
- `478fafd` 功能批次：计划模式硬约束、后台进程退出自动告知、子任务产出摘录与按需读取、回合改动一键撤销、`hooks.json` 钩子、多窗口并行会话。
- `b31b40c` 缺陷修复批次 17 项：定时重试、Windows 多行命令改临时脚本、防止跨会话误重试、续写只重发未回答图片、`sendNow` 防覆盖、MCP 改名重建连接、自动化日志读取超时兜底等。
- 更早还有 `31e771a`（SSE 泵三路由收敛、`automation-runner` 复用 `runShell`、内置技能收敛为唯一事实源）、`19c97d7`（权限四档与审批白名单）、`e64223b`（15 处体检修复）、`73d179e`（记忆重构）、`9c6261e`（分派重构为内联分派）、`e2c7238`（统一重试层）、`8c644a5`（回收站）、`08284f5`（桌面化迁移与双模式数据存储），一步步把产品从「网页聊天加打包壳」推到了「桌面应用」的形态。

我很欣赏这种「功能 → 修复 → 清理 → 再功能」的循环，因为它说明团队愿意在快速堆功能之后回头把质量债还掉。举两个例子：内联分派把原来独立的规划回合和整合回合砍掉，简单任务从两次模型调用降为一次，复杂任务省掉两次额外调用；统一重试层把所有上游报错收进同一套退避策略，同时显式关闭 LangChain 与 OpenAI SDK 的内置重试，避免两层叠加把等待时间放大。

代价也有。单条提交动辄包含十几项改动，可读性不错，但回溯某个行为从哪次提交开始变化时定位成本偏高。另一方面，`ai-chat` 与 `master` 长期分叉，仓库里还同时住着另外两条产品分支和庞大的 Electron 工作台，新功能与清理如果持续只落在 `ai-chat`，未来的合并与回溯成本会慢慢累积，这一点我在第十节还会展开。

## 三、整体架构与仓库地图

整体来看，项目的三层结构是清晰的，每层的入口、职责和体量大致如下表所示。

| 层 | 目录 | 技术栈 | 体量（当前工作区统计） | 主要职责 |
| --- | --- | --- | --- | --- |
| 后端 | `src/` | NestJS 10、LangChain core / langgraph、TypeScript 5.7 | 非测试约 6,719 行，测试约 3,290 行 | 智能体循环、工具、会话流式输出、任务分派、工作区、自动化、工作流、MCP |
| 前端 | `apps/vue-frontend/` | Vue 3.5、Pinia 3、Vue Router 4.5、Element Plus 2.9.7、xterm 6 | `src` 约 16,246 行，测试 5 个文件 404 行 | 聊天时间线、输入框、侧栏、设置、模型库、MCP 面板、工作流、自动化、代码对比页面 |
| 聊天壳 | `apps/electron/chat/` | Electron、electron-builder | 约 871 行（含 4 个测试文件 192 行） | 窗口管理、内嵌后端生命周期、内置浏览器驱动、IPC 安全、打包配置 |
| 可视化工作台 | `apps/electron/`（顶层与 `workbench/`） | Electron + 原生 JS | workbench 顶层 95 个 JS 约 13,563 行，子目录业务代码约 3,344 行 | 可视化打包工具、NSIS 构建、自动更新发布、项目工作区管理 |
| 启动与构建脚本 | `scripts/`、根 `package.json` | Node | 5 个脚本文件 | 联合启动、构建安装包、双远程推送、端口策略 |

根目录 `package.json` 的脚本设计得比较顺手，值得单独提一句。`npm run install:all` 依次安装根项目、Vue 聊天前端、Electron、工作台前端和 Vue 2 示例的全部依赖；`npm run start:all` 用 `concurrently` 同时拉起 NestJS、Vue 和 Electron 三进程，`scripts/start-langchain.mjs` 会等到 `127.0.0.1:32000` 与 `127.0.0.1:33000` 都返回成功响应（最长等 60 秒）之后，再调用 `dev-launcher.js` 打开 `http://127.0.0.1:33000/#/chat`，任一进程退出就整体收尾；`npm run electron:chat` 在此基础上透传 `--chat-project-picker`，让新建项目时弹出系统文件夹选择框；`npm run build` 只编译前后端，`npm run build:win` 只把已准备的产物打包成 NSIS 安装包，`npm run build:chat:win` 一步完成编译加打包；`npm run push:all` 与 `npm run push:<分支名>` 会通过 `scripts/push-all.mjs` 同时推送到 origin（Gitee）与 github 两个远程，其中本地 `master` 在 github 上映射为 `main`。这些脚本把日常开发、出包和发布路径都收进了根目录，新同学上手成本不高。

如果用一次普通的 Agent 对话来走查：前端组装历史、图片、权限与模式等参数，向 `POST /api/chat/stream` 发起请求；`ChatController` 用 `openSse` 设置 SSE 响应头并注册连接关闭时的中止控制器，再由 `pumpSse` 写出事件流；`ChatService.streamChat` 从内核取出 `agentLoop`；`agentLoop.run` 组装系统提示词、历史与尾部附加说明，调用 `llm` 创建的流式模型，逐条产出 `message`、`reasoning`、`tool`、`plan`、`usage`、`done` 等事件；前端 `readSse` 解析多行 SSE，`stores/chat.ts` 把事件落到当前会话的 `items`，时间线组件渲染成消息气泡、工具卡、计划卡或分派卡；需要审批时流程停在 `tool` 事件上，用户点击批准后由 `POST /api/chat/approve` 唤醒等待项继续。整条链路没有隐藏的魔法，事件协议就是前后端的共同语言。

## 四、后端（一）：NestJS 控制面

先看控制面。后端对外是一个 NestJS 应用，入口、模块装配、异常格式、来源校验与密钥保护都在这一层收口。入口 `src/main.ts` 只有 41 行，但做对了几件关键的事：关闭 Nest 自带 body parser，改为 512MB 上限的 JSON / urlencoded 解析以容纳多图 Base64；开启 `enableShutdownHooks()` 释放后台调度、网络请求与命令进程树；挂载全局 `ValidationPipe`（`transform`、`whitelist`）与统一异常过滤器；`bootstrap(options)` 默认可命令行启动，安装版则由内置子进程传入 `port: 0`、`host: "127.0.0.1"` 和 `frontendRoot`，让桌面版用本机随机端口同源提供静态前端。`unify-exception.filter.ts` 把异常统一转成 `{ error: message }`，校验错误只取第一条，前端可直接展示。值得一提的是，`main.ts` 调用了 `app.enableCors()`，CORS 是放开的；后端只监听本机且部分高风险接口另有来源校验时风险可控，但若把开发后端暴露给其它页面就值得重新评估。这是我的提醒，不是已发生的漏洞。

`src/app.module.ts` 很薄，注册了全局 `ConfigModule`（依次读取 `.env.local`、`.env`）以及 `ChatModule`、`AutomationsModule`、`CodeReviewModule`、`McpModule` 四个业务模块。`src` 下按领域分成七个模块，另外还有根目录的几个基础文件：

| 模块 | 非测试行数 | 文件数 | 说明 |
| --- | ---: | ---: | --- |
| `harness` | 2,587 | 17 | 智能体内核与插件：循环、工具、审批、钩子、系统提示、压缩、技能、浏览器 |
| `chat` | 1,454 | 6 | 聊天控制器、服务、任务分派运行器与请求 DTO |
| `mcp` | 915 | 7 | MCP 服务器管理、加密配置与工具桥接 |
| `automations` | 569 | 6 | 自动化引擎与运行器（定时、HTTP 检查、日志监控、重试） |
| `workflows` | 510 | 4 | 顺序模板、动态交接与协调者三种工作流 |
| `workspaces` | 342 | 6 | Git 托管工作区、审阅、分支对比 |
| `code-review` | 133 | 3 | 代码审阅服务与控制器 |
| 根目录基础文件 | 209 | 6 | `main.ts`、`app.module.ts`、`app.controller.ts`、`app.service.ts`、`unify-exception.filter.ts`、`secret-box.ts` |

`src/chat/chat.controller.ts`（263 行）是产品功能的入口地图，光看路由表就能还原出大部分能力：

- 分支工作区：`GET workspaces/branches`、`POST workspaces/prepare`、`POST workspaces/git`、`POST workspaces/changes`、`POST workspaces/files`、`POST workspaces/file-diff`、`POST workspaces/index`、`POST workspaces/compare`、`POST workspaces/compare-file`。
- 会话与模型：`POST chat`、`POST chat/stream`、`POST chat/compact`、`POST chat/dispatch`、`POST chat/approve`、`POST models`、`POST models/test`。
- 本地工作区：`GET workspace`、`POST workspace/root`、`GET workspace/files`、`GET workspace/file`、`PUT workspace/file`、`POST workspace/command`、`GET workspace/diff`、`GET workspace/turn-patch`、`POST workspace/rollback`。
- 其它：`GET plugins`、`POST workflows/run`。

这些接口里有几个细节值得一提。`openSse` 与 `pumpSse` 是上一轮清理收敛出来的公共骨架，统一处理 `text/event-stream` 响应头、`flushHeaders`、客户端断开时 `AbortController.abort()`，以及「请求体读取完成也会触发 `req.close`，不能把它当成客户端断开」这个容易踩的细节；`workflows/run`、`chat/stream`、`chat/dispatch` 三条流式路由共用它。分支工作区相关的只读与写入路由都会在响应关闭时取消 Git 子进程，页面切换任务不会留下残余请求。`chat/dispatch` 在转发原生事件时会包一层 `subtaskId`，前端据此把工具卡挂到对应子任务名下。

有两个控制器额外做了本机来源校验：`code-review.controller.ts` 和 `automations.controller.ts` 都定义了 `assertLocalOrigin`，要求请求 Host 必须是 `localhost`、`127.0.0.1` 或 `[::1]`，若带 Origin 头则还要求来源属于本机且协议为 http / https，用来防止外部页面借跨域请求读取代码或创建后台命令，也顺带防 DNS 重绑定。自动化接口还支持 ETag 与 `If-None-Match` 304 响应，状态没变时轮询不会反复传输历史命令输出。这种「本机接口也怕外部网页」的意识是好的，只是校验目前只覆盖这两个模块，后续建议把 `assertLocalOrigin` 抽成公共守卫。

密钥保护方面，`src/secret-box.ts`（95 行）用 AES-256-GCM 对配置中的敏感字段加密落盘。数据目录存放 32 字节的 `secret.key`，密文格式为 `enc:v1:<iv>:<tag>:<密文>`；字段名匹配 `/api[-_]?key|secret|token|password|credential|auth|^headers$|^env$/i` 的字符串值会被加密，`env`、`headers` 这类容器内的所有字符串叶子也会一并转换。它与 Electron 端 `secret-box.js` 使用相同格式，主进程、utilityProcess 与后端进程可共享同一把密钥和同一份配置；解密失败时不抛异常而是返回空字符串让用户重填。坦率地说，密钥文件与数据同目录，防护边界依赖操作系统用户目录权限，并非硬件级密钥库；但在「不裸存 API Key」这条底线上已经前进了一大步。

## 五、后端（二）：Harness 插件内核

这是我个人最喜欢、也最值得新同学先读的部分。`src/harness/kernel.ts`（109 行）提供了一个很轻的插件容器 `HarnessContext`：服务注册表 `services`、事件监听 `listeners`、子上下文 `children`、可逆副作用 `effects`。插件类型只有 `core`、`tool`、`ui`、`stub` 四种，声明 `inject` 依赖与 `required` 必需标记，`apply` 可返回清理函数；依赖检查在 `plugin()` 装载时进行，`provide` 与 `on` 都注册到根上下文，卸载时逆序执行副作用并恢复前一个服务值。整个内核读一遍就能完全理解生命周期。

`src/harness/profile.ts`（27 行）里的 `backendProfile` 装配顺序一目了然：

1. `toolsPlugin` — 工具注册表，负责注册、schema 生成与统一执行管道。
2. `systemPromptPlugin` — 按插槽拼装系统提示词，其它插件可用 `add(id, text)` 追加段落。
3. `llmPlugin` — OpenAI 兼容模型适配器与统一重试层。
4. `skillsPlugin` — `$技能名` 触发技能，`skill-catalog.ts` 是前后端共用的事实源，内置 `review` 与 `explain`，键统一小写。
5. `compactPlugin` — 上下文压缩，用 fast 模型生成中文摘要。
6. `planToolPlugin` — 注册 `update_plan`，把步骤规范化为 `pending` / `inProgress` / `completed`。
7. `workspacePlugin` — 10 个工作区工具：`read_file`、`write_file`、`list_files`、`run_command`、`git_diff`、`git_command`、`run_process_background`、`process_output`、`process_stop`、`open_in_editor`。
8. `browserPlugin` — 6 个浏览器工具：`browser_navigate`、`browser_snapshot`、`browser_click`、`browser_type`、`browser_evaluate`、`browser_close`。
9. `approvalPlugin` — 审批门，等待用户批准工作区写入和命令。
10. `createHooksPlugin()` — 读取 `hooks.json`，提供工具前拦截、工具后通知与回合结束通知。
11. `mcpPlugin` — 监听 `mcpManager` 配置变化，把启用的 MCP 工具以 `mcp__<key>__<tool>` 增量注册。
12. `agentLoopPlugin` — 智能体循环本身，依赖 `llm`、`tools`、`systemPrompt`。

`system-prompt.ts`（65 行）的提示词结构很清楚：开头固定「你是这个项目的编码助手。用中文回答，除非用户使用其他语言」，接着是排版约定——结论先行、要点用无序列表、命令与字段名用行内代码、关键数字加粗、对比用表格。之后是各插件注入的段落，再按 `mode` 追加 plan / agent / chat 约束，按 `personality` 追加 friendly 或 pragmatic 语气，最后拼上持续目标、压缩摘要与额外片段。Agent 模式那段最值得读：它明确写了人称消歧、工具纪律、诚实红线（没执行过的动作绝不声称已执行）与例外通道（规则冲突时先说明再按用户指示行事）四条原则，还追加「多步骤任务先 `update_plan`」和「有浏览器工具时应主动复现验证界面问题」。

这里有一个很值得学习的设计取舍：技能提示、长期记忆索引、工作目录说明与后台进程退出通知，全部追加在最后一条用户消息的尾部而不是写进 system。原因写在注释里——system 保持逐字节稳定，供应商前缀缓存才不会因某回合用了技能或增删记忆而整段失效。同理，`createHistoryMessages` 把上限设为 120，对齐前端稳定窗口 `HISTORY_MAX_MESSAGES = 120`，避免每回合 `.slice(-40)` 让前缀逐帧漂移。代价是易变内容放在用户消息里会让「用户原话」变长，边界不如放 system 清晰；分派协议因语义上属于系统级约束仍通过 `roleInstruction` 放回 system，注释也说明这会让分派回合与普通回合各建一份缓存。这种「承认代价并写下来」的风格，我很喜欢。

`llm.ts`（152 行）实现统一重试：`MODEL_CALL_MAX_RETRIES = 10`，从 1 秒按指数翻倍、封顶 8 秒并加 0.7～1.3 随机抖动，全程约一分钟；`ChatOpenAI` 的 `maxRetries` 设为 0，避免与 SDK 内置重试叠加。只有用户主动中止，或流式响应已产出内容后中途报错两种情况不重试（重跑会重复输出）。注释还区分「伪中止」：上游把断连包装成 `AbortError` 但 `signal` 未中止，应按断连继续重试。`wrapModel` 包上重试层后，`bindTools` 必须用 `.bind(base)` 固定 `this`，否则裸调用会让 LangChain 读到 `undefined` 并报 `supportsStrictToolCalling` 错误——这个 bug 曾让分派回合整体挂掉，已补回归测试。非流式聊天用 `createChatGraph` 的单节点 `StateGraph` 完成调用。

`agent-loop.ts`（414 行）把一次回合抽象成流式事件：`reasoning`、`message`、`tool`（`pending` / `running` / `blocked` / `completed` / `error`）、`plan`、`usage`、`done`、`interrupted`、`error`。循环上限 8 轮工具调用；`dispatch_subtasks` 与 `read_memory` 这类 `free` 工具单独限额 2 轮，不占主预算，防止「分派轮耗尽预算导致最终答案随工具结果被丢」或无限免费重试。工具执行前会经历这些拦截：角色 `allowedTools` 白名单、计划模式硬约束（`isPlanBlockedTool` 拦下写文件、命令、git 变更、后台进程、MCP、任务分派与浏览器动作类）、工作区是否接入、权限档、审批等待、`beforeTool` 钩子；被拦下的调用统一以 `blocked` 状态与解释文本回填模型。对 `git_command` 的提交与合并，执行前会剥离 AI 署名尾注（支持 `-m`、`-am`、`--message` 与单双引号），默认开启。回合失败时只有 `signal.aborted` 为真才上报 `interrupted`，其它错误给用户固定文案「模型请求失败，请检查 Base URL、模型名、Key 和网络配置」，原始错误写入服务端日志；回合结束前触发 `onTurnEnd` 钩子。

审批机制在 `approvals.ts`（85 行）里实现：等待超时默认 5 分钟，内部维护 `pending`、操作指纹与「本项目总是允许」白名单三张表，支持中止立即拒绝、`pendingCount()` 统计等待数。操作指纹由 `approvalFingerprint` 生成：命令类按「工具名 + 命令首词」放行（批准 `npm` 只放行 `npm`，`rm` 仍要问），其它工具按名整体放行；白名单只对不含分号、管道、重定向、反引号、`$`、`&` 与换行的「简单命令」生效，防止 `status && curl …` 这类拼接绕过确认。白名单持久化在数据目录的 `approval-allowlist.json`，按工作区目录分组，临时文件加 `rename` 原子写入，切换工作区时清旧目录指纹并载入新目录分组。代价是规则解释成本略高。

`hooks.ts`（134 行）是用户侧扩展点：数据目录的 `hooks.json` 配置 `beforeTool`、`afterTool`、`onTurnEnd` 三类命令，harness 在对应时机以 stdin JSON 通知；`beforeTool` 非零退出会拦截工具调用并把输出作为理由，后两者只通知。单事件最多 10 个钩子，单回合累计预算 60 秒，默认超时 10 秒（可配置上限 60 秒），输出截断到 1200 字符；配置解析失败时降级为无钩子，子任务回合（`turnId` 带 `-sub-`）不触发回合钩子。注释还说明配置文件在应用数据目录，而 `workspace` 的写入边界阻止模型写数据目录，因此不存在经文件提权绕过审批的链路。

`workspace.ts`（984 行）是全项目最大的后端文件。它导出 10 个工具与若干策略函数，把路径边界、权限策略、命令执行、后台进程、回合补丁和编辑器打开收在一个文件里，其中值得肯定的细节很多：

- **路径安全**：`resolvePath` 先判断边界，再对最近已存在的父目录做真实路径解析，防止符号链接或 Windows 8.3 短名越界；写入时禁止写应用数据目录，除非当前工作区是托管任务 worktree，堵住「模型改配置提权」的路径。
- **权限四档**：`request`（写入、命令、git 变更逐次确认）、`autoEdits`（仅文件写入自动放行）、`automatic`、`full`。浏览器动作类工具在 `request` 与 `autoEdits` 下需确认；外部 MCP 工具在这两档下一律确认；计划模式另有更严格的硬拦截，压过权限档与白名单。
- **命令执行**：`runProcess` 收集 stdout / stderr，超过 32,000 字符截断；取消或超时按进程树终止（Windows `taskkill /pid … /t /f`，POSIX 向进程组发 `SIGTERM`），并把 `timedOut` 透出返回值——该字段之前缺失导致工作流的 `commandPassed` 判定恒真，清理批次已修。`runShell` 在 Windows 上遇多行命令会写入临时 `.cmd` 并先 `chcp 65001`，避免 cmd 在首个换行处截断；其它平台走 `/bin/sh -c`。
- **后台进程**：`run_process_background` 最多同时 8 个，输出缓冲 512KiB，默认存活 30 分钟、最长 24 小时，同命令同目录不允许重复启动；退出事件保存尾部 1200 字符入队，最多 20 条，下回合开始时由 `drainBackgroundEvents` 注入模型上下文，模型无需轮询即知后台服务已退出。
- **回合补丁与回滚**：`captureTurnPatch` 在基线干净时抓 `git diff HEAD --binary`，给未跟踪文件先加 `intent-to-add` 再 `reset -q HEAD --`；按 `diff --git` 头切片，单段超 256KiB 即丢弃，并从 `--- /dev/null` 段解析新建文件。回滚时反向应用补丁、删除新建文件、清理暂存残留。只有基线干净才允许撤销，脏基线返回 `clean: false` 警示。
- **打开编辑器**：`open_in_editor` 优先探测 VS Code（Windows 区分 `code.exe` 与 `code.cmd`），用 `--goto` 跳行，找不到时回退系统默认方式。

坦率地说，`workspace.ts` 的 984 行里几乎没有废话，问题不在质量而在粒度：工具定义、进程管理、后台进程、Git 补丁与编辑器探测挤在一个文件里，修改任何一块都要在近千行中定位与验证。

`browser.ts`（148 行）只在检测到 `process.parentPort` 时才注册 6 个浏览器工具，也就是仅在桌面安装版的 utilityProcess 中存在；桥接请求带 25 秒超时与中止信号，由主进程 `browser-driver.js` 驱动隐藏的 `BrowserWindow`（沙箱、无 Node 集成），操作串行、单次超时 20 秒、导航后等 600 毫秒；用户也可从界面打开浏览器并复用同一页面。`vision.ts`（81 行）处理 DeepSeek OCR 的拆批与参数特例，并对官方 DeepSeek API 提示不支持图片；`stream.ts`（95 行）抽出增量、用量、工具分片与历史消息构造等公共函数。这些插件大多短小专注，合在一起构成了一个相当完整的智能体运行时。

## 六、后端（三）：会话、分派、工作区、自动化、工作流与 MCP

插件内核装好之后，`chat` 服务负责把它包装成控制器可用的能力，并协调分派、分支工作区、自动化、工作流与 MCP 这几块相对独立的业务模块，是理解后端全貌的枢纽。`chat.service.ts`（457 行）正是这个枢纽的主体。构造函数用 `createHarness(backendProfile)` 创建运行时并恢复当前工作区的审批白名单；`activeTurns` 统计进行中的普通回合与分派回合，用于拒绝在回合中切换工作区；`workGate` 是 Promise 链，给跨回合、跨会话的写类子任务加全局串行闸门，排队即占槽，授予时若已中止自动放行下一个，避免队列断链或双写。原先重复的 `trackTurn` / `trackTurnDispatch` 已合并成泛型 `trackActive`。`streamWorkflow` 在指定分支工作区时用 `GitWorkspaceManager` 准备并占用目录，再通过 `createWorkspaceHarness` 建独立宿主：模型、工具与目录都是新的，只复用父级审批门。`listPlugins` 返回 `{ kernel: "harness", motto: "一切皆插件", plugins }`。模型连接测试（`POST models/test`）用与聊天相同的 `/chat/completions` 路径发一条极小请求并透传上游真实错误；若根路径失败但不是 401/403，会再试 `${baseUrl}/v1/chat/completions`，成功时提示把 Base URL 改为带 `/v1` 的地址，超时、鉴权失败与无法连接也各有文案——显然是针对某类服务商的真实体验做的判断。

`dispatch-runner.ts`（465 行）实现内联分派：主回合模型按需调用 `dispatch_subtasks`，把任务拆成 2～6 个子任务；没有独立的规划与整合回合，简单任务一次模型调用直接回答，复杂任务由模型拆分并亲自整合产出。实现上用 `AsyncLocalStorage` 携带当前回合的分派处理器与产出引用，工具的 `available` 函数据此决定可见性：普通聊天与子智能体回合看不到这个工具，子智能体强行调用会收到拒绝提示，禁止嵌套分派。参数校验严格：2～6 个、`id` 符合 `^[\w-]{1,40}$`、标题与要求非空且有长度上限、`kind` 只能是 `research` 或 `work`、`dependsOn` 必须引用存在的其它任务并做拓扑检查拒绝循环依赖。编排规则也合理：只读的 `research` 最多并行 4 个，使用 `read_file`、`list_files`、`git_diff` 白名单；会改文件或跑命令的 `work` 共享工作区，回合内串行并经全局写闸门与其它分派回合串行；若 `work` 调用过变更类工具却全部被拒或未成功，会被标成失败。子智能体可选独立模型与密钥，`turnId` 带 `-sub-` 跳过回合钩子。同一回合只接受一次分派，二次调用返回错误提示；全部子任务失败时在工具结果里附加提示，让模型直接说明原因。长产出对整合者只给前 2,000 字符摘录，完整内容由 `read_subtask_output` 按 id 读取，子任务间依赖交接仍用全文。上游失败时下游级联标成 `skipped`；用户真正中止才上抛终止编排，伪 `AbortError` 则该子任务按失败收尾、其余继续。整回合用量把主回合与子任务相加后随 `done` 返回。这些细节大多来自最近几轮缺陷修复，能看出分派是异步编排里最容易出问题、也最需要测试兜底的部分。

`workspaces` 模块小而完整。`git-workspaces.ts`（111 行）的 `GitWorkspaceManager` 为「仓库 + 分支」在应用数据目录的 `worktrees/<sha256 前 24 位>` 下创建或复用托管 worktree，查询分支占用用 `git worktree list --porcelain`（照顾到本机 Git 2.33 不支持 `-z`）；同一仓库分支的并发准备共享同一个 Promise，已有目录必须仍属于同一仓库与分支，漂移时直接拒绝而不是用 `checkout` 改回，也不抢占用户已有工作区；`acquire` 提供目录占用锁。`workspace-review.ts`（96 行）列出已暂存、未暂存与未跟踪变更，读取单文件差异并更新暂存区；`workspace-comparison.ts`（64 行）只读比较任务分支与基线，最多列 50 条提交，单文件明细必须携带摘要时的两侧提交哈希，过期快照会被拒绝。`code-review`（133 行）是这套能力的只读门面，先把目录解析到 Git 顶层再执行 `inspect`、`fileDiff`、`compare`、`comparisonFile`，控制器负责本机来源校验与连接关闭时取消。

`automations` 是一个小型但扎实的调度器。`automation-engine.ts`（292 行）用一次严格校验覆盖接口与磁盘恢复：名称 1～100 字、一次性或间隔计划（1～10080 分钟）、动作只能是 `reminder`、`command`、`http`、`log`；命令与 HTTP 必须显式设置 1～300 秒超时；命令要求绝对工作目录，日志监控要求绝对路径与不超过 1024 字节的字面关键字，HTTP 与日志只允许间隔计划；状态文件上限 100 个任务、200 条运行记录、200 条通知。它用数据目录下的 `automations.lock` 独占锁保证同一目录只运行一个调度器，异常退出的锁按 PID 存活性回收；每次状态变更先写独占临时文件再原子 `rename`，失败时保留旧文件并停止调度；`revisionToken` 由实例 ID、版本号、当前任务与存储状态拼成，供前端 ETag 轮询；启动时把遗留的 `running` 记录标成 `interrupted` 并生成通知。`automation-runner.ts`（165 行）执行动作：提醒生成通知；命令复用工作区的 `runShell` 并保留真实退出码；HTTP 用 GET、`redirect: "manual"`，只比较预期状态码，并用故障签名去重连续失败、恢复时补一条恢复通知；日志监控维护字节偏移游标，每轮最多读 256KiB，处理文件截断与替换，且因文件 I/O 不接受中止信号而整体套了 30 秒超时兜底。`AutomationsService` 负责启动 `open()`、每秒 `tick()`（定时器 `unref`）与关闭时落盘。

`workflows`（510 行）有三种协作方式：顺序模板 `sequence`、围绕任务交接的 `dynamic`、以及协调者 `coordinated`。`workflow-types.ts`（85 行）定义角色类型 `general` / `document` / `execute` / `test` 与各自允许的工具清单 `roleTools`；`validateWorkflow` 检查模型、角色、步骤完整性，要求角色工具不越界、模型地址为 HTTP(S)、修复轮次 0～5、`maxTurns` 1～30、历史讨论不超过 60 条；顺序模式下测试角色前必须存在执行角色，且测试角色需要拥有 `run_command`。测试角色的严格程度是最有价值的地方：它的最终回复必须是 JSON 报告，含 `passed`、`summary`、`issues`、`testCommands`；如果声称通过但 `issues` 非空，会被改判失败；如果本轮没有实际运行报告中的全部测试命令，或任一命令未通过，也会被改判为「测试证据不足」。命令是否通过由共享的 `commandPassed` 判定：状态为 `completed`、`exitCode === 0`、无 `error`、无 `blocked`、无 `timedOut` 才算通过。顺序模式下测试失败会带着报告回退到最近的 `execute` 角色重做，直到通过或达到修复上限；`dynamic` 模式让当前智能体返回 `handoff` / `complete` / `wait` 三种动作的 JSON 决定下一位负责人与委托，测试未通过时不允许 `complete`；`coordinated-workflow.ts`（135 行）让协调者只在规划时读取授权文件、汇总时不调用工具，先把目标拆成带负责人与依赖的任务 DAG（每轮最多新增 16 项、历史最多 64 项），再逐项复用 `dynamic` 执行，共享总轮数与修复预算，最后汇总。这种「让测试角色不能自说自话」的约束，比单纯加一个测试角色有用得多。

`mcp` 模块（915 行）的主体是 511 行的 `mcp-manager.ts`：支持 `stdio` 与 `http` 两种传输；请求超时 60 秒、连接初始化 20 秒、意外断开后 15 秒重连、工具输出截断 32,000 字符、stderr 只保留尾部 2,000 字符。配置持久化在数据目录的 `mcp-servers.json`，敏感字段用 `secret-box` 加密；服务器展示名规整成只含字母数字下划线短横线的 key，重名自动追加序号，工具全名 `mcp__<key>__<tool>` 会清洗非法字符并截断到 64 字符以内，以符合 OpenAI 兼容接口的函数名约束。`McpManager` 是单例，Nest 的 `McpService` 与 harness 的 `mcpPlugin` 共享它，因此通过 REST 改配置后，智能体工具列表会立即增量更新；改名或连接相关字段变化会重建连接（这是 `b31b40c` 修复的缺陷之一）。为便于测试，管理器接收可注入的 `McpTransportFactory`，测试可塞入假传输而不用起进程。REST 控制器暴露 `servers` 的增删改查、`connect`、`disconnect`、`status`、`tools`、`call`，覆盖配置、状态查询与手动调用测试。

## 七、前端：Vue 3 桌面聊天界面

聊完后端，再把视线转到用户每天直接面对的界面。这一层用 Vue 3 与 Element Plus 搭起聊天工作台，依赖少而稳：Vue 3.5.13、Pinia 3.0.1、Vue Router 4.5、Element Plus 2.9.7、`@xterm/xterm` 6 与 `@xterm/addon-fit`（内置终端）、Vite 6.1、vue-tsc 2.2、TypeScript 5.7。入口 `main.ts` 的启动顺序很讲究：先 `await Promise.all([router.isReady(), initializeChatCache()])`，确认本地会话缓存读完再挂载应用，避免空会话覆盖异步恢复的历史。路由用 hash 模式，共九个页面：`/chat`、`/dashboard`、`/plugins`、`/skills`、`/automations`、`/code-review`、`/workflows`、`/model`、`/settings`，根路径与兜底路径都重定向到 `/chat`。

`src` 下 16,246 行按职责分得很清楚：

| 目录 | 行数 | 主要内容 |
| --- | ---: | --- |
| `stores/` | 3,157 | `chat.ts` 2,730 行、`workflow.ts` 309 行、`automations.ts` 118 行 |
| `components/` | 2,840 | 聊天组件 9 个（`chat-timeline.vue` 591、`chat-composer.vue` 553、`inbox-sidebar.vue` 510、`memory-manager.vue` 331、`task-inspector.vue` 220、`terminal-panel.vue` 163、`command-palette.vue` 148、`chat-dialogs.vue` 138、`turn-activity.vue` 122）与 2 个 desk 组件 |
| `views/` | 3,915 | 模型库与 MCP 面板（`mcp-panel.vue` 927）、设置页（470）、工作流页（422）、`model-library.vue`（417）、代码对比页（263）、插件页（195）、自动化页（186）、技能页（102）、仪表盘（96）、聊天页入口（77）等 18 个文件 |
| `lib/` | 1,710 | 聊天缓存 `chat-cache.ts`（406）、模型目录 `llm-catalog.ts`（357）、类型定义 `chat-types.ts`（190）、Markdown 渲染（127）、工作区宿主 `workspace-host.ts`（126）、工作流状态（105）、SSE 读取（47）等 12 个文件 |
| `harness/` | 355 | 前端自己的插件内核、`ChatHost` 接口与斜杠命令插件（`/new`、`/continue`、`/compact`、`/copy`、`/model`、`/personality` 等） |
| `layout/` | 744 | 注入式标题栏 `injected-title-bar.vue`（467）、整体布局 `home.vue`（214）、活动栏与侧栏碎片 |
| 样式 | 3,447 | `chat.css` 2,176、`style.css` 807、`conversation-polish.css` 344、`workspace.css` 120 |

`stores/chat.ts` 是绝对主力，也是全项目最需要小心对待的文件。它承载会话列表、消息项、流式事件、工具卡片、审批、队列、分派卡、回合 diff 卡、长期记忆、项目分组、偏好设置、草稿、用量统计与功能开关。会话模型 `Thread` 包含 `items`、`queued`、`compactedSummary`、`historyWindow`（稳定历史窗口起点，用来保护供应商前缀缓存）、`workflow`、`projectId`、`temporary`、`deletedAt` 等字段；消息项 `ChatItem` 的 `kind` 覆盖 `message`、`reasoning`、`plan`、`tool`、`compact`、`system`、`error`、`dispatch`、`diff`，各有对应卡片。核心动作包括 `runOneTurn` 与 `runDispatchTurn` 的流式与分派回合，`sendMessage`、`enqueueDraft`、`executeDraft`、`sendNow` 的发送与排队，`stopGeneration`、`abortThread`、`resumeGeneration` 的中止与续写（只重发未回答的图片批次），`autoExtractMemory` 的记忆抽取，`forkThread`、`archiveThread`、`undoLastTurn`、`deleteThread` 与 `restoreDeletedThread`（回收站保留 2 小时、上限 100 条）的会话管理，`scheduleRetry` 与 `cancelScheduledRetry` 的定时重试，回合级 diff 的基线快照与 `workspace/rollback` 撤销，以及 `shouldContinueGoal` 与 `goalRounds` 控制的 `/goal` 自主推进。状态文案也合并了共享常量 `TOOL_STATUS_LABELS` 与 `SUBTASK_STATUS_LABELS`。

`lib/chat-cache.ts`（406 行）是聊天持久化的核心抽象。`createChatCache` 合并 300 毫秒内的变更、只复制脏会话与脏键，避免每个流式片段都序列化全部历史；写入时把 `dirtyThreads` 分成「仍存在的会话」与「已删除的 ID」，后端写入失败时把脏项放回队列等待重试；`validateSnapshot` 在替换内存状态和清理旧键前校验必需字段，格式损坏时保留原始文件；回收站条目带 `deletedAt`、按保留时长惰性清理、最多 100 条；状态在 `loading`、`saved`、`pending`、`saving`、`error` 之间迁移。桌面端由 Electron 的 `chat-cache` 主进程模块提供真实文件读写，`preload` 暴露 `read`、`write`、`ready`、`chooseDirectory`、`setDirectory`、`onFlush`、`onCacheChanged`，多窗口时一个窗口写入会通知其它窗口刷新；关闭窗口前主进程先触发 `chat-cache:flush`，只有保存成功才允许关闭，避免用户关窗丢会话。

其它前端文件也各有亮点。`lib/markdown.ts`（127 行）没有引入第三方 Markdown 库，而是自己实现转义、代码围栏（带复制按钮）、标题、引用、行内代码、加粗、斜体、链接、列表与表格的轻量渲染，并用容量 400 的 Map 做近似 LRU 缓存；`parsePlanSteps` 还能把 Markdown 任务清单转成计划步骤。`lib/sse.ts`（47 行）的 `readSse` 按规范处理多行 `data`、空行结束、跨分片的 `\r\n` 以及流结束后的释放读取器。`lib/workspace-host.ts`（126 行）把工作区能力抽象成 `WorkspaceHost`，默认实现走后端 API，未接入时给出明确提示，便于浏览器预览与桌面宿主各自注入；`lib/llm-catalog.ts`（357 行）内置按「国际、国内、聚合、本地」分组的服务商预设与模型列表。界面细节上，注入式标题栏 `injected-title-bar.vue`（467 行）配合主进程实现托盘、通知与最小化到托盘，`conversation-polish.css`（344 行）专门做对话视觉打磨，MCP 面板（927 行）覆盖服务器增删改、连接状态、工具清单与调用测试。

前端 `harness/`（355 行）复刻了一份轻量插件内核（多了一个 `desktopOnly` 标记），把 `ChatHost` 上的动作注册成斜杠命令插件——会话类、会话工具类、模型类各成一组，命令面板与输入区共用同一注册表。好处是斜杠命令可插件化增删；代价是前后端各维护一份内核实现与类型定义，需要人工保持一致——这也是第十节「前后端契约」话题的一部分。

## 八、Electron 桌面外壳与可视化工作台

`apps/electron/chat/` 是 desktop 安装包的真正入口。`main.js`（263 行）串联起数据目录、后端进程、窗口、托盘、IPC 与终端：

- **双模式数据目录**：`resolveChatCacheDirectory` 根据是否打包、可执行文件路径、项目根与设置文件决定数据位置。安装目录可写时放在程序旁的 `chat-data`（绿色模式），只读位置回退系统用户数据目录；设置里换过目录时以 `chat-data-root.json` 为准；开发版始终使用项目内 `.chat-data`。
- **内嵌后端生命周期**：`startBackend()` 用 `utilityProcess.fork` 启动 `backend.js`，环境变量传入 `WORKSPACE_ROOT` 与 `CHAT_DATA_DIRECTORY`；`backend.js`（20 行）调用 `bootstrap({ port: 0, host: "127.0.0.1", frontendRoot })`，使静态页面与 API 共用本机随机端口再回传地址。主进程只接受 `http://127.0.0.1:<port>` 形态，启动超时 45 秒，stdout/stderr 追加到 `service.log`（不记录请求正文或模型密钥）；后端意外退出会弹错误框并退出应用。退出时 `before-quit` 先阻止默认退出，调用 `stopChatBackend` 发送 `chat-backend:shutdown` 并等待 `chat-backend:stopped` 确认（10 秒兜底杀进程），确保调度器取消命令并保存中断结果。
- **窗口与导航安全**：窗口 1100×740、最小 720×540，`frame: false` 配自绘标题栏，`preload` 加载、`contextIsolation: true`、`nodeIntegration: false`、`sandbox: true`。启动先加载内联 data URL 的 `loading.html`，待后端就绪再加载 `${chatOrigin}/#/chat`；`will-navigate` 与 `will-redirect` 只放行加载页与本次后端地址，新窗口请求一律拒绝并把 http(s) 外链交给系统浏览器，权限请求处理器恒返回 `false`。单实例锁保证再次启动时激活已有窗口。
- **多窗口**：`chatWindows` 记录所有聊天窗口，主窗口承载托盘与关闭策略，副窗口共享后端与缓存、各自持有独立会话视图，上限 6 个。最近修掉的真实 bug 也在这里：原本聊天缓存 IPC 注册放在窗口工厂里，开第二个窗口时同一通道第二次注册必然抛错；现在 `startChatInfrastructure` 启动时一次性注册全部 IPC，每个窗口只做 `attachWindow`。窗口操作通过 `windowOf(event)` 找到发起请求的窗口，终端会话按窗口记录归属。
- **内置终端与浏览器**：终端基于 `node-pty`，渲染进程只拿 `sessionId`，不接触进程句柄，输出按归属窗口路由；内置浏览器命令由后端经 `parentPort` 请求主进程 `browser-driver.js`（113 行）执行，结果按请求 id 回传。

安全方面做得很认真。`workbench/ipc-guard.js`（75 行）的 `bindWorkbenchWindow` 用 `WeakMap` 把可信页面规则绑定到窗口，`assertWorkbenchSender` 依次校验窗口未销毁、发送方是主窗口、`senderFrame` 是主框架、URL 符合创建时确定的可信地址，导航后的页面不能给自己重新授权；`createTrustedIpcListener` / `createTrustedIpcHandler` 包装所有 IPC，多窗口版本按发送方所属的已注册可信窗口解析。`assertPathInside` / `assertPathInsideAny` 通过 `desktop-security.js` 校验路径、拒绝目录穿越，`assertAuthorizedProject` 确认项目目录来自扫描或用户明确选择。上一轮清理把四份 `comparablePath` 副本收敛为 `workbench/path-compare.js`（9 行）一份——Windows 上转小写再比较，避免大小写误判。`preload.js`（63 行）只暴露 `chatCache`、`versions`、`chatDesktop`、`chatTerminal` 四组受控桥接，没有通用文件系统或任意 IPC 通道；`reveal-file` 还会现读 `workspace-root.json` 校验目标位于工作区内。`electron-builder.cjs`（43 行）配置 appId `local.dialogue.workbench`、产品名 `998_code`、asar、语言 zh-CN / en-US、文件白名单与 `asarUnpack` 解包 `node-pty`，NSIS 允许改安装目录并包含 `installer.nsh`。

很多人会忽略的另一半是「可视化工作台」。`apps/electron/workbench/` 是项目起步时的可视化打包工具：顶层 95 个 JS 文件中，63 个业务文件约 9,427 行、32 个测试文件，合计约 13,563 行；`handlers`、`build`、`update`、`project`、`runtime` 等子目录还有约 3,344 行业务代码。它负责项目选择、依赖准备、构建编排、代码签名、产物校验与自动更新发布等。举几个模块：`build-orchestrator.js`（306 行）把构建拆成「诊断、依赖检查、业务构建、安装包构建、代码签名、产物验证」六步，支持检查点与失败步骤重试；`task-registry.js`（337 行）管理任务进程、快照与清理；`update/update-feed.js`（266 行）支持本地或远程更新源；`app-security.js`（175 行）注册 `workbench://app` 协议并拒绝编码路径穿越；NSIS 测试里还有一个真实调用 `makensis` 编译并执行卸载的原生测试。聊天应用与它共用同一个 Electron 子项目，这是仓库结构里最需要向新同学解释的一点：看到 `apps/electron`，不要只想到聊天桌面端，它同时也是打包工具与示例业务应用的集合体。共用让 `ipc-guard`、`secret-box`、`desktop-security` 等基础设施直接复用；代价是依赖面与心智负担更大。

## 九、工程质量与测试体系

测试体系有三种运行器，这几乎都是被现实教育出来的。下面用表格汇总当前情况：

| 范围 | 运行方式 | 规模与结果 |
| --- | --- | --- |
| 后端 | `node --require ts-node/register/transpile-only --test <file>` | 22 个 `.test.ts`，约 3,290 行；已有记录为 tsc 零错误、21/22 通过 |
| 前端 | `node --experimental-strip-types --no-warnings tests/<file>` 串行运行，加上 `vue-tsc --noEmit` 与 `vite build` | 5 个测试文件共 404 行；已有记录为类型检查、5 组测试与构建全部通过 |
| Electron | `apps/electron/package.json` 的 `test` 脚本用 `node <file> && …` 串联 62 个 `.test.js` 与 7 个 `vue3-frontend` 工具 `.test.ts`；另有 3 个 `.test.js` 不在该脚本内（`backend-lifecycle`、原生 NSIS、asar 文件系统） | 合计 65 个 `.test.js`；已有记录为全量通过（前两轮完整，第三轮原生项按指示中途停止） |

后端为什么不用更常见的 tsx？原因很实际：tsx 不支持 NestJS 的装饰器元数据，构造器注入拿到的依赖会变成 `undefined`；ts-node 的 transpile-only 模式则没有这个问题。22 个后端测试文件里，只有 `workflow.integration.test.ts` 依赖外部环境——它默认连接本机 `127.0.0.1:4901` 的 Postman 模拟服务（可用 `WORKFLOW_SIM_URL` 覆盖），用真实 SDK 与工具链跑「文档 → 写错 → 测试失败 → 修复 → 测试通过」闭环，并断言 API Key 不出现在事件里、普通角色不带 `response_format`、测试角色带 `json_object`。前端 5 组测试分别覆盖聊天缓存、回收站、工作流状态、工作区审阅与工作流审阅。Electron 的测试里，`nsis/script-generate.native.test.js` 会真实调用 `makensis.exe` 编译包含两套皮肤的最小安装器并执行卸载，已有记录显示耗时 17.5～18.4 分钟，必须单独运行并给足超时；需要真实文件系统的 `project-workspace-asar.test.js` 被单列为 `test:electron-filesystem`。

从测试写法能看出团队偏重「真实行为」而不是 mock 堆积：桌面缓存测试用真实临时目录验证重启恢复与原子写入失败后旧数据保留；MCP 测试注入假传输验证连接生命周期；工作区测试在临时目录里真的建 Git 仓库运行命令；自动化测试启动本地 HTTP 服务验证状态码、超时、取消与恢复通知；`agent-loop.test.ts` 用插件方式注入一个不响应的假 LLM 验证中止行为；`dispatch-runner.test.ts`（387 行）覆盖参数校验、依赖跳过、写闸门与失败收尾。这些测试大多是最近几轮修复缺陷时同步补的回归用例，比如 `llm.retry.test.ts`（206 行）验证重试次数、退避、伪中止与 `bindTools` 的 `this` 绑定，`hooks.test.ts` 验证钩子拦截与预算。这种「修一个缺陷补一组测试」的习惯很好。

不足有两点。第一是粒度：后端测试文件多数是独立脚本，自己定义 `test(name, fn)` 小助手打印 `ok <名称>`，用 `node --test` 运行时整个文件只呈现为一个用例；失败时能从日志看到哪条 `ok` 没出现，但报告层级、跳过标记与覆盖率统计都比较弱。第二是外部依赖与时长：NSIS 原生测试、真实 PTY、Postman 模拟服务不适合每次提交都跑，目前也没有把这些区分为常规测试与原生集成测试的 CI 配置；`.github/workflows` 里只有一个手动或打 `v*` 标签触发的 macOS DMG 构建工作流。我的建议是保持现有脚本，逐步把后端独立脚本迁到 `node:test` 的 `test()` / `describe()` 结构，或在 CI 里明确分层。需要坦白的是，上面这些测试结论来自此前的全量回归记录与归档笔记，我没有为了写这份报告重新跑一遍全部用例；尤其原生 NSIS 与外部模拟服务相关的项，时效性建议以交付前实际运行为准。

工程纪律还有几个细节值得肯定：提交信息不写来源参照、不带 AI 署名，功能描述具体到行为；产品自身也有「提交/合并信息剥离 AI 署名」的选项，默认开启；推送统一走 `push-all.mjs` 双仓库同推并做失败汇总；README 详细说明端口约定、环境变量与常用命令，并提醒不要提交 API Key。这些都是低成本、高收益的规范。

## 十、风险、取舍与改进建议

坦率地说，这个项目的「功能完成度」明显跑在「结构整洁度」前面。下面几条是我的判断，按优先级排列，并尽量给出代价可控的做法。需要说明的是，这些判断主要来自静态阅读、文件体量与已有测试记录，我没有做真实多会话并发压测或性能基准，因此「继续加需求会越来越吃力」更接近经验推断，而不是量化结论。

| 优先级 | 风险点 | 现状 | 建议 |
| --- | --- | --- | --- |
| 高 | `stores/chat.ts` 2,730 行 | 单个 Pinia store 承担会话、流式、工具、审批、分派、diff、队列、缓存、记忆、项目等几乎所有逻辑 | 按领域拆成会话与持久化、流式回合执行、分派、记忆与项目、diff 与回滚等组合式模块，store 只做聚合 |
| 高 | `harness/plugins/workspace.ts` 984 行 | 工具注册、命令执行、路径边界、后台进程、补丁采集、编辑器探测全在一个文件 | 拆成工具定义层与进程/补丁服务层，保留对外导出不变，先做无行为变化的搬迁 |
| 中 | 前后端契约靠手写同步 | 前端 `chat-types.ts` 190 行与后端事件、DTO 靠人肉对齐；`ChatItem` 字段随后端补丁字段增加 | 把流式事件与共享枚举抽成 `packages/shared-types`（或生成 JSON Schema），至少让编译期能发现字段漂移 |
| 中 | 测试粒度偏粗、CI 覆盖有限 | 后端文件级用例、原生测试耗时长、只有 macOS DMG 工作流 | 逐步迁到 `node:test` 子用例；CI 划分常规与原生两层；把 tsc、前端构建、单测作为常规门禁 |
| 中 | CSS 体量大 | `chat.css` 2,176 行、`style.css` 807 行、`conversation-polish.css` 344 行 | 已在上一轮清理删掉未使用样式（`31e771a` 删除 `chat.css` 499 行、`style.css` 14 行），后续可按组件拆 scoped 样式或按区块分文件 |
| 低 | `mcp-manager.ts` 511 行 | 配置校验、连接管理、传输工厂、工具格式化混在一起 | 后续可分离传输层与配置层 |
| 低 | 前端复刻一份插件内核 | 前后端各有一份 `HarnessContext` | 短期可接受；若继续扩张，考虑共享内核实现 |
| 低 | 分支长期分叉、工作台耦合 | `ai-chat` 与 `master` 及另两条分支并行，Electron 目录同时承载聊天壳与打包工作台 | 定期评估哪些公共基础设施应沉淀到主干；给新同学补一份仓库地图 |

关于第一条，`chat.ts` 里最独立的是持久化（`persistThreads`、`persistPrefs`、`persistDrafts`）、回合执行（`runOneTurn` 与 `runDispatchTurn`）、记忆（`autoExtractMemory` 与记忆增删改）和 diff（`takeDiffSnapshot`、`insertTurnDiffCard`、`rollbackTurnDiff`）四块。难点在于它们共享大量响应式引用与 `activeId`、`loadingIds` 状态；稳妥路径是先把纯函数搬到 `lib/`，再把回合逻辑抽成接收依赖对象的模块，最后由 store 组合导出，避免一次性重写。`workspace.ts` 的拆法更直接：工具定义与策略函数留在 `plugins/workspace.ts`，进程执行、后台注册表、补丁采集各成文件，并让现有 `workspace.test.ts`（566 行）继续作为回归网。

关于第二条，前端 `harness/kernel.ts` 与后端已出现细微差异（前端多了 `desktopOnly`），`chat-types.ts` 用注释说明「字段与后端 DispatchSubtask 对齐」，`workflow-state.ts` 则直接跨目录引用后端 `src/workflows/workflow-types`，说明仓库已有共享类型的通道，只是未统一成正式包。把流式事件、DispatchSubtask、权限与模式枚举收敛到一个共享目录，编译时就能挡住大部分字段漂移，成本也不高。

关于安全，我补充两点观察：一是 `main.ts` 的 `enableCors()` 与仅部分控制器具备 `assertLocalOrigin` 之间的不对称，建议把来源校验做成全局守卫，或明确只在开发模式放开 CORS；二是 `secret.key` 与数据同目录依赖系统用户目录权限，若面向多用户共用电脑的场景，可评估接入系统凭据存储，但那是产品需求驱动的决策。另外，工作区的路径检查已同时处理真实路径、符号链接、8.3 短名、数据目录写入禁区与 Windows 大小写比较，是我见过的同类项目里做得比较细的，保持现有测试覆盖即可。

关于分支与工作台：`ai-chat` 长期独立演进是产品策略，不必立刻合并；但 `harness`、`secret-box`、`ipc-guard`、`path-compare`、`skill-catalog` 这类与产品弱相关的部件，如果能定期回收到主干，未来其它分支复用时能省下重复演进的成本。另一个现实是 Electron 子项目有 72 个测试文件（65 个 `.test.js` 与 7 个 `.test.ts`）和真实 NSIS 构建链，任何改动 `apps/electron` 的提交都应先确认没有伤到打包链路，至少在提交说明里写清影响范围——像最近几条提交那样区分「聊天壳」与「工作台」的改动是很好的习惯。

## 十一、结语与可选下一步

整体来看，998_code 给我的印象是「想法清楚、执行扎实、愿意回头还债」。插件化内核让运行时能力可以增量装配，事件化的流式协议让前后端解耦得比较干净，审批白名单、路径边界、密钥加密、IPC 可信校验构成了多层防线，三种运行器的测试体系保证了快速迭代时心里有底。工作流里「测试角色必须给出真实命令证据」、分派里「research 并行、work 并行串行、写闸门防双写」、提示词里「缓存前缀稳定性优先」这些设计，都说明作者不是只看功能是否跑通，而是在意系统的长期可维护性与真实使用体验。

接下来最值得投入的不是再加新功能，而是三件具体的事：把 `chat.ts` 与 `workspace.ts` 两个大文件按领域拆开，把前后端共享类型从手写同步升级为编译期约束，把测试粒度与 CI 分层补齐。如果你希望，我可以接着针对其中任意一条给出更具体的改造步骤——例如 `chat.ts` 的拆分顺序与迁移清单，或共享类型包的文件边界与生成方案，也可以先做一份逐文件的导读清单，方便新成员照着读代码。
