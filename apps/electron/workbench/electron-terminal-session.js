const crypto = require('node:crypto')

const defaultColumns = 120
const defaultRows = 24
const maximumInputBytes = 65536

// 校验终端列数和行数，避免无效尺寸传递给原生 PTY。
function validateDimensions (cols, rows) {
  if (!Number.isInteger(cols) || cols < 2 || cols > 500 || !Number.isInteger(rows) || rows < 1 || rows > 200) {
    throw new Error('终端尺寸无效：列数必须为 2-500 的整数，行数必须为 1-200 的整数')
  }
}

// 按平台候选顺序创建 PTY，所有候选失败时返回包含候选名称的中文错误。
function spawnFirstAvailableShell (pty, candidates, cwd, cols, rows, env) {
  const failures = []
  for (const shellName of candidates) {
    try {
      const process = pty.spawn(shellName, [], {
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

// 创建并管理当前窗口唯一的 Electron PTY 会话。
function createElectronTerminalSession (options = {}) {
  const pty = options.pty || require('node-pty')
  const platform = options.platform || process.platform
  const env = options.env || process.env
  const createId = options.createId || (() => crypto.randomUUID())
  const listeners = new Set()
  let current = null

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

  // 返回当前会话的可序列化状态，未创建会话时返回 null。
  function getState () {
    if (!current) return null
    return {
      sessionId: current.sessionId,
      shellName: current.shellName,
      cwd: current.cwd
    }
  }

  // 创建新会话并在创建前终止旧会话，返回前端所需的会话信息。
  function create (cwd, dimensions = {}) {
    if (typeof cwd !== 'string' || cwd.trim() === '') throw new Error('终端工作目录无效')
    const cols = dimensions.cols === undefined ? defaultColumns : dimensions.cols
    const rows = dimensions.rows === undefined ? defaultRows : dimensions.rows
    validateDimensions(cols, rows)
    kill()

    const selected = spawnFirstAvailableShell(pty, getShellCandidates(), cwd, cols, rows, env)
    const sessionId = String(createId())
    current = { sessionId, shellName: selected.shellName, cwd, process: selected.process }
    current.process.onData((data) => {
      emit({ type: 'data', sessionId, data: String(data) })
    })
    current.process.onExit(({ exitCode, signal } = {}) => {
      emit({ type: 'exit', sessionId, exitCode, signal })
      if (current && current.sessionId === sessionId) current = null
    })
    return getState()
  }

  // 向当前会话写入不超过 64KB 的 UTF-8 终端输入。
  function write (sessionId, data) {
    assertCurrentSession(sessionId)
    if (typeof data !== 'string') throw new Error('终端输入必须是字符串')
    if (Buffer.byteLength(data, 'utf8') > maximumInputBytes) throw new Error('输入内容过长：单次最多允许 64KB')
    current.process.write(data)
    return true
  }

  // 将当前会话调整到指定的终端尺寸。
  function resize (sessionId, cols, rows) {
    assertCurrentSession(sessionId)
    validateDimensions(cols, rows)
    current.process.resize(cols, rows)
    return true
  }

  // 校验会话标识，确保输入和尺寸操作不会作用于旧会话。
  function assertCurrentSession (sessionId) {
    if (!current || sessionId !== current.sessionId) throw new Error('终端会话已失效')
  }

  // 终止当前会话并清理引用，避免重复调用 PTY kill。
  function kill (sessionId) {
    if (!current) return false
    if (sessionId !== undefined && sessionId !== current.sessionId) throw new Error('终端会话已失效')
    const active = current
    current = null
    active.process.kill()
    return true
  }

  // 终止会话并移除全部事件监听器。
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
