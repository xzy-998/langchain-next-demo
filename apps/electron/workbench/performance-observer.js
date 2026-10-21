// 将非有限数值归零，保证性能数据可安全跨 IPC 传输。
function numericValue (value) {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

// 创建启动、内存与慢 IPC 性能观测服务。
function createPerformanceObserver (options = {}, dependencies = {}) {
  const now = dependencies.now || Date.now
  const memoryUsage = dependencies.memoryUsage || process.memoryUsage
  const getAppMetrics = dependencies.getAppMetrics || (() => [])
  const getRendererMemory = dependencies.getRendererMemory || (async () => null)
  const slowIpcThresholdMs = Math.max(1, Number(options.slowIpcThresholdMs || 100))
  const maxSlowIpcRecords = Math.max(1, Number(options.maxSlowIpcRecords || 100))
  const startedAt = now()
  let previousPhaseAt = startedAt
  const startupPhases = []
  const slowIpc = []

  // 标记一个启动阶段，并记录相对上一阶段与进程启动点的耗时。
  function markStartupPhase (name, detail = '') {
    const markedAt = now()
    const phase = { name: String(name || ''), detail: String(detail || ''), durationMs: Math.max(0, markedAt - previousPhaseAt), elapsedMs: Math.max(0, markedAt - startedAt), markedAt }
    previousPhaseAt = markedAt
    startupPhases.push(phase)
    return phase
  }

  // 保存超过阈值的 IPC 调用，限制记录数量防止常驻内存持续增长。
  function recordIpc (channel, durationMs, error = null) {
    const duration = numericValue(durationMs)
    if (duration < slowIpcThresholdMs) return null
    const record = { channel: String(channel || ''), durationMs: duration, failed: Boolean(error), error: error instanceof Error ? error.message : error ? String(error) : '', recordedAt: new Date().toISOString() }
    slowIpc.push(record)
    if (slowIpc.length > maxSlowIpcRecords) slowIpc.splice(0, slowIpc.length - maxSlowIpcRecords)
    return record
  }

  // 包装 IPC 处理方法，在不改变返回值和异常的前提下记录慢调用。
  function wrapIpcHandler (channel, handler) {
    if (typeof handler !== 'function') throw new Error('IPC 处理方法必须是函数')
    return async function observedIpcHandler (...args) {
      const callStartedAt = now()
      try {
        const result = await handler(...args)
        recordIpc(channel, now() - callStartedAt)
        return result
      } catch (error) {
        recordIpc(channel, now() - callStartedAt, error)
        throw error
      }
    }
  }

  // 获取主进程、Electron 子进程和渲染进程的当前内存快照。
  async function getMemorySnapshot () {
    const main = memoryUsage() || {}
    const renderer = await getRendererMemory().catch(() => null)
    const processes = (getAppMetrics() || []).map((metric) => ({ pid: numericValue(metric.pid), type: String(metric.type || ''), memory: metric.memory || {} }))
    return { main: { rss: numericValue(main.rss), heapTotal: numericValue(main.heapTotal), heapUsed: numericValue(main.heapUsed), external: numericValue(main.external), arrayBuffers: numericValue(main.arrayBuffers) }, renderer, processes }
  }

  // 返回当前完整性能观测快照。
  async function getSnapshot () {
    return { startup: { startedAt, elapsedMs: Math.max(0, now() - startedAt), phases: startupPhases.map((item) => ({ ...item })) }, memory: await getMemorySnapshot(), slowIpc: slowIpc.map((item) => ({ ...item })), slowIpcThresholdMs }
  }

  // 清空慢 IPC 历史，保留启动阶段以便持续查看本次运行数据。
  function clearSlowIpc () {
    slowIpc.splice(0, slowIpc.length)
  }

  return { clearSlowIpc, getMemorySnapshot, getSnapshot, markStartupPhase, recordIpc, wrapIpcHandler }
}

module.exports = { createPerformanceObserver }
