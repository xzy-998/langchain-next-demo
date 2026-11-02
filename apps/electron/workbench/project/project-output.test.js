const assert = require('node:assert')
const { execFileSync } = require('node:child_process')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const {
  createBuildStamp,
  ensureProjectOutputIgnored,
  formatWorkbenchOutputPath,
  getElectronOutputRoot,
  getProjectOutputRoot,
  getWorkbenchElectronRoot,
  migrateLegacyProjectOutput,
  isPlatformOutputDirectory,
  isVersionedBuildDirectory,
  outputDirectoryName,
  outputGitignoreContent,
  prepareProjectOutputDirectory,
  prepareVersionedProjectOutputDirectory,
  resolveLatestOutputDirectory
} = require('./project-output')

function git (args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' })
}

async function withOutputRoot (callback) {
  const previous = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  const isolatedRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'workbench-nsis-output-'))
  process.env.ELECTRON_PROJECT_OUTPUT_ROOT = isolatedRoot
  try {
    return await callback(isolatedRoot)
  } finally {
    if (previous === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
    else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previous
  }
}

async function main () {
  const previous = process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  assert.strictEqual(getWorkbenchElectronRoot(), path.resolve(__dirname, "../.."))
  const externalProjectRoot = path.join(os.tmpdir(), 'external-project')
  assert.strictEqual(getElectronOutputRoot(externalProjectRoot), path.join(path.resolve(__dirname, "../.."), outputDirectoryName))
  assert.strictEqual(getElectronOutputRoot(path.join(os.tmpdir(), 'other-workbench', 'apps', 'electron')), path.join(path.resolve(__dirname, "../.."), outputDirectoryName))
  assert.strictEqual(
    formatWorkbenchOutputPath(path.join(path.resolve(__dirname, "../.."), outputDirectoryName, 'llamp-web', 'win', 'app.exe')),
    path.join('apps', 'electron', outputDirectoryName, 'llamp-web', 'win', 'app.exe')
  )
  if (previous === undefined) delete process.env.ELECTRON_PROJECT_OUTPUT_ROOT
  else process.env.ELECTRON_PROJECT_OUTPUT_ROOT = previous

  await withOutputRoot(async (isolatedRoot) => {
    const projectRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-output-'))
    git(['init'], projectRoot)
    await fsp.writeFile(path.join(projectRoot, 'README.md'), 'demo\n', 'utf8')
    await fsp.writeFile(path.join(projectRoot, '.gitignore'), 'node_modules\ndist\n', 'utf8')
    git(['add', 'README.md', '.gitignore'], projectRoot)
    git(['-c', 'user.email=test@example.com', '-c', 'user.name=test', 'commit', '-m', 'init'], projectRoot)

    const outputRoot = getElectronOutputRoot(projectRoot)
    const projectOutputRoot = getProjectOutputRoot(projectRoot)
    assert.strictEqual(outputRoot, isolatedRoot)
    assert.strictEqual(path.dirname(projectOutputRoot), outputRoot)
    assert.ok(!outputRoot.startsWith(projectRoot))

    const winDirectory = await prepareProjectOutputDirectory(projectRoot, 'win')
    const win7Directory = await prepareProjectOutputDirectory(projectRoot, 'win7')
    assert.ok(win7Directory.endsWith(`${path.sep}win7`))
    const resourceDirectory = path.join(projectOutputRoot, 'resources')
    await ensureProjectOutputIgnored(projectRoot)
    await fsp.mkdir(resourceDirectory, { recursive: true })
    await fsp.writeFile(path.join(winDirectory, 'latest.yml'), 'version: 1.0.15\n', 'utf8')
    await fsp.writeFile(path.join(winDirectory, 'vue3_demo_vite-1.0.15.exe'), 'installer', 'utf8')
    await fsp.writeFile(path.join(resourceDirectory, 'app.7z'), 'archive', 'utf8')
    await fsp.writeFile(path.join(projectRoot, 'src-note.txt'), 'source\n', 'utf8')

    const gitignorePath = path.join(outputRoot, '.gitignore')
    assert.strictEqual(await fsp.readFile(gitignorePath, 'utf8'), outputGitignoreContent)

    const status = git(['status', '--short', '--untracked-files=all'], projectRoot)
    assert.doesNotMatch(status, /nsis-output/)
    assert.doesNotMatch(status, /app\.7z/)
    assert.doesNotMatch(status, /latest\.yml/)
    assert.doesNotMatch(status, /\.exe/)
    assert.match(status, /\?\? src-note\.txt/)

    await prepareProjectOutputDirectory(projectRoot, 'win')
    assert.strictEqual(await fsp.readFile(path.join(winDirectory, 'vue3_demo_vite-1.0.15.exe'), 'utf8'), 'installer')
    assert.strictEqual(await fsp.readFile(path.join(winDirectory, 'latest.yml'), 'utf8'), 'version: 1.0.15\n')

    const now = new Date('2026-09-03T17:00:29')
    const firstBuild = await prepareVersionedProjectOutputDirectory(projectRoot, 'win', now)
    const secondBuild = await prepareVersionedProjectOutputDirectory(projectRoot, 'win', now)
    const stamp = createBuildStamp(now)
    assert.strictEqual(path.basename(firstBuild), stamp)
    assert.strictEqual(path.basename(secondBuild), `${stamp}-2`)
    assert.ok(isVersionedBuildDirectory(firstBuild, projectOutputRoot))
    assert.ok(isVersionedBuildDirectory(secondBuild, projectOutputRoot))
    assert.equal(isVersionedBuildDirectory(winDirectory, projectOutputRoot), false)
    assert.ok(isPlatformOutputDirectory(winDirectory, projectOutputRoot))
    assert.equal(isPlatformOutputDirectory(firstBuild, projectOutputRoot), false)

    await fsp.writeFile(path.join(firstBuild, 'latest.yml'), 'version: 1.0.15\n', 'utf8')
    await fsp.writeFile(path.join(secondBuild, 'latest.yml'), 'version: 1.0.16\n', 'utf8')
    await fsp.utimes(path.join(winDirectory, 'latest.yml'), new Date('2026-01-01T00:00:00'), new Date('2026-01-01T00:00:00'))
    await fsp.utimes(path.join(firstBuild, 'latest.yml'), new Date('2026-09-03T17:00:29'), new Date('2026-09-03T17:00:29'))
    await fsp.utimes(path.join(secondBuild, 'latest.yml'), new Date('2026-09-03T18:00:00'), new Date('2026-09-03T18:00:00'))
    assert.strictEqual(await resolveLatestOutputDirectory(winDirectory), secondBuild)
  })

  await withOutputRoot(async (isolatedRoot) => {
    const legacyProject = await fsp.mkdtemp(path.join(os.tmpdir(), 'project-output-legacy-'))
    await fsp.mkdir(path.join(legacyProject, 'electron', outputDirectoryName, 'demo', 'win'), { recursive: true })
    await fsp.writeFile(path.join(legacyProject, 'electron', outputDirectoryName, 'demo', 'win', 'old.exe'), 'electron-legacy', 'utf8')
    await fsp.mkdir(path.join(legacyProject, outputDirectoryName, 'demo', 'win'), { recursive: true })
    await fsp.writeFile(path.join(legacyProject, outputDirectoryName, 'demo', 'win', 'root.exe'), 'root-legacy', 'utf8')
    await ensureProjectOutputIgnored(legacyProject)
    assert.strictEqual(await fsp.readFile(path.join(legacyProject, 'electron', outputDirectoryName, 'demo', 'win', 'old.exe'), 'utf8'), 'electron-legacy', '准备构建不能擅自移动或删除原项目旧文件')
    assert.strictEqual(await fsp.readFile(path.join(legacyProject, outputDirectoryName, 'demo', 'win', 'root.exe'), 'utf8'), 'root-legacy')
    const migratedRoot = await migrateLegacyProjectOutput(legacyProject)
    assert.strictEqual(migratedRoot, isolatedRoot)
    assert.strictEqual(await fsp.readFile(path.join(migratedRoot, 'demo', 'win', 'old.exe'), 'utf8'), 'electron-legacy')
    assert.strictEqual(await fsp.readFile(path.join(migratedRoot, 'demo', 'win', 'root.exe'), 'utf8'), 'root-legacy')
    assert.equal(await fsp.stat(path.join(legacyProject, outputDirectoryName)).catch(() => null), null)
    assert.equal(await fsp.stat(path.join(legacyProject, 'electron')).catch(() => null), null)
  })

  const { resolveArtifactDirectories } = require("../artifact-discovery")
  const workbenchOutput = path.join(path.resolve(__dirname, "../.."), outputDirectoryName, 'llamp-web')
  const scanned = resolveArtifactDirectories(externalProjectRoot, [workbenchOutput, path.join(externalProjectRoot, '.nsis-output')], [workbenchOutput])
  assert.deepEqual(scanned, [workbenchOutput])

  console.log('project-output.test.js passed')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
