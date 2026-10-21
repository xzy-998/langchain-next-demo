const fs = require('fs')
const fsp = fs.promises
const http = require('http')
const https = require('https')
const path = require('path')
const { runCommand } = require('./run-command')

const WIN7_ELECTRON_VERSION = '22.3.27'
const WIN7_UPDATER_VERSION = '5.3.0'
const WIN7_CHROME_TARGET = 'chrome108'

function normalizeWindowsRuntime (value) {
  return String(value || 'current').trim() === 'win7' ? 'win7' : 'current'
}

function normalizeWindowsArch (value, runtime = 'current') {
  if (normalizeWindowsRuntime(runtime) !== 'win7') return 'x64'
  return String(value || 'x64').trim() === 'ia32' ? 'ia32' : 'x64'
}

function isWin7Runtime (config = {}) {
  return normalizeWindowsRuntime(config.windowsRuntime) === 'win7'
}

function getWindowsOutputType (config = {}) {
  if (!isWin7Runtime(config)) return 'win'
  return normalizeWindowsArch(config.windowsArch, 'win7') === 'ia32' ? 'win7-ia32' : 'win7'
}

function getWindowsUpdateDirectory (config = {}) {
  return getWindowsOutputType(config)
}

function getWindowsUpdateUrl (baseUrl, config = {}, channel = 'stable') {
  const directory = getWindowsUpdateDirectory(config)
  const normalized = String(channel || 'stable').trim().toLowerCase()
  const channelPath = !normalized || normalized === 'stable' ? directory : `${directory}/${normalized}`
  return `${String(baseUrl || '').replace(/\/+$/, '')}/${channelPath}/`
}

function resolvePublishPlatform (platform, env = process.env) {
  if (String(platform || '') !== 'win') return String(platform || '')
  return getWindowsOutputType({
    windowsRuntime: env.ELECTRON_WINDOWS_RUNTIME,
    windowsArch: env.ELECTRON_WINDOWS_ARCH
  })
}

function getWin7ElectronZipName (arch) {
  return `electron-v${WIN7_ELECTRON_VERSION}-win32-${normalizeWindowsArch(arch, 'win7')}.zip`
}

function getWin7ElectronDownloadUrls (arch) {
  const name = getWin7ElectronZipName(arch)
  return [
    `https://npmmirror.com/mirrors/electron/v${WIN7_ELECTRON_VERSION}/${name}`,
    `https://github.com/electron/electron/releases/download/v${WIN7_ELECTRON_VERSION}/${name}`
  ]
}

function defaultRuntimeCacheRoot () {
  if (process.env.ELECTRON_RUNTIME_CACHE) return path.resolve(process.env.ELECTRON_RUNTIME_CACHE)
  try {
    const { app } = require('electron')
    const { isPackagedApp } = require("../workbench/runtime/runtime-mode")
    if (isPackagedApp(app)) return path.join(app.getPath('userData'), 'workbench-data', 'runtimes')
  } catch {}
  return path.join(__dirname, '..', '.electron-data', 'runtimes')
}

function createCancelledError () {
  const error = new Error('构建已取消')
  error.code = 'build-cancelled'
  return error
}

function downloadFile (url, destination, options = {}) {
  const { signal, maxRedirects = 5 } = options
  return new Promise((resolve, reject) => {
    let settled = false
    const finish = (error) => {
      if (settled) return
      settled = true
      if (error) reject(error)
      else resolve()
    }

    const follow = (currentUrl, redirectsLeft) => {
      if (signal?.aborted) return finish(createCancelledError())
      const client = String(currentUrl).startsWith('http:') ? http : https
      const request = client.get(currentUrl, {
        headers: { 'User-Agent': 'electron-visual-workbench' }
      }, (response) => {
        const location = response.headers.location
        if (response.statusCode >= 300 && response.statusCode < 400 && location) {
          response.resume()
          if (redirectsLeft <= 0) return finish(new Error('下载跳转次数过多'))
          return follow(new URL(location, currentUrl).toString(), redirectsLeft - 1)
        }
        if (response.statusCode !== 200) {
          response.resume()
          return finish(new Error(`下载失败：HTTP ${response.statusCode}`))
        }
        const file = fs.createWriteStream(destination)
        response.pipe(file)
        file.on('finish', () => file.close(() => finish()))
        file.on('error', (error) => {
          fsp.unlink(destination).catch(() => {})
          finish(error)
        })
      })
      request.on('error', finish)
      request.setTimeout(120000, () => {
        request.destroy()
        finish(new Error('下载超时'))
      })
      const abort = () => {
        request.destroy()
        finish(createCancelledError())
      }
      if (signal?.aborted) abort()
      else signal?.addEventListener('abort', abort, { once: true })
    }

    follow(url, maxRedirects)
  })
}

async function ensureWin7ElectronDist (options = {}) {
  const arch = normalizeWindowsArch(options.arch, 'win7')
  const cacheRoot = options.cacheRoot || defaultRuntimeCacheRoot()
  const distDirectory = path.join(cacheRoot, `electron-${WIN7_ELECTRON_VERSION}-win32-${arch}`)
  const executablePath = path.join(distDirectory, 'electron.exe')
  if (await fsp.stat(executablePath).catch(() => null)) return distDirectory

  const sevenZip = options.sevenZip
  if (!sevenZip) throw new Error('缺少 7-Zip，无法解压 Windows 7 使用的 Electron 22')
  const onLog = options.onLog || (() => {})
  const downloads = path.join(cacheRoot, 'downloads')
  const zipPath = path.join(downloads, getWin7ElectronZipName(arch))
  await fsp.mkdir(downloads, { recursive: true })
  await fsp.mkdir(distDirectory, { recursive: true })

  const urls = getWin7ElectronDownloadUrls(arch)
  let lastError = null
  for (const url of urls) {
    onLog(`正在下载 Electron ${WIN7_ELECTRON_VERSION}（${arch}）：${url}`)
    try {
      await downloadFile(url, zipPath, { signal: options.signal })
      lastError = null
      break
    } catch (error) {
      lastError = error
      onLog(`下载失败，正在尝试其他来源`)
    }
  }
  if (lastError) throw lastError

  onLog(`正在解压 Electron ${WIN7_ELECTRON_VERSION}`)
  await runCommand(sevenZip, ['x', zipPath, `-o${distDirectory}`, '-y', '-aoa'], cacheRoot, onLog, {}, options.signal, options.onChild)
  if (!await fsp.stat(executablePath).catch(() => null)) {
    throw new Error(`Electron ${WIN7_ELECTRON_VERSION} 解压后未找到 electron.exe`)
  }
  return distDirectory
}

async function ensureWin7UpdaterModules (options = {}) {
  const cacheRoot = options.cacheRoot || defaultRuntimeCacheRoot()
  const updaterRoot = path.join(cacheRoot, `electron-updater-${WIN7_UPDATER_VERSION}`)
  const updaterPackage = path.join(updaterRoot, 'node_modules', 'electron-updater', 'package.json')
  if (await fsp.stat(updaterPackage).catch(() => null)) return path.join(updaterRoot, 'node_modules')

  const onLog = options.onLog || (() => {})
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  await fsp.mkdir(updaterRoot, { recursive: true })
  await fsp.writeFile(path.join(updaterRoot, 'package.json'), `${JSON.stringify({ private: true, name: 'win7-updater-cache' })}\n`)
  onLog(`正在安装 electron-updater ${WIN7_UPDATER_VERSION}，供 Windows 7 业务包使用`)
  const registries = [
    { label: '国内镜像', env: { npm_config_registry: 'https://registry.npmmirror.com' } },
    { label: '默认 npm', env: {} }
  ]
  let lastError = null
  for (const registry of registries) {
    try {
      await runCommand(
        npmCommand,
        ['install', `electron-updater@${WIN7_UPDATER_VERSION}`, '--omit=dev', '--ignore-scripts', '--no-package-lock', '--no-audit', '--no-fund'],
        updaterRoot,
        onLog,
        registry.env,
        options.signal,
        options.onChild
      )
      if (await fsp.stat(updaterPackage).catch(() => null)) return path.join(updaterRoot, 'node_modules')
    } catch (error) {
      lastError = error
      onLog(`${registry.label}安装失败，正在尝试其他来源`)
    }
  }
  throw lastError || new Error(`无法安装 electron-updater ${WIN7_UPDATER_VERSION}`)
}

module.exports = {
  WIN7_CHROME_TARGET,
  WIN7_ELECTRON_VERSION,
  WIN7_UPDATER_VERSION,
  defaultRuntimeCacheRoot,
  downloadFile,
  ensureWin7ElectronDist,
  ensureWin7UpdaterModules,
  getWin7ElectronDownloadUrls,
  getWin7ElectronZipName,
  getWindowsOutputType,
  getWindowsUpdateDirectory,
  getWindowsUpdateUrl,
  isWin7Runtime,
  normalizeWindowsArch,
  normalizeWindowsRuntime,
  resolvePublishPlatform
}
