# Web 与 Electron 基础隔离设计

## 目标

将 `vue-frontend` 明确为独立网页版，只保留模型对话与连接设置功能。Electron 应用继续由 `electron/` 独立维护，本阶段不调整其页面、主进程、预加载脚本、启动器或打包配置。

## 平台边界

| 区域 | 本阶段职责 | 本阶段处理方式 |
| --- | --- | --- |
| `vue-frontend/` | 网页版对话与连接设置 | 移除无限画布入口、Electron 构建能力与桌面端文案 |
| `src/` | Web 与未来 Electron 共用的模型接口 | 保持现有接口与图片识别兼容逻辑不变 |
| `electron/` | 未来完整桌面应用 | 原样保留，不修改 |
| `infinite-canvas/` | 未来可供 Electron 接入的独立能力 | 原样保留，不修改 |

共享范围仅限后端接口、请求协议和与平台无关的业务约定。页面、路由、桌面系统能力、打包配置和平台文案不在两个前端之间复用。

## 网页版改动

### 页面与路由

- 网页版路由只保留 `/chat` 与 `/settings`。
- 侧边菜单只显示“模型对话”和“连接设置”。
- 删除网页版对无限画布页面的路由引用，使用户无法从 Web 进入该功能。
- 已存在的 `vue-frontend/src/views/canvas/` 源码本阶段不删除，避免覆盖当前工作区中的并行修改；它不参与网页版入口和运行流程，后续由 Electron 改造阶段决定迁移方式。

### 构建与环境

- 删除 `vue-frontend/package.json` 中的 `build:electron` 命令及说明。
- Vite 使用网页部署路径，不再为 Electron 的 `file://` 加载配置相对资源路径。
- 删除 `VITE_INFINITE_CANVAS_URL` 类型声明与示例环境变量。
- 保留 `VITE_API_BASE_URL`，用于网页版生产环境访问 NestJS 服务。

### 页面文案

- 顶部区域去除“Electron ready”描述，明确为 Web 对话应用。
- 对话页与设置页删除 Electron 加载、桌面打包等说明。
- 不改变模型配置、图片上传、等待队列和 DeepSeek OCR 的现有行为。

## 根目录命令

- `install:all` 与 `install:all:cnpm` 只安装 NestJS 与网页版依赖。
- `start:all` 只启动 NestJS 与网页版，不再自动启动无限画布。
- 保留显式 `start:canvas` 命令，供独立开发无限画布时手动使用。
- 保留全部 `electron:*` 命令，确保 Electron 工程当前使用方式不受影响。

## 文档

根目录 `README.md` 与 `vue-frontend/README.md` 将明确说明：

- `vue-frontend` 是网页版，不再作为 Electron 静态页面来源。
- `electron/vue3-frontend` 是 Electron 专属渲染层。
- 默认启动流程仅包含 NestJS 与网页版。
- 无限画布和 Electron 只能通过各自独立命令启动。

## 错误与兼容处理

- 访问旧的 `#/canvas` 地址时由现有路由回到应用入口，不加载无限画布。
- 保留原有 Hash 路由，避免本次边界调整引入服务器回退配置要求。
- 不改动后端 API，因此现有对话、图片上传和模型连接请求保持兼容。

## 验证

- 执行 `npx vue-tsc --noEmit`，确认网页版类型检查通过。
- 使用 Vue SFC 编译器检查改动后的组件语法。
- 搜索 `vue-frontend`，确认运行代码、构建脚本和用户可见文案中不再包含 Electron 与无限画布入口。
- 检查根目录命令，确认 `start:all` 只包含 NestJS 与网页版。
- 不执行 `npm run build`，不创建或保留临时测试文件。

## 非目标

- 不实现 Electron 对话工作台。
- 不迁移无限画布到 Electron。
- 不调整 Electron 主进程、预加载桥接、NSIS 工具或打包流程。
- 不抽取共享前端组件包。
- 不删除 `electron/` 与 `infinite-canvas/` 中的现有代码。
