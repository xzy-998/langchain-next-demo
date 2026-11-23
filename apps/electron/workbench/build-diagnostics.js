const fsp = require('node:fs').promises
const path = require('node:path')
const { mapRuntimePlatform } = require('./host-platform')
const { WIN7_ELECTRON_VERSION, isWin7Runtime } = require('../nsis/windows-runtime')
const { parseFrontendBuildCommand, resolveFrontendBuildCommand } = require('../nsis/frontend-build-command')
const { resolveNativeBuilderTool } = require('./platform-adapters')

// 创建统一格式的诊断项。
function createDiagnosticItem (id, status, title, actual, suggestion = '', file = '') {
  return { id, status, title, actual, suggestion, file }
}

// 汇总诊断项并返回整体状态。
function summarizeDiagnostics (items) {
  const status = items.some((item) => item.status === 'blocked')
    ? 'blocked'
    : items.some((item) => item.status === 'warning' || item.status === 'unavailable')
      ? 'warning'
      : 'passed'
  return { status, items, checkedAt: new Date().toISOString() }
}

// 检查目标平台是否与当前系统具备的实际构建能力一致。
function diagnosePlatform (targetPlatform, runtimePlatform) {
  if (!targetPlatform || mapRuntimePlatform(runtimePlatform) === targetPlatform) {
    return createDiagnosticItem('platform-toolchain', 'passed', '平台工具链', runtimePlatform)
  }
  return createDiagnosticItem(
    'platform-toolchain',
    'blocked',
    '平台工具链',
    `当前系统 ${runtimePlatform} 无法实际构建 ${targetPlatform}`,
    '请在对应系统或 CI 节点执行构建'
  )
}

// 执行项目与构建方案的通用构建前诊断。
async function runDiagnostics (project, profile = {}, runtime = {}) {
  const items = []
  const stat = await fsp.stat(project?.root || '').catch(() => null)
  items.push(createDiagnosticItem(
    'project-directory',
    stat?.isDirectory() ? 'passed' : 'blocked',
    '项目目录',
    project?.root || '未配置',
    stat ? '' : '重新选择有效项目目录',
    project?.root || ''
  ))

  const packageFile = project?.root ? path.join(project.root, 'package.json') : ''
  const packageStat = packageFile ? await fsp.stat(packageFile).catch(() => null) : null
  items.push(createDiagnosticItem(
    'package-file',
    packageStat?.isFile() ? 'passed' : 'blocked',
    '项目配置',
    packageFile || '未配置',
    packageStat ? '' : '项目根目录必须包含 package.json',
    packageFile
  ))

  const noFrontendBuild = profile.standalonePackage || (project?.electronNative && !profile.buildCommand)
  const buildCommand = noFrontendBuild ? '' : resolveFrontendBuildCommand(profile.buildCommand)
  // 以当前项目实际声明的脚本为准，缺失或无效命令在安装依赖前直接阻断。
  let buildCommandError = ''
  try {
    if (!noFrontendBuild) {
      const parsed = parseFrontendBuildCommand(buildCommand)
      const packageConfig = JSON.parse(await fsp.readFile(packageFile, 'utf8'))
      if (typeof packageConfig.scripts?.[parsed.script] !== 'string' || !packageConfig.scripts[parsed.script].trim()) {
        buildCommandError = `package.json 中没有可执行脚本 ${parsed.script}，请重新选择页面构建命令`
      }
    }
  } catch (error) {
    buildCommandError = error.message
  }
  items.push(createDiagnosticItem(
    'build-command',
    buildCommandError ? 'blocked' : 'passed',
    '业务构建命令',
    profile.standalonePackage ? '由独立打包脚本构建前后端' : noFrontendBuild ? '原生 Electron 应用无需前端构建' : buildCommand,
    buildCommandError || (noFrontendBuild || String(profile.buildCommand || '').trim() ? '' : '未填写时执行 npm run build')
  ))

  const desktopRequired = profile.packageDesktop !== false && (profile.standalonePackage || project?.projectKind === 'desktop')
  const packager = profile.packager || project?.packager
  items.push(createDiagnosticItem(
    'desktop-packager',
    !desktopRequired || packager ? 'passed' : 'blocked',
    '桌面打包器',
    packager || (desktopRequired ? '未识别' : '仅业务构建'),
    desktopRequired && !packager ? '配置 Electron Builder、Forge 或 Windows NSIS' : ''
  ))

  if (desktopRequired && project.electronNative) {
    try {
      items.push(createDiagnosticItem('native-builder-tool', 'passed', '原生 Electron 打包工具', resolveNativeBuilderTool(project.root, runtime.nativeBuilderOptions)))
    } catch (error) {
      items.push(createDiagnosticItem('native-builder-tool', 'blocked', '原生 Electron 打包工具', error.message, '在项目安装 electron-builder 后重试'))
    }
  }

  if (profile.packager === 'nsis' && profile.targetPlatform === 'win') {
    const runtimeFiles = ['electron/main.js', 'electron/preload.js', 'electron/auto-update.js', 'electron/update-config.js']
    const missingRuntimeFiles = []
    for (const relativeFile of runtimeFiles) {
      if (!await fsp.stat(path.join(project.root, relativeFile)).catch(() => null)) missingRuntimeFiles.push(relativeFile)
    }
    const injectSource = path.join(__dirname, '..', 'injected-runtime', 'vue-userList', 'electron', 'main.js')
    const canInject = Boolean(await fsp.stat(injectSource).catch(() => null))
    const runtimeReady = missingRuntimeFiles.length === 0
    items.push(createDiagnosticItem(
      'nsis-runtime-files',
      runtimeReady ? 'passed' : (canInject ? 'warning' : 'blocked'),
      'NSIS 业务运行文件',
      runtimeReady
        ? 'Electron 运行文件完整'
        : (canInject
          ? `构建时将临时注入（缺少：${missingRuntimeFiles.join('、')}）`
          : `缺少：${missingRuntimeFiles.join('、')}`),
      runtimeReady
        ? ''
        : (canInject
          ? 'Vue 项目可由工作台在打包时注入 Electron 运行文件，不需要事先改业务仓库'
          : '当前 NSIS 可视化流程需要项目提供 electron 目录中的主进程、预加载与更新文件'),
      path.join(project.root, 'electron')
    ))
  }
  if ((profile.packager === 'nsis' || profile.standalonePackage) && profile.targetPlatform === 'win' && isWin7Runtime(profile.nsisConfig || profile)) {
    items.push(createDiagnosticItem(
      'windows-7-runtime',
      'warning',
      'Windows 7 兼容通道',
      `业务包将使用 Electron ${WIN7_ELECTRON_VERSION}，产物目录与 Windows 10 包分开`,
      '目标电脑需已安装 KB4474419（SHA-256）和 KB2999226（Universal CRT）。该通道已无官方安全更新。'
    ))
  }

  const version = String(profile.version || project?.version || '')
  items.push(createDiagnosticItem(
    'product-version',
    /^\d+\.\d+\.\d+(?:\.\d+)?$/.test(version) ? 'passed' : 'blocked',
    '产品版本',
    version || '未配置',
    '使用三段或四段数字版本号'
  ))

  const certificatePath = profile.nsisConfig?.signCertificatePath || process.env.WINDOWS_CERTIFICATE_FILE || process.env.CSC_LINK || ''
  if (certificatePath) {
    const certStat = await fsp.stat(certificatePath).catch(() => null)
    items.push(createDiagnosticItem(
      'code-sign-certificate',
      certStat?.isFile() ? 'passed' : 'blocked',
      '代码签名证书',
      certificatePath,
      certStat ? '' : '签名证书路径无效，请重新选择 PFX/P12 或检查 WINDOWS_CERTIFICATE_FILE'
    ))
  } else if (profile.signaturePolicy === 'blocked' && profile.targetPlatform === 'win') {
    items.push(createDiagnosticItem(
      'code-sign-certificate',
      'warning',
      '代码签名证书',
      '未配置',
      '当前签名策略为阻断，生成安装包前请选择证书或设置 WINDOWS_CERTIFICATE_FILE'
    ))
  }

  items.push(diagnosePlatform(profile.targetPlatform, runtime.platform || process.platform))

  const packageManager = profile.packageManager || project?.packageManager || ''
  items.push(createDiagnosticItem(
    'package-manager',
    packageManager ? 'passed' : 'warning',
    '包管理器',
    packageManager || '未识别',
    packageManager ? '' : '选择与锁文件一致的包管理器'
  ))
  return summarizeDiagnostics(items)
}

module.exports = {
  createDiagnosticItem,
  runDiagnostics,
  summarizeDiagnostics
}
