const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { applyProjectAssetPathPatches, restoreProjectAssetPathPatches } = require('./project-path-patch')
const { detectUseVue3Header, getInjectedHeaderPath, withProjectHeaderPatch } = require('./project-header-patch')
const { getBuildRollbackPaths, withProjectWorkspace } = require('./project-workspace')

// 构建期注入源统一保存在 Electron 独立目录，避免误删 vue-userList 业务源码。
const injectedRuntimeRoot = path.join(__dirname, '..', 'injected-runtime', 'vue-userList')

// 临时注入所需的 NSIS 运行文件和业务窗口组件来源。
const injectionDefinitions = [
  { relativePath: 'electron/package.json', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'package.json') },
  { relativePath: 'electron/main.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'main.js') },
  { relativePath: 'electron/preload.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'preload.js') },
  { relativePath: 'electron/chat-cache.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'chat-cache.js') },
  { relativePath: 'electron/auto-update.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'auto-update.js') },
  { relativePath: 'electron/update-config.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'update-config.js') },
  { relativePath: 'electron/update-channel.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'update-channel.js') },
  { relativePath: 'electron/update-error.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'update-error.js') },
  { relativePath: 'electron/desktop-protocol.js', sourcePath: path.join(injectedRuntimeRoot, 'electron', 'desktop-protocol.js') },
  { relativePath: 'src/header.vue', sourcePath: getInjectedHeaderPath(false) }
]

// 计算文件内容摘要，用于清理时确认文件仍由本次注入生成。
function getContentHash (content) {
  return crypto.createHash('sha256').update(content).digest('hex')
}

// 检查目标项目中临时注入文件的存在状态。
async function inspectProjectInjection (projectRoot) {
  const files = await Promise.all(injectionDefinitions.map(async ({ relativePath }) => {
    const targetPath = path.join(projectRoot, relativePath)
    const exists = Boolean(await fsp.stat(targetPath).catch(() => null))
    return { relativePath, exists }
  }))
  return { files, missing: files.filter((file) => !file.exists).map((file) => file.relativePath) }
}

// 仅创建目标项目中缺失的临时文件，并临时改写绝对资源路径。
async function injectProjectFiles (projectRoot, options = {}) {
  await restoreLeftoverProjectInjection(projectRoot)
  const useVue3 = Boolean(options.useVue3)
  const pathPatches = await applyProjectAssetPathPatches(projectRoot)
  const injected = []
  const createdDirectories = []
  const directoryState = new Map(await Promise.all(['electron', 'src'].map(async (relativePath) => {
    const exists = Boolean(await fsp.stat(path.join(projectRoot, relativePath)).catch(() => null))
    return [relativePath, exists]
  })))
  try {
    for (const definition of injectionDefinitions) {
      const sourcePath = definition.relativePath === 'src/header.vue'
        ? getInjectedHeaderPath(useVue3)
        : definition.sourcePath
      const targetPath = path.join(projectRoot, definition.relativePath)
      if (await fsp.stat(targetPath).catch(() => null)) continue
      const content = await fsp.readFile(sourcePath)
      await fsp.mkdir(path.dirname(targetPath), { recursive: true })
      const directoryName = definition.relativePath.split('/')[0]
      if (!directoryState.get(directoryName) && !createdDirectories.includes(directoryName)) createdDirectories.push(directoryName)
      await fsp.writeFile(targetPath, content)
      injected.push({ relativePath: definition.relativePath, hash: getContentHash(content) })
    }
    const session = { injected, pathPatches, createdDirectories }
    await writeInjectionJournal(projectRoot, session)
    return session
  } catch (error) {
    for (const item of injected) {
      const targetPath = path.join(projectRoot, item.relativePath)
      await fsp.rm(targetPath, { force: true })
    }
    for (const directory of createdDirectories) {
      const directoryPath = path.join(projectRoot, directory)
      const entries = await fsp.readdir(directoryPath).catch(() => [])
      if (entries.length === 0) await fsp.rm(directoryPath, { recursive: true, force: true })
    }
    await restoreProjectAssetPathPatches(projectRoot, pathPatches)
    await fsp.rm(injectionJournalPath(projectRoot), { force: true }).catch(() => {})
    throw error
  }
}

// 兼容旧调用方：既接受注入数组，也接受包含路径补丁的会话对象。
function normalizeInjectionSession (session) {
  if (Array.isArray(session)) return { injected: session, pathPatches: [], createdDirectories: [] }
  return {
    injected: session?.injected || [],
    pathPatches: session?.pathPatches || [],
    createdDirectories: session?.createdDirectories || []
  }
}

function isEmptyInjectionSession (session) {
  const normalized = normalizeInjectionSession(session)
  return normalized.injected.length === 0 && normalized.pathPatches.length === 0 && normalized.createdDirectories.length === 0
}

// 取消或异常退出后仍能找回本次注入记录，避免业务项目留下临时文件。
function injectionJournalPath (projectRoot) {
  const id = crypto.createHash('sha256').update(path.resolve(projectRoot).toLowerCase()).digest('hex').slice(0, 16)
  return path.join(os.tmpdir(), 'electron-injection-restore', `${id}.json`)
}

async function writeInjectionJournal (projectRoot, session) {
  const normalized = normalizeInjectionSession(session)
  const filePath = injectionJournalPath(projectRoot)
  if (isEmptyInjectionSession(normalized)) {
    await fsp.rm(filePath, { force: true }).catch(() => {})
    return
  }
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  await fsp.writeFile(filePath, `${JSON.stringify({
    projectRoot: path.resolve(projectRoot),
    injected: normalized.injected,
    pathPatches: normalized.pathPatches,
    createdDirectories: normalized.createdDirectories
  }, null, 2)}\n`)
}

async function readInjectionJournal (projectRoot) {
  const raw = await fsp.readFile(injectionJournalPath(projectRoot), 'utf8').catch(() => '')
  if (!raw) return normalizeInjectionSession([])
  try {
    return normalizeInjectionSession(JSON.parse(raw))
  } catch {
    return normalizeInjectionSession([])
  }
}

function mergeInjectionSessions (...sessions) {
  const injected = []
  const seenInjected = new Set()
  const pathPatches = []
  const seenPatches = new Set()
  const createdDirectories = []
  for (const session of sessions) {
    const normalized = normalizeInjectionSession(session)
    for (const item of normalized.injected) {
      const key = item?.relativePath
      if (!key || seenInjected.has(key)) continue
      seenInjected.add(key)
      injected.push(item)
    }
    for (const patch of normalized.pathPatches) {
      const key = patch?.relativePath
      if (!key || seenPatches.has(key)) continue
      seenPatches.add(key)
      pathPatches.push(patch)
    }
    for (const directory of normalized.createdDirectories) {
      if (directory && !createdDirectories.includes(directory)) createdDirectories.push(directory)
    }
  }
  return { injected, pathPatches, createdDirectories }
}

// 构建收尾只逐项撤回 Git 无法清理的注入项；中断恢复仍使用完整记录。
async function cleanupInjectedFiles (projectRoot, session = [], options = {}) {
  const leftover = options.includeLeftover === false ? normalizeInjectionSession([]) : await readInjectionJournal(projectRoot)
  const { injected, pathPatches, createdDirectories } = mergeInjectionSessions(leftover, session)
  const relativePaths = [...injected, ...pathPatches].map((item) => item.relativePath)
  const rollbackPaths = options.includeLeftover === false ? new Set(relativePaths) : await getBuildRollbackPaths(projectRoot, relativePaths)
  const restoreResult = await restoreProjectAssetPathPatches(projectRoot, pathPatches.filter((item) => rollbackPaths.has(item.relativePath)))
  const skipped = [...restoreResult.skipped]
  for (const item of injected) {
    if (!rollbackPaths.has(item.relativePath)) continue
    const targetPath = path.join(projectRoot, item.relativePath)
    const content = await fsp.readFile(targetPath).catch(() => null)
    if (!content) continue
    if (!item.hash || getContentHash(content) !== item.hash) {
      skipped.push(item.relativePath)
      continue
    }
    await fsp.rm(targetPath, { force: true })
  }
  for (const directory of createdDirectories) {
    const directoryPath = path.join(projectRoot, directory)
    const entries = await fsp.readdir(directoryPath).catch(() => [])
    if (entries.length === 0) await fsp.rm(directoryPath, { recursive: true, force: true })
  }
  if (options.includeLeftover !== false) {
    await fsp.rm(injectionJournalPath(projectRoot), { force: true }).catch(() => {})
  }
  return { skipped }
}

// 撤回上次取消或中断后残留的注入文件，再开始新的构建。
async function restoreLeftoverProjectInjection (projectRoot) {
  const leftover = await readInjectionJournal(projectRoot)
  if (isEmptyInjectionSession(leftover)) {
    await fsp.rm(injectionJournalPath(projectRoot), { force: true }).catch(() => {})
    return leftover
  }
  await cleanupInjectedFiles(projectRoot, leftover, { includeLeftover: false })
  await fsp.rm(injectionJournalPath(projectRoot), { force: true }).catch(() => {})
  return leftover
}

// 仅在独立副本注入运行文件和标题栏，整个进程生命周期内不改写原项目。
async function withProjectInjection (project, callback) {
  return withProjectWorkspace(project.root, async (projectRoot) => {
    const useVue3 = detectUseVue3Header(projectRoot)
    const session = await injectProjectFiles(projectRoot, { useVue3 })
    try {
      return await withProjectHeaderPatch(projectRoot, getInjectedHeaderPath(useVue3), useVue3, () => callback(projectRoot))
    } finally {
      await cleanupInjectedFiles(projectRoot, session)
    }
  })
}

module.exports = {
  cleanupInjectedFiles,
  injectProjectFiles,
  inspectProjectInjection,
  restoreLeftoverProjectInjection,
  withProjectInjection
}
