const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const crypto = require('node:crypto')
const { test } = require('node:test')
const { detectProject } = require('./project-detector')
const { sanitizeBuildProfile } = require('./handlers/shared')
const { runDiagnostics } = require('./build-diagnostics')
const { createOrchestratorServices, registerBuildHandlers } = require('./handlers/build-handlers')
const adapters = require('./platform-adapters')
const { validateUpdateMetadata } = require('./artifact-validator')

// 创建文本产物及标准更新元数据，验证文件命名时不生成任何伪安装包。
async function withTextArtifact (callback) {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'builder-artifact-names-'))
  const output = path.join(directory, 'output')
  const source = path.join(output, '项目 Setup 1.0.0.txt')
  const target = path.join(output, '项目-Setup-1.0.0.txt')
  const metadataPath = path.join(output, 'latest.yml')
  const content = Buffer.from('真实文本产物，保持全部字节')
  const metadata = {
    version: '1.0.0',
    files: [{ url: path.basename(target), sha512: crypto.createHash('sha512').update(content).digest('base64'), size: content.length }],
    path: path.basename(target),
    releaseDate: '2026-10-27T00:00:00.000Z'
  }
  try {
    await fsp.mkdir(output)
    await fsp.writeFile(source, content)
    await fsp.writeFile(metadataPath, JSON.stringify(metadata))
    return await callback({ directory, output, source, target, metadataPath, metadata, content })
  } finally {
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()))
    await fsp.rm(directory, { recursive: true, force: true })
  }
}

// 创建只有真实文本入口的原生 Electron 项目；测试不生成或执行安装程序。
async function withNativeProject (scripts, callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'native-electron-source-'))
  try {
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({
      name: 'native-electron-source', version: '1.0.0', main: 'main.js',
      devDependencies: { electron: '^28.1.4' }, scripts
    }))
    await fsp.writeFile(path.join(root, 'main.js'), "require('electron')\n")
    await fsp.writeFile(path.join(root, 'preload.js'), '// 原生预加载入口\n')
    await fsp.writeFile(path.join(root, 'index.html'), '<html>原生页面</html>')
    return await callback(root)
  } finally {
    assert.equal(path.dirname(root), path.resolve(os.tmpdir()))
    await fsp.rm(root, { recursive: true, force: true })
  }
}

test('原生项目依据 Electron 依赖和有效主入口识别，无需伪造前端脚本', async () => {
  await withNativeProject({ start: 'electron .' }, async (root) => {
    const project = await detectProject(root)
    assert.equal(project.electronNative, true)
    assert.equal(project.packager, 'electron-builder')
    assert.equal(project.commands.build, '')
    const packageFile = path.join(root, 'package.json')
    const config = JSON.parse(await fsp.readFile(packageFile, 'utf8'))
    delete config.devDependencies.electron
    await fsp.writeFile(packageFile, JSON.stringify(config))
    assert.equal((await detectProject(root)).electronNative, false, '普通 Node 主入口不能冒充 Electron 应用')
    config.devDependencies.electron = '^28.1.4'
    await fsp.writeFile(packageFile, JSON.stringify(config))
    await fsp.rm(path.join(root, 'main.js'))
    assert.equal((await detectProject(root)).electronNative, false)
  })
})

test('原生 Builder 脚本不作为前端构建，独立准备脚本仍执行', async () => {
  await withNativeProject({ build: 'electron-builder', package: 'electron-packager .' }, async (root) => {
    const project = await detectProject(root)
    assert.equal(project.electronNative, true)
    assert.equal(project.commands.build, '')
    const profile = sanitizeBuildProfile(project, { buildCommand: 'npm run build', packageCommand: 'npm run package' })
    assert.equal(profile.buildCommand, '')
    assert.equal(profile.packageCommand, '')
    assert.equal(profile.electronNative, true)
    assert.equal(sanitizeBuildProfile(project, { packageCommand: 'npm run build' }).packageCommand, '', '旧桌面脚本应被忽略，不能回落到前端或被再次执行')
    const skipped = await createOrchestratorServices(null).businessBuild(project, profile, {})
    assert.equal(skipped.skipped, true)
    assert.match(skipped.reason, /前端/)
    const packageFile = path.join(root, 'package.json')
    const config = JSON.parse(await fsp.readFile(packageFile, 'utf8'))
    config.scripts['build:prepare'] = 'node prepare.js'
    await fsp.writeFile(packageFile, JSON.stringify(config))
    assert.equal((await detectProject(root)).commands.build, 'npm run build:prepare')
  })
})

test('无前端的原生项目诊断通过，但普通网页仍校验缺失脚本', async () => {
  await withNativeProject({ start: 'electron .' }, async (root) => {
    const project = await detectProject(root)
    assert.equal(project.electronNative, true)
    const profile = sanitizeBuildProfile(project, { targetPlatform: 'win', version: '1.0.0', packageDesktop: true })
    const report = await runDiagnostics(project, profile, { platform: 'win32' })
    assert.equal(report.status, 'passed')
    assert.match(report.items.find(item => item.id === 'build-command').actual, /无需前端/)
    const webReport = await runDiagnostics({ ...project, electronNative: false }, { ...profile, electronNative: false }, { platform: 'win32' })
    assert.equal(webReport.items.find(item => item.id === 'build-command').status, 'blocked')
  })
})

test('原生项目保留明确的前端脚本及参数，不用默认脚本覆盖用户选择', async () => {
  await withNativeProject({ build: 'vite build', 'build:prod': 'vite build', package: 'electron-builder' }, async (root) => {
    const project = await detectProject(root)
    const command = 'npm run build:prod -- --mode production'
    const profile = sanitizeBuildProfile(project, { buildCommand: command, nsisConfig: {} })
    assert.equal(profile.buildCommand, command)
    assert.equal(profile.nsisConfig.buildCommand, command)
    assert.equal(sanitizeBuildProfile(project, { buildCommand: 'npm run package' }).buildCommand, 'npm run build', '桌面脚本不能用作前端构建')
  })
})

test('安装版优先使用项目本地 Builder，外部 Node 不会收到 ASAR 内的工具路径', async () => {
  assert.equal(typeof adapters.resolveNativeBuilderTool, 'function')
  await withNativeProject({ start: 'electron .' }, async (root) => {
    const appRoot = path.join(root, 'installed', 'resources', 'app.asar')
    const archiveCli = path.join(appRoot, 'node_modules', 'electron-builder', 'cli.js')
    await fsp.mkdir(path.dirname(archiveCli), { recursive: true })
    await fsp.writeFile(archiveCli, '// 归档内的文本样本，禁止执行\n')
    assert.throws(() => adapters.resolveNativeBuilderTool(root, { appRoot }), error => error.code === 'native-builder-unavailable')
    const projectCli = path.join(root, 'node_modules', 'electron-builder', 'cli.js')
    await fsp.mkdir(path.dirname(projectCli), { recursive: true })
    await fsp.writeFile(projectCli, '// 本地工具文本样本，禁止执行\n')
    assert.equal(await fsp.realpath(adapters.resolveNativeBuilderTool(root, { appRoot })), await fsp.realpath(projectCli))
    const command = adapters.createNativeBuilderCommand(root, path.join(root, 'output'), 'win', {}, { appRoot })
    assert.equal(await fsp.realpath(command.args[0]), await fsp.realpath(projectCli))
    assert.ok(!command.args[0].includes('app.asar'))
  })
})

test('开发版可复用物理 Builder，安装版缺工具时在诊断明确阻断', async () => {
  assert.equal(typeof adapters.resolveNativeBuilderTool, 'function')
  await withNativeProject({ start: 'electron .' }, async (root) => {
    assert.match(adapters.resolveNativeBuilderTool(root), /electron-builder[\\/]cli\.js$/)
    const project = await detectProject(root)
    const profile = sanitizeBuildProfile(project, { targetPlatform: 'win', version: '1.0.0', packageDesktop: true })
    const nativeBuilderOptions = { appRoot: path.join(root, 'installed', 'resources', 'app.asar') }
    const report = await runDiagnostics(project, profile, { platform: 'win32', nativeBuilderOptions })
    const tool = report.items.find(item => item.id === 'native-builder-tool')
    assert.equal(tool?.status, 'blocked')
    assert.match(tool.actual, /electron-builder/)
    const adapterReport = await adapters.getPlatformAdapter('win', { nativeBuilderOptions }).diagnose(profile)
    assert.equal(adapterReport.code, 'native-builder-unavailable')
  })
})

test('原生打包仅复用版本一致且入口存在的项目 Electron dist', async () => {
  await withNativeProject({ start: 'electron .' }, async (root) => {
    const electronRoot = path.join(root, 'node_modules', 'electron')
    const dist = path.join(electronRoot, 'dist')
    const executable = path.join(dist, 'electron.exe')
    await fsp.mkdir(dist, { recursive: true })
    await fsp.writeFile(path.join(electronRoot, 'package.json'), JSON.stringify({ name: 'electron', version: '28.1.4' }))
    await fsp.writeFile(path.join(dist, 'version'), '28.1.4\n')
    let executableExists = true
    const fileSystem = {
      ...fs,
      // 只模拟官方入口的文件状态，不创建或执行任何 PE 文件。
      statSync (file, ...args) {
        if (file === executable) {
          if (!executableExists) throw Object.assign(new Error('入口不存在'), { code: 'ENOENT' })
          return { isFile: () => true }
        }
        return fs.statSync(file, ...args)
      }
    }
    // 只检查将交给 Builder 的参数，不启动构建命令。
    const create = () => adapters.createNativeBuilderCommand(root, path.join(root, 'output'), 'win', {}, { fileSystem })
    const flag = `--config.electronDist=${dist}`
    assert.ok(create().args.includes(flag), '版本一致时应使用当前项目已安装的物理运行时')
    executableExists = false
    assert.equal(create().args.some(arg => arg.startsWith('--config.electronDist=')), false)
    executableExists = true
    await fsp.writeFile(path.join(dist, 'version'), '29.0.0')
    assert.equal(create().args.some(arg => arg.startsWith('--config.electronDist=')), false, '版本不一致不能复用')
    await fsp.writeFile(path.join(dist, 'version'), '28.1.4')
    const packageFile = path.join(root, 'package.json')
    const config = JSON.parse(await fsp.readFile(packageFile, 'utf8'))
    config.build = { electronDist: 'custom-runtime' }
    await fsp.writeFile(packageFile, JSON.stringify(config))
    assert.equal(create().args.some(arg => arg.startsWith('--config.electronDist=')), false, '不能覆盖 package.json 的明确运行时配置')
    delete config.build
    await fsp.writeFile(packageFile, JSON.stringify(config))
    await fsp.writeFile(path.join(root, 'electron-builder.yml'), 'electronDist: custom-runtime\n')
    assert.equal(create().args.some(arg => arg.startsWith('--config.electronDist=')), false, '不能覆盖 Builder 配置文件的明确运行时配置')
  })
})

test('按元数据哈希严格关联文本产物并同步改名 blockmap，不修改内容和元数据', async () => {
  assert.equal(typeof adapters.alignBuilderArtifactNames, 'function')
  await withTextArtifact(async ({ output, source, target, metadataPath, content }) => {
    const metadataBefore = await fsp.readFile(metadataPath)
    await fsp.writeFile(`${source}.blockmap`, '原始 blockmap 内容')
    const artifacts = await adapters.alignBuilderArtifactNames(output, [source], metadataPath)
    assert.deepEqual(await Promise.all(artifacts.map(artifact => fsp.realpath(artifact))), [await fsp.realpath(target)])
    assert.deepEqual(await fsp.readFile(target), content)
    assert.equal(await fsp.readFile(`${target}.blockmap`, 'utf8'), '原始 blockmap 内容')
    assert.equal(await fsp.stat(source).catch(() => null), null)
    assert.equal(await fsp.stat(`${source}.blockmap`).catch(() => null), null)
    assert.deepEqual(await fsp.readFile(metadataPath), metadataBefore)
    assert.equal((await validateUpdateMetadata(metadataPath, target, { version: '1.0.0' })).status, 'passed', '改名后必须通过原有严格元数据校验')
  })
})

test('元数据哈希或大小不匹配时保留原始文件和路径，交给原有校验阻断', async () => {
  assert.equal(typeof adapters.alignBuilderArtifactNames, 'function')
  await withTextArtifact(async ({ output, source, target, metadataPath, metadata }) => {
    await fsp.writeFile(metadataPath, JSON.stringify({ ...metadata, files: [{ ...metadata.files[0], sha512: 'invalid-digest' }] }))
    assert.deepEqual(await adapters.alignBuilderArtifactNames(output, [source], metadataPath), [source])
    await fsp.writeFile(metadataPath, JSON.stringify({ ...metadata, files: [{ ...metadata.files[0], size: 1 }] }))
    assert.deepEqual(await adapters.alignBuilderArtifactNames(output, [source], metadataPath), [source])
    assert.ok(await fsp.stat(source))
    assert.equal(await fsp.stat(target).catch(() => null), null)
    assert.equal((await validateUpdateMetadata(metadataPath, source)).status, 'blocked')
  })
})

test('元数据产物名拒绝目录穿越和绝对路径，不写入产物目录之外', async () => {
  assert.equal(typeof adapters.alignBuilderArtifactNames, 'function')
  await withTextArtifact(async ({ output, source, metadataPath, metadata }) => {
    for (const url of ['../outside.txt', 'nested/file.txt', 'C:\\outside.txt', '/outside.txt']) {
      await fsp.writeFile(metadataPath, JSON.stringify({ ...metadata, files: [{ ...metadata.files[0], url }] }))
      await assert.rejects(adapters.alignBuilderArtifactNames(output, [source], metadataPath), error => error.code === 'unsafe-builder-artifact-name')
      assert.ok(await fsp.stat(source))
    }
  })
})

test('安装包或 blockmap 目标存在时提前拒绝改名，不覆盖已有内容', async () => {
  assert.equal(typeof adapters.alignBuilderArtifactNames, 'function')
  await withTextArtifact(async ({ output, source, target, metadataPath }) => {
    await fsp.writeFile(target, '已有文件')
    await assert.rejects(adapters.alignBuilderArtifactNames(output, [source], metadataPath), /已存在/)
    assert.equal(await fsp.readFile(target, 'utf8'), '已有文件')
    assert.ok(await fsp.stat(source))
    await fsp.unlink(target)
    await fsp.writeFile(`${source}.blockmap`, '原始 blockmap')
    await fsp.writeFile(`${target}.blockmap`, '已有 blockmap')
    await assert.rejects(adapters.alignBuilderArtifactNames(output, [source], metadataPath), /已存在/)
    assert.equal(await fsp.readFile(`${target}.blockmap`, 'utf8'), '已有 blockmap')
    assert.ok(await fsp.stat(source))
    assert.equal(await fsp.stat(target).catch(() => null), null)
  })
})

test('拒绝改名导出目录外的源文件', async () => {
  await withTextArtifact(async ({ directory, output, target, metadataPath, content }) => {
    const outside = path.join(directory, 'outside.txt')
    await fsp.writeFile(outside, content)
    await assert.rejects(adapters.alignBuilderArtifactNames(output, [outside], metadataPath), /导出目录/)
    assert.deepEqual(await fsp.readFile(outside), content)
    assert.equal(await fsp.stat(target).catch(() => null), null)
  })
})

test('真实构建处理器保留原生主入口，不能注入网页运行时', async () => {
  await withNativeProject({ start: 'electron .' }, async (root) => {
    execFileSync('git', ['init', '--quiet'], { cwd: root })
    execFileSync('git', ['add', '.'], { cwd: root })
    execFileSync('git', ['-c', 'user.name=Build Test', '-c', 'user.email=build@example.test', '-c', 'commit.gpgsign=false', 'commit', '--quiet', '-m', '初始提交'], { cwd: root })
    const project = await detectProject(root)
    assert.equal(project.electronNative, true)
    const handlers = new Map()
    registerBuildHandlers((channel, handler) => handlers.set(channel, handler), {
      selectedProjectRoots: new Map([[root, project]]),
      sendEvent: () => {},
      taskRegistry: {
        begin: async () => ({ id: 'native-entry', signal: new AbortController().signal }),
        setStage: async () => {}, log: async () => {}, complete: async () => {}
      },
      orchestrator: {
        // 只观察真实项目目录和配置，不调用任何打包进程。
        start: async (request) => {
          const { getProjectExecutionRoot } = require('./project-workspace')
          const executionRoot = getProjectExecutionRoot(root)
          assert.equal(executionRoot, root)
          assert.equal(await fsp.stat(path.join(executionRoot, 'electron')).catch(() => null), null)
          assert.equal(await fsp.readFile(path.join(executionRoot, 'main.js'), 'utf8'), "require('electron')\n")
          assert.equal(request.profile.buildCommand, '')
          assert.equal(request.profile.electronNative, true)
          return { status: 'failed', steps: [], error: { message: '仅检查处理器边界' } }
        }
      }
    })
    await handlers.get('workbench:start-build')({}, { project, profile: { targetPlatform: 'win' }, allowTemporaryInjection: true })
    assert.equal(await fsp.stat(path.join(root, 'electron')).catch(() => null), null)
  })
})

test('原生打包使用宿主 Builder、真实项目副本和 NSIS 参数，保留全部入口文本', async () => {
  assert.equal(typeof adapters.createNativeBuilderCommand, 'function')
  const outputRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'native-builder-receipt-'))
  const previousOutputRoot = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = outputRoot
  try {
    await withNativeProject({ package: 'electron-packager .' }, async (root) => {
      const project = await detectProject(root)
      let called = false
      const adapter = adapters.getPlatformAdapter('win', {
        // 在命令边界截获真实参数，仅导出 JSON 凭据，不写任何伪安装包。
        runCommandStep: async (command, args, options) => {
          called = true
          assert.ok(args.includes('--win'))
          assert.equal(args[args.indexOf('--win') + 1], 'nsis')
          assert.ok(args.includes('--publish'))
          assert.ok(args.includes('never'))
          assert.notEqual(options.cwd, root)
          assert.equal(args[args.indexOf('--projectDir') + 1], options.cwd)
          assert.match(args[0], /electron-builder[\\/]cli\.js$/)
          for (const name of ['main.js', 'preload.js', 'index.html']) {
            assert.equal(await fsp.readFile(path.join(options.cwd, name), 'utf8'), await fsp.readFile(path.join(root, name), 'utf8'))
          }
          const output = args.find(arg => arg.startsWith('--config.directories.output=')).slice('--config.directories.output='.length)
          assert.ok(output.startsWith(options.cwd + path.sep))
          await fsp.writeFile(path.join(output, 'build-receipt.json'), JSON.stringify({ command, args }))
          await fsp.writeFile(path.join(output, 'latest.yml'), 'version: 1.0.0\n')
        }
      })
      const result = await adapter.build({ projectRoot: root, electronNative: project.electronNative, packageCommand: 'npm run package' })
      assert.equal(called, true)
      assert.deepEqual(result.artifacts, [])
      assert.ok(await fsp.stat(path.join(result.outputDirectory, 'build-receipt.json')))
      assert.equal(result.metadataPath, path.join(result.outputDirectory, 'latest.yml'), 'Builder 元数据必须交给统一流水线校验')
    })
  } finally {
    if (previousOutputRoot === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previousOutputRoot
    assert.equal(path.dirname(outputRoot), path.resolve(os.tmpdir()))
    await fsp.rm(outputRoot, { recursive: true, force: true })
  }
})
