const fsp = require('node:fs').promises
const path = require('node:path')

const artifactExtensions = {
  win: ['.exe', '.msi'],
  mac: ['.dmg', '.zip', '.pkg'],
  linux: ['.appimage', '.deb', '.rpm']
}
const commonOutputDirectories = ['release', 'releases', 'dist', 'out', 'output', 'build']
const ignoredDirectoryNames = new Set(['.git', '.cache', 'node_modules', 'coverage', 'temp', 'tmp'])

// 判断目录是否属于打包器的解包结果，避免把应用主程序误认为安装包。
function shouldIgnoreDirectory (name) {
  const normalized = String(name || '').toLowerCase()
  return ignoredDirectoryNames.has(normalized) || normalized.endsWith('-unpacked') || normalized === 'app' || /-(?:win32|darwin|linux)-(?:x64|arm64|ia32|armv7l|universal)$/.test(normalized)
}

// 递归收集目录中的目标平台安装包，并限制扫描深度。
async function collectArtifacts (directory, platform, options = {}, depth = 0) {
  const extensions = artifactExtensions[platform] || []
  const artifacts = []
  if (depth > (options.maxDepth || 8)) return artifacts
  const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    if (entry.isDirectory() && shouldIgnoreDirectory(entry.name)) continue
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      artifacts.push(...await collectArtifacts(entryPath, platform, options, depth + 1))
      continue
    }
    if (!entry.isFile() || !extensions.includes(path.extname(entry.name).toLowerCase())) continue
    if (options.builtAfter) {
      const stat = await fsp.stat(entryPath).catch(() => null)
      if (!stat || stat.mtimeMs < options.builtAfter - 1500) continue
    }
    artifacts.push(entryPath)
  }
  return artifacts
}

function isInsideAllowedRoot (target, allowedRoot) {
  const resolved = path.resolve(target)
  const root = path.resolve(allowedRoot)
  return resolved === root || resolved.startsWith(`${root}${path.sep}`)
}

// 只扫描工作台产物根；传入 allowedRoots 后不再扫描被打包业务项目。
function resolveArtifactDirectories (projectRoot, configuredDirectories = [], allowedRoots = []) {
  const root = path.resolve(projectRoot)
  const roots = (allowedRoots.length > 0 ? allowedRoots : [root]).map((item) => path.resolve(item))
  const directories = [...configuredDirectories, ...commonOutputDirectories]
    .filter(Boolean)
    .map((item) => path.resolve(root, String(item)))
    .filter((item) => roots.some((allowedRoot) => isInsideAllowedRoot(item, allowedRoot)))
  return [...new Set(directories)]
}

// 从显式配置、常见目录和本次新生成文件中发现外部项目产物。
async function discoverProjectArtifacts (projectRoot, platform, configuredDirectories = [], options = {}) {
  const searchedDirectories = resolveArtifactDirectories(projectRoot, configuredDirectories, options.allowedRoots || [])
  const artifacts = []
  for (const directory of searchedDirectories) {
    artifacts.push(...await collectArtifacts(directory, platform, options))
  }
  if (options.scanProjectRoot && artifacts.length === 0) {
    artifacts.push(...await collectArtifacts(path.resolve(projectRoot), platform, { ...options, maxDepth: options.maxDepth || 6 }))
  }
  return {
    artifacts: [...new Set(artifacts)].sort((left, right) => left.localeCompare(right)),
    searchedDirectories
  }
}

module.exports = {
  collectArtifacts,
  discoverProjectArtifacts,
  resolveArtifactDirectories
}
