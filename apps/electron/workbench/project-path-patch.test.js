const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const {
  applyAssetPathRewrite,
  applyElectronPageRewrite,
  applyProjectAssetPathPatches,
  applyRouterHashRewrite,
  detectDesktopApiConfig,
  restoreProjectAssetPathPatches
} = require('./project-path-patch')

const vueCliDefineConfig = `const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true
})
`
const patchedVue = applyAssetPathRewrite(vueCliDefineConfig, 'vue.config.js')
assert.match(patchedVue, /publicPath:\s*'\.\/'/)
assert.match(patchedVue, /transpileDependencies: true/)

const vueCliObject = `module.exports = {
  lintOnSave: false
}
`
assert.match(applyAssetPathRewrite(vueCliObject, 'vue.config.js'), /publicPath:\s*'\.\/'/)

const alreadyRelative = `module.exports = {
  publicPath: './',
  lintOnSave: false
}
`
assert.equal(applyAssetPathRewrite(alreadyRelative, 'vue.config.js'), alreadyRelative)

const viteConfig = `import { defineConfig } from 'vite'
export default defineConfig({
  plugins: []
})
`
assert.match(applyAssetPathRewrite(viteConfig, 'vite.config.js'), /base:\s*'\.\/'/)

const commentedOnly = `// module.exports = {
//   configureWebpack: {}
// }
`
const commentedPatched = applyAssetPathRewrite(commentedOnly, 'vue.config.js')
assert.match(commentedPatched, /module\.exports = \{ publicPath: '\.\/' \}/)
assert.equal(commentedPatched.includes('// module.exports = {\n  publicPath'), false)


// 注释中的旧配置不能被选为插入点，补丁必须保留有效配置及原注释。
const configWithComment = '// module.exports = {}' + String.fromCharCode(10) + 'module.exports = { lintOnSave: false }'
const patchedConfigWithComment = applyElectronPageRewrite(configWithComment, 'vue.config.js')
const commentConfigContext = { module: { exports: {} } }
require('node:vm').runInNewContext(patchedConfigWithComment, commentConfigContext)
assert.equal(commentConfigContext.module.exports.publicPath, './')
assert.equal(commentConfigContext.module.exports.parallel, false)
assert.ok(patchedConfigWithComment.startsWith('// module.exports = {}'))

// defineConfig 的注释示例也不能抢占真正的导出对象。
const defineConfigWithComment = '// defineConfig({})' + String.fromCharCode(10) + 'module.exports = defineConfig({ lintOnSave: false })'
const patchedDefineComment = applyElectronPageRewrite(defineConfigWithComment, 'vue.config.js')
const defineCommentContext = { module: { exports: {} }, defineConfig: (value) => value }
require('node:vm').runInNewContext(patchedDefineComment, defineCommentContext)
assert.equal(defineCommentContext.module.exports.publicPath, './')
assert.equal(defineCommentContext.module.exports.parallel, false)
assert.ok(patchedDefineComment.startsWith('// defineConfig({})'))

const vueExternals = `module.exports = {
  publicPath: './',
  configureWebpack: {
    externals:{
      'vue':'Vue',
      'eleemnt-ui': 'ElementUI'
    }
  }
}
`
const bundled = applyElectronPageRewrite(vueExternals, 'vue.config.js')
assert.doesNotMatch(bundled, /['"]vue['"]\s*:/)
assert.match(bundled, /publicPath:\s*'\.\/'/)
assert.match(bundled, /parallel:\s*false/)

const terserParallel = `module.exports = {
  publicPath: '',
  configureWebpack: () => ({
    optimization: {
      minimizer: [new TerserPlugin({ cache: true, parallel: true })]
    }
  })
}
`
const patchedTerser = applyElectronPageRewrite(terserParallel, 'vue.config.js')
assert.match(patchedTerser, /publicPath:\s*'\.\/'/)
assert.match(patchedTerser, /parallel:\s*false/)
assert.doesNotMatch(patchedTerser, /parallel:\s*true/)

const html = `<head>
  <script src="https://cdn.jsdelivr.net/npm/vue/dist/vue.js"></script>
  <script src="https://unpkg.com/element-ui/lib/index.js"></script>
</head>`
const patchedHtml = applyElectronPageRewrite(html, 'public/index.html')
assert.doesNotMatch(patchedHtml, /cdn\.jsdelivr\.net/)
assert.doesNotMatch(patchedHtml, /unpkg\.com\/element-ui/)

const webpackTemplate = `module.exports = {
  build: {
    assetsRoot: path.resolve(__dirname, '../dist'),
    assetsPublicPath: '/',
  }
}
`
const patchedWebpack = applyElectronPageRewrite(webpackTemplate, 'config/index.js')
assert.match(patchedWebpack, /assetsPublicPath:\s*'\.\/'/)
assert.match(patchedWebpack, /assetsRoot:\s*path\.resolve/)

const vue3Router = `import { createRouter, createWebHistory } from 'vue-router'
const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
})
`
const hashedRouter = applyRouterHashRewrite(vue3Router)
assert.match(hashedRouter, /createWebHashHistory/)
assert.doesNotMatch(hashedRouter, /createWebHistory/)
assert.match(hashedRouter, /createWebHashHistory\(\)/)

const alreadyHash = `import { createRouter, createWebHashHistory } from 'vue-router'
createRouter({ history: createWebHashHistory() })
`
assert.equal(applyRouterHashRewrite(alreadyHash), alreadyHash)

const vue2Router = `export default new Router({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})
`
assert.match(applyRouterHashRewrite(vue2Router), /mode:\s*'hash'/)
assert.doesNotMatch(applyRouterHashRewrite(vue2Router), /mode:\s*'history'/)

const bothImported = `import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
`
assert.equal(applyRouterHashRewrite(bothImported).match(/createWebHashHistory/g).length, 1)

const historyApiFallback = `module.exports = { devServer: { historyApiFallback: true } }`
assert.equal(applyRouterHashRewrite(historyApiFallback), historyApiFallback)

async function withTempProject (files, callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'path-patch-'))
  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = path.join(root, relativePath)
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, content)
  }
  try {
    await callback(root)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

// 验证路由和环境补丁仅在构建期间生效，结束后恢复原始项目文件。
async function main () {
  await withTempProject({
    '.env.development': 'VUE_APP_BASE_SSO_URL=http://176.169.99.191:30080\nVUE_APP_BASE_CLIENT_CODE=tender\n',
    'vue.config.js': `module.exports = {
  publicPath: '/tender/',
  devServer: {
    proxy: {
      '/api': { target: 'http://176.169.99.191:30080/' },
      '/sso': { target: 'http://176.169.99.191:30080/' }
    }
  }
}
`,
    'src/router/index.js': `import { createRouter, createWebHistory } from 'vue-router'
export default createRouter({ history: createWebHistory(process.env.BASE_URL), routes: [] })
`
  }, async (root) => {
    const api = detectDesktopApiConfig(root)
    assert.equal(api.origin, 'http://176.169.99.191:30080')
    assert.ok(api.prefixes.includes('/api'))
    assert.ok(api.prefixes.includes('/sso'))
    assert.ok(api.prefixes.includes('/portal'))
    const originalRouter = await fsp.readFile(path.join(root, 'src/router/index.js'), 'utf8')
    const patches = await applyProjectAssetPathPatches(root)
    const patchedRouter = await fsp.readFile(path.join(root, 'src/router/index.js'), 'utf8')
    const envLocal = await fsp.readFile(path.join(root, '.env.production.local'), 'utf8')
    assert.match(patchedRouter, /createWebHashHistory\(\)/)
    assert.match(envLocal, /VUE_APP_BASE_CLIENT_CODE=tender/)
    assert.match(envLocal, /VUE_APP_BASE_SSO_URL=$/m)
    await restoreProjectAssetPathPatches(root, patches)
    assert.equal(await fsp.readFile(path.join(root, 'src/router/index.js'), 'utf8'), originalRouter)
    assert.equal(await fsp.stat(path.join(root, '.env.production.local')).then(() => true, () => false), false)
  })
  // Nuxt2 自定义路由默认位于根目录，必须与 src/router 一样在构建后完整恢复。
  await withTempProject({
    'node_modules/nuxt/package.json': JSON.stringify({ name: 'nuxt', version: '2.17.3' }),
    'router.js': "export function createRouter () { return new VueRouter({ mode: 'history', routes: [] }) }\n"
  }, async (root) => {
    const routerFile = path.join(root, 'router.js')
    const original = await fsp.readFile(routerFile, 'utf8')
    const patches = await applyProjectAssetPathPatches(root)
    assert.match(await fsp.readFile(routerFile, 'utf8'), /mode:\s*'hash'/)
    await restoreProjectAssetPathPatches(root, patches)
    assert.equal(await fsp.readFile(routerFile, 'utf8'), original)
  })

  // 普通项目的同名根文件不属于 Nuxt2 路由入口。
  await withTempProject({ 'router.js': "new VueRouter({ mode: 'history' })\n" }, async (root) => {
    const patches = await applyProjectAssetPathPatches(root)
    assert.match(await fsp.readFile(path.join(root, 'router.js'), 'utf8'), /mode:\s*'history'/)
    await restoreProjectAssetPathPatches(root, patches)
  })
  console.log('project-path-patch.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
