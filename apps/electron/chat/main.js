const { app, BrowserWindow, ipcMain, dialog, shell, utilityProcess } = require('electron')
const { once } = require('node:events')
const fs = require('node:fs')
const path = require('node:path')
const { registerChatCacheHandlers, resolveChatCacheDirectory } = require('../injected-runtime/vue-userList/electron/chat-cache')
const { bindWorkbenchWindow, createTrustedIpcHandler, createTrustedIpcListener } = require('../workbench/ipc-guard')
const { stopChatBackend } = require('./backend-lifecycle')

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
let backend = null
let windowClosing = false
let quitting = false
let backendStopped = false

// 固定当前桌面主窗口，用于校验缓存与窗口控制请求来源。
function getWindow () { return mainWindow && !mainWindow.isDestroyed() ? mainWindow : null }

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

// 先显示本地加载页面，后端就绪后再切换到聊天界面。
async function startDesktop () {
  const loadingHtml = await fs.promises.readFile(path.join(__dirname, 'loading.html'))
  const loadingUrl = `data:text/html;charset=utf-8;base64,${loadingHtml.toString('base64')}`
  let loading = true
  let origin = ''
  mainWindow = new BrowserWindow({
    // 默认尺寸与 ChatGPT 桌面版一致，常规屏幕一屏放下侧栏与会话区。
    width: 1100, height: 740, minWidth: 720, minHeight: 540,
    title: '998_code', frame: false, show: false, backgroundColor: '#fafaf9',
    icon: path.join(__dirname, '../icon/icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  // 记录真正开始的关闭，切页被关窗取消时不提示启动故障。
  mainWindow.on('close', event => { if (!event.defaultPrevented) windowClosing = true })
  // 加载页可关闭窗口，业务页面只信任本次启动的服务地址。
  const trusted = url => {
    if (loading && url === loadingUrl) return true
    try { return Boolean(origin) && new URL(url).origin === origin } catch { return false }
  }
  bindWorkbenchWindow(mainWindow, trusted)
  // 所有窗口操作均校验发送者为当前可信主页面。
  ipcMain.on('chat-window:ready', createTrustedIpcListener(getWindow, () => mainWindow.show()))
  ipcMain.on('chat-window:minimize', createTrustedIpcListener(getWindow, () => mainWindow.minimize()))
  ipcMain.on('chat-window:maximize', createTrustedIpcListener(getWindow, () => mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize()))
  ipcMain.on('chat-window:close', createTrustedIpcListener(getWindow, () => mainWindow.close()))
  mainWindow.webContents.on('will-navigate', (event, url) => { if (!trusted(url)) event.preventDefault() })
  mainWindow.webContents.on('will-redirect', (event, url) => { if (!trusted(url)) event.preventDefault() })
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  mainWindow.webContents.session.setPermissionRequestHandler((contents, permission, callback) => callback(false))

  // 首帧绘制后立即显示加载页，再启动内置服务。
  const firstFrame = once(mainWindow, 'ready-to-show')
  await Promise.all([mainWindow.loadURL(loadingUrl), firstFrame])
  if (windowClosing || quitting || !getWindow()) return
  mainWindow.show()

  origin = await startBackend()
  if (windowClosing || quitting || !getWindow()) return
  const cache = registerChatCacheHandlers(getWindow, dataDirectory, createTrustedIpcHandler, { settingsFile: dataSettingsFile })
  cache.attachWindow(mainWindow)
  await mainWindow.loadURL(`${origin}/#/chat`)
  loading = false
  getWindow()?.webContents.navigationHistory.clear()
}

if (!app.requestSingleInstanceLock()) app.quit()
else {
  // 再次打开同一安装版时激活已有窗口，不启动第二份后端。
  app.on('second-instance', () => { if (getWindow()) { mainWindow.restore(); mainWindow.show(); mainWindow.focus() } })
  // 初始化失败直接显示安装数据目录中的诊断位置。
  app.whenReady().then(startDesktop).catch(error => {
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
  // 应用退出后结束内置后端，避免保留监听端口。
  app.on('will-quit', () => { quitting = true; backend?.kill() })
}
