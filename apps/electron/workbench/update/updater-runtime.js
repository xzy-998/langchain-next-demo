// 业务自动更新依赖复制工具，只复制 electron-updater 的生产依赖闭包。
const fs = require('fs')
const fsp = fs.promises
const path = require('path')

const { assertPublishVersion } = require('./update-publisher-core')

// 业务应用和 latest.yml 使用 electron-builder 能识别的三段版本。
function normalizeBusinessVersion (version) {
  return assertPublishVersion(version)
}

// NSIS / Windows 资源使用四段版本，第四段固定为 0。
function formatNsisProductVersion (version) {
  return `${normalizeBusinessVersion(version)}.0`
}

// 生成 electron-updater generic provider 使用的 latest.yml 内容。
function createUpdateMetadataContent ({ version, workspaceId, fileName, downloadUrl = fileName, sha512, size, releaseDate, releaseChannel = 'stable', rolloutPercentage = 100 }) {
  if (!workspaceId) throw new Error('更新元数据缺少项目工作区标识')
  const artifactName = path.basename(String(fileName || ''))
  return [
    `version: ${version}`,
    `workspaceId: ${JSON.stringify(workspaceId)}`,
    'files:',
    `  - url: ${JSON.stringify(downloadUrl)}`,
    `    sha512: ${JSON.stringify(sha512)}`,
    `    size: ${size}`,
    `path: ${JSON.stringify(artifactName)}`,
    `sha512: ${JSON.stringify(sha512)}`,
    `releaseChannel: ${JSON.stringify(releaseChannel)}`,
    `rolloutPercentage: ${Math.min(100, Math.max(0, Math.round(Number(rolloutPercentage) || 0)))}`,
    `releaseDate: ${JSON.stringify(releaseDate)}`,
    ''
  ].join('\n')
}

// 解析指定依赖真实使用的 package.json 路径。
function resolvePackageJson (packageName, searchPaths) {
  try {
    return require.resolve(`${packageName}/package.json`, { paths: searchPaths })
  } catch (error) {
    const entryFile = require.resolve(packageName, { paths: searchPaths })
    let current = path.dirname(entryFile)
    while (current !== path.dirname(current)) {
      const packageFile = path.join(current, 'package.json')
      if (fs.existsSync(packageFile)) return packageFile
      current = path.dirname(current)
    }
    throw error
  }
}

// 返回依赖包在目标 node_modules 中的标准目录。
function getTargetPackageRoot (targetNodeModules, packageName) {
  return path.join(targetNodeModules, ...packageName.split('/'))
}

// 递归复制一个依赖包及其生产依赖，并避免重复复制相同版本。
async function copyPackageDependencies (packageName, searchPaths, targetNodeModules, copiedPackages) {
  const packageFile = resolvePackageJson(packageName, searchPaths)
  const packageRoot = path.dirname(packageFile)
  const packageConfig = JSON.parse(await fsp.readFile(packageFile, 'utf8'))
  const copiedVersion = copiedPackages.get(packageName)
  if (copiedVersion) {
    if (copiedVersion !== packageConfig.version) {
      throw new Error(`自动更新依赖 ${packageName} 存在版本冲突：${copiedVersion} / ${packageConfig.version}`)
    }
    return
  }

  copiedPackages.set(packageName, packageConfig.version)
  const targetRoot = getTargetPackageRoot(targetNodeModules, packageName)
  await fsp.mkdir(path.dirname(targetRoot), { recursive: true })
  await fsp.cp(packageRoot, targetRoot, {
    recursive: true,
    filter: (source) => {
      const relative = path.relative(packageRoot, source)
      return !relative.split(path.sep).includes('node_modules')
    }
  })

  const dependencyNames = Object.keys(packageConfig.dependencies || {})
  for (const dependencyName of dependencyNames) {
    await copyPackageDependencies(
      dependencyName,
      [packageRoot, ...searchPaths],
      targetNodeModules,
      copiedPackages
    )
  }
}

// 将 electron-updater 及其生产依赖复制到业务应用目录。
async function copyUpdaterRuntime (sourceNodeModules, targetNodeModules) {
  const copiedPackages = new Map()
  await fsp.mkdir(targetNodeModules, { recursive: true })
  await copyPackageDependencies(
    'electron-updater',
    [path.dirname(sourceNodeModules)],
    targetNodeModules,
    copiedPackages
  )
  return {
    version: copiedPackages.get('electron-updater'),
    packageCount: copiedPackages.size
  }
}

module.exports = {
  copyUpdaterRuntime,
  createUpdateMetadataContent,
  formatNsisProductVersion,
  normalizeBusinessVersion
}
