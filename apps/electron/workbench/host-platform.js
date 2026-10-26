const os = require('node:os')

const runtimePlatformMap = { win32: 'win', darwin: 'mac', linux: 'linux' }
const platformLabels = { win: 'Windows', mac: 'macOS', linux: 'Linux' }

// 将 Node / 浏览器平台字符串映射为工作台目标平台。
function mapRuntimePlatform (value) {
  const text = String(value || '').toLowerCase()
  if (runtimePlatformMap[text]) return runtimePlatformMap[text]
  if (text.includes('darwin') || text.includes('mac')) return 'mac'
  if (text.includes('linux')) return 'linux'
  if (text.includes('win')) return 'win'
  return 'win'
}

function getPlatformLabel (platform) {
  return platformLabels[platform] || String(platform || '')
}

function readOsRelease (osModule = os) {
  try {
    return String(osModule.release?.() || '')
  } catch {
    return ''
  }
}

function readOsVersion (osModule = os) {
  try {
    if (typeof osModule.version === 'function') {
      const version = osModule.version()
      if (version) return String(version)
    }
  } catch {}
  return readOsRelease(osModule)
}

// 读取当前系统平台、架构和版本，供界面默认选择目标平台。
function inspectHost (runtime = process, osModule = os) {
  const runtimePlatform = runtime.platform
  const targetPlatform = mapRuntimePlatform(runtimePlatform)
  const osRelease = readOsRelease(osModule)
  const osVersion = readOsVersion(osModule) || osRelease
  return {
    runtimePlatform,
    targetPlatform,
    arch: runtime.arch || '',
    osRelease,
    osVersion,
    label: getPlatformLabel(targetPlatform)
  }
}

function isNativeTarget (targetPlatform, runtimePlatform = process.platform) {
  return mapRuntimePlatform(runtimePlatform) === targetPlatform
}

function shouldConfirmPlatformSwitch (nextPlatform, hostPlatform) {
  return nextPlatform !== hostPlatform
}

function formatHostSummary (host) {
  const version = String(host?.osVersion || host?.osRelease || '').trim()
  const label = host?.label || getPlatformLabel(host?.targetPlatform)
  if (!version) return label
  if (version.toLowerCase().includes(String(label || '').toLowerCase()) || /windows|macos|mac os|darwin/i.test(version)) return version
  return `${label} ${version}`
}

function createUnsupportedSwitchMessage (targetPlatform, host) {
  const targetLabel = getPlatformLabel(targetPlatform)
  const hostSummary = formatHostSummary(host)
  return `当前系统为 ${hostSummary}，无法实际构建 ${targetLabel}。确认后仍会切换目标平台，但本机构建可能失败。`
}

module.exports = {
  createUnsupportedSwitchMessage,
  formatHostSummary,
  getPlatformLabel,
  inspectHost,
  isNativeTarget,
  mapRuntimePlatform,
  shouldConfirmPlatformSwitch,
  platformLabels,
  runtimePlatformMap
}
