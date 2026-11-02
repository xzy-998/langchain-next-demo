const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { buildBusinessFrontend } = require('./frontend-build')
const { getInjectedHeaderPath } = require('../workbench/project-header-patch')

// 使用真实 Node 样本构建，验证 NSIS 路由适配仅发生于副本且失败不覆盖用户编辑。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'nsis-frontend-isolation-'))
  const root = path.join(directory, '业务 项目')
  const targetVueDist = path.join(directory, 'output', 'vue-dist')
  const configFile = path.join(root, 'vue.config.js')
  const originalConfig = "module.exports = { publicPath: '/web/' }\n"
  const router = "import { createWebHistory } from 'vue-router'\nexport default createWebHistory('/web/')\n"
  let executionRoot
  try {
    await fsp.mkdir(path.join(root, 'src', 'router'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'))
    const originalPackage = JSON.stringify({ name: 'fixture', scripts: {
      build: 'node generate.js vue-cli-service', custom: 'node generate.js', vite: 'node generate.js vite',
      embeddedDest: 'node generate.js vue-cli-service --dest ../vue-dist',
      embeddedDestEquals: 'node generate.js vue-cli-service --dest=../vue-dist',
      embeddedDestQuoted: 'node generate.js vue-cli-service --dest "../旧的 页面"',
      embeddedOutDir: 'node generate.js vite --outDir ../vite-dist',
      embeddedOutDirEquals: 'node generate.js vite --outDir=../vite-dist',
      embeddedOutDirQuoted: 'node generate.js vite --outDir="../旧的 页面"'
    }, dependencies: { vue: '^2.6.11' } })
    await fsp.writeFile(path.join(root, 'package.json'), originalPackage)
    await fsp.writeFile(path.join(root, 'src', 'router', 'index.js'), router)
    await fsp.writeFile(path.join(root, 'src', 'App.vue'), '<template><div><router-view /></div></template>\n<script>export default {}</script>\n')
    await fsp.writeFile(path.join(root, 'generate.js'), `
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const originalRoot = ${JSON.stringify(root)}
if (process.argv.includes('--assert-webpack')) {
  assert.equal(process.env.ELECTRON_WEBPACK_BUILD_COMPATIBILITY, '1', 'Vue CLI 必须自动启用 webpack 兼容环境')
  assert.match(process.env.NODE_OPTIONS || '', /--openssl-legacy-provider/)
  assert.ok(process.argv.includes('--dest'), 'Vue CLI 必须使用 --dest 指定副本输出')
  assert.equal(process.argv.includes('--outDir'), false)
  require('node:crypto').createHash('md4').update('安全文本夹具').digest('hex')
}
const attempt = fs.existsSync('attempt.txt') ? Number(fs.readFileSync('attempt.txt', 'utf8')) + 1 : 1
fs.writeFileSync('attempt.txt', String(attempt))
assert.notEqual(process.cwd(), originalRoot)
assert.equal(fs.existsSync('.git'), false)
assert.equal(fs.readFileSync(path.join(originalRoot, 'vue.config.js'), 'utf8'), attempt === 1 ? ${JSON.stringify(originalConfig)} : '用户并发编辑')
assert.equal(fs.readFileSync(path.join(originalRoot, 'src/router/index.js'), 'utf8'), ${JSON.stringify(router)})
assert.match(fs.readFileSync('vue.config.js', 'utf8'), /publicPath: '\\.\\/'/)
assert.match(fs.readFileSync('src/router/index.js', 'utf8'), /createWebHashHistory/)
// 模拟用户在真实子进程执行期间编辑原项目，结束时不能回写旧快照。
fs.writeFileSync(path.join(originalRoot, 'vue.config.js'), '用户并发编辑')
if (process.argv.includes('--edit-package')) {
  const packageFile = path.join(originalRoot, 'package.json')
  fs.writeFileSync(packageFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(packageFile, 'utf8')), description: '用户同时编辑包配置' }))
}
// 输出参数和自动生成的 Vite 配置都只能位于当前任务副本。
assert.ok(process.argv.filter((arg) => /^--(?:dest|outDir)(?:=|$)/.test(arg)).length <= 1, '页面输出参数只能出现一次，不能让 Vue CLI 解析成数组')
const outputIndex = process.argv.findIndex((arg) => /^--(?:dest|outDir)(?:=|$)/.test(arg))
const outputArgument = outputIndex < 0 ? 'dist' : process.argv[outputIndex].includes('=') ? process.argv[outputIndex].slice(process.argv[outputIndex].indexOf('=') + 1) : process.argv[outputIndex + 1]
const output = path.resolve(outputArgument)
const relativeOutput = path.relative(process.cwd(), output)
assert.ok(relativeOutput && relativeOutput !== '..' && !relativeOutput.startsWith('..' + path.sep) && !path.isAbsolute(relativeOutput), '页面构建必须先向任务副本输出')
if (process.argv.includes('--config')) {
  const configPath = process.argv[process.argv.indexOf('--config') + 1]
  assert.ok(configPath.startsWith(process.cwd() + path.sep), 'Vite 临时配置必须位于副本')
  assert.ok(fs.statSync(configPath).isFile())
}
fs.mkdirSync(output, { recursive: true })
fs.writeFileSync(path.join(output, 'partial.txt'), '构建中的半成品')
if (process.argv.includes('--fail')) throw new Error('样本构建失败')
if (process.argv.includes('--retry') && attempt === 1) throw new Error('babel-loader 样本首次失败')
if (process.argv.includes('--wait')) {
  console.log('fixture:waiting:' + process.cwd())
  setInterval(() => {}, 1000)
} else {
  fs.unlinkSync(path.join(output, 'partial.txt'))
  fs.writeFileSync(path.join(output, 'index.html'), '<html><body>sample</body></html>')
  fs.writeFileSync(path.join(output, 'execution-root.txt'), process.cwd())
  fs.writeFileSync(path.join(output, 'attempt.txt'), String(attempt))
}
`)
    const options = {
      projectRoot: root, targetVueDist, config: { buildCommand: 'npm run build', projectBuildMode: 'webpack' },
      bundledHeader: getInjectedHeaderPath(false),
      // 失败时显示重复输出参数的真实断言，避免只留下外层退出码。
      onLog: (line) => { if (line.includes('页面输出参数只能出现一次') || line.includes('Vue CLI 必须自动启用')) console.error(line) }
    }
    await fsp.writeFile(configFile, originalConfig)
    await buildBusinessFrontend(options)
    executionRoot = await fsp.readFile(path.join(targetVueDist, 'execution-root.txt'), 'utf8')
    assert.equal(await fsp.stat(executionRoot).catch(() => null), null)
    assert.equal(await fsp.readFile(configFile, 'utf8'), '用户并发编辑')
    assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), router)
    // 原始 IPC 不传构建模式时，按业务项目识别 Vue CLI，不能继承宿主的 Vite 模式。
    const previousMode = process.env.ELECTRON_FRONTEND_MODE
    try {
      process.env.ELECTRON_FRONTEND_MODE = 'vite'
      await fsp.writeFile(configFile, originalConfig)
      await buildBusinessFrontend({
        ...options,
        targetVueDist: path.join(directory, 'autodetected-webpack'),
        config: { buildCommand: 'npm run build -- --assert-webpack' }
      })
    } finally {
      if (previousMode === undefined) delete process.env.ELECTRON_FRONTEND_MODE
      else process.env.ELECTRON_FRONTEND_MODE = previousMode
    }
    // 自定义脚本及显式的相对输出目录仍须正确导出，不依赖固定 dist 目录。
    for (const [command, buildMode] of [
      ['npm run custom', 'webpack'],
      ['npm run build -- --dest custom-dist', 'webpack'],
      ['npm run build -- --dest=custom-dist', 'webpack'],
      ['npm run vite', 'vite'],
      ['npm run vite -- --outDir custom-dist', 'vite'],
      ['npm run vite -- --outDir=custom-dist', 'vite'],
      ['npm run embeddedDest', 'webpack'],
      ['npm run embeddedDestEquals', 'webpack'],
      ['npm run embeddedDestQuoted', 'webpack'],
      ['npm run embeddedDest -- --dest custom-dist', 'webpack'],
      ['npm run embeddedOutDir', 'vite'],
      ['npm run embeddedOutDirEquals', 'vite'],
      ['npm run embeddedOutDirQuoted', 'vite'],
      ['npm run embeddedOutDir -- --outDir=custom-dist', 'vite']
    ]) {
      await fsp.writeFile(configFile, originalConfig)
      const exportedDirectory = path.join(directory, `export-${buildMode}-${command.replace(/[^a-z0-9]/gi, '_')}`)
      await buildBusinessFrontend({ ...options, targetVueDist: exportedDirectory, config: { buildCommand: command, projectBuildMode: buildMode } })
      assert.match(await fsp.readFile(path.join(exportedDirectory, 'index.html'), 'utf8'), /sample/)
      assert.equal(await fsp.readFile(configFile, 'utf8'), '用户并发编辑')
      assert.equal(await fsp.readFile(path.join(root, 'package.json'), 'utf8'), originalPackage, '原脚本中的输出参数不能被写回修改')
    }
    // 输出参数仅在副本内调整，收尾不能覆盖用户同期修改的 package.json。
    await fsp.writeFile(configFile, originalConfig)
    await buildBusinessFrontend({ ...options, targetVueDist: path.join(directory, 'edited-package'), config: { ...options.config, buildCommand: 'npm run embeddedDest -- --edit-package' } })
    assert.equal(JSON.parse(await fsp.readFile(path.join(root, 'package.json'), 'utf8')).description, '用户同时编辑包配置')
    await fsp.writeFile(path.join(root, 'package.json'), originalPackage)
    await fsp.writeFile(configFile, originalConfig)
    const retryDist = path.join(directory, 'retry', 'vue-dist')
    await buildBusinessFrontend({ ...options, targetVueDist: retryDist, config: { ...options.config, buildCommand: 'npm run embeddedDest -- --retry' } })
    assert.equal(await fsp.readFile(path.join(retryDist, 'attempt.txt'), 'utf8'), '2', '缓存清理后的内部重试仍须在同一副本执行')
    assert.equal(await fsp.readFile(configFile, 'utf8'), '用户并发编辑')
    await fsp.writeFile(configFile, originalConfig)
    const controller = new AbortController()
    const cancelledDist = path.join(directory, 'cancelled', 'vue-dist')
    let cancelledRoot
    await assert.rejects(buildBusinessFrontend({
      ...options, targetVueDist: cancelledDist, signal: controller.signal, config: { ...options.config, buildCommand: 'npm run embeddedDest -- --wait' },
      // 等样本子进程实际开始运行后再取消，核对退出后的副本清理。
      onLog: (line) => {
        const marker = 'fixture:waiting:'
        if (!line.includes(marker)) return
        cancelledRoot = line.slice(line.indexOf(marker) + marker.length).trim()
        controller.abort()
      }
    }), (error) => error.code === 'build-cancelled')
    assert.ok(cancelledRoot)
    assert.equal(await fsp.stat(cancelledRoot).catch(() => null), null)
    assert.equal(await fsp.stat(cancelledDist).catch(() => null), null, '取消时不得导出半成品')
    assert.equal(await fsp.readFile(configFile, 'utf8'), '用户并发编辑')
    assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), router)
    // 用户传入的 --dest 也可能逃出副本，不能仅检查配置文件中的输出目录。
    await fsp.writeFile(configFile, originalConfig)
    const escapedDirectory = path.join(directory, 'escaped-output')
    await assert.rejects(buildBusinessFrontend({
      ...options, config: { ...options.config, buildCommand: `npm run build -- --dest ../../${path.basename(directory)}/escaped-output` }
    }), (error) => error.code === 'unsafe-build-output')
    assert.equal(await fsp.stat(escapedDirectory).catch(() => null), null)
    assert.equal(await fsp.readFile(configFile, 'utf8'), originalConfig)
    await assert.rejects(buildBusinessFrontend({ ...options, targetVueDist: path.join(root, 'dist') }), (error) => error.code === 'unsafe-build-output')
    assert.equal(await fsp.stat(path.join(root, 'dist')).catch(() => null), null, '直接入口提供的页面产物目录也不能指回原项目')
    assert.equal(await fsp.stat(path.join(root, 'dist')).catch(() => null), null)
    assert.equal(await fsp.stat(path.join(root, 'src', 'header.vue')).catch(() => null), null)
    await fsp.writeFile(configFile, originalConfig)
    const failedDist = path.join(directory, 'failed', 'vue-dist')
    await assert.rejects(buildBusinessFrontend({ ...options, targetVueDist: failedDist, config: { ...options.config, buildCommand: 'npm run embeddedDest -- --fail' } }), /命令执行失败/)
    assert.equal(await fsp.stat(failedDist).catch(() => null), null, '失败时不得导出半成品')
    assert.equal(await fsp.readFile(configFile, 'utf8'), '用户并发编辑')
    assert.equal(await fsp.readFile(path.join(root, 'src', 'router', 'index.js'), 'utf8'), router)
  } finally {
    // 仅删除本测试的项目样本与页面产物。
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('frontend-build.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
