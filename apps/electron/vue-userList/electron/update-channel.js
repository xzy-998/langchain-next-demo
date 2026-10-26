const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')

// 规范业务应用更新通道，空值默认使用稳定通道。
function normalizeReleaseChannel (value) {
  const channel = String(value || 'stable').trim().toLowerCase()
  if (!['stable', 'beta', 'dev'].includes(channel)) throw new Error('更新通道只允许 stable、beta 或 dev')
  return channel
}

// electron-updater 把 channel 当成 yml 文件名。业务 stable/beta/dev 走目录，文件始终是 latest.yml。
function getElectronUpdaterFeedChannel (value) {
  normalizeReleaseChannel(value)
  return 'latest'
}

// 读取或生成随机安装标识，不采集设备硬件信息。
async function createInstallId (filePath) {
  const existing = String(await fsp.readFile(filePath, 'utf8').catch(() => '')).trim()
  if (/^[a-f0-9-]{36}$/i.test(existing)) return existing
  const id = crypto.randomUUID()
  await fsp.mkdir(path.dirname(filePath), { recursive: true })
  await fsp.writeFile(filePath, `${id}\n`, { flag: 'wx' }).catch(async (error) => {
    if (error.code !== 'EEXIST') throw error
  })
  return String(await fsp.readFile(filePath, 'utf8').catch(() => id)).trim() || id
}

// 根据安装标识计算稳定灰度分组。
function isEligibleForRollout (installId, percentage) {
  const normalized = Math.min(100, Math.max(0, Math.round(Number(percentage) || 0)))
  if (normalized <= 0) return false
  if (normalized >= 100) return true
  const bucket = Number.parseInt(crypto.createHash('sha256').update(String(installId || '')).digest('hex').slice(0, 8), 16) % 10000
  return bucket < normalized * 100
}

module.exports = { createInstallId, getElectronUpdaterFeedChannel, isEligibleForRollout, normalizeReleaseChannel }
