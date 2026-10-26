const fsp = require('node:fs').promises
const path = require('node:path')
const { execFile } = require('node:child_process')
const { runCommandStep } = require('./build-runner')
const { prepareProjectDependencies } = require('./project-mutation-guard')

const packageManagers = new Set(['npm', 'cnpm', 'pnpm', 'yarn'])
const lockFiles = [
  { file: 'package-lock.json', manager: 'npm' },
  { file: 'pnpm-lock.yaml', manager: 'pnpm' },
  { file: 'yarn.lock', manager: 'yarn' },
  { file: 'cnpm-lock.yaml', manager: 'cnpm' }
]
const defaultRegistry = 'https://registry.npmjs.org/'

// 读取 JSON 文件，文件不存在或内容无效时返回空值。
async function readJson (filePath) {
  try {
    return JSON.parse(await fsp.readFile(filePath, 'utf8'))
  } catch {
    return null
  }
}

// 执行 esbuild 二进制并读取其实际版本号。
function readBinaryVersion (binaryPath) {
  return new Promise((resolve) => {
    execFile(binaryPath, ['--version'], { windowsHide: true, timeout: 5000 }, (error, stdout) => {
      resolve(error ? '' : String(stdout || '').trim())
    })
  })
}

// 根据当前系统和 esbuild 声明的可选依赖确定本机二进制包名。
function resolveEsbuildPackageName (packageConfig, platform, arch) {
  const expected = `@esbuild/${platform}-${arch}`
  return Object.keys(packageConfig?.optionalDependencies || {}).find((name) => name === expected) || expected
}

// 按 esbuild 自身的模块查找顺序解析真正会被启动的本机二进制。
async function resolveEsbuildBinaryPath (esbuildRoot, projectRoot, binaryPackageName, platform) {
  const subpath = platform === 'win32' ? 'esbuild.exe' : path.join('bin', 'esbuild')
  const shadowBinaryPath = path.join(esbuildRoot, 'node_modules', ...binaryPackageName.split('/'), subpath)
  if (await fsp.stat(shadowBinaryPath).catch(() => null)) return shadowBinaryPath
  try {
    return require.resolve(`${binaryPackageName}/${subpath.replace(/\\/g, '/')}`, { paths: [path.join(esbuildRoot, 'lib'), projectRoot] })
  } catch {
    return ''
  }
}

// 判断当前二进制是否被 esbuild 包内部遗留的嵌套依赖遮蔽。
function isShadowedEsbuildBinary (esbuildRoot, binaryPath) {
  const shadowRoot = path.resolve(esbuildRoot, 'node_modules')
  const resolvedBinary = path.resolve(binaryPath || '')
  return resolvedBinary.startsWith(`${shadowRoot}${path.sep}`)
}

// 检查外部项目中 esbuild JavaScript 主包与本机二进制是否一致。
async function inspectEsbuildInstallation (projectRoot, runtime = {}) {
  const platform = runtime.platform || process.platform
  const arch = runtime.arch || process.arch
  let hostPackagePath = ''
  try {
    hostPackagePath = require.resolve('esbuild/package.json', { paths: [projectRoot] })
  } catch {
    return { status: 'not-installed', hostVersion: '', binaryVersion: '', binaryPath: '' }
  }

  const hostPackage = await readJson(hostPackagePath)
  const hostVersion = String(hostPackage?.version || '')
  const binaryPackageName = resolveEsbuildPackageName(hostPackage, platform, arch)
  const esbuildRoot = path.dirname(hostPackagePath)
  const binaryPath = await resolveEsbuildBinaryPath(esbuildRoot, projectRoot, binaryPackageName, platform)
  if (!binaryPath) return { status: 'missing', hostVersion, binaryVersion: '', binaryPath: '', binaryPackageName, esbuildRoot, shadowed: false }
  const versionReader = runtime.readBinaryVersion || readBinaryVersion
  const binaryVersion = await versionReader(binaryPath)
  return {
    status: hostVersion && hostVersion === binaryVersion ? 'ready' : 'mismatch',
    hostVersion,
    binaryVersion,
    binaryPath,
    binaryPackageName,
    esbuildRoot,
    shadowed: isShadowedEsbuildBinary(esbuildRoot, binaryPath)
  }
}

// 返回不会拼接用户输入的 esbuild 修复命令。
function createEsbuildRepairCommand (packageManager) {
  const manager = packageManagers.has(packageManager) ? packageManager : 'npm'
  const command = process.platform === 'win32' ? `${manager}.cmd` : manager
  return manager === 'yarn'
    ? { command, args: ['install', '--force'] }
    : { command, args: ['rebuild', 'esbuild'] }
}

// 删除仅位于 esbuild 包内部且版本错误的遮蔽二进制目录。
async function removeShadowedEsbuildBinary (report) {
  if (!report?.shadowed || !report.esbuildRoot || !report.binaryPackageName) return false
  const packageRoot = path.resolve(report.esbuildRoot, 'node_modules', ...report.binaryPackageName.split('/'))
  const binaryRoot = process.platform === 'win32'
    ? path.dirname(path.resolve(report.binaryPath))
    : path.dirname(path.dirname(path.resolve(report.binaryPath)))
  if (packageRoot !== binaryRoot) throw new Error(`拒绝清理无法确认的 esbuild 嵌套目录：${binaryRoot}`)
  await fsp.rm(packageRoot, { recursive: true, force: true })
  return true
}

// 按项目锁文件重新确认包管理器，避免旧项目档案把 npm 项目误判成 Yarn。
async function resolvePackageManager (projectRoot, configuredManager) {
  const configured = packageManagers.has(configuredManager) ? configuredManager : ''
  if (await fsp.stat(path.join(projectRoot, 'package-lock.json')).catch(() => null)) return 'npm'
  const configuredLock = lockFiles.find((item) => item.manager === configured)
  if (configuredLock && await fsp.stat(path.join(projectRoot, configuredLock.file)).catch(() => null)) return configured
  for (const lockFile of lockFiles) {
    if (await fsp.stat(path.join(projectRoot, lockFile.file)).catch(() => null)) return lockFile.manager
  }
  return configured || 'npm'
}

// 生成带有明确仓库地址的依赖安装命令，避免继承失效的全局镜像配置。
function createInstallCommand (packageManager, options = {}) {
  const manager = packageManagers.has(packageManager) ? packageManager : 'npm'
  const command = process.platform === 'win32' ? `${manager}.cmd` : manager
  const args = manager === 'yarn'
    ? ['install']
    : manager === 'pnpm'
      ? ['install']
      : ['install', '--legacy-peer-deps', '--ignore-scripts']
  const registry = String(options.registry || '').trim()
  if (registry) args.push(`--registry=${registry}`)
  return { command, args }
}

// 按官方源优先、原配置源兜底生成安装尝试列表。
function createInstallCommands (packageManager) {
  const configuredRegistry = process.env.npm_config_registry || process.env.NPM_CONFIG_REGISTRY || ''
  const registries = [defaultRegistry]
  if (configuredRegistry && configuredRegistry !== defaultRegistry) registries.push(configuredRegistry)
  return registries.map((registry) => createInstallCommand(packageManager, { registry }))
}

function createRebuildCommand (packageManager) {
  const manager = packageManagers.has(packageManager) ? packageManager : 'npm'
  const command = process.platform === 'win32' ? `${manager}.cmd` : manager
  return manager === 'npm' || manager === 'cnpm'
    ? { command, args: ['rebuild', '--ignore-scripts'] }
    : { command, args: ['rebuild'] }
}

function isMissingBinLink (report) {
  return report?.status === 'broken' && String(report.missing || '').replace(/\\/g, '/').includes('node_modules/.bin')
}

function packageRootOf (id) {
  const parts = String(id || '').split('/')
  if (String(id || '').startsWith('@') && parts.length >= 2) return parts.slice(0, 2).join('/')
  return parts[0] || ''
}

async function canResolveModule (projectRoot, id) {
  const packageRoot = packageRootOf(id)
  if (!packageRoot) return false
  return Boolean(await fsp.stat(path.join(projectRoot, 'node_modules', ...packageRoot.split('/'), 'package.json')).catch(() => null))
}

function binFileNames (name) {
  return process.platform === 'win32' ? [`${name}.cmd`, name, `${name}.CMD`] : [name]
}

async function canResolveBin (projectRoot, name) {
  const binDir = path.join(projectRoot, 'node_modules', '.bin')
  for (const fileName of binFileNames(name)) {
    if (await fsp.stat(path.join(binDir, fileName)).catch(() => null)) return true
  }
  return false
}

async function inspectNodeModules (projectRoot) {
  const packageConfig = await readJson(path.join(projectRoot, 'package.json'))
  if (!packageConfig) return { status: 'no-package' }
  const nodeModules = path.join(projectRoot, 'node_modules')
  if (!await fsp.stat(nodeModules).catch(() => null)) return { status: 'missing' }
  const deps = {
    ...(packageConfig.dependencies || {}),
    ...(packageConfig.devDependencies || {})
  }
  const checks = []
  const bins = []
  if (deps.vue) checks.push('vue')
  if (deps.vite) {
    checks.push('vite')
    bins.push('vite')
  }
  if (deps['@vue/cli-service']) {
    checks.push('@vue/cli-service')
    bins.push('vue-cli-service')
  }
  if (deps['@vue/cli-shared-utils']) checks.push('@vue/cli-shared-utils')
  for (const id of checks) {
    if (!await canResolveModule(projectRoot, id)) return { status: 'broken', missing: id }
  }
  if (bins.length && !await fsp.stat(path.join(nodeModules, '.bin')).catch(() => null)) {
    return { status: 'broken', missing: 'node_modules/.bin' }
  }
  for (const name of bins) {
    if (!await canResolveBin(projectRoot, name)) return { status: 'broken', missing: `node_modules/.bin/${name}` }
  }
  return { status: 'ready' }
}

// 检查后仅在真正修改依赖前准备可撤回副本，健康依赖保持原位。
async function repairBrokenNodeModules (project, context = {}) {
  const before = await inspectNodeModules(project.root)
  if (!['missing', 'broken'].includes(before.status)) {
    return { status: 'passed', repaired: false, nodeModules: before }
  }
  await prepareProjectDependencies(project.root)
  const detail = before.missing ? `缺少 ${before.missing}` : 'node_modules 不完整'
  if (isMissingBinLink(before)) {
    context.onLog?.(`检测到业务项目依赖损坏（${detail}），正在重建命令入口后继续`)
    const packageManager = await resolvePackageManager(project.root, project.packageManager)
    const rebuild = createRebuildCommand(packageManager)
    try {
      await runCommandStep(rebuild.command, rebuild.args, {
        cwd: project.root,
        signal: context.signal,
        onChild: context.onChild,
        onLog: context.onLog
      })
      const rebuilt = await inspectNodeModules(project.root)
      if (!['missing', 'broken'].includes(rebuilt.status)) {
        context.onLog?.('业务项目命令入口已重建')
        return { status: 'passed', repaired: true, nodeModules: rebuilt }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      context.onLog?.(`重建命令入口失败，改为重新安装依赖：${message}`)
    }
  }
  context.onLog?.(`检测到业务项目依赖损坏（${detail}），正在安装后继续`)
  const packageManager = await resolvePackageManager(project.root, project.packageManager)
  context.onLog?.(`已根据项目锁文件选择包管理器：${packageManager}`)
  let lastError
  for (const [index, install] of createInstallCommands(packageManager).entries()) {
    try {
      await runCommandStep(install.command, install.args, {
        cwd: project.root,
        signal: context.signal,
        onChild: context.onChild,
        onLog: context.onLog
      })
      lastError = null
      break
    } catch (error) {
      lastError = error
      if (index === 0) context.onLog?.('npm 官方源安装失败，正在尝试项目配置源')
    }
  }
  if (lastError) throw lastError
  const after = await inspectNodeModules(project.root)
  if (['missing', 'broken'].includes(after.status)) {
    throw new Error(`依赖安装后仍不可用${after.missing ? `：缺少 ${after.missing}` : ''}`)
  }
  context.onLog?.('业务项目依赖已重新安装')
  return { status: 'passed', repaired: true, nodeModules: after }
}

// 在构建前自动修复损坏的 node_modules，以及已安装但主包与二进制版本不一致的 esbuild。
async function repairProjectDependencies (project, context = {}) {
  const modules = await repairBrokenNodeModules(project, context)
  const report = await inspectEsbuildInstallation(project.root, context.inspectOptions)
  if (!['missing', 'mismatch'].includes(report.status)) {
    return { status: 'passed', repaired: Boolean(modules.repaired), esbuild: report, nodeModules: modules.nodeModules }
  }
  await prepareProjectDependencies(project.root)

  const current = report.binaryVersion || '缺失'
  context.onLog?.(`检测到 esbuild 主包 ${report.hostVersion || '未知'} 与本机二进制 ${current} 不一致，正在自动修复`)
  if (await removeShadowedEsbuildBinary(report)) {
    const unshadowed = await inspectEsbuildInstallation(project.root, context.inspectOptions)
    if (unshadowed.status === 'ready') {
      context.onLog?.(`已清理遮蔽 esbuild 的旧二进制，当前版本 ${unshadowed.hostVersion}`)
      return { status: 'passed', repaired: true, reason: 'shadow-binary', esbuild: unshadowed }
    }
  }
  const packageManager = await resolvePackageManager(project.root, project.packageManager)
  const repair = createEsbuildRepairCommand(packageManager)
  await runCommandStep(repair.command, repair.args, {
    cwd: project.root,
    signal: context.signal,
    onChild: context.onChild,
    onLog: context.onLog
  })
  const repaired = await inspectEsbuildInstallation(project.root, context.inspectOptions)
  if (repaired.status !== 'ready') {
    throw new Error(`esbuild 自动修复后仍不可用：主包 ${repaired.hostVersion || '未知'}，二进制 ${repaired.binaryVersion || '缺失'}`)
  }
  context.onLog?.(`esbuild 已自动修复为 ${repaired.hostVersion}`)
  return { status: 'passed', repaired: true, esbuild: repaired, nodeModules: modules.nodeModules }
}

module.exports = {
  createEsbuildRepairCommand,
  createInstallCommand,
  createInstallCommands,
  createRebuildCommand,
  inspectEsbuildInstallation,
  inspectNodeModules,
  resolvePackageManager,
  repairProjectDependencies
}
