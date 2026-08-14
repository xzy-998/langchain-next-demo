const { app, dialog, ipcMain, shell } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { scanProjects, detectProject } = require('./project-detector')
const { runDiagnostics } = require('./build-diagnostics')
const { createBuildHistory } = require('./build-history')
const { previewCiFiles, writeCiFiles } = require('./ci-generator')
const { createBuildOrchestrator } = require('./build-orchestrator')
const { getPlatformAdapter } = require('./platform-adapters')
const { createPackageCommand, runCommandStep } = require('./build-runner')
const { calculateArtifactDigests, inspectArtifactSignature, validateUpdateMetadata } = require('./artifact-validator')
const { buildNsis } = require('../nsis-builder')
const { runUpdatePublisher } = require('./update-publisher-runner')
const { cleanupInjectedFiles, injectProjectFiles, inspectProjectInjection } = require('./project-injector')
const { createNetworkMonitor, selectPublishRoute } = require('./electron-network-monitor')
const { createElectronCommandRunner, createNetworkEnvironment } = require('./electron-command-runner')
const { createElectronTerminalSession } = require('./electron-terminal-session')

let handlersRegistered = false

// 根据方案策略汇总签名检查结果。
function evaluateSignatureStatus (artifacts, policy) {
  const unsafe = artifacts.some((item) => ['unsigned', 'invalid', 'unavailable'].includes(item.signature?.status))
  if (!unsafe) return 'passed'
  return policy === 'blocked' ? 'blocked' : 'warning'
}

// 校验目标路径位于用户明确选择的根目录内。
function assertPathInside (rootDirectory, targetPath, label) {
  const root = path.resolve(rootDirectory)
  const target = path.resolve(targetPath)
  if (target !== root && !target.startsWith(`${root}${path.sep}`)) throw new Error(`${label}超出允许目录：${target}`)
  return target
}

// 确认项目根目录来自默认仓库或用户明确选择的目录。
function assertAuthorizedProject (project, selectedProjectRoots) {
  const projectRoot = path.resolve(project?.root || '')
  const authorizedProject = selectedProjectRoots.get(projectRoot)
  if (!authorizedProject) throw new Error(`项目目录未经过用户选择：${projectRoot}`)
  return authorizedProject
}

// 校验终端 IPC 来自当前工作台窗口，防止其他页面复用终端执行能力。
function assertWorkbenchSender (event, getWindow) {
  const window = getWindow()
  if (!window || window.isDestroyed() || event.sender.id !== window.webContents.id) {
    throw new Error('终端请求不是来自当前工作台窗口')
  }
}

// 校验方案中的命令未超出项目自动识别出的脚本范围。
function sanitizeBuildProfile (project, profile) {
  const allowedCommands = new Set(Object.values(project.commands || {}).filter(Boolean))
  for (const command of [profile.buildCommand, profile.packageCommand].filter(Boolean)) {
    if (!allowedCommands.has(command)) throw new Error(`构建命令未经过项目识别：${command}`)
  }
  return {
    ...profile,
    packageManager: project.packageManager,
    packager: project.packager,
    nsisConfig: profile.nsisConfig ? {
      ...profile.nsisConfig,
      packageManager: project.packageManager,
      buildCommand: profile.buildCommand,
      packageCommand: profile.packageCommand,
      packager: project.packager
    } : undefined,
    projectId: project.id,
    projectRoot: project.root,
    projectFingerprint: project.fingerprint
  }
}

// 将主进程异常转换为渲染层可处理的结构。
function toIpcError (error) {
  return {
    code: error?.code || 'workbench-error',
    message: error instanceof Error ? error.message : String(error),
    stepId: error?.stepId || '',
    details: error?.details || null
  }
}

// 返回当前构建配置使用的 package.json 脚本名称。
function getScriptName (command, fallback) {
  return String(command || '').match(/(?:npm|pnpm|yarn|cnpm)\s+run\s+([^\s]+)/)?.[1] || fallback
}

// 创建工作台构建编排器需要的实际服务。
function createOrchestratorServices (history, dependencies = {}) {
  const runNsisBuild = dependencies.buildNsis || buildNsis
  const getWindow = dependencies.getWindow || (() => null)
  return {
    diagnostics: (project, profile) => runDiagnostics(project, profile),
    // 依赖检查默认不自动安装，避免每次构建修改锁文件。
    install: async (project) => ({ success: true, message: `${project.packageManager} 依赖检查完成` }),
    // 执行业务项目已有的构建脚本。
    businessBuild: async (project, profile, context) => {
      if (profile.packager === 'nsis' && profile.targetPlatform === 'win') return { skipped: true, delegatedTo: 'nsis' }
      const script = getScriptName(profile.buildCommand || project.commands?.build, 'build')
      const command = createPackageCommand(profile.packageManager || project.packageManager, script)
      return runCommandStep(command.command, command.args, { cwd: project.root, signal: context.signal, onLog: context.onLog })
    },
    // 调用目标平台适配器执行安装包构建。
    packageBuild: async (project, profile, context) => {
      if (profile.packageDesktop === false || project.projectKind !== 'desktop') return { artifacts: [], skipped: true }
      if (profile.packager === 'nsis' && profile.targetPlatform === 'win') {
        const result = await runNsisBuild(profile.buildAction || 'installer', { ...profile.nsisConfig, projectRoot: project.root }, getWindow, context)
        return {
          artifacts: profile.buildAction === 'resources' ? [] : [result.outputPath],
          metadataPath: result.updateMetadataPath || '',
          outputDirectory: path.dirname(result.outputPath)
        }
      }
      const adapter = getPlatformAdapter(profile.targetPlatform)
      const diagnostic = await adapter.diagnose(profile)
      if (diagnostic.status === 'blocked') {
        const error = new Error(diagnostic.message)
        error.code = diagnostic.code
        throw error
      }
      return adapter.build({ ...profile, projectRoot: project.root }, context)
    },
    // 验证调用方明确提供的产物路径和元数据路径。
    validate: async (project, profile, context) => {
      const artifacts = []
      const packageStep = context.previousSteps.find((step) => step.id === 'package-build')
      const artifactPaths = profile.artifactPaths?.length > 0 ? profile.artifactPaths : packageStep?.output?.artifacts || []
      const metadataPath = profile.metadataPath || packageStep?.output?.metadataPath || ''
      if (profile.metadataPath) assertPathInside(project.root, profile.metadataPath, '元数据路径')
      for (const artifactPath of artifactPaths) {
        if (profile.artifactPaths?.length > 0) assertPathInside(project.root, artifactPath, '产物路径')
        const digest = await calculateArtifactDigests(artifactPath)
        const signature = await inspectArtifactSignature(artifactPath, profile.targetPlatform)
        let metadata = null
        if (metadataPath) {
          metadata = await validateUpdateMetadata(metadataPath, artifactPath, { platform: profile.targetPlatform, version: profile.version })
        }
        artifacts.push({ path: artifactPath, digest, signature, metadata })
      }
      const metadataBlocked = artifacts.some((item) => item.metadata?.status === 'blocked')
      const signatureStatus = evaluateSignatureStatus(artifacts, profile.signaturePolicy)
      return {
        status: metadataBlocked || signatureStatus === 'blocked' ? 'blocked' : signatureStatus,
        issues: metadataBlocked ? ['更新元数据与实际产物不一致'] : signatureStatus === 'warning' ? ['产物签名未通过警告策略检查'] : [],
        artifacts
      }
    },
    history
  }
}

// 注册项目、方案、诊断、构建、历史和 CI 工作台 IPC。
function registerWorkbenchHandlers (getWindow) {
  if (handlersRegistered) return
  handlersRegistered = true
  const dataRoot = path.join(app.getPath('userData'), 'build-workbench')
  const history = createBuildHistory(dataRoot)
  const orchestrator = createBuildOrchestrator(createOrchestratorServices(history, { getWindow }))
  const repositoryRoot = path.resolve(__dirname, '..', '..', '..')
  const selectedProjectRoots = new Map()
  const manuallySelectedRoots = new Set()
  const networkMonitor = createNetworkMonitor()
  const commandRunner = createElectronCommandRunner({ networkMonitor })
  const terminalSession = createElectronTerminalSession()

  // 向当前工作台窗口发送网络与命令状态事件。
  const sendWorkbenchEvent = (channel, payload) => {
    const window = getWindow()
    if (window && !window.isDestroyed()) window.webContents.send(channel, payload)
  }
  const removeNetworkListener = networkMonitor.onChange((report) => sendWorkbenchEvent('workbench:network-changed', report))
  const removeCommandListener = commandRunner.onEvent((commandEvent) => sendWorkbenchEvent('workbench:command-event', commandEvent))
  const removeTerminalListener = terminalSession.onEvent((terminalEvent) => sendWorkbenchEvent('workbench:terminal-event', terminalEvent))
  const workbenchWindow = getWindow()
  if (workbenchWindow && !workbenchWindow.isDestroyed()) {
    workbenchWindow.once('closed', () => terminalSession.kill())
  }
  networkMonitor.start()
  app.once('before-quit', () => {
    networkMonitor.stop()
    removeNetworkListener()
    removeCommandListener()
    terminalSession.dispose()
    removeTerminalListener()
  })

  // 包装 IPC 处理函数并返回结构化错误。
  const handle = (channel, callback) => ipcMain.handle(channel, async (event, ...args) => {
    try {
      return await callback(event, ...args)
    } catch (error) {
      return { success: false, error: toIpcError(error) }
    }
  })

  // 执行终端写入和缩放操作，并将可恢复错误转发给当前工作台。
  const runTerminalEvent = (event, sessionId, callback) => {
    try {
      assertWorkbenchSender(event, getWindow)
      callback()
    } catch (error) {
      const window = getWindow()
      if (window && !window.isDestroyed() && event.sender.id === window.webContents.id) {
        sendWorkbenchEvent('workbench:terminal-event', {
          type: 'error',
          sessionId,
          message: error instanceof Error ? error.message : String(error)
        })
      }
    }
  }

  handle('workbench:create-terminal', async (event, project, dimensions) => {
    assertWorkbenchSender(event, getWindow)
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: terminalSession.create(authorizedProject.root, dimensions) }
  })
  ipcMain.on('workbench:write-terminal', (event, sessionId, data) => {
    runTerminalEvent(event, sessionId, () => terminalSession.write(sessionId, data))
  })
  ipcMain.on('workbench:resize-terminal', (event, sessionId, cols, rows) => {
    runTerminalEvent(event, sessionId, () => terminalSession.resize(sessionId, cols, rows))
  })
  handle('workbench:kill-terminal', async (event, sessionId) => {
    assertWorkbenchSender(event, getWindow)
    return { success: true, data: terminalSession.kill(sessionId) }
  })

  handle('workbench:scan-projects', async () => {
    const projects = await scanProjects(repositoryRoot, { maxDepth: 5 })
    for (const root of manuallySelectedRoots) {
      const project = await detectProject(root)
      if (project && !projects.some((item) => item.root === project.root)) projects.push(project)
    }
    projects.forEach((project) => selectedProjectRoots.set(path.resolve(project.root), project))
    return { success: true, data: projects }
  })
  handle('workbench:select-project-directory', async () => {
    const window = getWindow()
    const options = { title: '选择项目目录', properties: ['openDirectory'] }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    if (result.canceled) return { success: true, data: null }
    const root = path.resolve(result.filePaths[0])
    const project = await detectProject(root)
    if (project) {
      manuallySelectedRoots.add(root)
      selectedProjectRoots.set(root, project)
    }
    return { success: true, data: project }
  })
  handle('workbench:inspect-project-injection', async (event, project) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: await inspectProjectInjection(authorizedProject.root) }
  })
  handle('workbench:get-network-status', async () => ({
    success: true,
    data: networkMonitor.getLatest() || await networkMonitor.check({ force: true })
  }))
  handle('workbench:check-network', async () => ({ success: true, data: await networkMonitor.check({ force: true }) }))
  handle('workbench:list-electron-commands', async (event, project) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: commandRunner.list(authorizedProject) }
  })
  handle('workbench:start-electron-command', async (event, commandId, project, confirmed = false) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: await commandRunner.start(commandId, authorizedProject, { confirmed: Boolean(confirmed) }) }
  })
  handle('workbench:cancel-electron-command', async () => ({ success: true, data: commandRunner.cancel() }))
  handle('workbench:open-project-output', async (event, project) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    const outputRoot = path.join(authorizedProject.root, '.nsis-output')
    const target = fs.existsSync(outputRoot) ? outputRoot : authorizedProject.root
    const error = await shell.openPath(target)
    if (error) throw new Error(error)
    return { success: true, data: target }
  })
  handle('workbench:run-diagnostics', async (event, project, profile) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: await runDiagnostics(authorizedProject, sanitizeBuildProfile(authorizedProject, profile)) }
  })
  handle('workbench:start-build', async (event, request) => {
    let project = assertAuthorizedProject(request.project, selectedProjectRoots)
    let injectedFiles = []
    try {
      if (request.allowTemporaryInjection && project.packager !== 'nsis') {
        try {
          injectedFiles = await injectProjectFiles(project.root)
        } catch (error) {
          await cleanupInjectedFiles(project.root, injectedFiles)
          throw error
        }
        project = await detectProject(project.root)
        if (!project || project.packager !== 'nsis') {
          throw new Error('临时注入后仍无法识别为 NSIS 项目')
        }
        selectedProjectRoots.set(path.resolve(project.root), project)
      }
      const profile = sanitizeBuildProfile(project, request.profile)
      return { success: true, data: await orchestrator.start({ project, profile }, (buildEvent) => getWindow()?.webContents.send('workbench-build-event', buildEvent)) }
    } finally {
      if (injectedFiles.length > 0) {
        const cleanup = await cleanupInjectedFiles(project.root, injectedFiles)
        if (cleanup.skipped.length > 0) console.warn('临时注入文件被修改，已保留以避免覆盖:', cleanup.skipped)
        const latestProject = await detectProject(project.root)
        if (latestProject) selectedProjectRoots.set(path.resolve(latestProject.root), latestProject)
      }
    }
  })
  handle('workbench:retry-build', async (event, buildId, stepId) => ({
    success: true,
    data: await orchestrator.retry(buildId, stepId, (buildEvent) => getWindow()?.webContents.send('workbench-build-event', buildEvent))
  }))
  handle('workbench:cancel-build', async (event, buildId) => ({ success: true, data: orchestrator.cancel(buildId) }))
  handle('workbench:publish-update', async (event, project, platform, version = '') => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    const networkReport = await networkMonitor.check({ force: true, target: 'giteeGit' })
    if (!networkReport.online || !networkReport.targets?.giteeGit) throw new Error('Gitee 网络不可用，请检查当前直连或代理状态后重试')
    const route = selectPublishRoute({
      ...networkReport,
      directReachable: Boolean(networkReport.directTargets?.giteeGit),
      proxyReachable: Boolean(networkReport.proxyTargets?.giteeGit)
    })
    if (route.mode === 'blocked') throw new Error(route.reason)
    const logs = []
    sendWorkbenchEvent('workbench-publish-event', { platform, message: `网络检查完成：${route.mode === 'proxy' ? '使用已验证代理路径' : '使用已验证直连路径'}` })
    const result = await runUpdatePublisher(platform, authorizedProject.root, version, {
      env: createNetworkEnvironment(process.env, route),
      onLog: (message) => {
        logs.push(message)
        getWindow()?.webContents.send('workbench-publish-event', { platform, message })
      }
    })
    return { success: true, data: { ...result, logs } }
  })
  handle('workbench:list-history', async (event, filters) => ({ success: true, data: await history.list(filters) }))
  handle('workbench:get-history', async (event, buildId, projectId) => ({ success: true, data: await history.get(buildId, projectId) }))
  handle('workbench:preview-ci', async (event, project, profile) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    return { success: true, data: previewCiFiles(authorizedProject, sanitizeBuildProfile(authorizedProject, profile)) }
  })
  handle('workbench:write-ci', async (event, project, profile, outputDirectory, files, overwritePaths) => {
    const authorizedProject = assertAuthorizedProject(project, selectedProjectRoots)
    const target = assertPathInside(project.root, outputDirectory, 'CI 输出目录')
    const expectedFiles = previewCiFiles(authorizedProject, sanitizeBuildProfile(authorizedProject, profile))
    if (JSON.stringify(files) !== JSON.stringify(expectedFiles)) throw new Error('CI 文件内容与当前方案预览不一致')
    return { success: true, data: await writeCiFiles(target, expectedFiles, overwritePaths) }
  })
}

module.exports = {
  assertAuthorizedProject,
  assertWorkbenchSender,
  assertPathInside,
  createOrchestratorServices,
  evaluateSignatureStatus,
  registerWorkbenchHandlers,
  sanitizeBuildProfile,
  toIpcError
}
