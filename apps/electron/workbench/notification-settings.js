const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { resolveNotificationAppName } = require('./notification-identity')

function notificationSettingsPath (root) {
  return path.join(root, 'notification.json')
}

function readNotificationTitleSync (root) {
  try {
    const raw = JSON.parse(fs.readFileSync(notificationSettingsPath(root), 'utf8'))
    return resolveNotificationAppName(raw.title)
  } catch {
    return resolveNotificationAppName('')
  }
}

function createNotificationSettings (root) {
  const file = notificationSettingsPath(root)

  async function read () {
    return { title: readNotificationTitleSync(root) }
  }

  async function write (title) {
    const previousTitle = readNotificationTitleSync(root)
    const next = { title: resolveNotificationAppName(title) }
    await fsp.mkdir(path.dirname(file), { recursive: true })
    await writeFileAtomic(file, `${JSON.stringify(next, null, 2)}\n`)
    return { ...next, previousTitle }
  }

  return { read, write }
}

module.exports = {
  createNotificationSettings,
  readNotificationTitleSync
}
