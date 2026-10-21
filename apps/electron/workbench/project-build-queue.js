const { randomUUID } = require('node:crypto')

// 创建支持串行执行、取消、重试和汇总的多项目构建队列。
function createProjectBuildQueue (options = {}) {
  if (typeof options.runner !== 'function') throw new Error('构建队列缺少 runner')
  const items = []
  const listeners = new Set()
  let scheduling = false

  // 返回不包含内部控制器和 Promise 的任务副本。
  function serialize (item) {
    const { controller, resolveDone, done, ...record } = item
    return { ...record, task: { ...record.task } }
  }

  // 向订阅者发送最新任务状态。
  function emit (item) {
    const record = serialize(item)
    for (const listener of listeners) listener(record)
  }

  // 串行取出下一项任务执行。
  async function drain () {
    if (scheduling) return
    scheduling = true
    try {
      while (true) {
        const item = items.find((current) => current.status === 'queued')
        if (!item) break
        item.status = 'running'
        item.startedAt = new Date().toISOString()
        emit(item)
        try {
          const result = await options.runner({ ...item.task }, { signal: item.controller.signal, queueId: item.id })
          // 编排器会返回失败或取消记录；Promise 正常结束不代表构建成功。
          item.status = item.controller.signal.aborted || result?.status === 'cancelled'
            ? 'cancelled'
            : result?.status === 'failed' ? 'failed' : 'success'
          item.result = item.status === 'cancelled' ? null : result
          item.error = item.status === 'failed' ? String(result.error?.message || '构建失败') : ''
        } catch (error) {
          item.status = item.controller.signal.aborted || error?.code === 'build-cancelled' ? 'cancelled' : 'failed'
          item.error = item.status === 'failed' ? String(error?.message || error) : ''
        }
        item.finishedAt = new Date().toISOString()
        emit(item)
        item.resolveDone(serialize(item))
      }
    } finally {
      scheduling = false
      if (items.some((item) => item.status === 'queued')) queueMicrotask(drain)
    }
  }

  // 将项目构建任务加入队列并返回完成 Promise。
  function enqueue (task, metadata = {}) {
    if (!task?.projectId) throw new Error('构建任务缺少项目 ID')
    let resolveDone
    const done = new Promise((resolve) => { resolveDone = resolve })
    const item = {
      id: randomUUID(),
      task: { ...task },
      status: 'queued',
      retryOf: metadata.retryOf || '',
      createdAt: new Date().toISOString(),
      startedAt: '',
      finishedAt: '',
      result: null,
      error: '',
      controller: new AbortController(),
      resolveDone,
      done
    }
    items.push(item)
    emit(item)
    queueMicrotask(drain)
    return { id: item.id, done }
  }

  // 取消排队中或正在运行的构建任务。
  function cancel (id) {
    const item = items.find((current) => current.id === id)
    if (!item || !['queued', 'running'].includes(item.status)) return false
    item.controller.abort()
    if (item.status === 'queued') {
      item.status = 'cancelled'
      item.finishedAt = new Date().toISOString()
      emit(item)
      item.resolveDone(serialize(item))
    }
    return true
  }

  // 以原始参数重新加入一个已失败或已取消的任务。
  function retry (id) {
    const item = items.find((current) => current.id === id)
    if (!item || !['failed', 'cancelled'].includes(item.status)) throw new Error('仅失败或已取消任务可以重试')
    return enqueue(item.task, { retryOf: item.id })
  }

  // 返回指定任务的当前状态。
  function get (id) {
    const item = items.find((current) => current.id === id)
    return item ? serialize(item) : null
  }

  // 返回全部任务的当前状态。
  function list () {
    return items.map(serialize)
  }

  // 汇总队列中各状态的任务数量。
  function summary () {
    const result = { total: items.length, queued: 0, running: 0, success: 0, failed: 0, cancelled: 0 }
    for (const item of items) result[item.status] += 1
    return result
  }

  // 订阅任务状态变化并返回取消订阅方法。
  function subscribe (listener) {
    if (typeof listener !== 'function') throw new Error('队列订阅者必须是方法')
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return { cancel, enqueue, get, list, retry, subscribe, summary }
}

module.exports = {
  createProjectBuildQueue
}
