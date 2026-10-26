const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { createBuildHistory } = require('./build-history')

function record (id, extra = {}) {
  return {
    id,
    projectId: 'demo',
    status: 'success',
    platform: 'win',
    startedAt: extra.startedAt || '2026-01-02T00:00:00.000Z',
    endedAt: '2026-01-02T00:01:00.000Z',
    durationMs: 1000,
    failedStepId: '',
    steps: [{ id: 'package-build', logs: ['packed'] }],
    ...extra
  }
}

async function run () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'build-history-'))
  try {
    const history = createBuildHistory(root, { limit: 10 })
    await history.save(record('keep-me', { startedAt: '2026-01-02T00:00:00.000Z' }))
    await history.save(record('drop-me', { startedAt: '2026-01-01T00:00:00.000Z' }))
    const directory = path.join(root, 'history', 'demo')
    assert.strictEqual((await history.list({ projectId: 'demo' })).length, 2)
    assert.ok(await fsp.stat(path.join(directory, 'drop-me.log')))

    assert.strictEqual(await history.remove('drop-me', 'demo'), true)
    const remaining = await history.list({ projectId: 'demo' })
    assert.strictEqual(remaining.length, 1)
    assert.strictEqual(remaining[0].id, 'keep-me')
    assert.strictEqual(await fsp.stat(path.join(directory, 'drop-me.json')).catch(() => null), null)
    assert.strictEqual(await fsp.stat(path.join(directory, 'drop-me.log')).catch(() => null), null)
    assert.strictEqual(await history.remove('missing', 'demo'), false)

    const cleared = await history.clear({ projectId: 'demo' })
    assert.strictEqual(cleared, 1)
    assert.strictEqual((await history.list({ projectId: 'demo' })).length, 0)
    assert.strictEqual(await fsp.stat(path.join(directory, 'keep-me.log')).catch(() => null), null)

    await assert.rejects(() => history.remove('../escape', 'demo'), /构建 ID格式无效/)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

run().then(() => {
  console.log('build-history.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
