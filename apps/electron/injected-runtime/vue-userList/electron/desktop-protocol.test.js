const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const {
  handleDesktopRequest,
  isProxyPath,
  resolveDesktopPageUrl,
  resolveSafeFile,
  rewriteSetCookie
} = require('./desktop-protocol')

// History 路由必须从站点根路径启动，不能把 index.html 当作业务路由。
assert.equal(resolveDesktopPageUrl(), 'desktop://app/')
assert.equal(isProxyPath('/api/tender/user-info', ['/api', '/sso']), true)
assert.equal(isProxyPath('/sso/.well-known/authentication-configuration', ['/api', '/sso']), true)
assert.equal(isProxyPath('/js/app.js', ['/api', '/sso']), false)
assert.match(rewriteSetCookie('sid=1; Domain=.example.com; Secure; SameSite=None'), /sid=1/)
assert.doesNotMatch(rewriteSetCookie('sid=1; Domain=.example.com; Secure; SameSite=None'), /Domain=/)
assert.doesNotMatch(rewriteSetCookie('sid=1; Domain=.example.com; Secure; SameSite=None'), /Secure/)

// 验证页面资源、路由回退与接口代理，并拒绝目录联接读取页面目录外文件。
const main = async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'desktop-protocol-'))
  const pageRoot = path.join(root, 'vue-dist')
  await fsp.mkdir(path.join(pageRoot, 'js'), { recursive: true })
  await fsp.writeFile(path.join(pageRoot, 'index.html'), '<html>app</html>')
  await fsp.writeFile(path.join(pageRoot, 'js', 'app.js'), 'console.log(1)')
  const outside = path.join(root, 'outside')
  await fsp.mkdir(outside)
  await fsp.writeFile(path.join(outside, 'secret.txt'), 'outside')
  await fsp.symlink(outside, path.join(pageRoot, 'linked'), 'junction')

  assert.equal(resolveSafeFile(pageRoot, '/js/app.js'), path.resolve(pageRoot, 'js', 'app.js'))
  assert.equal(resolveSafeFile(pageRoot, '/../secret.txt'), null)

  const index = await handleDesktopRequest({ url: 'desktop://app/index.html' }, { pageRoot })
  assert.equal(index.status, 200)
  assert.match(String(index.body), /app/)

  const rootPage = await handleDesktopRequest({ url: resolveDesktopPageUrl() }, { pageRoot })
  assert.equal(rootPage.status, 200)
  assert.equal(String(rootPage.body), String(index.body), '根路径必须提供相同入口文件')

  const asset = await handleDesktopRequest({ url: 'desktop://app/js/app.js' }, { pageRoot })
  assert.equal(asset.status, 200)
  assert.match(asset.headers['Content-Type'], /javascript/)

  const spa = await handleDesktopRequest({ url: 'desktop://app/login' }, { pageRoot })
  assert.equal(spa.status, 200)
  assert.match(String(spa.body), /app/)

  const missingAsset = await handleDesktopRequest({ url: 'desktop://app/js/missing.js' }, { pageRoot })
  assert.equal(missingAsset.status, 404)

  const linked = await handleDesktopRequest({ url: 'desktop://app/linked/secret.txt' }, { pageRoot })
  assert.equal(linked.status, 404)

  let proxied = null
  const originalRequest = require('http').request
  require('http').request = (options, callback) => {
    proxied = options
    const { PassThrough } = require('stream')
    const response = new PassThrough()
    response.statusCode = 200
    response.headers = { 'content-type': 'application/json', 'set-cookie': 'sid=1; Domain=.example.com; Secure' }
    process.nextTick(() => {
      callback(response)
      response.end('{"ok":true}')
    })
    return {
      on () {},
      write () {},
      end () {}
    }
  }
  try {
    const api = await handleDesktopRequest({
      url: 'desktop://app/api/tender/user-info',
      method: 'GET',
      headers: { accept: 'application/json' }
    }, {
      pageRoot,
      apiOrigin: 'http://176.169.99.191:30080',
      apiPrefixes: ['/api', '/sso']
    })
    assert.equal(api.status, 200)
    assert.equal(String(api.body), '{"ok":true}')
    assert.equal(proxied.hostname, '176.169.99.191')
    assert.equal(proxied.path, '/api/tender/user-info')
    assert.ok(Array.isArray(api.headers['set-cookie']))
    assert.doesNotMatch(api.headers['set-cookie'][0], /Domain=/)
  } finally {
    require('http').request = originalRequest
    await fsp.rm(root, { recursive: true, force: true })
  }
  console.log('desktop-protocol.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
