// 自动更新模块，负责检查、下载和安装更新。
const { app, dialog, ipcMain } = require('electron')
const { autoUpdater } = require('electron-updater')
const fs = require('node:fs')
const path = require('node:path')
const { createTrustedIpcHandler } = require('./workbench/ipc-guard')
const { isPackagedApp } = require("./workbench/runtime/runtime-mode")
const { showNativeError } = require('./workbench/error-feedback')

let updateValue = null
let downloadProgress = null
let updateWindow = null
let checkPromise = null
let started = false
let handlersRegistered = false

// 仅在安装包包含发布者配置的更新源时启用工作台自身更新。
function hasUpdateConfiguration () {
  return isPackagedApp(app) && fs.existsSync(path.join(process.resourcesPath, 'app-update.yml'))
}

// 注册渲染进程查询更新状态的 IPC 方法。
function registerUpdateHandlers () {
  if (handlersRegistered) return
  handlersRegistered = true
  ipcMain.handle('check-for-updates', createTrustedIpcHandler(() => updateWindow, () => updateValue))
  ipcMain.handle('download-progress', createTrustedIpcHandler(() => updateWindow, () => downloadProgress))
}

// 注销更新状态 IPC，避免应用生命周期结束后保留监听。
function disposeAutoUpdate () {
  if (!handlersRegistered) return
  ipcMain.removeHandler('check-for-updates')
  ipcMain.removeHandler('download-progress')
  handlersRegistered = false
  updateWindow = null
}

// 注册自动更新事件监听。
function registerUpdaterEvents () {
  autoUpdater.on('error', (error) => {
    console.error('检查更新失败:', error)
    void showNativeError(error, () => updateWindow)
  })
  autoUpdater.on('update-available', (info) => {
    updateValue = info
    downloadProgress = 0
  })
  autoUpdater.on('update-not-available', () => {
    updateValue = null
    downloadProgress = null
  })
  autoUpdater.on('download-progress', (progress) => {
    downloadProgress = Math.round(progress.percent * 100) / 100
  })
  autoUpdater.on('update-downloaded', () => showInstallDialog())
}

// 显示更新完成提示并按用户选择安装。
function showInstallDialog () {
  const options = {
    type: 'warning',
    title: '更新提示',
    message: '下载完成，是否立即安装？',
    buttons: ['更新', '取消'],
    cancelId: 1
  }
  const promise = updateWindow && !updateWindow.isDestroyed()
    ? dialog.showMessageBox(updateWindow, options)
    : dialog.showMessageBox(options)
  promise.then((result) => {
    if (result.response === 0) autoUpdater.quitAndInstall()
  }).catch((error) => {
    console.error('显示更新提示失败:', error)
    void showNativeError(error, () => updateWindow)
  })
}

// 启动生产环境自动更新检查。
async function autoUpdateApp (mainWindow) {
  registerUpdateHandlers()
  updateWindow = mainWindow
  if (!hasUpdateConfiguration() || started) return
  started = true
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = false
  registerUpdaterEvents()
  try {
    await checkForUpdates()
  } catch (error) {
    console.error('启动更新检查失败:', error)
  }
}

// 检查是否存在新版本，并合并重复请求。
function checkForUpdates () {
  if (!hasUpdateConfiguration()) return Promise.resolve(null)
  if (checkPromise) return checkPromise
  checkPromise = autoUpdater.checkForUpdates().finally(() => {
    checkPromise = null
  })
  return checkPromise
}

// 下载用户确认的更新包。
function downloadUpdate () {
  if (!hasUpdateConfiguration() || !updateValue) return Promise.resolve(null)
  return autoUpdater.downloadUpdate()
}

module.exports = {
  autoUpdateApp,
  checkForUpdates,
  disposeAutoUpdate,
  downloadUpdate
}
