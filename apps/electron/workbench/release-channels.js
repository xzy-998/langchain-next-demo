const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')

const releaseChannels = new Set(['stable', 'beta', 'dev'])

// 规范更新通道，空值保持向后兼容并使用稳定通道。
function normalizeReleaseChannel (value) {
  const channel = String(value || 'stable').trim().toLowerCase()
  if (!releaseChannels.has(channel)) throw new Error('更新通道只允许 stable、beta 或 dev')
  return channel
}

// 返回平台目录下的通道路径，稳定通道沿用原目录避免已有用户失效。
function resolveChannelPath (basePath, channel) {
  const normalized = normalizeReleaseChannel(channel)
  return normalized === 'stable' ? basePath : path.join(basePath, normalized)
}

// 规范灰度比例为 0 到 100 之间的整数。
function normalizeRolloutPercentage (value) {
  const percentage = Number(value)
  if (!Number.isFinite(percentage)) return 100
  return Math.min(100, Math.max(0, Math.round(percentage)))
}

// 根据安装标识计算稳定分组，避免读取硬件序列号。
function isEligibleForRollout (installId, percentage) {
  const normalized = normalizeRolloutPercentage(percentage)
  if (normalized <= 0) return false
  if (normalized >= 100) return true
  const bucket = Number.parseInt(crypto.createHash('sha256').update(String(installId || '')).digest('hex').slice(0, 8), 16) % 10000
  return bucket < normalized * 100
}

// 读取或生成随机安装标识，并使用原子写入保证后续分组稳定。
async function createInstallId (filePath) {
  const existing = String(await fsp.readFile(filePath, 'utf8').catch(() => '')).trim()
  if (/^[a-f0-9-]{36}$/i.test(existing)) return existing
  const id = crypto.randomUUID()
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  await writeFileAtomic(filePath, `${id}\n`)
  return id
}

module.exports = { createInstallId, isEligibleForRollout, normalizeReleaseChannel, normalizeRolloutPercentage, releaseChannels, resolveChannelPath }
