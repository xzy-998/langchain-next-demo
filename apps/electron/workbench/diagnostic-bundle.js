const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')
const { sanitizeLogLine, sanitizeValue } = require('./diagnostic-report')

// 创建脱敏诊断包目录，调用方只传入允许导出的摘要数据。
async function createDiagnosticBundle (options = {}) {
  const outputDirectory = path.resolve(options.outputDirectory || '')
  if (!outputDirectory) throw new Error('缺少诊断包输出目录')
  await fsp.mkdir(outputDirectory, { recursive: true })
  const payload = sanitizeValue({
    generatedAt: new Date().toISOString(),
    app: {
      electron: process.versions.electron || '',
      chrome: process.versions.chrome || '',
      node: process.versions.node || '',
      platform: process.platform,
      arch: process.arch
    },
    ...options.sources
  })
  await writeFileAtomic(path.join(outputDirectory, 'diagnostic-bundle.json'), `${JSON.stringify(payload, null, 2)}\n`)
  if (options.logTail) await writeFileAtomic(path.join(outputDirectory, 'logs-tail.txt'), sanitizeLogLine(options.logTail))
  return outputDirectory
}

module.exports = { createDiagnosticBundle }
