// vue-userList 独立桌面应用预加载脚本，仅暴露页面实际使用的固定接口。
const { contextBridge, ipcRenderer } = require('electron')

// 安装后的聊天页面使用固定缓存接口，不暴露文件系统或可配置路径。
contextBridge.exposeInMainWorld('chatCache', {
  // 读取应用安装目录下的历史会话、草稿和偏好。
  read: () => ipcRenderer.invoke('chat-cache:read'),
  // 写入明确改变的会话和偏好，响应式对象先转换为可克隆数据。
  write: (changes) => ipcRenderer.invoke('chat-cache:write', JSON.parse(JSON.stringify(changes))),
  // 初始化成功后启用关闭与刷新前的保存协调。
  ready: () => ipcRenderer.invoke('chat-cache:ready'),
  // 保存完成后再确认关闭，失败时保留页面及未保存内容。
  onFlush: (callback) => {
    const listener = async () => {
      try { await callback(); await ipcRenderer.invoke('chat-cache:flushed', '') } catch (error) {
        await ipcRenderer.invoke('chat-cache:flushed', error instanceof Error ? error.message : '缓存保存失败')
      }
    }
    ipcRenderer.on('chat-cache:flush', listener)
    return () => ipcRenderer.removeListener('chat-cache:flush', listener)
  }
})

let pageContentReady = false
// 观察实际页面内容，不等待会被远程 defer 脚本延后的 DOMContentLoaded。
const notifyPageContentReady = () => {
  // 首屏已通知后停止重复检测，避免加载完成事件再次触发窗口切换。
  if (pageContentReady) return
  const appRoot = document.getElementById('app')
  const pageRoots = appRoot ? [appRoot] : Array.from(document.body?.children || [])
  // 忽略脚本及无脚本提示，仅在业务节点具有内容和可见尺寸时通知主进程。
  const contentReady = pageRoots.some((element) => {
    if (['SCRIPT', 'STYLE', 'LINK', 'NOSCRIPT'].includes(element.tagName)) return false
    if (!element.childElementCount && !element.textContent.trim()) return false
    const bounds = element.getBoundingClientRect()
    return bounds.width > 0 && bounds.height > 0
  })
  if (!contentReady) return
  pageContentReady = true
  pageContentObserver.disconnect()
  // 等待内容绘制后再切换窗口，避免从启动页切到尚未绘制的背景。
  requestAnimationFrame(() => requestAnimationFrame(() => ipcRenderer.send('window:renderer-ready')))
}
const pageContentObserver = new MutationObserver(notifyPageContentReady)
pageContentObserver.observe(document, { childList: true, subtree: true, attributes: true, characterData: true })
// 资源样式加载后再次检查尺寸，覆盖内容先插入但暂时不可见的情况。
window.addEventListener('load', notifyPageContentReady, { once: true })

// 向主进程发送固定窗口控制消息。
function send (channel, value) {
  ipcRenderer.send(channel, value)
}

// 订阅主进程推送的更新状态，并返回取消订阅函数。
function subscribe (channel, callback) {
  const listener = (_event, payload) => {
    if (typeof callback === 'function') callback(payload)
  }
  ipcRenderer.on(channel, listener)
  return () => ipcRenderer.removeListener(channel, listener)
}

contextBridge.exposeInMainWorld('versions', {
  notifyRendererReady: () => send('window:renderer-ready'),
  minimize: (value) => send('window:minimize', value),
  windowStatus: () => send('window:toggle-maximize'),
  closeWin: () => send('window:close'),
  wxBat: () => send('wx:open'),
  reveiveMessage: (title) => send('message:start', title),
  reveiveMessaged: () => send('message:stop')
})

contextBridge.exposeInMainWorld('electronApi', {
  checkForUpdates: () => ipcRenderer.invoke('update:check'),
  downloadProgress: () => ipcRenderer.invoke('update:progress'),
  getUpdateStatus: () => ipcRenderer.invoke('update:status'),
  requestUpdateCheck: () => ipcRenderer.invoke('update:check-request'),
  requestUpdateDownload: () => ipcRenderer.invoke('update:download-request'),
  requestUpdateInstall: () => ipcRenderer.invoke('update:install-request'),
  onUpdateStatus: (callback) => subscribe('update:event', callback),
  onDownloadProgress: (callback) => subscribe('update:download-progress', callback)
})
