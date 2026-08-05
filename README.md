# LangChain Nest + Vue 项目操作文档

这是一个 NestJS + LangChain 后端和 Vue 3 + Vite + Element Plus + Pinia 前端组成的基础模型对话项目。

```text
langchain-next-demo/
├── src/                         # NestJS 后端
│   ├── chat/                    # LangChain 对话业务模块
│   │   ├── dto/                 # 请求参数校验对象
│   │   ├── chat.controller.ts   # /api/chat、/api/models
│   │   ├── chat.module.ts
│   │   └── chat.service.ts      # 调用 ChatOpenAI
│   ├── app.controller.ts        # 服务状态
│   ├── app.module.ts
│   ├── app.service.ts
│   ├── main.ts                  # Nest 启动入口
│   └── unify-exception.filter.ts
├── vue-frontend/                # 独立 Vue 前端，可用于 Electron
│   ├── src/App.vue              # 只保留 router-view 入口
│   ├── src/layout/              # 顶部、侧边菜单、主布局
│   ├── src/views/               # 对话页、连接设置页
│   ├── src/stores/chat.ts       # Pinia 状态
│   └── vite.config.ts
├── package.json                 # 后端依赖和一键启动命令
└── nest-cli.json
```

## 环境要求

- Node.js 18 或更高版本
- npm 9 或更高版本
- cnpm（可选，仅使用 cnpm 安装依赖时需要）
- DeepSeek Key，或任意 OpenAI 兼容中转站 Key

## 一键安装两个项目的依赖

在项目根目录执行：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run install:all
```

该命令会依次执行：

```powershell
npm install
npm --prefix vue-frontend install
```

后端和前端分别有自己的 `package.json`，`install:all` 会一次完成两边的依赖安装。以后更新了任意一边的 `package.json`，也可以重新执行该命令。

如果需要使用 cnpm，先安装 cnpm：

```powershell
npm install -g cnpm --registry=https://registry.npmmirror.com
```

然后在项目根目录执行：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run install:all:cnpm
```

该命令会依次执行：

```powershell
cnpm i
cd vue-frontend
cnpm i
```

## 一键启动两个项目

推荐直接在项目根目录执行：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run start:all
```

该命令会同时启动：

- NestJS 后端：`http://localhost:32000`
- Vue 前端默认地址：`http://localhost:5173/#/chat`

Vite 未固定端口；如果 `5173` 已被占用，会自动选择下一个可用端口，请以终端输出地址为准。

终端中按 `Ctrl + C` 可以同时停止两个服务。

## 分别启动

### 启动 NestJS 后端

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run start:dev
```

后端接口：

- 服务状态：`http://localhost:32000`
- Swagger：`http://localhost:32000/api-docs`
- 对话接口：`POST http://localhost:32000/api/chat`
- 模型列表：`POST http://localhost:32000/api/models`

### 启动 Vue 前端

```powershell
cd "D:\实验项目\langchain-next-demo\vue-frontend"
npm run dev
```

前端页面默认地址：`http://localhost:5173/#/chat`。端口被占用时，以 Vite 终端输出地址为准。

## 页面配置模型

打开 Vue 页面后，例如在右侧填写：

```text
服务商：DeepSeek
Base URL：https://api.deepseek.com
API Key：你的 DeepSeek Key
模型：deepseek-chat
```

也可以选择“中转站 / OpenAI 兼容”，填写中转站提供的 Base URL 和模型名。点击“获取模型”可以读取兼容接口的 `/models` 列表；如果中转站不支持该接口，直接手动输入模型名即可。

Key 只保存在当前页面内存中，不会写入浏览器存储或项目文件。

## 环境变量

根目录 `.env.example` 当前只配置端口：

```env
PORT=32000
```

Vue 前端的 `vue-frontend/.env.example`：

```env
VITE_API_BASE_URL=http://localhost:32000
```

开发模式下 Vite 会把 `/api` 请求代理到 `32000`；Electron 加载构建后的静态页面时使用 `VITE_API_BASE_URL` 指定后端地址。

## 接入指定 Electron 项目

Electron 项目地址：

```text
https://gitee.com/kuxiao-smile/exe-demo/tree/master_copy/exe
```

本地对应目录：

```text
D:\实验项目\exe-demo\exe
```

该 Electron 项目的 `main.js` 使用以下两种加载方式：

- 开发环境：通过 `mainWindow.loadURL()` 加载 Vue 开发服务。
- 打包环境：加载 `exe/vue-dist/index.html`。

### Electron 开发联调

先启动 LangChain 项目的 Nest 和 Vue：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run start:all
```

查看终端输出的 Vite 地址，然后将 Electron 项目 `exe/main.js` 开发环境中的地址改成该地址：

```javascript
mainWindow.loadURL('http://localhost:5173')
```

如果 Vite 自动使用了其他端口，则填写实际端口。然后启动 Electron：

```powershell
cd "D:\实验项目\exe-demo\exe"
npm install
npm run start
```

### 直接构建到 Electron

在 Vue 前端目录执行：

```powershell
cd "D:\实验项目\langchain-next-demo\vue-frontend"
npm run build:electron
```

该命令会先清空并重新生成：

```text
D:\实验项目\exe-demo\exe\vue-dist
```

Vue 已配置 `base: "./"` 和 Hash 路由，生成的 `vue-dist/index.html` 可以被 Electron 当前的生产环境代码直接加载。

构建完成后，在 Electron 项目中打包：

```powershell
cd "D:\实验项目\exe-demo\exe"
npm run build
```

Electron 安装包输出目录由 `electron-builder.json` 配置为：

```text
D:\实验项目\exe-demo\exe\exe-dist
```

### 后端运行要求

当前 Electron 项目只打包 Vue 静态文件，不会自动打包 NestJS。运行 Electron 前仍需启动后端：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run start:dev
```

Vue 生产环境默认请求 `http://localhost:32000`。如果 Nest 部署在其他地址，构建前设置：

```powershell
$env:VITE_API_BASE_URL="http://你的后端地址"
npm run build:electron
```

## 类型检查

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run typecheck

cd vue-frontend
npx vue-tsc --noEmit
```

## 端口被占用

如果看到 `EADDRINUSE: address already in use`，先查看端口：

```powershell
Get-NetTCPConnection -LocalPort 32000,5173 -State Listen
```

关闭对应端口进程：

```powershell
$connection = Get-NetTCPConnection -LocalPort 32000 -State Listen
Stop-Process -Id $connection.OwningProcess -Force
```

Vite 默认会在端口被占用时自动选择下一个可用端口，也可以临时手动指定：

```powershell
npm --prefix vue-frontend run dev -- --port 5175
```
