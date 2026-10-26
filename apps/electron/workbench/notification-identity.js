const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const defaultNotificationAppName = '通知' // 系统通知左上角默认文案，可在项目设置或安装包配置中修改
const workbenchAppUserModelId = 'com.electron.visual-workbench'

function resolveNotificationAppName (value) {
  const name = String(value || '').trim()
  return name || defaultNotificationAppName
}

function sanitizeShortcutName (value) {
  return resolveNotificationAppName(value)
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/-+/g, '-')
    .replace(/[-. ]+$/g, '') || defaultNotificationAppName
}

function quoteArgument (value) {
  const text = String(value)
  if (!text) return '""'
  if (!/[\s"]/.test(text)) return text
  return `"${text.replace(/"/g, '\\"')}"`
}

function getStartMenuProgramsDirectory () {
  return path.join(process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), 'Microsoft', 'Windows', 'Start Menu', 'Programs')
}

function getStartMenuShortcutPath (displayName) {
  return path.join(getStartMenuProgramsDirectory(), `${sanitizeShortcutName(displayName)}.lnk`)
}

function getShortcutLaunchOptions (icon) {
  const target = process.execPath
  const args = process.argv.slice(1).map(quoteArgument).join(' ')
  const iconPath = icon && fs.existsSync(icon) ? icon : target
  return { target, args, cwd: path.dirname(target), icon: iconPath, iconIndex: 0 }
}

function writeAppUserModelDisplayName (appUserModelId, displayName) {
  if (process.platform !== 'win32' || !appUserModelId) return
  spawnSync('reg', [
    'add',
    `HKCU\\Software\\Classes\\AppUserModelId\\${appUserModelId}`,
    '/v', 'DisplayName',
    '/t', 'REG_SZ',
    '/d', displayName,
    '/f'
  ], { windowsHide: true, stdio: 'ignore' })
}

function writeNotificationShortcut (options = {}) {
  if (process.platform !== 'win32') return false
  const displayName = resolveNotificationAppName(options.displayName)
  const appUserModelId = String(options.appUserModelId || workbenchAppUserModelId).trim() || workbenchAppUserModelId
  const { shell } = options.shellModule || require('electron')
  const shortcutPath = getStartMenuShortcutPath(displayName)
  fs.mkdirSync(path.dirname(shortcutPath), { recursive: true })
  const written = shell.writeShortcutLink(shortcutPath, fs.existsSync(shortcutPath) ? 'replace' : 'create', {
    ...getShortcutLaunchOptions(options.icon),
    appUserModelId,
    description: displayName
  })
  const previousName = String(options.previousDisplayName || '').trim()
  if (previousName) {
    const previousPath = getStartMenuShortcutPath(previousName)
    if (previousPath !== shortcutPath && fs.existsSync(previousPath)) fs.unlinkSync(previousPath)
  }
  writeAppUserModelDisplayName(appUserModelId, displayName)
  return written
}

function applyNotificationIdentity (app, options = {}) {
  const displayName = resolveNotificationAppName(options.displayName)
  const appUserModelId = String(options.appUserModelId || workbenchAppUserModelId).trim() || workbenchAppUserModelId
  if (process.platform === 'win32' && typeof app?.setAppUserModelId === 'function') {
    app.setAppUserModelId(appUserModelId)
  }
  const syncShortcut = () => {
    try {
      writeNotificationShortcut({ ...options, displayName, appUserModelId })
    } catch (error) {
      console.error('写入系统通知快捷方式失败:', error)
    }
    return displayName
  }
  if (process.platform !== 'win32') return displayName
  if (typeof app?.isReady === 'function' && !app.isReady() && typeof app?.once === 'function') {
    app.once('ready', syncShortcut)
    return displayName
  }
  return syncShortcut()
}

function createNotificationPayload (options = {}) {
  const body = String(options.body || '')
  const title = String(options.title || '').trim()
  const payload = { silent: options.silent === true }
  if (options.icon) payload.icon = options.icon
  if (title) {
    payload.title = title
    payload.body = body
  } else {
    payload.title = body
    payload.body = ' '
  }
  return payload
}

module.exports = {
  applyNotificationIdentity,
  createNotificationPayload,
  defaultNotificationAppName,
  getStartMenuShortcutPath,
  resolveNotificationAppName,
  sanitizeShortcutName,
  workbenchAppUserModelId,
  writeNotificationShortcut
}
