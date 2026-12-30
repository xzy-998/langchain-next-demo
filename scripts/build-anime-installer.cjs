const fs = require('node:fs/promises')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const { WIN7_CHROME_TARGET, WIN7_ELECTRON_VERSION } = require('../apps/electron/nsis/windows-runtime')

const root = path.resolve(__dirname, '..')
const electronRoot = path.join(root, 'apps', 'electron')
const frontendRoot = path.join(root, 'apps', 'vue-frontend')

// 使用本项目的 Node 与 npm 执行构建，保留每个步骤的输出与失败状态。
function run (entry, args, cwd, env = {}) {
  const result = spawnSync(process.execPath, [entry, ...args], {
    cwd, env: { ...process.env, ...env }, stdio: 'inherit', windowsHide: true
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`${path.basename(entry)} 执行失败，退出码：${result.status ?? result.signal}`)
}

// 独立安装包统一从已锁定的项目依赖构建，缺失的子项目工具按各自锁文件安装。
async function ensureTool (directory, relativeFile) {
  const entry = path.join(directory, relativeFile)
  if (!await fs.stat(entry).catch(() => null)) {
    run(process.env.npm_execpath, ['ci', '--include=dev', '--no-audit', '--no-fund'], directory)
  }
  await fs.access(entry)
  return entry
}

// 前端采用同源 API 地址，Win7 产物的脚本遵循 Chromium 108 语法范围。
async function prepareAnime (win7) {
  await ensureTool(frontendRoot, 'node_modules/vite/bin/vite.js')
  const nest = await ensureTool(root, 'node_modules/@nestjs/cli/bin/nest.js')
  run(process.env.npm_execpath, ['run', 'build', ...(win7 ? ['--', '--target', WIN7_CHROME_TARGET] : [])], frontendRoot, { VITE_API_BASE_URL: '.' })
  run(nest, ['build'], root)
}

// 只接受工作台输出目录、确认版本和已登记架构，避免误把宿主参数透传给打包器。
function readOptions (argv) {
  const options = { prepareOnly: false, win7: false, arch: 'x64', version: '', output: '' }
  const outputPrefix = '--config.directories.output='
  for (const argument of argv) {
    if (argument === '--prepare') options.prepareOnly = true
    else if (argument === '--win7') options.win7 = true
    else if (/^--arch=(x64|ia32)$/.test(argument)) options.arch = argument.slice(7)
    else if (/^--version=\d+\.\d+\.\d+$/.test(argument)) options.version = argument.slice(10)
    else if (argument.startsWith(outputPrefix) && argument.length > outputPrefix.length) options.output = argument.slice(outputPrefix.length)
    else throw new Error(`不支持的独立打包参数：${argument}`)
  }
  if (!options.win7 && options.arch !== 'x64') throw new Error('32 位安装包需使用 Windows 7 通道')
  return options
}

// 将已编译前后端和生产依赖放入本次临时应用，按目标位数准备 FFmpeg。
async function makeInstaller (options) {
  const builder = await ensureTool(electronRoot, 'node_modules/electron-builder/cli.js')
  const rootPackage = require('../package.json')
  const channel = options.win7 ? (options.arch === 'ia32' ? 'win7-ia32' : 'win7') : 'win'
  const output = path.resolve(root, options.output || path.join('output', 'anime-installers', channel))
  const stage = await fs.mkdtemp(path.join(root, '.anime-installer-'))
  try {
    const backend = path.join(stage, 'nest-backend')
    await fs.mkdir(backend)
    for (const file of ['package.json', 'package-lock.json']) await fs.copyFile(path.join(root, file), path.join(backend, file))
    await fs.cp(path.join(root, 'dist'), path.join(backend, 'dist'), { recursive: true })
    await fs.cp(path.join(frontendRoot, 'dist'), path.join(stage, 'anime-frontend'), { recursive: true })
    await fs.cp(path.join(root, 'scripts', 'local-diffusion'), path.join(stage, 'local-diffusion-scripts'), { recursive: true })
    run(process.env.npm_execpath, ['ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'], backend)
    const ffmpeg = path.join(backend, 'node_modules', 'ffmpeg-static')
    const localFfmpeg = path.join(root, 'node_modules', 'ffmpeg-static')
    const localBinary = path.join(localFfmpeg, 'ffmpeg.exe')
    const localVersion = await fs.readFile(path.join(localFfmpeg, 'package.json'), 'utf8').then(value => JSON.parse(value).version, () => '')
    if (options.arch === process.arch && localVersion === rootPackage.dependencies['ffmpeg-static'] && await fs.stat(localBinary).catch(() => null)) {
      for (const file of ['ffmpeg.exe', 'ffmpeg.exe.LICENSE', 'ffmpeg.exe.README']) {
        const source = path.join(localFfmpeg, file)
        if (file === 'ffmpeg.exe' || await fs.stat(source).catch(() => null)) await fs.copyFile(source, path.join(ffmpeg, file))
      }
    } else {
      // FFmpeg 6.1.1 没有 Windows 32 位资产，Win7 32 位使用项目上游仍提供的 6.0。
      run(path.join(ffmpeg, 'install.js'), [], ffmpeg, {
        npm_config_platform: 'win32', npm_config_arch: options.arch,
        ...(options.arch === 'ia32' ? { FFMPEG_BINARY_RELEASE: 'b6.0' } : {})
      })
    }
    await fs.access(path.join(ffmpeg, 'ffmpeg.exe'))

    for (const file of ['main.cjs', 'backend.cjs']) await fs.copyFile(path.join(electronRoot, 'anime', file), path.join(stage, file))
    await fs.writeFile(path.join(stage, 'package.json'), JSON.stringify({
      name: rootPackage.name, version: options.version || rootPackage.version, description: rootPackage.description,
      author: rootPackage.author, private: true, main: 'main.cjs'
    }))
    const version = options.win7 ? WIN7_ELECTRON_VERSION : require('../apps/electron/node_modules/electron/package.json').version
    const localDist = path.join(electronRoot, 'node_modules', 'electron', 'dist')
    const installedVersion = await fs.readFile(path.join(localDist, 'version'), 'utf8').catch(() => '')
    const distArgs = !options.win7 && process.arch === options.arch && installedVersion.trim() === version
      ? [`--config.electronDist=${localDist}`] : []
    run(builder, [
      '--projectDir', stage, '--config', path.join(electronRoot, 'anime', 'electron-builder.cjs'),
      '--win', 'nsis', `--${options.arch}`, `--config.electronVersion=${version}`,
      ...distArgs, `--config.directories.output=${output}`, '--publish', 'never'
    ], root)
  } finally {
    await fs.rm(stage, { force: true, recursive: true, maxRetries: 3 })
  }
}

// 工作台每次都能从独立副本重新构建，失败重试无需依赖上次副本的临时文件。
async function main () {
  if (!process.env.npm_execpath) throw new Error('请使用 npm 运行独立应用构建命令')
  const options = readOptions(process.argv.slice(2))
  if (!options.prepareOnly && process.platform !== 'win32') throw new Error('Windows 安装包需要在 Windows 上构建')
  await prepareAnime(options.win7)
  if (!options.prepareOnly) await makeInstaller(options)
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
