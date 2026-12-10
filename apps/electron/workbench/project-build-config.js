const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { assertPathInside } = require('./ipc-guard')

const configDirectoryName = '.electron-workbench'
const workbenchRoot = path.resolve(__dirname, '..')
const assetFields = ['appIcon', 'installIcon', 'uninstallIcon', 'welcomeBackground', 'directoryBackground', 'finishBackground', 'uninstallBackground']
// 仅保存安装表单字段；工作区身份与执行目录重新识别，密码仍只从环境变量读取。
const configFields = [
  'template', 'buildMode', 'productName', 'notificationTitle', 'installAppendPath',
  'defaultSetupPath', 'licenseAgreementText', 'licenseContent', 'licenseFormat',
  'version', 'publisher', 'legal', 'outputName', 'installIcon', 'uninstallIcon', 'appIcon',
  'welcomeBackground', 'directoryBackground', 'finishBackground', 'uninstallBackground',
  'packageManager', 'buildCommand', 'packageCommand', 'packager', 'artifactOutputDirectory',
  'targetPlatform', 'signaturePolicy', 'signCertificatePath', 'signTimestampUrl',
  'windowsRuntime', 'windowsArch', 'updateFeedUrl', 'headerColor'
]

// 保留已知表单字段和明确选择的打包模式，避免历史配置覆盖用户选择。
function pickProjectBuildConfig (config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('项目构建配置格式无效')
  const picked = Object.fromEntries(configFields.filter((key) => typeof config[key] === 'string').map((key) => [key, config[key]]))
  if (typeof config.standalonePackage === 'boolean') picked.standalonePackage = config.standalonePackage
  return picked
}

// 内置资源相对当前工作台解析，自选资源相对项目配置目录解析，项目换位置后仍可读取。
function resolveAssetPaths (projectRoot, config) {
  const resolved = { ...config }
  const directory = path.join(projectRoot, configDirectoryName)
  for (const key of assetFields) {
    const value = config[key]
    if (!value) continue
    if (value.startsWith('workbench:')) resolved[key] = assertPathInside(workbenchRoot, path.resolve(workbenchRoot, value.slice('workbench:'.length)), '内置资源')
    else if (!path.isAbsolute(value)) resolved[key] = assertPathInside(directory, path.resolve(directory, value), '项目配置资源')
  }
  return resolved
}

// 内置图标只记录工具内相对位置；用户选择的图片复制到项目忽略目录，不依赖原文件位置。
async function storeAssetPaths (projectRoot, config) {
  const stored = { ...config }
  const directory = path.join(projectRoot, configDirectoryName)
  for (const key of assetFields) {
    if (!config[key]) continue
    const source = path.resolve(config[key])
    const relative = path.relative(workbenchRoot, source).split(path.sep).join('/')
    if (/^UnitySetupSkinNSIS-demo[12]\//.test(relative)) {
      stored[key] = `workbench:${relative}`
      continue
    }
    const relativeAsset = `assets/${key}${path.extname(source)}`
    const target = path.join(directory, relativeAsset)
    await fsp.mkdir(path.dirname(target), { recursive: true })
    if (path.relative(source, target)) await fsp.copyFile(source, target)
    stored[key] = relativeAsset
  }
  return stored
}

// 从当前项目读取本机配置；文件损坏时明确提示，避免静默使用错误的产品参数。
async function readProjectBuildConfig (projectRoot) {
  const file = path.join(projectRoot, configDirectoryName, 'config.json')
  let content
  try { content = await fsp.readFile(file, 'utf8') } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
  try {
    const saved = JSON.parse(content)
    if (saved.format !== 1) throw new Error('配置版本无效')
    return resolveAssetPaths(projectRoot, pickProjectBuildConfig(saved.config))
  } catch {
    throw new Error(`项目构建配置无法读取，请检查 ${file}`)
  }
}

// 先写目录自身的 Git 忽略规则，再原子保存配置，不修改项目已有的根忽略文件。
async function saveProjectBuildConfig (projectRoot, config) {
  const picked = pickProjectBuildConfig(config)
  const directory = path.join(projectRoot, configDirectoryName)
  await fsp.mkdir(directory, { recursive: true })
  await writeFileAtomic(path.join(directory, '.gitignore'), '# Electron 本机安装配置，不纳入 Git。\n*\n')
  const stored = await storeAssetPaths(projectRoot, picked)
  const file = path.join(directory, 'config.json')
  await writeFileAtomic(file, `${JSON.stringify({ format: 1, config: stored }, null, 2)}\n`)
  return { path: file, config: resolveAssetPaths(projectRoot, stored) }
}

module.exports = { readProjectBuildConfig, saveProjectBuildConfig }
