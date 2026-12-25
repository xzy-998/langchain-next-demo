/**
 * Electron 主进程：创建「帧演工坊」桌面窗口，托管本地文件存储 IPC，
 * 通过 preload 桥接向渲染层提供项目、历史版本与模板的文件读写；
 * 窗口关闭、刷新或退出前先与渲染层做落盘握手，等待编辑内容写入完成。
 */

const { app, BrowserWindow, dialog, ipcMain, protocol, shell } = require('electron')
const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const path = require('node:path')
const { createPixiStore, resolveDataDirectory } = require('./file-store.cjs')

const APP_SCHEME = 'pixi'
const APP_HOST = 'app'
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`
const APP_ENTRY = `${APP_ORIGIN}/index.html`
const DEV_URL = (process.env.PIXI_ELECTRON_DEV_URL || 'http://127.0.0.1:33090/').replace(/\/?$/, '/')
const DIST_DIRECTORY = path.resolve(__dirname, '..', 'dist')
const FLUSH_TIMEOUT_MS = 5000
// 窗口与任务栏图标：Windows 使用多尺寸 ICO，其余平台使用 PNG
const ICON_PATH = path.join(__dirname, '..', 'build', process.platform === 'win32' ? 'icon.ico' : 'icon.png')

// 静态资源 MIME 映射：打包后通过自定义 pixi:// 协议提供 dist 目录内容
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wasm': 'application/wasm',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
}

// Windows 任务栏与快捷方式使用独立应用标识，与 electron-builder 的 appId 保持一致
if (process.platform === 'win32') app.setAppUserModelId('com.pixi-lowcode.desktop')

// 支持通过环境变量指定独立用户数据目录，便于桌面端自动化测试隔离配置与单实例锁
if (typeof process.env.PIXI_ELECTRON_USER_DATA === 'string' && process.env.PIXI_ELECTRON_USER_DATA.trim()) {
  app.setPath('userData', path.resolve(process.env.PIXI_ELECTRON_USER_DATA))
}

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
  },
])

let mainWindow = null
let store = null
let settingsFile = ''
let rendererReady = false
let forceClose = false
let flushingClose = false
let reloading = false
let quitRequested = false
let pendingFlush = null
/** 进行中的数据目录迁移（set-directory）任务：关闭、退出或刷新前需要等待其完成 */
let activeStorageOperation = null

/** 根据扩展名返回响应 MIME 类型 */
function mimeTypeOf(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
}

/** 判断地址是否属于本应用页面（开发模式为开发服务器同源，打包后为 pixi://app） */
function isAppUrl(url) {
  try {
    const parsed = new URL(url)
    if (app.isPackaged) return parsed.protocol === `${APP_SCHEME}:` && parsed.host === APP_HOST
    return parsed.origin === new URL(DEV_URL).origin
  } catch {
    return false
  }
}

/** 外部协议链接（网页、邮件、电话）交给系统默认程序打开 */
function isExternalLinkUrl(url) {
  return /^(https?:|mailto:|tel:)/i.test(String(url || '').trim())
}

/** 打包后通过 pixi:// 协议读取 dist 目录中的静态文件，禁止越出 dist 目录 */
async function serveAppFile(request) {
  let pathname = '/'
  try {
    pathname = decodeURIComponent(new URL(request.url).pathname)
  } catch {
    return new Response('请求地址无效', { status: 400 })
  }
  if (!pathname || pathname === '/') pathname = '/index.html'
  const relative = pathname.replace(/^\/+/, '')
  const target = path.resolve(DIST_DIRECTORY, relative)
  if (target !== DIST_DIRECTORY && !target.startsWith(DIST_DIRECTORY + path.sep)) {
    return new Response('禁止访问', { status: 403 })
  }
  let filePath = target
  try {
    const stats = await fs.stat(filePath)
    if (stats.isDirectory()) filePath = path.join(filePath, 'index.html')
  } catch {
    // 单页应用回退：无扩展名的路径统一返回 index.html
    if (!path.extname(relative)) filePath = path.join(DIST_DIRECTORY, 'index.html')
  }
  try {
    const data = await fs.readFile(filePath)
    return new Response(data, {
      headers: { 'Content-Type': mimeTypeOf(filePath), 'Cache-Control': 'no-cache' },
    })
  } catch {
    return new Response('未找到文件', { status: 404 })
  }
}

/** 只允许主窗口的渲染进程调用本地存储 IPC */
function assertTrusted(event) {
  if (!mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents) {
    throw new Error('未授权的本地存储访问')
  }
}

/** 完成一次落盘握手（超时、渲染层应答或窗口关闭时调用） */
function completeFlush(requestId, error) {
  if (!pendingFlush || pendingFlush.requestId !== requestId) return
  clearTimeout(pendingFlush.timer)
  const { resolve } = pendingFlush
  pendingFlush = null
  resolve(typeof error === 'string' ? error : '')
}

/** 向渲染层发送落盘请求并等待应答；渲染层未就绪时立即返回，已有握手进行中时复用同一次握手 */
function requestRendererFlush(timeoutMs = FLUSH_TIMEOUT_MS) {
  if (!mainWindow || mainWindow.isDestroyed() || !rendererReady) return Promise.resolve('')
  if (pendingFlush) return pendingFlush.wait
  const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  let settle = () => undefined
  const wait = new Promise((resolve) => {
    settle = resolve
  })
  const timer = setTimeout(() => completeFlush(requestId, '等待页面保存超时'), timeoutMs)
  pendingFlush = { requestId, resolve: settle, timer, wait }
  try {
    mainWindow.webContents.send('pixi-storage:flush', requestId)
  } catch {
    completeFlush(requestId, '无法通知页面保存')
  }
  return wait
}

/** 等待进行中的数据目录迁移操作结束，避免关闭或刷新中断搬迁 */
function waitForActiveStorageOperation() {
  return activeStorageOperation ? activeStorageOperation.catch(() => undefined) : Promise.resolve()
}

/** 关闭/刷新前统一等待：先让渲染层落盘，再等待进行中的数据目录迁移 */
async function flushRendererAndStorage() {
  const error = await requestRendererFlush()
  await waitForActiveStorageOperation()
  return error
}

/** 刷新页面前先等待渲染层落盘与数据迁移完成，再重置就绪状态并重新加载 */
function reloadWindow() {
  if (!mainWindow || mainWindow.isDestroyed() || reloading) return
  reloading = true
  void flushRendererAndStorage().then((error) => {
    reloading = false
    if (!mainWindow || mainWindow.isDestroyed()) return
    if (error) console.warn(`[pixi-lowcode] 刷新前保存未完成：${error}`)
    rendererReady = false
    mainWindow.webContents.reload()
  })
}

/** 记录用户更换的数据目录；写入失败时由调用方决定是否回滚搬迁 */
function writeSettings(directory) {
  try {
    fsSync.mkdirSync(path.dirname(settingsFile), { recursive: true })
    const temporary = `${settingsFile}.tmp`
    fsSync.writeFileSync(temporary, JSON.stringify({ directory }, null, 2), 'utf8')
    fsSync.renameSync(temporary, settingsFile)
  } catch (error) {
    throw new Error(`记录数据目录失败：${error instanceof Error ? error.message : '未知错误'}`)
  }
}

/** 注册本地存储相关 IPC 接口，统一校验调用来源 */
function registerStorageIpc() {
  const handle = (channel, handler) => {
    ipcMain.handle(channel, async (event, ...args) => {
      assertTrusted(event)
      return handler(...args)
    })
  }
  handle('pixi-storage:info', () => ({ directory: store.directory }))
  handle('pixi-storage:stats', () => store.stats())
  handle('pixi-storage:list-projects', () => store.listProjects())
  handle('pixi-storage:get-project', (id) => store.getProject(id))
  handle('pixi-storage:put-project', (project) => store.putProject(project))
  handle('pixi-storage:delete-project', (id) => store.deleteProject(id))
  handle('pixi-storage:list-versions', (projectId) => store.listVersions(projectId))
  handle('pixi-storage:put-version', (record) => store.putVersion(record))
  handle('pixi-storage:delete-version', (id) => store.deleteVersion(id))
  handle('pixi-storage:delete-versions', (projectId) => store.deleteVersions(projectId))
  handle('pixi-storage:read-snippets', (kind) => store.readSnippets(kind))
  handle('pixi-storage:write-snippets', (kind, list) => store.writeSnippets(kind, list))
  handle('pixi-storage:ready', () => {
    rendererReady = true
    return true
  })
  handle('pixi-storage:flushed', (payload) => {
    if (payload && typeof payload === 'object') {
      completeFlush(String(payload.requestId || ''), typeof payload.error === 'string' ? payload.error : '')
    }
    return true
  })
  handle('pixi-storage:choose-directory', async () => {
    const options = {
      title: '选择数据存储目录',
      buttonLabel: '选择此目录',
      properties: ['openDirectory', 'createDirectory'],
    }
    const result =
      mainWindow && !mainWindow.isDestroyed() ? await dialog.showOpenDialog(mainWindow, options) : await dialog.showOpenDialog(options)
    if (result.canceled || !result.filePaths || result.filePaths.length === 0) return ''
    return result.filePaths[0]
  })
  handle('pixi-storage:set-directory', async (target) => {
    if (typeof target !== 'string' || !target.trim()) throw new Error('数据目录无效')
    const operation = (async () => {
      const previous = store.directory
      const directory = await store.relocate(target)
      try {
        writeSettings(directory)
      } catch (error) {
        // 记录新目录失败时把数据搬回原目录，保持下次启动与当前数据一致
        if (directory !== previous) {
          try {
            await store.relocate(previous)
          } catch {
            // 回滚失败时保留当前新目录，并向界面报错
          }
        }
        throw error
      }
      return directory
    })()
    activeStorageOperation = operation
    try {
      return await operation
    } finally {
      if (activeStorageOperation === operation) activeStorageOperation = null
    }
  })
  handle('pixi-storage:open-directory', async () => {
    await fs.mkdir(store.directory, { recursive: true })
    const error = await shell.openPath(store.directory)
    if (error) throw new Error(`无法打开数据目录：${error}`)
    return true
  })
}

/** 绑定窗口安全策略、刷新拦截与关闭前落盘握手 */
function bindWindowEvents(window) {
  window.once('ready-to-show', () => {
    if (!window.isDestroyed()) window.show()
  })
  window.on('close', (event) => {
    if (forceClose || (!rendererReady && !activeStorageOperation)) return
    event.preventDefault()
    if (flushingClose) return
    flushingClose = true
    void flushRendererAndStorage().then((error) => {
      flushingClose = false
      if (error) console.warn(`[pixi-lowcode] 关闭前保存未完成：${error}`)
      forceClose = true
      // macOS 等通过应用退出（Cmd+Q）触发的关闭：落盘完成后继续退出应用而不是留下无窗口进程
      if (quitRequested) app.quit()
      else if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close()
      else app.quit()
    })
  })
  window.on('query-session-end', (event) => {
    // Windows 关机/注销/重启前先阻止会话结束，等待页面与迁移落盘后再关闭窗口
    if (forceClose) return
    event.preventDefault()
    if (flushingClose) return
    flushingClose = true
    void flushRendererAndStorage().finally(() => {
      flushingClose = false
      forceClose = true
      if (!window.isDestroyed()) window.destroy()
      app.quit()
    })
  })
  window.on('closed', () => {
    if (pendingFlush) completeFlush(pendingFlush.requestId, '窗口已关闭')
    if (mainWindow === window) mainWindow = null
    rendererReady = false
  })
  window.webContents.on('render-process-gone', () => {
    rendererReady = false
  })
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isExternalLinkUrl(url)) {
      void shell.openExternal(url)
      return { action: 'deny' }
    }
    // 允许导出 PDF 打印页、演讲者视图与导出结果新窗口等应用内弹出窗口，并使用安全的子窗口配置
    if (url === '' || url === 'about:blank' || /^blob:/i.test(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          backgroundColor: '#ffffff',
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            spellcheck: false,
          },
        },
      }
    }
    return { action: 'deny' }
  })
  window.webContents.on('did-create-window', (child) => {
    // 子窗口（打印页、演讲者视图、导出结果）同样禁止加载任意本地/远程页面，外链交给系统浏览器
    child.webContents.setWindowOpenHandler(({ url }) => {
      if (isExternalLinkUrl(url)) void shell.openExternal(url)
      return { action: 'deny' }
    })
    child.webContents.on('will-navigate', (event, url) => {
      if (/^(blob:|about:blank)/i.test(url)) return
      event.preventDefault()
      if (isExternalLinkUrl(url)) void shell.openExternal(url)
    })
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return
    event.preventDefault()
    if (isExternalLinkUrl(url)) void shell.openExternal(url)
  })
  window.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return
    const key = String(input.key || '').toLowerCase()
    const mod = input.control || input.meta
    // 拦截 Ctrl/Cmd+R 与 F5：先等待渲染层落盘再刷新，避免直接刷新丢失未保存编辑
    if ((mod && key === 'r') || key === 'f5') {
      event.preventDefault()
      reloadWindow()
    }
  })
}

/** 创建主窗口并加载开发服务器或打包后的 pixi:// 页面 */
function createWindow() {
  rendererReady = false
  forceClose = false
  flushingClose = false
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    title: '帧演工坊',
    backgroundColor: '#0f1117',
    show: false,
    autoHideMenuBar: true,
    ...(fsSync.existsSync(ICON_PATH) ? { icon: ICON_PATH } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  })
  bindWindowEvents(mainWindow)
  if (app.isPackaged) void mainWindow.loadURL(APP_ENTRY)
  else void mainWindow.loadURL(DEV_URL)
}

/** 解析数据目录并创建文件存储实例 */
function initializeStore() {
  const userDataPath = app.getPath('userData')
  settingsFile = path.join(userDataPath, 'pixi-data-root.json')
  const directory = resolveDataDirectory({
    packaged: app.isPackaged,
    executablePath: process.execPath,
    projectRoot: path.resolve(__dirname, '..'),
    userDataPath,
    settingsFile,
    envDirectory: process.env.PIXI_ELECTRON_DATA_DIR,
  })
  store = createPixiStore(directory)
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.show()
    mainWindow.focus()
  })
  void app.whenReady().then(() => {
    protocol.handle(APP_SCHEME, serveAppFile)
    initializeStore()
    registerStorageIpc()
    createWindow()
  })
  app.on('before-quit', () => {
    quitRequested = true
  })
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
