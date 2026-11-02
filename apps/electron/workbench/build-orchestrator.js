const crypto = require('node:crypto')
const { createSourceContentFingerprint, decideBuildSkips } = require('./build-cache')
const { sanitizeLogLine } = require('./diagnostic-report')
const { canResumeCheckpoint, createRequestDigest } = require('./build-checkpoints')
const { getProjectExecutionRoot } = require('./project-workspace')

const stepDefinitions = [
  { id: 'diagnostics', title: '构建前诊断', service: 'diagnostics' },
  { id: 'dependencies', title: '依赖检查', service: 'install' },
  { id: 'business-build', title: '业务项目构建', service: 'businessBuild' },
  { id: 'package-build', title: '桌面安装包构建', service: 'packageBuild' },
  { id: 'code-sign', title: '代码签名', service: 'sign' },
  { id: 'artifact-validation', title: '产物与元数据验证', service: 'validate' }
]

// 创建标准构建步骤状态。
function createSteps () {
  return stepDefinitions.map((definition) => ({
    ...definition,
    status: 'pending',
    attempts: 0,
    startedAt: '',
    endedAt: '',
    durationMs: 0,
    output: null,
    logs: [],
    error: null
  }))
}

// 将错误转换为可跨 IPC 传递的结构。
function serializeError (error, stepId = '') {
  return {
    code: error?.code || 'build-step-failed',
    message: error instanceof Error ? error.message : String(error),
    stepId,
    details: error?.commandResult || null
  }
}

// 创建可启动、取消和从失败步骤重试的构建编排器。
const createBuildOrchestrator = (services) => {
  const records = new Map()
  const controllers = new Map()

  // 保存当前构建检查点，未配置检查点服务时保持原有构建流程。
  async function saveCheckpoint (record) {
    if (!services.checkpoints) return
    await services.checkpoints.save({ ...record, requestDigest: record.requestDigest || createRequestDigest(record.request) })
  }

  // 发送单个步骤的最新状态。
  function emitStep (record, step, onEvent) {
    const message = step.status === 'cancelled' ? '构建已取消' : step.error?.message || step.title
    onEvent?.({ buildId: record.id, stepId: step.id, status: step.status, message, startedAt: step.startedAt, endedAt: step.endedAt, durationMs: step.durationMs })
  }

  // 从指定步骤索引开始执行构建，并接收队列等调用方的取消信号。
  const execute = async (record, startIndex, onEvent, signal) => {
    if (controllers.has(record.id)) throw new Error('该构建正在执行，请等待完成后再重试')
    const controller = new AbortController()
    controllers.set(record.id, controller)
    // 取消排队任务时同步中止当前步骤，具体构建服务负责终止其子进程。
    const abort = () => controller.abort()
    if (signal?.aborted) abort()
    else signal?.addEventListener('abort', abort, { once: true })
    try {
      record.status = 'running'
      record.failedStepId = ''
      record.error = null
      record.endedAt = ''
      await saveCheckpoint(record)

      const dependencyIndex = record.steps.findIndex((step) => step.id === 'dependencies')
      const packageIndex = record.steps.findIndex((step) => step.id === 'package-build')
      // 新副本重试构建时重新准备依赖及页面产物；仅签名或校验时无需重建。
      const recheckDependencies = dependencyIndex >= 0 && startIndex > dependencyIndex && startIndex <= packageIndex
      const executionStartIndex = recheckDependencies ? dependencyIndex : startIndex

      for (let index = executionStartIndex; index < record.steps.length; index += 1) {
        const step = record.steps[index]
        // 上次副本已清理，打包前的业务构建必须重新执行，不能沿用成功标记。
        if (index > dependencyIndex && index < startIndex && step.status === 'success' && step.id !== 'business-build') continue
        if (controller.signal.aborted) {
          step.status = 'cancelled'
          record.status = 'cancelled'
          emitStep(record, step, onEvent)
          break
        }
        step.status = 'running'
        step.attempts += 1
        step.startedAt = new Date().toISOString()
        step.endedAt = ''
        step.error = null
        emitStep(record, step, onEvent)
        const startedAt = Date.now()
        try {
          const skipReason = startIndex === 0 ? record.skipPlan?.[step.id] : ''
          if (skipReason) {
            step.output = { skipped: true, reason: skipReason }
            step.logs.push(`已跳过：${skipReason}`)
            onEvent?.({ buildId: record.id, stepId: step.id, status: 'log', message: `已跳过：${skipReason}` })
            step.status = 'success'
          } else {
            const service = services[step.service]
            if (typeof service !== 'function') throw new Error(`缺少构建服务：${step.service}`)
            step.output = await service(record.request.project, record.request.profile, {
              buildId: record.id,
              signal: controller.signal,
              previousSteps: record.steps,
              skipPlan: record.skipPlan,
              onChild: (child) => onEvent?.({ buildId: record.id, stepId: step.id, status: 'process', message: String(child?.pid || ''), pid: child?.pid }),
              // 将具体打包器上报的阶段和百分比转换为统一构建事件。
              onProgress: (progress) => onEvent?.({
                buildId: record.id,
                stepId: step.id,
                status: 'progress',
                message: String(progress?.message || ''),
                stage: String(progress?.stage || step.title),
                progress: Number(progress?.percent || 0)
              }),
              onLog: (log) => {
                const message = sanitizeLogLine(typeof log === 'string' ? log : log.text)
                step.logs.push(message)
                onEvent?.({ buildId: record.id, stepId: step.id, status: 'log', message })
              }
            })
            if (step.id === 'diagnostics' && step.output?.status === 'blocked') {
              const error = new Error('构建前诊断存在阻断项')
              error.code = 'diagnostics-blocked'
              throw error
            }
            if (step.id === 'artifact-validation' && step.output?.status === 'blocked') {
              const error = new Error(step.output.issues?.join('；') || '产物或更新元数据验证未通过')
              error.code = 'artifact-validation-blocked'
              throw error
            }
            if (step.output?.skipped) step.logs.push(`已跳过：${step.output.reason || step.title}`)
            step.status = 'success'
          }
          if (controller.signal.aborted) throw new Error('构建已取消')
        } catch (error) {
          step.status = controller.signal.aborted ? 'cancelled' : 'failed'
          if (step.status === 'cancelled') {
            step.error = null
            record.status = 'cancelled'
            record.failedStepId = ''
            record.error = null
          } else {
            step.error = serializeError(error, step.id)
            record.status = 'failed'
            record.failedStepId = step.id
            record.error = step.error
          }
          for (let next = index + 1; next < record.steps.length; next += 1) record.steps[next].status = 'skipped'
        } finally {
          step.endedAt = new Date().toISOString()
          step.durationMs = Date.now() - startedAt
          emitStep(record, step, onEvent)
          await saveCheckpoint(record)
        }
        if (step.status !== 'success') break
      }

      if (record.steps.every((step) => step.status === 'success')) record.status = 'success'
      record.endedAt = new Date().toISOString()
      record.durationMs = Date.parse(record.endedAt) - Date.parse(record.startedAt)
      await saveCheckpoint(record)
      await services.history?.save(record)
      return record
    } finally {
      signal?.removeEventListener('abort', abort)
      controllers.delete(record.id)
    }
  }

  // 启动一条新的构建记录，可由调用方的取消信号中止。
  async function start (request, onEvent, signal) {
    const cacheEntry = request.project?.id && services.cache ? await services.cache.read(request.project.id) : null
    const projectRoot = request.project?.root
    const sourceContentFingerprint = await createSourceContentFingerprint(projectRoot ? getProjectExecutionRoot(projectRoot) : projectRoot, signal, request.project?.outputDirectories)
    const profile = { ...request.profile, sourceContentFingerprint }
    const skips = decideBuildSkips(request.project, profile, cacheEntry)
    const skipPlan = {
      dependencies: skips.skipDependencies ? '源码指纹未变化' : '',
      'business-build': skips.skipBusinessBuild ? '源码指纹未变化' : ''
    }
    const record = {
      id: request.buildId || crypto.randomUUID(),
      projectId: request.project?.id || '',
      projectFingerprint: request.project?.fingerprint || '',
      platform: request.profile?.targetPlatform || '',
      request: {
        project: request.project,
        profile: { ...profile, skipPlan: skips }
      },
      requestDigest: createRequestDigest({ ...request, profile }),
      skipPlan,
      status: 'pending',
      startedAt: new Date().toISOString(),
      endedAt: '',
      durationMs: 0,
      failedStepId: '',
      error: null,
      steps: createSteps()
    }
    records.set(record.id, record)
    return execute(record, 0, onEvent, signal)
  }

  // 源码未变化时从指定失败步骤重试，避免混用不同源码的上游产物。
  async function retry (buildId, stepId, onEvent, projectId = '', signal) {
    let record = records.get(buildId)
    if (!record && services.history) {
      const saved = await services.history.get(buildId, projectId)
      if (saved?.request && Array.isArray(saved.steps)) {
        record = saved
        records.set(record.id, record)
      }
    }
    if (!record && services.checkpoints) {
      const saved = await services.checkpoints.get(buildId)
      if (saved?.request && Array.isArray(saved.steps)) {
        record = saved
        records.set(record.id, record)
      }
    }
    if (!record) throw new Error('找不到要重试的构建记录')
    if (controllers.has(buildId)) throw new Error('该构建正在执行，请等待完成后再重试')
    const startIndex = record.steps.findIndex((step) => step.id === stepId)
    if (startIndex < 0) throw new Error('找不到要重试的构建步骤')
    if (record.steps.slice(0, startIndex).some((step) => step.status !== 'success')) throw new Error('前置步骤尚未完成，请先重试失败的步骤')
    if (startIndex <= record.steps.findIndex((step) => step.id === 'package-build')) {
      const projectRoot = record.request?.project?.root
      const sourceContentFingerprint = await createSourceContentFingerprint(projectRoot ? getProjectExecutionRoot(projectRoot) : projectRoot, signal, record.request?.project?.outputDirectories)
      if (sourceContentFingerprint !== (record.request?.profile?.sourceContentFingerprint || '')) throw new Error('项目源码已经变化，请重新开始构建')
      record.skipPlan = {}
      if (record.request?.profile) {
        record.request.profile.skipPlan = { skipFrontend: false, skipApplicationArchive: false, cache: record.request.profile.skipPlan?.cache }
      }
    }
    for (let index = startIndex; index < record.steps.length; index += 1) {
      record.steps[index].status = 'pending'
      record.steps[index].output = null
      record.steps[index].error = null
      record.steps[index].logs = []
    }
    return execute(record, startIndex, onEvent, signal)
  }

  // 校验当前已授权项目的源码与配置后继续检查点，并传递取消信号。
  async function resume (buildId, request, stepId, onEvent, signal) {
    if (!services.checkpoints) throw new Error('当前没有启用构建检查点')
    const checkpoint = await services.checkpoints.get(buildId)
    if (!checkpoint) throw new Error('找不到要继续的构建检查点')
    const projectRoot = request.project?.root
    const sourceContentFingerprint = await createSourceContentFingerprint(projectRoot ? getProjectExecutionRoot(projectRoot) : projectRoot, signal, request.project?.outputDirectories)
    const profile = { ...request.profile, sourceContentFingerprint }
    const currentRequest = { ...request, profile }
    const validation = canResumeCheckpoint(checkpoint, currentRequest)
    if (!validation.allowed) throw new Error(`无法继续构建：${validation.reason}`)
    const defaultIndex = checkpoint.steps.findIndex((step) => step.status !== 'success')
    const startIndex = stepId ? checkpoint.steps.findIndex((step) => step.id === stepId) : defaultIndex
    if (startIndex < 0) throw new Error('构建检查点没有可继续的步骤')
    if (checkpoint.steps.slice(0, startIndex).some((step) => step.status !== 'success')) throw new Error('前置步骤尚未完成，不能跳过检查点步骤')
    const record = {
      ...checkpoint,
      request: { project: request.project, profile },
      requestDigest: createRequestDigest(currentRequest),
      status: 'interrupted'
    }
    for (let index = startIndex; index < record.steps.length; index += 1) {
      record.steps[index].status = 'pending'
      record.steps[index].output = null
      record.steps[index].error = null
      record.steps[index].logs = []
    }
    records.set(record.id, record)
    return execute(record, startIndex, onEvent, signal)
  }

  // 取消当前正在运行的构建。
  function cancel (buildId) {
    const controller = controllers.get(buildId)
    if (!controller) return false
    controller.abort()
    return true
  }

  // 中断全部正在执行的构建，并返回是否实际发起了取消。
  function cancelAll () {
    let cancelled = false
    for (const controller of controllers.values()) {
      controller.abort()
      cancelled = true
    }
    return cancelled
  }

  return { cancel, cancelAll, resume, retry, start }
}

module.exports = {
  createBuildOrchestrator,
  serializeError
}
