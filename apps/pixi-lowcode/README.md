# 帧演工坊（pixi-lowcode）

基于 PixiJS 的可视化演示低代码工坊，面向教学课件、功能演示与内容汇报。编辑器负责创作，产出的项目可以一键导出为**单个离线 HTML 文件**：播放运行时、页面数据与内联素材全部打包在文件内，双击即可播放，不需要服务器或网络。

## 功能特性

### 项目与首页
- 十二套内置模板：`勾股定理：直角三角形三边的关系`（教学课件兼功能示例，8 页，覆盖 15 类传统节点、全部 13 种基础交互动作与 6 组动画预设）、`光合作用：把阳光变成养分`（教学课件，7 页）、`FlowPilot 产品功能演示`（功能演示，7 页）、`年度业务复盘`（内容汇报，8 页）；新增 8 套：`山居秋暝：在王维的诗里看见一幅画`、`At the Airport：机场出行英语情景课`、`探究凸透镜成像规律`、`丝绸之路：一条路，连接东西方`、`水循环：一滴水的环球旅行`（教学课件），`项目交付 SOP：从签约到验收的 7 步`（功能演示），`Pulse 3.0 产品更新与运营数据大屏`、`2026 新茶饮消费趋势调研`（内容汇报）。
- 支持新建空白项目、从模板创建、复制项目、删除项目、导入/导出项目 JSON（`.json`），首页支持选择文件或拖放导入；项目自动保存到浏览器 IndexedDB（防抖 700ms），并保留已保存/保存中状态提示。
- 项目设置：项目名称与简介、画布尺寸（16:9 演示 1920×1080、16:9 轻量 1280×720、4:3 课件 1024×768、9:16 竖屏 1080×1920 或自定义）、默认页面过渡、全局变量。

### 画布与编辑
- PixiJS 渲染的画布：滚轮缩放、空格/中键拖动平移、适应窗口、缩放百分比。
- 选择与变换：点击选中、Shift 多选、框选、8 向缩放手柄、旋转手柄、拖动吸附与参考线、方向键微调（Shift 加大步长）。
- 文本可双击在画布上直接编辑，或在右侧属性面板修改。
- 左侧面板：页面（缩略图、重命名、上移/下移、复制、删除）、图层（分组展开、层级顺序、显隐、锁定）、素材（图片/音频上传、拖入画布、试听、删除）。
- 页面版式与我的模板：页面面板提供 8 套内置版式（封面、议程目录、双栏对比、三步时间线、随堂测验、数据看板、课堂小结、结束页），可用于新建页面或把版式插入当前页；当前页可保存为「我的模板」并持久化到浏览器本地，供后续新建、插入与删除。
- 查找与替换：`Ctrl / Cmd + F` 打开查找与替换弹窗，在整个项目中搜索页面与节点文本，支持大小写敏感、结果定位、单条替换与全部替换。
- 多选操作：六向对齐、水平/垂直等距分布、编组（Ctrl+G）/取消编组、复制、删除。
- 完整撤销/重做栈；快捷键可在编辑器右上角 `?` 中查看。

### 节点类型（21 类）
文字、形状（矩形/圆角矩形/椭圆/三角形/菱形/星形/多边形/直线/箭头/气泡/折线箭头 11 种）、图片、图标（内置 106 个矢量图标、7 个分类）、按钮、数据图表（柱状/条形/折线/面积/饼图/环形图/雷达图/散点图）、表格、进度条、热点、翻转卡片、选择题、标签页、计时器（倒计时/秒表）、粒子特效（礼花/星光/雪花/上升气泡/萤火虫）、分组、步骤条、滑块、代码块、填空题、拖拽排序、连线配对。

每个节点都可配置位置、尺寸、旋转、缩放、不透明度、混合模式、阴影、滤镜（模糊/亮度/饱和度/色相）、显隐与锁定；各类型有对应的属性面板（文字排版与数字计数器、表格行列、测验选项与变量、标签页项、图表系列等）。步骤条、滑块、填空题、拖拽排序、连线配对等互动题型支持绑定变量并读取/写入作答状态；代码块支持语言、文件名、行号与高亮行；文本节点支持 `{{ 变量 }}` 动态文本、表达式与默认值管道，随变量变化实时刷新。

表格与图表属性面板提供「导入数据」：可从 Excel 复制粘贴或读取 CSV / TSV / TXT 文本，自动识别分隔符、引号、表头与列类型，将数据转为表格节点内容或图表数据系列。

### 动画与时间线
- 48 个动画预设，分为入场（13）、强调（8）、悬停（4）、退出（8）、循环（7）、特色（8）六组，可按节点类型与形状筛选。
- 自定义关键帧片段：每个片段最多 12 个关键帧，可配置任意可动画属性。
- 可动画属性：位置、旋转、倾斜、模糊、色相为叠加型；缩放、不透明度、亮度、饱和度为乘积型；进度、计数进度、擦除进度为 0..1 比例型。
- 片段触发方式：入场（`enter`）、点击（`click`）、悬停（`hover`）、手动（`manual`）；入场片段的开始模式支持 `delay`（延迟）、`afterPrev`（上一段结束后）、`withPrev`（与上一段同时）；支持时长、缓动（15 种）、重复次数（`-1` 为无限循环）、往返（yoyo）。
- 底部时间线面板：按节点展示入场片段在时间轴上的位置，支持播放、暂停、停止、在时间轨上拖拽定位；触发式片段在下方单独列出，点击即可在画布上预览该片段。

### 交互
- 事件：节点支持点击、双击、移入、移出、按下、抬起；页面支持进入、离开、背景点击、按键（`keyDown`）。
- 动作：13 种基础动作——跳转页面（默认/指定过渡，或重建当前页）、显示/隐藏/切换节点（可带显示过渡效果）、播放/停止动画片段、设置变量、播放/停止音频、打开链接、进入/退出全屏、重新开始、重置当前页；另支持等待（`wait`，暂停指定毫秒后继续后续动作）与条件分支（`branch`，按条件执行 `then` / `else` 子动作，子动作可嵌套）。
- 每条交互可配置启用开关与条件（变量 + 运算符 + 值），支持按顺序执行多个动作。

### 预览、导出与播放
- 演示预览弹窗与导出 HTML 使用同一套播放运行时，所见即所得；Esc 退出预览。
- 导出为独立 HTML：导出对话框提供页面标题、显示控制条、启用键盘操作、顶部进度条、末页循环、包含演讲者备注等选项，改动即时重新生成；支持内嵌 iframe 预览、新窗口打开与下载。
- 导出文件为单个 HTML：内联播放运行时、`pixi-lowcode/v1` 项目 JSON 与内联的 Base64 素材，无任何外部链接。
- 播放器能力：上一页/下一页/目录/重新开始/备注/静音/全屏控制条、键盘操作（方向键、空格、PageUp/PageDown、Home/End、F 全屏、N 备注）、触摸左右滑动翻页、12 种页面转场（淡入淡出、左右上下滑动、推入、缩放、翻转、擦除、圆形擦除 `circle`、百叶窗 `blinds`、立方体 `cube` 等）、热点点击提示、翻转卡片、选择题即时/提交判题与变量记分、填空题、拖拽排序、连线配对、步骤条、滑块、代码块、计时器、标签页、粒子特效、动态文本、页面旁白与自动播放、目录跳转、空闲隐藏控制条等。

## 快速开始

要求 Node.js 22.12 或更高版本；运行单元测试需要 Node.js 24（使用原生 TypeScript 类型擦除与 `module.registerHooks`）。

```powershell
# 安装依赖
npm install

# 启动编辑器开发服务器（固定端口 33090，不会自动换端口）
npm run dev

# 类型检查并构建（含独立播放运行时）
npm run build

# 预览生产构建（固定端口 33091）
npm run preview

# 运行单元测试
npm test
```

开发地址为 `http://127.0.0.1:33090`，生产预览地址为 `http://127.0.0.1:33091`。本仓库约定不使用 `517` 开头的端口。

`npm run dev` 与 `npm run build` 会先执行 `scripts/build-runtime.mjs`，把 `src/runtime/*` 构建为独立脚本 `public/runtime/pixi-lowcode-runtime.js`（构建产物，不入库），供导出 HTML 时内联。

## 目录结构

```text
apps/pixi-lowcode/
├─ scripts/
│  └─ build-runtime.mjs          构建导出用独立播放运行时
├─ public/
│  └─ runtime/                   运行时构建输出（git 忽略）
├─ src/
│  ├─ shared/                    纯数据层：类型、默认值、校验、动画求值、预设、节点操作、颜色、图标、导出模板
│  ├─ runtime/                   播放运行时：页面场景、节点视图、动画调度、播放器、导出入口
│  ├─ templates/                 十二套内置模板与构建辅助
│  ├─ lib/                       编辑器辅助：画布几何、编辑器舞台、缩略图、选区、导出与存储
│  ├─ stores/                    Pinia：editor（编辑状态与操作）、projects（项目库）、toast
│  ├─ components/
│  │  ├─ editor/                 编辑器：顶栏、工具栏、左侧面板、画布、时间线、右侧检查器
│  │  │  └─ inspector/           节点属性、动画面板、交互动画编辑器与各节点字段
│  │  ├─ ui/                     通用输入控件（颜色、数字、文本、下拉、开关、分段、填充）
│  │  └─ *Dialog/Modal.vue       设置、快捷键、预览、导出弹窗
│  ├─ views/                     首页 HomeView、编辑器 EditorView
│  ├─ styles/                    全局样式与设计变量
│  ├─ router.ts                  路由（hash 模式：`/` 与 `/editor/:id`）
│  └─ main.ts                    入口
├─ tests/                        单元测试与测试模块解析钩子
├─ index.html
├─ vite.config.ts                编辑器开发/构建配置
├─ vite.runtime.config.ts        独立运行时构建配置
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

## 单元测试

```powershell
npm test
```

测试使用 Node 原生测试运行器，`tests/register-alias.mjs` 提供 `@/` 别名与无扩展名相对导入解析。测试只覆盖纯逻辑模块（`src/shared`、`src/lib/geometry`、`src/lib/selection`、`src/lib/thumb`、`src/templates`）；涉及 PixiJS 渲染的模块不在 Node 中加载。

内置模板结构化测试覆盖全部 12 套模板：校验页数、节点类型（覆盖全部 21 类）、几何与文本结构、动画预设与自定义关键帧、交互事件与动作引用（含 `wait` / `branch` 及嵌套子动作）、条件变量、资源与图标引用、页面背景、转场（含 `circle` / `blinds` / `cube`）、图表类型（含雷达图与散点图）、动态文本以及 `normalizeProject` 规范化幂等性。
