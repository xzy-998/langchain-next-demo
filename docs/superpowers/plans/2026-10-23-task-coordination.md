# 任务协调与跨分支工作区实施计划

> 使用 executing-plans 在当前会话逐项实施；用户禁止转交任务，不启动子代理。不切换现有目录分支，不自动提交或推送。

**Goal:** 参考本机任务协调方式，支持按依赖分派子任务，以及在独立 worktree 中修改指定分支和执行完整 Git 命令。

**Architecture:** 为协作请求绑定独立工作区宿主，复用审批、轨迹与缓存；协调运行器复用现有角色执行及严格测试证据。前端保留配置入口，默认展示任务列表与详情。

**Tech Stack:** 现有 NestJS、Vue 3、Pinia、Electron、Node 与系统 Git，不新增依赖。

**Spec:** `docs/superpowers/specs/2026-10-23-task-coordination-design.md`

## Global Constraints

- 主目录保持 master，实施目录保持 codex/chatgpt-electron；不提交、不推送、不转交任务。
- Vue 对象与数组使用 ref，新方法、computed、watch 和生命周期有中文用途注释；新增样式不使用 gap。
- 开发缓存忽略 Git，安装数据在 exe 同级 chat-data；保留旧会话和原有功能。

## Review Focus

- 原目录脏文件及索引必须保留，分支占用时拒绝强制复用。
- 重启后目标 worktree 已被切到别的分支，继续必须明确失败。
- 两个请求的工具目录不得串用，审批和取消仍正确。
- 错误依赖和循环在模型执行前停止，等待后不得重放已完成子任务。
- 测试失败不能经子任务完成或最终汇总绕过；Git 非零退出码不得展示成成功。

### 1. 跨分支工作区与通用 Git 工具

Files: `src/workspaces/git-workspaces.ts`、`git-workspaces.test.ts`、`src/harness/plugins/workspace.ts`、`types.ts`、`plugins/agent-loop.ts`。

- [ ] 新增真实临时 Git 仓库用例，先验证未实现 prepareBranchWorkspace 与 gitCommand 时失败。
- [ ] 实现仓库与分支校验、托管 worktree 创建/复用、占用与漂移检测；缓存根目录可显式注入供测试。
- [ ] 增加 git_command 并沿用审批，工具执行上下文可按请求绑定工作目录。
- [ ] 证明目标分支可写与提交、完整参数和非零退出，原 HEAD/索引/脏文件不变，管理器新实例可复用。

### 2. 请求作用域与持久化

Files: `src/chat/chat.service.ts`、`chat.controller.ts`、`src/workspaces/workspace-request.dto.ts`、`apps/electron/chat/main.js`、`src/workflows/workflow-types.ts`、`workflow-request.dto.ts`、前端 workflow-state/store。

- [ ] 为仓库分支读取、工作区准备和 Git 命令定义接口；模型请求仅接收明确目标或历史快照。
- [ ] 每次目标运行创建独立 harness，复用审批和轨迹；finally 释放运行占用和订阅。
- [ ] 工作区事件持久化到同一任务；追加任务使用原目标，目标漂移明确停止。
- [ ] 增补真实 HTTP/SDK 集成验证，目录与 Git 状态不串用。

### 3. 协调者与子任务

Files: `src/workflows/coordinated-workflow.ts`、`coordinated-workflow.test.ts`、`workflow-runner.ts`、`workflow-types.ts`、前端 `workflow-state.ts`。

- [ ] 先写规划派发、依赖顺序、无效负责人/循环、有限修复、等待恢复及追加任务测试，确认 RED。
- [ ] 新协调模式规划明确子任务 DAG，复用自由交接执行每个就绪任务，扣减共享协作轮次和修复预算。
- [ ] 保存子任务状态与产物，等待/中断后继续未完成任务；全部通过后才让协调者总结。
- [ ] 保留自由交接与顺序模板回归，确认测试证据不能绕过。

### 4. 任务界面与验收

Files: `apps/vue-frontend/src/views/workflows/index.vue`、同级 `components`、`stores/workflow.ts`、`README.md`。

- [ ] 任务列表与详情优先，新建表单按需展开，新增协调模式和子任务进度。
- [ ] 仓库/分支选择与工作区预览，详情支持活动、变更和完整 Git 命令入口；显示请求与失败状态。
- [ ] 前后端类型、状态与相关回归通过，运行 npm run start:all 实际检查窗口和真实工作区。
- [ ] 使用缓存的模型配置在临时仓库完成一次真实分派/修改/测试，并核对原分支不变；清理本轮临时调试工具，保留交付代码与验收记录。
