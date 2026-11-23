const { ipcMain } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { assertWorkbenchSender } = require('../ipc-guard')
const { toIpcError, toIpcSuccess } = require('../ipc-contract')
const { signingEnvironmentNames } = require('../code-signer')
const { parseFrontendBuildCommand } = require('../../nsis/frontend-build-command')
const { isDesktopBuildScript } = require('../project-detector')
const { isWin7Runtime } = require('../../nsis/windows-runtime')

// 根据产物签名状态和策略返回通过、警告或阻断结果。
function evaluateSignatureStatus (artifacts, policy) {
  const unsafe = artifacts.some((item) => ['unsigned', 'invalid', 'unavailable'].includes(item.signature?.status))
  if (!unsafe) return 'passed'
  return policy === 'blocked' ? 'blocked' : 'warning'
}

// 保留原生项目明确选择的页面命令；默认缺失脚本和桌面打包入口改用已识别的准备步骤。
function resolveNativeBuildCommand (project, value) {
  if (!String(value || '').trim()) return project.commands?.build || ''
  const parsed = parseFrontendBuildCommand(value)
  const packageConfig = JSON.parse(fs.readFileSync(path.join(project.root, 'package.json'), 'utf8'))
  const scriptBody = packageConfig.scripts?.[parsed.script]
  const missingDefault = !scriptBody && parsed.script === 'build' && parsed.extraArgs.length === 0
  return missingDefault || isDesktopBuildScript(scriptBody) ? project.commands?.build || '' : parsed.command
}

// 用已识别项目覆盖关键字段；原生应用无页面脚本时跳过，网页空命令回落到 npm run build。
function sanitizeBuildProfile (project, profile) {
  if (profile.standalonePackage === true) {
    if (!project.standalonePackage || profile.targetPlatform !== 'win' || profile.buildAction === 'resources') {
      throw new Error('当前项目或平台不支持独立应用安装包')
    }
    const packageCommand = isWin7Runtime(profile.nsisConfig) ? project.commands.packageWin7 : project.commands.packageWin
    if (!packageCommand) throw new Error('项目未声明当前 Windows 通道的独立打包脚本')
    const version = profile.version || project.version
    if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('独立应用版本号必须使用三段数字')
    return {
      ...profile,
      packageManager: project.packageManager,
      packager: 'electron-builder',
      electronNative: false,
      buildCommand: '',
      packageCommand,
      version,
      projectId: project.id,
      projectRoot: project.root,
      projectFingerprint: project.fingerprint,
      secretEnvironmentNames: [...new Set([...(profile.secretEnvironmentNames || []), ...signingEnvironmentNames])]
    }
  }
  // 原生项目只运行实际识别的准备或页面脚本，没有时明确保留空值。
  const nativeBuildCommand = project.electronNative ? resolveNativeBuildCommand(project, profile.buildCommand) : profile.buildCommand
  const parsedBuild = project.electronNative && !nativeBuildCommand ? { command: '' } : parseFrontendBuildCommand(nativeBuildCommand)
  const allowedPackageCommands = new Set(Object.values(project.commands || {}).filter(Boolean))
  // 原生应用不会执行传入的桌面命令；其他项目仍严格校验识别出的命令。
  if (!project.electronNative && profile.packageCommand && !allowedPackageCommands.has(profile.packageCommand)) {
    throw new Error(`安装包构建命令未经过项目识别：${profile.packageCommand}`)
  }
  return {
    ...profile,
    packageManager: project.packageManager,
    packager: project.packager,
    electronNative: Boolean(project.electronNative),
    // 原生应用统一调用工作台 Builder，避免向 electron-packager 透传 Builder 参数。
    packageCommand: project.electronNative ? '' : profile.packageCommand,
    buildCommand: parsedBuild.command,
    nsisConfig: profile.nsisConfig ? {
      ...profile.nsisConfig,
      packageManager: project.packageManager,
      // 页面构建与 NSIS 打包使用同一条命令，清空后不会恢复旧配置。
      buildCommand: parsedBuild.command,
      packageCommand: project.electronNative ? '' : profile.packageCommand,
      packager: project.packager,
      signCertificatePath: profile.nsisConfig.signCertificatePath || '',
      signTimestampUrl: profile.nsisConfig.signTimestampUrl || ''
    } : undefined,
    secretEnvironmentNames: [...new Set([...(profile.secretEnvironmentNames || []), ...signingEnvironmentNames])],
    projectId: project.id,
    projectRoot: project.root,
    projectFingerprint: project.fingerprint
  }
}

// 提取包管理器命令中的脚本名，供构建处理器选择执行入口。
function getScriptName (command, fallback) {
  return String(command || '').match(/(?:npm|pnpm|yarn|cnpm)\s+run\s+([^\s]+)/)?.[1] || fallback
}

// 创建统一 IPC 注册器，并在配置性能观测器后记录慢调用。
function createIpcRegistrar (getWindow, options = {}) {
  const channels = []
  // 注册受来源校验和性能观测保护的 IPC 处理器，并记录待清理通道。
  const handle = (channel, callback) => {
    // 校验工作台消息来源，将处理结果或异常转换为统一 IPC 返回结构。
    const listener = async (event, ...args) => {
      try {
        assertWorkbenchSender(event, getWindow)
        return toIpcSuccess(await callback(event, ...args))
      } catch (error) {
        return { success: false, error: toIpcError(error) }
      }
    }
    ipcMain.removeHandler(channel)
    ipcMain.handle(channel, options.performance ? options.performance.wrapIpcHandler(channel, listener) : listener)
    if (!channels.includes(channel)) channels.push(channel)
  }
  // 移除本注册器创建的全部 IPC 处理器。
  const dispose = () => {
    for (const channel of channels) ipcMain.removeHandler(channel)
  }
  return { handle, dispose, channels }
}

module.exports = {
  createIpcRegistrar,
  evaluateSignatureStatus,
  getScriptName,
  sanitizeBuildProfile
}
