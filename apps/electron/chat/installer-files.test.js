const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const config = require('./electron-builder.cjs')

const runtime = 'apps/electron/injected-runtime/vue-userList/electron/secret-box.js'
const projectRoot = path.resolve(__dirname, '../../..')
const buildScript = fs.readFileSync(path.join(projectRoot, 'scripts/build-chat-installer.cjs'), 'utf8')

assert.equal(fs.existsSync(path.join(projectRoot, runtime)), true)
assert.equal(config.nsis.createDesktopShortcut, true, 'NSIS must create a desktop shortcut')
assert.equal(config.files.includes(runtime), true, 'electron-builder must package the encryption runtime')
assert.match(buildScript, /'apps\/electron\/injected-runtime\/vue-userList\/electron\/secret-box\.js'/, 'installer staging must copy the encryption runtime')
for (const browserFile of ['apps/electron/chat/browser-driver.js', 'apps/electron/chat/browser-scripts.js']) {
  assert.equal(fs.existsSync(path.join(projectRoot, browserFile)), true, `${browserFile} 必须存在`)
  assert.equal(config.files.includes(browserFile), true, 'electron-builder must package the browser testing runtime')
}
// 内置终端链：PTY 会话模块、依赖文件与原生 node-pty 都必须进包，原生文件须 asarUnpack。
for (const terminalFile of [
  'apps/electron/workbench/electron-terminal-session.js',
  'apps/electron/workbench/build-runner.js',
  'apps/electron/workbench/stream-logger.js',
  'apps/electron/workbench/diagnostic-report.js',
  'apps/electron/workbench/atomic-write.js',
]) {
  assert.equal(fs.existsSync(path.join(projectRoot, terminalFile)), true, `${terminalFile} 必须存在`)
  assert.equal(config.files.includes(terminalFile), true, 'electron-builder must package the terminal runtime chain')
}
assert.equal(fs.existsSync(path.join(projectRoot, 'apps/electron/node_modules/node-pty/package.json')), true, 'node-pty 依赖必须已安装')
assert.equal(config.files.includes('node_modules/node-pty/**'), true, 'electron-builder must package node-pty')
assert.equal(Array.isArray(config.asarUnpack) && config.asarUnpack.includes('node_modules/node-pty/**'), true, 'node-pty 原生文件必须 asarUnpack')
for (const terminalFile of ['apps/electron/workbench/electron-terminal-session.js', 'apps/electron/workbench/build-runner.js', 'apps/electron/workbench/stream-logger.js', 'apps/electron/workbench/diagnostic-report.js', 'apps/electron/workbench/atomic-write.js']) {
  assert.match(buildScript, new RegExp(terminalFile.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'installer staging must copy the terminal runtime file')
}
assert.match(buildScript, /node_modules\/node-pty'\)\, \{ recursive: true \}/, 'installer staging must copy node-pty after npm ci')
console.log('chat installer runtime files passed')
