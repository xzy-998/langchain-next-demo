const path = require('node:path')
const fs = require('node:fs')
const net = require('node:net')
const { spawn } = require('node:child_process')
const { stopProcess } = require('./process')
const { resolveRendererUrl } = require('./renderer-target')

const frontend = path.join(__dirname, '..', 'vue3-frontend')
const vite = path.join(frontend, 'node_modules', 'vite', 'bin', 'vite.js')
const children = []
let stopping = false

// 只关闭当前启动器创建的进程，保留真实退出状态。
function cleanup(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) stopProcess(child)
  process.exitCode = code
}

// 使用系统空闲端口，不使用仓库禁止的 517 开头端口。
async function freePort() {
  const port = await new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => { const value = server.address().port; server.close(() => resolve(value)) })
  })
  return String(port).startsWith('517') ? freePort() : port
}

// 等待实际 HTTP 响应后再打开 Electron，轮询只用于服务就绪而非组件挂载。
async function waitForServer(url, child) {
  // 实机首次编译可能超过 30 秒，最多等待 60 秒，收到成功响应后立即继续。
  const deadline = Date.now() + 60000
  while (Date.now() < deadline && child.exitCode === null) {
    try { const response = await fetch(url, { signal: AbortSignal.timeout(1000) }); await response.body?.cancel(); if (response.ok) return } catch {}
    await new Promise(resolve => setTimeout(resolve, 150))
  }
  throw new Error('Vue 开发服务未就绪，请查看终端日志')
}

// 按输入选择直连前端或自动启动 Vite，再打开专用 Electron 入口。
async function start() {
  const manualAddress = process.argv.slice(2).find(argument => !argument.startsWith('-')) || ''
  const url = await resolveRendererUrl({
    manualAddress,
    startFrontend: async () => {
      if (!fs.existsSync(vite)) throw new Error('请先执行 npm --prefix apps/electron/vue3-frontend ci')
      const port = await freePort()
      const frontendUrl = `http://127.0.0.1:${port}`
      const ui = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: frontend, stdio: 'inherit', windowsHide: true, detached: process.platform !== 'win32' })
      children.push(ui)
      ui.on('error', error => { console.error(error.message); cleanup(1) })
      ui.on('exit', code => cleanup(code || 0))
      await waitForServer(frontendUrl, ui)
      return frontendUrl
    },
  })
  if (manualAddress) console.log(`连接前端 ${url}`)
  if (process.argv.includes('--web')) { console.log(`浏览器仅预览界面，本机能力请使用 Electron：${url}`); return }
  const electron = require('electron')
  const env = { ...process.env, PROJECT_MANAGER_RENDERER_URL: url, PROJECT_MANAGER_NODE: process.execPath }
  delete env.ELECTRON_RUN_AS_NODE
  const desktop = spawn(electron, [path.join(__dirname, 'main.js')], { cwd: path.join(__dirname, '..'), env, stdio: 'inherit', windowsHide: true, detached: process.platform !== 'win32' })
  children.push(desktop)
  desktop.on('error', error => { console.error(error.message); cleanup(1) })
  desktop.on('exit', code => cleanup(code || 0))
}

process.on('SIGINT', () => cleanup())
process.on('SIGTERM', () => cleanup())
start().catch(error => { console.error(error.message); cleanup(1) })
