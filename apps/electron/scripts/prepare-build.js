const crypto = require('crypto')
const fs = require('fs')
const fsp = fs.promises
const path = require('path')
const { spawnSync } = require('child_process')
const { setupProject } = require('./setup-project')
const { writeFileAtomic } = require("../workbench/atomic-write")
const { buildBusinessFrontend } = require('../nsis/frontend-build')
const { detectProjectBuildMode } = require('../workbench/project/project-config')
const { detectUseVue3Header, getInjectedHeaderPath, resolveProjectHeaderColor } = require('../workbench/project-header-patch')

const electronRoot = path.resolve(__dirname, "..")
const projectRoot = path.resolve(electronRoot, '../..')
const cacheFile = path.join(electronRoot, '.electron-data', 'prepare-cache.json')
const nestDirectory = path.join(electronRoot, '.electron-data', 'nest-backend')
const nestBuildFiles = ['package.json', 'package-lock.json', 'nest-cli.json', 'tsconfig.json', 'tsconfig.build.json']
const sourceExtensions = new Set(['.js', '.ts', '.vue', '.css', '.json', '.html', '.scss', '.less'])

// 在目标目录执行构建需要的 npm 命令。
function runNpm (args, cwd, env = process.env) {
  const command = process.platform === 'win32' ? (process.env.ComSpec || 'cmd.exe') : 'npm'
  const npmArgs = process.platform === 'win32' ? ['/d', '/s', '/c', 'npm.cmd', ...args] : args
  const result = spawnSync(command, npmArgs, { cwd, env, stdio: 'inherit', windowsHide: true })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw Object.assign(new Error(`npm ${args.join(' ')} 执行失败：${result.signal || result.status}`), { exitCode: result.status || 1 })
  }
}

// 计算单个输入文件的内容指纹。
async function hashFile (filePath) {
  const data = await fsp.readFile(filePath).catch(() => null)
  if (!data) return ''
  return crypto.createHash('sha256').update(data).digest('hex')
}

// 按稳定顺序计算目录输入指纹，可指定空扩展名集合以包含所有资源。
async function hashDirectory (directory, extensions = sourceExtensions) {
  const hash = crypto.createHash('sha256')
  const stack = [directory]
  while (stack.length) {
    const current = stack.pop()
    const entries = await fsp.readdir(current, { withFileTypes: true }).catch(() => [])
    for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
      if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue
      const fullPath = path.join(current, entry.name)
      if (entry.isDirectory()) stack.push(fullPath)
      else if (!extensions || extensions.has(path.extname(entry.name).toLowerCase())) {
        hash.update(path.relative(directory, fullPath))
        hash.update(await fsp.readFile(fullPath))
      }
    }
  }
  return hash.digest('hex')
}

// 覆盖主进程、预加载、打包配置及注入资源，避免只改 Electron 代码时复用旧安装包。
async function hashRuntimeSources () {
  const entries = await fsp.readdir(electronRoot, { withFileTypes: true })
  const files = entries.filter((entry) => entry.isFile() && /\.(?:js|json|yml|html|css)$/.test(entry.name) && !entry.name.includes('.test.') && entry.name !== 'workspace-selection.json')
  const hashes = await Promise.all(files.sort((left, right) => left.name.localeCompare(right.name)).map(async (entry) => [entry.name, await hashFile(path.join(electronRoot, entry.name))]))
  // 归档后的命令脚本同样属于构建输入，修改它们必须使旧缓存失效。
  for (const directory of ['scripts', 'workbench', 'nsis', 'injected-runtime', 'icon']) {
    hashes.push([directory, await hashDirectory(path.join(electronRoot, directory), null)])
  }
  return crypto.createHash('sha256').update(JSON.stringify(hashes)).digest('hex')
}

// 汇总依赖、页面、动漫后端和 Electron 运行时的构建输入。
async function createFingerprint () {
  const vueFrontend = path.join(electronRoot, 'vue3-frontend')
  const business = path.join(electronRoot, 'vue-userList')
  const packageConfig = JSON.parse(await fsp.readFile(path.join(electronRoot, 'package.json'), 'utf8'))
  const nestInputs = await Promise.all(nestBuildFiles.map(file => hashFile(path.join(projectRoot, file))))
  return {
    runtime: await hashRuntimeSources(),
    electronLock: await hashFile(path.join(electronRoot, 'package-lock.json')),
    electronVersion: String(packageConfig.devDependencies?.electron || ''),
    icon: await hashFile(path.join(electronRoot, 'icon', 'icon.ico')),
    iconMac: await hashFile(path.join(electronRoot, 'icon', 'icon.icns')),
    vueFrontend: await hashDirectory(vueFrontend),
    vueFrontendLock: await hashFile(path.join(vueFrontend, 'package-lock.json')),
    business: await hashDirectory(business),
    businessLock: await hashFile(path.join(business, 'package-lock.json')),
    nestBackend: [...nestInputs, await hashDirectory(path.join(projectRoot, 'src')), await hashFile(__filename)]
  }
}

// 判断两次构建的输入是否完全相同。
function sameFingerprint (left = {}, right = {}) {
  return JSON.stringify(left) === JSON.stringify(right)
}

// 读取上一次准备构建的缓存记录。
async function readCache () {
  try {
    return JSON.parse(await fsp.readFile(cacheFile, 'utf8'))
  } catch {
    return {}
  }
}

// 原子写入已经完成的构建准备记录。
async function writeCache (cache) {
  await fsp.mkdir(path.dirname(cacheFile), { recursive: true })
  await writeFileAtomic(cacheFile, `${JSON.stringify(cache, null, 2)}\n`)
}

// 内置示例也通过统一副本入口补齐标题栏，成功页面导出到工作台准备目录。
async function buildPreparedBusinessPage (projectRoot, outputDirectory) {
  await buildBusinessFrontend({
    projectRoot,
    targetVueDist: outputDirectory,
    config: { buildCommand: 'npm run build', projectBuildMode: detectProjectBuildMode(projectRoot), headerColor: resolveProjectHeaderColor(projectRoot) },
    bundledHeader: getInjectedHeaderPath(detectUseVue3Header(projectRoot)),
    // 转发实际构建输出，准备失败由统一入口抛错并清理副本。
    onLog: line => console.log(line)
  })
}

// 在隔离目录按锁文件编译后端，并为目标平台准备运行资源。
async function preparePackagedNest (target, inputs) {
  const platform = { win: 'win32', mac: 'darwin', linux: 'linux' }[target]
  const fingerprint = JSON.stringify({ inputs, platform, arch: process.arch })
  const marker = '.build-inputs.json'
  const packageConfig = JSON.parse(await fsp.readFile(path.join(projectRoot, 'package.json'), 'utf8'))
  const required = ['dist/main.js', 'node_modules/@nestjs/core/package.json']
  const hasFfmpeg = Boolean(packageConfig.dependencies?.['ffmpeg-static'])
  if (hasFfmpeg) required.push(`node_modules/ffmpeg-static/ffmpeg${platform === 'win32' ? '.exe' : ''}`)
  const previous = await fsp.readFile(path.join(nestDirectory, marker), 'utf8').catch(() => '')
  if (previous === fingerprint && required.every(file => fs.existsSync(path.join(nestDirectory, file)))) {
    console.log('[构建缓存] 跳过动漫 NestJS 后端构建')
    return
  }

  console.log('[构建缓存] 正在构建动漫 NestJS 后端')
  await fsp.mkdir(path.dirname(nestDirectory), { recursive: true })
  const stagingDirectory = await fsp.mkdtemp(`${nestDirectory}-`)
  try {
    await Promise.all(nestBuildFiles.map(file => fsp.copyFile(path.join(projectRoot, file), path.join(stagingDirectory, file))))
    await fsp.cp(path.join(projectRoot, 'src'), path.join(stagingDirectory, 'src'), { recursive: true })
    runNpm(['ci', '--include=dev', '--ignore-scripts', '--no-audit', '--no-fund'], stagingDirectory)
    runNpm(['exec', '--no', '--', 'nest', 'build'], stagingDirectory)
    runNpm(['prune', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund'], stagingDirectory)
    // 仅在后端依赖 FFmpeg 时运行对应安装脚本，跨平台打包仍使用目标平台的二进制。
    if (hasFfmpeg) {
      runNpm(['rebuild', 'ffmpeg-static', '--ignore-scripts=false', '--no-audit', '--no-fund'], stagingDirectory, {
        ...process.env, npm_config_platform: platform, npm_config_arch: process.arch
      })
    }
    await Promise.all(required.map(file => fsp.access(path.join(stagingDirectory, file))))
    await fsp.writeFile(path.join(stagingDirectory, marker), fingerprint)
    await fsp.rm(nestDirectory, { recursive: true, force: true })
    await fsp.rename(stagingDirectory, nestDirectory)
  } finally {
    await fsp.rm(stagingDirectory, { recursive: true, force: true })
  }
}

// 按输入变化安装依赖、准备图标并构建页面。
async function prepareBuild () {
  const fingerprint = await createFingerprint()
  const cache = await readCache()
  const nodeModulesReady = ['', 'vue3-frontend', 'vue-userList'].every((relative) => {
    const target = relative ? path.join(electronRoot, relative, 'node_modules') : path.join(electronRoot, 'node_modules')
    return fs.existsSync(target)
  })
  if (!nodeModulesReady || cache.electronLock !== fingerprint.electronLock || cache.vueFrontendLock !== fingerprint.vueFrontendLock || cache.businessLock !== fingerprint.businessLock) {
    console.log('[构建缓存] 依赖变化或缺失，正在安装')
    setupProject()
  } else {
    console.log('[构建缓存] 跳过依赖安装')
  }

  const iconScript = path.join(electronRoot, 'ensure-windows-icon.js')
  const macIconScript = path.join(electronRoot, 'ensure-mac-icon.js')
  const electronBinary = require('electron')
  if (cache.icon !== fingerprint.icon || !fs.existsSync(path.join(electronRoot, 'icon', 'icon.ico'))) {
    console.log('[构建缓存] 正在准备 Windows 图标')
    const result = spawnSync(electronBinary, [iconScript], { cwd: electronRoot, stdio: 'inherit', windowsHide: true })
    if (result.status) process.exit(result.status)
  } else {
    console.log('[构建缓存] 跳过图标生成')
  }

  const macIconPath = path.join(electronRoot, 'icon', 'icon.icns')
  if (cache.iconMac !== fingerprint.iconMac || !fs.existsSync(macIconPath)) {
    console.log('[构建缓存] 正在准备 macOS 图标')
    const result = spawnSync(electronBinary, [macIconScript], { cwd: electronRoot, stdio: 'inherit', windowsHide: true })
    if (result.status) process.exit(result.status)
  } else {
    console.log('[构建缓存] 跳过 macOS 图标生成')
  }

  const vueDist = path.join(electronRoot, 'vue-dist', 'index.html')
  if (cache.vueFrontend !== fingerprint.vueFrontend || cache.vueFrontendLock !== fingerprint.vueFrontendLock || !fs.existsSync(vueDist)) {
    console.log('[构建缓存] 正在构建工作台页面')
    runNpm(['run', 'build'], path.join(electronRoot, 'vue3-frontend'))
  } else {
    console.log('[构建缓存] 跳过工作台页面构建')
  }

  const businessDirectory = path.join(electronRoot, '.electron-data', 'prepared-business-dist')
  const businessDist = path.join(businessDirectory, 'index.html')
  // 示例依赖工具注入的标题栏和资源适配逻辑，运行时代码变化时同步更新准备产物。
  if (cache.business !== fingerprint.business || cache.businessLock !== fingerprint.businessLock || cache.runtime !== fingerprint.runtime || !fs.existsSync(businessDist)) {
    console.log('[构建缓存] 正在构建业务页面')
    await buildPreparedBusinessPage(path.join(electronRoot, 'vue-userList'), businessDirectory)
  } else {
    console.log('[构建缓存] 跳过业务页面构建')
  }

  await writeCache(fingerprint)
  console.log('[构建缓存] 准备完成')
  return fingerprint
}

if (require.main === module) {
  prepareBuild().catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = error.exitCode || 1
  })
}

module.exports = {
  buildPreparedBusinessPage,
  createFingerprint,
  preparePackagedNest,
  prepareBuild,
  sameFingerprint
}
