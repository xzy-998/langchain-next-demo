const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { encryptTree, decryptTree, forgetKey } = require('./secret-box')

// 双模式数据目录（仅安装版生效）：安装目录可写时数据放程序旁 chat-data（绿色模式），
// 只读安装位置（如 Program Files）退回系统用户数据目录；用户在设置里更换过目录时以记录为准。
// 开发版始终使用项目内 .chat-data，保持 vue + electron + nestJS 开发链路不变。
function resolveChatCacheDirectory ({ packaged, executablePath, projectRoot, userDataPath, settingsFile }) {
  if (!packaged) return path.resolve(projectRoot, '.chat-data')
  try {
    const override = JSON.parse(fsSync.readFileSync(settingsFile, 'utf8')).directory
    if (typeof override === 'string' && override) return path.resolve(override)
  } catch {}
  const greenRoot = path.join(path.dirname(path.resolve(executablePath)), 'chat-data')
  const fallbackRoot = path.join(userDataPath || path.dirname(path.resolve(executablePath)), 'chat-data')
  try {
    fsSync.mkdirSync(greenRoot, { recursive: true })
    const probe = path.join(greenRoot, '.write-probe')
    fsSync.writeFileSync(probe, '')
    fsSync.unlinkSync(probe)
    return greenRoot
  } catch {}
  return fallbackRoot
}

// 限制会话文件名为现有会话标识，拒绝路径穿越和任意文件访问。
function assertThreadId (id) {
  if (typeof id !== 'string' || !/^[\w-]{1,120}$/.test(id)) throw new Error('会话标识无效')
  return id
}

// 先写同目录临时文件再原子替换，失败时保留旧文件并清理本次临时文件。
// 敏感字段（各供应商/连接的 API Key 等）在落盘前统一加密，读取时解密。
async function writeJsonAtomic (file, value, directory) {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await fs.writeFile(temporary, JSON.stringify(directory ? encryptTree(value, directory) : value), 'utf8')
    await fs.rename(temporary, file)
  } finally {
    await fs.rm(temporary, { force: true })
  }
}

// 同盘直接改名，跨盘改名失败时回退为读写复制后删除源文件。
async function moveFile (from, to) {
  try {
    await fs.rename(from, to)
  } catch {
    await fs.writeFile(to, await fs.readFile(from))
    await fs.rm(from, { force: true })
  }
}

// 按会话独立存储完整内容；串行处理写入，避免较慢的旧请求覆盖新状态。
function createChatCacheStore (directory) {
  let writes = Promise.resolve()
  let currentState = null
  let threadsDirectory = path.join(directory, 'threads')
  let stateFile = path.join(directory, 'state.json')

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
      return decryptTree(thread, directory)
    }))
    return { threads, values: decryptTree(state.values, directory) }
  }

  // 合并偏好和会话索引，仅写本次改变的会话，索引落盘后再删除已移除的文件。
  function write (changes) {
    const operation = writes.then(async () => {
      if (!Array.isArray(changes?.threads) || !Array.isArray(changes?.deletedThreadIds) || !changes.values || typeof changes.values !== 'object') throw new Error('会话缓存写入数据无效')
      changes.threads.forEach((thread) => assertThreadId(thread.id))
      changes.deletedThreadIds.forEach(assertThreadId)
      let state = currentState || { version: 1, threadIds: [], values: {} }
      if (!currentState) {
        try { state = decryptTree(JSON.parse(await fs.readFile(stateFile, 'utf8')), directory) } catch (error) { if (error.code !== 'ENOENT') throw error }
      }
      if (state.version !== 1 || !Array.isArray(state.threadIds)) throw new Error('会话缓存格式无效')
      await fs.mkdir(threadsDirectory, { recursive: true })
      const ids = new Set(state.threadIds)
      for (const thread of changes.threads) {
        await writeJsonAtomic(path.join(threadsDirectory, `${thread.id}.json`), thread, directory)
        ids.add(thread.id)
      }
      for (const id of changes.deletedThreadIds) ids.delete(id)
      // 仅流式正文改变时保留现有索引和草稿文件，避免反复读写完整附件草稿。
      const indexChanged = ids.size !== state.threadIds.length || state.threadIds.some((id) => !ids.has(id))
      if (!currentState || indexChanged || Object.keys(changes.values).length) {
        const nextState = { version: 1, threadIds: [...ids], values: { ...state.values, ...changes.values } }
        await writeJsonAtomic(stateFile, nextState, directory)
        currentState = nextState
      }
      for (const id of changes.deletedThreadIds) await fs.rm(path.join(threadsDirectory, `${id}.json`), { force: true })
    })
    // 失败请求仍返回给调用者，但不阻断之后的显式重试。
    writes = operation.catch(() => {})
    return operation
  }

  // 更换数据目录：在写入队列内把索引和全部会话文件搬到新目录，失败时抛错交由调用方提示，旧目录保留原样。
  function relocate (target) {
    const operation = writes.then(async () => {
      if (path.resolve(target) === path.resolve(directory)) return
      await fs.mkdir(target, { recursive: true })
      const probe = path.join(target, '.write-probe')
      await fs.writeFile(probe, '')
      await fs.rm(probe, { force: true })
      // 只搬会话索引、会话文件与加密密钥；runtime、workspace 和 service.log 属于运行数据，由主进程管理，不随目录更换移动。
      const stateExists = await fs.access(stateFile).then(() => true, () => false)
      if (stateExists) await moveFile(stateFile, path.join(target, 'state.json'))
      const keyExists = await fs.access(path.join(directory, 'secret.key')).then(() => true, () => false)
      if (keyExists) {
        await moveFile(path.join(directory, 'secret.key'), path.join(target, 'secret.key'))
        forgetKey(directory)
      }
      const entries = await fs.readdir(threadsDirectory).catch((error) => {
        if (error.code === 'ENOENT') return []
        throw error
      })
      if (entries.length) {
        const targetThreads = path.join(target, 'threads')
        await fs.mkdir(targetThreads, { recursive: true })
        for (const entry of entries) await moveFile(path.join(threadsDirectory, entry), path.join(targetThreads, entry))
      }
      directory = target
      threadsDirectory = path.join(target, 'threads')
      stateFile = path.join(target, 'state.json')
      // 内存索引已指向旧目录，置空让下次写入从新目录重新加载。
      currentState = null
    })
    writes = operation.catch(() => {})
    return operation
  }

  return { read, write, relocate }
}

// 仅向可信业务主页面提供固定缓存操作，正常关闭前等待渲染端完成最后一次保存。
function registerChatCacheHandlers (getWindow, directory, createTrustedIpcHandler, options = {}) {
  const { app, ipcMain, dialog } = require('electron')
  let activeDirectory = directory
  const store = createChatCacheStore(directory)
  let rendererReady = false
  let waiting = false
  let allowClose = false
  let quitting = false
  let pendingAction = 'close'
  ipcMain.handle('chat-cache:read', createTrustedIpcHandler(getWindow, async () => ({ snapshot: await store.read(), directory: activeDirectory })))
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

  // 更换数据目录：渲染端已完成最后一次保存才调用；搬移会话文件、记录用户选择并返回新目录。
  ipcMain.handle('chat-cache:set-directory', createTrustedIpcHandler(getWindow, async (event, target) => {
    if (typeof target !== 'string' || !path.isAbsolute(target)) throw new Error('数据目录必须是绝对路径')
    await store.relocate(target)
    activeDirectory = path.resolve(target)
    if (options.settingsFile) {
      await fs.mkdir(path.dirname(options.settingsFile), { recursive: true })
      await fs.writeFile(options.settingsFile, JSON.stringify({ directory: activeDirectory }), 'utf8')
    }
    return activeDirectory
  }))

  // 弹出系统目录选择框，取消时返回空字符串。
  ipcMain.handle('chat-cache:choose-directory', createTrustedIpcHandler(getWindow, async () => {
    const result = await dialog.showOpenDialog(getWindow(), { title: '选择数据存储目录', properties: ['openDirectory', 'createDirectory'] })
    return result.canceled ? '' : result.filePaths[0]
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
    for (const channel of ['read', 'write', 'ready', 'flushed', 'set-directory', 'choose-directory']) ipcMain.removeHandler(`chat-cache:${channel}`)
  })
  return { attachWindow }
}

module.exports = { createChatCacheStore, resolveChatCacheDirectory, registerChatCacheHandlers }
