# 定时任务与后台监控 Implementation Plan

> 使用 writing-plans、test-driven-development 和验证技能在现有独立工作区实施。用户已授权直接开发；不提交、不推送、不切换分支。审查使用只读内部审查者，不向其他聊天发送任务。

**Goal:** 两个占位入口提供真实后端调度、检查、记录与异常收件箱。

**Architecture:** 独立 automation engine 管理定时、串行执行与磁盘状态；runner 复用 runProcess 执行命令并提供 HTTP/日志检查。Nest module 注册生命周期和精确 API；Vue 单一 store 负责请求，页面展示与管理，收件箱用户主动转入会话草稿。

**Tech Stack:** 现有 TypeScript、NestJS、Vue、Pinia、Node 文件/网络与进程能力，无新依赖。

## Global Constraints

保留所有旧代码行为和用户未提交内容；响应式对象/数组使用 ref，新增方法/计算/监听/生命周期中文注释，局部样式不使用 gap。配置字段明确校验，路径绝对、命令超时、网络取消、输出有界。后端存储损坏不可覆盖。应用不运行时不执行。

### 1. 后端调度与检查

Files: 新建 src/automations/automation-types.ts、automation-runner.ts、automation-engine.ts、automation-engine.test.ts。

- [x] 编写业务测试，确认模块缺失导致失败：一次/间隔到期、多个错过时段合并、无重入、暂停停止、手动运行、磁盘恢复和中断。
- [x] 编写 runner 真实文件/本地 HTTP 测试：非零退出码、超时、取消、日志末尾基线/追加/跨块/截断轮转、HTTP 异常与恢复。
- [x] 定义明确类型及配置校验：100 配置、1～10080 分钟间隔、命令 1～300 秒、通知与历史各 200 条。
- [x] 实现实例锁、损坏拒绝、串行原子落盘、到期执行与持久化；先记录运行标记再执行，启动中断恢复。
- [x] 跑测试至通过，复查写入失败、关闭取消与重复触发风险。

### 2. API 与 Vue 页面

Files: 新建 src/automations/automations.module.ts、automations.controller.ts、automations.service.ts、automations.integration.test.ts；修改 src/app.module.ts；新建 apps/vue-frontend/src/stores/automations.ts、views/automations/components/automation-editor.vue；修改 views/automations/index.vue、router/index.ts、layout/home.vue。

- [x] API 提供 snapshot/create/update/enable/run/stop/delete/read；生命周期启动/关闭调度，错误返回明确提示。
- [x] 使用真实 Nest HTTP 验证配置拒绝、提醒执行、暂停、通知已读和持久化。
- [x] Vue store 一处轮询，页面显示配置/历史/通知和错误；编辑器精确字段绑定，保留失败输入。
- [x] 侧栏自动化入口、未读数和会话草稿转入，手动点击后才打开会话，不自动请求模型。

### 用户追加：独立代码对比

Files: 新建 src/code-review/code-review.module.ts、code-review.controller.ts、code-review.service.ts、code-review.integration.test.ts、apps/vue-frontend/src/views/code-review/index.vue；修改 src/app.module.ts、activity-rail.vue、router/index.ts、workspace-review.ts 的只读 Git 环境。

- [x] 首轮缺模块 RED，真实索引变化 RED，外部 Host/Origin 原生 HTTP RED 后修正。
- [x] 显式目录、部分暂存区域、新文件及文本行号、分支比较和快照过期拒绝，复用现有纯函数；不添加 Git 写入操作。
- [x] 侧栏与自动化命令 cwd 入口，链接只预填，真实 HTTP 测试确认索引字节/mtime、HEAD、分支、worktree 不变。

### 3. 完整验收与交付

- [x] 运行后端测试、前后端类型检查及前端现有测试；只读审查并修复关键问题。
- [x] 实际界面覆盖提醒、命令、监控配置与结果、暂停、收件箱处理、窄屏和主题。
- [x] 更新 README 和计划验收记录，停止临时服务并删除本轮脚本/HTML；核对差异、HEAD、索引及工作区占用。临时目录递归清理被审批策略拦截，保留并报告，未绕过。

## 验收记录（2026-11-04）

- 业务：automation-engine.test.ts、automation-runner.test.ts（14 项真实场景）、automations.integration.test.ts、backend-lifecycle.test.js、code-review.integration.test.ts 均退出 0；沿用前端 npm test 的缓存/工作流/差异/反馈用例通过。
- 共享 Git 读取修改后复验 workspace-review.integration.test.ts 和 workspace-comparison.integration.test.ts 均退出 0，原暂存/取消暂存行为保持。原生 HTTP 验证 Host、Origin、DNS 重绑定拒绝；ETag 不变返回无正文 304，变更后返回新快照。
- 最新后端 tsc --noEmit --incremental false、前端 vue-tsc --noEmit 和 git diff --check 通过；没有安装依赖或修改锁文件，没有生产构建或安装包。
- 后端只读审查发现关闭领取竞态、外部 Host 与 Origin 联合绕过、恢复锁崩溃遗留、URL 非字符串接受，均已修复；关闭竞态补真实保存屏障 RED 后 GREEN。新版真实 Nest 并发 close 两次正常完成且锁已释放；Electron 父子进程关停协议测试通过，未运行实际安装版进程退出实验。
- 前端只读审查发现跨页面草稿丢失、保存期间切换编辑对象丢输入，均已修正后复核。实际 UI 先输入协作追加要求，离开到收件箱，处理关联通知返回，原文字和通知结果同时保留；没有调用模型。
- 实际浏览器使用真实临时 Git、Nest 后端与 IndexedDB：一次计划提醒实际触发；本地命令输出真实退出码 0；HTTP 503 首次提醒、重复故障不再通知、恢复 200 通知；日志首次 EOF 后追加 ERROR 正常通知；暂停后刷新恢复 5 个配置及运行/已读状态。
- 代码对比实际展示 count.ts：未暂存 3→4、已暂存 2→3、分支提交 1→2，三者准确区分；自动化命令入口传入明确 cwd。浅色、深色、780px 窄屏已查看，页面 scrollWidth 等于 clientWidth，浏览器错误/警告为空。
- 截图：C:/Users/86132/.codex/visualizations/2026/10/27/01a17c5c-a4b0-7621-aa31-b18044e62e88/code-comparison-2026-11-04.png 与 automation-inbox-2026-11-04.png。
- 临时验收进程加载的早期关闭实现，在 SIGINT 与脚本 app.close 同时触发时发生重复解锁，进程退出但目录清理未完成。新版已共享 closePromise，真实 Nest 双关闭复验通过。本轮脚本/HTML已删除、服务停止；对 C:/Users/86132/AppData/Local/Temp/automations-ui-mOZZiU 的递归清理随后被自动审批策略拒绝，未尝试绕过，保留该目录作为已报告未清理项。
- 原 master 的 HEAD 仍为 611adf1bb92fb64da286e25d4b04c445f7d25cdf，原 nsis-builder.js 修改未触碰；目标 HEAD 仍为 fa2efd2805ad002e05440a79101dab6c7609269a，索引为空。所有新功能以未提交代码交付，独立工作区继续占用 codex/chatgpt-electron；本任务没有调整其他工作区。
