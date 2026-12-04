const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { StringDecoder } = require('node:string_decoder')
const managedProcesses = new WeakSet()

// 按 Windows 原生 argv 规则保留空参数、引号和末尾反斜线，不通过 shell 拼接普通命令。
function quoteWindowsArgument(value) { return `"${value.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1')}"` }

// Windows 的包管理器为 cmd 脚本，只允许明确的参数字符进入命令解释器。
function spawnProcess(executable, args, options = {}) {
  const { managed = false, ...processOptions } = options
  options = processOptions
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
  // 只为后台任务启用系统 Job，短 Git/环境查询不增加宿主初始化成本。
  if (process.platform === 'win32' && managed) {
    const request = {
      executable: command,
      arguments: options.windowsVerbatimArguments ? parameters.join(' ') : parameters.map(quoteWindowsArgument).join(' '),
      cwd: options.cwd || process.cwd()
    }
    delete options.windowsVerbatimArguments
    const powershell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
    const powershellArgs = ['-NoLogo', '-NoProfile', '-NonInteractive']
    const packaged = process.type === 'browser' && require('electron').app.isPackaged
    // 安装版仅为包装脚本设置进程策略，启动项目命令前恢复继承的值。
    if (packaged) {
      const environment = options.env || process.env
      const policyKey = Object.keys(environment).sort().find(key => key.toUpperCase() === 'PSEXECUTIONPOLICYPREFERENCE')
      request.originalExecutionPolicy = policyKey ? environment[policyKey] ?? null : null
      powershellArgs.push('-ExecutionPolicy', 'RemoteSigned')
    }
    // 外部 PowerShell 无法读取 ASAR，安装包从 resources 加载任务脚本。
    const scriptDirectory = packaged ? path.join(process.resourcesPath, 'project-manager') : __dirname
    powershellArgs.push('-File', path.join(scriptDirectory, 'windows-task.ps1'), '-Request', Buffer.from(JSON.stringify(request)).toString('base64'))
    const child = spawn(powershell, powershellArgs, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], ...options })
    managedProcesses.add(child)
    return child
  }
  return spawn(command, parameters, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32', ...options })
}

// 终止本工具创建的整个进程树，不按名称停止用户的其他服务。
function stopProcess(child) {
  if (!child?.pid || child.exitCode !== null) return
  // 宿主结束即关闭唯一 Job 句柄，系统原子终止组内后代，无需枚举 PID 或启动额外终止器。
  if (managedProcesses.has(child)) return child.kill()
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
    const limit = 2 * 1024 * 1024
    let output = ''
    let truncated = false
    // 按字节流解码，多字节字符跨块时不再被拆成乱码；超限只保留末段并记录截断标记。
    const decoder = new StringDecoder('utf8')
    const append = chunk => {
      const text = decoder.write(chunk)
      if (output.length + text.length > limit) truncated = true
      output = (output + text).slice(-limit)
    }
    child.stdout.on('data', append)
    child.stderr.on('data', append)
    const timeoutSeconds = Math.round((options.timeout || 30000) / 1000)
    const timer = setTimeout(() => {
      stopProcess(child)
      reject(new Error(`命令执行超时（${timeoutSeconds} 秒）：${executable} ${args[0] || ''}`.trim()))
    }, options.timeout || 30000)
    const abort = () => { stopProcess(child); reject(new Error('操作已取消')) }
    if (options.signal?.aborted) abort()
    else options.signal?.addEventListener('abort', abort, { once: true })
    // 进程结束后移除超时与取消监听，避免下一次命令累积资源。
    const cleanup = () => { clearTimeout(timer); options.signal?.removeEventListener('abort', abort) }
    child.on('error', error => { cleanup(); reject(new Error(`${executable} 无法执行：${error.message}`)) })
    child.on('close', code => {
      cleanup()
      const tail = decoder.end()
      if (tail) output = (output + tail).slice(-limit)
      if (code !== 0 && !options.allowFailure) reject(new Error(output.trim() || `${executable} 退出码 ${code}`))
      else resolve({ output, exitCode: code ?? 1, truncated })
    })
  })
}

module.exports = { spawnProcess, stopProcess, runProcess }
