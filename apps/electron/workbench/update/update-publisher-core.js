// 更新包发布核心逻辑，只处理版本、元数据和文件校验，不执行 Git 操作。
const crypto = require('crypto')
const fs = require('fs')
const fsp = fs.promises
const path = require('path')

const platformInfo = {
  win: { directory: 'win', metadata: 'latest.yml', extensions: ['.exe'] },
  win7: { directory: 'win7', metadata: 'latest.yml', extensions: ['.exe'] },
  'win7-ia32': { directory: 'win7-ia32', metadata: 'latest.yml', extensions: ['.exe'] },
  mac: { directory: 'mac', metadata: 'latest-mac.yml', extensions: ['.zip'] },
  linux: { directory: 'linux', metadata: 'latest-linux.yml', extensions: ['.AppImage'] }
}

// 获取平台发布信息。
function getPlatformInfo (platform) {
  const info = platformInfo[platform]
  if (!info) throw new Error(`不支持的平台：${platform}，可选 win、mac、linux`)
  return info
}

const VERSION_HINT = '例如 1.0.1。只允许三段版本'

// 将版本转成三段数字。输入只接受 1 到 3 段；旧的四段且第四段为 0 仍按三段读取。
function parseVersion (value, label = '版本号') {
  const text = String(value || '').trim().replace(/^v/i, '')
  const parts = text.split('.')
  if (!text || parts.length < 1 || parts.length > 4 || parts.some((part) => !/^\d+$/.test(part))) {
    throw new Error(`${label}必须是 electron-builder 能识别的版本，${VERSION_HINT}`)
  }
  if (parts.length === 4 && parts[3] !== '0') {
    throw new Error(`${label}只允许三段，不能填写 ${text}。请改成 ${parts.slice(0, 3).join('.')}`)
  }
  const numbers = parts.slice(0, 3).map((part) => Number(part))
  while (numbers.length < 3) numbers.push(0)
  return numbers
}

// 将数字版本分段连接为点号分隔的版本字符串。
function formatVersion (parts) {
  return parts.join('.')
}

// 读取指定版本分段，缺失分段按零参与比较。
function versionPartAt (parts, index) {
  return Number(parts[index] || 0)
}

// 比较两个版本，按从左到右逐段比较，短的版本右侧视为 0。
function compareVersions (left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  const length = Math.max(a.length, b.length)
  for (let index = 0; index < length; index += 1) {
    const av = versionPartAt(a, index)
    const bv = versionPartAt(b, index)
    if (av !== bv) return av > bv ? 1 : -1
  }
  return 0
}

// 计算下一个补丁版本。
function incrementPatchVersion (value) {
  const parts = parseVersion(value, '项目版本号')
  parts[2] += 1
  return formatVersion(parts)
}

// 递增次版本号并将补丁版本归零。
function incrementMinorVersion (value) {
  const parts = parseVersion(value, '项目版本号')
  parts[1] += 1
  parts[2] = 0
  return formatVersion(parts)
}

// 按 patch（补丁）、minor（次版本）或 specified（指定版本）策略计算发布版本。
function planPublishVersion (currentVersion, strategy = 'patch', specified = '') {
  const kind = String(strategy || 'patch')
  if (kind === 'specified') return specified ? assertPublishVersion(specified) : ''
  if (!currentVersion) return String(specified || '').trim()
  if (kind === 'minor') return incrementMinorVersion(currentVersion)
  return incrementPatchVersion(currentVersion)
}

// 校验发布版本，并规范成 electron-builder 能识别的三段版本。
function assertPublishVersion (value) {
  return formatVersion(parseVersion(value, '发布版本'))
}

// 从 latest*.yml 读取版本和安装包文件名。
function readMetadata (content, metadataPath) {
  const versionMatch = content.match(/^version:\s*([^\r\n]+)$/m)
  const fileMatch = content.match(/^\s+-\s+url:\s*(.+)$/m) || content.match(/^path:\s*(.+)$/m)
  if (!versionMatch || !fileMatch) throw new Error(`更新元数据格式无效：${metadataPath}`)
  let fileName = fileMatch[1].trim()
  if (fileName.startsWith('"')) fileName = JSON.parse(fileName)
  return { version: formatVersion(parseVersion(versionMatch[1].trim(), '更新元数据版本')), fileName }
}

// 计算文件的 Base64 SHA512 和字节大小。
async function getFileDigest (filePath) {
  const hash = crypto.createHash('sha512')
  const stream = fs.createReadStream(filePath)
  for await (const chunk of stream) hash.update(chunk)
  const stat = await fsp.stat(filePath)
  return { sha512: hash.digest('base64'), size: stat.size }
}

// 校验元数据指向的安装包文件及其摘要。
async function validateArtifact (directory, platform, expectedVersion) {
  const info = getPlatformInfo(platform)
  const metadataPath = path.join(directory, info.metadata)
  const content = await fsp.readFile(metadataPath, 'utf8').catch(() => {
    throw new Error(`找不到 ${info.metadata}：${directory}`)
  })
  const metadata = readMetadata(content, metadataPath)
  if (expectedVersion && metadata.version !== expectedVersion) {
    throw new Error(`${info.metadata} 的版本是 ${metadata.version}，不是 ${expectedVersion}；请先重新生成业务安装包`)
  }
  assertPublishVersion(metadata.version)
  const artifactPath = path.join(directory, path.basename(metadata.fileName))
  const stat = await fsp.stat(artifactPath).catch(() => null)
  if (!stat || !stat.isFile()) throw new Error(`${info.metadata} 指向的安装包不存在：${artifactPath}`)
  const digest = await getFileDigest(artifactPath)
  const shaMatch = content.match(/^\s+sha512:\s*["']?([^\r\n"']+)["']?$/m)
  const sizeMatch = content.match(/^\s+size:\s*(\d+)$/m)
  if (shaMatch && shaMatch[1] !== digest.sha512) throw new Error(`${info.metadata} 的 SHA512 与安装包不一致`)
  if (sizeMatch && Number(sizeMatch[1]) !== digest.size) throw new Error(`${info.metadata} 的文件大小与安装包不一致`)
  if (!info.extensions.some((extension) => artifactPath.endsWith(extension))) throw new Error(`平台文件格式不正确：${artifactPath}`)
  return { metadataPath, artifactPath, metadata, content }
}

module.exports = {
  getPlatformInfo,
  parseVersion,
  compareVersions,
  incrementPatchVersion,
  incrementMinorVersion,
  planPublishVersion,
  assertPublishVersion,
  validateArtifact
}
