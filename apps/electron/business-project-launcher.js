// 业务项目启动器，统一处理指定项目的开发、构建和 Electron 启动。
const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')
const { detectFrontendBuildScript, detectProjectBuildMode, getProjectName, getProjectRoot, resolveProjectOutputDirectory, rewriteAbsolutePageAssets } = require("./workbench/project/project-config")
const { createBuildEnvironment } = require("./workbench/build/vite4-build-compatibility")
const { withProjectAssetPathPatch } = require('./workbench/project-path-patch')
const { detectUseVue3Header, getInjectedHeaderPath, resolveProjectHeaderColor, withProjectHeaderPatch } = require('./workbench/project-header-patch')
const { withProjectMutationGuard } = require('./workbench/project-mutation-guard')
const { withProjectInjection } = require('./workbench/project-injector')
const { withProjectWorkspace } = require('./workbench/project-workspace')

// 返回目标项目可用的前端开发脚本。
function getDevelopmentScript (packageConfig) {
  if (packageConfig.scripts?.dev) return 'dev'
  if (packageConfig.scripts?.serve) return 'serve'
  throw new Error('目标项目 package.json 缺少 dev 或 serve 脚本')
}

// 返回 Electron 业务模式使用的启动参数。
function getElectronArguments (projectName, env = process.env) {
  const args = ['.', '--business', '--project', projectName]
  const debugPort = String(env.ELECTRON_BUSINESS_DEBUG_PORT || '').trim()
  if (/^\d{2,5}$/.test(debugPort)) {
    args.push(`--remote-debugging-port=${debugPort}`)
    args.push('--remote-allow-origins=*')
  }
  return args
}

// 读取目标项目的 package.json 配置。
function readProjectPackage (projectRoot) {
  const packagePath = path.join(projectRoot, 'package.json')
  if (!fs.existsSync(packagePath)) throw new Error(`目标项目缺少 package.json：${projectRoot}`)
  return JSON.parse(fs.readFileSync(packagePath, 'utf8'))
}

// 标题栏和资源适配仅发生在独立副本，调用方必须在该目录执行构建。
async function buildBusinessPage (sourceProjectRoot, useVue3, callback) {
  const headerColor = resolveProjectHeaderColor(sourceProjectRoot)
  return withProjectWorkspace(sourceProjectRoot, (projectRoot) => withProjectMutationGuard(projectRoot, () => (
    withProjectHeaderPatch(projectRoot, getInjectedHeaderPath(useVue3), useVue3, () => (
      withProjectAssetPathPatch(projectRoot, () => callback(projectRoot))
    ), headerColor)
  )))
}

// 执行指定命令，并在命令失败时返回明确错误。
function runCommand (command, args, cwd, env = process.env) {
  const result = spawnSync(command, args, {
    cwd,
    env,
    stdio: 'inherit',
    windowsHide: true
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`命令执行失败，退出码：${result.status || 1}`)
}

// 在目标项目中执行指定 npm 脚本。
function runNpmScript (projectRoot, script, env = process.env) {
  if (process.platform === 'win32') {
    runCommand(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm.cmd', 'run', script], projectRoot, env)
    return
  }
  runCommand('npm', ['run', script], projectRoot, env)
}

// 使用指定业务项目启动 Electron。
function runElectron (projectName, projectRoot) {
  const env = { ...process.env, ELECTRON_PROJECT_ROOT: projectRoot }
  delete env.ELECTRON_RENDERER_URL
  delete env.ELECTRON_FRONTEND_MODE
  const nodeOptions = String(env.NODE_OPTIONS || '').replace(/--openssl-legacy-provider/g, '').replace(/\s+/g, ' ').trim()
  if (nodeOptions) env.NODE_OPTIONS = nodeOptions
  else delete env.NODE_OPTIONS
  runCommand(require('electron'), getElectronArguments(projectName, env), __dirname, env)
}

// 根据命令参数启动开发服务或构建并启动最新业务页面。
async function start () {
  const projectName = getProjectName()
  const projectRoot = getProjectRoot(projectName)
  const packageConfig = readProjectPackage(projectRoot)

  if (process.argv.includes('--dev')) {
    runNpmScript(projectRoot, getDevelopmentScript(packageConfig))
    return
  }
  return withProjectInjection({ root: projectRoot }, async (executionRoot) => {
    const buildScript = detectFrontendBuildScript(packageConfig)
    if (!buildScript) throw new Error('目标项目 package.json 缺少 build / build:prod / build:h5 / generate 脚本')
    const useVite = detectProjectBuildMode(executionRoot) === 'vite'
    const useVue3Header = detectUseVue3Header(executionRoot)
    await buildBusinessPage(executionRoot, useVue3Header, (buildRoot) => {
      const env = createBuildEnvironment(buildRoot)
      if (!useVite) {
        const nodeOptions = String(env.NODE_OPTIONS || '')
        if (!nodeOptions.includes('--openssl-legacy-provider')) {
          env.NODE_OPTIONS = `${nodeOptions} --openssl-legacy-provider`.trim()
        }
      }
      runNpmScript(buildRoot, buildScript, env)
    })
    const outputRoot = resolveProjectOutputDirectory(executionRoot)
    const indexPath = path.join(outputRoot, 'index.html')
    if (!fs.existsSync(indexPath)) throw new Error(`页面构建完成后未找到 index.html：${indexPath}`)
    const original = fs.readFileSync(indexPath, 'utf8')
    const rewritten = rewriteAbsolutePageAssets(original)
    if (rewritten !== original) fs.writeFileSync(indexPath, rewritten)
    runElectron(projectName, executionRoot)
  })
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}

module.exports = {
  createBuildEnvironment,
  getDevelopmentScript,
  getElectronArguments,
  readProjectPackage,
  buildBusinessPage,
  start
}
