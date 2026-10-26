const assert = require('assert')
const path = require('node:path')
const os = require('node:os')
const {
  forgetRootList,
  hideRootList,
  isHiddenRoot,
  mergeManualProjects,
  pruneRememberedRoots,
  rememberRootList,
  rememberedRootsNeedWrite,
  resolveSelectedRoot,
  sameProjectRoot,
  uniqueExistingRoots
} = require('./workspace-projects')

async function run () {
  const fixtureRoot = path.join(os.tmpdir(), 'workspace-project-test')
  const sample = path.join(fixtureRoot, 'vue-userList')
  const antv = path.join(fixtureRoot, 'antv_x6_demo')
  const missing = path.join(fixtureRoot, 'missing-project')
  const exists = new Set([sample, antv])
  const existsSync = (target) => exists.has(path.resolve(target))

  assert.equal(sameProjectRoot(sample, sample), true)
  assert.equal(sameProjectRoot(sample, antv), false)

  assert.deepStrictEqual(
    uniqueExistingRoots([sample, `${sample}${path.sep}`, missing, antv, sample], existsSync),
    [sample, antv]
  )

  assert.deepStrictEqual(
    rememberRootList([sample], antv, existsSync),
    [sample, antv]
  )
  assert.deepStrictEqual(
    rememberRootList([sample, antv], sample, existsSync),
    [antv, sample]
  )
  assert.deepStrictEqual(forgetRootList([sample, antv, sample], antv), [sample])
  assert.equal(isHiddenRoot(hideRootList([], sample), sample), true)
  assert.equal(isHiddenRoot(hideRootList([], sample), antv), false)
  assert.deepStrictEqual(forgetRootList(hideRootList([antv], sample), sample), [antv])

  const scanned = [{ id: 'vue', root: sample, packager: 'nsis' }]
  const merged = await mergeManualProjects(scanned, [antv, sample], async (root) => ({
    id: path.basename(root),
    root
  }))
  assert.equal(merged.length, 2)
  assert.equal(merged[1].id, 'antv_x6_demo')

  assert.equal(resolveSelectedRoot(merged, antv), antv)
  assert.equal(resolveSelectedRoot(merged, missing), '')

  const pruned = pruneRememberedRoots({ roots: [sample, missing, antv], selectedRoot: missing }, existsSync)
  assert.deepStrictEqual(pruned.roots, [sample, antv])
  assert.equal(pruned.selectedRoot, '')

  const kept = pruneRememberedRoots({ roots: [sample], selectedRoot: antv }, existsSync)
  assert.deepStrictEqual(kept.roots, [sample, antv])
  assert.equal(kept.selectedRoot, antv)
  assert.deepStrictEqual(kept.hiddenRoots, [])

  const hidden = pruneRememberedRoots({
    roots: [sample, antv],
    selectedRoot: sample,
    hiddenRoots: [sample]
  }, existsSync)
  assert.deepStrictEqual(hidden.roots, [antv])
  assert.equal(hidden.selectedRoot, '')
  assert.equal(isHiddenRoot(hidden.hiddenRoots, sample), true)

  assert.equal(rememberedRootsNeedWrite({ roots: [sample, missing], selectedRoot: sample }, pruned), true)
  assert.equal(rememberedRootsNeedWrite({ roots: [sample, antv], selectedRoot: antv }, kept), false)
  assert.equal(rememberedRootsNeedWrite({
    roots: [antv],
    selectedRoot: '',
    hiddenRoots: [sample]
  }, hidden), false)
  assert.equal(rememberedRootsNeedWrite({
    roots: [antv],
    selectedRoot: '',
    hiddenRoots: []
  }, hidden), true)
}

run().then(() => {
  console.log('workspace-projects.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
