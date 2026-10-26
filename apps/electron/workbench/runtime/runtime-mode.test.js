const assert = require('assert')
const path = require('node:path')
const os = require('node:os')
const { isElectronDistRuntime, isPackagedApp, resolveAutoUpdateModulePath } = require('./runtime-mode')
const { normalizeRendererUrl, resolveRendererTarget } = require('./renderer-target')

assert.equal(typeof normalizeRendererUrl, 'function', '开发地址必须由调用方明确提供并校验')
assert.equal(normalizeRendererUrl(' http://localhost:5174/#/users '), 'http://localhost:5174/#/users')
assert.equal(normalizeRendererUrl('https://127.0.0.1:8001/app?one=1&two=2'), 'https://127.0.0.1:8001/app?one=1&two=2')
for (const value of ['', 'localhost:5174', 'javascript:alert(1)', 'file:///index.html']) {
  assert.throws(() => normalizeRendererUrl(value), /HTTP\(S\)/)
}
const developmentTarget = resolveRendererTarget({ appRoot: __dirname, isPackaged: false, rendererUrl: 'http://localhost:5174/' })
assert.equal(developmentTarget.type, 'url')
assert.equal(developmentTarget.page, 'http://localhost:5174/')
const packagedTarget = resolveRendererTarget({ appRoot: __dirname, isPackaged: true, rendererUrl: 'http://localhost:5174/' })
assert.equal(packagedTarget.type, 'protocol')
assert.equal(packagedTarget.file, path.join(__dirname, 'vue-dist', 'index.html'))
const headerTarget = resolveRendererTarget({ appRoot: __dirname, isPackaged: false, rendererUrl: 'http://localhost:5174/', injectHeader: true })
assert.equal(headerTarget.injectHeader, true, '仅明确连接前端地址的模式自动挂载标题栏')
assert.equal(developmentTarget.injectHeader, undefined, '工作台自身的开发入口不重复注入标题栏')
assert.equal(resolveRendererTarget({ appRoot: __dirname, isPackaged: true, injectHeader: true }).injectHeader, undefined)

const fixtureRoot = path.join(os.tmpdir(), 'electron-runtime-test')
const distExecutable = path.join(fixtureRoot, 'node_modules', 'electron', 'dist', 'electron-visual-workbench.exe')
const installedExecutable = path.join(fixtureRoot, 'installed-app', 'Electron 可视化界面.exe')
assert.equal(isElectronDistRuntime(distExecutable), true)
assert.equal(isElectronDistRuntime(installedExecutable), false)

assert.equal(isPackagedApp({ isPackaged: true }, {
  env: { ELECTRON_RENDERER_URL: 'http://127.0.0.1:59439' },
  execPath: installedExecutable
}), false)

assert.equal(isPackagedApp({ isPackaged: true }, {
  env: {},
  execPath: distExecutable
}), false)

assert.equal(isPackagedApp({ isPackaged: true }, {
  env: {},
  execPath: installedExecutable
}), true)

assert.equal(isPackagedApp({ isPackaged: false }, {
  env: {},
  execPath: installedExecutable
}), false)

const appRoot = path.resolve(path.resolve(__dirname, "../.."))
assert.equal(
  resolveAutoUpdateModulePath({ appRoot, businessMode: false }),
  path.join(appRoot, 'auto-update.js')
)
assert.equal(
  resolveAutoUpdateModulePath({ appRoot, businessMode: true, isPackaged: false, projectRoot: path.join(fixtureRoot, 'external-project') }),
  path.join(appRoot, 'injected-runtime', 'vue-userList', 'electron', 'auto-update.js')
)
assert.equal(
  resolveAutoUpdateModulePath({ appRoot, businessMode: true, isPackaged: false, projectRoot: path.join(appRoot, 'vue-userList') }),
  path.join(appRoot, 'vue-userList', 'electron', 'auto-update.js')
)
assert.equal(
  resolveAutoUpdateModulePath({
    appRoot,
    businessMode: true,
    isPackaged: true,
    businessRuntimeRoot: path.join(fixtureRoot, 'resources', 'vue-userlist-runtime')
  }),
  path.join(fixtureRoot, 'resources', 'vue-userlist-runtime', 'auto-update.js')
)

// 验证复用现有标题栏的内存编译，不修改组件源文件，也不依赖前端项目的 Vue 版本。
async function testUrlHeaderPage () {
  const fs = require('node:fs')
  const { createUrlHeaderPage } = require('./url-header-page')
  const sourcePath = path.join(appRoot, 'injected-runtime', 'vue-userList', 'src', 'header.vue3.vue')
  const before = fs.readFileSync(sourcePath)
  const page = await createUrlHeaderPage(appRoot)
  assert.ok(page.startsWith('data:text/html;base64,'))
  const html = Buffer.from(page.slice('data:text/html;base64,'.length), 'base64').toString()
  assert.ok(html.includes('最小化到系统托盘'))
  assert.ok(html.includes('关闭程序'))
  assert.ok(html.includes('Content-Security-Policy'))
  assert.ok(html.includes('pagehide'))
  assert.deepEqual(fs.readFileSync(sourcePath), before, '编译不得改变现有 header.vue 源码')
  console.log('runtime-mode.test.js passed')
}
testUrlHeaderPage().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
