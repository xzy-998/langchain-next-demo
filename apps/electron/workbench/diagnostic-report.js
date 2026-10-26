const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')

const secretPattern = /(token|password|secret|credential|authorization|access[_-]?key)/i

function stripAnsi (value) {
  return String(value || '')
    .replace(/\u001B\[[0-9;?]*[ -/]*[@-~]/g, '')
    .replace(/\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)/g, '')
    .replace(/\u001B[@-Z\\-_]/g, '')
}

function sanitizeLogLine (value) {
  return stripAnsi(value)
    .replace(/\/\/[^/@\s]+:[^/@\s]+@/g, '//***:***@')
    .replace(/\b(GITEE_ACCESS_TOKEN|WINDOWS_CERTIFICATE_PASSWORD|CSC_KEY_PASSWORD|CSC_LINK|access_token|password|token)\b(\s*[=:]\s*)([^\s"']+)/gi, '$1$2[redacted]')
    .replace(/(\/p\s+)("[^"]*"|[^\s]+)/gi, '$1[redacted]')
    .replace(/\bAuthorization:\s*Basic\s+[A-Za-z0-9+/=]+/gi, 'Authorization: Basic [redacted]')
    .replace(/\bAuthorization:\s*Bearer\s+[^\s"']+/gi, 'Authorization: Bearer [redacted]')
    .replace(/\b(?:safe:v1:|safe:|dpapi:)[A-Za-z0-9+/=]+/gi, '[encrypted-secret]')
    .replace(/([?&](?:token|access_token|password)=)[^&#\s]+/gi, '$1[redacted]')
    .replace(/http\.extraHeader=[^\s]+/gi, 'http.extraHeader=[redacted]')
}

function sanitizeValue (value) {
  if (value == null) return value
  if (typeof value === 'string') {
    let text = sanitizeLogLine(value)
    text = text.replace(/[A-Za-z0-9_-]{20,}/g, (match) => (secretPattern.test(match) ? '[redacted]' : match))
    const home = os.homedir()
    if (home && text.startsWith(home)) text = path.join('~', text.slice(home.length))
    return text
  }
  if (Array.isArray(value)) return value.map(sanitizeValue)
  if (typeof value === 'object') {
    const result = {}
    for (const [key, item] of Object.entries(value)) {
      result[key] = secretPattern.test(key) ? '[redacted]' : sanitizeValue(item)
    }
    return result
  }
  return value
}

function sanitizeEnv (env = process.env) {
  const result = {}
  for (const [key, value] of Object.entries(env)) {
    if (secretPattern.test(key) || /proxy/i.test(key)) result[key] = value ? '[redacted]' : ''
    else if (['PATH', 'OS', 'PROCESSOR_ARCHITECTURE', 'USERPROFILE', 'HOME', 'ComSpec'].includes(key)) result[key] = sanitizeValue(value)
  }
  return result
}

async function exportDiagnosticReport (options = {}) {
  const outputDirectory = options.outputDirectory
  await fsp.mkdir(outputDirectory, { recursive: true })
  const report = sanitizeValue({
    generatedAt: new Date().toISOString(),
    app: {
      name: 'Electron 可视化界面',
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
      platform: process.platform,
      arch: process.arch
    },
    system: {
      hostname: os.hostname(),
      release: os.release(),
      totalmem: os.totalmem(),
      freemem: os.freemem()
    },
    project: options.project || null,
    diagnostics: options.diagnostics || null,
    environment: options.environment || null,
    network: options.network || null,
    task: options.task || null,
    configSummary: options.configSummary || null,
    env: sanitizeEnv(options.env || process.env)
  })
  await writeFileAtomic(path.join(outputDirectory, 'report.json'), `${JSON.stringify(report, null, 2)}\n`)
  if (options.logTail) {
    await writeFileAtomic(path.join(outputDirectory, 'logs-tail.txt'), sanitizeValue(options.logTail))
  }
  return outputDirectory
}

module.exports = {
  exportDiagnosticReport,
  sanitizeEnv,
  sanitizeLogLine,
  sanitizeValue,
  stripAnsi
}
