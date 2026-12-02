const { app, BrowserWindow, dialog, utilityProcess } = require('electron')
const path = require('node:path')
const { createProxyEnvironment } = require('./proxy-environment.cjs')

let backend
let stopping = false
// 启动失败与后端异常退出可能同时触发，错误对话框只弹一次。
let errorShown = false

function showErrorBox (title, message) {
  if (stopping || errorShown) return
  errorShown = true
  dialog.showErrorBox(title, message)
}

// 关闭窗口时先释放内置服务，服务未响应时结束本应用的后台进程。
app.on('before-quit', event => {
  if (!backend || stopping) {
    if (backend) event.preventDefault()
    return
  }
  event.preventDefault()
  stopping = true
  const child = backend
  const timer = setTimeout(() => child.kill(), 10000)
  child.once('exit', () => {
    clearTimeout(timer)
    backend = undefined
    app.quit()
  })
  try { child.postMessage({ type: 'shutdown' }) }
  catch { child.kill() }
})

// 以内置后端的安装目录加载本机配置，只打开子进程报告的回环地址。
async function openAnime () {
  const installDir = path.dirname(app.getPath('exe'))
  // 与开发启动器一致：按系统注册表补齐代理环境，模型接口可走系统代理，本机地址始终直连。
  const child = utilityProcess.fork(path.join(__dirname, 'backend.cjs'), [], {
    cwd: installDir,
    env: { ...createProxyEnvironment(), ANIME_PACKAGED: '1', ANIME_INSTALL_DIR: installDir },
    serviceName: '逐帧动漫工坊 NestJS'
  })
  backend = child
  const port = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('内置 NestJS 启动超时')), 30000)
    child.once('message', message => {
      clearTimeout(timer)
      if (message?.type === 'ready' && Number.isInteger(message.port) && message.port > 0 && message.port <= 65535) resolve(message.port)
      else reject(new Error(message?.type === 'error' ? message.message : '内置 NestJS 返回了无效地址'))
    })
    child.once('exit', code => {
      clearTimeout(timer)
      backend = undefined
      const error = `内置 NestJS 已退出，状态码：${code}`
      reject(new Error(error))
      if (!stopping && BrowserWindow.getAllWindows().length) {
        showErrorBox('逐帧动漫工坊', error)
        app.quit()
      }
    })
  })
  if (stopping) return
  const origin = `http://127.0.0.1:${port}`
  const window = new BrowserWindow({
    title: '逐帧动漫工坊',
    width: 1440,
    height: 960,
    minWidth: 840,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (new URL(url).origin !== origin) event.preventDefault()
  })
  await window.loadURL(origin)
  if (!window.isDestroyed()) window.show()
}

// 桌面入口等待服务就绪后打开窗口，启动失败时显示具体错误。
app.whenReady().then(openAnime).catch(error => {
  showErrorBox('无法启动逐帧动漫工坊', error.message)
  app.quit()
})
app.on('window-all-closed', () => app.quit())
