const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { createBuildOrchestrator } = require('./build-orchestrator')
const { createProjectBuildQueue } = require('./project-build-queue')
const { createCheckpointStore } = require('./build-checkpoints')

function createHistory () {
  const records = []
  return {
    records,
    save: async (record) => {
      records.push(JSON.parse(JSON.stringify(record)))
      return record
    },
    list: async () => records.filter((item) => item.status === 'success').reverse(),
    get: async (id) => records.find((item) => item.id === id) || null
  }
}

function createServices (overrides = {}) {
  const calls = []
  return {
    calls,
    history: overrides.history || createHistory(),
    cache: overrides.cache,
    diagnostics: async () => ({ status: 'passed', items: [] }),
    install: async () => { calls.push('install'); return { ok: true } },
    businessBuild: async () => { calls.push('businessBuild'); return { ok: true } },
    packageBuild: async () => { calls.push('packageBuild'); return { artifacts: ['a.exe'], metadataPath: 'latest.yml' } },
    sign: async () => { calls.push('sign'); return { skipped: true, reason: 'no-certificate' } },
    validate: async () => { calls.push('validate'); return { status: 'passed', artifacts: [] } },
    ...overrides
  }
}

// 验证构建流程、重试时依赖恢复及取消状态。
const main = async () => {
  const firstServices = createServices()
  const first = await createBuildOrchestrator(firstServices).start({
    project: { id: 'demo', fingerprint: 'aaa' },
    profile: { targetPlatform: 'win', packager: 'nsis' }
  })
  assert.strictEqual(first.status, 'success')
  assert.deepStrictEqual(first.steps.map((step) => step.id), [
    'diagnostics', 'dependencies', 'business-build', 'package-build', 'code-sign', 'artifact-validation'
  ])
  assert.ok(firstServices.calls.includes('packageBuild'))

  const skipServices = createServices({
    cache: {
      read: async () => ({ sourceFingerprint: 'aaa', buildCommand: 'npm run build', productName: '', appIcon: '', appArchivePath: '', vueDistPath: '' })
    }
  })
  const skipped = await createBuildOrchestrator(skipServices).start({
    project: { id: 'demo', fingerprint: 'aaa' },
    profile: { targetPlatform: 'win', packager: 'nsis' }
  })
  assert.strictEqual(skipped.steps.find((step) => step.id === 'dependencies').status, 'success')
  assert.notStrictEqual(skipped.steps.find((step) => step.id === 'business-build').output.skipped, true, '没有源码摘要的旧缓存须重新构建')
  assert.ok(skipServices.calls.includes('install'))
  assert.ok(skipServices.calls.includes('packageBuild'))

  const history = createHistory()
  const failing = createServices({
    history,
    packageBuild: async () => { throw new Error('打包失败') }
  })
  const failed = await createBuildOrchestrator(failing).start({
    project: { id: 'demo', fingerprint: 'bbb' },
    profile: { targetPlatform: 'win' }
  })
  assert.strictEqual(failed.status, 'failed')
  assert.strictEqual(failed.failedStepId, 'package-build')
  assert.strictEqual(failed.steps.find((step) => step.id === 'code-sign').status, 'skipped')

  const retrying = createServices({ history })
  const retried = await createBuildOrchestrator(retrying).retry(failed.id, 'package-build')
  assert.strictEqual(retried.status, 'success')
  assert.strictEqual(retried.steps.find((step) => step.id === 'package-build').status, 'success')
  assert.strictEqual(retried.steps.find((step) => step.id === 'dependencies').attempts, 2, '重试打包前须重新确认已撤回的依赖')
  assert.strictEqual(retried.steps.find((step) => step.id === 'business-build').attempts, 2, '新副本需要重新生成页面产物，不能依赖已删除的上次副本')

  // 重试时依赖准备失败必须停止后续打包，不能复用上次成功的依赖状态。
  const repairFailed = await createBuildOrchestrator(createServices({
    history: { get: async () => JSON.parse(JSON.stringify(failed)), save: async () => {} },
    install: async () => { throw new Error('依赖准备失败') }
  })).retry(failed.id, 'package-build')
  assert.strictEqual(repairFailed.status, 'failed')
  assert.strictEqual(repairFailed.failedStepId, 'dependencies')
  assert.strictEqual(repairFailed.steps.find((step) => step.id === 'package-build').attempts, 1)

  // 继续中断的打包步骤重新准备依赖和页面产物。
  const checkpoint = JSON.parse(JSON.stringify({ ...failed, status: 'interrupted' }))
  const resumed = await createBuildOrchestrator(createServices({
    checkpoints: { get: async () => checkpoint, save: async () => {} }
  })).resume(failed.id, {
    project: { id: 'demo', fingerprint: 'bbb' },
    profile: { targetPlatform: 'win' }
  }, 'package-build')
  assert.strictEqual(resumed.status, 'success')
  assert.strictEqual(resumed.steps.find((step) => step.id === 'dependencies').attempts, 2)
  assert.strictEqual(resumed.steps.find((step) => step.id === 'business-build').attempts, 2)

  // 已生成安装包后仅重试签名时，无需再次准备构建依赖。
  const signHistory = createHistory()
  const signFailed = await createBuildOrchestrator(createServices({
    history: signHistory,
    sign: async () => { throw new Error('签名失败') }
  })).start({
    project: { id: 'demo', fingerprint: 'ddd' },
    profile: { targetPlatform: 'win' }
  })
  const signRetried = await createBuildOrchestrator(createServices({ history: signHistory })).retry(signFailed.id, 'code-sign')
  assert.strictEqual(signRetried.status, 'success')
  assert.strictEqual(signRetried.steps.find((step) => step.id === 'dependencies').attempts, 1)
  assert.strictEqual(signRetried.steps.find((step) => step.id === 'package-build').attempts, 1)

  const cancellableServices = createServices()
  cancellableServices.install = async (_project, _profile, context) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve({ ok: true }), 5000)
    context.signal.addEventListener('abort', () => {
      clearTimeout(timer)
      const error = new Error('cancelled')
      error.code = 'build-cancelled'
      reject(error)
    })
  })
  const cancellable = createBuildOrchestrator(cancellableServices)
  let buildId = ''
  const pending = cancellable.start({
    project: { id: 'demo', fingerprint: 'ccc' },
    profile: { targetPlatform: 'win' }
  }, (event) => { buildId = event.buildId || buildId })
  await new Promise((resolve) => setTimeout(resolve, 30))
  assert.ok(cancellable.cancel(buildId))
  const cancelled = await pending
  assert.strictEqual(cancelled.status, 'cancelled')

  // 编排器返回失败记录时，队列必须保留失败状态和原因，允许用户重试。
  let queueBuildFails = true
  const buildQueue = createProjectBuildQueue({
    // 使用真实编排结果验证队列边界，避免仅抛异常覆盖不到失败记录。
    runner: async () => createBuildOrchestrator(createServices({
      packageBuild: async () => {
        if (queueBuildFails) throw new Error('模拟磁盘空间不足')
        return { artifacts: [] }
      }
    })).start({ project: { id: 'queue-demo' }, profile: { targetPlatform: 'win' } })
  })
  const queued = buildQueue.enqueue({ projectId: 'queue-demo' })
  const queueFailed = await queued.done
  assert.strictEqual(queueFailed.status, 'failed')
  assert.strictEqual(queueFailed.error, '模拟磁盘空间不足')
  assert.strictEqual(buildQueue.summary().failed, 1)
  queueBuildFails = false
  assert.strictEqual((await buildQueue.retry(queued.id).done).status, 'success')

  // 编排器直接返回取消记录时，队列不能误报成功。
  const cancelledQueue = createProjectBuildQueue({ runner: async () => ({ status: 'cancelled' }) })
  assert.strictEqual((await cancelledQueue.enqueue({ projectId: 'queue-demo' }).done).status, 'cancelled')

  // 队列取消必须传入正在执行的编排器，防止取消后继续打包和签名。
  let releaseQueuedInstall
  let queuedInstallStarted
  let queuedBuildSignal
  const queuedInstallReady = new Promise((resolve) => { queuedInstallStarted = resolve })
  const queuedServices = createServices({
    // 明确等待依赖阶段就绪后取消，避免依赖固定延时判断时序。
    install: async (_project, _profile, context) => {
      queuedBuildSignal = context.signal
      queuedInstallStarted()
      await new Promise((resolve) => { releaseQueuedInstall = resolve })
      return { ok: true }
    }
  })
  const queuedOrchestrator = createBuildOrchestrator(queuedServices)
  const activeQueue = createProjectBuildQueue({
    runner: async (_task, context) => queuedOrchestrator.start({
      project: { id: 'cancel-queue-demo' }, profile: { targetPlatform: 'win' }
    }, undefined, context.signal)
  })
  const activeQueued = activeQueue.enqueue({ projectId: 'cancel-queue-demo' })
  await queuedInstallReady
  assert.strictEqual(activeQueue.cancel(activeQueued.id), true)
  releaseQueuedInstall()
  assert.strictEqual((await activeQueued.done).status, 'cancelled')
  assert.strictEqual(queuedBuildSignal.aborted, true, '队列取消必须同步中止构建信号')
  assert.deepStrictEqual(queuedServices.calls, [], '取消后不能执行业务构建或打包')

  // 单个截断 JSON 不能阻断其他检查点恢复，并保留损坏文件供排查。
  const checkpointRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'checkpoint-corruption-'))
  try {
    const store = createCheckpointStore(checkpointRoot)
    await store.save({ id: 'valid-running', status: 'running', request: { project: { id: 'demo' } } })
    await store.save({ id: 'valid-failed', status: 'failed', request: { project: { id: 'demo' } } })
    const corruptPath = path.join(store.root, 'truncated.json')
    await fsp.writeFile(corruptPath, '{"id":')
    const recovered = await store.recover()
    assert.deepStrictEqual(recovered.map((item) => item.id), ['valid-running'])
    assert.strictEqual((await store.get('valid-running')).status, 'interrupted')
    assert.deepStrictEqual((await store.listInterrupted()).map((item) => item.id).sort(), ['valid-failed', 'valid-running'])
    assert.strictEqual(await fsp.readFile(corruptPath, 'utf8'), '{"id":')
  } finally {
    await fsp.rm(checkpointRoot, { recursive: true, force: true })
  }

  // 只修改源码时仍须重新构建，不能仅按 package.json 指纹复用旧产物。
  const sourceRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'source-cache-'))
  try {
    const sourcePath = path.join(sourceRoot, 'main.js')
    await fsp.writeFile(sourcePath, 'first')
    let sourceCache = null
    const cacheServices = createServices({
      cache: { read: async () => sourceCache },
      // 保存编排器计算的输入摘要，模拟真实缓存持久化边界。
      packageBuild: async (project, profile) => {
        await fsp.mkdir(path.join(sourceRoot, 'dist'), { recursive: true })
        await fsp.writeFile(path.join(sourceRoot, 'dist', 'index.html'), 'generated-output')
        await fsp.mkdir(path.join(sourceRoot, 'release'), { recursive: true })
        await fsp.writeFile(path.join(sourceRoot, 'release', 'artifact.txt'), 'packaged-output')
        sourceCache = { sourceFingerprint: project.fingerprint, sourceContentFingerprint: profile.sourceContentFingerprint, buildCommand: 'npm run build' }
        return { artifacts: [] }
      }
    })
    const cacheOrchestrator = createBuildOrchestrator(cacheServices)
    const sourceRequest = { project: { id: 'source-demo', root: sourceRoot, fingerprint: 'same-package', outputDirectories: { business: ['dist'], package: ['release'] } }, profile: { packager: 'nsis', targetPlatform: 'win' } }
    await cacheOrchestrator.start(sourceRequest)
    const reused = await cacheOrchestrator.start(sourceRequest)
    assert.strictEqual(reused.request.profile.skipPlan.skipBusinessBuild, true)
    await fsp.writeFile(sourcePath, 'second')
    const edited = await cacheOrchestrator.start(sourceRequest)
    assert.strictEqual(edited.request.profile.skipPlan.skipBusinessBuild, false, '源码修改后禁止复用旧前端缓存')
    const checkpointServices = createServices({ packageBuild: async () => { throw new Error('模拟中断') } })
    const interrupted = await createBuildOrchestrator(checkpointServices).start(sourceRequest)
    // 重试前读取源码时也必须响应任务取消，不能继续执行后续打包。
    const retryAbort = new AbortController()
    retryAbort.abort()
    await assert.rejects(createBuildOrchestrator(checkpointServices).retry(interrupted.id, 'package-build', undefined, '', retryAbort.signal), { code: 'build-cancelled' })
    const resumeOrchestrator = createBuildOrchestrator(createServices({ checkpoints: { get: async () => interrupted, save: async () => {} } }))
    assert.strictEqual((await resumeOrchestrator.resume(interrupted.id, sourceRequest, 'package-build')).status, 'success')
    await fsp.writeFile(sourcePath, 'third')
    await assert.rejects(resumeOrchestrator.resume(interrupted.id, sourceRequest, 'package-build'), /源码或构建参数已经变化/)
    await assert.rejects(createBuildOrchestrator(checkpointServices).retry(interrupted.id, 'package-build'), /源码.*变化/)

  } finally {
    await fsp.rm(sourceRoot, { recursive: true, force: true })
  }

  console.log('build-orchestrator.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
