# AI 协作工作流 Implementation Plan

> 使用 executing-plans 在本会话逐项执行；用户已授权直接实施，不提交、不转交任务。

**Goal:** 完成可配置模型、角色和有界修复循环的应用内 AI 工作流。

**Architecture:** Nest 编排现有 AgentLoop，角色工具权限在执行入口再次校验，SSE 返回阶段及模型事件。Vue 保存小型配置，运行产物作为普通会话附加工作流状态，复用现有分文件缓存。

**Tech Stack:** 现有 NestJS、LangChain、Vue 3、Pinia、Electron；不新增依赖。

**Spec:** ../specs/2026-10-22-ai-workflows.md

## Global Constraints

- 主目录保持 master；工作目录为已建立的 codex/chatgpt-electron 独立工作区。
- 按用户后续要求，密钥只写入用户本地缓存，不进入源码、会话导出或日志；开发缓存忽略 Git，不提交、不推送、不打包。
- 中文用途注释、ref、局部样式、不使用 gap。

## Review Focus

- 缺失模型、角色、密钥或步骤不能启动，不能自动猜测绑定。
- 模型伪造测试通过、命令非零退出、拒绝工具时不能算通过。
- 持续测试失败按全局修复次数停止，用户中断不进入下一角色。
- 刷新和删除运行会话必须停止活动请求；运行历史不附带凭据，模型配置凭据单独保存在本地缓存中。
- 不同模型的地址和密钥不能串用，普通聊天行为不变。

### Task 1: 后端编排及工具权限

Files: `src/workflows/workflow-types.ts`, `src/workflows/workflow-runner.ts`, `src/workflows/workflow-runner.test.ts`, `src/workflows/workflow-request.dto.ts`, `src/harness/plugins/agent-loop.ts`, `src/harness/types.ts`, `src/chat/chat.service.ts`, `src/chat/chat.controller.ts`。

接口：`runWorkflow(loop, request, signal): AsyncGenerator<WorkflowEvent>`；`POST /api/workflows/run`。`LoopInput.allowedTools` 和 `roleInstruction` 只供内部编排使用。

- [x] 测试先行：顺序交接、准确模型绑定、测试失败回退、达到上限、中断、无命令证据及配置缺失。
- [x] 运行 `node -r ts-node/register src/workflows/workflow-runner.test.ts` 确认新增行为尚未实现。
- [x] 实现编排、DTO、SSE 和执行层工具权限；再次运行上述测试及旧 AgentLoop 测试。

### Task 2: 配置、缓存和界面

Files: `apps/vue-frontend/src/stores/workflow.ts`, `src/lib/workflow-state.ts`, `src/views/workflows/index.vue`（路径相对前端）、模型页专用模型库组件、路由与活动栏、聊天类型和角色标签。

接口：工作流 store 管理模型库、角色、模板、开始/停止/批准；模型配置缓存按需保存独立密钥，纯状态模块将事件应用到 Thread，运行记录不包含配置密钥。

- [x] 测试先行：角色标签和文档产物、修复状态、重启中断、配置快照不含密钥。
- [x] 执行前端测试确认失败，再实现状态模块与 store。
- [x] 加入模型库、角色编辑、流程排序和实时运行详情；`vue-tsc --noEmit` 与前端测试通过。

### Task 3: 联调与回归

Files: `src/workflows/workflow.integration.test.ts`, `apps/vue-frontend/README.md`。

- [x] 真实 HTTP 替身分别响应文档/执行/测试模型，由现有 SDK 调用真实工具创建文件并运行断言，验证失败修复闭环、绑定和上下文交接。
- [x] 运行全部现有后端测试、前端测试和类型检查；不打包。
- [x] 使用 `npm run start:all` 实测模型/角色/流程 UI、审批、停止、刷新恢复；清理本次调试脚本，核对主目录分支和 git diff。
- [x] 按实际证据记录验证结果，明确真实上游接口未成功的限制。

## 验证记录（2026-10-22）

- 后端类型检查、kernel、agent-loop、workspace、workflow-runner 和 workflow.integration 测试通过；前端 vue-tsc、缓存和工作流状态测试通过。
- 真实 Electron 窗口完成模型/角色/流程配置、四次工具审批、首次测试退出码 1、修复后退出码 0 的闭环；同时验证 0 轮上限、停止、刷新恢复、删除时取消审批及 Markdown 实际导出。
- 修复 Windows 命令引号导致退出码失真的问题，回归覆盖 `node -e` 非零退出和带空格的文件路径。
- Postman 模拟命令被本机配置目录权限阻止，未修改用户目录权限；改用 Node 直接启动同一 HTTP 替身，集成测试仍经过现有 SDK、真实文件和命令工具。
- 指定真实模型服务的流式请求返回 HTTP 502，应用正确结束并显示请求失败。因此真实外部 AI 的完整协作链路尚未验证通过。
- 临时运行、模板、工作区文件和调试端口已清理；保留 1 个正式模型连接、3 个角色、1 个默认流程及原有 2 个会话。缓存扫描未发现密钥字段或密钥值。主目录仍为 master，所有交付改动保留在独立分支，未提交、未推送。
- 清理后再次执行 `npm run start:all`，后端编译无错误，前端和 Electron 窗口正常启动，执行目录恢复到本开发工作区；未打包验证安装版。

## 真实模型专项复测（2026-10-22 22:27，Asia/Shanghai）

- 使用用户提供的密钥和 `gpt-6.1-sol`，未替换模型或使用 HTTP 替身。带密钥获取 `/v1/models` 返回 200 并包含该模型，未带密钥返回 401。
- `/chat/completions`、`/v1/chat/completions` 的流式请求，以及 `/v1/responses` 请求均返回 HTTP 502，错误页标题为 `meapi.site | 502: Bad gateway`。在应用实际 Node 环境直接发起非流式请求，也得到相同 502。
- 通过现有 `runWorkflow`、AgentLoop 和 LLM 插件，在独立临时目录启动真实 A→B→C 故障修复演练，三个角色均绑定 `gpt-6.1-sol`。A 阶段未收到模型产物，75 秒后中断；B、C 和修复阶段未开始，真实协作验收未通过。
- 临时验收文件保持原样，测试目录及本次探针已清理；密钥未写入源码、报告或缓存。本次未修改业务实现。需要上游生成接口恢复后，才能完成真实模型闭环验收。

## DeepSeek 真实模型验收（2026-10-22，Asia/Shanghai）

- 按用户最新指定，三个角色均使用 `https://api.deepseek.com` 的 `deepseek-flash`，通过真实 Electron 窗口及 `npm run start:all` 启动的服务执行；未使用 HTTP 替身响应真实验收。
- 在独立临时工作目录演练求和函数：A 生成交接文档；B 首次故意保留减法；C 执行 `node verify.cjs` 得到退出码 1 和 `0 !== 2`；编排器将实际失败反馈交给 B，B 写入加法；C 复测退出码 0，输出“真实求和验收通过”，报告 `passed=true`。固定验收文件逐字核对未变。
- 成功运行会话为 `mvjnu28d-dkutbz`，状态 `completed`，修复次数 1/2，阶段顺序 A→B→C→B→C；首次 C 的 `passed=false`、最终 C 的 `passed=true` 均保存在会话缓存。保留这条成功记录和原有两个会话，清除本次失败及中断的临时演练记录。
- 真实调用暴露两处协议问题：命令描述未说明 Windows Shell，模型生成了 Linux 命令；测试报告夹带说明导致严格 JSON 校验停止。补充实际 Shell 描述，并且仅为测试角色开启接口级 JSON 输出约束。仍严格校验报告与本轮真实命令，不放宽解析或伪造通过。
- 本地 HTTP/SDK 集成回归先复现未约束报告的失败，再验证测试请求携带 JSON 输出参数，其他角色保持原请求格式；闭环、越权拒绝、逐次审批和审批中取消四组回归通过。后端类型检查及既有 workspace、agent-loop、workflow-runner 测试通过，前端类型检查和缓存、工作流状态测试通过。
- 验收后移除本轮协议探针、调试端口、临时工作目录和脱敏协议记录，正常关闭后重新执行 `npm run start:all`；Nest 编译无错误，前端 HTTP 200、Electron 窗口正常打开，工作区恢复为独立开发目录，缓存仍指向成功会话。密钥未写入源码或会话缓存，重启后需重新填写；开发缓存目录仍被 Git 忽略。主目录保持 `master`，开发分支保持 `codex/chatgpt-electron`，未提交、未推送，未打包测试安装版。

## 模型配置与密钥本地恢复（2026-10-22，后续需求）

- 用户明确要求持久化密钥，替代前述仅内存策略。普通聊天的接口地址、模型和 API Key，以及协作模型库每个连接的独立密钥，统一保存在现有本地 `state.json` 中；开发环境继续使用 Git 忽略的 `.chat-data/`。工作流运行产物和会话导出不增加配置密钥。
- 普通聊天启动时恢复模型选择和密钥，编辑后自动保存；清空模型或密钥时保存实际空值。协作配置的监听覆盖密钥编辑及连接删除，重启不恢复已清除的凭据。模型配置、协作页、设置页及 README 已同步说明新行为。
- 在既有测试中先验证模型配置未保存密钥的预期失败，再实现保存；前端缓存及工作流测试、前端类型检查通过。Electron 真实文件测试覆盖普通聊天、多连接密钥、重开存储实例、清空及删除后的最新值恢复。
- 使用 `npm run start:all` 的真实 Electron 页面验证：刷新后两个正式连接逐一恢复正确密钥；普通聊天恢复 `deepseek-flash` 并就绪；清空临时连接密钥后刷新仍为空，删除后只剩原两个连接。普通聊天密钥清空后刷新仍为空，再通过模型库恢复正式连接。
- 正常关闭应用、完整重启后，再次核对两个连接及普通聊天的密钥均正确恢复；未重新填写凭据，点击拉取模型列表，真实接口成功返回 2 个模型。原有成功协作记录及会话保留，验收临时连接已删除。密钥仅写入用户本地数据，未硬编码进源码。

## 重启后真实协作复验（2026-10-22，Asia/Shanghai）

- 完整关闭上一轮应用后，以 `npm run start:all` 重新启动，执行目录指向独立临时验收目录。真实 Electron 页面自动恢复 DeepSeek 连接及密钥，A、B、C 均恢复绑定 `deepseek-flash`；本轮未编辑或重新填写密钥，直接从界面启动流程，未使用 HTTP 替身。
- 新运行会话 `mvjotv26-fc2jhg` 完成 A→B→C→B→C：A 读取固定验收文件并生成交接文档；B 首轮创建减法实现；C 单独执行 `node verify.cjs`，真实退出码为 1，报告 `passed=false`，断言为 `0 !== 2`；编排器自动退回 B，B 根据实际反馈将实现改为加法；C 再次单独执行同一命令，退出码为 0，输出“重启配置协作验收通过”，报告 `passed=true`。
- 整体状态 `completed`，修复次数 1/2。固定 `verify.cjs` 逐字核对未变，最终 `calculator.cjs` 为 `module.exports = (a, b) => a + b;`。成功记录已落盘并保留为当前会话，正常关闭应用后再次核对缓存中的阶段、报告及真实命令结果。
- 验收后删除临时协议脚本、调试端口和工作目录，再以 `npm run start:all` 正常启动。后端编译无错误，前端 HTTP 200，Electron 窗口已打开，工作区接口确认执行目录恢复为独立开发工作区。开发缓存被 Git 忽略，源码与本地交付文件扫描未发现真实密钥；主目录仍为 `master`，开发分支仍为 `codex/chatgpt-electron`，未提交、未推送。本轮只新增验证记录，未修改业务实现；安装版未打包复测。
