# Electron 可视化界面二次接入与功能说明

第一次使用请先看 [README.md](README.md)：用 `vue-userList` 打出安装包、自己装一次。本文说明窗口背后怎么接、业务项目要提供哪些文件，不替代那份逐步教程。

> 主界面左侧选项目和功能，中间是当前页面，底部是终端日志。「构建与打包」里仍是 NSIS 产品表单、Demo 1 / 2、背景图、安装器预览和右侧构建操作。项目识别、诊断、编排、产物验证、历史和 CI 由 `workbench/` 提供。

## 工作台模块

| 模块 | 文件 | 作用 |
| --- | --- | --- |
| 项目识别 | `workbench/project-detector.js` | 打开时加载 `vue-userList` 和本机记住且仍存在的项目目录；手动添加的项目再读取真实依赖、脚本、锁文件和打包配置 |
| 构建诊断 | `workbench/build-diagnostics.js` | 返回通过、警告、阻断和无法检查的结构化诊断项 |
| 构建编排 | `workbench/build-orchestrator.js` | 管理步骤依赖、失败定位、取消和重试 |
| 平台适配 | `workbench/platform-adapters.js` | 执行当前系统支持的 Windows、macOS 或 Linux 打包命令 |
| 产物验证 | `workbench/artifact-validator.js` | 计算摘要、检查签名并解析 `latest*.yml` |
| 历史记录 | `workbench/build-history.js` | 保存构建摘要与独立日志，按项目限制记录数量 |
| CI 生成 | `workbench/ci-generator.js` | 生成跨平台脚本、Jenkinsfile 和接入说明 |
| IPC | `workbench/workbench-handlers.js` | 校验路径并向 preload 返回结构化结果 |

渲染层通过 `window.workbenchApi` 调用这些能力，不直接访问 Node.js 文件系统，也不获得通用命令执行接口。

生成安装包时在产品信息中填写版本号。自动更新地址留空则走本机本地更新；填写 http(s) 目录后，已安装应用从该地址下载 `latest.yml` 和安装包。不再推送 Gitee 发行版。

## 数据存储位置（双模式）

安装版采用双模式数据根，启动时自动判定，无需配置：

- **绿色模式**：安装目录可写（如用户自选的 `D:\Apps\...`）时，工作台数据放在程序旁 `data\workbench-data\`，日志、运行时包和打包输出全部跟着程序走，删除文件夹即彻底卸载。
- **回退模式**：装在 `C:\Program Files\` 等只读位置时，数据自动退回系统用户数据目录 `%APPDATA%\Electron 可视化界面\workbench-data\`。
- 切换到绿色模式后的首次启动会把旧位置数据整体搬迁到 `data\workbench-data\`；跨盘搬迁失败时本次沿用旧位置，不会把数据拆成两份。
- 开发模式（未打包）不受影响，仍然使用项目内 `apps/electron/.electron-data/`。

## 跨平台构建要求

- Windows 实际构建在 Windows 节点执行，并使用 Authenticode 检查签名。
- 业务安装包可选 Windows 7 通道：使用独立的 Electron 22.3.27 运行时和 `win7/` 更新目录，不改变工作台自身的 Electron 44。目标电脑需要 KB4474419、KB2999226。
- macOS 实际构建在 Mac 节点执行，并使用 `codesign` 检查签名；正式发布还需公证。
- 没有本机 Mac 时，仓库自带 `.github/workflows/build-mac.yml`：镜像到 GitHub 后可手动触发或推送 `v*` 标签，使用免费 macOS 节点构建工作台 DMG（默认 Apple Silicon 架构）。
- Linux 实际构建在 Linux 节点执行，可检查与产物同名的 `.sig` 旁路签名。
- 其他系统上的配置和静态诊断不会被标记为实际构建成功。

## 开源使用与默认配置

- `injected-runtime/` 是构建必需源码，需要随仓库提供；工作区选择记录、缓存和本机环境文件不属于源码。
- 工作台自身默认关闭自动更新。维护者如需发布工作台更新，在 `electron-builder.json` 的 `publish` 中填写自己的 `generic` 配置和 HTTP(S) 地址；业务项目仍使用各自的更新配置和工作区标识。
- 托盘项目地址读取 `package.json` 的 `homepage`，未填写时不展示。名称、作者和仓库信息由维护者在包配置中设置。
- 网络体检检查 `npm_config_registry` 指定的仓库，未设置时使用 npm 官方仓库，不检查个人 Gitee 更新源。
- 安装目录留空时使用系统 Program Files 目录；显式填写的安装目录按原值保留。
- 工作台 Windows 构建输出到 Electron 目录下的 `exe-dist/`，macOS 和 Linux 分别输出到 `exe-dist-mac/`、`exe-dist-linux/`，不依赖外层仓库路径。

## Gitee CI 边界

工作台面向 Gitee 仓库生成 Jenkins 接入文件。生成器不调用 Gitee API，不创建 WebHook，也不保存 Gitee 令牌。签名证书和密码通过 Jenkins 凭据或节点环境变量提供。

项目识别器分别保存 Windows、macOS 和 Linux 安装包命令，CI 生成器只在对应 Jenkins 节点使用相应命令。主进程会覆盖渲染层传入的包管理器与打包器，只执行扫描结果允许的项目命令。

请先按照 [README.md](README.md) 从第 1 步完成一次示例运行、业务安装包生成和安装验证。本文档用于接入自己的业务页面时查阅，不替代首次使用教程。

## 整体工作方式

源码运行时存在两种模式：

```text
业务模式
<项目目录名>/dist
  -> <项目目录名>/electron/preload.js
  -> apps/electron/main.js + eventConfig.js
  -> 示例业务窗口、托盘和更新演示

打包工具模式
vue3-frontend
  -> apps/electron/preload.js
  -> nsis-builder.js
  -> 构建目标业务项目
  -> 生成 Windows 运行目录
  -> 在工作台 apps/electron/.nsis-output/<项目目录名>/win/<打包时间>/ 生成 NSIS 安装包和 latest.yml，每次打包单独保留（不写入被打包项目，也不进入工作台 Git）
  -> 再同步一份到 win/ 作为本地更新镜像，产物中心会分别标记为「安装包」和「更新镜像」
```

生成并安装业务应用后，运行的是目标项目 `electron` 目录中的 `main.js`，不是可视化工具根目录的 `main.js`。

## 业务项目必须提供什么

目标项目可位于任意本地目录，通过顶部“添加项目”选择。执行 NSIS 构建时至少提供：

| 内容 | 要求 |
| --- | --- |
| `package.json` | 包含可执行的 `build` 脚本 |
| 静态页面构建 | Vite 支持 `--outDir`，Vue CLI 支持 `--dest` |
| 相对资源路径 | Vite 使用 `base: './'`，Vue CLI 使用 `publicPath: './'` |
| 前端路由 | 建议使用 hash 模式 |
| `electron/main.js` | 创建业务窗口、托盘和业务 IPC |
| `electron/preload.js` | 暴露固定业务接口 |
| `electron/auto-update.js` | 管理业务更新交互 |
| `electron/update-config.js` | 返回各平台更新目录地址 |

可视化工具会自动创建临时 `package.json`、复制 `electron-updater` 生产依赖、构建前端页面并写入 `app-update.yml`。目标业务项目不需要自己配置 electron-builder。

## Vite 4 的 Terser 构建兼容

部分旧 Vite 4 项目将 `build.minify` 配置为 `terser`。Vite 4 会根据 CPU 数量并发创建 Terser Worker；CPU 核心较多、chunk 较多或可用内存较少时，构建可能在压缩阶段出现下面的错误：

```text
[vite:terser] EINVAL
at new Worker
at Worker._getAvailableWorker
```

Electron 工具已经统一处理这个兼容问题，不需要修改业务项目的 `vite.config.js`。以下两条构建路径会读取目标项目实际安装的 Vite 版本；检测到 Vite 4 时，只在构建子进程中限制可见 CPU，使 Terser 最多并发两个 Worker：

- `npm run start:latest -- <项目目录名>` 构建最新页面并打开业务应用。
- `npm run ui -- <项目目录名>` 打开可视化工具，自动识别目标项目使用 Vite 或 Webpack，并在生成资源或安装包时执行对应构建。

Vite 新版本和 Vue CLI 项目不会启用这项限制。兼容环境只存在于 Electron 启动的构建子进程中，构建结束后不会影响当前终端或系统设置。

如果电脑当前可用内存仍然不足，可以临时把 Vite 4 的 Terser 并发降为一个 Worker：

```powershell
$env:ELECTRON_VITE_CPU_LIMIT = '2'
npm run start:latest -- <项目目录名>
Remove-Item Env:ELECTRON_VITE_CPU_LIMIT
```

直接进入目标项目执行 `npm run build` 不会经过 Electron 兼容层。需要保留项目原有 Terser 配置时，应使用上面的 Electron 命令；完整故障处理步骤见 [README.md 的“常见失败处理”](README.md#常见失败处理)。

## 使用 header.vue

业务窗口默认使用 `frame: false`，因此必须提供自定义标题栏；如果改用 `frame: true`，可以删除自定义标题栏并使用系统标题栏。按目标项目框架复制对应源文件，不要混用：

| 目标项目 | 复制这份源文件 | 组件库 |
| --- | --- | --- |
| Vue 2 + Webpack / Vue CLI | [`vue-userList/src/header.vue`](vue-userList/src/header.vue) | Element UI |
| Vue 3 + Vite | [`injected-runtime/vue-userList/src/header.vue3.vue`](injected-runtime/vue-userList/src/header.vue3.vue)，示例见 [`vue3_demo_vite/src/header.vue`](vue3_demo_vite/src/header.vue) | Element Plus |

构建和临时注入会按项目框架直接选用上述文件，不再把 Vue 2 标题栏临时转换成 Vue 3。

### 接入步骤

1. 将对应版本的 `header.vue` 复制到目标项目的 `src` 目录。Vue 3 源文件复制后仍命名为 `header.vue`。
2. Vue 2 项目确认已安装并全局注册 Element UI；Vue 3 项目确认已安装 Element Plus 和 `@element-plus/icons-vue`。
3. 在根组件或布局中导入并使用 `headers`。
4. 把 `<headers />` 放在页面内容上方。
5. 保留 `.header` 的 `drag` 和按钮的 `.no-drag`。
6. 确认 Electron 加载的是目标项目自己的 `electron/preload.js`。

示例根组件：

```vue
<template>
  <div id="app">
    <headers />
    <router-view />
  </div>
</template>

<script>
import headers from './header.vue'

export default {
  // 注册 Electron 自定义标题栏组件。
  components: {
    headers,
  },
}
</script>
```

拖动样式：

```css
.header {
  -webkit-app-region: drag;
}

.no-drag {
  -webkit-app-region: no-drag;
}
```

`.header` 让空白区域可以拖动无边框窗口；`.no-drag` 让按钮继续接收点击。如果整个标题栏都不能拖动，检查 `drag`；如果按钮不能点击，检查 `.no-drag`。

### header.vue 的五个按钮

| 按钮 | 页面调用 | 主进程结果 |
| --- | --- | --- |
| 检查更新 | `electronApi.requestUpdateCheck()` | 手动检查业务应用更新 |
| 隐藏到托盘 | `versions.minimize(true)` | 调用 `window.hide()` |
| 最小化 | `versions.minimize(false)` | 调用 `window.minimize()` |
| 最大化或还原 | `versions.windowStatus()` | 在 `maximize()` 与 `restore()` 之间切换 |
| 关闭程序 | `versions.closeWin()` | 关闭业务窗口 |

组件中的 `windowStatus` 只用于切换按钮图标，实际窗口状态由主进程判断。

Vue 3 项目可直接使用 `script setup` 接入：

```vue
<template>
  <headers />
  <router-view />
</template>

<script setup>
import headers from '@/header.vue'
</script>
```

### 其他前端如何处理

未使用 Element UI / Element Plus 时，不要直接复制示例模板。使用项目自己的图标和组件库实现标题栏，只复用以下调用：

```js
// 隐藏到托盘。
window.versions.minimize(true)

// 最小化到任务栏。
window.versions.minimize(false)

// 最大化或还原。
window.versions.windowStatus()

// 关闭窗口。
window.versions.closeWin()

// 手动检查业务更新。
window.electronApi.requestUpdateCheck()
```

浏览器环境没有这些对象。需要同时支持浏览器预览时，先判断 `window.versions`，或只在 Electron 中显示窗口按钮。

## 业务页面可使用的接口

业务 [`electron/preload.js`](vue-userList/electron/preload.js) 暴露两组接口。

### window.versions

| 方法 | 作用 | 示例页面位置 |
| --- | --- | --- |
| `minimize(value)` | `true` 隐藏到托盘，`false` 最小化 | `header.vue` |
| `windowStatus()` | 最大化或还原 | `header.vue` |
| `closeWin()` | 关闭窗口 | `header.vue` |
| `wxBat()` | 执行随应用打包的 `微信多开.bat` | 登录页“打开微信” |
| `reveiveMessage()` | 窗口闪烁并显示系统通知 | 登录页“模拟消息推送” |
| `reveiveMessaged()` | 停止窗口闪烁 | 登录页“模拟消息已读” |

`reveiveMessage` 和 `reveiveMessaged` 是现有代码中的真实方法名。页面与 preload 必须保持相同拼写。

### window.electronApi

| 方法 | 作用 |
| --- | --- |
| `checkForUpdates()` | 查询主进程当前记录的更新信息 |
| `downloadProgress()` | 查询当前下载进度 |
| `requestUpdateCheck()` | 请求手动检查更新 |
| `requestUpdateDownload()` | 请求下载已经检查到的更新 |

业务页面只调用 preload 暴露的方法，不要直接引入 `electron` 或 `ipcRenderer`。

## 业务主进程提供的功能

示例 [`electron/main.js`](vue-userList/electron/main.js) 已实现：

- 创建 `1200 × 700`、最小 `760 × 520` 的无边框窗口。
- 加载安装包中的 `vue-dist/index.html`。
- 只允许单实例，第二次启动时恢复已有窗口。
- 外部 HTTP/HTTPS 链接交给系统浏览器。
- 创建“打开应用”和“退出”托盘菜单。
- 支持隐藏、最小化、最大化、还原和关闭。
- 支持系统通知和任务栏闪烁。
- 支持执行 `微信多开.bat`。
- 初始化业务自动更新。

删除某项页面功能时，可以同时删除对应 preload 方法和主进程监听；新增功能时也必须同时修改这两层。

## 可视化打包页面的功能

打包页面只在 Electron 中具备完整能力：

| 功能 | 使用结果 |
| --- | --- |
| 切换 Demo 1 / Demo 2 | 重新读取模板默认值和真实皮肤预览 |
| 修改产品信息 | 写入临时 NSIS 脚本和业务主程序版本资源 |
| 选择标题栏颜色 | 写入项目本机打包配置；表单内预览条即时展示效果，注入标题栏的开发窗口同步切换 |
| 编辑许可协议正文 / 上传 docx | 支持 10 MB 以内的 docx，导入后可继续使用富文本工具栏编辑；安装时以 RTF 显示标题、强调、颜色、字号、对齐、列表及基础表格，不保留图片和 Word 页面布局 |
| 选择四类背景 | 复制图片并修改临时皮肤 XML |
| 恢复模板默认 | 清除当前页面的自定义背景 |
| 查看轮播预览 | 对比安装首页、目录、完成和卸载页面 |
| 生成资源 | 导出 `app.7z` 和 `skin.zip` |
| 生成安装包 | 调用 NSIS，在工作台 `apps/electron/.nsis-output/<项目>/win/` 生成 `.exe` 和 `latest.yml` |
| 查看进度 | 接收主进程阶段、百分比和日志 |
| 复制日志 | 把当前日志写入系统剪贴板 |
| 清空日志 | 清空页面中的日志记录 |

同一时间只允许一个构建任务。每次构建使用系统临时目录，结束后自动删除临时文件。

### 标题栏颜色与安装速度

安装包配置「产品信息」区提供「标题栏颜色」取色器（预设色板，可恢复默认）。选色后表单内预览条即时展示实际效果；注入标题栏的开发窗口同步切换颜色。打包时颜色写入注入的标题栏源码，未选择时保持默认粉色。颜色只接受 hex 与 rgb(a) 格式，配置中的任意文本不会进入安装包样式。

安装包内嵌 7-Zip 25.01 解压器（按目标位数选 x64 或 x86），应用文件按分块存储压缩，安装时多线程并行解压：约 95 MB 安装内容的解压实测从约 38 秒降到约 5 秒，压缩包体积几乎不变。新版解压器目录缺失时自动回退旧版固实压缩与单线程解压。构建缓存记录压缩参数版本，参数变更后旧压缩包自动重建。

## 业务安装包字段如何生效

| 页面字段 | 最终写入位置 |
| --- | --- |
| 产品名称 | NSIS 安装界面、主程序文件名和 EXE 版本资源 |
| 产品版本 | NSIS 四段版本、EXE 文件版本；同时转换为三段更新版本 |
| 发布者 | NSIS 发布者和 EXE `CompanyName` |
| 法律声明 | EXE `LegalCopyright` |
| 标题栏颜色 | 注入标题栏源码的背景色声明，未选择时保持默认粉色 |
| 卸载注册键 | NSIS `PRODUCT_PATHNAME` |
| 安装目录名称 | NSIS `INSTALL_APPEND_PATH` |
| 默认安装路径 | 临时 NSIS 公共脚本中的初始安装路径 |
| 许可协议文字 | 安装页面协议控件文本 |
| 许可协议正文 | 临时 `licence.rtf` |
| 安装包文件名 | NSIS `OutFile` 和 `latest.yml` 文件引用 |
| 页面背景 | 临时皮肤目录和对应 XML 背景引用 |

安装程序图标、卸载图标和业务主程序的最终 EXE 图标来自所选 NSIS 模板。`npm run electron:ui` 的运行程序、任务栏和托盘使用 `apps/electron/icon/icon.ico`。

## 两套自动更新不要混淆

### 业务应用更新

使用目标项目中的：

```text
electron/auto-update.js
electron/update-config.js
```

业务应用安装后启动时自动检查，也可以由 `header.vue` 手动触发。Windows 更新文件为 `.exe` 和 `latest.yml`。

同一项目工作区使用按绝对路径生成的固定 `workspaceId`。产品名称、安装包名称、安装目录和其他安装信息变化不会改变应用归属；移动工作区到其他路径会视为新的工作区。标识同时写入应用配置、`latest.yml`、注册表和安装目录中的 `workspace-install.ini`，更新检查和安装覆盖都会校验，禁止跨工作区更新。

缺少标识的旧安装不能自动更新，也不能直接覆盖。首次采用此规则时，需要先卸载旧版本（按需保留数据）或选择空目录安装带标识的新包，之后才能进行同工作区更新。下载达到 100% 后显示准备安装状态，完成校验和落盘后才显示安装按钮。

### 可视化工具更新

使用根目录中的：

```text
auto-update.js
electron-builder.json 的 publish 配置
```

它更新的是打包工具本身，与业务应用更新仓库无关。根目录 `dev-update.yml` 只提供当前开发配置中的通用更新地址。

## 已安装打包工具的边界

源码模式根据命令中的项目名读取 `apps/electron/<项目名>`，可以打包 Vite 或 Vue CLI 项目。

为了控制安装后体积，正式安装包不再内置 NSIS 工具链、两套皮肤和业务示例。需要这些能力时，先生成并安装对应的离线资源包：

```powershell
npm --prefix apps/electron run resources:pack
```

资源包分为 `nsis-toolchain`、`nsis-templates` 和 `business-sample`。主进程会校验 `manifest.json` 中每个文件的大小和 SHA-256，再原子安装到用户数据目录。删除或升级主程序不会把令牌、构建历史、资源包写回安装目录。

已安装工具打包任意本地业务项目时，优先使用该项目自身的 `electron/` 运行文件；只有 `--business` 示例模式需要 `business-sample` 资源包。

## Electron 44、安全与发布能力

- Electron 固定为 `44.0.0`，打包后启用 ASAR 完整性、禁用 `RunAsNode`、`NODE_OPTIONS` 和调试参数 Fuse。
- 本地页面使用 `workbench://app/`，默认拒绝页面权限，IPC 仅接受当前工作台窗口请求。
- 生产环境为单实例；凭据通过 `safeStorage` 加密，旧凭据首次读取后自动迁移。
- 更新支持 `stable`、`beta`、`dev` 三个通道、灰度比例、差分下载和连续失败暂停。
- 历史回退会复制并重新校验产物，再从独立目录实际发布；不会直接修改历史文件。
- 便携版从已生成的解包目录导出，自动排除 `.electron-data`、用户数据、日志和缓存。
- CI 生成 Windows、macOS、Linux 描述符，本机状态文件固定写入工作台 `apps/electron/.nsis-output/<项目>/ci-status/`。
- 体积预算可分别限制安装后总量、资源、原生模块、最大单文件和相对上一版本增量。

## 当前限制

- 生成安装包后会尝试用 `signtool` 签名；证书密码只读环境变量。不会解压或启动安装后的业务程序。
- 源码指纹未变化时会跳过依赖检查和业务页面构建，只重打 NSIS。
- 可视化业务安装包生成只支持 Windows NSIS。
- 自动更新不再上传 Gitee 发行版。未填写更新地址时使用本机本地更新目录；填写地址后请自行把 `latest.yml` 和安装包放到该目录。
- macOS 构建须在 macOS 系统上执行；图标 `icon/icon.icns` 由构建准备阶段自动生成，缺失或损坏时会根据项目图片重建。
- 浏览器预览没有 Electron 文件选择、窗口控制和 NSIS 构建能力。
- 示例业务页面中的登录、注册、消息和微信按钮主要用于演示 Electron 接口，不代表完整业务系统。
- 应用程序菜单中的“打开”“保存”等部分项目是 Electron 演示项，不参与业务打包流程。

## 文件修改索引

| 想修改什么 | 修改文件 |
| --- | --- |
| 默认业务项目 | `project-config.js` |
| NSIS 主页面与工作台抽屉 | `vue3-frontend/src/views/build-workbench.vue` |
| 项目识别与 NSIS 默认值合并 | `vue3-frontend/src/utils/project-config-merge.ts` |
| 工作台主进程服务 | `workbench/` |
| 两套 NSIS 默认值 | `nsis-builder.js` |
| 安装背景替换规则 | `nsis-skin.js` |
| Windows 图标生成规则 | `windows-icon.js` |
| 可视化工具窗口和安全配置 | 根目录 `main.js`、`preload.js` |
| 业务窗口、托盘和通知 | 业务项目 `electron/main.js` |
| 业务页面接口 | 业务项目 `electron/preload.js` |
| 业务更新交互 | 业务项目 `electron/auto-update.js` |
| 业务更新地址 | 业务项目 `electron/update-config.js` |
| 业务更新地址和工作区身份 | `update-feed.js`、`nsis/runtime-inject.js` |
| 可视化工具安装信息 | `electron-builder.json` |

## 聊天桌面端数据存储（双模式）与设置

对话工作台安装版（`npm run build:chat:win` 打包，入口 `chat/main.js`）的数据目录按双模式自动判定：

- **绿色模式**：安装目录可写（如用户自选的 `D:\Apps\...`）时，会话、记忆与偏好存放在程序旁 `chat-data\`，删除文件夹即彻底卸载。
- **回退模式**：装在 `C:\Program Files\` 等只读位置时，自动退回系统用户数据目录 `<userData>\chat-data\`。
- **用户指定**：设置页「更换数据目录」选择新目录后，主进程搬移全部会话文件并把选择记录在 `<默认 userData>\chat-data-root.json`，之后每次启动优先使用该目录。
- **存储边界**：桌面端只读写文件缓存，不再访问或迁移浏览器 IndexedDB。
- **开发模式**（`npm run electron:chat` / `npm run electron` / `npm run start:all`，vue + electron + nestJS 链路）与安装版行为一致：聊天页运行在 Electron 窗口内，`window.chatCache` 存在，数据默认使用项目内 `.chat-data\` 文件缓存；只有纯浏览器打开网页版时才使用 IndexedDB。

内置后端通过 `CHAT_DATA_DIRECTORY` 与渲染端共用同一数据目录，工作区桥接持久化文件也存放在其中。
