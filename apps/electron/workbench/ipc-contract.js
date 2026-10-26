// 将主进程异常转换为渲染层统一错误结构。
function toIpcError (error) {
  return {
    code: error?.code || 'workbench-error',
    message: error instanceof Error ? error.message : String(error),
    stepId: error?.stepId || '',
    details: error?.details || null
  }
}

// 将成功结果包装为统一 IPC 返回值。
function toIpcSuccess (data) {
  return { success: true, data }
}

// 只接受普通对象载荷，拒绝数组和基本类型被误当成配置。
function readIpcObject (payload, label = '请求参数') {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error(`${label}必须是对象`)
  }
  return payload
}

// 兼容旧版位置参数：已是对象则直接使用，否则按字段名组装。
function readIpcPayload (payload, fields = []) {
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    const looksPositional = fields.length > 0 && !(fields[0] in payload) && payload[0] !== undefined
    if (!looksPositional) return payload
  }
  if (Array.isArray(payload)) {
    const result = {}
    fields.forEach((field, index) => { result[field] = payload[index] })
    return result
  }
  return payload && typeof payload === 'object' ? payload : {}
}

// 创建带任务标识的统一事件，渲染层按 taskId 过滤日志。
function createTaskEvent (partial = {}) {
  return {
    taskId: String(partial.taskId || ''),
    type: String(partial.type || 'log'),
    timestamp: partial.timestamp || new Date().toISOString(),
    message: String(partial.message || ''),
    progress: Number.isFinite(partial.progress) ? partial.progress : undefined,
    ...partial
  }
}

module.exports = {
  createTaskEvent,
  readIpcObject,
  readIpcPayload,
  toIpcError,
  toIpcSuccess
}
