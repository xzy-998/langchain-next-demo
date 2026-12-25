/**
 * Vite 开发服务的本地文件存储中间件：把 /__dev/pixi-storage/* 请求转发给共享文件存储核心，
 * 使浏览器开发页与桌面端读写同一份 .pixi-data 目录。
 */

const MAX_BODY_BYTES = 256 * 1024 * 1024
const STORAGE_PREFIX = '/__dev/pixi-storage'
const REQUEST_HEADER = 'x-pixi-storage'
const LOOPBACK_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '::1'])

/** 解析 Host 头中的主机名，解析失败返回空字符串 */
function hostNameOf(hostHeader) {
  if (typeof hostHeader !== 'string' || !hostHeader.trim()) return ''
  try {
    return new URL(`http://${hostHeader}`).hostname.toLowerCase()
  } catch {
    return ''
  }
}

/** 只允许本机回环地址访问开发存储接口，防止 DNS 重绑定绕过 Vite 主机校验 */
function isAllowedLocalHost(hostHeader) {
  return LOOPBACK_HOSTNAMES.has(hostNameOf(hostHeader))
}

/** Origin 仅允许本机回环源页面；没有 Origin 的同源请求（如本地脚本）按 Host 校验结果放行 */
function isAllowedLocalOrigin(origin) {
  if (typeof origin !== 'string' || !origin) return true
  try {
    const parsed = new URL(origin)
    return parsed.protocol === 'http:' && isAllowedLocalHost(parsed.host)
  } catch {
    return false
  }
}

/**
 * 校验请求来源与请求形态：
 * 本机 Host + 非跨站来源（Origin / Sec-Fetch-Site）+ 自定义请求头 + JSON 内容类型。
 * 自定义请求头与 JSON 内容类型会让跨站请求触发预检，而本接口不返回 CORS 允许头，预检必然失败。
 */
function validateRequest(req) {
  if (!isAllowedLocalHost(req.headers.host)) return { status: 403, error: '禁止访问本地存储接口' }
  if (req.method === 'OPTIONS') return { status: 404, error: '未知的本地存储接口' }
  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : ''
  if (!isAllowedLocalOrigin(origin)) return { status: 403, error: '禁止跨站访问本地存储接口' }
  const fetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase()
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return { status: 403, error: '禁止跨站访问本地存储接口' }
  }
  if (req.headers[REQUEST_HEADER] !== '1') return { status: 403, error: '缺少本地存储请求标识' }
  if (req.method === 'POST') {
    const contentType = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase()
    if (contentType !== 'application/json') return { status: 415, error: '请求内容类型必须为 application/json' }
  }
  return null
}

/** 输出 JSON 响应并禁用缓存 */
function sendJson(res, status, payload) {
  if (res.writableEnded) return
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload === undefined ? null : payload))
}

/** 读取并解析 JSON 请求体，限制体积避免异常请求占满内存 */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('请求数据过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (total === 0) {
        resolve({})
        return
      }
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('请求数据格式无效'))
          return
        }
        resolve(parsed)
      } catch {
        reject(new Error('请求数据不是有效的 JSON'))
      }
    })
    req.on('error', reject)
  })
}

/** 创建供 Vite 挂载到 /__dev/pixi-storage 的 Connect 中间件 */
function createDevStorageMiddleware(store) {
  return async function handle(req, res) {
    let pathname = String(req.url || '/').split('?')[0]
    if (pathname === STORAGE_PREFIX) pathname = '/'
    else if (pathname.startsWith(`${STORAGE_PREFIX}/`)) pathname = pathname.slice(STORAGE_PREFIX.length)
    try {
      const rejection = validateRequest(req)
      if (rejection) {
        sendJson(res, rejection.status, { error: rejection.error })
        return
      }
      if (pathname === '/info' && (req.method === 'GET' || req.method === 'POST')) {
        sendJson(res, 200, { directory: store.directory })
        return
      }
      if (req.method !== 'POST') {
        sendJson(res, 404, { error: '未知的本地存储接口' })
        return
      }
      const body = await readJsonBody(req)
      switch (pathname) {
        case '/stats':
          sendJson(res, 200, await store.stats())
          return
        case '/list-projects':
          sendJson(res, 200, await store.listProjects())
          return
        case '/get-project':
          sendJson(res, 200, await store.getProject(body.id))
          return
        case '/put-project':
          await store.putProject(body.project)
          sendJson(res, 200, { ok: true })
          return
        case '/delete-project':
          await store.deleteProject(body.id)
          sendJson(res, 200, { ok: true })
          return
        case '/list-versions':
          sendJson(res, 200, await store.listVersions(body.projectId))
          return
        case '/put-version':
          await store.putVersion(body.record)
          sendJson(res, 200, { ok: true })
          return
        case '/delete-version':
          await store.deleteVersion(body.id)
          sendJson(res, 200, { ok: true })
          return
        case '/delete-versions':
          await store.deleteVersions(body.projectId)
          sendJson(res, 200, { ok: true })
          return
        case '/read-snippets':
          sendJson(res, 200, await store.readSnippets(body.kind))
          return
        case '/write-snippets':
          await store.writeSnippets(body.kind, body.list)
          sendJson(res, 200, { ok: true })
          return
        default:
          sendJson(res, 404, { error: '未知的本地存储接口' })
      }
    } catch (error) {
      sendJson(res, 500, { error: error instanceof Error ? error.message : '本地存储操作失败' })
    }
  }
}

module.exports = { createDevStorageMiddleware, STORAGE_PREFIX }
