const { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, Notification, shell, Tray, utilityProcess } = require('electron')
const { once } = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const { registerChatCacheHandlers, resolveChatCacheDirectory } = require('../injected-runtime/vue-userList/electron/chat-cache')
const { bindWorkbenchWindow, createChatWindowIpcHandler, createChatWindowIpcListener } = require('../workbench/ipc-guard')
const {
  activateBrowserTab,
  closeBrowserTab,
  configureBrowserHost,
  disposeBrowser,
  getBrowserState,
  goBackBrowser,
  goForwardBrowser,
  handleBrowserCommand,
  handleWindowClosed,
  navigateBrowser,
  newBrowserTab,
  reloadBrowser,
  setPanelBounds,
  showBrowser,
  stopBrowser
} = require('./browser-driver')
const { createElectronTerminalSession } = require('../workbench/electron-terminal-session')
const { stopChatBackend } = require('./backend-lifecycle')
const { DEEP_LINK_SCHEME, extractDeepLinkFromArgv, isChatDeepLink, normalizeChatDeepLink } = require('./deep-link')

// 双模式数据目录：安装目录可写时放程序旁 chat-data（绿色模式），只读位置退回系统用户数据目录；
// 设置里更换过目录时以记录文件为准。开发版始终用项目内 .chat-data，vue + electron + nestJS 开发链路不变。
const defaultUserData = app.getPath('userData')
const dataSettingsFile = path.join(defaultUserData, 'chat-data-root.json')
const dataDirectory = resolveChatCacheDirectory({ packaged: app.isPackaged, executablePath: app.getPath('exe'), projectRoot: path.resolve(__dirname, '../../..'), userDataPath: defaultUserData, settingsFile: dataSettingsFile })
const runtimeDirectory = path.join(dataDirectory, 'runtime')
const workspaceDirectory = path.join(dataDirectory, 'workspace')
fs.mkdirSync(runtimeDirectory, { recursive: true })
fs.mkdirSync(workspaceDirectory, { recursive: true })
app.setPath('userData', runtimeDirectory)
app.setPath('sessionData', path.join(runtimeDirectory, 'session'))
app.setAppUserModelId('local.dialogue.workbench')

let mainWindow = null
let windowCreation = null
let backend = null
let tray = null
let windowClosing = false
let quitting = false
let backendStopped = false
// 单窗口聊天：唯一主窗口承载托盘与关闭策略，缓存与终端会话都归属该窗口。
const deepLinkReadyWindows = new Set()
const pendingDeepLinks = []
const terminalOwners = new Map()
let terminalSession = null
let chatCache = null
let chatOrigin = ''

// 固定当前桌面主窗口，用于缓存握手判定与 second-instance 恢复。
function getWindow () { return mainWindow && !mainWindow.isDestroyed() ? mainWindow : null }

// IPC 事件所属窗口：校验请求来自当前可信聊天主窗口。
function windowOf (event) {
  const window = BrowserWindow.fromWebContents(event?.sender)
  return window && !window.isDestroyed() ? window : null
}

// 单窗口模式：深度链接固定投递给唯一主窗口。
function selectChatDeepLinkWindow () {
  return getWindow()
}

// 把窗口带到前台并恢复最小化状态，供二次唤醒或深度链接打开时使用。
function focusChatWindow (window) {
  if (!window || window.isDestroyed()) return
  if (window.isMinimized()) window.restore()
  if (!window.isVisible()) window.show()
  window.focus()
}

// 将深度链接投递给已就绪窗口；窗口尚未就绪时排队，等渲染层调用 ready 后统一取走。
function deliverChatDeepLink (raw) {
  const link = normalizeChatDeepLink(raw)
  if (!link) return
  const target = selectChatDeepLinkWindow()
  if (target && deepLinkReadyWindows.has(target.webContents.id)) {
    focusChatWindow(target)
    target.webContents.send('chat-deeplink:open', link)
    return
  }
  if (!pendingDeepLinks.includes(link)) pendingDeepLinks.push(link)
  if (target) {
    focusChatWindow(target)
  } else if (app.isReady()) {
    void createChatWindow().catch(() => {})
  }
}

// 最小化到托盘时创建常驻托盘：点击恢复窗口，右键提供退出。
function createTray () {
  if (tray && !tray.isDestroyed()) return tray
  tray = new Tray(path.join(__dirname, '../icon/icon.ico'))
  tray.setToolTip('998_code')
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '打开 998_code', click: () => { const window = getWindow(); if (window) { window.show(); window.focus() } } },
    { label: '退出', click: () => app.quit() }
  ]))
  tray.on('click', () => { const window = getWindow(); if (window) { window.show(); window.focus() } })
  return tray
}

// 启动随包后端，收到真实监听地址后才打开页面；退出或超时均返回明确错误。
function startBackend () {
  return new Promise((resolve, reject) => {
    let ready = false
    const timer = setTimeout(() => { backend?.kill(); reject(new Error('应用服务启动超时')) }, 45000)
    backend = utilityProcess.fork(path.join(__dirname, 'backend.js'), [], {
      cwd: workspaceDirectory,
      env: { ...process.env, WORKSPACE_ROOT: workspaceDirectory, CHAT_DATA_DIRECTORY: dataDirectory },
      stdio: 'pipe',
      serviceName: '998_code 服务'
    })
    // 启动日志仅写入安装数据目录，不记录请求正文或模型密钥。
    backend.stdout.on('data', chunk => fs.appendFileSync(path.join(dataDirectory, 'service.log'), chunk))
    backend.stderr.on('data', chunk => fs.appendFileSync(path.join(dataDirectory, 'service.log'), chunk))
    // 内置浏览器命令：后端工具经 parentPort 请求主进程驱动隐藏页面，结果按 id 回给请求方。
    backend.on('message', message => {
      if (!message || message.type !== 'browser') return
      handleBrowserCommand(message)
        .then(result => backend.postMessage({ type: 'browser-response', id: message.id, ok: true, result }))
        .catch(error => backend.postMessage({ type: 'browser-response', id: message.id, ok: false, error: error instanceof Error ? error.message : '浏览器操作失败' }))
    })
    // 只接受内置服务的本机地址，防止错误地址获得页面桥接能力。
    backend.once('message', message => {
      clearTimeout(timer)
      try {
        const url = new URL(message.url)
        if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || !url.port) throw new Error('应用服务地址无效')
        ready = true
        resolve(url.origin)
      } catch (error) { reject(error) }
    })
    // 已显示窗口时服务意外停止，通知用户并正常保存会话后退出。
    backend.once('exit', code => {
      backend = null
      clearTimeout(timer)
      if (!ready) reject(new Error(`应用服务启动失败，退出码 ${code}`))
      else if (!quitting) { dialog.showErrorBox('应用服务已停止', `退出码 ${code}，请重新打开应用。`); app.quit() }
    })
  })
}

// 创建唯一聊天窗口：已有窗口或正在创建时复用同一窗口，不再创建第二个窗口。
async function createChatWindow () {
  const existing = getWindow()
  if (existing) {
    focusChatWindow(existing)
    return existing
  }
  if (windowCreation) return windowCreation
  windowCreation = openChatWindow().finally(() => { windowCreation = null })
  return windowCreation
}

// 打开聊天窗口并加载唯一主页面：加载页可关闭窗口；业务页面只信任本次启动的服务地址。
async function openChatWindow () {
  startChatInfrastructure()
  const loadingHtml = await fs.promises.readFile(path.join(__dirname, 'loading.html'))
  const loadingUrl = `data:text/html;charset=utf-8;base64,${loadingHtml.toString('base64')}`
  let loading = true
  const window = new BrowserWindow({
    // 在基础 1100×740 尺寸上宽高各增加 20%，常规屏幕一屏放下侧栏与会话区。
    width: 1320, height: 888, minWidth: 720, minHeight: 540,
    title: '998_code', frame: false, show: false, backgroundColor: '#fafaf9',
    icon: path.join(__dirname, '../icon/icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  mainWindow = window
  const contentsId = window.webContents.id
  window.on('closed', () => {
    deepLinkReadyWindows.delete(contentsId)
    if (mainWindow === window) mainWindow = null
    handleWindowClosed()
    // 结束该窗口名下的终端会话。
    for (const [sessionId, ownerId] of [...terminalOwners]) {
      if (ownerId === contentsId) { terminalOwners.delete(sessionId); void terminalSession?.kill(sessionId) }
    }
  })
  // 主框架重新导航或渲染进程退出后撤销就绪标记，期间到达的链接先排队等新页面重新领取。
  window.webContents.on('did-start-navigation', (details) => {
    if (details?.isMainFrame && !details?.isSameDocument) deepLinkReadyWindows.delete(contentsId)
  })
  window.webContents.on('render-process-gone', () => { deepLinkReadyWindows.delete(contentsId) })
  // 记录真正开始的关闭，切页被关窗取消时不提示启动故障。
  window.on('close', event => { if (!event.defaultPrevented) windowClosing = true })
  const trusted = url => {
    if (loading && url === loadingUrl) return true
    try { return Boolean(chatOrigin) && new URL(url).origin === chatOrigin } catch { return false }
  }
  bindWorkbenchWindow(window, trusted)
  // 逐窗口导航安全：只允许加载页与本机服务地址，外链交给系统浏览器。
  window.webContents.on('will-navigate', (event, url) => {
    if (isChatDeepLink(url)) { event.preventDefault(); deliverChatDeepLink(url); return }
    if (!trusted(url)) event.preventDefault()
  })
  window.webContents.on('will-redirect', (event, url) => { if (!trusted(url)) event.preventDefault() })
  // 交互视图沙箱的子框架导航限制：仅放行 about:blank 与 about:srcdoc（内联渲染用 srcdoc 子框架），
  // 其余子框架导航一律拦截，防止生成脚本通过 location 把子框架带去外部或本机地址；主框架沿用上面的 trusted 逻辑。
  window.webContents.on('will-frame-navigate', (event) => {
    if (event.isMainFrame) return
    const url = String(event.url || '')
    if (url === 'about:blank' || url.startsWith('about:srcdoc')) return
    event.preventDefault()
  })
  window.setWindowOpenHandler(({ url }) => {
    if (isChatDeepLink(url)) { deliverChatDeepLink(url); return { action: 'deny' } }
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.session.setPermissionRequestHandler((contents, permission, callback) => callback(false))

  // 首帧绘制后立即显示加载页；后端启动完成后切换为就绪地址。
  const firstFrame = once(window, 'ready-to-show')
  await Promise.all([window.loadURL(loadingUrl), firstFrame])
  if (window.isDestroyed() || mainWindow !== window) return window
  window.show()

  if (!backend) chatOrigin = await startBackend()
  if (window.isDestroyed() || mainWindow !== window) return window
  if (chatCache) chatCache.attachWindow(window)
  await window.loadURL(`${chatOrigin}/#/chat`)
  loading = false
  window.webContents.navigationHistory.clear()
  return window
}

// 聊天窗口 IPC：只注册一次；信任判定按发送方所属窗口解析，操作作用于发起请求的窗口。
function startChatIpc () {
  chatCache = registerChatCacheHandlers(getWindow, dataDirectory, createChatWindowIpcHandler, { settingsFile: dataSettingsFile })
  // toTray 为真时隐藏窗口并驻留托盘，否则普通最小化到任务栏。
  ipcMain.on('chat-window:minimize', createChatWindowIpcListener((event, toTray) => {
    const requester = windowOf(event)
    if (!requester) return
    if (toTray) { createTray(); requester.hide() } else requester.minimize()
  }))
  ipcMain.on('chat-window:maximize', createChatWindowIpcListener((event) => {
    const requester = windowOf(event)
    if (requester) requester.isMaximized() ? requester.unmaximize() : requester.maximize()
  }))
  ipcMain.on('chat-window:close', createChatWindowIpcListener((event) => { windowOf(event)?.close() }))
  // 标题栏通知铃铛的测试通知。
  ipcMain.on('chat-window:notify', createChatWindowIpcListener(() => {
    if (Notification.isSupported()) new Notification({ title: '998_code', body: '通知测试' }).show()
  }))
  // 深度链接：渲染层挂载后领取启动排队的链接，并标记该窗口可接收后续协议唤醒。
  ipcMain.handle('chat-deeplink:ready', createChatWindowIpcHandler((event) => {
    const requester = windowOf(event)
    if (!requester) return []
    deepLinkReadyWindows.add(requester.webContents.id)
    return pendingDeepLinks.splice(0)
  }))
  // 系统剪贴板写入：复制深度链接时不受页面剪贴板权限限制。
  ipcMain.handle('chat-clipboard:write', createChatWindowIpcHandler((_event, text) => {
    clipboard.writeText(String(text || ''))
    return true
  }))
  // 系统目录选择框：新建项目关联文件夹等场景复用；取消时返回空字符串。
  ipcMain.handle('chat-window:pick-directory', createChatWindowIpcHandler(async (event, title) => {
    const requester = windowOf(event)
    const result = await dialog.showOpenDialog(requester, { title: String(title || '选择目录'), properties: ['openDirectory', 'createDirectory'] })
    return result.canceled ? '' : result.filePaths[0]
  }))
  // 用户主动打开内置浏览器右侧面板：可选传入地址，缺省回到 AI 上次浏览的页面。
  configureBrowserHost({
    getWindow,
    // 安装版主窗口没有独立标题栏视图，面板原生视图直接叠加在窗口内容视图上。
    addView: (view) => {
      const window = getWindow()
      if (!window) return
      window.contentView.addChildView(view)
    },
    removeView: (view) => {
      const window = getWindow()
      if (!window) return
      window.contentView.removeChildView(view)
    },
    getPageOrigin: () => ({ x: 0, y: 0 }),
    // 页面内 Ctrl+L 等快捷键把焦点从原生视图归还给渲染层，地址栏才能接收键盘输入。
    focusRenderer: () => {
      const window = getWindow()
      if (window && !window.isDestroyed()) window.webContents.focus()
    },
    notify: (payload) => {
      const window = getWindow()
      if (!window) return
      window.webContents.send('chat-browser:event', payload)
    }
  })
  ipcMain.handle('chat-browser:open', createChatWindowIpcHandler(async (event, url) => showBrowser(url)))
  // 地址栏导航、标签页管理与前进后退操作；与工具命令共用同一浏览器驱动。
  ipcMain.handle('chat-browser:navigate', createChatWindowIpcHandler(async (event, url) => navigateBrowser(url)))
  ipcMain.handle('chat-browser:new-tab', createChatWindowIpcHandler(async (event, url) => newBrowserTab(url)))
  ipcMain.handle('chat-browser:activate-tab', createChatWindowIpcHandler(async (event, tabId) => activateBrowserTab(tabId)))
  ipcMain.handle('chat-browser:close-tab', createChatWindowIpcHandler(async (event, tabId) => closeBrowserTab(tabId)))
  ipcMain.handle('chat-browser:back', createChatWindowIpcHandler(async () => goBackBrowser()))
  ipcMain.handle('chat-browser:forward', createChatWindowIpcHandler(async () => goForwardBrowser()))
  ipcMain.handle('chat-browser:stop', createChatWindowIpcHandler(async () => stopBrowser()))
  // 在系统默认浏览器中打开当前网页，仅放行 http/https 地址。
  ipcMain.handle('chat-browser:external', createChatWindowIpcHandler(async (event, url) => {
    const target = String(url || '').trim()
    if (!/^https?:\/\//i.test(target)) throw new Error('只允许打开 http/https 页面')
    await shell.openExternal(target)
    return true
  }))
  ipcMain.handle('chat-browser:state', createChatWindowIpcHandler(() => getBrowserState()))
  ipcMain.handle('chat-browser:reload', createChatWindowIpcHandler(() => reloadBrowser()))
  ipcMain.on('chat-browser:bounds', createChatWindowIpcListener((_event, bounds) => setPanelBounds(bounds)))
  // 工具卡路径点击：在系统文件管理器中显示工作区文件。每次现读工作区根目录（后端持久化文件）并
  // 校验路径边界，只放行工作区内的路径；返回空字符串表示成功，否则为给用户的错误提示。
  ipcMain.handle('chat-window:reveal-file', createChatWindowIpcHandler((event, rawPath) => {
    const requested = String(rawPath || '').trim()
    if (!requested) return '缺少路径'
    let root = ''
    try {
      const raw = fs.readFileSync(path.join(dataDirectory, 'workspace-root.json'), 'utf8')
      root = String(JSON.parse(raw).root || '')
    } catch { root = '' }
    if (!root) return '尚未设置工作区目录'
    const absolute = path.isAbsolute(requested) ? requested : path.join(root, requested)
    const relative = path.relative(path.resolve(root), path.resolve(absolute))
    if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return '路径不在工作区内'
    if (!fs.existsSync(path.resolve(absolute))) return '文件不存在或已被删除'
    shell.showItemInFolder(path.resolve(absolute))
    return ''
  }))
  // 内置终端：真实 PTY 会话（node-pty），渲染进程只拿 sessionId，不接触进程句柄。
  // 事件路由到会话所属主窗口；窗口关闭时结束其名下全部会话。
  terminalSession = createElectronTerminalSession()
  terminalSession.onEvent(terminalEvent => {
    const ownerId = terminalOwners.get(terminalEvent.sessionId)
    const target = BrowserWindow.getAllWindows().find(item => !item.isDestroyed() && item.webContents.id === ownerId)
    if (!target) return
    // 会话层统一发出 data 事件，聊天终端面板约定 output，这里转换事件名。
    const payload = terminalEvent.type === 'data'
      ? { type: 'output', sessionId: terminalEvent.sessionId, data: terminalEvent.data }
      : terminalEvent
    target.webContents.send('chat-terminal:event', payload)
  })
  ipcMain.handle('chat-terminal:create', createChatWindowIpcHandler(async (event, payload) => {
    const request = payload || {}
    const cwd = String(request.cwd || '').trim()
    if (!cwd || !fs.existsSync(cwd)) throw new Error('终端启动目录不存在')
    const created = await terminalSession.create(path.resolve(cwd), request.dimensions || {})
    const sessionId = typeof created === 'string' ? created : created?.sessionId
    if (!sessionId) throw new Error('终端会话创建失败')
    terminalOwners.set(sessionId, event.sender.id)
    return sessionId
  }))
  ipcMain.on('chat-terminal:write', createChatWindowIpcListener((event, sessionId, data) => terminalSession.write(sessionId, data)))
  ipcMain.on('chat-terminal:resize', createChatWindowIpcListener((event, sessionId, cols, rows) => terminalSession.resize(sessionId, cols, rows)))
  ipcMain.handle('chat-terminal:kill', createChatWindowIpcHandler(async (event, sessionId) => {
    terminalOwners.delete(sessionId)
    return terminalSession.kill(sessionId)
  }))
}

// 一次性装配：IPC、终端会话、缓存模块只注册一份；主窗口关闭后重新打开时复用。
let infrastructureStarted = false
function startChatInfrastructure () {
  if (infrastructureStarted) return
  infrastructureStarted = true
  startChatIpc()
}

// 启动主流程：注册 IPC 后创建唯一主窗口。
async function startDesktop () {
  await createChatWindow()
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  // 启动参数中的深度链接在窗口就绪前排队，避免导航到加载页时丢失。
  const initialDeepLink = extractDeepLinkFromArgv(process.argv)
  if (initialDeepLink) pendingDeepLinks.push(initialDeepLink)
  // macOS 通过 open-url 传递协议地址，必须在 ready 前监听并阻止默认行为。
  app.on('open-url', (event, url) => {
    event.preventDefault()
    deliverChatDeepLink(url)
  })
  // 再次打开同一安装版时激活已有窗口并转交新链接，不启动第二份后端。
  app.on('second-instance', (_event, argv) => {
    const link = extractDeepLinkFromArgv(argv)
    if (link) {
      const target = selectChatDeepLinkWindow()
      if (target) focusChatWindow(target)
      deliverChatDeepLink(link)
      return
    }
    if (getWindow()) focusChatWindow(mainWindow)
    else if (app.isReady()) void createChatWindow().catch(() => {})
  })
  // 初始化失败直接显示安装数据目录中的诊断位置。
  app.whenReady().then(async () => {
    // 安装版启动时注册自定义协议，Windows 写入当前用户协议处理程序；开发版不注册避免占用系统协议。
    if (app.isPackaged) {
      try { app.setAsDefaultProtocolClient(DEEP_LINK_SCHEME) } catch { /* 协议注册失败不阻断启动 */ }
    }
    await startDesktop()
  }).catch(error => {
    if (windowClosing || quitting) return
    dialog.showErrorBox('启动失败', `${error.message}\n数据与日志目录：${dataDirectory}`)
    app.quit()
  })
  // 最后一个窗口正常关闭后退出应用，缓存模块已完成写入。
  app.on('window-all-closed', () => app.quit())
  // 先尊重缓存模块的保存拦截，再等待调度器取消命令并保存中断结果。
  app.on('before-quit', event => {
    if (event.defaultPrevented || backendStopped || !backend) return
    event.preventDefault()
    if (quitting) return
    quitting = true
    void stopChatBackend(backend).finally(() => { backendStopped = true; app.quit() })
  })
  // 应用退出后结束内置后端并清理托盘，避免保留监听端口。
  app.on('will-quit', () => { quitting = true; disposeBrowser(); backend?.kill(); tray?.destroy() })
}
