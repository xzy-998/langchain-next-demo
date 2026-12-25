/**
 * 预加载脚本：向渲染层暴露 window.pixiDesktop 文件存储桥接。
 * 写入参数先转为纯数据再经 IPC 交给主进程；主进程关闭/刷新前通过 flush 事件请求落盘，
 * 本脚本等待页面回调完成后把结果回传给主进程，再允许窗口关闭或刷新。
 */

const { contextBridge, ipcRenderer } = require('electron')

/** 去掉 Electron invoke 包装的英文前缀，保留主进程抛出的中文原因 */
function cleanMessage(error) {
  const message = error && typeof error.message === 'string' ? error.message : String(error || '')
  return message.replace(/^Error invoking remote method '[^']+':\s*(?:Error:\s*)?/i, '') || '本地存储操作失败'
}

/** 统一调用主进程存储接口，并把失败原因整理为可读的 Error */
async function invoke(channel, ...args) {
  try {
    return await ipcRenderer.invoke(channel, ...args)
  } catch (error) {
    throw new Error(cleanMessage(error))
  }
}

/** 转成可跨上下文传输的纯数据 */
function plain(value) {
  if (value === undefined) return undefined
  return JSON.parse(JSON.stringify(value))
}

const storage = {
  info: () => invoke('pixi-storage:info'),
  stats: () => invoke('pixi-storage:stats'),
  listProjects: () => invoke('pixi-storage:list-projects'),
  getProject: (id) => invoke('pixi-storage:get-project', id),
  putProject: (project) => invoke('pixi-storage:put-project', plain(project)),
  deleteProject: (id) => invoke('pixi-storage:delete-project', id),
  listVersions: (projectId) => invoke('pixi-storage:list-versions', projectId),
  putVersion: (record) => invoke('pixi-storage:put-version', plain(record)),
  deleteVersion: (id) => invoke('pixi-storage:delete-version', id),
  deleteVersions: (projectId) => invoke('pixi-storage:delete-versions', projectId),
  readSnippets: (kind) => invoke('pixi-storage:read-snippets', kind),
  writeSnippets: (kind, list) => invoke('pixi-storage:write-snippets', kind, plain(list)),
  chooseDirectory: () => invoke('pixi-storage:choose-directory'),
  setDirectory: (target) => invoke('pixi-storage:set-directory', target),
  openDirectory: () => invoke('pixi-storage:open-directory'),
  ready: () => invoke('pixi-storage:ready'),
  /** 注册关闭/刷新前的落盘回调，返回注销函数 */
  onFlush(callback) {
    if (typeof callback !== 'function') return () => {}
    const listener = async (_event, requestId) => {
      let error = ''
      try {
        await callback()
      } catch (failure) {
        error = failure instanceof Error ? failure.message : String(failure || '页面写入失败')
      }
      try {
        await invoke('pixi-storage:flushed', { requestId, error })
      } catch {
        // 主进程已退出或窗口已关闭时忽略应答失败
      }
    }
    ipcRenderer.on('pixi-storage:flush', listener)
    return () => {
      ipcRenderer.removeListener('pixi-storage:flush', listener)
    }
  },
}

contextBridge.exposeInMainWorld('pixiDesktop', {
  isDesktop: true,
  platform: process.platform,
  storage,
})
