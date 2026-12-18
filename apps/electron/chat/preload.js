const { contextBridge, ipcRenderer } = require('electron')

// 会话与配置只通过固定缓存接口传递，不向页面开放任意文件路径。
contextBridge.exposeInMainWorld('chatCache', {
  read: () => ipcRenderer.invoke('chat-cache:read'),
  write: changes => ipcRenderer.invoke('chat-cache:write', JSON.parse(JSON.stringify(changes))),
  ready: () => ipcRenderer.invoke('chat-cache:ready'),
  // 更换数据目录：先弹系统选择框，确认后由主进程搬迁数据并记录新目录。
  chooseDirectory: () => ipcRenderer.invoke('chat-cache:choose-directory'),
  setDirectory: target => ipcRenderer.invoke('chat-cache:set-directory', target),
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
  },
  // 其他聊天窗口写入会话缓存后的变更通知（含删除与会话索引），用于跨窗口刷新。
  onCacheChanged: callback => {
    const listener = (_event, payload) => callback(payload)
    ipcRenderer.on('chat-cache:changed', listener)
    return () => ipcRenderer.removeListener('chat-cache:changed', listener)
  }
})

// 仅暴露界面实际使用的窗口控制与平台信息。
contextBridge.exposeInMainWorld('versions', {  electronVersion: process.versions.electron,
  platform: process.platform,
  arch: process.arch,
  notifyRendererReady: () => ipcRenderer.send('chat-window:ready'),
  // 传 true 时最小化到系统托盘而不是任务栏。
  minimize: toTray => ipcRenderer.send('chat-window:minimize', toTray === true),
  windowStatus: () => ipcRenderer.send('chat-window:maximize'),
  closeWin: () => ipcRenderer.send('chat-window:close'),
  // 标题栏通知铃铛：发一条系统测试通知。
  reveiveMessage: () => ipcRenderer.send('chat-window:notify')
})

// 桌面专属能力：系统目录选择框与内置浏览器入口。
contextBridge.exposeInMainWorld('chatDesktop', {
  // 新建一个聊天窗口：共享同一后端与缓存，独立会话视图；主进程有数量上限。
  newWindow: () => ipcRenderer.invoke('chat-window:new'),
  // 弹出系统目录选择框（新建项目关联文件夹等）；取消时返回空字符串。
  pickDirectory: title => ipcRenderer.invoke('chat-window:pick-directory', String(title || '选择目录')),
  // 打开内置浏览器窗口；缺省回到 AI 上次浏览的页面。
  openBrowser: url => ipcRenderer.invoke('chat-browser:open', String(url || '')),
  // 在系统文件管理器中显示工作区文件（工具卡路径点击）；返回空字符串表示成功，否则为错误提示。
  revealFile: filePath => ipcRenderer.invoke('chat-window:reveal-file', String(filePath || ''))
})

// 内置终端：真实 PTY 会话，页面只持 sessionId；事件流回传输出。
contextBridge.exposeInMainWorld('chatTerminal', {
  create: (cwd, dimensions) => ipcRenderer.invoke('chat-terminal:create', { cwd, dimensions }),
  write: (sessionId, data) => ipcRenderer.send('chat-terminal:write', sessionId, data),
  resize: (sessionId, cols, rows) => ipcRenderer.send('chat-terminal:resize', sessionId, cols, rows),
  kill: sessionId => ipcRenderer.invoke('chat-terminal:kill', sessionId),
  onEvent: callback => {
    const listener = (event, payload) => callback(payload)
    ipcRenderer.on('chat-terminal:event', listener)
    return () => ipcRenderer.removeListener('chat-terminal:event', listener)
  }
})
