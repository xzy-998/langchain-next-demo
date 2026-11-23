// 副本中的 ASAR 必须保持普通文件，不能经过 Electron 的虚拟目录补丁。
const fs = process.versions.electron ? require('original-fs') : require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { AsyncLocalStorage } = require('node:async_hooks')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { getConfiguredOutputDirectory } = require('./project/project-config')

const workspaceScope = new AsyncLocalStorage()
const committedBuildScope = new AsyncLocalStorage()
const activeBuildRepositories = new Set()
const execFileAsync = promisify(execFile)
const workspacePrefix = 'electron-project-workspace-'
const excludedDirectories = new Set(['.git', '.hg', '.svn', '.cache', '.vite', '.electron-data', '.nsis-output'])

// 已取消的准备操作不得继续复制或启动业务命令。
function assertWorkspaceActive (signal) {
  if (signal?.aborted) throw Object.assign(new Error('构建已取消'), { code: 'build-cancelled' })
}

// 在选中项目的工作区以只读方式执行 Git 校验，取消时终止 Git 子进程。
async function readBuildGit (root, signal, args, failureMessage) {
  try {
    const { stdout } = await execFileAsync('git', ['--no-optional-locks', ...args], { cwd: root, signal, windowsHide: true })
    return stdout.trim()
  } catch (error) {
    assertWorkspaceActive(signal)
    if (error.code === 'ENOENT') throw new Error('未找到 Git，请安装 Git 后再构建')
    throw new Error(failureMessage, { cause: error })
  }
}

// 每次打包前检查整个仓库。同一任务的内部阶段继续使用当前目录，避免临时注入后重复校验。
async function withCommittedBuildProject (projectRoot, callback, { signal, onProgress } = {}) {
  assertWorkspaceActive(signal)
  const root = path.resolve(projectRoot)
  if (committedBuildScope.getStore()?.projectRoot === root) return callback(root)

  onProgress?.({ stage: '检查 Git 工作区', message: '正在确认项目的 Git 改动已全部提交' })
  const repoRoot = path.resolve(await readBuildGit(root, signal, ['rev-parse', '--show-toplevel'], '构建项目必须位于 Git 仓库的工作区中'))
  const repoKey = process.platform === 'win32' ? repoRoot.toLowerCase() : repoRoot
  if (activeBuildRepositories.has(repoKey)) throw new Error('该 Git 工作区已有构建任务，请在任务结束后重试')

  activeBuildRepositories.add(repoKey)
  try {
    // 同时确保项目本身已提交，防止位于上级仓库中但被忽略的项目通过检查。
    await readBuildGit(root, signal, ['cat-file', '-e', 'HEAD:./package.json'], '请先提交项目及其 package.json，再执行构建')
    const status = await readBuildGit(repoRoot, signal, ['status', '--porcelain=v1', '-z', '--untracked-files=normal', '--ignore-submodules=none'], '无法检查 Git 工作区状态，请确认仓库可正常访问')
    if (status) throw new Error('Git 工作区有未提交的改动，请提交所有改动（含暂存和未跟踪文件）后再构建')
    assertWorkspaceActive(signal)
    return await committedBuildScope.run({ projectRoot: root, repoRoot }, () => {
      // 原地构建前也要确认配置的产物路径不会覆盖源码根目录或 Git 元数据。
      assertWorkspaceBuildOutput(root)
      return callback(root)
    })
  } finally {
    activeBuildRepositories.delete(repoKey)
  }
}

// 仅识别工具在系统临时目录内创建的副本，供独立业务子进程复用。
function readWorkspaceMetadata (projectRoot) {
  const root = path.resolve(projectRoot)
  const temporaryRoot = path.resolve(os.tmpdir())
  let directory = path.dirname(root)
  while (path.dirname(directory) !== temporaryRoot) {
    const parent = path.dirname(directory)
    if (parent === directory) return null
    directory = parent
  }
  if (!path.basename(directory).startsWith(workspacePrefix)) return null
  try {
    const metadata = JSON.parse(fs.readFileSync(path.join(directory, 'workspace.json'), 'utf8'))
    if (!path.isAbsolute(metadata.root) || !path.isAbsolute(metadata.sourceRoot) || metadata.sourceRoot === metadata.root || metadata.sourceRoot === root) return null
    if (!path.isAbsolute(metadata.copyRoot) || path.dirname(metadata.copyRoot) !== directory) return null
    for (const projectDirectory of [metadata.root, root]) {
      const relative = path.relative(metadata.copyRoot, projectDirectory)
      if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return null
    }
    if ([root, metadata.root, directory, metadata.copyRoot].some((item) => fs.lstatSync(item).isSymbolicLink())) return null
    // 子项目沿用完整仓库副本及对应的原路径，不能因副本没有 Git 再次截断复制范围。
    return { ...metadata, root, sourceRoot: path.resolve(metadata.sourceRoot, path.relative(metadata.root, root)) }
  } catch {
    return null
  }
}

// 子项目保留同仓库目录关系和父级依赖，避免共享配置丢失或包管理器版本变化。
function resolveWorkspaceSourceRoot (projectRoot) {
  let sourceRoot = projectRoot
  for (let directory = projectRoot; ; directory = path.dirname(directory)) {
    if (fs.existsSync(path.join(directory, '.git'))) return directory
    if (fs.existsSync(path.join(directory, 'pnpm-workspace.yaml'))) sourceRoot = directory
    try {
      const config = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))
      if (config.workspaces) sourceRoot = directory
    } catch {}
    if (path.dirname(directory) === directory) return sourceRoot
  }
}

// 检查配置和显式输出路径，避免生成产物时覆盖构建根目录或写到允许范围之外。
function assertWorkspaceBuildOutput (projectRoot, args = [], allowedOutputDirectories = []) {
  const outputs = [getConfiguredOutputDirectory(projectRoot)].filter(Boolean)
  for (let index = 0; index < args.length; index += 1) {
    const match = String(args[index]).match(/^--(?:dest|outDir)(?:=(.*))?$/)
    if (!match) continue
    const directory = match[1] === undefined ? args[++index] : match[1]
    if (!directory || String(directory).startsWith('--')) throw Object.assign(new Error('构建输出目录参数缺少路径'), { code: 'unsafe-build-output' })
    outputs.push(directory)
  }
  const workspaceRoot = readWorkspaceMetadata(projectRoot)?.copyRoot
  const committedBuild = committedBuildScope.getStore()
  const inPlace = committedBuild?.projectRoot === path.resolve(projectRoot)
  const boundary = inPlace ? committedBuild.repoRoot : workspaceRoot || resolveWorkspaceSourceRoot(projectRoot)
  for (const directory of outputs) {
    const target = path.resolve(projectRoot, directory)
    const relative = path.relative(boundary, target)
    const isolated = !(path.isAbsolute(directory) && !workspaceRoot) && relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative)
    const allowed = allowedOutputDirectories.some((output) => {
      const relativeOutput = path.relative(path.resolve(output), target)
      return relativeOutput !== '..' && !relativeOutput.startsWith(`..${path.sep}`) && !path.isAbsolute(relativeOutput)
    })
    const protectedOutput = inPlace && (!relative || !path.relative(projectRoot, target) || relative.split(path.sep).some((part) => /^\.git$/i.test(part)))
    if (protectedOutput) throw Object.assign(new Error('构建输出目录不能覆盖项目根目录或 Git 元数据'), { code: 'unsafe-build-output' })
    if (!isolated && !allowed) throw Object.assign(new Error(`构建输出目录超出允许范围：${directory}`), { code: 'unsafe-build-output' })
  }
}

// 源码摘要沿用仓库边界，确保子项目构建包含同仓库的共享文件。
function getProjectWorkspaceRoot (projectRoot) {
  const committedBuild = committedBuildScope.getStore()
  if (committedBuild?.projectRoot === path.resolve(projectRoot)) return committedBuild.repoRoot
  return readWorkspaceMetadata(projectRoot)?.copyRoot || ''
}

// 保留原项目身份，避免临时目录改变更新通道、通知标识及产物归属。
function getSourceProjectRoot (projectRoot) {
  const root = path.resolve(projectRoot)
  for (const [sourceRoot, executionRoot] of workspaceScope.getStore() || []) {
    if (executionRoot === root) return sourceRoot
  }
  return readWorkspaceMetadata(root)?.sourceRoot || root
}

// 在当前任务内解析实际执行目录；历史、授权及缓存仍保存原项目路径。
function getProjectExecutionRoot (projectRoot) {
  const root = path.resolve(projectRoot)
  return workspaceScope.getStore()?.get(root) || root
}

// 复制源码与独立依赖；目录联接只指向副本，外部依赖链接则复制实体。
async function copyProjectWorkspace (sourceRoot, executionRoot, options) {
  const links = []
  const directories = []
  const pending = new Set()
  let copyFailure = null
  let copiedEntries = 0
  let reportedAt = Date.now()

  // 普通文件和外部链接物化共用八个任务槽，错误由遍历结束后的统一收尾抛出。
  async function scheduleCopy (source, target, copyOptions) {
    assertWorkspaceActive(options.signal)
    if (copyFailure) throw copyFailure
    while (pending.size >= 8) {
      await Promise.race(pending)
      assertWorkspaceActive(options.signal)
      if (copyFailure) throw copyFailure
    }
    const operation = fsp.cp(source, target, copyOptions)
      .catch((error) => { copyFailure = copyFailure || error })
      .finally(() => pending.delete(operation))
    pending.add(operation)
  }

  // 每个条目检查取消，跳过 Git、构建缓存及历史产物。
  const filter = async (source, target) => {
    assertWorkspaceActive(options.signal)
    const relative = path.relative(sourceRoot, source)
    const parts = relative.split(path.sep)
    if (parts.some((part) => excludedDirectories.has(part))) return false
    if (parts.some((part) => /^exe-dist(?:-|$)|^\.electron-node-modules-/.test(part))) return false
    copiedEntries += 1
    if (Date.now() - reportedAt >= 1000) {
      reportedAt = Date.now()
      options.onProgress?.({ stage: '准备独立构建目录', message: `正在复制项目和依赖，已处理 ${copiedEntries} 个条目` })
    }
    const stat = await fsp.lstat(source)
    if (!stat.isSymbolicLink()) return stat
    const resolved = await fsp.realpath(source)
    const relativeTarget = path.relative(sourceRoot, resolved)
    // 项目内部链接重定位到副本，禁止保留指向原目录的联接。
    if (relativeTarget !== '..' && !relativeTarget.startsWith(`..${path.sep}`) && !path.isAbsolute(relativeTarget)) {
      if (relativeTarget.split(path.sep).some((part) => excludedDirectories.has(part))) throw new Error(`项目链接指向不可复制的目录：${relative}`)
      links.push({ target, resolved: path.join(executionRoot, relativeTarget), directory: (await fsp.stat(source)).isDirectory() })
    } else {
      const relativeSource = path.relative(resolved, sourceRoot)
      if (!relativeSource || (!relativeSource.startsWith(`..${path.sep}`) && relativeSource !== '..' && !path.isAbsolute(relativeSource))) throw new Error(`项目链接回指上层目录，无法安全复制：${relative}`)
      await scheduleCopy(resolved, target, {
        recursive: true,
        dereference: true,
        // 外部链接也必须物化，复制过程中同样支持取消并排除 Git 元数据。
        filter: (entry) => {
          assertWorkspaceActive(options.signal)
          return !path.relative(resolved, entry).split(path.sep).some((part) => excludedDirectories.has(part))
        }
      })
    }
    return false
  }

  // 目录只遍历和创建；文件独立复制，目录权限等全部写入完成后再恢复。
  async function copyTree (source, target) {
    if (copyFailure) throw copyFailure
    const stat = await filter(source, target)
    if (!stat) return
    if (!stat.isDirectory()) {
      // 排队期间源文件即使变为链接，也只复制实体，不把指向原项目的链接带入副本。
      await scheduleCopy(source, target, { dereference: true })
      return
    }
    await fsp.mkdir(target)
    directories.push({ target, mode: stat.mode })
    for (const name of await fsp.readdir(source)) await copyTree(path.join(source, name), path.join(target, name))
  }

  try {
    await copyTree(sourceRoot, executionRoot)
  } catch (error) {
    copyFailure = copyFailure || error
  }
  // 取消或失败时也等在途写入彻底结束，外层 finally 才能安全删除本次副本。
  await Promise.all(pending)
  assertWorkspaceActive(options.signal)
  if (copyFailure) throw copyFailure
  for (const link of links) {
    assertWorkspaceActive(options.signal)
    await fsp.mkdir(path.dirname(link.target), { recursive: true })
    // Windows 文件硬链接仅连接副本内的实体，不共享原项目的文件数据。
    if (process.platform === 'win32' && !link.directory) await fsp.link(link.resolved, link.target)
    else await fsp.symlink(link.resolved, link.target, link.directory && process.platform === 'win32' ? 'junction' : undefined)
  }
  for (const directory of directories.reverse()) {
    assertWorkspaceActive(options.signal)
    await fsp.chmod(directory.target, directory.mode)
  }
}

// 已通过 Git 校验的打包任务使用项目目录，其他调用仍按原有方式准备独立副本。
async function withProjectWorkspace (projectRoot, callback, options = {}) {
  assertWorkspaceActive(options.signal)
  const root = path.resolve(projectRoot)
  const activeRoot = getProjectExecutionRoot(root)
  assertWorkspaceBuildOutput(activeRoot)
  if (activeRoot !== root || committedBuildScope.getStore()?.projectRoot === root) return callback(activeRoot)
  const inheritedWorkspace = readWorkspaceMetadata(root)
  if (inheritedWorkspace) {
    // 独立子进程也建立原路径映射，后续 NSIS 或重试调用复用当前副本。
    const scope = new Map(workspaceScope.getStore() || [])
    scope.set(inheritedWorkspace.sourceRoot, root)
    return workspaceScope.run(scope, () => callback(root))
  }
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), workspacePrefix))
  const sourceRoot = resolveWorkspaceSourceRoot(root)
  const copyRoot = path.join(directory, path.basename(sourceRoot))
  const executionRoot = path.join(copyRoot, path.relative(sourceRoot, root))
  try {
    options.onProgress?.({ stage: '准备独立构建目录', message: '正在准备项目和依赖的独立副本，原项目保持不变' })
    await copyProjectWorkspace(sourceRoot, copyRoot, options)
    assertWorkspaceActive(options.signal)
    await fsp.writeFile(path.join(directory, 'workspace.json'), JSON.stringify({ root: executionRoot, sourceRoot: root, copyRoot }))
    // 复制期间源码可能被编辑，启动前按实际副本再次校验输出路径。
    assertWorkspaceBuildOutput(executionRoot)
    const scope = new Map(workspaceScope.getStore() || [])
    scope.set(root, executionRoot)
    return await workspaceScope.run(scope, () => callback(executionRoot))
  } finally {
    // 删除前核对工具创建的绝对目录，任何情况都不回写或删除原项目。
    if (path.dirname(directory) !== path.resolve(os.tmpdir()) || !path.basename(directory).startsWith(workspacePrefix)) throw new Error('构建副本清理路径无效')
    await fsp.rm(directory, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 })
  }
}

module.exports = { assertWorkspaceBuildOutput, getProjectExecutionRoot, getSourceProjectRoot, getProjectWorkspaceRoot, withCommittedBuildProject, withProjectWorkspace }
