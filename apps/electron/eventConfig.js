// 托盘和窗口 IPC 事件配置模块。
const { app, Menu, Notification, Tray, shell, ipcMain } = require('electron')
const path = require('path')
const { checkForUpdates, downloadUpdate } = require('./auto-update')
const { createTrustedIpcListener } = require('./workbench/ipc-guard')
const { createNotificationPayload } = require('./workbench/notification-identity')
const { getWindowIconPath } = require("./workbench/runtime/windows-icon")
const { isPackagedApp } = require("./workbench/runtime/runtime-mode")

let tray = null
let currentWindow = null
let iconInterval = null
let iconSwitch = false
let cleanup = null

const iconPath = getWindowIconPath()
const activeIconPath = iconPath

// 获取微信多开脚本的运行时路径。
function getScriptPath () {
  return isPackagedApp(app)
    ? path.join(process.resourcesPath, '微信多开.bat')
    : path.join(__dirname, '微信多开.bat')
}

// 判断窗口是否仍然可以接收操作。
function isWindowAvailable () {
  return Boolean(currentWindow && !currentWindow.isDestroyed())
}

// 停止窗口和托盘图标提醒。
function stopMessageFlash () {
  if (isWindowAvailable()) currentWindow.flashFrame(false)
  if (iconInterval) clearInterval(iconInterval)
  iconInterval = null
  iconSwitch = false
  if (tray && !tray.isDestroyed()) tray.setImage(iconPath)
}

// 开始窗口和托盘图标提醒。
function startMessageFlash () {
  stopMessageFlash()
  if (isWindowAvailable()) currentWindow.flashFrame(true)
  if (Notification.isSupported()) {
    new Notification(createNotificationPayload({
      body: '您有一条新消息。',
      icon: iconPath
    })).show()
  }
  iconInterval = setInterval(() => {
    if (!tray || tray.isDestroyed()) return
    tray.setImage(iconSwitch ? iconPath : activeIconPath)
    iconSwitch = !iconSwitch
  }, 300)
}

// 打开微信多开脚本并处理路径错误。
function openWxScript () {
  shell.openPath(getScriptPath()).then((error) => {
    if (error) console.error('打开脚本失败:', error)
  })
}

// 注册托盘、窗口控制和当前页面模式对应的 IPC 事件。
function registerEventConfig (window, options = {}) {
  const businessMode = Boolean(options.businessMode)
  // 两套页面使用不同的 IPC 名称，此处统一映射到相同的窗口操作。
  const channels = businessMode
    ? {
        minimize: 'window:minimize',
        windowStatus: 'window:toggle-maximize',
        close: 'window:close',
        wxBat: 'wx:open',
        receiveMessage: 'message:start',
        receiveMessageDone: 'message:stop'
      }
    : {
        minimize: 'minimize',
        windowStatus: 'windowStatus',
        close: 'closeWin',
        wxBat: 'wxBat',
        receiveMessage: 'reveiveMessage',
        receiveMessageDone: 'reveiveMessaged'
      }

  currentWindow = window
  if (cleanup) return cleanup

  tray = new Tray(iconPath)
  tray.setToolTip(app.getName())
  // 从当前应用元数据读取项目主页，未配置时不显示地址菜单。
  const packageConfig = require('./package.json')
  const homepage = String(packageConfig.homepage || '')
  // 显示并聚焦主窗口，优先使用窗口展示协调器。
  const showCurrentWindow = () => {
    if (typeof options.onShowWindow === 'function') {
      options.onShowWindow()
      return
    }
    if (isWindowAvailable()) {
      currentWindow.show()
      currentWindow.focus()
    }
  }

  tray.setContextMenu(Menu.buildFromTemplate([
    {
      label: '打开应用',
      click: showCurrentWindow
    },
    ...(/^https?:\/\//i.test(homepage) ? [{
      label: '项目地址',
      click: () => shell.openExternal(homepage).catch((error) => console.error('打开项目主页失败:', error))
    }] : []),
    { type: 'separator' },
    { label: '退出', click: () => app.quit() }
  ]))
  tray.on('click', showCurrentWindow)

  // 最小化或隐藏主窗口。
  const onMinimize = (event, value) => {
    if (!isWindowAvailable()) return
    if (businessMode) {
      value ? currentWindow.hide() : currentWindow.minimize()
      return
    }
    value ? currentWindow.minimize() : currentWindow.hide()
  }
  // 切换主窗口最大化状态。
  const onWindowStatus = () => {
    if (!isWindowAvailable()) return
    currentWindow.isMaximized() ? currentWindow.restore() : currentWindow.maximize()
  }
  // 关闭主窗口。
  const onClose = () => {
    if (isWindowAvailable()) currentWindow.close()
  }
  // 打开外部脚本。
  const onWxBat = () => openWxScript()
  // 开始消息提醒。
  const onReceiveMessage = () => startMessageFlash()
  // 停止消息提醒。
  const onReceiveMessageDone = () => stopMessageFlash()
  // 检查应用更新。
  const onCheckUpdates = () => checkForUpdates().catch((error) => console.error('检查更新失败:', error))
  // 下载应用更新。
  const onDownloadUpdate = () => downloadUpdate().catch((error) => console.error('下载更新失败:', error))

  // 通知窗口协调器页面已完成首帧准备。
  const onRendererReady = () => {
    if (typeof options.onRendererReady === 'function') options.onRendererReady()
  }
  // 仅将独立标题栏的可信主框架接入现有窗口控制，其他页面继续执行原有来源校验。
  const createWindowControlListener = (listener) => {
    const trustedListener = createTrustedIpcListener(() => currentWindow, listener)
    // 按固定标题栏来源分流，不允许其调用项目、构建等工作台接口。
    return (event, ...args) => options.urlHeader?.isTrustedSender(event)
      ? listener(event, ...args)
      : trustedListener(event, ...args)
  }
  const trustedListeners = {
    minimize: createWindowControlListener(onMinimize),
    windowStatus: createWindowControlListener(onWindowStatus),
    close: createWindowControlListener(onClose),
    wxBat: createTrustedIpcListener(() => currentWindow, onWxBat),
    receiveMessage: createWindowControlListener(onReceiveMessage),
    receiveMessageDone: createWindowControlListener(onReceiveMessageDone),
    rendererReady: createTrustedIpcListener(() => currentWindow, onRendererReady),
    checkUpdates: createTrustedIpcListener(() => currentWindow, onCheckUpdates),
    downloadUpdate: createTrustedIpcListener(() => currentWindow, onDownloadUpdate)
  }

  ipcMain.on(channels.minimize, trustedListeners.minimize)
  ipcMain.on(channels.windowStatus, trustedListeners.windowStatus)
  ipcMain.on(channels.close, trustedListeners.close)
  ipcMain.on(channels.wxBat, trustedListeners.wxBat)
  ipcMain.on(channels.receiveMessage, trustedListeners.receiveMessage)
  ipcMain.on(channels.receiveMessageDone, trustedListeners.receiveMessageDone)
  ipcMain.on('window:renderer-ready', trustedListeners.rendererReady)
  if (!businessMode) {
    ipcMain.on('checkForUpdates', trustedListeners.checkUpdates)
    ipcMain.on('notifyUpdate', trustedListeners.downloadUpdate)
  }

  // 清理托盘、定时器和 IPC 监听，避免重复注册。
  cleanup = () => {
    ipcMain.removeListener(channels.minimize, trustedListeners.minimize)
    ipcMain.removeListener(channels.windowStatus, trustedListeners.windowStatus)
    ipcMain.removeListener(channels.close, trustedListeners.close)
    ipcMain.removeListener(channels.wxBat, trustedListeners.wxBat)
    ipcMain.removeListener(channels.receiveMessage, trustedListeners.receiveMessage)
    ipcMain.removeListener(channels.receiveMessageDone, trustedListeners.receiveMessageDone)
    ipcMain.removeListener('window:renderer-ready', trustedListeners.rendererReady)
    if (!businessMode) {
      ipcMain.removeListener('checkForUpdates', trustedListeners.checkUpdates)
      ipcMain.removeListener('notifyUpdate', trustedListeners.downloadUpdate)
    }
    stopMessageFlash()
    if (tray && !tray.isDestroyed()) tray.destroy()
    tray = null
    currentWindow = null
    cleanup = null
  }
  return cleanup
}

module.exports = {
  registerEventConfig
}
