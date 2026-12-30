const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const { encryptTree, decryptTree, forgetKey } = require('./secret-box')

const ENCRYPTED_PREFIX = 'enc:v1:'
// 正常模型 API Key 远小于该长度；超过上限或解密后仍带加密前缀的缓存密钥视为历史重复加密损坏。
const MAX_CACHED_API_KEY_LENGTH = 8192

// 判断缓存中的 API Key 是否异常：超长或解密后仍是密文时返回 true。
function isInvalidCachedApiKey (value, decoded) {
  return typeof value === 'string' && (value.length > MAX_CACHED_API_KEY_LENGTH || (decoded && value.startsWith(ENCRYPTED_PREFIX)))
}

// 清理工作流缓存里异常的供应商密钥与旧版 apiKeys 映射，保留供应商、模型索引、角色与模板配置。
function sanitizeWorkflowValue (value, decoded) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { value, changed: false }
  let changed = false
  let next = value
  if (Array.isArray(value.providers) && value.providers.some((provider) => provider && typeof provider === 'object' && isInvalidCachedApiKey(provider.apiKey, decoded))) {
    next = { ...next, providers: value.providers.map((provider) => {
      if (!provider || typeof provider !== 'object' || !isInvalidCachedApiKey(provider.apiKey, decoded)) return provider
      changed = true
      return { ...provider, apiKey: '' }
    }) }
  }
  if (value.apiKeys && typeof value.apiKeys === 'object' && !Array.isArray(value.apiKeys)) {
    let mapChanged = false
    const apiKeys = { ...value.apiKeys }
    for (const [key, entry] of Object.entries(apiKeys)) {
      if (isInvalidCachedApiKey(entry, decoded)) {
        apiKeys[key] = ''
        mapChanged = true
      }
    }
    if (mapChanged) {
      changed = true
      next = { ...next, apiKeys }
    }
  }
  return { value: next, changed }
}

// 清理聊天连接偏好里的异常 API Key，防止超长损坏值继续参与加密写入。
function sanitizePrefsValue (value, decoded) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return { value, changed: false }
  if (!isInvalidCachedApiKey(value.apiKey, decoded)) return { value, changed: false }
  return { value: { ...value, apiKey: '' }, changed: true }
}

// 按当前是否已解密清理缓存偏好对象，返回清理后的对象与是否发生修复。
function sanitizeCachedValues (values, decoded) {
  if (!values || typeof values !== 'object' || Array.isArray(values)) return { values, changed: false }
  let changed = false
  let next = values
  const apply = (key, result) => {
    if (!result.changed) return
    if (next === values) next = { ...values }
    next[key] = result.value
    changed = true
  }
  if (Object.prototype.hasOwnProperty.call(values, 'chat-workflows-v1')) {
    apply('chat-workflows-v1', sanitizeWorkflowValue(values['chat-workflows-v1'], decoded))
  }
  if (Object.prototype.hasOwnProperty.call(values, 'chat-prefs-v2')) {
    apply('chat-prefs-v2', sanitizePrefsValue(values['chat-prefs-v2'], decoded))
  }
  return { values: next, changed }
}

// 双模式数据目录（仅安装版生效）：安装目录可写时数据放程序旁 chat-data（绿色模式），
// 只读安装位置（如 Program Files）退回系统用户数据目录；用户在设置里更换过目录时以记录为准。
// 开发版默认使用项目内 .chat-data，保持 vue + electron + nestJS 开发链路不变。
function resolveChatCacheDirectory ({ packaged, executablePath, projectRoot, userDataPath, settingsFile }) {
  try {
    const override = JSON.parse(fsSync.readFileSync(settingsFile, 'utf8')).directory
    if (typeof override === 'string' && override) return path.resolve(override)
  } catch {}
  if (!packaged) return path.resolve(projectRoot, '.chat-data')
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
    // 历史版本在每次写入时重复加密未修改字段，导致个别密钥体积指数膨胀；解密前先清理超长值，解密后清理残留密文。
    const rawSanitized = sanitizeCachedValues(state.values, false)
    const decryptedValues = decryptTree(rawSanitized.values, directory)
    const decodedSanitized = sanitizeCachedValues(decryptedValues, true)
    const nextState = { version: 1, threadIds: state.threadIds, values: decodedSanitized.values }
    currentState = nextState
    if (rawSanitized.changed || decodedSanitized.changed) {
      // 修复结果立即原子写回磁盘，避免超大损坏缓存继续拖慢启动和后续保存。
      const repair = writeJsonAtomic(stateFile, nextState, directory)
      writes = repair.catch(() => {})
      await writes
    }
    const threads = await Promise.all(state.threadIds.map(async (id) => {
      const thread = JSON.parse(await fs.readFile(path.join(threadsDirectory, `${assertThreadId(id)}.json`), 'utf8'))
      if (thread.id !== id) throw new Error('会话缓存标识不匹配')
      return decryptTree(thread, directory)
    }))
    return { threads, values: nextState.values }
  }

  // 合并偏好和会话索引，仅写本次改变的会话，索引落盘后再删除已移除的文件。
  function write (changes) {
    const operation = writes.then(async () => {
      if (!Array.isArray(changes?.threads) || !Array.isArray(changes?.deletedThreadIds) || !changes.values || typeof changes.values !== 'object') throw new Error('会话缓存写入数据无效')
      changes.threads.forEach((thread) => assertThreadId(thread.id))
      changes.deletedThreadIds.forEach(assertThreadId)
      let state = currentState || { version: 1, threadIds: [], values: {} }
      if (!currentState) {
        try {
          state = decryptTree(JSON.parse(await fs.readFile(stateFile, 'utf8')), directory)
          const fallbackSanitized = sanitizeCachedValues(state.values, true)
          if (fallbackSanitized.changed) state = { ...state, values: fallbackSanitized.values }
        } catch (error) { if (error.code !== 'ENOENT') throw error }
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
        // 内存状态统一保持明文，落盘时由 writeJsonAtomic 单次加密，避免未修改的敏感字段被重复加密。
        const mergedValues = sanitizeCachedValues({ ...state.values, ...changes.values }, true)
        const nextState = { version: 1, threadIds: [...ids], values: mergedValues.values }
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

// 仅向可信业务主页面提供固定缓存操作，正常关闭前等待全部聊天窗口完成最后一次保存。
// 多窗口：store 在主进程集中串行读写（多窗共享同一份磁盘数据）；保存握手按窗口分别跟踪，
// 退出或关闭需要所有已就绪窗口都完成 flush 才放行；写入完成后向其他窗口广播变更。
function registerChatCacheHandlers (getWindow, directory, createTrustedIpcHandler, options = {}) {
  const { app, ipcMain, dialog, BrowserWindow } = require('electron')
  let activeDirectory = directory
  const store = createChatCacheStore(directory)
  // 每个已挂载窗口的握手状态：ready 表示页面就绪、flushed 表示最后一次保存已完成。
  const attachedWindows = new WeakMap()
  // 已挂载窗口集合：BrowserWindow 与注入标题栏的 BaseWindow 都按内容视图识别发送方。
  const attachedWindowList = new Set()
  let pendingAction = 'close'
  // 挂起动作的请求窗口：flush 完成后重入关闭或刷新的就是它（多窗各自独立请求）。
  let pendingCloseWindow = null
  let pendingReloadWindow = null
  let quitting = false
  // 变更广播合并：流式写入频繁，300ms 内的多次写合并为一次广播，载荷只带涉及的会话标识。
  let broadcastTimer = null
  let broadcastThreadIds = new Set()
  let broadcastDeletedIds = new Set()

  // 根据发送方内容视图找到已挂载窗口，兼容 BrowserWindow 与 BaseWindow 子视图。
  function windowOfSender (event) {
    const sender = event?.sender
    if (!sender) return null
    for (const window of attachedWindowList) {
      if (!window.isDestroyed() && window.webContents && window.webContents.id === sender.id) return window
    }
    return BrowserWindow.fromWebContents(sender)
  }

  // 当前需要等待 flush 的窗口：已挂载、未销毁、页面已就绪且尚未确认完成保存。
  function awaitingWindows () {
    return [...attachedWindowList].filter((window) => {
      const state = attachedWindows.get(window)
      return state && !window.isDestroyed() && state.ready && !state.flushed
    })
  }

  function broadcastChanges (threadIds, deletedIds, sourceId) {
    for (const id of threadIds) broadcastThreadIds.add(id)
    for (const id of deletedIds) broadcastDeletedIds.add(id)
    if (broadcastTimer) return
    broadcastTimer = setTimeout(() => {
      broadcastTimer = null
      const payload = {
        threadIds: [...broadcastThreadIds],
        deletedThreadIds: [...broadcastDeletedIds],
      }
      broadcastThreadIds = new Set()
      broadcastDeletedIds = new Set()
      for (const window of attachedWindowList) {
        if (window.isDestroyed() || !window.webContents || window.webContents.id === sourceId) continue
        const state = attachedWindows.get(window)
        if (state) window.webContents.send('chat-cache:changed', payload)
      }
    }, 300)
  }

  ipcMain.handle('chat-cache:read', createTrustedIpcHandler(getWindow, async () => ({ snapshot: await store.read(), directory: activeDirectory })))
  ipcMain.handle('chat-cache:write', createTrustedIpcHandler(getWindow, async (event, changes) => {
    await store.write(changes)
    broadcastChanges((changes?.threads || []).map((thread) => thread.id), changes?.deletedThreadIds || [], event.sender.id)
  }))
  ipcMain.handle('chat-cache:ready', createTrustedIpcHandler(getWindow, async (event) => {
    const state = attachedWindows.get(windowOfSender(event))
    if (state) state.ready = true
  }))
  ipcMain.handle('chat-cache:flushed', createTrustedIpcHandler(getWindow, async (event, error) => {
    const state = attachedWindows.get(windowOfSender(event))
    if (state) state.flushed = true
    if (error) { quitting = false; return }
    // 等待全部已就绪窗口完成保存，才执行挂起动作（关闭请求者或退出应用）。
    if (awaitingWindows().length) return
    if (pendingAction === 'reload' && !quitting) {
      const target = pendingReloadWindow
      pendingReloadWindow = null
      if (target && !target.isDestroyed()) target.webContents.reload()
      return
    }
    if (quitting) {
      app.quit()
      return
    }
    // 保存完成的重入关闭：只关当初发起 close 的窗口，其他窗口不受影响。
    const target = pendingCloseWindow
    pendingCloseWindow = null
    if (target && !target.isDestroyed()) target.close()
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
  ipcMain.handle('chat-cache:choose-directory', createTrustedIpcHandler(getWindow, async (event) => {
    const requester = BrowserWindow.fromWebContents(event.sender)
    const options = { title: '选择数据存储目录', properties: ['openDirectory', 'createDirectory'] }
    const result = requester && !requester.isDestroyed() ? await dialog.showOpenDialog(requester, options) : await dialog.showOpenDialog(options)
    return result.canceled ? '' : result.filePaths[0]
  }))

  // 同一次退出只请求一次刷新，防止连续点击关闭产生重复写入。
  function requestFlush (action = 'close') {
    pendingAction = action
    const pending = awaitingWindows()
    if (!pending.length) {
      // 没有等待保存的窗口：多窗全就绪时直接放行退出。
      if (quitting) app.quit()
      return
    }
    for (const window of pending) {
      const state = attachedWindows.get(window)
      state.flushed = false
      window.webContents.send('chat-cache:flush')
    }
  }

  // 拦截正常退出，保留 IPC 直至所有聊天窗口的最后一次缓存写入确认完成。
  function beforeQuit (event) {
    const pending = awaitingWindows()
    if (!pending.length) return
    event.preventDefault()
    quitting = true
    requestFlush('close')
  }
  app.prependListener('before-quit', beforeQuit)

  // 聊天窗口挂载：拦截刷新与关闭，先提交缓存；每个窗口独立跟踪握手状态。
  function attachWindow (window) {
    attachedWindows.set(window, { ready: false, flushed: false })
    attachedWindowList.add(window)
    window.once('closed', () => { attachedWindowList.delete(window) })
    // 菜单及快捷键刷新也先提交缓存，避免最后一次输入还在合并等待窗口内。
    window.reloadWithChatCache = () => {
      const state = attachedWindows.get(window)
      if (state?.ready) { pendingAction = 'reload'; pendingReloadWindow = window; state.flushed = false; window.webContents.send('chat-cache:flush') }
      else window.webContents.reload()
    }
    // 拦截标准刷新快捷键；菜单 F5 使用同一保存完成后的刷新入口。
    window.webContents.on('before-input-event', (event, input) => {
      if (input.type !== 'keyDown' || !((input.control || input.meta) && input.key.toLowerCase() === 'r')) return
      event.preventDefault()
      window.reloadWithChatCache()
    })
    window.prependListener('close', (event) => {
      const state = attachedWindows.get(window)
      if (!state?.ready || state.flushed || window.webContents.isDestroyed()) return
      event.preventDefault()
      pendingAction = 'close'
      pendingCloseWindow = window
      state.flushed = false
      window.webContents.send('chat-cache:flush')
    })
    window.webContents.on('did-start-navigation', (event, url, inPlace, mainFrame) => {
      if (mainFrame && !inPlace) {
        const state = attachedWindows.get(window)
        if (state) { state.ready = false; state.flushed = false }
      }
    })
    // 最后一个聊天窗口关闭时结束应用（托盘常驻策略由主窗口决定）。
  }

  // 应用最终退出时移除本模块注册的通道和监听。
  app.once('will-quit', () => {
    app.removeListener('before-quit', beforeQuit)
    for (const channel of ['read', 'write', 'ready', 'flushed', 'set-directory', 'choose-directory']) ipcMain.removeHandler(`chat-cache:${channel}`)
  })
  return { attachWindow }
}

module.exports = { createChatCacheStore, resolveChatCacheDirectory, registerChatCacheHandlers }
