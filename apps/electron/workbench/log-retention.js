const fsp = require('node:fs').promises
const path = require('node:path')

const defaultMaxBytes = 8 * 1024 * 1024
const defaultRetainDays = 14

// 限制单任务日志文件大小，超出后只保留尾部。
async function trimLogFile (filePath, maxBytes = defaultMaxBytes) {
  const stat = await fsp.stat(filePath).catch(() => null)
  if (!stat?.isFile() || stat.size <= maxBytes) return
  const handle = await fsp.open(filePath, 'r')
  try {
    const start = stat.size - maxBytes
    const buffer = Buffer.alloc(maxBytes)
    await handle.read(buffer, 0, maxBytes, start)
    await fsp.writeFile(filePath, buffer)
  } finally {
    await handle.close()
  }
}

// 删除超过保留天数的任务快照和日志。
async function pruneExpiredFiles (directory, retainDays = defaultRetainDays) {
  const expireAt = Date.now() - retainDays * 24 * 60 * 60 * 1000
  const entries = await fsp.readdir(directory, { withFileTypes: true }).catch(() => [])
  let removed = 0
  for (const entry of entries) {
    if (!entry.isFile()) continue
    const filePath = path.join(directory, entry.name)
    const stat = await fsp.stat(filePath).catch(() => null)
    if (!stat || stat.mtimeMs > expireAt) continue
    await fsp.rm(filePath, { force: true })
    removed += 1
  }
  return removed
}

module.exports = {
  defaultMaxBytes,
  defaultRetainDays,
  pruneExpiredFiles,
  trimLogFile
}
