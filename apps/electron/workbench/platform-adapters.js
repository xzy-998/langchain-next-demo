const path = require('node:path')
// 导出 Builder 目录时保持 ASAR 原文件，避免 Electron 将归档当成目录展开。
const fs = process.versions.electron ? require('original-fs') : require('node:fs')
const fsp = fs.promises
const { createPackageCommand, runCommandStep } = require('./build-runner')
const { mapRuntimePlatform } = require('./host-platform')
const { collectArtifacts, discoverProjectArtifacts } = require('./artifact-discovery')
const { prepareVersionedProjectOutputDirectory } = require("./project/project-output")
const { withProjectWorkspace } = require('./project-workspace')
const { alignBuilderArtifactNames } = require('./builder-artifact-names')
const { getWindowsOutputType, normalizeWindowsArch, isWin7Runtime } = require('../nsis/windows-runtime')

// 从配置命令中提取 package.json 脚本名称。
function getScriptName (command, fallback) {
  const match = String(command || '').match(/(?:npm|pnpm|yarn|cnpm)\s+run\s+([^\s]+)/)
  return match?.[1] || fallback
}

// 优先使用项目本地 Builder，再复用开发工作台工具；外部 Node 无法读取 ASAR 内的模块。
function resolveNativeBuilderTool (projectRoot, options = {}) {
  const appRoot = options.appRoot || path.resolve(__dirname, '..')
  const archivePath = /(?:^|[\\/])[^\\/]+\.asar(?:[\\/]|$)/i
  for (const root of [projectRoot, appRoot]) {
    const candidate = path.join(root, 'node_modules', 'electron-builder', 'cli.js')
    if (archivePath.test(candidate)) continue
    try {
      const resolved = fs.realpathSync(candidate)
      if (!archivePath.test(resolved) && fs.statSync(resolved).isFile()) return resolved
    } catch {}
  }
  throw Object.assign(new Error('未找到可由 Node.js 读取的 electron-builder。请先在项目安装 electron-builder，或使用已安装构建依赖的开发版工作台。'), { code: 'native-builder-unavailable' })
}

// 仅复用副本中版本一致的完整 Electron 入口；自定义或继承配置仍交由 Builder 处理。
function resolveInstalledElectronDist (projectRoot, platform, disk = fs) {
  try {
    const config = JSON.parse(disk.readFileSync(path.join(projectRoot, 'package.json'), 'utf8'))
    if (config.build != null) {
      if (typeof config.build !== 'object' || ['electronDist', 'electronVersion', 'extends'].some(key => Object.hasOwn(config.build, key))) return ''
    } else {
      const files = disk.readdirSync(projectRoot).filter(name => /^electron-builder\.(?:ya?ml|json5?|toml|[cm]?js|ts)$/.test(name))
      for (const file of files) {
        if (/\.(?:[cm]?js|ts)$/.test(file) || /\b(?:electronDist|electronVersion|extends)\b/.test(disk.readFileSync(path.join(projectRoot, file), 'utf8'))) return ''
      }
    }
    const electronRoot = path.join(projectRoot, 'node_modules', 'electron')
    const installed = JSON.parse(disk.readFileSync(path.join(electronRoot, 'package.json'), 'utf8'))
    const dist = path.join(electronRoot, 'dist')
    const version = disk.readFileSync(path.join(dist, 'version'), 'utf8').trim()
    const executable = { win: 'electron.exe', mac: 'Electron.app/Contents/MacOS/Electron', linux: 'electron' }[platform]
    if (!installed.version || installed.version !== version || !executable || !disk.statSync(path.join(dist, executable)).isFile()) return ''
    const relative = path.relative(disk.realpathSync(projectRoot), disk.realpathSync(dist))
    if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) return ''
    return dist
  } catch {
    return ''
  }
}

// 使用实际存在的 Builder，在本次构建目录生成真实安装包并禁止自动发布。
function createNativeBuilderCommand (projectRoot, outputDirectory, platform, profile = {}, options = {}) {
  const args = [
    resolveNativeBuilderTool(projectRoot, options), '--projectDir', projectRoot,
    `--${platform}`, ...(platform === 'win' ? ['nsis'] : []),
    `--config.directories.output=${outputDirectory}`, '--publish', 'never'
  ]
  const electronDist = resolveInstalledElectronDist(projectRoot, platform, options.fileSystem)
  if (electronDist) args.push(`--config.electronDist=${electronDist}`)
  if (profile.version) args.push(`--config.extraMetadata.version=${profile.version}`)
  return { command: process.env.NSIS_NODE_EXECUTABLE || 'node', args }
}

// 创建 Electron Builder 跨平台构建适配器。
function createBuilderAdapter (platform, dependencies = {}) {
  const run = dependencies.runCommandStep || runCommandStep
  // 检查本机是否能实际执行目标平台构建。
  async function diagnose (profile = {}) {
    if (mapRuntimePlatform(process.platform) !== platform) return { status: 'blocked', code: 'unsupported-platform', message: `当前系统无法实际构建 ${platform}` }
    if (profile.electronNative) {
      try {
        resolveNativeBuilderTool(profile.projectRoot, dependencies.nativeBuilderOptions)
      } catch (error) {
        return { status: 'blocked', code: error.code, message: error.message }
      }
    }
    return { status: 'passed', message: '当前系统支持目标平台构建' }
  }

  // 在执行目录运行原生应用的宿主 Builder，或项目已有的桌面打包脚本。
  async function build (profile, context = {}) {
    const startedAt = Date.now()
    const targetFlag = { win: '--win', mac: '--mac', linux: '--linux' }[platform]
    const standaloneWindows = profile.standalonePackage && platform === 'win'
    const outputType = standaloneWindows ? getWindowsOutputType(profile.nsisConfig) : platform
    const outputDirectory = await prepareVersionedProjectOutputDirectory(profile.projectRoot, outputType)
    const configuredScript = getScriptName(profile.packageCommand, '')
    await withProjectWorkspace(profile.projectRoot, async (projectRoot) => {
      // 打包器及其钩子先向专用临时目录输出，成功后才导出到工作台产物目录。
      const stageDirectory = await fsp.mkdtemp(path.join(projectRoot, '.electron-package-'))
      try {
        const outputArgument = `--config.directories.output=${stageDirectory}`
        if (profile.electronNative) {
          const command = createNativeBuilderCommand(projectRoot, stageDirectory, platform, profile, dependencies.nativeBuilderOptions)
          await run(command.command, command.args, { cwd: projectRoot, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
        } else if (configuredScript) {
          const command = createPackageCommand(profile.packageManager, configuredScript)
          const packageArgs = [outputArgument]
          // 独立安装包使用工作台确认过的版本和旧版架构，并生成到对应通道目录。
          if (standaloneWindows) {
            if (profile.version) packageArgs.push(`--version=${profile.version}`)
            if (isWin7Runtime(profile.nsisConfig)) packageArgs.push(`--arch=${normalizeWindowsArch(profile.nsisConfig.windowsArch, 'win7')}`)
          }
          await run(command.command, [...command.args, '--', ...packageArgs], { cwd: projectRoot, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
        } else {
          const executable = process.platform === 'win32'
            ? path.join('node_modules', '.bin', 'electron-builder.cmd')
            : path.join('node_modules', '.bin', 'electron-builder')
          // 相对项目 cwd 执行本地工具，避免 Windows cmd 将带空格的绝对路径截断。
          await run(executable, [targetFlag, outputArgument], { cwd: projectRoot, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
        }
        if (context.signal?.aborted) throw Object.assign(new Error('构建已取消'), { code: 'build-cancelled' })
        // 保留安装包目录中的相对链接，避免 macOS 应用内部链接被改成临时目录的绝对路径。
        await fsp.cp(stageDirectory, outputDirectory, { recursive: true, verbatimSymlinks: true })
      } finally {
        // 即使打包失败或取消，也只删除本次创建的中间目录；交付目录由产物中心管理。
        await fsp.rm(stageDirectory, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
      }
    }, { signal: context.signal, onProgress: (progress) => context.onLog?.(progress.message) })
    const discovery = await discoverProjectArtifacts(profile.projectRoot, platform, [outputDirectory], {
      allowedRoots: [outputDirectory],
      builtAfter: startedAt,
      scanProjectRoot: false
    })
    if (!discovery.artifacts.length) context.onLog?.(`没有发现本次新生成的安装包，已检查：${discovery.searchedDirectories.join('、')}`)
    else context.onLog?.(`自动发现 ${discovery.artifacts.length} 个安装包产物`)
    // 原生 Builder 的更新元数据交给统一校验步骤，其他项目保留已有的多产物策略。
    const metadataFile = path.join(outputDirectory, { win: 'latest.yml', mac: 'latest-mac.yml', linux: 'latest-linux.yml' }[platform])
    const metadataPath = profile.electronNative && (await fsp.stat(metadataFile).catch(() => null))?.isFile() ? metadataFile : ''
    const artifacts = metadataPath ? await alignBuilderArtifactNames(outputDirectory, discovery.artifacts, metadataPath) : discovery.artifacts
    return { artifacts, metadataPath, outputDirectory, searchedDirectories: discovery.searchedDirectories }
  }

  return { build, diagnose, platform }
}

// 返回目标平台的统一构建适配器。
function getPlatformAdapter (platform, dependencies) {
  if (!['win', 'mac', 'linux'].includes(platform)) throw new Error(`不支持的目标平台：${platform}`)
  return createBuilderAdapter(platform, dependencies)
}

module.exports = {
  collectArtifacts,
  alignBuilderArtifactNames,
  createNativeBuilderCommand,
  resolveNativeBuilderTool,
  getPlatformAdapter
}
