const assert = require('assert')
const fs = require('node:fs')
const path = require('node:path')
const { registerHistoryHandlers } = require('./history-handlers')

async function run () {
  const handlers = new Map()
  let acknowledged = 0
  let removedHistory = 0
  let clearedHistory = 0
  let removedTask = ''
  const recovered = [
    { id: 'dead', status: 'interrupted', acknowledged: false },
    { id: 'live', status: 'running', acknowledged: false }
  ]
  registerHistoryHandlers((channel, handler) => {
    handlers.set(channel, handler)
  }, {
    recoveredPromise: Promise.resolve(recovered),
    history: {
      list: () => [],
      get: () => null,
      remove: async (buildId) => {
        removedHistory += 1
        return buildId === 'build-1'
      },
      clear: async () => {
        clearedHistory = 2
        return clearedHistory
      }
    },
    taskRegistry: {
      list: () => [],
      listRecovered: () => recovered,
      get: () => null,
      cleanupLogs: async () => 3,
      remove: async (taskId) => {
        removedTask = taskId
        return true
      },
      acknowledgeInterrupted: async () => {
        acknowledged = recovered.filter((item) => item.status === 'interrupted' && !item.acknowledged).length
        for (const item of recovered) {
          if (item.status === 'interrupted') item.acknowledged = true
        }
        return acknowledged
      },
      cancel: () => false
    },
    commandRunner: { cancel () {} },
    orchestrator: { cancelAll () {} },
    publishController: null
  })

  const preload = fs.readFileSync(path.join(__dirname, '..', '..', 'preload.js'), 'utf8')
  assert.match(preload, /clearHistory:\s*\(payload\)\s*=>\s*ipcRenderer\.invoke\('workbench:clear-history'/)
  assert.match(preload, /deleteArtifacts:\s*\(payload\)\s*=>\s*ipcRenderer\.invoke\('workbench:delete-artifacts'/)
  assert.match(preload, /deleteHistory:\s*\(payload\)\s*=>\s*ipcRenderer\.invoke\('workbench:delete-history'/)
  assert.ok(handlers.has('workbench:list-tasks'))
  assert.ok(handlers.has('workbench:acknowledge-interrupted-tasks'))
  assert.ok(handlers.has('workbench:delete-history'))
  assert.ok(handlers.has('workbench:clear-history'))
  assert.ok(handlers.has('workbench:delete-task-log'))
  const count = await handlers.get('workbench:acknowledge-interrupted-tasks')()
  assert.strictEqual(count, 1)
  const listed = await handlers.get('workbench:list-tasks')()
  assert.strictEqual(listed.recovered.find((item) => item.id === 'dead')?.acknowledged, true)
  assert.strictEqual(await handlers.get('workbench:delete-history')({}, { buildId: 'build-1', projectId: 'demo' }), true)
  assert.strictEqual(removedHistory, 1)
  assert.strictEqual(await handlers.get('workbench:clear-history')({}, { projectId: 'demo' }), 2)
  assert.strictEqual(clearedHistory, 2)
  assert.strictEqual(await handlers.get('workbench:delete-task-log')({}, { taskId: 'dead' }), true)
  assert.strictEqual(removedTask, 'dead')
  const cleaned = await handlers.get('workbench:cleanup-logs')()
  assert.deepStrictEqual(cleaned, { tasks: 3, history: 2 })
}

run().then(() => {
  console.log('history-handlers.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
