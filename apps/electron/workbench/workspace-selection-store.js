const fs = require('node:fs')
const fsp = fs.promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { comparablePath } = require('./ipc-guard')
const { forgetRootList, hideRootList, isHiddenRoot, pruneRememberedRoots, rememberRootList, rememberedRootsNeedWrite, sameProjectRoot } = require('./workspace-projects')

function workspaceSelectionPath (root) {
  return path.join(root, 'workspace-selection.json')
}

function directoryExists (target) {
  try {
    return fs.statSync(target).isDirectory()
  } catch {
    return false
  }
}

function createWorkspaceSelectionStore (dataRoot) {
  const file = workspaceSelectionPath(dataRoot)

  function readRaw () {
    try {
      const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
      return {
        roots: Array.isArray(raw.roots) ? raw.roots : [],
        selectedRoot: String(raw.selectedRoot || ''),
        hiddenRoots: Array.isArray(raw.hiddenRoots) ? raw.hiddenRoots : []
      }
    } catch {
      return { roots: [], selectedRoot: '', hiddenRoots: [] }
    }
  }

  function readSync () {
    return pruneRememberedRoots(readRaw(), directoryExists)
  }

  async function write (state = {}) {
    const current = readRaw()
    const next = pruneRememberedRoots({
      roots: state.roots != null ? state.roots : current.roots,
      selectedRoot: 'selectedRoot' in state ? state.selectedRoot : current.selectedRoot,
      hiddenRoots: state.hiddenRoots != null ? state.hiddenRoots : current.hiddenRoots
    }, directoryExists)
    await fsp.mkdir(path.dirname(file), { recursive: true })
    await writeFileAtomic(file, `${JSON.stringify(next, null, 2)}\n`)
    return next
  }

  async function prune () {
    const raw = readRaw()
    const next = pruneRememberedRoots(raw, directoryExists)
    if (rememberedRootsNeedWrite(raw, next) && (fs.existsSync(file) || next.roots.length)) await write(next)
    return next
  }

  async function remember (root, options = {}) {
    const current = readSync()
    const roots = rememberRootList(current.roots, root, directoryExists)
    const resolved = path.resolve(String(root || ''))
    const hiddenRoots = forgetRootList(current.hiddenRoots, resolved)
    const selectedRoot = options.selected === false ? current.selectedRoot : resolved
    return write({ roots, selectedRoot, hiddenRoots })
  }

  async function forget (root) {
    const current = readSync()
    const resolved = path.resolve(String(root || ''))
    const hiddenRoots = hideRootList(current.hiddenRoots, resolved)
    const roots = forgetRootList(current.roots, resolved)
      .filter((item) => !isHiddenRoot(hiddenRoots, item))
    let selectedRoot = current.selectedRoot
    if (selectedRoot && (sameProjectRoot(selectedRoot, resolved) || isHiddenRoot(hiddenRoots, selectedRoot))) {
      selectedRoot = roots[roots.length - 1] || ''
    }
    return write({ roots, selectedRoot, hiddenRoots })
  }

  return {
    file,
    readSync,
    read: async () => readSync(),
    write,
    prune,
    remember,
    forget
  }
}

function migrateWorkspaceSelectionFile (store, legacyRoot) {
  if (!store?.file || fs.existsSync(store.file)) return false
  const legacyFile = workspaceSelectionPath(legacyRoot)
  if (!legacyFile || comparablePath(legacyFile) === comparablePath(store.file)) return false
  if (!fs.existsSync(legacyFile)) return false
  try {
    fs.copyFileSync(legacyFile, store.file)
    return true
  } catch {
    return false
  }
}

module.exports = {
  createWorkspaceSelectionStore,
  migrateWorkspaceSelectionFile,
  workspaceSelectionPath
}
