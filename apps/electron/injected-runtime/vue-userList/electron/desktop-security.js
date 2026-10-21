const fs = require('node:fs')
const path = require('node:path')
const { fileURLToPath } = require('node:url')

const trustedWindows = new WeakMap()

// 将不存在的末级路径附到真实父目录后，防止目录联接和符号链接绕过授权。
const resolveRealPath = (targetPath) => {
  const target = path.resolve(targetPath)
  try {
    fs.lstatSync(target)
  } catch (error) {
    // 只有尚未创建的路径可向父目录递归，权限错误和断开的链接直接拒绝。
    if (error.code !== 'ENOENT' || path.dirname(target) === target) throw error
    return path.join(resolveRealPath(path.dirname(target)), path.basename(target))
  }
  return fs.realpathSync(target)
}

// 校验并返回真实授权路径，调用方使用真实路径执行文件操作。
const resolveTrustedPath = (rootDirectory, targetPath, label = '路径') => {
  const root = resolveRealPath(rootDirectory)
  const target = resolveRealPath(targetPath)
  const relative = path.relative(root, target)
  // 真实目标必须留在真实根目录内，拒绝跨盘符及父目录路径。
  if (path.isAbsolute(relative) || relative === '..' || relative.startsWith(`..${path.sep}`)) {
    throw new Error(`${label}超出允许目录：${target}`)
  }
  return target
}

// 按启动时的固定地址判断业务页导航，禁止外部网站和相似主机名复用权限。
const isTrustedPageUrl = (targetUrl, pageUrl, pageRoot) => {
  try {
    const expected = new URL(pageUrl)
    const candidate = new URL(targetUrl)
    if (expected.protocol === 'file:') {
      if (candidate.protocol !== 'file:') return false
      return Boolean(resolveTrustedPath(pageRoot, fileURLToPath(candidate)))
    }
    return candidate.protocol === expected.protocol && candidate.host === expected.host && !candidate.username && !candidate.password
  } catch {
    return false
  }
}

// 将权限绑定到显式创建的业务窗口，并拦截直接导航及 HTTP 重定向。
const configureBusinessWindow = (window, pageUrl, pageRoot, fallbackPageUrl = '') => {
  // 原有本地文件回退仍可运行，但只授权启动时明确指定的页面目录。
  const isTrustedUrl = (url) => isTrustedPageUrl(url, pageUrl, pageRoot) ||
    Boolean(fallbackPageUrl && isTrustedPageUrl(url, fallbackPageUrl, pageRoot))
  trustedWindows.set(window, isTrustedUrl)
  // 导航和重定向都需校验，子框架权限另由 IPC 主框架检查限制。
  const restrictNavigation = (event, url) => {
    if (!isTrustedUrl(url)) event.preventDefault()
  }
  window.webContents.on('will-navigate', restrictNavigation)
  window.webContents.on('will-redirect', restrictNavigation)
}

// IPC 仅允许绑定窗口的可信主框架，拒绝任意新窗口和外部子框架。
const assertBusinessSender = (event, window) => {
  const isTrustedUrl = trustedWindows.get(window)
  if (!window || window.isDestroyed() || event?.sender?.id !== window.webContents.id ||
      event.senderFrame !== window.webContents.mainFrame || !isTrustedUrl?.(event.senderFrame?.url)) {
    throw new Error('请求来源不是当前业务窗口的可信主页面')
  }
}

module.exports = { assertBusinessSender, configureBusinessWindow, isTrustedPageUrl, resolveRealPath, resolveTrustedPath }
