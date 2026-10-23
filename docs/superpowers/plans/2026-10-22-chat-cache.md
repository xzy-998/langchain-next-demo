# 会话缓存实施计划

> **For agentic workers:** 使用 executing-plans 在当前会话执行；用户已要求直接实施，禁止提交、推送及转交其他聊天。

**Goal:** 使聊天历史、完整附件、草稿和偏好在 Electron 刷新、重启后可靠恢复。

**Architecture:** 桌面端经固定 preload/IPC 读写本地 JSON 文件，每个会话单独存储；网页端使用 IndexedDB。渲染端合并短时间内的修改，只序列化发生变化的会话。旧 localStorage 仅在新缓存不存在时迁移，成功后删除旧键。

**Tech Stack:** 现有 Vue 3、Pinia、Electron、Node fs、浏览器 IndexedDB；不新增依赖。

**Spec:** 本次用户要求及下列全局约束。

## 全局约束

- 安装版数据目录为可执行文件同级 `chat-data/`；开发环境为项目根 `.chat-data/`，加入 Git 忽略。
- 保存会话、附件、草稿、当前会话、偏好、提示词历史和自定义技能；不持久化 API Key。
- 保留既有聊天、模型请求及工作台业务，不扩展其他桌面功能。
- 不切换原工作区分支，不提交、不推送、不打包。
- 新增或修改函数、computed、watch 和生命周期回调添加中文用途注释。

## Review Focus

- 大于 localStorage 配额的历史和图片不能截断或静默丢失。
- 保存期间再次修改或删除会话，应以最后状态为准。
- 写入失败应保留待保存内容并允许重试，读取失败不能覆盖磁盘原始文件。
- 迁移、切换会话、重新启动后，应恢复草稿附件和当前会话。
- 流式回复中关闭或刷新后，部分回复应可恢复，不显示为仍在运行。

### Task 1: 本地缓存存储与固定 IPC

**Files:** `apps/electron/injected-runtime/vue-userList/electron/chat-cache.js`、`chat-cache.test.js`、`main.js`、`preload.js`、`.gitignore`。

**Interfaces:** `read(): Promise<Snapshot|null>`；`write({threads, deletedThreadIds, values}): Promise<void>`；Snapshot 为 `{threads, values}`。

- [x] 先测试安装/开发目录、完整附件、重启恢复、删除、连续写入和非法会话标识。
- [x] 运行测试确认缺少实现导致失败。
- [x] 实现异步读取、逐会话原子替换、串行写入和受来源校验的 IPC。
- [x] 测试通过；正常退出前等待渲染端提交并排空写队列。

### Task 2: 渲染端异步缓存和历史迁移

**Files:** `apps/vue-frontend/src/lib/chat-cache.ts`、`apps/vue-frontend/tests/chat-cache.test.ts`、`stores/chat.ts`、`env.d.ts`、`main.ts`。

**Interfaces:** `createChatCache(backend)` 提供 initialize、readValue、writeValue、readThreads、saveThreads、flush；单例提供加载状态、错误与重试。

- [x] 测试完整附件迁移、合并写入、只写脏会话、写入失败重试、写入期间变更/删除。
- [x] 先运行失败测试，再实现控制器和 IndexedDB 适配器。
- [x] 初始化完成再挂载应用；旧缓存迁移成功后才清除旧键。
- [x] 接入聊天存储，自动保存文字和附件草稿、当前会话、流式进度，恢复时标记中断。

### Task 3: 状态反馈与实机验证

**Files:** `layout/home.vue`、`layout/status-line.vue`、`views/settings/index.vue`、`apps/vue-frontend/README.md`。

- [x] 显示保存中、保存失败及重试入口，读取失败时阻止空状态覆盖原始数据。
- [x] 运行新增测试、Electron 原有测试和前端类型检查，不打包。
- [x] 启动独立验证页面/桌面实例，验证迁移、草稿附件切换、刷新、重启和本地目录。
- [x] 核对差异与主目录分支，仅清理本次临时验证产物。

## 实际验证记录

- Electron 全量 52 个测试入口通过；使用现有 vue3-frontend/node_modules 作为 NODE_PATH 解决原有测试的 vite 定位问题，没有安装依赖。
- 最后对缓存、构建摘要排除、运行时注入、前端缓存控制器及 Vue 类型检查单独回归。
- 实际执行 npm run start:all，验证文件缓存目录、文字和附件草稿切换、页面刷新、原生刷新、进程重启、输入后立即关闭及密钥不落盘。
- gpt-6.1-sol 在模型列表中存在；真实 Chat Completions 和 Responses 探测均返回 502，未声称 AI 回复验证成功。
- 未打包安装程序，安装目录规则通过文件存储测试验证；没有提交或推送。
