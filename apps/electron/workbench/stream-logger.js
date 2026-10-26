// 把子进程输出拆成实时日志：整行立刻显示，回车进度节流，长时间无输出则心跳。
function createStreamLogger (onLog, options = {}) {
  const heartbeatMs = options.heartbeatMs === undefined ? 8000 : Number(options.heartbeatMs)
  const progressMs = options.progressMs === undefined ? 800 : Number(options.progressMs)
  const label = String(options.label || '命令')
  const now = options.now || Date.now
  const schedule = options.setInterval || setInterval
  const cancel = options.clearInterval || clearInterval
  let pending = ''
  let lastProgressAt = 0
  let lastOutputAt = now()
  const startedAt = now()
  let stopped = false

  function emit (line) {
    const text = String(line || '').replace(/[\s\u0000]+$/g, '')
    if (!text) return
    lastOutputAt = now()
    onLog?.(text)
  }

  function write (chunk) {
    if (stopped) return
    pending += String(chunk || '')
    pending = pending.replace(/\r\n/g, '\n')
    while (!stopped) {
      const newline = pending.indexOf('\n')
      const carriage = pending.indexOf('\r')
      if (newline < 0 && carriage < 0) break
      if (newline >= 0 && (carriage < 0 || newline <= carriage)) {
        emit(pending.slice(0, newline))
        pending = pending.slice(newline + 1)
        continue
      }
      const line = pending.slice(0, carriage)
      pending = pending.slice(carriage + 1)
      if (now() - lastProgressAt >= progressMs) {
        lastProgressAt = now()
        emit(line)
      }
    }
  }

  const timer = heartbeatMs > 0
    ? schedule(() => {
      if (stopped || now() - lastOutputAt < heartbeatMs) return
      const seconds = Math.max(1, Math.round((now() - startedAt) / 1000))
      onLog?.(`仍在执行：${label}（已 ${seconds} 秒）`)
      lastOutputAt = now()
    }, heartbeatMs)
    : null

  function flush () {
    if (stopped) return
    stopped = true
    if (timer) cancel(timer)
    if (pending) emit(pending)
    pending = ''
  }

  return { write, flush }
}

function formatCommandLabel (command, args = []) {
  const parts = [command, ...args].map((item) => String(item || '')).filter(Boolean)
  if (parts.length <= 6) return parts.join(' ')
  return `${parts.slice(0, 5).join(' ')} ...`
}

module.exports = {
  createStreamLogger,
  formatCommandLabel
}
