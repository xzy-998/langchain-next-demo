const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const {
  DEFAULT_FRONTEND_BUILD_COMMAND,
  parseFrontendBuildCommand,
  resolveFrontendBuildCommand,
  resolvePackageManagerCommand,
  createFrontendBuildArguments
} = require('./frontend-build-command')

assert.equal(DEFAULT_FRONTEND_BUILD_COMMAND, 'npm run build')
assert.equal(resolveFrontendBuildCommand(''), 'npm run build')
assert.equal(resolveFrontendBuildCommand('   '), 'npm run build')
assert.equal(resolveFrontendBuildCommand('pnpm run build:prod'), 'pnpm run build:prod')

assert.deepEqual(parseFrontendBuildCommand(''), {
  command: 'npm run build',
  packageManager: 'npm',
  script: 'build',
  extraArgs: []
})
assert.deepEqual(parseFrontendBuildCommand('npm run build:prod'), {
  command: 'npm run build:prod',
  packageManager: 'npm',
  script: 'build:prod',
  extraArgs: []
})
assert.deepEqual(parseFrontendBuildCommand('pnpm run build:h5'), {
  command: 'pnpm run build:h5',
  packageManager: 'pnpm',
  script: 'build:h5',
  extraArgs: []
})
assert.deepEqual(parseFrontendBuildCommand('yarn build'), {
  command: 'yarn run build',
  packageManager: 'yarn',
  script: 'build',
  extraArgs: []
})
assert.deepEqual(parseFrontendBuildCommand('build:prod'), {
  command: 'npm run build:prod',
  packageManager: 'npm',
  script: 'build:prod',
  extraArgs: []
})
assert.deepEqual(parseFrontendBuildCommand('npm run build -- --mode production'), {
  command: 'npm run build -- --mode production',
  packageManager: 'npm',
  script: 'build',
  extraArgs: ['--mode', 'production']
})
assert.deepEqual(parseFrontendBuildCommand('npm run build --mode production'), {
  command: 'npm run build -- --mode production',
  packageManager: 'npm',
  script: 'build',
  extraArgs: ['--mode', 'production']
})

// pnpm 会将 -- 原样传给脚本，构建参数必须直接放在脚本名之后。
assert.deepEqual(parseFrontendBuildCommand('pnpm run build -- --mode production'), {
  command: 'pnpm run build --mode production',
  packageManager: 'pnpm',
  script: 'build',
  extraArgs: ['--mode', 'production']
})
assert.deepEqual(createFrontendBuildArguments(parseFrontendBuildCommand('pnpm run build'), ['--outDir', '中文 空格']), ['run', 'build', '--outDir', '中文 空格'])
assert.deepEqual(createFrontendBuildArguments(parseFrontendBuildCommand('npm run build'), ['--outDir', '中文 空格']), ['run', 'build', '--', '--outDir', '中文 空格'])
assert.deepEqual(createFrontendBuildArguments(parseFrontendBuildCommand('pnpm run build')), ['run', 'build'])

assert.throws(() => parseFrontendBuildCommand('npm run build && del /s /q'), /非法字符/)
assert.throws(() => parseFrontendBuildCommand('python build.py'), /只支持 npm/)
assert.throws(() => parseFrontendBuildCommand('npm run'), /脚本名/)

// 工作区已安装的包管理器应优先于全局版本，中文和空格目录也能直接执行。
const workspaceRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'frontend-manager-'))
try {
  const projectRoot = path.join(workspaceRoot, '中文 空格', 'apps', 'web')
  const binRoot = path.join(workspaceRoot, '中文 空格', 'node_modules', '.bin')
  fs.mkdirSync(projectRoot, { recursive: true })
  fs.mkdirSync(binRoot, { recursive: true })
  const managerName = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
  const managerFile = path.join(binRoot, managerName)
  fs.writeFileSync(managerFile, process.platform === 'win32' ? '@echo off\r\necho fixture-pnpm-12\r\n' : '#!/bin/sh\necho fixture-pnpm-12\n', { mode: 0o755 })
  const resolved = resolvePackageManagerCommand('pnpm', projectRoot)
  assert.equal(path.resolve(projectRoot, resolved), managerFile, '应复用工作区中已安装的包管理器')
  const output = process.platform === 'win32'
    ? execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', resolved, '--version'], { cwd: projectRoot, windowsHide: true, encoding: 'utf8' })
    : execFileSync(resolved, ['--version'], { cwd: projectRoot, encoding: 'utf8' })
  assert.equal(output.trim(), 'fixture-pnpm-12', '含中文和空格的工作区路径应可执行')
  fs.mkdirSync(path.join(projectRoot, '.git'))
  assert.equal(resolvePackageManagerCommand('pnpm', projectRoot), managerName, '不能使用独立仓库以外的包管理器')
} finally {
  fs.rmSync(workspaceRoot, { recursive: true, force: true })
}
console.log('frontend-build-command.test.js passed')
