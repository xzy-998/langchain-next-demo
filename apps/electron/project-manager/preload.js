const { contextBridge, ipcRenderer } = require('electron')

// 只暴露项目管理命令和终端事件，不把 Node 或完整 IPC 交给页面。
contextBridge.exposeInMainWorld('projectManager', {
  theme: process.argv.includes('--manager-theme=dark') ? 'dark' : 'light',
  // 统一解包主进程响应，失败时只传递可读错误。
  invoke: async (action, payload = {}) => {
    const result = await ipcRenderer.invoke('project-manager:invoke', action, JSON.parse(JSON.stringify(payload)))
    if (!result.ok) throw new Error(result.error)
    return result.value
  },
  // 事件订阅返回清理方法，Vue 卸载时停止接收消息。
  onEvent: listener => {
    const handler = (_event, data) => listener(data)
    ipcRenderer.on('project-manager:event', handler)
    return () => ipcRenderer.removeListener('project-manager:event', handler)
  },
  // 输入仅发送至指定 PTY，长度及会话身份由主进程再次校验。
  writeTerminal: (id, data) => ipcRenderer.send('project-manager:terminal-write', id, data),
  // 显示尺寸变化时同步对应 PTY，不向页面暴露进程句柄。
  resizeTerminal: (id, cols, rows) => ipcRenderer.send('project-manager:terminal-resize', id, cols, rows)
})
