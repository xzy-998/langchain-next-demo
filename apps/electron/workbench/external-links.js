const allowedHosts = new Set([
  'gitee.com',
  'github.com',
  'git-scm.com',
  'npmmirror.com',
  'registry.npmmirror.com',
  'localhost'
])

// 判断外部链接是否属于默认可打开的更新与文档域名。
function isAllowedExternalUrl (url) {
  try {
    const parsed = new URL(url)
    if (!/^https?:$/i.test(parsed.protocol)) return false
    const host = parsed.hostname.toLowerCase()
    if (host === '127.0.0.1') return true
    return allowedHosts.has(host) || [...allowedHosts].some((item) => host.endsWith(`.${item}`))
  } catch {
    return false
  }
}

// 允许名单外的链接先弹出确认，避免业务页面任意唤起系统浏览器。
async function openExternalUrl (window, url) {
  const { dialog, shell } = require('electron')
  if (!/^https?:\/\//i.test(url)) return false
  if (!isAllowedExternalUrl(url)) {
    const options = {
      type: 'warning',
      title: '打开外部链接',
      message: '当前链接不在默认可打开域名中，是否使用系统浏览器打开？',
      detail: url,
      buttons: ['打开', '取消'],
      cancelId: 1,
      defaultId: 1
    }
    const result = window && !window.isDestroyed()
      ? await dialog.showMessageBox(window, options)
      : await dialog.showMessageBox(options)
    if (result.response !== 0) return false
  }
  await shell.openExternal(url)
  return true
}

module.exports = {
  allowedHosts,
  isAllowedExternalUrl,
  openExternalUrl
}
