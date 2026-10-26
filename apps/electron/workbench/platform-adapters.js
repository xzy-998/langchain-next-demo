const path = require('node:path')
const fsp = require('node:fs').promises
const { createPackageCommand, runCommandStep } = require('./build-runner')
const { mapRuntimePlatform } = require('./host-platform')
const { collectArtifacts, discoverProjectArtifacts } = require('./artifact-discovery')
const { prepareVersionedProjectOutputDirectory } = require("./project/project-output")
const { withProjectWorkspace } = require('./project-workspace')

// 从配置命令中提取 package.json 脚本名称。
function getScriptName (command, fallback) {
  const match = String(command || '').match(/(?:npm|pnpm|yarn|cnpm)\s+run\s+([^\s]+)/)
  return match?.[1] || fallback
}

// 创建 Electron Builder 跨平台构建适配器。
function createBuilderAdapter (platform) {
  // 检查本机是否能实际执行目标平台构建。
  async function diagnose () {
    return mapRuntimePlatform(process.platform) === platform
      ? { status: 'passed', message: '当前系统支持目标平台构建' }
      : { status: 'blocked', code: 'unsupported-platform', message: `当前系统无法实际构建 ${platform}` }
  }

  // 调用项目已有的桌面打包脚本。
  async function build (profile, context = {}) {
    const startedAt = Date.now()
    const targetFlag = { win: '--win', mac: '--mac', linux: '--linux' }[platform]
    const outputDirectory = await prepareVersionedProjectOutputDirectory(profile.projectRoot, platform)
    const configuredScript = getScriptName(profile.packageCommand, '')
    await withProjectWorkspace(profile.projectRoot, async (projectRoot) => {
      // 打包器及其钩子先向任务副本输出，成功后才导出到工作台产物目录。
      const stageDirectory = await fsp.mkdtemp(path.join(projectRoot, '.electron-package-'))
      const outputArgument = `--config.directories.output=${stageDirectory}`
      if (configuredScript) {
        const command = createPackageCommand(profile.packageManager, configuredScript)
        await runCommandStep(command.command, [...command.args, '--', outputArgument], { cwd: projectRoot, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
      } else {
        const executable = process.platform === 'win32'
          ? path.join('node_modules', '.bin', 'electron-builder.cmd')
          : path.join('node_modules', '.bin', 'electron-builder')
        // 相对副本 cwd 执行本地工具，避免 Windows cmd 将带空格的绝对路径截断。
        await runCommandStep(executable, [targetFlag, outputArgument], { cwd: projectRoot, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
      }
      if (context.signal?.aborted) throw Object.assign(new Error('构建已取消'), { code: 'build-cancelled' })
      // 保留安装包目录中的相对链接，避免 macOS 应用内部链接被改成临时目录的绝对路径。
      await fsp.cp(stageDirectory, outputDirectory, { recursive: true, verbatimSymlinks: true })
    }, { signal: context.signal, onProgress: (progress) => context.onLog?.(progress.message) })
    const discovery = await discoverProjectArtifacts(profile.projectRoot, platform, [outputDirectory], {
      allowedRoots: [outputDirectory],
      builtAfter: startedAt,
      scanProjectRoot: false
    })
    if (!discovery.artifacts.length) context.onLog?.(`没有发现本次新生成的安装包，已检查：${discovery.searchedDirectories.join('、')}`)
    else context.onLog?.(`自动发现 ${discovery.artifacts.length} 个安装包产物`)
    return { artifacts: discovery.artifacts, outputDirectory, searchedDirectories: discovery.searchedDirectories }
  }

  return { build, diagnose, platform }
}

// 返回目标平台的统一构建适配器。
function getPlatformAdapter (platform) {
  if (!['win', 'mac', 'linux'].includes(platform)) throw new Error(`不支持的目标平台：${platform}`)
  return createBuilderAdapter(platform)
}

module.exports = {
  collectArtifacts,
  getPlatformAdapter
}
