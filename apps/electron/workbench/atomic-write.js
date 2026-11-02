const fsp = require('node:fs').promises
const path = require('node:path')
const crypto = require('node:crypto')
const { setTimeout: delay } = require('node:timers/promises')

const writeQueues = new Map()

// Windows 文件短暂占用时延迟重试替换，持续占用或其他错误仍向调用方抛出。
async function renameWithRetry (source, target, retryCodes = ['EBUSY', 'EPERM', 'EACCES']) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      await fsp.rename(source, target)
      return
    } catch (error) {
      if (process.platform !== 'win32' || !retryCodes.includes(error.code) || attempt >= 5) throw error
      await delay(100 * (attempt + 1))
    }
  }
}

// 先写入临时文件再替换目标，避免退出时留下半截 JSON。
async function writeFileAtomic (filePath, content, encoding = 'utf8') {
  const target = path.resolve(filePath)
  const previous = writeQueues.get(target) || Promise.resolve()
  // 按目标文件串行写入，避免多个进度事件同时替换同一个快照导致文件丢失。
  const operation = previous.catch(() => {}).then(async () => {
    // 每次写入使用唯一临时文件，避免临时文件名冲突。
    const temporary = `${target}.${process.pid}.${Date.now()}.${crypto.randomUUID()}.tmp`
    await fsp.mkdir(path.dirname(target), { recursive: true })
    try {
      await fsp.writeFile(temporary, content, encoding)
      await renameWithRetry(temporary, target)
    } finally {
      // 替换失败时保留原文件，仅清理本次未完成的临时写入。
      await fsp.rm(temporary, { force: true })
    }
  })
  writeQueues.set(target, operation)
  try {
    await operation
  } finally {
    if (writeQueues.get(target) === operation) writeQueues.delete(target)
  }
}

module.exports = {
  writeFileAtomic,
  renameWithRetry
}
