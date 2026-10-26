const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const vm = require('node:vm')
const { createRequire } = require('node:module')
const { spawnSync } = require('node:child_process')

// 直接 CLI 的页面构建使用真实 npm/Node，Electron 进程边界替换为可观察的样本。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'business-launcher-isolation-'))
  const root = path.join(directory, '业务 项目')
  const previousProjectRoot = process.env.ELECTRON_PROJECT_ROOT
  process.env.ELECTRON_PROJECT_ROOT = root
  const config = "module.exports = { publicPath: '/business/' }\n"
  const router = "import { createWebHistory } from 'vue-router'\nexport default createWebHistory('/business/')\n"
  const userConfig = `${config}// 用户最新修改\n`
  try {
    await fsp.mkdir(path.join(root, 'src', 'router'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'))
    await fsp.writeFile(path.join(root, 'src', 'router', 'index.js'), router)
    await fsp.writeFile(path.join(root, 'src', 'App.vue'), '<template><router-view /></template><script>export default {}</script>')
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { build: 'node generate.js', dev: 'node dev.js' }, dependencies: { vue: '^2.6.11' } }))
    await fsp.writeFile(path.join(root, '.git', 'HEAD'), 'ref: refs/heads/master')
    for (const mode of ['start', 'latest', 'build-failure', 'electron-failure', 'spawn-error', 'dev']) {
      await fsp.writeFile(path.join(root, 'vue.config.js'), config)
      await fsp.writeFile(path.join(root, 'package-lock.json'), '原锁文件')
      await fsp.writeFile(path.join(root, 'removed.txt'), '待删除')
      await fsp.writeFile(path.join(root, 'generate.js'), `
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const source = ${JSON.stringify(root)}
assert.notEqual(process.cwd(), source)
assert.equal(fs.readFileSync(path.join(source, 'vue.config.js'), 'utf8'), ${JSON.stringify(config)})
assert.match(fs.readFileSync('src/router/index.js', 'utf8'), /createWebHashHistory/)
// 模拟构建期间的独立编辑器操作，结束时工具不得覆盖这些内容。
fs.writeFileSync(path.join(source, 'vue.config.js'), ${JSON.stringify(userConfig)})
fs.writeFileSync(path.join(source, 'package-lock.json'), '用户新锁文件')
fs.writeFileSync(path.join(source, 'user-new.txt'), '用户新增')
fs.unlinkSync(path.join(source, 'removed.txt'))
${mode === 'build-failure' ? "throw new Error('样本构建失败')" : ''}
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', '<html><script src="/app.js"></script></html>')
`)
      const filename = require.resolve('./business-project-launcher')
      const localRequire = createRequire(filename)
      let executionRoot
      let electronOpened = false
      let developmentStarted = false
      const sandbox = {
        module: { exports: {} }, __dirname: path.dirname(filename), console,
        process: { platform: process.platform, env: process.env, argv: ['node', filename, ...(mode === 'dev' ? ['--dev'] : mode === 'latest' ? ['--build'] : [])] },
        // 保留真实启动器和文件处理，仅阻止弹出 Electron 窗口及启动常驻开发服务。
        require: (name) => name === 'electron' ? 'fixture-electron' : name === 'child_process' ? {
          spawnSync: (command, args, options) => {
            if (mode === 'dev') {
              developmentStarted = true
              assert.equal(options.cwd, root)
              assert.equal(fs.existsSync(path.join(root, 'electron')), false)
              assert.equal(fs.readFileSync(path.join(root, 'vue.config.js'), 'utf8'), config)
              fs.writeFileSync(path.join(root, 'vue.config.js'), userConfig)
              return { status: 0 }
            }
            executionRoot = options.env.ELECTRON_PROJECT_ROOT
            if (command !== 'fixture-electron') {
              executionRoot = options.cwd
              assert.notEqual(executionRoot, root)
              if (mode === 'spawn-error') return { error: new Error('样本进程创建失败') }
              const result = spawnSync(command, args, { ...options, stdio: 'pipe', encoding: 'utf8' })
              if (mode === 'build-failure') assert.match(result.stderr, /样本构建失败/)
              return result
            }
            electronOpened = true
            assert.notEqual(executionRoot, root)
            assert.ok(fs.existsSync(executionRoot), 'Electron 运行期间必须保留副本')
            assert.equal(fs.readFileSync(path.join(root, 'vue.config.js'), 'utf8'), userConfig)
            assert.match(fs.readFileSync(path.join(executionRoot, 'dist', 'index.html'), 'utf8'), /src="\.\/app.js"/)
            return { status: mode === 'electron-failure' ? 9 : 0 }
          }
        } : localRequire(name)
      }
      vm.runInNewContext(fs.readFileSync(filename, 'utf8'), sandbox, { filename })
      if (['build-failure', 'electron-failure', 'spawn-error'].includes(mode)) {
        await assert.rejects(sandbox.module.exports.start(), /命令执行失败|样本进程创建失败/)
      } else await sandbox.module.exports.start()
      assert.equal(electronOpened, ['start', 'latest', 'electron-failure'].includes(mode))
      assert.equal(developmentStarted, mode === 'dev')
      if (executionRoot) assert.equal(await fsp.stat(executionRoot).catch(() => null), null)
      assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), mode === 'spawn-error' ? config : userConfig)
      if (!['spawn-error', 'dev'].includes(mode)) {
        assert.equal(await fsp.readFile(path.join(root, 'package-lock.json'), 'utf8'), '用户新锁文件')
        assert.equal(await fsp.readFile(path.join(root, 'user-new.txt'), 'utf8'), '用户新增')
        assert.equal(await fsp.stat(path.join(root, 'removed.txt')).catch(() => null), null)
      }
      assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), router)
      assert.equal(await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8'), 'ref: refs/heads/master')
      for (const item of ['electron', 'dist', 'src/header.vue']) assert.equal(await fsp.stat(path.join(root, item)).catch(() => null), null)
    }
  } finally {
    if (previousProjectRoot === undefined) delete process.env.ELECTRON_PROJECT_ROOT
    else process.env.ELECTRON_PROJECT_ROOT = previousProjectRoot
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('business-project-launcher.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
