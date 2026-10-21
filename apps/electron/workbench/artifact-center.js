const fsp = require('node:fs').promises
const path = require('node:path')
const { formatWorkbenchOutputPath, getProjectOutputRoot, isBuildStampName, isPlatformOutputDirectory, isVersionedBuildDirectory, migrateLegacyProjectOutput } = require("./project/project-output")
const { calculateArtifactDigests, inspectArtifactSignature, validateUpdateMetadata } = require('./artifact-validator')
const { discoverProjectArtifacts } = require('./artifact-discovery')

const installerExtensions = ['.exe', '.msi', '.dmg', '.zip', '.pkg', '.appimage', '.deb', '.rpm']

function isLockedOutputError (error) {
  return ['EBUSY', 'EPERM', 'EACCES'].includes(error?.code)
}

function throwIfLocked (error, message) {
  if (isLockedOutputError(error)) {
    const locked = new Error(message)
    locked.code = error.code
    throw locked
  }
  throw error
}

// 根据安装包扩展名识别目标平台。
function detectPlatform (filePath) {
  const ext = path.extname(filePath).toLowerCase()
  if (['.exe', '.msi'].includes(ext)) return 'win'
  if (['.dmg', '.pkg'].includes(ext)) return 'mac'
  if (['.appimage', '.deb', '.rpm'].includes(ext)) return 'linux'
  if (ext === '.zip') return 'mac'
  return ''
}

function metadataFileName (platform) {
  if (platform === 'mac') return 'latest-mac.yml'
  if (platform === 'linux') return 'latest-linux.yml'
  return 'latest.yml'
}

function parseMetadataTarget (content) {
  const match = String(content || '').match(/^\s+-\s+url:\s*(.+)$/m) || String(content || '').match(/^path:\s*(.+)$/m)
  if (!match) return ''
  return path.basename(match[1].trim().replace(/^["']|["']$/g, ''))
}

function isRelatedArtifactName (artifactName, candidateName, metadataTarget = '') {
  if (candidateName === artifactName) return true
  if (candidateName === `${artifactName}.blockmap` || candidateName === `${artifactName}.sig`) return true
  const stem = artifactName.replace(/\.[^.]+$/, '')
  if (candidateName.startsWith(`${stem}.part`)) return true
  if (/^latest.*\.ya?ml$/i.test(candidateName) && metadataTarget && metadataTarget === artifactName) return true
  return false
}

async function listRelatedArtifactPaths (artifactPath) {
  const directory = path.dirname(artifactPath)
  const artifactName = path.basename(artifactPath)
  const entries = await fsp.readdir(directory).catch(() => [])
  const metadataName = entries.find((name) => /^latest.*\.ya?ml$/i.test(name))
  const metadataTarget = metadataName
    ? parseMetadataTarget(await fsp.readFile(path.join(directory, metadataName), 'utf8').catch(() => ''))
    : ''
  return entries
    .filter((name) => isRelatedArtifactName(artifactName, name, metadataTarget))
    .map((name) => path.join(directory, name))
}

function artifactTimestamp (item) {
  return String(item.startedAt || item.createdAt || '')
}

const artifactRoleCopy = {
  installer: {
    roleLabel: '安装包',
    description: '这次打包生成的安装包，用于分发或安装。保存在带时间戳的独立目录里，不会被下次打包覆盖。'
  },
  'update-feed': {
    roleLabel: '更新镜像',
    description: '从安装包同步到平台目录的本地更新源，内容和安装包相同。给本机自动更新读取 latest.yml 用，不是第二次打包。'
  }
}

function artifactLocationLabel (filePath, outputRoot) {
  const parent = path.dirname(path.resolve(filePath))
  const relative = path.relative(path.resolve(outputRoot), parent)
  if (relative && !relative.startsWith('..') && !path.isAbsolute(relative)) return relative
  const parentName = path.basename(parent)
  const grandName = path.basename(path.dirname(parent))
  if (isBuildStampName(parentName)) return path.join(grandName, parentName)
  return parentName
}

const platformDirectoryNames = new Set(['win', 'mac', 'linux', 'win7', 'win7-ia32'])

function isVersionedArtifactDirectory (directory, outputRoot) {
  return isBuildStampName(path.basename(directory)) || isVersionedBuildDirectory(directory, outputRoot)
}

function isLiveFeedDirectory (directory, outputRoot) {
  return platformDirectoryNames.has(path.basename(directory).toLowerCase()) || isPlatformOutputDirectory(directory, outputRoot)
}

function findVersionedSource (item, artifacts, outputRoot) {
  const versioned = artifacts.filter((candidate) => (
    candidate.path !== item.path &&
    isVersionedArtifactDirectory(path.dirname(candidate.path), outputRoot) &&
    candidate.platform === item.platform
  ))
  return versioned.find((candidate) => candidate.sha256 === item.sha256) ||
    versioned.find((candidate) => candidate.name === item.name) ||
    null
}

function classifyArtifactRole (item, artifacts, outputRoot) {
  const parent = path.dirname(item.path)
  if (isVersionedArtifactDirectory(parent, outputRoot)) return { role: 'installer', mirroredFrom: '' }
  if (!isLiveFeedDirectory(parent, outputRoot)) return { role: 'installer', mirroredFrom: '' }
  const source = findVersionedSource(item, artifacts, outputRoot)
  return { role: 'update-feed', mirroredFrom: source?.path || '' }
}

function attachArtifactRoles (artifacts, outputRoot) {
  return artifacts.map((item) => {
    const classified = classifyArtifactRole(item, artifacts, outputRoot)
    const copy = artifactRoleCopy[classified.role]
    return {
      ...item,
      role: classified.role,
      roleLabel: copy.roleLabel,
      description: copy.description,
      locationLabel: artifactLocationLabel(item.path, outputRoot),
      mirroredFrom: classified.mirroredFrom
    }
  })
}

function compareArtifacts (left, right) {
  if (left.sha256 && left.sha256 === right.sha256 && left.platform === right.platform) {
    return Number(left.role === 'update-feed') - Number(right.role === 'update-feed')
  }
  return artifactTimestamp(right).localeCompare(artifactTimestamp(left)) ||
    Number(left.role === 'update-feed') - Number(right.role === 'update-feed') ||
    right.name.localeCompare(left.name)
}

// 汇总项目配置目录、标准目录和历史构建目录中的安装包。
async function listProjectArtifacts (project, historyRecords = []) {
  await migrateLegacyProjectOutput(project.root)
  const outputRoot = getProjectOutputRoot(project.root)
  const historyDirectories = historyRecords.flatMap((record) => {
    const output = record.steps?.find((step) => step.id === 'package-build')?.output
    const artifactDirectories = (output?.artifacts || [])
      .map((item) => typeof item === 'string' ? item : item?.path)
      .filter(Boolean)
      .map((item) => path.dirname(item))
    return [output?.outputDirectory, ...artifactDirectories]
  }).filter(Boolean)
  const configuredDirectories = [outputRoot, ...historyDirectories]
  const discovered = await Promise.all(['win', 'mac', 'linux'].map((platform) => (
    discoverProjectArtifacts(project.root, platform, configuredDirectories, { allowedRoots: [outputRoot], scanProjectRoot: false })
  )))
  const files = [...new Set(discovered.flatMap((item) => item.artifacts))]
  const artifacts = []
  for (const filePath of files) {
    const ext = path.extname(filePath).toLowerCase()
    if (!installerExtensions.includes(ext)) continue
    const fileStat = await fsp.stat(filePath).catch(() => null)
    if (!fileStat?.isFile()) continue
    const digest = await calculateArtifactDigests(filePath)
    const platform = detectPlatform(filePath)
    const signature = platform ? await inspectArtifactSignature(filePath, platform) : { status: 'unavailable', message: '' }
    const metadataPath = path.join(path.dirname(filePath), metadataFileName(platform))
    const metadataExists = await fsp.stat(metadataPath).catch(() => null)
    const metadata = metadataExists?.isFile()
      ? await validateUpdateMetadata(metadataPath, filePath, { platform })
      : null
    const related = historyRecords.find((record) => record.steps?.some((step) => step.output?.artifacts?.includes?.(filePath) || step.output?.artifacts?.some?.((item) => item.path === filePath)))
    const yamlMeta = metadata?.metadata || {}
    const sibling = await fsp.readdir(path.dirname(filePath)).catch(() => [])
    const partCount = Number(yamlMeta.partCount || yamlMeta.parts?.length || sibling.filter((name) => /\.part\d+$/i.test(name)).length)
    const createdAt = new Date(fileStat.mtimeMs).toISOString()
    artifacts.push({
      path: filePath,
      displayPath: formatWorkbenchOutputPath(filePath),
      name: path.basename(filePath),
      platform,
      version: String(yamlMeta.version || project.version),
      size: digest.size,
      sha256: digest.sha256,
      sha512: digest.sha512,
      signature,
      metadata,
      metadataPath: metadataExists?.isFile() ? metadataPath : '',
      ymlPath: metadataExists?.isFile() ? metadataPath : '',
      ymlTarget: String(yamlMeta.path || yamlMeta.files?.[0]?.url || path.basename(filePath)),
      partCount,
      productName: String(project.displayName || project.name || ''),
      buildId: related?.id || '',
      createdAt,
      startedAt: related?.startedAt || createdAt
    })
  }
  const sorted = attachArtifactRoles(artifacts, outputRoot).sort(compareArtifacts)
  const latestByPlatform = new Set()
  return sorted.map((item, index) => {
    const comparable = item.role !== 'update-feed'
    const latest = comparable && Boolean(item.platform) && !latestByPlatform.has(item.platform)
    if (latest) latestByPlatform.add(item.platform)
    const previous = comparable
      ? sorted.slice(index + 1).find((candidate) => candidate.platform === item.platform && candidate.role !== 'update-feed' && candidate.size)
      : null
    const sizeDelta = previous ? item.size - previous.size : 0
    const sizeDeltaPercent = previous && previous.size ? Number(((sizeDelta / previous.size) * 100).toFixed(1)) : 0
    return { ...item, latest, previousSize: previous?.size || 0, sizeDelta, sizeDeltaPercent }
  })
}

// 重新计算单个产物的摘要、签名和更新元数据状态。
async function verifyProjectArtifact (project, artifactPath) {
  const digest = await calculateArtifactDigests(artifactPath)
  const platform = detectPlatform(artifactPath)
  const signature = platform ? await inspectArtifactSignature(artifactPath, platform) : { status: 'unavailable', message: '' }
  const metadataPath = path.join(path.dirname(artifactPath), metadataFileName(platform))
  const metadataExists = await fsp.stat(metadataPath).catch(() => null)
  const metadata = metadataExists?.isFile()
    ? await validateUpdateMetadata(metadataPath, artifactPath, { platform })
    : null
  return { path: artifactPath, digest, signature, metadata, metadataPath: metadataExists?.isFile() ? metadataPath : '' }
}

// 删除一次打包产物；独立打包目录会整目录移除，旧版扁平目录只删除该安装包及其附属文件。
async function deleteProjectArtifact (project, artifactPath) {
  const outputRoot = getProjectOutputRoot(project.root)
  const resolved = path.resolve(artifactPath)
  const ext = path.extname(resolved).toLowerCase()
  if (!installerExtensions.includes(ext)) throw new Error('只能删除安装包产物')
  const stat = await fsp.stat(resolved).catch(() => null)
  if (!stat?.isFile()) throw new Error('产物文件不存在')
  const parent = path.dirname(resolved)
  try {
    if (isVersionedBuildDirectory(parent, outputRoot)) {
      await fsp.rm(parent, { recursive: true, force: false })
      return { deleted: [parent], kind: 'build-directory' }
    }
    const related = await listRelatedArtifactPaths(resolved)
    const deleted = []
    for (const filePath of related) {
      await fsp.rm(filePath, { force: true })
      deleted.push(filePath)
    }
    return { deleted, kind: 'files' }
  } catch (error) {
    throwIfLocked(error, '产物文件正在被占用，请关闭安装程序或资源管理器后重试')
  }
}

// 一键删除当前项目产物；可按安装包或更新镜像筛选，已消失的文件会跳过。
async function deleteProjectArtifacts (project, options = {}) {
  const role = options.role === 'installer' || options.role === 'update-feed' ? options.role : ''
  const artifacts = await listProjectArtifacts(project)
  const targets = artifacts.filter((item) => !role || item.role === role)
  const deleted = []
  let items = 0
  for (const item of targets) {
    const exists = await fsp.stat(item.path).catch(() => null)
    if (!exists?.isFile()) continue
    const result = await deleteProjectArtifact(project, item.path)
    items += 1
    deleted.push(...(result.deleted || [item.path]))
  }
  return { deleted, items, role: role || 'all' }
}

module.exports = {
  classifyArtifactRole,
  deleteProjectArtifact,
  deleteProjectArtifacts,
  isRelatedArtifactName,
  listProjectArtifacts,
  listRelatedArtifactPaths,
  verifyProjectArtifact
}
