# 工作区文件级审阅 Implementation Plan

> 使用 executing-plans 在本会话逐项实施，沿用用户直接执行授权；不提交、不推送。

**Goal:** 在任务详情按文件检查实际变更，并直接暂存或取消暂存。

**Architecture:** 独立 workspace-review 模块负责 Git 文件状态和差异，ChatService 负责目标校验与占用锁，独立 Vue 组件承载审阅交互，父组件继续管理任务 Git 历史。

**Tech Stack:** 现有 NestJS、Vue 3、Node.js、Git，不新增依赖。

## Global Constraints

- 主目录和用户修改不变；只在 codex/chatgpt-electron 独立工作区实施。
- 新方法有中文作用注释，Vue 使用 ref，不使用 CSS gap；不保留临时 rules 文件。
- 所有写入参数使用数组和字面路径，取消暂存只修改索引，复用任务占用锁。

### 1. 后端审阅与索引操作

Files: `src/workspaces/workspace-review.ts`、`workspace-types.ts`、`workspace-request.dto.ts`、`src/chat/chat.service.ts`、`chat.controller.ts`、`src/workspaces/workspace-review.integration.test.ts`。

- [x] 写真实 HTTP 用例，调用 `/api/workspaces/files` 确认缺少接口导致 404。
- [x] 实现文件列表 `WorkspaceFileChange[]`、详情 `WorkspaceFileDiff`、索引 action `stage | unstage`，所有请求按任务目标准备目录。
- [x] files 返回 `{ workspace, files }`，file-diff 返回 `{ path, area, content, binary, truncated }`，index 返回实际 command/output/exitCode 和 workspace。
- [x] 验证部分暂存、字面路径、重命名、二进制与大文件；非法路径、占用锁和取消请求明确拒绝，保留实际退出码。

### 2. 文件列表与差异界面

Files: `apps/vue-frontend/src/views/workflows/components/workspace-changes.vue`、`workspace-tools.vue`。

- [x] 增加文件搜索与状态筛选、计数和选中态，默认选择第一个可见文件。
- [x] 所选文件分区查看差异，逐行着色并保留空白，新文件显示只读文本；二进制和截断有明确提示。
- [x] 索引操作写入现有 WorkflowGitEntry，同一任务取消请求与错误状态保持一致，运行中禁用写入。
- [x] 切换任务/分支取消请求，刷新后只保留仍然存在的选中项；复制失败有反馈。

### 3. 验证与说明

Files: `apps/vue-frontend/README.md`、本计划。

- [x] 运行 `node -r ts-node/register src/workspaces/workspace-review.integration.test.ts`、原工作区与工作流测试。
- [x] 运行 `node node_modules/typescript/bin/tsc --noEmit`、`npm --prefix apps/vue-frontend test`、`npm --prefix apps/vue-frontend run build`。
- [x] 在临时仓库使用实际页面检查筛选、文件选择、差异、暂存和取消暂存；检查窄屏与现有主题。
- [x] 更新操作说明，检查 Git diff 与主目录状态，清理临时验收资源，保留开发分支供用户继续。

## 验收记录

- 新增真实 HTTP 测试先复现接口 404；后续分别复现并修复前导空格文件名被 trim、删除条目递归暂存同名目录、取消重命名暂存影响后代文件、重命名预览混入其他差异和中文内容超过字节上限。最终完整通过，主仓库 HEAD、索引与脏文件均保持。
- 原 `git-workspaces.test.ts`、`workspace.integration.test.ts` 与顺序、自由交接、协调调度三种工作流测试通过；前端缓存、工作流状态、文件审阅测试及前后端类型检查、前端生产构建通过。修复原分支 findLast 与当前 TypeScript 目标不兼容的问题，保持选取最近运行轮次的行为。
- 真实 Vue 页面连接临时仓库验证文件搜索、分区、复制原始差异、暂存和取消暂存、二进制提示、两个任务间工作区隔离及 Git 实际退出码。中断后同步写入 interrupted，旧响应与刷新错误不回填新任务；只读审查及定向竞态复核通过。
- 1280×720 深浅主题和 780×700 窄屏检查完成；窄屏审阅区改为上下布局，页面 clientWidth/scrollWidth 均为 780。浏览器控制台无 error/warn。截图保存在本聊天可视化目录。
- 已关闭本轮浏览器页及临时前后端服务，删除临时 HTML、启动脚本、测试仓库及缓存。锁文件未改，无暂存内容，无提交或推送；原 master 的既有修改保持，codex/chatgpt-electron 仍由本轮独立工作区占用。
- 未重新打包或验收 Electron 安装版；现有依赖的 Rollup 注释与主包体积警告仍在，未在本轮扩大优化范围。
