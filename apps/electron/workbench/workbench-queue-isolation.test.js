const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const { EventEmitter } = require('node:events')
const { createProjectBuildQueue } = require('./project-build-queue')
const { getProjectExecutionRoot } = require('./project-workspace')

// 保留工作台真实队列 runner 和副本生命周期，仅替换 Electron 与外围持久化服务。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'workbench-queue-isolation-'))
  const root = path.join(directory, 'business')
  const previousResourceRoot = process.env.ELECTRON_RESOURCE_PACK_ROOT
  let context
  let dispose
  let mode = 'fail'
  let started
  let currentSignal
  const workspaces = []
  const jobs = []
  const noop = () => {}
  const subscribe = () => noop
  try {
    await fsp.mkdir(root)
    await fsp.writeFile(path.join(root, 'package.json'), '{"name":"fixture"}')
    await fsp.writeFile(path.join(root, 'vue.config.js'), '用户原配置')
    const app = Object.assign(new EventEmitter(), { getPath: () => directory, getVersion: () => '1.0.0', getAppMetrics: () => [] })
    const orchestrator = {
      cancelAll: noop,
      // 编排边界验证工作台闭包提供的真实副本，构建修改和用户编辑各写各的目录。
      start: async (_request, _onEvent, signal) => {
        currentSignal = signal
        const executionRoot = getProjectExecutionRoot(root)
        workspaces.push(executionRoot)
        assert.notEqual(executionRoot, root)
        assert.equal(await fsp.readFile(path.join(executionRoot, 'vue.config.js'), 'utf8'), await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'))
        await fsp.writeFile(path.join(executionRoot, 'vue.config.js'), '构建副本配置')
        await fsp.writeFile(path.join(root, 'vue.config.js'), `用户并发编辑 ${workspaces.length}`)
        if (mode === 'fail') throw new Error('队列样本失败')
        if (mode === 'success') return { status: 'success', steps: [] }
        return new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(Object.assign(new Error('队列已取消'), { code: 'build-cancelled' })), { once: true })
          started()
        })
      }
    }
    const stubs = {
      electron: { app, ipcMain: { removeAllListeners: noop } },
      './build-history': { createBuildHistory: () => ({}) },
      './build-cache': { createBuildCache: () => ({}) },
      './build-orchestrator': { createBuildOrchestrator: () => orchestrator },
      './build-checkpoints': { createCheckpointStore: () => ({ recover: async () => {} }) },
      './electron-network-monitor': { createNetworkMonitor: () => ({ onChange: subscribe, start: noop, stop: noop }) },
      './electron-command-runner': { createElectronCommandRunner: () => ({ onEvent: subscribe, cancel: noop }) },
      './electron-terminal-session': { createElectronTerminalSession: () => ({ onEvent: subscribe, dispose: noop }) },
      './task-registry': { createTaskRegistry: () => ({ recover: async () => {}, onEvent: subscribe, dispose: noop }) },
      './build-presets': { createPresetStore: () => ({}) },
      './dependency-quality': { createDependencyQuality: () => ({}) },
      './notification-settings': { createNotificationSettings: () => ({}) },
      './workspace-selection-store': { createWorkspaceSelectionStore: () => ({}), migrateWorkspaceSelectionFile: noop },
      './handlers/shared': { createIpcRegistrar: () => ({ handle: noop, dispose: noop }) },
      './handlers/build-handlers': { createOrchestratorServices: () => ({}), registerBuildHandlers: noop },
      './handlers/project-handlers': { registerProjectHandlers: noop },
      './handlers/terminal-handlers': { registerTerminalHandlers: noop },
      './handlers/command-handlers': { registerCommandHandlers: noop },
      './handlers/history-handlers': { registerHistoryHandlers: noop },
      './handlers/ci-handlers': { registerCiHandlers: noop },
      './handlers/feature-handlers': { registerFeatureHandlers: (_handle, currentContext) => { context = currentContext } },
      './build-runner': { terminateAllCommandProcesses: noop },
      './quality-center': {
        createProjectBuildQueue, createSizeAnalysis: () => ({}), createRuntimeResourceManager: () => ({}),
        createDefaultRuntimeResourcePaths: () => ({ packRoot: directory }),
        createBuildSnapshotStore: () => ({ create: async () => {} }), createReleaseVersionCenter: () => ({}),
        createPerformanceObserver: () => ({ markStartupPhase: noop })
      }
    }
    const filename = require.resolve('./workbench-handlers')
    const localRequire = createRequire(filename)
    const sandbox = { module: { exports: {} }, __dirname: path.dirname(filename), process, console, require: (name) => stubs[name] || localRequire(name) }
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), sandbox, { filename })
    dispose = sandbox.module.exports.registerWorkbenchHandlers(() => null)
    const task = { projectId: 'fixture', project: { root, id: 'fixture' }, profile: {} }
    const failed = context.buildQueue.enqueue(task)
    jobs.push(failed)
    assert.equal((await failed.done).status, 'failed')
    mode = 'success'
    const retried = context.buildQueue.retry(failed.id)
    jobs.push(retried)
    assert.equal((await retried.done).status, 'success')
    mode = 'cancel'
    const ready = new Promise((resolve) => { started = resolve })
    const cancelled = context.buildQueue.enqueue(task)
    jobs.push(cancelled)
    await Promise.race([ready, cancelled.done.then(() => { throw new Error('队列未进入待取消步骤') })])
    context.buildQueue.cancel(cancelled.id)
    assert.equal((await cancelled.done).status, 'cancelled')
    const shutdownReady = new Promise((resolve) => { started = resolve })
    const running = context.buildQueue.enqueue(task)
    const pending = context.buildQueue.enqueue(task)
    jobs.push(running, pending)
    await Promise.race([shutdownReady, running.done.then(() => { throw new Error('队列未进入退出验证步骤') })])
    dispose()
    assert.equal(currentSignal.aborted, true, '退出工作台必须取消尚在副本准备或构建中的队列')
    assert.equal((await running.done).status, 'cancelled')
    assert.equal((await pending.done).status, 'cancelled', '退出后不能继续启动下一项排队任务')
    assert.equal(new Set(workspaces).size, 4)
    for (const workspace of workspaces) assert.equal(await fsp.stat(workspace).catch(() => null), null)
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), '用户并发编辑 4')
  } finally {
    // 失败时也只终止本测试的队列并清理自己的样本，不能启动真实工作台进程。
    if (context) {
      for (const item of context.buildQueue.list()) context.buildQueue.cancel(item.id)
      await Promise.allSettled(jobs.map((job) => job.done))
    }
    dispose?.()
    if (previousResourceRoot === undefined) delete process.env.ELECTRON_RESOURCE_PACK_ROOT
    else process.env.ELECTRON_RESOURCE_PACK_ROOT = previousResourceRoot
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('workbench-queue-isolation.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
