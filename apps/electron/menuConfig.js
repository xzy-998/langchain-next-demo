// 应用菜单模板。
const { app } = require('electron')

// 构建应用菜单配置。
const template = [
  {
    label: '文件',
    submenu: [
      { label: '退出', role: 'quit' }
    ]
  },
  {
    label: '编辑',
    submenu: [
      { label: '撤销', role: 'undo' },
      { label: '重做', role: 'redo' },
      { type: 'separator' },
      { label: '剪切', role: 'cut', accelerator: 'CmdOrCtrl+X', registerAccelerator: false },
      { label: '复制', role: 'copy', registerAccelerator: false },
      { label: '粘贴', role: 'paste', registerAccelerator: false },
      { label: '删除', role: 'delete' },
      { type: 'separator' },
      { label: '全选', role: 'selectAll' }
    ]
  },
  {
    label: '查看',
    submenu: [
      {
        label: '重载',
        accelerator: process.platform === 'darwin' ? 'Ctrl+Command+A' : 'F5',
        // 聊天页面先保存缓存再重载，其他窗口沿用原有重载行为。
        click: (item, focusedWindow) => {
          if (focusedWindow && !focusedWindow.isDestroyed()) {
            if (focusedWindow.reloadWithChatCache) focusedWindow.reloadWithChatCache()
            else focusedWindow.webContents.reload()
          }
        }
      },
      {
        label: '切换开发者工具',
        accelerator: process.platform === 'darwin' ? 'Alt+Command+I' : 'Ctrl+Shift+I',
        // 开关当前业务内容的开发者工具，支持外层窗口承载的内容视图。
        click: (item, focusedWindow) => {
          if (focusedWindow && !focusedWindow.isDestroyed()) focusedWindow.webContents.toggleDevTools()
        }
      }
    ]
  },
  {
    label: '窗口',
    role: 'window',
    submenu: [
      { label: '最小化', accelerator: 'CmdOrCtrl+M', role: 'minimize' },
      { label: '关闭', accelerator: 'CmdOrCtrl+W', role: 'close' },
      { type: 'separator' },
      {
        label: '重新打开窗口',
        accelerator: 'CmdOrCtrl+Shift+T',
        enabled: false,
        key: 'reopenMenuItem',
        click: () => app.emit('activate')
      }
    ]
  },
  {
    label: '帮助',
    submenu: [
      {
        label: '关于',
        // 显示当前应用的名称、版本和作者信息。
        click: () => app.showAboutPanel()
      }
    ]
  }
]

module.exports = { template }
