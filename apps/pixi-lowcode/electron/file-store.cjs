/**
 * 本地文件存储核心：由 Electron 主进程与 Vite 开发服务共用，
 * 把项目、历史版本、我的模板与我的组件以 JSON 文件持久化到数据目录。
 * 写入采用同目录临时文件 + rename 原子替换，读写按串行队列执行，避免并发覆盖。
 */

const fs = require('node:fs/promises')
const fsSync = require('node:fs')
const path = require('node:path')
const { randomUUID } = require('node:crypto')

/** 项目与版本标识白名单：只允许字母、数字、下划线与连字符，防止路径穿越 */
const ID_PATTERN = /^[\w-]{1,120}$/
const PROJECTS_DIRECTORY = 'projects'
const PROJECT_FILE = 'project.json'
const VERSIONS_DIRECTORY = 'versions'
const SNIPPET_FILES = {
  'page-templates': 'page-templates.json',
  components: 'component-snippets.json',
}

/** 校验并返回标识，非法时抛出中文错误 */
function assertId(id, label) {
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) throw new Error(`${label}无效`)
  return id
}

/** 校验模板类型 */
function assertSnippetKind(kind) {
  if (typeof kind !== 'string' || !Object.prototype.hasOwnProperty.call(SNIPPET_FILES, kind)) {
    throw new Error('模板类型无效')
  }
  return kind
}

/**
 * 解析数据目录（对齐 ai-chat 桌面端双模式约定）：
 * 1. 环境变量显式指定（用于测试与便携启动）；
 * 2. 用户在设置中更换过目录时以记录文件为准；
 * 3. 开发版使用项目内 .pixi-data；
 * 4. 安装版优先程序旁的 data/pixi-lowcode-data（可写即绿色模式），否则退回系统用户数据目录。
 */
function resolveDataDirectory({ packaged, executablePath, projectRoot, userDataPath, settingsFile, envDirectory } = {}) {
  if (typeof envDirectory === 'string' && envDirectory.trim()) return path.resolve(envDirectory)
  if (settingsFile) {
    try {
      const override = JSON.parse(fsSync.readFileSync(settingsFile, 'utf8')).directory
      if (typeof override === 'string' && override.trim()) return path.resolve(override)
    } catch {
      // 记录文件不存在或损坏时继续使用默认目录
    }
  }
  if (!packaged) return path.resolve(projectRoot || process.cwd(), '.pixi-data')
  const executableDirectory = path.dirname(path.resolve(executablePath || process.execPath))
  const greenRoot = path.join(executableDirectory, 'data', 'pixi-lowcode-data')
  try {
    fsSync.mkdirSync(greenRoot, { recursive: true })
    const probe = path.join(greenRoot, '.write-probe')
    fsSync.writeFileSync(probe, '')
    fsSync.unlinkSync(probe)
    return greenRoot
  } catch {
    // 安装目录只读（如 Program Files）时退回用户数据目录
  }
  return path.join(path.resolve(userDataPath || executableDirectory), 'pixi-lowcode-data')
}

/** 先写同目录临时文件再原子替换，失败时保留旧文件并清理本次临时文件 */
async function writeJsonAtomic(file, value) {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await fs.writeFile(temporary, JSON.stringify(value), 'utf8')
    await fs.rename(temporary, file)
  } finally {
    await fs.rm(temporary, { force: true })
  }
}

/** 读取 JSON 文件：不存在返回 { exists: false }，内容损坏时抛出明确错误 */
async function readJsonFile(file) {
  let raw
  try {
    raw = await fs.readFile(file, 'utf8')
  } catch (error) {
    if (error && error.code === 'ENOENT') return { exists: false, value: null }
    throw error
  }
  try {
    return { exists: true, value: JSON.parse(raw) }
  } catch (error) {
    throw new Error(`数据文件损坏：${path.basename(file)}（${error.message}）`)
  }
}

/** 判断路径是否存在（不区分文件或目录） */
async function pathExists(target) {
  try {
    await fs.access(target)
    return true
  } catch {
    return false
  }
}

/** 解析真实路径（解析符号链接、junction 与 Windows 路径别名）；不存在时退回 path.resolve */
async function canonicalPath(target) {
  try {
    return await fs.realpath(target)
  } catch {
    return path.resolve(target)
  }
}

/** 生成用于比较的规范化路径键（Windows 下忽略大小写） */
function pathKey(target) {
  const resolved = path.resolve(target)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/** 判断 target 是否就是 base 或位于 base 目录内部 */
function isSameOrInsideDirectory(target, base) {
  const relative = path.relative(pathKey(base), pathKey(target))
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
}

/**
 * 把源条目移入暂存位置：同卷优先 rename（快速且保持原子）；
 * 跨卷或 rename 失败时改为复制并保留源条目，待新目录提交成功后再清理源目录。
 */
async function stageEntry(from, stagedPath) {
  try {
    await fs.rename(from, stagedPath)
    return { from, stagedPath, mode: 'renamed' }
  } catch {
    await fs.cp(from, stagedPath, { recursive: true, force: false, errorOnExist: true })
    return { from, stagedPath, mode: 'copied' }
  }
}

/** 创建文件存储实例；所有路径都基于传入的数据目录 */
function createPixiStore(initialDirectory) {
  if (typeof initialDirectory !== 'string' || !initialDirectory.trim()) throw new Error('数据目录无效')
  let root = path.resolve(initialDirectory)
  let writes = Promise.resolve()

  function projectsRoot() {
    return path.join(root, PROJECTS_DIRECTORY)
  }
  function projectDirectory(id) {
    return path.join(projectsRoot(), id)
  }
  function projectFile(id) {
    return path.join(projectDirectory(id), PROJECT_FILE)
  }
  function versionsDirectory(projectId) {
    return path.join(projectDirectory(projectId), VERSIONS_DIRECTORY)
  }
  function versionFile(projectId, versionId) {
    return path.join(versionsDirectory(projectId), `${versionId}.json`)
  }
  function snippetFile(kind) {
    return path.join(root, SNIPPET_FILES[kind])
  }

  /** 写入按队列串行执行：失败仍返回给调用者，但不阻断后续操作 */
  function enqueue(operation) {
    const run = writes.then(operation, operation)
    writes = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }

  /** 读取目录项，目录不存在时返回空数组 */
  async function readdirSafe(directory) {
    try {
      return await fs.readdir(directory, { withFileTypes: true })
    } catch (error) {
      if (error && error.code === 'ENOENT') return []
      throw error
    }
  }

  /**
   * 校验数据目录所在位置可用：
   * 数据目录不存在但父目录存在时视为全新空目录；父目录也不存在（如可移动盘或网络盘未挂载）
   * 或数据目录路径是文件时抛出明确错误，避免界面把不可用的目录当作空项目列表展示。
   */
  async function ensureRootUsable() {
    if (await pathExists(root)) {
      const info = await fs.stat(root)
      if (!info.isDirectory()) throw new Error(`数据目录不可用：${root} 不是文件夹`)
      return
    }
    const parent = path.dirname(root)
    if (parent !== root && !(await pathExists(parent))) {
      throw new Error(`数据目录不可用：${root} 所在位置未找到，请检查磁盘或网络盘是否已连接`)
    }
  }

  async function listProjects() {
    await writes
    await ensureRootUsable()
    const entries = await readdirSafe(projectsRoot())
    const projects = []
    for (const entry of entries) {
      if (!entry.isDirectory() || !ID_PATTERN.test(entry.name)) continue
      try {
        const record = await readJsonFile(projectFile(entry.name))
        if (record.exists && record.value && typeof record.value === 'object' && !Array.isArray(record.value)) {
          projects.push(record.value)
        }
      } catch {
        // 单个项目文件损坏时跳过，避免阻断整个项目列表读取
      }
    }
    return projects
  }

  async function getProject(id) {
    assertId(id, '项目标识')
    await writes
    await ensureRootUsable()
    const record = await readJsonFile(projectFile(id))
    if (!record.exists) return null
    if (!record.value || typeof record.value !== 'object' || Array.isArray(record.value)) return null
    return record.value
  }

  async function putProject(project) {
    if (!project || typeof project !== 'object' || Array.isArray(project)) throw new Error('项目数据无效')
    assertId(project.id, '项目标识')
    return enqueue(async () => {
      await fs.mkdir(projectDirectory(project.id), { recursive: true })
      await writeJsonAtomic(projectFile(project.id), project)
    })
  }

  async function deleteProject(id) {
    assertId(id, '项目标识')
    return enqueue(async () => {
      await fs.rm(projectDirectory(id), { recursive: true, force: true })
    })
  }

  async function listVersions(projectId) {
    assertId(projectId, '项目标识')
    await writes
    await ensureRootUsable()
    const entries = await readdirSafe(versionsDirectory(projectId))
    const versions = []
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue
      try {
        const record = await readJsonFile(path.join(versionsDirectory(projectId), entry.name))
        if (record.exists && record.value && typeof record.value === 'object' && !Array.isArray(record.value)) {
          versions.push(record.value)
        }
      } catch {
        // 跳过损坏的历史版本文件，其余版本仍可正常恢复
      }
    }
    return versions
  }

  async function putVersion(record) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error('版本数据无效')
    assertId(record.id, '版本标识')
    assertId(record.projectId, '项目标识')
    return enqueue(async () => {
      await fs.mkdir(versionsDirectory(record.projectId), { recursive: true })
      await writeJsonAtomic(versionFile(record.projectId, record.id), record)
    })
  }

  async function deleteVersion(versionId) {
    assertId(versionId, '版本标识')
    return enqueue(async () => {
      const entries = await readdirSafe(projectsRoot())
      for (const entry of entries) {
        if (!entry.isDirectory() || !ID_PATTERN.test(entry.name)) continue
        await fs.rm(path.join(versionsDirectory(entry.name), `${versionId}.json`), { force: true })
      }
    })
  }

  async function deleteVersions(projectId) {
    assertId(projectId, '项目标识')
    return enqueue(async () => {
      await fs.rm(versionsDirectory(projectId), { recursive: true, force: true })
    })
  }

  async function readSnippets(kind) {
    assertSnippetKind(kind)
    await writes
    await ensureRootUsable()
    const record = await readJsonFile(snippetFile(kind))
    if (!record.exists) return null
    if (!Array.isArray(record.value)) throw new Error(`数据文件格式无效：${SNIPPET_FILES[kind]}`)
    return record.value
  }

  async function writeSnippets(kind, list) {
    assertSnippetKind(kind)
    if (!Array.isArray(list)) throw new Error('模板数据格式无效')
    return enqueue(async () => {
      await fs.mkdir(root, { recursive: true })
      await writeJsonAtomic(snippetFile(kind), list)
    })
  }

  /** 统计数据目录占用与项目、版本数量，供首页数据存储弹窗展示 */
  async function stats() {
    await writes
    await ensureRootUsable()
    let bytes = 0
    let projects = 0
    let versions = 0
    async function walk(directory) {
      const entries = await readdirSafe(directory)
      for (const entry of entries) {
        const full = path.join(directory, entry.name)
        if (entry.isDirectory()) {
          await walk(full)
        } else if (entry.isFile() && !entry.name.endsWith('.tmp')) {
          try {
            bytes += (await fs.stat(full)).size
          } catch {
            // 文件在统计期间被删除时忽略
          }
        }
      }
    }
    await walk(root)
    for (const entry of await readdirSafe(projectsRoot())) {
      if (!entry.isDirectory() || !ID_PATTERN.test(entry.name)) continue
      projects += 1
      for (const file of await readdirSafe(versionsDirectory(entry.name))) {
        if (file.isFile() && file.name.endsWith('.json')) versions += 1
      }
    }
    return { directory: root, bytes, projects, versions }
  }

  /**
   * 更换数据目录：在写入队列内完成目标校验、暂存与提交。
   * 先用真实路径判断同一目录与包含关系，拒绝目标目录已有项目或模板数据；
   * 阶段一仅把源数据搬到目标目录内的暂存文件夹（失败时源目录保持完整），
   * 阶段二在目标卷内 rename 到最终位置（失败时回滚已移动条目），提交成功后再切换根目录并清理源目录。
   */
  async function relocate(target) {
    if (typeof target !== 'string' || !target.trim()) throw new Error('数据目录无效')
    const nextRoot = path.resolve(target)
    return enqueue(async () => {
      const sourceRoot = root
      await fs.mkdir(nextRoot, { recursive: true })
      const probe = path.join(nextRoot, '.write-probe')
      await fs.writeFile(probe, '')
      await fs.rm(probe, { force: true })

      // 规范化路径后再比较：同一目录（含大小写 / 短路径 / 符号链接别名）直接返回，互相包含时拒绝
      const canonicalSource = await canonicalPath(sourceRoot)
      const canonicalTarget = await canonicalPath(nextRoot)
      if (pathKey(canonicalSource) === pathKey(canonicalTarget)) return root
      if (isSameOrInsideDirectory(canonicalTarget, canonicalSource)) {
        throw new Error('不能选择当前数据目录内部的目录作为新数据目录')
      }
      if (isSameOrInsideDirectory(canonicalSource, canonicalTarget)) {
        throw new Error('不能选择包含当前数据目录的上级目录作为新数据目录')
      }

      // 目标目录已存在项目或模板数据时拒绝，避免覆盖或混合两批数据
      const targetProjects = path.join(nextRoot, PROJECTS_DIRECTORY)
      let removeEmptyTargetProjects = false
      if (await pathExists(targetProjects)) {
        const targetStat = await fs.stat(targetProjects)
        if (!targetStat.isDirectory()) throw new Error('目标目录中存在同名文件 projects，无法作为数据目录')
        if ((await fs.readdir(targetProjects)).length > 0) {
          throw new Error('目标目录已包含项目数据，请选择空目录或其他目录')
        }
        removeEmptyTargetProjects = true
      }
      for (const fileName of Object.values(SNIPPET_FILES)) {
        if (await pathExists(path.join(nextRoot, fileName))) {
          throw new Error(`目标目录已包含 ${fileName}，请选择空目录或其他目录`)
        }
      }

      const sourceProjects = path.join(sourceRoot, PROJECTS_DIRECTORY)
      const stagingRoot = path.join(nextRoot, `.pixi-relocate-${randomUUID()}`)
      await fs.mkdir(stagingRoot, { recursive: true })
      const staged = []
      const committed = []
      try {
        // 第一阶段：把项目目录与模板文件搬到目标目录内的暂存目录（失败时源目录保持完整）
        if (await pathExists(sourceProjects)) {
          staged.push(await stageEntry(sourceProjects, path.join(stagingRoot, PROJECTS_DIRECTORY)))
        }
        for (const fileName of Object.values(SNIPPET_FILES)) {
          const from = path.join(sourceRoot, fileName)
          if (await pathExists(from)) {
            staged.push(await stageEntry(from, path.join(stagingRoot, fileName)))
          }
        }
        // 第二阶段：同卷 rename 到目标位置；任一步失败都把已提交条目退回暂存目录
        if (removeEmptyTargetProjects) await fs.rmdir(targetProjects)
        for (const entry of staged) {
          const finalPath = path.join(nextRoot, path.relative(stagingRoot, entry.stagedPath))
          await fs.rename(entry.stagedPath, finalPath)
          committed.push({ ...entry, finalPath })
        }
      } catch (error) {
        for (const entry of committed.reverse()) {
          try {
            await fs.rename(entry.finalPath, entry.stagedPath)
          } catch {
            // 忽略回滚失败，以原始错误为准
          }
        }
        for (const entry of staged.reverse()) {
          if (entry.mode !== 'renamed') continue
          try {
            await fs.rename(entry.stagedPath, entry.from)
          } catch {
            // 极少数被占用场景下无法移回，继续清理暂存目录其余内容
          }
        }
        await fs.rm(stagingRoot, { recursive: true, force: true }).catch(() => undefined)
        throw error
      }

      // 提交成功：切换根目录，清理暂存目录与源目录残留（跨卷复制时源文件仍存在）
      root = nextRoot
      await fs.rm(stagingRoot, { recursive: true, force: true }).catch(() => undefined)
      for (const entry of staged) {
        if (entry.mode !== 'copied') continue
        try {
          await fs.rm(entry.from, { recursive: true, force: true })
        } catch {
          // 源目录旧副本清理失败不影响已切换的新目录
        }
      }
      await fs.rm(sourceProjects, { recursive: true, force: true }).catch(() => undefined)
      for (const fileName of Object.values(SNIPPET_FILES)) {
        await fs.rm(path.join(sourceRoot, fileName), { force: true }).catch(() => undefined)
      }
      return root
    })
  }

  return {
    get directory() {
      return root
    },
    listProjects,
    getProject,
    putProject,
    deleteProject,
    listVersions,
    putVersion,
    deleteVersion,
    deleteVersions,
    readSnippets,
    writeSnippets,
    stats,
    relocate,
  }
}

module.exports = { createPixiStore, resolveDataDirectory }
