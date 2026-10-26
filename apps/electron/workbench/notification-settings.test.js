const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { createNotificationSettings, readNotificationTitleSync } = require('./notification-settings')

async function run () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'notification-settings-'))
  try {
    assert.strictEqual(readNotificationTitleSync(root), '通知')
    const store = createNotificationSettings(root)
    assert.deepStrictEqual(await store.read(), { title: '通知' })
    const saved = await store.write('  ')
    assert.strictEqual(saved.title, '通知')
    const renamed = await store.write('我的应用')
    assert.strictEqual(renamed.title, '我的应用')
    assert.strictEqual(renamed.previousTitle, '通知')
    assert.strictEqual(readNotificationTitleSync(root), '我的应用')
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

run().then(() => {
  console.log('notification-settings.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
