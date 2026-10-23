const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

// Windows 的包管理器为 cmd 脚本，只允许明确的参数字符进入命令解释器。
function spawnProcess(executable, args, options = {}) {
  let command = executable
  let parameters = args.map(String)
  if (process.platform === 'win32' && /(?:^|[/\\])(npm|pnpm|yarn|cnpm)(?:\.cmd)?$/i.test(command)) {
    const script = command.endsWith('.cmd') ? command : `${command}.cmd`
    const resolved = path.isAbsolute(script) ? script : String(process.env.PATH).split(path.delimiter).map(directory => path.join(directory.replace(/^"|"$/g, ''), script)).find(file => fs.existsSync(file))
    if (!resolved) throw new Error(`未找到包管理器：${command}`)
    const values = [resolved, ...parameters]
    if (values.some(value => /["%!*&|<>^\r\n]/.test(value))) throw new Error('命令参数包含不支持的特殊字符')
    command = process.env.ComSpec || 'cmd.exe'
    parameters = ['/d', '/s', '/c', `"${values.map(value => `"${value}"`).join(' ')}"`]
    options = { ...options, windowsVerbatimArguments: true }
  }
  return spawn(command, parameters, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32', ...options })
}

// 终止本工具创建的整个进程树，不按名称停止用户的其他服务。
function stopProcess(child) {
  if (!child?.pid || child.exitCode !== null) return
  if (process.platform === 'win32') {
    const killer = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true, stdio: 'ignore' })
    killer.on('error', () => { try { child.kill() } catch {} })
  } else {
    try { process.kill(-child.pid, 'SIGTERM') } catch { try { child.kill() } catch {} }
  }
}

// 收集短命令结果，错误携带真实输出，超时或取消时释放子进程。
function runProcess(executable, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    let child
    try { child = spawnProcess(executable, args, { cwd: options.cwd, env: options.env || process.env }) } catch (error) { reject(error); return }
    let output = ''
    const append = chunk => { output = (output + chunk.toString()).slice(-2 * 1024 * 1024) }
    child.stdout.on('data', append)
    child.stderr.on('data', append)
    const timer = setTimeout(() => { stopProcess(child); reject(new Error('命令执行超时')) }, options.timeout || 30000)
    const abort = () => { stopProcess(child); reject(new Error('操作已取消')) }
    if (options.signal?.aborted) abort()
    else options.signal?.addEventListener('abort', abort, { once: true })
    // 进程结束后移除超时与取消监听，避免下一次命令累积资源。
    const cleanup = () => { clearTimeout(timer); options.signal?.removeEventListener('abort', abort) }
    child.on('error', error => { cleanup(); reject(new Error(`${executable} 无法执行：${error.message}`)) })
    child.on('close', code => {
      cleanup()
      if (code !== 0 && !options.allowFailure) reject(new Error(output.trim() || `${executable} 退出码 ${code}`))
      else resolve({ output, exitCode: code ?? 1 })
    })
  })
}

module.exports = { spawnProcess, stopProcess, runProcess }
