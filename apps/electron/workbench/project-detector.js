const crypto = require('node:crypto')
const { detectFrontendBuildScript } = require("./project/project-config")
const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { detectProjectNodeRequirement } = require('./node-requirement')

// 扫描时不进入依赖、缓存和历史产物目录。目录本身若有 package.json，仍识别为项目。
const ignoredDirectories = new Set([
  '.git', '.idea', '.next', '.nsis-output', '.nuxt', '.output', '.turbo', '.vite', '.vscode',
  '.cache', '.electron-data', '__pycache__',
  'build', 'coverage', 'dist', 'exe-dist', 'exe-dist-win', 'exe-dist-win-verify',
  'FilesToInstall', 'injected-runtime', 'NSIS', 'SetupScripts',
  'node_modules', 'out', 'out-dist', 'output', 'release', 'releases', 'target',
  'tmp', 'temp', 'vue-dist',
  'UnitySetupSkinNSIS-demo1', 'UnitySetupSkinNSIS-demo2'
])

// 这些目录即使有 package.json 也不是业务项目，避免把依赖包扫进工作区。
const nonProjectDirectories = new Set(['node_modules', 'coverage', '__pycache__'])

function shouldIgnoreDirectory (name) {
  return ignoredDirectories.has(name) || name.startsWith('exe-dist') || name.startsWith('out-dist')
}

function isNonProjectDirectory (name) {
  return nonProjectDirectories.has(name)
}

const lockFiles = [
  { file: 'package-lock.json', manager: 'npm' },
  { file: 'pnpm-lock.yaml', manager: 'pnpm' },
  { file: 'yarn.lock', manager: 'yarn' },
  { file: 'cnpm-lock.yaml', manager: 'cnpm' }
]

const frameworkDependencies = [
  { name: 'next', label: 'next' },
  { name: 'nuxt', label: 'nuxt' },
  { name: '@angular/core', label: 'angular' },
  { name: 'vue', label: 'vue' },
  { name: 'react', label: 'react' },
  { name: 'svelte', label: 'svelte' },
  { name: 'vite', label: 'vite' },
  { name: 'webpack', label: 'webpack' }
]

const electronEntryFiles = ['electron/main.js', 'electron/main.cjs', 'electron/main.ts', 'src/main/index.js', 'src/main/index.ts']

// 判断指定路径是否存在。
async function pathExists (targetPath) {
  return Boolean(await fsp.stat(targetPath).catch(() => null))
}

// 读取并解析 JSON 文件，无法解析时返回空值。
async function readJson (filePath) {
  try {
    return JSON.parse(await fsp.readFile(filePath, 'utf8'))
  } catch {
    return null
  }
}

// 合并生产和开发依赖，供框架与打包器识别使用。
function getDependencies (packageConfig) {
  return {
    ...(packageConfig.dependencies || {}),
    ...(packageConfig.devDependencies || {}),
    ...(packageConfig.optionalDependencies || {})
  }
}

// 优先使用项目自己的锁文件和声明，缺失时继承所属工作区，避免 pnpm 子项目误用 npm。
async function detectPackageManager (projectRoot, packageConfig) {
  for (const lockFile of lockFiles) {
    if (await pathExists(path.join(projectRoot, lockFile.file))) return lockFile.manager
  }
  const configured = String(packageConfig.packageManager || '').split('@')[0]
  if (['npm', 'pnpm', 'yarn', 'cnpm'].includes(configured)) return configured

  // 只继承实际工作区根目录；独立仓库和普通上级目录不能影响当前项目。
  if (await pathExists(path.join(projectRoot, '.git'))) return 'npm'
  const projectDirectory = path.resolve(projectRoot)
  let directory = path.dirname(projectDirectory)
  if (directory === projectDirectory) return 'npm'
  // 工作区也可能位于盘符根目录，先检查当前层再判断是否到达文件系统边界。
  while (true) {
    const parentConfig = await readJson(path.join(directory, 'package.json'))
    if (parentConfig?.workspaces || await pathExists(path.join(directory, 'pnpm-workspace.yaml'))) {
      return detectPackageManager(directory, parentConfig || {})
    }
    const parent = path.dirname(directory)
    if (parent === directory || await pathExists(path.join(directory, '.git'))) break
    directory = parent
  }
  return 'npm'
}

// 根据依赖生成稳定且有实际依据的技术标签。
function detectFrameworks (packageConfig) {
  const dependencies = getDependencies(packageConfig)
  return frameworkDependencies
    .filter((framework) => dependencies[framework.name])
    .map((framework) => framework.label)
}

// 判断项目实际使用的 Electron 打包器。
function detectPackager (packageConfig) {
  const dependencies = getDependencies(packageConfig)
  const scripts = Object.values(packageConfig.scripts || {}).join(' ')
  if (dependencies['electron-builder'] || /\belectron-builder\b/.test(scripts) || packageConfig.build) return 'electron-builder'
  if (dependencies['@electron-forge/cli'] || /\belectron-forge\b/.test(scripts) || packageConfig.config?.forge) return 'electron-forge'
  if (/\bmakensis(?:\.exe)?\b/i.test(scripts)) return 'nsis'
  return ''
}

// 将 Builder 目标配置转换为统一字符串数组。
function normalizeTargetList (value) {
  if (!value) return []
  const targets = Array.isArray(value) ? value : [value]
  return targets
    .map((target) => typeof target === 'string' ? target : target?.target)
    .filter(Boolean)
}

// 读取 Electron Builder 中声明的平台目标。
function detectTargets (packageConfig) {
  const buildConfig = packageConfig.build || {}
  return {
    win: normalizeTargetList(buildConfig.win?.target),
    mac: normalizeTargetList(buildConfig.mac?.target),
    linux: normalizeTargetList(buildConfig.linux?.target)
  }
}

// 返回项目中常用的业务构建和桌面打包命令。
function detectCommands (packageConfig, packageManager, electronNative = false) {
  const scripts = packageConfig.scripts || {}
  const run = (script) => script ? `${packageManager} run ${script}` : ''
  const sharedPackageScript = ['package', 'dist', 'make']
    .find((name) => scripts[name])
  const packageScript = sharedPackageScript || ['build:win', 'build:mac', 'build:linux'].find((name) => scripts[name])
  let frontendBuild = detectFrontendBuildScript(packageConfig)
  if (electronNative) {
    // 原生桌面打包命令不能再次作为页面构建；已有准备脚本仍保留执行。
    if (scripts['build:prepare']) frontendBuild = 'build:prepare'
    else if (isDesktopBuildScript(scripts[frontendBuild])) frontendBuild = ''
  }
  return {
    install: packageManager === 'yarn' ? 'yarn install' : `${packageManager} install`,
    dev: run(scripts.dev ? 'dev' : scripts.serve ? 'serve' : ''),
    build: run(frontendBuild),
    package: run(packageScript),
    packageWin: run(scripts['build:win'] ? 'build:win' : sharedPackageScript),
    packageWin7: run(scripts['build:win7'] ? 'build:win7' : ''),
    packageMac: run(scripts['build:mac'] ? 'build:mac' : sharedPackageScript),
    packageLinux: run(scripts['build:linux'] ? 'build:linux' : sharedPackageScript)
  }
}

// 识别桌面打包入口，避免把生成安装包的脚本再次作为前端编译执行。
function isDesktopBuildScript (scriptBody) {
  return /\belectron-(?:builder|packager|forge)\b|\bpack-app\.js\b/.test(scriptBody || '')
}

// 返回业务与安装包输出目录候选项。
function detectOutputDirectories (packageConfig) {
  const buildConfig = packageConfig.build || {}
  return {
    business: ['dist'],
    package: [buildConfig.directories?.output || 'release']
  }
}

// 生成识别结果的证据说明。
function createEvidence (packageConfig, frameworks, packager, packageManager) {
  const evidence = [`package.json:name=${packageConfig.name || '未命名'}`, `lock:${packageManager}`]
  frameworks.forEach((framework) => evidence.push(`dependency:${framework}`))
  if (packageConfig.main) evidence.push(`main:${packageConfig.main}`)
  if (packager) evidence.push(`packager:${packager}`)
  return evidence
}

// 返回可写入安装包的项目版本，全零占位版本交由 NSIS 默认版本接管。
function resolveProjectVersion (value) {
  const version = String(value || '').trim()
  return /^0(?:\.0){2,3}$/.test(version) ? '1.0.0' : version || '1.0.0'
}

// 查找无需 Electron 依赖也能证明桌面项目身份的主进程入口。
async function detectElectronEntry (projectRoot) {
  for (const relativeFile of electronEntryFiles) {
    if (await pathExists(path.join(projectRoot, relativeFile))) return relativeFile
  }
  return ''
}

// 计算项目关键文件内容指纹，检测配置变化。
async function createProjectFingerprint (projectRoot, files = []) {
  const hash = crypto.createHash('sha256')
  const relativeFiles = [...new Set(['package.json', ...files])].sort()
  for (const relativeFile of relativeFiles) {
    const filePath = path.join(projectRoot, relativeFile)
    const content = await fsp.readFile(filePath).catch(() => null)
    if (!content) continue
    hash.update(relativeFile.replace(/\\/g, '/'))
    hash.update(content)
  }
  return hash.digest('hex')
}

// 读取单个目录并生成统一项目档案。
async function detectProject (projectRoot) {
  const packageFile = path.join(projectRoot, 'package.json')
  const packageConfig = await readJson(packageFile)
  if (!packageConfig) return null

  const packageManager = await detectPackageManager(projectRoot, packageConfig)
  const frameworks = detectFrameworks(packageConfig)
  const packager = detectPackager(packageConfig)
  const dependencies = getDependencies(packageConfig)
  // 只有真实 Electron 依赖和项目内已存在的主入口，才使用原生应用打包分支。
  const mainFile = packageConfig.main ? path.resolve(projectRoot, packageConfig.main) : ''
  const mainRelative = mainFile ? path.relative(path.resolve(projectRoot), mainFile) : ''
  const electronNative = Boolean(dependencies.electron && mainRelative && !mainRelative.startsWith('..') && !path.isAbsolute(mainRelative) && (await fsp.stat(mainFile).catch(() => null))?.isFile())
  const electronEntry = await detectElectronEntry(projectRoot)
  const nsisRuntimeFiles = ['electron/main.js', 'electron/preload.js', 'electron/auto-update.js', 'electron/update-config.js', 'electron/update-error.js']
  const nsisCompatible = (await Promise.all(nsisRuntimeFiles.map((file) => pathExists(path.join(projectRoot, file))))).every(Boolean)
  const resolvedPackager = packager || (electronNative ? 'electron-builder' : nsisCompatible ? 'nsis' : '')
  const nodeRequirement = detectProjectNodeRequirement(packageConfig)
  const desktop = Boolean(packageConfig.main || dependencies.electron || packager || electronEntry)
  const commands = detectCommands(packageConfig, packageManager, electronNative)
  const name = String(packageConfig.name || path.basename(projectRoot))
  const displayName = path.basename(projectRoot)
  const keyFiles = lockFiles.map((item) => item.file)
  const id = crypto.createHash('sha256').update(path.resolve(projectRoot).toLowerCase()).digest('hex').slice(0, 16)

  return {
    id,
    name,
    displayName,
    version: resolveProjectVersion(packageConfig.version),
    root: path.resolve(projectRoot),
    frameworks,
    projectKind: desktop ? 'desktop' : 'web',
    electronNative,
    // 只有项目显式声明独立打包能力，且存在实际脚本时才展示模式切换。
    standalonePackage: packageConfig.workbench?.standalonePackage === true && Boolean(commands.packageWin),
    packageManager,
    commands,
    outputDirectories: detectOutputDirectories(packageConfig),
    packager: resolvedPackager,
    targets: detectTargets(packageConfig),
    evidence: [...createEvidence(packageConfig, frameworks, resolvedPackager, packageManager), ...(electronEntry ? [`electron:${electronEntry}`] : [])],
    confidence: desktop && resolvedPackager ? 'high' : frameworks.length > 0 ? 'medium' : 'low',
    warnings: desktop && !resolvedPackager ? ['检测到 Electron 项目，但未识别到桌面打包器'] : [],
    missingFields: desktop ? [] : ['desktopPackager'],
    nodeEngine: nodeRequirement.nodeEngine,
    opensslLegacyProvider: nodeRequirement.opensslLegacyProvider,
    fingerprint: await createProjectFingerprint(projectRoot, keyFiles)
  }
}

// 在深度限制内递归查找包含 package.json 的项目目录。
async function collectProjectDirectories (currentDirectory, depth, maxDepth, results) {
  if (await pathExists(path.join(currentDirectory, 'package.json'))) results.push(currentDirectory)
  if (depth >= maxDepth) return

  const entries = await fsp.readdir(currentDirectory, { withFileTypes: true }).catch(() => [])
  const directories = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .sort((left, right) => left.name.localeCompare(right.name))
  for (const directory of directories) {
    const child = path.join(currentDirectory, directory.name)
    if (isNonProjectDirectory(directory.name)) continue
    if (shouldIgnoreDirectory(directory.name)) {
      if (await pathExists(path.join(child, 'package.json'))) results.push(child)
      continue
    }
    await collectProjectDirectories(child, depth + 1, maxDepth, results)
  }
}

// 扫描指定仓库并按目录返回所有独立项目档案。
async function scanProjects (rootDirectory, options = {}) {
  const root = path.resolve(rootDirectory)
  const maxDepth = Number.isInteger(options.maxDepth) ? Math.max(0, options.maxDepth) : 4
  const directoryName = String(options.directoryName || '').trim().toLowerCase()
  const directories = []
  await collectProjectDirectories(root, 0, maxDepth, directories)
  const projects = []
  const matchedDirectories = directoryName
    ? directories.filter((directory) => path.basename(directory).toLowerCase() === directoryName)
    : directories
  for (const directory of matchedDirectories.sort((left, right) => left.localeCompare(right))) {
    const project = await detectProject(directory)
    if (project) projects.push(project)
  }
  return projects
}

module.exports = {
  createProjectFingerprint,
  detectProject,
  isDesktopBuildScript,
  scanProjects
}
