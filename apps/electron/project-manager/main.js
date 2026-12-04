const { app, BrowserWindow, ipcMain, dialog, protocol, safeStorage, shell, utilityProcess } = require('electron')
const path = require('node:path')
const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const { createManagerService } = require('./service')
const { startModelClient } = require('./model-client')
const { registerWorkbenchProtocol, registerWorkbenchScheme, workbenchScheme } = require('../workbench/app-security')
const { createElectronTerminalSession } = require('../workbench/electron-terminal-session')

app.setName('本机项目管理')
// 双模式数据目录（仅安装版生效）：安装目录可写时数据放程序旁 data 目录（绿色模式），
// 只读安装位置（如 Program Files）退回系统数据目录；环境变量显式指定时完全以用户指定为准。
// 旧位置已有数据时启动自动搬迁一次，搬不动（含跨盘）时沿用旧位置，避免数据拆成两份。
function resolveDataRootSync () {
  if (process.env.PROJECT_MANAGER_DATA_DIRECTORY) return process.env.PROJECT_MANAGER_DATA_DIRECTORY
  const fallbackRoot = path.join(app.getPath('appData'), 'local-project-manager')
  if (!app.isPackaged) return fallbackRoot
  const greenRoot = path.join(path.dirname(app.getPath('exe')), 'data')
  let writable = false
  try {
    fsSync.mkdirSync(greenRoot, { recursive: true })
    const probe = path.join(greenRoot, '.write-probe')
    fsSync.writeFileSync(probe, '')
    fsSync.unlinkSync(probe)
    writable = true
  } catch {}
  if (!writable) return fallbackRoot
  try {
    // 绿色目录已有内容说明之前已启用绿色模式，不重复搬迁。
    const empty = !fsSync.existsSync(greenRoot) || fsSync.readdirSync(greenRoot).length === 0
    if (fsSync.existsSync(fallbackRoot) && empty) {
      // Windows 不允许 rename 覆盖已存在的目录，先移除刚探测出的空目录再整体搬迁。
      if (fsSync.existsSync(greenRoot)) fsSync.rmdirSync(greenRoot)
      fsSync.renameSync(fallbackRoot, greenRoot)
    }
  } catch {
    return fallbackRoot
  }
  return greenRoot
}
app.setPath('userData', resolveDataRootSync())

// 同一份数据目录只允许一个实例写入，避免两份项目清单互相覆盖甚至写坏；重复启动时聚焦已有窗口。
const gotSingleInstanceLock = app.requestSingleInstanceLock()
if (!gotSingleInstanceLock) app.quit()
if (gotSingleInstanceLock) {
  app.on('second-instance', () => {
    if (window && !window.isDestroyed()) {
      if (window.isMinimized()) window.restore()
      window.show()
      window.focus()
    }
  })
}

let window = null
let service = null
let terminal = null
let modelClient = null
let closing = false
const terminalRoots = new Map()
const productionRoot = path.join(__dirname, '..', 'vue-dist')
const productionUrl = `${workbenchScheme}://app/index.html`
const rendererUrl = process.env.PROJECT_MANAGER_RENDERER_URL || ''

// 就绪前声明本地协议，安装版通过主进程读取 ASAR 中的页面和资源。
if (!rendererUrl) registerWorkbenchScheme(protocol)

// 开发时使用指定服务器的同源页面，生产环境仅信任固定入口及其哈希路由。
function isTrustedPage(url) {
  return rendererUrl ? new URL(url).origin === new URL(rendererUrl).origin : url.split('#')[0] === productionUrl
}

// IPC 必须来自当前窗口的可信主页面，iframe 和外部导航都不能调用。
function assertSender(event) {
  const url = event.senderFrame?.url || ''
  if (!window || event.sender !== window.webContents || event.senderFrame !== window.webContents.mainFrame || !isTrustedPage(url)) throw new Error('请求来源不是项目管理主窗口')
}

// 窗口存在时发送事件，不把失效的 webContents 留在服务回调中。
function sendEvent(event) { if (window && !window.isDestroyed()) window.webContents.send('project-manager:event', event) }

// 选择目录只返回真实用户选择的路径，不接受网页伪造的授权。
async function chooseDirectory() {
  const result = await dialog.showOpenDialog(window, { properties: ['openDirectory'] })
  return result.canceled ? '' : result.filePaths[0]
}

// 主进程显示写操作目标，提交、远程操作及 Nginx 应用均由用户明确触发。
async function confirm(message) {
  const result = await dialog.showMessageBox(window, { type: 'question', buttons: ['取消', '执行'], defaultId: 0, cancelId: 0, message })
  return result.response === 1
}

// 导出草稿到用户选择的文件，覆盖前由系统保存对话框确认。
async function exportFile(config) {
  if (typeof config !== 'string' || Buffer.byteLength(config) > 512 * 1024) throw new Error('配置内容无效')
  const result = await dialog.showSaveDialog(window, { defaultPath: 'nginx.conf', filters: [{ name: 'Nginx 配置', extensions: ['conf'] }] })
  if (result.canceled) return ''
  await fs.writeFile(result.filePath, config)
  return result.filePath
}

// 初始化专用项目管理服务、真实 PTY 和独立模型服务。
async function initialize() {
  if (!rendererUrl) app.once('will-quit', registerWorkbenchProtocol({ protocolModule: protocol, rootDirectory: productionRoot }))
  service = await createManagerService({
    dataDirectory: app.getPath('userData'), chooseDirectory, confirm, exportFile, onEvent: sendEvent,
    // 窗口 IPC 沿用主进程的授权检查，模型请求交给专用子进程。
    enhanceWithModel: (request, settings) => {
      if (!modelClient) throw new Error('模型服务未就绪')
      return modelClient.enhance(request, settings)
    },
    secureStore: { available: () => safeStorage.isEncryptionAvailable(), encrypt: value => safeStorage.encryptString(value).toString('base64'), decrypt: value => safeStorage.decryptString(Buffer.from(value, 'base64')) }
  })
  const theme = service.getTheme()
  window = new BrowserWindow({ width: 1480, height: 940, minWidth: 980, minHeight: 680, backgroundColor: theme === 'dark' ? '#252e3b' : '#f5f7fa', title: '本机项目管理', autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.js'), additionalArguments: [`--manager-theme=${theme}`], contextIsolation: true, nodeIntegration: false, sandbox: true } })
  terminal = createElectronTerminalSession()
  terminal.onEvent(event => { if (event.type === 'exit') terminalRoots.delete(event.sessionId); sendEvent({ ...event, type: 'terminal', eventType: event.type }) })
  ipcMain.handle('project-manager:invoke', async (event, action, payload = {}) => {
    try {
      // 关闭流程开始后拒绝新操作，防止退出期间创建无人回收的终端或部署。
      if (closing) throw new Error('应用正在关闭')
      assertSender(event)
      if (action === 'createTerminal') {
        const root = await service.authorizedRoot(payload.root)
        const session = terminal.create(root, payload.dimensions)
        terminalRoots.set(session.sessionId, root)
        return { ok: true, value: session }
      }
      if (action === 'killTerminal') { terminalRoots.delete(payload.id); return { ok: true, value: terminal.kill(payload.id) } }
      if (action === 'openProjectFolder') {
        const root = await service.authorizedRoot(payload.root)
        const error = await shell.openPath(root)
        if (error) throw new Error(`打开项目目录失败：${error}`)
        return { ok: true, value: true }
      }
      if (action === 'openUrl') {
        const url = new URL(payload.url)
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('仅能打开 HTTP(S) 地址')
        await shell.openExternal(url.toString())
        return { ok: true, value: true }
      }
      return { ok: true, value: await service.invoke(action, payload) }
    } catch (error) { return { ok: false, error: error.message } }
  })
  ipcMain.on('project-manager:terminal-write', (event, id, data) => {
    // 会话刚退出时的补发按键属于正常时序，静默丢弃；仅在关闭流程中提示一次。
    if (closing || !terminalRoots.has(id)) return
    try { assertSender(event); terminal.write(id, data) } catch (error) { sendEvent({ type: 'error', message: error.message }) }
  })
  ipcMain.on('project-manager:terminal-resize', (event, id, cols, rows) => {
    try { assertSender(event); if (terminalRoots.has(id)) terminal.resize(id, cols, rows) } catch (error) { sendEvent({ type: 'error', message: error.message }) }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  // 页面重载或渲染崩溃后旧会话标识全部失联，统一回收终端，避免后台 PTY 累积到上限。
  window.webContents.on('did-start-navigation', (_event, _url, isMainFrame) => {
    if (!isMainFrame || closing) return
    terminalRoots.clear()
    terminal.kill()
  })
  window.webContents.on('render-process-gone', () => {
    if (closing) return
    terminalRoots.clear()
    terminal.kill()
  })
  // 安装版禁用刷新和开发者工具快捷键，防止误触重载导致终端会话失联；终端内 Ctrl+R 反向搜索不受影响。
  if (app.isPackaged) {
    window.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown') return
      if (input.key === 'F5' || input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) event.preventDefault()
    })
  }
  // 拦截离开当前开发服务器或安装版入口的跳转。
  window.webContents.on('will-navigate', (event, target) => {
    if (!isTrustedPage(target)) event.preventDefault()
  })
  // 拦截首次关闭并等待资源释放，完成后再真正退出。
  window.on('close', event => {
    if (closing) return
    event.preventDefault()
    closing = true
    modelClient?.stop()
    terminal.dispose()
    service.dispose().catch(error => console.error(error.message)).finally(() => app.quit())
  })
  await window.loadURL(rendererUrl || productionUrl)
  // 后台启动器可能继承隐藏窗口状态，页面加载后显式显示真实管理窗口。
  window.show()
  // 首屏显示后启动模型子进程，模型组件初始化与本地功能互相独立。
  if (!closing) {
    try { modelClient = startModelClient(utilityProcess, app.getPath('userData')) }
    catch (error) { console.error('模型服务启动失败：', error.message) }
  }
  console.log('本机项目管理窗口已就绪')
}

// 启动失败显示具体原因，避免只留下白屏窗口；未取得单实例锁的副本直接退出。
if (gotSingleInstanceLock) {
  app.whenReady().then(initialize).catch(error => { dialog.showErrorBox('项目管理启动失败', error.message); app.quit() })
  // 应用退出路径也清理模型子进程。
  app.on('will-quit', () => modelClient?.stop())
  app.on('window-all-closed', () => app.quit())
}
