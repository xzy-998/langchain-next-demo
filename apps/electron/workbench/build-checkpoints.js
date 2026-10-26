const crypto = require('node:crypto')
const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { sanitizeValue } = require('./diagnostic-report')

// 递归排序对象键，保证相同构建输入生成稳定摘要。
function stableValue (value) {
  if (Array.isArray(value)) return value.map(stableValue)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stableValue(value[key])]))
}

// 生成构建项目与配置摘要，敏感字段只参与脱敏后的稳定结构。
function createRequestDigest (request = {}) {
  const source = sanitizeValue({
    project: {
      id: request.project?.id || '',
      root: request.project?.root || '',
      fingerprint: request.project?.fingerprint || ''
    },
    profile: request.profile || {}
  })
  return crypto.createHash('sha256').update(JSON.stringify(stableValue(source))).digest('hex')
}

// 返回成功上游步骤中后续恢复必须继续使用的产物路径。
function collectRequiredFiles (checkpoint) {
  const files = []
  for (const step of checkpoint.steps || []) {
    if (step.status !== 'success' || !step.output) continue
    if (Array.isArray(step.output.artifacts)) files.push(...step.output.artifacts)
    for (const key of ['metadataPath', 'appArchivePath']) {
      if (step.output[key]) files.push(step.output[key])
    }
  }
  return files.filter((item) => typeof item === 'string' && path.isAbsolute(item))
}

// 校验检查点输入摘要和上游产物，返回是否允许继续及明确原因。
function canResumeCheckpoint (checkpoint, request) {
  if (!checkpoint?.id || !['interrupted', 'failed', 'cancelled'].includes(checkpoint.status)) {
    return { allowed: false, reason: '当前检查点状态不允许继续' }
  }
  if (checkpoint.requestDigest !== createRequestDigest(request)) {
    return { allowed: false, reason: '项目源码或构建参数已经变化' }
  }
  const missingFiles = collectRequiredFiles(checkpoint).filter((filePath) => !fs.existsSync(filePath))
  if (missingFiles.length) return { allowed: false, reason: '上游构建产物已经不存在', missingFiles }
  return { allowed: true, reason: '' }
}

// 创建构建检查点存储，负责原子保存、恢复和清理中断任务。
function createCheckpointStore (baseDirectory) {
  const root = path.join(baseDirectory, 'build-checkpoints')

  // 校验检查点 ID 并返回对应文件路径。
  function checkpointPath (id) {
    if (!/^[a-zA-Z0-9_-]+$/.test(String(id || ''))) throw new Error('构建检查点 ID 格式无效')
    return path.join(root, `${id}.json`)
  }

  // 原子保存脱敏后的完整构建步骤状态。
  async function save (checkpoint) {
    const normalized = sanitizeValue({ ...checkpoint, requestDigest: checkpoint.requestDigest || createRequestDigest(checkpoint.request) })
    await fsp.mkdir(root, { recursive: true })
    await writeFileAtomic(checkpointPath(normalized.id), `${JSON.stringify(normalized, null, 2)}\n`)
    return normalized
  }

  // 读取指定检查点。
  async function get (id) {
    try {
      return JSON.parse(await fsp.readFile(checkpointPath(id), 'utf8'))
    } catch {
      return null
    }
  }

  // 将上次退出时仍在运行的检查点标记为异常中断，跳过损坏文件以保留其他恢复入口。
  async function recover () {
    const entries = await fsp.readdir(root, { withFileTypes: true }).catch(() => [])
    const recovered = []
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
      const checkpoint = await get(path.basename(entry.name, '.json'))
      if (!checkpoint?.id || checkpoint.status !== 'running') continue
      checkpoint.status = 'interrupted'
      checkpoint.endedAt = checkpoint.endedAt || new Date().toISOString()
      checkpoint.error = checkpoint.error || { code: 'build-interrupted', message: '应用退出后构建已中断' }
      await save(checkpoint)
      recovered.push(checkpoint)
    }
    return recovered
  }

  // 返回可由用户继续或清理的有效检查点，损坏文件保留在磁盘供排查。
  async function listInterrupted () {
    const entries = await fsp.readdir(root, { withFileTypes: true }).catch(() => [])
    const result = []
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
      const checkpoint = await get(path.basename(entry.name, '.json'))
      if (checkpoint?.id && ['interrupted', 'failed', 'cancelled'].includes(checkpoint.status)) result.push(checkpoint)
    }
    return result.sort((left, right) => String(right.startedAt).localeCompare(String(left.startedAt)))
  }

  // 删除用户明确选择的构建检查点。
  async function clear (id) {
    await fsp.rm(checkpointPath(id), { force: true })
    return true
  }

  return { clear, get, listInterrupted, recover, root, save }
}

module.exports = { canResumeCheckpoint, collectRequiredFiles, createCheckpointStore, createRequestDigest }
