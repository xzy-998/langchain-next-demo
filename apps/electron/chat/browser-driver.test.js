const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const Module = require('node:module')

// 用轻量假视图替换 Electron 原生对象，在 node 环境验证多标签浏览器驱动的事件、挂载与工具操作。
class FakeWebContents extends EventEmitter {
  constructor () {
    super()
    this.url = ''
    this.title = ''
    this.loading = false
    this.destroyed = false
    this.reloadCount = 0
    this.stopCount = 0
    this.loadCalls = []
    this.lastScript = null
    this.scriptResult = null
    this.loadImpl = null
    this.windowOpenHandler = null
    this.closeOptions = null
    this.historyEntries = []
    this.historyIndex = -1
    const contents = this
    this.navigationHistory = {
      getActiveIndex: () => contents.historyIndex,
      getEntryAtIndex: (index) => {
        const url = contents.historyEntries[index]
        return url ? { url, title: `标题:${url}` } : null
      },
      canGoBack: () => contents.historyIndex > 0,
      canGoForward: () => contents.historyIndex >= 0 && contents.historyIndex < contents.historyEntries.length - 1,
      goBack: () => {
        if (contents.historyIndex <= 0) return
        contents.historyIndex -= 1
        contents.url = contents.historyEntries[contents.historyIndex]
        contents.title = `标题:${contents.url}`
        contents.emit('did-navigate', {}, contents.url)
      },
      goForward: () => {
        if (contents.historyIndex >= contents.historyEntries.length - 1) return
        contents.historyIndex += 1
        contents.url = contents.historyEntries[contents.historyIndex]
        contents.title = `标题:${contents.url}`
        contents.emit('did-navigate', {}, contents.url)
      }
    }
  }

  setWindowOpenHandler (handler) { this.windowOpenHandler = handler }

  async loadURL (url) {
    this.loadCalls.push(url)
    if (this.loadImpl) return this.loadImpl(url, this)
    this.loading = true
    this.emit('did-start-loading')
    this.url = url
    this.title = `标题:${url}`
    this.historyEntries = this.historyEntries.slice(0, this.historyIndex + 1)
    this.historyEntries.push(url)
    this.historyIndex = this.historyEntries.length - 1
    this.emit('did-navigate', {}, url)
    this.loading = false
    this.emit('did-stop-loading')
  }

  getURL () { return this.url }
  getTitle () { return this.title }
  isLoading () { return this.loading }
  isDestroyed () { return this.destroyed }

  async executeJavaScript (script) {
    this.lastScript = script
    if (typeof this.scriptResult === 'function') return this.scriptResult(script)
    return this.scriptResult
  }

  reload () {
    this.reloadCount += 1
    this.loading = true
    this.emit('did-start-loading')
    this.loading = false
    this.emit('did-stop-loading')
  }

  stop () {
    this.stopCount += 1
    this.loading = false
    this.emit('did-stop-loading')
  }

  close (options) {
    this.closeOptions = options
    if (this.destroyed) return
    this.destroyed = true
    this.emit('destroyed')
  }
}

const createdViews = []
class FakeWebContentsView {
  constructor (options) {
    this.options = options
    this.webContents = new FakeWebContents()
    this.bounds = null
    this.borderRadius = 0
    this.backgroundColor = ''
    this.attached = false
    createdViews.push(this)
  }

  setBounds (bounds) { this.bounds = bounds }
  getBounds () { return this.bounds || { x: 0, y: 0, width: 0, height: 0 } }
  setBorderRadius (radius) { this.borderRadius = radius }
  setBackgroundColor (color) { this.backgroundColor = color }
}

const originalLoad = Module._load
Module._load = function (request, parent, isMain) {
  if (request === 'electron') return { WebContentsView: FakeWebContentsView }
  return originalLoad.call(this, request, parent, isMain)
}
const driver = require('./browser-driver')

async function main () {
  const events = []
  const added = []
  const removed = []
  const windowValue = { isDestroyed: () => false }
  driver.configureBrowserHost({
    getWindow: () => windowValue,
    addView: (view) => {
      view.attached = true
      added.push(view)
    },
    removeView: (view) => {
      view.attached = false
      removed.push(view)
    },
    getPageOrigin: () => ({ x: 0, y: 40 }),
    notify: (payload) => events.push(payload)
  })

  // 初始没有标签页：面板区域不会挂载视图；手动打开浏览器创建空白新标签页。
  assert.deepEqual(driver.getBrowserState(), {
    activeTabId: null,
    tabs: [],
    title: '',
    url: '',
    loading: false,
    canGoBack: false,
    canGoForward: false
  })
  driver.setPanelBounds({ x: 100, y: 80, width: 420, height: 600 })
  assert.equal(added.length, 0)
  const blankState = await driver.showBrowser('')
  assert.equal(createdViews.length, 1)
  assert.equal(blankState.activeTabId, 1)
  assert.equal(blankState.tabs.length, 1)
  assert.deepEqual(blankState.tabs[0], {
    id: 1,
    title: '',
    url: '',
    loading: false,
    canGoBack: false,
    canGoForward: false
  })
  assert.equal(added.length, 0)
  assert.equal(createdViews[0].attached, false)
  assert.equal(events.at(-1).open, true)

  // 导航工具复用空白标签页创建页面，按标题栏偏移换算原生视图坐标并推送展开状态。
  events.length = 0
  const navigated = await driver.handleBrowserCommand({ action: 'navigate', payload: { url: 'https://example.com/page' } })
  assert.deepEqual(navigated, { title: '标题:https://example.com/page', url: 'https://example.com/page' })
  assert.equal(createdViews.length, 1)
  const view = createdViews[0]
  assert.equal(view.options.webPreferences.nodeIntegration, false)
  assert.equal(view.options.webPreferences.contextIsolation, true)
  assert.equal(view.options.webPreferences.sandbox, true)
  assert.equal(view.backgroundColor, '#ffffff')
  assert.equal(view.borderRadius, 12)
  assert.equal(added.length, 1)
  assert.equal(view.attached, true)
  assert.deepEqual(view.bounds, { x: 100, y: 120, width: 420, height: 600 })
  assert.equal(events.some((event) => event.type === 'state' && event.open === true && event.loading === true), true)
  assert.equal(events.at(-1).open, true)
  assert.equal(events.at(-1).title, '标题:https://example.com/page')
  assert.equal(events.at(-1).loading, false)
  assert.equal(events.at(-1).tabs[0].url, 'https://example.com/page')

  // 页面只允许 http/https 导航，并拒绝页面主动创建新窗口。
  const blocked = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('will-navigate', blocked, 'file:///C:/secret.txt')
  assert.equal(blocked.prevented, true)
  const allowed = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('will-navigate', allowed, 'https://example.com/next')
  assert.equal(allowed.prevented, false)
  assert.deepEqual(view.webContents.windowOpenHandler({ url: 'javascript:alert(1)' }), { action: 'deny' })

  // 面板区域变化只更新原生视图位置，面板收起移除视图但保留标签页。
  driver.setPanelBounds({ x: 50, y: 60, width: 400, height: 500 })
  assert.deepEqual(view.bounds, { x: 50, y: 100, width: 400, height: 500 })
  assert.equal(added.length, 1)
  driver.setPanelBounds(null)
  assert.equal(removed.length, 1)
  assert.equal(view.attached, false)
  assert.equal(createdViews.length, 1)
  driver.setPanelBounds({ x: 50, y: 60, width: 400, height: 500 })
  assert.equal(added.length, 2)
  assert.equal(view.attached, true)
  assert.deepEqual(view.bounds, { x: 50, y: 100, width: 400, height: 500 })

  // 再次手动打开沿用现有标签页且不重复加载；指定新地址时在原标签页内导航并积累历史。
  const loadCountBefore = view.webContents.loadCalls.length
  const reopened = await driver.showBrowser('')
  assert.equal(reopened.url, 'https://example.com/page')
  assert.equal(view.webContents.loadCalls.length, loadCountBefore)
  const changed = await driver.showBrowser('https://example.com/other')
  assert.equal(changed.url, 'https://example.com/other')
  assert.equal(changed.canGoBack, true)
  assert.equal(view.webContents.loadCalls.at(-1), 'https://example.com/other')

  // 快照、点击、输入与求值都作用于活动标签页，并在执行前推送展开状态。
  view.webContents.scriptResult = () => JSON.stringify({ title: 'T', url: 'https://example.com/other', text: '页面文本', elements: [] })
  events.length = 0
  const snapshot = await driver.handleBrowserCommand({ action: 'snapshot', payload: {} })
  assert.equal(snapshot.text, '页面文本')
  assert.equal(events[0].open, true)
  view.webContents.scriptResult = () => JSON.stringify({ ok: true, clicked: '按钮' })
  events.length = 0
  const clicked = await driver.handleBrowserCommand({ action: 'click', payload: { index: 2 } })
  assert.equal(clicked.ok, true)
  assert.match(view.webContents.lastScript, /data-bx-idx="2"/)
  assert.equal(events[0].open, true)
  assert.equal(events.at(-1).open, true)
  view.webContents.scriptResult = () => JSON.stringify({ ok: true })
  await driver.handleBrowserCommand({ action: 'type', payload: { index: 1, text: '输入内容', submit: true } })
  assert.match(view.webContents.lastScript, /输入内容/)
  view.webContents.scriptResult = '42'
  const evaluated = await driver.handleBrowserCommand({ action: 'evaluate', payload: { expression: '6*7' } })
  assert.equal(evaluated.result, '42')

  // 刷新复用当前标签页并回传展开状态。
  events.length = 0
  const reloaded = await driver.reloadBrowser()
  assert.equal(reloaded.url, 'https://example.com/other')
  assert.equal(view.webContents.reloadCount, 1)
  assert.equal(events.some((event) => event.type === 'state' && event.open === true), true)

  // 非 http 协议直接拒绝，加载失败时在标签页状态中携带错误。
  await assert.rejects(() => driver.handleBrowserCommand({ action: 'navigate', payload: { url: 'javascript:alert(1)' } }), /只允许打开 http\/https 页面/)
  view.webContents.loadImpl = async () => { throw new Error('ERR_NAME_NOT_RESOLVED') }
  events.length = 0
  await assert.rejects(() => driver.handleBrowserCommand({ action: 'navigate', payload: { url: 'https://bad.example/' } }), /ERR_NAME_NOT_RESOLVED/)
  assert.equal(events.some((event) => event.error === 'ERR_NAME_NOT_RESOLVED' && event.url === 'https://bad.example/'), true)
  assert.equal(driver.getBrowserState().tabs[0].error, 'ERR_NAME_NOT_RESOLVED')
  view.webContents.loadImpl = null

  // 新标签页激活后挂载自己的视图；切回旧标签页时重新挂载旧视图并保留原页面地址。
  events.length = 0
  const secondState = await driver.newBrowserTab()
  assert.equal(secondState.activeTabId, 2)
  assert.equal(secondState.tabs.length, 2)
  assert.equal(createdViews.length, 2)
  const secondView = createdViews[1]
  assert.equal(view.attached, false)
  assert.equal(secondView.attached, false)
  assert.equal(secondState.url, '')
  assert.equal(events.at(-1).open, true)

  const secondLoaded = await driver.navigateBrowser('https://example.com/two')
  assert.equal(secondLoaded.url, 'https://example.com/two')
  assert.equal(secondView.attached, true)
  assert.equal(secondView.bounds.width, 400)
  assert.equal(secondView.webContents.loadCalls.at(-1), 'https://example.com/two')

  // 标签页内历史前进后退切换地址并更新前进后退能力。
  await driver.navigateBrowser('https://example.com/two-next')
  assert.equal(driver.getBrowserState().url, 'https://example.com/two-next')
  const backState = await driver.goBackBrowser()
  assert.equal(backState.url, 'https://example.com/two')
  assert.equal(backState.canGoForward, true)
  const forwardState = await driver.goForwardBrowser()
  assert.equal(forwardState.url, 'https://example.com/two-next')
  assert.equal(forwardState.canGoBack, true)

  const reactivated = driver.activateBrowserTab(1)
  assert.equal(reactivated.activeTabId, 1)
  assert.equal(reactivated.url, 'https://bad.example/')
  assert.equal(reactivated.error, 'ERR_NAME_NOT_RESOLVED')
  assert.equal(view.attached, false)
  assert.equal(secondView.attached, false)

  // 页面内快捷键：Alt+←/→ 前进后退，Ctrl+L 聚焦地址栏、Ctrl+T 新建标签页、Ctrl+W 关闭当前标签页。
  events.length = 0
  const backEvent = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('before-input-event', backEvent, { type: 'keyDown', alt: true, key: 'ArrowLeft', code: 'ArrowLeft' })
  assert.equal(backEvent.prevented, true)
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.equal(view.webContents.historyIndex, 0)
  assert.equal(driver.getBrowserState().url, 'https://example.com/page')
  const forwardEvent = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('before-input-event', forwardEvent, { type: 'keyDown', alt: true, key: 'ArrowRight', code: 'ArrowRight' })
  assert.equal(forwardEvent.prevented, true)
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.equal(view.webContents.historyIndex, 1)
  assert.equal(driver.getBrowserState().url, 'https://example.com/other')
  events.length = 0
  const focusEvent = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('before-input-event', focusEvent, { type: 'keyDown', control: true, key: 'l' })
  assert.equal(focusEvent.prevented, true)
  assert.deepEqual(events.at(-1), { type: 'command', command: 'focus-address' })

  const newTabEvent = { prevented: false, preventDefault () { this.prevented = true } }
  view.webContents.emit('before-input-event', newTabEvent, { type: 'keyDown', control: true, key: 't' })
  assert.equal(newTabEvent.prevented, true)
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.equal(driver.getBrowserState().tabs.length, 3)
  assert.equal(driver.getBrowserState().activeTabId, 3)
  const thirdView = createdViews[2]
  const closeEvent = { prevented: false, preventDefault () { this.prevented = true } }
  thirdView.webContents.emit('before-input-event', closeEvent, { type: 'keyDown', control: true, key: 'w' })
  assert.equal(closeEvent.prevented, true)
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.equal(thirdView.webContents.destroyed, true)
  assert.equal(driver.getBrowserState().tabs.length, 2)
  assert.equal(driver.getBrowserState().activeTabId, 2)

  // 关闭标签页切换到相邻标签页；关闭最后一个标签页时补一个空白新标签页保持面板可用。
  const closedFirst = driver.closeBrowserTab(1)
  assert.equal(closedFirst.tabs.length, 1)
  assert.equal(closedFirst.activeTabId, 2)
  assert.equal(view.webContents.destroyed, true)
  const closedLast = driver.closeBrowserTab(2)
  assert.equal(closedLast.tabs.length, 1)
  assert.equal(closedLast.activeTabId, 4)
  assert.equal(closedLast.tabs[0].url, '')
  assert.equal(secondView.webContents.destroyed, true)
  assert.equal(createdViews.length, 4)

  // 停止加载立即结束加载状态并保留当前标签页。
  const fourthView = createdViews[3]
  let releaseLoad = null
  fourthView.webContents.loadImpl = (url, contents) => new Promise((resolve) => {
    contents.loading = true
    contents.url = url
    contents.emit('did-start-loading')
    releaseLoad = () => {
      contents.loading = false
      contents.emit('did-stop-loading')
      resolve()
    }
  })
  const pendingLoad = driver.navigateBrowser('https://example.com/slow')
  await new Promise((resolve) => setTimeout(resolve, 0))
  assert.equal(driver.getBrowserState().loading, true)
  const stopped = driver.stopBrowser()
  assert.equal(fourthView.webContents.stopCount, 1)
  assert.equal(stopped.loading, false)
  assert.equal(stopped.url, '')
  releaseLoad()
  await pendingLoad
  fourthView.webContents.loadImpl = null

  // AI 关闭工具销毁全部标签页并通知界面收起；手动重开恢复最后访问地址。
  await driver.navigateBrowser('https://example.com/final')
  assert.equal(driver.getBrowserState().activeTabId, 4)
  events.length = 0
  await driver.handleBrowserCommand({ action: 'close', payload: {} })
  assert.equal(fourthView.webContents.destroyed, true)
  assert.equal(fourthView.webContents.closeOptions.waitForBeforeUnload, false)
  assert.equal(fourthView.attached, false)
  assert.equal(driver.getBrowserState().tabs.length, 0)
  assert.equal(driver.getBrowserState().activeTabId, null)
  assert.deepEqual(events.at(-1), { type: 'closed' })
  const recreated = await driver.showBrowser('')
  assert.equal(createdViews.length, 5)
  const restored = createdViews[4]
  assert.equal(recreated.url, 'https://example.com/final')
  assert.equal(restored.attached, true)
  assert.equal(restored.webContents.loadCalls.at(-1), 'https://example.com/final')

  // 退出时移除挂载并释放全部标签页视图。
  driver.disposeBrowser()
  assert.equal(restored.webContents.destroyed, true)
  assert.equal(restored.attached, false)
  assert.equal(driver.getBrowserState().tabs.length, 0)

  console.log('ok 内置浏览器驱动的多标签、历史导航、快捷键与工具操作')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
