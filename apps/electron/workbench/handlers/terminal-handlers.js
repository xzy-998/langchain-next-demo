const { clipboard, ipcMain } = require('electron')
const path = require('node:path')
const { assertAuthorizedProject, assertWorkbenchSender } = require('../ipc-guard')
const { readIpcObject } = require('../ipc-contract')

function registerTerminalHandlers (handle, context) {
  handle('workbench:write-clipboard', async (event, payload) => {
    const text = typeof payload === 'string' ? payload : readIpcObject(payload).text
    if (typeof text !== 'string') throw new Error('剪贴板内容必须是字符串')
    if (Buffer.byteLength(text, 'utf8') > 1024 * 1024) throw new Error('复制内容过长：单次最多允许 1MB')
    clipboard.writeText(text)
    return true
  })

  handle('workbench:read-clipboard', async () => clipboard.readText())

  handle('workbench:create-terminal', async (event, payload, dimensionsArg) => {
    const request = payload?.project ? payload : payload?.root ? { project: payload, dimensions: dimensionsArg } : readIpcObject(payload, '终端参数')
    const project = request.project || payload
    const dimensions = request.dimensions || dimensionsArg || {}
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    return context.terminalSession.create(path.resolve(authorizedProject.root), dimensions)
  })

  const runTerminalEvent = (event, sessionId, callback) => {
    try {
      assertWorkbenchSender(event, context.getWindow)
      callback()
    } catch (error) {
      const window = context.getWindow()
      if (window && !window.isDestroyed() && event.sender.id === window.webContents.id) {
        context.sendEvent('workbench:terminal-event', {
          type: 'error',
          sessionId,
          message: error instanceof Error ? error.message : String(error)
        })
      }
    }
  }

  ipcMain.on('workbench:write-terminal', (event, sessionId, data) => {
    runTerminalEvent(event, sessionId, () => context.terminalSession.write(sessionId, data))
  })
  ipcMain.on('workbench:resize-terminal', (event, sessionId, cols, rows) => {
    runTerminalEvent(event, sessionId, () => context.terminalSession.resize(sessionId, cols, rows))
  })

  handle('workbench:kill-terminal', async (event, payload) => {
    const sessionId = typeof payload === 'string' ? payload : readIpcObject(payload).sessionId
    return context.terminalSession.kill(sessionId)
  })
}

module.exports = {
  registerTerminalHandlers
}
