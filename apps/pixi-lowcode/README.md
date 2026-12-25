# 帧演工坊（pixi-lowcode）

基于 PixiJS 的可视化演示低代码工坊，面向教学课件、功能演示与内容汇报。编辑器负责创作，产出的项目可以一键导出为**单个离线 HTML 文件**：播放运行时、页面数据与内联素材全部打包在文件内，双击即可播放，不需要服务器或网络。

## 功能特性

### 项目与首页
- 二十套内置模板（教学课件 11 套、功能演示 5 套、内容汇报 4 套），每套 10～11 页，均配有分页时间标注的教师/演讲备注、原创示意素材与提示音，并大量使用动态文本、滑块、步骤条、连线配对、拖拽排序、填空、条件分支等互动能力：
  - 教学课件（11 套）：`勾股定理：直角三角形三边的关系`（10 页，兼功能示例，覆盖 20 类节点、15 种交互动作与 6 组动画预设，含数学史与分层闯关）、`光合作用：把阳光变成养分`（11 页）、`山居秋暝：在王维的诗里看见一幅画`（11 页）、`At the Airport：机场出行英语情景课`（11 页）、`探究凸透镜成像规律`（11 页）、`丝绸之路：一条路，连接东西方`（11 页）、`水循环：一滴水的环球旅行`（11 页）、`酸碱中和反应探究`（10 页）、`分数的初步认识`（10 页）、`火场逃生：校园消防安全情景课`（11 页）、`Python 入门：条件与循环`（11 页）。
  - 功能演示（5 套）：`FlowPilot 产品功能演示`（11 页）、`项目交付 SOP：从签约到验收的 7 步`（10 页）、`FlowPilot 快速上手：30 分钟落地第一个项目`（10 页）、`编辑器新手引导：5 步做出第一个演示`（10 页）、`组件奇境：21 类节点与交互动效体验馆`（11 页）。
  - 内容汇报（4 套）：`2026 年度业务复盘`（11 页）、`Pulse 3.0 产品更新与运营数据大屏`（11 页）、`2026 新茶饮消费趋势调研`（11 页）、`星火计划：A 轮融资路演`（11 页）。
- 支持新建空白项目、从模板创建、复制项目、删除项目、导入/导出项目 JSON（`.plc.json`），首页支持选择文件或拖放导入；项目自动保存（防抖 700ms）并保留已保存/保存中状态提示：桌面端与开发模式写入本地文件，纯浏览器访问回退到 IndexedDB。
- 本地文件存储：桌面端（Electron）与开发服务器把项目、历史版本、我的模板与我的组件以 JSON 文件保存在数据目录；首页导航「数据存储」可查看当前存储模式、数据目录、项目数/历史版本数/占用空间，桌面端支持打开目录与更换数据目录（自动迁移数据并重新加载页面）；首次启用文件存储时会把旧 localStorage 中的模板与组件迁移到文件。
- 项目设置：项目名称与简介、画布尺寸（16:9 演示 1920×1080、16:9 轻量 1280×720、4:3 课件 1024×768、9:16 竖屏 1080×1920 或自定义）、默认页面过渡、全局变量。

### 画布与编辑
- PixiJS 渲染的画布：滚轮缩放、空格/中键拖动平移、适应窗口、缩放百分比。
- 选择与变换：点击选中、Shift 多选、框选、8 向缩放手柄、旋转手柄、拖动吸附与参考线、方向键微调（Shift 加大步长）。
- 文本可双击在画布上直接编辑，或在右侧属性面板修改。
- 左侧面板：页面（缩略图、重命名、上移/下移、复制、删除）、图层（分组展开、层级顺序、显隐、锁定）、素材（图片/音频上传、拖入画布、试听、删除）。
- 模板库与预览详情：首页支持按分类与学段筛选、关键词搜索；每张模板卡片提供「预览详情」，可查看逐页缩略图、可编辑元素、互动点、动画片段、节点类型与内嵌素材统计，再一键使用模板。
- 页面版式与我的模板：页面面板提供 16 套内置版式（封面、议程目录、双栏对比、三步时间线、随堂测验、数据看板、课堂小结、结束页、图文案例、金句引用、活动任务、现场投票、讲师介绍、章节过渡、数据来源、互动讨论），可用于新建页面或把版式插入当前页；当前页可保存为「我的模板」并持久化到本地（文件模式写入 `page-templates.json`，浏览器模式写入 localStorage），供后续新建、插入与删除。
- 查找与替换：`Ctrl / Cmd + F` 打开查找与替换弹窗，在整个项目中搜索页面与节点文本，支持大小写敏感、结果定位、单条替换与全部替换。
- 多选操作：六向对齐、水平/垂直等距分布、编组（Ctrl+G）/取消编组、复制、删除；支持跨页面复制粘贴节点，保留动画片段与交互绑定。
- 我的组件：左侧「组件」面板内置 5 个可直接插入的示例组件（数据指标卡、图文信息卡、章节标题条、四步流程条、金句引用卡），自带入场动画与可点击交互；也可以把当前选中的单个或多个顶层元素保存为可复用组件（持久化到本地文件或浏览器本地存储），刷新后仍可一键插入到任意页面并自动重映射内部引用；再次点击删除按钮确认后移除。
- 历史版本与备份：顶栏「历史版本与备份」支持手动保存版本、首次打开与编辑时自动生成基线/周期快照（最多保留 20 个），可一键恢复（恢复前自动备份当前状态）、删除版本，以及导出当前项目为 JSON 备份文件、从备份文件覆盖恢复。
- 模板快速改造：顶栏「模板快速改造」集中列出所有页面的文字节点（含分组子节点）与图表/表格节点，支持草稿式编辑、用项目名一键替换封面标题、一次应用全部修改并可整体撤销，也可直接跳转到数据导入弹窗替换图表/表格数据。
- 完整撤销/重做栈；快捷键可在编辑器顶栏中部 `?` 中查看。首页导航与编辑器顶栏「使用帮助」（或 `F1`）提供应用内帮助中心，按快速开始、模板与布局、编辑技巧、交互与动画、导出与播放、常见问题六个主题讲解全部功能。

### 节点类型（21 类）
文字、形状（矩形/圆角矩形/椭圆/三角形/菱形/星形/多边形/直线/箭头/气泡/燕尾形 11 种）、图片、图标（内置 106 个矢量图标、8 个分类）、按钮、数据图表（柱状/条形/折线/面积/饼图/环形图/雷达图/散点图）、表格、进度条、热点、翻转卡片、选择题、标签页、计时器（倒计时/秒表）、粒子特效（礼花/星光/雪花/上升气泡/萤火虫）、分组、步骤条、滑块、代码块、填空题、拖拽排序、连线配对。

每个节点都可配置位置、尺寸、旋转、缩放、不透明度、混合模式、阴影、滤镜（模糊/亮度/饱和度/色相）、显隐与锁定；各类型有对应的属性面板（文字排版与数字计数器、表格行列、测验选项与变量、标签页项、图表系列等）。步骤条、滑块、填空题、拖拽排序、连线配对等互动题型支持绑定变量并读取/写入作答状态；代码块支持语言、文件名、行号与高亮行；文本节点支持 `{{ 变量 }}` 动态文本、表达式与默认值管道，随变量变化实时刷新。

表格与图表属性面板提供「导入数据」：可从 Excel 复制粘贴或读取 CSV / TSV / TXT 文本，自动识别分隔符、引号、表头与列类型，将数据转为表格节点内容或图表数据系列。

### 动画与时间线
- 48 个动画预设，分为入场（13）、强调（8）、悬停（4）、退出（8）、循环（7）、特色（8）六组，可按节点类型与形状筛选。
- 自定义关键帧片段：每个片段最多 12 个关键帧，可配置任意可动画属性。
- 可动画属性：位置、旋转、倾斜、模糊、色相为叠加型；缩放、不透明度、亮度、饱和度为乘积型；进度、计数进度、擦除进度为 0..1 比例型。
- 片段触发方式：入场（`enter`）、点击（`click`）、悬停（`hover`）、手动（`manual`）；入场片段的开始模式支持 `delay`（延迟）、`afterPrev`（上一段结束后）、`withPrev`（与上一段同时）；支持时长、缓动（16 种）、重复次数（`-1` 为无限循环）、往返（yoyo）。
- 底部时间线面板：按节点展示入场片段在时间轴上的位置，支持播放、暂停、停止、在时间轨上拖拽定位；入场片段可左右拖动调整延迟、拖动右侧手柄调整时长（拖动期间冻结时间比例，一次拖动记为一步撤销）；触发式片段在下方单独列出，点击即可在画布上预览该片段。
- 关键帧时间线：动画面板按 0%–100% 时间刻度展示关键帧标记，支持直接拖动标记或用方向键微调（普通 0.01、Shift 0.05），点击空白处按位置添加关键帧（上限 12 帧）；选择缓动时实时绘制对应缓动曲线预览。
- 场景增量刷新：编辑器舞台对比页面快照，几何/显隐等变化只刷新对应节点，仅在文本、背景或结构变化时重建整页场景；画布初始化前检测 WebGL 能力，并在 WebGL 上下文丢失时展示等待恢复遮罩、恢复后自动重建渲染。

### 交互
- 事件：节点支持点击、双击、移入、移出、按下、抬起；页面支持进入、离开、背景点击、按键（`keyDown`）。
- 动作：13 种基础动作——跳转页面（默认/指定过渡，或重建当前页）、显示/隐藏/切换节点（可带显示过渡效果）、播放/停止动画片段、设置变量、播放/停止音频、打开链接、进入/退出全屏、重新开始、重置当前页；另支持等待（`wait`，暂停指定毫秒后继续后续动作）与条件分支（`branch`，按条件执行 `then` / `else` 子动作，子动作可嵌套）。
- 每条交互可配置启用开关与条件（变量 + 运算符 + 值），支持按顺序执行多个动作。

### 预览、导出与播放
- 演示预览弹窗与导出 HTML 使用同一套播放运行时，所见即所得；Esc 退出预览。
- 导出为独立 HTML：导出对话框提供页面标题、显示控制条、启用键盘操作、顶部进度条、末页循环、包含演讲者备注等选项，改动即时重新生成；支持内嵌 iframe 预览、新窗口打开与下载。
- 导出增强：对话框实时展示导出体积分析（总计与运行时、项目数据、图片、音频、其他开销拆分，并统计素材引用情况），对导出文件过大、单个素材过大、音频总体过大等情况给出警告；提供 iframe 嵌入代码生成（可配置 HTML 地址与宽高，自动限制在 160–3840 × 90–2160 范围内）与一键复制。
- 更多导出格式：PDF 导出在新窗口生成按画布比例排版的打印页（每页离屏渲染为 PNG，自动触发打印对话框，可另存为 PDF）；PNG 导出按页输出 1600 像素宽的高清图片并依次下载。
- 导出文件为单个 HTML：内联播放运行时、`pixi-lowcode/v1` 项目 JSON 与内联的 Base64 素材，无任何外部链接。
- 播放器能力：上一页/下一页/目录/重新开始/备注/静音/全屏控制条、键盘操作（方向键、空格、PageUp/PageDown、Home/End、F 全屏、N 备注、P 演讲者视图、A 标注、L 激光笔、B 黑屏、W 白屏）、触摸左右滑动翻页、13 种页面转场选项（淡入淡出、左右上下滑动、推入、缩放、翻转、擦除、圆形展开 `circle`、百叶窗 `blinds`、立方翻转 `cube` 与无过渡）、热点点击提示、翻转卡片、选择题即时/提交判题与变量记分、填空题、拖拽排序、连线配对、步骤条、滑块、代码块、计时器、标签页、粒子特效、动态文本、页面旁白与自动播放、目录跳转、空闲隐藏控制条等。
- 演讲者视图：按 `P` 或在控制条点击演讲者按钮打开独立窗口，展示当前页/下一页缩略预览、本页与下一页备注、演讲计时器（开始/暂停/继续/重置）及翻页控制；主窗口与演讲者窗口双向同步页码与状态，并支持在演讲者窗口使用方向键、PageUp/PageDown 控制翻页。
- 标注与激光笔：按 `A` 打开标注工具条，支持画笔（多色、撤销、清空、Ctrl+Z 撤销最后一笔）与激光笔（`L` 直接进入），笔迹在翻页、重置或退出时自动清除；按 `B` / `W` 切换黑屏与白屏，任意键或点击返回；标注与空白屏均位于缩放后的舞台坐标系内。
- 兼容性与可访问性：播放器启动前检测 WebGL 支持并给出可操作的失败说明，运行中 WebGL 上下文丢失时展示等待恢复遮罩并自动恢复；尊重系统 `prefers-reduced-motion`（跳过转场并立即完成入场、显隐、特效与翻卡等动画）；图片节点支持替代文本 `alt`，播放器维护读屏状态与当前页面内容摘要（含动态文本变量求值结果、显隐动作结果、题目判题反馈与标签页当前项），并支持键盘焦点可见样式。

## 快速开始

要求 Node.js 22.12 或更高版本；运行单元测试需要 Node.js 24（使用原生 TypeScript 类型擦除与 `module.registerHooks`）。

```powershell
# 安装依赖
npm install

# 启动编辑器开发服务器（固定端口 33090，不会自动换端口；项目数据写入项目内 .pixi-data 目录）
npm run dev

# 类型检查并构建（含独立播放运行时）
npm run build

# 预览生产构建（固定端口 33091）
npm run preview

# 启动 Electron 桌面端开发窗口（自动启动 33090 开发服务器并加载桌面端文件存储桥接）
npm run electron:dev

# 打包桌面端安装包（先执行生产构建，再调用 electron-builder 输出到 exe-dist）
npm run electron:build

# 重新生成应用图标（桌面端图标与网页 favicon）
npm run icon

# 运行单元测试
npm test

# 运行 Playwright 端到端回归测试（使用本机 Chrome，自动以 e2e 模式启动 33090 开发服务器）
npm run test:e2e
```

开发地址为 `http://127.0.0.1:33090`，生产预览地址为 `http://127.0.0.1:33091`。本仓库约定不使用 `517` 开头的端口。

`npm run dev` 与 `npm run build` 会先执行 `scripts/build-runtime.mjs`，把 `src/runtime/*` 构建为独立脚本 `public/runtime/pixi-lowcode-runtime.js`（构建产物，不入库），供导出 HTML 时内联。

`npm run electron:dev` 与 `npm run electron:build` 依赖 Electron 与 electron-builder：优先使用本应用 `node_modules` 中的版本，未安装时自动复用同级 `apps/electron/node_modules` 中已安装的版本，无需重复下载；打包时若找到已解包的 Electron 发行目录，会通过 `electronDist` 直接复用，不重新下载 Electron 压缩包。`npm run test:e2e` 每次都会以 `--mode e2e` 独立启动开发服务器（该模式不挂载本地文件存储接口，保证用例从干净的浏览器存储开始），运行前请先关闭占用 33090 端口的普通 `npm run dev` 窗口；桌面端用例会在缺少 Electron 可执行文件时自动跳过。

应用图标由 `scripts/generate-icon.mjs` 程序化绘制，无需外部素材：输出 `build/icon.png`（512×512 主图标）、`build/icon.ico`（16 / 24 / 32 / 48 / 64 / 128 / 256 多尺寸 Windows 图标）与 `public/favicon.png`（网页图标，复制到构建产物根目录供 `index.html` 引用）。`npm run electron:dev` 与 `npm run electron:build` 启动前会自动重新生成；`electron-builder.json` 将 `build/icon.ico` 用于 Windows 窗口、安装包、卸载器与快捷方式图标，macOS / Linux 打包使用 `build/icon.png`，主进程创建窗口时亦以同一图标作为窗口与任务栏图标。修改图标样式后执行 `npm run icon` 即可同步更新全部产物。

## 本地文件存储

编辑器在三种存储模式间自动选择，无需手动切换：

| 运行方式 | 存储模式 | 保存位置 |
| --- | --- | --- |
| Electron 桌面端（`npm run electron:dev` 或安装包） | 桌面端本地文件存储 | 解析出的数据目录（见下方规则），由主进程读写 |
| 浏览器访问开发服务器（`npm run dev`，非 e2e 模式） | 开发服务器本地文件存储 | 应用目录下 `.pixi-data/`，通过 `/__dev/pixi-storage/*` 接口读写 |
| 浏览器访问生产构建 / 静态部署 | 浏览器本地存储（回退） | IndexedDB（项目与历史版本）+ localStorage（我的模板与我的组件） |

桌面端数据目录解析顺序（`electron/file-store.cjs` 的 `resolveDataDirectory`）：

1. 环境变量 `PIXI_ELECTRON_DATA_DIR`（用于测试与便携启动）；
2. 用户在「数据存储」中更换过目录时，读取 `<userData>/pixi-data-root.json` 中记录的目录；
3. 开发版使用应用目录下的 `.pixi-data/`；
4. 安装版优先使用程序所在目录的 `data/pixi-lowcode-data/`（可写即绿色模式，便携免安装）；安装目录只读（如 Program Files）时回退到系统用户数据目录下的 `pixi-lowcode-data/`。

数据目录结构：

```text
<数据目录>/
├─ projects/<projectId>/
│  ├─ project.json               完整项目（含内嵌图片与音频素材）
│  └─ versions/<versionId>.json  历史版本快照
├─ page-templates.json           我的模板列表
└─ component-snippets.json       我的组件列表
```

- 写入采用同目录临时文件 + `rename` 原子替换，同一进程内按串行队列执行；项目与版本标识只允许字母、数字、下划线与连字符，防止路径穿越；单个损坏的项目或版本文件在列表读取时会被跳过，不阻断其他数据。
- 开发服务器的 `/__dev/pixi-storage/*` 接口只接受本机回环 Host、同源 Origin（或 `Sec-Fetch-Site: same-origin`）、自定义请求头 `X-Pixi-Storage` 与 `application/json` 内容类型，并拒绝预检请求，避免跨站页面或 DNS 重绑定读写 `.pixi-data`。
- 桌面端启动时由 preload 注入 `window.pixiDesktop.storage` 桥接，渲染层通过 IPC 调用主进程；主进程在窗口关闭、退出（含 macOS `Cmd+Q`、Windows 关机/注销 `query-session-end`）以及拦截 `Ctrl / Cmd + R`、`F5` 刷新前，会向渲染层发起落盘握手，等待编辑器保存循环写完进行中的保存与保存期间产生的修改、模板写入队列完成，以及进行中的数据目录迁移结束（渲染层应答最长等待 5 秒），避免最后编辑内容丢失。
- 首页导航「数据存储」弹窗展示当前存储模式、数据目录、项目数量、历史版本与占用空间；桌面端可「打开目录」与「更换数据目录」——更换前校验目标可写、目标不能是当前目录的别名/子目录/上级目录且不能已包含项目或模板数据，随后先暂存到目标目录内的临时文件夹，再在同卷内切换到最终位置；中途失败会把已移动条目回滚到原目录，成功后切换根目录、清理旧目录并记录到设置文件，最后重新加载页面。
- 打包后主进程注册 `pixi://app/` 自定义协议提供 `dist/` 静态文件（支持 `fetch` 读取运行时脚本与单页回退），页面导航限制在应用内，`http/https/mailto/tel` 外部链接交给系统浏览器或邮件客户端打开；允许导出 PDF 打印页、演讲者视图与导出结果新窗口等应用内弹窗（子窗口使用隔离沙箱配置且限制导航）。NSIS 安装包通过 `electron/installer.nsh` 自定义卸载清理逻辑，升级或卸载时保留安装目录下的 `data` 目录，避免绿色模式数据被删除。
- 浏览器模式仅在桌面端桥接不可用或未启用开发存储接口时使用，数据结构与文件存储一致，导出/导入 `.plc.json` 可在三种模式间迁移项目。

## 目录结构

```text
apps/pixi-lowcode/
├─ electron/
│  ├─ file-store.cjs             本地文件存储核心（目录解析、原子写入、串行队列、数据搬迁）
│  ├─ dev-middleware.cjs         Vite 开发服务器本地存储中间件（/__dev/pixi-storage/*）
│  ├─ main.cjs                   Electron 主进程（窗口、IPC、pixi:// 协议、落盘握手）
│  ├─ preload.cjs                预加载脚本（window.pixiDesktop.storage 桥接）
│  ├─ installer.nsh              NSIS 卸载/升级清理脚本（保留 data 数据目录）
│  └─ electron-builder.json      桌面端打包配置（NSIS / DMG / tar.gz）
├─ scripts/
│  ├─ build-runtime.mjs          构建导出用独立播放运行时
│  ├─ generate-icon.mjs          程序化生成应用图标（build/icon.png、build/icon.ico、public/favicon.png）
│  ├─ electron-dev.mjs           启动开发服务器与 Electron 桌面窗口
│  └─ electron-build.mjs         生产构建并调用 electron-builder 打包
├─ build/
│  ├─ icon.png                   512×512 应用主图标（macOS / Linux 打包与窗口图标）
│  └─ icon.ico                   多尺寸 Windows 图标（窗口、安装包、卸载器与快捷方式）
├─ public/
│  ├─ favicon.png                网页图标（由图标脚本生成）
│  └─ runtime/                   运行时构建输出（git 忽略）
├─ src/
│  ├─ shared/                    纯数据层：类型、默认值、校验、动画求值、预设、节点操作、颜色、图标、导出模板、转场选项、无障碍文本、变量引用重映射、素材引用
│  ├─ runtime/                   播放运行时：页面场景、节点视图、动画调度、播放器、标注、演讲者视图、页面栅格化、导出入口
│  ├─ templates/                 二十套内置模板、元信息（meta）、按需加载器（loaders）、构建辅助与内嵌素材工厂（assets）
│  ├─ lib/                       编辑器辅助：画布几何、编辑器舞台、场景差异、我的组件与示例组件预设、我的模板、导出增强、页面版式、版本存储、缩略图、选区、本地存储与文件后端适配、落盘任务登记、弹窗焦点管理、表单字段标签、变量引用重映射
│  ├─ stores/                    Pinia：editor（编辑状态与操作）、projects（项目库）、toast
│  ├─ components/
│  │  ├─ editor/                 编辑器：顶栏、工具栏、左侧面板、画布、时间线、右侧检查器
│  │  │  └─ inspector/           节点属性、页面属性、动画面板、缓动曲线预览、交互动画编辑器与各节点字段
│  │  ├─ ui/                     通用输入控件（颜色、数字、文本、下拉、开关、分段、填充）
│  │  └─ *Dialog/Modal.vue       设置、快捷键、使用帮助、数据存储、预览、导出、数据导入、页面版式、查找替换、历史版本、模板快速改造等弹窗
│  ├─ views/                     首页 HomeView、编辑器 EditorView
│  ├─ styles/                    全局样式与设计变量
│  ├─ router.ts                  路由（hash 模式：`/` 与 `/editor/:id`）
│  └─ main.ts                    入口（先初始化存储后端再挂载应用）
├─ e2e/                          Playwright 端到端回归用例（运行时、编辑器、导出、兼容性、内容、数据存储）
├─ tests/                        单元测试与测试模块解析钩子
├─ playwright.config.ts          端到端测试配置（本机 Chrome，以 e2e 模式独立启动开发服务器）
├─ index.html
├─ vite.config.ts                编辑器开发/构建配置（开发模式挂载本地文件存储中间件）
├─ vite.runtime.config.ts        独立运行时构建配置（仅打包 WebGL 渲染路径）
└─ tsconfig.json
```

## 数据格式

项目数据结构版本为 `pixi-lowcode/v1`，顶层字段：

```text
Project
├─ schema: 'pixi-lowcode/v1'
├─ id, name, description, createdAt, updatedAt, templateId?
├─ canvas: { width, height }
├─ variables: { id, name, initial }[]
├─ assets: { id, name, kind: 'image' | 'audio', mime, dataUrl, width?, height?, size? }[]
├─ settings: { defaultTransition: { type, duration, easing } }
└─ pages: Page[]
   ├─ id, name
   ├─ background: 纯色 | 渐变（角度/双色）| 图片（适配/底色）+ 遮罩
   ├─ transition: { type, duration, easing }
   ├─ notes（演讲者备注）, autoAdvanceSec（自动翻页秒数，0 关闭）
   ├─ narration: { assetId, autoplay, loop } | null（页面旁白）
   ├─ interactions: Interaction[]
   └─ nodes: SceneNode[]（可嵌套分组）
      ├─ id, type, name, x, y, width, height, rotation, scaleX, scaleY, opacity, visible, locked
      ├─ blendMode, shadow?, filters?（模糊/亮度/饱和度/色相）
      ├─ 类型专属字段
      ├─ animations: AnimationClip[]（trigger / startMode / delay / duration / easing / repeat / yoyo / keyframes）
      └─ interactions: Interaction[]
```

- 导入与加载均经过 `src/shared/validation.ts` 的 `normalizeProject`：补全默认值、限制数值范围、过滤非法枚举与非法引用、去重节点 ID、拦截危险链接（`javascript:` 等），保证容错且结果稳定。
- 项目导出 JSON 使用同一结构，可直接重新导入。

### 本地文件与数据目录

文件存储模式下（桌面端与开发模式），各数据的文件格式如下，均为 UTF-8 JSON，写入前深拷贝为纯数据：

```text
projects/<projectId>/project.json       Project（与导出 JSON 相同的 pixi-lowcode/v1 结构）
projects/<projectId>/versions/<vid>.json { id, projectId, createdAt, label, project }
page-templates.json                     SavedPageTemplate[]：{ id, name, createdAt, page: { name, background, transition, nodes }, variables, assets? }
component-snippets.json                 SavedComponent[]：{ id, name, createdAt, width, height, nodes, assets? }
<userData>/pixi-data-root.json          { directory }（桌面端用户更换数据目录后的记录文件）
```

- 我的模板与我的组件在 `main.ts` 初始化阶段整体读入内存缓存，保存/删除同步更新缓存并异步入队写回文件（串行队列，单次失败通过轻提示告知且不阻断后续写入）；等待写入完成的时机包括桌面端页面关闭/刷新前的落盘握手与更换数据目录前，浏览器开发模式下写入请求会立即排队发送。
- 文件不存在时视作空列表启动；首次在文件模式下启动且旧 localStorage 中存在模板或组件数据时，会自动迁移到文件并移除旧 localStorage 键。若启动读取 `page-templates.json` 或 `component-snippets.json` 失败（文件损坏或被占用），本次会话会暂停该类型的写回并提示错误，避免用空缓存覆盖原文件。

### 导出的独立 HTML

`buildExportHtml` 生成的文件结构高度自包含：

```text
<!doctype html>
├─ <head> 内联样式（播放器与页面基础样式）
├─ <body>
│  ├─ <div id="plc-root"></div>
│  ├─ <script id="plc-project" type="application/json">…项目 JSON（转义脚本结束标记）…</script>
│  ├─ <script id="plc-options">…播放选项…</script>
│  ├─ <script>…内联播放运行时（window.PixiLowcode）…</script>
│  └─ <script>window.PixiLowcode.boot()</script>
```

字体使用系统字体栈，图标为内置矢量路径，图片与音频以 Base64 内嵌，不引用任何外部资源。

## 架构说明

- **编辑器与播放共用动画求值**：`src/shared/animation.ts` 提供关键帧插值、片段求值与属性合成（叠加/乘积/比例）。编辑器的 `EditorStage`、时间线与播放器的 `PageAnimator` 使用同一套求值与入场排布逻辑，保证时间线拖拽、片段预览与最终播放一致。
- **播放器独立于 Vue**：`src/runtime/` 只依赖 PixiJS 与 `src/shared`，编辑器预览弹窗直接挂载 `PresentationPlayer`；导出时同一份源码经 `vite.runtime.config.ts` 打成 IIFE 并内联进 HTML。
- **编辑器状态与渲染分离**：PixiJS 显示对象保存在 `EditorStage` 类中，不进入 Vue 响应式系统；Pinia 的 `editor` store 以 `project` 响应式对象配合 `contentVersion` 计数驱动舞台重建，拖拽期间直接更新节点并调用舞台局部刷新，手势结束后再写入撤销栈。
- **撤销/重做**：每次修改快照项目 JSON 入栈（同类连续编辑按标签合并），拖拽手势结束时比较快照决定是否入栈。
- **存储抽象**：`src/lib/storage.ts` 保持原有 `listProjects / getProject / putProject / deleteProject` 与版本读写接口不变；启动时 `initStorage()` 按「桌面端 `window.pixiDesktop.storage` → 开发服务 `/__dev/pixi-storage/info` → 浏览器」顺序检测，有文件后端时把项目与版本请求转发到 `fileBackend.ts`，否则沿用 IndexedDB；`snippets.ts` 与 `componentSnippets.ts` 在文件模式下使用 `primeSaved*` 注入的内存缓存，浏览器模式仍读写 localStorage。共用的文件存储核心 `electron/file-store.cjs` 由 Electron 主进程与 Vite 开发中间件共同加载，保证两种入口读写格式一致。
- **关闭前落盘**：`src/lib/flushRegistry.ts` 让编辑视图登记 `flushSave` 任务；根组件 `App.vue` 在桌面端注册 preload 的 `onFlush` 回调，依次等待编辑保存与模板写入队列后回传主进程，主进程在窗口关闭、退出和刷新快捷键前最多等待 5 秒。

## 单元测试

```powershell
npm test
```

测试使用 Node 原生测试运行器，`tests/register-alias.mjs` 提供 `@/` 别名与无扩展名相对导入解析。单元测试覆盖纯逻辑模块（`src/shared`、`src/lib/geometry`、`src/lib/selection`、`src/lib/thumb`、`src/lib/snippets`、`src/lib/componentSnippets`、`src/lib/exportExtras`、`src/lib/sceneDiff`、`src/templates`），以及素材引用重映射与模板素材快照、变量重命名/删除引用清理、分组世界坐标换算、缩放命中与缩略图分组定位等回归用例（`tests/improvements.test.ts`、`tests/assetReferences.test.ts`、`tests/accessibleText.test.ts`）。本地文件存储由 `tests/fileStorage.test.ts` 覆盖（数据目录解析与绿色/回退双模式、项目与版本读写、并发写入串行化、原子写入失败保留旧文件且不残留临时文件、损坏文件跳过、模板读写与统计、数据目录搬迁成功/失败、开发存储中间件 HTTP 接口与错误返回），`tests/snippetFileMode.test.ts` 覆盖文件模式下我的模板/我的组件的缓存过滤、增删入队与写入失败提示，`tests/storageInit.test.ts` 与 `tests/storageFallback.test.ts` 覆盖启动初始化流程（旧 localStorage 迁移、目录统计与更换、落盘握手注册、桌面端桥接失败时回退浏览器存储并补发错误提示），`tests/storageSnippetFailure.test.ts` 覆盖模板文件读取失败后暂停写入以避免覆盖原文件、正常模板仍可保存的行为。涉及 PixiJS 渲染与浏览器交互的功能由 Playwright 端到端测试覆盖（`e2e/runtime.spec.ts`、`e2e/editor.spec.ts`、`e2e/export.spec.ts`、`e2e/resilience.spec.ts`、`e2e/content.spec.ts`、`e2e/storage.spec.ts`）：预览与重复打开、标注/激光笔/空白屏、演讲者视图与计时、减少动效与读屏摘要、WebGL 上下文丢失恢复与不可用提示、关键帧拖拽/缓动曲线/时间线片段拖拽、跨页面复制粘贴、我的组件与内置示例组件插入、历史版本与备份恢复、模板快速改造、首页筛选搜索与模板详情预览、帮助中心、16 种页面版式、导出体积分析/嵌入代码/PDF/PNG 与离线 HTML 播放；数据存储用例覆盖浏览器模式弹窗，以及真实 Electron 窗口下的项目文件写入、占用统计、目录更换搬迁与页面重新加载（缺少 Electron 可执行文件时自动跳过桌面端用例）。

内置模板结构化测试覆盖全部 20 套模板：校验页数、节点类型（覆盖全部 21 类）、几何与文本结构、动画预设与自定义关键帧、交互事件与动作引用（含 `wait` / `branch` 及嵌套子动作）、条件变量、资源与图标引用、页面背景、转场（含 `circle` / `blinds` / `cube`）、图表类型（含雷达图与散点图）、动态文本、元信息标签与课时的内容一致性以及 `normalizeProject` 规范化幂等性。
