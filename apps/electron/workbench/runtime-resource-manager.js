const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const crypto = require('node:crypto')
const { writeFileAtomic } = require('./atomic-write')
const { assertPathInside } = require('./ipc-guard')

const resourcePackIds = new Set(['nsis-toolchain', 'nsis-templates', 'business-sample'])

// 校验资源包清单，禁止未知类型、目录穿越和无效摘要。
const normalizeResourcePackManifest = (manifest = {}) => {
  const id = String(manifest.id || '')
  const version = String(manifest.version || '')
  if (!resourcePackIds.has(id)) throw new Error('资源包类型无效')
  if (!isResourcePackVersion(version)) throw new Error('资源包版本无效')
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) throw new Error('资源包文件清单为空')
  const files = manifest.files.map((file) => {
    const relativePath = String(file.path || '').replace(/\\/g, '/')
    if (!relativePath || path.posix.isAbsolute(relativePath) || relativePath.split('/').includes('..') || relativePath.includes(':')) throw new Error(`资源包文件路径无效：${relativePath}`)
    const sha256 = String(file.sha256 || '').toLowerCase()
    if (!/^[a-f0-9]{64}$/.test(sha256)) throw new Error(`资源包文件摘要无效：${relativePath}`)
    return { path: relativePath, sha256, size: Math.max(0, Number(file.size) || 0) }
  })
  const paths = new Set(files.map((file) => file.path))
  const requiredFiles = {
    'nsis-toolchain': ['NSIS/makensis.exe', '7z.exe'],
    'nsis-templates': ['UnitySetupSkinNSIS-demo1/SetupScripts/unitychan/unitychan_setup.nsi', 'UnitySetupSkinNSIS-demo2/SetupScripts/nim/nim_setup.nsi'],
    'business-sample': ['vue-userlist-runtime/preload.js', 'vue-userlist-dist/index.html']
  }
  for (const required of requiredFiles[id]) {
    if (!paths.has(required)) throw new Error(`资源包缺少必要文件：${required}`)
  }
  if (paths.size !== files.length) throw new Error('资源包存在重复文件路径')
  return { format: 1, id, version, files }
}

// 保留原有版本字符范围，拒绝 .、.. 及 Windows 下全点名称的目录别名。
const isResourcePackVersion = (version) => /^[a-zA-Z0-9._-]+$/.test(String(version || '')) && !/^\.+$/.test(String(version || ''))

// 返回当前激活资源包目录，清单损坏或未安装时返回空值。
const resolveActivePackDirectory = (packRoot, packId) => {
  if (!resourcePackIds.has(packId)) return ''
  try {
    const activePath = assertPathInside(packRoot, path.join(packRoot, packId, 'active.json'), '资源包激活清单')
    const active = JSON.parse(fs.readFileSync(activePath, 'utf8'))
    if (!isResourcePackVersion(active.version)) return ''
    const directory = assertPathInside(packRoot, path.join(packRoot, packId, active.version), '资源包目录')
    return fs.statSync(directory).isDirectory() ? directory : ''
  } catch {
    return ''
  }
}

// 生成 Electron 开发环境或打包环境中的默认运行资源路径。
function createDefaultRuntimeResourcePaths (context = {}) {
  const appRoot = path.resolve(context.appRoot || path.join(__dirname, '..'))
  const resourcesPath = context.resourcesPath || process.resourcesPath || ''
  const isPackaged = Boolean(context.isPackaged && resourcesPath)
  const packRoot = path.resolve(context.packRoot || path.join(context.dataRoot || appRoot, 'runtime-packs'))
  const bundledRuntimeRoot = isPackaged ? path.join(resourcesPath, 'nsis-runtime') : path.join(appRoot, 'UnitySetupSkinNSIS-demo1')
  const bundledTemplateRoot = isPackaged ? path.join(resourcesPath, 'nsis-templates') : appRoot
  const bundledBusinessRoot = isPackaged ? resourcesPath : path.join(appRoot, 'vue-userList')
  const nodePtyRoot = isPackaged
    ? path.join(resourcesPath, 'app.asar.unpacked', 'node_modules', 'node-pty')
    : path.join(appRoot, 'node_modules', 'node-pty')
  const paths = { packRoot, nodePty: nodePtyRoot }
  Object.defineProperties(paths, {
    nsis: { enumerable: true, get: () => path.join(resolveActivePackDirectory(packRoot, 'nsis-toolchain') || bundledRuntimeRoot, 'NSIS') },
    sevenZip: { enumerable: true, get: () => path.join(resolveActivePackDirectory(packRoot, 'nsis-toolchain') || bundledRuntimeRoot, '7z.exe') },
    templates: { enumerable: true, get: () => resolveActivePackDirectory(packRoot, 'nsis-templates') || bundledTemplateRoot },
    templateDemo1: { enumerable: true, get: () => path.join(resolveActivePackDirectory(packRoot, 'nsis-templates') || bundledTemplateRoot, 'UnitySetupSkinNSIS-demo1') },
    templateDemo2: { enumerable: true, get: () => path.join(resolveActivePackDirectory(packRoot, 'nsis-templates') || bundledTemplateRoot, 'UnitySetupSkinNSIS-demo2') },
    businessSample: { enumerable: true, get: () => resolveActivePackDirectory(packRoot, 'business-sample') || bundledBusinessRoot },
    businessRuntime: { enumerable: true, get: () => path.join(resolveActivePackDirectory(packRoot, 'business-sample') || bundledBusinessRoot, isPackaged ? 'vue-userlist-runtime' : 'electron') },
    // 开发态读取工作台导出的准备产物，业务源码目录不承载工具构建输出。
    businessDist: { enumerable: true, get: () => {
      const installed = resolveActivePackDirectory(packRoot, 'business-sample')
      if (installed || isPackaged) return path.join(installed || resourcesPath, 'vue-userlist-dist')
      return path.join(appRoot, '.electron-data', 'prepared-business-dist')
    } }
  })
  return paths
}

// 将反斜杠路径转换为稳定的摘要路径。
function normalizeDigestPath (filePath) {
  return String(filePath || '').split(path.sep).join('/')
}

// 读取文件并将内容加入摘要。
async function appendFileDigest (hash, filePath) {
  await new Promise((resolve, reject) => {
    const stream = fs.createReadStream(filePath)
    stream.on('data', (chunk) => hash.update(chunk))
    stream.on('error', reject)
    stream.on('end', resolve)
  })
}

// 递归列出目录中的文件和符号链接，并保证顺序稳定。
async function listDirectoryEntries (directory, root = directory) {
  const entries = await fsp.readdir(directory, { withFileTypes: true })
  const result = []
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const absolutePath = path.join(directory, entry.name)
    const relativePath = path.relative(root, absolutePath)
    if (entry.isDirectory()) result.push(...await listDirectoryEntries(absolutePath, root))
    else result.push({ absolutePath, relativePath, isSymbolicLink: entry.isSymbolicLink() })
  }
  return result
}

// 计算文件或目录的总字节数与 SHA-256 摘要。
async function inspectPathDigest (targetPath) {
  const info = await fsp.stat(targetPath)
  const hash = crypto.createHash('sha256')
  if (info.isFile()) {
    await appendFileDigest(hash, targetPath)
    return { kind: 'file', sizeBytes: info.size, sha256: hash.digest('hex') }
  }
  if (!info.isDirectory()) throw new Error('资源不是文件或目录')

  let sizeBytes = 0
  const entries = await listDirectoryEntries(targetPath)
  for (const entry of entries) {
    hash.update(`path:${normalizeDigestPath(entry.relativePath)}\0`)
    if (entry.isSymbolicLink) {
      hash.update(`link:${await fsp.readlink(entry.absolutePath)}\0`)
      continue
    }
    const fileInfo = await fsp.stat(entry.absolutePath)
    sizeBytes += fileInfo.size
    hash.update(`size:${fileInfo.size}\0`)
    await appendFileDigest(hash, entry.absolutePath)
  }
  return { kind: 'directory', sizeBytes, sha256: hash.digest('hex') }
}

// 创建 NSIS、7-Zip 和 node-pty 的运行资源管理器。
function createRuntimeResourceManager (resourcePaths = createDefaultRuntimeResourcePaths()) {
  const definitions = [
    { id: 'nsis', name: 'NSIS', getPath: () => resourcePaths.nsis },
    { id: 'sevenZip', name: '7-Zip', getPath: () => resourcePaths.sevenZip },
    { id: 'templateDemo1', name: 'NSIS 模板一', getPath: () => resourcePaths.templateDemo1 },
    { id: 'templateDemo2', name: 'NSIS 模板二', getPath: () => resourcePaths.templateDemo2 },
    { id: 'businessRuntime', name: '业务示例运行时', getPath: () => resourcePaths.businessRuntime },
    { id: 'businessDist', name: '业务示例页面', getPath: () => resourcePaths.businessDist },
    { id: 'nodePty', name: 'node-pty', getPath: () => resourcePaths.nodePty }
  ]

  // 检查单个资源的存在状态、体积和摘要。
  async function inspectResource (definition) {
    const targetPath = path.resolve(String(definition.getPath() || ''))
    try {
      const digest = await inspectPathDigest(targetPath)
      return { id: definition.id, name: definition.name, path: targetPath, status: 'ready', ...digest, error: '' }
    } catch (error) {
      const missing = error?.code === 'ENOENT'
      return {
        id: definition.id,
        name: definition.name,
        path: targetPath,
        status: missing ? 'missing' : 'error',
        kind: '',
        sizeBytes: 0,
        sha256: '',
        error: missing ? '资源不存在' : String(error?.message || error)
      }
    }
  }

  // 返回全部运行资源的当前状态。
  async function inspect () {
    return Promise.all(definitions.map(inspectResource))
  }

  // 根据传入的预期摘要校验运行资源完整性。
  async function verify (expectedSha256 = {}) {
    const resources = await inspect()
    const checked = resources.map((resource) => {
      const expected = String(expectedSha256[resource.id] || '').toLowerCase()
      const valid = resource.status === 'ready' && (!expected || resource.sha256 === expected)
      return { ...resource, expectedSha256: expected, valid }
    })
    return {
      valid: checked.every((resource) => resource.valid),
      resources: checked,
      failures: checked.filter((resource) => !resource.valid).map((resource) => resource.id)
    }
  }

  // 校验资源包内每个文件的大小和 SHA-256 摘要。
  const verifyPackDirectory = async (sourceDirectory) => {
    const sourceRoot = path.resolve(sourceDirectory)
    const manifestPath = assertPathInside(sourceRoot, path.join(sourceRoot, 'manifest.json'), '资源包清单')
    const manifest = normalizeResourcePackManifest(JSON.parse(await fsp.readFile(manifestPath, 'utf8')))
    for (const file of manifest.files) {
      const filePath = assertPathInside(sourceRoot, path.resolve(sourceRoot, ...file.path.split('/')), '资源包文件')
      const digest = await inspectPathDigest(filePath)
      if (digest.kind !== 'file' || digest.sizeBytes !== file.size || digest.sha256 !== file.sha256) throw new Error(`资源包文件校验失败：${file.path}`)
    }
    return manifest
  }

  // 原子安装并激活经过完整性校验的本地资源包。
  const installPack = async (sourceDirectory) => {
    const manifest = await verifyPackDirectory(sourceDirectory)
    const packDirectory = assertPathInside(resourcePaths.packRoot, path.join(resourcePaths.packRoot, manifest.id), '资源包类型目录')
    const targetDirectory = assertPathInside(resourcePaths.packRoot, path.join(packDirectory, manifest.version), '资源包目录')
    const temporaryDirectory = `${targetDirectory}.tmp-${process.pid}-${Date.now()}`
    await fsp.mkdir(packDirectory, { recursive: true })
    await fsp.rm(temporaryDirectory, { recursive: true, force: true })
    await fsp.mkdir(temporaryDirectory, { recursive: true })
    try {
      for (const file of manifest.files) {
        const sourcePath = path.join(sourceDirectory, ...file.path.split('/'))
        const targetPath = path.join(temporaryDirectory, ...file.path.split('/'))
        await fsp.mkdir(path.dirname(targetPath), { recursive: true })
        await fsp.copyFile(sourcePath, targetPath)
      }
      await writeFileAtomic(path.join(temporaryDirectory, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
      await fsp.rm(targetDirectory, { recursive: true, force: true })
      await fsp.rename(temporaryDirectory, targetDirectory)
      await writeFileAtomic(path.join(packDirectory, 'active.json'), `${JSON.stringify({ version: manifest.version }, null, 2)}\n`)
      return { ...manifest, directory: targetDirectory, status: 'ready' }
    } catch (error) {
      await fsp.rm(temporaryDirectory, { recursive: true, force: true }).catch(() => {})
      throw error
    }
  }

  // 删除指定资源包的已安装版本，并同步清理激活状态。
  const removePack = async (packId, version) => {
    if (!resourcePackIds.has(String(packId || '')) || !isResourcePackVersion(version)) throw new Error('资源包标识无效')
    const packDirectory = assertPathInside(resourcePaths.packRoot, path.join(resourcePaths.packRoot, packId), '资源包类型目录')
    const targetDirectory = assertPathInside(resourcePaths.packRoot, path.join(packDirectory, version), '资源包目录')
    const active = resolveActivePackDirectory(resourcePaths.packRoot, packId)
    await fsp.rm(targetDirectory, { recursive: true, force: true })
    if (active === targetDirectory) await fsp.rm(path.join(packDirectory, 'active.json'), { force: true })
    return true
  }

  return { inspect, installPack, removePack, verify, verifyPackDirectory }
}

module.exports = {
  createDefaultRuntimeResourcePaths,
  createRuntimeResourceManager,
  inspectPathDigest,
  normalizeResourcePackManifest,
  resolveActivePackDirectory
}
