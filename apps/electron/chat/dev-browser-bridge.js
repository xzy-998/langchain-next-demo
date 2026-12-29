// 开发态内置浏览器桥接：仅在 electron:chat 启动链路中由 Electron 主进程提供本机 HTTP 接口，
// 独立 Nest 后端的 browser_* 工具凭启动时生成的一次性令牌调用，请求转交内置浏览器驱动执行。
const http = require('node:http')
const { timingSafeEqual } = require('node:crypto')

const MAX_BODY_BYTES = 1024 * 1024
const LOOPBACK_ADDRESSES = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const LOOPBACK_HOSTNAMES = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])

// 比较请求头中的令牌，长度不同直接拒绝，避免泄露令牌长度信息。
function tokenMatches (expected, provided) {
  if (typeof expected !== 'string' || typeof provided !== 'string') return false
  const left = Buffer.from(expected, 'utf8')
  const right = Buffer.from(provided, 'utf8')
  return left.length === right.length && timingSafeEqual(left, right)
}

// 只允许本机回环地址的 Host，防止其他站点通过 DNS 重绑定访问本机桥接。
function isLoopbackHost (hostHeader) {
  const host = String(hostHeader || '')
  if (!host) return false
  try {
    return LOOPBACK_HOSTNAMES.has(new URL(`http://${host}`).hostname.toLowerCase())
  } catch {
    return false
  }
}

// 读取请求体并限制体积，返回解析后的 JSON 对象。
function readJsonBody (request) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let settled = false
    const fail = (error) => {
      if (settled) return
      settled = true
      reject(error)
    }
    request.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        fail(Object.assign(new Error('请求内容过大'), { statusCode: 413 }))
        request.resume()
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => {
      if (settled) return
      try {
        const text = Buffer.concat(chunks).toString('utf8')
        const parsed = text ? JSON.parse(text) : {}
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid')
        settled = true
        resolve(parsed)
      } catch {
        fail(Object.assign(new Error('请求内容不是有效的 JSON'), { statusCode: 400 }))
      }
    })
    request.on('error', (error) => fail(error))
  })
}

// 创建桥接服务：仅接受带令牌的 POST /browser 请求，拒绝浏览器页面跨站调用。
function createDevBrowserBridgeServer ({ token, handleCommand }) {
  if (typeof token !== 'string' || !token) throw new Error('缺少开发态浏览器桥接令牌')
  if (typeof handleCommand !== 'function') throw new Error('缺少浏览器命令处理器')
  return http.createServer(async (request, response) => {
    const send = (statusCode, payload) => {
      if (response.headersSent || response.destroyed) return
      response.statusCode = statusCode
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      response.end(JSON.stringify(payload))
    }
    try {
      const pathname = new URL(request.url || '/', 'http://127.0.0.1').pathname
      if (request.method !== 'POST' || pathname !== '/browser') {
        send(404, { ok: false, error: '未找到桥接接口' })
        return
      }
      const remote = request.socket && request.socket.remoteAddress
      if ((remote && !LOOPBACK_ADDRESSES.has(remote)) || !isLoopbackHost(request.headers.host) || request.headers.origin) {
        send(403, { ok: false, error: '仅允许本机开发后端访问' })
        return
      }
      if (!tokenMatches(token, String(request.headers['x-chat-dev-bridge-token'] || ''))) {
        send(403, { ok: false, error: '桥接令牌无效' })
        return
      }
      if (!String(request.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
        send(415, { ok: false, error: '请求内容必须使用 JSON' })
        return
      }
      const body = await readJsonBody(request)
      const action = typeof body.action === 'string' ? body.action : ''
      const payload = body.payload && typeof body.payload === 'object' && !Array.isArray(body.payload) ? body.payload : {}
      if (!action) {
        send(400, { ok: false, error: '缺少浏览器操作' })
        return
      }
      const result = await handleCommand({ action, payload })
      send(200, { ok: true, result: result && typeof result === 'object' ? result : {} })
    } catch (error) {
      const statusCode = error && Number.isInteger(error.statusCode) ? error.statusCode : 500
      send(statusCode, { ok: false, error: error instanceof Error ? error.message : '浏览器操作失败' })
    }
  })
}

// 在指定本机端口启动桥接服务，返回实际端口和关闭函数。
function startDevBrowserBridge ({ port, token, handleCommand }) {
  return new Promise((resolve, reject) => {
    const server = createDevBrowserBridgeServer({ token, handleCommand })
    const onError = (error) => reject(error)
    server.once('error', onError)
    server.listen(port, '127.0.0.1', () => {
      server.removeListener('error', onError)
      const address = server.address()
      const actualPort = address && typeof address === 'object' ? address.port : port
      resolve({
        port: actualPort,
        url: `http://127.0.0.1:${actualPort}/browser`,
        close: () => new Promise((done) => {
          server.close(() => done())
          if (typeof server.closeAllConnections === 'function') server.closeAllConnections()
        })
      })
    })
  })
}

module.exports = { createDevBrowserBridgeServer, startDevBrowserBridge }
