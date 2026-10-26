const assert = require('node:assert/strict')
const path = require('node:path')
const os = require('node:os')
const { normalizeDefaultSetupPath, validateNsisConfig } = require('./config')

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
console.log('nsis/config.test.js ok')
