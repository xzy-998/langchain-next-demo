const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { createViteWorkerSafeConfig } = require("../build/vite4-build-compatibility")
const {
  collectFrontendOutput,
  detectFrontendBuildScript,
  getConfiguredOutputDirectory,
  resolveProjectOutputDirectory,
  rewriteAbsolutePageAssets
} = require('./project-config')

assert.equal(
  detectFrontendBuildScript({ scripts: { build: 'vue-cli-service build' } }),
  'build'
)
assert.equal(
  detectFrontendBuildScript({ scripts: { build: 'vue-cli-service build', build2: 'vue-cli-service build' } }),
  'build2'
)
assert.equal(
  detectFrontendBuildScript({ scripts: { 'build:prod': 'vite build' } }),
  'build:prod'
)
assert.equal(
  detectFrontendBuildScript({ scripts: { 'build:h5': 'uni build' } }),
  'build:h5'
)
assert.equal(
  detectFrontendBuildScript({
    scripts: { build: 'nuxt build', generate: 'nuxt generate' },
    dependencies: { nuxt: '^3.17.5' }
  }),
  'generate'
)
assert.equal(detectFrontendBuildScript({ scripts: { dev: 'vite' } }), '')

assert.equal(
  rewriteAbsolutePageAssets('<script src="/static/js/app.js"></script><link href="//cdn.example/vue.js">'),
  '<script src="./static/js/app.js"></script><link href="//cdn.example/vue.js">'
)
assert.equal(
  rewriteAbsolutePageAssets('<script src="./static/js/app.js"></script>'),
  '<script src="./static/js/app.js"></script>'
)

async function withTempRoot (callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-config-'))
  try {
    await callback(root)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

// 验证配置导入、构建目录识别和页面资源收集的实际行为。
async function main () {
  // Vite 8 使用内置 Oxc 压缩，不能强制依赖项目未安装的可选 esbuild。
  await withTempRoot(async (root) => {
    await fsp.mkdir(path.join(root, 'node_modules', 'vite'), { recursive: true })
    await fsp.writeFile(path.join(root, 'node_modules', 'vite', 'package.json'), JSON.stringify({ name: 'vite', version: '8.1.5' }))
    const configPath = await createViteWorkerSafeConfig(root, root, 'build')
    const { default: createConfig } = await import(pathToFileURL(configPath).href)
    const config = await createConfig({ command: 'build', mode: 'production' })
    assert.equal(config.build.minify, 'oxc')
    assert.equal(config.base, './')
  })

  // 真实 Vite 加载器必须继续处理 TypeScript 配置中的无扩展名导入，且保留配置函数的环境参数。
  await withTempRoot(async (root) => {
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ type: 'module', scripts: { build: 'vite build' } }))
    await fsp.writeFile(path.join(root, 'build-values.ts'), 'export const label: string = "typed-config"\n')
    await fsp.writeFile(path.join(root, 'vite.config.ts'), [
      "import { label } from './build-values'",
      'export default (environment: { mode: string }) => ({',
      '  define: { BUILD_LABEL: JSON.stringify(label + environment.mode) },',
      "  build: { minify: 'terser' }",
      '})', ''
    ].join('\n'))
    const configPath = await createViteWorkerSafeConfig(root, root, 'build')
    const vitePath = require.resolve('vite', { paths: [path.join(path.resolve(__dirname, "../.."), 'vue3-frontend')] })
    const { loadConfigFromFile } = await import(pathToFileURL(vitePath).href)
    const loaded = await loadConfigFromFile({ command: 'build', mode: 'production' }, configPath, root)
    assert.equal(loaded.config.define.BUILD_LABEL, JSON.stringify('typed-configproduction'))
    assert.equal(loaded.config.build.minify, 'esbuild')
    assert.equal(loaded.config.base, './')
  })

  await withTempRoot(async (root) => {
    await fsp.mkdir(path.join(root, 'config'), { recursive: true })
    await fsp.writeFile(path.join(root, 'config', 'index.js'), `const path = require('path')
module.exports = {
  build: {
    assetsRoot: path.resolve(__dirname, '../dist'),
    assetsPublicPath: '/'
  }
}
`)
    assert.equal(getConfiguredOutputDirectory(root).replace(/\\/g, '/'), 'dist')
  })

  await withTempRoot(async (root) => {
    const dist = path.join(root, 'dist')
    const target = path.join(root, 'vue-dist')
    await fsp.mkdir(dist, { recursive: true })
    await fsp.writeFile(path.join(dist, 'index.html'), '<script src="/static/js/app.js"></script>')
    await fsp.writeFile(path.join(dist, 'app.js'), 'ok')
    const indexPath = await collectFrontendOutput(root, target)
    const html = await fsp.readFile(indexPath, 'utf8')
    assert.match(html, /src="\.\/static\/js\/app\.js"/)
    assert.equal(resolveProjectOutputDirectory(root), dist)
    assert.equal(fs.existsSync(path.join(target, 'app.js')), true)
  })

  // Vue2 SSR 只收集有依赖证据和标准客户端清单的 client 页面，不扫描任意嵌套 index。
  await withTempRoot(async (root) => {
    const client = path.join(root, 'dist', 'client')
    const server = path.join(root, 'dist', 'server')
    const target = path.join(root, 'vue-dist')
    await fsp.mkdir(path.join(client, 'js'), { recursive: true })
    await fsp.mkdir(server)
    await fsp.writeFile(path.join(root, 'vue.config.js'), "throw new Error('不能执行用户配置')\nconst target = 'client'\nmodule.exports = { outputDir: './dist/' + target }\n")
    await fsp.writeFile(path.join(client, 'index.html'), '<script src="/js/app.js"></script>')
    await fsp.writeFile(path.join(client, 'js', 'app.js'), 'window.clientReady = true')
    await fsp.writeFile(path.join(server, 'index.html'), '不能误选的服务端页面')
    const manifest = path.join(client, 'vue-ssr-client-manifest.json')
    await fsp.writeFile(manifest, JSON.stringify({ all: ['js/app.js'], initial: ['js/app.js'], async: [] }))
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ dependencies: { vue: '^2.6.11' } }))
    await assert.rejects(collectFrontendOutput(root, target), /未找到 index.html/, '普通项目不能因为有嵌套页面就被当作 SSR 客户端')
    const packageConfig = { scripts: { build: 'npm run build:server && npm run build:client' }, dependencies: { 'vue-server-renderer': '^2.6.14' } }
    const packageText = JSON.stringify(packageConfig)
    await fsp.writeFile(path.join(root, 'package.json'), packageText)
    await fsp.unlink(manifest)
    await assert.rejects(collectFrontendOutput(root, target), /未找到 index.html/, '缺少标准客户端清单时不能猜测目录')
    await fsp.writeFile(manifest, JSON.stringify({ all: ['js/app.js'], initial: ['js/app.js'], async: [] }))
    assert.equal(resolveProjectOutputDirectory(root), client)
    const indexPath = await collectFrontendOutput(root, target)
    assert.match(await fsp.readFile(indexPath, 'utf8'), /src="\.\/js\/app.js"/)
    assert.equal(await fsp.readFile(path.join(target, 'js', 'app.js'), 'utf8'), 'window.clientReady = true')
    assert.equal(await fsp.readFile(path.join(server, 'index.html'), 'utf8'), '不能误选的服务端页面')
    assert.equal(await fsp.readFile(path.join(root, 'package.json'), 'utf8'), packageText)
  })

  // Nuxt2 静态生成的 200.html 只有在明确的 generate 流程中才能作为 SPA 入口。
  await withTempRoot(async (root) => {
    const dist = path.join(root, 'dist')
    const target = path.join(root, 'vue-dist')
    await fsp.mkdir(path.join(dist, '_nuxt'), { recursive: true })
    await fsp.writeFile(path.join(dist, '200.html'), '<script src="/_nuxt/app.js"></script>')
    await fsp.writeFile(path.join(dist, '_nuxt', 'app.js'), 'window.nuxtReady = true')
    await assert.rejects(collectFrontendOutput(root, target), /未找到 index.html/)
    await assert.rejects(collectFrontendOutput(root, dist, { nuxt2Generate: true }), /独立输出目录/)
    const indexPath = await collectFrontendOutput(root, target, { nuxt2Generate: true })
    assert.equal(path.basename(indexPath), 'index.html')
    assert.match(await fsp.readFile(indexPath, 'utf8'), /src="\.\/_nuxt\/app\.js"/)
    assert.equal(await fsp.readFile(path.join(target, '_nuxt', 'app.js'), 'utf8'), 'window.nuxtReady = true')
    assert.equal(fs.existsSync(path.join(dist, '200.html')), true, '保留业务生成的原始入口')
    assert.equal(fs.existsSync(path.join(dist, 'index.html')), false, '不向业务构建目录补写入口')
  })

  console.log('project-config.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
