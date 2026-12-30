// Electron 应用主进程，负责应用生命周期和窗口管理。
const { app, clipboard, dialog, Menu, BaseWindow, BrowserWindow, shell, protocol, session, ipcMain } = require('electron')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { template } = require('./menuConfig')
const { registerEventConfig } = require('./eventConfig')
const { isAllowedRendererNavigation, isChatRendererTarget, resolveRendererTarget } = require("./workbench/runtime/renderer-target")
const { getProjectName, getProjectRoot } = require("./workbench/project/project-config")
const { createAppLogger, registerProcessGuards } = require('./workbench/app-logger')
const { describeError, showNativeError } = require('./workbench/error-feedback')
const { openExternalUrl } = require('./workbench/external-links')
const { bindWorkbenchWindow, createTrustedIpcHandler, createTrustedIpcListener } = require('./workbench/ipc-guard')
const { configureSessionSecurity, registerWorkbenchProtocol, registerWorkbenchScheme } = require('./workbench/app-security')
const { resolveActivePackDirectory } = require('./workbench/runtime-resource-manager')
const { applyNotificationIdentity, resolveNotificationAppName, workbenchAppUserModelId } = require('./workbench/notification-identity')
const { readNotificationTitleSync } = require('./workbench/notification-settings')
const { getWindowIconPath } = require("./workbench/runtime/windows-icon")
const { isPackagedApp, resolveAutoUpdateModulePath } = require("./workbench/runtime/runtime-mode")
const { createUrlHeaderPage } = require('./workbench/runtime/url-header-page')
const { normalizeHeaderColor, resolveSelectedProjectHeaderColorSync } = require('./workbench/project-header-patch')
const {
  WORKBENCH_WINDOW_BACKGROUND,
  attachHiddenWindowReveal,
  createBrowserWindowAppearance,
  restoreVisibleWindow
} = require('./workbench/window-presentation')

let mainWindow = null
let windowPresentation = null
let eventCleanup = null
let workbenchCleanup = null
let nsisCleanup = null
let processGuardCleanup = null
let protocolCleanup = null
let sessionSecurityCleanup = null
let currentAutoUpdateModule = null
let chatProjectPickerCleanup = null
let chatDeepLinkCleanup = null
let chatBrowserOpenCleanup = null
let chatBrowserBridgeCleanup = null
let chatRevealFileCleanup = null
let chatTerminalCleanup = null
let chatCache = null
let pendingChatDeepLinks = []
let chatDeepLinkWindowReady = false
let urlHeaderPage = ''
let urlHeaderController = null
const packaged = isPackagedApp(app)
// 双模式数据根（仅安装版生效）：安装目录可写时数据放程序旁 data\workbench-data（绿色模式），
// 只读安装位置（如 Program Files）退回系统用户数据目录；旧位置已有数据时启动自动搬迁一次，
// 跨盘搬不动时本次沿用旧位置，避免数据拆成两份。
function resolveDataRootSync () {
  const fallbackRoot = path.join(app.getPath('userData'), 'workbench-data')
  if (!packaged) return path.join(__dirname, '.electron-data')
  const greenRoot = path.join(path.dirname(app.getPath('exe')), 'data', 'workbench-data')
  let writable = false
  try {
    fs.mkdirSync(greenRoot, { recursive: true })
    const probe = path.join(greenRoot, '.write-probe')
    fs.writeFileSync(probe, '')
    fs.unlinkSync(probe)
    writable = true
  } catch {}
  if (!writable) return fallbackRoot
  try {
    // 绿色目录已有内容说明之前已启用绿色模式，不重复搬迁。
    const empty = !fs.existsSync(greenRoot) || fs.readdirSync(greenRoot).length === 0
    if (fs.existsSync(fallbackRoot) && empty) {
      // Windows 不允许 rename 覆盖已存在的目录，先移除刚探测出的空目录再整体搬迁。
      if (fs.existsSync(greenRoot)) fs.rmdirSync(greenRoot)
      fs.renameSync(fallbackRoot, greenRoot)
    }
  } catch {
    return fallbackRoot
  }
  return greenRoot
}
const dataRoot = resolveDataRootSync()
const appLogger = createAppLogger(dataRoot)
const businessMode = process.argv.includes('--business')
const chatProjectPickerEnabled = !businessMode && process.env.ELECTRON_CHAT_PROJECT_PICKER === '1'
const businessProjectName = getProjectName()
const businessProjectRoot = getProjectRoot(businessProjectName)
const businessDebugPort = String(process.env.ELECTRON_BUSINESS_DEBUG_PORT || '').trim()
if (businessMode && /^\d{2,5}$/.test(businessDebugPort)) {
  app.commandLine.appendSwitch('remote-debugging-port', businessDebugPort)
  app.commandLine.appendSwitch('remote-allow-origins', '*')
}

registerWorkbenchScheme(protocol)

function removeDirectorySync (target) {
  try {
    fs.rmSync(target, { recursive: true, force: true, maxRetries: 2, retryDelay: 50 })
  } catch {}
}

function labUserDataRoot () {
  return path.join(os.tmpdir(), 'electron-lab-userdata')
}

// 开发环境业务窗口使用临时配置目录并在退出时清理；聊天与工作台窗口的 Chromium 配置
// 默认保存到项目内 .electron-data，与主日志和应用数据一起不提交 Git。
let developmentUserDataPath = ''
if (!packaged) {
  if (businessMode) {
    const projectKey = String(businessProjectName || 'business').replace(/[^\w.-]+/g, '_').slice(0, 40) || 'business'
    developmentUserDataPath = path.join(labUserDataRoot(), `business-${projectKey}`)
    removeDirectorySync(developmentUserDataPath)
  } else {
    const rendererUrl = process.env.ELECTRON_RENDERER_URL || ''
    const rendererPort = rendererUrl ? new URL(rendererUrl).port : 'workbench'
    developmentUserDataPath = path.join(dataRoot, 'chromium', `workbench-${rendererPort}`)
  }
  app.setPath('userData', developmentUserDataPath)
  // 同步隔离 Chromium 会话缓存，避免多个工作台或业务窗口争用默认缓存目录。
  app.setPath('sessionData', path.join(developmentUserDataPath, 'session-data'))
}
if (packaged) {
  process.env.ELECTRON_RESOURCE_PACK_ROOT = path.join(dataRoot, 'runtime-packs')
  if (!process.env.ELECTRON_PROJECT_OUTPUT_ROOT) {
    process.env.ELECTRON_PROJECT_OUTPUT_ROOT = path.join(dataRoot, 'nsis-output')
  }
}

const electronDataRoot = dataRoot
const notificationIcon = getWindowIconPath()
applyNotificationIdentity(app, {
  displayName: resolveNotificationAppName(process.env.ELECTRON_NOTIFICATION_TITLE || readNotificationTitleSync(electronDataRoot)),
  appUserModelId: workbenchAppUserModelId,
  icon: notificationIcon
})

// 获取当前可用的主窗口。
function getMainWindow () {
  if (!mainWindow || mainWindow.isDestroyed()) return null
  return mainWindow
}

// 仅为显式开启项目目录选择的聊天开发窗口注册系统目录选择 IPC。
function registerChatProjectPickerHandler () {
  ipcMain.handle('chat-window:pick-directory', createTrustedIpcHandler(getMainWindow, async (event, title) => {
    const result = await dialog.showOpenDialog(getMainWindow(), {
      title: String(title || '选择目录'),
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? '' : result.filePaths[0]
  }))
  return () => ipcMain.removeHandler('chat-window:pick-directory')
}

// 开发态聊天工作区数据目录：与独立 NestJS 后端保持一致，默认项目根目录下 .chat-data，可由环境变量覆盖。
function resolveDevChatDataDirectory () {
  const configured = String(process.env.CHAT_DATA_DIRECTORY || '').trim()
  return path.resolve(path.resolve(__dirname, '..', '..'), configured || '.chat-data')
}

// 开发态文件显示辅助模块按需加载，避免影响工作台其他模式打包时的依赖范围。
function chatRevealHelpers () {
  return require('./chat/reveal-file')
}

// 仅为 electron:chat 注册工作区文件显示 IPC，路径校验与安装版保持一致。
function registerDevChatRevealFileHandler () {
  ipcMain.handle('chat-window:reveal-file', createTrustedIpcHandler(getMainWindow, (event, rawPath) => {
    return chatRevealHelpers().revealWorkspaceFile({
      rawPath,
      dataDirectory: resolveDevChatDataDirectory(),
      showItemInFolder: target => shell.showItemInFolder(target)
    })
  }))
  return () => ipcMain.removeHandler('chat-window:reveal-file')
}

// 仅为 electron:chat 注册内置终端 IPC：真实 PTY 会话，渲染进程只拿 sessionId，事件按窗口归属回传。
function registerDevChatTerminalHandlers () {
  const { createElectronTerminalSession } = require('./workbench/electron-terminal-session')
  const session = createElectronTerminalSession()
  const owners = new Map()
  // 向会话所属主窗口转发终端事件；会话层发出 data，聊天面板约定 output，这里统一转换。
  const removeSessionListener = session.onEvent((terminalEvent) => {
    const ownerId = owners.get(terminalEvent.sessionId)
    const window = getMainWindow()
    if (!ownerId || !window || window.isDestroyed() || window.webContents.id !== ownerId) return
    const payload = terminalEvent.type === 'data'
      ? { type: 'output', sessionId: terminalEvent.sessionId, data: terminalEvent.data }
      : terminalEvent
    window.webContents.send('chat-terminal:event', payload)
  })
  // 向发起请求的渲染进程回传终端错误，避免输入或尺寸调整失败时静默无提示。
  const sendError = (event, sessionId, error) => {
    const message = error instanceof Error ? error.message : String(error)
    if (event?.sender && !event.sender.isDestroyed()) {
      event.sender.send('chat-terminal:event', { type: 'error', sessionId, message })
    }
  }
  // 结束指定窗口名下的全部终端会话，窗口关闭时调用以避免遗留后台 Shell。
  const releaseWindow = (contentsId) => {
    for (const [sessionId, ownerId] of [...owners]) {
      if (ownerId !== contentsId) continue
      owners.delete(sessionId)
      try { session.kill(sessionId) } catch { /* 会话已随窗口退出时忽略 */ }
    }
  }
  ipcMain.handle('chat-terminal:create', createTrustedIpcHandler(getMainWindow, async (event, payload) => {
    const request = payload || {}
    const cwd = String(request.cwd || '').trim()
    if (!cwd || !fs.existsSync(cwd)) throw new Error('终端启动目录不存在')
    const created = await session.create(path.resolve(cwd), request.dimensions || {})
    const sessionId = typeof created === 'string' ? created : created?.sessionId
    if (!sessionId) throw new Error('终端会话创建失败')
    owners.set(sessionId, event.sender.id)
    return sessionId
  }))
  const onWrite = createTrustedIpcListener(getMainWindow, (event, sessionId, data) => {
    if (owners.get(sessionId) !== event.sender.id) { sendError(event, sessionId, new Error('终端会话已失效')); return }
    try { session.write(sessionId, data) } catch (error) { sendError(event, sessionId, error) }
  })
  const onResize = createTrustedIpcListener(getMainWindow, (event, sessionId, cols, rows) => {
    if (owners.get(sessionId) !== event.sender.id) { sendError(event, sessionId, new Error('终端会话已失效')); return }
    try { session.resize(sessionId, cols, rows) } catch (error) { sendError(event, sessionId, error) }
  })
  ipcMain.on('chat-terminal:write', onWrite)
  ipcMain.on('chat-terminal:resize', onResize)
  ipcMain.handle('chat-terminal:kill', createTrustedIpcHandler(getMainWindow, async (event, sessionId) => {
    if (owners.get(sessionId) !== event.sender.id) return false
    owners.delete(sessionId)
    return session.kill(sessionId)
  }))
  // 解除 IPC 与事件监听并结束全部终端会话，应用退出时由 before-quit 调用。
  const dispose = () => {
    removeSessionListener()
    session.dispose()
    owners.clear()
    ipcMain.removeHandler('chat-terminal:create')
    ipcMain.removeHandler('chat-terminal:kill')
    ipcMain.removeListener('chat-terminal:write', onWrite)
    ipcMain.removeListener('chat-terminal:resize', onResize)
  }
  return { releaseWindow, dispose }
}

// 开发态聊天窗口的内置浏览器驱动按需加载，避免影响工作台其他模式。
function chatBrowserHelpers () {
  return require('./chat/browser-driver')
}

// 仅为 electron:chat 注册内置浏览器面板 IPC 与宿主挂载能力，工具与界面共用同一页面视图。
function registerDevChatBrowserOpenHandler () {
  const browser = chatBrowserHelpers()
  browser.configureBrowserHost({
    getWindow: getMainWindow,
    // 注入标题栏模式下挂在业务页面与标题栏之间，普通窗口直接叠加到内容视图。
    addView: (view) => {
      const window = getMainWindow()
      if (!window || window.isDestroyed()) return
      if (urlHeaderController) urlHeaderController.attachOverlayView(view)
      else window.contentView.addChildView(view)
    },
    removeView: (view) => {
      const window = getMainWindow()
      if (!window || window.isDestroyed()) return
      if (urlHeaderController) urlHeaderController.detachOverlayView(view)
      else window.contentView.removeChildView(view)
    },
    getPageOrigin: () => urlHeaderController?.getPageOrigin?.() || { x: 0, y: 0 },
    // 页面内快捷键触发聚焦地址栏时，把键盘焦点从原生页面视图归还给渲染层。
    focusRenderer: () => {
      const window = getMainWindow()
      if (window && !window.isDestroyed()) window.webContents.focus()
    },
    notify: (payload) => {
      const window = getMainWindow()
      if (!window || window.isDestroyed()) return
      window.webContents.send('chat-browser:event', payload)
    }
  })
  const onBounds = createTrustedIpcListener(getMainWindow, (_event, bounds) => browser.setPanelBounds(bounds))
  // 内置浏览器完整操作：地址栏导航、标签页切换、前进后退与系统浏览器打开。
  ipcMain.handle('chat-browser:open', createTrustedIpcHandler(getMainWindow, async (event, url) => browser.showBrowser(url)))
  ipcMain.handle('chat-browser:navigate', createTrustedIpcHandler(getMainWindow, async (event, url) => browser.navigateBrowser(url)))
  ipcMain.handle('chat-browser:new-tab', createTrustedIpcHandler(getMainWindow, async (event, url) => browser.newBrowserTab(url)))
  ipcMain.handle('chat-browser:activate-tab', createTrustedIpcHandler(getMainWindow, async (event, tabId) => browser.activateBrowserTab(tabId)))
  ipcMain.handle('chat-browser:close-tab', createTrustedIpcHandler(getMainWindow, async (event, tabId) => browser.closeBrowserTab(tabId)))
  ipcMain.handle('chat-browser:back', createTrustedIpcHandler(getMainWindow, async () => browser.goBackBrowser()))
  ipcMain.handle('chat-browser:forward', createTrustedIpcHandler(getMainWindow, async () => browser.goForwardBrowser()))
  ipcMain.handle('chat-browser:stop', createTrustedIpcHandler(getMainWindow, async () => browser.stopBrowser()))
  ipcMain.handle('chat-browser:external', createTrustedIpcHandler(getMainWindow, async (event, url) => {
    const target = String(url || '').trim()
    if (!/^https?:\/\//i.test(target)) throw new Error('只允许打开 http/https 页面')
    await shell.openExternal(target)
    return true
  }))
  ipcMain.handle('chat-browser:state', createTrustedIpcHandler(getMainWindow, () => browser.getBrowserState()))
  ipcMain.handle('chat-browser:reload', createTrustedIpcHandler(getMainWindow, () => browser.reloadBrowser()))
  ipcMain.on('chat-browser:bounds', onBounds)
  // 解除 IPC 与原生视图挂载并释放全部标签页，应用退出时由 before-quit 调用。
  return () => {
    const channels = [
      'chat-browser:open',
      'chat-browser:navigate',
      'chat-browser:new-tab',
      'chat-browser:activate-tab',
      'chat-browser:close-tab',
      'chat-browser:back',
      'chat-browser:forward',
      'chat-browser:stop',
      'chat-browser:external',
      'chat-browser:state',
      'chat-browser:reload'
    ]
    for (const channel of channels) ipcMain.removeHandler(channel)
    ipcMain.removeListener('chat-browser:bounds', onBounds)
    browser.disposeBrowser()
  }
}

// 为 electron:chat 启动开发态内置浏览器桥接：独立 Nest 后端凭启动时下发的令牌经本机接口驱动隐藏页面。
async function startDevChatBrowserBridge () {
  if (!chatProjectPickerEnabled) return null
  const portText = String(process.env.CHAT_DEV_BROWSER_BRIDGE_PORT || '').trim()
  const token = String(process.env.CHAT_DEV_BROWSER_BRIDGE_TOKEN || '').trim()
  const port = Number(portText)
  if (!/^\d{2,5}$/.test(portText) || !Number.isInteger(port) || port <= 0 || port > 65535 || !token) return null
  try {
    const { startDevBrowserBridge } = require('./chat/dev-browser-bridge')
    const bridge = await startDevBrowserBridge({ port, token, handleCommand: chatBrowserHelpers().handleBrowserCommand })
    console.log(`开发态内置浏览器桥接已就绪：127.0.0.1:${bridge.port}`)
    return () => bridge.close()
  } catch (error) {
    console.error('开发态内置浏览器桥接启动失败:', error)
    appLogger.error('chat-browser-bridge-failed', { message: error instanceof Error ? error.message : String(error) })
    return null
  }
}

// 开发态聊天窗口的深度链接辅助模块按需加载，避免影响工作台其他模式打包时的依赖范围。
function chatDeepLinkHelpers () {
  return require('./chat/deep-link')
}

// 开发态聊天窗口的文件缓存模块按需加载，避免影响工作台其他模式。
function chatCacheHelpers () {
  return require('./injected-runtime/vue-userList/electron/chat-cache')
}

// 注册开发态聊天文件缓存 IPC，同一进程内的聊天窗口共享一份磁盘缓存。
function ensureChatCache () {
  if (chatCache) return chatCache
  const { registerChatCacheHandlers, resolveChatCacheDirectory } = chatCacheHelpers()
  const settingsFile = path.join(dataRoot, 'chat-data-root.json')
  const directory = resolveChatCacheDirectory({
    packaged,
    executablePath: app.getPath('exe'),
    projectRoot: path.resolve(__dirname, '..', '..'),
    userDataPath: app.getPath('userData'),
    settingsFile
  })
  chatCache = registerChatCacheHandlers(getMainWindow, directory, createTrustedIpcHandler, { settingsFile })
  return chatCache
}

// 开发态深度链接投递：页面就绪后经 IPC 推送，未就绪时暂存；不注册系统协议，仅验证应用内链路。
function deliverDevChatDeepLink (raw) {
  const link = chatDeepLinkHelpers().normalizeChatDeepLink(raw)
  if (!link) return
  const window = getMainWindow()
  if (window && chatDeepLinkWindowReady) {
    bringWindowToFront(window)
    window.webContents.send('chat-deeplink:open', link)
    return
  }
  if (!pendingChatDeepLinks.includes(link)) pendingChatDeepLinks.push(link)
}

// 仅为聊天开发窗口注册剪贴板写入与深度链接领取 IPC，保持其他工作台模式行为不变。
function registerChatDeepLinkHandlers () {
  ipcMain.handle('chat-clipboard:write', createTrustedIpcHandler(getMainWindow, (_event, text) => {
    clipboard.writeText(String(text || ''))
    return true
  }))
  ipcMain.handle('chat-deeplink:ready', createTrustedIpcHandler(getMainWindow, () => {
    chatDeepLinkWindowReady = true
    return pendingChatDeepLinks.splice(0)
  }))
  return () => {
    ipcMain.removeHandler('chat-clipboard:write')
    ipcMain.removeHandler('chat-deeplink:ready')
  }
}

// 将已显示的窗口带到前台，不在首次绘制前强行 show。
function bringWindowToFront (window) {
  if (!restoreVisibleWindow(window)) return
  app.focus({ steal: true })
}

// 根据当前页面模式加载对应的自动更新模块。
function getAutoUpdateModule () {
  const packagedRuntimeRoot = packaged
    ? path.join(resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'business-sample') || process.resourcesPath, 'vue-userlist-runtime')
    : ''
  const modulePath = resolveAutoUpdateModulePath({
    appRoot: __dirname,
    businessMode,
    isPackaged: packaged,
    projectRoot: businessProjectRoot,
    businessRuntimeRoot: packagedRuntimeRoot
  })
  try {
    return require(modulePath)
  } catch (error) {
    // 业务更新模块缺失时回退到注入源，避免误用工作台那套不同名的 IPC。
    const injectedModule = path.join(__dirname, 'injected-runtime', 'vue-userList', 'electron', 'auto-update.js')
    if (businessMode && error?.code === 'MODULE_NOT_FOUND' && path.resolve(modulePath) !== path.resolve(injectedModule)) {
      try {
        return require(injectedModule)
      } catch (fallbackError) {
        console.error('自动更新模块加载失败:', fallbackError)
        void showNativeError(fallbackError, getMainWindow, appLogger.file)
      }
    } else {
      console.error('自动更新模块加载失败:', error)
      void showNativeError(error, getMainWindow, appLogger.file)
    }
    return null
  }
}

function getErrorPageStyle () {
  return '<style>html,body{margin:0;min-height:100%;background:#edf2f7;color:#263545;font-family:"Microsoft YaHei","Segoe UI",sans-serif;padding:24px;box-sizing:border-box}</style>'
}

// 返回页面不存在时显示的中文错误页面。
function getMissingPageHtml (target) {
  const projectArgument = businessProjectName === 'vue-userList' ? '' : ` -- ${businessProjectName}`
  const command = target.mode === 'business' ? `npm run start:latest${projectArgument}` : 'npm run ui:setup'
  return `${getErrorPageStyle()}<h2>未找到要显示的页面</h2><p>报错原因：应用页面文件不存在或未完成构建。</p><p>解决办法：请先运行 ${command} 准备页面后再启动 Electron；安装版请重新安装完整版本。</p>`
}

// 返回生产页面加载失败时的中文错误页面，避免安装后只剩白屏。
function getLoadErrorHtml (errorCode, errorDescription, url) {
  const detail = describeError(`页面加载失败：${errorCode} ${errorDescription || '未知错误'}`)
  // 错误原文和地址按文本转义，避免加载错误页面时执行其中的 HTML。
  const escapeText = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return `${getErrorPageStyle()}<h2>页面加载失败</h2><p>报错原因：${escapeText(detail.reason)}</p><p>解决办法：${escapeText(detail.solution)}</p><p>原始错误：${escapeText(detail.original)}</p><p>${escapeText(url || '')}</p><p>日志位置：${escapeText(appLogger.file)}</p>`
}

// 解析当前运行模式对应的渲染页面配置。
function getRendererTarget () {
  return resolveRendererTarget({
    businessMode,
    isPackaged: packaged,
    appRoot: __dirname,
    projectRoot: businessProjectRoot,
    resourcesPath: process.resourcesPath,
    rendererUrl: process.env.ELECTRON_RENDERER_URL || '',
    injectHeader: process.env.ELECTRON_INJECT_HEADER === '1'
  })
}

// 创建并配置主窗口。
const createWindow = () => {
  if (chatProjectPickerEnabled) chatDeepLinkWindowReady = false
  const rendererTarget = getRendererTarget()
  const injectHeader = Boolean(rendererTarget.injectHeader && urlHeaderPage)
  const chatCacheWindow = !businessMode && isChatRendererTarget(rendererTarget)
  const additionalArguments = [
    ...(chatProjectPickerEnabled ? ['--chat-project-picker'] : []),
    ...(chatCacheWindow ? ['--chat-cache'] : [])
  ]
  const webPreferences = {
    preload: rendererTarget.preload,
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: !(businessMode && rendererTarget.type === 'protocol'),
    ...(additionalArguments.length ? { additionalArguments } : {})
  }

  // URL 模式由外层窗口容纳标题栏和业务页两个内容视图，各自参与布局。
  const windowConstructor = injectHeader ? BaseWindow : BrowserWindow
  mainWindow = new windowConstructor({
    // 在基础 1100×740 尺寸上宽高各增加 20%，常规屏幕一屏放下侧栏与会话区。
    width: 1320,
    height: 888,
    minWidth: 720,
    minHeight: 540,
    frame: false,
    title: 'Electron 可视化界面',
    icon: getWindowIconPath(),
    resizable: true,
    center: true,
    ...createBrowserWindowAppearance(WORKBENCH_WINDOW_BACKGROUND),
    ...(!injectHeader ? { webPreferences } : {})
  })
  // 仅连接用户 URL 的开发窗口挂载临时标题栏，工作台和安装包沿用原有页面。
  urlHeaderController = injectHeader
    ? require('./workbench/runtime/url-header-view').attachUrlHeader(mainWindow, urlHeaderPage, webPreferences, (error) => {
      console.error('标题栏加载失败:', error)
      void showNativeError(error, getMainWindow, appLogger.file)
    })
    : null
  // 将 IPC 权限绑定到启动时确定的业务页面，不能随导航地址变化而重新授权。
  bindWorkbenchWindow(mainWindow, (url) => isAllowedRendererNavigation(url, rendererTarget))
  if (chatCacheWindow) ensureChatCache().attachWindow(mainWindow)
  windowPresentation = attachHiddenWindowReveal(mainWindow, {
    onReveal: () => console.log('[启动进度 4/4] Electron 运行程序窗口已打开')
  })
  // 外层窗口没有 BrowserWindow 的 ready-to-show 事件，业务页加载完成后协调显示。
  if (injectHeader) {
    // 临时标题栏模式下隐藏页面自带标题栏；每次加载（含设置页换目录后的刷新）都重新标记。
    mainWindow.webContents.on('did-finish-load', () => {
      mainWindow.webContents.executeJavaScript("document.documentElement.classList.add('runtime-header-injected')").catch(() => {})
    })
    mainWindow.webContents.once('did-finish-load', () => windowPresentation?.reveal('did-finish-load'))
  }

  // 记录聊天窗口内容视图标识，窗口关闭时用于清理该窗口名下的终端会话。
  const chatWindowContentsId = chatProjectPickerEnabled ? mainWindow.webContents?.id || 0 : 0
  mainWindow.on('closed', () => {
    // 窗口关闭时结束其名下的内置终端会话，避免遗留后台 Shell 进程。
    if (chatTerminalCleanup) chatTerminalCleanup.releaseWindow(chatWindowContentsId)
    if (chatProjectPickerEnabled) chatBrowserHelpers().handleWindowClosed()
    mainWindow = null
    windowPresentation = null
  })
  // 开发态聊天页重新导航或渲染进程退出后撤销深度链接就绪状态，链接先排队等待页面重新领取。
  if (chatProjectPickerEnabled) {
    mainWindow.webContents.on('did-start-navigation', (details) => {
      if (details?.isMainFrame && !details?.isSameDocument) chatDeepLinkWindowReady = false
    })
    mainWindow.webContents.on('render-process-gone', () => { chatDeepLinkWindowReady = false })
  }
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    console.error('页面加载失败:', errorCode, errorDescription)
    appLogger.error('did-fail-load', { errorCode, errorDescription, url: validatedURL, isMainFrame })
    if (isMainFrame === false || errorCode === -3) return
    if (String(validatedURL || '').startsWith('data:')) return
    if (!mainWindow || mainWindow.isDestroyed()) return
    mainWindow.webContents.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(getLoadErrorHtml(errorCode, errorDescription, validatedURL))}`)
      .finally(() => windowPresentation?.reveal('did-fail-load'))
  })
  mainWindow.webContents.on('console-message', (event) => {
    const severity = event.level
    const text = event.message
    if (severity !== 'error' && severity !== 'warning') return
    appLogger.error('renderer-console', {
      message: text,
      line: event.lineNumber,
      sourceId: event.sourceId,
      level: severity
    })
  })

  // 禁用页面打开新窗口，外部 HTTPS/HTTP 地址交给系统浏览器处理；深度链接回到应用内打开。
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (chatProjectPickerEnabled && chatDeepLinkHelpers().isChatDeepLink(url)) {
      deliverDevChatDeepLink(url)
      return { action: 'deny' }
    }
    openExternalUrl(mainWindow, url).catch((error) => {
      console.error('打开外部链接失败:', error)
      appLogger.error('open-external-failed', { message: error instanceof Error ? error.message : String(error) })
      void showNativeError(error, getMainWindow, appLogger.file)
    })
    return { action: 'deny' }
  })
  // 阻止渲染进程跳转到未允许的地址；深度链接转为应用内打开，不离开当前页面。
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (chatProjectPickerEnabled && chatDeepLinkHelpers().isChatDeepLink(url)) {
      event.preventDefault()
      deliverDevChatDeepLink(url)
      return
    }
    if (isAllowedRendererNavigation(url, rendererTarget)) return
    event.preventDefault()
    openExternalUrl(mainWindow, url).catch((error) => {
      console.error('打开外部链接失败:', error)
      appLogger.error('open-external-failed', { message: error instanceof Error ? error.message : String(error) })
      void showNativeError(error, getMainWindow, appLogger.file)
    })
  })
  // 重定向也必须停留在固定可信来源，避免同源入口跳转到远端后保留桥接。
  mainWindow.webContents.on('will-redirect', (event, url) => {
    if (!isAllowedRendererNavigation(url, rendererTarget)) event.preventDefault()
  })
  // 开发态聊天窗口同样限制子框架导航：交互视图 srcdoc 沙箱只允许 about:blank / about:srcdoc，其余一律拦截。
  if (isChatRendererTarget(rendererTarget)) {
    mainWindow.webContents.on('will-frame-navigate', (event) => {
      if (event.isMainFrame) return
      const url = String(event.url || '')
      if (url === 'about:blank' || url.startsWith('about:srcdoc')) return
      event.preventDefault()
    })
  }
  if (rendererTarget.type === 'url') {
    mainWindow.webContents.loadURL(rendererTarget.page)
  } else if (fs.existsSync(rendererTarget.file)) {
    mainWindow.webContents.loadURL(rendererTarget.page)
  } else {
    mainWindow.webContents.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(getMissingPageHtml(rendererTarget))}`)
      .finally(() => windowPresentation?.reveal('missing-page'))
  }

  eventCleanup = registerEventConfig(mainWindow, {
    businessMode,
    urlHeader: urlHeaderController,
    onRendererReady: () => windowPresentation?.reveal('renderer-ready'),
    onShowWindow: showMainWindow
  })
  // 业务窗口关闭后重建时，由主进程重新绑定更新接口，保留原有窗口重开能力。
  if (businessMode && currentAutoUpdateModule) {
    currentAutoUpdateModule.autoUpdateApp(mainWindow, { pageUrl: rendererTarget.page, pageRoot: rendererTarget.root }).catch((error) => {
      console.error('自动更新初始化失败:', error)
      void showNativeError(error, getMainWindow, appLogger.file)
    })
  }
  return mainWindow
}

// 激活已有窗口或创建新的窗口。
function showMainWindow () {
  const window = getMainWindow()
  if (!window) return createWindow()
  if (windowPresentation && !windowPresentation.isRevealed()) return window
  bringWindowToFront(window)
  return window
}

// 生产环境保持单实例，开发环境每次命令都创建新的 Electron 运行程序窗口。
const hasSingleInstance = !packaged || app.requestSingleInstanceLock()

if (!hasSingleInstance) {
  app.quit()
} else {
  if (packaged) app.on('second-instance', showMainWindow)

  // 连接地址时按需编译标题栏到内存，关闭应用后随进程释放。
  app.whenReady().then(async () => {
    processGuardCleanup = registerProcessGuards(appLogger, app, getMainWindow)
    const rendererTarget = getRendererTarget()
    if (rendererTarget.injectHeader) {
      console.log('[启动进度] 正在准备临时标题栏...')
      // 按当前选中项目保存的打包配置着色，未保存颜色时使用标题栏默认底色。
      urlHeaderPage = await createUrlHeaderPage(__dirname, resolveSelectedProjectHeaderColorSync(dataRoot))
      // 打包配置里调整标题栏颜色时实时重建标题栏页面，仅注入标题栏的开发窗口提供该通道。
      ipcMain.handle('workbench:preview-header-color', async (event, payload) => {
        if (!urlHeaderController) return { success: false, data: false }
        const color = normalizeHeaderColor(String(payload?.color || ''))
        urlHeaderController.loadHeaderPage(await createUrlHeaderPage(__dirname, color))
        return { success: true, data: true }
      })
    }
    if (rendererTarget.type === 'protocol') {
      protocolCleanup = registerWorkbenchProtocol({ protocolModule: protocol, rootDirectory: rendererTarget.root })
    }
    sessionSecurityCleanup = configureSessionSecurity(session.defaultSession, {
      rendererUrl: process.env.ELECTRON_RENDERER_URL || '',
      allowSrcdocInlineScripts: isChatRendererTarget(rendererTarget)
    })
    Menu.setApplicationMenu(Menu.buildFromTemplate(template))
    if (!businessMode) {
      if (chatProjectPickerEnabled) {
        chatProjectPickerCleanup = registerChatProjectPickerHandler()
        chatRevealFileCleanup = registerDevChatRevealFileHandler()
        chatTerminalCleanup = registerDevChatTerminalHandlers()
        chatBrowserOpenCleanup = registerDevChatBrowserOpenHandler()
        chatBrowserBridgeCleanup = await startDevChatBrowserBridge()
        chatDeepLinkCleanup = registerChatDeepLinkHandlers()
      }
    }
    showMainWindow()
    if (chatProjectPickerEnabled) {
      // 开发态不注册系统协议，支持通过环境变量或命令行参数注入链接验证唤起链路。
      chatDeepLinkWindowReady = false
      for (const value of [process.env.ELECTRON_CHAT_DEEP_LINK || '', ...process.argv]) deliverDevChatDeepLink(value)
    }
    if (!businessMode) {
      // 窗口创建后再加载构建服务，减少首屏前的同步模块解析。
      const { registerNsisHandlers } = require('./nsis-builder')
      const { registerWorkbenchHandlers } = require('./workbench/workbench-handlers')
      nsisCleanup = registerNsisHandlers(getMainWindow)
      workbenchCleanup = registerWorkbenchHandlers(getMainWindow)
    }
    const autoUpdateModule = getAutoUpdateModule()
    if (autoUpdateModule) {
      currentAutoUpdateModule = autoUpdateModule
      if (typeof autoUpdateModule.registerUpdateHandlers === 'function') {
        autoUpdateModule.registerUpdateHandlers()
      }
      autoUpdateModule.autoUpdateApp(getMainWindow(), { pageUrl: rendererTarget.page, pageRoot: rendererTarget.root }).catch((error) => {
        console.error('自动更新初始化失败:', error)
        void showNativeError(error, getMainWindow, appLogger.file)
      })
    } else if (businessMode) {
      console.error('业务窗口未能加载自动更新模块，更新接口将不可用')
    }

    app.on('activate', showMainWindow)
    app.on('before-quit', () => {
      if (eventCleanup) eventCleanup()
      if (typeof workbenchCleanup === 'function') workbenchCleanup()
      if (typeof nsisCleanup === 'function') nsisCleanup()
      if (typeof chatProjectPickerCleanup === 'function') chatProjectPickerCleanup()
      if (typeof chatRevealFileCleanup === 'function') chatRevealFileCleanup()
      if (chatTerminalCleanup) chatTerminalCleanup.dispose()
      if (typeof chatDeepLinkCleanup === 'function') chatDeepLinkCleanup()
      if (typeof chatBrowserOpenCleanup === 'function') chatBrowserOpenCleanup()
      if (typeof chatBrowserBridgeCleanup === 'function') chatBrowserBridgeCleanup()
      if (typeof processGuardCleanup === 'function') processGuardCleanup()
      if (typeof sessionSecurityCleanup === 'function') sessionSecurityCleanup()
      if (typeof protocolCleanup === 'function') protocolCleanup()
      if (typeof currentAutoUpdateModule?.disposeAutoUpdate === 'function') currentAutoUpdateModule.disposeAutoUpdate()
      currentAutoUpdateModule = null
      chatProjectPickerCleanup = null
      chatRevealFileCleanup = null
      chatTerminalCleanup = null
      chatDeepLinkCleanup = null
      chatBrowserOpenCleanup = null
      chatBrowserBridgeCleanup = null
      urlHeaderPage = ''
      urlHeaderController = null
      if (businessMode && developmentUserDataPath) removeDirectorySync(developmentUserDataPath)
    })
  }).catch((error) => {
    appLogger.error('startup-failed', { detail: error instanceof Error ? error.stack || error.message : String(error) })
    void showNativeError(error, getMainWindow, appLogger.file)
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}

module.exports = {
  getMainWindow,
  createWindow,
  getAutoUpdateModule
}
