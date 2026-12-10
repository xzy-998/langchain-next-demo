const assert = require('node:assert/strict')
const path = require('node:path')
const os = require('node:os')
const { createAppArchiveArgs, getModernSevenZipDirectory, normalizeDefaultSetupPath, resolveInstallerExtractor, validateNsisConfig } = require('./config')

const fixtureRoot = path.join(os.tmpdir(), 'installer-path-test')
const spacedDirectory = path.join(fixtureRoot, 'Program Files (x86)', 'exe-demo').replaceAll('/', '\\')
const applicationDirectory = path.join(fixtureRoot, 'antv_x6_demo').replaceAll('/', '\\')
assert.equal(normalizeDefaultSetupPath(spacedDirectory + '\\'), spacedDirectory + '\\')
assert.equal(normalizeDefaultSetupPath(applicationDirectory + '\\', 'antv_x6_demo'), applicationDirectory + '\\')
assert.equal(normalizeDefaultSetupPath(applicationDirectory, 'antv_x6_demo'), applicationDirectory + '\\')
assert.equal(normalizeDefaultSetupPath(''), '')

const config = validateNsisConfig({
  template: 'demo1',
  productName: 'antv_x6_demo',
  outputName: 'antv_x6_demo_Setup.exe',
  version: '1.0.0.0',
  defaultSetupPath: spacedDirectory + '\\'
})
assert.equal(config.defaultSetupPath, spacedDirectory + '\\')
assert.equal(config.updateFeedUrl, '')
assert.equal(validateNsisConfig({
  template: 'demo1',
  productName: 'demo',
  outputName: 'demo.exe',
  version: '1.0.12',
  updateFeedUrl: 'https://cdn.example.com/updates'
}).updateFeedUrl, 'https://cdn.example.com/updates/')
assert.throws(() => validateNsisConfig({
  template: 'demo1',
  productName: 'demo',
  outputName: 'demo.exe',
  version: '1.0.12',
  updateFeedUrl: 'gitee.com/foo'
}), /http 或 https/)
// 分块并行压缩参数只在确认内嵌新版解压器时启用；默认参数保持固实压缩控制体积。
assert.deepEqual(
  createAppArchiveArgs('C:\\out\\app.7z', 'C:\\app', { parallelExtract: true }),
  ['a', '-t7z', '-sccUTF-8', 'C:\\out\\app.7z', 'C:\\app\\*', '-r', '-ms=off', '-mx=7', '-md=16m'],
  '并行解压参数应使用分块存储并提高压缩等级'
)
assert.ok(createAppArchiveArgs('C:\\out\\app.7z', 'C:\\app').includes('-mx=5'), '默认参数保持固实压缩')
assert.ok(!createAppArchiveArgs('C:\\out\\app.7z', 'C:\\app').includes('-ms=off'), '默认参数不得分块')

// 工具链内置了新版 7-Zip，按目标位数选择解压器；缺失目录时回退旧版且不启用并行压缩。
const x64Extractor = resolveInstallerExtractor({ windowsArch: 'x64' })
assert.equal(x64Extractor.modern, true, '工具链应提供新版 x64 解压器')
assert.ok(x64Extractor.directory.includes(path.join('7z-modern', 'x64')), 'x64 目标应选择新版解压器目录')
const ia32Extractor = resolveInstallerExtractor({ windowsArch: 'ia32' })
assert.equal(ia32Extractor.bitness, 'x86', '32 位目标应使用 x86 解压器')
assert.ok(ia32Extractor.directory.includes(path.join('7z-modern', 'x86')), '32 位目标应选择 x86 目录')
const legacyContext = { isPackaged: false, resourcesPath: '', appRoot: path.join(os.tmpdir(), 'missing-toolchain-root') }
const legacyExtractor = resolveInstallerExtractor({ windowsArch: 'x64' }, legacyContext)
assert.equal(legacyExtractor.modern, false, '缺失新版解压器时应回退旧版')
assert.equal(legacyExtractor.directory, path.join(legacyContext.appRoot, 'UnitySetupSkinNSIS-demo1'))
assert.equal(getModernSevenZipDirectory('x64', legacyContext), '', '缺失时不得返回不存在的新版目录')

console.log('nsis/config.test.js ok')
