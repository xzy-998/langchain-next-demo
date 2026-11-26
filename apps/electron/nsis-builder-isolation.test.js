const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const { getProjectExecutionRoot } = require('./workbench/project-workspace')

// 直接 NSIS/CI 共用入口运行真实页面样本，在原生打包边界失败，禁止清理别的任务目录。
async function main () {
  if (process.platform !== 'win32') {
    console.log('nsis-builder-isolation.test.js skipped: NSIS 入口仅支持 Windows')
    return
  }
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'direct-nsis-isolation-'))
  const root = path.join(directory, 'business')
  const otherBuild = path.join(directory, 'electron-nsis-other-running-task')
  const config = "module.exports = { publicPath: '/business/' }\n"
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
  let executionRoot
  let mode
  let controller
  try {
    await fsp.mkdir(path.join(root, 'src'), { recursive: true })
    await fsp.mkdir(otherBuild)
    await fsp.writeFile(path.join(otherBuild, 'in-progress.txt'), '其他任务正在使用')
    await fsp.writeFile(path.join(root, 'src', 'App.vue'), '<template><div>sample</div></template><script>export default {}</script>')
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { build: 'node generate.js' }, dependencies: { vue: '^2.6.11' } }))
    await fsp.writeFile(path.join(root, 'generate.js'), `
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
fs.writeFileSync(path.join(${JSON.stringify(root)}, 'vue.config.js'), '用户并发编辑')
fs.writeFileSync('package-lock.json', '构建临时锁文件')
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', '<html>sample</html>')
`)
    await fsp.writeFile(path.join(root, 'vue.config.js'), config)
    await fsp.writeFile(path.join(root, 'package-lock.json'), '原锁文件')
    await fsp.writeFile(path.join(root, '.gitignore'), 'dist/\n')
    execFileSync('git', ['init', '--quiet'], { cwd: root })
    execFileSync('git', ['add', '.'], { cwd: root })
    execFileSync('git', ['-c', 'user.name=Build Test', '-c', 'user.email=build@example.test', '-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', '初始提交'], { cwd: root })
    const filename = require.resolve('./nsis-builder')
    const localRequire = createRequire(filename)
    const runtime = {
      materializeAppIcon: async () => '', copyProjectHeader: async () => {},
      // 页面生成前观察真实执行目录，运行时准备只创建本测试的临时文件。
      injectBusinessRuntime: async (options) => {
        executionRoot = getProjectExecutionRoot(root)
        assert.equal(executionRoot, root)
        assert.equal(options.targetRuntimeRoot, path.join(executionRoot, 'electron'))
        assert.equal((await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8')).replace(/\r\n/g, '\n'), config)
        await fsp.mkdir(options.targetAppRoot, { recursive: true })
      },
      // 停在实际 Electron/7z 打包之前，用失败或取消核对 finally 的清理范围。
      preparePackagedApplication: async () => {
        if (mode === 'cancel') controller.abort()
        throw new Error('样本原生打包边界失败')
      }
    }
    const sandbox = {
      module: { exports: {} }, __dirname: path.dirname(filename), process, console,
      // 将该模块的临时目录限定到本测试范围，避免旧清理逻辑触碰真实历史任务。
      require: (name) => name === 'os' ? { ...os, tmpdir: () => directory }
        : name === './nsis/runtime-inject' ? runtime
          : name === 'electron' ? { app: { isPackaged: false } } : localRequire(name)
    }
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), sandbox, { filename })
    const buildConfig = {
      template: 'demo1', projectRoot: root, productName: 'fixture', outputName: 'fixture.exe', version: '1.0.0',
      buildCommand: 'npm run build', projectBuildMode: 'webpack'
    }
    const dirtyFile = path.join(root, '未提交.txt')
    await fsp.writeFile(dirtyFile, '用户改动')
    await assert.rejects(sandbox.module.exports.buildNsis('installer', buildConfig, () => null), /未提交/)
    assert.equal(executionRoot, undefined)
    assert.equal(await fsp.readFile(dirtyFile, 'utf8'), '用户改动')
    assert.equal(git('stash', 'list'), '')
    await fsp.unlink(dirtyFile)
    for (mode of ['fail', 'cancel']) {
      controller = new AbortController()
      await assert.rejects(sandbox.module.exports.buildNsis('installer', buildConfig, () => null, {
        signal: controller.signal, onLog: () => {}
      }), (error) => mode === 'cancel' ? error.code === 'build-cancelled' : /样本原生打包边界失败/.test(error.message))
      assert.equal(executionRoot, root)
      assert.equal(git('status', '--porcelain'), '')
      assert.equal(git('show', 'stash@{0}:vue.config.js'), '用户并发编辑')
      assert.equal(git('show', 'stash@{0}:package-lock.json'), '构建临时锁文件')
      assert.equal(await fsp.readFile(path.join(root, 'package-lock.json'), 'utf8'), '原锁文件')
      assert.equal(await fsp.readFile(path.join(root, 'dist', 'index.html'), 'utf8'), '<html>sample</html>')
      assert.equal((await fsp.readdir(root)).some((name) => name.startsWith('.electron-frontend-')), false)
      assert.equal(await fsp.stat(path.join(root, 'src', 'header.vue')).catch(() => null), null)
      assert.equal(await fsp.readFile(path.join(otherBuild, 'in-progress.txt'), 'utf8').catch(() => null), '其他任务正在使用', '本次退出不能清理其他进程正在使用的 NSIS 临时目录')
      assert.deepEqual((await fsp.readdir(directory)).sort(), ['business', path.basename(otherBuild)])
    }
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('nsis-builder-isolation.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
