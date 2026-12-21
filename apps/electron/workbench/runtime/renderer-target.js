const path = require('path')
const { fileURLToPath, pathToFileURL } = require('url')
const { comparablePath } = require('../path-compare')
const { resolveActivePackDirectory } = require("../runtime-resource-manager")
const { resolveProjectOutputDirectory } = require("../project/project-config")

// 校验用户明确输入的前端地址，保留实际端口、路径和路由，不猜测运行地址。
function normalizeRendererUrl (value) {
  try {
    const url = new URL(String(value || '').trim())
    if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('不支持的地址协议')
    return url.href
  } catch {
    throw new Error('请输入完整的前端 HTTP(S) 地址，例如 http://localhost:5174/；命令行用法：npm run electron -- <前端地址>')
  }
}

// 手动地址优先直连；未提供地址时启动前端并校验服务报告的实际地址。
async function resolveRendererUrl ({ hasManualAddress, manualAddress, startFrontend }) {
  if (hasManualAddress) return normalizeRendererUrl(manualAddress)
  return normalizeRendererUrl(await startFrontend())
}

// 返回 Electron 当前需要加载的页面、预加载脚本和运行时目录。
function resolveRendererTarget (options) {
  const {
    businessMode,
    isPackaged,
    appRoot,
    projectRoot,
    resourcesPath,
    rendererUrl,
    injectHeader
  } = options

  if (businessMode) {
    if (isPackaged) {
      const resourcePackRoot = resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'business-sample')
      const businessRoot = resourcePackRoot || resourcesPath
      const runtimeRoot = path.join(businessRoot, 'vue-userlist-runtime')
      return {
        mode: 'business',
        type: 'protocol',
        page: 'workbench://app/index.html',
        file: path.join(businessRoot, 'vue-userlist-dist', 'index.html'),
        root: path.join(businessRoot, 'vue-userlist-dist'),
        preload: path.join(runtimeRoot, 'preload.js'),
        runtimeRoot
      }
    }

    const businessRoot = projectRoot || path.join(appRoot, 'vue-userList')
    const runtimeRoot = path.join(businessRoot, 'electron')
    const outputRoot = resolveProjectOutputDirectory(businessRoot)
    return {
      mode: 'business',
      type: 'protocol',
      page: 'workbench://app/index.html',
      file: path.join(outputRoot, 'index.html'),
      root: outputRoot,
      preload: path.join(runtimeRoot, 'preload.js'),
      runtimeRoot
    }
  }

  const runtimeRoot = appRoot
  if (!isPackaged && rendererUrl) {
    return {
      mode: 'builder',
      type: 'url',
      page: rendererUrl,
      ...(injectHeader ? { injectHeader: true } : {}),
      preload: path.join(runtimeRoot, 'preload.js'),
      runtimeRoot
    }
  }

  return {
    mode: 'builder',
    type: 'protocol',
    page: 'workbench://app/index.html',
    file: path.join(appRoot, 'vue-dist', 'index.html'),
    root: path.join(appRoot, 'vue-dist'),
    preload: path.join(runtimeRoot, 'preload.js'),
    runtimeRoot
  }
}

// 判断渲染目标是否为开发态聊天页面（#/chat 路由），用于只对聊天窗口放开 srcdoc 内联脚本与子框架导航限制。
function isChatRendererTarget (rendererTarget) {
  if (!rendererTarget || rendererTarget.type !== 'url') return false
  try {
    const hash = new URL(rendererTarget.page).hash
    return hash === '#/chat' || hash.startsWith('#/chat/') || hash.startsWith('#/chat?')
  } catch {
    return false
  }
}

// 仅允许导航到当前渲染页同源地址或该页面所在目录内的本地文件。
function isAllowedRendererNavigation (url, rendererTarget) {
  try {
    if (rendererTarget.type === 'url') {
      const allowed = new URL(rendererTarget.page)
      const next = new URL(url)
      return next.origin === allowed.origin
    }
    if (rendererTarget.type === 'protocol') {
      const allowed = new URL(rendererTarget.page)
      const next = new URL(url)
      return next.protocol === allowed.protocol && next.hostname === allowed.hostname
    }
    const next = new URL(url)
    if (next.protocol !== 'file:') return false
    const nextPath = comparablePath(fileURLToPath(next))
    const pageFile = comparablePath(rendererTarget.page)
    const pageDir = comparablePath(path.dirname(rendererTarget.page))
    return nextPath === pageFile || nextPath === pageDir || nextPath.startsWith(`${pageDir}${path.sep}`)
  } catch {
    return false
  }
}

module.exports = {
  isAllowedRendererNavigation,
  isChatRendererTarget,
  normalizeRendererUrl,
  pathToFileURL,
  resolveRendererUrl,
  resolveRendererTarget
}
