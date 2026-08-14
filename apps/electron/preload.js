// 预加载脚本在页面加载前执行，负责安全地桥接主进程能力。
const { contextBridge, ipcRenderer } = require('electron')

// 将运行时版本显示到示例页面对应的元素中。
window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector)
    if (element) element.innerText = text
  }

  for (const type of ['chrome', 'node', 'electron']) {
    replaceText(`${type}-version`, process.versions[type])
  }
})

// 统一发送渲染进程消息，避免桥接层重复实现相同逻辑。
const send = (channel, ...args) => ipcRenderer.send(channel, ...args)

// 将 Vue 响应式代理转换为 Electron IPC 可克隆的普通数据。
function toPlainData (value) {
  if (value === undefined || value === null) return value
  return JSON.parse(JSON.stringify(value))
}

// 向渲染进程暴露窗口控制方法，不暴露完整 ipcRenderer。
contextBridge.exposeInMainWorld('versions', {
  // 返回当前 Electron 运行时版本，供命令中心显示环境摘要。
  electronVersion: process.versions.electron,
  // 控制窗口最小化或隐藏到托盘。
  minimize: (value) => send('minimize', value),
  // 切换窗口最大化和还原状态。
  windowStatus: () => send('windowStatus'),
  // 关闭当前窗口。
  closeWin: () => send('closeWin'),
  // 打开微信多开脚本。
  wxBat: () => send('wxBat'),
  // 开始窗口和托盘图标提醒。
  reveiveMessage: () => send('reveiveMessage'),
  // 停止窗口和托盘图标提醒。
  reveiveMessaged: () => send('reveiveMessaged')
})

// 向渲染进程暴露自动更新方法，只允许调用固定的主进程操作。
contextBridge.exposeInMainWorld('electronApi', {
  // 查询是否存在可用更新。
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  // 查询当前下载进度。
  downloadProgress: () => ipcRenderer.invoke('download-progress'),
  // 请求主进程检查更新。
  requestUpdateCheck: () => send('checkForUpdates'),
  // 请求主进程下载更新。
  requestUpdateDownload: () => send('notifyUpdate')
})

// 向 Vue 3 页面暴露 NSIS 配置、文件选择和构建能力。
contextBridge.exposeInMainWorld('nsisApi', {
  // 获取指定模板的默认配置。
  getDefaults: (template) => ipcRenderer.invoke('nsis:get-defaults', template),
  // 获取指定模板的真实皮肤预览图片。
  getPreviewImages: (template) => ipcRenderer.invoke('nsis:get-preview-images', template),
  // 打开目录选择窗口。
  selectDirectory: (defaultPath) => ipcRenderer.invoke('nsis:select-directory', defaultPath),
  // 打开文件选择窗口。
  selectFile: (defaultPath, extensions) => ipcRenderer.invoke('nsis:select-file', defaultPath, extensions),
  // 读取背景图片并返回 Vue 预览所需的 Data URL。
  readImageData: (file) => ipcRenderer.invoke('nsis:read-image-data', file),
  // 请求主进程将构建日志文本写入系统剪贴板。
  copyText: (text) => ipcRenderer.invoke('nsis:copy-text', text),
  // 监听主进程构建进度，并返回取消监听的方法。
  onBuildProgress: (callback) => {
    const listener = (event, progress) => callback(progress)
    ipcRenderer.on('nsis-build-progress', listener)
    return () => ipcRenderer.removeListener('nsis-build-progress', listener)
  }
})

// 向 Vue 3 工作台暴露受限的项目识别、诊断、构建和历史能力。
contextBridge.exposeInMainWorld('workbenchApi', {
  // 扫描仓库中的项目。
  scanProjects: () => ipcRenderer.invoke('workbench:scan-projects'),
  inspectProjectInjection: (project) => ipcRenderer.invoke('workbench:inspect-project-injection', toPlainData(project)),
  getNetworkStatus: () => ipcRenderer.invoke('workbench:get-network-status'),
  checkNetwork: () => ipcRenderer.invoke('workbench:check-network'),
  listElectronCommands: (project) => ipcRenderer.invoke('workbench:list-electron-commands', toPlainData(project)),
  startElectronCommand: (commandId, project, confirmed = false) => ipcRenderer.invoke('workbench:start-electron-command', commandId, toPlainData(project), confirmed),
  cancelElectronCommand: () => ipcRenderer.invoke('workbench:cancel-electron-command'),
  openProjectOutput: (project) => ipcRenderer.invoke('workbench:open-project-output', toPlainData(project)),
  // 选择并识别任意项目目录。
  selectProjectDirectory: () => ipcRenderer.invoke('workbench:select-project-directory'),
  // 执行构建前诊断。
  runDiagnostics: (project, profile) => ipcRenderer.invoke('workbench:run-diagnostics', toPlainData(project), toPlainData(profile)),
  // 启动完整构建流程。
  startBuild: (request) => ipcRenderer.invoke('workbench:start-build', toPlainData(request)),
  // 从指定失败步骤重试构建。
  retryBuild: (buildId, stepId) => ipcRenderer.invoke('workbench:retry-build', buildId, stepId),
  // 取消当前构建。
  cancelBuild: (buildId) => ipcRenderer.invoke('workbench:cancel-build', buildId),
  // 在当前已授权项目目录创建交互终端会话。
  createTerminal: (project, dimensions) => ipcRenderer.invoke('workbench:create-terminal', toPlainData(project), toPlainData(dimensions)),
  // 将键盘输入发送到当前交互终端。
  writeTerminal: (sessionId, data) => send('workbench:write-terminal', sessionId, data),
  // 同步交互终端字符网格尺寸。
  resizeTerminal: (sessionId, cols, rows) => send('workbench:resize-terminal', sessionId, cols, rows),
  // 终止当前交互终端会话。
  killTerminal: (sessionId) => ipcRenderer.invoke('workbench:kill-terminal', sessionId),
  // 订阅终端输出、退出和错误事件，并返回取消订阅函数。
  onTerminalEvent: (callback) => {
    const listener = (event, terminalEvent) => callback(terminalEvent)
    ipcRenderer.on('workbench:terminal-event', listener)
    return () => ipcRenderer.removeListener('workbench:terminal-event', listener)
  },
  // 发布指定平台的更新包，版本为空时由发布脚本自动递增补丁版本。
  publishUpdate: (project, platform, version = '') => ipcRenderer.invoke('workbench:publish-update', toPlainData(project), platform, version),
  onPublishEvent: (callback) => {
    const listener = (event, publishEvent) => callback(publishEvent)
    ipcRenderer.on('workbench-publish-event', listener)
    return () => ipcRenderer.removeListener('workbench-publish-event', listener)
  },
  // 查询构建历史。
  listHistory: (filters) => ipcRenderer.invoke('workbench:list-history', filters),
  // 查询单条构建历史详情。
  getHistory: (buildId, projectId) => ipcRenderer.invoke('workbench:get-history', buildId, projectId),
  // 预览 Gitee 与 Jenkins CI 文件。
  previewCi: (project, profile) => ipcRenderer.invoke('workbench:preview-ci', toPlainData(project), toPlainData(profile)),
  // 将用户确认的 CI 文件写入项目目录。
  writeCi: (project, profile, outputDirectory, files, overwritePaths) => ipcRenderer.invoke('workbench:write-ci', toPlainData(project), toPlainData(profile), outputDirectory, toPlainData(files), toPlainData(overwritePaths)),
  // 监听构建步骤和日志事件。
  onBuildEvent: (callback) => {
    const listener = (event, buildEvent) => callback(buildEvent)
    ipcRenderer.on('workbench-build-event', listener)
    return () => ipcRenderer.removeListener('workbench-build-event', listener)
  },
  onNetworkChanged: (callback) => {
    const listener = (event, report) => callback(report)
    ipcRenderer.on('workbench:network-changed', listener)
    return () => ipcRenderer.removeListener('workbench:network-changed', listener)
  },
  onCommandEvent: (callback) => {
    const listener = (event, commandEvent) => callback(commandEvent)
    ipcRenderer.on('workbench:command-event', listener)
    return () => ipcRenderer.removeListener('workbench:command-event', listener)
  }
})
