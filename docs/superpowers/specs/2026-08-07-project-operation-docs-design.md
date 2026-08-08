# Electron 文档精简设计

## 目标

将 Electron 相关文档合并为两份，消除命令、接入步骤、窗口控制和自动更新说明之间的重复内容。

## 文档分类

### 纯操作说明

文件：`apps/electron/README.md`

只保留可以直接执行或替换的内容：

- 启动、构建和发布命令。
- 命令的执行目录与参数。
- 接入业务项目时需要复制的目录。
- Vite、Vue CLI 和项目目录名对应的配置替换。
- 自动更新仓库地址对应的配置替换。

每项采用“用途、命令或路径、替换内容、结果”的短结构，不展开原理和功能介绍。

### 使用与功能说明

文件：`apps/electron/ELECTRON_GUIDE.md`

集中说明：

- 可视化打包工具、业务项目和安装模板各自的作用。
- 接入业务项目、生成安装包和发布更新的完整使用流程。
- `window.versions` 与 `window.electronApi` 提供的功能。
- 自定义标题栏、系统托盘和自动更新的使用条件。
- Windows、macOS、Linux 的构建边界与当前限制。
- 常见问题及判断方向。

功能说明不重复完整命令表和大段配置代码，需要实际操作时链接到 `README.md` 的对应小节。

## 文件调整

- 重写 `apps/electron/README.md`，作为唯一的 Electron 操作清单。
- 新建 `apps/electron/ELECTRON_GUIDE.md`，作为唯一的 Electron 使用与功能说明。
- 将 `apps/electron/ELECTRON_INTEGRATION.md`、`apps/electron/ELECTRON_API.md`、`apps/electron/UPDATE_RELEASE.md` 中仍然有效的内容合并后删除原文件。
- 精简根目录 `README.md` 中重复的 Electron 命令，只保留项目级入口命令和两份新文档链接。
- 子项目 README 只保留自身开发所需内容，并将 Electron 相关说明链接到上述两份文档。

## 内容边界

- 命令以当前 `package.json` 为准。
- 不补充代码中不存在的命令或能力。
- 不重复说明同一条命令。
- 不保留历史方案、设计过程和过时路径。
- 不修改 `apps/infinite-canvas` 内的文档。

## 验证

- 检查 Electron 文档只剩两种明确入口。
- 检查 Markdown 相对链接指向真实文件。
- 对照相关 `package.json` 检查命令名称。
- 搜索被删除文件的残留引用。
- 搜索重复命令和重复标题，人工确认内容归属正确。
