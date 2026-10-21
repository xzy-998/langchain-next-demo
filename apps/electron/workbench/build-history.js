const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { defaultRetainDays, pruneExpiredFiles } = require('./log-retention')

// 将完整构建日志从记录中提取为独立文本。
function collectLogText (record) {
  return (record.steps || [])
    .flatMap((step) => (step.logs || []).map((line) => `[${step.id}] ${line}`))
    .join('\n')
}

// 创建保存构建摘要和日志的历史服务。
function createBuildHistory (baseDirectory, options = {}) {
  const historyRoot = path.join(baseDirectory, 'history')
  const limit = Number.isInteger(options.limit) ? Math.max(1, options.limit) : 100
  const legacyDirectories = Array.isArray(options.legacyDirectories) ? options.legacyDirectories : []
  const legacyDirectoriesProvider = typeof options.legacyDirectoriesProvider === 'function' ? options.legacyDirectoriesProvider : null
  let migrationPromise = null

  // 校验历史记录或项目 ID，避免路径穿越。
  function assertRecordId (value, label) {
    const id = String(value || '')
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error(`${label}格式无效`)
    return id
  }

  // 返回项目历史记录目录。
  function getProjectDirectory (projectId) {
    return path.join(historyRoot, assertRecordId(projectId, '项目 ID'))
  }

  // 删除一条构建摘要和对应日志文件。
  async function removeRecordFiles (projectId, buildId) {
    const directory = getProjectDirectory(projectId)
    const id = assertRecordId(buildId, '构建 ID')
    await fsp.rm(path.join(directory, `${id}.json`), { force: true })
    await fsp.rm(path.join(directory, `${id}.log`), { force: true })
  }

  // 读取一条历史 JSON 文件。
  async function readRecord (filePath) {
    try {
      return JSON.parse(await fsp.readFile(filePath, 'utf8'))
    } catch {
      return null
    }
  }

  // 将旧版 userData 中分散保存的历史记录迁移到 Electron 项目目录。
  async function migrateLegacyHistory () {
    if (migrationPromise) return migrationPromise
    migrationPromise = (async () => {
      const resolvedLegacyDirectories = legacyDirectoriesProvider ? await legacyDirectoriesProvider() : legacyDirectories
      for (const legacyDirectory of resolvedLegacyDirectories) {
        const legacyRoot = path.join(legacyDirectory, 'history')
        const projectEntries = await fsp.readdir(legacyRoot, { withFileTypes: true }).catch(() => [])
        for (const projectEntry of projectEntries.filter((entry) => entry.isDirectory() && /^[a-zA-Z0-9_-]+$/.test(entry.name))) {
          const sourceDirectory = path.join(legacyRoot, projectEntry.name)
          const targetDirectory = getProjectDirectory(projectEntry.name)
          const records = await fsp.readdir(sourceDirectory, { withFileTypes: true }).catch(() => [])
          for (const record of records.filter((entry) => entry.isFile() && /\.(json|log)$/.test(entry.name))) {
            const targetPath = path.join(targetDirectory, record.name)
            if (await fsp.stat(targetPath).catch(() => null)) continue
            await fsp.mkdir(targetDirectory, { recursive: true })
            await fsp.copyFile(path.join(sourceDirectory, record.name), targetPath).catch(() => {})
          }
        }
      }
    })()
    return migrationPromise
  }

  // 列出符合项目、平台和状态筛选条件的记录。
  async function list (filters = {}) {
    await migrateLegacyHistory()
    const projectDirectories = filters.projectId
      ? [getProjectDirectory(filters.projectId)]
      : (await fsp.readdir(historyRoot, { withFileTypes: true }).catch(() => []))
          .filter((entry) => entry.isDirectory())
          .map((entry) => path.join(historyRoot, entry.name))
    const records = []
    for (const directory of projectDirectories) {
      const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
      for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
        const record = await readRecord(path.join(directory, entry.name))
        if (!record) continue
        if (filters.status && record.status !== filters.status) continue
        if (filters.platform && record.platform !== filters.platform) continue
        records.push(record)
      }
    }
    return records.sort((left, right) => String(right.startedAt).localeCompare(String(left.startedAt)))
  }

  // 返回指定构建记录详情。
  async function get (buildId, projectId) {
    await migrateLegacyHistory()
    const id = assertRecordId(buildId, '构建 ID')
    if (projectId) return readRecord(path.join(getProjectDirectory(projectId), `${id}.json`))
    const records = await list()
    return records.find((record) => record.id === id) || null
  }

  // 删除指定构建历史及其日志，不存在时返回 false。
  async function remove (buildId, projectId) {
    await migrateLegacyHistory()
    const record = await get(buildId, projectId)
    if (!record?.id || !record?.projectId) return false
    await removeRecordFiles(record.projectId, record.id)
    return true
  }

  // 删除符合筛选条件的全部构建历史和日志。
  async function clear (filters = {}) {
    const records = await list(filters)
    let removed = 0
    for (const record of records) {
      if (await remove(record.id, record.projectId)) removed += 1
    }
    return removed
  }

  // 清理每个项目超过数量上限的旧记录和对应日志。
  async function prune (projectId) {
    const records = await list({ projectId })
    for (const record of records.slice(limit)) {
      await removeRecordFiles(projectId, record.id)
    }
  }

  // 保存构建摘要，并将完整日志写入独立文件。
  async function save (record) {
    await migrateLegacyHistory()
    if (!record?.id || !record?.projectId) throw new Error('构建记录缺少 ID 或项目')
    const directory = getProjectDirectory(record.projectId)
    await fsp.mkdir(directory, { recursive: true })
    const logPath = path.join(directory, `${record.id}.log`)
    const normalized = { ...record, logPath }
    await writeFileAtomic(logPath, collectLogText(record), 'utf8')
    await writeFileAtomic(path.join(directory, `${record.id}.json`), `${JSON.stringify(normalized, null, 2)}\n`)
    await prune(record.projectId)
    await pruneExpiredFiles(directory, defaultRetainDays)
    return normalized
  }

  return { clear, get, list, prune, remove, save }
}

module.exports = {
  createBuildHistory
}
