const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { createTaskRegistry } = require('./task-registry')

function snapshot (id, extra = {}) {
  return {
    id,
    kind: 'build',
    status: 'running',
    projectId: 'demo',
    platform: 'win',
    label: '构建',
    stage: '打包',
    progress: 40,
    pid: 0,
    startedAt: '2026-01-01T00:00:00.000Z',
    endedAt: '',
    error: '',
    logPath: '',
    ...extra
  }
}

async function run () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'task-registry-'))
  try {
    const tasksDir = path.join(root, 'tasks')
    await fsp.mkdir(tasksDir, { recursive: true })
    await fsp.writeFile(path.join(tasksDir, 'dead.json'), `${JSON.stringify(snapshot('dead', { pid: 99999999 }), null, 2)}\n`)
    await fsp.writeFile(path.join(tasksDir, 'live.json'), `${JSON.stringify(snapshot('live', { pid: process.pid, label: '仍在运行' }), null, 2)}\n`)
    await fsp.writeFile(path.join(tasksDir, 'done.json'), `${JSON.stringify(snapshot('done', { status: 'success', endedAt: '2026-01-01T00:01:00.000Z' }), null, 2)}\n`)

    const registry = createTaskRegistry({ root })
    const recovered = await registry.recover()
    assert.strictEqual(recovered.find((item) => item.id === 'dead')?.status, 'interrupted')
    assert.strictEqual(recovered.find((item) => item.id === 'live')?.status, 'running')
    assert.strictEqual(recovered.find((item) => item.id === 'dead')?.acknowledged, false)

    const count = await registry.acknowledgeInterrupted()
    assert.strictEqual(count, 1)
    assert.strictEqual(await registry.acknowledgeInterrupted(), 0)
    assert.strictEqual(registry.listRecovered().find((item) => item.id === 'dead')?.acknowledged, true)
    assert.strictEqual(registry.listRecovered().find((item) => item.id === 'live')?.acknowledged, false)

    const saved = JSON.parse(await fsp.readFile(path.join(tasksDir, 'dead.json'), 'utf8'))
    assert.strictEqual(saved.status, 'interrupted')
    assert.strictEqual(saved.acknowledged, true)

    const again = createTaskRegistry({ root })
    const recoveredAgain = await again.recover()
    assert.strictEqual(recoveredAgain.find((item) => item.id === 'dead')?.acknowledged, true)
    assert.strictEqual(await again.acknowledgeInterrupted(), 0)

    await fsp.writeFile(path.join(tasksDir, 'dead.log'), 'interrupted log\n')
    await fsp.writeFile(path.join(tasksDir, 'done.log'), 'finished log\n')
    await fsp.writeFile(path.join(tasksDir, 'live.log'), 'running log\n')
    await assert.rejects(() => again.remove('live'), /运行中的任务日志不能删除/)
    assert.strictEqual(await again.remove('dead'), true)
    assert.strictEqual(await fsp.stat(path.join(tasksDir, 'dead.json')).catch(() => null), null)
    assert.strictEqual(again.listRecovered().some((item) => item.id === 'dead'), false)

    const cleaned = await again.cleanupLogs()
    assert.ok(cleaned >= 1)
    assert.strictEqual(await fsp.stat(path.join(tasksDir, 'done.json')).catch(() => null), null)
    assert.strictEqual(await fsp.stat(path.join(tasksDir, 'done.log')).catch(() => null), null)
    assert.ok(await fsp.stat(path.join(tasksDir, 'live.json')))
    assert.ok(await fsp.stat(path.join(tasksDir, 'live.log')))
    assert.strictEqual(again.list().some((item) => item.id === 'live'), true)

    // 尚未创建子进程的准备任务也必须可以取消，结束后释放对应控制器。
    const preparing = createTaskRegistry({ root: path.join(root, 'preparing') })
    const preparingTask = await preparing.begin({ kind: 'build', projectId: 'demo' })
    assert.strictEqual(preparing.cancel(preparingTask.id), true)
    assert.strictEqual(preparingTask.signal.aborted, true)
    await preparing.complete(preparingTask.id, 'cancelled')
    assert.strictEqual(preparing.cancel(preparingTask.id), false)
    const nextPreparing = await preparing.begin({ kind: 'build', projectId: 'demo' })
    assert.strictEqual(preparing.cancel(), true)
    assert.strictEqual(nextPreparing.signal.aborted, true)
    await preparing.complete(nextPreparing.id, 'cancelled')

    // 阶段写入与结束并发时，每次任务仅发送一次终态，避免延迟进度触发重复通知。
    const notifications = createTaskRegistry({ root: path.join(root, 'notifications') })
    const taskEvents = []
    notifications.onEvent((event) => taskEvents.push(event))
    for (const status of ['success', 'failed', 'cancelled']) {
      const task = await notifications.begin({ kind: 'build', projectId: 'demo', label: '生成安装包' })
      await notifications.setStage(task.id, '打包', 50)
      assert.ok(taskEvents.some((event) => event.taskId === task.id && event.status === 'running' && event.stage === '打包'))
      await Promise.all([
        notifications.setStage(task.id, '完成', 100),
        notifications.complete(task.id, status)
      ])
      const terminalEvents = taskEvents.filter((event) => event.taskId === task.id && event.type === 'status' && event.status === status)
      assert.strictEqual(terminalEvents.length, 1, `${status} 不应因延迟阶段更新重复通知`)
      assert.strictEqual(terminalEvents[0].message, `生成安装包${status === 'success' ? '已完成' : status === 'cancelled' ? '已取消' : '已结束'}`)

      // 任务结束后的阶段回调及重复结束不得覆盖结果或再次发送通知。
      const completed = notifications.get(task.id)
      const eventCount = taskEvents.length
      await notifications.setStage(task.id, '迟到的进度', 25)
      await notifications.complete(task.id, status)
      await notifications.complete(task.id, status === 'success' ? 'failed' : 'success', '重复结束')
      assert.strictEqual(taskEvents.length, eventCount)
      assert.deepStrictEqual(notifications.get(task.id), completed)
    }

    // 重试构建会复用任务 ID；重新开始后仍应独立发送一次结束通知。
    const retriedTask = await notifications.begin({ id: 'retry-notification', kind: 'build', projectId: 'demo' })
    await notifications.complete(retriedTask.id, 'failed', '首次失败')
    await notifications.begin({ id: retriedTask.id, kind: 'build', projectId: 'demo' })
    await notifications.complete(retriedTask.id, 'success')
    const retryResults = taskEvents.filter((event) => event.taskId === retriedTask.id && event.type === 'status' && event.status !== 'running')
    assert.deepStrictEqual(retryResults.map((event) => event.status), ['failed', 'success'])
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

run().then(() => {
  console.log('task-registry.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
