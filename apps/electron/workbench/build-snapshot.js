const fsp = require('node:fs').promises
const path = require('node:path')
const crypto = require('node:crypto')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { inspectPathDigest } = require('./runtime-resource-manager')
const { writeFileAtomic } = require('./atomic-write')

const execFileAsync = promisify(execFile)
const lockFileNames = ['package-lock.json', 'npm-shrinkwrap.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb']

// 将对象键名递归排序，保证配置摘要不受属性声明顺序影响。
function sortValue (value) {
  if (Array.isArray(value)) return value.map(sortValue)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sortValue(value[key])]))
}

// 计算任意配置值的稳定 SHA-256 摘要。
function createValueDigest (value) {
  return crypto.createHash('sha256').update(JSON.stringify(sortValue(value))).digest('hex')
}

// 执行只读 Git 命令并返回清理后的文本。
async function readGitText (projectRoot, args) {
  const result = await execFileAsync('git', ['-C', projectRoot, ...args], { windowsHide: true, encoding: 'utf8' })
  return String(result.stdout || '').trim()
}

// 读取项目当前提交、分支和工作区修改状态。
async function readGitState (projectRoot) {
  try {
    const [commit, branch, status] = await Promise.all([
      readGitText(projectRoot, ['rev-parse', 'HEAD']),
      readGitText(projectRoot, ['rev-parse', '--abbrev-ref', 'HEAD']),
      readGitText(projectRoot, ['status', '--porcelain'])
    ])
    return { commit, branch, dirty: Boolean(status) }
  } catch {
    return { commit: '', branch: '', dirty: false }
  }
}

// 返回当前构建进程的关键运行环境。
function readBuildEnvironment () {
  return {
    node: process.version,
    electron: process.versions.electron || '',
    platform: process.platform,
    arch: process.arch
  }
}

// 读取锁文件或产物的摘要信息。
async function createFileSummary (filePath, projectRoot) {
  const digest = await inspectPathDigest(filePath)
  return {
    path: path.relative(projectRoot, filePath) || path.basename(filePath),
    kind: digest.kind,
    sizeBytes: digest.sizeBytes,
    sha256: digest.sha256
  }
}

// 查找项目根目录中存在的依赖锁文件。
async function findLockFiles (projectRoot) {
  const result = []
  for (const name of lockFileNames) {
    const filePath = path.join(projectRoot, name)
    const info = await fsp.stat(filePath).catch(() => null)
    if (info?.isFile()) result.push(filePath)
  }
  return result
}

// 创建可用于复现和核对构建结果的完整快照。
async function createBuildSnapshot (options = {}) {
  const projectRoot = path.resolve(options.projectRoot || process.cwd())
  const config = sortValue(options.config || {})
  const gitReader = options.gitReader || readGitState
  const lockFiles = Array.isArray(options.lockFiles) ? options.lockFiles : await findLockFiles(projectRoot)
  const artifacts = Array.isArray(options.artifacts) ? options.artifacts : []
  return {
    createdAt: options.createdAt || new Date().toISOString(),
    projectRoot,
    git: await gitReader(projectRoot),
    environment: options.environment || readBuildEnvironment(),
    config,
    configSha256: createValueDigest(config),
    lockFiles: await Promise.all(lockFiles.map((filePath) => createFileSummary(path.resolve(projectRoot, filePath), projectRoot))),
    artifacts: await Promise.all(artifacts.map((filePath) => createFileSummary(path.resolve(projectRoot, filePath), projectRoot)))
  }
}

// 创建构建快照存储，按项目保留最近的快照记录。
function createBuildSnapshotStore (dataRoot, options = {}) {
  const snapshotRoot = path.join(dataRoot, 'build-snapshots')
  const maxRecords = Math.max(1, Number(options.maxRecords || 30))

  // 校验项目 ID 并返回快照目录。
  function projectDirectory (projectId) {
    const id = String(projectId || '')
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('项目 ID 格式无效')
    return path.join(snapshotRoot, id)
  }

  // 创建并持久化项目构建快照。
  async function create (project, config, artifacts = []) {
    if (!project?.id || !project?.root) throw new Error('缺少构建快照项目')
    const snapshot = await createBuildSnapshot({ projectRoot: project.root, config, artifacts })
    const directory = projectDirectory(project.id)
    const id = `${Date.now()}-${snapshot.configSha256.slice(0, 8)}`
    const record = { ...snapshot, id, projectId: project.id, projectName: project.displayName || project.name || project.id }
    await fsp.mkdir(directory, { recursive: true })
    await writeFileAtomic(path.join(directory, `${id}.json`), `${JSON.stringify(record, null, 2)}\n`)
    const entries = (await fsp.readdir(directory, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .sort((left, right) => right.name.localeCompare(left.name))
    await Promise.all(entries.slice(maxRecords).map((entry) => fsp.rm(path.join(directory, entry.name), { force: true })))
    return record
  }

  // 返回项目构建快照，最新记录排在前面。
  async function list (projectId) {
    const directory = projectDirectory(projectId)
    const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
    const records = []
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
      const record = await fsp.readFile(path.join(directory, entry.name), 'utf8').then(JSON.parse).catch(() => null)
      if (record) records.push(record)
    }
    return records.sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))
  }

  return { create, list }
}

module.exports = {
  createBuildSnapshot,
  createBuildSnapshotStore,
  createValueDigest,
  findLockFiles,
  readBuildEnvironment,
  readGitState
}
