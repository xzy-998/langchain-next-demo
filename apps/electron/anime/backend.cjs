const path = require('node:path')
const { Blob } = require('node:buffer')
const { deserialize, serialize } = require('node:v8')

// Electron 22 的 Node.js 缺少全局结构化复制，动漫工程数据可用 V8 同样深拷贝。
if (!globalThis.structuredClone) globalThis.structuredClone = value => deserialize(serialize(value))
if (!globalThis.Blob) globalThis.Blob = Blob

// 从随包资源读取编译产物和页面，生成文件由后端按安装位置和本机配置保存。
async function startBackend () {
  const backendRoot = path.join(process.resourcesPath, 'nest-backend')
  // Win7 使用的 Node 16 没有全局 Fetch；同时安装其配套的 FormData。
  if (!globalThis.fetch) {
    const { fetch, FormData } = require(path.join(backendRoot, 'node_modules', 'undici'))
    Object.assign(globalThis, { fetch, FormData })
  }
  const { bootstrap } = require(path.join(backendRoot, 'dist', 'main.js'))
  const application = await bootstrap({ frontendRoot: path.join(process.resourcesPath, 'anime-frontend'), port: 0 })
  process.parentPort.once('message', event => {
    if (event.data?.type !== 'shutdown') return
    void application.close().then(() => process.exit(0), error => {
      console.error(error)
      process.exit(1)
    })
  })
  process.parentPort.postMessage({ type: 'ready', port: application.getHttpServer().address().port })
}

startBackend().catch(error => {
  process.parentPort.postMessage({ type: 'error', message: error.message })
  process.exitCode = 1
})
