// 预加载脚本在页面加载前执行，负责安全地桥接主进程能力。
const { contextBridge, ipcRenderer, webUtils } = require('electron')

// 沙箱预加载只能使用 process 子集，不能 require 本地模块或 node:os。
function mapHostTargetPlatform (value) {
  const text = String(value || '').toLowerCase()
  if (text === 'darwin' || text.includes('mac')) return 'mac'
  if (text === 'linux' || text.includes('linux')) return 'linux'
  return 'win'
}

const hostRuntime = {
  runtimePlatform: process.platform,
  targetPlatform: mapHostTargetPlatform(process.platform),
  arch: process.arch,
  osRelease: typeof process.getSystemVersion === 'function' ? process.getSystemVersion() : '',
  osVersion: typeof process.getSystemVersion === 'function' ? process.getSystemVersion() : ''
}

// 将运行时版本显示到示例页面对应的元素中。
window.addEventListener('DOMContentLoaded', () => {
  // 将对应版本占位元素的文本替换为实际运行时版本。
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
const chatProjectPickerEnabled = process.argv.includes('--chat-project-picker')
const chatCacheEnabled = process.argv.includes('--chat-cache')

// 将 Vue 响应式代理转换为 Electron IPC 可克隆的普通数据。
function toPlainData (value) {
  if (value === undefined || value === null) return value
  return JSON.parse(JSON.stringify(value))
}

// 向渲染进程暴露窗口控制方法，不暴露完整 ipcRenderer。
contextBridge.exposeInMainWorld('versions', {
  // 当前 Electron 运行时版本，供界面展示环境信息。
  electronVersion: process.versions.electron,
  // 当前操作系统标识：win32 为 Windows，darwin 为 macOS，linux 为 Linux。
  platform: hostRuntime.runtimePlatform,
  // 当前 Electron 进程架构，例如 x64、arm64 或 ia32。
  arch: hostRuntime.arch,
  // 通过 Electron 获取的系统版本字符串，无法获取时为空。
  osRelease: hostRuntime.osRelease,
  // 供界面展示的系统版本字符串，当前与 osRelease 使用同一来源。
  osVersion: hostRuntime.osVersion,
  // 工作台目标平台标识：win、mac 或 linux，用于默认选中当前系统。
  targetPlatform: hostRuntime.targetPlatform,
  // 通知主进程页面首帧已准备完成，以协调窗口显示并避免启动白屏。
  notifyRendererReady: () => send('window:renderer-ready'),
  // 控制窗口收起方式：value 为真时最小化，为假时隐藏到托盘。
  minimize: (value) => send('minimize', value),
  // 切换主窗口最大化和还原状态。
  windowStatus: () => send('windowStatus'),
  // 请求关闭当前主窗口，关闭后的行为由主进程窗口策略决定。
  closeWin: () => send('closeWin'),
  // 请求主进程打开随应用提供的微信多开脚本。
  wxBat: () => send('wxBat'),
  // 请求窗口闪烁、托盘提醒和系统通知；当前处理器不使用传入的 title。
  reveiveMessage: (title) => send('reveiveMessage', title),
  // 停止窗口闪烁及托盘提醒，并恢复托盘图标。
  reveiveMessaged: () => send('reveiveMessaged')
})

// 向渲染进程暴露自动更新方法，只允许调用固定的主进程操作。
contextBridge.exposeInMainWorld('electronApi', {
  // 读取已缓存的工作台可用更新信息；此查询本身不会发起联网检查。
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  // 读取已缓存的工作台更新下载百分比，无下载状态时返回空值。
  downloadProgress: () => ipcRenderer.invoke('download-progress'),
  // 请求主进程联网检查工作台新版本，未配置更新源时不执行检查。
  requestUpdateCheck: () => send('checkForUpdates'),
  // 请求下载已发现的工作台更新包，完成后由主进程提示安装。
  requestUpdateDownload: () => send('notifyUpdate')
})

// 仅在聊天开发命令显式开启时，为页面提供系统目录选择、文件显示、内置终端与深度链接能力。
if (chatProjectPickerEnabled) {
  contextBridge.exposeInMainWorld('chatDesktop', {
    pickDirectory: (title) => ipcRenderer.invoke('chat-window:pick-directory', String(title || '选择目录')),
    // 打开内置浏览器右侧面板；缺省回到 AI 上次浏览的页面。
    openBrowser: (url) => ipcRenderer.invoke('chat-browser:open', String(url || '')),
    // 在活动标签页打开地址；没有标签页时自动新建。
    navigateBrowser: (url) => ipcRenderer.invoke('chat-browser:navigate', String(url || '')),
    // 新建标签页；传入地址时立即加载，缺省展示新标签页起始页。
    newBrowserTab: (url) => ipcRenderer.invoke('chat-browser:new-tab', String(url || '')),
    // 激活指定标签页。
    activateBrowserTab: (tabId) => ipcRenderer.invoke('chat-browser:activate-tab', Number(tabId)),
    // 关闭指定标签页；不传编号时关闭当前标签页。
    closeBrowserTab: (tabId) => ipcRenderer.invoke('chat-browser:close-tab', tabId === undefined || tabId === null ? null : Number(tabId)),
    // 当前标签页后退一步。
    goBackBrowser: () => ipcRenderer.invoke('chat-browser:back'),
    // 当前标签页前进一步。
    goForwardBrowser: () => ipcRenderer.invoke('chat-browser:forward'),
    // 停止当前标签页加载。
    stopBrowser: () => ipcRenderer.invoke('chat-browser:stop'),
    // 在系统默认浏览器打开当前网页。
    openExternalBrowser: (url) => ipcRenderer.invoke('chat-browser:external', String(url || '')),
    // 读取内置浏览器完整状态，供右侧面板挂载时同步标签页与活动页面。
    getBrowserState: () => ipcRenderer.invoke('chat-browser:state'),
    // 重新加载内置浏览器当前页面并返回最新状态。
    reloadBrowser: () => ipcRenderer.invoke('chat-browser:reload'),
    // 上报右侧面板内页面占位区域的窗口坐标；传 null 表示面板收起或卸载。
    setBrowserBounds: (bounds) => ipcRenderer.send('chat-browser:bounds', bounds ? toPlainData(bounds) : null),
    // 订阅内置浏览器状态与关闭事件；返回的函数用于取消监听。
    onBrowserEvent: (callback) => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('chat-browser:event', listener)
      return () => ipcRenderer.removeListener('chat-browser:event', listener)
    },
    revealFile: (filePath) => ipcRenderer.invoke('chat-window:reveal-file', String(filePath || '')),
    copyText: (text) => ipcRenderer.invoke('chat-clipboard:write', String(text || ''))
  })
  // 预加载阶段先监听协议事件并缓冲，避免页面挂载前主进程推送的链接丢失。
  const pendingDeepLinkMessages = []
  let deepLinkSubscriber = null
  ipcRenderer.on('chat-deeplink:open', (_event, url) => {
    const value = String(url || '')
    if (!value) return
    if (deepLinkSubscriber) deepLinkSubscriber(value)
    else pendingDeepLinkMessages.push(value)
  })
  contextBridge.exposeInMainWorld('chatDeepLink', {
    scheme: 'code998',
    ready: () => ipcRenderer.invoke('chat-deeplink:ready'),
    onLink: (callback) => {
      deepLinkSubscriber = callback
      while (pendingDeepLinkMessages.length) callback(pendingDeepLinkMessages.shift())
      return () => {
        if (deepLinkSubscriber === callback) deepLinkSubscriber = null
      }
    }
  })
  // 内置终端：真实 PTY 会话，页面只持 sessionId；事件流回传输出。
  contextBridge.exposeInMainWorld('chatTerminal', {
    create: (cwd, dimensions) => ipcRenderer.invoke('chat-terminal:create', { cwd, dimensions }),
    write: (sessionId, data) => ipcRenderer.send('chat-terminal:write', sessionId, data),
    resize: (sessionId, cols, rows) => ipcRenderer.send('chat-terminal:resize', sessionId, cols, rows),
    kill: (sessionId) => ipcRenderer.invoke('chat-terminal:kill', sessionId),
    onEvent: (callback) => {
      const listener = (event, payload) => callback(payload)
      ipcRenderer.on('chat-terminal:event', listener)
      return () => ipcRenderer.removeListener('chat-terminal:event', listener)
    }
  })
}

// 仅在聊天开发窗口暴露文件缓存桥，接口与正式桌面壳保持一致。
if (chatCacheEnabled) {
  contextBridge.exposeInMainWorld('chatCache', {
    read: () => ipcRenderer.invoke('chat-cache:read'),
    write: (changes) => ipcRenderer.invoke('chat-cache:write', JSON.parse(JSON.stringify(changes))),
    ready: () => ipcRenderer.invoke('chat-cache:ready'),
    chooseDirectory: () => ipcRenderer.invoke('chat-cache:choose-directory'),
    setDirectory: (target) => ipcRenderer.invoke('chat-cache:set-directory', target),
    // 正常关闭或刷新前完成最后一次缓存写入，失败时保留窗口。
    onFlush: (callback) => {
      const listener = async () => {
        try { await callback(); await ipcRenderer.invoke('chat-cache:flushed', '') } catch (error) {
          await ipcRenderer.invoke('chat-cache:flushed', error instanceof Error ? error.message : '缓存保存失败')
        }
      }
      ipcRenderer.on('chat-cache:flush', listener)
      return () => ipcRenderer.removeListener('chat-cache:flush', listener)
    },
    // 其他聊天窗口写入会话缓存后的变更通知（含删除与会话索引），用于跨窗口刷新。
    onCacheChanged: (callback) => {
      const listener = (_event, payload) => callback(payload)
      ipcRenderer.on('chat-cache:changed', listener)
      return () => ipcRenderer.removeListener('chat-cache:changed', listener)
    }
  })
}

// 向 Vue 3 页面暴露 NSIS 配置、文件选择和构建能力。
contextBridge.exposeInMainWorld('nsisApi', {
  // 读取指定 NSIS 模板的产品默认值、资源路径和安装配置。
  getDefaults: (template) => ipcRenderer.invoke('nsis:get-defaults', template),
  // 读取指定安装模板的皮肤预览图片，供安装器预览区域展示。
  getPreviewImages: (template) => ipcRenderer.invoke('nsis:get-preview-images', template),
  // 打开系统目录选择框，可用 defaultPath 指定初始目录。
  selectDirectory: (defaultPath) => ipcRenderer.invoke('nsis:select-directory', defaultPath),
  // 打开系统文件选择框，使用 defaultPath 定位并按 extensions 过滤文件类型。
  selectFile: (defaultPath, extensions) => ipcRenderer.invoke('nsis:select-file', defaultPath, extensions),
  // 读取指定图片文件并返回 Data URL，供页面直接预览背景和图标。
  readImageData: (file) => ipcRenderer.invoke('nsis:read-image-data', file),
  // 将指定文本写入系统剪贴板，供复制构建日志等操作使用。
  copyText: (text) => ipcRenderer.invoke('nsis:copy-text', text),
  // 订阅 NSIS 构建进度；回调接收进度数据，返回的函数用于取消监听。
  onBuildProgress: (callback) => {
    const listener = (event, progress) => callback(progress)
    ipcRenderer.on('nsis-build-progress', listener)
    return () => ipcRenderer.removeListener('nsis-build-progress', listener)
  }
})

// 向 Vue 3 工作台暴露受限的项目识别、诊断、构建和历史能力。
contextBridge.exposeInMainWorld('workbenchApi', {
  // 读取当前项目上次手动保存的本机安装配置。
  readProjectBuildConfig: (payload) => ipcRenderer.invoke('workbench:read-project-build-config', toPlainData(payload)),
  // 将安装表单写入当前项目的 Git 忽略目录，供下次启动与流水线复用。
  saveProjectBuildConfig: (payload) => ipcRenderer.invoke('workbench:save-project-build-config', toPlainData(payload)),
  // 开发窗口实时预览打包配置选择的标题栏颜色；安装包窗口没有该通道时调用方静默忽略。
  previewHeaderColor: (payload) => ipcRenderer.invoke('workbench:preview-header-color', toPlainData(payload)),
  // 扫描默认示例与本机登记的有效项目，返回项目列表和当前选择目录。
  scanProjects: () => ipcRenderer.invoke('workbench:scan-projects'),
  // 保存 payload.root 指定的工作区项目，供下次启动恢复当前选择。
  setWorkspaceSelection: (payload) => ipcRenderer.invoke('workbench:set-workspace-selection', toPlainData(payload)),
  // 订阅主进程新增项目事件；回调接收项目详情，返回的函数用于取消监听。
  onProjectAdded: (callback) => {
    const listener = (event, project) => callback(project)
    ipcRenderer.on('workbench:project-added', listener)
    return () => ipcRenderer.removeListener('workbench:project-added', listener)
  },
  // 检查已授权项目的 Electron 注入状态，供界面显示接入情况。
  inspectProjectInjection: (project) => ipcRenderer.invoke('workbench:inspect-project-injection', toPlainData(project)),
  // 读取最近一次网络状态；尚无检查记录时执行一次网络检查。
  getNetworkStatus: () => ipcRenderer.invoke('workbench:get-network-status'),
  // 强制重新检测网络连通性及代理状态，返回最新报告。
  checkNetwork: () => ipcRenderer.invoke('workbench:check-network'),
  // 列出指定项目可执行的白名单命令及其平台限制、禁用原因。
  listElectronCommands: (project) => ipcRenderer.invoke('workbench:list-electron-commands', toPlainData(project)),
  // 按 payload 中的项目、命令标识和选项执行白名单命令，并登记任务。
  startElectronCommand: (payload) => ipcRenderer.invoke('workbench:start-electron-command', toPlainData(payload)),
  // 取消当前一次性命令；没有一次性命令时尝试停止常驻开发进程。
  cancelElectronCommand: () => ipcRenderer.invoke('workbench:cancel-electron-command'),
  // 请求停止常驻开发进程，保留同时运行的一次性命令。
  stopProcess: () => ipcRenderer.invoke('workbench:stop-process'),
  // 请求取消当前命令、构建及任务注册表管理的进程，返回是否执行了取消。
  cancelActivity: () => ipcRenderer.invoke('workbench:cancel-activity'),
  // 使用系统浏览器打开指定 HTTP(S) 链接，域名不在允许名单时先提示确认。
  openExternal: (payload) => ipcRenderer.invoke('workbench:open-external', toPlainData(payload)),
  // 打开指定项目的构建输出目录，目录不存在时由主进程创建。
  openProjectOutput: (project) => ipcRenderer.invoke('workbench:open-project-output', toPlainData(project)),
  // 打开目录选择框，识别所选业务项目并将其加入工作区。
  selectProjectDirectory: () => ipcRenderer.invoke('workbench:select-project-directory'),
  // 识别 payload.path 指定的业务项目路径并将其加入工作区。
  addProjectPath: (payload) => ipcRenderer.invoke('workbench:add-project-path', toPlainData(payload)),
  // 从工作区登记列表移除 payload.root 指定的项目，保留磁盘项目文件。
  removeWorkspaceProject: (payload) => ipcRenderer.invoke('workbench:remove-workspace-project', toPlainData(payload)),
  // 从页面拖放的 File 对象提取本机路径；无法解析时返回空字符串。
  resolveDroppedPath: (file) => {
    try {
      return webUtils?.getPathForFile?.(file) || file?.path || ''
    } catch {
      return ''
    }
  },
  // 按项目与构建方案执行打包前诊断，返回检查结果及问题说明。
  runDiagnostics: (payload) => ipcRenderer.invoke('workbench:run-diagnostics', toPlainData(payload)),
  // 启动流水线或准备打包前检查所选项目的 Git 工作区。
  checkBuildWorkspace: (project) => ipcRenderer.invoke('workbench:check-build-workspace', toPlainData(project)),
  // 按 request 中的项目和方案启动构建编排，步骤进度通过构建事件推送。
  startBuild: (request) => ipcRenderer.invoke('workbench:start-build', toPlainData(request)),
  // 根据构建历史标识重试指定步骤，并将重试过程登记为任务。
  retryBuild: (payload) => ipcRenderer.invoke('workbench:retry-build', toPlainData(payload)),
  // 读取中断、失败或取消后仍可恢复的构建检查点。
  listInterruptedBuilds: () => ipcRenderer.invoke('workbench:list-interrupted-builds'),
  // 使用当前项目和构建方案，从指定检查点或步骤继续构建。
  resumeBuild: (payload) => ipcRenderer.invoke('workbench:resume-build', toPlainData(payload)),
  // 删除指定构建检查点，使其不再出现在可恢复构建列表。
  clearInterruptedBuild: (payload) => ipcRenderer.invoke('workbench:clear-interrupted-build', toPlainData(payload)),
  // 按构建标识取消正在执行的构建，并请求终止对应任务进程。
  cancelBuild: (payload) => ipcRenderer.invoke('workbench:cancel-build', toPlainData(payload)),
  // 将指定文本写入系统剪贴板，供交互终端复制内容使用。
  writeClipboard: (text) => ipcRenderer.invoke('workbench:write-clipboard', text),
  // 读取系统剪贴板中的文本，供交互终端粘贴使用。
  readClipboard: () => ipcRenderer.invoke('workbench:read-clipboard'),
  // 在已授权项目目录创建交互终端，使用 payload 中的初始尺寸配置会话。
  createTerminal: (payload) => ipcRenderer.invoke('workbench:create-terminal', toPlainData(payload)),
  // 向 sessionId 指定的终端会话发送键盘输入或粘贴文本。
  writeTerminal: (sessionId, data) => send('workbench:write-terminal', sessionId, data),
  // 按 cols 列、rows 行调整指定终端的字符网格尺寸。
  resizeTerminal: (sessionId, cols, rows) => send('workbench:resize-terminal', sessionId, cols, rows),
  // 终止 sessionId 指定的交互终端会话及其进程。
  killTerminal: (sessionId) => ipcRenderer.invoke('workbench:kill-terminal', sessionId),
  // 订阅终端输出、退出和错误事件；回调接收事件数据，返回的函数用于取消监听。
  onTerminalEvent: (callback) => {
    const listener = (event, terminalEvent) => callback(terminalEvent)
    ipcRenderer.on('workbench:terminal-event', listener)
    return () => ipcRenderer.removeListener('workbench:terminal-event', listener)
  },
  // 查询当前任务和启动时恢复的中断任务，供任务列表展示。
  listTasks: () => ipcRenderer.invoke('workbench:list-tasks'),
  // 确认已查看恢复的中断任务，清除对应的待确认提示状态。
  acknowledgeInterruptedTasks: () => ipcRenderer.invoke('workbench:acknowledge-interrupted-tasks'),
  // 按任务标识查询任务详情及已记录的日志信息。
  getTask: (payload) => ipcRenderer.invoke('workbench:get-task', toPlainData(payload)),
  // 检查当前运行环境、构建工具、磁盘权限及已有网络报告。
  runEnvironmentHealth: (payload) => ipcRenderer.invoke('workbench:run-environment-health', toPlainData(payload)),
  // 按检查项的修复标识执行已登记操作，或打开对应下载、系统设置入口。
  repairEnvironment: (payload) => ipcRenderer.invoke('workbench:repair-environment', toPlainData(payload)),
  // 查询指定项目的构建产物列表，供产物中心展示。
  listArtifacts: (payload) => ipcRenderer.invoke('workbench:list-artifacts', toPlainData(payload)),
  // 校验指定项目产物的完整性及相关更新元数据，返回验证结果。
  verifyArtifact: (payload) => ipcRenderer.invoke('workbench:verify-artifact', toPlainData(payload)),
  // 在系统文件管理器中定位并选中指定产物文件。
  revealArtifact: (payload) => ipcRenderer.invoke('workbench:reveal-artifact', toPlainData(payload)),
  // 删除已授权项目中的指定构建产物，实际移除对应磁盘文件。
  deleteArtifact: (payload) => ipcRenderer.invoke('workbench:delete-artifact', toPlainData(payload)),
  // 批量删除项目构建产物，可按 installer（安装包）或 update-feed（更新源）筛选。
  deleteArtifacts: (payload) => ipcRenderer.invoke('workbench:delete-artifacts', toPlainData(payload)),
  // 选择保存位置，将当前产品文字、背景和图标导出为品牌配置包。
  exportBrandPack: (payload) => ipcRenderer.invoke('workbench:export-brand-pack', toPlainData(payload)),
  // 选择并导入品牌配置包，将图片和图标写入本机数据目录并返回配置。
  importBrandPack: (payload) => ipcRenderer.invoke('workbench:import-brand-pack', toPlainData(payload)),
  // 对指定项目的更新元数据和安装产物执行本地更新演练，返回检查报告。
  rehearseUpdate: (payload) => ipcRenderer.invoke('workbench:rehearse-update', toPlainData(payload)),
  // 读取指定项目已保存的构建方案列表。
  listPresets: (payload) => ipcRenderer.invoke('workbench:list-presets', toPlainData(payload)),
  // 读取工作台系统通知的当前设置。
  getNotificationSettings: () => ipcRenderer.invoke('workbench:get-notification-settings'),
  // 保存工作台通知设置，并由主进程应用通知身份配置。
  saveNotificationSettings: (payload) => ipcRenderer.invoke('workbench:save-notification-settings', toPlainData(payload)),
  // 将指定项目的当前配置保存到 payload.presetId 对应的构建方案。
  savePreset: (payload) => ipcRenderer.invoke('workbench:save-preset', toPlainData(payload)),
  // 比较当前构建配置与最近一次成功构建，返回发生变化的配置项。
  previewBuildDiff: (payload) => ipcRenderer.invoke('workbench:preview-build-diff', toPlainData(payload)),
  // 选择导出位置，汇总环境、项目诊断和任务信息并生成故障报告。
  exportDiagnostics: (payload) => ipcRenderer.invoke('workbench:export-diagnostics', toPlainData(payload)),
  // 检查项目依赖清单；payload.runAudit 为真时同时执行依赖风险审计。
  inspectDependencies: (payload) => ipcRenderer.invoke('workbench:inspect-dependencies', toPlainData(payload)),
  // 生成项目依赖许可证清单，标记未知或需要关注的许可证信息。
  inspectLicenses: (payload) => ipcRenderer.invoke('workbench:inspect-licenses', toPlainData(payload)),
  // 生成并保存当前项目的软件物料清单（SBOM），记录依赖及运行时信息。
  generateSbom: (payload) => ipcRenderer.invoke('workbench:generate-sbom', toPlainData(payload)),
  // 选择保存位置，将已有或新生成的软件物料清单导出为 JSON 文件。
  exportSbom: (payload) => ipcRenderer.invoke('workbench:export-sbom', toPlainData(payload)),
  // 扫描项目或产物体积，返回分类、重复文件、预算状态及瘦身建议。
  scanSizeAnalysis: (payload) => ipcRenderer.invoke('workbench:scan-size-analysis', toPlainData(payload)),
  // 读取指定项目保存的体积预算配置。
  getSizeBudget: (payload) => ipcRenderer.invoke('workbench:get-size-budget', toPlainData(payload)),
  // 保存项目体积预算，供后续扫描判断预警或超限。
  saveSizeBudget: (payload) => ipcRenderer.invoke('workbench:save-size-budget', toPlainData(payload)),
  // 将指定体积分析报告保存为项目历史快照。
  saveSizeSnapshot: (payload) => ipcRenderer.invoke('workbench:save-size-snapshot', toPlainData(payload)),
  // 读取指定项目的体积分析历史快照，供趋势对比使用。
  listSizeSnapshots: (payload) => ipcRenderer.invoke('workbench:list-size-snapshots', toPlainData(payload)),
  // 查询 Electron 工作台运行资源的安装状态、体积及完整性信息。
  inspectRuntimeResources: () => ipcRenderer.invoke('workbench:inspect-runtime-resources'),
  // 按 payload.expectedSha256 提供的摘要重新校验工作台运行资源。
  verifyRuntimeResources: (payload) => ipcRenderer.invoke('workbench:verify-runtime-resources', toPlainData(payload)),
  // 选择本地运行资源包目录，校验通过后安装到用户数据目录。
  installRuntimeResourcePack: () => ipcRenderer.invoke('workbench:install-runtime-resource-pack'),
  // 删除用户数据目录中指定标识和版本的运行资源包。
  removeRuntimeResourcePack: (payload) => ipcRenderer.invoke('workbench:remove-runtime-resource-pack', toPlainData(payload)),
  // 保存项目构建参数、Git 状态、锁文件和产物摘要，供后续复现与比较。
  createBuildSnapshot: (payload) => ipcRenderer.invoke('workbench:create-build-snapshot', toPlainData(payload)),
  // 读取指定项目保存的构建快照列表。
  listBuildSnapshots: (payload) => ipcRenderer.invoke('workbench:list-build-snapshots', toPlainData(payload)),
  // 将项目及构建方案加入串行构建队列，返回新队列任务标识。
  enqueueProjectBuild: (payload) => ipcRenderer.invoke('workbench:enqueue-project-build', toPlainData(payload)),
  // 查询多项目构建队列及各状态的数量汇总。
  listProjectBuildQueue: () => ipcRenderer.invoke('workbench:list-project-build-queue'),
  // 按队列任务标识取消尚在排队或正在执行的项目构建。
  cancelProjectBuild: (payload) => ipcRenderer.invoke('workbench:cancel-project-build', toPlainData(payload)),
  // 将失败或已取消的项目构建重新加入队列，返回新任务标识。
  retryProjectBuild: (payload) => ipcRenderer.invoke('workbench:retry-project-build', toPlainData(payload)),
  // 订阅构建队列状态变化；回调接收队列任务数据，返回的函数用于取消监听。
  onBuildQueueEvent: (callback) => {
    const listener = (event, queueEvent) => callback(queueEvent)
    ipcRenderer.on('workbench:build-queue-event', listener)
    return () => ipcRenderer.removeListener('workbench:build-queue-event', listener)
  },
  // 在临时隔离目录演练安装产物、更新元数据与升级组合，返回演练报告。
  runReleaseRehearsal: (payload) => ipcRenderer.invoke('workbench:run-release-rehearsal', toPlainData(payload)),
  // 比较两次成功构建的版本、体积和耗时，未指定记录时选择最近两次。
  compareReleaseVersions: (payload) => ipcRenderer.invoke('workbench:compare-release-versions', toPlainData(payload)),
  // 校验指定成功构建的历史产物并准备独立回退副本，不直接执行安装回退。
  stageReleaseRollback: (payload) => ipcRenderer.invoke('workbench:stage-release-rollback', toPlainData(payload)),
  // 读取指定项目已准备好的历史产物回退副本列表。
  listReleaseRollbacks: (payload) => ipcRenderer.invoke('workbench:list-release-rollbacks', toPlainData(payload)),
  // 从项目内已生成的运行目录导出 ZIP 便携包，过滤用户数据。
  createPortablePackage: (payload) => ipcRenderer.invoke('workbench:create-portable-package', toPlainData(payload)),
  // 读取本次运行的启动阶段、内存占用和慢 IPC 记录。
  getPerformanceSnapshot: () => ipcRenderer.invoke('workbench:get-performance-snapshot'),
  // 清空已收集的慢 IPC 记录，保留启动阶段等其他性能数据。
  clearSlowIpc: () => ipcRenderer.invoke('workbench:clear-slow-ipc'),
  // 清理任务日志和构建历史记录，返回两类记录的清理结果。
  cleanupLogs: () => ipcRenderer.invoke('workbench:cleanup-logs'),
  // 按任务标识删除对应任务记录及日志文件。
  deleteTaskLog: (payload) => ipcRenderer.invoke('workbench:delete-task-log', toPlainData(payload)),
  // 使用系统默认程序打开已授权项目目录内的指定文件或目录。
  openPath: (payload) => ipcRenderer.invoke('workbench:open-path', toPlainData(payload)),
  // 按 filters 查询构建历史列表。
  listHistory: (filters) => ipcRenderer.invoke('workbench:list-history', filters),
  // 按 buildId 和 projectId 读取单条构建历史详情。
  getHistory: (buildId, projectId) => ipcRenderer.invoke('workbench:get-history', buildId, projectId),
  // 删除指定构建历史记录及其记录文件。
  deleteHistory: (payload) => ipcRenderer.invoke('workbench:delete-history', toPlainData(payload)),
  // 按 payload 指定的筛选条件批量清理构建历史记录。
  clearHistory: (payload) => ipcRenderer.invoke('workbench:clear-history', toPlainData(payload)),
  // 按项目和构建方案生成 CI 文件预览，供确认写入内容。
  previewCi: (payload) => ipcRenderer.invoke('workbench:preview-ci', toPlainData(payload)),
  // 校验提交内容与当前 CI 预览一致后，将文件写入项目内指定目录。
  writeCi: (payload) => ipcRenderer.invoke('workbench:write-ci', toPlainData(payload)),
  // 读取当前项目与构建方案对应的 CI 构建描述和状态。
  getCiBuildStatus: (payload) => ipcRenderer.invoke('workbench:get-ci-build-status', toPlainData(payload)),
  // 订阅任务状态和日志变化；回调接收任务事件，返回的函数用于取消监听。
  onTaskEvent: (callback) => {
    const listener = (event, taskEvent) => callback(taskEvent)
    ipcRenderer.on('workbench:task-event', listener)
    return () => ipcRenderer.removeListener('workbench:task-event', listener)
  },
  // 订阅构建步骤、进度及日志事件；回调接收构建数据，返回的函数用于取消监听。
  onBuildEvent: (callback) => {
    const listener = (event, buildEvent) => callback(buildEvent)
    ipcRenderer.on('workbench-build-event', listener)
    return () => ipcRenderer.removeListener('workbench-build-event', listener)
  },
  // 订阅网络检查结果变化；回调接收最新网络报告，返回的函数用于取消监听。
  onNetworkChanged: (callback) => {
    const listener = (event, report) => callback(report)
    ipcRenderer.on('workbench:network-changed', listener)
    return () => ipcRenderer.removeListener('workbench:network-changed', listener)
  },
  // 订阅命令状态、日志和服务就绪地址变化；返回的函数用于取消监听。
  onCommandEvent: (callback) => {
    const listener = (event, commandEvent) => callback(commandEvent)
    ipcRenderer.on('workbench:command-event', listener)
    return () => ipcRenderer.removeListener('workbench:command-event', listener)
  }
})
