const { readIpcObject } = require('../ipc-contract')

function registerHistoryHandlers (handle, context) {
  handle('workbench:list-history', async (event, payload) => context.history.list(payload || {}))
  handle('workbench:get-history', async (event, payload, projectId) => {
    const request = typeof payload === 'string' ? { buildId: payload, projectId } : readIpcObject(payload || {})
    return context.history.get(request.buildId, request.projectId)
  })
  handle('workbench:delete-history', async (event, payload) => {
    const request = typeof payload === 'string' ? { buildId: payload } : readIpcObject(payload || {})
    if (!request.buildId) throw new Error('缺少构建 ID')
    return context.history.remove(request.buildId, request.projectId)
  })
  handle('workbench:clear-history', async (event, payload) => {
    const request = payload && typeof payload === 'object' ? readIpcObject(payload) : {}
    return context.history.clear(request)
  })
  handle('workbench:list-tasks', async () => {
    await (context.recoveredPromise || Promise.resolve([]))
    return {
      active: context.taskRegistry.list(),
      recovered: context.taskRegistry.listRecovered()
    }
  })
  handle('workbench:get-task', async (event, payload) => {
    const request = typeof payload === 'string' ? { taskId: payload } : readIpcObject(payload)
    return context.taskRegistry.get(request.taskId)
  })
  handle('workbench:delete-task-log', async (event, payload) => {
    const request = typeof payload === 'string' ? { taskId: payload } : readIpcObject(payload || {})
    if (!request.taskId) throw new Error('缺少任务 ID')
    return context.taskRegistry.remove(request.taskId)
  })
  handle('workbench:cleanup-logs', async () => {
    const tasks = await context.taskRegistry.cleanupLogs()
    const history = await context.history.clear()
    return { tasks, history }
  })
  handle('workbench:acknowledge-interrupted-tasks', async () => {
    await (context.recoveredPromise || Promise.resolve([]))
    return context.taskRegistry.acknowledgeInterrupted()
  })
  handle('workbench:cancel-activity', async () => {
    const commandCancelled = context.commandRunner.cancel()
    const buildCancelled = context.orchestrator.cancelAll()
    const processCancelled = context.taskRegistry.cancel()
    return Boolean(commandCancelled || buildCancelled || processCancelled)
  })
}

module.exports = {
  registerHistoryHandlers
}
