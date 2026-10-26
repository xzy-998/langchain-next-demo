// 更新发布前的产物准备服务，负责判断是否需要自动构建当前业务项目。
const fsp = require('node:fs').promises
const path = require('node:path')
const { getPlatformInfo, validateArtifact } = require('./update-publisher-core')
const { getProjectOutputRoot, resolveLatestOutputDirectory } = require("../project/project-output")
const { normalizeWindowsArch, normalizeWindowsRuntime } = require("../../nsis/windows-runtime")

// 从 package.json 的 author 字段提取发布者名称。
function getPublisherName (author, productName) {
  if (typeof author === 'string' && author.trim()) return author.trim()
  if (author && typeof author.name === 'string' && author.name.trim()) return author.name.trim()
  return productName
}

// 生成命令行自动构建使用的 NSIS 配置。
function createPublishBuildConfig ({ projectRoot, packageConfig, project, defaults, version }) {
  const productName = String(packageConfig.productName || packageConfig.name || defaults.productName).trim()
  return {
    ...defaults,
    productName,
    productPathname: productName,
    installAppendPath: productName,
    publisher: getPublisherName(packageConfig.author, productName),
    legal: packageConfig.license ? `${productName} ${packageConfig.license}` : defaults.legal,
    version,
    outputName: `${productName}-${version}.exe`,
    projectRoot,
    packageManager: project.packageManager,
    buildCommand: project.commands.build,
    projectBuildMode: project.frameworks.includes('vite') ? 'vite' : 'webpack',
    windowsRuntime: normalizeWindowsRuntime(process.env.ELECTRON_WINDOWS_RUNTIME),
    windowsArch: normalizeWindowsArch(process.env.ELECTRON_WINDOWS_ARCH, process.env.ELECTRON_WINDOWS_RUNTIME)
  }
}

// 返回当前项目固定的平台产物目录。
function getArtifactDirectory (projectRoot, platform) {
  return path.join(getProjectOutputRoot(projectRoot), getPlatformInfo(platform).directory)
}

// 判断已有产物能否直接用于本次发布，缺失或版本过期时返回空值。
async function readReusableArtifact (directory, platform, version, validate = validateArtifact) {
  try {
    return await validate(directory, platform, version)
  } catch (error) {
    const message = error?.message || ''
    if (error?.code === 'ENOENT' || /找不到|不存在|版本是.+不是/.test(message)) return null
    throw error
  }
}

// 确保本次发布存在版本匹配的产物，必要时自动调用构建服务。
async function preparePublishArtifact (options, dependencies = {}) {
  const validate = dependencies.validateArtifact || validateArtifact
  const rollbackDirectory = String(options.rollbackDirectory || process.env.UPDATE_ROLLBACK_DIRECTORY || '').trim()
  if (rollbackDirectory) {
    const rollback = await validate(path.resolve(rollbackDirectory), options.platform, options.version)
    console.log(`已使用经过校验的历史回退副本：${rollback.artifactPath}`)
    return rollback
  }
  const platformDirectory = getArtifactDirectory(options.projectRoot, options.platform)
  const directory = await resolveLatestOutputDirectory(platformDirectory)
  const existing = await readReusableArtifact(directory, options.platform, options.version, validate)
  if (existing) {
    console.log(`已复用 Electron 工作台产物：${existing.artifactPath}`)
    return existing
  }
  if (process.env.UPDATE_SKIP_BUILD === '1' || options.skipBuild) {
    throw new Error(`找不到 ${options.version} 的本地产物，回滚/跳过构建不会自动重新打包`)
  }
  if (!dependencies.buildArtifact) throw new Error(`缺少 ${getPlatformInfo(options.platform).metadata}，并且当前平台没有可用的自动构建入口`)
  console.log(`未找到 ${options.version} 的本地产物，正在按当前项目最新代码自动构建...`)
  await dependencies.buildArtifact(options)
  return validate(await resolveLatestOutputDirectory(platformDirectory), options.platform, options.version)
}

module.exports = {
  createPublishBuildConfig,
  getArtifactDirectory,
  preparePublishArtifact,
  readReusableArtifact
}
