const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { runDiagnostics } = require('./build-diagnostics')

async function withTempProject (files, callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'diag-nsis-'))
  await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ name: 'demo', version: '1.0.0', scripts: { build: 'vue-cli-service build' } }, null, 2))
  for (const [relativePath, content] of Object.entries(files || {})) {
    const filePath = path.join(root, relativePath)
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, content)
  }
  try {
    return await callback(root)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

// 验证缺失构建入口会被阻断，且可注入运行时的正常项目仍按原策略通过。
async function main () {
  // 项目没有所选脚本时必须在诊断阶段阻断，不能先显示通过再进入依赖安装。
  await withTempProject({ 'package.json': JSON.stringify({ name: 'no-build', scripts: { dev: 'vite' } }) }, async (root) => {
    const report = await runDiagnostics({ root, packageManager: 'npm' }, {
      targetPlatform: 'win', version: '1.0.0', packageDesktop: false, buildCommand: 'npm run build'
    })
    assert.equal(report.status, 'blocked')
    assert.equal(report.items.find((item) => item.id === 'build-command').status, 'blocked')
  })

  await withTempProject({}, async (root) => {
    const report = await runDiagnostics(
      { root, commands: { build: 'npm run build' }, packageManager: 'npm' },
      { packager: 'nsis', targetPlatform: 'win', version: '1.0.0', packageDesktop: true }
    )
    const runtime = report.items.find((item) => item.id === 'nsis-runtime-files')
    assert.equal(report.status, 'warning', '缺少 electron 运行文件时不应阻断，工作台会临时注入')
    assert.equal(runtime.status, 'warning')
    assert.match(runtime.actual, /构建时将临时注入/)
  })

  await withTempProject({
    'electron/main.js': 'module.exports = {}',
    'electron/preload.js': 'module.exports = {}',
    'electron/auto-update.js': 'module.exports = {}',
    'electron/update-config.js': 'module.exports = {}'
  }, async (root) => {
    const report = await runDiagnostics(
      { root, commands: { build: 'npm run build' }, packageManager: 'npm' },
      { packager: 'nsis', targetPlatform: 'win', version: '1.0.0' }
    )
    const runtime = report.items.find((item) => item.id === 'nsis-runtime-files')
    assert.equal(runtime.status, 'passed')
    assert.equal(report.status, 'passed')
  })

  await withTempProject({
    'electron/main.js': 'module.exports = {}',
    'electron/preload.js': 'module.exports = {}',
    'electron/auto-update.js': 'module.exports = {}',
    'electron/update-config.js': 'module.exports = {}'
  }, async (root) => {
    const report = await runDiagnostics(
      { root, commands: {}, packageManager: 'npm' },
      { packager: 'nsis', targetPlatform: 'win', version: '1.0.0', buildCommand: '' }
    )
    const command = report.items.find((item) => item.id === 'build-command')
    assert.equal(command.status, 'passed')
    assert.equal(command.actual, 'npm run build')
  })
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
