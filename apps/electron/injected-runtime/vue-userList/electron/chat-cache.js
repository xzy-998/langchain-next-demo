const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')

// 安装版使用可执行文件同级目录，开发版使用项目内的 Git 忽略目录。
function resolveChatCacheDirectory ({ packaged, executablePath, projectRoot }) {
  return packaged ? path.join(path.dirname(path.resolve(executablePath)), 'chat-data') : path.resolve(projectRoot, '.chat-data')
}

// 限制会话文件名为现有会话标识，拒绝路径穿越和任意文件访问。
function assertThreadId (id) {
  if (typeof id !== 'string' || !/^[\w-]{1,120}$/.test(id)) throw new Error('会话标识无效')
  return id
}

// 先写同目录临时文件再原子替换，失败时保留旧文件并清理本次临时文件。
async function writeJsonAtomic (file, value) {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await fs.writeFile(temporary, JSON.stringify(value), 'utf8')
    await fs.rename(temporary, file)
  } finally {
    await fs.rm(temporary, { force: true })
  }
}

// 按会话独立存储完整内容；串行处理写入，避免较慢的旧请求覆盖新状态。
function createChatCacheStore (directory) {
  let writes = Promise.resolve()
  let currentState = null
  const threadsDirectory = path.join(directory, 'threads')
  const stateFile = path.join(directory, 'state.json')

  // 只把尚未创建的缓存视为空；损坏、无权限等读取错误交由界面提示。
  async function read () {
    await writes
    let state
    try {
      state = JSON.parse(await fs.readFile(stateFile, 'utf8'))
    } catch (error) {
      if (error.code === 'ENOENT') return null
      throw error
    }
    if (state.version !== 1 || !Array.isArray(state.threadIds) || !state.values || typeof state.values !== 'object') throw new Error('会话缓存格式无效')
    currentState = state
    const threads = await Promise.all(state.threadIds.map(async (id) => {
      const thread = JSON.parse(await fs.readFile(path.join(threadsDirectory, `${assertThreadId(id)}.json`), 'utf8'))
      if (thread.id !== id) throw new Error('会话缓存标识不匹配')
      return thread
    }))
    return { threads, values: state.values }
  }

  // 合并偏好和会话索引，仅写本次改变的会话，索引落盘后再删除已移除的文件。
  function write (changes) {
    const operation = writes.then(async () => {
      if (!Array.isArray(changes?.threads) || !Array.isArray(changes?.deletedThreadIds) || !changes.values || typeof changes.values !== 'object') throw new Error('会话缓存写入数据无效')
      changes.threads.forEach((thread) => assertThreadId(thread.id))
      changes.deletedThreadIds.forEach(assertThreadId)
      let state = currentState || { version: 1, threadIds: [], values: {} }
      if (!currentState) {
        try { state = JSON.parse(await fs.readFile(stateFile, 'utf8')) } catch (error) { if (error.code !== 'ENOENT') throw error }
      }
      if (state.version !== 1 || !Array.isArray(state.threadIds)) throw new Error('会话缓存格式无效')
      await fs.mkdir(threadsDirectory, { recursive: true })
      const ids = new Set(state.threadIds)
      for (const thread of changes.threads) {
        await writeJsonAtomic(path.join(threadsDirectory, `${thread.id}.json`), thread)
        ids.add(thread.id)
      }
      for (const id of changes.deletedThreadIds) ids.delete(id)
      // 仅流式正文改变时保留现有索引和草稿文件，避免反复读写完整附件草稿。
      const indexChanged = ids.size !== state.threadIds.length || state.threadIds.some((id) => !ids.has(id))
      if (!currentState || indexChanged || Object.keys(changes.values).length) {
        const nextState = { version: 1, threadIds: [...ids], values: { ...state.values, ...changes.values } }
        await writeJsonAtomic(stateFile, nextState)
        currentState = nextState
      }
      for (const id of changes.deletedThreadIds) await fs.rm(path.join(threadsDirectory, `${id}.json`), { force: true })
    })
    // 失败请求仍返回给调用者，但不阻断之后的显式重试。
    writes = operation.catch(() => {})
    return operation
  }

  return { read, write }
}

// 仅向可信业务主页面提供固定缓存操作，正常关闭前等待渲染端完成最后一次保存。
function registerChatCacheHandlers (getWindow, directory, createTrustedIpcHandler) {
  const { app, ipcMain } = require('electron')
  const store = createChatCacheStore(directory)
  let rendererReady = false
  let waiting = false
  let allowClose = false
  let quitting = false
  let pendingAction = 'close'
  ipcMain.handle('chat-cache:read', createTrustedIpcHandler(getWindow, async () => ({ snapshot: await store.read(), directory })))
  ipcMain.handle('chat-cache:write', createTrustedIpcHandler(getWindow, async (event, changes) => store.write(changes)))
  ipcMain.handle('chat-cache:ready', createTrustedIpcHandler(getWindow, async () => { rendererReady = true }))
  ipcMain.handle('chat-cache:flushed', createTrustedIpcHandler(getWindow, async (event, error) => {
    waiting = false
    if (error) { quitting = false; return }
    if (pendingAction === 'reload' && !quitting) {
      getWindow()?.webContents.reload()
      return
    }
    allowClose = true
    if (quitting) app.quit()
    else getWindow()?.close()
  }))

  // 同一次退出只请求一次刷新，防止连续点击关闭产生重复写入。
  function requestFlush (action = 'close') {
    pendingAction = action
    if (waiting) return
    waiting = true
    getWindow()?.webContents.send('chat-cache:flush')
  }

  // 拦截正常退出，保留 IPC 直至最后一次缓存写入确认完成。
  function beforeQuit (event) {
    if (!rendererReady || allowClose || !getWindow()) return
    event.preventDefault()
    quitting = true
    requestFlush()
  }
  app.prependListener('before-quit', beforeQuit)

  // URL 标题栏与普通窗口均先完成缓存保存，再执行原有关闭流程。
  function attachWindow (window) {
    rendererReady = false
    allowClose = false
    // 菜单及快捷键刷新也先提交缓存，避免最后一次输入还在合并等待窗口内。
    window.reloadWithChatCache = () => {
      if (rendererReady) requestFlush('reload')
      else window.webContents.reload()
    }
    // 拦截标准刷新快捷键；菜单 F5 使用同一保存完成后的刷新入口。
    window.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown' || !((input.control || input.meta) && input.key.toLowerCase() === 'r')) return
      event.preventDefault()
      window.reloadWithChatCache()
    })
    window.prependListener('close', (event) => {
      if (!rendererReady || allowClose || window.webContents.isDestroyed()) return
      event.preventDefault()
      requestFlush()
    })
    window.webContents.on('did-start-navigation', (event, url, inPlace, mainFrame) => {
      if (mainFrame && !inPlace) rendererReady = false
    })
  }

  // 应用最终退出时移除本模块注册的通道和监听。
  app.once('will-quit', () => {
    app.removeListener('before-quit', beforeQuit)
    for (const channel of ['read', 'write', 'ready', 'flushed']) ipcMain.removeHandler(`chat-cache:${channel}`)
  })
  return { attachWindow }
}

module.exports = { createChatCacheStore, resolveChatCacheDirectory, registerChatCacheHandlers }
