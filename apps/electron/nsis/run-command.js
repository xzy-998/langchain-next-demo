const { spawn } = require('child_process')
const { registerChild, terminateProcessTree } = require('../workbench/build-runner')
const { sanitizeLogLine } = require('../workbench/diagnostic-report')
const { createStreamLogger, formatCommandLabel } = require('../workbench/stream-logger')

// 执行固定外部工具并转发日志，取消时杀掉整棵进程树。
function runCommand (command, args, cwd, onLog, env = {}, signal, onChild) {
  return new Promise((resolve, reject) => {
    const isWindowsScript = process.platform === 'win32' && /\.(cmd|bat)$/i.test(command)
    const executable = isWindowsScript ? (process.env.ComSpec || 'cmd.exe') : command
    const executableArgs = isWindowsScript ? ['/d', '/s', '/c', command, ...args] : args
    const child = registerChild(spawn(executable, executableArgs, {
      cwd,
      env: { ...process.env, ...env },
      windowsHide: true,
      shell: false
    }))
    onChild?.(child)
    const commandLabel = sanitizeLogLine(formatCommandLabel(command, args))
    const logger = createStreamLogger((line) => onLog(line), { label: commandLabel })
    onLog(`正在执行：${commandLabel}`)
    child.stdout.on('data', (data) => logger.write(data))
    child.stderr.on('data', (data) => logger.write(data))
    let cancelled = Boolean(signal?.aborted)

    const createCancelledError = () => {
      const error = new Error('构建已取消')
      error.code = 'build-cancelled'
      return error
    }

    child.on('error', (error) => {
      logger.flush()
      reject(cancelled ? createCancelledError() : error)
    })
    child.on('close', (code) => {
      signal?.removeEventListener('abort', abort)
      logger.flush()
      if (cancelled) reject(createCancelledError())
      else if (code === 0) resolve()
      else reject(new Error(`命令执行失败，退出码：${code}`))
    })
    const abort = () => {
      cancelled = true
      terminateProcessTree(child)
    }
    if (signal?.aborted) abort()
    else signal?.addEventListener('abort', abort, { once: true })
  })
}

module.exports = {
  runCommand
}
