// Electron 无界面构建入口，为发布命令生成缺失的 Windows NSIS 产物。
const fsp = require('node:fs').promises
const fs = require('node:fs')
const path = require('node:path')
const { app } = require('electron')
const { buildNsis, getDefaults } = require("../nsis-builder")
const { createPublishBuildConfig } = require("../workbench/update/update-publisher-build")
const { detectProject } = require("../workbench/project-detector")

let logStream = null

// 将无界面构建日志写入固定文件，避免终端管道关闭后触发 EPIPE。
function writeBuildLog (message) {
  logStream?.write(`${String(message)}\n`)
}

// 写入可由父进程读取的构建结束状态。
async function writeBuildStatus (statusPath, status, message = '') {
  await fsp.writeFile(statusPath, JSON.stringify({ status, message }, null, 2), 'utf8')
}

// 读取项目身份并执行本次发布版本的 Windows 安装包构建。
async function buildWindowsArtifact (projectRoot, version) {
  const packageConfig = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8'))
  const project = await detectProject(projectRoot)
  if (!project) throw new Error(`无法识别业务项目：${projectRoot}`)
  if (!project.commands.build) throw new Error('业务项目 package.json 缺少 build 脚本')
  const config = createPublishBuildConfig({ projectRoot, packageConfig, project, defaults: getDefaults('demo1'), version })
  await buildNsis('installer', config, () => null, { onLog: writeBuildLog })
}

// 解析发布脚本参数，在 Electron 就绪后构建并退出。
async function main () {
  const platform = process.argv[2]
  const version = process.argv[3]
  const projectRoot = path.resolve(process.argv[4] || '')
  const statusPath = path.resolve(process.argv[5] || '')
  const logPath = path.resolve(process.argv[6] || '')
  if ((platform !== 'win' && !String(platform).startsWith('win7')) || process.platform !== 'win32') {
    throw new Error(`${platform} 产物必须在对应系统完成构建`)
  }
  if (!version || !projectRoot || !statusPath || !logPath) throw new Error('缺少自动构建版本、项目目录或状态文件')
  await fsp.mkdir(path.dirname(logPath), { recursive: true })
  logStream = fs.createWriteStream(logPath, { flags: 'a' })
  await app.whenReady()
  try {
    await buildWindowsArtifact(projectRoot, version)
    await writeBuildStatus(statusPath, 'success')
  } catch (error) {
    await writeBuildStatus(statusPath, 'failed', error instanceof Error ? error.message : String(error))
    throw error
  } finally {
    await new Promise((resolve) => logStream.end(resolve))
  }
}

main()
  .then(() => app.quit())
  .catch((error) => {
    app.exit(1)
  })
