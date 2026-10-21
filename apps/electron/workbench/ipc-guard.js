const path = require('node:path')
const { resolveTrustedPath } = require('../injected-runtime/vue-userList/electron/desktop-security')
const trustedWindows = new WeakMap()

// 统一路径比较：Windows 忽略盘符大小写，避免授权目录被误判。
function comparablePath (targetPath) {
  const resolved = path.resolve(String(targetPath || ''))
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

// 校验目标路径位于指定根目录内，拒绝目录穿越。
const assertPathInside = (rootDirectory, targetPath, label = '路径') => resolveTrustedPath(rootDirectory, targetPath, label)

// 校验目标路径位于任一授权根目录内。
const assertPathInsideAny = (rootDirectories, targetPath, label = '路径') => {
  for (const rootDirectory of rootDirectories) {
    try {
      return assertPathInside(rootDirectory, targetPath, label)
    } catch {}
  }
  throw new Error(`${label}超出允许目录：${targetPath}`)
}

// 确认项目根目录来自扫描结果或用户明确选择的目录。
function assertAuthorizedProject (project, selectedProjectRoots) {
  const projectRoot = path.resolve(project?.root || '')
  const authorizedProject = selectedProjectRoots?.get(projectRoot)
  if (!authorizedProject) throw new Error(`项目目录未经过用户选择：${projectRoot}`)
  return authorizedProject
}

// 绑定窗口创建时确定的可信页面规则，导航后的页面不能重新授权自己。
const bindWorkbenchWindow = (window, isTrustedUrl) => trustedWindows.set(window, isTrustedUrl)

// 校验 IPC 的窗口、主框架与固定可信地址，拒绝重定向后的远端页面。
const assertWorkbenchSender = (event, getWindow) => {
  const window = typeof getWindow === 'function' ? getWindow() : getWindow
  const isTrustedUrl = trustedWindows.get(window)
  if (!window || window.isDestroyed() || event?.sender?.id !== window.webContents.id ||
      event.senderFrame !== window.webContents.mainFrame || !isTrustedUrl?.(event.senderFrame?.url)) {
    throw new Error('请求来源不是当前工作台窗口的可信主页面')
  }
}

// 创建仅允许当前工作台窗口调用的同步 IPC 监听器。
function createTrustedIpcListener (getWindow, listener) {
  return function trustedIpcListener (event, ...args) {
    assertWorkbenchSender(event, getWindow)
    return listener(event, ...args)
  }
}

// 创建仅允许当前工作台窗口调用的异步 IPC 处理器。
function createTrustedIpcHandler (getWindow, listener) {
  return async function trustedIpcHandler (event, ...args) {
    assertWorkbenchSender(event, getWindow)
    return listener(event, ...args)
  }
}

module.exports = {
  assertAuthorizedProject,
  assertPathInside,
  assertPathInsideAny,
  assertWorkbenchSender,
  bindWorkbenchWindow,
  comparablePath,
  createTrustedIpcHandler,
  createTrustedIpcListener
}
