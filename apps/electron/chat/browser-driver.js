const { WebContentsView } = require('electron')
const scripts = require('./browser-scripts')

// 内置浏览器驱动：仅主进程调用。每个标签页承载独立 WebContentsView，
// AI 工具操作当前活动标签页，面板展示同一组页面；耗时操作串行执行避免竞态。
const OP_TIMEOUT_MS = 20000
const SETTLE_MS = 600
let tabs = []
let activeTabId = null
let nextTabId = 1
let chain = Promise.resolve()
// 记住最近导航地址：浏览器全部关闭后重新打开时恢复上次页面。
let lastUrl = ''
// 宿主窗口挂载能力与当前挂载的页面视图、面板相对页面的位置。
let host = null
let attachedView = null
let panelBounds = null

// 判断标签页视图及其 webContents 是否仍然可用。
function isTabAlive (tab) {
  return Boolean(tab && tab.view && tab.view.webContents && !tab.view.webContents.isDestroyed())
}

// 读取标签页导航历史能力，兼容不支持 navigationHistory 的环境。
function readHistoryState (contents) {
  let canGoBack = false
  let canGoForward = false
  try {
    const history = contents.navigationHistory
    if (history && typeof history.canGoBack === 'function') canGoBack = history.canGoBack() === true
    if (history && typeof history.canGoForward === 'function') canGoForward = history.canGoForward() === true
  } catch {}
  return { canGoBack, canGoForward }
}

// 读取导航历史中已提交的当前条目地址；历史接口不可用时返回 undefined，无已提交条目时返回空串。
function readCommittedUrl (contents) {
  try {
    const history = contents.navigationHistory
    if (!history || typeof history.getActiveIndex !== 'function' || typeof history.getEntryAtIndex !== 'function') return undefined
    const index = history.getActiveIndex()
    if (typeof index !== 'number' || index < 0) return ''
    const entry = history.getEntryAtIndex(index)
    if (!entry) return ''
    return typeof entry.url === 'string' ? entry.url : ''
  } catch {
    return undefined
  }
}

// 读取单个标签页的标题、地址、加载状态与前进后退能力。
function readTabState (tab) {
  if (!isTabAlive(tab)) return null
  const contents = tab.view.webContents
  let title = ''
  let url = ''
  let loading = false
  try { title = contents.getTitle() || '' } catch {}
  try { url = contents.getURL() || '' } catch {}
  try { loading = typeof contents.isLoading === 'function' ? contents.isLoading() === true : false } catch {}
  if (tab.error && tab.failedUrl) {
    url = tab.failedUrl
  } else if (tab.pendingLoading && tab.pendingUrl) {
    url = tab.pendingUrl
  } else {
    // 加载已停止或结束时以已提交条目为准，避免页面回退后仍显示未提交的地址。
    const committed = readCommittedUrl(contents)
    if (committed !== undefined) url = committed || tab.failedUrl || tab.pendingUrl || ''
  }
  if (!loading && tab.pendingLoading === true) loading = true
  const history = readHistoryState(contents)
  const state = { id: tab.id, title, url, loading, ...history }
  const error = tab.error || ''
  if (error) state.error = error
  return state
}

// 查找可用的活动标签页；活动标识丢失时回退到首个存活标签页。
function getActiveTab () {
  const current = tabs.find((tab) => tab.id === activeTabId && isTabAlive(tab))
  if (current) return current
  const fallback = tabs.find(isTabAlive) || null
  activeTabId = fallback ? fallback.id : null
  return fallback
}

// 按可选标签页编号解析目标标签页；未指定时使用活动标签页，指定编号失效时返回空。
function resolveTab (tabId) {
  if (tabId === undefined || tabId === null) return getActiveTab()
  const id = Number(tabId)
  if (!Number.isFinite(id)) return null
  return tabs.find((tab) => tab.id === id && isTabAlive(tab)) || null
}

// 汇总全部标签页与活动标签页字段，供界面与工具查询完整浏览器状态。
function readBrowserState () {
  const list = tabs.map(readTabState).filter(Boolean)
  const active = getActiveTab()
  const activeState = active ? readTabState(active) : null
  if (!activeState) {
    return {
      activeTabId: null,
      tabs: list,
      title: '',
      url: '',
      loading: false,
      canGoBack: false,
      canGoForward: false
    }
  }
  const { id, ...rest } = activeState
  return { activeTabId: id, tabs: list, ...rest }
}

// 把事件发送给渲染层；宿主窗口已关闭时直接忽略。
function emitEvent (payload) {
  if (!host || typeof host.notify !== 'function') return
  try { host.notify(payload) } catch {}
}

// 推送完整浏览器状态，附加字段可覆盖活动标签页的瞬时状态。
function emitState (extra = {}) {
  emitEvent({ type: 'state', ...readBrowserState(), ...extra })
}

// 向界面推送浏览器级快捷命令，例如把焦点移到地址栏；主进程先行归还渲染层键盘焦点。
function emitCommand (command) {
  if (command === 'focus-address') {
    try { host?.focusRenderer?.() } catch {}
  }
  emitEvent({ type: 'command', command })
}

// 校验并返回 http/https 地址，拒绝 file、javascript 等非网页协议。
function normalizeHttpUrl (raw, message = '只允许打开 http/https 页面') {
  const url = String(raw || '').trim()
  if (!url || url.length > 4096 || !/^https?:\/\//i.test(url)) throw new Error(message)
  return url
}

// 判断加载异常是否来自停止加载或用户中断，避免把主动停止显示为错误。
function isAbortError (error) {
  if (!error) return false
  const code = error.code || error.errno
  const text = String(error.message || error)
  return code === 'ERR_ABORTED' || code === -3 || /ERR_ABORTED|\(-3\)/.test(text)
}

// 注销页面视图的窗口挂载状态；仅移除当前已挂载的视图，避免误操作其他子视图。
function detachView (view) {
  if (!view || attachedView !== view) return
  attachedView = null
  try { host?.removeView?.(view) } catch {}
}

// 安全关闭标签页 webContents，关闭前先解除原生视图挂载。
function closeView (view) {
  if (!view) return
  detachView(view)
  const contents = view.webContents
  if (!contents || contents.isDestroyed()) return
  try { contents.close({ waitForBeforeUnload: false }) } catch {}
}

// 按宿主页面原点与面板区域定位并挂载活动标签页视图；空白新标签页、加载失败或面板收起时不挂载。
function syncViewAttachment () {
  const active = getActiveTab()
  const view = active && active.hasContent && !active.error && isTabAlive(active) ? active.view : null
  if (!view) {
    if (attachedView) detachView(attachedView)
    return
  }
  const window = host && typeof host.getWindow === 'function' ? host.getWindow() : null
  if (!window || window.isDestroyed() || !panelBounds || panelBounds.width < 1 || panelBounds.height < 1) {
    detachView(view)
    return
  }
  const origin = host && typeof host.getPageOrigin === 'function' ? host.getPageOrigin() : null
  const originX = Number.isFinite(Number(origin?.x)) ? Number(origin.x) : 0
  const originY = Number.isFinite(Number(origin?.y)) ? Number(origin.y) : 0
  try {
    if (attachedView && attachedView !== view) detachView(attachedView)
    if (attachedView !== view) {
      host.addView(view)
      attachedView = view
    }
    view.setBounds({
      x: Math.round(originX + panelBounds.x),
      y: Math.round(originY + panelBounds.y),
      width: Math.round(panelBounds.width),
      height: Math.round(panelBounds.height)
    })
    if (typeof view.setBorderRadius === 'function') view.setBorderRadius(12)
  } catch {
    // 窗口关闭过程中视图可能已销毁，忽略布局异常，下一次状态同步会重新校正。
    if (attachedView === view) attachedView = null
  }
}

// 在输入事件回调结束后再执行原生页面操作，避免在按键处理过程中同步导航或销毁页面。
function runAfterInput (action) {
  setTimeout(() => {
    try {
      const result = action()
      if (result && typeof result.catch === 'function') result.catch(() => {})
    } catch {}
  }, 0)
}

// 处理原生页面内快捷键：聚焦地址栏、新建/关闭标签页、刷新、停止加载与历史前后退。
function handleTabShortcut (event, input, tab) {
  if (!input || input.type !== 'keyDown' || input.isAutoRepeat === true) return
  const key = String(input.key || '')
  const lower = key.toLowerCase()
  const mod = Boolean(input.control || input.meta)
  const alt = Boolean(input.alt)
  if (mod && !alt && lower === 'l') {
    event.preventDefault()
    emitCommand('focus-address')
    return
  }
  if (mod && !alt && !input.shift && lower === 'b') {
    event.preventDefault()
    emitCommand('toggle-tasks')
    return
  }
  if (mod && !alt && (key === '`' || input.code === 'Backquote')) {
    event.preventDefault()
    emitCommand('toggle-terminal')
    return
  }
  if (mod && !alt && lower === 't') {
    event.preventDefault()
    runAfterInput(() => newBrowserTab().then(() => emitCommand('focus-address')))
    return
  }
  if (mod && !alt && lower === 'w') {
    event.preventDefault()
    runAfterInput(() => closeBrowserTab(tab.id))
    return
  }
  if ((mod && !alt && lower === 'r') || key === 'F5' || lower === 'f5') {
    event.preventDefault()
    runAfterInput(() => reloadBrowser(tab.id))
    return
  }
  if (key === 'Escape' || key === 'Esc') {
    if (tab.pendingLoading === true) {
      event.preventDefault()
      stopBrowser(tab.id)
    }
    return
  }
  // 部分平台的输入事件把方向键上报为 Left/Right，结合 code 统一识别后退与前进。
  if (alt && !mod && (lower === 'arrowleft' || lower === 'left' || input.code === 'ArrowLeft')) {
    event.preventDefault()
    runAfterInput(() => goBackBrowser(tab.id))
    return
  }
  if (alt && !mod && (lower === 'arrowright' || lower === 'right' || input.code === 'ArrowRight')) {
    event.preventDefault()
    runAfterInput(() => goForwardBrowser(tab.id))
  }
}

// 给标签页绑定加载生命周期、协议限制、新窗口拦截与快捷键监听。
function bindTabEvents (tab) {
  const contents = tab.view.webContents
  // 只允许 http/https 主文档导航，避免页面把原生视图导航到本地文件或脚本协议。
  const preventNonHttp = (event, url) => {
    if (!/^https?:\/\//i.test(String(url || ''))) event.preventDefault()
  }
  contents.on('will-navigate', preventNonHttp)
  contents.on('will-redirect', preventNonHttp)
  // 页面主动打开的新窗口改为在浏览器内新建标签页展示；非网页协议直接忽略。
  contents.setWindowOpenHandler((details) => {
    const target = String(details?.url || '').trim()
    if (/^https?:\/\//i.test(target)) {
      setTimeout(() => { newBrowserTab(target).catch(() => {}) }, 0)
    }
    return { action: 'deny' }
  })
  contents.on('before-input-event', (event, input) => handleTabShortcut(event, input, tab))
  contents.on('page-title-updated', () => emitState())
  contents.on('did-start-loading', () => {
    tab.error = ''
    emitState()
  })
  contents.on('did-stop-loading', () => {
    let stillLoading = false
    try { stillLoading = typeof contents.isLoading === 'function' ? contents.isLoading() === true : false } catch {}
    if (!stillLoading) {
      tab.pendingLoading = false
      tab.pendingUrl = ''
    }
    try {
      const current = contents.getURL()
      if (current && (tab.id === activeTabId || !lastUrl)) lastUrl = current
    } catch {}
    emitState()
  })
  contents.on('did-navigate', (_event, url) => {
    tab.error = ''
    tab.pendingUrl = ''
    tab.failedUrl = ''
    if (url && (tab.id === activeTabId || !lastUrl)) lastUrl = String(url)
    emitState()
  })
  contents.on('did-navigate-in-page', (_event, url, isMainFrame) => {
    if (!isMainFrame) return
    if (url && (tab.id === activeTabId || !lastUrl)) lastUrl = String(url)
    emitState()
  })
  contents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame === false || errorCode === -3) return
    const failed = String(validatedURL || '') || readTabState(tab)?.url || ''
    tab.error = errorDescription ? String(errorDescription) : `页面加载失败（${errorCode}）`
    tab.pendingLoading = false
    tab.pendingUrl = ''
    tab.failedUrl = failed
    syncViewAttachment()
    emitState(tab.id === activeTabId ? { open: true } : {})
  })
  contents.once('destroyed', () => {
    if (!tabs.includes(tab)) return
    tabs = tabs.filter((item) => item !== tab)
    if (attachedView === tab.view) detachView(tab.view)
    if (activeTabId === tab.id) activeTabId = tabs.length ? tabs[0].id : null
    syncViewAttachment()
    if (!tabs.length) emitEvent({ type: 'closed' })
    else emitState()
  })
}

// 创建标签页记录与原生视图；新标签页默认空白，由界面展示起始页。
function createTabRecord (insertAfterActive = true) {
  const view = new WebContentsView({
    // 独立持久化分区：浏览器站点登录态与聊天页隔离，避免共享 cookie 与宿主权限策略。
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, partition: 'persist:chat-browser' }
  })
  try { view.setBackgroundColor('#ffffff') } catch {}
  const tab = {
    id: nextTabId++,
    view,
    error: '',
    hasContent: false,
    pendingUrl: '',
    pendingLoading: false,
    failedUrl: '',
    navEpoch: 0
  }
  bindTabEvents(tab)
  if (insertAfterActive) {
    const index = tabs.findIndex((item) => item.id === activeTabId)
    if (index >= 0) tabs.splice(index + 1, 0, tab)
    else tabs.push(tab)
  } else {
    tabs.push(tab)
  }
  return tab
}

// 创建并激活一个新标签页，返回标签页记录。
function createAndActivateTab () {
  const tab = createTabRecord()
  activeTabId = tab.id
  syncViewAttachment()
  return tab
}

// 跳转到标签页内指定地址并等待页面稳定，负责错误推送与最近地址记录。
async function loadTab (tab, url) {
  if (!isTabAlive(tab)) throw new Error('浏览器页面已关闭')
  const contents = tab.view.webContents
  const epoch = tab.navEpoch + 1
  tab.navEpoch = epoch
  tab.hasContent = true
  tab.error = ''
  tab.pendingUrl = url
  tab.pendingLoading = true
  tab.failedUrl = ''
  if (tab.id === activeTabId) lastUrl = url
  syncViewAttachment()
  emitState({ open: true })
  let loadPromise
  try {
    loadPromise = contents.loadURL(url)
  } catch (error) {
    loadPromise = Promise.reject(error)
  }
  try {
    await loadPromise
  } catch (error) {
    if (!isTabAlive(tab)) throw new Error('浏览器页面已关闭')
    // 新导航或停止操作已接管该标签页：旧加载结果作废，不再覆盖地址与错误状态。
    if (tab.navEpoch !== epoch) return { title: contents.getTitle() || '', url: contents.getURL() || url }
    if (isAbortError(error)) {
      tab.pendingLoading = false
      tab.pendingUrl = ''
      emitState({ open: true })
      return { title: contents.getTitle() || '', url: contents.getURL() || url }
    }
    const message = error instanceof Error ? error.message : '页面加载失败'
    tab.pendingLoading = false
    tab.pendingUrl = ''
    tab.failedUrl = url
    tab.error = message
    syncViewAttachment()
    emitState({ open: true })
    throw error
  }
  await settle(tab.view)
  if (!isTabAlive(tab)) throw new Error('浏览器页面已关闭')
  if (tab.navEpoch !== epoch) return { title: contents.getTitle() || '', url: contents.getURL() || url }
  tab.pendingLoading = false
  tab.pendingUrl = ''
  const current = contents.getURL() || url
  if (tab.id === activeTabId) lastUrl = current
  else if (!lastUrl) lastUrl = current
  syncViewAttachment()
  emitState({ open: true })
  return { title: contents.getTitle(), url: current }
}

// 销毁全部标签页并通知界面收起浏览器面板；保留最后访问地址供下次恢复。
function destroyAllTabs () {
  const active = getActiveTab()
  if (active && isTabAlive(active)) {
    try {
      const current = active.view.webContents.getURL()
      if (current) lastUrl = current
    } catch {}
  }
  const list = tabs
  tabs = []
  activeTabId = null
  if (attachedView) detachView(attachedView)
  for (const tab of list) closeView(tab.view)
  emitEvent({ type: 'closed' })
}

// 串行执行并套超时：上一个操作结束后才开始下一个，完成后清除定时器避免残留挂起进程。
function enqueue (work) {
  const task = chain.catch(() => {}).then(work)
  chain = task.catch(() => {})
  let timer = null
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('浏览器操作超时')), OP_TIMEOUT_MS)
  })
  return Promise.race([task, timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

// 等待页面稳定后读取标题与地址；页面在等待期间销毁时返回空字段。
function settle (view) {
  return new Promise((resolve) => setTimeout(resolve, SETTLE_MS)).then(() => {
    if (!view || !view.webContents || view.webContents.isDestroyed()) return { title: '', url: '' }
    return { title: view.webContents.getTitle(), url: view.webContents.getURL() }
  })
}

// 在页面主世界执行脚本并解析 JSON 结果，非字符串结果统一返回空对象。
function runScript (view, script) {
  return view.webContents.executeJavaScript(script, true).then((raw) => {
    if (typeof raw !== 'string') return {}
    try { return JSON.parse(raw) } catch { return { error: '页面脚本返回无法解析' } }
  })
}

// 执行后端的浏览器工具命令，所有操作绑定发起时的目标标签页并串行执行。
async function handleBrowserCommand (message) {
  const action = String(message.action || '')
  if (action === 'close') {
    destroyAllTabs()
    return { ok: true }
  }
  if (action === 'navigate') {
    const url = normalizeHttpUrl(message.payload?.url)
    const targetTab = getActiveTab() || createAndActivateTab()
    return enqueue(async () => {
      if (!isTabAlive(targetTab)) throw new Error('浏览器页面已关闭')
      return loadTab(targetTab, url)
    })
  }
  if (action === 'snapshot') {
    const targetTab = getActiveTab()
    if (!targetTab || !targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
    return enqueue(async () => {
      if (!isTabAlive(targetTab)) throw new Error('浏览器页面已关闭')
      if (!targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      emitState({ open: true })
      const meta = await settle(targetTab.view)
      const result = await runScript(targetTab.view, scripts.buildSnapshotScript(80))
      if (result.error) throw new Error(result.error)
      return { ...meta, ...result }
    })
  }
  if (action === 'click' || action === 'type') {
    const targetTab = getActiveTab()
    if (!targetTab || !targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
    return enqueue(async () => {
      if (!isTabAlive(targetTab)) throw new Error('浏览器页面已关闭')
      if (!targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      emitState({ open: true })
      const script = action === 'click'
        ? scripts.buildClickScript(Number(message.payload?.index))
        : scripts.buildTypeScript(Number(message.payload?.index), message.payload?.text, message.payload?.submit === true)
      const result = await runScript(targetTab.view, script)
      if (result.error) throw new Error(result.error)
      if (isTabAlive(targetTab)) emitState({ open: true })
      return result
    })
  }
  if (action === 'evaluate') {
    const targetTab = getActiveTab()
    if (!targetTab || !targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
    return enqueue(async () => {
      if (!isTabAlive(targetTab)) throw new Error('浏览器页面已关闭')
      if (!targetTab.view.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      emitState({ open: true })
      return { result: await targetTab.view.webContents.executeJavaScript(String(message.payload?.expression || 'null'), true) }
    })
  }
  throw new Error(`未知浏览器操作：${action}`)
}

// 用户主动打开内置浏览器：已有标签页直接展示且不重复加载；没有标签页时回到上次地址或新建空白标签页。
async function showBrowser (url) {
  return enqueue(async () => {
    const target = String(url || '').trim()
    if (target) normalizeHttpUrl(target)
    const active = getActiveTab()
    if (!active) {
      const restore = target || lastUrl
      const tab = createAndActivateTab()
      if (!restore) {
        emitState({ open: true })
        return readBrowserState()
      }
      await loadTab(tab, normalizeHttpUrl(restore))
      syncViewAttachment()
      emitState({ open: true })
      return readBrowserState()
    }
    if (target) {
      const current = active.view.webContents.getURL() || ''
      if (target !== current) await loadTab(active, target)
      else emitState({ open: true })
    } else {
      syncViewAttachment()
      emitState({ open: true })
    }
    return readBrowserState()
  })
}

// 在当前活动标签页打开地址；没有标签页时自动新建标签页。
async function navigateBrowser (url) {
  const target = normalizeHttpUrl(url)
  return enqueue(async () => {
    let tab = getActiveTab()
    if (!tab) tab = createAndActivateTab()
    await loadTab(tab, target)
    syncViewAttachment()
    return readBrowserState()
  })
}

// 新建标签页并激活；传入地址时立即加载，否则展示空白起始页。
async function newBrowserTab (url) {
  const target = String(url || '').trim()
  if (target) normalizeHttpUrl(target)
  const tab = createAndActivateTab()
  tab.error = ''
  emitState({ open: true })
  if (!target) return readBrowserState()
  return enqueue(async () => {
    if (!isTabAlive(tab)) throw new Error('浏览器页面已关闭')
    await loadTab(tab, target)
    return readBrowserState()
  })
}

// 关闭指定标签页或活动标签页；关闭最后一个标签页时补一个空白新标签页，面板保持打开。
function closeBrowserTab (tabId) {
  const id = tabId === undefined || tabId === null ? activeTabId : Number(tabId)
  const index = tabs.findIndex((tab) => tab.id === id)
  if (index < 0) return readBrowserState()
  const removed = tabs[index]
  const wasActive = activeTabId === removed.id
  tabs.splice(index, 1)
  closeView(removed.view)
  if (!tabs.length) {
    const blank = createAndActivateTab()
    blank.error = ''
  } else if (wasActive) {
    const neighbor = tabs[Math.min(index, tabs.length - 1)]
    activeTabId = neighbor.id
  }
  syncViewAttachment()
  emitState({ open: true })
  return readBrowserState()
}

// 切换活动标签页并同步原生视图挂载与界面状态。
function activateBrowserTab (tabId) {
  const id = Number(tabId)
  const tab = tabs.find((item) => item.id === id && isTabAlive(item))
  if (!tab) return readBrowserState()
  activeTabId = tab.id
  const current = tab.view.webContents.getURL()
  if (current) lastUrl = current
  syncViewAttachment()
  emitState({ open: true })
  return readBrowserState()
}

// 沿活动标签页的历史记录后退或前进，没有可跳转记录时保持原状态。
function moveHistory (direction, tabId) {
  return enqueue(async () => {
    const tab = resolveTab(tabId)
    if (!tab) return readBrowserState()
    const history = tab.view.webContents.navigationHistory
    const canMove = history && typeof history[direction === 'back' ? 'canGoBack' : 'canGoForward'] === 'function'
      && history[direction === 'back' ? 'canGoBack' : 'canGoForward']() === true
    if (!canMove) return readBrowserState()
    tab.navEpoch += 1
    tab.pendingLoading = false
    tab.pendingUrl = ''
    try {
      history[direction === 'back' ? 'goBack' : 'goForward']()
    } catch {}
    emitState(tab.id === activeTabId ? { open: true } : {})
    return readBrowserState()
  })
}

// 读取当前浏览器完整状态，供渲染层面板重新挂载时同步标签页与活动页面信息。
function getBrowserState () {
  return readBrowserState()
}

// 重新加载指定或当前活动标签页；空白标签页直接返回当前状态。
async function reloadBrowser (tabId) {
  return enqueue(async () => {
    const tab = resolveTab(tabId)
    if (!tab) return readBrowserState()
    const contents = tab.view.webContents
    const currentUrl = readCommittedUrl(contents) || contents.getURL()
    // 加载失败后从失败地址重新请求；原生页面可能没有保留失败 URL，需要走完整加载流程。
    const failedTarget = tab.error ? (tab.failedUrl || tab.pendingUrl || currentUrl) : ''
    if (failedTarget) {
      const target = normalizeHttpUrl(failedTarget)
      if (!target) return readBrowserState()
      await loadTab(tab, target)
      return readBrowserState()
    }
    if (!currentUrl) return readBrowserState()
    tab.navEpoch += 1
    tab.error = ''
    tab.failedUrl = ''
    tab.pendingLoading = true
    tab.pendingUrl = currentUrl
    syncViewAttachment()
    try { tab.view.webContents.reload() } catch {}
    emitState(tab.id === activeTabId ? { open: true } : {})
    return readBrowserState()
  })
}

// 停止指定或当前活动标签页的加载，立即作废在途加载并响应无需等待串行队列。
function stopBrowser (tabId) {
  const tab = resolveTab(tabId)
  if (!tab) return readBrowserState()
  tab.navEpoch += 1
  tab.pendingLoading = false
  tab.pendingUrl = ''
  try {
    if (typeof tab.view.webContents.stop === 'function') tab.view.webContents.stop()
  } catch {}
  emitState(tab.id === activeTabId ? { open: true } : {})
  return readBrowserState()
}

// 接收渲染层上报的面板区域（相对业务页面视口）；传 null 或无效区域时收起原生视图。
function setPanelBounds (bounds) {
  if (!bounds || typeof bounds !== 'object') {
    panelBounds = null
    syncViewAttachment()
    return
  }
  const x = Number(bounds.x)
  const y = Number(bounds.y)
  const width = Number(bounds.width)
  const height = Number(bounds.height)
  if (![x, y, width, height].every(Number.isFinite) || width < 1 || height < 1) {
    panelBounds = null
    syncViewAttachment()
    return
  }
  panelBounds = {
    x: Math.max(0, Math.round(x)),
    y: Math.max(0, Math.round(y)),
    width: Math.round(width),
    height: Math.round(height)
  }
  syncViewAttachment()
}

// 配置宿主窗口：负责标题栏下方视图挂载、页面原点读取与状态事件推送。
function configureBrowserHost (nextHost) {
  host = nextHost && typeof nextHost === 'object' ? nextHost : null
  syncViewAttachment()
}

// 宿主窗口关闭时清除挂载记录；标签页保留到应用退出或工具显式关闭。
function handleWindowClosed () {
  attachedView = null
  panelBounds = null
}

// 应用退出时释放全部标签页视图与宿主引用，避免残留 webContents。
function disposeBrowser () {
  panelBounds = null
  if (attachedView) detachView(attachedView)
  const list = tabs
  tabs = []
  activeTabId = null
  for (const tab of list) closeView(tab.view)
  host = null
  lastUrl = ''
  nextTabId = 1
  chain = Promise.resolve()
}

// 后退或前进指定标签页的历史记录；未指定标签页时作用于当前活动标签页。
function goBackBrowser (tabId) {
  return moveHistory('back', tabId)
}

// 前进指定标签页的历史记录；未指定标签页时作用于当前活动标签页。
function goForwardBrowser (tabId) {
  return moveHistory('forward', tabId)
}

module.exports = {
  activateBrowserTab,
  closeBrowserTab,
  configureBrowserHost,
  disposeBrowser,
  getBrowserState,
  goBackBrowser,
  goForwardBrowser,
  handleBrowserCommand,
  handleWindowClosed,
  navigateBrowser,
  newBrowserTab,
  reloadBrowser,
  setPanelBounds,
  showBrowser,
  stopBrowser
}
