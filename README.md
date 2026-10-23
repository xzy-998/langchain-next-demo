# 本机项目管理

基于 Electron + Vue 3 的中文桌面工具，统一发现、查看、运行和部署本机代码项目。本分支已将聊天前后端及其专用入口移除，模型连接仅用于生成 Nginx 配置。

## 启动

需要 Node.js 22.12 或以上、npm。Git、Docker、Nginx 按实际使用功能安装，缺少时页面显示实际错误。

首次安装依赖：

```powershell
npm run setup
npm start
```

已安装依赖时直接运行 `npm start`，或双击根目录的 `打开可视化界面.bat`。启动器使用可用的本机端口，不使用 517 开头的端口。`npm run web` 仅预览界面，本机扫描、终端和部署能力需要 Electron。

本次实现位于独立工作区，启动时请使用新目录：

```powershell
cd "C:\Users\xuzhiyong\.codex\worktrees\local-project-manager\langchain-next-demo"
npm start
```

原目录 `D:\实验项目\langchain-next-demo` 保持原分支和原有内容；不要在原目录运行本分支的启动命令。

## 功能

- 日夜模式：右上角可切换白天和黑夜。默认浅灰白底，黑夜为柔和灰蓝；选择保存在应用用户数据中，重启后保留。终端随界面切换配色并保留会话。
- 项目发现：后台扫描本地固定磁盘，可配置根目录、取消、重新扫描、手动添加和隐藏。识别 Git、Node、Docker 项目及嵌套子项目，跳过系统、依赖、构建和链接目录。先恢复缓存清单，再扫描。
- Git：查看工作区和暂存区差异、中文路径、重命名、未跟踪文件、分页提交历史和提交补丁；支持暂存、取消暂存、提交、Fetch、Pull、Push。提交和远程写操作有明确确认，Pull 使用 `--ff-only`，不提供自动切分支或强制覆盖。
- Node：读取真实 scripts 和包管理器，安装依赖、运行和停止任务、查看实时日志。服务模式传入 `PORT/HOST`，Vite 额外传入明确的 host/port/strictPort 参数。
- 本机部署：填写实际构建目录和端口后启动静态 HTTP 服务，支持 Vue history 路由回退、停止及重新部署。访问范围可选本机或局域网。
- Docker：检测 CLI 和 daemon，支持已有 Dockerfile 或 Compose 的构建、启动、停止、状态、日志；按项目隔离资源名。没有 Dockerfile 时可为实际静态产物预览并保存 `.local-manager/Dockerfile`。
- 真实终端：复用 node-pty 与 xterm，支持多会话、调整高度、输入输出。会话固定绑定创建时的项目，隐藏终端保留会话，关闭标签结束该会话。
- 智能 Nginx：默认根据域名、目录或上游、端口、证书等表单参数在本地生成完整配置，无需模型。支持静态站点、反向代理、Vue history、WebSocket、gzip、静态资源缓存和 HTTPS；常用选项明确勾选后生效。AI 增强独立可选，支持编辑、复制、导出、真实 `nginx -t`、备份写入和显式重载。编辑后原校验失效，应用前再次检查，重载失败恢复磁盘配置。

## 本机部署与 Nginx

先在「运行与部署」执行项目的真实 build 脚本，再填写产物目录，例如 `dist`。选择 `127.0.0.1` 仅本机访问；选择 `0.0.0.0` 后可通过本机局域网 IP 和配置端口访问，实际可达性取决于现有网络和防火墙设置。

静态服务与 Node 任务由桌面工具持有，关闭工具时停止；本次未配置开机自启。Docker 容器由 Docker 管理，可在面板显式停止。

默认点击「本地生成配置」即可按参数生成草稿，不需要需求描述、模型或网络连接。常用选项包含 Vue history 回退、WebSocket、gzip 和静态资源缓存一天；本地规则只处理表单明确指定的行为。

复杂需求可展开「AI 增强（可选）」，先生成草稿，再填写增强需求。在「连接设置」中按需填写模型 Base URL（包含实际版本路径，例如 `/v1`）、模型名称和 Key；只有主动使用 AI 增强才调用 `{Base URL}/chat/completions`。Key 使用 Electron safeStorage 加密保存，不回传到页面或写入项目。AI 失败会保留当前草稿，本地生成不受影响。

生成、编辑、复制和导出草稿无需安装 Nginx；语法检查及应用时，需要填写实际 Nginx 可执行文件、安装目录 prefix 和目标配置绝对路径。本地与 AI 输出都需要真实 `nginx -t` 校验，不能把生成成功当作部署成功。写入前会重新校验并在目标旁保存 `.backup-时间戳` 文件；不会自动安装 Nginx、Docker、WSL 或修改本机防火墙。

模板指令参考 Nginx 官方的 [静态文件与 try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files)、[反向代理](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass)、[WebSocket](https://nginx.org/en/docs/http/websocket.html) 和 [HTTPS](https://nginx.org/en/docs/http/ngx_http_ssl_module.html) 文档。

## 演示与验证

可复用的 Vue 3 演示源码在 `examples/manager-vue3-demo`。本次另建了独立测试项目 `D:\实验项目\manager-vue3-test-20261022`，包含两次测试提交、工作区改动和可构建页面。通过桌面工具扫描此目录，在 Git 面板查看历史和改动，再运行 build 并部署 `dist`。

```powershell
npm test
npm --prefix apps/electron run test:legacy
cd apps/electron/vue3-frontend
node node_modules/vue-tsc/bin/vue-tsc.js --noEmit
```

实际验证结果、环境缺项和复现步骤见 [验收记录](docs/superpowers/plans/2026-10-22-local-project-manager-progress.md)。本轮仅构建演示项目，没有打包 Electron 安装包。

## 目录

```text
apps/electron/project-manager/                  主进程、IPC、扫描、Git、部署、Nginx 和测试
apps/electron/vue3-frontend/src/views/project-manager.vue
apps/electron/vue3-frontend/src/components/project-manager/
examples/manager-vue3-demo/                     独立 Vue 3 演示模板
docs/superpowers/                               已确认设计、实施计划和验证记录
```

原 Electron 打包工具的基础模块与既有测试保留，供终端、项目检测复用及回归验证；新的桌面入口不加载原打包界面。原 `src/harness` 测试源文件保留，不再由启动入口加载。
