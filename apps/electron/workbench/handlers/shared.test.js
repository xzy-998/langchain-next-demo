const assert = require('node:assert/strict')
const path = require('node:path')
const os = require('node:os')
const { sanitizeBuildProfile } = require('./shared')

const project = {
  id: 'demo',
  root: path.join(os.tmpdir(), 'demo-project'),
  fingerprint: 'abc',
  packageManager: 'npm',
  packager: 'nsis',
  commands: {
    build: 'npm run build',
    package: 'npm run build:win',
    packageWin: 'npm run build:win'
  }
}

const empty = sanitizeBuildProfile(project, {
  buildCommand: '',
  packageCommand: 'npm run build:win',
  nsisConfig: { template: 'demo1', buildCommand: '', signCertificatePath: '', signTimestampUrl: '' }
})
assert.equal(empty.buildCommand, 'npm run build')
assert.equal(empty.nsisConfig.buildCommand, 'npm run build')

const custom = sanitizeBuildProfile(project, {
  buildCommand: 'pnpm run build:prod',
  packageCommand: 'npm run build:win',
  nsisConfig: { template: 'demo1', buildCommand: 'pnpm run build:prod' }
})
assert.equal(custom.buildCommand, 'pnpm run build:prod')
assert.equal(custom.nsisConfig.buildCommand, 'pnpm run build:prod')

assert.throws(
  () => sanitizeBuildProfile(project, { buildCommand: 'npm run build', packageCommand: 'npm run unknown' }),
  /安装包构建命令未经过项目识别/
)
assert.throws(
  () => sanitizeBuildProfile(project, { buildCommand: 'python build.py', packageCommand: 'npm run build:win' }),
  /只支持 npm/
)

console.log('handlers/shared.test.js passed')
