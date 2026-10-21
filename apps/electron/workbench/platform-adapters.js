const path = require('node:path')
const { createPackageCommand, runCommandStep } = require('./build-runner')
const { mapRuntimePlatform } = require('./host-platform')
const { collectArtifacts, discoverProjectArtifacts } = require('./artifact-discovery')
const { prepareVersionedProjectOutputDirectory } = require("./project/project-output")
const { withProjectMutationGuard } = require('./project-mutation-guard')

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
    const outputArgument = `--config.directories.output=${outputDirectory}`
    const configuredScript = getScriptName(profile.packageCommand, '')
    await withProjectMutationGuard(profile.projectRoot, async () => {
      if (configuredScript) {
        const command = createPackageCommand(profile.packageManager, configuredScript)
        await runCommandStep(command.command, [...command.args, '--', outputArgument], { cwd: profile.projectRoot, signal: context.signal, onLog: context.onLog })
        return
      }
      const executable = process.platform === 'win32'
        ? path.join(profile.projectRoot, 'node_modules', '.bin', 'electron-builder.cmd')
        : path.join(profile.projectRoot, 'node_modules', '.bin', 'electron-builder')
      await runCommandStep(executable, [targetFlag, outputArgument], { cwd: profile.projectRoot, signal: context.signal, onLog: context.onLog })
    })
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
