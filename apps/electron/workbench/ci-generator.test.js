const assert = require('assert')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { artifactGlob, previewCiFiles } = require('./ci-generator')

const files = previewCiFiles({
  name: 'demo',
  packager: 'nsis',
  commands: { packageWin: 'npm run pack:win', packageMac: 'npm run pack:mac', packageLinux: 'npm run pack:linux' }
}, {
  packageManager: 'npm',
  packager: 'nsis',
  buildCommand: 'npm run build',
  secretEnvironmentNames: ['WINDOWS_CERTIFICATE_FILE']
})

const jenkins = files.find((file) => file.relativePath === 'Jenkinsfile')
const windows = files.find((file) => file.relativePath === 'scripts/ci/build-windows.ps1')
const publish = files.find((file) => file.relativePath === 'scripts/ci/publish-windows.ps1')
const guide = files.find((file) => file.relativePath === 'docs/jenkins-ci.md')

assert.strictEqual(artifactGlob, '.nsis-output/**/*')
assert.ok(jenkins.content.includes("artifacts: '.nsis-output/**/*'"))
assert.ok(!jenkins.content.includes('release/**/*'))
assert.ok(!jenkins.content.includes('PUBLISH'))
assert.ok(!publish)
assert.ok(windows.content.includes('.nsis-output') || windows.content.includes('ELECTRON_WORKBENCH_ROOT'))
assert.ok(windows.content.includes('ci:build:win'))
assert.ok(guide.content.includes('.nsis-output/**/*'))
assert.ok(guide.content.includes('WINDOWS_CERTIFICATE_FILE'))
assert.ok(!guide.content.includes('GITEE_ACCESS_TOKEN'))

// 实际运行生成的 PowerShell，确认原生命令失败会阻断后续步骤并向 CI 返回失败。
function assertWindowsCommandFailures () {
  if (process.platform !== 'win32') return
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ci-command-exit-'))
  const bin = path.join(root, 'bin')
  const calls = path.join(root, 'calls.txt')
  fs.mkdirSync(bin)
  fs.writeFileSync(path.join(bin, 'node.cmd'), '@echo off\r\nexit /b 0\r\n')
  fs.writeFileSync(path.join(bin, 'npm.cmd'), [
    '@echo off',
    'echo %*>>"%QA_CI_CALLS%"',
    'if "%QA_CI_FAIL_STEP%"=="install" if "%1"=="install" exit /b 23',
    'if "%QA_CI_FAIL_STEP%"=="build" if "%2"=="build" exit /b 23',
    'if "%QA_CI_FAIL_STEP%"=="package" if "%2"=="package" exit /b 23',
    'if "%QA_CI_FAIL_STEP%"=="workbench" if "%1"=="--prefix" exit /b 23',
    'exit /b 0', ''
  ].join('\r\n'))
  try {
    for (const step of ['install', 'build', 'package', 'workbench', 'success']) {
      const nsis = step === 'workbench'
      const script = previewCiFiles({ name: 'command-exit', commands: { packageWin: 'npm run package' } }, {
        packager: nsis ? 'nsis' : 'electron-builder', packageManager: 'npm', buildCommand: 'npm run build'
      }).find((file) => file.relativePath.endsWith('build-windows.ps1')).content
      const scriptPath = path.join(root, 'build.ps1')
      fs.writeFileSync(scriptPath, `\uFEFF${script}`)
      fs.rmSync(calls, { force: true })
      const env = { ...process.env }
      const pathKey = Object.keys(env).find((key) => key.toLowerCase() === 'path') || 'PATH'
      env[pathKey] = `${bin}${path.delimiter}${env[pathKey] || ''}`
      env.PATHEXT = '.COM;.EXE;.BAT;.CMD'
      env.QA_CI_CALLS = calls
      env.QA_CI_FAIL_STEP = step
      env.ELECTRON_WORKBENCH_ROOT = nsis ? root : ''
      const result = spawnSync('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-File', scriptPath], {
        cwd: root, env, encoding: 'utf8', windowsHide: true, timeout: 15000
      })
      assert.ifError(result.error)
      assert.strictEqual(result.status === 0, step === 'success', `${step} 的退出码不正确：${result.stderr}`)
      const recorded = fs.readFileSync(calls, 'utf8')
      if (step === 'install') assert.ok(!recorded.includes('run build'), '安装失败后不能继续构建')
      if (step === 'build') assert.ok(!recorded.includes('run package'), '业务构建失败后不能继续打包')
      if (step === 'success') assert.ok(recorded.includes('run package'), '正常命令仍须完整执行')
    }
  } finally {
    assert.ok(root.startsWith(path.join(os.tmpdir(), 'ci-command-exit-')))
    fs.rmSync(root, { recursive: true, force: true })
  }
}

assertWindowsCommandFailures()
console.log('ci-generator.test.js passed')
