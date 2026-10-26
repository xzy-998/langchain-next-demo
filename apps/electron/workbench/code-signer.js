const fs = require('node:fs')
const fsp = require('node:fs').promises
const path = require('node:path')
const { spawn } = require('node:child_process')

const defaultTimestampUrl = 'http://timestamp.digicert.com'
const signingEnvironmentNames = [
  'WINDOWS_CERTIFICATE_FILE',
  'WINDOWS_CERTIFICATE_PASSWORD',
  'WINDOWS_CERTIFICATE_SHA1',
  'CSC_LINK',
  'CSC_KEY_PASSWORD',
  'RFC3161_TIMESTAMP_URL',
  'APPLE_IDENTITY',
  'SIGNTOOL_PATH'
]

function runProcess (command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''
    child.stdout?.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr?.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('error', reject)
    child.on('close', (code) => resolve({ code: code || 0, stdout, stderr }))
    options.signal?.addEventListener('abort', () => child.kill(), { once: true })
  })
}

function redactSignArgs (args) {
  const result = []
  for (let index = 0; index < args.length; index += 1) {
    result.push(args[index])
    if (['/p', '-p', '--password'].includes(String(args[index]).toLowerCase()) && args[index + 1]) {
      result.push('[redacted]')
      index += 1
    }
  }
  return result
}

// 从当前系统提供的安装目录查找 SDK，不假设 Windows 安装在固定盘符。
function listWindowsKitSignTools () {
  const roots = [
    process.env['ProgramFiles(x86)'],
    process.env.ProgramFiles
  ].filter(Boolean)
  const found = []
  for (const root of roots) {
    const bin = path.join(root, 'Windows Kits', '10', 'bin')
    let versions = []
    try {
      versions = fs.readdirSync(bin, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    } catch {
      versions = []
    }
    for (const version of versions) {
      const tool = path.join(bin, version, 'x64', 'signtool.exe')
      if (fs.existsSync(tool)) found.push(tool)
    }
  }
  return found
}

async function resolveSignTool (runner = runProcess) {
  if (process.env.SIGNTOOL_PATH && fs.existsSync(process.env.SIGNTOOL_PATH)) return process.env.SIGNTOOL_PATH
  const kits = listWindowsKitSignTools()
  if (kits[0]) return kits[0]
  try {
    const result = await runner(process.platform === 'win32' ? 'where.exe' : 'which', ['signtool'])
    const first = result.stdout.split(/\r?\n/).map((line) => line.trim()).find(Boolean)
    if (first && fs.existsSync(first)) return first
  } catch {
    return ''
  }
  return ''
}

function resolveCertificate (options = {}) {
  const certificateFile = String(options.certificateFile || process.env.WINDOWS_CERTIFICATE_FILE || process.env.CSC_LINK || '').trim()
  const certificateSha1 = String(options.certificateSha1 || process.env.WINDOWS_CERTIFICATE_SHA1 || '').trim()
  const password = String(options.password || process.env.WINDOWS_CERTIFICATE_PASSWORD || process.env.CSC_KEY_PASSWORD || '')
  const timestampUrl = String(options.timestampUrl || process.env.RFC3161_TIMESTAMP_URL || defaultTimestampUrl)
  return { certificateFile, certificateSha1, password, timestampUrl }
}

function createWindowsSignArgs (filePath, certificate) {
  const args = ['sign', '/fd', 'SHA256', '/td', 'SHA256', '/tr', certificate.timestampUrl]
  if (certificate.certificateSha1) args.push('/sha1', certificate.certificateSha1)
  else {
    args.push('/f', certificate.certificateFile)
    if (certificate.password) args.push('/p', certificate.password)
  }
  args.push(filePath)
  return args
}

async function signWindowsArtifact (filePath, options = {}, runner = runProcess) {
  const certificate = resolveCertificate(options)
  if (!certificate.certificateFile && !certificate.certificateSha1) {
    return { skipped: true, reason: 'no-certificate', message: '未配置代码签名证书' }
  }
  if (certificate.certificateFile && !fs.existsSync(certificate.certificateFile)) {
    throw new Error(`签名证书不存在：${certificate.certificateFile}`)
  }
  const tool = await resolveSignTool(runner)
  if (!tool) {
    return { skipped: true, reason: 'no-signtool', message: '当前系统找不到 signtool.exe，请安装 Windows SDK 或设置 SIGNTOOL_PATH' }
  }
  const args = createWindowsSignArgs(filePath, certificate)
  options.onLog?.(`正在签名：${path.basename(filePath)}`)
  options.onLog?.(`signtool ${redactSignArgs(args).join(' ')}`)
  const result = await runner(tool, args, { signal: options.signal })
  if (result.code !== 0) {
    throw new Error(`代码签名失败：${(result.stderr || result.stdout).trim() || `退出码 ${result.code}`}`)
  }
  return { skipped: false, signed: true, tool, message: 'Authenticode 签名已写入' }
}

async function signMacArtifact (filePath, options = {}, runner = runProcess) {
  const identity = String(options.identity || process.env.APPLE_IDENTITY || '').trim()
  if (!identity) return { skipped: true, reason: 'no-certificate', message: '未配置 APPLE_IDENTITY' }
  const result = await runner('codesign', ['--force', '--sign', identity, '--timestamp', filePath], { signal: options.signal })
  if (result.code !== 0) throw new Error(`macOS 代码签名失败：${(result.stderr || result.stdout).trim()}`)
  return { skipped: false, signed: true, tool: 'codesign', message: 'codesign 签名已写入' }
}

async function signArtifact (filePath, options = {}, runner = runProcess) {
  const target = path.resolve(filePath)
  const stat = await fsp.stat(target).catch(() => null)
  if (!stat?.isFile()) throw new Error(`待签名文件不存在：${filePath}`)
  if (options.platform === 'mac') return signMacArtifact(target, options, runner)
  if (options.platform === 'linux') return { skipped: true, reason: 'linux-detached', message: 'Linux 使用旁路 .sig，不在此步骤写入 PE 签名' }
  if (process.platform !== 'win32') return { skipped: true, reason: 'host-unsupported', message: '当前系统无法执行 Windows 代码签名' }
  return signWindowsArtifact(target, options, runner)
}

module.exports = {
  createWindowsSignArgs,
  defaultTimestampUrl,
  redactSignArgs,
  resolveCertificate,
  resolveSignTool,
  signArtifact,
  signingEnvironmentNames
}
