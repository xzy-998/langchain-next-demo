# 本机项目管理

基于 Electron + Vue 3 的中文桌面工具，统一发现、查看、运行和部署本机代码项目。本分支已将聊天前后端及其专用入口移除，模型连接仅用于生成 Nginx 配置。

## 分支说明

- `master`：主干版本，维护当前 NestJS、Vue 和 Electron 项目基础能力及稳定入口。
- `anime-frame-studio`：独立的动漫分镜工作台，负责分镜生成、帧播放和媒体编辑能力。
- `ai-chat`：独立的桌面聊天与 AI 协作功能，包含自动化流程、任务协作和 Git 工作区管理。
- `local-project-manager`：独立的本机项目管理工具，负责项目工作区、Git、Node、Docker、Nginx、健康检查和任务管理。
- `pixi-lowcode`：基于 PixiJS 的可视化演示低代码工坊，面向教学课件、功能演示与内容汇报，支持导出独立离线 HTML。
- `pixi-arpg`：基于 PixiJS 的动作 RPG《余烬裂隙》与低代码游戏工坊，支持可运行 HTML 导出及 Electron 桌面入口。

五个功能分支（`anime-frame-studio`、`ai-chat`、`local-project-manager`、`pixi-lowcode`、`pixi-arpg`）分别维护其产品能力，按需求整合，不默认合并到 `master`。

## 启动

需要 Node.js 22.12 或以上、npm。Git、Docker、Nginx 按实际使用功能安装，缺少时页面显示实际错误。

首次安装依赖：

```powershell
npm run setup
npm start
```

也可以执行 `npm run install:all`，依次安装本分支根目录、`apps/electron`、`apps/electron/vue3-frontend` 和 `apps/electron/vue-userList` 的依赖，任一步失败即停止。原有 `npm run setup` 继续按锁文件安装项目管理桌面依赖。

安装依赖后，在仓库根目录执行 `npm run build:electron:win`，Windows 安装包输出到 `apps/electron/exe-dist`。使用共享打包工作台时，导入本分支的 `apps/electron` 目录。

已安装依赖时直接运行 `npm start`，或双击根目录的 `打开可视化界面.bat`。启动器使用可用的本机端口，不使用 517 开头的端口。`npm run web` 仅预览界面，本机扫描、终端和部署能力需要 Electron。

执行 `npm run electron` 会启动管理前端并自动读取实际端口；连接已运行的前端时传入完整 HTTP(S) 地址，例如 `npm run electron -- http://127.0.0.1:33000/`。手动传入地址时不会启动或监听前端服务，Electron 关闭时也不会停止该前端。

本分支在独立的检出目录（worktree 或单独克隆）中开发和运行，全部命令都在本分支目录内执行。主仓库目录继续检出其他分支时，不要在那边运行本分支的启动命令，避免两边的依赖和构建产物互相覆盖。

## 功能

- 日夜模式：右上角可切换白天和黑夜。默认浅灰白底，黑夜为柔和灰蓝；选择保存在应用用户数据中，重启后保留。终端随界面切换配色并保留会话。
- 项目发现：后台扫描本地固定磁盘，可配置根目录、取消、重新扫描、手动添加和隐藏。识别 Git、Node、Docker 项目及嵌套子项目，跳过系统、依赖、构建和链接目录。先恢复缓存清单，再扫描。
- 项目整理：收藏置顶、自定义分组，以及名称/路径、分组、Node/Git/Docker 类型和收藏筛选。可从项目页打开系统目录；整理信息保存在应用数据中，不修改项目源码。
- 工作台总览：集中查看本工具启动的静态站点、Node 服务、运行任务与近期执行结果，显示实际系统可用内存。HTTP 健康检查按需触发，展示响应码、耗时和检查时间；不将进程启动当作服务就绪。
- Git：查看工作区和暂存区差异、中文路径、重命名、未跟踪文件、分页提交历史和提交补丁；支持暂存、取消暂存、提交、Fetch、Pull、Push。提交和远程写操作有明确确认，Pull 使用 `--ff-only`，不提供自动切分支或强制覆盖。
- Node：读取真实 scripts 和包管理器，安装依赖、运行和停止任务、查看实时日志。日志支持按行搜索与复制，显示起止时间和退出码。服务模式传入 `PORT/HOST`，Vite 额外传入明确的 host/port/strictPort 参数。
- 任务流程：把现有 scripts 组合为命名流程，支持添加、编辑、调整步骤顺序、一键串行执行和停止；失败即停，每一步可定位真实任务日志。每项目最多 20 个流程，每流程最多 12 步，保留最近 30 次运行状态和退出码，重启不自动重跑。
- 本机部署：保存产物目录、构建脚本、端口和绑定地址作为部署方案，支持一键构建并发布、直接发布现有产物、停止及重新部署。只有构建成功才启动新的静态服务；支持 Vue history 路由回退。最近 30 次发布记录保留状态、时间、构建任务及错误，可复用参数。访问范围可选本机或局域网。
- Docker：检测 CLI 和 daemon，支持已有 Dockerfile 或 Compose 的构建、启动、停止、状态、日志；按项目隔离资源名。没有 Dockerfile 时可为实际静态产物预览并保存 `.local-manager/Dockerfile`。
- 真实终端：复用 node-pty 与 xterm，支持多会话、调整高度、输入输出。会话固定绑定创建时的项目，隐藏终端保留会话，关闭标签结束该会话。
- 智能 Nginx：默认根据域名、目录或上游、端口、证书等表单参数在本地生成完整配置，无需模型。支持静态站点、反向代理、Vue history、WebSocket、gzip、静态资源缓存和 HTTPS；常用选项明确勾选后生效。AI 增强独立可选，支持编辑、复制、导出、真实 `nginx -t`、备份写入和显式重载。编辑后原校验失效，应用前再次检查，重载失败恢复磁盘配置。

## 本机部署与 Nginx

在「运行与部署」填写产物目录（例如 `dist`）、端口，选择项目的真实构建脚本，点击「保存方案」以便下次使用。点击「构建并部署」会等待构建成功后发布，输出见任务日志；已有产物也可以明确选择「直接部署产物」。选择 `127.0.0.1` 仅本机访问；选择 `0.0.0.0` 后可通过本机局域网 IP 和配置端口访问，实际可达性取决于现有网络和防火墙设置。

「工作台总览」只展示本工具登记的服务，健康检查固定访问回环地址，3 秒总超时，不跟随重定向，HTTP 2xx 为通过；它只说明该路径在检查时的响应。部署历史保留参数和结果，不保存构建快照，复用参数不等于回滚旧版本。构建脚本本身仍可修改项目的产物目录。

静态服务与 Node 任务由桌面工具持有，关闭工具时停止；本次未配置开机自启。Docker 容器由 Docker 管理，可在面板显式停止。

在「运行与部署 → 任务流程」新建流程，例如依次选择项目自己的 `lint`、`test`、`build`（只有实际存在的脚本才会列出），保存后点击「运行流程」。保存不会执行命令。任一步失败或主动停止后，后续步骤标为跳过；停止单个步骤任务也会结束整条流程。同项目只允许一个流程运行，运行中的方案不能编辑或删除。长驻服务脚本不会自行结束，应使用原有「Node 服务部署」入口。

流程方案和运行记录保存在应用数据中，不改写项目的 package.json。记录中的「查看日志」仅定位任务管理器当前会话中的输出；应用重启或任务日志被淘汰后会明确提示不可用，不显示其他任务日志。编辑或删除方案不改变已有运行快照。

流程取消会在创建进程前检查。Windows 后台任务使用系统 Job Object：独立宿主先入组再启动命令，命令及派生进程继承同组；停止宿主时由系统释放整组，避免 `taskkill` 枚举期间漏掉新派生进程。重复停止返回 false；根命令退出时也释放剩余派生进程。原命令的参数、工作目录、环境变量、日志字节和退出码保持传递。

Windows 任务宿主使用系统自带 Windows PowerShell 与 Win32 Job API，无新增 npm 依赖，不修改系统执行策略。安装版为自身的 PowerShell 包装进程设置 `RemoteSigned`，项目命令继承原有进程策略，组策略优先生效。若组策略禁止该本地脚本或系统禁用内存编译，任务会失败并在日志中显示错误，不静默降级为原先有竞态的终止方式。短 Git 和环境查询仍沿用原入口。

默认点击「本地生成配置」即可按参数生成草稿，不需要需求描述、模型或网络连接。常用选项包含 Vue history 回退、WebSocket、gzip 和静态资源缓存一天；本地规则只处理表单明确指定的行为。

复杂需求可展开「AI 增强（可选）」，先生成草稿，再填写增强需求。在「连接设置」中填写模型 Base URL（包含实际版本路径，例如 `/v1`）、模型名称和 Key。主动使用 AI 增强时，独立 NestJS 子进程会请求 `{Base URL}/chat/completions`。Key 使用 Electron safeStorage 加密保存，不回传到页面或写入项目。模型服务随桌面应用启动和退出。AI 失败会保留当前草稿，本地生成不受影响。

生成、编辑、复制和导出草稿无需安装 Nginx；语法检查及应用时，需要填写实际 Nginx 可执行文件、安装目录 prefix 和目标配置绝对路径。本地与 AI 输出都需要真实 `nginx -t` 校验，不能把生成成功当作部署成功。写入前会重新校验并在目标旁保存 `.backup-时间戳` 文件；不会自动安装 Nginx、Docker、WSL 或修改本机防火墙。

模板指令参考 Nginx 官方的 [静态文件与 try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)、[反向代理](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass)、[WebSocket](https://nginx.org/en/docs/http/websocket.html) 和 [HTTPS](https://nginx.org/en/docs/http/ngx_http_ssl_module.html) 文档。

本轮工作台流程参考 [Coolify 健康检查](https://coolify.io/docs/applications/configuration/health-checks)和 [Dokploy 应用管理](https://docs.dokploy.com/docs/core/applications)的产品思路，使用现有依赖自行实现，适配本机 Electron 场景。

任务串行执行语义参考 [npm-run-all run-s](https://github.com/mysticatea/npm-run-all/blob/master/docs/run-s.md)，复用本工具的任务与日志管理，自行实现，不增加运行依赖。

## 演示与验证

可复用的 Vue 3 演示源码在 `examples/manager-vue3-demo`。本次另建了独立测试项目 `D:\实验项目\manager-vue3-test-20261022`，包含两次测试提交、工作区改动和可构建页面。通过桌面工具扫描此目录，在 Git 面板查看历史和改动，再运行 build 并部署 `dist`。

```powershell
npm test
npm --prefix apps/electron run test:legacy
cd apps/electron/vue3-frontend
node node_modules/vue-tsc/bin/vue-tsc.js --noEmit
```

实际验证结果、环境缺项和复现步骤见 [验收记录](docs/superpowers/plans/2026-10-22-local-project-manager-progress.md)。本轮仅构建演示项目，没有打包 Electron 安装包。

2026-10-27 的任务流程扩展、Windows 停止修复和桌面实测见 [本轮实施记录](docs/superpowers/plans/2026-10-27-task-workflows.md)。当前完整测试 39 项通过，Electron 实测保存、排序、执行、失败、停止、日志和重启恢复通过。本轮没有生产构建或打包。

2026-11-04 增加交互反馈：按需面板加载提示、扫描和目录操作防重复、无结果时清空筛选、Git 差异加载与刷新失效、任务启动定位和停止状态、流程删除确认、Docker 目录改变时预览失效、Nginx 结果过期提示清理，以及检测环境期间继续保存设置。重新识别的项目名称和脚本现在同步保存在缓存中。完整测试增至 40 项通过；本轮实测范围和桌面输入阻塞见 [交互优化验收记录](docs/superpowers/plans/2026-11-04-manager-interactions.md)。

## 目录

```text
apps/electron/project-manager/                  主进程、IPC、扫描、Git、部署、Nginx 和测试
apps/electron/vue3-frontend/src/views/project-manager.vue
apps/electron/vue3-frontend/src/components/project-manager/
examples/manager-vue3-demo/                     独立 Vue 3 演示模板
docs/superpowers/                               已确认设计、实施计划和验证记录
```

原 Electron 打包工具的基础模块与既有测试保留，供终端、项目检测复用及回归验证；新的桌面入口不加载原打包界面。原 `src/harness` 测试源文件保留，不再由启动入口加载。
