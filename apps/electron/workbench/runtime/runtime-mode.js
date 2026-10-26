const path = require('node:path')

// 判断当前可执行文件是否仍是 Electron 开发发行目录中的运行时。
function isElectronDistRuntime (execPath = process.execPath) {
  const normalized = String(execPath || '').replace(/\\/g, '/')
  return /\/node_modules\/electron\/dist\//i.test(normalized)
}

// 把“复制并改名后的 electron.exe”仍视为源码运行，避免误走安装包资源路径。
function isPackagedApp (app, options = {}) {
  const env = options.env || process.env
  const execPath = options.execPath || process.execPath
  if (env.ELECTRON_RENDERER_URL) return false
  if (options.defaultApp === undefined ? process.defaultApp : options.defaultApp) return false
  if (isElectronDistRuntime(execPath)) return false
  return Boolean(app && app.isPackaged)
}

function resolveResourcesPath (app, options = {}) {
  if (!isPackagedApp(app, options)) return ''
  return options.resourcesPath || process.resourcesPath || ''
}

// 归档后仍将默认根目录定位到 apps/electron，显式传入的目录保持原语义。
function resolveAppRoot (fromFile) {
  return path.resolve(fromFile || path.resolve(__dirname, "../.."))
}

function comparablePath (targetPath) {
  const resolved = path.resolve(String(targetPath || ''))
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

// 业务窗口的自动更新模块必须能解析 apps/electron 的 electron-updater。
// 外部项目目录里的临时副本做不到这一点，回退到工作台 auto-update.js 又会注册另一套 IPC 名称。
function resolveAutoUpdateModulePath (options = {}) {
  const appRoot = path.resolve(options.appRoot || path.resolve(__dirname, "../.."))
  const workbenchModule = path.join(appRoot, 'auto-update.js')
  const injectedModule = path.join(appRoot, 'injected-runtime', 'vue-userList', 'electron', 'auto-update.js')
  if (!options.businessMode) return workbenchModule
  if (options.isPackaged) {
    const runtimeRoot = String(options.businessRuntimeRoot || '').trim()
    return runtimeRoot ? path.join(runtimeRoot, 'auto-update.js') : injectedModule
  }
  const projectRoot = String(options.projectRoot || '').trim()
  const projectModule = projectRoot ? path.join(path.resolve(projectRoot), 'electron', 'auto-update.js') : ''
  if (projectModule && comparablePath(projectModule).startsWith(`${comparablePath(appRoot)}${path.sep}`)) {
    return projectModule
  }
  return injectedModule
}

module.exports = {
  isElectronDistRuntime,
  isPackagedApp,
  resolveAppRoot,
  resolveAutoUpdateModulePath,
  resolveResourcesPath
}
