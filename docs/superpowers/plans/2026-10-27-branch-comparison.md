# 分支对比 Implementation Plan

> 使用 writing-plans、executing-plans 与 test-driven-development 在本会话实施，按用户授权直接执行；不切换分支、不提交、不推送。

**Goal:** 已提交的任务成果仍可按基线分支审阅，并导出对比摘要。

**Architecture:** 新增只读 workspace-comparison 模块，复用任务目标准备与有界 Git 输出；服务和控制器提供 snapshot/file 两个接口。页面专用异步组件读取本地分支、比较摘要和选中文件差异，复用已有差异行格式化。

**Tech Stack:** 现有 NestJS、Vue 3、Git、TypeScript；无新依赖。

## Global Constraints

保留全部上一轮修改与用户文件；HEAD 和分支不变，暂存不变。中文注释、Vue ref、无 CSS gap。接口只接收明确字段，快照失效明确拒绝，取消请求不回填其他任务。

### 1. 真实分支快照与文件接口

Files: `src/workspaces/workspace-comparison.ts`、`workspace-comparison.integration.test.ts`、`workspace-types.ts`、`workspace-request.dto.ts`、`workspace-review.ts`、`src/chat/chat.service.ts`、`chat.controller.ts`。

- [x] 新增临时仓库 HTTP 用例，对 `/api/workspaces/compare` 先验证 404。
- [x] `compare` 接收 `{ repositoryPath, branch, cwd, baseBranch }`，返回 `{ workspace, baseBranch, baseRevision, headRevision, mergeBase, ahead, behind, commits, commitsTruncated, files }`。
- [x] `compare-file` 额外接收 `{ path, baseRevision, headRevision }`，校验当前分支快照一致后返回文件预览 `{ path, content, binary, truncated }`；基线和 HEAD 使用明确提交哈希，文件内容不读工作树。
- [x] 测试真实分叉、重命名与同名目录、字面路径、脏文件排除、二进制和大小限制，非法请求/无共同祖先/快照过期明确拒绝，原目录和索引保持。

### 2. 分支对比页面

Files: `apps/vue-frontend/src/views/workflows/components/workspace-comparison.vue`、`workspace-tools.vue`、`views/workflows/index.vue`、`src/lib/workspace-review.ts`、`tests/workspace-review.test.ts`。

- [x] 新增按需加载的分支对比页签，明确选择本地基线后查询；展示快照、提交数与最多 50 条提交记录。
- [x] 文件搜索与状态计数，选择文件后读取同一快照的差异；新旧行号、二进制和截断提示沿用既有行为。
- [x] 复用 downloadBlob 导出当前摘要 Markdown；报告内容使用实际字段，测试快照/提交/路径输出。
- [x] 任务和基线变化统一取消旧请求，已失效快照只提示刷新；页面不提供 Git 写操作。

### 3. 验收与清理

Files: `apps/vue-frontend/README.md`、本计划。

- [x] 运行新增 HTTP、原 workspace-review HTTP、前后端类型检查、前端测试和生产构建。
- [x] 临时真实页面验证基线选择、提交记录、单文件差异、文件搜索、摘要导出、窄屏和任务切换。
- [x] 同步说明和验收记录，检查全部差异、锁文件和分支占用，清理可清理的临时资源并记录审批阻断项，保留未提交工作。

## 验收记录

- 新增接口先以真实 HTTP 复现 404，再通过完整临时仓库测试：分叉领先 2/落后 1、两侧快照、提交顺序和中文作者、未提交/暂存内容排除、重命名源路径复用目录、方括号字面路径、新增/删除、二进制及中文大文件字节限制。
- 无共同祖先和两个最佳共同祖先明确拒绝；52 条独有提交仍返回真实总数，只携带最近 50 条记录。任一侧提交更新后，旧文件请求提示刷新。测试证明主目录和任务目录的 HEAD、索引、脏文件在只读查询后保持。
- 按审查意见先用真实仓库复现 GBK 日志乱码及 suppressBlankEmpty=true 的空行格式差异，随后只在当前 Git 命令固定 UTF-8 编码和标准空白上下文。HTTP 回归同时启用两种非默认配置并通过，未修改用户 Git 配置。
- 原未提交审阅 HTTP、后端 tsc、前端缓存/工作流状态/审阅/报告测试和前端生产构建通过。末轮 HTTP 使用 ts-node 的 transpile-only 入口运行，类型检查单独执行并通过；批量同步 Git 生成测试历史时阻塞事件循环，测试 HTTP 连接改为主动关闭，避免过期 keep-alive 套接字，不给生产请求增加重试。
- 实际页面验证明确选择 main 后显示领先 2、落后 1、变化文件 3，文件差异不含工作树未提交内容；提交标题、作者和日期正确，搜索/筛选只作用本次结果。实际下载并读取 Markdown 报告，完整哈希、共同祖先、两条提交和三项文件均一致，验收下载文件已删除。
- 实际切换至另一个任务时基线与旧快照立即清空；选择相同 main 后正确显示领先 0、落后 1、无文件差异。只读内存复验覆盖一次性初始化请求、取消及迟到响应隔离；分支列表失败错误被 watcher 覆盖的问题已采用同步清理修复，复核无待处理 Critical/Important。
- 1280×720 与 780×700 深浅主题检查完成，窄屏页面 clientWidth/scrollWidth 都为 780，审阅区自动上下排列；控制台无 error/warn。截图保存在聊天可视化目录 `branch-comparison.png`。
- 已关闭临时浏览器页和前后端服务，删除本轮启动脚本、HTML、运行中的验收仓库 `comparison-ui-21tVXx`、缓存及下载报告。中断首次启动留下的 `C:/Users/86132/AppData/Local/Temp/comparison-ui-JT8V84` 递归清理两次被自动审批拒绝，仅返回 blocked by policy，现保留，不绕过限制。
- 未安装或升级依赖，锁文件未改；未切换分支、暂存、提交、推送或打包安装版。上一轮所有改动保留，codex/chatgpt-electron 仍由现有独立工作区占用。现有 Rollup 注释和主包体积警告仍在，未扩大到独立性能优化。
