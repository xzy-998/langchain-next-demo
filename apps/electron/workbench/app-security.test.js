const assert = require('assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const {
  createContentSecurityPolicy,
  createProtocolResponse,
  getProtocolContentType,
  registerWorkbenchProtocol,
  resolveProtocolFile
} = require('./app-security')

// 验证正常协议资源、缺失文件与目录联接越界，并清理本次测试目录。
const main = async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'workbench-protocol-'))
  fs.mkdirSync(path.join(root, 'assets'))
  fs.writeFileSync(path.join(root, 'index.html'), '<html><body>ok</body></html>')
  fs.writeFileSync(path.join(root, 'assets', 'app.js'), 'console.log(1)')
  fs.writeFileSync(path.join(root, 'assets', 'app.css'), 'body{color:#000}')
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'workbench-outside-'))
  fs.writeFileSync(path.join(outside, 'secret.txt'), 'outside')
  fs.symlinkSync(outside, path.join(root, 'linked'), 'junction')

  assert.strictEqual(resolveProtocolFile('workbench://app/index.html', root), path.resolve(root, 'index.html'))
  assert.strictEqual(resolveProtocolFile('workbench://app/assets/app.js', root), path.resolve(root, 'assets', 'app.js'))
  assert.strictEqual(resolveProtocolFile('workbench://app/../index.html', root), path.resolve(root, 'index.html'))
  assert.throws(() => resolveProtocolFile('workbench://evil/index.html', root), /工作台协议地址无效/)
  assert.throws(() => resolveProtocolFile('workbench://app/%2e%2e/secret.txt', root), /协议路径无效/)

  assert.match(getProtocolContentType('app.js'), /^text\/javascript/)
  assert.match(getProtocolContentType('app.mjs'), /^text\/javascript/)
  assert.match(getProtocolContentType('app.css'), /^text\/css/)
  assert.match(getProtocolContentType('index.html'), /^text\/html/)
  assert.strictEqual(getProtocolContentType('app.bin'), 'application/octet-stream')

  const js = await createProtocolResponse('workbench://app/assets/app.js', root)
  assert.strictEqual(js.status, 200)
  assert.match(js.headers['Content-Type'], /javascript/)
  assert.strictEqual(js.headers['Access-Control-Allow-Origin'], '*')
  assert.strictEqual(js.body.toString(), 'console.log(1)')

  const missing = await createProtocolResponse('workbench://app/missing.js', root)
  assert.strictEqual(missing.status, 404)
  assert.strictEqual(missing.body, 'Not Found')
  const linked = await createProtocolResponse('workbench://app/linked/secret.txt', root)
  assert.strictEqual(linked.status, 404)

  const handlers = {}
  const cleanup = registerWorkbenchProtocol({
    protocolModule: {
      handle (scheme, handler) { handlers[scheme] = handler },
      unhandle (scheme) { delete handlers[scheme] }
    },
    rootDirectory: root
  })
  const response = await handlers.workbench({ url: 'workbench://app/assets/app.js' })
  assert.strictEqual(response.status, 200)
  assert.match(response.headers.get('Content-Type'), /javascript/)
  assert.strictEqual(response.headers.get('Access-Control-Allow-Origin'), '*')
  assert.strictEqual(await response.text(), 'console.log(1)')
  const notFound = await handlers.workbench({ url: 'workbench://app/missing.js' })
  assert.strictEqual(notFound.status, 404)
  cleanup()
  assert.strictEqual(handlers.workbench, undefined)

  // 默认工作台策略禁止内联脚本；聊天窗口放开 srcdoc 内联脚本，其余约束保持不变。
  const defaultCsp = createContentSecurityPolicy('http://127.0.0.1:33000/#/chat')
  assert.match(defaultCsp, /script-src 'self' 'unsafe-eval' http:\/\/127\.0\.0\.1:33000;/)
  assert.strictEqual(/script-src[^;]*'unsafe-inline'/.test(defaultCsp), false, '默认策略禁止内联脚本')
  assert.match(defaultCsp, /style-src 'self' 'unsafe-inline'/)
  assert.strictEqual(defaultCsp.includes('media-src'), false)
  const chatCsp = createContentSecurityPolicy('http://127.0.0.1:33000/#/chat', { allowSrcdocInlineScripts: true })
  assert.match(chatCsp, /script-src 'self' 'unsafe-eval' http:\/\/127\.0\.0\.1:33000 'unsafe-inline'/)
  assert.match(chatCsp, /media-src data: blob:/)
  assert.match(chatCsp, /default-src 'self'/)
  assert.match(chatCsp, /frame-ancestors 'none'/)
  assert.strictEqual(chatCsp.includes('localhost'), false)
  const prodCsp = createContentSecurityPolicy('', { allowSrcdocInlineScripts: true })
  assert.match(prodCsp, /script-src 'self' 'unsafe-inline'/)

  fs.rmSync(outside, { recursive: true, force: true })
  fs.rmSync(root, { recursive: true, force: true })

  console.log('app-security.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
