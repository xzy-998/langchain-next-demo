// 业务应用更新地址来自打包时写入的 app-update.yml。留空为本地更新，填写则为 http(s) 目录。
const fs = require('fs')
const path = require('path')

function loadUpdateFeedHelpers () {
  const local = path.join(__dirname, 'update-feed.js')
  if (fs.existsSync(local)) return require(local)
  return require(path.join(__dirname, "../../../workbench/update/update-feed.js"))
}

function readPackedUpdateConfig () {
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(__dirname, 'app-update.yml'), 'utf8'))
    if (parsed && typeof parsed === 'object') return parsed
  } catch {}
  return {}
}

function readWindowsRuntimeOptions () {
  try {
    const packageConfig = require('./package.json')
    return {
      windowsRuntime: packageConfig.windowsRuntime,
      windowsArch: packageConfig.windowsArch
    }
  } catch {
    return {}
  }
}

function getWindowsUpdateDirectory (options = {}) {
  if (String(options.windowsRuntime || '') !== 'win7') return 'win'
  return String(options.windowsArch || 'x64') === 'ia32' ? 'win7-ia32' : 'win7'
}

function parseVersionParts (value) {
  const text = String(value || '').trim().replace(/^v/i, '')
  if (!text) return null
  const parts = text.split('.')
  if (parts.some((part) => !/^\d+$/.test(part))) return null
  return parts.map((part) => Number(part))
}

function compareAppVersions (left, right) {
  const a = parseVersionParts(left)
  const b = parseVersionParts(right)
  if (!a || !b) return 0
  const length = Math.max(a.length, b.length)
  for (let index = 0; index < length; index += 1) {
    const av = a[index] || 0
    const bv = b[index] || 0
    if (av !== bv) return av > bv ? 1 : -1
  }
  return 0
}

// 校验更新包归属，跨工作区和缺失标识的旧包均拒绝自动更新。
function assertUpdateWorkspace (info, workspaceId = readPackedUpdateConfig().workspaceId) {
  if (!workspaceId || info?.workspaceId !== workspaceId) {
    const error = new Error('更新包与当前应用的项目工作区标识不一致或缺失，已拒绝更新。')
    error.code = 'ERR_UPDATE_WORKSPACE_MISMATCH'
    throw error
  }
}

function shouldPresentUpdate (info, currentVersion) {
  const candidate = String(info?.version || '').trim()
  if (!candidate || !String(currentVersion || '').trim()) return false
  return compareAppVersions(candidate, currentVersion) > 0
}

function resolvePackedFeed (packed = {}) {
  const url = String(packed.url || '').trim()
  if (packed.feedKind === 'local' || url === 'local' || !url) {
    return {
      kind: 'local',
      url: 'local',
      productKey: packed.productKey || '',
      localUpdateDir: packed.localUpdateDir || ''
    }
  }
  const { normalizeUpdateFeedUrl } = loadUpdateFeedHelpers()
  return {
    ...normalizeUpdateFeedUrl(url),
    productKey: packed.productKey || '',
    localUpdateDir: packed.localUpdateDir || ''
  }
}

function getUpdateFeed (options = {}) {
  const envUrl = String(process.env.ELECTRON_UPDATE_FEED_URL || process.env.UPDATE_FEED_URL || '').trim()
  if (envUrl) {
    const { normalizeUpdateFeedUrl } = loadUpdateFeedHelpers()
    return { ...normalizeUpdateFeedUrl(envUrl), productKey: '', localUpdateDir: '' }
  }
  return resolvePackedFeed(readPackedUpdateConfig())
}

function getLocalFeedVersion () {
  try {
    const feed = getUpdateFeed()
    if (feed.kind !== 'local') return null
    const { resolveLocalUpdateDirectory, readLatestYamlVersion } = loadUpdateFeedHelpers()
    return readLatestYamlVersion(resolveLocalUpdateDirectory(feed)) || null
  } catch {
    return null
  }
}

function getUpdateUrl (platform = process.platform, channel = process.env.UPDATE_CHANNEL || 'stable', options = {}) {
  return getUpdateFeed({ ...readWindowsRuntimeOptions(), ...options }).url
}

module.exports = {
  assertUpdateWorkspace,
  compareAppVersions,
  getLocalFeedVersion,
  getUpdateFeed,
  getUpdateUrl,
  getWindowsUpdateDirectory,
  resolvePackedFeed,
  shouldPresentUpdate
}
