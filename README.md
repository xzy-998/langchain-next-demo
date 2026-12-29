# LangChain Nest + Vue + Electron

## 分支说明

- `master`：主干版本，维护当前 NestJS、Vue 和 Electron 项目基础能力及稳定入口。
- `anime-frame-studio`：独立的动漫分镜工作台，负责分镜生成、帧播放和媒体编辑能力。
- `ai-chat`：独立的桌面聊天与 AI 协作功能，包含自动化流程、任务协作和 Git 工作区管理。
- `local-project-manager`：独立的本机项目管理工具，负责项目工作区、Git、Node、Docker、Nginx、健康检查和任务管理。
- `pixi-arpg`：独立的 PixiJS 动作 RPG《余烬裂隙》与低代码小游戏工坊，包含十二种玩法、18 组规则组、17 套模板示例、后台配置器、独立 HTML 导出与 Electron 桌面端。

四个功能分支（`anime-frame-studio`、`ai-chat`、`local-project-manager`、`pixi-arpg`）分别维护其产品能力，按需求整合，不默认合并到 `master`。

本仓库包含 NestJS 后端、Vue 3 网页前端和 Electron 安装包配置工具，`apps/pixi-arpg` 分支另含独立的 PixiJS 小游戏项目。

Electron 子项目是可视化打包工具：第一次请按 [NSIS 可视化打包工具首次使用教程](apps/electron/README.md) 用示例项目 `vue-userList` 打出安装包。接入自己的页面和自动更新时再看 [Electron 使用与功能说明](apps/electron/ELECTRON_GUIDE.md)。

## 项目目录

```text
langchain-next-demo/
├─ src/                         NestJS 后端
├─ apps/
│  ├─ vue-frontend/             Vue 3 网页前端
│  ├─ pixi-arpg/                余烬裂隙 · 小游戏工坊（PixiJS 动作 RPG 与创作工坊）
│  └─ electron/                 Electron 可视化打包工具
│  │  ├─ vue3-frontend/         安装包配置页面
│  │  └─ vue-userList/          可替换的示例业务应用
├─ scripts/                     启动和维护脚本
├─ package.json                 根目录命令
└─ .env.example                 后端环境变量示例
```

## 环境要求

- Node.js `22.12` 或更高版本。
- npm；依赖安装与启动统一使用 npm 命令。
- Windows 安装包在 Windows 构建，macOS 和 Linux 安装包建议在对应系统或 CI 构建。

## 第一次运行

在仓库根目录执行：

```powershell
# 一次安装根项目和所有子项目的 npm 依赖
npm run install:all

# 打开 Electron 可视化工作台
npm run electron:ui
```

`npm run install:all` 依次安装根目录、`apps/vue-frontend`、`apps/electron`、`apps/electron/vue3-frontend` 和 `apps/electron/vue-userList` 的依赖，任一步失败即停止。

`npm run electron:ui` 打开 Electron 可视化工作台，缺少依赖时自动安装。项目选择、开发调试、依赖准备和打包操作在工作台内执行。

NestJS 后端和独立 Vue 网页前端需要按下方命令单独启动，默认地址为：

- 后端：`http://localhost:32000`
- Swagger：`http://localhost:32000/api-docs`
- Vue 前端：`http://localhost:33000`

本仓库启动的服务不使用 `517` 开头的端口，包括 Vite 默认的 `5173`。Electron 可以连接用户已启动在这些端口上的其他前端。

## 单独启动

```powershell
# NestJS 后端（首次先在根目录执行 npm install）
node node_modules/@nestjs/cli/bin/nest.js start --watch

# Vue 网页前端
npm --prefix apps/vue-frontend run dev
```

## 环境变量

将根目录 `.env.example` 复制为 `.env`：

```env
PORT=32000
```

Vue 前端环境变量位于 `apps/vue-frontend/.env`：

```env
VITE_API_BASE_URL=http://localhost:32000
```

不要把 API Key 写入仓库文件。

## 同时启动 LangChain 聊天应用

安装根目录、`apps/vue-frontend` 和 `apps/electron` 的依赖后，在仓库根目录执行：

```powershell
npm run start:all
```

此命令并行启动 NestJS 后端（`32000`）和 Vue 聊天前端（`33000`），确认两者可访问后，用 Electron 打开 `http://127.0.0.1:33000/#/chat`。

退出 Electron 或按 `Ctrl+C` 会结束本次启动的前后端；任一进程退出时也会停止其余进程。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run install:all` | 一次安装根项目和所有子项目的 npm 依赖 |
| `npm run start:all` | 同时启动 NestJS、Vue 聊天前端和 Electron |
| `npm run electron:ui` | 一键启动工作台前端和 Electron 窗口 |
| `npm run electron` | 启动主 Vue 前端，读取实际地址后打开 Electron 窗口 |
| `npm run electron -- <前端地址>` | 直接使用指定 URL 打开 Electron，不启动前端 |
| `npm run push:all` | 所有分支和标签同时推送到 origin（Gitee）与 github，github 上本地 master 映射为 main |
| `npm run push:master` | 只推送 master：Gitee 推为 master，github 推为 main |
| `npm run push:<分支名>` | 只推送指定分支到两个远程，支持 `push:ai-chat`、`push:anime-frame-studio`、`push:local-project-manager`、`push:pixi-arpg` |

根目录提供以上入口。不带地址时，命令启动主 Vue 前端，等待 Vite 就绪后使用实际监听地址打开 Electron；传入地址时直接连接，不启动或接管前端服务：

```powershell
# 连接自行启动的前端。
npm run electron -- http://127.0.0.1:33000/#/chat
```

自动启动的主 Vue 前端会随 Electron 命令退出而关闭；手动传入地址时，前端由用户自行管理。浏览器预览仍不具备 Electron 的本机接口。

使用 `npm run electron:ui` 打开工作台后，也可以在「命令中心」或「开发与调试」→「可视化工作台」→「连接前端地址启动 Electron」中填写完整 URL 并启动。此操作不会停止已运行的开发服务。开发模式通过 `loadURL` 加载输入地址，生产安装包继续加载本地 `vue-dist` 页面。

打包、浏览器预览、依赖准备等操作从工作台执行；命令行专用脚本保留在 `apps/electron/package.json`，不再逐一映射到根目录。各平台安装包在对应系统或 CI 构建。

后端和维护工具仍可按需直接调用，以下命令在仓库根目录执行：

```powershell
# 后端调试
node node_modules/@nestjs/cli/bin/nest.js start --debug --watch

# 后端构建
node node_modules/@nestjs/cli/bin/nest.js build

# 运行已构建的后端
node dist/main

# 后端类型检查
node node_modules/typescript/bin/tsc --noEmit
```

双仓库推送统一通过 `npm run push:all` 或 `npm run push:<分支名>` 完成，封装的是 `scripts/push-all.mjs`；`scripts/prepare-start-all.mjs` 保留，需要时直接通过 `node scripts/<脚本名>` 调用。

## 余烬裂隙与小游戏工坊（pixi-arpg）

`apps/pixi-arpg` 是独立子项目，不依赖根目录依赖与后端服务，详见 [余烬裂隙 · 小游戏工坊](apps/pixi-arpg/README.md)。

```powershell
# 浏览器开发（http://127.0.0.1:33080）
npm --prefix apps/pixi-arpg install
npm --prefix apps/pixi-arpg run dev

# 校验与测试
npm --prefix apps/pixi-arpg run build
npm --prefix apps/pixi-arpg test

# 桌面端开发（先启动上面的开发服务器）与 Windows 安装包
npm --prefix apps/pixi-arpg run electron:dev
npm --prefix apps/pixi-arpg run electron:build
```

## 操作文档

- [Vue 3 网页前端](apps/vue-frontend/README.md)
- [余烬裂隙 · 小游戏工坊](apps/pixi-arpg/README.md)（玩法、工坊、桌面端与数据存储）
- [第一次使用可视化打包工具](apps/electron/README.md)（从安装依赖到打出 `.exe`）
- [Electron 二次接入与功能说明](apps/electron/ELECTRON_GUIDE.md)（标题栏、更新、自己的业务项目）

## 支持作者

如果这个工具对你有帮助，可以自愿打赏，支持后续维护与功能完善。

| 支付宝 | 微信 |
| :---: | :---: |
| <img src="./apps/electron/vue3-frontend/src/assets/donation/alipay-reward.jpg" alt="支付宝打赏二维码" width="300" /> | <img src="./apps/electron/vue3-frontend/src/assets/donation/wechat-reward.jpg" alt="微信打赏二维码" width="300" /> |
