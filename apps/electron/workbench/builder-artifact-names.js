const path = require('node:path')
const fs = process.versions.electron ? require('original-fs') : require('node:fs')
const fsp = fs.promises
const yaml = require('js-yaml')
const { calculateArtifactDigests } = require('./artifact-validator')

// 元数据只能声明当前目录的安全文件名，不能指向其他目录或 Windows 特殊路径。
function assertArtifactBasename (name) {
  if (typeof name !== 'string' || !name || name === '.' || name === '..' || /[\\/:*?"<>|\x00-\x1f]/.test(name) || /[. ]$/.test(name) || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) {
    throw Object.assign(new Error('更新元数据产物名必须是安全的相对文件名'), { code: 'unsafe-builder-artifact-name' })
  }
}

// 读取路径状态，仅将不存在的路径视为空值，权限和磁盘错误仍直接报告。
async function readPathStat (file) {
  try {
    return await fsp.lstat(file)
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

// 按 SHA512 唯一关联本次产物与发布名；只改物理名称，不改文件内容、签名或元数据。
async function alignBuilderArtifactNames (outputDirectory, artifactPaths, metadataPath) {
  const metadata = yaml.load(await fsp.readFile(metadataPath, 'utf8'))
  if (!Array.isArray(metadata?.files)) return artifactPaths
  const root = await fsp.realpath(outputDirectory)
  const files = []
  for (const file of artifactPaths) {
    const source = path.resolve(file)
    const relative = path.relative(root, await fsp.realpath(source))
    if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative) || !(await fsp.lstat(source)).isFile()) {
      throw new Error('Builder 产物必须是导出目录内的普通文件')
    }
    files.push({ source, digest: await calculateArtifactDigests(source) })
  }
  const renamed = new Map()
  const moves = []
  for (const entry of metadata.files) {
    assertArtifactBasename(entry?.url)
    const matched = files.filter(file => file.digest.sha512 === entry.sha512 && (entry.size === undefined || entry.size === file.digest.size))
    if (matched.length !== 1) continue
    const source = matched[0].source
    const target = path.join(root, entry.url)
    if (renamed.has(source)) {
      if (renamed.get(source) !== target) throw new Error('同一 Builder 产物不能对应多个发布文件名')
      continue
    }
    renamed.set(source, target)
    if (source === target) continue
    moves.push({ source, target })
    const blockmap = await readPathStat(`${source}.blockmap`)
    if (blockmap) {
      if (!blockmap.isFile()) throw new Error('Builder blockmap 必须是普通文件')
      moves.push({ source: `${source}.blockmap`, target: `${target}.blockmap` })
    }
  }
  const targets = new Set()
  for (const move of moves) {
    const key = process.platform === 'win32' ? move.target.toLowerCase() : move.target
    if (targets.has(key) || await readPathStat(move.target)) throw new Error(`发布产物目标已存在，拒绝覆盖：${move.target}`)
    targets.add(key)
  }
  // 先原子创建全部新名称；硬链接拒绝覆盖目标，失败时撤回，成功后再删除旧名称。
  const linked = []
  try {
    for (const move of moves) {
      await fsp.link(move.source, move.target)
      linked.push(move.target)
    }
  } catch (error) {
    for (const target of linked) await fsp.unlink(target)
    throw error
  }
  for (const move of moves) await fsp.unlink(move.source)
  return artifactPaths.map(file => renamed.get(path.resolve(file)) || file)
}

module.exports = { alignBuilderArtifactNames }
