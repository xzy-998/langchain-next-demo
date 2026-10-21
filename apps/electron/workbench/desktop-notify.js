const { createNotificationPayload } = require('./notification-identity')
const { getWindowIconPath } = require("./runtime/windows-icon")

function notifyDesktop (window, options = {}) {
  const { Notification } = require('electron')
  const body = String(options.body || '')
  if (!body) return false
  const icon = options.icon || getWindowIconPath()
  if (Notification.isSupported()) {
    const notification = new Notification(createNotificationPayload({ title: options.title, body, icon, silent: false }))
    notification.on('click', () => {
      if (!window || window.isDestroyed()) return
      if (window.isMinimized()) window.restore()
      window.show()
      window.focus()
    })
    notification.show()
  }
  return true
}

module.exports = {
  notifyDesktop
}
