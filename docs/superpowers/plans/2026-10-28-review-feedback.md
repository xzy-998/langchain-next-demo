# 审阅反馈 Implementation Plan

> 使用 writing-plans、executing-plans、test-driven-development 在本会话实施；沿用用户直接执行授权，不提交、不推送、不切换分支。

**Goal:** 将文件/行审阅意见持久保存在任务中，并形成原任务的修复草稿。

**Architecture:** 工作流可选 reviewNotes 保存意见，纯业务模块校验上下文、维护状态和生成反馈。Pinia 复用现有增量缓存。分支比较发出精确 review 目标，页面专用反馈组件保存意见；主页面隔离各任务草稿并复用 continueRun。

**Tech Stack:** Vue 3、Pinia、现有会话缓存和 Node 内置测试；无新依赖。

## Global Constraints

保留旧变更、权限及所有工作流行为。对象/数组用 ref，新方法、computed、watch 有中文注释，组件样式局部作用且不使用 gap。严格使用明确接口字段，不猜模型、负责人或文件路径。仅写入当前任务缓存，不自动执行模型或 Git。

### 1. 审阅业务与缓存

Files: `src/workflows/workflow-types.ts`、`apps/vue-frontend/src/lib/workflow-review.ts`、`apps/vue-frontend/src/stores/workflow.ts`、`apps/vue-frontend/tests/workflow-review.test.ts`、`apps/vue-frontend/package.json`。

- [x] 先编写新旧行、文件意见、状态与缓存业务用例，运行确认缺少模块导致失败。
- [x] 定义 WorkflowReviewContext/Note，新增 createWorkflowReviewContext、addWorkflowReviewNote、setWorkflowReviewNoteStatus、reviewFeedbackMessage。
- [x] 上下文包含 path/originalPath/baseBranch/baseRevision/headRevision/mergeBase，行意见另有 line/side/excerpt；意见附 id/text/status/createdAt。校验正文长度、快照、行引用，重复标识明确拒绝。
- [x] store 的 addReviewNote 与 setReviewNoteStatus 按指定 runId 操作，成功后 persistRun；不修改运行结果或已有任务产物。
- [x] 验证旧任务无 reviewNotes 时可使用，已解决意见不会进入修复草稿，JSON 缓存重读完整恢复且不同任务不串写。

### 2. 选行与反馈页面

Files: `views/workflows/components/workspace-comparison.vue`、`workspace-tools.vue`、`review-feedback.vue`、`views/workflows/index.vue`。

- [x] 文件按钮及新旧行号生成当前快照的精确反馈目标，经 workspace-tools 传递给主页面。
- [x] 按需加载反馈页，显示目标位置、正文、状态、搜索与筛选，保存、解决及重新打开；正文和代码片段均为普通文本。
- [x] 支持导出未解决意见和填入追加任务，保留原追加内容、等待明确选择负责人并执行。
- [x] 页面草稿按任务隔离，视图切换不丢已输入内容，新的不同位置不得覆盖未保存意见；不存在或已切换任务的事件拒绝串入。

### 3. 验收

Files: `apps/vue-frontend/README.md`、本计划。

- [x] 运行前端测试、前后端类型检查、前端生产构建，并做只读审查。
- [x] 实际页面验证重命名旧行及文件级意见、保存与刷新恢复、状态筛选、导出与填入、两个任务草稿隔离、深浅主题和窄屏；新旧位置一并由业务测试覆盖。
- [x] 更新文档，清理本轮临时资源，核对 HEAD、索引、原目录改动和分支占用，保留未提交交付。

## 验收记录（2026-10-28）

- 新业务测试先出现缺少模块的失败；审查发现重命名旧侧缺少原路径后，补充测试再次确认失败，再补齐 originalPath 的保存、引用和缓存恢复。两次均完成失败到通过的验证。
- `npm --prefix apps/vue-frontend test`、`node apps/electron/workbench/chat-cache.test.js`、根目录 `node node_modules/typescript/bin/tsc --noEmit` 全部退出 0。前端 `npm run build` 的 vue-tsc 与 Vite 构建通过；已有 PURE 注解和大包提示仍在，未改依赖或锁文件，未打包安装版。
- 只读审查已复核新旧引用、已保存状态、任务草稿隔离、过期任务事件拒绝、未保存意见保护、追加内容保留、重复填入和权限保持；原路径问题已修复后复核通过。
- 实际浏览器使用真实临时 Git 仓库、真实后端和 IndexedDB：旧版本第 3 行引用 `src/old-module.ts`，同时保存当前路径 `src/new-module.ts` 和完整哈希；刷新后完整恢复。文件级意见、搜索、解决/重开、两任务未保存意见/追加文字/负责人隔离均正常，正文中的 script 字样仅为文本。
- 导出的 Markdown 已读取核对路径、版本和快照；填入继续任务保留已有追加要求。用户入口选择负责人并继续后，真实请求经过后端和 SDK，唯一一次本地协议替身请求含完整反馈，完成后意见仍待解决。只验证本地继续协议，没有验证外部模型的实际修复质量。
- 深浅主题已查看，780px 与 1280px 下页面 scrollWidth 等于 clientWidth；浏览器错误与警告日志为空。截图保存在 `C:/Users/86132/.codex/visualizations/2026/10/27/01a17c5c-a4b0-7621-aa31-b18044e62e88/review-feedback-2026-10-28.png`。
- 本轮临时服务已停止，临时仓库、HTML、验收脚本及下载已移除。原 master 的 HEAD 仍为 19b46452b3583f820f9fa16c4485db4871a25c12，其已有修改未写入；目标 HEAD 仍为 71cb43af682521dd84fb121c5cf2a10f9df6a0dd，索引为空，无提交或推送。目标分支仍由当前独立工作区占用，其他工作区登记未调整。
