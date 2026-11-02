const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')
const { once } = require('node:events')
const { withProjectInjection } = require('./project-injector')

// 记录完整原目录的文件内容，连同 Git 索引一起检查，避免只核对路由而漏掉其他隐式写入。
async function snapshotSourceFiles (root, directory = root, snapshot = {}) {
  for (const entry of (await fsp.readdir(directory, { withFileTypes: true })).sort((left, right) => left.name.localeCompare(right.name))) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) await snapshotSourceFiles(root, file, snapshot)
    else snapshot[path.relative(root, file)] = crypto.createHash('sha256').update(await fsp.readFile(file)).digest('hex')
  }
  return snapshot
}

// 真实进程显式退出或被强杀时不会运行 finally，原项目仍须保持用户的最新状态。
async function testAbnormalExit (mode, root) {
  const config = "module.exports = { publicPath: '/business/' }\n"
  const router = "import { createWebHistory } from 'vue-router'\nexport default createWebHistory('/business/')\n"
  await fsp.mkdir(path.join(root, 'src', 'router'), { recursive: true })
  await fsp.mkdir(path.join(root, 'node_modules'), { recursive: true })
  await fsp.mkdir(path.join(root, '.git'), { recursive: true })
  await fsp.writeFile(path.join(root, 'package.json'), '{"name":"fixture","dependencies":{"vue":"^2.6.11"}}')
  await fsp.writeFile(path.join(root, 'package-lock.json'), '原锁文件')
  await fsp.writeFile(path.join(root, 'vue.config.js'), config)
  await fsp.writeFile(path.join(root, 'src', 'router', 'index.js'), router)
  await fsp.writeFile(path.join(root, 'src', 'App.vue'), '<template><router-view /></template><script>export default {}</script>')
  await fsp.writeFile(path.join(root, 'src', 'deleted.txt'), '待删除')
  await fsp.writeFile(path.join(root, 'node_modules', 'dependency.txt'), '原依赖')
  const initialized = spawnSync('git', ['init', '--initial-branch=master', root], { encoding: 'utf8', windowsHide: true })
  assert.equal(initialized.status, 0, initialized.stderr)
  const originalHead = await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8')
  const sourceKey = crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0, 16)
  const dependencyKey = crypto.createHash('sha256').update(process.platform === 'win32' ? root.toLowerCase() : root).digest('hex').slice(0, 16)
  const legacyJournals = [
    [path.join(os.tmpdir(), 'electron-injection-restore', `${sourceKey}.json`), { projectRoot: root, pathPatches: [{ relativePath: 'vue.config.js', original: '旧配置快照', hash: crypto.createHash('sha256').update(config).digest('hex') }] }],
    [path.join(os.tmpdir(), 'electron-header-restore', `${sourceKey}.json`), { projectRoot: root, patches: [{ relativePath: 'src/App.vue', original: '旧组件快照', hash: crypto.createHash('sha256').update(await fsp.readFile(path.join(root, 'src', 'App.vue'))).digest('hex') }] }],
    [path.join(os.tmpdir(), 'electron-node-modules-restore', `${dependencyKey}.json`), { projectRoot: root, nodeModulesUntouched: true, mutableFiles: [{ relativePath: 'package.json', content: Buffer.from('{"name":"旧版本"}').toString('base64') }] }]
  ]
  // 模拟旧版本留下的原目录恢复记录，新入口不得自动重放或删除它们。
  for (const [file, content] of legacyJournals) {
    await fsp.mkdir(path.dirname(file), { recursive: true })
    await fsp.writeFile(file, JSON.stringify(content))
  }
  const initialSource = await snapshotSourceFiles(root)
  const program = `
const fs = require('node:fs')
const path = require('node:path')
const { withProjectInjection } = require(${JSON.stringify(require.resolve('./project-injector'))})
withProjectInjection({ root: process.argv[1] }, async (root) => {
  fs.writeFileSync(path.join(root, 'package.json'), '{"name":"构建版本"}')
  fs.writeFileSync(path.join(root, 'package-lock.json'), '构建锁文件')
  fs.writeFileSync(path.join(root, 'node_modules', 'dependency.txt'), '构建依赖')
  process.send({ root })
  await new Promise((resolve) => process.once('message', resolve))
  if (process.argv[2] === 'exit') process.exit(47)
  await new Promise(() => {})
}).catch((error) => { console.error(error); process.exit(1) })
`
  const child = spawn(process.execPath, ['-e', program, root, mode], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'], windowsHide: true })
  let stderr = ''
  child.stderr.on('data', (data) => { stderr += data })
  const closed = once(child, 'close')
  let timeout
  let workspaceDirectory
  let executionRoot
  try {
    // IPC 确认已完成副本修改后才编辑原项目和终止进程，不依赖固定延时。
    const [message] = await Promise.race([
      once(child, 'message'),
      closed.then(() => { throw new Error(`样本进程提前退出：${stderr}`) }),
      new Promise((_resolve, reject) => { timeout = setTimeout(() => reject(new Error('样本进程未就绪')), 10000) })
    ])
    clearTimeout(timeout)
    executionRoot = message.root
    workspaceDirectory = path.dirname(executionRoot)
    assert.equal(path.dirname(workspaceDirectory), path.resolve(os.tmpdir()))
    assert.ok(path.basename(workspaceDirectory).startsWith('electron-project-workspace-'))
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), config)
    assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), router)
    assert.equal(await fsp.stat(path.join(root, 'electron')).catch(() => null), null)
    assert.deepEqual(await snapshotSourceFiles(root), initialSource, '执行期间原目录的所有文件内容必须保持不变')
    await fsp.writeFile(path.join(root, 'vue.config.js'), `${config}// 用户并发修改\n`)
    await fsp.writeFile(path.join(root, 'package-lock.json'), '用户新锁文件')
    await fsp.writeFile(path.join(root, 'src', 'new.txt'), '用户新增')
    await fsp.rm(path.join(root, 'src', 'deleted.txt'))
    // 构建仍在运行时暂存真实 Git 样本，索引只能收录业务源码和用户编辑；不创建提交。
    const staged = spawnSync('git', ['-C', root, 'add', '--all'], { encoding: 'utf8', windowsHide: true })
    assert.equal(staged.status, 0, staged.stderr)
    const stagedRouter = spawnSync('git', ['-C', root, 'show', ':src/router/index.js'], { encoding: 'utf8', windowsHide: true })
    assert.equal(stagedRouter.status, 0, stagedRouter.stderr)
    assert.equal(stagedRouter.stdout, router)
    const stagedRuntime = spawnSync('git', ['-C', root, 'ls-files', '--', 'electron'], { encoding: 'utf8', windowsHide: true })
    assert.equal(stagedRuntime.status, 0, stagedRuntime.stderr)
    assert.equal(stagedRuntime.stdout, '')
    const editedSource = await snapshotSourceFiles(root)
    if (mode === 'exit') child.send('exit')
    else child.kill('SIGKILL')
    const [code] = await closed
    assert.notEqual(code, 0)
    assert.ok(await fsp.stat(executionRoot), '本用例必须证明进程未执行副本 finally 清理')
    assert.equal(await fsp.readFile(path.join(root, 'package.json'), 'utf8'), '{"name":"fixture","dependencies":{"vue":"^2.6.11"}}')
    assert.equal(await fsp.readFile(path.join(root, 'package-lock.json'), 'utf8'), '用户新锁文件')
    assert.equal(await fsp.readFile(path.join(root, 'node_modules', 'dependency.txt'), 'utf8'), '原依赖')
    assert.equal(await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8'), originalHead)
    // 重启须使用当前源码新建副本，旧进程的注入恢复记录不能覆盖原项目。
    await withProjectInjection({ root }, async (nextRoot) => {
      assert.notEqual(nextRoot, executionRoot)
      assert.equal(await fsp.readFile(path.join(nextRoot, 'package-lock.json'), 'utf8'), '用户新锁文件')
    })
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), `${config}// 用户并发修改\n`)
    assert.equal(await fsp.readFile(path.join(root, 'src', 'new.txt'), 'utf8'), '用户新增')
    assert.equal(await fsp.stat(path.join(root, 'src', 'deleted.txt')).catch(() => null), null)
    assert.equal(await fsp.stat(path.join(root, 'electron')).catch(() => null), null)
    assert.equal(await fsp.stat(path.join(root, 'src', 'header.vue')).catch(() => null), null)
    for (const [file, content] of legacyJournals) assert.equal(await fsp.readFile(file, 'utf8'), JSON.stringify(content))
    assert.deepEqual(await snapshotSourceFiles(root), editedSource, '异常退出和重启后，完整原目录只能包含用户自己的改动')
  } finally {
    clearTimeout(timeout)
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL')
    await closed.catch(() => {})
    for (const [file] of legacyJournals) await fsp.rm(file, { force: true })
    if (workspaceDirectory) {
      assert.equal(path.dirname(workspaceDirectory), path.resolve(os.tmpdir()))
      assert.ok(path.basename(workspaceDirectory).startsWith('electron-project-workspace-'))
      // 只清理本用例强杀留下的副本和按该副本路径生成的恢复记录。
      await fsp.rm(workspaceDirectory, { recursive: true, force: true })
      const key = crypto.createHash('sha256').update(executionRoot.toLowerCase()).digest('hex').slice(0, 16)
      for (const journal of ['electron-injection-restore', 'electron-header-restore']) {
        await fsp.rm(path.join(os.tmpdir(), journal, `${key}.json`), { force: true })
      }
    }
  }
}

// 两种不可恢复退出都在本测试创建的临时样本中验证。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-exit-isolation-'))
  try {
    for (const mode of ['exit', 'kill']) await testAbnormalExit(mode, path.join(directory, mode))
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('project-workspace-exit.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
