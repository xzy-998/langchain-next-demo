const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { writeFileAtomic } = require('./atomic-write')

const excludedDirectoryNames = new Set(['.electron-data', 'userData', 'Cache', 'Code Cache', 'GPUCache', 'logs'])

// 判断文件是否属于便携版必须排除的运行期用户数据。
function shouldCopyPortablePath (sourceRoot, sourcePath) {
  const relativePath = path.relative(sourceRoot, sourcePath)
  if (!relativePath) return true
  return !relativePath.split(path.sep).some((name) => excludedDirectoryNames.has(name))
}

// 把免安装运行文件复制到临时目录，并明确排除用户数据和缓存。
async function copyPortableFiles (sourceDirectory, targetDirectory) {
  const sourceRoot = path.resolve(sourceDirectory)
  await fsp.mkdir(targetDirectory, { recursive: true })
  await fsp.cp(sourceRoot, targetDirectory, {
    recursive: true,
    force: true,
    filter: (sourcePath) => shouldCopyPortablePath(sourceRoot, sourcePath)
  })
  return targetDirectory
}

// 递归收集便携版文件摘要，供离线校验和问题诊断使用。
async function collectPortableFiles (rootDirectory, currentDirectory = rootDirectory) {
  const entries = await fsp.readdir(currentDirectory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const filePath = path.join(currentDirectory, entry.name)
    if (entry.isDirectory()) files.push(...await collectPortableFiles(rootDirectory, filePath))
    else if (entry.isFile() && entry.name !== 'portable-manifest.json') {
      const content = await fsp.readFile(filePath)
      files.push({ path: path.relative(rootDirectory, filePath).replace(/\\/g, '/'), size: content.length, sha256: crypto.createHash('sha256').update(content).digest('hex') })
    }
  }
  return files.sort((left, right) => left.path.localeCompare(right.path))
}

// 生成不包含本机用户信息的便携版文件清单。
async function createPortableManifest (directory, options = {}) {
  const files = await collectPortableFiles(directory)
  return {
    format: 1,
    version: String(options.version || ''),
    platform: String(options.platform || process.platform),
    createdAt: new Date().toISOString(),
    files
  }
}

// 使用系统 tar 创建 zip，避免为工作台引入额外压缩依赖和安装体积。
function compressPortableDirectory (sourceDirectory, outputPath, dependencies = {}) {
  const spawnProcess = dependencies.spawnProcess || spawn
  return new Promise((resolve, reject) => {
    const child = spawnProcess('tar', ['-a', '-c', '-f', outputPath, '-C', sourceDirectory, '.'], { windowsHide: true, shell: false, stdio: ['ignore', 'pipe', 'pipe'] })
    let errorOutput = ''
    child.stderr?.on('data', (chunk) => { errorOutput += chunk.toString() })
    child.on('error', reject)
    child.on('close', (code) => code === 0 ? resolve(outputPath) : reject(new Error(`便携版压缩失败：${errorOutput.trim() || `退出码 ${code}`}`)))
  })
}

// 从已生成的解包目录创建不携带用户数据的免安装 zip。
async function createPortableArchive (sourceDirectory, outputPath, options = {}, dependencies = {}) {
  const temporaryRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'electron-portable-'))
  try {
    const packageRoot = path.join(temporaryRoot, 'package')
    await copyPortableFiles(sourceDirectory, packageRoot)
    const manifest = await createPortableManifest(packageRoot, options)
    await writeFileAtomic(path.join(packageRoot, 'portable-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
    await fsp.mkdir(path.dirname(outputPath), { recursive: true })
    await fsp.rm(outputPath, { force: true })
    await compressPortableDirectory(packageRoot, outputPath, dependencies)
    const content = await fsp.readFile(outputPath)
    return { path: outputPath, size: content.length, sha256: crypto.createHash('sha256').update(content).digest('hex'), manifest }
  } finally {
    await fsp.rm(temporaryRoot, { recursive: true, force: true })
  }
}

module.exports = {
  copyPortableFiles,
  createPortableArchive,
  createPortableManifest,
  shouldCopyPortablePath
}
