const assert = require('assert')
const {
  createUnsupportedSwitchMessage,
  formatHostSummary,
  getPlatformLabel,
  inspectHost,
  isNativeTarget,
  mapRuntimePlatform,
  shouldConfirmPlatformSwitch
} = require('./host-platform')

assert.strictEqual(mapRuntimePlatform('win32'), 'win')
assert.strictEqual(mapRuntimePlatform('darwin'), 'mac')
assert.strictEqual(mapRuntimePlatform('linux'), 'linux')
assert.strictEqual(mapRuntimePlatform('Win32'), 'win')
assert.strictEqual(mapRuntimePlatform('MacIntel'), 'mac')
assert.strictEqual(mapRuntimePlatform('Linux x86_64'), 'linux')
assert.strictEqual(mapRuntimePlatform(''), 'win')
assert.strictEqual(getPlatformLabel('mac'), 'macOS')
assert.ok(isNativeTarget('win', 'win32'))
assert.ok(isNativeTarget('mac', 'darwin'))
assert.ok(!isNativeTarget('mac', 'win32'))
assert.ok(!isNativeTarget('linux', 'darwin'))
assert.strictEqual(shouldConfirmPlatformSwitch('mac', 'win'), true)
assert.strictEqual(shouldConfirmPlatformSwitch('win', 'win'), false)

const windowsHost = inspectHost(
  { platform: 'win32', arch: 'x64' },
  { version: () => 'Windows 11 Pro', release: () => '10.0.22631' }
)
assert.strictEqual(windowsHost.targetPlatform, 'win')
assert.strictEqual(windowsHost.osVersion, 'Windows 11 Pro')
assert.strictEqual(windowsHost.osRelease, '10.0.22631')
assert.strictEqual(formatHostSummary(windowsHost), 'Windows 11 Pro')

const linuxHost = inspectHost(
  { platform: 'linux', arch: 'x64' },
  { version: () => { throw new Error('unsupported') }, release: () => '6.8.0-40-generic' }
)
assert.strictEqual(linuxHost.targetPlatform, 'linux')
assert.strictEqual(linuxHost.osVersion, '6.8.0-40-generic')
assert.strictEqual(formatHostSummary(linuxHost), 'Linux 6.8.0-40-generic')
assert.strictEqual(formatHostSummary({ label: 'Windows', osVersion: '10.0.22631', targetPlatform: 'win' }), 'Windows 10.0.22631')

const live = inspectHost()
assert.ok(['win', 'mac', 'linux'].includes(live.targetPlatform))
assert.ok(live.label)

const message = createUnsupportedSwitchMessage('mac', windowsHost)
assert.match(message, /Windows 11 Pro/)
assert.match(message, /macOS/)
assert.match(message, /仍会切换目标平台/)

console.log('host-platform.test.js passed')
