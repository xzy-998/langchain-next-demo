const crypto = require('node:crypto')
const { readWinHttpProxy } = require('./windows-proxy')

// 隐藏代理地址中的用户名和密码，避免敏感信息进入界面与日志。
function sanitizeProxyUrl (value) {
  const source = String(value || '').trim()
  if (!source) return ''
  try {
    const parsed = new URL(source.includes('://') ? source : `http://${source}`)
    if (parsed.username) parsed.username = '***'
    if (parsed.password) parsed.password = '***'
    return parsed.toString().replace(/\/$/, '')
  } catch {
    return source.replace(/\/\/([^/@:]+):([^/@]+)@/, '//***:***@')
  }
}

// 判断 Electron 当前实际采用的首条网络路由是否为代理。
function isResolvedProxyActive (value) {
  const route = String(value || 'DIRECT').split(';')[0].trim()
  return Boolean(route && !/^DIRECT$/i.test(route))
}

// 根据在线状态和代理来源生成可比较的稳定网络指纹。
function createNetworkFingerprint (state) {
  const normalized = {
    online: Boolean(state.online),
    envProxy: sanitizeProxyUrl(state.envProxy),
    winHttpProxy: sanitizeProxyUrl(state.winHttpProxy),
    resolvedProxy: String(state.resolvedProxy || '').trim(),
    targets: state.targets || {},
    directTargets: state.directTargets || {},
    proxyTargets: state.proxyTargets || {}
  }
  return crypto.createHash('sha256').update(JSON.stringify(normalized)).digest('hex')
}

// 根据已完成的连通性检查选择命令使用的直连或代理路径。
function selectNetworkRoute (report = {}) {
  if (!report.online) return { mode: 'blocked', proxy: '', reason: '当前网络离线' }
  const proxy = report.envProxy || report.winHttpProxy || ''
  if (proxy && report.proxyReachable) {
    return {
      mode: 'proxy',
      proxy,
      reason: report.envProxy ? '环境变量代理可用' : 'WinHTTP 代理可用'
    }
  }
  if (report.directReachable) {
    return {
      mode: 'direct',
      proxy: '',
      reason: proxy ? '代理不可用，已切换直连' : '直连可用'
    }
  }
  return { mode: 'blocked', proxy: '', reason: proxy ? '代理与直连均不可用' : '目标网络不可用' }
}

// 在超时限制内执行轻量网络请求并返回是否可访问。
async function checkTarget (fetcher, target, timeoutMs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetcher(target, { method: 'HEAD', signal: controller.signal, cache: 'no-store' })
    return response.ok || response.status < 500
  } catch {
    return false
  } finally {
    clearTimeout(timer)
  }
}

// 检查包管理器网络和调用方显式提供的目标，不访问项目维护者的私人更新地址。
async function readElectronNetworkState (options = {}) {
  const electron = options.electron || require('electron')
  const env = options.env || process.env
  const targetUrls = { npm: env.npm_config_registry || 'https://registry.npmjs.org/', ...(options.targets || {}) }
  const timeoutMs = Number(options.timeoutMs || 5000)
  const online = electron.net.isOnline()
  const envProxy = env.HTTPS_PROXY || env.https_proxy || env.HTTP_PROXY || env.http_proxy || ''
  const winHttpProxy = process.platform === 'win32'
    ? await (options.readWinHttpProxy || readWinHttpProxy)().catch(() => '')
    : ''
  const resolvedProxy = await electron.session.defaultSession.resolveProxy(targetUrls.npm).catch(() => 'DIRECT')
  const proxyFetcher = options.fetcher || electron.net.fetch
  const directFetcher = options.directFetcher || globalThis.fetch
  const proxyEntries = await Promise.all(Object.entries(targetUrls).map(async ([name, target]) => [name, online && await checkTarget(proxyFetcher, target, timeoutMs)]))
  const directEntries = await Promise.all(Object.entries(targetUrls).map(async ([name, target]) => [name, online && await checkTarget(directFetcher, target, timeoutMs)]))
  const proxyTargets = Object.fromEntries(proxyEntries)
  const directTargets = Object.fromEntries(directEntries)
  const targets = Object.fromEntries(Object.keys(targetUrls).map((name) => [name, Boolean(proxyTargets[name] || directTargets[name])]))
  const proxyConfigured = isResolvedProxyActive(resolvedProxy)
  return {
    online,
    envProxy,
    winHttpProxy,
    resolvedProxy,
    targets,
    directTargets,
    proxyTargets,
    directReachable: Object.values(directTargets).some(Boolean),
    proxyReachable: proxyConfigured && Object.values(proxyTargets).some(Boolean)
  }
}

// 根据检查结果返回界面使用的网络状态名称。
function resolveNetworkStatus (state) {
  if (!state.online) return 'offline'
  const targetValues = Object.values(state.targets || {})
  if (targetValues.length > 0 && (!targetValues.some(Boolean) || targetValues.some((value) => !value))) return 'partial'
  const proxyConfigured = isResolvedProxyActive(state.resolvedProxy)
  if (proxyConfigured && state.proxyReachable) return 'proxy'
  return 'direct'
}

// 创建支持缓存、变化通知和定时复检的网络监控器。
function createNetworkMonitor (options = {}) {
  const listeners = new Set()
  const intervalMs = Number(options.intervalMs || 30000)
  const cacheMs = Number(options.cacheMs || 10000)
  const readState = options.readState || (() => readElectronNetworkState(options))
  let latest = null
  let timer = null
  let checkPromise = null

  // 执行一次网络检查，相同指纹不重复通知监听器。
  async function check (checkOptions = {}) {
    if (!checkOptions.force && latest && Date.now() - latest.checkedAt < cacheMs) return latest
    if (checkPromise) return checkPromise
    checkPromise = Promise.resolve(readState()).then((state) => {
      const fingerprint = createNetworkFingerprint(state)
      const report = {
        ...state,
        envProxy: sanitizeProxyUrl(state.envProxy),
        winHttpProxy: sanitizeProxyUrl(state.winHttpProxy),
        status: resolveNetworkStatus(state),
        checkedAt: Date.now(),
        fingerprint
      }
      const changed = !latest || latest.fingerprint !== fingerprint
      latest = report
      if (changed) listeners.forEach((listener) => listener(report))
      return report
    }).finally(() => {
      checkPromise = null
    })
    return checkPromise
  }

  // 启动定时检查并立即读取一次网络状态。
  function start () {
    if (timer) return
    check({ force: true }).catch(() => {})
    timer = setInterval(() => check({ force: true }).catch(() => {}), intervalMs)
  }

  // 停止定时检查。
  function stop () {
    if (timer) clearInterval(timer)
    timer = null
  }

  // 注册网络指纹变化监听并返回取消监听方法。
  function onChange (listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  // 返回最近一次网络检查报告。
  function getLatest () {
    return latest
  }

  return { check, getLatest, onChange, start, stop }
}

module.exports = {
  checkTarget,
  createNetworkFingerprint,
  createNetworkMonitor,
  isResolvedProxyActive,
  readElectronNetworkState,
  resolveNetworkStatus,
  sanitizeProxyUrl,
  selectNetworkRoute
}
