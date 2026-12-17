const assert = require('assert')
const {
  commandSpawnsElectron,
  createCommandCatalog,
  createDefaultExecutor,
  createElectronCommandRunner,
  detectReadyUrl,
  sanitizeSpawnEnvironment
} = require('./electron-command-runner')
const { registerCommandHandlers } = require('./handlers/command-handlers')

assert.strictEqual(detectReadyUrl('App running at http://localhost:3200/'), 'http://localhost:3200/')
assert.strictEqual(
  detectReadyUrl('  \u001B[32m➜\u001B[39m  \u001B[1mLocal\u001B[22m:   \u001B[36mhttp://localhost:\u001B[1m1235\u001B[22m/\u001B[39m'),
  'http://localhost:1235/'
)
assert.strictEqual(detectReadyUrl('no url here'), '')
assert.equal(commandSpawnsElectron({ id: 'start', script: 'start' }), true)
assert.equal(commandSpawnsElectron({ id: 'dev', script: 'dev' }), false)
assert.equal(commandSpawnsElectron({ id: 'electron', script: 'electron' }), true)
const frontendCommand = createCommandCatalog({ root: __dirname }).find((item) => item.id === 'electron')
assert.ok(frontendCommand?.rendererUrlRequired, '工作台必须提供手动输入前端地址的启动项')
const sanitized = sanitizeSpawnEnvironment({
  ELECTRON_RENDERER_URL: 'http://127.0.0.1:61222',
  ELECTRON_INJECT_HEADER: '1',
  ELECTRON_CHAT_PROJECT_PICKER: '1',
  ELECTRON_FRONTEND_MODE: 'vite',
  ELECTRON_BUSINESS_DEBUG_PORT: '9333',
  NODE_OPTIONS: '--openssl-legacy-provider --max-old-space-size=4096',
  PATH: process.env.PATH
}, { spawnsElectron: true })
assert.equal(sanitized.ELECTRON_RENDERER_URL, undefined)
assert.equal(sanitized.ELECTRON_INJECT_HEADER, undefined, '新工作台窗口不能继承临时标题栏注入标志')
assert.equal(sanitized.ELECTRON_CHAT_PROJECT_PICKER, undefined, '新工作台窗口不能继承聊天项目目录选择标志')
assert.equal(sanitized.ELECTRON_FRONTEND_MODE, undefined)
assert.equal(sanitized.ELECTRON_BUSINESS_DEBUG_PORT, '9333')
assert.equal(sanitized.NODE_OPTIONS, '--max-old-space-size=4096')
// 停止开发进程入口必须注册，并且不能取消同时运行的一次性构建命令。
async function testStopProcessHandler () {
  const handlers = new Map()
  const runner = createElectronCommandRunner({
    // 用受控执行器等待取消信号，真实命令运行器负责区分常驻和一次性任务。
    execute: async (_definition, context) => new Promise((_resolve, reject) => {
      context.signal.addEventListener('abort', () => reject(new Error('cancelled')), { once: true })
    })
  })
  registerCommandHandlers((channel, handler) => handlers.set(channel, handler), { commandRunner: runner })
  assert.ok(handlers.has('workbench:stop-process'), '停止开发进程 IPC 必须存在')
  const project = { root: __dirname, frameworks: [], commands: { build: 'npm run build' } }
  const runningProcess = runner.start('dev', project)
  const runningCommand = runner.start('project:build', project)
  assert.strictEqual(await handlers.get('workbench:stop-process')(), true)
  await runningProcess
  assert.strictEqual(runner.getState().process.status, 'cancelled')
  assert.strictEqual(runner.getState().status, 'running', '停止开发进程不能取消一次性命令')
  assert.strictEqual(await handlers.get('workbench:stop-process')(), false)
  runner.cancel()
  await runningCommand
}


// 内存不足导致 taskkill 同步启动失败时，取消流程仍须结束当前子进程。
function testTerminateProcessTreeSpawnFailure () {
  const fs = require('node:fs')
  const vm = require('node:vm')
  const { EventEmitter } = require('node:events')
  const filename = require.resolve('./build-runner')
  const source = fs.readFileSync(filename, 'utf8')
  for (const mode of ['sync-error', 'async-error', 'success']) {
    const killer = new EventEmitter()
    let killed = 0
    const sandbox = {
      module: { exports: {} },
      process: { platform: 'win32' },
      // 仅替换进程创建能力，保留实际取消函数验证低内存故障。
      require: (name) => name === 'node:child_process' ? {
        // 模拟系统无法创建 taskkill 进程，以及异步启动失败。
        spawn: () => {
          if (mode === 'sync-error') throw Object.assign(new Error('spawn ENOMEM'), { code: 'ENOMEM' })
          return killer
        }
      } : require(name)
    }
    vm.runInNewContext(source, sandbox, { filename })
    // 记录直接终止子进程的调用次数，避免只验证异常被吞掉。
    const child = { pid: 123, exitCode: null, killed: false, kill: () => { killed += 1 } }
    assert.doesNotThrow(() => sandbox.module.exports.terminateProcessTree(child))
    if (mode === 'async-error') killer.emit('error', new Error('spawn ENOMEM'))
    assert.equal(killed, mode === 'success' ? 0 : 1)
  }
}

testTerminateProcessTreeSpawnFailure()

// 连接手动输入的前端时保留开发服务，并通过独立环境字段传递完整 URL。
async function testFrontendUrlCommand () {
  const rendererUrl = 'http://localhost:5174/app?one=1&two=2#/users'
  let executed = null
  const execute = createDefaultExecutor({
    // 只替换创建系统进程的边界，验证真实白名单执行器的参数、环境和就绪条件。
    runCommandStep: async (command, args, options) => {
      executed = { command, args, options }
      return { code: 0 }
    }
  })
  const runner = createElectronCommandRunner({
    // 保持开发服务运行，直到测试显式停止它。
    execute: (definition, context) => definition.id === 'dev'
      ? new Promise((_resolve, reject) => context.signal.addEventListener('abort', () => reject(new Error('cancelled')), { once: true }))
      : execute(definition, context)
  })
  const project = { root: __dirname, frameworks: ['vite'], commands: {} }
  await assert.rejects(runner.start('electron', project), /HTTP\(S\)/)
  assert.equal(executed, null, '未输入地址时不能创建 Electron 进程')
  const development = runner.start('dev', project)
  try {
    const result = await runner.start('electron', project, { rendererUrl })
    assert.equal(result.commandId, 'electron')
    assert.equal(result.status, 'success')
    assert.equal(result.process.status, 'running', '打开 Electron 不能停止已有前端服务')
    assert.equal(executed.options.env.ELECTRON_FRONTEND_URL, rendererUrl)
    assert.equal(executed.options.env.ELECTRON_RENDERER_URL, undefined, '新窗口不能误用父工作台地址')
    assert.deepEqual(executed.args.slice(-2), ['--', '--from-workbench'])
    assert.match('Electron 运行程序窗口已打开', executed.options.resolveWhen)
  } finally {
    runner.stopProcess()
    await development
  }
}

// 验证业务命令运行期间原配置不变、失败不覆盖并发编辑，开发服务继续使用原源码。
async function testProjectCommandIsolation () {
  const fsp = require('node:fs').promises
  const os = require('node:os')
  const path = require('node:path')
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'command-workspace-test-'))
  const outputRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'command-output-test-'))
  const previousOutputRoot = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = outputRoot
  const configFile = path.join(root, 'vue.config.js')
  const original = "module.exports = { publicPath: '/web/' }\n"
  let workspaceRoot
  try {
    await fsp.mkdir(path.join(root, 'node_modules'))
    await fsp.mkdir(path.join(root, '.git'))
    await fsp.writeFile(path.join(root, 'package.json'), '{"name":"test"}')
    await fsp.writeFile(configFile, original)
    const project = { root, frameworks: ['vite'], packageManager: 'npm', commands: { build: 'npm run build' } }
    const catalog = createCommandCatalog(project)
    const execute = createDefaultExecutor({
      // 只替换系统进程边界，真实依赖检查、注入、副本准备和清理照常执行。
      runCommandStep: async (_command, _args, options) => {
        workspaceRoot = options.env.ELECTRON_PROJECT_ROOT || options.cwd
        assert.notEqual(workspaceRoot, root)
        assert.equal(await fsp.readFile(configFile, 'utf8'), original)
        assert.equal(await fsp.stat(path.join(workspaceRoot, '.git')).catch(() => null), null)
        await fsp.writeFile(path.join(workspaceRoot, 'vue.config.js'), '副本构建修改')
        await fsp.writeFile(configFile, '用户同时编辑')
        throw new Error('模拟进程失败')
      }
    })
    for (const id of ['project:build', 'start:latest']) {
      await fsp.writeFile(configFile, original)
      await assert.rejects(execute(catalog.find((item) => item.id === id), { project, onLog: () => {} }), /模拟进程失败/)
      assert.equal(await fsp.readFile(configFile, 'utf8'), '用户同时编辑')
      assert.equal(await fsp.stat(workspaceRoot).catch(() => null), null)
      assert.equal(await fsp.stat(path.join(root, 'electron')).catch(() => null), null)
    }
    let developmentCalled = false
    const executeDevelopment = createDefaultExecutor({
      runCommandStep: async (_command, _args, options) => {
        developmentCalled = true
        assert.equal(options.env.ELECTRON_PROJECT_ROOT, root, '开发服务需要读取实时业务源码')
        assert.equal(await fsp.readFile(configFile, 'utf8'), '用户同时编辑')
        await fsp.writeFile(configFile, '开发期间编辑')
      }
    })
    await executeDevelopment(catalog.find((item) => item.id === 'dev'), { project, onLog: () => {} })
    assert.equal(developmentCalled, true)
    assert.equal(await fsp.readFile(configFile, 'utf8'), '开发期间编辑')
    // 副本清理后仍应交付单独构建的页面，输出保存在工作台产物目录。
    const executeBuild = createDefaultExecutor({
      runCommandStep: async (_command, _args, options) => {
        await fsp.mkdir(path.join(options.cwd, 'dist'))
        await fsp.writeFile(path.join(options.cwd, 'dist', 'index.html'), '<html>页面产物</html>')
        return { code: 0 }
      }
    })
    const built = await executeBuild(catalog.find((item) => item.id === 'project:build'), { project, onLog: () => {} })
    assert.ok(built.outputDirectory, '构建结果不能随副本清理而消失')
    assert.equal(await fsp.readFile(path.join(built.outputDirectory, 'index.html'), 'utf8'), '<html>页面产物</html>')
    assert.equal(await fsp.stat(path.join(root, 'dist')).catch(() => null), null)
  } finally {
    // 仅删除本测试创建的临时样本。
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()))
    assert.equal(path.dirname(outputRoot), path.resolve(os.tmpdir()))
    await fsp.rm(root, { recursive: true, force: true })
    await fsp.rm(outputRoot, { recursive: true, force: true })
    if (previousOutputRoot === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previousOutputRoot
  }
}

// 同时验证原有停止入口和新增手动地址入口，不影响其他运行中的命令。
Promise.all([testStopProcessHandler(), testFrontendUrlCommand(), testProjectCommandIsolation()]).then(() => {
  console.log('electron-command-runner-ready.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
