const fs = require('fs')
const fsp = fs.promises
const path = require('path')

function rawFsModule () {
  try {
    return require('original-fs')
  } catch {
    return fs
  }
}

function rawFsPromises () {
  return rawFsModule().promises
}

const { formatNsisProductVersion, normalizeBusinessVersion, copyUpdaterRuntime } = require("../workbench/update/updater-runtime")
const { materializeWindowsIcon } = require("../workbench/runtime/windows-icon")
const { getAppContext, resolveSevenZip } = require('./config')
const { runCommand } = require('./run-command')
const {
  WIN7_ELECTRON_VERSION,
  ensureWin7ElectronDist,
  ensureWin7UpdaterModules,
  isWin7Runtime,
  normalizeWindowsArch,
  normalizeWindowsRuntime
} = require('./windows-runtime')
const { getWorkspaceId, normalizeUpdateFeedUrl } = require("../workbench/update/update-feed")
const { detectDesktopApiConfig } = require('../workbench/project-path-patch')
const { applyHeaderColor } = require('../workbench/project-header-patch')

function getHostRuntimeUnusedResources () {
  return [
    'app.asar',
    'app.asar.unpacked',
    'default_app.asar',
    'default_app.asar.unpacked',
    'app-update.yml',
    'elevate.exe',
    'nsis-runtime',
    'nsis-templates',
    'vue-userlist-runtime',
    'vue-userlist-dist',
    '微信多开.bat'
  ]
}

// Electron 会把 .asar 当成虚拟目录。复制/删除运行时必须走 original-fs，否则会写出坏包并报 Invalid package。
async function copyUnpackedElectronRuntime (runtimeRoot, sourceDir, unusedResources = []) {
  const disk = rawFsPromises()
  await disk.cp(runtimeRoot, sourceDir, { recursive: true })
  const sourceResources = path.join(sourceDir, 'resources')
  for (const resource of unusedResources) {
    await disk.rm(path.join(sourceResources, resource), { recursive: true, force: true })
  }
  return sourceResources
}

// 列出业务更新所需的运行文件，更新包由 electron-updater 直接下载。
const getBusinessRuntimeFiles = () => {
  return ['main.js', 'preload.js', 'auto-update.js', 'update-config.js', 'update-channel.js', 'update-error.js', 'desktop-protocol.js', 'desktop-security.js']
}

function createBusinessBuilderFiles () {
  return [
    ...getBusinessRuntimeFiles(),
    'notification-identity.js',
    'app-update.yml',
    'update-feed.js',
    'package.json',
    'app.ico',
    '微信多开.bat',
    'vue-dist/**/*',
    'vue-userList/src/header.vue',
    'node_modules/**/*'
  ]
}

function getBusinessAsarUnpackFiles () {
  return ['app.ico', '微信多开.bat', 'vue-dist/**/*']
}

async function applyExecutableBranding (executablePath, config) {
  const { load } = require('resedit/cjs')
  const resedit = await load()
  const executableData = await fsp.readFile(executablePath)
  const executable = resedit.NtExecutable.from(executableData, { ignoreCert: true })
  const resources = resedit.NtExecutableResource.from(executable)
  const brandingIcon = config.resolvedAppIcon || config.appIcon || config.installIcon
  const iconFile = resedit.Data.IconFile.from(await fsp.readFile(brandingIcon))
  const iconGroups = resedit.Resource.IconGroupEntry.fromEntries(resources.entries)
  const targetGroups = iconGroups.length ? iconGroups : [{ id: 1, lang: 1033 }]
  for (const group of targetGroups) {
    resedit.Resource.IconGroupEntry.replaceIconsForResource(
      resources.entries,
      group.id,
      group.lang,
      iconFile.icons.map((icon) => icon.data)
    )
  }

  const versionItems = resedit.Resource.VersionInfo.fromEntries(resources.entries)
  for (const versionItem of versionItems) {
    versionItem.setFileVersion(formatNsisProductVersion(config.version))
    versionItem.setProductVersion(formatNsisProductVersion(config.version))
    const languages = versionItem.getAllLanguagesForStringValues()
    for (const language of languages) {
      versionItem.setStringValues(language, {
        CompanyName: config.publisher || config.productName,
        FileDescription: config.productName,
        InternalName: config.productName,
        LegalCopyright: config.legal || '',
        OriginalFilename: `${config.productName}.exe`,
        ProductName: config.productName
      })
    }
    versionItem.outputToResourceEntries(resources.entries)
  }

  resources.outputResource(executable)
  await fsp.writeFile(executablePath, Buffer.from(executable.generate()))
}

async function ensureLocalElectronDist (appRoot, onLog, signal, onChild, config = {}) {
  if (isWin7Runtime(config)) {
    return ensureWin7ElectronDist({
      arch: config.windowsArch,
      onLog,
      signal,
      onChild,
      sevenZip: resolveSevenZip()
    })
  }
  const electronDist = path.join(appRoot, 'node_modules', 'electron', 'dist')
  const executableName = process.platform === 'win32' ? 'electron.exe' : 'electron'
  const executablePath = path.join(electronDist, executableName)
  if (await fsp.stat(executablePath).catch(() => null)) return electronDist

  const packageConfig = JSON.parse(await fsp.readFile(path.join(appRoot, 'package.json'), 'utf8'))
  const configuredVersion = packageConfig.devDependencies?.electron || packageConfig.dependencies?.electron || ''
  const version = configuredVersion.match(/\d+\.\d+\.\d+/)?.[0]
  if (!version) throw new Error('无法从 package.json 读取 Electron 版本')

  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  const electronPackage = path.join(appRoot, 'node_modules', 'electron', 'package.json')
  const npmArgs = await fsp.stat(electronPackage).catch(() => null)
    ? ['rebuild', 'electron', '--no-audit', '--no-fund']
    : ['install', `electron@${version}`, '--no-save', '--prefer-offline', '--no-audit', '--no-fund']
  const downloadSources = [
    { label: '国内镜像', env: { ELECTRON_MIRROR: 'https://npmmirror.com/mirrors/electron/' } },
    { label: '默认下载源', env: { ELECTRON_MIRROR: undefined } }
  ]

  let lastError = null
  for (const source of downloadSources) {
    onLog(`本地 Electron 不完整，正在通过${source.label}下载 ${version}`)
    try {
      await runCommand(npmCommand, npmArgs, appRoot, onLog, source.env, signal, onChild)
      if (await fsp.stat(executablePath).catch(() => null)) return electronDist
    } catch (error) {
      lastError = error
      onLog(`${source.label}下载失败，正在尝试其他来源`)
    }
  }
  throw lastError || new Error('Electron 运行时下载完成后仍未找到本地主程序')
}

async function trimLocales (sourceDir) {
  const localesPath = path.join(sourceDir, 'locales')
  const localeFiles = await fsp.readdir(localesPath).catch(() => [])
  for (const localeFile of localeFiles) {
    if (!['zh-CN.pak', 'en-US.pak'].includes(localeFile)) {
      await fsp.rm(path.join(localesPath, localeFile), { force: true })
    }
  }
}

async function prepareWin7Application (tempRoot, config, targetAppRoot, projectLabel, onLog, signal, onChild) {
  const sourceDir = path.join(tempRoot, 'electron-build', 'win-unpacked')
  const sourceResources = path.join(sourceDir, 'resources')
  const exeName = `${config.productName}.exe`
  const electronDist = await ensureWin7ElectronDist({
    arch: config.windowsArch,
    onLog,
    signal,
    onChild,
    sevenZip: resolveSevenZip()
  })
  onLog(`正在使用 Electron ${WIN7_ELECTRON_VERSION} 生成 Windows 7 运行目录`)
  await copyUnpackedElectronRuntime(electronDist, sourceDir, [
    'default_app.asar',
    'default_app.asar.unpacked'
  ])
  await trimLocales(sourceDir)
  const sourceApp = path.join(sourceResources, 'app')
  await fsp.rm(sourceApp, { recursive: true, force: true })
  await fsp.cp(targetAppRoot, sourceApp, { recursive: true })
  // 更新器默认从 resources 读取配置，应用目录内的副本供业务更新模块读取。
  await fsp.copyFile(path.join(sourceApp, 'app-update.yml'), path.join(sourceResources, 'app-update.yml'))
  const sourceExe = path.join(sourceDir, 'electron.exe')
  const targetExe = path.join(sourceDir, exeName)
  if (sourceExe !== targetExe) await fsp.rename(sourceExe, targetExe)
  await applyExecutableBranding(targetExe, config)
  onLog(`${projectLabel} Windows 7 运行目录已生成`)
  return { sourceDir, exeName }
}

async function preparePackagedApplication (tempRoot, config, targetAppRoot, projectLabel, onLog, signal, onChild) {
  if (isWin7Runtime(config)) {
    return prepareWin7Application(tempRoot, config, targetAppRoot, projectLabel, onLog, signal, onChild)
  }
  const runtimeRoot = path.dirname(process.execPath)
  const sourceDir = path.join(tempRoot, 'electron-build', 'win-unpacked')
  const sourceResources = path.join(sourceDir, 'resources')
  const sourceExeName = path.basename(process.execPath)
  const exeName = `${config.productName}.exe`

  onLog('正在复用本机 Electron 运行时')
  const disk = rawFsPromises()
  await copyUnpackedElectronRuntime(runtimeRoot, sourceDir, getHostRuntimeUnusedResources())
  await trimLocales(sourceDir)

  const sourceApp = path.join(sourceResources, 'app')
  await disk.rm(sourceApp, { recursive: true, force: true })
  await disk.cp(targetAppRoot, sourceApp, { recursive: true })
  // 更新器默认从 resources 读取配置，应用目录内的副本供业务更新模块读取。
  await disk.copyFile(path.join(sourceApp, 'app-update.yml'), path.join(sourceResources, 'app-update.yml'))

  const runtimeFiles = await disk.readdir(sourceDir, { withFileTypes: true })
  for (const file of runtimeFiles) {
    if (file.isFile() && file.name.toLowerCase().endsWith('.exe') && file.name !== sourceExeName) {
      await disk.rm(path.join(sourceDir, file.name), { force: true })
    }
  }

  const sourceExe = path.join(sourceDir, sourceExeName)
  const targetExe = path.join(sourceDir, exeName)
  if (sourceExe !== targetExe) await disk.rename(sourceExe, targetExe)
  await applyExecutableBranding(targetExe, config)
  onLog(`${projectLabel} Electron 运行目录已生成`)
  return { sourceDir, exeName }
}

// 补齐解包目录中缺失的 Electron 运行时文件，并去掉误拷进来的额外 exe。
async function repairUnpackedRuntime (sourceDir, electronDist, exeName, onLog = () => {}) {
  const distStat = await fsp.stat(electronDist).catch(() => null)
  if (!distStat?.isDirectory()) return { copied: [], removed: [] }
  const copied = []
  const removed = []
  const distFiles = await fsp.readdir(electronDist, { withFileTypes: true })
  for (const entry of distFiles) {
    if (!entry.isFile()) continue
    if (/\.exe$/i.test(entry.name)) continue
    const sourceFile = path.join(electronDist, entry.name)
    const targetFile = path.join(sourceDir, entry.name)
    const targetStat = await fsp.stat(targetFile).catch(() => null)
    if (targetStat?.isFile()) continue
    await fsp.copyFile(sourceFile, targetFile)
    copied.push(entry.name)
    onLog(`运行目录缺少 ${entry.name}，已从 Electron 运行时补齐`)
  }
  const unpackedFiles = await fsp.readdir(sourceDir, { withFileTypes: true })
  for (const entry of unpackedFiles) {
    if (!entry.isFile() || !/\.exe$/i.test(entry.name) || entry.name === exeName) continue
    await fsp.rm(path.join(sourceDir, entry.name), { force: true })
    removed.push(entry.name)
    onLog(`已移除误入运行目录的 ${entry.name}`)
  }
  return { copied, removed }
}

// 复制业务运行文件，项目未提供单个文件时改用工作台内置 Electron 运行时。
async function copyBusinessRuntimeFiles (projectRuntimeRoot, bundledRuntimeRoot, targetAppRoot, runtimeFiles = getBusinessRuntimeFiles()) {
  await fsp.mkdir(targetAppRoot, { recursive: true })
  for (const runtimeFile of runtimeFiles) {
    const projectFile = path.join(projectRuntimeRoot, runtimeFile)
    const projectStat = await fsp.stat(projectFile).catch(() => null)
    const sourceFile = projectStat?.isFile() ? projectFile : path.join(bundledRuntimeRoot, runtimeFile)
    await fsp.copyFile(sourceFile, path.join(targetAppRoot, runtimeFile))
  }
}

function loadAsar () {
  return require('@electron/asar')
}

// 更新配置只保存工作区标识，本地目录在应用运行时按当前用户解析，不绑定打包机位置。
function buildAppUpdateConfig (config) {
  const feed = normalizeUpdateFeedUrl(config.updateFeedUrl)
  const workspaceId = getWorkspaceId(config.projectRoot)
  return {
    provider: 'generic',
    url: feed.url,
    updaterCacheDirName: `${workspaceId}-updater`,
    feedKind: feed.kind,
    workspaceId,
    productKey: workspaceId,
    localUpdateDir: ''
  }
}

// 普通 Vue 页面使用注入控制栏；非 Vue 与 Uni-app 保留原生窗口按钮。
function shouldUseNativeFrame (projectRoot) {
  const packagePath = path.join(projectRoot, 'package.json')
  if (!fs.existsSync(packagePath)) return true
  const projectPackage = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
  const dependencies = {
    ...projectPackage.dependencies,
    ...projectPackage.devDependencies,
    ...projectPackage.optionalDependencies,
    ...projectPackage.peerDependencies
  }
  return Boolean(dependencies['@dcloudio/uni-app']) || !Boolean(dependencies.vue || dependencies.nuxt)
}

// 缓存重用时覆盖当前更新和桌面运行模块，确保必要文件同步到安装包。
const getPackedRuntimeOverlayFiles = (appRoot, bundledRuntimeRoot) => {
  return {
    'update-feed.js': path.join(appRoot, 'workbench', 'update', 'update-feed.js'),
    'update-config.js': path.join(bundledRuntimeRoot, 'update-config.js'),
    'auto-update.js': path.join(bundledRuntimeRoot, 'auto-update.js'),
    'update-error.js': path.join(bundledRuntimeRoot, 'update-error.js'),
    'desktop-protocol.js': path.join(bundledRuntimeRoot, 'desktop-protocol.js'),
    'desktop-security.js': path.join(bundledRuntimeRoot, 'desktop-security.js')
  }
}

async function overlayPackedRuntimeFiles (appRoot, runtimeFiles = {}) {
  const disk = rawFsPromises()
  for (const [name, source] of Object.entries(runtimeFiles)) {
    if (!source || !await statOnDisk(source)) continue
    await disk.copyFile(source, path.join(appRoot, name))
  }
}

// 缓存重用时同步工作区身份，避免遗留按名称生成的应用标识。
async function writeAppIdentityFiles (appRoot, config) {
  const disk = rawFsPromises()
  const packagePath = path.join(appRoot, 'package.json')
  const existing = JSON.parse(await disk.readFile(packagePath, 'utf8'))
  existing.version = normalizeBusinessVersion(config.version)
  existing.name = getWorkspaceId(config.projectRoot)
  existing.workspaceId = existing.name
  existing.nativeFrame = shouldUseNativeFrame(config.projectRoot)
  if (config.productName) existing.productName = config.productName
  const apiConfig = detectDesktopApiConfig(config.projectRoot)
  if (apiConfig.origin) {
    existing.apiOrigin = apiConfig.origin
    existing.apiPrefixes = apiConfig.prefixes
  }
  await disk.writeFile(packagePath, `${JSON.stringify(existing, null, 2)}\n`, 'utf8')
  const payload = buildAppUpdateConfig(config)
  await disk.writeFile(path.join(appRoot, 'app-update.yml'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
  return { version: existing.version, name: existing.name || '', feedKind: payload.feedKind }
}

async function statOnDisk (filePath) {
  return rawFsPromises().stat(filePath).catch(() => null)
}

// 更新缓存应用的身份，并同步更新器默认读取的 resources 配置。
async function writeUnpackedAppIdentity (appDir, config, options = {}) {
  const identity = await writeAppIdentityFiles(appDir, config)
  await rawFsPromises().copyFile(path.join(appDir, 'app-update.yml'), path.join(path.dirname(appDir), 'app-update.yml'))
  await overlayPackedRuntimeFiles(appDir, options.runtimeFiles)
  return identity
}

async function mergeUnpackedAsarFiles (unpackedDir, appDir) {
  const disk = rawFsPromises()
  if (!await statOnDisk(unpackedDir)) return
  await disk.cp(unpackedDir, appDir, { recursive: true })
  await disk.rm(unpackedDir, { recursive: true, force: true })
}

async function applyPackagedAppIdentity (sourceDir, config, options = {}) {
  const disk = rawFsPromises()
  const resources = path.join(sourceDir, 'resources')
  const appDir = path.join(resources, 'app')
  const asarPath = path.join(resources, 'app.asar')
  if (await statOnDisk(path.join(appDir, 'package.json'))) {
    const identity = await writeUnpackedAppIdentity(appDir, config, options)
    return { target: 'app', ...identity }
  }
  const asarStat = await statOnDisk(asarPath)
  if (!asarStat) throw new Error('缓存的运行目录中未找到应用 package.json')
  if (asarStat.isDirectory()) {
    if (!await statOnDisk(path.join(asarPath, 'package.json'))) {
      throw new Error('缓存的 app.asar 是目录，但缺少 package.json')
    }
    const identity = await writeUnpackedAppIdentity(asarPath, config, options)
    await mergeUnpackedAsarFiles(`${asarPath}.unpacked`, asarPath)
    if (!await statOnDisk(appDir)) await disk.rename(asarPath, appDir)
    return { target: 'asar-dir', ...identity }
  }
  const asar = loadAsar()
  await disk.rm(appDir, { recursive: true, force: true })
  await disk.mkdir(appDir, { recursive: true })
  asar.extractAll(asarPath, appDir)
  if (typeof asar.uncacheAll === 'function') asar.uncacheAll()
  await mergeUnpackedAsarFiles(`${asarPath}.unpacked`, appDir)
  await disk.rm(asarPath, { recursive: true, force: true })
  const identity = await writeUnpackedAppIdentity(appDir, config, options)
  if (typeof asar.uncacheAll === 'function') asar.uncacheAll()
  return { target: 'asar', ...identity }
}

// 注入业务运行时并使用工作区标识绑定应用身份。
async function injectBusinessRuntime ({
  config,
  targetAppRoot,
  targetRuntimeRoot,
  bundledRuntimeRoot,
  windowsIcon,
  appRoot,
  isPackaged,
  resourcesPath,
  onLog,
  signal,
  onChild
}) {
  await copyBusinessRuntimeFiles(targetRuntimeRoot, bundledRuntimeRoot, targetAppRoot)
  await overlayPackedRuntimeFiles(targetAppRoot, getPackedRuntimeOverlayFiles(appRoot, bundledRuntimeRoot))
  await fsp.copyFile(path.join(appRoot, 'workbench', 'notification-identity.js'), path.join(targetAppRoot, 'notification-identity.js'))
  await fsp.copyFile(windowsIcon, path.join(targetAppRoot, 'app.ico'))
  const wxScript = isPackaged
    ? path.join(resourcesPath, '微信多开.bat')
    : path.join(appRoot, '微信多开.bat')
  await fsp.copyFile(wxScript, path.join(targetAppRoot, '微信多开.bat'))

  const appName = getWorkspaceId(config.projectRoot)
  const businessVersion = normalizeBusinessVersion(config.version)
  const windowsRuntime = normalizeWindowsRuntime(config.windowsRuntime)
  const windowsArch = normalizeWindowsArch(config.windowsArch, windowsRuntime)
  const updaterSource = isWin7Runtime(config)
    ? await ensureWin7UpdaterModules({ onLog, signal, onChild })
    : path.join(appRoot, 'node_modules')
  const updaterRuntime = await copyUpdaterRuntime(
    updaterSource,
    path.join(targetAppRoot, 'node_modules')
  )
  const apiConfig = detectDesktopApiConfig(config.projectRoot)
  await fsp.writeFile(path.join(targetAppRoot, 'package.json'), JSON.stringify({
    name: appName,
    productName: config.productName,
    notificationTitle: String(config.notificationTitle || '').trim() || '通知',
    version: businessVersion,
    private: true,
    main: 'main.js',
    windowsRuntime,
    windowsArch,
    nativeFrame: shouldUseNativeFrame(config.projectRoot),
    apiOrigin: apiConfig.origin,
    apiPrefixes: apiConfig.prefixes,
    dependencies: {
      'electron-updater': updaterRuntime.version
    }
  }, null, 2), 'utf8')
  await writeAppIdentityFiles(targetAppRoot, config)
  return appName
}

async function copyProjectHeader (targetAppRoot, projectRoot, bundledHeader, useEmbeddedProject, headerColor = '') {
  const projectHeader = path.join(projectRoot, 'src', 'header.vue')
  const headerSource = useEmbeddedProject || !fs.existsSync(projectHeader) ? bundledHeader : projectHeader
  const headerTarget = path.join(targetAppRoot, 'vue-userList', 'src', 'header.vue')
  await fsp.mkdir(path.dirname(headerTarget), { recursive: true })
  // 打包配置选择了标题栏颜色时随复制写入；未选颜色保持源文件原样。
  const content = applyHeaderColor(await fsp.readFile(headerSource, 'utf8'), headerColor)
  await fsp.writeFile(headerTarget, content, 'utf8')
}

async function materializeAppIcon (config, tempRoot, appRoot) {
  const windowsIcon = await materializeWindowsIcon(config.appIcon, path.join(tempRoot, 'icons', 'app.ico'), {
    iconDirectory: path.join(appRoot, 'icon')
  })
  config.resolvedAppIcon = windowsIcon
  return windowsIcon
}

module.exports = {
  applyExecutableBranding,
  applyPackagedAppIdentity,
  buildAppUpdateConfig,
  copyBusinessRuntimeFiles,
  copyProjectHeader,
  copyUnpackedElectronRuntime,
  createBusinessBuilderFiles,
  ensureLocalElectronDist,
  getAppContext,
  getBusinessAsarUnpackFiles,
  getBusinessRuntimeFiles,
  getHostRuntimeUnusedResources,
  getPackedRuntimeOverlayFiles,
  injectBusinessRuntime,
  materializeAppIcon,
  preparePackagedApplication,
  prepareWin7Application,
  repairUnpackedRuntime,
  writeAppIdentityFiles
}
