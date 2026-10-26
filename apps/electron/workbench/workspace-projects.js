const path = require('node:path')
const { comparablePath } = require('./ipc-guard')

const maxRememberedRoots = 50

function sameProjectRoot (left, right) {
  return comparablePath(left) === comparablePath(right)
}

function uniqueResolvedRoots (roots) {
  const seen = new Set()
  const result = []
  for (const value of Array.isArray(roots) ? roots : []) {
    const text = String(value || '').trim()
    if (!text) continue
    const root = path.resolve(text)
    const key = comparablePath(root)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(root)
  }
  return result
}

function uniqueExistingRoots (roots, existsSync) {
  return uniqueResolvedRoots(roots).filter((root) => typeof existsSync === 'function' && existsSync(root))
}

function comparableRootKeys (roots) {
  return uniqueResolvedRoots(roots).map((root) => comparablePath(root))
}

function rememberRootList (roots, root, existsSync) {
  const text = String(root || '').trim()
  const resolved = text ? path.resolve(text) : ''
  const kept = uniqueExistingRoots(roots, existsSync)
    .filter((item) => !sameProjectRoot(item, resolved))
  if (resolved && existsSync(resolved)) kept.push(resolved)
  return kept.slice(-maxRememberedRoots)
}

function forgetRootList (roots, root) {
  const text = String(root || '').trim()
  if (!text) return uniqueResolvedRoots(roots)
  const resolved = path.resolve(text)
  return uniqueResolvedRoots(roots).filter((item) => !sameProjectRoot(item, resolved))
}

function hideRootList (roots, root) {
  const text = String(root || '').trim()
  const resolved = text ? path.resolve(text) : ''
  const kept = forgetRootList(roots, resolved)
  if (resolved) kept.push(resolved)
  return kept.slice(-maxRememberedRoots)
}

function isHiddenRoot (hiddenRoots, root) {
  const text = String(root || '').trim()
  if (!text) return false
  return uniqueResolvedRoots(hiddenRoots).some((item) => sameProjectRoot(item, path.resolve(text)))
}

async function mergeManualProjects (projects, roots, detectProject) {
  const merged = Array.isArray(projects) ? [...projects] : []
  for (const root of roots || []) {
    const project = await detectProject(root)
    if (!project) continue
    if (merged.some((item) => sameProjectRoot(item.root, project.root))) continue
    merged.push(project)
  }
  return merged
}

function resolveSelectedRoot (projects, selectedRoot) {
  if (!selectedRoot) return ''
  const match = (projects || []).find((item) => sameProjectRoot(item.root, selectedRoot))
  return match ? path.resolve(match.root) : ''
}

function pruneRememberedRoots (state, existsSync) {
  const hiddenRoots = uniqueResolvedRoots(state?.hiddenRoots)
  const roots = uniqueExistingRoots(state?.roots, existsSync)
    .filter((root) => !isHiddenRoot(hiddenRoots, root))
  let selectedRoot = String(state?.selectedRoot || '').trim()
  if (selectedRoot) selectedRoot = path.resolve(selectedRoot)
  if (selectedRoot && typeof existsSync === 'function' && !existsSync(selectedRoot)) selectedRoot = ''
  if (selectedRoot && isHiddenRoot(hiddenRoots, selectedRoot)) selectedRoot = ''
  if (selectedRoot && !roots.some((root) => sameProjectRoot(root, selectedRoot))) roots.push(selectedRoot)
  return { roots, selectedRoot, hiddenRoots }
}

function rememberedRootsNeedWrite (raw, next) {
  const rawKeys = comparableRootKeys(raw?.roots)
  const nextKeys = new Set(comparableRootKeys(next?.roots))
  if (rawKeys.length !== nextKeys.size) return true
  if (rawKeys.some((key) => !nextKeys.has(key))) return true
  const rawHidden = comparableRootKeys(raw?.hiddenRoots)
  const nextHidden = new Set(comparableRootKeys(next?.hiddenRoots))
  if (rawHidden.length !== nextHidden.size) return true
  if (rawHidden.some((key) => !nextHidden.has(key))) return true
  const rawSelected = String(raw?.selectedRoot || '')
  const nextSelected = String(next?.selectedRoot || '')
  if (Boolean(rawSelected) !== Boolean(nextSelected)) return true
  return Boolean(rawSelected && nextSelected && comparablePath(path.resolve(rawSelected)) !== comparablePath(nextSelected))
}

module.exports = {
  forgetRootList,
  hideRootList,
  isHiddenRoot,
  maxRememberedRoots,
  mergeManualProjects,
  pruneRememberedRoots,
  rememberRootList,
  rememberedRootsNeedWrite,
  resolveSelectedRoot,
  sameProjectRoot,
  uniqueExistingRoots,
  uniqueResolvedRoots
}
