const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { detectProject, scanProjects } = require('./project-detector')
const { sanitizeBuildProfile } = require('./handlers/shared')

async function writePackage (directory, name) {
  await fsp.mkdir(directory, { recursive: true })
  await fsp.writeFile(path.join(directory, 'package.json'), JSON.stringify({ name, version: '1.0.0' }))
}

// 验证项目扫描边界、锁文件优先级及工作区子项目的包管理器继承。
async function main () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-scan-'))
  const demoVite = path.join(root, 'apps', 'electron', 'vue3_demo_vite')
  const ignoredNamedProject = path.join(root, 'apps', 'electron', 'dist')
  const mixedLockProject = path.join(root, 'apps', 'electron', 'mixed-lock-project')
  const nestedDependency = path.join(root, 'apps', 'electron', 'node_modules', 'vue')
  await writePackage(path.join(root, 'apps', 'electron'), 'electron-visual-workbench')
  await writePackage(demoVite, 'vue3_demo_vite')
  await writePackage(ignoredNamedProject, 'should-still-scan')
  await writePackage(mixedLockProject, 'mixed-lock-project')
  await fsp.writeFile(path.join(mixedLockProject, 'package-lock.json'), '{}')
  await fsp.writeFile(path.join(mixedLockProject, 'yarn.lock'), '')
  await writePackage(nestedDependency, 'vue')

  const projects = await scanProjects(root, { maxDepth: 5 })
  const roots = projects.map((item) => path.normalize(item.root))
  assert.ok(roots.includes(path.normalize(demoVite)), 'vue3_demo_vite 即使曾被忽略也应扫到')
  assert.ok(roots.includes(path.normalize(ignoredNamedProject)), '带 package.json 的忽略目录名仍应扫到')
  assert.ok(!roots.some((item) => item.endsWith(`${path.sep}vue`) || item.endsWith(`${path.sep}node_modules`)), '不能把 node_modules 里的依赖当成项目')

  const mixedLock = await detectProject(mixedLockProject)
  assert.equal(mixedLock.packageManager, 'npm', '同时存在 npm 与 Yarn 锁文件时应优先使用 npm')

  // 子项目没有锁文件时，应继承所属工作区的包管理器，避免误用 npm 安装 pnpm 依赖。
  const workspaceRoot = path.join(root, 'pnpm-workspace')
  const workspaceWeb = path.join(workspaceRoot, 'apps', 'web')
  await writePackage(workspaceWeb, 'workspace-web')
  await fsp.writeFile(path.join(workspaceRoot, 'package.json'), JSON.stringify({
    name: 'workspace-root', packageManager: 'pnpm@12.5.1'
  }))
  await fsp.writeFile(path.join(workspaceRoot, 'pnpm-workspace.yaml'), "packages:\n  - 'apps/*'\n")
  await fsp.writeFile(path.join(workspaceRoot, 'pnpm-lock.yaml'), '')
  const workspaceProject = await detectProject(workspaceWeb)
  assert.equal(workspaceProject.packageManager, 'pnpm', '应继承 pnpm 工作区声明')
  await fsp.writeFile(path.join(workspaceWeb, 'package-lock.json'), '{}')
  const localLockProject = await detectProject(workspaceWeb)
  assert.equal(localLockProject.packageManager, 'npm', '子项目自己的锁文件仍应优先')

  // package.json 工作区同样应继承根声明，普通上级目录则不能影响独立项目。
  const yarnRoot = path.join(root, 'yarn-workspace')
  const yarnWeb = path.join(yarnRoot, 'apps', 'web')
  await writePackage(yarnWeb, 'yarn-web')
  await fsp.writeFile(path.join(yarnRoot, 'package.json'), JSON.stringify({
    name: 'yarn-root', packageManager: 'yarn@1.22.22', workspaces: ['apps/*']
  }))
  assert.equal((await detectProject(yarnWeb)).packageManager, 'yarn')
  const independentRoot = path.join(root, 'ordinary-parent')
  const independentWeb = path.join(independentRoot, 'web')
  await writePackage(independentWeb, 'independent-web')
  await fsp.writeFile(path.join(independentRoot, 'package.json'), JSON.stringify({ packageManager: 'pnpm@12.5.1' }))
  assert.equal((await detectProject(independentWeb)).packageManager, 'npm', '普通父目录不能视为工作区')

  // 已独立建仓的项目不能继承仓库外部的工作区配置。
  const separateRepository = path.join(workspaceRoot, 'samples', 'separate-repository')
  await writePackage(separateRepository, 'separate-repository')
  await fsp.mkdir(path.join(separateRepository, '.git'))
  assert.equal((await detectProject(separateRepository)).packageManager, 'npm', '不能越过当前项目的 Git 边界')

  const named = await scanProjects(root, { maxDepth: 5, directoryName: 'vue3_demo_vite' })
  assert.equal(named.length, 1, '按目录名过滤时只应返回匹配项目')
  assert.equal(path.normalize(named[0].root), path.normalize(demoVite))

  // 只有显式选择独立模式时才改用项目脚本，Win7 使用单独的入口。
  const standaloneRoot = path.join(root, 'standalone')
  await writePackage(standaloneRoot, 'standalone')
  await fsp.writeFile(path.join(standaloneRoot, 'package.json'), JSON.stringify({
    name: 'standalone',
    version: '1.0.0',
    workbench: { standalonePackage: true },
    scripts: { build: 'vite build', 'build:win': 'node pack', 'build:win7': 'node pack --win7' }
  }))
  const standaloneProject = await detectProject(standaloneRoot)
  const profile = { targetPlatform: 'win', buildAction: 'installer', buildCommand: 'npm run build' }
  assert.equal(standaloneProject.standalonePackage, true)
  assert.equal(sanitizeBuildProfile(standaloneProject, profile).packager, '')
  const modern = sanitizeBuildProfile(standaloneProject, { ...profile, standalonePackage: true })
  assert.equal(modern.packager, 'electron-builder')
  assert.equal(modern.buildCommand, '')
  assert.equal(modern.packageCommand, 'npm run build:win')
  const win7 = sanitizeBuildProfile(standaloneProject, { ...profile, standalonePackage: true, nsisConfig: { windowsRuntime: 'win7' } })
  assert.equal(win7.packageCommand, 'npm run build:win7')
  assert.throws(() => sanitizeBuildProfile(mixedLock, { ...profile, standalonePackage: true }), /不支持独立/)

  await fsp.rm(root, { recursive: true, force: true })
  console.log('project-detector.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
