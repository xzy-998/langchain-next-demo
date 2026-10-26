const assert = require('node:assert')
const {
  WIN7_CHROME_TARGET,
  WIN7_ELECTRON_VERSION,
  WIN7_UPDATER_VERSION,
  getWin7ElectronDownloadUrls,
  getWin7ElectronZipName,
  getWindowsOutputType,
  getWindowsUpdateDirectory,
  getWindowsUpdateUrl,
  isWin7Runtime,
  normalizeWindowsArch,
  normalizeWindowsRuntime,
  resolvePublishPlatform
} = require('./windows-runtime')

assert.strictEqual(normalizeWindowsRuntime(), 'current')
assert.strictEqual(normalizeWindowsRuntime('current'), 'current')
assert.strictEqual(normalizeWindowsRuntime('win7'), 'win7')
assert.strictEqual(normalizeWindowsArch('ia32'), 'x64')
assert.strictEqual(normalizeWindowsArch('ia32', 'win7'), 'ia32')
assert.strictEqual(normalizeWindowsArch('x64', 'win7'), 'x64')
assert.strictEqual(isWin7Runtime({}), false)
assert.strictEqual(isWin7Runtime({ windowsRuntime: 'win7' }), true)
assert.strictEqual(getWindowsOutputType({}), 'win')
assert.strictEqual(getWindowsOutputType({ windowsRuntime: 'win7' }), 'win7')
assert.strictEqual(getWindowsOutputType({ windowsRuntime: 'win7', windowsArch: 'ia32' }), 'win7-ia32')
assert.strictEqual(getWindowsUpdateDirectory({ windowsRuntime: 'win7' }), 'win7')
assert.strictEqual(getWindowsUpdateUrl('https://example.com/raw/master', { windowsRuntime: 'win7' }), 'https://example.com/raw/master/win7/')
assert.strictEqual(getWindowsUpdateUrl('https://example.com/raw/master/', { windowsRuntime: 'win7', windowsArch: 'ia32' }, 'beta'), 'https://example.com/raw/master/win7-ia32/beta/')
assert.strictEqual(resolvePublishPlatform('mac', { ELECTRON_WINDOWS_RUNTIME: 'win7' }), 'mac')
assert.strictEqual(resolvePublishPlatform('win', {}), 'win')
assert.strictEqual(resolvePublishPlatform('win', { ELECTRON_WINDOWS_RUNTIME: 'win7' }), 'win7')
assert.strictEqual(resolvePublishPlatform('win', { ELECTRON_WINDOWS_RUNTIME: 'win7', ELECTRON_WINDOWS_ARCH: 'ia32' }), 'win7-ia32')
assert.strictEqual(getWin7ElectronZipName('x64'), `electron-v${WIN7_ELECTRON_VERSION}-win32-x64.zip`)
assert.ok(getWin7ElectronDownloadUrls('x64')[0].includes(WIN7_ELECTRON_VERSION))
assert.strictEqual(WIN7_UPDATER_VERSION, '5.3.0')
assert.strictEqual(WIN7_CHROME_TARGET, 'chrome108')

const { getUpdateFeed, getUpdateUrl, getWindowsUpdateDirectory: getPackedWindowsUpdateDirectory } = require('../injected-runtime/vue-userList/electron/update-config')
assert.equal(getPackedWindowsUpdateDirectory({ windowsRuntime: 'current' }), 'win')
assert.equal(getPackedWindowsUpdateDirectory({ windowsRuntime: 'win7' }), 'win7')
assert.equal(getPackedWindowsUpdateDirectory({ windowsRuntime: 'win7', windowsArch: 'ia32' }), 'win7-ia32')
assert.equal(getUpdateFeed().kind, 'local')
assert.equal(getUpdateUrl(), 'local')

console.log('windows-runtime.test.js passed')
