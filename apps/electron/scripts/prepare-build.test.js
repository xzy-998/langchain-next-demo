const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { buildPreparedBusinessPage } = require('./prepare-build')
const { createDefaultRuntimeResourcePaths } = require('../workbench/runtime-resource-manager')

// 构建准备须在副本补齐缺失标题栏，并将页面交付到业务源目录之外。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'prepare-business-page-'))
  const appRoot = path.join(directory, 'electron')
  const projectRoot = path.join(appRoot, 'vue-userList')
  const outputDirectory = path.join(appRoot, '.electron-data', 'prepared-business-dist')
  const appSource = '<template><headers /></template><script>import headers from "./header.vue"; export default { components: { headers } }</script>'
  try {
    await fsp.mkdir(path.join(projectRoot, 'src'), { recursive: true })
    await fsp.mkdir(path.join(appRoot, '.git'))
    await fsp.writeFile(path.join(projectRoot, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { build: 'node generate.js vue-cli-service' }, dependencies: { vue: '2.6.14', '@vue/cli-service': '4.5.19' } }))
    await fsp.writeFile(path.join(projectRoot, 'src', 'App.vue'), appSource)
    await fsp.writeFile(path.join(projectRoot, 'src', 'user.txt'), '原内容')
    await fsp.writeFile(path.join(projectRoot, 'vue.config.js'), "module.exports = { publicPath: '/' }")
    await fsp.writeFile(path.join(projectRoot, 'generate.js'), `
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
assert.notEqual(process.cwd(), ${JSON.stringify(projectRoot)})
assert.ok(fs.existsSync('src/header.vue'), '副本必须补齐 App.vue 已引用的标题栏')
assert.equal(fs.existsSync(path.join(${JSON.stringify(projectRoot)}, 'src/header.vue')), false, '原项目不能临时补文件')
fs.writeFileSync(path.join(${JSON.stringify(projectRoot)}, 'src/user.txt'), '用户并发编辑')
if (process.argv.includes('--fail')) throw Error('样本准备失败')
const output = process.argv[process.argv.indexOf('--dest') + 1]
assert.ok(output.startsWith(process.cwd() + path.sep))
fs.mkdirSync(output, { recursive: true })
fs.writeFileSync(path.join(output, 'index.html'), '<html><body>prepared sample</body></html>')
fs.writeFileSync(path.join(output, 'execution-root.txt'), process.cwd())
`)
    await buildPreparedBusinessPage(projectRoot, outputDirectory)
    const resources = createDefaultRuntimeResourcePaths({ appRoot })
    assert.match(await fsp.readFile(path.join(resources.businessDist, 'index.html'), 'utf8'), /prepared sample/)
    const executionRoot = await fsp.readFile(path.join(outputDirectory, 'execution-root.txt'), 'utf8')
    assert.equal(fs.existsSync(executionRoot), false)
    assert.equal(await fsp.readFile(path.join(projectRoot, 'src', 'App.vue'), 'utf8'), appSource)
    assert.equal(await fsp.readFile(path.join(projectRoot, 'src', 'user.txt'), 'utf8'), '用户并发编辑')
    assert.equal(fs.existsSync(path.join(projectRoot, 'src', 'header.vue')), false)
    assert.equal(fs.existsSync(path.join(projectRoot, 'dist')), false)
    const pkg = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8'))
    pkg.scripts.build += ' --fail'
    await fsp.writeFile(path.join(projectRoot, 'package.json'), JSON.stringify(pkg))
    const failedOutput = path.join(appRoot, '.electron-data', 'failed-business-dist')
    await assert.rejects(buildPreparedBusinessPage(projectRoot, failedOutput), /命令执行失败/)
    assert.equal(fs.existsSync(failedOutput), false)
    assert.equal(await fsp.readFile(path.join(projectRoot, 'src', 'App.vue'), 'utf8'), appSource)
    assert.equal(await fsp.readFile(path.join(projectRoot, 'src', 'user.txt'), 'utf8'), '用户并发编辑')
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('prepare-build.test.js passed')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
