const fs = require('fs')
const http = require('http')
const https = require('https')
const path = require('path')
const { resolveTrustedPath } = require('./desktop-security')

const DESKTOP_SCHEME = 'desktop'
const DESKTOP_HOST = 'app'
const DEFAULT_API_PREFIXES = ['/api', '/sso', '/portal']
const STATIC_FILE_EXTENSION = /\.(?:js|css|map|mjs|cjs|png|jpe?g|gif|svg|ico|webp|bmp|woff2?|ttf|eot|otf|json|wasm|txt|html|htm|xml|pdf|mp4|webm|mp3|wav)$/i
const PROTOCOL_MIME_TYPES = {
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

let protocolRegistered = false

function comparablePath (targetPath) {
  const resolved = path.resolve(String(targetPath || ''))
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

function getProtocolContentType (filePath) {
  return PROTOCOL_MIME_TYPES[path.extname(String(filePath || '')).toLowerCase()] || 'application/octet-stream'
}

function normalizeOrigin (value) {
  return String(value || '').trim().replace(/\/+$/, '')
}

function normalizePrefixes (prefixes) {
  const values = Array.isArray(prefixes) && prefixes.length ? prefixes : DEFAULT_API_PREFIXES
  return [...new Set(values.map((item) => String(item || '').trim()).filter((item) => item.startsWith('/')))]
}

function isProxyPath (pathname, prefixes = DEFAULT_API_PREFIXES) {
  const current = String(pathname || '').split('?')[0]
  return normalizePrefixes(prefixes).some((prefix) => (
    current === prefix || current.startsWith(`${prefix}/`)
  ))
}

function resolvePageRoot (appRoot = __dirname) {
  const source = path.join(appRoot, 'vue-dist')
  const unpacked = source.replace('app.asar', 'app.asar.unpacked')
  return fs.existsSync(unpacked) ? unpacked : source
}

// 从站点根路径启动 History 路由，同时保留相同来源和资源目录。
function resolveDesktopPageUrl () {
  return `${DESKTOP_SCHEME}://${DESKTOP_HOST}/`
}

// 静态文件必须位于真实页面目录内，拒绝目录联接和符号链接越界。
const resolveSafeFile = (pageRoot, pathname) => {
  const relative = decodeURIComponent(String(pathname || '')).replace(/^[/\\]+/, '') || 'index.html'
  if (!relative || relative.includes('\0') || /(^|[\\/])\.\.(?:[\\/]|$)/.test(relative)) return null
  const root = path.resolve(pageRoot)
  const target = path.resolve(root, relative)
  try {
    return resolveTrustedPath(root, target, '业务页面文件')
  } catch {
    return null
  }
}

function rewriteSetCookie (value) {
  return String(value || '')
    .replace(/;\s*Domain=[^;]*/gi, '')
    .replace(/;\s*Secure/gi, '')
    .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
}

function headerValue (value) {
  if (Array.isArray(value)) return value.map((item) => String(item))
  if (value == null) return ''
  return String(value)
}

function normalizeResponseHeaders (headers, setCookieRewriter = rewriteSetCookie) {
  const result = {}
  for (const [key, value] of Object.entries(headers || {})) {
    if (value == null) continue
    const name = String(key)
    if (name.toLowerCase() === 'set-cookie') {
      const cookies = Array.isArray(value) ? value : [value]
      result[name] = cookies.map((item) => setCookieRewriter(item))
      continue
    }
    result[name] = headerValue(value)
  }
  return result
}

async function collectRequestBody (request) {
  if (!request) return null
  if (Buffer.isBuffer(request.body)) return request.body
  if (typeof request.arrayBuffer === 'function') {
    const method = String(request.method || 'GET').toUpperCase()
    if (method === 'GET' || method === 'HEAD') return null
    return Buffer.from(await request.arrayBuffer())
  }
  const parts = request.uploadData
  if (!Array.isArray(parts) || !parts.length) return null
  const buffers = []
  for (const part of parts) {
    if (part?.bytes) buffers.push(Buffer.from(part.bytes))
  }
  return buffers.length ? Buffer.concat(buffers) : null
}

function collectRequestHeaders (request) {
  const headers = {}
  if (request?.headers && typeof request.headers.forEach === 'function') {
    request.headers.forEach((value, key) => {
      headers[key] = value
    })
    return headers
  }
  return { ...(request?.headers || {}) }
}

// 返回静态资源或 SPA 首页，首页回退也遵守真实目录边界。
const serveLocalFile = async (pathname, pageRoot, fileReader = fs.promises.readFile) => {
  const target = resolveSafeFile(pageRoot, pathname)
  if (target) {
    try {
      const stat = await fs.promises.stat(target)
      if (stat.isFile()) {
        return {
          status: 200,
          headers: { 'Content-Type': getProtocolContentType(target) },
          body: await fileReader(target)
        }
      }
    } catch {}
  }
  const extension = path.extname(String(pathname || '').split('?')[0])
  if (extension && STATIC_FILE_EXTENSION.test(extension)) {
    return {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Not Found'
    }
  }
  const indexPath = resolveSafeFile(pageRoot, '/index.html')
  try {
    // 首页被链接到授权目录外时，拒绝通过 SPA 回退读取。
    if (!indexPath) throw new Error('业务首页路径越界')
    return {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: await fileReader(indexPath)
    }
  } catch {
    return {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Not Found'
    }
  }
}

function proxyHttpRequest (request, apiOrigin, body) {
  return new Promise((resolve) => {
    const incoming = new URL(request.url)
    const target = new URL(incoming.pathname + incoming.search, `${normalizeOrigin(apiOrigin)}/`)
    const lib = target.protocol === 'https:' ? https : http
    const headers = collectRequestHeaders(request)
    delete headers.host
    delete headers.Host
    delete headers.connection
    delete headers.Connection
    delete headers['content-length']
    delete headers['Content-Length']
    headers.host = target.host
    headers.origin = normalizeOrigin(apiOrigin)
    headers.referer = `${normalizeOrigin(apiOrigin)}/`
    const req = lib.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || undefined,
      path: `${target.pathname}${target.search}`,
      method: String(request.method || 'GET').toUpperCase(),
      headers
    }, (response) => {
      const chunks = []
      response.on('data', (chunk) => chunks.push(chunk))
      response.on('end', () => {
        resolve({
          status: response.statusCode || 502,
          headers: normalizeResponseHeaders(response.headers),
          body: Buffer.concat(chunks)
        })
      })
    })
    req.on('error', (error) => {
      resolve({
        status: 502,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: Buffer.from(error instanceof Error ? error.message : String(error))
      })
    })
    if (body && body.length) req.write(body)
    req.end()
  })
}

async function handleDesktopRequest (request, options = {}) {
  const pageRoot = options.pageRoot || resolvePageRoot(options.appRoot)
  const apiOrigin = normalizeOrigin(options.apiOrigin)
  const prefixes = normalizePrefixes(options.apiPrefixes)
  let pathname = '/'
  try {
    pathname = decodeURIComponent(new URL(request.url).pathname || '/')
  } catch {
    return {
      status: 400,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      body: 'Bad Request'
    }
  }
  if (apiOrigin && isProxyPath(pathname, prefixes)) {
    const body = await collectRequestBody(request)
    return proxyHttpRequest(request, apiOrigin, body)
  }
  return serveLocalFile(pathname, pageRoot, options.fileReader)
}

function registerDesktopScheme (protocolModule) {
  if (!protocolModule || typeof protocolModule.registerSchemesAsPrivileged !== 'function') return
  try {
    protocolModule.registerSchemesAsPrivileged([{
      scheme: DESKTOP_SCHEME,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        stream: true
      }
    }])
  } catch {}
}

function createProtocolResponse (result) {
  const headers = result.headers || {}
  if (typeof Response === 'function') {
    const headerInit = new Headers()
    for (const [key, value] of Object.entries(headers)) {
      if (Array.isArray(value)) {
        for (const item of value) headerInit.append(key, String(item))
      } else {
        headerInit.set(key, String(value))
      }
    }
    return new Response(result.body, { status: result.status, headers: headerInit })
  }
  return result
}

function registerDesktopProtocol (protocolModule, options = {}) {
  if (!protocolModule || protocolRegistered) return () => {}
  protocolRegistered = true
  const settings = {
    pageRoot: options.pageRoot || resolvePageRoot(options.appRoot),
    apiOrigin: options.apiOrigin,
    apiPrefixes: options.apiPrefixes,
    fileReader: options.fileReader
  }
  if (typeof protocolModule.handle === 'function') {
    protocolModule.handle(DESKTOP_SCHEME, async (request) => {
      const result = await handleDesktopRequest(request, settings)
      return createProtocolResponse(result)
    })
    return () => {
      if (typeof protocolModule.unhandle === 'function') protocolModule.unhandle(DESKTOP_SCHEME)
      protocolRegistered = false
    }
  }
  protocolModule.registerBufferProtocol(DESKTOP_SCHEME, (request, callback) => {
    handleDesktopRequest(request, settings).then((result) => {
      callback({
        mimeType: result.headers?.['Content-Type'] || 'application/octet-stream',
        data: Buffer.isBuffer(result.body) ? result.body : Buffer.from(result.body || ''),
        statusCode: result.status,
        headers: result.headers
      })
    }).catch(() => callback({ error: -6 }))
  })
  return () => {
    if (typeof protocolModule.unregisterProtocol === 'function') protocolModule.unregisterProtocol(DESKTOP_SCHEME)
    protocolRegistered = false
  }
}

module.exports = {
  DEFAULT_API_PREFIXES,
  DESKTOP_HOST,
  DESKTOP_SCHEME,
  handleDesktopRequest,
  isProxyPath,
  registerDesktopProtocol,
  registerDesktopScheme,
  resolveDesktopPageUrl,
  resolvePageRoot,
  resolveSafeFile,
  rewriteSetCookie
}
