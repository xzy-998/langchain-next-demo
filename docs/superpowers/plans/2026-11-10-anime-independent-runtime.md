# 逐帧动漫独立运行时调整计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `anime-frame-studio` 从“AI 会话工作台中的动漫页”调整为独立运行的逐帧动漫应用。

**Architecture:** 复用现有 Vue 3、NestJS 和 Electron 基础设施，不新增依赖或新建前端工程。前端入口直接渲染动漫工坊，后端根模块只注册动漫模块；会话运行时代码和依赖从本分支移除，历史仍由 Git 保留。

**Tech Stack:** Vue 3、Element Plus、AntV X6、NestJS、Electron、npm。

**Spec:** 用户要求“非套壳、功能独立出来，按照原有设计方案调整本分支代码”。

## Global Constraints

- 不新增依赖、不更换包管理器、不重建无关锁文件。
- 不使用 CSS `gap`、`row-gap`、`column-gap`。
- 新增或修改的方法、computed、watch、生命周期回调写中文用途注释。
- API 字段严格沿用现有协议，不猜字段、不串联备用来源。
- 本分支运行时不得注册或加载会话功能。
- 动漫前后端沿用独立端口：后端 32200、前端 33200。

## Review Focus

- 后端删除会话模块后，动漫接口仍可用且 `/api/chat` 返回 404。
- 前端删除路由和 Pinia 后，Electron 与浏览器均可渲染动漫工坊。
- 模型连接不再复用会话配置，敏感 Key 仍只在当前页面内存中使用。
- 退出 Electron 或 Ctrl+C 后不遗留 32200、33200 进程。
- 类型检查、后端测试和构建能证明删除会话代码没有破坏动漫功能。

---

### Task 1: 后端独立边界

**Files:**
- Modify: `src/app.module.ts`
- Modify: `src/main.ts`
- Modify: `src/app.service.ts`
- Delete: `src/chat/`
- Delete: `src/harness/`
- Test: `src/anime/app-independence.test.ts`

**Interfaces:**
- Produces: `AppModule` 仅导入 `ConfigModule` 与 `AnimeModule`。
- Produces: 根服务名称 `Anime Frame Studio API`。

**Steps:**
- [x] 运行现有独立性测试，确认当前 `/api/chat` 不是 404、前端仍是会话外壳。
- [x] 移除 `ChatModule`，删除会话与 agent harness 源码。
- [x] 更新 Swagger 与根服务命名。
- [x] 重新运行独立性测试。

### Task 2: 前端独立入口

**Files:**
- Modify: `apps/vue-frontend/src/main.ts`
- Modify: `apps/vue-frontend/src/App.vue`
- Modify: `apps/vue-frontend/src/views/anime/index.vue`
- Modify: `apps/vue-frontend/vite.config.ts`
- Delete: 会话路由、会话组件、会话 store 和非动漫页面源码
- Test: `src/anime/app-independence.test.ts`

**Interfaces:**
- Produces: Vue 应用直接挂载 `App.vue -> views/anime/index.vue`。
- Produces: 模型连接仅由 `planner` 与 `imageConfig` 内存状态承载。
- Produces: 默认前端地址 `http://127.0.0.1:33200/`。

**Steps:**
- [x] 移除 Pinia、router 和会话样式初始化。
- [x] `App.vue` 直接渲染动漫工坊。
- [x] 动漫页删除 `useChatStore` 和“使用已有配置”入口。
- [x] Vite 默认代理和端口改为动漫专用值。
- [x] 删除不再被入口引用的会话/工作台页面源码。
- [x] 重新运行独立性测试和前端类型检查构建。

### Task 3: 启动命令与依赖瘦身

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `apps/vue-frontend/package.json`
- Modify: `apps/vue-frontend/package-lock.json`
- Modify: `scripts/start-anime.mjs`
- Delete: `scripts/start-langchain.mjs`

**Interfaces:**
- Produces: `npm run anime` 浏览器启动。
- Produces: `npm run electron` Electron 启动。
- Removes: 根目录会话联合启动入口。

**Steps:**
- [x] 根脚本只保留动漫相关产品入口和依赖安装入口。
- [x] Electron 打开根地址而不是 `/#/anime`。
- [x] 删除根会话启动脚本和 LangChain 会话依赖。
- [x] 前端删除 Pinia、vue-router 运行依赖。
- [x] 用 npm 按现有锁文件更新依赖清单。

### Task 4: 端到端验证与提交

**Files:**
- Modify: `README.md`
- Modify: `docs/anime-studio.md`

**Steps:**
- [x] 更新文档，说明本分支是独立动漫应用且无会话入口。
- [x] 运行独立边界测试、动漫后端测试、前端构建。
- [x] 实测 `npm run electron` 和 `npm run anime`。
- [x] 确认退出后端口和进程清理。
- [x] 复核差异后仅提交本任务改动。

## 实际验证记录

- 独立边界测试 2/2 通过；真实 Nest 应用中 `/api/anime/capabilities` 可用，`POST /api/chat` 返回 404。
- 后端 Nest 构建通过；独立动漫前端类型检查与 Vite 构建通过，构建前会清理旧 `dist` 产物。
- `npm run anime` 与 `npm run electron` 均实测启动成功；Electron 窗口标题为“逐帧动漫工坊”，退出后 32200、33200 和验证进程无残留。
- `src/anime/anime.test.ts` 中 6 个不依赖 FFmpeg 的用例通过；5 个媒体/导出用例因当前机器 `ffmpeg` 不在 PATH（`spawn ffmpeg ENOENT`）无法完成，需配置 `ANIME_FFMPEG_PATH` 后复跑。
