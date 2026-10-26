const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { createTaskEvent } = require('./ipc-contract')
const { defaultMaxBytes, defaultRetainDays, pruneExpiredFiles, trimLogFile } = require('./log-retention')
const { sanitizeLogLine } = require('./diagnostic-report')
const { terminateProcessTree } = require('./build-runner')

const exclusiveKinds = new Set(['build'])

function isPidAlive (pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function summarizeTask (task) {
  return {
    id: task.id,
    kind: task.kind,
    status: task.status,
    projectId: task.projectId,
    platform: task.platform,
    label: task.label,
    stage: task.stage,
    progress: task.progress,
    pid: task.pid || 0,
    startedAt: task.startedAt,
    endedAt: task.endedAt,
    error: task.error || '',
    logPath: task.logPath,
    acknowledged: Boolean(task.acknowledged)
  }
}

// 统一管理构建与命令任务的进程、快照和退出清理。
function createTaskRegistry (options = {}) {
  const root = path.resolve(options.root)
  const snapshotDirectory = path.join(root, 'tasks')
  const maxLogBytes = options.maxLogBytes || defaultMaxBytes
  const retainDays = options.retainDays || defaultRetainDays
  const tasks = new Map()
  const controllers = new Map()
  const processes = new Map()
  const listeners = new Set()
  let recoveredSnapshots = []

  function emit (event) {
    const payload = createTaskEvent(event)
    for (const listener of [...listeners]) listener(payload)
  }

  async function writeSnapshot (task) {
    await fsp.mkdir(snapshotDirectory, { recursive: true })
    await writeFileAtomic(path.join(snapshotDirectory, `${task.id}.json`), `${JSON.stringify(summarizeTask(task), null, 2)}\n`)
  }

  async function persist (task) {
    await writeSnapshot(task)
    if (task.logPath) await trimLogFile(task.logPath, maxLogBytes)
  }

  async function appendLog (task, message) {
    if (!message) return
    task.logPath = task.logPath || path.join(snapshotDirectory, `${task.id}.log`)
    await fsp.appendFile(task.logPath, `${sanitizeLogLine(message)}\n`, 'utf8')
    await trimLogFile(task.logPath, maxLogBytes)
  }

  function currentExclusive () {
    return [...tasks.values()].find((task) => task.status === 'running' && exclusiveKinds.has(task.kind)) || null
  }

  // 登记任务及其准备阶段取消信号；写入失败时释放占用和控制器。
  async function begin (request = {}) {
    const kind = String(request.kind || '')
    if (exclusiveKinds.has(kind)) {
      const running = currentExclusive()
      if (running) throw new Error(`已有${running.label || running.kind}正在运行，请先等待完成或取消`)
    }
    const task = {
      id: request.id || crypto.randomUUID(),
      kind,
      status: 'running',
      projectId: String(request.projectId || ''),
      platform: String(request.platform || ''),
      label: String(request.label || kind),
      stage: String(request.stage || '启动'),
      progress: 0,
      pid: 0,
      startedAt: new Date().toISOString(),
      endedAt: '',
      error: '',
      logPath: ''
    }
    const controller = new AbortController()
    task.signal = controller.signal
    tasks.set(task.id, task)
    controllers.set(task.id, controller)
    try {
      await persist(task)
    } catch (error) {
      tasks.delete(task.id)
      controllers.delete(task.id)
      throw error
    }
    emit({ taskId: task.id, type: 'status', message: `${task.label}已开始`, kind: task.kind, status: task.status, stage: task.stage, progress: 0 })
    return task
  }

  function attachProcess (taskId, child) {
    const task = tasks.get(taskId)
    if (!task || !child) return
    processes.set(taskId, child)
    task.pid = child.pid || 0
    child.once?.('close', () => {
      if (processes.get(taskId) === child) processes.delete(taskId)
    })
    void persist(task)
  }

  async function log (taskId, message, extra = {}) {
    const task = tasks.get(taskId)
    if (!task) return
    const text = sanitizeLogLine(message)
    await appendLog(task, text)
    emit({ taskId, type: 'log', message: text, kind: task.kind, status: task.status, stage: task.stage, progress: extra.progress ?? task.progress, ...extra })
  }

  // 仅更新运行中的任务；异步写入期间已结束时不再发送阶段事件，避免重复完成通知。
  async function setStage (taskId, stage, progress) {
    const task = tasks.get(taskId)
    if (!task || task.status !== 'running') return
    task.stage = stage || task.stage
    if (Number.isFinite(progress)) task.progress = progress
    await persist(task)
    if (task.status !== 'running') return
    emit({ taskId, type: 'status', message: task.stage, kind: task.kind, status: task.status, stage: task.stage, progress: task.progress })
  }

  // 每次任务仅记录并发送一次最终状态，同时释放进程和取消控制器。
  async function complete (taskId, status, error = '') {
    const task = tasks.get(taskId)
    if (!task) return null
    if (task.status !== 'running') return task
    task.status = status
    task.error = error ? String(error) : ''
    task.endedAt = new Date().toISOString()
    task.progress = status === 'success' ? 100 : task.progress
    processes.delete(taskId)
    controllers.delete(taskId)
    await persist(task)
    emit({
      taskId,
      type: 'status',
      message: task.error || `${task.label}${status === 'success' ? '已完成' : status === 'cancelled' ? '已取消' : '已结束'}`,
      kind: task.kind,
      status: task.status,
      stage: task.stage,
      progress: task.progress
    })
    return task
  }

  // 取消准备阶段及运行阶段任务；已有子进程时一并终止其进程树。
  function cancel (taskId) {
    if (taskId) {
      const controller = controllers.get(taskId)
      controller?.abort()
      const child = processes.get(taskId)
      if (child) terminateProcessTree(child)
      return Boolean(controller || child)
    }
    let cancelled = false
    for (const controller of controllers.values()) {
      controller.abort()
      cancelled = true
    }
    for (const [id, child] of processes) {
      terminateProcessTree(child)
      processes.delete(id)
      cancelled = true
    }
    return cancelled
  }

  async function recover () {
    await fsp.mkdir(snapshotDirectory, { recursive: true })
    await pruneExpiredFiles(snapshotDirectory, retainDays)
    const entries = await fsp.readdir(snapshotDirectory, { withFileTypes: true }).catch(() => [])
    const recovered = []
    for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith('.json'))) {
      const snapshot = JSON.parse(await fsp.readFile(path.join(snapshotDirectory, entry.name), 'utf8').catch(() => 'null'))
      if (!snapshot?.id) continue
      if (snapshot.status === 'running') {
        snapshot.status = isPidAlive(snapshot.pid) ? 'running' : 'interrupted'
        if (snapshot.status === 'interrupted') {
          snapshot.endedAt = snapshot.endedAt || new Date().toISOString()
          snapshot.error = snapshot.error || '应用退出后任务已中断'
        }
        await writeSnapshot(snapshot)
      }
      if (snapshot.status === 'running') tasks.set(snapshot.id, snapshot)
      recovered.push(snapshot)
    }
    recoveredSnapshots = recovered
    return recoveredSnapshots.map(summarizeTask)
  }

  function listRecovered () {
    return recoveredSnapshots.map(summarizeTask)
  }

  async function acknowledgeInterrupted () {
    let acknowledged = 0
    for (const snapshot of recoveredSnapshots) {
      if (snapshot.status !== 'interrupted' || snapshot.acknowledged) continue
      snapshot.acknowledged = true
      await writeSnapshot(snapshot)
      acknowledged += 1
    }
    return acknowledged
  }

  function runningTaskIds () {
    return new Set([...tasks.values()].filter((task) => task.status === 'running').map((task) => task.id))
  }

  function assertTaskId (taskId) {
    const id = String(taskId || '')
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('任务 ID 格式无效')
    return id
  }

  async function removeTaskFiles (taskId) {
    const id = assertTaskId(taskId)
    await fsp.rm(path.join(snapshotDirectory, `${id}.json`), { force: true })
    await fsp.rm(path.join(snapshotDirectory, `${id}.log`), { force: true })
    tasks.delete(id)
    recoveredSnapshots = recoveredSnapshots.filter((item) => item.id !== id)
  }

  // 删除指定任务快照和日志，运行中的任务会拒绝删除。
  async function remove (taskId) {
    const id = assertTaskId(taskId)
    const live = tasks.get(id)
    if (live?.status === 'running') throw new Error('运行中的任务日志不能删除')
    await removeTaskFiles(id)
    return true
  }

  // 删除全部非运行中任务的快照和日志，不要求已经过期。
  async function cleanupLogs () {
    const runningIds = runningTaskIds()
    const entries = await fsp.readdir(snapshotDirectory, { withFileTypes: true }).catch(() => [])
    const ids = [...new Set(entries
      .filter((item) => item.isFile() && /\.(json|log)$/.test(item.name))
      .map((item) => item.name.replace(/\.(json|log)$/, ''))
      .filter(Boolean))]
    let removed = 0
    for (const id of ids) {
      if (runningIds.has(id)) continue
      await removeTaskFiles(id)
      removed += 1
    }
    return removed
  }

  async function readLogTail (taskId, maxBytes = 64 * 1024) {
    const task = tasks.get(taskId) || JSON.parse(await fsp.readFile(path.join(snapshotDirectory, `${taskId}.json`), 'utf8').catch(() => 'null'))
    if (!task?.logPath) return ''
    const stat = await fsp.stat(task.logPath).catch(() => null)
    if (!stat?.isFile()) return ''
    const start = Math.max(0, stat.size - maxBytes)
    const handle = await fsp.open(task.logPath, 'r')
    try {
      const length = stat.size - start
      const buffer = Buffer.alloc(length)
      await handle.read(buffer, 0, length, start)
      return buffer.toString('utf8')
    } finally {
      await handle.close()
    }
  }

  function get (taskId) {
    return tasks.get(taskId) ? summarizeTask(tasks.get(taskId)) : null
  }

  function list (filters = {}) {
    return [...tasks.values()]
      .filter((task) => !filters.kind || task.kind === filters.kind)
      .filter((task) => !filters.status || task.status === filters.status)
      .map(summarizeTask)
  }

  function onEvent (listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  function dispose () {
    cancel()
    listeners.clear()
  }

  return {
    acknowledgeInterrupted,
    attachProcess,
    begin,
    cancel,
    cleanupLogs,
    complete,
    currentExclusive,
    dispose,
    get,
    list,
    listRecovered,
    log,
    onEvent,
    readLogTail,
    recover,
    remove,
    setStage,
    snapshotDirectory
  }
}

module.exports = {
  createTaskRegistry,
  isPidAlive
}
