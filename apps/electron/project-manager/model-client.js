const path = require('node:path')
const { randomUUID } = require('node:crypto')

// 启动独立模型服务；子进程一次崩溃不再永久禁用 AI 增强，下次调用时自动重建。
function startModelClient(utilityProcess, cwd) {
  let stopped = false // 窗口关闭后的永久停止，不再重建子进程
  let current = null // 当前子进程及本轮就绪状态
  let startupTimer = null

  // 结束本轮子进程：拒绝等待中的请求并记录失败原因，供调用方提示及触发重建。
  function failGeneration(error) {
    const generation = current
    if (!generation) return false
    current = null
    if (startupTimer) { clearTimeout(startupTimer); startupTimer = null }
    generation.error = error
    generation.reject(error)
    for (const { reject } of generation.pending.values()) reject(error)
    generation.pending.clear()
    return true
  }

  // 子进程可能在派生完成前就被要求停止，两种状态都要能终止。
  function terminate(child) {
    if (!child) return
    if (child.pid) child.kill()
    else child.once('spawn', () => child.kill())
  }

  // 派生新的模型子进程并等待 model:ready；同一轮内按请求 ID 回复对应调用方。
  function spawnGeneration() {
    const child = utilityProcess.fork(path.join(__dirname, 'model-backend.js'), [], { cwd, serviceName: '项目管理模型服务' })
    const generation = { child, pending: new Map(), error: null, resolveReady: null, reject: null }
    generation.ready = new Promise((resolve, reject) => { generation.resolveReady = resolve; generation.reject = reject })
    generation.ready.catch(() => {})
    startupTimer = setTimeout(() => {
      if (current === generation && failGeneration(new Error('模型服务启动超时，请重试'))) terminate(child)
    }, 45000)
    child.on('message', message => {
      if (current !== generation || generation.error) return
      if (message?.type === 'model:ready') {
        if (startupTimer) { clearTimeout(startupTimer); startupTimer = null }
        generation.resolveReady()
      } else if (message?.type === 'model:startup-error') {
        if (failGeneration(new Error(`模型服务启动失败：${message.error}`))) terminate(child)
      } else if (message?.type === 'model:result') {
        const request = generation.pending.get(message.id)
        if (!request) return
        generation.pending.delete(message.id)
        if (message.ok) request.resolve(message.value)
        else request.reject(new Error(message.error))
      }
    })
    // 子进程退出后结束本轮；下次 enhance 调用会重新派生，不再要求重启整个应用。
    child.once('exit', code => { if (current === generation) failGeneration(new Error(`模型服务已退出，状态码 ${code}；再次使用时会自动重启`)) })
    child.once('error', error => { if (current === generation) failGeneration(new Error(`模型服务进程异常：${error?.message || error}`)) })
    current = generation
    return generation
  }

  // 立即启动第一代子进程，保持与主进程其余初始化并行的就绪时序。
  spawnGeneration()

  return {
    // 模型服务就绪后发送当前请求和解密后的连接设置；上一轮失败时自动重建再发送。
    async enhance(request, settings) {
      if (stopped) throw new Error('应用正在关闭，模型服务已停止')
      if (!current || current.error) spawnGeneration()
      const generation = current
      await generation.ready
      if (generation.error) throw generation.error
      const id = randomUUID()
      return new Promise((resolve, reject) => {
        generation.pending.set(id, { resolve, reject })
        try { generation.child.postMessage({ type: 'model:enhance', id, request, settings }) }
        catch (error) { generation.pending.delete(id); reject(error) }
      })
    },
    // 关闭窗口和应用退出共用同一次清理，此后不再重建子进程。
    stop() {
      stopped = true
      const generation = current
      if (generation) {
        failGeneration(new Error('模型服务已停止'))
        terminate(generation.child)
      }
    }
  }
}

module.exports = { startModelClient }
