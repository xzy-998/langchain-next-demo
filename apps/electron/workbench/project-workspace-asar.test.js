const assert = require('node:assert/strict')
const path = require('node:path')
const os = require('node:os')
const { spawnSync } = require('node:child_process')

// 在真实 Electron 主进程验证依赖中的 ASAR 按完整文件复制，不能被展开为虚拟目录。
async function verifyAsarCopy () {
  const fs = require('original-fs')
  const fsp = fs.promises
  const directory = process.argv[2]
  const root = path.join(directory, 'project')
  const relativeArchive = path.join('node_modules', 'sample', 'default_app.asar')
  await fsp.mkdir(path.join(root, '.git'), { recursive: true })
  await fsp.mkdir(path.dirname(path.join(root, relativeArchive)), { recursive: true })
  await fsp.writeFile(path.join(root, 'package.json'), '{"name":"asar-copy-test"}')
  const source = path.join(path.dirname(process.execPath), 'resources', 'default_app.asar')
  await fsp.copyFile(source, path.join(root, relativeArchive))
  const { withProjectWorkspace } = require('./project-workspace')
  await withProjectWorkspace(root, async (copyRoot) => {
    const archive = path.join(copyRoot, relativeArchive)
    assert.equal((await fsp.stat(archive)).isFile(), true)
    assert.deepEqual(await fsp.readFile(archive), await fsp.readFile(source))
  })
  const { getPlatformAdapter } = require('./platform-adapters')
  const previousOutput = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = path.join(directory, 'outputs')
  try {
    const adapter = getPlatformAdapter('win', {
      // 模拟构建器写出正常 ASAR，验证导出安装资源时同样不展开归档。
      runCommandStep: async (command, args) => {
        const output = args.find((arg) => arg.startsWith('--config.directories.output=')).split('=').slice(1).join('=')
        await fsp.copyFile(source, path.join(output, 'app.asar'))
      }
    })
    const result = await adapter.build({ projectRoot: root, electronNative: true })
    assert.deepEqual(await fsp.readFile(path.join(result.outputDirectory, 'app.asar')), await fsp.readFile(source))
  } finally {
    if (previousOutput === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previousOutput
  }
}

if (process.versions.electron) {
  const { app } = require('electron')
  // 测试不创建窗口，只使用 Electron 自带的正常归档样本，完成后立即退出。
  app.whenReady().then(verifyAsarCopy).then(() => {
    console.log('project-workspace-asar.test.js passed')
    app.exit(0)
  }).catch((error) => {
    console.error(error)
    app.exit(1)
  })
} else {
  const fs = require('node:fs')
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'project-workspace-asar-test-'))
  const env = { ...process.env }
  delete env.ELECTRON_RUN_AS_NODE
  try {
    const result = spawnSync(require('electron'), [__filename, directory], { env, encoding: 'utf8', windowsHide: true, timeout: 30000 })
    assert.equal(result.status, 0, result.stderr || result.error?.message)
    process.stdout.write(result.stdout)
  } finally {
    // Electron 退出后才清理归档，避免被其 ASAR 缓存持有文件句柄。
    if (path.dirname(directory) !== path.resolve(os.tmpdir()) || !path.basename(directory).startsWith('project-workspace-asar-test-')) throw new Error('ASAR 测试清理路径无效')
    fs.rmSync(directory, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 })
  }
}
