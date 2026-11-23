const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { getPlatformAdapter } = require('./platform-adapters')
const { getProjectExecutionRoot } = require('./project-workspace')

// 用真实 Node 样本替代桌面打包器，核对三平台参数、默认入口及取消/失败隔离。
async function main () {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'platform-entry-isolation-'))
  const root = path.join(directory, '业务 项目')
  const outputRoot = path.join(directory, 'artifacts')
  const previousOutputRoot = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = outputRoot
  const config = "module.exports = { publicPath: '/business/' }\n"
  try {
    await fsp.mkdir(path.join(root, 'node_modules', '.bin'), { recursive: true })
    await fsp.mkdir(path.join(root, '.git'))
    await fsp.writeFile(path.join(root, '.git', 'HEAD'), 'ref: refs/heads/master')
    const script = `
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const args = process.argv.slice(2)
const readArg = (key) => args[args.indexOf(key) + 1]
const platform = args.includes('--platform') ? readArg('--platform') : args.includes('--win') ? 'win' : args.includes('--mac') ? 'mac' : 'linux'
const mode = args.includes('--mode') ? readArg('--mode') : 'success'
assert.notEqual(process.cwd(), ${JSON.stringify(root)})
assert.equal(fs.existsSync('.git'), false)
assert.equal(fs.readFileSync(path.join(${JSON.stringify(root)}, 'vue.config.js'), 'utf8'), ${JSON.stringify(config)})
fs.writeFileSync('vue.config.js', '副本配置修改')
fs.writeFileSync('package-lock.json', '副本锁文件')
const output = args.find((arg) => arg.startsWith('--config.directories.output=')).split('=').slice(1).join('=')
assert.ok(path.isAbsolute(output))
const relativeOutput = path.relative(process.cwd(), output)
assert.ok(relativeOutput && relativeOutput !== '..' && !relativeOutput.startsWith('..' + path.sep) && !path.isAbsolute(relativeOutput), '打包器必须先向任务副本输出')
if (args.includes('--standalone')) {
  assert.ok(args.includes('--arch=ia32'), '独立 Win7 安装包沿用工作台选择的 32 位架构')
  assert.ok(args.includes('--version=1.2.3'), '独立安装包沿用确认版本')
}
fs.mkdirSync(output, { recursive: true })
fs.writeFileSync(path.join(output, 'partial.txt'), '构建中的半成品')
console.log('fixture:running')
if (mode === 'cancel') setInterval(() => {}, 1000)
else if (mode === 'fail') process.exitCode = 3
else {
  fs.unlinkSync(path.join(output, 'partial.txt'))
  const extension = {win:'exe',mac:'dmg',linux:'AppImage'}[platform]
  fs.writeFileSync(path.join(output, 'fixture.' + extension), 'fixture only')
}
`
    await fsp.writeFile(path.join(root, 'pack.js'), script)
    await fsp.writeFile(path.join(root, 'node_modules', 'pack.js'), script)
    const executable = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'electron-builder.cmd' : 'electron-builder')
    await fsp.writeFile(executable, process.platform === 'win32'
      ? `@"${process.execPath}" "%~dp0..\\pack.js" %*\r\n@exit /b %errorlevel%\r\n`
      : `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/../pack.js" "$@"\n`)
    if (process.platform !== 'win32') await fsp.chmod(executable, 0o755)
    for (const platform of ['win', 'mac', 'linux']) {
      for (const mode of ['success', 'fail', 'cancel', 'default']) {
        await fsp.writeFile(path.join(root, 'vue.config.js'), config)
        await fsp.writeFile(path.join(root, 'package-lock.json'), '原锁文件')
        await fsp.writeFile(path.join(root, 'removed.txt'), '待删除')
        await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ name: 'fixture', scripts: { package: `node pack.js --platform ${platform} --mode ${mode}` } }))
        const controller = new AbortController()
        let executionRoot
        let edited = false
        const result = getPlatformAdapter(platform).build({
          projectRoot: root, packageManager: 'npm', packageCommand: mode === 'default' ? '' : 'npm run package'
        }, {
          signal: controller.signal,
          // 收到真实子进程输出后模拟并发编辑，再按用例触发取消。
          onLog: (entry) => {
            if (edited || !String(typeof entry === 'string' ? entry : entry.text).includes('fixture:running')) return
            executionRoot = getProjectExecutionRoot(root)
            fs.writeFileSync(path.join(root, 'vue.config.js'), '用户并发修改')
            fs.writeFileSync(path.join(root, 'package-lock.json'), '用户新锁文件')
            fs.writeFileSync(path.join(root, 'new.txt'), '用户新增')
            fs.unlinkSync(path.join(root, 'removed.txt'))
            edited = true
            if (mode === 'cancel') controller.abort()
          }
        })
        if (mode === 'cancel') await assert.rejects(result, (error) => error.code === 'build-cancelled')
        else if (mode === 'fail') await assert.rejects(result, /命令执行失败|fixture:running/)
        else {
          const built = await result
          assert.equal(built.artifacts.length, 1, `${platform}/${mode} 应交付样本产物`)
          assert.equal(await fsp.readFile(built.artifacts[0], 'utf8'), 'fixture only')
          assert.ok(path.relative(outputRoot, built.outputDirectory).split(path.sep).every((part) => part !== '..'))
        }
        assert.equal(edited, true)
        assert.equal((await fsp.readdir(outputRoot, { recursive: true })).some((file) => path.basename(file) === 'partial.txt'), false, '失败和取消不得把半成品导出到产物目录')
        assert.notEqual(executionRoot, root)
        assert.equal(await fsp.stat(executionRoot).catch(() => null), null)
        assert.equal(await fsp.readFile(path.join(root, 'vue.config.js'), 'utf8'), '用户并发修改')
        assert.equal(await fsp.readFile(path.join(root, 'package-lock.json'), 'utf8'), '用户新锁文件')
        assert.equal(await fsp.readFile(path.join(root, 'new.txt'), 'utf8'), '用户新增')
        assert.equal(await fsp.stat(path.join(root, 'removed.txt')).catch(() => null), null, `${platform}/${mode} 不得恢复用户删除的文件`)
        assert.equal(await fsp.readFile(path.join(root, '.git', 'HEAD'), 'utf8'), 'ref: refs/heads/master')
      }
    }
    // 独立打包执行已识别的项目脚本，并将产物归入 Win7 32 位通道。
    await fsp.writeFile(path.join(root, 'vue.config.js'), config)
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({
      name: 'fixture',
      scripts: { 'build:win7': 'node pack.js --platform win --standalone' }
    }))
    const win7 = await getPlatformAdapter('win').build({
      projectRoot: root,
      packageManager: 'npm',
      packageCommand: 'npm run build:win7',
      standalonePackage: true,
      version: '1.2.3',
      nsisConfig: { windowsRuntime: 'win7', windowsArch: 'ia32' }
    })
    assert.equal(win7.artifacts.length, 1)
    assert.equal(path.basename(path.dirname(win7.outputDirectory)), 'win7-ia32')
  } finally {
    if (previousOutputRoot === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previousOutputRoot
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
  console.log('platform-adapters.test.js passed')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
