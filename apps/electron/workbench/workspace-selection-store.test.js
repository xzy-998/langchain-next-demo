const assert = require('assert')
const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { createWorkspaceSelectionStore } = require('./workspace-selection-store')

async function run () {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'workspace-selection-'))
  const sample = path.join(root, 'vue-userList')
  const antv = path.join(root, 'antv_x6_demo')
  const gone = path.join(root, 'deleted')
  await fsp.mkdir(sample)
  await fsp.mkdir(antv)
  await fsp.mkdir(gone)
  try {
    const store = createWorkspaceSelectionStore(root)
    assert.deepStrictEqual(store.readSync(), { roots: [], selectedRoot: '', hiddenRoots: [] })

    await store.remember(sample, { selected: true })
    let saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [sample])
    assert.equal(saved.selectedRoot, sample)
    assert.deepStrictEqual(saved.hiddenRoots, [])

    await store.remember(antv, { selected: true })
    saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [sample, antv])
    assert.equal(saved.selectedRoot, antv)

    await store.remember(gone, { selected: false })
    saved = store.readSync()
    assert.equal(saved.roots.includes(gone), true)
    assert.equal(saved.selectedRoot, antv)

    await fsp.rm(gone, { recursive: true, force: true })
    saved = store.readSync()
    assert.equal(saved.roots.includes(gone), false)
    assert.equal(saved.selectedRoot, antv)

    await store.write({ roots: [antv, sample], selectedRoot: antv })
    saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [antv, sample])
    assert.equal(saved.selectedRoot, antv)

    const strayFile = path.join(root, 'notes.txt')
    await fsp.writeFile(strayFile, 'not a project directory')
    await fsp.writeFile(store.file, JSON.stringify({
      roots: [sample, gone, strayFile],
      selectedRoot: gone
    }, null, 2))
    const pruned = await store.prune()
    assert.deepStrictEqual(pruned.roots, [sample])
    assert.equal(pruned.selectedRoot, '')
    const onDisk = JSON.parse(await fsp.readFile(store.file, 'utf8'))
    assert.deepStrictEqual(onDisk.roots, [sample])
    assert.equal(onDisk.selectedRoot, '')

    await store.forget(sample)
    saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [])
    assert.equal(saved.selectedRoot, '')
    assert.equal(saved.hiddenRoots.some((item) => path.resolve(item) === sample), true)

    await store.remember(sample, { selected: true })
    saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [sample])
    assert.equal(saved.selectedRoot, sample)
    assert.equal(saved.hiddenRoots.some((item) => path.resolve(item) === sample), false)

    await store.remember(antv, { selected: true })
    await store.forget(antv)
    saved = store.readSync()
    assert.deepStrictEqual(saved.roots, [sample])
    assert.equal(saved.selectedRoot, sample)
    assert.equal(saved.hiddenRoots.some((item) => path.resolve(item) === antv), true)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

run().then(() => {
  console.log('workspace-selection-store.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
