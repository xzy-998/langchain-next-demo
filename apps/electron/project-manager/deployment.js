const http = require('node:http')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { insideProject } = require('./projects')

// 本机部署仅允许回环或显式局域网绑定，禁止使用仓库保留端口段；0 表示由系统自动分配。
function validateAddress(port, host = '127.0.0.1') {
  const number = Number(port)
  if (!Number.isInteger(number) || number < 0 || number > 65535 || String(number).startsWith('517')) throw new Error('端口必须是 0-65535 的整数（0 表示自动分配），且不能以 517 开头')
  if (!['127.0.0.1', '0.0.0.0'].includes(host)) throw new Error('绑定地址只允许本机或局域网')
  return { port: number, host }
}

// 局域网模式收集本机非回环 IPv4 地址，让用户知道其他设备可访问的具体地址。
function lanAddresses(port) {
  const addresses = []
  for (const list of Object.values(os.networkInterfaces())) {
    for (const item of list || []) {
      if (item.family === 'IPv4' && !item.internal) addresses.push(`http://${item.address}:${port}`)
    }
  }
  return addresses
}

const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm' }

// 静态部署只读取用户明确指定的产物目录，并为 Vue history 页面提供回退。
async function createStaticDeployment(root, options) {
  const directory = await insideProject(root, options.directory)
  if (!(await fsp.stat(directory)).isDirectory()) throw new Error('静态产物路径必须是目录')
  if (!(await fsp.stat(path.join(directory, 'index.html')).catch(() => null))?.isFile()) throw new Error('静态目录缺少 index.html，请先执行构建')
  const address = validateAddress(options.port, options.host)
  const server = http.createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405).end(); return }
      let requested
      try { requested = decodeURIComponent(new URL(request.url, 'http://localhost').pathname) } catch { response.writeHead(400).end(); return }
      if (requested.includes('\0') || requested.split(/[/\\]/).some(part => part === '..' || part.startsWith('.'))) { response.writeHead(403).end(); return }
      let target
      try { target = await insideProject(directory, `.${requested}`, false) } catch { response.writeHead(403).end(); return }
      let stat = await fsp.stat(target).catch(() => null)
      if (stat?.isDirectory()) { target = path.join(target, 'index.html'); stat = await fsp.stat(target).catch(() => null) }
      if (!stat?.isFile()) {
        if (path.extname(requested)) { response.writeHead(404).end('资源不存在'); return }
        target = path.join(directory, 'index.html')
        stat = await fsp.stat(target)
      }
      // 再校验最终文件的真实路径，防止产物内链接指向项目其他文件。
      await insideProject(directory, path.relative(directory, target))
      response.writeHead(200, { 'Content-Type': contentTypes[path.extname(target)] || 'application/octet-stream', 'Content-Length': stat.size, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' })
      if (request.method === 'HEAD') response.end()
      else fs.createReadStream(target).on('error', () => response.destroy()).pipe(response)
    } catch { if (!response.headersSent) response.writeHead(500); response.end('读取部署文件失败') }
  })
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(address.port, address.host, resolve) })
  } catch (error) {
    if (error.code === 'EADDRINUSE') throw new Error(`端口 ${address.port} 已被其他程序占用，请更换端口或停止占用它的服务`)
    if (error.code === 'EACCES') throw new Error(`端口 ${address.port} 需要管理员权限，请改用 1024 以上的端口`)
    throw error
  }
  const port = server.address().port
  // 服务运行期错误保留监听，避免未处理的 error 终止主进程。
  server.on('error', () => {})
  return { directory, port, host: address.host, url: `http://127.0.0.1:${port}`, lanUrls: address.host === '0.0.0.0' ? lanAddresses(port) : [], close: () => new Promise(resolve => { server.close(resolve); server.closeAllConnections() }) }
}

module.exports = { createStaticDeployment, validateAddress }
