const crypto = require('node:crypto')
const { terminateProcessTree } = require('./build-runner')

const defaultColumns = 120
const defaultRows = 24
const maximumInputBytes = 65536
const maximumSessions = 8

// 校验终端列数和行数，避免无效尺寸传递给原生 PTY。
function validateDimensions (cols, rows) {
  if (!Number.isInteger(cols) || cols < 2 || cols > 500 || !Number.isInteger(rows) || rows < 1 || rows > 200) {
    throw new Error('终端尺寸无效：列数必须为 2-500 的整数，行数必须为 1-200 的整数')
  }
}

// 生成启动时进入指定项目目录并套用 VS Code Dark+ 配色的 PowerShell 命令。
function getPowerShellStartupCommand (cwd) {
  const location = String(cwd).replace(/'/g, "''")
  return [
    "$WarningPreference='SilentlyContinue'",
    `Set-Location -LiteralPath '${location}'`,
    "try { Set-PSReadLineOption -Colors @{ Command='#dcdcaa'; Parameter='#9cdcfe'; String='#ce9178'; Operator='#d4d4d4'; Variable='#9cdcfe'; Number='#b5cea8'; Type='#4ec9b0'; Comment='#6a9955'; Keyword='#569cd6'; Member='#4fc1ff'; Default='#cccccc'; Emphasis='#ce9178'; Error='#f44747'; Selection='#264f78'; InlinePrediction='#6a6a6a' } } catch {}"
  ].join('; ')
}

// 返回当前 Shell 启动参数；PowerShell 必须显式切到仓库根目录。
function getShellArgs (shellName, cwd) {
  const name = String(shellName).toLowerCase().replace(/\\/g, '/')
  const baseName = name.slice(name.lastIndexOf('/') + 1)
  if (baseName === 'pwsh.exe' || baseName === 'powershell.exe' || baseName === 'pwsh' || baseName === 'powershell') {
    return ['-NoExit', '-Command', getPowerShellStartupCommand(cwd)]
  }
  return []
}

// 按平台候选顺序创建 PTY，所有候选失败时返回包含候选名称的中文错误。
function spawnFirstAvailableShell (pty, candidates, cwd, cols, rows, env) {
  const failures = []
  for (const shellName of candidates) {
    try {
      const process = pty.spawn(shellName, getShellArgs(shellName, cwd), {
        name: 'xterm-256color',
        cols,
        rows,
        cwd,
        env
      })
      return { shellName, process }
    } catch (error) {
      failures.push(error)
    }
  }
  const names = candidates.length > 0 ? candidates.join('、') : '无'
  const detail = failures[failures.length - 1]
  const suffix = detail && detail.message ? `：${detail.message}` : ''
  throw new Error(`没有找到可用的 Shell（候选：${names}）${suffix}`)
}

// 创建并管理当前窗口内的多个 Electron PTY 会话。
function createElectronTerminalSession (options = {}) {
  const pty = options.pty || require('node-pty')
  const platform = options.platform || process.platform
  const env = options.env || process.env
  const createId = options.createId || (() => crypto.randomUUID())
  const sessionLimit = Number.isInteger(options.maximumSessions) ? options.maximumSessions : maximumSessions
  const listeners = new Set()
  const sessions = new Map()

  // 返回当前平台按优先级排列且去重后的 Shell 候选项。
  function getShellCandidates () {
    if (Array.isArray(options.shellCandidates)) return [...options.shellCandidates]
    if (platform === 'win32') return ['pwsh.exe', 'powershell.exe']
    const configuredShell = options.shell || env.SHELL || process.env.SHELL
    const fallback = platform === 'darwin' ? ['/bin/zsh', '/bin/bash'] : ['/bin/bash', '/bin/sh']
    return [...new Set([configuredShell, ...fallback].filter(Boolean))]
  }

  // 向全部监听器转发结构化终端事件。
  function emit (event) {
    for (const listener of [...listeners]) listener(event)
  }

  // 返回单个会话的可序列化状态。
  function serializeSession (session) {
    return {
      sessionId: session.sessionId,
      shellName: session.shellName,
      cwd: session.cwd
    }
  }

  // 按标识查找会话，找不到时抛出失效错误。
  function assertSession (sessionId) {
    const session = sessions.get(sessionId)
    if (!session) throw new Error('终端会话已失效')
    return session
  }

  // 返回指定会话或全部会话的可序列化状态。
  function getState (sessionId) {
    if (sessionId !== undefined) {
      const session = sessions.get(sessionId)
      return session ? serializeSession(session) : null
    }
    return [...sessions.values()].map(serializeSession)
  }

  // 在已授权项目目录新增一个会话，不关闭已有终端。
  function create (cwd, dimensions = {}) {
    if (typeof cwd !== 'string' || cwd.trim() === '') throw new Error('终端工作目录无效')
    if (sessions.size >= sessionLimit) throw new Error(`终端数量已达上限 ${sessionLimit} 个`)
    const cols = dimensions.cols === undefined ? defaultColumns : dimensions.cols
    const rows = dimensions.rows === undefined ? defaultRows : dimensions.rows
    validateDimensions(cols, rows)

    const selected = spawnFirstAvailableShell(pty, getShellCandidates(), cwd, cols, rows, env)
    const sessionId = String(createId())
    const session = { sessionId, shellName: selected.shellName, cwd, process: selected.process }
    session.process.onData((data) => {
      emit({ type: 'data', sessionId, data: String(data) })
    })
    session.process.onExit(({ exitCode, signal } = {}) => {
      emit({ type: 'exit', sessionId, exitCode, signal })
      sessions.delete(sessionId)
    })
    sessions.set(sessionId, session)
    return serializeSession(session)
  }

  // 向指定会话写入不超过 64KB 的 UTF-8 终端输入。
  function write (sessionId, data) {
    const session = assertSession(sessionId)
    if (typeof data !== 'string') throw new Error('终端输入必须是字符串')
    if (Buffer.byteLength(data, 'utf8') > maximumInputBytes) throw new Error('输入内容过长：单次最多允许 64KB')
    session.process.write(data)
    return true
  }

  // 将指定会话调整到指定的终端尺寸。
  function resize (sessionId, cols, rows) {
    const session = assertSession(sessionId)
    validateDimensions(cols, rows)
    session.process.resize(cols, rows)
    return true
  }

  // 终止指定会话；未传标识时关闭当前窗口的全部终端。
  function kill (sessionId) {
    if (sessionId === undefined) {
      const ids = [...sessions.keys()]
      for (const id of ids) kill(id)
      return ids.length > 0
    }
    const session = sessions.get(sessionId)
    if (!session) return false
    sessions.delete(sessionId)
    terminateProcessTree(session.process)
    try { session.process.kill() } catch { /* 进程树终止后 PTY 可能已经退出 */ }
    return true
  }

  // 终止全部会话并移除事件监听器。
  function dispose () {
    kill()
    listeners.clear()
  }

  // 注册终端事件监听器并返回取消注册函数。
  function onEvent (listener) {
    if (typeof listener !== 'function') throw new Error('终端事件监听器无效')
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return { create, write, resize, kill, dispose, onEvent, getState }
}

module.exports = {
  createElectronTerminalSession
}
