const { BrowserWindow } = require('electron')
const scripts = require('./browser-scripts')

// 内置浏览器驱动：仅主进程调用。单个隐藏页面承载 AI 的测试操作，操作串行避免竞态。
const OP_TIMEOUT_MS = 20000
const SETTLE_MS = 600
let page = null
let chain = Promise.resolve()
// 记住最近导航地址：用户从界面打开浏览器时直接回到上次页面。
let lastUrl = ''

function ensurePage () {
  if (page && !page.isDestroyed()) return page
  page = new BrowserWindow({
    show: false,
    width: 1280,
    height: 800,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  })
  page.on('closed', () => { page = null })
  return page
}

// 串行执行并套超时：上一个操作结束后才开始下一个，单个操作卡死不拖垮队列。
function enqueue (work) {
  const task = chain.catch(() => {}).then(work)
  chain = task.catch(() => {})
  return Promise.race([
    task,
    new Promise((_, reject) => setTimeout(() => reject(new Error('浏览器操作超时')), OP_TIMEOUT_MS))
  ])
}

function settle (window) {
  return new Promise((resolve) => setTimeout(resolve, SETTLE_MS)).then(() => ({
    title: window.webContents.getTitle(),
    url: window.webContents.getURL()
  }))
}

function runScript (window, script) {
  return window.webContents.executeJavaScript(script, true).then((raw) => {
    if (typeof raw !== 'string') return {}
    try { return JSON.parse(raw) } catch { return { error: '页面脚本返回无法解析' } }
  })
}

async function handleBrowserCommand (message) {
  const action = String(message.action || '')
  if (action === 'close') {
    if (page && !page.isDestroyed()) page.destroy()
    page = null
    return { ok: true }
  }
  if (action === 'navigate') {
    const url = String(message.payload?.url || '')
    if (!/^https?:\/\//i.test(url)) throw new Error('只允许打开 http/https 页面')
    return enqueue(async () => {
      const window = ensurePage()
      await window.loadURL(url)
      await settle(window)
      lastUrl = url
      return { title: window.webContents.getTitle(), url: window.webContents.getURL() }
    })
  }
  if (action === 'snapshot') {
    return enqueue(async () => {
      const window = ensurePage()
      if (!window.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      const meta = await settle(window)
      const result = await runScript(window, scripts.buildSnapshotScript(80))
      if (result.error) throw new Error(result.error)
      return { ...meta, ...result }
    })
  }
  if (action === 'click' || action === 'type') {
    return enqueue(async () => {
      const window = ensurePage()
      if (!window.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      const script = action === 'click'
        ? scripts.buildClickScript(Number(message.payload?.index))
        : scripts.buildTypeScript(Number(message.payload?.index), message.payload?.text, message.payload?.submit === true)
      const result = await runScript(window, script)
      if (result.error) throw new Error(result.error)
      return result
    })
  }
  if (action === 'evaluate') {
    return enqueue(async () => {
      const window = ensurePage()
      if (!window.webContents.getURL()) throw new Error('尚未打开任何页面，请先 browser_navigate')
      return { result: await window.webContents.executeJavaScript(String(message.payload?.expression || 'null'), true) }
    })
  }
  throw new Error(`未知浏览器操作：${action}`)
}

// 用户主动打开内置浏览器：窗口转可见并把焦点带到页面；AI 后续工具操作共用同一页面。
async function showBrowser (url) {
  return enqueue(async () => {
    const window = ensurePage()
    const target = String(url || '').trim() || lastUrl
    if (target) {
      if (!/^https?:\/\//i.test(target)) throw new Error('只允许打开 http/https 页面')
      await window.loadURL(target)
    }
    window.show()
    lastUrl = window.webContents.getURL() || lastUrl
    return { title: window.webContents.getTitle(), url: window.webContents.getURL() }
  })
}

module.exports = { handleBrowserCommand, showBrowser }
