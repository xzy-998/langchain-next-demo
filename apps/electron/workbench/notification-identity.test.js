const assert = require('assert')
const path = require('node:path')
const {
  createNotificationPayload,
  defaultNotificationAppName,
  getStartMenuShortcutPath,
  resolveNotificationAppName,
  sanitizeShortcutName
} = require('./notification-identity')

assert.strictEqual(defaultNotificationAppName, '通知')
assert.strictEqual(resolveNotificationAppName(''), '通知')
assert.strictEqual(resolveNotificationAppName('   '), '通知')
assert.strictEqual(resolveNotificationAppName(undefined), '通知')
assert.strictEqual(resolveNotificationAppName('我的应用'), '我的应用')
assert.strictEqual(sanitizeShortcutName('通知:测试*?'), '通知-测试')
assert.ok(getStartMenuShortcutPath('通知').endsWith(`${path.sep}通知.lnk`))

const withTitle = createNotificationPayload({ title: '自定义标题', body: '发布 win 更新已完成', icon: 'icon.jpg' })
assert.deepStrictEqual(withTitle, { silent: false, icon: 'icon.jpg', title: '自定义标题', body: '发布 win 更新已完成' })

const bodyOnly = createNotificationPayload({ body: '发布 win 更新已完成', icon: 'icon.jpg' })
assert.deepStrictEqual(bodyOnly, { silent: false, icon: 'icon.jpg', title: '发布 win 更新已完成', body: ' ' })

console.log('notification-identity.test.js passed')
