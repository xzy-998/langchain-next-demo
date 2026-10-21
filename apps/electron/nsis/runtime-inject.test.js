const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const asar = require('@electron/asar')
const { applyPackagedAppIdentity, copyUnpackedElectronRuntime, getHostRuntimeUnusedResources, repairUnpackedRuntime } = require('./runtime-inject')
const { getWorkspaceId, resolveLocalUpdateDirectory } = require("../workbench/update/update-feed")

async function writeStaleApp (appRoot) {
  await fsp.mkdir(appRoot, { recursive: true })
  await fsp.writeFile(path.join(appRoot, 'package.json'), JSON.stringify({
    name: 'demo-app',
    productName: 'Old',
    version: '0.1.0'
  }, null, 2))
  await fsp.writeFile(path.join(appRoot, 'app-update.yml'), JSON.stringify({
    provider: 'generic',
    url: 'https://gitee.com/old/releases/',
    updaterCacheDirName: 'demo-app-updater',
    feedKind: 'remote'
  }, null, 2))
}

async function main () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'runtime-repair-'))
  await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ dependencies: { vue: '^2.7.0' } }))
  const dist = path.join(root, 'dist')
  const unpacked = path.join(root, 'win-unpacked')
  await fsp.mkdir(dist, { recursive: true })
  await fsp.mkdir(unpacked, { recursive: true })
  await fsp.writeFile(path.join(dist, 'ffmpeg.dll'), 'ffmpeg')
  await fsp.writeFile(path.join(dist, 'electron.exe'), 'electron')
  await fsp.writeFile(path.join(dist, 'electron-visual-workbench.exe'), 'workbench')
  await fsp.writeFile(path.join(unpacked, 'demo_.exe'), 'app')
  await fsp.writeFile(path.join(unpacked, 'electron-visual-workbench.exe'), 'workbench')

  const result = await repairUnpackedRuntime(unpacked, dist, 'demo_.exe')
  assert.deepEqual(result.copied.sort(), ['ffmpeg.dll'])
  assert.deepEqual(result.removed.sort(), ['electron-visual-workbench.exe'])
  assert.equal(await fsp.readFile(path.join(unpacked, 'ffmpeg.dll'), 'utf8'), 'ffmpeg')
  assert.equal(fs.existsSync(path.join(unpacked, 'electron-visual-workbench.exe')), false)
  assert.equal(fs.existsSync(path.join(unpacked, 'demo_.exe')), true)

  const identityConfig = {
    version: '1.1.1',
    productName: '线损分析治理平台',
    updateFeedUrl: '',
    projectRoot: root,
    installAppendPath: 'llamp-web'
  }

  const dirSource = path.join(root, 'app-dir')
  await writeStaleApp(path.join(dirSource, 'resources', 'app'))
  const dirIdentity = await applyPackagedAppIdentity(dirSource, identityConfig)
  assert.equal(dirIdentity.target, 'app')
  assert.equal(dirIdentity.version, '1.1.1')
  assert.equal(dirIdentity.feedKind, 'local')
  const dirPackage = JSON.parse(await fsp.readFile(path.join(dirSource, 'resources', 'app', 'package.json'), 'utf8'))
  const dirFeed = JSON.parse(await fsp.readFile(path.join(dirSource, 'resources', 'app', 'app-update.yml'), 'utf8'))
  assert.equal(dirPackage.version, '1.1.1')
  assert.equal(dirPackage.nativeFrame, false, '普通 Vue 页面使用现有自定义控制栏')
  // 重用缓存时必须同步窗口模式，非 Vue 与 Uni-app 页面需要原生窗口按钮。
  for (const dependencies of [{ react: '^19.0.0' }, { vue: '^3.5.0', '@dcloudio/uni-app': '^3.0.0' }]) {
    await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ dependencies }))
    await applyPackagedAppIdentity(dirSource, identityConfig)
    const updated = JSON.parse(await fsp.readFile(path.join(dirSource, 'resources/app/package.json'), 'utf8'))
    assert.equal(updated.nativeFrame, true)
  }
  await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify({ dependencies: { vue: '^2.7.0' } }))
  assert.equal(dirFeed.url, 'local')
  assert.equal(dirFeed.feedKind, 'local')
  assert.equal(dirFeed.productKey, getWorkspaceId(root))
  assert.equal(dirFeed.localUpdateDir, '')
  assert.equal(JSON.stringify(dirFeed).includes(root), false)
  const originalHome = os.homedir
  const relocatedHome = path.join(root, 'other-user-home')
  try {
    os.homedir = () => relocatedHome
    assert.equal(resolveLocalUpdateDirectory(dirFeed), path.join(relocatedHome, '.electron-local-updates', getWorkspaceId(root)))
  } finally {
    os.homedir = originalHome
  }

  const asarSource = path.join(root, 'asar-dir')
  const asarApp = path.join(root, 'asar-app')
  await writeStaleApp(asarApp)
  await fsp.mkdir(path.join(asarSource, 'resources'), { recursive: true })
  await asar.createPackage(asarApp, path.join(asarSource, 'resources', 'app.asar'))
  const asarIdentity = await applyPackagedAppIdentity(asarSource, identityConfig)
  assert.equal(asarIdentity.target, 'asar')
  assert.equal(fs.existsSync(path.join(asarSource, 'resources', 'app.asar')), false)
  const asarPackage = JSON.parse(await fsp.readFile(path.join(asarSource, 'resources', 'app', 'package.json'), 'utf8'))
  const asarFeed = JSON.parse(await fsp.readFile(path.join(asarSource, 'resources', 'app', 'app-update.yml'), 'utf8'))
  assert.equal(asarPackage.version, '1.1.1')
  assert.equal(asarFeed.url, 'local')
  assert.equal(asarFeed.feedKind, 'local')

  const asarDirSource = path.join(root, 'asar-as-dir')
  await writeStaleApp(path.join(asarDirSource, 'resources', 'app.asar'))
  const asarDirIdentity = await applyPackagedAppIdentity(asarDirSource, identityConfig)
  assert.equal(asarDirIdentity.target, 'asar-dir')
  assert.equal(asarDirIdentity.version, '1.1.1')
  assert.equal(fs.existsSync(path.join(asarDirSource, 'resources', 'app.asar')), false)
  const asarDirPackage = JSON.parse(await fsp.readFile(path.join(asarDirSource, 'resources', 'app', 'package.json'), 'utf8'))
  assert.equal(asarDirPackage.version, '1.1.1')

  const runtimeRoot = path.join(root, 'host-runtime')
  const unpackedRuntime = path.join(root, 'copied-runtime')
  const runtimeAsarApp = path.join(root, 'runtime-asar-payload')
  await fsp.mkdir(path.join(runtimeRoot, 'resources', 'nsis-runtime'), { recursive: true })
  await fsp.mkdir(path.join(runtimeRoot, 'locales'), { recursive: true })
  await writeStaleApp(runtimeAsarApp)
  await asar.createPackage(runtimeAsarApp, path.join(runtimeRoot, 'resources', 'default_app.asar'))
  await asar.createPackage(runtimeAsarApp, path.join(runtimeRoot, 'resources', 'app.asar'))
  await fsp.writeFile(path.join(runtimeRoot, 'electron.exe'), 'electron')
  await fsp.writeFile(path.join(runtimeRoot, 'ffmpeg.dll'), 'ffmpeg')
  await fsp.writeFile(path.join(runtimeRoot, 'locales', 'zh-CN.pak'), 'locale')
  await fsp.writeFile(path.join(runtimeRoot, 'resources', 'nsis-runtime', 'keep.txt'), 'nsis')
  await copyUnpackedElectronRuntime(runtimeRoot, unpackedRuntime, getHostRuntimeUnusedResources())
  assert.equal(fs.existsSync(path.join(unpackedRuntime, 'resources', 'default_app.asar')), false)
  assert.equal(fs.existsSync(path.join(unpackedRuntime, 'resources', 'app.asar')), false)
  assert.equal(fs.existsSync(path.join(unpackedRuntime, 'resources', 'nsis-runtime')), false)
  assert.equal(await fsp.readFile(path.join(unpackedRuntime, 'electron.exe'), 'utf8'), 'electron')
  assert.equal(await fsp.readFile(path.join(unpackedRuntime, 'ffmpeg.dll'), 'utf8'), 'ffmpeg')

  await fsp.rm(root, { recursive: true, force: true })
  console.log('runtime-inject.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
