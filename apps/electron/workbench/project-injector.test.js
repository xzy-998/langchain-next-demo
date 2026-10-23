const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { cleanupInjectedFiles, injectProjectFiles, restoreLeftoverProjectInjection } = require('./project-injector')

async function withTempProject (files, callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-injector-'))
  await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({
    name: 'demo',
    version: '1.0.0',
    dependencies: { vue: '^2.6.11' }
  }, null, 2))
  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = path.join(root, relativePath)
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, content, 'utf8')
  }
  try {
    await callback(root)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

function exists (root, relativePath) {
  return fsp.stat(path.join(root, relativePath)).then(() => true, () => false)
}

async function run () {
  await withTempProject({
    'vue.config.js': 'module.exports = {\n  lintOnSave: false\n}\n',
    'src/App.vue': '<template><div id="app">page</div></template>\n'
  }, async (root) => {
    const originalConfig = await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8')
    const session = await injectProjectFiles(root)
    assert.equal(await exists(root, 'electron/main.js'), true, '应写入临时 Electron 运行文件')
    assert.equal(await exists(root, 'electron/preload.js'), true, '应写入 preload')
    assert.equal(await exists(root, 'electron/chat-cache.js'), true, '安装包运行时必须包含会话文件缓存模块')
    assert.match(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), /publicPath:\s*'\.\/'/)
    await cleanupInjectedFiles(root, session)
    assert.equal(await exists(root, 'electron/main.js'), false, '清理后必须删除注入的运行文件')
    assert.equal(await exists(root, 'electron'), false, '空的 electron 目录也要删掉')
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), originalConfig, '配置文件必须恢复原文')
  })

  await withTempProject({
    'vue.config.js': 'module.exports = {\n  lintOnSave: false\n}\n'
  }, async (root) => {
    await injectProjectFiles(root)
    assert.equal(await exists(root, 'electron/main.js'), true, '模拟取消前文件应已注入')
    const leftover = await restoreLeftoverProjectInjection(root)
    assert.ok(leftover.injected.length > 0, '取消后应能从记录里找回注入文件')
    assert.equal(await exists(root, 'electron/main.js'), false, '取消后必须撤回注入文件')
    assert.match(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), /lintOnSave:\s*false/)
    assert.equal(/publicPath:\s*'\.\/'/.test(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8')), false, '取消后必须撤回路径补丁')
  })

  await withTempProject({
    'vue.config.js': 'module.exports = {\n  lintOnSave: false\n}\n'
  }, async (root) => {
    await injectProjectFiles(root)
    await cleanupInjectedFiles(root, { injected: [], pathPatches: [], createdDirectories: [] })
    assert.equal(await exists(root, 'electron/main.js'), false, '即使当前会话为空，也要按记录撤回残留注入')
  })

  console.log('project-injector.test.js passed')
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
