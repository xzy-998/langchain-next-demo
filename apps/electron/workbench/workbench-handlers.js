const { app, ipcMain } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { createBuildHistory } = require('./build-history')
const { createBuildCache } = require('./build-cache')
const { createBuildOrchestrator } = require('./build-orchestrator')
const { createNetworkMonitor } = require('./electron-network-monitor')
const { createElectronCommandRunner } = require('./electron-command-runner')
const { createElectronTerminalSession } = require('./electron-terminal-session')
const { createTaskRegistry } = require('./task-registry')
const { createPresetStore } = require('./build-presets')
const { createDependencyQuality } = require('./dependency-quality')
const { createCheckpointStore } = require('./build-checkpoints')
const { terminateAllCommandProcesses } = require('./build-runner')
const { assertAuthorizedProject, assertPathInside, assertWorkbenchSender } = require('./ipc-guard')
const { toIpcError } = require('./ipc-contract')
const { createIpcRegistrar, evaluateSignatureStatus, sanitizeBuildProfile } = require('./handlers/shared')
const { notifyDesktop } = require('./desktop-notify')
const { applyNotificationIdentity, workbenchAppUserModelId } = require('./notification-identity')
const { getWindowIconPath } = require("./runtime/windows-icon")
const { isPackagedApp } = require("./runtime/runtime-mode")
const { createNotificationSettings } = require('./notification-settings')
const { createWorkspaceSelectionStore, migrateWorkspaceSelectionFile } = require('./workspace-selection-store')
const { createOrchestratorServices, registerBuildHandlers } = require('./handlers/build-handlers')
const { withCommittedBuildProject } = require('./project-workspace')
const { registerProjectHandlers } = require('./handlers/project-handlers')
const { registerTerminalHandlers } = require('./handlers/terminal-handlers')
const { registerCommandHandlers } = require('./handlers/command-handlers')
const { registerHistoryHandlers } = require('./handlers/history-handlers')
const { registerCiHandlers } = require('./handlers/ci-handlers')
const { registerFeatureHandlers } = require('./handlers/feature-handlers')
const {
  createSizeAnalysis,
  createRuntimeResourceManager,
  createDefaultRuntimeResourcePaths,
  createBuildSnapshot,
  createBuildSnapshotStore,
  createProjectBuildQueue,
  createReleaseVersionCenter,
  createPerformanceObserver
} = require('./quality-center')

let handlersRegistered = false
let disposeCurrent = null

// 初始化工作台服务、恢复任务状态并注册各功能 IPC 和事件监听。
const registerWorkbenchHandlers = (getWindow) => {
  if (disposeCurrent) disposeCurrent()

  const electronRoot = path.join(__dirname, '..')
  const electronDataRoot = isPackagedApp(app) ? path.join(app.getPath('userData'), 'workbench-data') : path.join(electronRoot, '.electron-data')
  const appDataRoot = app.getPath('appData')
  // 延迟异步扫描旧版数据目录，避免阻塞工作台窗口启动。
  async function listLegacyDirectories () {
    const entries = await fs.promises.readdir(appDataRoot, { withFileTypes: true }).catch(() => [])
    return entries
      .filter((entry) => entry.isDirectory() && (entry.name.startsWith('electron-quick-start-dev-') || entry.name.startsWith('electron-visual-workbench-dev-')))
      .map((entry) => path.join(appDataRoot, entry.name, 'build-workbench'))
  }

  const history = createBuildHistory(path.join(electronDataRoot, 'build-workbench'), { legacyDirectoriesProvider: listLegacyDirectories })
  const buildCache = createBuildCache(electronDataRoot)
  const checkpoints = createCheckpointStore(electronDataRoot)
  const orchestrator = createBuildOrchestrator(createOrchestratorServices(history, { getWindow, cache: buildCache, checkpoints }))
  const selectedProjectRoots = new Map()
  const workspaceSelectionRoot = isPackagedApp(app) ? electronDataRoot : electronRoot
  const workspaceSelection = createWorkspaceSelectionStore(workspaceSelectionRoot)
  if (workspaceSelectionRoot !== electronDataRoot) migrateWorkspaceSelectionFile(workspaceSelection, electronDataRoot)
  const manuallySelectedRoots = new Set()
  const networkMonitor = createNetworkMonitor()
  const commandRunner = createElectronCommandRunner({ networkMonitor })
  const terminalSession = createElectronTerminalSession()
  const taskRegistry = createTaskRegistry({ root: electronDataRoot })
  const presets = createPresetStore(electronDataRoot)
  const notificationSettings = createNotificationSettings(electronDataRoot)
  const dependencyQuality = createDependencyQuality(electronDataRoot)
  const sizeAnalysis = createSizeAnalysis(electronDataRoot)
  const buildSnapshots = createBuildSnapshotStore(electronDataRoot)
  const runtimeResourcePaths = createDefaultRuntimeResourcePaths({
    appRoot: electronRoot,
    dataRoot: electronDataRoot,
    resourcesPath: process.resourcesPath,
    isPackaged: isPackagedApp(app)
  })
  process.env.ELECTRON_RESOURCE_PACK_ROOT = runtimeResourcePaths.packRoot
  const runtimeResources = createRuntimeResourceManager(runtimeResourcePaths)
  const performance = createPerformanceObserver({}, {
    getAppMetrics: () => app.getAppMetrics(),
    getRendererMemory: async () => {
      const renderer = app.getAppMetrics().find((item) => item.type === 'Tab')
      return renderer ? { pid: renderer.pid, memory: renderer.memory || {} } : null
    }
  })
  performance.markStartupPhase('workbench-context')
  const releaseCenter = createReleaseVersionCenter(electronDataRoot)
  const { handle, dispose: disposeIpc } = createIpcRegistrar(getWindow, { performance })
  const recoveredPromise = taskRegistry.recover()
  const checkpointRecoveryPromise = checkpoints.recover()

  // 主窗口仍有效时向渲染进程发送工作台事件。
  const sendEvent = (channel, payload) => {
    const window = getWindow()
    if (window && !window.isDestroyed()) window.webContents.send(channel, payload)
  }
  const buildQueue = createProjectBuildQueue({
    runner: async (task, queueContext) => {
      // 排队任务实际启动时检查 Git，清理完本次改动后才释放给下一项。
      const result = await withCommittedBuildProject(task.project.root, () => orchestrator.start({ project: task.project, profile: task.profile }, (buildEvent) => {
        sendEvent('workbench-build-event', { ...buildEvent, taskId: queueContext.queueId, type: buildEvent.status === 'log' ? 'log' : 'status' })
      }, queueContext.signal), {
        signal: queueContext.signal,
        cleanupOnFinish: true,
        // 将 Git 检查和清理同步到队列任务日志。
        onProgress: (progress) => {
          sendEvent('workbench-build-event', { ...progress, taskId: queueContext.queueId, stepId: 'preparation', status: 'progress', type: 'status' })
          if (progress.message) sendEvent('workbench-build-event', { taskId: queueContext.queueId, stepId: 'preparation', message: progress.message, status: 'log', type: 'log' })
        }
      })
      const artifacts = result.steps?.find((step) => step.id === 'package-build')?.output?.artifacts || []
      await buildSnapshots.create(task.project, task.profile, artifacts).catch(() => null)
      return result
    }
  })
  const removeBuildQueueListener = buildQueue.subscribe((queueItem) => sendEvent('workbench:build-queue-event', queueItem))

  const removeNetworkListener = networkMonitor.onChange((report) => sendEvent('workbench:network-changed', report))
  const removeCommandListener = commandRunner.onEvent((commandEvent) => sendEvent('workbench:command-event', commandEvent))
  const removeTerminalListener = terminalSession.onEvent((terminalEvent) => sendEvent('workbench:terminal-event', terminalEvent))
  const removeTaskListener = taskRegistry.onEvent((taskEvent) => {
    sendEvent('workbench:task-event', taskEvent)
    if (taskEvent.type === 'status' && ['success', 'failed', 'cancelled'].includes(taskEvent.status) && ['build', 'command'].includes(taskEvent.kind)) {
      notifyDesktop(getWindow(), { body: taskEvent.message })
    }
  })
  const workbenchWindow = getWindow()
  // 记录渲染页面准备完成的启动性能时间点。
  const markRendererReady = () => performance.markStartupPhase('renderer-ready')
  if (workbenchWindow && !workbenchWindow.isDestroyed()) {
    workbenchWindow.once('closed', () => terminalSession.kill())
    workbenchWindow.webContents.once('did-finish-load', markRendererReady)
  }
  networkMonitor.start()

  const context = {
    appVersion: app.getVersion(),
    getWindow,
    electronRoot,
    // 安装版没有源码仓库，只有从源码启动的工作台可以自动定位当前仓库。
    repositoryRoot: isPackagedApp(app) ? '' : path.resolve(electronRoot, '../..'),
    electronDataRoot,
    selectedProjectRoots,
    manuallySelectedRoots,
    workspaceSelection,
    history,
    orchestrator,
    networkMonitor,
    commandRunner,
    terminalSession,
    taskRegistry,
    presets,
    notificationSettings,
    applyNotificationSettings (title, previousTitle) {
      applyNotificationIdentity(app, {
        displayName: title,
        previousDisplayName: previousTitle,
        appUserModelId: workbenchAppUserModelId,
        icon: getWindowIconPath(path.join(electronRoot, 'icon'))
      })
    },
    dependencyQuality,
    checkpoints,
    checkpointRecoveryPromise,
    sizeAnalysis,
    buildSnapshots,
    buildQueue,
    runtimeResources,
    releaseCenter,
    performance,
    createBuildSnapshot,
    sendEvent,
    recoveredPromise
  }

  try {
    registerProjectHandlers(handle, context)
    registerTerminalHandlers(handle, context)
    registerCommandHandlers(handle, context)
    registerBuildHandlers(handle, context)
    registerHistoryHandlers(handle, context)
    registerCiHandlers(handle, context)
    registerFeatureHandlers(handle, context)
  } catch (error) {
    disposeIpc()
    throw error
  }
  performance.markStartupPhase('workbench-handlers-registered')

  let disposed = false
  // 取消队列和运行任务，释放监听器、网络轮询及终端会话，清除 IPC 注册状态。
  const dispose = () => {
    if (disposed) return
    disposed = true
    // 副本准备阶段尚未进入编排器，退出时也须取消，排队任务不得继续启动。
    for (const item of buildQueue.list()) buildQueue.cancel(item.id)
    commandRunner.cancel()
    orchestrator.cancelAll()
    taskRegistry.dispose()
    terminalSession.dispose()
    networkMonitor.stop()
    removeNetworkListener()
    removeCommandListener()
    removeTerminalListener()
    removeTaskListener()
    removeBuildQueueListener()
    if (workbenchWindow && !workbenchWindow.isDestroyed()) workbenchWindow.webContents.removeListener('did-finish-load', markRendererReady)
    terminateAllCommandProcesses()
    disposeIpc()
    ipcMain.removeAllListeners('workbench:write-terminal')
    ipcMain.removeAllListeners('workbench:resize-terminal')
    handlersRegistered = false
    disposeCurrent = null
  }

  app.once('before-quit', dispose)
  disposeCurrent = dispose
  handlersRegistered = true
  return dispose
}

module.exports = {
  assertAuthorizedProject,
  assertPathInside,
  assertWorkbenchSender,
  createOrchestratorServices,
  evaluateSignatureStatus,
  registerWorkbenchHandlers,
  sanitizeBuildProfile,
  toIpcError
}
