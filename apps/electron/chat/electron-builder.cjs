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
  protocols: [{ name: '998_code', schemes: ['code998'] }],
  files: [
    'package.json', 'dist/**/*.js', '!dist/**/*.test.js',
    'apps/vue-frontend/dist/**/*',
    'apps/electron/chat/main.js', 'apps/electron/chat/deep-link.js', 'apps/electron/chat/backend.js', 'apps/electron/chat/backend-lifecycle.js',
    'apps/electron/chat/browser-driver.js', 'apps/electron/chat/browser-scripts.js',
    'apps/electron/chat/preload.js', 'apps/electron/chat/loading.html',
    'apps/electron/injected-runtime/vue-userList/electron/chat-cache.js',
    'apps/electron/injected-runtime/vue-userList/electron/secret-box.js',
    'apps/electron/injected-runtime/vue-userList/electron/desktop-security.js',
    'apps/electron/workbench/ipc-guard.js',
    // 内置终端链：PTY 会话模块及其依赖（node-pty 原生模块由 afterPack 保留目标架构）。
    'apps/electron/workbench/electron-terminal-session.js',
    'apps/electron/workbench/build-runner.js',
    'apps/electron/workbench/stream-logger.js',
    'apps/electron/workbench/diagnostic-report.js',
    'apps/electron/workbench/atomic-write.js',
    'node_modules/node-pty/**',
    'apps/electron/icon/icon.ico'
  ],
  // node-pty 的原生 .node 文件不能进 asar，解包到实体目录。
  asarUnpack: ['node_modules/node-pty/**'],
  // 沿用现有安全 Fuse，并清除开发启动器写入运行时目录的旧产品副本。
  afterPack: async context => {
    await require('../after-pack')(context)
    await fs.rm(path.join(context.appOutDir, 'electron-visual-workbench.exe'), { force: true })
  },
  win: { target: 'nsis', icon: 'apps/electron/icon/icon.ico', artifactName: '${productName} Setup ${version}.${ext}' },
  nsis: { oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true, runAfterFinish: false, createDesktopShortcut: true, include: path.join(__dirname, 'installer.nsh') },
  publish: null
}
