const path = require('node:path')
const fs = require('node:fs')
const { clipboard, dialog, shell } = require('electron')
const { assertAuthorizedProject, assertPathInside, assertPathInsideAny } = require('../ipc-guard')
const { readIpcObject } = require('../ipc-contract')
const { runEnvironmentHealth, getRepairAction } = require('../environment-health')
const { openExternalUrl } = require('../external-links')
const { deleteProjectArtifact, deleteProjectArtifacts, listProjectArtifacts, verifyProjectArtifact } = require('../artifact-center')
const { exportDiagnosticReport } = require('../diagnostic-report')
const { pickFilledFields } = require('../build-presets')
const { exportBrandPack, importBrandPack } = require('../brand-pack')
const { rehearseUpdate } = require('../update-rehearsal')
const { runIsolatedReleaseRehearsal } = require('../release-rehearsal-center')
const { sanitizeBuildProfile } = require('./shared')
const { generateSbom } = require('../sbom-generator')
const { createDiagnosticBundle } = require('../diagnostic-bundle')
const { createPortableArchive } = require('../portable-package')
const { getProjectOutputRoot } = require("../project/project-output")

function registerFeatureHandlers (handle, context) {
  // 检查项目依赖结构，并按用户选择执行只读安全审计。
  handle('workbench:inspect-dependencies', async (event, payload) => {
    const request = readIpcObject(payload || {}, '依赖检查')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.dependencyQuality.inspectDependencies(project, { runAudit: Boolean(request.runAudit) })
  })

  // 生成项目依赖许可证清单并标记未知许可证。
  handle('workbench:inspect-licenses', async (event, payload) => {
    const request = readIpcObject(payload || {}, '许可证检查')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.dependencyQuality.inspectLicenses(project)
  })

  // 生成与当前依赖和构建快照关联的软件物料清单。
  handle('workbench:generate-sbom', async (event, payload) => {
    const request = readIpcObject(payload || {}, 'SBOM')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const dependencyReport = await context.dependencyQuality.inspectDependencies(project, { runAudit: false })
    const sbom = await generateSbom(project, dependencyReport, {
      app: context.appVersion || '',
      electron: process.versions.electron || '',
      node: process.versions.node || '',
      chrome: process.versions.chrome || ''
    }, request.snapshot || null)
    return context.dependencyQuality.saveReport(project.id, 'sbom', sbom)
  })

  // 让用户选择位置后导出软件物料清单 JSON 文件。
  handle('workbench:export-sbom', async (event, payload) => {
    const request = readIpcObject(payload || {}, 'SBOM 导出')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const dependencyReport = await context.dependencyQuality.inspectDependencies(project, { runAudit: false })
    const sbom = request.sbom || await generateSbom(project, dependencyReport, {
      app: context.appVersion || '', electron: process.versions.electron || '', node: process.versions.node || '', chrome: process.versions.chrome || ''
    }, request.snapshot || null)
    const window = context.getWindow()
    const result = window && !window.isDestroyed()
      ? await dialog.showSaveDialog(window, { title: '导出 SBOM', defaultPath: `${project.name || project.id}-sbom.json`, filters: [{ name: 'JSON', extensions: ['json'] }] })
      : await dialog.showSaveDialog({ title: '导出 SBOM', defaultPath: `${project.name || project.id}-sbom.json`, filters: [{ name: 'JSON', extensions: ['json'] }] })
    if (result.canceled || !result.filePath) return null
    await fs.promises.writeFile(result.filePath, `${JSON.stringify(sbom, null, 2)}\n`, 'utf8')
    return result.filePath
  })

  // 扫描已授权项目目录并返回体积分类、重复文件、预算和瘦身建议。
  handle('workbench:scan-size-analysis', async (event, payload) => {
    const request = readIpcObject(payload || {}, '体积分析')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const defaultOutput = getProjectOutputRoot(project.root)
    const scanPath = request.scanPath
      ? assertPathInsideAny([project.root, defaultOutput], request.scanPath, '扫描路径')
      : fs.existsSync(defaultOutput) ? defaultOutput : project.root
    const report = await context.sizeAnalysis.scan({ root: scanPath, projectId: project.id, largestLimit: request.largestLimit })
    return request.saveSnapshot === false ? report : context.sizeAnalysis.saveSnapshot(project.id, report)
  })

  // 返回项目当前设置的体积预算。
  handle('workbench:get-size-budget', async (event, payload) => {
    const request = payload?.root ? { project: payload } : readIpcObject(payload || {}, '体积预算')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.sizeAnalysis.getBudget(project.id)
  })

  // 保存项目体积预算，后续扫描会自动计算预警或超限状态。
  handle('workbench:save-size-budget', async (event, payload) => {
    const request = readIpcObject(payload || {}, '体积预算')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.sizeAnalysis.saveBudget(project.id, request.budget)
  })

  // 保存指定扫描报告为历史快照，供体积趋势图使用。
  handle('workbench:save-size-snapshot', async (event, payload) => {
    const request = readIpcObject(payload || {}, '体积快照')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.sizeAnalysis.saveSnapshot(project.id, request.report)
  })

  // 返回项目历史体积快照，最新记录排在前面。
  handle('workbench:list-size-snapshots', async (event, payload) => {
    const request = payload?.root ? { project: payload } : readIpcObject(payload || {}, '体积快照')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.sizeAnalysis.listSnapshots(project.id)
  })

  // 返回 NSIS、7-Zip 和 node-pty 的体积与完整性信息。
  handle('workbench:inspect-runtime-resources', async () => context.runtimeResources.inspect())

  // 使用用户提供的摘要重新校验运行资源。
  handle('workbench:verify-runtime-resources', async (event, payload) => {
    const request = readIpcObject(payload || {}, '运行资源校验')
    return context.runtimeResources.verify(request.expectedSha256 || {})
  })

  // 选择本地资源包目录，完整校验后原子安装到用户数据目录。
  handle('workbench:install-runtime-resource-pack', async () => {
    const window = context.getWindow()
    const options = { title: '选择 Electron 运行资源包目录', properties: ['openDirectory'] }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    if (result.canceled || !result.filePaths[0]) return null
    return context.runtimeResources.installPack(result.filePaths[0])
  })

  // 删除用户数据目录中的指定资源包版本。
  handle('workbench:remove-runtime-resource-pack', async (event, payload) => {
    const request = readIpcObject(payload || {}, '运行资源包')
    return context.runtimeResources.removePack(String(request.id || ''), String(request.version || ''))
  })

  // 保存当前项目构建参数、Git、锁文件和产物摘要快照。
  handle('workbench:create-build-snapshot', async (event, payload) => {
    const request = readIpcObject(payload || {}, '构建快照')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(project.root)
    const artifacts = Array.isArray(request.artifacts)
      ? request.artifacts.map((item) => assertPathInside(outputRoot, item, '快照产物'))
      : []
    return context.buildSnapshots.create(project, request.config || {}, artifacts)
  })

  // 返回项目最近的可复现构建快照。
  handle('workbench:list-build-snapshots', async (event, payload) => {
    const request = payload?.root ? { project: payload } : readIpcObject(payload || {}, '构建快照')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.buildSnapshots.list(project.id)
  })

  // 将已授权项目加入串行构建队列。
  handle('workbench:enqueue-project-build', async (event, payload) => {
    const request = readIpcObject(payload || {}, '构建队列')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const profile = sanitizeBuildProfile(project, request.profile || {})
    const queued = context.buildQueue.enqueue({ projectId: project.id, project, profile })
    return { id: queued.id }
  })

  // 返回多项目构建队列和状态汇总。
  handle('workbench:list-project-build-queue', async () => ({
    items: context.buildQueue.list(),
    summary: context.buildQueue.summary()
  }))

  // 取消排队中或执行中的构建任务。
  handle('workbench:cancel-project-build', async (event, payload) => {
    const request = typeof payload === 'string' ? { id: payload } : readIpcObject(payload || {}, '构建队列')
    return context.buildQueue.cancel(String(request.id || ''))
  })

  // 将失败或取消的构建任务重新加入队列。
  handle('workbench:retry-project-build', async (event, payload) => {
    const request = typeof payload === 'string' ? { id: payload } : readIpcObject(payload || {}, '构建队列')
    const queued = context.buildQueue.retry(String(request.id || ''))
    return { id: queued.id }
  })

  // 在系统临时隔离目录执行安装包、元数据和升级组合演练。
  handle('workbench:run-release-rehearsal', async (event, payload) => {
    const request = readIpcObject(payload || {}, '发布演练')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(project.root)
    return runIsolatedReleaseRehearsal({
      project,
      platform: request.platform || 'win',
      artifactPath: assertPathInside(outputRoot, request.artifactPath, '演练产物'),
      metadataPath: assertPathInside(outputRoot, request.metadataPath, '更新元数据'),
      version: request.version || ''
    })
  })

  // 比较当前与上一次成功构建的版本、体积和耗时。
  handle('workbench:compare-release-versions', async (event, payload) => {
    const request = readIpcObject(payload || {}, '版本对比')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const records = await context.history.list({ projectId: project.id, status: 'success' })
    const current = request.currentBuildId ? await context.history.get(request.currentBuildId, project.id) : records[0]
    const previous = request.previousBuildId ? await context.history.get(request.previousBuildId, project.id) : records.find((item) => item.id !== current?.id)
    if (!current || !previous) throw new Error('至少需要两次成功构建才能对比版本')
    return context.releaseCenter.compare(current, previous)
  })

  // 校验成功历史产物并准备独立回退副本。
  handle('workbench:stage-release-rollback', async (event, payload) => {
    const request = readIpcObject(payload || {}, '发布回退')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const record = await context.history.get(request.buildId, project.id)
    if (!record) throw new Error('没有找到对应构建历史')
    return context.releaseCenter.stageRollback(project, record)
  })

  // 返回已经校验并准备好的历史回退副本。
  handle('workbench:list-release-rollbacks', async (event, payload) => {
    const request = payload?.root ? { project: payload } : readIpcObject(payload || {}, '发布回退')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.releaseCenter.listRollbacks(project.id)
  })

  // 从项目内已生成的解包目录导出不包含用户数据的免安装压缩包。
  handle('workbench:create-portable-package', async (event, payload) => {
    const request = readIpcObject(payload || {}, '便携版')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(project.root)
    const sourceDirectory = assertPathInsideAny([project.root, outputRoot], request.sourceDirectory, '便携版源目录')
    const sourceStat = await fs.promises.stat(sourceDirectory).catch(() => null)
    if (!sourceStat?.isDirectory()) throw new Error('便携版源目录不存在')
    const defaultName = `${project.name || project.id}-${request.version || 'portable'}.zip`
    const window = context.getWindow()
    const options = { title: '导出免安装便携版', defaultPath: path.join(outputRoot, defaultName), filters: [{ name: 'ZIP', extensions: ['zip'] }] }
    const result = window && !window.isDestroyed() ? await dialog.showSaveDialog(window, options) : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return null
    return createPortableArchive(sourceDirectory, result.filePath, { version: request.version || '', platform: request.platform || process.platform })
  })

  // 返回本次运行的启动阶段、内存和慢 IPC 快照。
  handle('workbench:get-performance-snapshot', async () => context.performance.getSnapshot())

  // 清空慢 IPC 记录，启动阶段仍然保留。
  handle('workbench:clear-slow-ipc', async () => {
    context.performance.clearSlowIpc()
    return true
  })

  handle('workbench:run-environment-health', async (event, payload) => {
    const request = payload?.project ? payload : { project: payload }
    const project = request.project ? assertAuthorizedProject(request.project, context.selectedProjectRoots) : null
    return runEnvironmentHealth({
      electronRoot: context.electronRoot,
      projectRoot: project?.root,
      networkReport: context.networkMonitor.getLatest()
    })
  })

  handle('workbench:repair-environment', async (event, payload) => {
    const request = readIpcObject(payload, '环境修复')
    const action = getRepairAction(String(request.repair || request.id || ''))
    if (!action) throw new Error('没有对应的一键修复')
    if (action.url) {
      if (String(action.url).startsWith('ms-settings:')) {
        await shell.openExternal(action.url)
        return { ...action, opened: true }
      }
      await openExternalUrl(context.getWindow(), action.url)
      return { ...action, opened: true }
    }
    return action
  })

  handle('workbench:list-artifacts', async (event, payload) => {
    const project = payload?.root ? payload : readIpcObject(payload).project || payload
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    const history = await context.history.list({ projectId: authorizedProject.id })
    return listProjectArtifacts(authorizedProject, history)
  })

  handle('workbench:export-brand-pack', async (event, payload) => {
    const request = readIpcObject(payload, '导出品牌包')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return exportBrandPack(context.getWindow(), request.config || {})
  })

  handle('workbench:import-brand-pack', async (event, payload) => {
    const request = payload?.project ? payload : { project: payload }
    const authorizedProject = request.project ? assertAuthorizedProject(request.project, context.selectedProjectRoots) : { id: 'default' }
    return importBrandPack(context.getWindow(), authorizedProject, context.electronDataRoot)
  })

  handle('workbench:rehearse-update', async (event, payload) => {
    const request = readIpcObject(payload, '更新演练')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return rehearseUpdate(authorizedProject, request.platform || 'win')
  })

  handle('workbench:verify-artifact', async (event, payload) => {
    const request = readIpcObject(payload, '产物验证')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(authorizedProject.root)
    const artifactPath = assertPathInsideAny([authorizedProject.root, outputRoot], request.path, '产物路径')
    return verifyProjectArtifact(authorizedProject, artifactPath)
  })

  handle('workbench:reveal-artifact', async (event, payload) => {
    const request = readIpcObject(payload, '打开产物')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(authorizedProject.root)
    const artifactPath = assertPathInsideAny([authorizedProject.root, outputRoot], request.path, '产物路径')
    const exists = await fs.promises.stat(artifactPath).catch(() => null)
    if (!exists) throw new Error('产物文件不存在')
    shell.showItemInFolder(artifactPath)
    return artifactPath
  })

  handle('workbench:delete-artifact', async (event, payload) => {
    const request = readIpcObject(payload, '删除产物')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const outputRoot = getProjectOutputRoot(authorizedProject.root)
    const artifactPath = assertPathInsideAny([authorizedProject.root, outputRoot], request.path, '产物路径')
    return deleteProjectArtifact(authorizedProject, artifactPath)
  })

  handle('workbench:delete-artifacts', async (event, payload) => {
    const request = readIpcObject(payload, '一键删除产物')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const role = request.role === 'installer' || request.role === 'update-feed' ? request.role : ''
    return deleteProjectArtifacts(authorizedProject, { role })
  })

  handle('workbench:copy-text', async (event, payload) => {
    const text = typeof payload === 'string' ? payload : readIpcObject(payload).text
    if (typeof text !== 'string') throw new Error('复制内容必须是字符串')
    clipboard.writeText(text)
    return true
  })

  handle('workbench:list-presets', async (event, payload) => {
    const project = payload?.root ? payload : readIpcObject(payload).project || payload
    const authorizedProject = assertAuthorizedProject(project, context.selectedProjectRoots)
    return context.presets.read(authorizedProject.id)
  })

  handle('workbench:save-preset', async (event, payload) => {
    const request = readIpcObject(payload, '构建方案')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return context.presets.save(authorizedProject.id, request.presetId, request.config)
  })

  handle('workbench:preview-build-diff', async (event, payload) => {
    const request = readIpcObject(payload, '构建差异')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const records = await context.history.list({ projectId: authorizedProject.id, status: 'success' })
    const last = records[0]
    const previous = last?.request?.profile?.nsisConfig || last?.request?.profile || {}
    return {
      lastBuildId: last?.id || '',
      lastStartedAt: last?.startedAt || '',
      changes: context.presets.diffConfig(pickFilledFields(request.config), pickFilledFields(previous))
    }
  })

  handle('workbench:export-diagnostics', async (event, payload) => {
    const request = readIpcObject(payload || {}, '故障报告')
    const project = request.project ? assertAuthorizedProject(request.project, context.selectedProjectRoots) : null
    const window = context.getWindow()
    const options = {
      title: '选择故障报告保存目录',
      properties: ['openDirectory', 'createDirectory']
    }
    const result = window && !window.isDestroyed() ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options)
    if (result.canceled) return null
    const outputDirectory = path.join(result.filePaths[0], `electron-diagnostic-${Date.now()}`)
    const taskId = request.taskId || context.taskRegistry.currentExclusive()?.id
    const logTail = taskId ? await context.taskRegistry.readLogTail(taskId) : ''
    const dependencyReport = project ? await context.dependencyQuality.inspectDependencies(project, { runAudit: false }).catch(() => null) : null
    const licenseReport = project ? await context.dependencyQuality.inspectLicenses(project).catch(() => null) : null
    const sizeSnapshots = project ? await context.sizeAnalysis.listSnapshots(project.id).catch(() => []) : []
    const interruptedBuilds = await context.checkpoints.listInterrupted().catch(() => [])
    const saved = await exportDiagnosticReport({
      outputDirectory,
      project,
      diagnostics: request.diagnostics,
      environment: request.environment,
      network: context.networkMonitor.getLatest(),
      task: taskId ? context.taskRegistry.get(taskId) : null,
      configSummary: request.configSummary,
      logTail
    })
    await createDiagnosticBundle({
      outputDirectory,
      logTail,
      sources: {
        project,
        diagnostics: request.diagnostics || null,
        environment: request.environment || null,
        network: context.networkMonitor.getLatest(),
        task: taskId ? context.taskRegistry.get(taskId) : null,
        dependencyReport,
        licenseReport,
        latestSizeSnapshot: sizeSnapshots[0] || null,
        interruptedBuilds,
        configSummary: request.configSummary || null
      }
    })
    await shell.openPath(saved)
    return saved
  })

  handle('workbench:get-notification-settings', async () => context.notificationSettings.read())

  handle('workbench:save-notification-settings', async (event, payload) => {
    const request = payload && typeof payload === 'object' ? payload : { title: payload }
    const saved = await context.notificationSettings.write(request.title)
    context.applyNotificationSettings(saved.title, saved.previousTitle)
    return { title: saved.title }
  })
}

module.exports = {
  registerFeatureHandlers
}
