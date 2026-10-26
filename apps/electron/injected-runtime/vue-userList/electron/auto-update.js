// 业务应用自动更新模块，按打包时写入的地址检查更新；未填写地址时走本机本地目录。
const { app, BrowserWindow, dialog, ipcMain } = require('electron')
const { autoUpdater } = require('electron-updater')
const fs = require('fs')
const path = require('path')
const { execFile } = require('node:child_process')
const { assertUpdateWorkspace, getLocalFeedVersion, getUpdateFeed, shouldPresentUpdate } = require('./update-config')
const { assertBusinessSender, configureBusinessWindow } = require('./desktop-security')
const { createUpdateErrorMessage } = require('./update-error')
const { createInstallId, getElectronUpdaterFeedChannel, isEligibleForRollout, normalizeReleaseChannel } = require('./update-channel')

try {
  require('node:dns').setDefaultResultOrder('ipv4first')
} catch {}

const CHECK_REQUEST_TIMEOUT_MS = 12000
const RECENT_CHECK_MS = 20000
const CHECKING_WINDOW_HTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    html, body {
      margin: 0;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fff;
      font-family: "Segoe UI", "Microsoft YaHei", sans-serif;
      user-select: none;
    }
    .card { text-align: center; padding: 8px 20px; }
    .spinner {
      width: 36px;
      height: 36px;
      margin: 0 auto 14px;
      border: 3px solid #dbeafe;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }
    h1 { margin: 0; font-size: 16px; color: #0f172a; }
    p { margin: 8px 0 0; font-size: 13px; color: #64748b; }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="card">
    <div class="spinner"></div>
    <h1>正在检查更新</h1>
    <p>正在连接更新服务器，请稍候</p>
  </div>
</body>
</html>`

let updateWindow = null
let updateValue = null
let downloadProgress = null
let downloadProgressInfo = null
let checkPromise = null
let manualCheck = false
let downloadRunning = false
let downloadedReady = false
let promptVisible = false
let updatePhase = 'idle'
let lastError = null
let handlersRegistered = false
let eventsRegistered = false
let started = false
let installId = ''
let updatePaused = false
let consecutiveFailures = 0
let lastCompletedCheckAt = 0
let checkingWindow = null
let localFeedServer = null
let localFeedDirectory = ''
const boundContentIds = new Set()

// 返回当前可用于显示提示和进度的业务窗口。
function getUpdateWindow () {
  if (!updateWindow || updateWindow.isDestroyed()) return null
  return updateWindow
}

// 缩短更新检查请求超时，避免 Gitee 连接卡住后一直等到默认 60 秒。
function configureUpdaterNetwork (updater) {
  const executor = updater?.httpExecutor
  if (!executor || executor.__checkTimeoutPatched) return
  executor.__checkTimeoutPatched = true
  const originalCreateRequest = executor.createRequest.bind(executor)
  executor.createRequest = (options, callback) => {
    const request = originalCreateRequest(options, callback)
    const resource = `${options.path || options.url || ''}`
    const isMetadata = /\.(yml|yaml|json)(\?|$)/i.test(resource)
    if (isMetadata && typeof request.setTimeout === 'function') {
      request.setTimeout(CHECK_REQUEST_TIMEOUT_MS, () => {
        const error = new Error('检查更新超时')
        error.code = 'ERR_UPDATE_CHECK_TIMEOUT'
        try {
          if (typeof request.destroy === 'function') request.destroy(error)
          else request.abort()
        } catch {}
      })
    }
    return request
  }
}

// 手动检查时立即弹出独立 loading 窗口，不依赖业务页面是否已经渲染更新弹窗。
function showCheckingFeedback () {
  const parent = getUpdateWindow()
  parent?.setProgressBar(2)
  if (checkingWindow && !checkingWindow.isDestroyed()) {
    checkingWindow.show()
    return
  }
  checkingWindow = new BrowserWindow({
    parent: parent || undefined,
    modal: Boolean(parent),
    width: 360,
    height: 180,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    autoHideMenuBar: true,
    frame: false,
    show: false,
    center: true,
    backgroundColor: '#ffffff',
    webPreferences: {
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  const current = checkingWindow
  current.once('ready-to-show', () => {
    if (!current.isDestroyed() && updatePhase === 'checking') current.show()
  })
  current.on('closed', () => {
    if (checkingWindow === current) checkingWindow = null
  })
  current.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(CHECKING_WINDOW_HTML)}`).catch((error) => {
    console.error('显示检查更新提示失败:', error)
  })
}

// 收起检查窗口，下载和准备阶段继续保留任务栏反馈。
function hideCheckingFeedback () {
  const parent = getUpdateWindow()
  if (parent && !['downloading', 'verifying'].includes(updatePhase)) parent.setProgressBar(-1)
  if (checkingWindow && !checkingWindow.isDestroyed()) checkingWindow.close()
  checkingWindow = null
}

// 页面未就绪时回退到系统提示框，避免更新确认丢失。
function shouldUseNativePrompt () {
  const window = getUpdateWindow()
  return !window || window.webContents.isDestroyed()
}

// 使用业务窗口显示系统提示框，窗口不存在时使用应用级提示框。
function showMessageBox (options) {
  const window = getUpdateWindow()
  return window ? dialog.showMessageBox(window, options) : dialog.showMessageBox(options)
}

// 清除任务栏下载进度显示。
function clearWindowProgress () {
  getUpdateWindow()?.setProgressBar(-1)
}

// 把发行说明整理成页面可直接展示的纯文本。
function normalizeReleaseNotes (notes) {
  let text = ''
  if (Array.isArray(notes)) {
    text = notes.map((item) => {
      if (item == null) return ''
      if (typeof item === 'string') return item
      return item.note || item.description || ''
    }).filter(Boolean).join('\n')
  } else if (notes) {
    text = String(notes)
  }
  return text.replace(/<[^>]+>/g, ' ').replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, 2000)
}

// 从更新元数据中读取安装包大小，供确认下载前展示。
function getUpdateSize (info) {
  const file = Array.isArray(info?.files) ? info.files[0] : null
  return Number(file?.size || info?.size || 0) || 0
}

// 整理下载进度，供页面进度条和主进程任务栏共用。
function createProgressInfo (progress, percentOverride) {
  const percent = Math.round((percentOverride ?? progress?.percent ?? 0) * 100) / 100
  return {
    percent: Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0,
    transferred: Number(progress?.transferred || 0) || 0,
    total: Number(progress?.total || 0) || 0,
    bytesPerSecond: Number(progress?.bytesPerSecond || 0) || 0
  }
}

// 生成页面弹窗使用的当前更新状态。
function getStatusSnapshot () {
  return {
    phase: updatePhase,
    currentVersion: app.getVersion(),
    updateVersion: updateValue?.version || null,
    releaseName: updateValue?.releaseName || '',
    releaseNotes: normalizeReleaseNotes(updateValue?.releaseNotes),
    updateSize: getUpdateSize(updateValue),
    progress: downloadProgressInfo,
    error: lastError,
    manual: manualCheck
  }
}

// 把最新状态推送到业务页面，页面未加载完成时由查询接口补齐。
function publishStatus () {
  const snapshot = getStatusSnapshot()
  const window = getUpdateWindow()
  if (!window || window.webContents.isDestroyed()) return snapshot
  window.webContents.send('update:event', snapshot)
  return snapshot
}

function isRendererReady () {
  const window = getUpdateWindow()
  if (!window || window.webContents.isDestroyed()) return false
  const contents = window.webContents
  if (typeof contents.isLoadingMainFrame === 'function') return !contents.isLoadingMainFrame()
  if (typeof contents.isLoading === 'function') return !contents.isLoading()
  return true
}

// 更新内部阶段并通知页面。页面已就绪时只用页内弹窗，避免再叠一个独立检查窗口。
function setPhase (phase, extra = {}) {
  updatePhase = phase
  if (Object.prototype.hasOwnProperty.call(extra, 'error')) lastError = extra.error
  if (Object.prototype.hasOwnProperty.call(extra, 'progress')) {
    downloadProgressInfo = extra.progress
    downloadProgress = extra.progress ? extra.progress.percent : null
  }
  if (phase === 'checking' && manualCheck && !isRendererReady()) showCheckingFeedback()
  else hideCheckingFeedback()
  return publishStatus()
}

// 绑定业务窗口，并在页面加载完成后补发仍需展示的更新状态。
function attachWindow (mainWindow) {
  updateWindow = mainWindow
  if (!mainWindow || mainWindow.isDestroyed()) return
  const contents = mainWindow.webContents
  const id = contents.id
  if (boundContentIds.has(id)) return
  boundContentIds.add(id)
  contents.on('did-finish-load', () => {
    if (updatePhase !== 'idle') publishStatus()
  })
  contents.once('destroyed', () => boundContentIds.delete(id))
}

// 显示新版本确认框，并在用户确认后开始下载。仅在页面不可用时使用。
async function showUpdateAvailable (info) {
  if (promptVisible) return
  promptVisible = true
  try {
    const result = await showMessageBox({
      type: 'info',
      title: '发现新版本',
      message: `发现新版本 ${info.version}，是否立即下载？`,
      buttons: ['立即更新', '稍后'],
      cancelId: 1
    })
    if (result.response === 0) await downloadUpdate()
  } finally {
    promptVisible = false
  }
}

// 显示下载完成确认框，并在用户确认后退出应用执行安装。仅在页面不可用时使用。
async function showInstallConfirmation () {
  const result = await showMessageBox({
    type: 'warning',
    title: '更新已下载',
    message: '新版本已经下载完成，是否立即安装？',
    detail: '应用会暂时关闭并在后台安装，可能需要几分钟。安装完成后会自动打开，请耐心等待，期间请勿重复启动应用。',
    buttons: ['立即安装', '稍后'],
    cancelId: 1
  })
  if (result.response === 0) await installUpdate()
}

// 统一处理更新错误，手动检查或下载失败时向用户显示原因。
function handleUpdateError (error) {
  if (error.code === 'ERR_UPDATE_WORKSPACE_MISMATCH') updateValue = null
  const shouldNotify = manualCheck || downloadRunning || downloadedReady
  manualCheck = false
  downloadRunning = false
  downloadedReady = false
  downloadProgress = null
  downloadProgressInfo = null
  clearWindowProgress()
  consecutiveFailures += 1
  if (consecutiveFailures >= 3) updatePaused = true
  console.error('业务应用自动更新失败:', error)
  const content = createUpdateErrorMessage(error)
  if (shouldNotify) {
    lastError = content
    setPhase('error')
    if (shouldUseNativePrompt()) {
      showMessageBox({
        ...content,
        buttons: ['确定']
      }).catch((dialogError) => console.error('显示更新错误失败:', dialogError))
    }
    return
  }
  lastError = null
  setPhase('idle')
}

// 向页面展示已发现的新版本，必要时回退到系统对话框。
function presentAvailable (info) {
  lastError = null
  setPhase('available')
  if (shouldUseNativePrompt()) showUpdateAvailable(info).catch(handleUpdateError)
}

// 向页面展示下载完成状态，必要时回退到系统对话框。
function presentDownloaded () {
  lastError = null
  downloadedReady = true
  downloadRunning = false
  downloadProgress = 100
  downloadProgressInfo = createProgressInfo(downloadProgressInfo, 100)
  clearWindowProgress()
  setPhase('downloaded')
  getUpdateWindow()?.webContents.send('update:download-progress', downloadProgressInfo)
  if (shouldUseNativePrompt()) showInstallConfirmation().catch(handleUpdateError)
}

function finishWithoutUpdate () {
  updateValue = null
  downloadProgress = null
  downloadProgressInfo = null
  downloadedReady = false
  lastError = null
  lastCompletedCheckAt = Date.now()
  if (manualCheck) {
    setPhase('latest')
    if (shouldUseNativePrompt()) {
      showMessageBox({
        type: 'info',
        title: '检查更新',
        message: `当前版本 ${app.getVersion()} 已是最新版本。`,
        buttons: ['确定']
      }).catch((error) => console.error('显示版本提示失败:', error))
    }
  } else {
    setPhase('idle')
  }
  manualCheck = false
}

// 注册 electron-updater 的状态事件。
function registerUpdaterEvents () {
  if (eventsRegistered) return
  eventsRegistered = true
  autoUpdater.on('error', handleUpdateError)
  autoUpdater.on('update-available', (info) => {
    try {
      assertUpdateWorkspace(info)
    } catch (error) {
      handleUpdateError(error)
      return
    }
    if (!shouldPresentUpdate(info, app.getVersion())) {
      finishWithoutUpdate()
      return
    }
    const rolloutPercentage = Number(info.rolloutPercentage ?? info.stagingPercentage ?? 100)
    if (!isEligibleForRollout(installId, rolloutPercentage)) {
      updateValue = null
      downloadProgress = null
      downloadProgressInfo = null
      downloadedReady = false
      if (manualCheck) setPhase('latest')
      else setPhase('idle')
      manualCheck = false
      return
    }
    updateValue = info
    downloadProgress = 0
    downloadProgressInfo = createProgressInfo({ percent: 0, transferred: 0, total: getUpdateSize(info), bytesPerSecond: 0 })
    downloadedReady = false
    lastCompletedCheckAt = Date.now()
    presentAvailable(info)
    manualCheck = false
  })
  autoUpdater.on('update-not-available', () => {
    finishWithoutUpdate()
  })
  autoUpdater.on('download-progress', (progress) => {
    downloadProgressInfo = createProgressInfo(progress)
    downloadProgress = downloadProgressInfo.percent
    // 字节下载完成后仍需校验和落盘，只有 update-downloaded 才允许安装。
    const verifying = progress.percent >= 100
    if (verifying) downloadProgressInfo.bytesPerSecond = 0
    getUpdateWindow()?.setProgressBar(verifying ? 2 : downloadProgress / 100)
    setPhase(verifying ? 'verifying' : 'downloading')
    getUpdateWindow()?.webContents.send('update:download-progress', downloadProgressInfo)
  })
  autoUpdater.on('update-downloaded', (info) => {
    try {
      assertUpdateWorkspace(info)
    } catch (error) {
      handleUpdateError(error)
      return
    }
    consecutiveFailures = 0
    updatePaused = false
    presentDownloaded()
  })
}

function loadUpdateFeedHelpers () {
  const local = path.join(__dirname, 'update-feed.js')
  if (fs.existsSync(local)) return require(local)
  return require(path.join(__dirname, "../../../workbench/update/update-feed.js"))
}

async function closeLocalFeedServer () {
  const server = localFeedServer
  localFeedServer = null
  localFeedDirectory = ''
  if (!server) return
  await new Promise((resolve) => {
    try {
      server.close(() => resolve())
    } catch {
      resolve()
    }
    setTimeout(resolve, 500)
  })
}

async function resolveUpdaterFeedUrl () {
  const feed = getUpdateFeed()
  if (feed.kind !== 'local') {
    await closeLocalFeedServer()
    return feed.url
  }
  const { startLocalUpdateServer, resolveLocalUpdateDirectory } = loadUpdateFeedHelpers()
  const directory = resolveLocalUpdateDirectory(feed)
  if (localFeedServer && localFeedDirectory === directory) {
    const address = localFeedServer.address()
    if (address && address.port) return `http://127.0.0.1:${address.port}/`
  }
  await closeLocalFeedServer()
  const local = await startLocalUpdateServer(directory)
  localFeedServer = local.server
  localFeedDirectory = directory
  console.log(`本地更新目录：${directory}，地址：${local.url}`)
  return local.url
}

// 检查是否存在高于当前应用版本的新版本。
const checkForUpdates = (isManual = false) => {
  if (isManual) manualCheck = true
  if (!app.isPackaged) {
    if (isManual) {
      lastError = {
        type: 'info',
        title: '开发环境',
        message: '开发环境不检查更新，请安装业务应用后测试。',
        detail: ''
      }
      setPhase('unsupported')
      manualCheck = false
      if (shouldUseNativePrompt()) {
        return showMessageBox({
          type: 'info',
          title: '检查更新',
          message: '开发环境不检查更新，请安装业务应用后测试。',
          buttons: ['确定']
        }).then(() => null)
      }
    }
    return Promise.resolve(null)
  }
  if (updatePaused && !isManual) return Promise.resolve(null)
  if (downloadRunning || downloadedReady || (updateValue && updatePhase === 'available')) {
    publishStatus()
    if (isManual) manualCheck = false
    return Promise.resolve(updateValue)
  }
  const localFeedVersion = getLocalFeedVersion()
  const hasNewerLocal = Boolean(localFeedVersion) && shouldPresentUpdate({ version: localFeedVersion }, app.getVersion())
  if (
    isManual &&
    !updateValue &&
    !hasNewerLocal &&
    lastCompletedCheckAt > 0 &&
    Date.now() - lastCompletedCheckAt < RECENT_CHECK_MS &&
    (updatePhase === 'latest' || updatePhase === 'idle')
  ) {
    setPhase('latest')
    if (shouldUseNativePrompt()) {
      showMessageBox({
        type: 'info',
        title: '检查更新',
        message: `当前版本 ${app.getVersion()} 已是最新版本。`,
        buttons: ['确定']
      }).catch((error) => console.error('显示版本提示失败:', error))
    }
    manualCheck = false
    return Promise.resolve(null)
  }
  if (localFeedVersion && !hasNewerLocal) {
    finishWithoutUpdate()
    return Promise.resolve(null)
  }
  if (isManual) setPhase('checking')
  if (checkPromise) return checkPromise
  checkPromise = Promise.resolve()
    .then(async () => {
      const url = await resolveUpdaterFeedUrl()
      autoUpdater.setFeedURL({ provider: 'generic', url })
      configureUpdaterNetwork(autoUpdater)
      const result = await autoUpdater.checkForUpdates()
      reconcileAfterCheck(result)
      return result
    })
    .finally(() => {
      checkPromise = null
    })
  return checkPromise
}

// 补齐检查结果时仍校验工作区，并保留正在下载或准备的状态。
function reconcileAfterCheck (result) {
  if (['available', 'downloading', 'verifying', 'downloaded', 'error', 'unsupported', 'latest'].includes(updatePhase)) return
  const info = result?.updateInfo
  if (info && shouldPresentUpdate(info, app.getVersion())) {
    assertUpdateWorkspace(info)
    updateValue = info
    presentAvailable(info)
    return
  }
  if (updatePhase === 'checking' || manualCheck) finishWithoutUpdate()
}

// 下载已经检查到的新版本安装文件。
const downloadUpdate = () => {
  if (!app.isPackaged || !updateValue || downloadRunning) {
    if (downloadRunning || downloadedReady) publishStatus()
    return Promise.resolve(null)
  }
  downloadRunning = true
  downloadedReady = false
  lastError = null
  downloadProgress = 0
  downloadProgressInfo = createProgressInfo({
    percent: 0,
    transferred: 0,
    total: getUpdateSize(updateValue),
    bytesPerSecond: 0
  })
  setPhase('downloading')
  return autoUpdater.downloadUpdate()
}

// 安装已经下载完成的更新包。
const installUpdate = async () => {
  if (!downloadedReady) return
  try {
    assertUpdateWorkspace(updateValue)
    if (process.platform !== 'win32') {
      autoUpdater.quitAndInstall(false, true)
      return
    }
    // 自定义 NSIS 包没有 elevate.exe，通过系统提权启动，取消授权时保留当前应用。
    const installer = autoUpdater.downloadedUpdateHelper.file
    const command = 'Start-Process -FilePath $env:businessUpdateInstaller -ArgumentList ("--updated --force-run /D=" + $env:businessUpdateDirectory) -Verb RunAs -ErrorAction Stop'
    await new Promise((resolve, reject) => {
      execFile(path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), [
        '-NoProfile', '-NonInteractive', '-Command', command
      ], {
        windowsHide: true,
        env: {
          ...process.env,
          businessUpdateInstaller: installer,
          businessUpdateDirectory: path.dirname(process.execPath)
        }
      }, (error) => error ? reject(error) : resolve())
    })
    app.quit()
  } catch (error) {
    handleUpdateError(error)
  }
}

// IPC 不能自行绑定窗口，只接受初始化时明确绑定的业务窗口。
const assertUpdateSender = (event) => assertBusinessSender(event, getUpdateWindow())

function configureUpdater (updateChannel = normalizeReleaseChannel(process.env.UPDATE_CHANNEL || 'stable')) {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = false
  autoUpdater.allowPrerelease = updateChannel !== 'stable'
  autoUpdater.channel = getElectronUpdaterFeedChannel(updateChannel)
  autoUpdater.disableDifferentialDownload = false
  autoUpdater.updateConfigPath = path.join(__dirname, 'app-update.yml')
  configureUpdaterNetwork(autoUpdater)
  registerUpdaterEvents()
}

// 注册业务页面查询和触发更新所需的固定 IPC 接口。
function registerUpdateHandlers () {
  if (handlersRegistered) return
  handlersRegistered = true
  ipcMain.handle('update:check', (event) => {
    assertUpdateSender(event)
    return updateValue
  })
  ipcMain.handle('update:progress', (event) => {
    assertUpdateSender(event)
    return downloadProgressInfo || downloadProgress
  })
  ipcMain.handle('update:status', (event) => {
    assertUpdateSender(event)
    return getStatusSnapshot()
  })
  ipcMain.handle('update:check-request', async (event) => {
    assertUpdateSender(event)
    await checkForUpdates(true)
    return getStatusSnapshot()
  })
  ipcMain.handle('update:download-request', async (event) => {
    assertUpdateSender(event)
    await downloadUpdate()
    return getStatusSnapshot()
  })
  ipcMain.handle('update:install-request', (event) => {
    assertUpdateSender(event)
    installUpdate()
    return getStatusSnapshot()
  })
  ipcMain.on('update:check-request', (event) => {
    try {
      assertUpdateSender(event)
    } catch (error) {
      console.error(error)
      return
    }
    checkForUpdates(true).catch(handleUpdateError)
  })
  ipcMain.on('update:download-request', (event) => {
    try {
      assertUpdateSender(event)
    } catch (error) {
      console.error(error)
      return
    }
    downloadUpdate().catch(handleUpdateError)
  })
  ipcMain.on('update:install-request', (event) => {
    try {
      assertUpdateSender(event)
    } catch (error) {
      console.error(error)
      return
    }
    installUpdate()
  })
}

// 初始化业务应用自动更新，并在生产环境启动后检查一次。
const autoUpdateApp = async (mainWindow, options = {}) => {
  // 工作台业务预览由宿主显式传入固定页面地址，独立运行时已在创建窗口时绑定。
  if (options.pageUrl) configureBusinessWindow(mainWindow, options.pageUrl, options.pageRoot)
  attachWindow(mainWindow)
  registerUpdateHandlers()
  if (!app.isPackaged) return
  if (!eventsRegistered) configureUpdater()
  if (started) return
  started = true
  try {
    autoUpdater.setFeedURL({ provider: 'generic', url: await resolveUpdaterFeedUrl() })
  } catch (error) {
    console.error('配置更新地址失败:', error)
  }
  try {
    installId = await createInstallId(path.join(app.getPath('userData'), 'update-install-id'))
  } catch (error) {
    console.error('读取更新安装标识失败:', error)
  }
  try {
    await checkForUpdates()
  } catch (error) {
    console.error('启动业务应用更新检查失败:', error)
  }
}

module.exports = {
  autoUpdateApp,
  registerUpdateHandlers
}
