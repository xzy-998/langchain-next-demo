const crypto = require('node:crypto')
const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { spawn } = require('node:child_process')
const yaml = require('js-yaml')

const platformExtensions = {
  win: ['.exe', '.msi'],
  mac: ['.dmg', '.zip', '.pkg'],
  linux: ['.AppImage', '.deb', '.rpm']
}

// 运行签名检查命令并收集标准输出与错误输出。
function runProcess (command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true })
    let stdout = ''
    let stderr = ''
    child.stdout?.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr?.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('error', reject)
    child.on('close', (code) => resolve({ code: code || 0, stdout, stderr }))
  })
}

const digestCache = new Map()
const digestCacheLimit = 80

function digestCacheKey (filePath, stat) {
  return `${path.resolve(filePath)}:${stat.size}:${stat.mtimeMs}`
}

function rememberDigest (key, digest) {
  digestCache.set(key, digest)
  if (digestCache.size <= digestCacheLimit) return
  const first = digestCache.keys().next().value
  digestCache.delete(first)
}

// 计算产物的 SHA256、Base64 SHA512 和文件大小。
async function calculateArtifactDigests (filePath) {
  const stat = await fsp.stat(filePath)
  const key = digestCacheKey(filePath, stat)
  if (digestCache.has(key)) return digestCache.get(key)
  const sha256 = crypto.createHash('sha256')
  const sha512 = crypto.createHash('sha512')
  const stream = fs.createReadStream(filePath)
  for await (const chunk of stream) {
    sha256.update(chunk)
    sha512.update(chunk)
  }
  const digest = {
    sha256: sha256.digest('hex'),
    sha512: sha512.digest('base64'),
    size: stat.size
  }
  rememberDigest(key, digest)
  return digest
}

// 读取 PE 证书表是否存在，避免为查签名而隐藏启动 PowerShell。
function readPeCertificatePresence (filePath) {
  let fd
  try {
    fd = fs.openSync(filePath, 'r')
    const header = Buffer.alloc(64)
    if (fs.readSync(fd, header, 0, 64, 0) < 64 || header.toString('ascii', 0, 2) !== 'MZ') return null
    const peOffset = header.readUInt32LE(0x3C)
    if (peOffset < 64 || peOffset > 16 * 1024 * 1024) return null
    const peHead = Buffer.alloc(264)
    if (fs.readSync(fd, peHead, 0, peHead.length, peOffset) < 176) return null
    if (peHead.toString('ascii', 0, 4) !== 'PE\0\0') return null
    const optionalMagic = peHead.readUInt16LE(24)
    const dataDirectoryOffset = optionalMagic === 0x20b ? 136 : optionalMagic === 0x10b ? 120 : -1
    if (dataDirectoryOffset < 0 || dataDirectoryOffset + 40 > peHead.length) return null
    const directoryCountOffset = optionalMagic === 0x20b ? 132 : 116
    const directoryCount = peHead.readUInt32LE(directoryCountOffset)
    if (directoryCount < 5) return false
    return peHead.readUInt32LE(dataDirectoryOffset + 36) > 0
  } catch {
    return null
  } finally {
    if (fd !== undefined) fs.closeSync(fd)
  }
}

function describeSignToolOutput (result) {
  return `${result.stdout || ''} ${result.stderr || ''}`.trim()
}

// 用 signtool 或 PE 证书表检查 Authenticode，不调用隐藏 PowerShell。
const inspectWindowsAuthenticode = async (filePath, runner, options = {}) => {
  const tool = options.signTool !== undefined
    ? options.signTool
    : await require('./code-signer').resolveSignTool(runner)
  if (tool) {
    const result = await runner(tool, ['verify', '/pa', '/q', filePath])
    const text = describeSignToolOutput(result)
    if (result.code === 0) return { status: 'signed', message: 'Authenticode 签名有效' }
    if (/no signature found|not signed|没有签名/i.test(text)) return { status: 'unsigned', message: 'NotSigned' }
    return { status: 'invalid', message: text || 'Authenticode 签名无效' }
  }
  const embedded = readPeCertificatePresence(filePath)
  if (embedded === false) return { status: 'unsigned', message: 'NotSigned' }
  if (embedded === true) return { status: 'unavailable', message: '文件包含证书表，但未校验信任链，不能确认签名有效' }
  return { status: 'unavailable', message: '当前系统缺少签名检查工具' }
}

// 检查 Windows Authenticode、macOS codesign 或 Linux 旁路签名。
const inspectArtifactSignature = async (filePath, platform, runner = runProcess, options = {}) => {
  try {
    if (platform === 'win') return inspectWindowsAuthenticode(filePath, runner, options)
    if (platform === 'mac') {
      const result = await runner('codesign', ['--verify', '--deep', '--strict', '--verbose=2', filePath])
      return result.code === 0
        ? { status: 'signed', message: '代码签名有效' }
        : { status: 'invalid', message: result.stderr.trim() || '代码签名无效' }
    }
    const signatureFile = `${filePath}.sig`
    const signatureStat = await fsp.stat(signatureFile).catch(() => null)
    return signatureStat?.isFile()
      ? { status: 'unavailable', message: `发现旁路签名 ${path.basename(signatureFile)}，缺少可信公钥验证，不能确认签名有效` }
      : { status: 'unsigned', message: '未发现旁路签名文件' }
  } catch (error) {
    if (error?.code === 'ENOENT') return { status: 'unavailable', message: '当前系统缺少签名检查工具' }
    return { status: 'unavailable', message: error instanceof Error ? error.message : String(error) }
  }
}

// 读取 electron-updater 元数据中的首个文件条目。
function getMetadataArtifact (metadata) {
  const item = Array.isArray(metadata.files) ? metadata.files[0] : null
  return {
    fileName: String(item?.url || metadata.path || ''),
    sha512: String(item?.sha512 || metadata.sha512 || ''),
    size: Number(item?.size || 0)
  }
}

// 将 NSIS 末段为 0 的四段版本转换为更新元数据使用的三段版本。
function normalizeVersion (version) {
  return String(version || '').replace(/^(\d+\.\d+\.\d+)\.0$/, '$1')
}

// 验证更新元数据与真实构建产物的一致性。
async function validateUpdateMetadata (metadataPath, artifactPath, expected = {}) {
  const issues = []
  let metadata
  try {
    metadata = yaml.load(await fsp.readFile(metadataPath, 'utf8'))
  } catch (error) {
    return { status: 'blocked', issues: [`更新元数据无法解析：${error instanceof Error ? error.message : error}`], metadataPath, artifactPath }
  }
  if (!metadata || typeof metadata !== 'object') return { status: 'blocked', issues: ['更新元数据内容为空'], metadataPath, artifactPath }

  const artifact = getMetadataArtifact(metadata)
  const digest = await calculateArtifactDigests(artifactPath).catch(() => null)
  if (!digest) return { status: 'blocked', issues: ['更新元数据指向的产物不存在'], metadataPath, artifactPath }
  if (expected.version && normalizeVersion(metadata.version) !== normalizeVersion(expected.version)) issues.push(`版本号不一致：${metadata.version} / ${expected.version}`)
  if (path.basename(artifact.fileName) !== path.basename(artifactPath)) issues.push(`文件名不一致：${artifact.fileName} / ${path.basename(artifactPath)}`)
  if (artifact.size !== digest.size) issues.push(`文件大小不一致：${artifact.size} / ${digest.size}`)
  if (artifact.sha512 !== digest.sha512) issues.push('SHA512 与实际产物不一致')
  const extensions = platformExtensions[expected.platform] || []
  if (extensions.length > 0 && !extensions.some((extension) => artifactPath.endsWith(extension))) issues.push(`产物格式不属于 ${expected.platform} 平台`)
  if (!metadata.releaseDate || Number.isNaN(Date.parse(metadata.releaseDate))) issues.push('发布时间字段无效')

  return {
    status: issues.length > 0 ? 'blocked' : 'passed',
    issues,
    metadataPath,
    artifactPath,
    metadata,
    digest
  }
}

module.exports = {
  calculateArtifactDigests,
  inspectArtifactSignature,
  readPeCertificatePresence,
  validateUpdateMetadata
}
