// Electron 开发启动器，负责启动前端、连接指定地址并管理本次创建的进程。
const http = require('http')
const net = require('net')
const path = require('path')
const { spawn } = require('child_process')
const { terminateProcessTree } = require('./workbench/build-runner')
const { detectProjectBuildMode, getProjectName, getProjectRoot } = require("./workbench/project/project-config")
const { isForbiddenPort } = require('../../scripts/port-policy')
const { ensureWorkbenchDependencies, setupProject } = require("./scripts/setup-project")
const { resolveRendererUrl } = require('./workbench/runtime/renderer-target')

const shouldSetup = process.argv.includes('--setup')
const electronOnly = process.argv.includes('--electron-only')
const chatProjectPicker = process.argv.includes('--chat-project-picker')
const projectName = getProjectName(electronOnly ? [] : process.argv.slice(2))
const targetBuildMode = detectProjectBuildMode(getProjectRoot(projectName))
const uiOnly = process.argv.includes('--ui-only')
const frontendRoot = path.join(__dirname, 'vue3-frontend')
const vitePath = path.join(frontendRoot, 'node_modules', 'vite', 'bin', 'vite.js')
const mainFrontendRoot = path.resolve(__dirname, '..', 'vue-frontend')
const mainVitePath = path.join(mainFrontendRoot, 'node_modules', 'vite', 'bin', 'vite.js')

let frontendProcess = null
let electronProcess = null
let electronProgressTimer = null
let closing = false

// 向系统申请一个当前未被占用、且不以 517 开头的随机端口。
function getFreePort (attempt = 0) {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close((error) => {
        if (error) return reject(error)
        if (!isForbiddenPort(port)) return resolve(port)
        if (attempt >= 20) return reject(new Error('无法分配非 517 开头的可用端口'))
        resolve(getFreePort(attempt + 1))
      })
    })
  })
}

// 等待 Vue 开发服务可以正常接收 HTTP 请求。
function waitForServer (port, timeout = 30000) {
  const startedAt = Date.now()
  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get({ host: '127.0.0.1', port, path: '/' }, (response) => {
        response.resume()
        resolve()
      })
      request.setTimeout(1000, () => request.destroy())
      request.on('error', () => {
        if (Date.now() - startedAt >= timeout) {
          reject(new Error(`前端开发服务启动超时，端口：${port}`))
          return
        }
        setTimeout(check, 200)
      })
    }
    check()
  })
}

// 使用指定动态端口启动 Vue 3 可视化打包页面。
function startFrontend (port) {
  return spawn(process.execPath, [vitePath, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: frontendRoot,
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  })
}

// 启动主 Vue 子进程，读取 Vite 实际输出的本机地址并等待 HTTP 服务就绪。
async function startMainFrontend () {
  const port = await getFreePort()
  frontendProcess = spawn(process.execPath, [mainVitePath, '--host', '127.0.0.1', '--port', String(port), '--strictPort', '--logLevel', 'info'], {
    cwd: mainFrontendRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })

  const baseUrl = await new Promise((resolve, reject) => {
    let output = ''
    let addressReceived = false
    const timer = setTimeout(() => reject(new Error('等待主 Vue 前端实际地址超时')), 30000)
    // 合并可能分段或带颜色的 Vite 日志，只读取明确标注的 Local 地址。
    frontendProcess.stdout.on('data', (data) => {
      process.stdout.write(data)
      if (addressReceived) return
      output = (output + String(data)).replace(/\x1b\[[0-9;]*m/g, '').slice(-4096)
      const match = output.match(/Local:\s+(https?:\/\/[^\s]+)[\r\n]/)
      if (!match) return
      addressReceived = true
      clearTimeout(timer)
      resolve(match[1])
    })
    frontendProcess.stderr.on('data', (data) => process.stderr.write(data))
    frontendProcess.once('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    // 启动前退出时报错；就绪后退出则关闭本次 Electron，不影响外部服务。
    frontendProcess.once('exit', (code) => {
      clearTimeout(timer)
      if (!addressReceived) reject(new Error(`主 Vue 前端在报告地址前退出，退出码：${code}`))
      else if (!closing) closeAll(code || 0)
    })
  })

  const rendererUrl = new URL(baseUrl)
  rendererUrl.hash = '/chat'
  await waitForServer(Number(rendererUrl.port))
  return rendererUrl.href
}

// 使用实际 Vue 地址启动 Electron 主进程。
async function startElectron (rendererUrl) {
  const electronPath = require('electron')
  let executable = electronPath
  if (process.platform === 'win32') {
    try {
      const { ensureWindowsRuntimeIcon } = require("./workbench/runtime/windows-icon")
      console.log('[启动进度] 正在准备运行程序图标...')
      executable = await ensureWindowsRuntimeIcon(electronPath)
    } catch (error) {
      console.error('写入运行程序图标失败，仍使用 Electron 默认图标:', error instanceof Error ? error.message : error)
    }
  }
  const child = spawn(executable, ['.'], {
    cwd: __dirname,
    env: {
      ...process.env,
      ELECTRON_RENDERER_URL: rendererUrl,
      ELECTRON_INJECT_HEADER: electronOnly ? '1' : '',
      ELECTRON_CHAT_PROJECT_PICKER: chatProjectPicker ? '1' : '',
      ELECTRON_FRONTEND_MODE: targetBuildMode,
      NSIS_NODE_EXECUTABLE: process.execPath,
    },
    stdio: ['inherit', 'pipe', 'pipe'],
    windowsHide: true,
  })
  child.stdout.on('data', (data) => {
    const output = String(data)
    process.stdout.write(output)
    if (output.includes('Electron 运行程序窗口已打开')) stopElectronProgress()
  })
  child.stderr.on('data', (data) => process.stderr.write(String(data)))
  return child
}

// 停止 Electron 窗口启动状态提示。
function stopElectronProgress () {
  if (electronProgressTimer) clearInterval(electronProgressTimer)
  electronProgressTimer = null
}

// 在 Electron 慢启动期间持续输出等待状态，避免用户误以为进程已卡死。
function startElectronProgress () {
  let elapsedSeconds = 0
  console.log('[启动进度] Electron 运行程序已启动，正在等待窗口显示...')
  electronProgressTimer = setInterval(() => {
    elapsedSeconds += 5
    console.log(`[启动进度] Electron 运行程序窗口仍在加载，已等待 ${elapsedSeconds} 秒...`)
  }, 5000)
}

// 停止指定的子进程。
function stopProcess (child) {
  if (child) terminateProcessTree(child)
}

// 关闭本启动器创建的子进程，并保留实际退出状态。
function closeAll (exitCode = 0) {
  if (closing) return
  closing = true
  // 没有存活子进程时可能先于退出定时器结束，仍须保留真实失败状态。
  process.exitCode = exitCode
  stopElectronProgress()
  stopProcess(electronProcess)
  stopProcess(frontendProcess)
  setTimeout(() => process.exit(exitCode), 300).unref()
}

// 按启动参数直连手动地址或先启动主 Vue 前端，再打开 Electron。
async function start () {
  process.env.ELECTRON_PROJECT_NAME = projectName
  let rendererUrl

  if (electronOnly) {
    const electronOnlyIndex = process.argv.indexOf('--electron-only')
    const addressArgument = process.argv[electronOnlyIndex + 1]
    // 工作台通过独立环境字段传地址，避免 URL 中的 & 等字符被系统 Shell 解释。
    const isWorkbenchAddress = addressArgument === '--from-workbench'
    const hasManualAddress = isWorkbenchAddress || process.argv.length > electronOnlyIndex + 1
    rendererUrl = await resolveRendererUrl({
      hasManualAddress,
      manualAddress: isWorkbenchAddress ? process.env.ELECTRON_FRONTEND_URL : addressArgument,
      startFrontend: startMainFrontend,
    })
    console.log(`${hasManualAddress ? '连接前端' : '主 Vue 前端已就绪'} ${rendererUrl}`)
  } else {
    if (shouldSetup) setupProject()
    else ensureWorkbenchDependencies()
    const port = await getFreePort()
    rendererUrl = `http://127.0.0.1:${port}`

    console.log(`[启动进度 1/4] 正在准备可视化打包页面（业务构建：${targetBuildMode}）...`)
    frontendProcess = startFrontend(port)
    // 转发前端错误，并在前端退出时清理本次启动的进程。
    frontendProcess.stderr.on('data', (data) => process.stderr.write(String(data)))
    frontendProcess.once('error', (error) => {
      console.error('可视化打包页面启动失败：', error)
      closeAll(1)
    })
    frontendProcess.once('exit', (code) => {
      if (!closing) closeAll(code || 0)
    })

    await waitForServer(port)
    console.log(`[启动进度 2/4] 可视化打包页面准备完成（业务构建：${targetBuildMode}）`)
    console.log(`预览地址 ${rendererUrl}`)
    if (uiOnly) return
  }

  // 用户取消或前端已退出时，不再继续创建 Electron 窗口。
  if (closing) return
  console.log('[启动进度 3/4] 正在启动 Electron 进程...')
  electronProcess = await startElectron(rendererUrl)
  electronProcess.once('spawn', startElectronProgress)
  electronProcess.once('error', (error) => {
    console.error('Electron 启动失败：', error)
    closeAll(1)
  })
  electronProcess.once('exit', (code) => closeAll(code || 0))
}

// 退出时只结束当前启动器创建的进程，保留用户自行启动的前端。
process.on('SIGINT', () => closeAll(0))
process.on('SIGTERM', () => closeAll(0))

start().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  closeAll(1)
})
