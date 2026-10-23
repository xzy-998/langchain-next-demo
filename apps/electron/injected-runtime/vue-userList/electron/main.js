// vue-userList 独立桌面应用主进程，只保留页面运行和窗口控制能力。
const dns = require('node:dns')
const { app, BrowserWindow, dialog, ipcMain, Menu, Notification, protocol, shell, Tray } = require('electron')
const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('node:url')
const { autoUpdateApp } = require('./auto-update')
const packageConfig = require('./package.json')
const { assertBusinessSender, configureBusinessWindow } = require('./desktop-security')
const { registerChatCacheHandlers, resolveChatCacheDirectory } = require('./chat-cache')
const {
  registerDesktopProtocol,
  registerDesktopScheme,
  resolveDesktopPageUrl,
  resolvePageRoot
} = require('./desktop-protocol')

registerDesktopScheme(protocol)

// 避免检查更新时 IPv6 / HTTP2 在 Gitee 上长时间卡住。
if (typeof dns.setDefaultResultOrder === 'function') dns.setDefaultResultOrder('ipv4first')
app.commandLine.appendSwitch('disable-http2')
app.commandLine.appendSwitch('disable-features', 'AsyncDns')

function loadNotificationIdentity () {
  try {
    return require('./notification-identity')
  } catch {
    return require(path.join(__dirname, '..', '..', '..', 'workbench', 'notification-identity.js'))
  }
}

const { applyNotificationIdentity, createNotificationPayload, resolveNotificationAppName } = loadNotificationIdentity()
const notificationTitle = resolveNotificationAppName(packageConfig.notificationTitle)

const WINDOW_BACKGROUND = '#4d94f0'

let mainWindow = null
let startupWindow = null
let tray = null
let windowRevealed = false
let chatCache = null

app.setName(packageConfig.productName || packageConfig.name || 'vue-userList')

// 应用显示名称可变，本地数据目录固定归属于打包工作区。
if (packageConfig.workspaceId) {
  const userDataPath = path.join(app.getPath('appData'), packageConfig.workspaceId)
  fs.mkdirSync(userDataPath, { recursive: true })
  app.setPath('userData', userDataPath)
}

// 返回当前可用的应用窗口。
function getMainWindow () {
  if (!mainWindow || mainWindow.isDestroyed()) return null
  return mainWindow
}

// 先显示完全本地的启动反馈，业务页面在后台加载，不受远程资源阻塞。
const createStartupWindow = () => {
  const appTitle = app.getName().replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)
  const window = new BrowserWindow({
    width: 1200,
    height: 700,
    minWidth: 760,
    minHeight: 520,
    show: false,
    title: app.getName(),
    autoHideMenuBar: true,
    icon: getBundledFilePath('app.ico'),
    backgroundColor: '#f4f7fc',
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  startupWindow = window
  // 本地启动页首帧就绪即展示，不等待业务脚本、接口或更新检查。
  window.once('ready-to-show', () => {
    if (!window.isDestroyed() && !windowRevealed) window.show()
  })
  // 用户关闭启动窗口时同步关闭后台业务窗口，避免留下不可见进程。
  window.on('close', () => getMainWindow()?.destroy())
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
    <title>${appTitle}</title><style>
    html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;background:#f4f7fc;color:#203451;font-family:"Microsoft YaHei",sans-serif}
    main{text-align:center;padding:32px;max-width:640px}h1{margin:0 0 24px;font-size:26px;font-weight:600;overflow-wrap:anywhere}
    .spinner{width:34px;height:34px;margin:0 auto 24px;border:3px solid #d9e4f5;border-top-color:#3477cc;border-radius:50%;animation:spin 1s linear infinite}
    .status{margin:0;font-size:18px}.detail{margin:12px 0 0;color:#526580;font-size:14px;line-height:1.6}
    @keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.spinner{animation:none}}
    </style></head><body><!-- 应用名称与启动状态区 --><main aria-busy="true">
    <h1>${appTitle}</h1><div class="spinner" aria-hidden="true"></div><p class="status" role="status">正在启动</p>
    <p class="detail">正在准备应用界面，请稍候</p></main></body></html>`
  // 启动页不使用网络、业务预加载脚本或接口，确保其独立显示。
  window.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`).catch((error) => console.error('启动界面加载失败:', error))
}

// 业务首屏已有内容时切换窗口，保留用户在启动阶段调整的位置和窗口状态。
const revealMainWindow = () => {
  const window = getMainWindow()
  // 窗口已关闭或已完成切换时不再重复显示。
  if (!window || windowRevealed) return
  windowRevealed = true
  const startupMinimized = startupWindow?.isMinimized()
  const startupMaximized = startupWindow?.isMaximized()
  if (startupWindow && !startupWindow.isDestroyed()) window.setBounds(startupWindow.getBounds())
  window.show()
  if (startupMaximized) window.maximize()
  if (startupMinimized) window.minimize()
  else window.focus()
  startupWindow?.destroy()
  startupWindow = null
}

// 创建 vue-userList 主窗口并加载本地生产页面。
const createWindow = () => {
  windowRevealed = false
  createStartupWindow()
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 700,
    minWidth: 760,
    minHeight: 520,
    // 无法挂载 Vue 控制栏的前端保留系统窗口按钮。
    frame: packageConfig.nativeFrame === true,
    show: false,
    center: true,
    icon: getBundledFilePath('app.ico'),
    backgroundColor: WINDOW_BACKGROUND,
    paintWhenInitiallyHidden: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })
  // 窗口首帧可能只是空背景，由预加载脚本确认业务内容出现后再显示。
  mainWindow.on('closed', () => {
    startupWindow?.destroy()
    startupWindow = null
    windowRevealed = false
    mainWindow = null
  })
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url).catch(() => {})
    return { action: 'deny' }
  })
  const pagePath = getBundledFilePath(path.join('vue-dist', 'index.html'))
  const pageUrl = resolveDesktopPageUrl()
  configureBusinessWindow(mainWindow, pageUrl, resolvePageRoot(__dirname), pathToFileURL(pagePath).href)
  chatCache?.attachWindow(mainWindow)
  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    const detail = `错误 ${errorCode}：${errorDescription}\n${validatedURL || pageUrl}`
    dialog.showErrorBox('页面加载失败', detail)
    revealMainWindow()
  })
  if (!fs.existsSync(pagePath)) {
    dialog.showErrorBox('页面加载失败', `找不到业务页面：${pagePath}`)
    revealMainWindow()
  } else {
    mainWindow.loadURL(pageUrl).catch((error) => {
      // 用户在加载期间关闭应用时，不再访问已销毁的业务窗口。
      const window = getMainWindow()
      if (!window || window.webContents.isDestroyed()) return
      console.error('桌面协议加载失败，改用本地文件:', error)
      window.loadFile(pagePath).catch(() => revealMainWindow())
    })
  }
  return mainWindow
}

// 获取打包前后均可直接读取或执行的应用资源路径。
function getBundledFilePath (fileName) {
  const sourcePath = path.join(__dirname, fileName)
  const unpackedPath = sourcePath.replace('app.asar', 'app.asar.unpacked')
  return fs.existsSync(unpackedPath) ? unpackedPath : sourcePath
}

applyNotificationIdentity(app, {
  displayName: notificationTitle,
  appUserModelId: packageConfig.name || 'com.electron.vue-userlist',
  icon: getBundledFilePath('app.ico')
})

// 创建系统托盘，保证窗口隐藏后仍可由用户主动恢复或退出。
function createTray () {
  if (tray && !tray.isDestroyed()) return tray
  tray = new Tray(getBundledFilePath('app.ico'))
  tray.setToolTip(app.getName())
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '打开应用', click: showMainWindow },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() }
  ]))
  tray.on('click', showMainWindow)
  return tray
}

// 启动窗口闪烁并显示系统通知，保证隐藏到托盘后仍能看到消息提醒。
function startMessageReminder () {
  getMainWindow()?.flashFrame(true)
  if (Notification.isSupported()) {
    new Notification(createNotificationPayload({
      body: '您有一条新消息。',
      icon: getBundledFilePath('app.ico')
    })).show()
  }
}

// 停止窗口闪烁提醒。
function stopMessageReminder () {
  getMainWindow()?.flashFrame(false)
}

// 执行微信多开脚本，并在系统拒绝执行时向用户显示具体错误。
async function openWxScript () {
  const error = await shell.openPath(getBundledFilePath('微信多开.bat'))
  if (!error) return
  const options = { type: 'error', title: '启动失败', message: '微信多开脚本执行失败。', detail: error, buttons: ['确定'] }
  const window = getMainWindow()
  await (window ? dialog.showMessageBox(window, options) : dialog.showMessageBox(options))
}

// 仅允许业务窗口的可信主框架调用窗口能力。
const assertMainWindowSender = (event) => assertBusinessSender(event, getMainWindow())

// 注册 vue-userList 页面使用的窗口控制接口。
function registerWindowHandlers () {
  ipcMain.on('window:renderer-ready', (event) => {
    assertMainWindowSender(event)
    revealMainWindow()
  })
  ipcMain.on('window:minimize', (event, hide) => {
    assertMainWindowSender(event)
    const window = getMainWindow()
    if (!window) return
    hide ? window.hide() : window.minimize()
  })
  ipcMain.on('window:toggle-maximize', (event) => {
    assertMainWindowSender(event)
    const window = getMainWindow()
    if (!window) return
    window.isMaximized() ? window.restore() : window.maximize()
  })
  ipcMain.on('window:close', (event) => {
    assertMainWindowSender(event)
    getMainWindow()?.close()
  })
  ipcMain.on('message:start', (event) => {
    assertMainWindowSender(event)
    startMessageReminder()
  })
  ipcMain.on('message:stop', (event) => {
    assertMainWindowSender(event)
    stopMessageReminder()
  })
  ipcMain.on('wx:open', (event) => {
    assertMainWindowSender(event)
    openWxScript().catch((error) => console.error('微信多开脚本执行失败:', error))
  })
}

// 将已存在的窗口恢复到前台。
const showMainWindow = () => {
  const existing = getMainWindow()
  if (existing) {
    if (windowRevealed) {
      if (existing.isMinimized()) existing.restore()
      existing.show()
      existing.focus()
      existing.setAlwaysOnTop(true)
      existing.setAlwaysOnTop(false)
    } else if (startupWindow && !startupWindow.isDestroyed()) {
      // 加载期间再次打开应用时恢复启动反馈窗口。
      if (startupWindow.isMinimized()) startupWindow.restore()
      startupWindow.show()
      startupWindow.focus()
    }
    autoUpdateApp(existing).catch((error) => console.error('初始化业务应用自动更新失败:', error))
    return existing
  }
  const window = createWindow()
  autoUpdateApp(window).catch((error) => console.error('初始化业务应用自动更新失败:', error))
  return window
}

const hasSingleInstance = app.requestSingleInstanceLock()
if (!hasSingleInstance) {
  app.quit()
} else {
  app.on('second-instance', showMainWindow)
  app.whenReady().then(() => {
    // 安装版业务窗口与开发窗口使用同一缓存协议，但保留各自已有的来源校验。
    chatCache = registerChatCacheHandlers(getMainWindow, resolveChatCacheDirectory({
      packaged: app.isPackaged,
      executablePath: app.getPath('exe'),
      projectRoot: path.resolve(__dirname, '..')
    }), (getWindow, listener) => {
      // 仅允许已绑定业务窗口的可信主页面读写缓存。
      return async (event, ...args) => {
        assertBusinessSender(event, getWindow())
        return listener(event, ...args)
      }
    })
    if (typeof app.configureHostResolver === 'function') {
      app.configureHostResolver({ secureDnsMode: 'off' })
    }
    registerDesktopProtocol(protocol, {
      appRoot: __dirname,
      pageRoot: resolvePageRoot(__dirname),
      apiOrigin: packageConfig.apiOrigin,
      apiPrefixes: packageConfig.apiPrefixes
    })
    registerWindowHandlers()
    showMainWindow()
    createTray()
    app.on('activate', showMainWindow)
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
