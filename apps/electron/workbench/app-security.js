const fs = require('node:fs')
const path = require('node:path')
const { assertPathInside } = require('./ipc-guard')

const workbenchScheme = 'workbench'
const workbenchHost = 'app'
const protocolMimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.htm': 'text/html; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
}

// 判断地址是否来自当前工作台生产协议或本次开发服务器。
function isTrustedWorkbenchUrl (targetUrl, options = {}) {
  try {
    const parsed = new URL(targetUrl)
    if (parsed.protocol === `${workbenchScheme}:`) return parsed.hostname === workbenchHost
    if (!options.rendererUrl) return false
    return parsed.origin === new URL(options.rendererUrl).origin
  } catch {
    return false
  }
}

// 将工作台协议地址解析为指定根目录内的文件，拒绝编码路径穿越。
const resolveProtocolFile = (requestUrl, rootDirectory) => {
  if (/%2e/i.test(String(requestUrl || ''))) throw new Error('协议路径无效')
  const parsed = new URL(requestUrl)
  if (parsed.protocol !== `${workbenchScheme}:` || parsed.hostname !== workbenchHost) {
    throw new Error('工作台协议地址无效')
  }
  const relativePath = decodeURIComponent(parsed.pathname).replace(/^[/\\]+/, '') || 'index.html'
  const root = path.resolve(rootDirectory)
  const target = path.resolve(root, relativePath)
  return assertPathInside(root, target, '协议文件')
}

// 按扩展名返回协议响应的 Content-Type，保证 ES 模块脚本能被 Chromium 执行。
function getProtocolContentType (filePath) {
  return protocolMimeTypes[path.extname(String(filePath || '')).toLowerCase()] || 'application/octet-stream'
}

// 读取工作台协议对应的本地文件。Node fs 可识别 asar，避免 net.fetch(file://) 在安装目录失败。
async function createProtocolResponse (requestUrl, rootDirectory, fileReader = fs.promises.readFile) {
  try {
    const filePath = resolveProtocolFile(requestUrl, rootDirectory)
    const data = await fileReader(filePath)
    const body = Buffer.isBuffer(data) ? data : Buffer.from(data)
    return {
      status: 200,
      headers: {
        'Content-Type': getProtocolContentType(filePath),
        'Access-Control-Allow-Origin': '*'
      },
      body
    }
  } catch (error) {
    return {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Not Found',
      error
    }
  }
}

// 默认拒绝网页权限，当前工作台需要的通知和剪贴板能力均由主进程窄接口提供。
function isAllowedPermission () {
  return false
}

// 生成工作台页面的内容安全策略，开发模式只额外允许当前开发服务器连接。
// 聊天窗口的 srcdoc 交互视图会继承父页面策略，传入 allowSrcdocInlineScripts 时放开内联脚本与 data/blob 媒体。
function createContentSecurityPolicy (rendererUrl = '', options = {}) {
  const developmentOrigin = rendererUrl ? new URL(rendererUrl).origin : ''
  const scriptSources = ["'self'"]
  const connectSources = ["'self'"]
  if (developmentOrigin) {
    scriptSources.push("'unsafe-eval'", developmentOrigin)
    connectSources.push(developmentOrigin, developmentOrigin.replace(/^http/, 'ws'))
  }
  if (options.allowSrcdocInlineScripts) scriptSources.push("'unsafe-inline'")
  return [
    "default-src 'self'",
    `script-src ${scriptSources.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    ...(options.allowSrcdocInlineScripts ? ["media-src data: blob:"] : []),
    "font-src 'self' data:",
    `connect-src ${connectSources.join(' ')}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; ')
}

// 在 Electron 就绪前注册具备标准安全属性的工作台自定义协议。
function registerWorkbenchScheme (protocolModule) {
  protocolModule.registerSchemesAsPrivileged([{
    scheme: workbenchScheme,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }])
}

// 注册工作台协议文件处理器，并返回对应的注销方法。
function registerWorkbenchProtocol (options) {
  const { protocolModule, rootDirectory, fileReader } = options
  protocolModule.handle(workbenchScheme, async (request) => {
    const result = await createProtocolResponse(request.url, rootDirectory, fileReader)
    if (result.status !== 200) {
      console.error('工作台协议读取失败:', request.url, result.error?.message || result.status)
    }
    return new Response(result.body, { status: result.status, headers: result.headers })
  })
  return () => protocolModule.unhandle(workbenchScheme)
}

// 配置默认会话权限和 CSP，并返回对应的清理方法。
function configureSessionSecurity (targetSession, options = {}) {
  const csp = createContentSecurityPolicy(options.rendererUrl || '', options)
  targetSession.setPermissionCheckHandler((webContents, permission, requestingOrigin) => {
    return isTrustedWorkbenchUrl(requestingOrigin, options) && isAllowedPermission(permission, requestingOrigin)
  })
  targetSession.setPermissionRequestHandler((webContents, permission, callback, details) => {
    const requestingUrl = details?.requestingUrl || webContents?.getURL?.() || ''
    callback(isTrustedWorkbenchUrl(requestingUrl, options) && isAllowedPermission(permission, requestingUrl))
  })
  targetSession.webRequest.onHeadersReceived((details, callback) => {
    if (!isTrustedWorkbenchUrl(details.url, options)) return callback({ responseHeaders: details.responseHeaders })
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
        'Access-Control-Allow-Origin': ['*']
      }
    })
  })
  return () => {
    targetSession.setPermissionCheckHandler(null)
    targetSession.setPermissionRequestHandler(null)
    targetSession.webRequest.onHeadersReceived(null)
  }
}

module.exports = {
  configureSessionSecurity,
  createContentSecurityPolicy,
  createProtocolResponse,
  getProtocolContentType,
  isAllowedPermission,
  isTrustedWorkbenchUrl,
  registerWorkbenchProtocol,
  registerWorkbenchScheme,
  resolveProtocolFile,
  workbenchScheme
}
