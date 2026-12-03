// Electron 命令行入口，在正式打包前保证 macOS ICNS 图标存在。
const { app, nativeImage } = require('electron')
const { ensureMacIcon } = require("./workbench/runtime/mac-icon")

// 生成或复用 macOS 图标，并在完成后退出当前辅助进程。
async function run () {
  await app.whenReady()
  const iconPath = await ensureMacIcon({ nativeImageApi: nativeImage })
  console.log(`macOS 图标已准备：${iconPath}`)
  app.quit()
}

run().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  app.exit(1)
})
