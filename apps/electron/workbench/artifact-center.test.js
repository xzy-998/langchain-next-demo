const assert = require('node:assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { getProjectOutputRoot, prepareVersionedProjectOutputDirectory } = require("./project/project-output")
const { classifyArtifactRole, deleteProjectArtifact, deleteProjectArtifacts, isRelatedArtifactName, listProjectArtifacts } = require('./artifact-center')
const { rehearseUpdate } = require('./update-rehearsal')
const { createReleaseVersionCenter } = require('./release-version-center')

async function writeInstaller (directory, fileName, content, metadataName, version) {
  await fsp.mkdir(directory, { recursive: true })
  const installerPath = path.join(directory, fileName)
  await fsp.writeFile(installerPath, content, 'utf8')
  if (metadataName) {
    await fsp.writeFile(path.join(directory, metadataName), `version: ${version}\npath: ${fileName}\nfiles:\n  - url: ${fileName}\n    sha512: test\n    size: ${content.length}\nreleaseDate: 2026-09-03T17:00:29.000Z\n`, 'utf8')
  }
  return installerPath
}

// 验证产物操作不改写业务目录，并覆盖更新演练与 Windows 占用重试。
async function main () {
  assert.equal(isRelatedArtifactName('app.exe', 'app.exe'), true)
  assert.equal(isRelatedArtifactName('app.exe', 'app.exe.blockmap'), true)
  assert.equal(isRelatedArtifactName('app.exe', 'latest.yml', 'app.exe'), true)
  assert.equal(isRelatedArtifactName('app.exe', 'latest.yml', 'other.exe'), false)

  const mismatchedRoot = path.join(os.tmpdir(), 'not-the-output-root')
  const classifiedFeed = classifyArtifactRole(
    { path: path.join('D:', 'proj', 'win', 'app.exe'), platform: 'win', sha256: 'aaa', name: 'app.exe' },
    [{ path: path.join('D:', 'proj', 'win', '20260908-133844', 'app.exe'), platform: 'win', sha256: 'aaa', name: 'app.exe' }],
    mismatchedRoot
  )
  assert.equal(classifiedFeed.role, 'update-feed')
  const classifiedInstaller = classifyArtifactRole(
    { path: path.join('D:', 'proj', 'win', '20260908-133844', 'app.exe'), platform: 'win', sha256: 'aaa', name: 'app.exe' },
    [],
    mismatchedRoot
  )
  assert.equal(classifiedInstaller.role, 'installer')

  const previousOutputRoot = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  const isolatedOutput = await fsp.mkdtemp(path.join(os.tmpdir(), 'artifact-center-output-'))
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = isolatedOutput
  const projectRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'artifact-center-'))
  try {
  const project = {
    root: projectRoot,
    name: 'demo',
    displayName: 'Demo App',
    version: '1.0.0',
    outputDirectories: { package: [] }
  }
  const outputRoot = getProjectOutputRoot(projectRoot)
  const stamp = new Date('2026-09-03T17:00:29')
  const firstDir = await prepareVersionedProjectOutputDirectory(projectRoot, 'linux', stamp)
  const secondDir = await prepareVersionedProjectOutputDirectory(projectRoot, 'linux', stamp)
  const firstPath = await writeInstaller(firstDir, 'demo-1.0.0.deb', 'first-build', 'latest-linux.yml', '1.0.0')
  const secondPath = await writeInstaller(secondDir, 'demo-1.0.1.deb', 'second-build-longer', 'latest-linux.yml', '1.0.1')
  await fsp.utimes(firstPath, stamp, stamp)
  await fsp.utimes(secondPath, new Date('2026-09-03T18:00:00'), new Date('2026-09-03T18:00:00'))

  const legacyDirectory = path.join(projectRoot, 'electron', '.nsis-output')
  await fsp.mkdir(legacyDirectory, { recursive: true })
  await fsp.writeFile(path.join(legacyDirectory, 'user-file.txt'), '用户原有产物')
  const listed = await listProjectArtifacts(project)
  assert.equal(await fsp.readFile(path.join(legacyDirectory, 'user-file.txt'), 'utf8'), '用户原有产物', '只查看产物不能自动搬移或删除业务项目文件')
  assert.strictEqual(listed.length, 2)
  assert.strictEqual(listed[0].path, secondPath)
  assert.equal(listed[0].latest, true)
  assert.equal(listed[1].latest, false)
  assert.ok(listed[0].sizeDelta !== 0)

  const deleted = await deleteProjectArtifact(project, firstPath)
  assert.strictEqual(deleted.kind, 'build-directory')
  assert.ok(!(await fsp.stat(firstDir).catch(() => null)))
  assert.ok(await fsp.stat(secondPath))

  const remaining = await listProjectArtifacts(project)
  assert.strictEqual(remaining.length, 1)
  assert.strictEqual(remaining[0].path, secondPath)
  assert.equal(remaining[0].role, 'installer')
  assert.equal(listed[0].role, 'installer')
  assert.equal(listed[1].role, 'installer')

  const liveDirectory = path.join(outputRoot, 'linux')
  const livePath = await writeInstaller(liveDirectory, 'demo-1.0.1.deb', 'second-build-longer', 'latest-linux.yml', '1.0.1')
  const withFeed = await listProjectArtifacts(project)
  assert.strictEqual(withFeed.length, 2)
  assert.strictEqual(withFeed[0].path, secondPath)
  assert.equal(withFeed[0].role, 'installer')
  assert.equal(withFeed[0].roleLabel, '安装包')
  assert.equal(withFeed[0].latest, true)
  assert.strictEqual(withFeed[1].path, livePath)
  assert.equal(withFeed[1].role, 'update-feed')
  assert.equal(withFeed[1].roleLabel, '更新镜像')
  assert.equal(withFeed[1].latest, false)
  assert.strictEqual(withFeed[1].mirroredFrom, secondPath)
  assert.match(withFeed[1].description, /不是第二次打包/)
  assert.equal(withFeed[1].sizeDelta, 0)

  const flatDirectory = path.join(outputRoot, 'linux')
  const flatPath = await writeInstaller(flatDirectory, 'legacy.deb', 'legacy', 'latest-linux.yml', '0.9.0')
  await fsp.writeFile(path.join(flatDirectory, 'legacy.deb.blockmap'), 'map', 'utf8')
  const flatDeleted = await deleteProjectArtifact(project, flatPath)
  assert.strictEqual(flatDeleted.kind, 'files')
  assert.ok(!(await fsp.stat(flatPath).catch(() => null)))
  assert.ok(!(await fsp.stat(path.join(flatDirectory, 'latest-linux.yml')).catch(() => null)))
  assert.ok(await fsp.stat(secondPath))
  assert.ok(await fsp.stat(livePath))

  const feedBatch = await deleteProjectArtifacts(project, { role: 'update-feed' })
  assert.ok(feedBatch.items >= 1)
  assert.equal(feedBatch.role, 'update-feed')
  assert.ok(await fsp.stat(secondPath))
  assert.ok(!(await fsp.stat(livePath).catch(() => null)))

  const remainingFeed = await writeInstaller(liveDirectory, 'demo-1.0.1.deb', 'second-build-longer', 'latest-linux.yml', '1.0.1')
  const allBatch = await deleteProjectArtifacts(project)
  assert.ok(allBatch.items >= 2)
  assert.equal(allBatch.role, 'all')
  assert.ok(!(await fsp.stat(secondPath).catch(() => null)))
  assert.ok(!(await fsp.stat(remainingFeed).catch(() => null)))
  assert.strictEqual((await listProjectArtifacts(project)).length, 0)
  const emptyBatch = await deleteProjectArtifacts(project)
  assert.equal(emptyBatch.items, 0)

  const leakedDirectory = path.join(projectRoot, '.nsis-output', 'demo', 'win')
  await fsp.mkdir(leakedDirectory, { recursive: true })
  await fsp.writeFile(path.join(leakedDirectory, 'leaked.exe'), 'should-not-list', 'utf8')
  const afterLeak = await listProjectArtifacts(project)
  assert.equal(afterLeak.some((item) => String(item.path).includes(leakedDirectory)), false)

  // 大安装包按流传输，禁止整体分配 ArrayBuffer，并拒绝同大小但内容损坏的响应。
  const rehearsalRoot = path.join(projectRoot, 'qa-rehearsal')
  await fsp.mkdir(rehearsalRoot, { recursive: true })
  const payload = Buffer.from('streamed application content')
  const metadata = Buffer.from('version: 1.0.0\npath: app.exe\n')
  await fsp.writeFile(path.join(rehearsalRoot, 'app.exe'), payload)
  await fsp.writeFile(path.join(rehearsalRoot, 'latest.yml'), metadata)
  const originalFetch = global.fetch
  let corruptPayload = false
  global.fetch = async (url) => ({
    ok: true, status: 200,
    body: (async function * () {
      const content = String(url).endsWith('latest.yml') ? metadata : corruptPayload ? Buffer.alloc(payload.length) : payload
      yield content.subarray(0, 5)
      yield content.subarray(5)
    })(),
    arrayBuffer: async () => { throw new Error('禁止整体读取安装包') }
  })
  try {
    const rehearsal = await rehearseUpdate({ ...project, outputRoot: rehearsalRoot })
    assert.equal(rehearsal.ok, true)
    assert.ok(rehearsal.checks.every((item) => item.ok))
    corruptPayload = true
    await assert.rejects(() => rehearseUpdate({ ...project, outputRoot: rehearsalRoot }), /摘要|内容|校验/)
  } finally { global.fetch = originalFetch }

  // Windows 扫描安装包时可能短暂占用目录，发布回退副本须沿用原子写入的占用重试规则。
  const rollbackRoot = path.join(projectRoot, 'qa-rollbacks')
  const rollbackCenter = createReleaseVersionCenter(rollbackRoot, { validateUpdateMetadata: async () => ({ status: 'passed' }) })
  const rollbackId = 'qa-locked-build'
  const rollbackArtifact = path.join(outputRoot, 'rollback.exe')
  const rollbackMetadata = path.join(outputRoot, 'rollback.yml')
  await fsp.mkdir(outputRoot, { recursive: true })
  await fsp.writeFile(rollbackArtifact, 'test artifact')
  await fsp.writeFile(rollbackMetadata, 'test metadata')
  const originalRename = fsp.rename
  let renameAttempts = 0
  let injectedRenameFailures = 0
  let successfulRenames = 0
  // 精确注入两次占用故障；真实系统可能追加占用重试，最终必须只完成一次替换。
  fsp.rename = async (source, target) => {
    if (target === path.join(rollbackRoot, 'release-rollbacks', 'qa-project', rollbackId)) {
      renameAttempts += 1
      if (injectedRenameFailures < 2) {
        injectedRenameFailures += 1
        const error = new Error('Windows 目录暂时被占用')
        error.code = 'EPERM'
        throw error
      }
      await originalRename(source, target)
      successfulRenames += 1
      return
    }
    return originalRename(source, target)
  }
  try {
    if (process.platform === 'win32') {
      const staged = await rollbackCenter.stageRollback({ ...project, id: 'qa-project' }, {
        id: rollbackId, status: 'success', platform: 'win', request: { profile: { version: '1.0.0' } },
        steps: [{ id: 'package-build', output: { artifacts: [rollbackArtifact], metadataPath: rollbackMetadata } }]
      })
      assert.equal(staged.status, 'ready')
      assert.equal(injectedRenameFailures, 2)
      assert.ok(renameAttempts >= 3 && renameAttempts <= 6, '重试次数须在生产代码既有上限内')
      assert.equal(successfulRenames, 1)
      assert.equal(await fsp.readFile(staged.artifactPath, 'utf8'), 'test artifact')
      assert.equal((await rollbackCenter.listRollbacks('qa-project')).length, 1)
    }
  } finally { fsp.rename = originalRename }

  console.log('artifact-center.test.js passed')
  } finally {
    await fsp.rm(projectRoot, { recursive: true, force: true })
    await fsp.rm(isolatedOutput, { recursive: true, force: true })
    if (previousOutputRoot === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previousOutputRoot
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
