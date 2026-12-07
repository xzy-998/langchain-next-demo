const path = require('node:path')
const fs = require('node:fs/promises')

module.exports = {
  appId: 'local.dialogue.workbench',
  productName: '998_code',
  electronVersion: require('../node_modules/electron/package.json').version,
  electronDist: path.resolve(__dirname, '../node_modules/electron/dist'),
  directories: { output: path.resolve(__dirname, '../../../output/chat') },
  extraMetadata: { name: 'dialogue-workbench', description: '本地会话与 AI 协作桌面应用', main: 'apps/electron/chat/main.js' },
  asar: true,
  npmRebuild: false,
  electronLanguages: ['zh-CN', 'en-US'],
  files: [
    'package.json', 'dist/**/*.js', '!dist/**/*.test.js',
    'apps/vue-frontend/dist/**/*',
    'apps/electron/chat/main.js', 'apps/electron/chat/backend.js', 'apps/electron/chat/backend-lifecycle.js',
    'apps/electron/chat/preload.js', 'apps/electron/chat/loading.html',
    'apps/electron/injected-runtime/vue-userList/electron/chat-cache.js',
    'apps/electron/injected-runtime/vue-userList/electron/desktop-security.js',
    'apps/electron/workbench/ipc-guard.js', 'apps/electron/icon/icon.ico'
  ],
  // 沿用现有安全 Fuse，并清除开发启动器写入运行时目录的旧产品副本。
  afterPack: async context => {
    await require('../after-pack')(context)
    await fs.rm(path.join(context.appOutDir, 'electron-visual-workbench.exe'), { force: true })
  },
  win: { target: 'nsis', icon: 'apps/electron/icon/icon.ico', artifactName: '${productName} Setup ${version}.${ext}' },
  nsis: { oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true, runAfterFinish: false, createDesktopShortcut: false, include: path.join(__dirname, 'installer.nsh') },
  publish: null
}
