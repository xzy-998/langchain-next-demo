const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { defaultMaxBytes, trimLogFile } = require('./log-retention')
const { showNativeError } = require('./error-feedback')

// 创建主进程滚动日志，记录崩溃、未处理异常和页面加载失败。
function createAppLogger (rootDirectory) {
  const logDirectory = path.join(rootDirectory, 'logs')
  const logFile = path.join(logDirectory, 'main.log')
  let queue = Promise.resolve()

  async function write (level, message, extra = {}) {
    const line = JSON.stringify({
      time: new Date().toISOString(),
      level,
      message: String(message || ''),
      ...extra
    })
    await fsp.mkdir(logDirectory, { recursive: true })
    await fsp.appendFile(logFile, `${line}\n`, 'utf8')
    await trimLogFile(logFile, defaultMaxBytes)
  }

  function record (level, message, extra) {
    queue = queue.then(() => write(level, message, extra)).catch(() => {})
    return queue
  }

  return {
    error: (message, extra) => record('error', message, extra),
    warn: (message, extra) => record('warn', message, extra),
    info: (message, extra) => record('info', message, extra),
    file: logFile
  }
}

// 注册进程级异常监听，避免只在控制台丢失错误。
function registerProcessGuards (logger, app, getWindow) {
  // 记录未处理的异步异常，并通过原生窗口提供原因和排查建议。
  const onRejection = (reason) => {
    logger.error('unhandledRejection', { detail: reason instanceof Error ? reason.stack || reason.message : String(reason) })
    void showNativeError(reason, getWindow, logger.file)
  }
  // 捕获主进程未处理异常，即使渲染页面不可用也能反馈错误。
  const onException = (error) => {
    logger.error('uncaughtException', { detail: error instanceof Error ? error.stack || error.message : String(error) })
    void showNativeError(error, getWindow, logger.file)
  }
  process.on('unhandledRejection', onRejection)
  process.on('uncaughtException', onException)

  // 页面异常退出时提示重新打开应用，正常退出不弹出错误。
  const onRendererGone = (event, webContents, details) => {
    if (details?.reason === 'clean-exit') return
    logger.error('render-process-gone', { reason: details?.reason, exitCode: details?.exitCode })
    void showNativeError(`页面进程异常退出：${details?.reason}，退出码：${details?.exitCode}`, getWindow, logger.file)
  }
  // GPU 等辅助进程异常退出时保留进程类型与退出码，便于定位问题。
  const onChildGone = (event, details) => {
    if (details?.reason === 'clean-exit') return
    logger.error('child-process-gone', { type: details?.type, reason: details?.reason, exitCode: details?.exitCode })
    void showNativeError(`${details?.type} 辅助进程异常退出：${details?.reason}，退出码：${details?.exitCode}`, getWindow, logger.file)
  }
  app.on('render-process-gone', onRendererGone)
  app.on('child-process-gone', onChildGone)

  // 移除所有进程级监听，避免重建工作台时重复提示同一错误。
  return () => {
    process.removeListener('unhandledRejection', onRejection)
    process.removeListener('uncaughtException', onException)
    app.removeListener('render-process-gone', onRendererGone)
    app.removeListener('child-process-gone', onChildGone)
  }
}

module.exports = {
  createAppLogger,
  registerProcessGuards,
  writeFileAtomic
}
