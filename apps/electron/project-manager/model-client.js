const path = require('node:path')
const { randomUUID } = require('node:crypto')

// 启动独立模型服务，同一子进程处理本窗口的所有 AI 请求。
function startModelClient(utilityProcess, cwd) {
  const child = utilityProcess.fork(path.join(__dirname, 'model-backend.js'), [], { cwd, serviceName: '项目管理模型服务' })
  const pending = new Map()
  let stoppedError
  let resolveReady
  let rejectReady
  const ready = new Promise((resolve, reject) => { resolveReady = resolve; rejectReady = reject })
  // 用户首次调用时才读取就绪结果，启动异常仍由该调用接收。
  ready.catch(() => {})
  const startupTimer = setTimeout(() => {
    if (finish(new Error('模型服务启动超时'))) terminate()
  }, 45000)

  // 窗口可能在子进程就绪前关闭，派生完成后仍需结束它。
  function terminate() {
    if (child.pid) child.kill()
    else child.once('spawn', () => child.kill())
  }

  // 模型服务停止或启动失败时，结束所有等待并释放请求记录。
  function finish(error) {
    if (stoppedError) return false
    stoppedError = error
    clearTimeout(startupTimer)
    rejectReady(error)
    for (const { reject } of pending.values()) reject(error)
    pending.clear()
    return true
  }

  // 就绪信号单独处理，并按请求 ID 回复对应的调用方。
  child.on('message', message => {
    if (stoppedError) return
    if (message?.type === 'model:ready') {
      clearTimeout(startupTimer)
      resolveReady()
    } else if (message?.type === 'model:startup-error') {
      if (finish(new Error(`模型服务启动失败：${message.error}`))) terminate()
    } else if (message?.type === 'model:result') {
      const request = pending.get(message.id)
      if (!request) return
      pending.delete(message.id)
      if (message.ok) request.resolve(message.value)
      else request.reject(new Error(message.error))
    }
  })
  // 异常退出时释放已发出和等待就绪的请求。
  child.once('exit', code => finish(new Error(`模型服务已退出，状态码 ${code}`)))
  child.once('error', type => finish(new Error(`模型服务进程异常：${type}`)))

  return {
    // 模型服务就绪后发送当前请求和解密后的连接设置。
    async enhance(request, settings) {
      await ready
      if (stoppedError) throw stoppedError
      const id = randomUUID()
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        try { child.postMessage({ type: 'model:enhance', id, request, settings }) }
        catch (error) { pending.delete(id); reject(error) }
      })
    },
    // 关闭窗口和应用退出共用同一次清理。
    stop() {
      if (finish(new Error('模型服务已停止'))) terminate()
    }
  }
}

module.exports = { startModelClient }
