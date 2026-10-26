const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { spawn } = require('node:child_process')
const { writeFileAtomic } = require('./atomic-write')

// 读取 JSON 文件，文件不存在或内容无效时返回空值。
async function readJson (filePath) {
  try {
    return JSON.parse(await fsp.readFile(filePath, 'utf8'))
  } catch {
    return null
  }
}

// 从 package-lock 的安装路径中提取完整 npm 包名。
function packageNameFromLockPath (lockPath) {
  const normalized = String(lockPath || '').replace(/\\/g, '/')
  const marker = '/node_modules/'
  const source = normalized.includes(marker) ? normalized.slice(normalized.lastIndexOf(marker) + marker.length) : normalized.replace(/^node_modules\//, '')
  const parts = source.split('/').filter(Boolean)
  return parts[0]?.startsWith('@') ? parts.slice(0, 2).join('/') : (parts[0] || '')
}

// 解析 npm 锁文件并标记直接依赖、开发依赖和许可证。
function parsePackageLock (lock, packageConfig = {}) {
  const directNames = new Set([
    ...Object.keys(packageConfig.dependencies || {}),
    ...Object.keys(packageConfig.devDependencies || {}),
    ...Object.keys(packageConfig.optionalDependencies || {})
  ])
  const developmentNames = new Set(Object.keys(packageConfig.devDependencies || {}))
  const packages = []
  for (const [lockPath, entry] of Object.entries(lock?.packages || {})) {
    if (!lockPath || !entry?.version) continue
    const name = entry.name || packageNameFromLockPath(lockPath)
    if (!name) continue
    packages.push({
      name,
      version: String(entry.version),
      license: typeof entry.license === 'string' ? entry.license : '',
      direct: directNames.has(name),
      development: developmentNames.has(name) || Boolean(entry.dev),
      path: lockPath,
      dependencies: Object.keys(entry.dependencies || {})
    })
  }
  return packages
}

// 在没有 npm 锁文件时根据 package.json 返回可识别的直接依赖。
function parsePackageManifest (packageConfig = {}) {
  const groups = [
    ['dependencies', false],
    ['devDependencies', true],
    ['optionalDependencies', false]
  ]
  const result = new Map()
  for (const [key, development] of groups) {
    for (const [name, version] of Object.entries(packageConfig[key] || {})) {
      result.set(name, { name, version: String(version), license: '', direct: true, development, path: '', dependencies: [] })
    }
  }
  return [...result.values()]
}

// 执行包管理器只读安全审计，命令和参数由工作台固定生成。
async function runDependencyAudit (project, timeoutMs = 120000) {
  const packageManager = ['npm', 'cnpm', 'pnpm', 'yarn'].includes(project.packageManager) ? project.packageManager : 'npm'
  const args = packageManager === 'yarn' ? ['npm', 'audit', '--json'] : ['audit', '--json']
  return new Promise((resolve) => {
    const child = spawn(packageManager, args, { cwd: project.root, windowsHide: true, shell: false, env: process.env })
    let stdout = ''
    let stderr = ''
    const timer = setTimeout(() => child.kill(), Math.max(1000, Number(timeoutMs) || 120000))
    child.stdout.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('error', (error) => {
      clearTimeout(timer)
      resolve({ status: 'unavailable', message: error.message, vulnerabilities: {} })
    })
    child.on('close', () => {
      clearTimeout(timer)
      try {
        const parsed = JSON.parse(stdout)
        resolve({ status: 'completed', message: '', vulnerabilities: parsed.metadata?.vulnerabilities || parsed.data?.vulnerabilities || {}, raw: parsed })
      } catch {
        resolve({ status: 'unavailable', message: stderr.trim() || '依赖审计没有返回有效 JSON', vulnerabilities: {} })
      }
    })
  })
}

// 读取项目依赖结构，可按用户请求附带包管理器安全审计结果。
async function inspectDependencies (project, options = {}) {
  const packageConfig = await readJson(path.join(project.root, 'package.json'))
  if (!packageConfig) throw new Error('项目缺少有效的 package.json')
  const packageLock = await readJson(path.join(project.root, 'package-lock.json'))
  const packages = packageLock?.packages ? parsePackageLock(packageLock, packageConfig) : parsePackageManifest(packageConfig)
  const audit = options.runAudit ? await runDependencyAudit(project, options.timeoutMs) : { status: 'not-run', message: '', vulnerabilities: {} }
  const directCount = packages.filter((item) => item.direct).length
  return {
    projectId: project.id,
    projectName: packageConfig.name || project.name || project.id,
    projectVersion: packageConfig.version || '',
    packageManager: project.packageManager || 'npm',
    lockFile: packageLock ? 'package-lock.json' : '',
    generatedAt: new Date().toISOString(),
    totalCount: packages.length,
    directCount,
    transitiveCount: Math.max(0, packages.length - directCount),
    vulnerabilities: audit.vulnerabilities,
    auditStatus: audit.status,
    auditMessage: audit.message,
    packages
  }
}

// 生成依赖许可证报告，未知许可证单独计数供人工确认。
async function inspectLicenses (project) {
  const report = await inspectDependencies(project)
  const items = report.packages.map((item) => ({ name: item.name, version: item.version, license: item.license || 'UNKNOWN', direct: item.direct, development: item.development, path: item.path }))
  return {
    projectId: project.id,
    generatedAt: new Date().toISOString(),
    totalCount: items.length,
    unknownCount: items.filter((item) => item.license === 'UNKNOWN').length,
    items
  }
}

// 创建依赖质量服务，统一保存并限制历史报告数量。
function createDependencyQuality (dataRoot) {
  const reportRoot = path.join(dataRoot, 'dependency-quality')

  // 校验项目 ID 并返回报告目录。
  function projectDirectory (projectId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(String(projectId || ''))) throw new Error('项目 ID 格式无效')
    return path.join(reportRoot, String(projectId))
  }

  // 保存报告并只保留最近二十份同类记录。
  async function saveReport (projectId, type, report) {
    const directory = projectDirectory(projectId)
    await fsp.mkdir(directory, { recursive: true })
    const filePath = path.join(directory, `${type}-${Date.now()}.json`)
    await writeFileAtomic(filePath, `${JSON.stringify(report, null, 2)}\n`)
    const entries = (await fsp.readdir(directory, { withFileTypes: true })).filter((entry) => entry.isFile() && entry.name.startsWith(`${type}-`)).sort((left, right) => right.name.localeCompare(left.name))
    await Promise.all(entries.slice(20).map((entry) => fsp.rm(path.join(directory, entry.name), { force: true })))
    return report
  }

  return {
    inspectDependencies: async (project, options) => saveReport(project.id, 'dependencies', await inspectDependencies(project, options)),
    inspectLicenses: async (project) => saveReport(project.id, 'licenses', await inspectLicenses(project)),
    saveReport
  }
}

module.exports = {
  createDependencyQuality,
  inspectDependencies,
  inspectLicenses,
  packageNameFromLockPath,
  parsePackageLock,
  runDependencyAudit
}
