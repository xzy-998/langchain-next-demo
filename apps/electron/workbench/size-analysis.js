const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')

const categoryExtensions = {
  javascript: new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.vue']),
  styles: new Set(['.css', '.scss', '.sass', '.less', '.styl']),
  images: new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico', '.bmp', '.avif']),
  fonts: new Set(['.woff', '.woff2', '.ttf', '.otf', '.eot']),
  archives: new Set(['.zip', '.7z', '.rar', '.gz', '.tar', '.xz', '.bz2']),
  documents: new Set(['.md', '.txt', '.doc', '.docx', '.pdf', '.xls', '.xlsx', '.json', '.yml', '.yaml', '.xml'])
}

const budgetDimensionNames = ['installedBytes', 'resourceBytes', 'nativeBytes', 'singleFileBytes', 'deltaBytes']

// 标准化安装后体积、资源、原生模块、单文件和版本增量预算。
function normalizeSizeBudget (budget = {}) {
  const normalized = {
    totalBytes: Math.max(0, Number(budget.totalBytes) || Number(budget.installedBytes) || 0),
    warningBytes: Math.max(0, Number(budget.warningBytes) || 0)
  }
  for (const name of budgetDimensionNames) normalized[name] = Math.max(0, Number(budget[name]) || 0)
  if (!normalized.installedBytes) normalized.installedBytes = normalized.totalBytes
  return normalized
}

// 按各体积维度独立判断超限，并返回统一的总体状态。
function evaluateSizeBudget (metrics = {}, budget = {}) {
  const normalized = normalizeSizeBudget(budget)
  const dimensions = budgetDimensionNames.map((name) => {
    const value = Math.max(0, Number(metrics[name]) || 0)
    const limit = normalized[name]
    return { name, value, limit, status: limit > 0 && value > limit ? 'over' : 'within', remainingBytes: limit > 0 ? limit - value : 0 }
  })
  const exceeded = dimensions.filter((item) => item.status === 'over').map((item) => item.name)
  const installed = Math.max(0, Number(metrics.installedBytes) || 0)
  const warning = normalized.warningBytes > 0 && installed > normalized.warningBytes
  return { ...normalized, status: exceeded.length ? 'over' : warning ? 'warning' : 'within', exceeded, dimensions }
}

// 将文件扩展名归类，便于工作台按资源类型汇总体积。
function classifyFile (filePath) {
  const extension = path.extname(filePath).toLowerCase()
  for (const [category, extensions] of Object.entries(categoryExtensions)) {
    if (extensions.has(extension)) return category
  }
  if (['.exe', '.dll', '.so', '.dylib', '.node', '.bin', '.dat'].includes(extension)) return 'binary'
  return 'other'
}

// 将字节数转换为稳定的可读字符串，避免渲染层重复实现格式化。
function formatBytes (bytes) {
  const value = Number(bytes) || 0
  if (value < 1024) return `${value} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let amount = value
  let index = -1
  do {
    amount /= 1024
    index += 1
  } while (amount >= 1024 && index < units.length - 1)
  return `${amount.toFixed(amount >= 10 ? 0 : 1)} ${units[index]}`
}

// 生成文件摘要，用于在不读取完整文件内容的前提下识别重复文件。
async function digestFile (filePath, signal) {
  const hash = crypto.createHash('sha256')
  const stream = require('node:fs').createReadStream(filePath)
  return new Promise((resolve, reject) => {
    stream.on('data', (chunk) => {
      if (signal?.aborted) {
        stream.destroy(new Error('体积扫描已取消'))
        return
      }
      hash.update(chunk)
    })
    stream.on('error', reject)
    stream.on('end', () => resolve(hash.digest('hex')))
  })
}

// 递归列出目录中的普通文件，跳过符号链接避免扫描边界和循环。
async function listFiles (root, options = {}) {
  const files = []
  const ignoredDirectories = new Set(['.git', '.electron-data', 'node_modules', 'coverage', '__pycache__'])
  const maxFiles = Math.max(1, Number(options.maxFiles) || 100000)
  const directories = [path.resolve(root)]
  while (directories.length && files.length < maxFiles) {
    if (options.signal?.aborted) throw new Error('体积扫描已取消')
    const directory = directories.pop()
    const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
    for (const entry of entries) {
      if (options.signal?.aborted) throw new Error('体积扫描已取消')
      const fullPath = path.join(directory, entry.name)
      if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) directories.push(fullPath)
      else if (entry.isFile()) {
        files.push(fullPath)
        if (files.length >= maxFiles) break
      }
    }
  }
  return files
}

// 使用固定数量的工作协程处理列表，避免一次创建过多磁盘任务。
async function mapWithConcurrency (items, concurrency, mapper) {
  const results = new Array(items.length)
  let nextIndex = 0
  const workerCount = Math.min(items.length, Math.max(1, Number(concurrency) || 4))
  async function work () {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await mapper(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: workerCount }, () => work()))
  return results
}

// 创建 Electron 工作台体积分析服务，统一提供扫描、预算和历史快照能力。
function createSizeAnalysis (dataRoot) {
  const root = path.join(dataRoot, 'size-analysis')

  // 校验并生成项目数据目录，防止项目 ID 产生目录穿越。
  function projectDirectory (projectId) {
    const id = String(projectId || '')
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('项目 ID 格式无效')
    return path.join(root, id)
  }

  // 读取项目配置文件，兼容首次使用时目录尚未创建的情况。
  async function loadConfig (projectId) {
    try {
      return JSON.parse(await fsp.readFile(path.join(projectDirectory(projectId), 'config.json'), 'utf8'))
    } catch {
      return {}
    }
  }

  // 保存项目体积预算并返回标准化配置。
  async function saveBudget (projectId, budget = {}) {
    const directory = projectDirectory(projectId)
    const payload = {
      ...normalizeSizeBudget(budget),
      updatedAt: new Date().toISOString()
    }
    await fsp.mkdir(directory, { recursive: true })
    await writeFileAtomic(path.join(directory, 'config.json'), `${JSON.stringify(payload, null, 2)}\n`)
    return payload
  }

  // 返回项目当前体积预算。
  async function getBudget (projectId) {
    const config = await loadConfig(projectId)
    return {
      ...normalizeSizeBudget(config),
      updatedAt: config.updatedAt || ''
    }
  }

  // 根据实际体积和预算计算预算状态及剩余空间。
  function resolveBudget (metrics, budget) {
    const result = evaluateSizeBudget(metrics, budget)
    const limit = Number(result.installedBytes) || 0
    return { ...result, remainingBytes: limit > 0 ? limit - metrics.installedBytes : 0, remainingText: limit > 0 ? formatBytes(Math.max(0, limit - metrics.installedBytes)) : '未设置' }
  }

  // 生成针对大文件、重复文件和依赖目录的可执行瘦身建议。
  function createRecommendations (files, duplicates, totalBytes) {
    const recommendations = []
    if (duplicates.length) {
      const duplicateBytes = duplicates.reduce((sum, group) => sum + group.reclaimableBytes, 0)
      recommendations.push({ code: 'duplicate-files', level: 'high', title: '清理重复文件', message: `${duplicates.length} 组文件内容重复，可释放约 ${formatBytes(duplicateBytes)}`, reclaimableBytes: duplicateBytes })
    }
    const largeFiles = files.filter((file) => file.size >= 10 * 1024 * 1024)
    if (largeFiles.length) {
      recommendations.push({ code: 'large-files', level: 'medium', title: '检查大文件', message: `${largeFiles.length} 个文件超过 10 MB，建议确认是否需要随包发布`, reclaimableBytes: 0 })
    }
    const dependencyBytes = files.filter((file) => file.relativePath.split(path.sep).includes('node_modules')).reduce((sum, file) => sum + file.size, 0)
    if (dependencyBytes > 0) {
      recommendations.push({ code: 'dependency-files', level: 'medium', title: '优化依赖产物', message: `node_modules 占用 ${formatBytes(dependencyBytes)}，建议检查生产依赖和打包排除项`, reclaimableBytes: 0 })
    }
    if (!recommendations.length) recommendations.push({ code: 'healthy', level: 'info', title: '体积结构良好', message: `当前扫描体积为 ${formatBytes(totalBytes)}，未发现明显重复或超大文件`, reclaimableBytes: 0 })
    return recommendations
  }

  // 扫描项目目录并返回完整体积分析报告。
  async function scan ({ root: scanRoot, projectId, largestLimit = 20, maxFiles = 100000, concurrency = 4, signal } = {}) {
    const normalizedRoot = path.resolve(scanRoot || '')
    const filePaths = await listFiles(normalizedRoot, { maxFiles, signal })
    const fileResults = await mapWithConcurrency(filePaths, concurrency, async (filePath) => {
      if (signal?.aborted) throw new Error('体积扫描已取消')
      const stat = await fsp.stat(filePath).catch(() => null)
      if (!stat?.isFile()) return null
      const size = stat.size
      return { path: filePath, relativePath: path.relative(normalizedRoot, filePath), name: path.basename(filePath), extension: path.extname(filePath).toLowerCase(), category: classifyFile(filePath), size, sizeText: formatBytes(size), modifiedAt: stat.mtime.toISOString() }
    })
    const files = fileResults.filter(Boolean)
    const categories = {}
    for (const file of files) {
      const category = categories[file.category] || { fileCount: 0, totalBytes: 0, totalText: formatBytes(0) }
      category.fileCount += 1
      category.totalBytes += file.size
      category.totalText = formatBytes(category.totalBytes)
      categories[file.category] = category
    }
    const sizeGroups = new Map()
    for (const file of files.filter((item) => item.size > 0)) {
      const group = sizeGroups.get(file.size) || []
      group.push(file)
      sizeGroups.set(file.size, group)
    }
    const hashGroups = new Map()
    const duplicateCandidates = [...sizeGroups.values()].filter((group) => group.length > 1).flat()
    const digests = await mapWithConcurrency(duplicateCandidates, concurrency, async (file) => ({ file, digest: await digestFile(file.path, signal) }))
    for (const { file, digest } of digests) {
      const key = `${file.size}:${digest}`
      const group = hashGroups.get(key) || []
      group.push(file)
      hashGroups.set(key, group)
    }
    const duplicates = [...hashGroups.entries()].filter(([, group]) => group.length > 1).map(([key, group]) => ({ hash: key.slice(key.indexOf(':') + 1), size: group[0].size, sizeText: formatBytes(group[0].size), files: group.map((item) => item.relativePath), reclaimableBytes: group[0].size * (group.length - 1), reclaimableText: formatBytes(group[0].size * (group.length - 1)) }))
    const totalBytes = files.reduce((sum, file) => sum + file.size, 0)
    const previous = (await listSnapshots(projectId))[0]
    const metrics = {
      installedBytes: totalBytes,
      resourceBytes: files.filter((file) => ['styles', 'images', 'fonts', 'documents', 'archives'].includes(file.category)).reduce((sum, file) => sum + file.size, 0),
      nativeBytes: files.filter((file) => ['.node', '.dll', '.so', '.dylib'].includes(file.extension)).reduce((sum, file) => sum + file.size, 0),
      singleFileBytes: files.reduce((maximum, file) => Math.max(maximum, file.size), 0),
      deltaBytes: previous ? Math.max(0, totalBytes - Number(previous.totalBytes || 0)) : 0
    }
    const budget = resolveBudget(metrics, await getBudget(projectId))
    return { scannedRoot: normalizedRoot, scannedAt: new Date().toISOString(), fileCount: files.length, truncated: filePaths.length >= Math.max(1, Number(maxFiles) || 100000), totalBytes, totalText: formatBytes(totalBytes), metrics, categories, largestFiles: files.slice().sort((left, right) => right.size - left.size).slice(0, Math.max(1, Number(largestLimit) || 20)), duplicates, budget, recommendations: createRecommendations(files, duplicates, totalBytes) }
  }

  // 保存一次扫描报告作为历史快照，并限制快照数量避免数据目录持续膨胀。
  async function saveSnapshot (projectId, report) {
    const directory = path.join(projectDirectory(projectId), 'snapshots')
    await fsp.mkdir(directory, { recursive: true })
    const id = String(Date.now())
    const snapshot = { ...report, id, projectId, savedAt: new Date().toISOString() }
    await writeFileAtomic(path.join(directory, `${id}.json`), `${JSON.stringify(snapshot, null, 2)}\n`)
    const entries = (await fsp.readdir(directory, { withFileTypes: true })).filter((entry) => entry.isFile() && entry.name.endsWith('.json')).sort((left, right) => right.name.localeCompare(left.name))
    await Promise.all(entries.slice(20).map((entry) => fsp.rm(path.join(directory, entry.name), { force: true })))
    return snapshot
  }

  // 返回项目历史体积快照，最新快照排在前面。
  async function listSnapshots (projectId) {
    const directory = path.join(projectDirectory(projectId), 'snapshots')
    const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
    const snapshots = []
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
      try { snapshots.push(JSON.parse(await fsp.readFile(path.join(directory, entry.name), 'utf8'))) } catch {}
    }
    return snapshots.sort((left, right) => String(right.savedAt).localeCompare(String(left.savedAt)))
  }

  return { getBudget, listSnapshots, saveBudget, saveSnapshot, scan }
}

module.exports = { classifyFile, createSizeAnalysis, evaluateSizeBudget, formatBytes, listFiles, mapWithConcurrency, normalizeSizeBudget }
