const fsp = require('node:fs').promises
const path = require('node:path')
const { createProjectSlug } = require('./project-config')

const outputDirectoryName = '.nsis-output'
const outputGitignoreContent = '# Electron 工作台构建产物，不纳入工作台 Git。\n*\n'
const buildStampPattern = /^\d{8}-\d{6}(?:-\d+)?$/
const updateMetadataNames = new Set(['latest.yml', 'latest-mac.yml', 'latest-linux.yml'])

function resolveProjectRoot (projectRoot = '') {
  const root = String(projectRoot || '').trim()
  return root && path.isAbsolute(root) ? path.resolve(root) : ''
}

function getLegacyElectronOutputRoot (projectRoot = '') {
  const resolvedRoot = resolveProjectRoot(projectRoot)
  return resolvedRoot ? path.join(resolvedRoot, 'electron', outputDirectoryName) : ''
}

function getProjectLocalOutputRoot (projectRoot = '') {
  const resolvedRoot = resolveProjectRoot(projectRoot)
  return resolvedRoot ? path.join(resolvedRoot, outputDirectoryName) : ''
}

// 返回当前运行的工作台 apps/electron 目录，仓库换盘符或换机器时跟着变。
function getWorkbenchElectronRoot () {
  return path.resolve(path.resolve(__dirname, "../.."))
}

// 产物写在当前工作台的 .nsis-output，不写入被打包的业务项目，也不写死盘符路径。
function getElectronOutputRoot (projectRoot = '') {
  const configuredRoot = String(process.env.ELECTRON_PROJECT_OUTPUT_ROOT || '').trim()
  if (configuredRoot && !path.isAbsolute(configuredRoot)) throw new Error('Electron 产物根目录必须使用绝对路径')
  if (configuredRoot) return path.resolve(configuredRoot)
  return path.join(getWorkbenchElectronRoot(), outputDirectoryName)
}

// 工作台产物显示为 apps/electron/.nsis-output/...，避免界面看起来像固定在某一台机器的盘符。
function formatWorkbenchOutputPath (filePath) {
  const resolved = path.resolve(String(filePath || ''))
  const workbenchRoot = getWorkbenchElectronRoot()
  const relative = path.relative(workbenchRoot, resolved)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return resolved
  return path.join('apps', 'electron', relative)
}

// 按被打包项目的目录名，在工作台产物根下隔离各项目安装包。
function getProjectOutputRoot (projectRoot) {
  if (!projectRoot || !path.isAbsolute(projectRoot)) throw new Error('缺少项目产物目录参数')
  const root = path.resolve(projectRoot)
  const projectName = createProjectSlug(path.basename(root))
  return path.join(getElectronOutputRoot(root), projectName)
}

async function moveEntry (from, to, isDirectory) {
  try {
    await fsp.rename(from, to)
  } catch (error) {
    if (!['EPERM', 'EACCES', 'EXDEV'].includes(error?.code)) throw error
    if (isDirectory) {
      await moveDirectoryContents(from, to)
      await fsp.rm(from, { recursive: true, force: true })
      return
    }
    await fsp.copyFile(from, to)
    await fsp.rm(from, { force: true })
  }
}

async function moveDirectoryContents (source, target) {
  await fsp.mkdir(target, { recursive: true })
  const entries = await fsp.readdir(source, { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    if (entry.name === '.gitignore') continue
    const from = path.join(source, entry.name)
    const to = path.join(target, entry.name)
    const existing = await fsp.stat(to).catch(() => null)
    if (existing?.isDirectory() && entry.isDirectory()) {
      await moveDirectoryContents(from, to)
      const leftover = await fsp.readdir(from).catch(() => [])
      if (leftover.length === 0) await fsp.rm(from, { recursive: true, force: true })
      continue
    }
    if (existing) continue
    await moveEntry(from, to, entry.isDirectory())
  }
}

async function migrateProjectLocalOutput (sourceRoot, nextRoot) {
  if (!sourceRoot || path.resolve(sourceRoot) === path.resolve(nextRoot)) return
  const sourceStat = await fsp.stat(sourceRoot).catch(() => null)
  if (!sourceStat?.isDirectory()) return
  await moveDirectoryContents(sourceRoot, nextRoot)
  await fsp.rm(sourceRoot, { recursive: true, force: true })
}

// 把误写入业务项目的 .nsis-output 迁到工作台，并删掉因此留下的空 electron 目录。
async function migrateLegacyProjectOutput (projectRoot) {
  const nextRoot = getElectronOutputRoot(projectRoot)
  const resolved = resolveProjectRoot(projectRoot)
  if (!resolved) return nextRoot
  await migrateProjectLocalOutput(getLegacyElectronOutputRoot(resolved), nextRoot)
  await migrateProjectLocalOutput(getProjectLocalOutputRoot(resolved), nextRoot)
  const electronDirectory = path.join(resolved, 'electron')
  const remaining = await fsp.readdir(electronDirectory).catch(() => null)
  if (remaining && remaining.length === 0) await fsp.rm(electronDirectory, { recursive: true, force: true })
  return nextRoot
}

// 在工作台产物根目录写入忽略规则，避免安装包进入工作台 Git。
async function ensureProjectOutputIgnored (projectRoot) {
  await migrateLegacyProjectOutput(projectRoot)
  const outputRoot = getElectronOutputRoot(projectRoot)
  await fsp.mkdir(outputRoot, { recursive: true })
  const gitignorePath = path.join(outputRoot, '.gitignore')
  const current = await fsp.readFile(gitignorePath, 'utf8').catch(() => '')
  if (current !== outputGitignoreContent) await fsp.writeFile(gitignorePath, outputGitignoreContent, 'utf8')
  return outputRoot
}

function padTimeUnit (value, width = 2) {
  return String(value).padStart(width, '0')
}

// 生成本次打包使用的目录名，精确到秒；同秒冲突时由调用方追加序号。
function createBuildStamp (date = new Date()) {
  return `${date.getFullYear()}${padTimeUnit(date.getMonth() + 1)}${padTimeUnit(date.getDate())}-${padTimeUnit(date.getHours())}${padTimeUnit(date.getMinutes())}${padTimeUnit(date.getSeconds())}`
}

function isBuildStampName (name) {
  return buildStampPattern.test(String(name || ''))
}

function platformOutputParts (directory, outputRoot) {
  const resolved = path.resolve(directory)
  const root = path.resolve(outputRoot)
  const relative = path.relative(root, resolved)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return []
  return relative.split(path.sep).filter(Boolean)
}

// 判断目录是否为平台产物根目录，例如 win/，其中存放本地更新镜像。
function isPlatformOutputDirectory (directory, outputRoot) {
  const parts = platformOutputParts(directory, outputRoot)
  return parts.length === 1 && /^[a-z][a-z0-9-]*$/.test(parts[0])
}

// 判断目录是否为平台类型下的一次独立打包目录。
function isVersionedBuildDirectory (directory, outputRoot) {
  const parts = platformOutputParts(directory, outputRoot)
  return parts.length === 2 && /^[a-z][a-z0-9-]*$/.test(parts[0]) && isBuildStampName(parts[1])
}

async function directoryHasUpdateMetadata (directory) {
  const entries = await fsp.readdir(directory).catch(() => [])
  return entries.some((name) => updateMetadataNames.has(String(name || '').toLowerCase()))
}

async function readDirectoryMtime (directory) {
  const entries = await fsp.readdir(directory).catch(() => [])
  const metadataName = entries.find((name) => updateMetadataNames.has(String(name || '').toLowerCase()))
  const target = metadataName ? path.join(directory, metadataName) : directory
  const stat = await fsp.stat(target).catch(() => null)
  return stat?.mtimeMs || 0
}

// 在平台目录及其一次打包子目录中选出最新的 latest.yml 所在目录，供发布和更新演练使用。
async function resolveLatestOutputDirectory (outputDirectory) {
  const resolved = path.resolve(outputDirectory)
  const entries = await fsp.readdir(resolved, { withFileTypes: true }).catch(() => [])
  const candidates = []
  if (await directoryHasUpdateMetadata(resolved)) {
    candidates.push({ directory: resolved, mtimeMs: await readDirectoryMtime(resolved) })
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const child = path.join(resolved, entry.name)
    if (!await directoryHasUpdateMetadata(child)) continue
    candidates.push({ directory: child, mtimeMs: await readDirectoryMtime(child) })
  }
  if (!candidates.length) return resolved
  candidates.sort((left, right) => right.mtimeMs - left.mtimeMs || right.directory.localeCompare(left.directory))
  return candidates[0].directory
}

// 确保并返回目标项目指定类型的产物目录，保留其中已有历史产物。
async function prepareProjectOutputDirectory (projectRoot, type) {
  if (!projectRoot || !path.isAbsolute(projectRoot) || !/^[a-z][a-z0-9-]*$/.test(String(type || ''))) throw new Error('缺少项目产物目录参数')
  await ensureProjectOutputIgnored(projectRoot)
  const outputDirectory = path.join(getProjectOutputRoot(projectRoot), type)
  await fsp.mkdir(outputDirectory, { recursive: true })
  return outputDirectory
}

// 为一次打包创建独立子目录，避免覆盖同平台已有安装包。
async function prepareVersionedProjectOutputDirectory (projectRoot, type, now = new Date()) {
  const typeDirectory = await prepareProjectOutputDirectory(projectRoot, type)
  const stamp = createBuildStamp(now)
  let suffix = 0
  while (true) {
    const directoryName = suffix === 0 ? stamp : `${stamp}-${suffix + 1}`
    const outputDirectory = path.join(typeDirectory, directoryName)
    try {
      await fsp.mkdir(outputDirectory)
      return outputDirectory
    } catch (error) {
      if (error?.code !== 'EEXIST') throw error
      suffix += 1
    }
  }
}

module.exports = {
  createBuildStamp,
  ensureProjectOutputIgnored,
  formatWorkbenchOutputPath,
  getElectronOutputRoot,
  getLegacyElectronOutputRoot,
  getProjectOutputRoot,
  getWorkbenchElectronRoot,
  isBuildStampName,
  isPlatformOutputDirectory,
  isVersionedBuildDirectory,
  migrateLegacyProjectOutput,
  outputDirectoryName,
  outputGitignoreContent,
  prepareProjectOutputDirectory,
  prepareVersionedProjectOutputDirectory,
  resolveLatestOutputDirectory
}
