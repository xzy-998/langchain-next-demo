const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const crypto = require('node:crypto')
const { writeFileAtomic } = require('./atomic-write')
const { resolveFrontendBuildCommand } = require('../nsis/frontend-build-command')
const { getProjectWorkspaceRoot } = require('./project-workspace')

function fileExists (filePath) {
  try {
    return Boolean(filePath) && fs.existsSync(filePath)
  } catch {
    return false
  }
}

// 在点击构建时流式计算源码摘要，避免项目扫描及首屏加载遍历全部源码。
async function createSourceContentFingerprint (projectRoot, signal, outputDirectories = {}) {
  if (!projectRoot || !path.isAbsolute(projectRoot)) return ''
  const workspaceRoot = getProjectWorkspaceRoot(projectRoot)
  let sourceRoot = workspaceRoot || path.resolve(projectRoot)
  // 纳入同仓库的共享源码和构建配置，避免子项目引用父目录文件时误用旧缓存。
  for (let directory = sourceRoot; !workspaceRoot; directory = path.dirname(directory)) {
    let packageConfig = {}
    try { packageConfig = JSON.parse(await fsp.readFile(path.join(directory, 'package.json'), 'utf8')) } catch {}
    if (packageConfig.workspaces || fs.existsSync(path.join(directory, 'pnpm-workspace.yaml'))) sourceRoot = directory
    if (fs.existsSync(path.join(directory, '.git'))) { sourceRoot = directory; break }
    if (path.dirname(directory) === directory) break
  }
  const ignored = new Set(['.git', 'node_modules', '.next', '.nuxt', '.output', '.cache', '.vite', '.turbo', '.nsis-output', '.electron-data'])
  // 仅排除当前项目声明的产物目录，保留其他包的 dist 及旧版 webpack 的 build 源码。
  const outputPaths = new Set([...(outputDirectories?.business || []), ...(outputDirectories?.package || [])].map((directory) => path.resolve(projectRoot, directory)).filter((directory) => {
    const relative = path.relative(projectRoot, directory)
    return relative && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)
  }))
  const hash = crypto.createHash('sha256').update('source-content-v1')
  const activeDirectories = new Set()
  // 按相对路径稳定排序，读取文件内容而非仅比较时间戳，并避开依赖及生成目录。
  async function visit (targetPath, relativePath) {
    signal?.throwIfAborted()
    if (outputPaths.has(path.resolve(targetPath))) return
    const stat = await fsp.stat(targetPath)
    if (stat.isDirectory()) {
      const realPath = await fsp.realpath(targetPath)
      if (activeDirectories.has(realPath)) return
      activeDirectories.add(realPath)
      try {
        const entries = await fsp.readdir(targetPath)
        for (const name of entries.sort()) {
          if (ignored.has(name) || name.startsWith('.electron-node-modules-')) continue
          await visit(path.join(targetPath, name), relativePath ? relativePath + '/' + name : name)
        }
      } finally {
        activeDirectories.delete(realPath)
      }
    } else if (stat.isFile()) {
      hash.update(JSON.stringify([relativePath, stat.size]))
      const stream = fs.createReadStream(targetPath, { signal })
      for await (const chunk of stream) hash.update(chunk)
    }
  }
  try {
    await visit(sourceRoot, '')
    return hash.digest('hex')
  } catch (error) {
    if (signal?.aborted) {
      const cancellation = new Error('构建已取消')
      cancellation.code = 'build-cancelled'
      throw cancellation
    }
    // 源码在扫描中消失时放弃缓存，正常构建诊断负责展示缺失文件。
    if (error.code === 'ENOENT') return ''
    throw error
  }
}

// 路由入口与窗口控制栏修复后，旧页面及应用压缩包必须重新生成。
const frontendCacheVersion = 'electron-desktop-route-window-5'

function createBuildCache (root) {
  const directory = path.join(root, 'build-cache')

  function dirFor (projectId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(String(projectId || ''))) throw new Error('项目 ID 格式无效')
    return path.join(directory, projectId)
  }

  async function read (projectId) {
    try {
      return JSON.parse(await fsp.readFile(path.join(dirFor(projectId), 'cache.json'), 'utf8'))
    } catch {
      return null
    }
  }

  async function write (projectId, entry) {
    const dir = dirFor(projectId)
    await fsp.mkdir(dir, { recursive: true })
    const payload = {
      sourceFingerprint: entry.sourceFingerprint || '',
      sourceContentFingerprint: entry.sourceContentFingerprint || '',
      // 保存实际构建命令，供下次判断页面缓存能否复用。
      buildCommand: resolveFrontendBuildCommand(entry.buildCommand),
      productName: entry.productName || '',
      version: entry.version || '',
      updateFeedUrl: String(entry.updateFeedUrl || '').trim(),
      appIcon: entry.appIcon || '',
      windowsRuntime: entry.windowsRuntime || 'current',
      windowsArch: entry.windowsArch || 'x64',
      vueDistPath: entry.vueDistPath || '',
      appArchivePath: entry.appArchivePath || '',
      // 压缩参数版本随保存时间戳固定，参数变更后旧压缩包自动失效。
      archiveCacheVersion,
      frontendCacheVersion,
      savedAt: new Date().toISOString()
    }
    await writeFileAtomic(path.join(dir, 'cache.json'), `${JSON.stringify(payload, null, 2)}\n`)
    return payload
  }

  async function copyFileRetry (sourcePath, targetPath) {
    let lastError
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      try {
        await fsp.copyFile(sourcePath, targetPath)
        return
      } catch (error) {
        lastError = error
        if (!/EBUSY|EPERM|EACCES/i.test(String(error?.code || error?.message || ''))) throw error
        await new Promise((resolve) => setTimeout(resolve, 250 * attempt))
      }
    }
    throw lastError
  }

  async function saveFile (projectId, name, sourcePath) {
    const dir = dirFor(projectId)
    await fsp.mkdir(dir, { recursive: true })
    const target = path.join(dir, name)
    await copyFileRetry(sourcePath, target)
    return target
  }

  async function saveDirectory (projectId, name, sourcePath) {
    const dir = dirFor(projectId)
    const target = path.join(dir, name)
    await fsp.mkdir(dir, { recursive: true })
    await fsp.rm(target, { recursive: true, force: true })
    await fsp.cp(sourcePath, target, { recursive: true })
    return target
  }

  return { dirFor, read, saveDirectory, saveFile, write }
}

// 比较源码、构建命令和产品配置，决定本次可复用的构建产物。
// 应用压缩包生成参数变更后递增 archiveCacheVersion，旧压缩包不复用。
const archiveCacheVersion = 2

function decideBuildSkips (project, profile = {}, cache = null) {
  const fingerprint = project?.fingerprint || profile.projectFingerprint || ''
  const productName = profile.nsisConfig?.productName || profile.productName || ''
  const version = profile.nsisConfig?.version || profile.version || ''
  const updateFeedUrl = String(profile.nsisConfig?.updateFeedUrl || '').trim()
  const appIcon = profile.nsisConfig?.appIcon || ''
  const windowsRuntime = profile.nsisConfig?.windowsRuntime || 'current'
  const windowsArch = profile.nsisConfig?.windowsArch || 'x64'
  const sameSource = Boolean(cache && fingerprint && cache.sourceFingerprint === fingerprint &&
    profile.sourceContentFingerprint && cache.sourceContentFingerprint === profile.sourceContentFingerprint)
  // 旧缓存未记录命令时重新构建，避免误用其他命令生成的产物。
  const sameBuild = sameSource && cache.buildCommand === resolveFrontendBuildCommand(profile.buildCommand)
  const sameFrontend = sameBuild &&
    (cache.windowsRuntime || 'current') === windowsRuntime &&
    cache.frontendCacheVersion === frontendCacheVersion
  const sameRuntime = sameFrontend &&
    cache.productName === productName &&
    cache.appIcon === appIcon &&
    (cache.windowsArch || 'x64') === windowsArch &&
    String(cache.version || '') === String(version || '') &&
    String(cache.updateFeedUrl || '') === updateFeedUrl
  const vueDistReady = sameFrontend && fileExists(cache.vueDistPath)
  const archiveReady = sameRuntime && (cache.archiveCacheVersion || 1) === archiveCacheVersion && fileExists(cache.appArchivePath)
  return {
    // 依赖二进制可能在源码未变化时损坏，始终执行轻量完整性检查。
    skipDependencies: false,
    // 只有 Windows NSIS 会在打包步骤复用前端缓存，其他打包器仍需生成业务目录。
    skipBusinessBuild: profile.packager === 'nsis' && profile.targetPlatform === 'win' && sameBuild,
    skipFrontend: vueDistReady,
    skipApplicationArchive: archiveReady,
    cache
  }
}

module.exports = {
  FRONTEND_CACHE_VERSION: frontendCacheVersion,
  createBuildCache,
  createSourceContentFingerprint,
  decideBuildSkips
}
