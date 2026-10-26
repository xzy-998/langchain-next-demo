const { contextBridge, ipcRenderer } = require('electron')

// 标题栏沿用业务组件的参数语义，转换为工作台已有的窗口控制通道。
contextBridge.exposeInMainWorld('versions', {
  // hide 为真时隐藏到托盘，否则最小化到任务栏。
  minimize: (hide) => ipcRenderer.send('minimize', !hide),
  // 切换当前窗口最大化和还原状态。
  windowStatus: () => ipcRenderer.send('windowStatus'),
  // 关闭当前业务窗口并触发临时标题栏清理。
  closeWin: () => ipcRenderer.send('closeWin'),
  // 通过现有主进程处理器发起通知和托盘提醒。
  reveiveMessage: () => ipcRenderer.send('reveiveMessage'),
  // 停止当前窗口的通知闪烁。
  reveiveMessaged: () => ipcRenderer.send('reveiveMessaged')
})

// URL 连接模式没有安装包更新源，明确显示开发环境不支持更新，避免误报已是最新版。
contextBridge.exposeInMainWorld('electronApi', {
  // 初次挂载保持空闲，避免自动弹出开发模式提示。
  getUpdateStatus: () => Promise.resolve({ phase: 'idle' }),
  // 用户主动点击更新时说明 URL 开发模式的更新限制。
  requestUpdateCheck: () => Promise.resolve({ phase: 'unsupported', manual: true, error: { title: '开发模式暂不能检查更新', message: '当前窗口连接的是前端开发地址，请使用已配置更新源的安装包检查更新。' } })
})

// 按标题栏实际弹层范围调整原生视图，业务页面始终保留独立视口。
window.addEventListener('DOMContentLoaded', () => {
  let lastLayout = ''
  // 弹窗展开时覆盖窗口；普通提示只占用自身高度，关闭后恢复为 40px。
  const reportLayout = () => {
    const overlay = Boolean(document.getElementById('electron-app-update-overlay'))
    let height = 40
    for (const popup of document.querySelectorAll('.el-popper, .el-message')) {
      if (getComputedStyle(popup).visibility === 'hidden' || getComputedStyle(popup).display === 'none') continue
      height = Math.max(height, Math.ceil(popup.getBoundingClientRect().bottom))
    }
    const layout = JSON.stringify({ overlay, height })
    if (layout === lastLayout) return
    lastLayout = layout
    ipcRenderer.send('runtime-header:layout', { overlay, height })
  }
  const observer = new MutationObserver(reportLayout)
  observer.observe(document.body, { childList: true, subtree: true, attributes: true })
  window.addEventListener('resize', reportLayout)
  // 页面退出时释放观察器和尺寸监听，关闭窗口后不保留运行时注入。
  window.addEventListener('pagehide', () => {
    observer.disconnect()
    window.removeEventListener('resize', reportLayout)
  }, { once: true })
  reportLayout()
})
