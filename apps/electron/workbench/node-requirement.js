const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const defaultNodeRequirement = '>= 22.12.0'
const requirementCache = new Map()

// 判断路径是否指向 Electron 可执行文件，避免把内置 Node 当成系统 Node。
function isElectronExecutable (filePath) {
  return /electron/i.test(String(filePath || ''))
}

// 解析版本号中的主次补丁数字，无法识别时返回空值。
function parseVersion (value) {
  const match = String(value || '').match(/(\d+)\.(\d+)\.(\d+)/)
  if (!match) return null
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) }
}

// 按主次补丁比较两个版本号。
function compareVersion (left, right) {
  if (left.major !== right.major) return left.major - right.major
  if (left.minor !== right.minor) return left.minor - right.minor
  return left.patch - right.patch
}

// 读取 package.json 中声明的 Node 引擎要求。
function readNodeEngine (packagePath) {
  try {
    const packageConfig = JSON.parse(fs.readFileSync(packagePath, 'utf8'))
    return String(packageConfig?.engines?.node || '').trim()
  } catch {
    return ''
  }
}

// 判断当前系统 Node 是否满足常见 engines.node 范围。
function satisfiesEngine (currentVersion, range) {
  const current = parseVersion(currentVersion)
  const text = String(range || '').trim()
  if (!current || !text) return true
  if (text.includes('||')) return text.split('||').some((part) => satisfiesEngine(currentVersion, part.trim()))
  const gte = text.match(/^>=\s*(\d+\.\d+\.\d+)$/)
  if (gte) {
    const required = parseVersion(gte[1])
    return required ? compareVersion(current, required) >= 0 : true
  }
  const caret = text.match(/^\^\s*(\d+)\.(\d+)\.(\d+)$/)
  if (caret) {
    const required = { major: Number(caret[1]), minor: Number(caret[2]), patch: Number(caret[3]) }
    return compareVersion(current, required) >= 0 && current.major === required.major
  }
  return true
}

// 从多条 engines 声明中取出最低版本最高的 >= 要求。
function pickStrictestEngine (ranges) {
  let best = ''
  let bestVersion = null
  for (const range of ranges.filter(Boolean)) {
    const match = String(range).match(/>=\s*(\d+\.\d+\.\d+)/)
    if (!match) {
      if (!best) best = String(range).trim()
      continue
    }
    const version = parseVersion(match[1])
    if (!bestVersion || compareVersion(version, bestVersion) > 0) {
      bestVersion = version
      best = `>= ${match[1]}`
    }
  }
  return best
}

// 执行指定 Node 可执行文件并读取版本号。
function readNodeVersion (executable) {
  try {
    const output = execFileSync(executable, ['-v'], { encoding: 'utf8', timeout: 3000, windowsHide: true })
    const match = String(output).match(/v?\d+\.\d+\.\d+/)
    if (!match) return ''
    return match[0].startsWith('v') ? match[0] : `v${match[0]}`
  } catch {
    return ''
  }
}

// 读取真正执行 npm 脚本的系统 Node 版本，而不是 Electron 内置 Node。
function getSystemNodeVersion () {
  const candidates = [process.env.NSIS_NODE_EXECUTABLE, process.env.npm_node_execpath, 'node'].filter(Boolean)
  for (const candidate of candidates) {
    if (isElectronExecutable(candidate)) continue
    const version = readNodeVersion(candidate)
    if (version) return version
  }
  return ''
}

// 根据引擎要求和当前系统 Node 生成命令下方提示。
function formatNodeHint (requirement, currentVersion, unsatisfied) {
  if (!requirement) return ''
  if (unsatisfied && currentVersion) return `需要 Node.js ${requirement}，当前为 ${currentVersion}，请先升级 Node`
  return `需要 Node.js ${requirement}`
}

// 汇总 Electron 工作台及依赖声明的 Node 要求。
function resolveElectronNodeRequirement (electronRoot) {
  const cacheKey = path.resolve(electronRoot || '')
  const cached = requirementCache.get(cacheKey)
  if (cached) return cached
  const sources = [
    readNodeEngine(path.join(cacheKey, 'package.json')),
    readNodeEngine(path.join(cacheKey, 'node_modules', 'electron', 'package.json')),
    readNodeEngine(path.join(cacheKey, 'node_modules', 'electron-builder', 'package.json'))
  ]
  const requirement = pickStrictestEngine(sources)
  const currentVersion = getSystemNodeVersion()
  const unsatisfied = Boolean(requirement && currentVersion && !satisfiesEngine(currentVersion, requirement))
  const resolved = {
    requirement,
    currentVersion,
    unsatisfied,
    hint: formatNodeHint(requirement, currentVersion, unsatisfied)
  }
  requirementCache.set(cacheKey, resolved)
  return resolved
}

// 每条白名单命令都展示最低 Node 版本，避免用户只在打包命令上看到要求。
function commandRequiresNodeEngine () {
  return true
}

// 为命令附加 Node 版本要求，供命令列表在脚本下方展示提示。
function attachCommandNodeRequirement (definition, electronRoot) {
  const resolved = resolveElectronNodeRequirement(electronRoot)
  const requirement = resolved.requirement || defaultNodeRequirement
  return {
    ...definition,
    nodeRequirement: requirement,
    nodeHint: resolved.hint || formatNodeHint(requirement, resolved.currentVersion, resolved.unsatisfied),
    nodeRequirementUnsatisfied: resolved.unsatisfied
  }
}

// 从项目 package.json 读取 Node 引擎和 OpenSSL 兼容标志。
function detectProjectNodeRequirement (packageConfig) {
  const scripts = Object.values(packageConfig?.scripts || {})
  return {
    nodeEngine: String(packageConfig?.engines?.node || '').trim(),
    opensslLegacyProvider: scripts.some((script) => String(script).includes('--openssl-legacy-provider'))
  }
}

module.exports = {
  attachCommandNodeRequirement,
  commandRequiresNodeEngine,
  detectProjectNodeRequirement,
  formatNodeHint,
  getSystemNodeVersion,
  pickStrictestEngine,
  resolveElectronNodeRequirement,
  satisfiesEngine
}
