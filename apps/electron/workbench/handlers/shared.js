const { ipcMain } = require('electron')
const { assertWorkbenchSender } = require('../ipc-guard')
const { toIpcError, toIpcSuccess } = require('../ipc-contract')
const { signingEnvironmentNames } = require('../code-signer')
const { parseFrontendBuildCommand } = require('../../nsis/frontend-build-command')

// 根据产物签名状态和策略返回通过、警告或阻断结果。
function evaluateSignatureStatus (artifacts, policy) {
  const unsafe = artifacts.some((item) => ['unsigned', 'invalid', 'unavailable'].includes(item.signature?.status))
  if (!unsafe) return 'passed'
  return policy === 'blocked' ? 'blocked' : 'warning'
}

// 用已识别项目覆盖构建关键字段；页面构建命令允许用户填写，空值回落到 npm run build。
function sanitizeBuildProfile (project, profile) {
  const parsedBuild = parseFrontendBuildCommand(profile.buildCommand)
  const allowedPackageCommands = new Set(Object.values(project.commands || {}).filter(Boolean))
  if (profile.packageCommand && !allowedPackageCommands.has(profile.packageCommand)) {
    throw new Error(`安装包构建命令未经过项目识别：${profile.packageCommand}`)
  }
  return {
    ...profile,
    packageManager: project.packageManager,
    packager: project.packager,
    buildCommand: parsedBuild.command,
    nsisConfig: profile.nsisConfig ? {
      ...profile.nsisConfig,
      packageManager: project.packageManager,
      // 页面构建与 NSIS 打包使用同一条命令，清空后不会恢复旧配置。
      buildCommand: parsedBuild.command,
      packageCommand: profile.packageCommand,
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
