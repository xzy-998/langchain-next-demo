const assert = require('assert')
const os = require('node:os')
const path = require('node:path')
const fsp = require('node:fs').promises
const { createBuildCache, createSourceContentFingerprint, decideBuildSkips } = require('./build-cache')

// 验证缓存持久化、源码变化失效及构建配置隔离。
async function main () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'build-cache-'))
  const cache = createBuildCache(root)
  const archive = path.join(root, 'app.7z')
  await fsp.writeFile(archive, 'archive')
  const saved = await cache.saveFile('proj1', 'app.7z', archive)
  await cache.write('proj1', {
    sourceFingerprint: 'abc',
    sourceContentFingerprint: 'source-abc',
    productName: 'Demo',
    appIcon: '',
    appArchivePath: saved,
    vueDistPath: '',
    archiveCacheVersion: 2
  })
  const stored = await cache.read('proj1')
  // NSIS 缓存不会还原其他打包器的业务产物，目录缺失时必须重新执行构建。
  const missingBusinessOutput = decideBuildSkips(
    { fingerprint: 'abc' },
    { sourceContentFingerprint: 'source-abc', packager: 'electron-builder', targetPlatform: 'win', buildCommand: 'npm run build' },
    { ...stored, vueDistPath: path.join(root, 'missing-dist') }
  )
  assert.strictEqual(missingBusinessOutput.skipBusinessBuild, false)

  const skips = decideBuildSkips(
    { fingerprint: 'abc' },
    { sourceContentFingerprint: 'source-abc', packager: 'nsis', targetPlatform: 'win', nsisConfig: { productName: 'Demo', appIcon: '' } },
    stored
  )
  assert.strictEqual(skips.skipDependencies, false)
  assert.strictEqual(skips.skipBusinessBuild, true)
  assert.strictEqual(skips.skipApplicationArchive, true)
  assert.strictEqual(skips.skipFrontend, false)

  const changed = decideBuildSkips(
    { fingerprint: 'abc' },
    { sourceContentFingerprint: 'source-abc', nsisConfig: { productName: 'Other', appIcon: '' } },
    stored
  )
  assert.strictEqual(changed.skipApplicationArchive, false)
  assert.strictEqual(changed.skipDependencies, false)

  const win7 = decideBuildSkips(
    { fingerprint: 'abc' },
    { nsisConfig: { productName: 'Demo', appIcon: '', windowsRuntime: 'win7' } },
    stored
  )
  assert.strictEqual(win7.skipApplicationArchive, false)
  assert.strictEqual(win7.skipFrontend, false)

  const versionChanged = decideBuildSkips(
    { fingerprint: 'abc' },
    { nsisConfig: { productName: 'Demo', appIcon: '', version: '1.1.1' } },
    { ...stored, version: '0.1.0' }
  )
  assert.strictEqual(versionChanged.skipApplicationArchive, false)

  const staleHeaderCache = decideBuildSkips(
    { fingerprint: 'abc' },
    { nsisConfig: { productName: 'Demo', appIcon: '' } },
    { ...stored, frontendCacheVersion: 'old', vueDistPath: saved }
  )
  assert.strictEqual(staleHeaderCache.skipFrontend, false)

  // 压缩参数版本变更后旧压缩包必须重新生成，保证安装速度优化生效。
  const staleArchiveCache = decideBuildSkips(
    { fingerprint: 'abc' },
    { nsisConfig: { productName: 'Demo', appIcon: '' } },
    { ...stored, archiveCacheVersion: 1 }
  )
  assert.strictEqual(staleArchiveCache.skipApplicationArchive, false)

  // 同大小源码和旧版 webpack 的 build 目录也必须参与摘要，生成目录及依赖不参与。
  const sourceRoot = path.join(root, 'source')
  await fsp.mkdir(path.join(sourceRoot, 'build'), { recursive: true })
  await fsp.writeFile(path.join(sourceRoot, 'build', 'build.js'), 'first')
  const first = await createSourceContentFingerprint(sourceRoot)
  await fsp.mkdir(path.join(sourceRoot, 'node_modules'), { recursive: true })
  await fsp.mkdir(path.join(sourceRoot, '.nsis-output'), { recursive: true })
  await fsp.writeFile(path.join(sourceRoot, 'node_modules', 'dependency.js'), 'ignored')
  await fsp.writeFile(path.join(sourceRoot, '.nsis-output', 'index.html'), 'output')
  assert.strictEqual(await createSourceContentFingerprint(sourceRoot), first)
  await fsp.writeFile(path.join(sourceRoot, 'build', 'build.js'), 'other')
  assert.notStrictEqual(await createSourceContentFingerprint(sourceRoot), first)
  const legacy = decideBuildSkips({ fingerprint: 'abc' }, { sourceContentFingerprint: 'source-abc', packager: 'nsis', targetPlatform: 'win' }, { ...stored, sourceContentFingerprint: '' })
  assert.strictEqual(legacy.skipBusinessBuild, false)
  assert.strictEqual(legacy.skipApplicationArchive, false)

  // 子项目引用同工作区共享文件时，父目录变化必须同步使缓存失效。
  await fsp.writeFile(path.join(sourceRoot, 'package.json'), JSON.stringify({ workspaces: ['apps/*'] }))
  const childRoot = path.join(sourceRoot, 'apps', 'web')
  await fsp.mkdir(childRoot, { recursive: true })
  await fsp.writeFile(path.join(childRoot, 'main.js'), 'child')
  const sharedBefore = await createSourceContentFingerprint(childRoot)
  await fsp.writeFile(path.join(sourceRoot, 'VERSION'), '2.0.0')
  assert.notStrictEqual(await createSourceContentFingerprint(childRoot), sharedBefore)
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(createSourceContentFingerprint(childRoot, controller.signal), { code: 'build-cancelled' })
  await fsp.rm(root, { recursive: true, force: true })
  console.log('build-cache.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
