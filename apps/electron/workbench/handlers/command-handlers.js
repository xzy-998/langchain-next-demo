const { assertAuthorizedProject } = require('../ipc-guard')
const { readIpcObject } = require('../ipc-contract')

function pickAllowedCommandEnv (source) {
  const env = {}
  if (!source || typeof source !== 'object' || Array.isArray(source)) return env
  const port = String(source.ELECTRON_BUSINESS_DEBUG_PORT || '').trim()
  if (/^\d{2,5}$/.test(port)) env.ELECTRON_BUSINESS_DEBUG_PORT = port
  return env
}

// 注册白名单命令接口，并将用户输入的前端地址交给命令运行器校验和执行。
function registerCommandHandlers (handle, context) {
  handle('workbench:list-electron-commands', async (event, payload) => {
    const project = payload?.root ? payload : readIpcObject(payload).project || payload
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    return context.commandRunner.list(authorizedProject)
  })

  handle('workbench:start-electron-command', async (event, payload, projectArg, optionsArg) => {
    const request = payload?.commandId && payload?.project
      ? payload
      : {
          commandId: typeof payload === 'string' ? payload : payload?.commandId,
          project: projectArg || payload?.project,
          ...(typeof optionsArg === 'boolean' ? { confirmed: optionsArg } : (optionsArg || payload || {}))
        }
    const project = request.project
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    const commandId = String(request.commandId || '')
    const confirmed = Boolean(request.confirmed)
    const definition = context.commandRunner.list(authorizedProject).find((item) => item.id === commandId)
    const task = await context.taskRegistry.begin({
      kind: definition?.persistent ? 'process' : 'command',
      projectId: authorizedProject.id,
      label: definition?.label || commandId,
      stage: '执行命令'
    })
    void context.taskRegistry.log(task.id, `${task.label}已开始`)
    try {
      const result = await context.commandRunner.start(commandId, authorizedProject, {
        confirmed,
        rendererUrl: request.rendererUrl,
        env: pickAllowedCommandEnv(request.env),
        taskId: task.id,
        onLog: (message) => { void context.taskRegistry.log(task.id, message) },
        onChild: (child) => context.taskRegistry.attachProcess(task.id, child)
      })
      await context.taskRegistry.complete(task.id, result.status === 'cancelled' ? 'cancelled' : result.status === 'failed' ? 'failed' : 'success', result.error)
      return { ...result, taskId: task.id }
    } catch (error) {
      await context.taskRegistry.complete(task.id, 'failed', error instanceof Error ? error.message : String(error))
      throw error
    }
  })

  handle('workbench:cancel-electron-command', async () => context.commandRunner.cancel())

  // 仅停止常驻开发进程，保留同时运行的一次性命令和构建任务。
  handle('workbench:stop-process', async () => context.commandRunner.stopProcess())
}

module.exports = {
  registerCommandHandlers
}
