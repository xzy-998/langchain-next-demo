const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { writeFileAtomic, renameWithRetry } = require('./atomic-write')
const { getBuildRollbackPaths } = require('./project-workspace')

const mutableProjectFiles = [
  'package.json',
  'package-lock.json',
  'npm-shrinkwrap.json',
  'pnpm-lock.yaml',
  'yarn.lock',
  'cnpm-lock.yaml',
  'components.d.ts',
  'auto-imports.d.ts',
  'src/components.d.ts',
  'src/auto-imports.d.ts'
]

const nodeModulesRestoreRoot = path.join(os.tmpdir(), 'electron-node-modules-restore')
const activeProjectGuards = new Map()

// 准备阶段收到取消时停止复制和后续构建，使用统一取消码触发原始文件恢复。
function assertBuildActive (signal) {
  if (signal?.aborted) throw Object.assign(new Error('构建已取消'), { code: 'build-cancelled' })
}

// 只有路径不存在才视为空状态，权限或文件系统错误须阻止修改。
const inspectDependencyPath = async (dependencyPath) => {
  try {
    return await fsp.lstat(dependencyPath)
  } catch (error) {
    // 仅路径不存在时允许准备新依赖，读取失败不能当成原目录为空。
    if (error.code === 'ENOENT') return null
    throw error
  }
}

// 根据项目路径生成稳定的恢复记录路径，确保异常中断后能找回原依赖目录。
const getNodeModulesJournalPath = (projectRoot) => {
  const root = path.resolve(projectRoot)
  const projectKey = process.platform === 'win32' ? root.toLowerCase() : root
  const id = crypto.createHash('sha256').update(projectKey).digest('hex').slice(0, 16)
  return path.join(nodeModulesRestoreRoot, `${id}.json`)
}

// 读取依赖恢复记录；损坏记录须报错并保留，避免丢失原始依赖。
const readNodeModulesJournal = async (projectRoot) => {
  try {
    return JSON.parse(await fsp.readFile(getNodeModulesJournalPath(projectRoot), 'utf8'))
  } catch (error) {
    // 尚无恢复记录时无需恢复，其余读取或解析错误必须阻止新的修改。
    if (error.code === 'ENOENT') return null
    throw error
  }
}

// Windows 拒绝整个目录改名时逐层移回原条目；不解引用依赖联接，失败后可从剩余条目继续。
const moveOriginalDependencies = async (source, target, onProgress) => {
  try {
    await fsp.rename(source, target)
    return
  } catch (error) {
    if (!['EPERM', 'EACCES', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error
    const sourceStat = await fsp.lstat(source)
    const targetStat = await inspectDependencyPath(target)
    // 文件或联接被占用时保留原件并报错，不能遍历联接后误动其他项目的依赖。
    if (!sourceStat.isDirectory() || sourceStat.isSymbolicLink() || (targetStat && (!targetStat.isDirectory() || targetStat.isSymbolicLink()))) throw error
  }
  await fsp.mkdir(target, { recursive: true })
  const directory = await fsp.opendir(source)
  let pending = []
  // 同层文件有限并发移回；目录仍逐层处理，避免深层依赖树放大文件句柄数量。
  const finishPending = async () => {
    const results = await Promise.allSettled(pending.map((entry) => (
      moveOriginalDependencies(path.join(source, entry.name), path.join(target, entry.name), onProgress).then(() => onProgress?.())
    )))
    pending = []
    const failed = results.find((result) => result.status === 'rejected')
    if (failed) throw failed.reason
  }
  for await (const entry of directory) {
    if (entry.isDirectory()) {
      await finishPending()
      await moveOriginalDependencies(path.join(source, entry.name), path.join(target, entry.name), onProgress)
      onProgress?.()
    } else {
      pending.push(entry)
      if (pending.length >= 16) await finishPending()
    }
  }
  await finishPending()
  await fsp.rmdir(source)
}

// 删除本次使用的依赖副本，再恢复原依赖；持久记录恢复进度，防止重试误删已移回的原件。
const restoreNodeModulesSnapshot = async (projectRoot, snapshot, onProgress) => {
  // 未发生依赖修复时只恢复项目文件，保持原依赖目录及构建缓存原位。
  if (snapshot.nodeModulesUntouched) return
  const root = path.resolve(projectRoot)
  const nodeModulesPath = path.join(root, 'node_modules')
  const backupPath = String(snapshot.backupPath || '')
  // 恢复记录必须属于本项目；备份位于项目同级，避免被打包器收进安装包。
  if (snapshot.projectRoot !== root || (backupPath && (
    path.dirname(backupPath) !== path.dirname(root) || !/^\.electron-node-modules-[a-f0-9-]+$/.test(path.basename(backupPath))
  ))) throw new Error('依赖恢复记录路径无效，已保留备份')
  const backupExists = Boolean(backupPath) && Boolean(await inspectDependencyPath(backupPath))
  const currentExists = Boolean(await inspectDependencyPath(nodeModulesPath))

  // 有原始备份时先删副本；原本无依赖时只删除本次新安装的目录。
  if (snapshot.hadOriginal && backupExists) {
    if (currentExists && !snapshot.restoring) {
      await fsp.rm(nodeModulesPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    }
    snapshot.restoring = true
    await writeFileAtomic(getNodeModulesJournalPath(root), `${JSON.stringify(snapshot, null, 2)}\n`)
    let restoredEntries = 0
    let reportedAt = Date.now()
    // 根据已恢复的真实条目上报活动，不通过固定延时或虚增百分比掩盖文件操作。
    await moveOriginalDependencies(backupPath, nodeModulesPath, () => {
      restoredEntries += 1
      if (Date.now() - reportedAt >= 1000) {
        reportedAt = Date.now()
        onProgress?.({ stage: '恢复项目原始依赖', message: `正在恢复原始依赖，已移回 ${restoredEntries} 个条目` })
      }
    })
  } else if (!snapshot.hadOriginal && currentExists) {
    await fsp.rm(nodeModulesPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  } else if (snapshot.hadOriginal && !currentExists) {
    throw new Error('原始依赖目录和备份均不存在，无法完成撤回')
  }
}

// 清理上次异常中断后遗留的临时依赖目录，避免项目长期处于半恢复状态。
const restoreLeftoverNodeModules = async (projectRoot, onProgress) => {
  const journal = await readNodeModulesJournal(projectRoot)
  // 没有中断记录时保持当前项目不变。
  if (!journal) return
  onProgress?.({ stage: '恢复上次中断的项目', message: '正在恢复上次中断的项目配置和原始依赖，请勿重复启动构建' })
  await restoreProjectSnapshot(projectRoot, journal, onProgress)
}

// 同盘暂存原始依赖并复制供构建使用，已有依赖完整时不触发重复安装。
const snapshotNodeModules = async (projectRoot, mutableSnapshot, signal, onProgress) => {
  const root = path.resolve(projectRoot)
  const nodeModulesPath = path.join(root, 'node_modules')
  const existing = await inspectDependencyPath(nodeModulesPath)
  const resolvedModulesPath = existing?.isSymbolicLink() ? await fsp.realpath(nodeModulesPath) : ''
  const backupPath = existing
    ? path.join(path.dirname(root), `.electron-node-modules-${crypto.randomUUID()}`)
    : ''
  const snapshot = {
    projectRoot: root,
    hadOriginal: Boolean(existing),
    backupPath,
    mutableFiles: mutableSnapshot.map((item) => ({
      relativePath: path.relative(root, item.filePath).replace(/\\/g, '/'),
      content: item.content === null ? null : item.content.toString('base64')
    }))
  }
  const journalPath = getNodeModulesJournalPath(root)
  await fsp.mkdir(path.dirname(journalPath), { recursive: true })
  await writeFileAtomic(journalPath, `${JSON.stringify(snapshot, null, 2)}\n`)
  try {
    // 目录存在时保留原目录，符号链接根目录须复制实际内容而非再次链接原目录。
    if (existing) {
      onProgress?.({ stage: '保护待修复的依赖', message: '依赖需要修复，正在保留原始依赖并准备临时副本（不复制构建缓存）' })
      // Windows 目录短暂占用时有限等待；持续失败仍抛出，不改用复制或删除原件。
      await renameWithRetry(nodeModulesPath, backupPath, ['EBUSY', 'EPERM'])
      const copySource = existing.isSymbolicLink() ? resolvedModulesPath : backupPath
      let copiedEntries = 0
      let reportedAt = Date.now()
      await fsp.cp(copySource, nodeModulesPath, {
        recursive: true,
        verbatimSymlinks: true,
        // 每项复制前检查取消；Windows 目录联接仍按联接复制，不提升为需要额外权限的符号链接。
        filter: async (source, target) => {
          assertBuildActive(signal)
          // Babel 等构建缓存可重建，原缓存随备份保留，避免复制几十万缓存文件。
          if (path.relative(copySource, source) === '.cache') return false
          copiedEntries += 1
          if (Date.now() - reportedAt >= 1000) {
            reportedAt = Date.now()
            onProgress?.({ stage: '保护待修复的依赖', message: `正在准备依赖副本，已处理 ${copiedEntries} 个条目` })
          }
          if (process.platform === 'win32' && (await fsp.lstat(source)).isSymbolicLink()) {
            const link = await fsp.readlink(source)
            const resolvedLink = path.resolve(path.dirname(source), link)
            const relativeLink = path.relative(nodeModulesPath, resolvedLink)
            // 绝对联接仍指向原目录名；暂存后须从备份核验类型，避免复制顺序造成临时悬空。
            const sourceLink = !path.isAbsolute(relativeLink) && relativeLink !== '..' && !relativeLink.startsWith(`..${path.sep}`)
              ? path.join(copySource, relativeLink)
              : resolvedLink
            if ((await fsp.stat(sourceLink)).isDirectory()) {
              await fsp.symlink(path.resolve(path.dirname(target), link), target, 'junction')
              return false
            }
          }
          return true
        }
      })
    }
    return snapshot
  } catch (error) {
    // 移动或复制失败仍需恢复原目录；恢复失败时保留备份和记录供下次恢复。
    await restoreProjectSnapshot(root, snapshot, onProgress)
    throw error
  }
}

// 依赖检查发现确实要安装、重建或删除包时，才触发当前完整任务的依赖保护。
const prepareProjectDependencies = async (projectRoot) => {
  await activeProjectGuards.get(getNodeModulesJournalPath(projectRoot))?.prepareDependencies()
}

// 记录业务构建可能改写的项目文件原始内容。
// 读取指定项目文件的原始内容，供回调结束后恢复。
const snapshotMutableProjectFiles = async (projectRoot, relativePaths = mutableProjectFiles) => {
  const root = path.resolve(projectRoot)
  return Promise.all(Array.from(relativePaths, async (relativePath) => {
    const filePath = path.join(root, relativePath)
    const content = await fsp.readFile(filePath).catch((error) => {
      // 原文件不存在时才记录空状态，其他错误须阻止构建以免误删原文件。
      if (error.code === 'ENOENT') return null
      throw error
    })
    return { filePath, content }
  }))
}

// 将业务构建改写的版本文件和自动声明文件恢复到构建前状态。
const restoreMutableProjectFiles = async (snapshot) => {
  for (const item of snapshot) {
    // 原本不存在的文件撤回，原本存在的文件按原始字节恢复。
    if (item.content === null) {
      await fsp.rm(item.filePath, { force: true })
      continue
    }
    const current = await fsp.readFile(item.filePath).catch(() => null)
    // 内容未被改写时无需替换原文件。
    if (current?.equals(item.content)) continue
    await writeFileAtomic(item.filePath, item.content)
  }
}

// 同时尝试恢复配置和依赖，任一失败都保留恢复记录并向调用方报告。
const restoreProjectSnapshot = async (projectRoot, snapshot, onProgress) => {
  const root = path.resolve(projectRoot)
  // 恢复任何文件前先核验项目归属，错误记录不能改写其他项目。
  if (snapshot.projectRoot !== root) throw new Error('项目恢复记录路径无效')
  const files = snapshot.mutableFiles.map((item) => {
    // 仅允许恢复已知的项目文件，防止恢复记录指向项目范围之外。
    if (!mutableProjectFiles.includes(item.relativePath)) throw new Error('项目文件恢复路径无效')
    return {
      filePath: path.join(root, item.relativePath),
      content: item.content === null ? null : Buffer.from(item.content, 'base64')
    }
  })
  const results = await Promise.allSettled([
    restoreMutableProjectFiles(files),
    restoreNodeModulesSnapshot(root, snapshot, onProgress)
  ])
  const errors = results.filter((result) => result.status === 'rejected').map((result) => result.reason)
  // 清理失败时不能显示成功或删除恢复记录；下次开始任务时继续恢复。
  if (errors.length) throw new AggregateError(errors, `项目临时改动撤回失败：${errors.map((error) => error.message).join('；')}`)
  await fsp.rm(getNodeModulesJournalPath(root), { force: true })
}

// 管理项目文件和依赖的临时备份，Git 管理的构建改动由整个任务统一收尾。
const withProjectMutationGuard = async (projectRoot, callback, options = {}) => {
  const root = path.resolve(projectRoot)
  assertBuildActive(options.signal)
  // 内层步骤只备份 Git 统一收尾无法处理的文件，依赖由外层任务管理。
  if (!options.restoreNodeModules) {
    const rollbackPaths = await getBuildRollbackPaths(root, mutableProjectFiles)
    const snapshot = await snapshotMutableProjectFiles(root, rollbackPaths)
    try {
      return await callback()
    } finally {
      await restoreMutableProjectFiles(snapshot)
    }
  }
  // 同一项目正在构建时不能将当前恢复记录当作中断残留处理。
  const projectKey = getNodeModulesJournalPath(root)
  if (activeProjectGuards.has(projectKey)) throw new Error('该项目正在执行任务，请先结束后再重试')
  let preparation = null
  let nodeModulesSnapshot = null
  let snapshot = null
  // 多个修复步骤共用一次准备，避免重复搬移同一份依赖。
  const prepareDependencies = () => {
    preparation ||= snapshotNodeModules(root, snapshot, options.signal, options.onProgress).then((value) => {
      nodeModulesSnapshot = value
    })
    return preparation
  }
  activeProjectGuards.set(projectKey, { prepareDependencies })
  try {
    await restoreLeftoverNodeModules(root, options.onProgress)
    assertBuildActive(options.signal)
    snapshot = await snapshotMutableProjectFiles(root)
    // 即使无需修复依赖，也持久保存配置原文，保证异常退出后仍能恢复版本和锁文件。
    const untouchedSnapshot = {
      projectRoot: root,
      nodeModulesUntouched: true,
      mutableFiles: snapshot.map((item) => ({
        relativePath: path.relative(root, item.filePath).replace(/\\/g, '/'),
        content: item.content === null ? null : item.content.toString('base64')
      }))
    }
    await writeFileAtomic(projectKey, `${JSON.stringify(untouchedSnapshot, null, 2)}\n`)
    try {
      if (!options.lazyNodeModules) await prepareDependencies()
      assertBuildActive(options.signal)
      return await callback()
    } finally {
      // 准备失败也必须读取最新记录，不能用“未改依赖”的旧快照覆盖真实备份的恢复状态。
      const latestSnapshot = await readNodeModulesJournal(root) || nodeModulesSnapshot || untouchedSnapshot
      if (!latestSnapshot.nodeModulesUntouched) options.onProgress?.({ stage: '恢复项目原始依赖', message: '正在清理临时依赖并恢复项目原始依赖' })
      await restoreProjectSnapshot(root, latestSnapshot, options.onProgress)
    }
  } finally {
    activeProjectGuards.delete(projectKey)
  }
}

module.exports = {
  prepareProjectDependencies,
  restoreLeftoverNodeModules,
  restoreMutableProjectFiles,
  snapshotMutableProjectFiles,
  withProjectMutationGuard
}
