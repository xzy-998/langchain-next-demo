const fs = require('node:fs/promises')
const path = require('node:path')

const archNames = {
  0: 'ia32',
  1: 'x64',
  2: 'armv7l',
  3: 'arm64',
  4: 'universal'
}

// 统计目录中的文件总字节数，目录不存在时返回零。
async function getDirectorySize (directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true }).catch(() => [])
  let total = 0
  for (const entry of entries) {
    const target = path.join(directory, entry.name)
    total += entry.isDirectory() ? await getDirectorySize(target) : Number((await fs.stat(target)).size || 0)
  }
  return total
}

// 将 electron-builder 架构值转换为 node-pty 预编译目录使用的名称。
function normalizeArch (arch) {
  return archNames[arch] || String(arch || '')
}

// 只在临时打包目录保留目标平台和架构的 node-pty 预编译文件。
async function pruneNativePrebuilds (appDirectory, platform, arch) {
  const prebuildsRoot = path.join(appDirectory, 'resources', 'app.asar.unpacked', 'node_modules', 'node-pty', 'prebuilds')
  const entries = await fs.readdir(prebuildsRoot, { withFileTypes: true }).catch(() => [])
  const targetName = `${platform}-${normalizeArch(arch)}`
  let removedDirectories = 0
  let removedBytes = 0
  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name === targetName) continue
    const target = path.join(prebuildsRoot, entry.name)
    removedBytes += await getDirectorySize(target)
    await fs.rm(target, { recursive: true, force: true })
    removedDirectories += 1
  }
  return { kept: targetName, removedBytes, removedDirectories }
}

// 返回当前平台打包后的 Electron 主程序路径。
function resolveElectronExecutable (context) {
  const productName = context.packager.appInfo.productFilename
  if (context.electronPlatformName === 'darwin') {
    return path.join(context.appOutDir, `${productName}.app`, 'Contents', 'MacOS', productName)
  }
  if (context.electronPlatformName === 'win32') return path.join(context.appOutDir, `${productName}.exe`)
  return path.join(context.appOutDir, context.packager.executableName || productName)
}

// 返回打包后应用资源目录：macOS 位于 .app 包内部，其他平台直接在输出目录。
function resolveAppResourcesDirectory (appOutDir, platform, productName) {
  if (platform === 'darwin') return path.join(appOutDir, `${productName}.app`, 'Contents', 'Resources')
  return path.join(appOutDir, 'resources')
}

// 在签名前校验后端随包资源、写入 Electron Fuse 并裁剪非目标架构的原生模块。
async function afterPack (context) {
  const executable = resolveElectronExecutable(context)
  const resources = context.electronPlatformName === 'darwin'
    ? path.resolve(path.dirname(executable), '../Resources')
    : path.join(context.appOutDir, 'resources')
  await Promise.all(['dist/main.js', 'node_modules/@nestjs/core/package.json'].map(async file => {
    try { await fs.access(path.join(resources, 'nest-backend', file)) }
    catch (error) { throw new Error(`安装包缺少动漫后端资源 ${file}，请通过 npm run build 打包`, { cause: error }) }
  }))
  const { flipFuses, FuseVersion, FuseV1Options } = await import('@electron/fuses')
  await flipFuses(executable, {
    version: FuseVersion.V1,
    resetAdHocDarwinSignature: context.electronPlatformName === 'darwin' && normalizeArch(context.arch) === 'arm64',
    strictlyRequireAllFuses: true,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableCookieEncryption]: true,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false,
    [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
    [FuseV1Options.OnlyLoadAppFromAsar]: true,
    // 标准 Electron 发行版不含独立浏览器快照，使用随包提供的通用快照完成启动。
    [FuseV1Options.LoadBrowserProcessSpecificV8Snapshot]: false,
    [FuseV1Options.GrantFileProtocolExtraPrivileges]: false,
    [FuseV1Options.WasmTrapHandlers]: true
  })
  const resourcesDirectory = resolveAppResourcesDirectory(context.appOutDir, context.electronPlatformName, context.packager.appInfo.productFilename)
  const result = await pruneNativePrebuilds(resourcesDirectory, context.electronPlatformName, context.arch)
  console.log(`[体积优化] 已保留 ${result.kept}，删除 ${result.removedDirectories} 个非目标架构目录，减少 ${(result.removedBytes / 1024 / 1024).toFixed(2)} MB`)
}

module.exports = afterPack
module.exports.afterPack = afterPack
module.exports.normalizeArch = normalizeArch
module.exports.pruneNativePrebuilds = pruneNativePrebuilds
module.exports.resolveAppResourcesDirectory = resolveAppResourcesDirectory
module.exports.resolveElectronExecutable = resolveElectronExecutable
