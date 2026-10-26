const { spawn } = require('node:child_process')
const { sanitizeLogLine } = require('./diagnostic-report')
const { createStreamLogger, formatCommandLabel } = require('./stream-logger')

const liveChildren = new Set()

// 登记仍在运行的子进程，取消和退出时才能杀掉整棵进程树。
function registerChild (child) {
  if (!child) return child
  liveChildren.add(child)
  const release = () => liveChildren.delete(child)
  child.once?.('close', release)
  child.once?.('error', release)
  return child
}

// 终止命令及其全部后代进程，避免 Windows 下只关闭外层 cmd.exe。
function terminateProcessTree (child) {
  if (!child?.pid) return
  if (process.platform !== 'win32') {
    child.kill('SIGTERM')
    return
  }

  // taskkill 在内存耗尽时可能同步抛错，仍尝试终止当前子进程。
  const terminateChild = () => {
    if (child.exitCode === null && !child.killed) child.kill()
  }
  try {
    const killer = spawn('taskkill.exe', ['/pid', String(child.pid), '/t', '/f'], {
      windowsHide: true,
      stdio: 'ignore',
      shell: false
    })
    killer.on('error', terminateChild)
  } catch {
    terminateChild()
  }
}

// 终止当前工作台登记过的全部命令进程。
function terminateAllCommandProcesses () {
  for (const child of [...liveChildren]) terminateProcessTree(child)
}

// Windows 上 Node 22 不能直接 spawn .cmd/.bat，否则会 spawn EINVAL。
function resolveWindowsCommand (command, args = []) {
  const name = String(command || '')
  if (process.platform === 'win32' && /\.(cmd|bat)$/i.test(name)) {
    return { command: process.env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', name, ...args] }
  }
  return { command: name, args }
}

// 使用参数数组执行单个构建命令并持续返回日志。
function runCommandStep (command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now()
    const target = resolveWindowsCommand(command, args)
    const child = registerChild(spawn(target.command, target.args, {
      cwd: options.cwd,
      env: options.env || process.env,
      windowsHide: true,
      shell: false
    }))
    options.onChild?.(child)
    let stdout = ''
    let stderr = ''
    let settled = false
    const commandLabel = sanitizeLogLine(options.label || formatCommandLabel(command, args))
    const logger = createStreamLogger((line) => {
      options.onLog?.({ stream: 'stdout', text: line })
    }, { label: commandLabel })
    options.onLog?.({ stream: 'stdout', text: `正在执行：${commandLabel}` })

    // 只结算一次，避免后台命令就绪后进程退出再次回调。
    const settle = (callback) => {
      if (settled) return
      settled = true
      callback()
    }

    // 接收子进程日志并同步给构建界面，匹配到就绪标记时提前结束等待。
    const collect = (streamName, chunk) => {
      const text = chunk.toString()
      if (streamName === 'stdout') stdout += text
      else stderr += text
      logger.write(text)
      if (options.resolveWhen instanceof RegExp && options.resolveWhen.test(text)) {
        settle(() => resolve({ code: 0, signal: null, stdout, stderr, durationMs: Date.now() - startedAt, detached: true }))
      }
    }
    child.stdout?.on('data', (chunk) => collect('stdout', chunk))
    child.stderr?.on('data', (chunk) => collect('stderr', chunk))
    let cancelled = false

    // 创建可由构建编排器识别的取消异常。
    const createCancelledError = () => {
      const error = new Error('构建已取消')
      error.code = 'build-cancelled'
      return error
    }

    child.on('error', (error) => {
      logger.flush()
      settle(() => reject(cancelled ? createCancelledError() : error))
    })
    child.on('close', (code, signal) => {
      options.signal?.removeEventListener('abort', abort)
      logger.flush()
      const result = { code: code ?? 1, signal, stdout, stderr, durationMs: Date.now() - startedAt }
      if (settled) return
      if (cancelled) settle(() => reject(createCancelledError()))
      else if (code === 0) settle(() => resolve(result))
      else {
        const error = new Error(stderr.trim() || stdout.trim() || `命令执行失败，退出码：${code ?? 1}`)
        error.commandResult = result
        settle(() => reject(error))
      }
    })

    // 接收取消信号并终止当前子进程。
    const abort = () => {
      if (cancelled) return
      cancelled = true
      terminateProcessTree(child)
    }
    if (options.signal?.aborted) abort()
    else options.signal?.addEventListener('abort', abort, { once: true })
  })
}

// 将配置命令转换为无需 Shell 拼接的执行参数。
function createPackageCommand (packageManager, script) {
  const manager = packageManager || 'npm'
  if (process.platform === 'win32') {
    const executable = manager === 'npm' ? 'npm.cmd' : `${manager}.cmd`
    return { command: process.env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', executable, 'run', script] }
  }
  return { command: manager, args: ['run', script] }
}

module.exports = {
  createPackageCommand,
  registerChild,
  resolveWindowsCommand,
  runCommandStep,
  terminateAllCommandProcesses,
  terminateProcessTree
}
