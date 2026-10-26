const Module = require('module')
const os = require('os')

const compatibilityFlag = 'ELECTRON_WEBPACK_BUILD_COMPATIBILITY'

function isThreadLoaderRequest (request) {
  const normalized = String(request || '').replace(/\\/g, '/').toLowerCase()
  return normalized === 'thread-loader' || /(?:^|\/)thread-loader(?:\/|$)/.test(normalized)
}

function createPassthroughLoader () {
  function passthrough (source) {
    return source
  }
  passthrough.pitch = function pitch () {}
  return passthrough
}

// 把 thread-loader 换成同步直通 loader，避免 Windows 上 spawn UNKNOWN。
function disableThreadLoader (environment = process.env) {
  if (environment[compatibilityFlag] !== '1') return
  if (Module.__electronWebpackThreadLoaderPatched) return
  Module.__electronWebpackThreadLoaderPatched = true
  const originalLoad = Module._load
  const passthrough = createPassthroughLoader()
  Module._load = function patchedLoad (request, parent, isMain) {
    if (isThreadLoaderRequest(request)) return passthrough
    return originalLoad.apply(this, arguments)
  }
}

function limitVisibleCpus (environment = process.env) {
  if (environment[compatibilityFlag] !== '1') return
  const one = [{ model: 'electron-webpack-safe', speed: 0, times: { user: 0, nice: 0, sys: 0, idle: 0, irq: 0 } }]
  os.cpus = () => one
  if (typeof os.availableParallelism === 'function') os.availableParallelism = () => 1
}

function appendNodeOption (nodeOptions, flag) {
  const current = String(nodeOptions || '').trim()
  if (!flag || current.includes(flag)) return current
  return `${current} ${flag}`.trim()
}

function appendCompatibilityPreload (nodeOptions = '') {
  const compatibilityFile = __filename.replace(/\\/g, '/')
  return appendNodeOption(nodeOptions, `--require="${compatibilityFile}"`)
}

// 为 Vue CLI / webpack 子进程关闭 thread-loader，并保留旧项目需要的 OpenSSL 提供器。
function createWebpackBuildEnvironment (baseEnvironment = process.env) {
  const env = { ...baseEnvironment }
  delete env.ELECTRON_RUN_AS_NODE
  delete env.ELECTRON_NO_ASAR
  env[compatibilityFlag] = '1'
  env.JOBS = env.JOBS || '1'
  env.UV_THREADPOOL_SIZE = env.UV_THREADPOOL_SIZE || '2'
  env.NODE_OPTIONS = appendNodeOption(
    appendCompatibilityPreload(env.NODE_OPTIONS || ''),
    '--openssl-legacy-provider'
  )
  return env
}

limitVisibleCpus()
disableThreadLoader()

module.exports = {
  appendCompatibilityPreload,
  compatibilityFlag,
  createPassthroughLoader,
  createWebpackBuildEnvironment,
  disableThreadLoader,
  isThreadLoaderRequest,
  limitVisibleCpus
}
