const assert = require('node:assert/strict')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { cleanupInjectedFiles, injectProjectFiles, restoreLeftoverProjectInjection, withProjectInjection } = require('./project-injector')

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
  // 打包运行期间原项目也必须保持原文，不能依赖结束后的恢复来保护 Git 提交。
  await withTempProject({
    'vue.config.js': "module.exports = {\n  publicPath: '/tender/'\n}\n",
    'src/router/index.js': "import { createWebHistory } from 'vue-router'\ncreateWebHistory('/tender/')\n",
    'src/App.vue': '<template><div id="app">page</div></template>\n',
    'node_modules/example/index.js': 'original dependency',
    '.git/HEAD': 'ref: refs/heads/master\n'
  }, async (root) => {
    const config = await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8')
    let executionRoot
    await assert.rejects(withProjectInjection({ root }, async (workspaceRoot) => {
      assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), config, '执行期间不得改写原项目配置')
      assert.equal(await exists(root, 'electron/main.js'), false, '执行期间不得向原项目注入 Electron 文件')
      executionRoot = workspaceRoot
      assert.notEqual(workspaceRoot, root)
      assert.equal(await exists(workspaceRoot, '.git'), false, '构建副本不能携带 Git 元数据')
      assert.match(await fsp.readFile(path.join(workspaceRoot, 'vue.config.js'), 'utf8'), /publicPath:\s*'\.\/'/)
      await fsp.writeFile(path.join(workspaceRoot, 'node_modules/example/index.js'), 'build changed dependency')
      await fsp.writeFile(path.join(root, 'vue.config.js'), 'user edited during build')
      throw new Error('模拟构建失败')
    }), /模拟构建失败/)
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), 'user edited during build', '清理不能覆盖构建期间的用户改动')
    assert.equal(await fsp.readFile(path.join(root, 'node_modules/example/index.js'), 'utf8'), 'original dependency')
    assert.equal(await fsp.stat(executionRoot).then(() => true, () => false), false, '失败后只清理本次副本')
  })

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

  // 旧恢复记录遇到用户已修改的文件也不得强制覆盖或删除。
  await withTempProject({ 'vue.config.js': 'module.exports = {}\n' }, async (root) => {
    const session = await injectProjectFiles(root)
    await fsp.writeFile(path.join(root, 'vue.config.js'), 'user config')
    await fsp.writeFile(path.join(root, 'electron/main.js'), 'user runtime')
    const cleanup = await cleanupInjectedFiles(root, session)
    assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), 'user config')
    assert.equal(await fsp.readFile(path.join(root, 'electron/main.js'), 'utf8'), 'user runtime')
    assert.ok(cleanup.skipped.includes('vue.config.js'))
    assert.ok(cleanup.skipped.includes('electron/main.js'))
  })

  console.log('project-injector.test.js passed')
}

run().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
