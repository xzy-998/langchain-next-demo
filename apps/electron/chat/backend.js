const path = require('node:path')
const { bootstrap } = require('../../../dist/main')
const { registerBackendShutdown } = require('./backend-lifecycle')

// 随 Electron 启动真实 Nest 服务，静态页面与 API 共用随机本机端口。
async function startBackend () {
  const backend = await bootstrap({
    port: 0,
    host: '127.0.0.1',
    frontendRoot: path.resolve(__dirname, '../../vue-frontend/dist')
  })
  registerBackendShutdown(process.parentPort, () => backend.close())
  process.parentPort.postMessage({ url: await backend.getUrl() })
}

// 启动失败交给桌面主进程展示，避免出现无内容窗口。
startBackend().catch(error => {
  console.error(error)
  process.exitCode = 1
})
