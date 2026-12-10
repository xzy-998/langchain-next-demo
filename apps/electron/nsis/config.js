const fs = require('fs')
const fsp = fs.promises
const path = require('path')
const { normalizeBusinessVersion } = require("../workbench/update/updater-runtime")
const { normalizeUpdateFeedUrl } = require("../workbench/update/update-feed")
const { resolveActivePackDirectory } = require('../workbench/runtime-resource-manager')
const { normalizeWindowsArch, normalizeWindowsRuntime } = require('./windows-runtime')
const { isPackagedApp } = require("../workbench/runtime/runtime-mode")

const templateConfig = {
  demo1: {
    folder: 'UnitySetupSkinNSIS-demo1',
    skin: 'unitychan',
    setupFile: 'unitychan_setup.nsi',
    uiFile: 'ui_unitychan_setup.nsh',
    installIcon: 'icon.ico',
    buildMode: '7z',
    productName: 'exe-demo',
    productPathname: 'exe-demo_PC',
    installAppendPath: 'exe-demo',
    defaultSetupPath: '',
    licenseAgreementText: '《软件许可与服务条款》',
    licenseContent: '',
    publisher: 'demo',
    legal: 'demo Copyright (c) 2021',
    outputName: 'exe-demo.exe'
  },
  demo2: {
    folder: 'UnitySetupSkinNSIS-demo2',
    skin: 'nim',
    setupFile: 'nim_setup.nsi',
    uiFile: 'ui_nim_setup.nsh',
    installIcon: 'logo.ico',
    buildMode: '7z',
    productName: 'exe-demo',
    productPathname: 'NIM_PC',
    installAppendPath: 'NIM',
    defaultSetupPath: '',
    licenseAgreementText: '《软件许可与服务条款》',
    licenseContent: '',
    publisher: 'exe-demo',
    legal: 'exe-demo Copyright (c) 2015',
    outputName: 'exe-demo.exe'
  }
}

// 读取当前应用是否已打包及其源码、资源所在目录。
function getAppContext () {
  try {
    const { app } = require('electron')
    return {
      isPackaged: isPackagedApp(app),
      resourcesPath: process.resourcesPath,
      appRoot: path.join(__dirname, '..')
    }
  } catch {
    return {
      isPackaged: false,
      resourcesPath: '',
      appRoot: path.join(__dirname, '..')
    }
  }
}

// 按模板标识获取开发目录或已安装资源包中的皮肤目录。
function getTemplateRoot (template, context = getAppContext()) {
  const current = templateConfig[template]
  if (!current) throw new Error('未知的 NSIS 模板')
  const installedRoot = context.isPackaged ? resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'nsis-templates') : ''
  const root = installedRoot || (context.isPackaged ? path.join(context.resourcesPath, 'nsis-templates') : context.appRoot)
  return path.join(root, current.folder)
}

// 定位两套安装皮肤共用的 NSIS 和 7-Zip 工具目录。
function getToolRoot (context = getAppContext()) {
  // Demo 1 / Demo 2 皮肤共用这一份 NSIS 与 7-Zip 运行时，避免复制第二套工具链。
  const installedRoot = context.isPackaged ? resolveActivePackDirectory(process.env.ELECTRON_RESOURCE_PACK_ROOT || '', 'nsis-toolchain') : ''
  if (installedRoot) return installedRoot
  return context.isPackaged
    ? path.join(context.resourcesPath, 'nsis-runtime')
    : path.join(context.appRoot, 'UnitySetupSkinNSIS-demo1')
}

// 返回所有已登记安装模板的资源目录。
function getAllTemplateRoots (context = getAppContext()) {
  return Object.keys(templateConfig).map((template) => getTemplateRoot(template, context))
}

// 组合模板产品信息和资源路径，生成首次加载的安装配置。
function getDefaults (template) {
  const current = templateConfig[template]
  const root = getTemplateRoot(template)
  const skinRoot = path.join(root, 'SetupScripts', current.skin)
  return {
    template,
    buildMode: current.buildMode,
    productName: current.productName,
    notificationTitle: '通知',
    productPathname: current.productPathname,
    installAppendPath: current.installAppendPath,
    defaultSetupPath: current.defaultSetupPath,
    licenseAgreementText: current.licenseAgreementText,
    licenseContent: current.licenseContent,
    exeName: 'electron.exe',
    version: '1.0.0',
    publisher: current.publisher,
    legal: current.legal,
    outputName: current.outputName,
    sourceDir: path.join(root, 'FilesToInstall'),
    skinDir: path.join(skinRoot, 'skin'),
    licenseFile: path.join(skinRoot, 'licence.rtf'),
    installIcon: path.join(skinRoot, current.installIcon),
    uninstallIcon: path.join(skinRoot, 'uninst.ico'),
    welcomeBackground: '',
    directoryBackground: '',
    finishBackground: '',
    uninstallBackground: '',
    appIcon: '',
    signaturePolicy: 'warning',
    signCertificatePath: '',
    signTimestampUrl: '',
    windowsRuntime: 'current',
    windowsArch: 'x64',
    updateFeedUrl: '',
    buildCommand: ''
  }
}

// 确认指定目录存在且类型正确，否则按业务名称提示错误。
async function ensureDirectory (directory, label) {
  const info = await fsp.stat(directory).catch(() => null)
  if (!info || !info.isDirectory()) throw new Error(`${label}不存在或不是目录：${directory}`)
}

// 确认指定文件存在且可作为构建输入。
async function ensureFile (file, label) {
  const info = await fsp.stat(file).catch(() => null)
  if (!info || !info.isFile()) throw new Error(`${label}不存在：${file}`)
}

// 校验文件和产品名称，拒绝点号、空格组成的目录名，避免卸载清理指向 AppData 根目录。
function assertSafeFileName (fileName, label) {
  if (!fileName || /^[. ]+$/.test(fileName) || /[\\/:*?"<>|]/.test(fileName) || fileName.includes('..')) {
    throw new Error(`${label}包含非法文件名字符`)
  }
}

// 未指定路径时使用 NSIS 的系统安装目录，显式路径保留用户设置。
function normalizeDefaultSetupPath (value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  return /[\\/]$/.test(raw) ? raw : `${raw}\\`
}

// 校验安装配置并规范版本、运行时、文件名和更新地址。
function validateNsisConfig (rawConfig) {
  const config = { ...rawConfig, template: rawConfig.template || 'demo1' }
  if (!templateConfig[config.template]) throw new Error('未知的 NSIS 模板')
  assertSafeFileName(config.outputName, '安装包文件名')
  assertSafeFileName(config.productName, '产品名称')
  if (config.notificationTitle) assertSafeFileName(config.notificationTitle, '系统通知名称')
  config.notificationTitle = String(config.notificationTitle || '').trim() || '通知'
  config.windowsRuntime = normalizeWindowsRuntime(config.windowsRuntime)
  config.windowsArch = normalizeWindowsArch(config.windowsArch, config.windowsRuntime)
  normalizeBusinessVersion(config.version)
  if (!config.outputName.toLowerCase().endsWith('.exe')) config.outputName += '.exe'
  config.defaultSetupPath = normalizeDefaultSetupPath(config.defaultSetupPath)
  config.updateFeedUrl = String(config.updateFeedUrl || '').trim()
  if (config.updateFeedUrl) config.updateFeedUrl = normalizeUpdateFeedUrl(config.updateFeedUrl).url
  return config
}

// 查找本机安装的 7-Zip，未找到时使用随工具链提供的程序。
function resolveSevenZip (context = getAppContext()) {
  const bundled = path.join(getToolRoot(context), '7z.exe')
  const modern = getModernSevenZipPath('x64', context)
  const candidates = [
    ...[process.env.ProgramW6432, process.env.ProgramFiles].filter(Boolean).map((root) => path.join(root, '7-Zip', '7z.exe')),
    ...(modern ? [modern] : []),
    bundled
  ]
  return candidates.find((file) => fs.existsSync(file)) || bundled
}

// 返回工具链内置的新版 7-Zip 解压器路径；位数目录缺失时返回空值。
function getModernSevenZipPath (bitness, context = getAppContext()) {
  const directory = getModernSevenZipDirectory(bitness, context)
  return directory ? path.join(directory, '7z.exe') : ''
}

// 新版解压器随工具链一起分发，打包版与开发版都从同一相对位置读取。
function getModernSevenZipDirectory (bitness, context = getAppContext()) {
  const directory = path.join(getToolRoot(context), '7z-modern', bitness)
  return fs.existsSync(path.join(directory, '7z.exe')) && fs.existsSync(path.join(directory, '7z.dll')) ? directory : ''
}

// 选择安装包内嵌的解压器：优先新版 7-Zip（64 位系统用 x64，32 位目标用 x86），缺失时回退旧版。
// 新版解压 7z 包可多线程并行，安装速度显著快于旧版单线程解压。
function resolveInstallerExtractor (config, context = getAppContext()) {
  const bitness = (config && config.windowsArch) === 'ia32' ? 'x86' : 'x64'
  const modernDirectory = getModernSevenZipDirectory(bitness, context)
  if (modernDirectory) return { directory: modernDirectory, bitness, modern: true }
  return { directory: getToolRoot(context), bitness: 'x86', modern: false }
}

// 生成应用压缩参数，固定 UTF-8 日志避免 Windows 中文路径和错误信息乱码。
// parallelExtract 使用分块存储（非固实），配合新版解压器多线程并行解压，缩短安装时间；
// 分块会略微增大压缩包体积，因此仅在确认内嵌新版解压器时启用。
function createAppArchiveArgs (archivePath, sourceDir, options = {}) {
  if (options.parallelExtract) {
    return ['a', '-t7z', '-sccUTF-8', archivePath, path.join(sourceDir, '*'), '-r', '-ms=off', '-mx=7', '-md=16m']
  }
  return ['a', '-t7z', '-sccUTF-8', archivePath, path.join(sourceDir, '*'), '-r', '-mx=5', '-md=16m']
}

module.exports = {
  assertSafeFileName,
  createAppArchiveArgs,
  ensureDirectory,
  ensureFile,
  getAllTemplateRoots,
  getAppContext,
  getDefaults,
  getModernSevenZipDirectory,
  getModernSevenZipPath,
  getTemplateRoot,
  getToolRoot,
  normalizeDefaultSetupPath,
  resolveInstallerExtractor,
  resolveSevenZip,
  templateConfig,
  validateNsisConfig
}
