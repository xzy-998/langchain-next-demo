const fs = require('node:fs/promises')
const path = require('node:path')

// 校验安装目录中的前后端及 FFmpeg，缺少任一运行资源时阻止生成安装包。
async function verifyPackagedResources (context) {
  const resources = path.join(context.appOutDir, 'resources')
  for (const file of [
    'anime-frontend/index.html',
    'nest-backend/dist/main.js',
    'nest-backend/node_modules/@nestjs/core/package.json',
    'nest-backend/node_modules/ffmpeg-static/ffmpeg.exe'
  ]) {
    await fs.access(path.join(resources, file)).catch(error => {
      throw new Error(`独立安装包缺少运行文件：${file}`, { cause: error })
    })
  }
  // 本地 Electron 开发目录可能带有工作台图标副本，独立安装包只保留本应用入口。
  await fs.rm(path.join(context.appOutDir, 'electron-visual-workbench.exe'), { force: true })
  const { flipFuses, FuseVersion, FuseV1Options } = await import('@electron/fuses')
  await flipFuses(path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`), {
    version: FuseVersion.V1,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false
  })
}

module.exports = {
  appId: 'local.anime-frame-studio',
  productName: '逐帧动漫工坊',
  asar: true,
  electronDownload: { mirror: 'https://npmmirror.com/mirrors/electron/' },
  npmRebuild: false,
  electronLanguages: ['zh-CN', 'en-US'],
  files: ['package.json', 'main.cjs', 'backend.cjs', 'proxy-environment.cjs'],
  extraResources: [
    { from: 'anime-frontend', to: 'anime-frontend' },
    { from: 'nest-backend/dist', to: 'nest-backend/dist', filter: ['**/*.js', '!**/*.test.js', '!**/*.spec.js'] },
    { from: 'nest-backend/node_modules', to: 'nest-backend/node_modules', filter: ['**/*', '!.bin/**', '!.package-lock.json'] }
  ],
  afterPack: verifyPackagedResources,
  win: { target: 'nsis', icon: path.resolve(__dirname, '../icon/icon.ico') },
  nsis: { oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true, runAfterFinish: false },
  publish: null
}
