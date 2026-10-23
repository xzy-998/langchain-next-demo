const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { registerBuildHandlers, createOrchestratorServices } = require('./build-handlers')
const { detectProject } = require('../project-detector')
const { getProjectExecutionRoot, withProjectWorkspace } = require('../project-workspace')

// 验证真实 IPC 构建入口在首次、重试及恢复时都只修改副本，并保留原项目身份。
async function main () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'build-handler-isolation-'))
  const sourceConfig = "module.exports = { publicPath: '/business/' }\n"
  const sourceRouter = "import { createWebHistory } from 'vue-router'\nexport default createWebHistory('/business/')\n"
  let recordedRequest
  let outcome = 'failed'
  let controller
  const workspaces = []
  try {
    await fsp.mkdir(path.join(root, 'src', 'router'), { recursive: true })
    await fsp.mkdir(path.join(root, 'node_modules'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'), { recursive: true })
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ name: 'business', scripts: { build: 'node build.js' } }))
    await fsp.writeFile(path.join(root, 'vue.config.js'), sourceConfig)
    await fsp.writeFile(path.join(root, 'src', 'router', 'index.js'), sourceRouter)
    await fsp.writeFile(path.join(root, 'node_modules', 'original.txt'), 'original dependency')
    const project = await detectProject(root)
    const handlers = new Map()
    // 用编排边界观察实际执行目录；文件复制、项目识别、注入和清理均使用真实实现。
    const inspectWorkspace = async (request) => {
      const executionRoot = getProjectExecutionRoot(root)
      workspaces.push(executionRoot)
      assert.notEqual(executionRoot, root)
      assert.equal(request.project.root, root)
      assert.equal(request.project.id, project.id)
      assert.equal(request.project.projectKind, 'desktop')
      assert.equal(request.profile.packager, 'nsis')
      assert.equal(request.profile.projectRoot, root)
      assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), sourceConfig)
      assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), sourceRouter)
      assert.equal(await fsp.stat(path.join(root, 'electron')).catch(() => null), null)
      assert.equal(await fsp.stat(path.join(executionRoot, '.git')).catch(() => null), null)
      assert.match(await fsp.readFile(path.join(executionRoot, 'src', 'router', 'index.js'), 'utf8'), /createWebHashHistory/)
      await fsp.writeFile(path.join(executionRoot, 'node_modules', 'original.txt'), 'copy dependency changed')
      if (outcome !== 'failed') {
        await fsp.writeFile(path.join(root, 'vue.config.js'), '用户并发修改')
        await fsp.writeFile(path.join(root, 'package-lock.json'), '用户新锁文件')
        await fsp.writeFile(path.join(root, 'new.txt'), '用户新增')
        await fsp.rm(path.join(root, 'removed.txt'), { force: true })
        if (outcome === 'cancelled') controller.abort()
        throw Object.assign(new Error('模拟入口异常退出'), outcome === 'cancelled' ? { code: 'build-cancelled' } : {})
      }
      return { status: 'failed', error: { message: '模拟打包失败' } }
    }
    registerBuildHandlers((name, handler) => handlers.set(name, handler), {
      selectedProjectRoots: new Map([[root, project]]),
      sendEvent: () => {},
      taskRegistry: {
        // 每次任务使用独立取消信号，模拟第一次、重试和恢复各自的生命周期。
        begin: async (task) => {
          controller = new AbortController()
          return { ...task, id: task.id || 'build-test', signal: controller.signal }
        },
        setStage: async () => {}, log: async () => {}, complete: async () => {}
      },
      history: { get: async () => ({ id: 'build-test', request: recordedRequest, platform: 'win' }) },
      checkpoints: { get: async () => ({ id: 'build-test', request: recordedRequest }) },
      orchestrator: {
        start: async (request) => { recordedRequest = request; return inspectWorkspace(request) },
        retry: async () => inspectWorkspace(recordedRequest),
        resume: async (_id, request) => inspectWorkspace(request)
      }
    })
    const profile = { targetPlatform: 'win', packageDesktop: true, buildCommand: 'npm run build', nsisConfig: {} }
    await handlers.get('workbench:start-build')({}, { project, profile, allowTemporaryInjection: true })
    await handlers.get('workbench:retry-build')({}, { buildId: 'build-test', stepId: 'package-build' })
    await handlers.get('workbench:resume-build')({}, { buildId: 'build-test', project, profile, stepId: 'package-build' })
    assert.equal(new Set(workspaces).size, 3, '结束后重试必须新建副本')
    for (const workspace of workspaces) assert.equal(await fsp.stat(workspace).catch(() => null), null)
    assert.equal(await fsp.readFile(path.join(root, 'node_modules', 'original.txt'), 'utf8'), 'original dependency')
    const requests = [
      ['workbench:start-build', { project, profile, allowTemporaryInjection: true }],
      ['workbench:retry-build', { buildId: 'build-test', stepId: 'package-build' }],
      ['workbench:resume-build', { buildId: 'build-test', project, profile, stepId: 'package-build' }]
    ]
    // 三个 IPC 入口分别验证异常抛出和取消，用户并发编辑、新增、删除不得被清理回写。
    for (outcome of ['thrown', 'cancelled']) {
      for (const [channel, payload] of requests) {
        await fsp.writeFile(path.join(root, 'vue.config.js'), sourceConfig)
        await fsp.writeFile(path.join(root, 'removed.txt'), '待删除')
        await assert.rejects(handlers.get(channel)({}, payload), /模拟入口异常退出/)
        assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), '用户并发修改')
        assert.equal(await fsp.readFile(path.join(root, 'package-lock.json'), 'utf8'), '用户新锁文件')
        assert.equal(await fsp.readFile(path.join(root, 'new.txt'), 'utf8'), '用户新增')
        assert.equal(await fsp.stat(path.join(root, 'removed.txt')).catch(() => null), null)
        assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), sourceRouter)
        assert.equal(await fsp.stat(workspaces[workspaces.length - 1]).catch(() => null), null)
      }
    }
    await fsp.writeFile(path.join(root, 'vue.config.js'), sourceConfig)

    // 直接调用流水线服务时也必须隔离，NSIS 收到的身份路径仍为原项目。
    let nsisCalled = false
    const services = createOrchestratorServices(null, {
      buildNsis: async (_action, config) => {
        nsisCalled = true
        assert.equal(config.projectRoot, root)
        assert.notEqual(getProjectExecutionRoot(root), root)
        return { outputPath: path.join(os.tmpdir(), 'test-installer.exe') }
      }
    })
    await services.packageBuild({ ...project, projectKind: 'desktop' }, { ...profile, packager: 'nsis' }, {})
    assert.equal(nsisCalled, true)

    // 运行真实 Node 样本命令验证服务传入的 cwd；同一次流水线共用页面构建结果。
    await fsp.writeFile(path.join(root, 'build.js'), "require('node:fs').writeFileSync('build-result.txt', process.cwd())")
    await withProjectWorkspace(root, async (executionRoot) => {
      await services.businessBuild(project, { buildCommand: 'npm run build' }, {})
      assert.equal(await fsp.readFile(path.join(executionRoot, 'build-result.txt'), 'utf8'), executionRoot)
      assert.equal(await fsp.stat(path.join(root, 'build-result.txt')).catch(() => null), null)
    })
    await assert.rejects(services.businessBuild(project, { buildCommand: 'npm run build -- --outDir ../../outside-workspace' }, {}), (error) => error.code === 'unsafe-build-output')
  } finally {
    // 仅清理本测试创建的临时项目。
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()))
    await fsp.rm(root, { recursive: true, force: true })
  }
  console.log('build-handlers.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
