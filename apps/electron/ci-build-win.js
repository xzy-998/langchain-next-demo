const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { terminateProcessTree } = require('./workbench/build-runner')
const { getProjectOutputRoot } = require("./workbench/project/project-output")

async function waitForBuildStatus (statusPath, logPath, child, timeoutMs = 30 * 60 * 1000) {
  const startedAt = Date.now()
  let logOffset = 0
  let childError = null
  let childExit = null
  child.on('error', (error) => { childError = error })
  child.on('exit', (code, signal) => { childExit = { code, signal } })
  while (Date.now() - startedAt < timeoutMs) {
    if (childError) throw childError
    const logContent = await fsp.readFile(logPath, 'utf8').catch(() => '')
    if (logContent.length > logOffset) {
      process.stdout.write(logContent.slice(logOffset))
      logOffset = logContent.length
    }
    const statusContent = await fsp.readFile(statusPath, 'utf8').catch(() => '')
    if (statusContent) {
      const result = JSON.parse(statusContent)
      if (result.status === 'success') return
      throw new Error(result.message || 'CI Windows 构建失败')
    }
    // Electron 意外退出却未写状态时立即报错，避免 CI 空等三十分钟。
    if (childExit) throw new Error(`CI Windows 构建进程提前退出，退出码：${childExit.code ?? childExit.signal ?? 1}`)
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  terminateProcessTree(child)
  throw new Error('CI Windows 构建超过 30 分钟，已终止')
}

async function main () {
  // 直接执行 npm 脚本时默认构建内置业务示例，CI 环境仍优先使用显式项目目录。
  const targetProject = process.env.ELECTRON_TARGET_PROJECT || process.argv[2] || path.join(__dirname, 'vue-userList')
  const projectRoot = path.resolve(targetProject)
  const packageConfig = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8'))
  const version = String(process.argv[3] || packageConfig.version || '').trim()
  if (!version) throw new Error('无法确定构建版本')
  const electronExecutable = require('electron')
  const stateRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'electron-ci-build-'))
  const statusPath = path.join(stateRoot, 'status.json')
  const logPath = path.join(stateRoot, 'build.log')
  try {
    const child = spawn(electronExecutable, [
      path.join(__dirname, "scripts/update-publisher-electron.js"),
      'win',
      version,
      projectRoot,
      statusPath,
      logPath
    ], {
      cwd: __dirname,
      detached: false,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: undefined },
      stdio: 'ignore',
      windowsHide: true,
      shell: false
    })
    // 状态文件是唯一完成信号，解除子进程句柄对父进程退出的阻塞。
    child.unref()
    await waitForBuildStatus(statusPath, logPath, child)
    console.log(`CI Windows 安装包已生成到 ${path.join(getProjectOutputRoot(projectRoot), 'win')}`)
  } finally {
    await fsp.rm(stateRoot, { recursive: true, force: true })
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}

module.exports = { main }
