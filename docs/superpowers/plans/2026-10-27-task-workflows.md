# 项目任务流程实施计划

> **执行方式：** 使用 executing-plans 在当前会话自行逐项实施，不委派。用户已授权直接执行，不设额外确认；不自动提交或推送。

**Goal:** 在现有项目管理工具中保存和执行有序脚本流程，并能停止、查看历史和定位日志。

**Architecture:** workflows.js 只编排现有任务；service.js 校验项目、保存流程和历史；workflow-panel.vue 管理表单与实时记录。沿用已有 JSON 原子写入与事件。

**Tech Stack:** Node.js、Electron、Vue 3、TypeScript，使用现有依赖。

## 全局约束

- 中文方法注释；Vue 使用 ref；禁止 gap 和 reactive；精确匹配真实 scripts。
- 每项目 20 个流程、每流程 12 步、30 次历史；同项目只能运行一个流程。
- 失败即停，取消等待真实退出；重启保留结果但不恢复进程；日志继续由任务管理器持有。
- 只修改当前独立工作区；不创建规则类临时文件。

## 任务 1：流程存储与顺序执行

文件：新增 project-manager/workflows.js，修改 service.js 和 manager.test.js。

接口：workflowWorkspace({root}) 返回 {workflows,history}；saveWorkflow({root,workflow:{id?,name,scripts}}) 返回流程；deleteWorkflow({root,id}) 返回 true；runWorkflow({root,id}) 返回运行记录；stopWorkflow({root,id}) 返回停止是否触发。

- [x] 在既有测试中添加临时真实 Node 项目，断言保存重建后保留、顺序结果 `first\nsecond\n`、失败后没有第三步文件、停止后不会启动下一步。
- [x] 运行 `node --test --test-name-pattern=流程 apps/electron/project-manager/manager.test.js`，确认接口缺失导致预期失败。
- [x] 增加流程验证与编排，运行调用 `tasks.startScript(root, {script}, signal)` 并 `await tasks.wait(task.id)`；用现有 save 串行持久化，事件为 `{type:'workflow',root,record}`。
- [x] 补充未知项目/已登记的其他项目停止、重复运行、运行期间编辑删除、无效脚本、历史截断、重启中断恢复、关闭时停止及启动前取消测试。
- [x] 定向 8/8 通过，完整测试 35/35 通过。

## 任务 2：界面与日志入口

文件：新增 workflow-panel.vue，修改 node-panel.vue、task-list.vue、manager-api.ts、manager.css。

接口：流程面板发出 `showLog(taskId: string)`；任务日志通过 defineExpose 暴露 `showLog(id: string)`，仅按 id 选中已有任务，同一步重复点击仍可定位。

- [x] 新增使用 ref 的流程表单，按真实脚本选择步骤，增加/删除/上移/下移，独立保存和运行。
- [x] 展示运行状态、步骤退出码和历史；流程事件按 root 精确匹配，切页移除订阅；点击步骤定位其任务日志。
- [x] 沿用 surface-card/toolbar 和主题变量，新增样式限定 workflow-panel 范围。
- [x] 运行 `node node_modules/vue-tsc/bin/vue-tsc.js --noEmit` 退出码 0；Vite 实际转换流程组件，HTTP 200。按用户新约定不生产构建、不打包。

## 任务 3：实际验证和交付说明

文件：更新 README.md 和本计划验收记录。

- [x] 启动独立 Electron，使用独立测试数据和演示项目实测保存、执行、失败、停止、日志、日夜模式和重启恢复（续修完成）。
- [x] 检查 `git diff --check`，扫描新增代码禁止语法，审查停止/持久化/授权路径。
- [ ] 结束本轮验证进程并清理临时目录：清理命令被自动审批拒绝，资源保留如下。
- [x] 写清测试数字、启动目录和实测边界；保留源代码供用户查看，不提交、不推送。

## 首轮验证边界与审查

- 新功能只在原有按需加载的运行与部署页加载，读取一次流程快照，后续合并事件，不轮询或重复请求全量项目。没有做可比性能测量，不宣称性能提升。
- 首轮新增 7 项测试因接口缺失失败后实现；后增启动前取消测试。完整 `npm test` 35/35 通过；随后增强已登记跨项目权限断言和退出清理，定向 8/8 再次通过。
- 实机诊断发现已有 Windows `taskkill /T /F` 在 npm 创建子进程时会漏停后续子进程。新流程增加启动前取消检查，但没有替换通用进程实现，未宣称该系统竞态已解决。常驻任务停止用例等待可观察的脚本输出后验证真实退出；另行测试启动前取消不会创建任务。
- 桌面首次后台启动窗口不可见；临时验收入口显式显示窗口时，因开发服务尚未就绪收到 ERR_CONNECTION_REFUSED。后续重启辅助 Electron 的 Start-Process 命令被自动审批拒绝，仅返回 blocked by policy。没有改用等价命令绕过拦截，因此真实界面保存、执行、布局、日志定位和日夜模式尚未完成验收。
- 自行审查授权、异步取消、快照隔离、结束记录、保存失败时资源清理；未转交任务、未提交、未推送、未合并。根目录 master 的已有修改保留。

## 首轮复核与当时保留资源

- 最终代码再次运行完整 `npm test`：35/35 通过，退出码 0。再次运行本地 vue-tsc：退出码 0。`git diff --check` 通过；新增界面及相关改动未使用 gap/row-gap/column-gap 或 reactive。
- 开发服务生成的 auto-imports.d.ts、components.d.ts 在 Git 状态中显示修改，但标准化后的 `git diff --numstat` 没有内容差异；未将其作为业务代码改动。锁文件、依赖声明和原有业务入口没有改动。
- 当前开发目录：`C:\Users\86132\.codex\worktrees\local-project-manager\langchain-next-demo`。HEAD 仍为 `77e918c91920ab47abcb7017da9b076bcdba45b5`，所有本轮改动未提交。该工作区仍占用 `codex/local-project-manager`，未解除占用；没有切换原目录 master。
- 自动审批拒绝了清理本轮进程和临时目录的组合命令，仅返回 blocked by policy，未提供具体理由。该命令没有执行，也未更换工具重试清理。独立验收数据保留在 `apps/electron/.electron-data/workflow-validation-20261027/`，包含临时入口 ui-validation.cjs 和测试项目；三个诊断目录保留在本机 TEMP 下：workflow-cli-diagnostic-U3qWAY、workflow-kill-diagnostic-FCTvCm、workflow-stop-diagnostic-GoxPu3。
- 清理前记录的本轮资源为诊断 Node 进程 PID 13580（console.log(654) 的常驻测试）和 Vite 进程 PID 28864（127.0.0.1:61519）。PID 可能随后变化或退出，后续处理必须重新核对命令行与归属；不得按进程名批量结束。没有结束用户已有 Electron、开发服务或其他任务。

## 续修：Windows 停止竞态与桌面验收

用户明确授权先修复 Windows 停止任务竞态，再补完 Electron 交互验收；继续不提交、不推送。本节为当前交付状态，以上保留首轮检查历史。

### 修复与范围

- `process.js` 仅对 tasks 创建的后台任务启用托管宿主。新增交付源码 `windows-task.ps1`，使用系统 Windows PowerShell 内存编译 Win32 Job API 调用，宿主先入组，再创建真实命令，避免登记窗口和 PID 枚举竞态；不增加依赖，不改系统执行策略。
- Job 句柄不可继承，不允许任务子进程脱组。停止宿主后，系统关闭最后句柄并终止组内进程；根命令正常结束也清理残留派生进程。命令保留原参数、工作目录、环境和 stdout/stderr 字节，宿主返回真实退出码。
- `tasks.stop` 对 stopping 状态返回 false，避免同一任务的重复终止请求。短 Git/环境命令和 PTY 终端沿用既有入口，没有统一替换通用进程模块。
- `main.js` 在页面加载成功后显式 show，修复后台启动器继承隐藏状态时窗口不可见。实测一次 Vite 首次初始化为 30.8 秒，超过原 30 秒上限；`launcher.js` 将就绪等待上限调整为 60 秒，仍在收到 HTTP 成功响应后立即继续，不增加固定启动延时。
- 设计依据为 [微软 Job Objects](https://learn.microsoft.com/en-us/windows/win32/procthread/job-objects) 与 [AssignProcessToJobObject](https://learn.microsoft.com/en-us/windows/win32/api/jobapi2/nf-jobapi2-assignprocesstojobobject)。Windows 自带 PowerShell、本地脚本执行和 Add-Type 必须可用；被系统策略阻止时显示失败，不自动降级或绕过策略。

### 回归验证

- 在原有 manager.test.js 增加 4 个 Windows 专项用例。旧实现先复现重复停止断言失败，以及脱离控制台的派生进程持有日志管道导致超时；实现后定向 4/4 通过。
- 覆盖启动阶段多个时点停止、重复停止、根进程先退出、持续派生 detached 子进程、独立任务不受影响、PATH 命令、中文 stdout/stderr、引号/空值/末尾反斜线参数、工作目录、环境变量及非零退出码。
- 最终完整 `npm test` 39/39 通过，退出码 0；本地 `vue-tsc --noEmit` 退出码 0。没有生产构建、打包或增加测试框架。没有可比性能实测，不宣称性能提升。

### Electron 实机验收

正式 launcher/main 入口使用独立数据目录启动，窗口真实显示并通过受限 IPC 调用实际服务，未使用浏览器 mock。

| 操作 | 实际结果 |
| --- | --- |
| 新建“桌面验收流程” | 表单选择 check/report，保存后方案出现在列表，磁盘 JSON 保存相同字段 |
| 上移、下移 | 界面步骤交换后可恢复 check → report，保存顺序正确 |
| 运行成功 | check/report 均成功、退出码 0；磁盘生成 report.json，status 为 passed |
| 日志定位与筛选 | 从 check 步骤跳到对应任务，显示“项目配置检查通过”；关键词筛选只显示匹配行 |
| 编辑为 fail → report | fail 真实退出码 3，流程失败，report 显示已跳过；历史成功记录保留原 check/report 快照 |
| 编辑为 hold → report 并停止 | 常驻 Node 已写入自身 PID 28804；桌面点击停止后该 PID 不存在，流程 stopped，report skipped |
| 日夜模式 | 白天和黑夜的表单、流程记录及日志均可读，切换后保持当前记录 |
| 重启恢复 | 方案及 succeeded/failed/stopped 三次记录保留，夜间模式恢复；当前任务 0，没有自动重跑 |
| 重启后查看旧日志 | 明确显示“该任务日志已不在当前会话中；流程记录和退出状态仍可查看”，未显示其他任务内容 |
| 结束验收 | 正常关闭最后一个验收窗口，launcher 退出码 0；核对无本轮 launcher/main 进程，用户原有 Electron 窗口保留 |

### 资源与 Git

- 已重新核对命令行并结束上轮诊断 Node/Vite 进程，以及失败复现遗留的测试进程；未按名称批量终止。
- 清理旧三个 TEMP 诊断目录和 ui-validation.cjs 的命令仍被自动审批拒绝，仅返回 blocked by policy。未换工具重试删除；这些旧目录/脚本保留。独立桌面验收数据也保留用于核对记录，所在目录仍为 `apps/electron/.electron-data/workflow-validation-20261027/`。
- 本轮工作区继续占用 `codex/local-project-manager`，基线仍为 77e918c；不提交、不推送、不合并，原目录 master 及其他工作区保持原有内容。
