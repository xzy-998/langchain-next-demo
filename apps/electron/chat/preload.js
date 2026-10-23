const { contextBridge, ipcRenderer } = require('electron')

// 会话与配置只通过固定缓存接口传递，不向页面开放任意文件路径。
contextBridge.exposeInMainWorld('chatCache', {
  read: () => ipcRenderer.invoke('chat-cache:read'),
  write: changes => ipcRenderer.invoke('chat-cache:write', JSON.parse(JSON.stringify(changes))),
  ready: () => ipcRenderer.invoke('chat-cache:ready'),
  // 正常关闭或刷新前完成最后一次缓存写入，失败时保留窗口。
  onFlush: callback => {
    // 将保存结果通知主进程，只有成功才继续关闭。
    const listener = async () => {
      try { await callback(); await ipcRenderer.invoke('chat-cache:flushed', '') } catch (error) {
        await ipcRenderer.invoke('chat-cache:flushed', error instanceof Error ? error.message : '缓存保存失败')
      }
    }
    ipcRenderer.on('chat-cache:flush', listener)
    return () => ipcRenderer.removeListener('chat-cache:flush', listener)
  }
})

// 仅暴露界面实际使用的窗口控制与平台信息。
contextBridge.exposeInMainWorld('versions', {
  electronVersion: process.versions.electron,
  platform: process.platform,
  arch: process.arch,
  notifyRendererReady: () => ipcRenderer.send('chat-window:ready'),
  minimize: () => ipcRenderer.send('chat-window:minimize'),
  windowStatus: () => ipcRenderer.send('chat-window:maximize'),
  closeWin: () => ipcRenderer.send('chat-window:close')
})
