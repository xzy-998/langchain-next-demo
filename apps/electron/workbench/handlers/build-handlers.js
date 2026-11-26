const fs = require('node:fs')
const path = require('node:path')
const { runDiagnostics } = require('../build-diagnostics')
const { getPlatformAdapter } = require('../platform-adapters')
const { createPackageCommand, runCommandStep } = require('../build-runner')
const { calculateArtifactDigests, inspectArtifactSignature, validateUpdateMetadata } = require('../artifact-validator')
const { buildNsis } = require('../../nsis-builder')
const { writeWindowsUpdateMetadata } = require('../../nsis/artifacts')
const { getProjectOutputRoot } = require("../project/project-output")
const { detectUseVue3Header } = require('../project-header-patch')
const { cleanupInjectedFiles, injectProjectFiles, inspectProjectInjection } = require('../project-injector')
const { detectProject } = require('../project-detector')
const { assertAuthorizedProject, assertPathInside } = require('../ipc-guard')
const { createTaskEvent, readIpcObject } = require('../ipc-contract')
const { signArtifact } = require('../code-signer')
const { repairProjectDependencies } = require('../project-dependency-repair')
const { withProjectMutationGuard } = require('../project-mutation-guard')
const { assertWorkspaceBuildOutput, getSourceProjectRoot, withCommittedBuildProject, withProjectWorkspace } = require('../project-workspace')
const { parseFrontendBuildCommand } = require('../../nsis/frontend-build-command')
const { evaluateSignatureStatus, sanitizeBuildProfile } = require('./shared')

// 将 Git 检查与构建后的清理同步到任务日志和界面阶段。
function createBuildPreparationReporter (context, task) {
  return (progress) => {
    context.sendEvent('workbench-build-event', createTaskEvent({ taskId: task.id, buildId: task.id, stepId: 'preparation', status: 'progress', type: 'status', ...progress }))
    void context.taskRegistry.setStage(task.id, progress.stage)
    if (progress.message) {
      context.sendEvent('workbench-build-event', createTaskEvent({ taskId: task.id, buildId: task.id, stepId: 'preparation', status: 'log', type: 'log', message: progress.message }))
      void context.taskRegistry.log(task.id, progress.message)
    }
  }
}

// 业务流水线服务沿用当前任务的执行目录，历史记录关联原项目。
function createOrchestratorServices (history, dependencies = {}) {
  const runNsisBuild = dependencies.buildNsis || buildNsis
  const getWindow = dependencies.getWindow || (() => null)
  const cache = dependencies.cache
  const services = {
    history,
    cache,
    checkpoints: dependencies.checkpoints,
    diagnostics: (project, profile) => runDiagnostics(project, profile),
    install: async (project, profile, context) => withProjectMutationGuard(project.root, () => repairProjectDependencies(project, context)),
    businessBuild: async (project, profile, context) => {
      if (profile.standalonePackage) return { skipped: true, reason: '独立打包脚本会构建应用前后端' }
      if (project.electronNative && !profile.buildCommand) return { skipped: true, reason: '原生 Electron 应用无需前端构建' }
      if (profile.packager === 'nsis' && profile.targetPlatform === 'win') return { skipped: true, delegatedTo: 'nsis' }
      const parsed = parseFrontendBuildCommand(profile.buildCommand)
      // 通用页面构建也校验输出参数，避免通过 --dest 或 --outDir 写到项目范围外。
      assertWorkspaceBuildOutput(project.root, parsed.extraArgs)
      const command = createPackageCommand(parsed.packageManager, parsed.script)
      const args = parsed.extraArgs.length ? [...command.args, '--', ...parsed.extraArgs] : command.args
      return withProjectMutationGuard(project.root, () => (
        runCommandStep(command.command, args, { cwd: project.root, signal: context.signal, onLog: context.onLog, onChild: context.onChild })
      ))
    },
    packageBuild: async (project, profile, context) => {
      if (profile.packageDesktop === false || (!profile.standalonePackage && project.projectKind !== 'desktop')) return { artifacts: [], skipped: true }
      if (profile.packager === 'nsis' && profile.targetPlatform === 'win') {
        const skips = profile.skipPlan || context.skipPlan || {}
        const result = await runNsisBuild(profile.buildAction || 'installer', { ...profile.nsisConfig, projectRoot: getSourceProjectRoot(project.root) }, getWindow, {
          ...context,
          // 流水线自行展示步骤结果，避免通用完成弹窗阻塞后续校验。
          showResultDialog: false,
          skipFrontend: Boolean(skips.skipFrontend),
          cachedVueDist: skips.cache?.vueDistPath,
          skipApplicationArchive: Boolean(skips.skipApplicationArchive),
          cachedAppArchive: skips.cache?.appArchivePath,
          // 缓存同时记录本次构建输入的源码摘要，防止后续源码变化仍命中旧产物。
          onPersistCache: async ({ appArchive, vueDist }) => {
            if (!cache || !project.id) return
            const previous = skips.cache || {}
            const appArchivePath = appArchive ? await cache.saveFile(project.id, 'app.7z', appArchive) : previous.appArchivePath || ''
            const vueDistPath = vueDist && fs.existsSync(vueDist)
              ? await cache.saveDirectory(project.id, 'vue-dist', vueDist)
              : previous.vueDistPath || ''
            await cache.write(project.id, {
              sourceFingerprint: project.fingerprint,
              sourceContentFingerprint: profile.sourceContentFingerprint,
              buildCommand: profile.buildCommand,
              productName: profile.nsisConfig?.productName || '',
              version: profile.version || profile.nsisConfig?.version || '',
              updateFeedUrl: profile.nsisConfig?.updateFeedUrl || '',
              appIcon: profile.nsisConfig?.appIcon || '',
              windowsRuntime: profile.nsisConfig?.windowsRuntime || 'current',
              windowsArch: profile.nsisConfig?.windowsArch || 'x64',
              appArchivePath,
              vueDistPath
            })
          }
        })
        return {
          artifacts: profile.buildAction === 'resources' ? [] : [result.outputPath],
          metadataPath: result.updateMetadataPath || '',
          outputDirectory: path.dirname(result.outputPath),
          appArchivePath: result.appArchivePath || ''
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
    sign: async (project, profile, context) => {
      if (profile.buildAction === 'resources') return { skipped: true, reason: '仅生成资源，跳过签名' }
      const packageStep = context.previousSteps.find((step) => step.id === 'package-build')
      const artifactPaths = packageStep?.output?.artifacts || []
      if (!artifactPaths.length) return { skipped: true, reason: '没有安装包可签名' }
      const results = []
      for (const artifactPath of artifactPaths) {
        const existing = await inspectArtifactSignature(artifactPath, profile.targetPlatform)
        if (existing.status === 'signed') {
          results.push({ path: artifactPath, skipped: true, reason: 'already-signed', ...existing })
          continue
        }
        const signed = await signArtifact(artifactPath, {
          platform: profile.targetPlatform,
          certificateFile: profile.nsisConfig?.signCertificatePath,
          timestampUrl: profile.nsisConfig?.signTimestampUrl,
          signal: context.signal,
          onLog: context.onLog
        })
        if (signed.skipped && profile.signaturePolicy === 'blocked') {
          throw new Error(signed.message || '未配置代码签名证书，当前签名策略为阻断')
        }
        if (!signed.skipped && profile.targetPlatform === 'win' && packageStep?.output?.metadataPath) {
          packageStep.output.metadataPath = await writeWindowsUpdateMetadata(artifactPath, profile.version || profile.nsisConfig?.version, project.root)
        }
        results.push({ path: artifactPath, ...signed })
      }
      return { results, skipped: results.every((item) => item.skipped), reason: results[0]?.reason }
    },
    // 旧检查点里可能还有 installer-smoke；新构建已去掉该步，这里不再解压或启动程序。
    smoke: async () => ({ skipped: true, reason: '已取消安装包冒烟，避免弹出窗口' }),
    validate: async (project, profile, context) => {
      const artifacts = []
      const packageStep = context.previousSteps.find((step) => step.id === 'package-build')
      const artifactPaths = profile.artifactPaths?.length > 0 ? profile.artifactPaths : packageStep?.output?.artifacts || []
      const metadataPath = profile.metadataPath || packageStep?.output?.metadataPath || ''
      const outputRoot = getProjectOutputRoot(project.root)
      if (profile.metadataPath) assertPathInside(outputRoot, profile.metadataPath, '元数据路径')
      if (profile.buildAction !== 'resources' && profile.packageDesktop !== false && artifactPaths.length === 0) {
        return {
          status: 'blocked',
          issues: ['构建流程没有返回安装包产物，请查看“桌面安装包构建”步骤日志'],
          searchedDirectories: packageStep?.output?.searchedDirectories || [],
          artifacts: []
        }
      }
      for (const artifactPath of artifactPaths) {
        if (profile.artifactPaths?.length > 0) assertPathInside(outputRoot, artifactPath, '产物路径')
        const digest = await calculateArtifactDigests(artifactPath)
        const signature = await inspectArtifactSignature(artifactPath, profile.targetPlatform)
        let metadata = null
        if (metadataPath) {
          metadata = await validateUpdateMetadata(metadataPath, artifactPath, {
            platform: profile.targetPlatform,
            version: profile.nsisConfig?.version || profile.version
          })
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
  // 首次、重试和队列沿用已校验的执行目录，单独调用内部服务仍保留隔离。
  for (const name of ['diagnostics', 'install', 'businessBuild', 'packageBuild']) {
    const service = services[name]
    services[name] = (project, profile, context = {}) => withProjectWorkspace(project.root, (root) => service({ ...project, root }, profile, context), {
      signal: context.signal,
      onProgress: (progress) => context.onLog?.(progress.message)
    })
  }
  return services
}

// 构建前按需注入并重新识别项目；注入产生的 Git 改动由任务统一清理。
async function withPreparedBuildProject (sourceProject, allowTemporaryInjection, callback, options) {
  return withCommittedBuildProject(sourceProject.root, async (root) => {
    let injectionSession = { injected: [], pathPatches: [], createdDirectories: [] }
    try {
      if (allowTemporaryInjection && !sourceProject.electronNative) {
        const inspection = await inspectProjectInjection(root)
        if (sourceProject.packager !== 'nsis' || inspection.missing.some((file) => file.startsWith('electron/'))) {
          injectionSession = await injectProjectFiles(root, { useVue3: detectUseVue3Header(root) })
        }
      }
      const detected = await detectProject(root) || sourceProject
      return await callback({ ...detected, id: sourceProject.id, root: sourceProject.root, fingerprint: sourceProject.fingerprint })
    } finally {
      await cleanupInjectedFiles(root, injectionSession)
    }
  }, { ...options, cleanupOnFinish: true })
}

// 注册构建前预检以及首次、重试和继续构建入口。
const registerBuildHandlers = (handle, context) => {
  const orchestrator = context.orchestrator

  // 复用正式构建的校验，只读取已授权项目的状态，不登记任务或注入文件。
  handle('workbench:check-build-workspace', async (_event, payload) => {
    const project = assertAuthorizedProject(readIpcObject(payload, '项目'), context.selectedProjectRoots)
    return withCommittedBuildProject(project.root, () => true)
  })

  // 在已授权且 Git 工作区干净的项目目录启动构建。
  handle('workbench:start-build', async (event, payload) => {
    const request = readIpcObject(payload, '构建请求')
    let project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const task = await context.taskRegistry.begin({
      kind: 'build',
      projectId: project.id,
      platform: request.profile?.targetPlatform || '',
      label: request.profile?.buildAction === 'resources' ? '生成 NSIS 资源' : '生成安装包'
    })
    const onPreparationProgress = createBuildPreparationReporter(context, task)
    try {
      const sourceProject = await detectProject(project.root) || project
      let profile
      const result = await withPreparedBuildProject(sourceProject, request.allowTemporaryInjection && request.profile?.standalonePackage !== true, async (preparedProject) => {
        project = preparedProject
        profile = sanitizeBuildProfile(project, request.profile)
        return orchestrator.start({ project, profile, buildId: task.id }, (buildEvent) => {
          if (buildEvent.status === 'progress') {
            // 持久化真实打包进度，避免任务中心在整个打包期间一直停留在“启动”。
            void context.taskRegistry.setStage(task.id, buildEvent.stage, buildEvent.progress)
          }
          context.sendEvent('workbench-build-event', createTaskEvent({
            ...buildEvent,
            taskId: task.id,
            type: buildEvent.status === 'log' ? 'log' : 'status',
            message: buildEvent.message
          }))
          if (buildEvent.status === 'log') void context.taskRegistry.log(task.id, buildEvent.message)
        }, task.signal)
      }, { signal: task.signal, onProgress: onPreparationProgress })
      if (result.status === 'success' && context.buildSnapshots) {
        const artifactPaths = result.steps?.find((step) => step.id === 'package-build')?.output?.artifacts || []
        await context.buildSnapshots.create(project, profile, artifactPaths).catch((error) => {
          context.sendEvent('workbench-build-event', createTaskEvent({ taskId: task.id, type: 'log', status: 'log', message: `构建快照保存失败：${error.message}` }))
        })
      }
      await context.taskRegistry.complete(task.id, result.status === 'cancelled' ? 'cancelled' : result.status === 'failed' ? 'failed' : 'success', result.error?.message)
      return { ...result, taskId: task.id }
    } catch (error) {
      await context.taskRegistry.complete(task.id, error?.code === 'build-cancelled' ? 'cancelled' : 'failed', error instanceof Error ? error.message : String(error))
      throw error
    }
  })

  // 重试仍需授权项目并登记任务，保证互斥、取消和任务历史与首次构建一致。
  handle('workbench:retry-build', async (event, payload, stepId) => {
    const request = typeof payload === 'object' && payload?.buildId ? payload : { buildId: payload, stepId }
    const record = await context.history.get(request.buildId, request.projectId)
    if (!record?.request?.project) throw new Error('找不到要重试的构建记录')
    const authorizedProject = assertAuthorizedProject(record.request.project, context.selectedProjectRoots)
    const project = await detectProject(authorizedProject.root) || authorizedProject
    context.selectedProjectRoots.set(path.resolve(project.root), project)
    const task = await context.taskRegistry.begin({ id: record.id, kind: 'build', projectId: project.id, platform: record.platform, label: '重试构建' })
    try {
      // 重试重新检查当前工作区，避免在有上次残留时开始构建。
      const result = await withPreparedBuildProject(project, record.request.project.packager === 'nsis', () => orchestrator.retry(record.id, request.stepId, (buildEvent) => {
        context.sendEvent('workbench-build-event', createTaskEvent({ ...buildEvent, taskId: task.id, type: buildEvent.status === 'log' ? 'log' : 'status', message: buildEvent.message }))
        if (buildEvent.status === 'log') void context.taskRegistry.log(task.id, buildEvent.message)
        if (buildEvent.status === 'progress') void context.taskRegistry.setStage(task.id, buildEvent.stage, buildEvent.progress)
      }, project.id, task.signal), { signal: task.signal, onProgress: createBuildPreparationReporter(context, task) })
      await context.taskRegistry.complete(task.id, result.status, result.error?.message)
      return { ...result, taskId: task.id }
    } catch (error) {
      await context.taskRegistry.complete(task.id, error?.code === 'build-cancelled' ? 'cancelled' : 'failed', error instanceof Error ? error.message : String(error))
      throw error
    }
  })

  handle('workbench:cancel-build', async (event, payload) => {
    const buildId = typeof payload === 'string' ? payload : readIpcObject(payload || { buildId: '' }).buildId
    const cancelled = orchestrator.cancel(buildId)
    const preparationCancelled = context.taskRegistry.cancel(buildId)
    return cancelled || preparationCancelled
  })

  // 返回异常中断、失败或取消后仍可核验的构建检查点。
  handle('workbench:list-interrupted-builds', async () => {
    await context.checkpointRecoveryPromise
    return context.checkpoints.listInterrupted()
  })

  // 使用当前项目与构建参数继续指定检查点。
  handle('workbench:resume-build', async (event, payload) => {
    const request = readIpcObject(payload || {}, '恢复构建')
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const project = await detectProject(authorizedProject.root) || authorizedProject
    context.selectedProjectRoots.set(path.resolve(project.root), project)
    const checkpoint = await context.checkpoints.get(String(request.buildId || ''))
    if (!checkpoint) throw new Error('没有找到构建检查点')
    const task = await context.taskRegistry.begin({ id: checkpoint.id, kind: 'build', projectId: project.id, platform: request.profile?.targetPlatform || '', label: '继续构建' })
    try {
      // 中断后继续前先复核工作区；独立安装包沿用上次确认的版本和 Windows 通道。
      const previousProfile = checkpoint.request?.profile
      const resumeProfile = previousProfile?.standalonePackage ? previousProfile : request.profile || {}
      const result = await withPreparedBuildProject(project, !resumeProfile.standalonePackage && checkpoint.request?.project?.packager === 'nsis', (preparedProject) => {
        const profile = sanitizeBuildProfile(preparedProject, resumeProfile)
        return orchestrator.resume(checkpoint.id, { project: preparedProject, profile }, request.stepId || '', (buildEvent) => {
          context.sendEvent('workbench-build-event', createTaskEvent({ ...buildEvent, taskId: task.id, type: buildEvent.status === 'log' ? 'log' : 'status', message: buildEvent.message }))
          if (buildEvent.status === 'log') void context.taskRegistry.log(task.id, buildEvent.message)
        }, task.signal)
      }, { signal: task.signal, onProgress: createBuildPreparationReporter(context, task) })
      await context.taskRegistry.complete(task.id, result.status === 'success' ? 'success' : result.status, result.error?.message)
      return { ...result, taskId: task.id }
    } catch (error) {
      await context.taskRegistry.complete(task.id, error?.code === 'build-cancelled' ? 'cancelled' : 'failed', error instanceof Error ? error.message : String(error))
      throw error
    }
  })

  // 清理用户明确选择的构建检查点。
  handle('workbench:clear-interrupted-build', async (event, payload) => {
    const request = typeof payload === 'string' ? { buildId: payload } : readIpcObject(payload || {}, '清理构建检查点')
    return context.checkpoints.clear(String(request.buildId || ''))
  })
}

module.exports = {
  createOrchestratorServices,
  registerBuildHandlers
}
